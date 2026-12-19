/**
 * AI Hub v1.5.0 — inline-клавиатуры для финансовых и диагностических команд.
 */

var HubFinanceKeyboard = (function () {
  'use strict';

  function button(text, callback) {
    return { text: text, callback_data: callback };
  }

  function main() {
    return {
      inline_keyboard: [
        [
          button('💰 Баланс', 'fin:balance'),
          button('📊 Расходы', 'fin:expenses')
        ],
        [
          button('🔵 Arena', 'fin:arenaBalance'),
          button('🟢 GigaChat', 'fin:gigaBalance')
        ],
        [
          button('📈 Прогноз', 'fin:forecast'),
          button('💳 Цена запроса', 'fin:lastCost')
        ],
        [
          button('🔧 Диагностика', 'fin:diagnostics'),
          button('⏱ Скорость', 'fin:speed')
        ],
        [
          button('🔄 Обновить', 'fin:refresh')
        ]
      ]
    };
  }

  function diagnostics() {
    return {
      inline_keyboard: [
        [button('🟢 Проверить GigaChat', 'fin:gigaCheck')],
        [button('🔵 Проверить Arena', 'fin:arenaCheck')],
        [button('💰 Мой баланс', 'fin:balance')]
      ]
    };
  }

  function resolveCallback(data) {
    var allowed = [
      'balance', 'expenses', 'arenaBalance', 'gigaBalance',
      'forecast', 'lastCost', 'diagnostics', 'gigaCheck',
      'arenaCheck', 'refresh', 'speed'
    ];
    var match = /^fin:([a-zA-Z]+)$/.exec(String(data || ''));
    if (!match || allowed.indexOf(match[1]) < 0) {
      return null;
    }
    return match[1];
  }

  return {
    main: main,
    diagnostics: diagnostics,
    resolveCallback: resolveCallback
  };
})();
