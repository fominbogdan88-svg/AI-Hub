/**
 * AI Hub v1.5.0 — единый модуль авторизации и HTTP-клиента GigaChat API.
 *
 * - Проверяет формат Authorization Key (GIGA_AUTH) до отправки запроса.
 * - Разрешает только официальные OAuth и API URL (validateHttpsCertificates: true ВСЕГДА).
 * - Поддерживает https://api.giga.chat/v1 (основной) и legacy https://gigachat.devices.sberbank.ru/api/v1
 *   с предупреждением до даты отключения (25.12.2026).
 * - Кеширует OAuth-токен по SHA-256 отпечатку ключа и scope (автоматический сброс при смене).
 * - Реализует официальный GET /v1/balance (пакеты предоплаченных токенов; HTTP 403 для pay-as-you-go).
 * - Классифицирует сетевые/TLS ошибки для точной диагностики в Apps Script.
 */

var HubGigaConnection = (function () {
  'use strict';

  var CFG = HubFinanceConfig;
  var ALLOWED_SCOPES = ['GIGACHAT_API_PERS', 'GIGACHAT_API_B2B', 'GIGACHAT_API_CORP'];
  var OFFICIAL_OAUTH_URL = 'https://ngw.devices.sberbank.ru:9443/api/v2/oauth';
  var OFFICIAL_API_BASE = 'https://api.giga.chat/v1';
  var LEGACY_API_BASE = 'https://gigachat.devices.sberbank.ru/api/v1';

  function userAgent() {
    var ver = (typeof AIHUB_APP !== 'undefined' && AIHUB_APP.VERSION) ? AIHUB_APP.VERSION : '1.5.0';
    return 'AI-Hub/' + ver;
  }

  function secret(authOverride) {
    var raw = authOverride !== undefined && authOverride !== null
      ? authOverride
      : CFG.get('GIGA_AUTH');

    if (!raw) {
      throw new Error('GIGA_KEY_MISSING');
    }

    var key = String(raw).trim().replace(/^Basic\s+/i, '');
    if (!key || /\s/.test(key) || /^Bearer/i.test(key)) {
      throw new Error('GIGA_KEY_FORMAT');
    }
    return key;
  }

  function resolvedScope() {
    var scope = String(CFG.get('GIGA_SCOPE') || 'GIGACHAT_API_PERS').trim();
    if (ALLOWED_SCOPES.indexOf(scope) === -1) {
      throw new Error('GIGA_SCOPE_INVALID');
    }
    return scope;
  }

  function cacheKey(authOverride) {
    return 'hub_giga_oauth_' + CFG.sha256Short(
      secret(authOverride) + ':' + resolvedScope(),
      24
    );
  }

  function oauthUrl() {
    var url = String(CFG.get('GIGA_OAUTH_URL') || OFFICIAL_OAUTH_URL).trim();
    if (url !== OFFICIAL_OAUTH_URL) {
      throw new Error('GIGA_OAUTH_URL_REJECTED');
    }
    return url;
  }

  function apiBaseInfo() {
    var base = String(CFG.get('GIGA_API_BASE') || OFFICIAL_API_BASE).trim().replace(/\/+$/, '');
    if (base === 'https://api.giga.chat') base = OFFICIAL_API_BASE;
    if (base === 'https://gigachat.devices.sberbank.ru/api') base = LEGACY_API_BASE;

    if (base === OFFICIAL_API_BASE) {
      return { url: OFFICIAL_API_BASE, legacy: false };
    }
    if (base === LEGACY_API_BASE) {
      return { url: LEGACY_API_BASE, legacy: true };
    }
    throw new Error('GIGA_API_URL_REJECTED');
  }

  function apiBase() {
    return apiBaseInfo().url;
  }

  function classifyNetworkError(error) {
    var message = String(error && error.message || '');
    if (/ssl|certificate|tls|handshake/i.test(message)) {
      return 'GIGA_TLS_ERROR';
    }
    if (/timeout|timed out/i.test(message)) {
      return 'GIGA_TIMEOUT';
    }
    if (/address unavailable|dns|resolve|connect/i.test(message)) {
      return 'GIGA_NETWORK_UNAVAILABLE';
    }
    if (/quota|too many times/i.test(message)) {
      return 'GAS_QUOTA_EXCEEDED';
    }
    return 'GIGA_NETWORK_ERROR';
  }

  function request(url, options) {
    var response;
    try {
      response = UrlFetchApp.fetch(url, options);
    } catch (error) {
      throw new Error(classifyNetworkError(error));
    }

    var status = response.getResponseCode();
    var text = '';
    var data = null;
    try {
      text = response.getContentText();
      data = JSON.parse(text);
    } catch (ignored) {
      data = null;
    }

    return {
      status: status,
      data: data,
      headers: response.getHeaders ? response.getHeaders() : {}
    };
  }

  function invalidate(authOverride) {
    try {
      CFG.cache().remove(cacheKey(authOverride));
    } catch (ignored) {
      // ignore if key is missing/invalid
    }
    // Совместимость со старым ключом кеша v1.2.x
    CFG.cache().removeAll(['GIGA_ACCESS', 'GIGA_ACCESS_FP']);
  }

  function getAccessToken(forceRefresh, authOverride) {
    var authorizationKey = secret(authOverride);
    var scope = resolvedScope();
    var key = 'hub_giga_oauth_' + CFG.sha256Short(authorizationKey + ':' + scope, 24);
    var netErrKey = 'hub_giga_net_err_' + CFG.sha256Short(scope, 12);

    if (!forceRefresh && !authOverride) {
      var cached = CFG.cache().get(key);
      if (cached) {
        return cached;
      }
      var cachedErr = CFG.cache().get(netErrKey);
      if (cachedErr) {
        throw new Error(cachedErr);
      }
    }

    var result;
    try {
      result = request(oauthUrl(), {
        method: 'post',
        headers: {
          Authorization: 'Basic ' + authorizationKey,
          RqUID: Utilities.getUuid(),
          Accept: 'application/json',
          'User-Agent': userAgent()
        },
        contentType: 'application/x-www-form-urlencoded',
        payload: 'scope=' + encodeURIComponent(scope),
        muteHttpExceptions: true,
        validateHttpsCertificates: true,
        followRedirects: false
      });
    } catch (netErr) {
      var netCode = String(netErr && netErr.message || '');
      if (!authOverride && /^GIGA_(TLS|NETWORK|TIMEOUT)/.test(netCode)) {
        // Кешируем сетевую/TLS ошибку на 10 минут для обычных запросов (/balance и др.)
        CFG.cache().put(netErrKey, netCode, 600);
      }
      throw netErr;
    }
    if (!authOverride) {
      CFG.cache().remove(netErrKey);
    }

    if (result.status !== 200) {
      if (result.status === 401 || result.status === 403) {
        CFG.cache().remove(key);
      }
      throw new Error('GIGA_OAUTH_HTTP_' + result.status);
    }

    var data = result.data;
    if (!data || !data.access_token) {
      throw new Error('GIGA_TOKEN_NOT_RETURNED');
    }

    var expiresAt = Number(data.expires_at);
    if (!Number.isFinite(expiresAt)) {
      throw new Error('GIGA_TOKEN_EXPIRY_INVALID');
    }

    var expiryMs = expiresAt < 100000000000 ? expiresAt * 1000 : expiresAt;
    var remainingSeconds = Math.floor((expiryMs - Date.now()) / 1000);
    if (remainingSeconds <= 0) {
      throw new Error('GIGA_TOKEN_EXPIRED');
    }

    var ttl = Math.min(Math.max(remainingSeconds - 120, 0), 21600);
    if (ttl > 0 && !authOverride) {
      CFG.cache().put(key, data.access_token, ttl);
    }

    return data.access_token;
  }

  function get(path, allowRetry, authOverride) {
    var allowedPaths = ['/models'];
    if (CFG.bool('GIGA_BALANCE_ENDPOINT_VERIFIED')) {
      allowedPaths.push('/balance');
    }
    if (allowedPaths.indexOf(path) === -1) {
      throw new Error('GIGA_PATH_REJECTED');
    }

    var token = getAccessToken(false, authOverride);
    var result = request(apiBase() + path, {
      method: 'get',
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/json',
        'User-Agent': userAgent()
      },
      muteHttpExceptions: true,
      validateHttpsCertificates: true,
      followRedirects: false
    });

    if (result.status === 401 && allowRetry !== false) {
      invalidate(authOverride);
      return get(path, false, authOverride);
    }

    if (result.status === 403 && path === '/balance') {
      return { __forbiddenBalance: true, status: 403 };
    }

    if (result.status !== 200) {
      throw new Error('GIGA_API_HTTP_' + result.status);
    }

    if (!result.data) {
      throw new Error('GIGA_INVALID_RESPONSE');
    }

    return result.data;
  }

  function postChat(body, allowRetry) {
    var info = apiBaseInfo();
    var token = getAccessToken(false);
    var result = request(info.url + '/chat/completions', {
      method: 'post',
      contentType: 'application/json',
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/json',
        'User-Agent': userAgent()
      },
      payload: JSON.stringify(body),
      muteHttpExceptions: true,
      validateHttpsCertificates: true,
      followRedirects: false
    });

    if (result.status === 401 && allowRetry !== false) {
      invalidate();
      return postChat(body, false);
    }

    return Object.assign(result, { legacy: info.legacy, baseUrl: info.url });
  }

  function getModels(authOverride) {
    var response = get('/models', true, authOverride);
    if (!Array.isArray(response.data)) {
      throw new Error('GIGA_MODELS_INVALID');
    }
    return response.data
      .map(function (model) { return String(model && model.id || ''); })
      .filter(Boolean);
  }

  function getBalance(authOverride) {
    if (!CFG.bool('GIGA_BALANCE_ENDPOINT_VERIFIED')) {
      return {
        available: false,
        reason: 'ENDPOINT_NOT_VERIFIED'
      };
    }

    var cache = CFG.cache();
    var key = 'hub_giga_bal_' + CFG.sha256Short(secret(authOverride) + ':' + resolvedScope(), 24);
    if (!authOverride) {
      var cached = cache.get(key);
      if (cached) {
        try {
          var parsed = JSON.parse(cached);
          parsed.cacheHit = true;
          return parsed;
        } catch (ignored) {
          cache.remove(key);
        }
      }
    }

    var response = get('/balance', true, authOverride);
    if (response && response.__forbiddenBalance) {
      return {
        available: false,
        reason: 'PAY_AS_YOU_GO_OR_FORBIDDEN',
        note: 'Метод GET /v1/balance доступен только для предоплаченных пакетов токенов (pay-as-you-go возвращает HTTP 403).'
      };
    }

    if (!Array.isArray(response.balance)) {
      return {
        available: false,
        reason: 'UNSUPPORTED_RESPONSE'
      };
    }

    var packages = response.balance
      .filter(function (item) {
        return item &&
          item.value !== null &&
          item.value !== undefined &&
          String(item.value).trim() !== '' &&
          Number.isFinite(Number(item.value));
      })
      .map(function (item) {
        return {
          name: String(item.usage || 'Пакет'),
          remaining: Number(item.value)
        };
      });

    if (!packages.length) {
      return {
        available: false,
        reason: 'NO_PACKAGE_DATA'
      };
    }

    var result = {
      available: true,
      source: 'provider',
      packages: packages,
      updatedAt: new Date().toISOString(),
      cacheHit: false
    };

    var ttl = CFG.number('BALANCE_CACHE_SECONDS') || 300;
    if (!authOverride && ttl > 0) {
      cache.put(key, JSON.stringify(result), ttl);
    }

    return result;
  }

  return {
    ALLOWED_SCOPES: ALLOWED_SCOPES,
    OFFICIAL_OAUTH_URL: OFFICIAL_OAUTH_URL,
    OFFICIAL_API_BASE: OFFICIAL_API_BASE,
    apiBaseInfo: apiBaseInfo,
    resolvedScope: resolvedScope,
    classifyNetworkError: classifyNetworkError,
    getAccessToken: getAccessToken,
    getModels: getModels,
    getBalance: getBalance,
    postChat: postChat,
    invalidate: invalidate
  };
})();
