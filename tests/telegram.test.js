'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createGasContext, mockResponse } = require('./helpers/gasMock');

test('Одноразовая привязка владельца: успех, неверный код, истекший код и повторная попытка', () => {
  const sent = [];
  const { ctx } = createGasContext({
    properties: { BOT_TOKEN: '12345678:AABBCCDDEEFFGGHHIIJJKKLLMMNNOOPPQQR' },
    fetchHandler: (url, params) => {
      if (url.includes('sendMessage')) {
        sent.push(JSON.parse(params.payload));
        return mockResponse(200, { ok: true, result: { message_id: 1 } });
      }
      return mockResponse(200, { ok: true, result: {} });
    }
  });

  const link = ctx.AIHubSecurity.createLinkCode();
  assert.equal(link.alreadyLinked, false);
  assert.ok(link.code);

  // Неверный код игнорируется
  ctx.AIHubMain.handleUpdate({
    message: { chat: { type: 'private' }, from: { id: 999 }, text: '/link wrong-code' }
  });
  assert.equal(ctx.AIHubConfig.hasSecret('OWNER_ID'), false);

  // Верный код в группе игнорируется
  ctx.AIHubMain.handleUpdate({
    message: { chat: { type: 'group' }, from: { id: 101 }, text: '/link ' + link.code }
  });
  assert.equal(ctx.AIHubConfig.hasSecret('OWNER_ID'), false);

  // Верный код в личке привязывает владельца
  ctx.AIHubMain.handleUpdate({
    message: { chat: { type: 'private' }, from: { id: 101 }, text: '/link ' + link.code }
  });
  assert.equal(ctx.AIHubConfig.get('OWNER_ID'), '101');
  assert.equal(ctx.AIHubConfig.hasSecret('LINK_CODE'), false);
  assert.equal(sent.length, 1);

  // Повторная привязка другим пользователем невозможна
  const res2 = ctx.AIHubSecurity.tryLinkOwner({
    chat: { type: 'private' }, from: { id: 202 }, text: '/link ' + link.code
  });
  assert.equal(res2.linked, false);
  assert.equal(ctx.AIHubConfig.get('OWNER_ID'), '101');

  // Проверка истекшего кода на свежем контексте
  const exp = createGasContext();
  const expLink = exp.ctx.AIHubSecurity.createLinkCode();
  exp.ctx.AIHubConfig.set('LINK_EXPIRES', Date.now() - 1000);
  const expRes = exp.ctx.AIHubSecurity.tryLinkOwner({
    chat: { type: 'private' }, from: { id: 55 }, text: '/link ' + expLink.code
  });
  assert.equal(expRes.linked, false);
  assert.equal(expRes.reason, 'expired');
});

test('Посторонние пользователи и групповые чаты полностью игнорируются (сообщения и callback)', () => {
  const sent = [];
  const { ctx } = createGasContext({
    properties: {
      BOT_TOKEN: '12345678:AABBCCDDEEFFGGHHIIJJKKLLMMNNOOPPQQR',
      OWNER_ID: '101'
    },
    fetchHandler: (url, params) => {
      sent.push({ url, payload: JSON.parse(params.payload) });
      return mockResponse(200, { ok: true, result: { message_id: 1 } });
    }
  });

  ctx.AIHubMain.handleUpdate({
    message: { chat: { type: 'private' }, from: { id: 999 }, text: '/stats' }
  });
  ctx.AIHubMain.handleUpdate({
    message: { chat: { type: 'group' }, from: { id: 101 }, text: '/stats' }
  });
  ctx.AIHubMain.handleUpdate({
    callback_query: { id: 'cb1', from: { id: 999 }, message: { chat: { type: 'private' } }, data: 'cal:today' }
  });
  assert.equal(sent.length, 0);
});

test('Дедупликация повторной доставки Telegram update работает', () => {
  let handled = 0;
  const { ctx } = createGasContext({
    properties: {
      BOT_TOKEN: '12345678:AABBCCDDEEFFGGHHIIJJKKLLMMNNOOPPQQR',
      OWNER_ID: '101'
    },
    fetchHandler: (url) => {
      if (url.includes('getUpdates')) {
        return mockResponse(200, {
          ok: true,
          result: [
            { update_id: 500, message: { chat: { type: 'private' }, from: { id: 101 }, text: 'hi' } },
            { update_id: 500, message: { chat: { type: 'private' }, from: { id: 101 }, text: 'hi' } },
            { update_id: 501, message: { chat: { type: 'private' }, from: { id: 101 }, text: 'yo' } }
          ]
        });
      }
      return mockResponse(200, { ok: true, result: {} });
    }
  });

  const res = ctx.AIHubTelegram.poll({ onUpdate: () => { handled++; } });
  assert.equal(res.ok, true);
  assert.equal(handled, 2);
});

test('Перезапуск триггеров не создаёт дубликатов', () => {
  const { ctx, triggers } = createGasContext({
    properties: {
      BOT_TOKEN: '12345678:AABBCCDDEEFFGGHHIIJJKKLLMMNNOOPPQQR',
      DAILY_DIGEST_ENABLED: 'true'
    }
  });

  ctx.restartBot();
  const count1 = triggers.length;
  assert.equal(count1, 3); // pollTelegram + processTaskQueue + dailyDigest

  ctx.restartBot();
  assert.equal(triggers.length, 3);
  assert.equal(ctx.AIHubInstaller.countTrigger('pollTelegram'), 1);
  assert.equal(ctx.AIHubInstaller.countTrigger('processTaskQueue'), 1);
  assert.equal(ctx.AIHubInstaller.countTrigger('dailyDigest'), 1);

  ctx.stopBot();
  assert.equal(triggers.length, 0);
});

test('Длинный код отправляется документом через sendDocument без повторной генерации при передаче агенту', () => {
  const calls = [];
  const longCode = '```python\n' + 'print("hello world")\n'.repeat(180) + '```';
  const { ctx } = createGasContext({
    properties: {
      BOT_TOKEN: '12345678:AABBCCDDEEFFGGHHIIJJKKLLMMNNOOPPQQR',
      OWNER_ID: '101',
      GIGA_AUTH: 'dGVzdDpwYXNz'
    },
    fetchHandler: (url, params) => {
      calls.push({ url, params });
      if (url.includes('/oauth')) {
        return mockResponse(200, { access_token: 'tok', expires_at: Date.now() + 900000 });
      }
      if (url.includes('/chat/completions')) {
        return mockResponse(200, {
          model: 'GigaChat',
          choices: [{ message: { content: longCode } }],
          usage: { total_tokens: 120 }
        });
      }
      return mockResponse(200, { ok: true, result: { message_id: 55 } });
    }
  });

  ctx.AIHubMain.handleMessage({ text: 'Напиши код на python' });
  const docCall = calls.find(c => c.url.includes('sendDocument'));
  assert.ok(docCall, 'Должен быть вызван sendDocument для длинного кода');

  const markup = JSON.parse(docCall.params.payload.reply_markup);
  const fwdData = markup.inline_keyboard[0][0].callback_data; // fwd:<id>:calendar
  const llmBefore = calls.filter(c => c.url.includes('/chat/completions')).length;
  ctx.AIHubMain.handleCallback(fwdData);
  const llmAfter = calls.filter(c => c.url.includes('/chat/completions')).length;
  assert.equal(llmAfter, llmBefore, 'Передача агенту не должна вызывать LLM повторно');
});

test('Telegram Deep Linking: /start link_<code>, генерация URL, валидация, webhook-защита и connectCalendars', () => {
  const sent = [];
  let hasWebhook = false;
  const mockCals = [
    { id: 'c1', name: 'Биология', primary: false, events: [] },
    { id: 'c2', name: 'Русский', primary: false, events: [] },
    { id: 'c3', name: 'Учёба', primary: true, events: [] },
    { id: 'c4', name: 'Химия', primary: false, events: [] },
    { id: 'c5', name: 'Личное', primary: false, events: [] }
  ];
  const { ctx } = createGasContext({
    calendars: mockCals,
    fetchHandler: (url, params) => {
      if (url.includes('getMe')) {
        return mockResponse(200, { ok: true, result: { username: 'my_ai_hub_bot', first_name: 'AI Hub' } });
      }
      if (url.includes('getWebhookInfo')) {
        return mockResponse(200, { ok: true, result: { url: hasWebhook ? 'https://example.com/hook' : '' } });
      }
      if (url.includes('sendMessage')) {
        sent.push(JSON.parse(params.payload));
        return mockResponse(200, { ok: true, result: { message_id: 9 } });
      }
      return mockResponse(200, { ok: true, result: {} });
    }
  });

  // buildDeepLink отклоняет некорректный username или слишком длинный код
  assert.equal(ctx.AIHubSecurity.buildDeepLink('bad user', '12345678-1234'), '');
  assert.equal(ctx.AIHubSecurity.buildDeepLink('my_ai_hub_bot', 'a'.repeat(59)), '');

  // Кнопка «Подключить Google Calendar» находит 4 стандартных календаря
  const calRes = ctx.setup_connectCalendars();
  assert.equal(calRes.ok, true);
  assert.equal(calRes.selected.length, 4);
  assert.deepEqual(
    Array.from(calRes.selected.map(c => c.name)),
    ['Биология', 'Русский', 'Учёба', 'Химия']
  );

  // Существующий webhook блокирует создание Deep Link
  hasWebhook = true;
  const blocked = ctx.setup_createTelegramLink('12345678:AABBCCDDEEFFGGHHIIJJKKLLMMNNOOPPQQR');
  assert.equal(blocked.ok, false);
  assert.match(blocked.error, /webhook/i);

  // Без webhook создаётся валидный Deep Link
  hasWebhook = false;
  const created = ctx.setup_createTelegramLink('12345678:AABBCCDDEEFFGGHHIIJJKKLLMMNNOOPPQQR');
  assert.equal(created.ok, true);
  assert.equal(created.alreadyLinked, false);
  assert.match(created.deepLink, /^https:\/\/t\.me\/my_ai_hub_bot\?start=link_[0-9a-f-]{36}$/);
  assert.ok(created.deepLink.split('?start=')[1].length <= 64);
  assert.equal(created.state.botUsername, 'my_ai_hub_bot');
  assert.equal(created.state.secretsConfigured.botToken, true);

  // Группа с верным /start link_<code> игнорируется
  ctx.AIHubMain.handleUpdate({
    message: { chat: { type: 'group' }, from: { id: 777 }, text: created.deepLinkCommand }
  });
  assert.equal(ctx.AIHubConfig.hasSecret('OWNER_ID'), false);

  // Личное сообщение с /start без кода игнорируется
  ctx.AIHubMain.handleUpdate({
    message: { chat: { type: 'private' }, from: { id: 777 }, text: '/start' }
  });
  assert.equal(ctx.AIHubConfig.hasSecret('OWNER_ID'), false);

  // Верный /start link_<code> в личном чате привязывает владельца
  ctx.AIHubMain.handleUpdate({
    message: { chat: { type: 'private' }, from: { id: 777 }, text: created.deepLinkCommand }
  });
  assert.equal(ctx.AIHubConfig.get('OWNER_ID'), '777');
  assert.equal(ctx.AIHubConfig.hasSecret('LINK_CODE'), false);
  assert.equal(sent.length, 1);

  // Повторный вызов setup_createTelegramLink возвращает alreadyLinked: true
  const again = ctx.setup_createTelegramLink();
  assert.equal(again.ok, true);
  assert.equal(again.alreadyLinked, true);

  // install() на новом несвязанном контексте возвращает linkUrl (Deep Link)
  const fresh = createGasContext({
    properties: { BOT_TOKEN: '12345678:AABBCCDDEEFFGGHHIIJJKKLLMMNNOOPPQQR' },
    calendars: mockCals,
    fetchHandler: (url) => {
      if (url.includes('getMe')) {
        return mockResponse(200, { ok: true, result: { username: 'aihub_fresh_bot', first_name: 'AI Hub' } });
      }
      if (url.includes('getWebhookInfo')) {
        return mockResponse(200, { ok: true, result: { url: '' } });
      }
      return mockResponse(200, { ok: true, result: {} });
    }
  });
  const inst = fresh.ctx.install();
  assert.equal(inst.ok, true);
  assert.match(inst.linkUrl, /^https:\/\/t\.me\/aihub_fresh_bot\?start=link_/);
  assert.match(inst.deepLinkCommand, /^\/start link_/);
  assert.match(inst.linkCommand, /^\/link /);
});
