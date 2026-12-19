'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createGasContext, mockResponse } = require('./helpers/gasMock');

const APPROVED_URL = 'https://aihub-miniapp.pages.dev';

function baseProps(extra) {
  return Object.assign({
    BOT_TOKEN: 'TEST_BOT_TOKEN_123456',
    OWNER_ID: '100001',
    MINI_APP_ENABLED: 'true',
    MINI_APP_URL: APPROVED_URL,
    MINI_APP_APPROVED_URL: APPROVED_URL,
    MINI_APP_MODE: 'keyboard',
    PROVIDER: 'gigachat'
  }, extra || {});
}

test('MiniApp: URL HTTPS validation and exact approval match', () => {
  const env = createGasContext({ properties: baseProps() });
  assert.equal(env.ctx.AIHubMiniApp.getUrl(), APPROVED_URL);
  assert.equal(env.ctx.AIHubMiniApp.isValidHttpsUrl('http://example.com'), false);
  assert.equal(env.ctx.AIHubMiniApp.isValidHttpsUrl('https://localhost:3000'), false);
  assert.equal(env.ctx.AIHubMiniApp.isValidHttpsUrl('https://good.pages.dev'), true);

  env.propStore.MINI_APP_URL = 'https://evil.pages.dev';
  assert.throws(() => env.ctx.AIHubMiniApp.getUrl(), /MINI_APP_URL_NOT_APPROVED/);
});

test('MiniApp: blocks non-owner, group chat, bad JSON, >4096 bytes, unknown cmd, invalid role, long text', () => {
  const env = createGasContext({ properties: baseProps() });
  const ma = env.ctx.AIHubMiniApp;

  const nonOwner = { chat: { id: 999, type: 'private' }, from: { id: 999 }, web_app_data: { data: '{"version":1,"type":"command","action":"balance"}' } };
  assert.throws(() => ma.parse(nonOwner), /MINI_APP_ACCESS_DENIED/);

  const groupMsg = { chat: { id: -100, type: 'group' }, from: { id: 100001 }, web_app_data: { data: '{"version":1,"type":"command","action":"balance"}' } };
  assert.throws(() => ma.parse(groupMsg), /MINI_APP_ACCESS_DENIED/);

  const mkMsg = (data) => ({ chat: { id: 100001, type: 'private' }, from: { id: 100001 }, web_app_data: { data } });

  assert.throws(() => ma.parse(mkMsg('{bad json')), /MINI_APP_INVALID_JSON/);
  assert.throws(() => ma.parse(mkMsg(JSON.stringify({ version: 1, type: 'prompt', role: 'code', text: 'а'.repeat(2500) }))), /MINI_APP_DATA_TOO_LARGE/);
  assert.throws(() => ma.parse(mkMsg(JSON.stringify({ version: 1, type: 'command', action: 'drop_db' }))), /MINI_APP_COMMAND_REJECTED/);
  assert.throws(() => ma.parse(mkMsg(JSON.stringify({ version: 1, type: 'prompt', role: 'admin', text: 'hi' }))), /MINI_APP_ROLE_REJECTED/);
  assert.throws(() => ma.parse(mkMsg(JSON.stringify({ version: 1, type: 'prompt', role: 'study', subject: 'Fake', text: 'hi' }))), /MINI_APP_SUBJECT_REJECTED/);
  assert.throws(() => ma.parse(mkMsg(JSON.stringify({ version: 1, type: 'prompt', role: 'code', text: 'x'.repeat(1501) }))), /MINI_APP_TEXT_INVALID/);
  assert.throws(() => ma.parse(mkMsg(JSON.stringify({ version: 1, type: 'prompt', role: 'code', text: 'bad\u0000text' }))), /MINI_APP_TEXT_INVALID/);
});

test('MiniApp: Main.onUpdate processes web_app_data before message.text with 0 LLM calls', () => {
  const sent = [];
  const env = createGasContext({
    properties: baseProps(),
    fetchHandler: (url, opts) => {
      if (String(url).includes('/sendMessage')) {
        sent.push(JSON.parse(opts.payload));
        return mockResponse(200, { ok: true, result: { message_id: sent.length } });
      }
      throw new Error('Unexpected external HTTP call (LLM must NOT run): ' + url);
    }
  });

  env.ctx.AIHubMain.handleUpdate({
    update_id: 7001,
    message: {
      date: Math.floor(Date.now() / 1000),
      chat: { id: 100001, type: 'private' },
      from: { id: 100001 },
      web_app_data: { data: JSON.stringify({ version: 1, type: 'command', action: 'balance' }) }
    }
  });
  assert.equal(sent.length, 1);
  assert.match(sent[0].text, /Баланс/);

  // /homework and /conflicts work locally with 0 LLM calls
  env.ctx.AIHubMain.handleUpdate({
    update_id: 7002,
    message: {
      date: Math.floor(Date.now() / 1000),
      chat: { id: 100001, type: 'private' },
      from: { id: 100001 },
      web_app_data: { data: JSON.stringify({ version: 1, type: 'command', action: 'homework' }) }
    }
  });
  assert.match(sent[1].text, /Домашние задания/);

  env.ctx.AIHubMain.handleUpdate({
    update_id: 7003,
    message: {
      date: Math.floor(Date.now() / 1000),
      chat: { id: 100001, type: 'private' },
      from: { id: 100001 },
      web_app_data: { data: JSON.stringify({ version: 1, type: 'command', action: 'conflicts' }) }
    }
  });
  assert.match(sent[2].text, /пересечен/i);

  // Prompt requires SERVER-SIDE Telegram confirmation (does NOT call LLM directly!)
  env.ctx.AIHubMain.handleUpdate({
    update_id: 7004,
    message: {
      date: Math.floor(Date.now() / 1000),
      chat: { id: 100001, type: 'private' },
      from: { id: 100001 },
      web_app_data: { data: JSON.stringify({ version: 1, type: 'prompt', role: 'code', text: 'Напиши функцию сортировки' }) }
    }
  });
  assert.equal(sent.length, 4);
  assert.match(sent[3].text, /Подтвердите запуск/);
  const buttons = sent[3].reply_markup.inline_keyboard[0];
  assert.match(buttons[0].callback_data, /^ma_ok:/);
  assert.match(buttons[1].callback_data, /^ma_no:/);

  // Single-use token verification
  const token = buttons[0].callback_data.split(':')[1];
  const first = env.ctx.AIHubMiniApp.consumePendingTask(token);
  const second = env.ctx.AIHubMiniApp.consumePendingTask(token);
  assert.equal(first.ok, true);
  assert.equal(first.record.newConversation, true);
  assert.equal(second.ok, false);
});

test('MiniApp: two Arena wallets sync manually and disable restores normal keyboard', () => {
  const sent = [];
  const env = createGasContext({
    properties: baseProps({ GIGA_AUTH: 'KEEP_ME', ARENA_KEY: 'KEEP_ARENA' }),
    fetchHandler: (url, opts) => {
      if (String(url).includes('/sendMessage')) {
        sent.push(JSON.parse(opts.payload));
        return mockResponse(200, { ok: true, result: { message_id: sent.length } });
      }
      return mockResponse(200, { ok: true, result: [] });
    }
  });

  // Keyboards include Mini App launcher when enabled
  const kbOn = env.ctx.AIHubKeyboard.main();
  assert.equal(kbOn.keyboard[0][0].web_app.url, APPROVED_URL);

  // Sync two distinct Arena wallets manually
  const w1 = env.ctx.dash_syncArenaWallet('auto', '50', 'USD', true);
  const w2 = env.ctx.dash_syncArenaWallet('all', '25', 'USD', true);
  assert.equal(w1.ok, true);
  assert.equal(w2.ok, true);
  assert.equal(w2.wallets.total, 75);

  // Disable Mini App -> restores normal keyboard & preserves existing Script Properties!
  env.ctx.dash_disableMiniApp();
  assert.equal(env.propStore.MINI_APP_ENABLED, 'false');
  assert.equal(env.propStore.GIGA_AUTH, 'KEEP_ME');
  assert.equal(env.propStore.ARENA_KEY, 'KEEP_ARENA');
  assert.equal(env.propStore.OWNER_ID, '100001');
  const kbOff = env.ctx.AIHubKeyboard.main();
  assert.equal(kbOff.keyboard[0][0].web_app, undefined);
});

test('MiniApp public files: zero hardcoded balances/secrets/IDs + responsive mobile CSS', () => {
  const miniDir = path.resolve(__dirname, '../miniapp');
  const files = ['index.html', 'css/theme.css', 'css/components.css', 'js/telegram.js', 'js/api.js', 'js/calendar.js', 'js/finance.js', 'js/agents.js', 'js/settings.js', 'js/app.js'];
  const forbidden = [
    '1NWjx5vujTUMhETJLL9jlivxQJVmuHAAj11sLmidspwA',
    '$75', '$50', '$25', '$0.00342', 'BOT_TOKEN', 'GIGA_AUTH', 'ARENA_KEY',
    'fominbogdan', '311 ток', '175 input'
  ];
  for (const rel of files) {
    const content = fs.readFileSync(path.join(miniDir, rel), 'utf8');
    for (const bad of forbidden) {
      assert.equal(content.includes(bad), false, `Forbidden string "${bad}" found in miniapp/${rel}`);
    }
  }
  const html = fs.readFileSync(path.join(miniDir, 'index.html'), 'utf8');
  assert.match(html, /viewport-fit=cover/);
  const css = fs.readFileSync(path.join(miniDir, 'css/theme.css'), 'utf8');
  const compCss = fs.readFileSync(path.join(miniDir, 'css/components.css'), 'utf8');
  assert.match(css, /overflow-x:\s*hidden/);
  assert.match(compCss, /safe-area-inset-bottom/);
  assert.match(compCss, /minmax\(0,\s*1fr\)/);
  assert.match(compCss, /max-width:\s*350px/);
});
