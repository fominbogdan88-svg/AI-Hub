/**
 * AI Hub v2.2.0-rc2 — Cloud Safety Engine
 *
 * Локальный защитный контур исходящих обращений Google Apps Script → Cloud.
 * ВАЖНО: не является ограничителем биллинга Yandex Cloud или другой платформы.
 *
 * Гарантии:
 * - По умолчанию все облачные запросы ЗАПРЕЩЕНЫ (enabled: false).
 * - Консервативные лимиты: 100/день, 2000/месяц.
 * - Нет хардкода персональных дат гранта — allowedUntil задаётся владельцем.
 * - Идемпотентность по operationId (reserveRequest) и configId (updateLimits).
 * - Без вложенных LockService-блокировок.
 * - Подтверждаемое восстановление после аварийной остановки (enabled остаётся false).
 * - Повреждённое хранилище переводит систему в безопасный отказ (fail-closed).
 */

var AIHubCloudSafety = (function () {
  'use strict';

  var STORAGE_KEY = 'AIHUB_CLOUD_SAFETY_V22';
  var MAX_SEEN_OPS = 200;
  var MAX_CONFIG_IDS = 100;
  var MAX_DAILY_LIMIT = 10000;
  var MAX_MONTHLY_LIMIT = 100000;
  var COOLDOWN_MS = 10 * 60 * 1000;

  function properties() {
    return PropertiesService.getScriptProperties();
  }

  function timezone() {
    return (typeof AIHubConfig !== 'undefined' && AIHubConfig.timezone)
      ? AIHubConfig.timezone()
      : 'Asia/Krasnoyarsk';
  }

  function dateKey(now) {
    return Utilities.formatDate(now || new Date(), timezone(), 'yyyy-MM-dd');
  }

  function monthKey(now) {
    return Utilities.formatDate(now || new Date(), timezone(), 'yyyy-MM');
  }

  function parseAllowedUntil(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    var raw = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      var d = new Date(raw + 'T23:59:59+07:00');
      if (isNaN(d.getTime())) return null;
      return { ymd: raw, iso: d.toISOString(), ms: d.getTime() };
    }
    var ms = Date.parse(raw);
    if (!Number.isFinite(ms)) return null;
    return { ymd: Utilities.formatDate(new Date(ms), timezone(), 'yyyy-MM-dd'), iso: new Date(ms).toISOString(), ms: ms };
  }

  function newState(now) {
    var ts = now || new Date();
    return {
      version: 1,
      enabled: false,
      emergencyStop: false,
      allowedUntil: null,
      dailyLimit: 100,
      monthlyLimit: 2000,
      dailyRequests: 0,
      monthlyRequests: 0,
      day: dateKey(ts),
      month: monthKey(ts),
      consecutiveErrors: 0,
      cooldownUntil: null,
      lastRequestAt: null,
      lastError: null,
      seenOperationIds: [],
      appliedConfigIds: [],
      financialSource: 'manual_unknown',
      updatedAt: ts.toISOString()
    };
  }

  // Внутренние хелперы НИКОГДА не захватывают LockService (нет вложенных блокировок).
  function _read(now) {
    var raw = properties().getProperty(STORAGE_KEY);
    if (!raw) return newState(now);
    var state;
    try {
      state = JSON.parse(raw);
    } catch (error) {
      throw new Error('CLOUD_SAFETY_STORAGE_INVALID');
    }
    if (
      !state ||
      typeof state.enabled !== 'boolean' ||
      typeof state.emergencyStop !== 'boolean' ||
      !Number.isSafeInteger(state.dailyLimit) ||
      !Number.isSafeInteger(state.monthlyLimit) ||
      !Number.isSafeInteger(state.dailyRequests) ||
      !Number.isSafeInteger(state.monthlyRequests) ||
      !Number.isSafeInteger(state.consecutiveErrors) ||
      state.dailyLimit < 0 ||
      state.monthlyLimit < 0 ||
      state.dailyRequests < 0 ||
      state.monthlyRequests < 0 ||
      state.consecutiveErrors < 0
    ) {
      throw new Error('CLOUD_SAFETY_STATE_INVALID');
    }
    if (!Array.isArray(state.seenOperationIds)) state.seenOperationIds = [];
    if (!Array.isArray(state.appliedConfigIds)) state.appliedConfigIds = [];
    return state;
  }

  function _save(state, now) {
    state.updatedAt = (now || new Date()).toISOString();
    properties().setProperty(STORAGE_KEY, JSON.stringify(state));
  }

  function _rotateCounters(state, now) {
    var ts = now || new Date();
    var day = dateKey(ts);
    var month = monthKey(ts);
    if (state.day !== day) {
      state.day = day;
      state.dailyRequests = 0;
    }
    if (state.month !== month) {
      state.month = month;
      state.monthlyRequests = 0;
    }
    return state;
  }

  function _evaluate(state, now) {
    var ts = now || new Date();
    if (state.emergencyStop) {
      return { allowed: false, code: 'CLOUD_EMERGENCY_STOP' };
    }
    if (!state.enabled) {
      return { allowed: false, code: 'CLOUD_DISABLED' };
    }
    var relayOn = typeof AIHubConfig !== 'undefined' && AIHubConfig.get('GIGA_RELAY_ENABLED', 'false') === 'true';
    var relayUrl = typeof AIHubConfig !== 'undefined' ? String(AIHubConfig.get('GIGA_RELAY_URL', '') || '').trim() : '';
    if (!relayOn || !relayUrl) {
      return { allowed: false, code: 'CLOUD_RELAY_NOT_CONFIGURED' };
    }
    if (!state.allowedUntil || !Number.isFinite(Date.parse(state.allowedUntil))) {
      return { allowed: false, code: 'CLOUD_APPROVAL_REQUIRED' };
    }
    if (ts.getTime() >= Date.parse(state.allowedUntil)) {
      return { allowed: false, code: 'CLOUD_APPROVAL_EXPIRED' };
    }
    if (state.cooldownUntil) {
      var cdMs = Date.parse(state.cooldownUntil);
      if (!Number.isFinite(cdMs) || ts.getTime() < cdMs) {
        return { allowed: false, code: 'CLOUD_COOLDOWN' };
      }
    }
    if (state.dailyRequests >= state.dailyLimit) {
      return { allowed: false, code: 'CLOUD_DAILY_LIMIT' };
    }
    if (state.monthlyRequests >= state.monthlyLimit) {
      return { allowed: false, code: 'CLOUD_MONTHLY_LIMIT' };
    }
    return { allowed: true, code: 'OK' };
  }

  function _safeReadForStatus(now) {
    try {
      var state = _rotateCounters(_read(now), now);
      return { ok: true, state: state, check: _evaluate(state, now) };
    } catch (e) {
      return { ok: false, error: e.message || 'CLOUD_SAFETY_STORAGE_INVALID' };
    }
  }

  function reserveRequest(operationId, now) {
    if (typeof operationId !== 'string' || !operationId.trim() || operationId.length > 128) {
      return { allowed: false, code: 'INVALID_OPERATION_ID' };
    }
    var opId = operationId.trim();
    var lock = LockService.getScriptLock();
    if (!lock.tryLock(3000)) {
      return { allowed: false, code: 'CLOUD_LOCK_BUSY' };
    }
    try {
      var ts = now || new Date();
      var state;
      try {
        state = _rotateCounters(_read(ts), ts);
      } catch (e) {
        return { allowed: false, code: 'CLOUD_SAFETY_STORAGE_INVALID' };
      }
      if (state.seenOperationIds.indexOf(opId) >= 0) {
        return { allowed: false, code: 'DUPLICATE_OPERATION' };
      }
      var check = _evaluate(state, ts);
      if (!check.allowed) {
        return check;
      }
      state.dailyRequests += 1;
      state.monthlyRequests += 1;
      state.lastRequestAt = ts.toISOString();
      state.seenOperationIds.push(opId);
      if (state.seenOperationIds.length > MAX_SEEN_OPS) {
        state.seenOperationIds = state.seenOperationIds.slice(-MAX_SEEN_OPS);
      }
      _save(state, ts);
      return {
        allowed: true,
        code: 'RESERVED',
        operationId: opId,
        remainingToday: Math.max(0, state.dailyLimit - state.dailyRequests),
        remainingMonth: Math.max(0, state.monthlyLimit - state.monthlyRequests)
      };
    } finally {
      lock.releaseLock();
    }
  }

  function reportResult(success, errorCode, now) {
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var ts = now || new Date();
      var state = _read(ts);
      if (success === true) {
        state.consecutiveErrors = 0;
        state.cooldownUntil = null;
        state.lastError = null;
      } else {
        state.consecutiveErrors += 1;
        state.lastError = (typeof errorCode === 'string' && /^[A-Z0-9_]{1,64}$/.test(errorCode))
          ? errorCode
          : 'CLOUD_ERROR';
        if (state.consecutiveErrors >= 3) {
          state.cooldownUntil = new Date(ts.getTime() + COOLDOWN_MS).toISOString();
        }
      }
      _save(state, ts);
    } finally {
      lock.releaseLock();
    }
  }

  function disable(now) {
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var ts = now || new Date();
      var state = _read(ts);
      state.enabled = false;
      _save(state, ts);
      return { ok: true, enabled: false, message: 'Обращения к облаку отключены. Локальный бот продолжает работать.' };
    } finally {
      lock.releaseLock();
    }
  }

  function emergencyStop(now) {
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var ts = now || new Date();
      var state = _read(ts);
      state.emergencyStop = true;
      state.enabled = false;
      state.lastError = 'EMERGENCY_STOP';
      _save(state, ts);
      return {
        ok: true,
        success: true,
        enabled: false,
        emergencyStop: true,
        message: '🛑 Аварийная остановка облака выполнена. Локальные команды календаря и финансов работают штатно.'
      };
    } finally {
      lock.releaseLock();
    }
  }

  function recoverEmergencyStop(options, now) {
    var opts = options || {};
    if (opts.ownerConfirmed !== true) {
      return { ok: false, code: 'OWNER_CONFIRMATION_REQUIRED', error: 'Требуется явное подтверждение владельца.' };
    }
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var ts = now || new Date();
      var state = _read(ts);
      state.emergencyStop = false;
      state.enabled = false; // После снятия аварии облако остаётся ВЫКЛ до отдельного включения!
      state.consecutiveErrors = 0;
      state.cooldownUntil = null;
      _save(state, ts);
      return {
        ok: true,
        emergencyStop: false,
        enabled: false,
        message: 'Аварийная блокировка снята. Облако остаётся выключенным — включите его отдельно после проверки.'
      };
    } finally {
      lock.releaseLock();
    }
  }

  function setEnabled(enabled, options, now) {
    var opts = options || {};
    if (enabled === false) {
      return disable(now);
    }
    if (opts.ownerConfirmed !== true) {
      return { ok: false, code: 'OWNER_CONFIRMATION_REQUIRED', error: 'Требуется подтверждение владельца.' };
    }
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var ts = now || new Date();
      var state = _read(ts);
      if (state.emergencyStop) {
        return { ok: false, code: 'CLOUD_EMERGENCY_STOP', error: 'Сначала снимите аварийную остановку.' };
      }
      if (opts.allowedUntil) {
        var parsed = parseAllowedUntil(opts.allowedUntil);
        if (!parsed || parsed.ms <= ts.getTime()) {
          return { ok: false, code: 'INVALID_ALLOWED_UNTIL', error: 'Укажите будущую дату окончания разрешения (ГГГГ-ММ-ДД).' };
        }
        state.allowedUntil = parsed.iso;
      }
      if (!state.allowedUntil || Date.parse(state.allowedUntil) <= ts.getTime()) {
        return { ok: false, code: 'CLOUD_APPROVAL_REQUIRED', error: 'Задайте дату окончания разрешения на использование облака.' };
      }
      state.enabled = true;
      _save(state, ts);
      return { ok: true, enabled: true, allowedUntil: state.allowedUntil };
    } finally {
      lock.releaseLock();
    }
  }

  function updateLimits(input, options, now) {
    var opts = options || {};
    if (opts.ownerConfirmed !== true) {
      return { ok: false, code: 'OWNER_CONFIRMATION_REQUIRED', error: 'Требуется подтверждение владельца.' };
    }
    var daily = Number(input && input.dailyLimit);
    var monthly = Number(input && input.monthlyLimit);
    if (!Number.isSafeInteger(daily) || daily < 0 || daily > MAX_DAILY_LIMIT) {
      return { ok: false, code: 'INVALID_DAILY_LIMIT', error: 'Дневной лимит должен быть целым числом от 0 до ' + MAX_DAILY_LIMIT + '.' };
    }
    if (!Number.isSafeInteger(monthly) || monthly < 0 || monthly > MAX_MONTHLY_LIMIT || monthly < daily) {
      return { ok: false, code: 'INVALID_MONTHLY_LIMIT', error: 'Месячный лимит должен быть ≥ дневного и ≤ ' + MAX_MONTHLY_LIMIT + '.' };
    }
    var parsedUntil = null;
    if (input && input.allowedUntil) {
      parsedUntil = parseAllowedUntil(input.allowedUntil);
      if (!parsedUntil) {
        return { ok: false, code: 'INVALID_ALLOWED_UNTIL', error: 'Некорректная дата окончания разрешения.' };
      }
    }

    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var ts = now || new Date();
      var state = _read(ts);
      var cfgId = (opts.configId && typeof opts.configId === 'string') ? opts.configId.trim() : '';
      if (cfgId && state.appliedConfigIds.indexOf(cfgId) >= 0) {
        return { ok: false, code: 'ALREADY_APPLIED', error: 'Эта настройка уже применена.' };
      }
      state.dailyLimit = daily;
      state.monthlyLimit = monthly;
      if (parsedUntil) state.allowedUntil = parsedUntil.iso;
      if (cfgId) {
        state.appliedConfigIds.push(cfgId);
        if (state.appliedConfigIds.length > MAX_CONFIG_IDS) {
          state.appliedConfigIds = state.appliedConfigIds.slice(-MAX_CONFIG_IDS);
        }
      }
      _save(state, ts);
      return { ok: true, dailyLimit: state.dailyLimit, monthlyLimit: state.monthlyLimit, allowedUntil: state.allowedUntil };
    } finally {
      lock.releaseLock();
    }
  }

  function status(now) {
    var res = _safeReadForStatus(now);
    if (!res.ok) {
      return {
        corrupted: true,
        enabled: false,
        allowed: false,
        reason: res.error,
        emergencyStop: true,
        dailyRequests: 0,
        dailyLimit: 100,
        monthlyRequests: 0,
        monthlyLimit: 2000,
        allowedUntil: null,
        consecutiveErrors: 0,
        cooldownUntil: null,
        lastError: res.error,
        relayConfigured: false,
        financialSource: 'unknown'
      };
    }
    var state = res.state;
    var relayOn = typeof AIHubConfig !== 'undefined' && AIHubConfig.get('GIGA_RELAY_ENABLED', 'false') === 'true';
    var relayUrl = typeof AIHubConfig !== 'undefined' ? String(AIHubConfig.get('GIGA_RELAY_URL', '') || '').trim() : '';
    return {
      corrupted: false,
      enabled: state.enabled,
      allowed: res.check.allowed,
      reason: res.check.code,
      emergencyStop: state.emergencyStop,
      dailyRequests: state.dailyRequests,
      dailyLimit: state.dailyLimit,
      monthlyRequests: state.monthlyRequests,
      monthlyLimit: state.monthlyLimit,
      allowedUntil: state.allowedUntil,
      consecutiveErrors: state.consecutiveErrors,
      cooldownUntil: state.cooldownUntil,
      lastRequestAt: state.lastRequestAt,
      lastError: state.lastError,
      relayConfigured: Boolean(relayOn && relayUrl),
      financialSource: state.financialSource || 'manual_unknown'
    };
  }

  function formatStatus(now) {
    var s = status(now);
    var untilText = s.allowedUntil
      ? Utilities.formatDate(new Date(s.allowedUntil), timezone(), 'dd.MM.yyyy')
      : 'не задано';
    return [
      '☁️ AI Hub Cloud — статус',
      '━━━━━━━━━━━━━━━━━━',
      '🔌 Cloud Relay: ' + (s.relayConfigured ? 'настроен (проверяется отдельно)' : 'не подключён'),
      '🛡 Защита GAS → Cloud: ' + (s.enabled ? 'включена' : 'выключена'),
      '🚨 Аварийная остановка: ' + (s.emergencyStop ? 'АКТИВНА' : 'нет'),
      '🚦 Разрешение запросов: ' + (s.allowed ? 'разрешено' : ('заблокировано (' + s.reason + ')')),
      '📅 Разрешено до: ' + untilText,
      '',
      '📊 Обращения AI Hub (GAS → Cloud)',
      'Сегодня: ' + s.dailyRequests + ' / ' + s.dailyLimit,
      'За месяц: ' + s.monthlyRequests + ' / ' + s.monthlyLimit,
      'Ошибок подряд: ' + s.consecutiveErrors + (s.lastError ? (' · последняя: ' + s.lastError) : ''),
      '',
      '💳 Биллинг Yandex Cloud',
      'Фактический расход: нет данных',
      'ℹ️ Лимиты AI Hub не заменяют биллинг облачной платформы.',
      '⚡ Токены ИИ не расходовались.'
    ].join('\n');
  }

  function formatLimits(now) {
    var s = status(now);
    var untilText = s.allowedUntil
      ? Utilities.formatDate(new Date(s.allowedUntil), timezone(), 'dd.MM.yyyy')
      : 'не задано';
    return [
      '⚙️ Лимиты Cloud Safety (GAS → Cloud)',
      '',
      '• Дневной лимит: ' + s.dailyLimit + ' запросов',
      '• Месячный лимит: ' + s.monthlyLimit + ' запросов',
      '• Пауза после 3 ошибок подряд: 10 минут',
      '• Разрешено до: ' + untilText,
      '',
      'Изменение лимитов и включение облака — только вручную через Dashboard с подтверждением владельца.',
      'ℹ️ Это защита Apps Script, а не жёсткий лимит биллинга облака.'
    ].join('\n');
  }

  function formatUsage(now) {
    var s = status(now);
    return [
      '📊 Использование Cloud Safety (GAS → Cloud)',
      '',
      '• Сегодня: ' + s.dailyRequests + ' / ' + s.dailyLimit,
      '• За месяц: ' + s.monthlyRequests + ' / ' + s.monthlyLimit,
      '• Последний запрос: ' + (s.lastRequestAt ? Utilities.formatDate(new Date(s.lastRequestAt), timezone(), 'dd.MM.yyyy HH:mm') : 'не выполнялись'),
      '• Источник финансовых данных облака: нет данных (ручной контроль)',
      '⚡ Генерации ИИ не выполнялись.'
    ].join('\n');
  }

  function formatMenu(now) {
    return formatStatus(now) + '\n\nКоманды: /cloud_status · /cloud_limits · /cloud_usage · /cloud_off · /cloud_stop';
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    reserveRequest: reserveRequest,
    reportResult: reportResult,
    disable: disable,
    emergencyStop: emergencyStop,
    recoverEmergencyStop: recoverEmergencyStop,
    setEnabled: setEnabled,
    updateLimits: updateLimits,
    status: status,
    formatStatus: formatStatus,
    formatLimits: formatLimits,
    formatUsage: formatUsage,
    formatMenu: formatMenu
  };
})();
