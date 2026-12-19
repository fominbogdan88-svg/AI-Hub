(function () {
  'use strict';

  const FINANCE_ITEMS = [
    ['balance', 'Общий баланс', 'Сводка по Arena и GigaChat'],
    ['arena_balance', 'Баланс Arena', 'Расчётный остаток и кошельки'],
    ['giga_balance', 'Баланс GigaChat', 'Пакеты токенов (GET /v1/balance)'],
    ['expenses', 'Расходы', 'История трат за периоды'],
    ['lastcost', 'Последний запрос', 'Стоимость последней генерации'],
    ['forecast', 'Прогноз', 'На сколько хватит бюджета'],
    ['limits', 'Лимиты', 'Ограничения приложения'],
    ['pricing', 'Тарифы', 'Стоимость моделей за 1M токенов']
  ];

  const STATS_ITEMS = [
    ['stats', 'Общая статистика', 'Запросы и токены'],
    ['usage_today', 'За сегодня', 'Использование за день'],
    ['usage_week', 'За неделю', 'Использование за 7 дней'],
    ['usage_month', 'За месяц', 'Использование за месяц'],
    ['speed', 'Скорость бота', 'Ожидание polling и обработка']
  ];

  function render() {
    window.AIHubApp.fillActionList('finance-actions', FINANCE_ITEMS);
    window.AIHubApp.fillActionList('stats-actions', STATS_ITEMS);
  }

  async function loadLive() {
    if (!window.AIHubAPI.isBackendMode) return;
    try {
      const data = await window.AIHubAPI.backendFetch('/api/finance/balance');
      if (data && data.wallets) {
        const autoEl = document.getElementById('wallet-auto-val');
        const allEl = document.getElementById('wallet-all-val');
        if (autoEl) autoEl.textContent = data.wallets.autoFormatted || 'Не задан';
        if (allEl) allEl.textContent = data.wallets.allFormatted || 'Не задан';
      }
    } catch (ignored) {
      // Оставляем подпись «В отчёте бота»
    }
  }

  window.AIHubMiniFinance = { render: render, loadLive: loadLive };
})();
