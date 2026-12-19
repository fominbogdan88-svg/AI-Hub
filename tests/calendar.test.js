'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createGasContext } = require('./helpers/gasMock');

test('Арифметика дат Asia/Krasnoyarsk корректна на переходах месяцев и лет', () => {
  const { ctx } = createGasContext();

  // 31 декабря 2026 23:30 в Красноярске (UTC+7 -> 16:30 UTC)
  const newYearEve = new Date('2026-12-31T16:30:00Z');
  assert.equal(ctx.AIHubCalendar.dateKey(newYearEve), '2026-12-31');
  const nextRange = ctx.AIHubCalendar.dayRange(1, newYearEve);
  assert.equal(nextRange.ymd, '2027-01-01');
  assert.equal(ctx.AIHubCalendar.fmt(nextRange.start, 'yyyy-MM-dd HH:mm'), '2027-01-01 00:00');
  assert.equal(nextRange.start.toISOString(), '2026-12-31T17:00:00.000Z');

  // Конец февраля невисокосного 2026 и високосного 2028
  assert.equal(ctx.AIHubCalendar.addDaysToYmd('2026-02-28', 1), '2026-03-01');
  assert.equal(ctx.AIHubCalendar.addDaysToYmd('2028-02-28', 1), '2028-02-29');
  assert.equal(ctx.AIHubCalendar.addDaysToYmd('2028-02-29', 1), '2028-03-01');
});

test('Обнаружение пересечений работает между несколькими календарями', () => {
  const now = new Date('2026-12-19T02:00:00Z'); // 09:00 Krasnoyarsk
  const { ctx } = createGasContext({
    properties: {
      CALENDAR_WRITE: 'true',
      CALENDARS: JSON.stringify([
        { id: 'chem', name: 'Химия' },
        { id: 'bio', name: 'Биология' }
      ])
    },
    calendars: [
      {
        id: 'chem',
        name: 'Химия',
        events: [{
          id: 'ev1',
          title: 'Химия — домашка',
          start: '2026-12-20T09:00:00Z', // 16:00 KRAT
          end: '2026-12-20T10:00:00Z'    // 17:00 KRAT
        }]
      },
      {
        id: 'bio',
        name: 'Биология',
        events: [{
          id: 'ev2',
          title: 'Биология — веб',
          start: '2026-12-20T12:00:00Z', // 19:00 KRAT
          end: '2026-12-20T13:30:00Z'    // 20:30 KRAT
        }]
      }
    ]
  });

  // Попытка перенести химию на 19:30 -> конфликт с вебинаром по биологии
  const blocked = ctx.AIHubCalendarPlanner.prepareMoveByIndex('завтра', 1, '19:30', { now });
  assert.equal(blocked.ok, false);
  assert.match(blocked.error, /Пересечение/);

  // Перенос на 17:30 -> без пересечений, длительность сохранена (60 мин -> 17:30–18:30)
  const okPlan = ctx.AIHubCalendarPlanner.prepareMoveByIndex('завтра', 1, '17:30', { now });
  assert.equal(okPlan.ok, true);
  assert.match(okPlan.previewText, /17:30–18:30/);
});

test('Защита тренировок и подготовки ко сну блокирует изменения без явного флага', () => {
  const now = new Date('2026-12-19T02:00:00Z');
  const { ctx } = createGasContext({
    properties: {
      CALENDAR_WRITE: 'true',
      CALENDARS: JSON.stringify([{ id: 'study', name: 'Учёба' }])
    },
    calendars: [{
      id: 'study',
      name: 'Учёба',
      events: [
        {
          id: 'tr1',
          title: 'Тренировка',
          start: '2026-12-20T08:00:00Z',
          end: '2026-12-20T09:30:00Z'
        },
        {
          id: 'sl1',
          title: 'Подготовка ко сну',
          start: '2026-12-20T15:30:00Z',
          end: '2026-12-20T16:00:00Z'
        }
      ]
    }]
  });

  const blockTrain = ctx.AIHubCalendarPlanner.prepareMoveByIndex('завтра', 1, '18:00', { now });
  assert.equal(blockTrain.ok, false);
  assert.match(blockTrain.error, /Защищённое/);

  const blockSleep = ctx.AIHubCalendarPlanner.prepareMoveByIndex('завтра', 2, '21:00', { now });
  assert.equal(blockSleep.ok, false);
  assert.match(blockSleep.error, /Защищённое/);

  // С явным флагом требуется особое предупреждение
  const override = ctx.AIHubCalendarPlanner.prepareMoveByIndex('завтра', 1, '18:00', {
    now,
    overrideProtected: true
  });
  assert.equal(override.ok, true);
  assert.equal(override.pending.needsExtraWarning, true);
});

test('Повторяющиеся события: защита без API v3 и перенос одного экземпляра с проверкой etag', () => {
  const now = new Date('2026-12-19T02:00:00Z');

  // Без Advanced Calendar API v3 изменение повторения безопасно отклоняется
  const noApi = createGasContext({
    disableAdvancedCalendar: true,
    properties: {
      CALENDAR_WRITE: 'true',
      CALENDARS: JSON.stringify([{ id: 'rus', name: 'Русский' }])
    },
    calendars: [{
      id: 'rus',
      name: 'Русский',
      events: [{
        id: 'rec1@google.com',
        title: 'Русский — домашка',
        recurring: true,
        start: '2026-12-20T10:00:00Z',
        end: '2026-12-20T11:00:00Z'
      }]
    }]
  });
  const blocked = noApi.ctx.AIHubCalendarPlanner.prepareMoveByIndex('завтра', 1, '20:00', { now });
  assert.equal(blocked.ok, false);
  assert.match(blocked.error, /Calendar API v3/);

  // С Advanced Calendar API v3 переносится один экземпляр
  const withApi = createGasContext({
    properties: {
      CALENDAR_WRITE: 'true',
      CALENDARS: JSON.stringify([{ id: 'rus', name: 'Русский' }])
    },
    calendars: [{
      id: 'rus',
      name: 'Русский',
      events: [{
        id: 'rec1@google.com',
        title: 'Русский — домашка',
        recurring: true,
        start: '2026-12-20T10:00:00Z',
        end: '2026-12-20T11:00:00Z'
      }]
    }],
    apiEvents: {
      rus: [{
        id: 'rec1_20261220T100000Z',
        recurringEventId: 'rec1',
        iCalUID: 'rec1@google.com',
        etag: '"etag-initial"',
        summary: 'Русский — домашка',
        start: { dateTime: '2026-12-20T10:00:00.000Z' },
        end: { dateTime: '2026-12-20T11:00:00.000Z' }
      }]
    }
  });

  const plan = withApi.ctx.AIHubCalendarPlanner.prepareMoveByIndex('завтра', 1, '20:00', { now });
  assert.equal(plan.ok, true);
  assert.match(plan.previewText, /Только этот экземпляр/);

  // Если etag изменился между предпросмотром и подтверждением — перенос отменяется
  withApi.apiEvents.rus[0].etag = '"etag-changed"';
  const mismatch = withApi.ctx.AIHubCalendarPlanner.executeConfirmation('ok', plan.pending.id);
  assert.equal(mismatch.ok, true);
  assert.match(mismatch.message, /etag не совпал/);

  // Повторная попытка с актуальным etag проходит успешно
  const plan2 = withApi.ctx.AIHubCalendarPlanner.prepareMoveByIndex('завтра', 1, '20:00', { now });
  const done = withApi.ctx.AIHubCalendarPlanner.executeConfirmation('ok', plan2.pending.id);
  assert.equal(done.ok, true);
  assert.match(done.message, /Перенесён экземпляр повторения/);
  assert.ok(done.undoId);
});

test('Истечение подтверждения (10 мин) и защита от повторного нажатия кнопки', () => {
  const now = new Date('2026-12-19T02:00:00Z');
  const { ctx } = createGasContext({
    properties: {
      CALENDAR_WRITE: 'true',
      CALENDARS: JSON.stringify([{ id: 'chem', name: 'Химия' }])
    },
    calendars: [{
      id: 'chem',
      name: 'Химия',
      events: [{
        id: 'ev1',
        title: 'Химия — домашка',
        start: '2026-12-20T10:00:00Z',
        end: '2026-12-20T11:00:00Z'
      }]
    }]
  });

  const plan = ctx.AIHubCalendarPlanner.prepareMoveByIndex('завтра', 1, '19:00', { now });
  assert.equal(plan.ok, true);

  // Симулируем истечение времени
  const pending = ctx.AIHubConfig.getJson('PENDING_CAL_PLAN');
  pending.expires = Date.now() - 1000;
  ctx.AIHubConfig.setJson('PENDING_CAL_PLAN', pending);

  const expired = ctx.AIHubCalendarPlanner.executeConfirmation('ok', plan.pending.id);
  assert.equal(expired.ok, false);
  assert.match(expired.error, /истекло/);

  // Свежее подтверждение выполняется только 1 раз
  const plan2 = ctx.AIHubCalendarPlanner.prepareMoveByIndex('завтра', 1, '19:00', { now });
  const first = ctx.AIHubCalendarPlanner.executeConfirmation('ok', plan2.pending.id);
  assert.equal(first.ok, true);
  const second = ctx.AIHubCalendarPlanner.executeConfirmation('ok', plan2.pending.id);
  assert.equal(second.ok, false);
});

test('Создание дубликатов блокируется и undo возвращает событие назад', () => {
  const now = new Date('2026-12-19T02:00:00Z');
  const { ctx, calendars } = createGasContext({
    properties: {
      CALENDAR_WRITE: 'true',
      CALENDARS: JSON.stringify([{ id: 'chem', name: 'Химия' }])
    },
    calendars: [{
      id: 'chem',
      name: 'Химия',
      events: [{
        id: 'ev1',
        title: 'Химия — домашка',
        start: '2026-12-20T09:00:00Z',
        end: '2026-12-20T10:00:00Z'
      }]
    }]
  });

  const dup = ctx.AIHubCalendarPlanner.buildPendingPlan([{
    action: 'create',
    calendar: 'Химия',
    title: 'Химия — домашка',
    targetDate: '2026-12-20',
    startTime: '16:00',
    durationMinutes: 60
  }], now);
  assert.equal(dup.ok, false);
  assert.match(dup.error, /дубликат/);

  const movePlan = ctx.AIHubCalendarPlanner.prepareMoveByIndex('завтра', 1, '18:00', { now });
  const moved = ctx.AIHubCalendarPlanner.executeConfirmation('ok', movePlan.pending.id);
  assert.equal(moved.ok, true);
  assert.equal(calendars[0].events[0]._raw.start.toISOString(), '2026-12-20T11:00:00.000Z');

  const undone = ctx.AIHubCalendarPlanner.undoLast(moved.undoId);
  assert.equal(undone.ok, true);
  assert.equal(calendars[0].events[0]._raw.start.toISOString(), '2026-12-20T09:00:00.000Z');
});
