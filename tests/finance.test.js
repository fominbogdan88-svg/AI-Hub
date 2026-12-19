'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createGasContext, mockResponse } = require('./helpers/gasMock');

test('GigaChat: успешная авторизация, кеш, автообновление на 401, список моделей и пакетный баланс', () => {
  let oauthCalls = 0;
  let modelsCalls = 0;
  const { ctx } = createGasContext({
    properties: { GIGA_AUTH: 'dGVzdDpwYXNz' },
    fetchHandler: (url) => {
      if (url === 'https://ngw.devices.sberbank.ru:9443/api/v2/oauth') {
        oauthCalls++;
        return mockResponse(200, { access_token: 'tok_' + oauthCalls, expires_at: Date.now() + 1800000 });
      }
      if (url === 'https://api.giga.chat/v1/models') {
        modelsCalls++;
        if (modelsCalls === 1) return mockResponse(401, { message: 'expired' });
        return mockResponse(200, { data: [{ id: 'GigaChat' }, { id: 'GigaChat-Pro' }] });
      }
      if (url === 'https://api.giga.chat/v1/balance') {
        return mockResponse(200, { balance: [{ usage: 'GigaChat', value: 894320 }] });
      }
      throw new Error('Unexpected URL: ' + url);
    }
  });

  const models = ctx.HubGigaConnection.getModels();
  assert.deepEqual(Array.from(models), ['GigaChat', 'GigaChat-Pro']);
  assert.equal(oauthCalls, 2); // 1й токен получил 401 -> автоматический refresh

  const bal = ctx.HubGigaConnection.getBalance();
  assert.equal(bal.available, true);
  assert.equal(bal.packages[0].remaining, 894320);

  // Повторное обращение к балансу берётся из кеша
  const balCached = ctx.HubGigaConnection.getBalance();
  assert.equal(balCached.cacheHit, true);
});

test('GigaChat: неверный Authorization Key, формат, истёкший токен, SSL, недоступный OAuth и HTTP 400/401/402/403/429', () => {
  // Неверный формат ключа
  const badFmt = createGasContext({ properties: { GIGA_AUTH: 'Bearer something' } });
  assert.throws(() => badFmt.ctx.HubGigaConnection.getAccessToken(), /GIGA_KEY_FORMAT/);

  // Истёкший токен
  const expired = createGasContext({
    properties: { GIGA_AUTH: 'dGVzdDpwYXNz' },
    fetchHandler: () => mockResponse(200, { access_token: 'old', expires_at: Date.now() - 10000 })
  });
  assert.throws(() => expired.ctx.HubGigaConnection.getAccessToken(), /GIGA_TOKEN_EXPIRED/);

  // Ошибка SSL
  const ssl = createGasContext({
    properties: { GIGA_AUTH: 'dGVzdDpwYXNz' },
    fetchHandler: () => { throw new Error('SSL certificate verification failed'); }
  });
  assert.throws(() => ssl.ctx.HubGigaConnection.getAccessToken(), /GIGA_TLS_ERROR/);
  const diagSsl = ssl.ctx.diagnoseGigaChat();
  assert.match(diagSsl, /сертификат/i);
  assert.doesNotMatch(diagSsl, /dGVzdDpwYXNz/);

  // Недоступный endpoint
  const unavail = createGasContext({
    properties: { GIGA_AUTH: 'dGVzdDpwYXNz' },
    fetchHandler: () => { throw new Error('Address unavailable'); }
  });
  assert.throws(() => unavail.ctx.HubGigaConnection.getAccessToken(), /GIGA_NETWORK_UNAVAILABLE/);

  // HTTP 400/401/402/403/429
  for (const status of [400, 401, 402, 403, 429]) {
    const mock = createGasContext({
      properties: { GIGA_AUTH: 'dGVzdDpwYXNz' },
      fetchHandler: () => mockResponse(status, { error: 'err' })
    });
    assert.throws(() => mock.ctx.HubGigaConnection.getAccessToken(), new RegExp('GIGA_OAUTH_HTTP_' + status));
  }

  // Pay-as-you-go HTTP 403 на /balance обрабатывается штатно без исключения
  const payg = createGasContext({
    properties: { GIGA_AUTH: 'dGVzdDpwYXNz' },
    fetchHandler: (url) => {
      if (url.includes('/oauth')) return mockResponse(200, { access_token: 't', expires_at: Date.now() + 1800000 });
      return mockResponse(403, { message: 'Permission Denied' });
    }
  });
  const paygBal = payg.ctx.HubGigaConnection.getBalance();
  assert.equal(paygBal.available, false);
  assert.equal(paygBal.reason, 'PAY_AS_YOU_GO_OR_FORBIDDEN');
});

test('Финансовые расчёты: нано-единицы без float-дрейфа, кешированные токены, неизвестный тариф и arena-auto', () => {
  const { ctx } = createGasContext({ properties: {} });

  // Без тарифа — known: false (никогда не $0)
  const unpriced = ctx.HubFinancePricing.calculate('arena', 'my-direct-model', {
    prompt_tokens: 1000,
    completion_tokens: 500
  });
  assert.equal(unpriced.known, false);
  assert.equal(unpriced.reason, 'PRICING_MISSING');

  // С тарифом и кешированными токенами
  ctx.HubFinancePricing.savePrice('arena', 'my-direct-model', {
    input: 2,
    output: 10,
    cachedInput: 0.5,
    currency: 'USD',
    source: 'manual'
  });
  const priced = ctx.HubFinancePricing.calculate('arena', 'my-direct-model', {
    prompt_tokens: 1000000,
    completion_tokens: 500000,
    prompt_tokens_details: { cached_tokens: 400000 }
  });
  // (600k * $2 + 400k * $0.5 + 500k * $10) / 1M = 1.2 + 0.2 + 5.0 = 6.4
  assert.equal(priced.known, true);
  assert.equal(priced.amount, 6.4);
  assert.equal(priced.amountNano, 6400000000);

  // arena-auto без явного тарифа не оценивается
  const router = ctx.HubFinancePricing.calculate('arena', 'arena-auto', {
    prompt_tokens: 100,
    completion_tokens: 100
  });
  assert.equal(router.known, false);
});

test('FinanceLedger: идемпотентность, ручная синхронизация, прогноз, формульная защита и нано-точность', () => {
  const { ctx, sheets } = createGasContext({ properties: {} });
  ctx.initializeFinanceEngine();
  assert.equal(sheets.has('FinanceTransactions'), true);

  ctx.HubFinancePricing.savePrice('arena', 'test-model', {
    input: 1,
    output: 3,
    cachedInput: 0.1,
    currency: 'USD',
    source: 'manual'
  });

  // Ручная синхронизация баланса (никакого фейкового $50)
  const before = ctx.HubFinanceLedger.summary('arena');
  assert.equal(before.balance, null);

  ctx.HubFinanceLedger.setBalance('arena', '10.00', 'USD', '2027-06-01');
  for (let i = 0; i < 5; i++) {
    ctx.HubFinanceLedger.recordRequest({
      id: 'req-stable-' + i,
      provider: 'arena',
      model: 'test-model',
      usage: { prompt_tokens: 100000, completion_tokens: 100000 } // $0.1 + $0.3 = $0.4 each
    });
  }
  // Повторная транзакция с тем же ID игнорируется!
  const dup = ctx.HubFinanceLedger.recordRequest({
    id: 'req-stable-0',
    provider: 'arena',
    model: 'test-model',
    usage: { prompt_tokens: 100000, completion_tokens: 100000 }
  });
  assert.equal(dup.duplicate, true);

  const sum = ctx.HubFinanceLedger.summary('arena');
  assert.equal(sum.requests, 5);
  assert.equal(sum.pricedRequests, 5);
  assert.equal(sum.knownSpentNano, 2000000000); // ровно $2.00
  assert.equal(sum.balanceNano, 8000000000);    // ровно $8.00
  assert.equal(sum.forecast, 20);               // $8 / $0.4 = 20 запросов

  // Формульная защита
  assert.equal(ctx.HubFinanceConfig.safeCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
});

test('Блокировка неизвестной цены, резервирование параллельных запросов и защита от перерасхода', () => {
  let networkCalls = 0;
  const { ctx } = createGasContext({
    properties: {
      PROVIDER: 'arena',
      ARENA_ENABLED: 'true',
      ARENA_KEY: 'sk-arena-test',
      ARENA_URL: 'https://api.arena.ai/v1/chat/completions',
      ARENA_CHAT_MODEL: 'unpriced-model'
    },
    fetchHandler: () => {
      networkCalls++;
      throw new Error('Must not call paid API when blocked!');
    }
  });

  // 1. По умолчанию BLOCK_UNKNOWN_PRICING = true блокирует вызов до сети
  const blocked = ctx.AIHubArena.chat('chat', [{ role: 'user', content: 'Привет' }]);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.code, 'FINANCE_UNKNOWN_PRICING');
  assert.equal(networkCalls, 0);

  // 2. Резервирование бюджета для параллельных запросов
  ctx.initializeFinanceEngine();
  ctx.HubFinanceLedger.setBalance('arena', '1.00', 'USD');
  ctx.HubFinanceConfig.set('ARENA_MIN_BALANCE', '0.50');
  ctx.HubFinancePricing.savePrice('arena', 'paid-model', { input: 100, output: 100, currency: 'USD', source: 'manual' });

  // Первый запрос резервирует $0.30 (1.00 - 0.30 = 0.70 >= 0.50 -> OK)
  const r1 = ctx.HubFinanceLedger.reserveBudget('arena', 'paid-model', 1500, 1500);
  assert.equal(r1.ok, true);
  // Второй параллельный запрос пытается зарезервировать ещё $0.30 (1.00 - 0.30 - 0.30 = 0.40 < 0.50 -> БЛОК!)
  const r2 = ctx.HubFinanceLedger.reserveBudget('arena', 'paid-model', 1500, 1500);
  assert.equal(r2.ok, false);
  assert.equal(r2.code, 'FINANCE_MIN_BALANCE_REACHED');

  ctx.HubFinanceLedger.releaseReservation(r1.reservationId);
  const r3 = ctx.HubFinanceLedger.reserveBudget('arena', 'paid-model', 1500, 1500);
  assert.equal(r3.ok, true);
});

test('Локальный движок: «сколько кридитов осталось», «че по деньгам», опечатки и 0 вызовов LLM', () => {
  let llmCalls = 0;
  const sent = [];
  const { ctx } = createGasContext({
    properties: {
      BOT_TOKEN: '12345678:AABBCCDDEEFFGGHHIIJJKKLLMMNNOOPPQQR',
      OWNER_ID: '101'
    },
    fetchHandler: (url, params) => {
      if (url.includes('sendMessage')) {
        sent.push(JSON.parse(params.payload));
        return mockResponse(200, { ok: true, result: { message_id: sent.length } });
      }
      if (url.includes('arena.ai') || url.includes('giga.chat') || url.includes('oauth')) {
        llmCalls++;
      }
      throw new Error('Unexpected outbound call: ' + url);
    }
  });

  // 1. Опечатки и разговорные фразы
  assert.equal(ctx.HubFinanceLocalEngine.resolve('сколько кридитов осталось???'), 'balance');
  assert.equal(ctx.HubFinanceLocalEngine.resolve('че по деньгам'), 'balance');
  assert.equal(ctx.HubFinanceLocalEngine.resolve('скок денег'), 'balance');
  assert.equal(ctx.HubFinanceLocalEngine.resolve('баласн'), 'balance');
  assert.equal(ctx.HubFinanceLocalEngine.resolve('расхады'), 'expenses');
  assert.equal(ctx.HubFinanceLocalEngine.resolve('почему гигачат не работает'), 'gigaCheck');
  assert.equal(ctx.HubFinanceLocalEngine.resolve('/speed'), 'speed');

  // 2. Опасные команды не срабатывают по fuzzy-матчу
  assert.equal(ctx.HubFinanceLocalEngine.resolve('удали события'), null);
  assert.equal(ctx.HubFinanceLocalEngine.resolve('/арена'), null);

  // 3. Обработка в AIHubMain без ключей и с 0 обращений к LLM
  ctx.AIHubMain.handleUpdate({
    message: { date: Math.floor(Date.now() / 1000) - 12, chat: { type: 'private' }, from: { id: 101 }, text: 'сколько кридитов осталось' }
  });
  ctx.AIHubMain.handleUpdate({
    message: { date: Math.floor(Date.now() / 1000) - 5, chat: { type: 'private' }, from: { id: 101 }, text: 'че по деньгам' }
  });
  ctx.AIHubMain.handleUpdate({
    message: { date: Math.floor(Date.now() / 1000), chat: { type: 'private' }, from: { id: 101 }, text: '/speed' }
  });

  assert.equal(llmCalls, 0);
  assert.equal(sent.length, 3);
  assert.match(sent[0].text, /AI Hub — Финансы/);
  assert.match(sent[0].text, /Без генерации нейросетью/);
  assert.match(sent[2].text, /Ожидание polling Telegram/);
  assert.equal(ctx.AIHubStats.snapshot().localCommands, 3);
});

test('Telegram callback: валидация fin:* и отсутствие секретов в логах/экспорте', () => {
  const { ctx } = createGasContext({
    properties: {
      BOT_TOKEN: '12345678:SECRET_TG_TOKEN_AABBCCDDEEFFGGHHIIJJ',
      GIGA_AUTH: 'SECRET_GIGA_AUTH_VALUE_12345',
      ARENA_KEY: 'sk-arena-super-secret-value',
      OWNER_ID: '101'
    }
  });

  assert.equal(ctx.HubFinanceKeyboard.resolveCallback('fin:balance'), 'balance');
  assert.equal(ctx.HubFinanceKeyboard.resolveCallback('fin:speed'), 'speed');
  assert.equal(ctx.HubFinanceKeyboard.resolveCallback('fin:deleteAll'), null);
  assert.equal(ctx.HubFinanceKeyboard.resolveCallback('fin:__proto__'), null);

  const safeJson = JSON.stringify(ctx.AIHubConfig.exportSafe());
  assert.doesNotMatch(safeJson, /SECRET_TG_TOKEN/);
  assert.doesNotMatch(safeJson, /SECRET_GIGA_AUTH/);
  assert.doesNotMatch(safeJson, /sk-arena-super-secret/);

  // Проверка сохранения существующих настроек при обновлении (миграция не затирает ключи/привязку)
  ctx.initializeFinanceEngine();
  assert.equal(ctx.AIHubConfig.get('OWNER_ID'), '101');
  assert.equal(ctx.AIHubConfig.hasSecret('GIGA_AUTH'), true);
  assert.equal(ctx.AIHubConfig.hasSecret('BOT_TOKEN'), true);
});
