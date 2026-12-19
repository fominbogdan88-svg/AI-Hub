(function () {
  'use strict';

  const AI_ITEMS = [
    ['providers', 'Выбор провайдера', 'Посмотреть состояние нейросетей'],
    ['check_giga', 'Проверить GigaChat', 'Диагностика OAuth и API'],
    ['check_arena', 'Проверить Arena', 'Проверка GET /v1/models'],
    ['diagnostics', 'Полная диагностика', 'Проверить все подключения']
  ];

  let currentSubject = '';

  function render() {
    window.AIHubApp.fillActionList('ai-actions', AI_ITEMS);
    ['assistant', 'study', 'code'].forEach(role => {
      const input = document.getElementById(role + '-input');
      const counter = document.getElementById(role + '-counter');
      if (input && counter) {
        input.addEventListener('input', () => {
          counter.textContent = input.value.length + ' / 1500';
        });
      }
    });
  }

  function selectSubject(subject) {
    currentSubject = subject;
    const title = document.getElementById('study-title');
    if (title) title.textContent = subject;
    document.querySelectorAll('[data-subject]').forEach(el => {
      el.classList.toggle('active', el.dataset.subject === subject);
    });
    const input = document.getElementById('study-input');
    if (input) input.focus();
  }

  function sendPrompt(role) {
    if (['assistant', 'study', 'code'].indexOf(role) < 0) return;
    const input = document.getElementById(role + '-input');
    if (!input) return;
    const text = input.value.trim();
    if (!text) {
      window.AIHubApp.showBanner('Сначала введи текст задания.', true);
      return;
    }
    if (text.length > 1500) {
      window.AIHubApp.showBanner('Максимальная длина — 1500 символов.', true);
      return;
    }
    const msg = 'Передать задание боту? Для запуска генерации потребуется дополнительное подтверждение в Telegram.';
    window.AIHubTG.confirmBox(msg, ok => {
      if (ok) {
        window.AIHubAPI.sendPrompt(role, text, currentSubject);
      }
    });
  }

  window.AIHubMiniAgents = {
    render: render,
    selectSubject: selectSubject,
    sendPrompt: sendPrompt
  };
})();
