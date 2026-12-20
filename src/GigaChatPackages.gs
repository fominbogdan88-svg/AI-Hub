/**
 * AI Hub v2.2.0 — GigaChat Freemium Packages
 *
 * Раздельные остатки четырёх пакетов (Lite, Pro, Max, Ultra).
 * - Не выполняет внешние API-запросы.
 * - Не использует хардкод персональных остатков или сроков (по умолчанию null / unknown).
 * - При неизвестном остатке НИКОГДА не считает его нулевым.
 * - Проверяет срок действия пакета (expiresOn, Asia/Krasnoyarsk).
 * - Поддерживает атомарное резервирование, идемпотентность (requestId) и лимит 1 поток.
 * - Запрещает тихий сброс расходов между ручными снимками без явной сверки.
 */

var AIHubGigaPackages = (function () {
  'use strict';

  var STORAGE_KEY = 'AIHUB_GIGA_PACKAGES_V22';
  var ACTIVE_KEY = 'AIHUB_GIGA_ACTIVE_RES_V22';

  var MODELS = {
    lite: { title: 'GigaChat Lite', icon: '🟢' },
    pro: { title: 'GigaChat Pro', icon: '🔵' },
    max: { title: 'GigaChat Max', icon: '🔴' },
    ultra: { title: 'GigaChat Ultra', icon: '🟣' }
  };

  var RECOMMENDED_LIMITS = {
    lite: { daily: 100000, monthly: 3000000 },
    pro: { daily: 40000, monthly: 1000000 },
    max: { daily: 25000, monthly: 600000 },
    ultra: { daily: 50000, monthly: 1000000 }
  };

  function getProperties() {
    return PropertiesService.getScriptProperties();
  }

  function isEnabled() {
    return getProperties().getProperty('GIGA_PACKAGES_ENABLED') === 'true';
  }

  function maxConcurrency() {
    var val = Number(getProperties().getProperty('GIGA_MAX_CONCURRENT_REQUESTS') || '1');
    return Number.isInteger(val) && val >= 1 ? Math.min(val, 1) : 1;
  }

  function emptyState() {
    var packages = {};
    Object.keys(MODELS).forEach(function (id) {
      packages[id] = {
        id: id,
        title: MODELS[id].title,
        balance: null,
        snapshotAt: null,
        source: 'unknown',
        initialAllocation: null,
        expiresOn: null,
        usageSinceSnapshot: 0,
        reservedTokens: 0,
        dailyLimit: null,
        monthlyLimit: null,
        apiModelIds: [],
        updatedAt: null
      };
    });

    return {
      version: 2,
      provider: 'gigachat',
      tariff: 'unknown',
      packages: packages,
      seenRequestIds: [],
      concurrency: 1,
      updatedAt: null
    };
  }

  function load() {
    var raw = getProperties().getProperty(STORAGE_KEY);
    if (!raw) return emptyState();
    try {
      var state = JSON.parse(raw);
      if (!state || state.version !== 2 || !state.packages) {
        throw new Error('INVALID_GIGA_PACKAGE_STATE');
      }
      if (!Array.isArray(state.seenRequestIds)) state.seenRequestIds = [];
      return state;
    } catch (error) {
      throw new Error('GIGA_PACKAGE_STORAGE_ERROR');
    }
  }

  function save(state) {
    state.updatedAt = new Date().toISOString();
    getProperties().setProperty(STORAGE_KEY, JSON.stringify(state));
  }

  function validAmount(value) {
    return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
  }

  function validateDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    var d = new Date(value + 'T00:00:00Z');
    return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
  }

  function assertPackage(id) {
    if (!Object.prototype.hasOwnProperty.call(MODELS, id)) {
      throw new Error('UNKNOWN_GIGA_PACKAGE');
    }
  }

  function todayYmd(now) {
    var tz = (typeof AIHubConfig !== 'undefined' && AIHubConfig.timezone)
      ? AIHubConfig.timezone()
      : 'Asia/Krasnoyarsk';
    return Utilities.formatDate(now || new Date(), tz, 'yyyy-MM-dd');
  }

  function isExpired(id, now) {
    assertPackage(id);
    var state = load();
    var item = state.packages[id];
    if (!item.expiresOn || !validateDate(item.expiresOn)) return false;
    return todayYmd(now) > item.expiresOn;
  }

  function syncManualSnapshot(input, options) {
    var opts = options || {};
    if (opts.ownerConfirmed !== true) {
      throw new Error('OWNER_CONFIRMATION_REQUIRED');
    }
    if (!input || !input.balances || !validateDate(input.expiresOn)) {
      throw new Error('INVALID_GIGA_SNAPSHOT');
    }
    var ids = Object.keys(MODELS);
    ids.forEach(function (id) {
      if (!validAmount(input.balances[id])) {
        throw new Error('INVALID_BALANCE_' + id);
      }
    });

    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var state = load();
      var now = new Date().toISOString();

      ids.forEach(function (id) {
        var item = state.packages[id];
        if (item.usageSinceSnapshot !== 0 && opts.reconcileMode !== 'explicit_confirmed') {
          throw new Error('LEDGER_RECONCILIATION_REQUIRED');
        }
        item.balance = input.balances[id];
        item.snapshotAt = input.snapshotAt || now;
        item.source = 'manual';
        item.expiresOn = input.expiresOn;
        if (opts.reconcileMode === 'explicit_confirmed') {
          item.usageSinceSnapshot = 0;
        }
        item.updatedAt = now;
      });

      state.tariff = input.tariff || 'Freemium';
      save(state);
      return state;
    } finally {
      lock.releaseLock();
    }
  }

  function getEstimatedBalance(id) {
    assertPackage(id);
    var state = load();
    var item = state.packages[id];
    if (!validAmount(item.balance) || !validAmount(item.usageSinceSnapshot)) {
      return null;
    }
    var reserved = validAmount(item.reservedTokens) ? item.reservedTokens : 0;
    return Math.max(0, item.balance - item.usageSinceSnapshot - reserved);
  }

  /**
   * Атомарное резервирование токенов с учётом идемпотентности и лимита 1 поток.
   */
  function reserveTokens(id, requestId, amount, now) {
    assertPackage(id);
    if (!requestId || typeof requestId !== 'string') {
      return { ok: false, code: 'INVALID_REQUEST_ID' };
    }
    if (!validAmount(amount) || amount <= 0) {
      return { ok: false, code: 'INVALID_TOKEN_AMOUNT' };
    }

    var lock = LockService.getScriptLock();
    if (!lock.tryLock(2000)) {
      return { ok: false, code: 'GIGA_CONCURRENCY_BUSY' };
    }
    try {
      var state = load();
      if (state.seenRequestIds.indexOf(requestId) >= 0) {
        return { ok: false, code: 'DUPLICATE_REQUEST' };
      }

      var activeRaw = getProperties().getProperty(ACTIVE_KEY);
      if (activeRaw) {
        try {
          var active = JSON.parse(activeRaw);
          if (active && Date.now() < active.expiresAt) {
            return { ok: false, code: 'GIGA_CONCURRENCY_LIMIT_1' };
          }
        } catch (ignored) {}
      }

      var item = state.packages[id];
      if (item.expiresOn && validateDate(item.expiresOn) && todayYmd(now) > item.expiresOn) {
        return { ok: false, code: 'PACKAGE_EXPIRED' };
      }
      if (!validAmount(item.balance)) {
        return { ok: false, code: 'PACKAGE_BALANCE_UNKNOWN' };
      }
      var avail = Math.max(0, item.balance - item.usageSinceSnapshot - (item.reservedTokens || 0));
      if (avail < amount) {
        return { ok: false, code: 'PACKAGE_INSUFFICIENT_TOKENS', available: avail };
      }

      var resId = 'gres_' + Utilities.getUuid().slice(0, 12);
      item.reservedTokens = (item.reservedTokens || 0) + amount;
      item.updatedAt = new Date().toISOString();
      save(state);

      getProperties().setProperty(ACTIVE_KEY, JSON.stringify({
        reservationId: resId,
        packageId: id,
        requestId: requestId,
        amount: amount,
        expiresAt: Date.now() + 120000
      }));

      return { ok: true, reservationId: resId, packageId: id, reserved: amount };
    } finally {
      lock.releaseLock();
    }
  }

  function commitTokens(id, reservationId, requestId, actualTokens) {
    assertPackage(id);
    if (!validAmount(actualTokens)) {
      return { ok: false, code: 'INVALID_TOKEN_AMOUNT' };
    }
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var state = load();
      var item = state.packages[id];
      var activeRaw = getProperties().getProperty(ACTIVE_KEY);
      var active = activeRaw ? JSON.parse(activeRaw) : null;
      if (active && active.reservationId === reservationId) {
        item.reservedTokens = Math.max(0, (item.reservedTokens || 0) - active.amount);
        getProperties().deleteProperty(ACTIVE_KEY);
      }
      if (state.seenRequestIds.indexOf(requestId) < 0) {
        item.usageSinceSnapshot = (item.usageSinceSnapshot || 0) + actualTokens;
        state.seenRequestIds.push(requestId);
        if (state.seenRequestIds.length > 100) {
          state.seenRequestIds = state.seenRequestIds.slice(-100);
        }
        save(state);

        if (isEnabled() && typeof HubFinanceLedger !== 'undefined' && actualTokens > 0) {
          try {
            HubFinanceLedger.recordRequest({
              id: requestId,
              provider: 'giga',
              model: 'pkg:' + id,
              usage: { total_tokens: actualTokens },
              source: 'package_snapshot'
            });
          } catch (ignored) {}
        }
      }
      return { ok: true, packageId: id, usageSinceSnapshot: item.usageSinceSnapshot };
    } finally {
      lock.releaseLock();
    }
  }

  function releaseReservation(id, reservationId) {
    assertPackage(id);
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var activeRaw = getProperties().getProperty(ACTIVE_KEY);
      if (!activeRaw) return { ok: true };
      var active = JSON.parse(activeRaw);
      if (active && active.reservationId === reservationId) {
        var state = load();
        var item = state.packages[id];
        item.reservedTokens = Math.max(0, (item.reservedTokens || 0) - active.amount);
        save(state);
        getProperties().deleteProperty(ACTIVE_KEY);
      }
      return { ok: true };
    } finally {
      lock.releaseLock();
    }
  }

  function formatNumber(value) {
    if (!validAmount(value)) return 'Нет данных';
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function formatDate(value) {
    if (!validateDate(value)) return 'Неизвестно';
    return value.split('-').reverse().join('.');
  }

  function sourceTitle(source) {
    var titles = { manual: 'Ручной снимок', api: 'Подтверждено API', unknown: 'Нет данных' };
    return titles[source] || 'Нет данных';
  }

  function makeProgress(current, initial) {
    if (!validAmount(current) || !validAmount(initial) || initial === 0) return '';
    var percent = Math.max(0, Math.min(100, Math.round((current / initial) * 100)));
    var filled = Math.round(percent / 10);
    return '█'.repeat(filled) + '░'.repeat(10 - filled) + ' ' + percent + '%';
  }

  function formatReport() {
    var state = load();
    var lines = [
      '🟢 GigaChat API',
      '━━━━━━━━━━━━━━━━━━',
      '💎 Тариф: ' + (state.tariff === 'unknown' ? 'Нет данных' : state.tariff),
      '🔄 Макс. одновременных запросов: ' + maxConcurrency(),
      ''
    ];
    var total = 0;
    var known = 0;
    var ids = ['ultra', 'max', 'pro', 'lite'];

    ids.forEach(function (id) {
      var item = state.packages[id];
      var model = MODELS[id];
      lines.push(model.icon + ' ' + model.title);
      if (!validAmount(item.balance) || !validAmount(item.usageSinceSnapshot)) {
        lines.push('⚪ Остаток неизвестен', '');
        return;
      }
      var current = Math.max(0, item.balance - item.usageSinceSnapshot);
      var bar = makeProgress(current, item.initialAllocation);
      if (bar) lines.push(bar);
      lines.push('📦 Остаток на момент снимка: ' + formatNumber(item.balance));
      if (item.usageSinceSnapshot > 0) {
        lines.push('📉 Учтено после снимка: ' + formatNumber(item.usageSinceSnapshot));
        lines.push('🧮 Расчётный остаток: ' + formatNumber(current));
      }
      lines.push('📅 До: ' + formatDate(item.expiresOn) + (isExpired(id) ? ' (ИСТЁК)' : ''));
      lines.push('📊 ' + sourceTitle(item.source));
      if (item.snapshotAt) {
        lines.push('🕐 ' + Utilities.formatDate(new Date(item.snapshotAt), 'Asia/Krasnoyarsk', 'dd.MM.yyyy HH:mm'));
      }
      total += current;
      known += 1;
      lines.push('');
    });

    lines.push('━━━━━━━━━━━━━━━━━━');
    lines.push(known === ids.length ? ('📦 Сумма остатков: ' + formatNumber(total)) : ('📦 Известно пакетов: ' + known + ' из ' + ids.length));
    lines.push('ℹ️ Пакеты не взаимозаменяемы.');
    lines.push('⚡ Генерации ИИ не выполнялись.');
    return lines.join('\n');
  }

  function getRecommendedLimits() {
    return JSON.parse(JSON.stringify(RECOMMENDED_LIMITS));
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    isEnabled: isEnabled,
    maxConcurrency: maxConcurrency,
    load: load,
    isExpired: isExpired,
    syncManualSnapshot: syncManualSnapshot,
    getEstimatedBalance: getEstimatedBalance,
    reserveTokens: reserveTokens,
    commitTokens: commitTokens,
    releaseReservation: releaseReservation,
    formatReport: formatReport,
    getRecommendedLimits: getRecommendedLimits
  };
})();
