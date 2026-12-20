/**
 * AI Hub v1.5.0 — локальный обработчик финансовых и диагностических команд (0 токенов LLM!).
 *
 * - Точный индекс фраз + нормализация (регистр, ё->е, пробелы, пунктуация).
 * - Безопасное распознавание опечаток (ограниченный Levenshtein) ТОЛЬКО для безопасных
 *   команд чтения и диагностики — никогда не используется для опасных действий.
 * - Запрос /balance НЕ запускает диагностику всех провайдеров и НЕ выполняет платных запросов.
 * - Ошибка базы данных НИКОГДА не отправляет команду в LLM повторно.
 */

var HubFinanceLocalEngine = (function () {
  'use strict';

  var COMMANDS = {
    balance: [
      '/balance', '/money', '/credits', '/tokens',
      'баланс', 'деньги', 'кредиты', 'кридиты', 'токены',
      'мой баланс', 'покажи баланс', 'покажи деньги',
      'сколько денег', 'сколько денег осталось', 'сколько осталось денег',
      'сколько у меня денег', 'сколько кредитов', 'сколько кредитов осталось',
      'сколько кридитов', 'сколько кридитов осталось', 'сколько осталось кредитов',
      'сколько осталось кридитов', 'сколько токенов', 'сколько токенов осталось',
      'сколько осталось токенов', 'че по деньгам', 'что по деньгам',
      'че там по деньгам', 'че по балансу', 'что с балансом',
      'остаток средств', 'остаток денег', 'остаток кредитов', 'остаток токенов',
      'сколько бабок осталось', 'скок денег', 'скоко денег', 'скок осталось денег',
      'покажи остаток', 'финансы', 'финансовая статистика', 'скок токенов', 'скок кредитов'
    ],
    arenaBalance: [
      '/arena_balance',
      'баланс арены', 'баланс арена', 'баланс arena',
      'сколько денег на арене', 'сколько осталось на арене', 'сколько на арене',
      'сколько осталось в arena', 'кредиты арены', 'остаток arena',
      'деньги arena', 'сколько долларов осталось'
    ],
    gigaBalance: [
      '/giga_balance',
      'баланс гигачата', 'баланс гигачат', 'баланс gigachat',
      'сколько осталось в гигачате', 'токены гигачата', 'сколько токенов в гигачате',
      'остаток гигачата', 'бесплатные токены', 'сколько бесплатных токенов',
      'пакеты гигачата'
    ],
    forecast: [
      '/forecast',
      'прогноз', 'на сколько хватит', 'на сколько хватит денег',
      'когда закончатся деньги', 'когда закончатся кредиты',
      'сколько запросов осталось', 'сколько еще запросов',
      'сколько еще могу запросов сделать', 'сколько могу сделать запросов',
      'сколько осталось запросов'
    ],
    lastCost: [
      '/lastcost',
      'стоимость запроса', 'сколько стоил запрос', 'сколько стоил последний запрос',
      'цена последнего запроса', 'последний расход', 'сколько потратил на последний запрос'
    ],
    expenses: [
      '/expenses',
      'расходы', 'покажи расходы', 'сколько потратил', 'сколько денег потратил',
      'сколько потрачено', 'сколько ушло денег', 'траты', 'покажи траты'
    ],
    usageToday: ['/usage_today', 'расход за сегодня', 'сколько сегодня потратил'],
    usageWeek: ['/usage_week', 'расход за неделю', 'сколько за неделю потратил'],
    usageMonth: ['/usage_month', 'расход за месяц', 'сколько за месяц потратил'],
    limits: [
      '/limits',
      'лимиты', 'мои лимиты', 'какие лимиты', 'лимит токенов', 'ограничения бюджета'
    ],
    pricing: [
      '/pricing',
      'тарифы', 'цены моделей', 'стоимость моделей', 'прайс'
    ],
    speed: [
      '/speed',
      'скорость', 'задержка', 'пинг', 'почему медленно', 'сколько отвечаешь'
    ],
    gigaCheck: [
      '/check_giga',
      'проверь гигачат', 'проверь gigachat', 'проверка гигачата',
      'гигачат работает', 'почему гигачат не работает', 'что с гигачатом',
      'че с гигачатом', 'диагностика гигачата', 'гигачат не работает'
    ],
    arenaCheck: [
      '/check_arena',
      'проверь арену', 'проверь arena', 'проверка арены',
      'арена работает', 'что с ареной', 'диагностика арены'
    ],
    diagnostics: [
      '/diagnostics', '/providers', '/provider_status',
      'диагностика', 'проверка подключения', 'проверь подключение',
      'проверь нейросети', 'какие нейросети работают', 'что с нейросетями',
      'статус нейросетей', 'все ли работает'
    ]
  };

  // Все команды выше — строго чтение/диагностика. Опасные команды сюда НЕ включаются.
  var FUZZY_SAFE = [
    'balance', 'arenaBalance', 'gigaBalance', 'forecast',
    'lastCost', 'expenses', 'limits', 'pricing', 'speed'
  ];

  function normalize(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[?!.,:;…"'«»()[\]{}]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  var INDEX = Object.create(null);
  var FUZZY_KEYS = [];

  Object.keys(COMMANDS).forEach(function (command) {
    COMMANDS[command].forEach(function (phrase) {
      var norm = normalize(phrase);
      INDEX[norm] = command;
      if (FUZZY_SAFE.indexOf(command) >= 0 && norm.indexOf('/') !== 0 && norm.length >= 5) {
        FUZZY_KEYS.push({ phrase: norm, command: command });
      }
    });
  });

  function levenshtein(a, b, maxDist) {
    if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
    var prevPrev = null;
    var prev = [];
    for (var j = 0; j <= b.length; j++) prev[j] = j;
    for (var i = 1; i <= a.length; i++) {
      var cur = [i];
      var rowMin = i;
      for (var k = 1; k <= b.length; k++) {
        var cost = a[i - 1] === b[k - 1] ? 0 : 1;
        var val = Math.min(cur[k - 1] + 1, prev[k] + 1, prev[k - 1] + cost);
        // Damerau-Levenshtein: перестановка соседних букв (например «баласн» -> «баланс») = 1 правка
        if (i > 1 && k > 1 && prevPrev && a[i - 1] === b[k - 2] && a[i - 2] === b[k - 1]) {
          val = Math.min(val, prevPrev[k - 2] + 1);
        }
        cur[k] = val;
        if (val < rowMin) rowMin = val;
      }
      if (rowMin > maxDist) return maxDist + 1;
      prevPrev = prev;
      prev = cur;
    }
    return prev[b.length];
  }

  function resolve(text) {
    var normalized = normalize(text);
    if (!normalized) return null;

    if (INDEX[normalized]) {
      return INDEX[normalized];
    }

    if (/^(сколько|скок|скоко) (у меня )?(денег|кредитов|кридитов|токенов|бабок)( осталось)?$/.test(normalized)) {
      return 'balance';
    }
    if (/^(покажи|скажи) (мой )?(баланс|остаток денег|остаток средств|расходы)$/.test(normalized)) {
      return normalized.indexOf('расход') >= 0 ? 'expenses' : 'balance';
    }
    if (/^почему (не работает )?(гигачат|gigachat)( не работает)?$/.test(normalized)) {
      return 'gigaCheck';
    }

    // Опечатки — ТОЛЬКО для коротких безопасных команд чтения (не для слэш-команд!)
    if (normalized.indexOf('/') !== 0 && normalized.length >= 5 && normalized.length <= 32) {
      var maxDist = normalized.length >= 9 ? 2 : 1;
      var best = null;
      var bestDist = maxDist + 1;
      for (var i = 0; i < FUZZY_KEYS.length; i++) {
        var item = FUZZY_KEYS[i];
        var d = levenshtein(normalized, item.phrase, maxDist);
        if (d < bestDist) {
          bestDist = d;
          best = item.command;
          if (d === 1 && bestDist === 1) break;
        }
      }
      if (best) return best;
    }

    return null;
  }

  function money(nano, currency) {
    return HubFinanceConfig.formatMoneyNano(nano, currency);
  }

  function arenaBalance() {
    var data = HubFinanceLedger.summary('arena');
    var lines = ['🔵 Arena API', ''];

    if (data.balanceNano === null) {
      lines.push('💵 Баланс не синхронизирован');
      lines.push('Укажите фактический остаток из кабинета Arena (стартовый бонус не подставляется автоматически).');
    } else if (data.unknownCosts > 0) {
      lines.push('⚠️ Точный расчётный остаток неизвестен (есть запросы без тарифа)');
      lines.push('Без учёта неизвестных расходов: ' + money(data.balanceNano, data.currency));
    } else {
      lines.push('💵 Расчётный баланс: ' + money(data.balanceNano, data.currency));
    }

    var wallets = typeof HubFinanceLedger.walletsSummary === 'function' ? HubFinanceLedger.walletsSummary() : null;
    if (wallets && (wallets.auto || wallets.all)) {
      lines.push('');
      lines.push('👛 Кошельки Arena (подтверждено вручную):');
      lines.push('  • Arena Auto only: ' + (wallets.auto ? money(wallets.auto.amountNano, wallets.auto.currency) : 'не синхронизирован'));
      lines.push('  • All models: ' + (wallets.all ? money(wallets.all.amountNano, wallets.all.currency) : 'не синхронизирован'));
      if (wallets.totalNano !== null) {
        lines.push('  • Суммарно: ' + money(wallets.totalNano, wallets.currency));
      }
    }

    lines.push('');
    lines.push('💸 Известные расходы: ' + (data.pricedRequests > 0 ? money(data.knownSpentNano, data.currency) : 'Нет данных'));
    lines.push('📨 Запросов (с синхронизации): ' + data.requests);
    lines.push('🪙 Учтено токенов: ' + data.tokens);
    lines.push('💳 Последний запрос: ' + (data.lastCostNano !== null ? money(data.lastCostNano, data.currency) : 'Стоимость неизвестна'));

    if (data.unknownCosts > 0) {
      lines.push('⚠️ Запросов без цены: ' + data.unknownCosts);
    }
    if (data.forecast !== null) {
      lines.push('📈 Примерно осталось запросов: ' + data.forecast);
    }
    if (data.bonusExpiresAt) {
      lines.push('⏳ Срок бонуса/пакета: ' + data.bonusExpiresAt);
    }
    if (data.syncedAt) {
      lines.push('');
      lines.push('🕐 Синхронизация: ' + HubFinanceConfig.formatDate(new Date(data.syncedAt)));
      lines.push('ℹ️ API баланса Arena отсутствует — это расчётная оценка с последней ручной синхронизации.');
    } else if (data.legacy && data.legacy.totalTokens > 0) {
      lines.push('ℹ️ Ранее учтено (общий счётчик): ' + data.legacy.totalTokens + ' ток. / ' + data.legacy.calls + ' запр.');
    }

    return lines.join('\n');
  }

  function gigaBalance() {
    var lines = ['🟢 GigaChat', ''];
    if (!HubFinanceConfig.get('GIGA_AUTH')) {
      lines.push('🔴 Ключ GIGA_AUTH не настроен.');
      return lines.join('\n');
    }

    try {
      var balance = HubGigaConnection.getBalance();
      if (!balance.available) {
        if (balance.reason === 'PAY_AS_YOU_GO_OR_FORBIDDEN') {
          lines.push('⚪ Остаток пакетов недоступен: тариф pay-as-you-go возвращает HTTP 403.');
        } else {
          lines.push('⚪ Автоматический баланс недоступен (' + balance.reason + ').');
        }
        lines.push('Проверьте остаток в личном кабинете GigaChat.');
        lines.push('Диагностика: /check_giga');
        return lines.join('\n');
      }

      balance.packages.forEach(function (item) {
        lines.push('🪙 ' + item.name + ': ' + item.remaining + ' токенов');
      });
      lines.push('');
      lines.push('🕐 Обновлено: ' + HubFinanceConfig.formatDate(new Date(balance.updatedAt)) + (balance.cacheHit ? ' (из кеша)' : ''));
    } catch (error) {
      lines.push('🔴 Ошибка получения баланса.');
      lines.push(HubProviderDiagnostics.explain(error.message));
      lines.push('Запустите: /check_giga');
    }

    var localDaily = AIHubStats.usedToday('giga');
    var localLimit = AIHubStats.dailyLimit('giga');
    lines.push('🛡 Локальный лимит приложения: ' + localDaily + ' / ' + localLimit + ' ток. сегодня');
    return lines.join('\n');
  }

  function formatExpenses() {
    var data = HubFinanceLedger.summary('arena');
    var cur = data.currency || HubFinanceConfig.get('ARENA_CURRENCY') || 'USD';
    return [
      '📊 Расходы Arena API',
      '',
      'Сегодня: ' + data.today.requests + ' запр. · ' + data.today.tokens + ' ток. · ' +
        (data.today.pricedRequests ? money(data.today.knownSpentNano, cur) : 'Нет данных'),
      'Неделя: ' + data.week.requests + ' запр. · ' + data.week.tokens + ' ток. · ' +
        (data.week.pricedRequests ? money(data.week.knownSpentNano, cur) : 'Нет данных'),
      'Месяц: ' + data.month.requests + ' запр. · ' + data.month.tokens + ' ток. · ' +
        (data.month.pricedRequests ? money(data.month.knownSpentNano, cur) : 'Нет данных'),
      'Запросов без цены (за месяц): ' + data.month.unknownCosts,
      '',
      data.initialized ? 'Источник: FinanceTransactions (целочисленный учёт).' : 'База FinanceTransactions ещё не инициализирована (запустите initializeFinanceEngine()).'
    ].join('\n');
  }

  function formatLimits() {
    var dailySpend = HubFinanceConfig.number('ARENA_DAILY_SPEND_LIMIT');
    var monthlySpend = HubFinanceConfig.number('ARENA_MONTHLY_SPEND_LIMIT');
    var maxReq = HubFinanceConfig.number('ARENA_MAX_REQUEST_COST');
    var minBal = HubFinanceConfig.number('ARENA_MIN_BALANCE');
    return [
      '🛡 Лимиты приложения (отдельно от баланса провайдера)',
      '',
      '🟢 GigaChat:',
      '  Дневной: ' + AIHubStats.usedToday('giga') + ' / ' + AIHubStats.dailyLimit('giga') + ' ток.',
      '  Месячный: ' + AIHubStats.usedMonth('giga') + ' / ' + AIHubStats.monthlyLimit('giga') + ' ток.',
      '',
      '🔵 Arena API:',
      '  Токены (день): ' + AIHubStats.usedToday('arena') + ' / ' + AIHubStats.dailyLimit('arena'),
      '  Токены (месяц): ' + AIHubStats.usedMonth('arena') + ' / ' + AIHubStats.monthlyLimit('arena'),
      '  Денежный лимит/день: ' + (dailySpend !== null ? '$' + dailySpend : 'не задан'),
      '  Денежный лимит/месяц: ' + (monthlySpend !== null ? '$' + monthlySpend : 'не задан'),
      '  Лимит на 1 запрос: ' + (maxReq !== null ? '$' + maxReq : 'не задан'),
      '  Мин. защитный остаток: ' + (minBal !== null ? '$' + minBal : 'не задан'),
      '  Блокировать неизвестные цены: ' + (HubFinanceConfig.bool('BLOCK_UNKNOWN_PRICING') ? 'ДА' : 'нет')
    ].join('\n');
  }

  function formatPricing() {
    var list = HubFinancePricing.listPrices();
    if (!list.length) {
      return '💳 Тарифы моделей не заданы.\n\nВыдуманные цены не подставляются. Задайте проверенные тарифы во вкладке «💰 Финансы» панели управления.';
    }
    var lines = ['💳 Заданные тарифы моделей (за 1M токенов)', ''];
    list.forEach(function (p) {
      lines.push(
        '• ' + p.provider + ' · ' + p.model + ': вход ' + p.input + ' / выход ' + p.output +
        (p.cachedInput !== null ? (' / кеш ' + p.cachedInput) : '') +
        ' ' + p.currency + ' (' + p.source + ')'
      );
    });
    return lines.join('\n');
  }

  function execute(command, options) {
    var opts = options || {};
    var fromTelegram = Boolean(opts.fromTelegram);

    switch (command) {
      case 'balance':
        return [
          '💰 AI Hub — Финансы',
          '',
          arenaBalance(),
          '',
          '━━━━━━━━━━━━━━',
          '',
          gigaBalance(),
          '',
          '⚡ Без генерации нейросетью'
        ].join('\n');
      case 'arenaBalance':
        return arenaBalance();
      case 'gigaBalance':
        return gigaBalance();
      case 'gigaCheck':
        return HubProviderDiagnostics.checkGiga({ enforceCooldown: fromTelegram });
      case 'arenaCheck':
        return HubProviderDiagnostics.checkArena({ enforceCooldown: fromTelegram });
      case 'diagnostics':
        return HubProviderDiagnostics.checkAll({ enforceCooldown: fromTelegram });
      case 'forecast': {
        var data = HubFinanceLedger.summary('arena');
        return data.forecast === null
          ? '📈 Недостаточно данных для прогноза (нужны синхронизированный баланс и ≥5 запросов с известной ценой).'
          : '📈 При текущем среднем расходе хватит примерно на ' + data.forecast + ' запросов.';
      }
      case 'lastCost': {
        var lc = HubFinanceLedger.summary('arena');
        return '💳 Последний запрос Arena: ' +
          (lc.lastCostNano !== null ? money(lc.lastCostNano, lc.currency) : 'Стоимость неизвестна');
      }
      case 'expenses':
        return formatExpenses();
      case 'usageToday': {
        var td = HubFinanceLedger.summary('arena');
        var tdCur = td.currency || HubFinanceConfig.get('ARENA_CURRENCY') || 'USD';
        return '☀️ Расход за сегодня (Arena API)\n\nЗапросов: ' + td.today.requests +
          '\nТокенов: ' + td.today.tokens +
          '\nИзвестные расходы: ' + (td.today.pricedRequests ? money(td.today.knownSpentNano, tdCur) : 'Нет данных') +
          '\nБез цены: ' + td.today.unknownCosts +
          '\n\n🟢 GigaChat сегодня: ' + AIHubStats.usedToday('giga') + ' / ' + AIHubStats.dailyLimit('giga') + ' ток.';
      }
      case 'usageWeek': {
        var wk = HubFinanceLedger.summary('arena');
        var wkCur = wk.currency || HubFinanceConfig.get('ARENA_CURRENCY') || 'USD';
        return '📆 Расход за неделю (Arena API)\n\nЗапросов: ' + wk.week.requests +
          '\nТокенов: ' + wk.week.tokens +
          '\nИзвестные расходы: ' + (wk.week.pricedRequests ? money(wk.week.knownSpentNano, wkCur) : 'Нет данных') +
          '\nБез цены: ' + wk.week.unknownCosts;
      }
      case 'usageMonth': {
        var mo = HubFinanceLedger.summary('arena');
        var moCur = mo.currency || HubFinanceConfig.get('ARENA_CURRENCY') || 'USD';
        return '🗓️ Расход за месяц (Arena API)\n\nЗапросов: ' + mo.month.requests +
          '\nТокенов: ' + mo.month.tokens +
          '\nИзвестные расходы: ' + (mo.month.pricedRequests ? money(mo.month.knownSpentNano, moCur) : 'Нет данных') +
          '\nБез цены: ' + mo.month.unknownCosts +
          '\n\n🟢 GigaChat месяц: ' + AIHubStats.usedMonth('giga') + ' / ' + AIHubStats.monthlyLimit('giga') + ' ток.';
      }
      case 'limits':
        return formatLimits();
      case 'pricing':
        return formatPricing();
      case 'speed':
        return AIHubPerf.formatSpeed();
      default:
        return null;
    }
  }

  function handle(text, options) {
    var command = resolve(text);
    if (!command) return null;

    var started = Date.now();
    try {
      var out = execute(command, options);
      return {
        handled: true,
        command: command,
        requiresAI: false,
        durationMs: Date.now() - started,
        text: out,
        markup: (command === 'gigaCheck' || command === 'arenaCheck' || command === 'diagnostics')
          ? HubFinanceKeyboard.diagnostics()
          : HubFinanceKeyboard.main()
      };
    } catch (error) {
      return {
        handled: true,
        command: command,
        requiresAI: false,
        error: true,
        durationMs: Date.now() - started,
        text: '⚠️ Не удалось получить финансовые данные. Повторно нейросеть не вызывалась. Проверьте установку финансового модуля (initializeFinanceEngine).',
        markup: HubFinanceKeyboard.main()
      };
    }
  }

  return {
    COMMANDS: COMMANDS,
    resolve: resolve,
    execute: execute,
    handle: handle,
    normalize: normalize
  };
})();
