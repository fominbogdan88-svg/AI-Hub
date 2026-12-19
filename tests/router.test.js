'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createGasContext, mockResponse } = require('./helpers/gasMock');

test('Локальная маршрутизация распознаёт все основные категории без LLM', () => {
  const { ctx } = createGasContext();
  assert.equal(ctx.AIHubRouter.localClassify('Что у меня завтра?').category, 'calendar');
  assert.equal(ctx.AIHubRouter.localClassify('Перенеси домашку по химии на четверг').category, 'calendar');
  assert.equal(ctx.AIHubRouter.localClassify('Напиши код на python для парсера').category, 'code');
  assert.equal(ctx.AIHubRouter.localClassify('Реши уравнение по физике').category, 'study');
  assert.equal(ctx.AIHubRouter.localClassify('Объясни подробнее').category, 'continue');
  assert.equal(ctx.AIHubRouter.localClassify('Передай это агенту в расписание').category, 'forward');
  assert.equal(ctx.AIHubRouter.localClassify('Привет, как дела?').category, 'chat');
  assert.equal(ctx.AIHubRouter.localClassify('хм ок').category, 'unknown');
});

test('Работа без ключа GigaChat и без Arena API не падает и обслуживает расписание', () => {
  const sent = [];
  const { ctx } = createGasContext({
    properties: {
      BOT_TOKEN: '12345678:AABBCCDDEEFFGGHHIIJJKKLLMMNNOOPPQQR',
      OWNER_ID: '42',
      CALENDARS: JSON.stringify([{ id: 'cal-bio', name: 'Биология' }])
    },
    calendars: [{ id: 'cal-bio', name: 'Биология', events: [] }],
    fetchHandler: (url, params) => {
      if (url.includes('sendMessage')) {
        sent.push(JSON.parse(params.payload));
        return mockResponse(200, { ok: true, result: { message_id: sent.length } });
      }
      throw new Error('Unexpected external call: ' + url);
    }
  });

  // По умолчанию выбран GigaChat
  assert.equal(ctx.AIHubConfig.provider(), 'giga');
  assert.equal(ctx.AIHubArena.isEnabled(), false);

  // Расписание работает без LLM
  ctx.AIHubMain.handleMessage({ text: 'Что у меня завтра?' });
  assert.equal(sent.length, 1);
  assert.match(sent[0].text, /0 токенов/);

  // Вопрос к нейросети без ключа сообщает честно и не вызывает Arena
  ctx.AIHubMain.handleMessage({ text: 'Напиши код на python' });
  assert.equal(sent.length, 2);
  assert.match(sent[1].text, /GigaChat пока не подключён/);
});

test('Безопасный разбор JSON от модели работает с markdown и отбрасывает мусор без eval', () => {
  const { ctx } = createGasContext();
  assert.deepEqual(
    ctx.AIHubSecurity.parseModelJson('```json\n{"category":"study","confidence":0.9}\n```'),
    { category: 'study', confidence: 0.9 }
  );
  assert.deepEqual(
    ctx.AIHubSecurity.parseModelJson('Вот ответ: {"actions":[{"action":"move"}]} конец.'),
    { actions: [{ action: 'move' }] }
  );
  assert.equal(ctx.AIHubSecurity.parseModelJson('{"actions": ['), null);
  assert.equal(ctx.AIHubSecurity.parseModelJson('process.exit(1)'), null);
});

test('Передача ответа по Telegram Reply возвращает к исходному диалогу и изолирует провайдеров', () => {
  let arenaPayload = null;
  const { ctx } = createGasContext({
    properties: {
      PROVIDER: 'giga',
      ARENA_ENABLED: 'true',
      ARENA_KEY: 'sk-test-arena-key-123456',
      ARENA_URL: 'https://api.arena.ai/v1/chat/completions',
      ARENA_STUDY_MODEL: 'arena-auto',
      BLOCK_UNKNOWN_PRICING: 'false'
    },
    fetchHandler: (url, params) => {
      if (url.includes('arena.ai/v1/chat/completions')) {
        arenaPayload = JSON.parse(params.payload);
        return mockResponse(200, {
          model: 'arena-auto',
          choices: [{ message: { content: 'Новый ответ Arena' } }],
          usage: { total_tokens: 30 }
        });
      }
      throw new Error('Unexpected fetch: ' + url);
    }
  });

  const sGiga = ctx.AIHubMemory.createSession('giga', 'GigaChat', 'study');
  ctx.AIHubMemory.appendTurn(sGiga, 'Секретный вопрос GigaChat', 'Ответ GigaChat', 777);

  // Reply в том же провайдере возвращает сессию
  const rSame = ctx.AIHubRouter.route({ text: 'а почему?', reply_to_message: { message_id: 777 } });
  assert.equal(rSame.source, 'reply');
  assert.equal(rSame.replySession.id, sGiga.id);

  // Переключение на Arena строго изолирует историю — данные GigaChat не отправляются в Arena
  ctx.AIHubConfig.set('PROVIDER', 'arena');
  const rCross = ctx.AIHubAgents.ask('study', 'а почему?', { replySession: sGiga });
  assert.equal(rCross.ok, true);
  assert.ok(rCross.crossProviderNote);
  assert.ok(arenaPayload);
  const serialized = JSON.stringify(arenaPayload.messages);
  assert.ok(!serialized.includes('Секретный вопрос GigaChat'));
  assert.ok(!serialized.includes('Ответ GigaChat'));
});

test('Неоднозначное сообщение возвращает меню уточнения без платных вызовов', () => {
  const sent = [];
  const { ctx } = createGasContext({
    properties: {
      BOT_TOKEN: '12345678:AABBCCDDEEFFGGHHIIJJKKLLMMNNOOPPQQR',
      OWNER_ID: '42'
    },
    fetchHandler: (url, params) => {
      sent.push(JSON.parse(params.payload));
      return mockResponse(200, { ok: true, result: { message_id: 10 } });
    }
  });

  ctx.AIHubMain.handleMessage({ text: 'хм ок' });
  assert.equal(sent.length, 1);
  assert.match(sent[0].text, /Уточни/);
  assert.ok(sent[0].reply_markup && sent[0].reply_markup.inline_keyboard);
});
