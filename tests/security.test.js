'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createGasContext } = require('./helpers/gasMock');

const FAKE_BOT = '123456789:AABBCCDDEEFFGGHHIIJJKKLLMMNNOOPPQQR';
const FAKE_GIGA = 'ZGVtbzpkZW1vLXNlY3JldC1rZXktMTIzNDU=';
const FAKE_ARENA = 'sk-arena-super-secret-value-98765';

test('Секреты отсутствуют в логах, экспорте и ответе getState() для браузера', () => {
  const { ctx, consoleLogs } = createGasContext({
    properties: {
      BOT_TOKEN: FAKE_BOT,
      GIGA_AUTH: FAKE_GIGA,
      ARENA_KEY: FAKE_ARENA,
      OWNER_ID: '777'
    }
  });

  ctx.AIHubSecurity.safeLog(
    'error',
    'Fetch failed for https://api.telegram.org/bot' + FAKE_BOT + '/getMe with Bearer ' + FAKE_ARENA + ' Basic ' + FAKE_GIGA
  );
  const joinedLogs = consoleLogs.map(l => l.text).join('\n');
  assert.ok(!joinedLogs.includes(FAKE_BOT));
  assert.ok(!joinedLogs.includes(FAKE_GIGA));
  assert.ok(!joinedLogs.includes(FAKE_ARENA));

  const exported = JSON.stringify(ctx.AIHubConfig.exportSafe());
  assert.ok(!exported.includes(FAKE_BOT));
  assert.ok(!exported.includes(FAKE_GIGA));
  assert.ok(!exported.includes(FAKE_ARENA));

  const state = JSON.stringify(ctx.AIHubDashboard.getState());
  assert.ok(!state.includes(FAKE_BOT));
  assert.ok(!state.includes(FAKE_GIGA));
  assert.ok(!state.includes(FAKE_ARENA));
});

test('Сетевые ошибки Telegram не раскрывают BOT_TOKEN в сообщении об ошибке', () => {
  const { ctx } = createGasContext({
    properties: { BOT_TOKEN: FAKE_BOT },
    fetchHandler: (url) => {
      throw new Error('Request failed for ' + url);
    }
  });

  assert.throws(() => ctx.AIHubTelegram.call('getMe', {}), (err) => {
    assert.ok(!err.message.includes(FAKE_BOT));
    assert.equal(err.message, 'TG_NETWORK_ERROR');
    return true;
  });
});

test('Валидация URL GigaChat и Arena API отклоняет сторонние домены', () => {
  const { ctx } = createGasContext();

  assert.equal(ctx.AIHubSecurity.validateGigaBaseUrl('https://api.giga.chat').ok, true);
  assert.equal(ctx.AIHubSecurity.validateGigaBaseUrl('https://api.giga.chat').legacy, false);
  assert.equal(ctx.AIHubSecurity.validateGigaBaseUrl('https://gigachat.devices.sberbank.ru/api').legacy, true);
  assert.equal(ctx.AIHubSecurity.validateGigaBaseUrl('https://evil.example.com').ok, false);

  assert.equal(ctx.AIHubSecurity.validateArenaUrl('https://api.arena.ai/v1/chat/completions').ok, true);
  assert.equal(ctx.AIHubSecurity.validateArenaUrl('https://api.arena.ai/v1/responses').endpointMode, 'responses');
  assert.equal(ctx.AIHubSecurity.validateArenaUrl('https://evil.example.com/v1/chat/completions').ok, false);
  assert.equal(ctx.AIHubSecurity.validateArenaUrl('http://api.arena.ai/v1/chat/completions').ok, false);
});

test('HTML escaping защищает от XSS, а setup не затирает секреты пустыми строками', () => {
  const { ctx } = createGasContext({
    properties: {
      BOT_TOKEN: FAKE_BOT,
      GIGA_AUTH: FAKE_GIGA
    }
  });

  assert.equal(
    ctx.AIHubSecurity.escapeHtml('<script>alert("x")</script>'),
    '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'
  );

  const saved = ctx.AIHubDashboard.saveSetup({
    botToken: '',
    gigaAuth: '',
    arenaEnabled: false,
    calendarWrite: false,
    timezone: 'Asia/Krasnoyarsk'
  });
  assert.equal(saved.ok, true);
  assert.equal(ctx.AIHubConfig.get('BOT_TOKEN'), FAKE_BOT);
  assert.equal(ctx.AIHubConfig.get('GIGA_AUTH'), FAKE_GIGA);
});
