/**
 * AI Hub v1.5.0 — диагностика подключений GigaChat и Arena API БЕЗ генерации текста.
 * Ограничивает частоту принудительной проверки из Telegram (cooldown).
 */

var HubProviderDiagnostics = (function () {
  'use strict';

  var COOLDOWN_KEY = 'hub_diag_cooldown_';

  function explain(code) {
    var errors = {
      GIGA_KEY_MISSING: 'Ключ GigaChat (GIGA_AUTH) не сохранён в Script Properties.',
      GIGA_KEY_FORMAT: 'Неправильный формат Authorization Key (уберите пробелы, Basic/Bearer).',
      GIGA_SCOPE_INVALID: 'Неправильный Scope. Допустимые: GIGACHAT_API_PERS, GIGACHAT_API_B2B, GIGACHAT_API_CORP.',
      GIGA_OAUTH_HTTP_400: 'Сервер отклонил параметры авторизации (HTTP 400).',
      GIGA_OAUTH_HTTP_401: 'Неверный или отозванный Authorization Key (HTTP 401).',
      GIGA_OAUTH_HTTP_403: 'Сервер отказал в доступе к авторизации (HTTP 403). Проверьте scope и проект.',
      GIGA_OAUTH_HTTP_429: 'Превышен лимит запросов к OAuth (HTTP 429). Подождите немного.',
      GIGA_API_HTTP_400: 'API отклонил запрос (HTTP 400).',
      GIGA_API_HTTP_401: 'API отклонил OAuth-токен (HTTP 401).',
      GIGA_API_HTTP_402: 'Проверьте доступные пакеты токенов и оплату (HTTP 402).',
      GIGA_API_HTTP_403: 'Нет прав на выполнение операции (HTTP 403).',
      GIGA_API_HTTP_404: 'Метод API недоступен или адрес устарел (HTTP 404).',
      GIGA_API_HTTP_429: 'Превышено ограничение количества запросов (HTTP 429).',
      GIGA_TLS_ERROR: 'Ошибка проверки TLS-сертификата (вероятно, отсутствует корневой сертификат НУЦ Минцифры в Google Apps Script).',
      GIGA_TIMEOUT: 'Истекло время ожидания ответа сервера GigaChat.',
      GIGA_NETWORK_UNAVAILABLE: 'Сервер GigaChat недоступен из Google Apps Script (возможна блокировка порта 9443).',
      GIGA_NETWORK_ERROR: 'Ошибка сетевого подключения к GigaChat (проверьте docs/GIGACHAT.md).',
      GAS_QUOTA_EXCEEDED: 'Превышена квота Google Apps Script.',
      GIGA_TOKEN_EXPIRED: 'Сервер вернул просроченный OAuth-токен.',
      GIGA_TOKEN_EXPIRY_INVALID: 'Некорректное поле expires_at в ответе OAuth.',
      GIGA_TOKEN_NOT_RETURNED: 'Сервер OAuth не вернул access_token.',
      GIGA_MODELS_INVALID: 'Не удалось распознать список моделей GigaChat.',
      GIGA_OAUTH_URL_REJECTED: 'Адрес OAuth не входит в список разрешённых официальных URL.',
      GIGA_API_URL_REJECTED: 'Адрес GigaChat API не входит в список разрешённых официальных URL.',
      GIGA_PATH_REJECTED: 'Запрошен неразрешённый путь API.',
      GIGA_INVALID_RESPONSE: 'Сервер GigaChat вернул некорректный JSON.',
      FINANCE_BUSY: 'Финансовая база временно занята другим запросом. Повторите через пару секунд.'
    };

    var key = String(code || '');
    if (Object.prototype.hasOwnProperty.call(errors, key)) {
      return errors[key];
    }
    if (/^GIGA_(OAUTH|API)_HTTP_\d{3}$/.test(key)) {
      return 'Ошибка сервера GigaChat: HTTP ' + key.slice(-3) + '.';
    }
    return 'Неизвестная ошибка подключения.';
  }

  function checkCooldown(bucket) {
    var ttl = HubFinanceConfig.number('DIAG_COOLDOWN_SECONDS') || 15;
    if (ttl <= 0) return { ok: true };
    var cache = HubFinanceConfig.cache();
    var k = COOLDOWN_KEY + bucket;
    if (cache.get(k)) {
      return {
        ok: false,
        message: '⏳ Диагностика недавно запускалась. Подождите ' + ttl + ' сек., чтобы не нагружать API.'
      };
    }
    cache.put(k, '1', ttl);
    return { ok: true };
  }

  function checkGiga(options) {
    var opts = options || {};
    if (opts.enforceCooldown) {
      var cd = checkCooldown('giga');
      if (!cd.ok) return cd.message;
    }

    var started = Date.now();
    var lines = ['🔧 Диагностика GigaChat', ''];

    try {
      var key = HubFinanceConfig.get('GIGA_AUTH');
      if (!key) {
        throw new Error('GIGA_KEY_MISSING');
      }
      lines.push('✅ Ключ сохранён');

      var scope = HubGigaConnection.resolvedScope();
      lines.push('ℹ️ Scope: ' + scope);

      var info = HubGigaConnection.apiBaseInfo();
      lines.push('ℹ️ API Base: ' + info.url + (info.legacy ? ' (⚠️ устаревает 25.12.2026)' : ''));

      HubGigaConnection.getAccessToken(true);
      lines.push('✅ Авторизация OAuth успешна');

      var models = HubGigaConnection.getModels();
      lines.push('✅ API доступен');
      lines.push('🧠 Доступных моделей: ' + models.length);
      models.slice(0, 12).forEach(function (model) {
        lines.push('  • ' + model);
      });

      try {
        var balance = HubGigaConnection.getBalance();
        if (balance.available) {
          lines.push('');
          lines.push('💰 Пакеты GigaChat:');
          balance.packages.forEach(function (item) {
            lines.push('• ' + item.name + ': ' + item.remaining);
          });
        } else if (balance.reason === 'PAY_AS_YOU_GO_OR_FORBIDDEN') {
          lines.push('');
          lines.push('⚪ Баланс пакетов недоступен (HTTP 403 — тариф pay-as-you-go).');
        } else {
          lines.push('');
          lines.push('⚪ Автоматический баланс недоступен (' + balance.reason + ').');
        }
      } catch (balErr) {
        lines.push('');
        lines.push('⚠️ Не удалось получить баланс: ' + explain(balErr.message));
      }

      lines.push('');
      lines.push('🟢 Авторизация и API работают.');
      lines.push('Платная генерация не выполнялась.');
    } catch (error) {
      lines.push('');
      lines.push('🔴 Ошибка подключения');
      lines.push('Код: ' + (typeof AIHubSecurity !== 'undefined' ? AIHubSecurity.sanitizeError(error) : String(error && error.message || 'ERROR')));
      lines.push(explain(error && error.message));
      lines.push('');
      lines.push('ℹ️ Проверка TLS не отключается. Подробнее: docs/GIGACHAT.md');
    }

    lines.push('');
    lines.push('⏱ Проверка: ' + ((Date.now() - started) / 1000).toFixed(2) + ' сек.');
    return lines.join('\n');
  }

  function checkArena(options) {
    var opts = options || {};
    if (opts.enforceCooldown) {
      var cd = checkCooldown('arena');
      if (!cd.ok) return cd.message;
    }

    var started = Date.now();
    var lines = ['🔧 Диагностика Arena API', ''];
    var key = HubFinanceConfig.get('ARENA_KEY');
    if (!key) {
      return '🔴 Ключ Arena API не сохранён в Script Properties.';
    }
    lines.push('✅ Ключ сохранён');

    try {
      var base = String(HubFinanceConfig.get('ARENA_API_BASE') || 'https://api.arena.ai/v1').replace(/\/+$/, '');
      if (base !== 'https://api.arena.ai/v1') {
        throw new Error('ARENA_URL_REJECTED');
      }

      var response = UrlFetchApp.fetch(base + '/models', {
        method: 'get',
        headers: {
          Authorization: 'Bearer ' + key,
          Accept: 'application/json'
        },
        muteHttpExceptions: true,
        validateHttpsCertificates: true,
        followRedirects: false
      });

      var status = response.getResponseCode();
      var headers = response.getHeaders ? response.getHeaders() : {};
      var traceId = headers['X-Arena-Trace-ID'] || headers['x-arena-trace-id'] || '';

      if (status !== 200) {
        lines.push('❌ HTTP ' + status);
        if (status === 401) lines.push('Проверьте ключ Arena API.');
        if (status === 402) lines.push('Недостаточно средств на балансе Arena.');
        if (status === 403) lines.push('Нет доступа к API.');
        if (status === 429) {
          var retry = headers['Retry-After'] || headers['retry-after'] || '';
          lines.push('Превышено ограничение запросов.' + (retry ? ' Retry-After: ' + retry + ' сек.' : ''));
        }
        if (traceId) lines.push('Trace ID: ' + String(traceId).slice(0, 64));
      } else {
        var data = JSON.parse(response.getContentText());
        if (!Array.isArray(data.data)) {
          lines.push('⚠️ Неизвестный формат списка моделей.');
        } else {
          lines.push('✅ Авторизация успешна');
          lines.push('✅ API доступен');
          lines.push('🧠 Доступных моделей: ' + data.data.length);
          data.data.slice(0, 10).forEach(function (m) {
            if (m && m.id) lines.push('  • ' + String(m.id));
          });
          lines.push('');
          lines.push('🟢 Список моделей получен (GET /v1/models).');
          lines.push('⚪ Автоматического API баланса в документации Arena нет — используется ручная синхронизация.');
          lines.push('Платная генерация не выполнялась.');
        }
      }
    } catch (error) {
      lines.push('🔴 Ошибка сетевого подключения к Arena API.');
    }

    lines.push('');
    lines.push('⏱ Проверка: ' + ((Date.now() - started) / 1000).toFixed(2) + ' сек.');
    return lines.join('\n');
  }

  function checkAll(options) {
    var opts = options || {};
    if (opts.enforceCooldown) {
      var cd = checkCooldown('all');
      if (!cd.ok) return cd.message;
    }
    return [
      checkGiga({ enforceCooldown: false }),
      '',
      '━━━━━━━━━━━━━━',
      '',
      checkArena({ enforceCooldown: false })
    ].join('\n');
  }

  return {
    checkGiga: checkGiga,
    checkArena: checkArena,
    checkAll: checkAll,
    explain: explain
  };
})();

function diagnoseGigaChat() {
  var result = HubProviderDiagnostics.checkGiga({ enforceCooldown: false });
  console.log(result);
  return result;
}

function diagnoseArena() {
  var result = HubProviderDiagnostics.checkArena({ enforceCooldown: false });
  console.log(result);
  return result;
}

function diagnoseAllProviders() {
  var result = HubProviderDiagnostics.checkAll({ enforceCooldown: false });
  console.log(result);
  return result;
}

function openFinanceDiagnostics() {
  var report = HubProviderDiagnostics.checkAll({ enforceCooldown: false });
  console.log(report);
  try {
    var ui = SpreadsheetApp.getUi();
    ui.alert('AI Hub — Диагностика', report, ui.ButtonSet.OK);
  } catch (e) {
    // outside UI
  }
  return report;
}
