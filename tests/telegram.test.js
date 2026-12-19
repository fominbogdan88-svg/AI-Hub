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
