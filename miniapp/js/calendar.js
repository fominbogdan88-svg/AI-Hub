(function () {
  'use strict';

  const CALENDAR_ITEMS = [
    ['today', 'Сегодня', 'Расписание на текущий день'],
    ['tomorrow', 'Завтра', 'Занятия на следующий день'],
    ['week', 'Неделя', 'План на ближайшие 7 дней'],
    ['next', 'Следующее событие', 'Ближайшее занятие'],
    ['free', 'Свободное время', 'Свободные окна 08:00–23:00'],
    ['homework', 'Домашние задания', 'Домашка, тесты и контрольные'],
    ['conflicts', 'Конфликты', 'Пересечения между календарями'],
    ['duplicates', 'Дубликаты', 'Поиск совпадающих записей'],
    ['calendar_audit', 'Аудит календаря', 'Сводка дублей, конфликтов и защиты'],
    ['pending', 'Незавершённые действия', 'Ожидающие планы и черновики']
  ];

  function render() {
    window.AIHubApp.fillActionList('calendar-actions', CALENDAR_ITEMS);
    window.AIHubApp.fillActionList('home-actions', [
      ['today', 'Расписание сегодня', 'Все занятия на сегодня'],
      ['next', 'Следующее событие', 'Узнать, что будет дальше'],
      ['free', 'Свободное время', 'Найти свободные интервалы']
    ]);

    const form = document.getElementById('event-create-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const title = document.getElementById('ev-title').value.trim();
        if (!title) {
          window.AIHubApp.showBanner('Укажи название события.', true);
          return;
        }
        window.AIHubAPI.sendCreateEvent({
          title: title,
          date: document.getElementById('ev-date').value,
          time: document.getElementById('ev-time').value,
          durationMinutes: document.getElementById('ev-dur').value,
          calendarCategory: document.getElementById('ev-cal').value,
          allDay: document.getElementById('ev-allday').checked,
          recurring: document.getElementById('ev-rec').checked
        });
      });
    }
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
