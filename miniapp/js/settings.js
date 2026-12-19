(function () {
  'use strict';

  const SETTINGS_ITEMS = [
    ['providers', 'Нейросети', 'Управление подключениями'],
    ['limits', 'Лимиты', 'Ограничения токенов и расходов'],
    ['diagnostics', 'Диагностика', 'Проверить компоненты AI Hub'],
    ['speed', 'Производительность', 'Скорость обработки и polling'],
    ['help', 'Помощь', 'Справка по командам бота']
  ];

  function setupTheme() {
    let saved = null;
    try { saved = localStorage.getItem('aihub-theme'); } catch (ignored) {}
    if (saved === 'light' || (!saved && window.AIHubTG.colorScheme() === 'light')) {
      document.body.classList.add('light');
    }
    const btn = document.getElementById('theme-button');
    if (btn) {
      btn.addEventListener('click', () => {
        document.body.classList.toggle('light');
        const next = document.body.classList.contains('light') ? 'light' : 'dark';
        try { localStorage.setItem('aihub-theme', next); } catch (ignored) {}
        window.AIHubTG.haptic();
      });
    }
  }

  function render() {
    window.AIHubApp.fillActionList('settings-actions', SETTINGS_ITEMS);
    setupTheme();
  }

  window.AIHubMiniSettings = { render: render };
})();
