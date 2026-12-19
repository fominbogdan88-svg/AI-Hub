'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createGasContext, mockResponse } = require('./helpers/gasMock');

test('GigaChat использует новый целевой URL https://api.giga.chat и строгую TLS-проверку', () => {
  const { ctx, fetchLog } = createGasContext({
    properties: {
      GIGA_AUTH: 'dGVzdDpwYXNz',
      GIGA_MODEL: 'GigaChat'
    },
    fetchHandler: (url) => {
      if (url.includes('/api/v2/oauth')) {
        return mockResponse(200, { access_token: 'tok_1', expires_at: Date.now() + 1800000 });
      }
      if (url === 'https://api.giga.chat/v1/chat/completions') {
        return mockResponse(200, {
          model: 'GigaChat',
          choices: [{ message: { content: 'Привет!' } }],
          usage: { total_tokens: 42 }
        });
      }
      throw new Error('Unexpected URL: ' + url);
    }
  });

  const res = ctx.AIHubGigaChat.chat('chat', [{ role: 'user', content: 'Привет' }]);
  assert.equal(res.ok, true);
  assert.equal(res.tokensUsed, 42);
  assert.equal(fetchLog.length, 2);
  assert.equal(fetchLog[0].params.validateHttpsCertificates, true);
  assert.equal(fetchLog[1].params.validateHttpsCertificates, true);
  assert.equal(fetchLog[1].url, 'https://api.giga.chat/v1/chat/completions');
});

test('Смена ключа GigaChat автоматически сбрасывает кеш OAuth-токена', () => {
  let oauthCalls = 0;
  const { ctx } = createGasContext({
    properties: { GIGA_AUTH: 'key-one-base64' },
    fetchHandler: (url) => {
      if (url.includes('/api/v2/oauth')) {
        oauthCalls++;
        return mockResponse(200, { access_token: 'tok_' + oauthCalls, expires_at: Date.now() + 1800000 });
      }
      return mockResponse(200, { data: [{ id: 'GigaChat' }] });
    }
  });

  assert.equal(ctx.AIHubGigaChat.getAccessToken(), 'tok_1');
  assert.equal(ctx.AIHubGigaChat.getAccessToken(), 'tok_1'); // из кеша
  assert.equal(oauthCalls, 1);

  ctx.AIHubConfig.set('GIGA_AUTH', 'key-two-base64');
  assert.equal(ctx.AIHubGigaChat.getAccessToken(), 'tok_2'); // новый запрос
  assert.equal(oauthCalls, 2);
});

test('Исчерпание дневного и месячного лимитов блокирует запрос без автоперехода на Arena', () => {
  let arenaCalled = false;
  const { ctx } = createGasContext({
    properties: {
      PROVIDER: 'giga',
      GIGA_AUTH: 'dGVzdDpwYXNz',
      GIGA_DAILY_LIMIT: '100',
      GIGA_MONTHLY_LIMIT: '1000',
      ARENA_ENABLED: 'true',
      ARENA_KEY: 'sk-arena-key',
      ARENA_URL: 'https://api.arena.ai/v1/chat/completions',
      ARENA_CHAT_MODEL: 'arena-auto'
    },
    fetchHandler: (url) => {
      if (url.includes('arena.ai')) arenaCalled = true;
      throw new Error('Should not fetch when budget exhausted: ' + url);
    }
  });

  ctx.AIHubStats.recordUsage('giga', { total_tokens: 95 }, 95);
  const dailyFail = ctx.AIHubAgents.ask('chat', 'Очень длинный вопрос для проверки лимита');
  assert.equal(dailyFail.ok, false);
  assert.match(dailyFail.error, /лимит/);
  assert.equal(arenaCalled, false);

  ctx.AIHubConfig.set('GIGA_DAILY_LIMIT', '5000');
  ctx.AIHubConfig.set('GIGA_MONTHLY_LIMIT', '100');
  const monthlyFail = ctx.AIHubAgents.ask('chat', 'Вопрос');
  assert.equal(monthlyFail.ok, false);
  assert.match(monthlyFail.error, /месячный/);
  assert.equal(arenaCalled, false);
});

test('HTTP 401, 402, 403, 422, 429 (+ Retry-After) и 500 обрабатываются без fallback', () => {
  for (const status of [401, 402, 403, 422, 429, 500]) {
    const { ctx, fetchLog } = createGasContext({
      properties: {
        PROVIDER: 'arena',
        ARENA_ENABLED: 'true',
        ARENA_KEY: 'sk-arena-test',
        ARENA_URL: 'https://api.arena.ai/v1/chat/completions',
        ARENA_CHAT_MODEL: 'arena-auto',
        BLOCK_UNKNOWN_PRICING: 'false',
        GIGA_AUTH: 'dGVzdDpwYXNz'
      },
      fetchHandler: (url) => {
        if (url.includes('arena.ai')) {
          return mockResponse(
            status,
            { error: { code: status === 402 ? 'out_of_credits' : 'fail' } },
            status === 429 ? { 'Retry-After': '12' } : { 'X-Arena-Trace-ID': 'trace-test-1' }
          );
        }
        throw new Error('Fallback to GigaChat is forbidden: ' + url);
      }
    });

    const res = ctx.AIHubArena.chat('chat', [{ role: 'user', content: 'Тест' }]);
    assert.equal(res.ok, false);
    assert.equal(fetchLog.length, 1);
    assert.match(res.error, new RegExp(String(status)));
    if (status === 429) {
      assert.match(res.error, /12/);
    }
    if (status === 402) {
      assert.match(res.error, /out_of_credits/);
    }
  }
});

test('Проверка Arena использует GET /v1/models без генерации и предупреждает об отсутствующей модели', () => {
  const { ctx, fetchLog } = createGasContext({
    properties: {
      ARENA_ENABLED: 'true',
      ARENA_KEY: 'sk-arena-test',
      ARENA_URL: 'https://api.arena.ai/v1/chat/completions',
      ARENA_CODE_MODEL: 'gpt-6.3-astra-medium',
      ARENA_STUDY_MODEL: 'arena-auto'
    },
    fetchHandler: (url, params) => {
      if (url === 'https://api.arena.ai/v1/models' && params.method === 'get') {
        return mockResponse(200, { data: [{ id: 'arena-auto' }, { id: 'other-model' }] });
      }
      throw new Error('Must not call paid endpoint: ' + url);
    }
  });

  const check = ctx.AIHubArena.testConnection();
  assert.equal(check.ok, true);
  assert.equal(fetchLog.length, 1);
  assert.equal(check.warnings.length, 1);
  assert.match(check.warnings[0], /gpt-6\.3-astra-medium/);
});

test('Некорректный или пустой ответ модели корректно отклоняется', () => {
  const badJson = createGasContext({
    properties: { GIGA_AUTH: 'dGVzdDpwYXNz' },
    fetchHandler: (url) => {
      if (url.includes('/oauth')) return mockResponse(200, { access_token: 't', expires_at: Date.now() + 900000 });
      return mockResponse(200, '{broken-json');
    }
  });
  assert.equal(badJson.ctx.AIHubGigaChat.chat('chat', [{ role: 'user', content: 'hi' }]).ok, false);

  const empty = createGasContext({
    properties: { GIGA_AUTH: 'dGVzdDpwYXNz' },
    fetchHandler: (url) => {
      if (url.includes('/oauth')) return mockResponse(200, { access_token: 't', expires_at: Date.now() + 900000 });
      return mockResponse(200, { choices: [{ message: { content: '   ' } }] });
    }
  });
  assert.equal(empty.ctx.AIHubGigaChat.chat('chat', [{ role: 'user', content: 'hi' }]).ok, false);
});

test('Стоимость Arena рассчитывается только при явно заданных тарифах', () => {
  const { ctx } = createGasContext({ properties: {} });
  assert.equal(ctx.AIHubStats.computeArenaCost({ prompt_tokens: 1000, completion_tokens: 500 }), null);

  ctx.AIHubConfig.set('ARENA_INPUT_PRICE_PER_1M', '2.0');
  ctx.AIHubConfig.set('ARENA_OUTPUT_PRICE_PER_1M', '6.0');
  const cost = ctx.AIHubStats.computeArenaCost({ prompt_tokens: 1000000, completion_tokens: 500000 });
  assert.equal(cost, 5.0);
});

test('Конфигурация по умолчанию соответствует заданным лимитам и настройкам', () => {
  const { ctx } = createGasContext({ properties: {} });
  const cfg = ctx.AIHubConfig.exportSafe();
  assert.equal(cfg.app, 'AI Hub');
  assert.equal(cfg.timezone, 'Asia/Krasnoyarsk');
  assert.equal(cfg.ownerBinding, 'deep_link');
  assert.equal(cfg.provider, 'giga');
  assert.equal(cfg.gigaModel, 'GigaChat');
  assert.equal(cfg.gigaScope, 'GIGACHAT_API_PERS');
  assert.equal(cfg.gigaDailyLimit, 3000);
  assert.equal(cfg.gigaMonthlyLimit, 60000);
  assert.equal(cfg.arenaEnabled, false);
  assert.equal(cfg.arenaDailyLimit, 10000);
  assert.equal(cfg.calendarWrite, false);
  assert.equal(cfg.confirmChanges, true);
  assert.equal(ctx.AIHubStats.dailyLimit('giga'), 3000);
  assert.equal(ctx.AIHubStats.monthlyLimit('giga'), 60000);
  assert.equal(ctx.AIHubStats.dailyLimit('arena'), 10000);
});
