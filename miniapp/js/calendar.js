(function () {
  'use strict';

  const CALENDAR_ITEMS = [
    ['today', 'Сегодня', 'Расписание на текущий день'],
    ['tomorrow', 'Завтра', 'Занятия на следующий день'],
    ['week', 'Неделя', 'План на ближайшие 7 дней'],
    ['next', 'Следующее событие', 'Ближайшее занятие'],
    ['free', 'Свободное время', 'Свободные окна 08:00–23:00'],
    ['homework', 'Домашние задания', 'Домашка, тесты и контрольные'],
    ['conflicts', 'Конфликты', 'Пересечения между календарями']
  ];

  function render() {
    window.AIHubApp.fillActionList('calendar-actions', CALENDAR_ITEMS);
    window.AIHubApp.fillActionList('home-actions', [
      ['today', 'Расписание сегодня', 'Все занятия на сегодня'],
      ['next', 'Следующее событие', 'Узнать, что будет дальше'],
      ['free', 'Свободное время', 'Найти свободные интервалы']
    ]);
  }

  async function loadLive() {
    if (!window.AIHubAPI.isBackendMode) return;
    const box = document.getElementById('calendar-live');
    if (!box) return;
    box.textContent = 'Загрузка расписания...';
    try {
      const data = await window.AIHubAPI.backendFetch('/api/calendar/today');
      box.textContent = '';
      if (!data || !Array.isArray(data.events) || !data.events.length) {
        box.textContent = 'На сегодня мероприятий нет.';
        return;
      }
      data.events.forEach(ev => {
        const row = document.createElement('div');
        row.className = 'wallet-row';
        const left = document.createElement('div');
        left.textContent = (ev.title || 'Событие') + ' · ' + (ev.calendar || '');
        const right = document.createElement('div');
        right.className = 'wallet-val';
        right.textContent = ev.time || '';
        row.append(left, right);
        box.appendChild(row);
      });
    } catch (e) {
      box.textContent = 'Не удалось загрузить живое расписание.';
    }
  }

  window.AIHubMiniCalendar = { render: render, loadLive: loadLive };
})();
