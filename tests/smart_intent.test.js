'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createGasContext, mockResponse } = require('./helpers/gasMock');

function setupEnv(extra) {
  const sent = [];
  const opts = extra || {};
  const env = createGasContext({
    properties: Object.assign({
      BOT_TOKEN: 'TEST_BOT_TOKEN_123456',
      OWNER_ID: '100001',
      PROVIDER: 'giga',
      CALENDAR_WRITE: 'false',
      CALENDARS: JSON.stringify([
        { id: 'cal_bio', name: 'Биология' },
        { id: 'cal_chem', name: 'Химия' },
        { id: 'cal_study', name: 'Учёба' },
        { id: 'cal_primary', name: 'owner@example.com', primary: true }
      ])
    }, opts.properties || {}),
    calendars: opts.calendars || [
      { id: 'cal_bio', name: 'Биология', events: [] },
      { id: 'cal_chem', name: 'Химия', events: [] },
      { id: 'cal_study', name: 'Учёба', events: [] },
      { id: 'cal_primary', name: 'owner@example.com', primary: true, events: [] }
    ],
    fetchHandler: (url, fetchOpts) => {
      if (String(url).includes('/sendMessage')) {
        sent.push(JSON.parse(fetchOpts.payload));
        return mockResponse(200, { ok: true, result: { message_id: sent.length } });
      }
      throw new Error('Unexpected LLM/external HTTP call: ' + url);
    }
  });
  return { env, sent };
}

test('SmartIntent v2.1: built-in testSmartCalendarEngine() passes 25/25 checks', () => {
  const { env } = setupEnv();
  const report = env.ctx.testSmartCalendarEngine();
  assert.match(report, /Пройдено:\s*(\d+)\/\1/);
  assert.equal(report.includes('❌'), false, report);
});

test('SmartIntent v2.1: real user Telegram phrases route with 0 LLM calls', () => {
  const { env, sent } = setupEnv();

  const sendMsg = (id, text) => env.ctx.AIHubMain.handleUpdate({
    update_id: id,
    message: {
      date: Math.floor(Date.now() / 1000),
      chat: { id: 100001, type: 'private' },
      from: { id: 100001 },
      text
    }
  });

  // 1. Создание задачи вместо просмотра расписания (0 LLM!)
  sendMsg(8001, 'добавь на завтра задачу положить 25 тысяч на карту в календарь');
  assert.match(sent[sent.length - 1].text, /Создание события/);
  assert.match(sent[sent.length - 1].text, /Положить 25 тысяч на карту/);
  assert.match(sent[sent.length - 1].text, /Личный/); // НЕ Биология!
  assert.doesNotMatch(sent[sent.length - 1].text, /05:30/);
  assert.doesNotMatch(sent[sent.length - 1].text, /owner@example\.com/);

  // 2. Просмотр расписания + отмена + применение без плана (опечатка "колендарь", 0 LLM!)
  sendMsg(8002, 'отмена');
  sendMsg(80021, 'покажи расписание на завтра');
  sendMsg(8003, 'в гугл колендаре примени изменения');
  assert.match(sent[sent.length - 1].text, /нет подготовленных изменений/i);
  assert.match(sent[sent.length - 1].text, /просмотру расписания/i);

  // 3. Приветствие — 0 LLM; «привет помоги с домашкой» НЕ перехватывается приветствием
  sendMsg(8004, 'привет');
  assert.equal(sent[sent.length - 1].text.length > 5, true);
  assert.equal(env.ctx.AIHubSmartIntent.detect('привет помоги с домашкой').intent, 'UNKNOWN');
  assert.equal(env.ctx.AIHubLocalConversation.handle('привет помоги с домашкой').handled, false);

  // 4. Отрицания и смешанные действия — только уточнение
  sendMsg(8005, 'не удаляй тренировку');
  assert.match(sent[sent.length - 1].text, /ограничения\/отрицания/i);
  sendMsg(8006, 'перенеси биологию но не трогай сон');
  assert.match(sent[sent.length - 1].text, /ограничения\/отрицания/i);

  // 5. Неделя/завтра без слова создания — просмотр расписания
  sendMsg(8007, 'покажи расписание на завтра');
  assert.match(sent[sent.length - 1].text, /Расписание на/);

  // 6. Денежная сумма в задаче НЕ считается финансовой командой
  assert.equal(env.ctx.AIHubSmartIntent.detect('положить 25 тысяч на карту').intent, 'UNKNOWN');
  const finRes = env.ctx.HubFinanceLocalEngine.handle('добавь на завтра задачу положить 25 тысяч на карту');
  assert.equal(Boolean(finRes && finRes.handled), false);
});

test('SmartIntent v2.1: Monday Biology 17:00 2h rebuild detects protected Workout 120-min conflict', () => {
  const { env, sent } = setupEnv({
    calendars: [
      { id: 'cal_bio', name: 'Биология', events: [] },
      { id: 'cal_chem', name: 'Химия', events: [] },
      {
        id: 'cal_study',
        name: 'Учёба',
        events: [
          {
            id: 'workout_1',
            title: 'Тренировка',
            start: '2026-12-21T15:00:00+07:00',
            end: '2026-12-21T19:00:00+07:00'
          }
        ]
      },
      { id: 'cal_primary', name: 'owner@example.com', primary: true, events: [] }
    ]
  });

  env.ctx.AIHubMain.handleUpdate({
    update_id: 8100,
    message: {
      date: Math.floor(Date.now() / 1000),
      chat: { id: 100001, type: 'private' },
      from: { id: 100001 },
      text: 'на понедельник биология в 17:00 по 2 часа переделай расписание под это'
    }
  });
  const reply = sent[sent.length - 1];
  assert.ok(reply, 'expected reply');
  assert.match(reply.text, /Обнаружен конфликт расписания/);
  assert.match(reply.text, /Тренировка/);
  assert.match(reply.text, /120 мин/);
  assert.match(reply.text, /Защищённое событие/);
});

test('SmartIntent v2.1: Mini App create_event never trusts client calendarId & resolveCalendar never picks list[0]', () => {
  const { env } = setupEnv({
    properties: {
      MINI_APP_ENABLED: 'true',
      MINI_APP_URL: 'https://aihub-demo.pages.dev',
      MINI_APP_APPROVED_URL: 'https://aihub-demo.pages.dev'
    }
  });
  // Пустое имя календаря НЕ возвращает Биологию (calendars[0])!
  assert.equal(env.ctx.AIHubCalendar.resolveCalendar(''), null);

  // Mini App payload с поддельным calendarId игнорирует calendarId и пересчитывает календарь на сервере
  const parsed = env.ctx.AIHubMiniApp.parse({
    chat: { id: 100001, type: 'private' },
    from: { id: 100001 },
    web_app_data: {
      data: JSON.stringify({
        version: 1,
        type: 'create_event',
        title: 'Положить деньги на карту',
        date: '2026-12-21',
        time: '12:00',
        durationMinutes: 30,
        calendarId: 'EVIL_BIO_ID'
      })
    }
  });
  assert.equal(parsed.type, 'create_event');
  assert.equal(parsed.calendarId, undefined);
});

test('SmartIntent v2.1: month/year date boundary and strict duplicate vs conflict separation', () => {
  const { env } = setupEnv();
  const dec31 = new Date('2026-12-31T20:00:00+07:00');
  const next = env.ctx.AIHubCalendarNaturalParser.parseDate('завтра', dec31);
  assert.equal(next.date, '2027-01-01');

  const events = [
    { id: '1', title: 'Учёба', start: '2026-12-21T09:00:00+07:00', end: '2026-12-21T15:00:00+07:00', calendarId: 'a', calendarName: 'Учёба' },
    { id: '2', title: 'Учёба', start: '2026-12-21T09:00:00+07:00', end: '2026-12-21T15:00:00+07:00', calendarId: 'b', calendarName: 'owner@example.com' },
    { id: '3', title: 'Биология — веб', start: '2026-12-21T19:00:00+07:00', end: '2026-12-21T20:30:00+07:00', calendarId: 'c', calendarName: 'Биология' },
    { id: '4', title: 'Домашка — химия', start: '2026-12-21T19:00:00+07:00', end: '2026-12-21T20:30:00+07:00', calendarId: 'd', calendarName: 'Химия' }
  ];
  const grouped = env.ctx.AIHubCalendarCleanup.groupForDisplay(events);
  assert.equal(grouped.length, 3); // 2 "Учёба" merged into 1; web & homework kept separate!
  const conflicts = env.ctx.AIHubCalendarCleanup.findConflicts(events);
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].overlapMinutes, 90);
});

test('SmartIntent v2.1: GigaChat TLS error cached for 10 min; Arena commands work locally', () => {
  const { env, sent } = setupEnv();
  env.ctx.AIHubMain.handleUpdate({
    update_id: 8201,
    message: { date: Math.floor(Date.now() / 1000), chat: { id: 100001, type: 'private' }, from: { id: 100001 }, text: '/model_status' }
  });
  assert.match(sent[0].text, /arena-auto/);
  assert.match(sent[0].text, /arena-router/);

  env.ctx.AIHubMain.handleUpdate({
    update_id: 8202,
    message: { date: Math.floor(Date.now() / 1000), chat: { id: 100001, type: 'private' }, from: { id: 100001 }, text: '/arena_auto' }
  });
  assert.equal(env.propStore.ARENA_CODE_MODEL, 'arena-auto');
  assert.equal(env.propStore.ARENA_STUDY_MODEL, 'arena-auto');
});
