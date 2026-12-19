/**
 * AI Hub v1.5.0 — централизованная конфигурация финансовой системы.
 * Работает поверх существующих Script Properties и CacheService (без второго хранилища).
 */

var HubFinanceConfig = (function () {
  'use strict';

  var MONEY_SCALE = 1000000000; // 1e9 (нано-единицы валюты: $0.000000001)

  var DEFAULTS = Object.freeze({
    GIGA_SCOPE: 'GIGACHAT_API_PERS',
    GIGA_OAUTH_URL: 'https://ngw.devices.sberbank.ru:9443/api/v2/oauth',
    GIGA_API_BASE: 'https://api.giga.chat/v1',
    // Подтверждено по официальной документации developers.sber.ru (get-balance, 19.11.2026).
    // Для тарифов pay-as-you-go API вернёт HTTP 403 — обрабатывается штатно без ошибки.
    GIGA_BALANCE_ENDPOINT_VERIFIED: true,

    ARENA_API_BASE: 'https://api.arena.ai/v1',

    GIGA_DAILY_LIMIT: 3000,
    GIGA_MONTHLY_LIMIT: 60000,

    ARENA_DAILY_LIMIT: 10000,
    ARENA_MONTHLY_LIMIT: 200000,

    ARENA_CURRENCY: 'USD',
    ARENA_DAILY_SPEND_LIMIT: '',
    ARENA_MONTHLY_SPEND_LIMIT: '',
    ARENA_MAX_REQUEST_COST: '',
    ARENA_MIN_BALANCE: '',

    BALANCE_CACHE_SECONDS: 300,
    STATS_CACHE_SECONDS: 15,
    DIAG_COOLDOWN_SECONDS: 15,
    RESERVATION_TTL_SECONDS: 120,

    TIMEZONE: 'Asia/Krasnoyarsk',

    BLOCK_UNKNOWN_PRICING: true,
    NOTIFY_EXPENSES: true,
    ALERT_50: true,
    ALERT_75: true,
    ALERT_90: true,

    MIN_FORECAST_REQUESTS: 5
  });

  function properties() {
    return PropertiesService.getScriptProperties();
  }

  function cache() {
    return CacheService.getScriptCache();
  }

  function get(key) {
    var value = properties().getProperty(key);
    if (value !== null && value !== '') {
      return value;
    }
    if (key === 'GIGA_API_BASE') {
      var legacyBase = properties().getProperty('GIGA_BASE_URL');
      if (legacyBase !== null && legacyBase !== '') {
        var clean = String(legacyBase).trim().replace(/\/+$/, '');
        return /\/v1$/i.test(clean) ? clean : clean + '/v1';
      }
    }
    return Object.prototype.hasOwnProperty.call(DEFAULTS, key)
      ? DEFAULTS[key]
      : null;
  }

  function set(key, value) {
    if (value === null || value === undefined || value === '') {
      properties().deleteProperty(key);
      return;
    }
    properties().setProperty(key, String(value));
  }

  function number(key) {
    var raw = get(key);
    if (raw === null || raw === '') {
      return null;
    }
    var value = Number(raw);
    if (!Number.isFinite(value) || value < 0) {
      throw new Error('INVALID_CONFIG_' + key);
    }
    return value;
  }

  function bool(key) {
    var raw = get(key);
    if (raw === null || raw === '') return false;
    return String(raw).toLowerCase() === 'true';
  }

  function formatDate(date) {
    return Utilities.formatDate(
      date || new Date(),
      get('TIMEZONE'),
      'dd.MM.yyyy HH:mm'
    );
  }

  function parseDecimalToNano(raw) {
    if (raw === null || raw === undefined) return null;
    var str = String(raw).trim().replace(',', '.');
    if (!str) return null;
    var match = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(str);
    if (!match) {
      var num = Number(str);
      if (!Number.isFinite(num)) return null;
      return Math.round(num * MONEY_SCALE);
    }
    var sign = match[1] === '-' ? -1 : 1;
    var intPart = Number(match[2]);
    var fracStr = (match[3] || '').slice(0, 9);
    while (fracStr.length < 9) fracStr += '0';
    var fracPart = Number(fracStr);
    // Округление десятого знака
    if ((match[3] || '').length > 9 && Number(match[3][9]) >= 5) {
      fracPart += 1;
    }
    var result = sign * (intPart * MONEY_SCALE + fracPart);
    return Number.isSafeInteger(result) ? result : null;
  }

  function toNano(value) {
    var parsed = parseDecimalToNano(value);
    if (parsed === null || !Number.isSafeInteger(parsed)) {
      throw new Error('FINANCE_INVALID_MONEY_VALUE');
    }
    return parsed;
  }

  function fromNano(nano) {
    if (nano === null || nano === undefined || !Number.isFinite(Number(nano))) {
      return null;
    }
    return Number(nano) / MONEY_SCALE;
  }

  function formatMoneyNano(nano, currency) {
    if (nano === null || nano === undefined || !Number.isFinite(Number(nano))) {
      return 'Неизвестно';
    }
    var intVal = Math.round(Number(nano));
    var cur = currency || get('ARENA_CURRENCY') || 'USD';
    var prefix = cur === 'USD' ? '$' : '';
    var suffix = cur === 'USD' ? '' : (' ' + cur);

    if (intVal === 0) {
      return prefix + '0' + suffix;
    }
    var sign = intVal < 0 ? '-' : '';
    var absVal = Math.abs(intVal);
    var whole = Math.floor(absVal / MONEY_SCALE);
    var frac = String(absVal % MONEY_SCALE);
    while (frac.length < 9) frac = '0' + frac;
    // Показываем до 6 знаков (или до 9 если сумма очень маленькая)
    var fracTrimmed = frac.slice(0, 6).replace(/0+$/, '');
    if (whole === 0 && !fracTrimmed && absVal > 0) {
      return sign + 'менее ' + prefix + '0.000001' + suffix;
    }
    return sign + prefix + whole + (fracTrimmed ? ('.' + fracTrimmed) : '') + suffix;
  }

  function spreadsheet() {
    if (typeof SpreadsheetApp === 'undefined') return null;
    var id = get('SPREADSHEET_ID');
    try {
      if (id && typeof SpreadsheetApp.openById === 'function') {
        return SpreadsheetApp.openById(id);
      }
    } catch (e) {
      // Fallback к привязанной таблице ниже
    }
    try {
      return SpreadsheetApp.getActiveSpreadsheet();
    } catch (e2) {
      return null;
    }
  }

  function withLock(callback, timeoutMs) {
    var lock = LockService.getScriptLock();
    if (!lock.tryLock(timeoutMs || 5000)) {
      throw new Error('FINANCE_BUSY');
    }
    try {
      return callback();
    } finally {
      lock.releaseLock();
    }
  }

  function sha256Short(text, length) {
    var digest = Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      String(text),
      Utilities.Charset.UTF_8
    );
    var len = length || 24;
    if (typeof Utilities.base64EncodeWebSafe === 'function') {
      return Utilities.base64EncodeWebSafe(digest).slice(0, len);
    }
    return digest
      .map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); })
      .join('')
      .slice(0, len);
  }

  function safeCell(value) {
    var text = String(value == null ? '' : value).slice(0, 1000);
    return /^[\s]*[=+\-@\t\r]/.test(text) ? ("'" + text) : text;
  }

  return {
    MONEY_SCALE: MONEY_SCALE,
    DEFAULTS: DEFAULTS,
    get: get,
    set: set,
    number: number,
    bool: bool,
    cache: cache,
    properties: properties,
    spreadsheet: spreadsheet,
    formatDate: formatDate,
    toNano: toNano,
    fromNano: fromNano,
    formatMoneyNano: formatMoneyNano,
    withLock: withLock,
    sha256Short: sha256Short,
    safeCell: safeCell
  };
})();
