/**
 * AI Hub v1.5.0 — финансовая книга операций поверх существующей Google Таблицы.
 *
 * - Все денежные расчёты выполняются в целочисленных нано-единицах (1e9) без float-дрейфа.
 * - Идемпотентная запись транзакций по SHA-256 от стабильного ID обращения к API.
 * - Не перечитывает всю таблицу на каждом сообщении (кеш агрегатов + сброс при записи).
 * - Атомарное резервирование бюджета для параллельных запросов (lock НЕ удерживается во время HTTP).
 * - Уведомления о достижении порогов 50% / 75% / 90% (без спама).
 * - Безопасное чтение старых счётчиков AIHubStats (не выдумывает разделение input/output).
 */

var HubFinanceLedger = (function () {
  'use strict';

  var CFG = HubFinanceConfig;
  var SHEET = 'FinanceTransactions';
  var RESERVATIONS_KEY = 'HUB_FIN_RESERVATIONS_V1';
  var TX_CACHE_KEY = 'HUB_FIN_RECENT_TX_IDS';
  var SYNC_FALLBACK_KEY = 'HUB_FIN_SYNC_FALLBACK_';
  var HEADERS = [
    'transactionId',
    'timestamp',
    'provider',
    'model',
    'type',
    'inputTokens',
    'outputTokens',
    'totalTokens',
    'amount',
    'currency',
    'costKnown',
    'pricingSnapshot',
    'source'
  ];

  function normalizeProvider(provider) {
    var p = String(provider || '').toLowerCase().trim();
    if (p === 'giga') return 'gigachat';
    return p;
  }

  function safeSheet() {
    var ss = CFG.spreadsheet();
    if (!ss) return null;
    return ss.getSheetByName(SHEET);
  }

  function initialize() {
    return CFG.withLock(function () {
      var ss = CFG.spreadsheet();
      if (!ss) {
        throw new Error('SPREADSHEET_NOT_CONFIGURED');
      }
      var sheet = ss.getSheetByName(SHEET);
      if (!sheet) {
        sheet = ss.insertSheet(SHEET);
      }
      if (sheet.getLastRow() === 0) {
        sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
        sheet.setFrozenRows(1);
      }
      var existing = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
      if (JSON.stringify(existing) !== JSON.stringify(HEADERS)) {
        throw new Error('FINANCE_SCHEMA_MISMATCH');
      }
      // Переносим прежний ручной SYNC fallback (если пользователь ввёл баланс до инициализации листа)
      ['arena', 'gigachat'].forEach(function (prov) {
        var raw = CFG.properties().getProperty(SYNC_FALLBACK_KEY + prov);
        if (raw) {
          try {
            var fb = JSON.parse(raw);
            sheet.appendRow([
              'balance_migrated_' + CFG.sha256Short(prov + ':' + fb.syncedAt, 16),
              new Date(fb.syncedAt),
              prov,
              '',
              'SYNC',
              '', '', '',
              CFG.fromNano(fb.amountNano),
              CFG.safeCell(fb.currency || 'USD'),
              true,
              '',
              'manual_migrated'
            ]);
            CFG.properties().deleteProperty(SYNC_FALLBACK_KEY + prov);
          } catch (ignored) {
            // ignore corrupted fallback
          }
        }
      });
      invalidateSummary('arena');
      invalidateSummary('gigachat');
      return { ok: true, sheet: SHEET, initialized: true };
    });
  }

  function hashId(id) {
    if (!id) throw new Error('TRANSACTION_ID_REQUIRED');
    return 'tx_' + CFG.sha256Short(String(id), 40);
  }

  function invalidateSummary(provider) {
    var p = normalizeProvider(provider);
    CFG.cache().remove('finance_summary_' + p);
  }

  function loadRecentTxIds() {
    var raw = CFG.cache().get(TX_CACHE_KEY);
    if (!raw) return [];
    try {
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function rememberTxId(txId) {
    var list = loadRecentTxIds();
    if (list.indexOf(txId) === -1) {
      list.push(txId);
      CFG.cache().put(TX_CACHE_KEY, JSON.stringify(list.slice(-150)), 21600);
    }
  }

  function legacyStats(provider) {
    var key = provider === 'arena' ? 'arena' : 'giga';
    var total = Number(CFG.properties().getProperty('TOTAL_' + key) || 0);
    var calls = Number(CFG.properties().getProperty('CALLS_' + key) || 0);
    return {
      totalTokens: Number.isFinite(total) ? total : 0,
      calls: Number.isFinite(calls) ? calls : 0
    };
  }

  function dayKey(date) {
    return Utilities.formatDate(date || new Date(), CFG.get('TIMEZONE'), 'yyyyMMdd');
  }

  function monthKey(date) {
    return Utilities.formatDate(date || new Date(), CFG.get('TIMEZONE'), 'yyyyMM');
  }

  function weekStartMs(now) {
    var d = now ? new Date(now.getTime()) : new Date();
    var isoWd = Number(Utilities.formatDate(d, CFG.get('TIMEZONE'), 'u')) || 1;
    var daysBack = isoWd - 1;
    var start = new Date(d.getTime() - daysBack * 86400000);
    var ymd = Utilities.formatDate(start, CFG.get('TIMEZONE'), 'yyyy-MM-dd');
    return Date.parse(ymd + 'T00:00:00Z') - 7 * 3600000;
  }

  function loadReservations() {
    var raw = CFG.properties().getProperty(RESERVATIONS_KEY);
    if (!raw) return [];
    try {
      var list = JSON.parse(raw);
      if (!Array.isArray(list)) return [];
      var now = Date.now();
      return list.filter(function (r) { return r && r.expiresAt > now; });
    } catch (e) {
      return [];
    }
  }

  function saveReservations(list) {
    var now = Date.now();
    var active = list.filter(function (r) { return r && r.expiresAt > now; }).slice(-30);
    CFG.properties().setProperty(RESERVATIONS_KEY, JSON.stringify(active));
  }

  function reservedNanoFor(provider) {
    var p = normalizeProvider(provider);
    var list = loadReservations();
    var sum = 0;
    list.forEach(function (r) {
      if (r.provider === p) sum += Number(r.amountNano) || 0;
    });
    return sum;
  }

  function checkAndFormatAlerts(provider, sum) {
    if (!CFG.bool('NOTIFY_EXPENSES')) return [];
    var alerts = [];
    var thresholds = [];
    if (CFG.bool('ALERT_50')) thresholds.push(50);
    if (CFG.bool('ALERT_75')) thresholds.push(75);
    if (CFG.bool('ALERT_90')) thresholds.push(90);
    if (!thresholds.length) return alerts;

    // 1. Пороги от дневного / месячного лимита расходов
    var checks = [];
    var dailyCap = CFG.number('ARENA_DAILY_SPEND_LIMIT');
    if (provider === 'arena' && dailyCap !== null && dailyCap > 0) {
      checks.push({
        scope: 'daily_' + dayKey(new Date()),
        label: 'дневного лимита расходов Arena',
        pct: (sum.today.knownSpentNano / CFG.toNano(dailyCap)) * 100
      });
    }
    var monthlyCap = CFG.number('ARENA_MONTHLY_SPEND_LIMIT');
    if (provider === 'arena' && monthlyCap !== null && monthlyCap > 0) {
      checks.push({
        scope: 'monthly_' + monthKey(new Date()),
        label: 'месячного лимита расходов Arena',
        pct: (sum.month.knownSpentNano / CFG.toNano(monthlyCap)) * 100
      });
    }
    if (sum.initialBalanceNano !== null && sum.initialBalanceNano > 0 && sum.knownSpentNano > 0) {
      checks.push({
        scope: 'sync_' + (sum.syncedAt || 'init').slice(0, 19),
        label: 'синхронизированного баланса ' + (provider === 'arena' ? 'Arena' : 'GigaChat'),
        pct: (sum.knownSpentNano / sum.initialBalanceNano) * 100
      });
    }

    checks.forEach(function (c) {
      thresholds.forEach(function (th) {
        if (c.pct >= th) {
          var propKey = 'FIN_ALERT_' + provider + '_' + c.scope + '_' + th;
          if (!CFG.properties().getProperty(propKey)) {
            CFG.properties().setProperty(propKey, new Date().toISOString());
            alerts.push('⚠️ Достигнуто ' + th + '% ' + c.label + ' (' + c.pct.toFixed(1) + '%).');
          }
        }
      });
    });

    return alerts;
  }

  function reserveBudget(provider, model, inputEstimate, maxOutput) {
    var normProvider = normalizeProvider(provider);
    if (normProvider !== 'arena') {
      return { ok: true, reservationId: null, estimatedNano: 0 };
    }

    var pricing = HubFinancePricing.getPrice(normProvider, model);
    if (!pricing && CFG.bool('BLOCK_UNKNOWN_PRICING')) {
      return {
        ok: false,
        code: 'FINANCE_UNKNOWN_PRICING',
        error: '🛡 Запрос к Arena API заблокирован: для модели «' + model +
          '» не задан проверенный тариф. Задайте тариф в панели «💰 Финансы» или отключите блокировку неизвестных цен.'
      };
    }

    var estNano = pricing
      ? HubFinancePricing.estimateNano(normProvider, model, inputEstimate, maxOutput)
      : 0;
    if (estNano === null) estNano = 0;

    var maxReq = CFG.number('ARENA_MAX_REQUEST_COST');
    if (maxReq !== null && estNano > 0 && estNano > CFG.toNano(maxReq)) {
      return {
        ok: false,
        code: 'FINANCE_REQUEST_COST_LIMIT',
        error: '🛡 Запрос к Arena API заблокирован: оценка стоимости (' +
          CFG.formatMoneyNano(estNano, pricing && pricing.currency) +
          ') превышает лимит на один запрос (' + CFG.formatMoneyNano(CFG.toNano(maxReq), 'USD') + ').'
      };
    }

    return CFG.withLock(function () {
      var list = loadReservations();
      var reserved = 0;
      list.forEach(function (r) {
        if (r.provider === normProvider) reserved += Number(r.amountNano) || 0;
      });

      var sum = summaryInternal(normProvider);
      var dailyCap = CFG.number('ARENA_DAILY_SPEND_LIMIT');
      if (dailyCap !== null && estNano > 0 && (sum.today.knownSpentNano + reserved + estNano) > CFG.toNano(dailyCap)) {
        return {
          ok: false,
          code: 'FINANCE_DAILY_SPEND_LIMIT',
          error: '🛡 Исчерпан дневной денежный лимит Arena API (' +
            CFG.formatMoneyNano(CFG.toNano(dailyCap), 'USD') + '). Автоперехода нет.'
        };
      }

      var monthlyCap = CFG.number('ARENA_MONTHLY_SPEND_LIMIT');
      if (monthlyCap !== null && estNano > 0 && (sum.month.knownSpentNano + reserved + estNano) > CFG.toNano(monthlyCap)) {
        return {
          ok: false,
          code: 'FINANCE_MONTHLY_SPEND_LIMIT',
          error: '🛡 Исчерпан месячный денежный лимит Arena API (' +
            CFG.formatMoneyNano(CFG.toNano(monthlyCap), 'USD') + '). Автоперехода нет.'
        };
      }

      var minBal = CFG.number('ARENA_MIN_BALANCE');
      if (minBal !== null && sum.balanceNano !== null && estNano > 0) {
        if ((sum.balanceNano - reserved - estNano) < CFG.toNano(minBal)) {
          return {
            ok: false,
            code: 'FINANCE_MIN_BALANCE_REACHED',
            error: '🛡 Достигнут минимальный защитный остаток баланса Arena (' +
              CFG.formatMoneyNano(CFG.toNano(minBal), sum.currency) + '). Запрос заблокирован.'
          };
        }
      }

      var resId = 'res_' + Utilities.getUuid().slice(0, 12);
      var ttlSec = CFG.number('RESERVATION_TTL_SECONDS') || 120;
      list.push({
        id: resId,
        provider: normProvider,
        model: String(model || ''),
        amountNano: estNano,
        expiresAt: Date.now() + ttlSec * 1000
      });
      saveReservations(list);

      return { ok: true, reservationId: resId, estimatedNano: estNano };
    });
  }

  function releaseReservation(reservationId) {
    if (!reservationId) return;
    try {
      CFG.withLock(function () {
        var list = loadReservations().filter(function (r) { return r.id !== reservationId; });
        saveReservations(list);
      });
    } catch (ignored) {
      // Истечёт автоматически по TTL
    }
  }

  function recordRequest(request) {
    if (!request || !request.id || !request.model || !request.provider) {
      throw new Error('INVALID_TRANSACTION');
    }

    var normProvider = normalizeProvider(request.provider);
    var txId = hashId(normProvider + ':' + request.id);
    var calculated = HubFinancePricing.calculate(normProvider, request.model, request.usage);
    var tokens = calculated.tokens || {};

    return CFG.withLock(function () {
      var sheet = safeSheet();
      if (!sheet) {
        // Финансовый лист ещё не инициализирован — безопасно не падаем и не теряем данные
        return Object.assign({}, calculated, { ledgerPendingInit: true, transactionId: txId, alerts: [] });
      }

      if (loadRecentTxIds().indexOf(txId) >= 0) {
        return { duplicate: true, transactionId: txId, alerts: [] };
      }

      var lastRow = sheet.getLastRow();
      if (lastRow > 1) {
        var finder = sheet.getRange(2, 1, lastRow - 1, 1).createTextFinder(txId);
        if (finder && finder.matchEntireCell(true).useRegularExpression(false).findNext()) {
          rememberTxId(txId);
          return { duplicate: true, transactionId: txId, alerts: [] };
        }
      }

      sheet.appendRow([
        txId,
        new Date(),
        CFG.safeCell(normProvider),
        CFG.safeCell(request.model),
        'REQUEST',
        tokens.input == null ? '' : tokens.input,
        tokens.output == null ? '' : tokens.output,
        tokens.total == null ? '' : tokens.total,
        calculated.known ? CFG.fromNano(calculated.amountNano) : '',
        calculated.known ? CFG.safeCell(calculated.currency) : '',
        Boolean(calculated.known),
        calculated.known ? JSON.stringify(calculated.pricingSnapshot) : '',
        CFG.safeCell(request.source || 'api_usage')
      ]);

      if (typeof SpreadsheetApp !== 'undefined' && typeof SpreadsheetApp.flush === 'function') {
        SpreadsheetApp.flush();
      }
      rememberTxId(txId);
      invalidateSummary(normProvider);

      var alerts = [];
      try {
        var sum = summaryInternal(normProvider);
        alerts = checkAndFormatAlerts(normProvider, sum);
      } catch (ignored) {
        alerts = [];
      }

      return Object.assign({}, calculated, { transactionId: txId, alerts: alerts });
    });
  }

  function setBalance(provider, amount, currency, bonusExpiresAt) {
    var normProvider = normalizeProvider(provider);
    if (['arena', 'gigachat'].indexOf(normProvider) < 0) {
      throw new Error('INVALID_PROVIDER');
    }
    if (amount === null || amount === undefined || String(amount).trim() === '') {
      throw new Error('INVALID_BALANCE');
    }
    var amountNum = Number(amount);
    if (!Number.isFinite(amountNum) || amountNum < 0) {
      throw new Error('INVALID_BALANCE');
    }
    var cleanCur = String(currency || 'USD').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'USD';
    var amountNano = CFG.toNano(amount);
    var nowIso = new Date().toISOString();

    if (bonusExpiresAt !== undefined) {
      CFG.set(normProvider.toUpperCase() + '_BONUS_EXPIRES', String(bonusExpiresAt || '').trim().slice(0, 32));
    }

    return CFG.withLock(function () {
      var sheet = safeSheet();
      if (!sheet) {
        // Сохраняем безопасный снимок до первого initializeFinanceEngine()
        CFG.properties().setProperty(SYNC_FALLBACK_KEY + normProvider, JSON.stringify({
          amountNano: amountNano,
          currency: cleanCur,
          syncedAt: nowIso
        }));
      } else {
        sheet.appendRow([
          'balance_' + Utilities.getUuid(),
          new Date(nowIso),
          normProvider,
          '',
          'SYNC',
          '', '', '',
          CFG.fromNano(amountNano),
          CFG.safeCell(cleanCur),
          true,
          '',
          'manual'
        ]);
        if (typeof SpreadsheetApp !== 'undefined' && typeof SpreadsheetApp.flush === 'function') {
          SpreadsheetApp.flush();
        }
      }
      invalidateSummary(normProvider);
      return { ok: true, provider: normProvider, balance: CFG.fromNano(amountNano), currency: cleanCur, syncedAt: nowIso };
    });
  }

  function emptyBucket() {
    return { requests: 0, pricedRequests: 0, unknownCosts: 0, tokens: 0, knownSpentNano: 0 };
  }

  function summaryInternal(provider) {
    var normProvider = normalizeProvider(provider);
    var legacy = legacyStats(normProvider);
    var result = {
      provider: normProvider,
      initialized: false,
      balanceNano: null,
      balance: null,
      initialBalanceNano: null,
      currency: null,
      syncedAt: null,
      bonusExpiresAt: CFG.get(normProvider.toUpperCase() + '_BONUS_EXPIRES') || null,
      knownSpentNano: 0,
      knownSpent: 0,
      unknownCosts: 0,
      requests: 0,
      pricedRequests: 0,
      tokens: 0,
      lastCostNano: null,
      lastCost: null,
      forecast: null,
      reservedNano: reservedNanoFor(normProvider),
      today: emptyBucket(),
      week: emptyBucket(),
      month: emptyBucket(),
      all: emptyBucket(),
      legacy: legacy
    };

    var sheet = safeSheet();
    var fbRaw = CFG.properties().getProperty(SYNC_FALLBACK_KEY + normProvider);
    if (!sheet) {
      if (fbRaw) {
        try {
          var fb = JSON.parse(fbRaw);
          result.balanceNano = Number(fb.amountNano);
          result.initialBalanceNano = Number(fb.amountNano);
          result.balance = CFG.fromNano(result.balanceNano);
          result.currency = fb.currency || 'USD';
          result.syncedAt = fb.syncedAt;
        } catch (ignored) {
          // ignore
        }
      }
      return result;
    }

    result.initialized = true;
    var lastRow = sheet.getLastRow();
    var rows = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues() : [];

    var now = new Date();
    var curDay = dayKey(now);
    var curMonth = monthKey(now);
    var wkStart = weekStartMs(now);

    // Сортируем SYNC/REQUEST хронологически по timestamp, чтобы старый SYNC не сбрасывал новые записи
    var indexed = rows
      .map(function (row, idx) {
        var ts = row[1] instanceof Date ? row[1].getTime() : Date.parse(row[1]);
        return { row: row, idx: idx, ts: Number.isFinite(ts) ? ts : 0 };
      })
      .filter(function (item) { return normalizeProvider(item.row[2]) === normProvider; })
      .sort(function (a, b) { return a.ts !== b.ts ? a.ts - b.ts : a.idx - b.idx; });

    indexed.forEach(function (item) {
      var row = item.row;
      var type = String(row[4] || '');
      var rowDate = item.ts ? new Date(item.ts) : now;

      if (type === 'SYNC') {
        var syncNano = 0;
        try {
          syncNano = CFG.toNano(row[8]);
        } catch (ignored) {
          return;
        }
        result.initialBalanceNano = syncNano;
        result.balanceNano = syncNano;
        result.currency = String(row[9] || 'USD');
        result.syncedAt = rowDate.toISOString();
        result.knownSpentNano = 0;
        result.unknownCosts = 0;
        result.requests = 0;
        result.pricedRequests = 0;
        result.tokens = 0;
        result.lastCostNano = null;
        return;
      }

      if (type !== 'REQUEST') return;

      var tok = Number(row[7]) || 0;
      var known = row[10] === true || String(row[10]).toLowerCase() === 'true';
      var rowCur = String(row[9] || '');
      var matchingCurrency = result.currency === null || result.currency === rowCur;
      var costNano = null;

      if (known && row[8] !== '' && row[8] !== null && row[8] !== undefined && Number.isFinite(Number(row[8]))) {
        try {
          costNano = CFG.toNano(row[8]);
        } catch (ignored) {
          costNano = null;
        }
      }

      var isToday = dayKey(rowDate) === curDay;
      var isMonth = monthKey(rowDate) === curMonth;
      var isWeek = rowDate.getTime() >= wkStart;

      function applyBucket(bucket) {
        bucket.requests++;
        bucket.tokens += tok;
        if (costNano !== null && matchingCurrency) {
          bucket.pricedRequests++;
          bucket.knownSpentNano += costNano;
        } else {
          bucket.unknownCosts++;
        }
      }

      applyBucket(result.all);
      if (isMonth) applyBucket(result.month);
      if (isWeek) applyBucket(result.week);
      if (isToday) applyBucket(result.today);

      // Статистика с последней синхронизации (для остатка)
      result.requests++;
      result.tokens += tok;
      if (costNano === null || !matchingCurrency) {
        result.unknownCosts++;
        result.lastCostNano = null;
        return;
      }
      if (result.currency === null) {
        result.currency = rowCur || 'USD';
      }
      result.knownSpentNano += costNano;
      result.pricedRequests++;
      result.lastCostNano = costNano;
      if (result.balanceNano !== null) {
        result.balanceNano -= costNano;
      }
    });

    result.balance = result.balanceNano !== null ? CFG.fromNano(result.balanceNano) : null;
    result.knownSpent = CFG.fromNano(result.knownSpentNano);
    result.lastCost = result.lastCostNano !== null ? CFG.fromNano(result.lastCostNano) : null;

    var minReq = CFG.number('MIN_FORECAST_REQUESTS') || 5;
    if (
      result.balanceNano !== null &&
      result.unknownCosts === 0 &&
      result.pricedRequests >= minReq &&
      result.knownSpentNano > 0
    ) {
      var avgNano = result.knownSpentNano / result.pricedRequests;
      if (avgNano > 0) {
        result.forecast = Math.max(0, Math.floor(result.balanceNano / avgNano));
      }
    }

    return result;
  }

  function summary(provider) {
    var normProvider = normalizeProvider(provider);
    var cacheKey = 'finance_summary_' + normProvider;
    var cached = CFG.cache().get(cacheKey);
    if (cached) {
      try {
        var parsed = JSON.parse(cached);
        parsed.cacheHit = true;
        parsed.reservedNano = reservedNanoFor(normProvider);
        return parsed;
      } catch (ignored) {
        CFG.cache().remove(cacheKey);
      }
    }

    var result = summaryInternal(normProvider);
    result.cacheHit = false;
    var ttl = CFG.number('STATS_CACHE_SECONDS') || 15;
    if (ttl > 0) {
      CFG.cache().put(cacheKey, JSON.stringify(result), ttl);
    }
    return result;
  }

  function setWalletBalance(wallet, amount, currency, note) {
    if (['auto', 'all'].indexOf(wallet) < 0) {
      throw new Error('INVALID_WALLET');
    }
    if (amount === null || amount === undefined || String(amount).trim() === '') {
      throw new Error('INVALID_BALANCE');
    }
    var num = Number(String(amount).replace(',', '.'));
    if (!Number.isFinite(num) || num < 0) {
      throw new Error('INVALID_BALANCE');
    }
    var cleanCur = String(currency || 'USD').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'USD';
    var rec = {
      wallet: wallet,
      amountNano: CFG.toNano(String(amount).replace(',', '.')),
      currency: cleanCur,
      syncedAt: new Date().toISOString(),
      source: 'manual_confirmed',
      note: String(note || '').trim().slice(0, 120)
    };
    CFG.properties().setProperty('HUB_ARENA_WALLET_' + wallet.toUpperCase(), JSON.stringify(rec));
    invalidateSummary('arena');
    return {
      ok: true,
      wallet: wallet,
      amount: CFG.fromNano(rec.amountNano),
      currency: cleanCur,
      syncedAt: rec.syncedAt
    };
  }

  function walletsSummary() {
    function readWallet(w) {
      var raw = CFG.properties().getProperty('HUB_ARENA_WALLET_' + w.toUpperCase());
      if (!raw) return null;
      try {
        var r = JSON.parse(raw);
        return {
          wallet: w,
          amountNano: Number(r.amountNano),
          amount: CFG.fromNano(r.amountNano),
          currency: r.currency || 'USD',
          syncedAt: r.syncedAt || null,
          source: r.source || 'manual_confirmed'
        };
      } catch (e) {
        return null;
      }
    }
    var autoW = readWallet('auto');
    var allW = readWallet('all');
    var sameCur = autoW && allW && autoW.currency === allW.currency;
    var totalNano = (autoW || allW)
      ? ((autoW ? autoW.amountNano : 0) + (allW && (!autoW || sameCur) ? allW.amountNano : 0))
      : null;
    return {
      auto: autoW,
      all: allW,
      totalNano: totalNano,
      total: totalNano !== null ? CFG.fromNano(totalNano) : null,
      currency: (autoW && autoW.currency) || (allW && allW.currency) || (CFG.get('ARENA_CURRENCY') || 'USD')
    };
  }

  return {
    SHEET: SHEET,
    HEADERS: HEADERS,
    initialize: initialize,
    recordRequest: recordRequest,
    setBalance: setBalance,
    setWalletBalance: setWalletBalance,
    walletsSummary: walletsSummary,
    reserveBudget: reserveBudget,
    releaseReservation: releaseReservation,
    summary: summary,
    invalidateSummary: invalidateSummary
  };
})();

function initializeFinanceEngine() {
  return HubFinanceLedger.initialize();
}
