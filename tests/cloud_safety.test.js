'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createGasContext } = require('./helpers/gasMock');

test('CloudSafety v2.2-rc2: disabled by default, requires relay + owner approval + expiry boundary', () => {
  const { ctx, propStore } = createGasContext();
  const cs = ctx.AIHubCloudSafety;
  const now = new Date('2026-12-20T05:00:00Z');

  // По умолчанию выключено
  assert.equal(cs.status(now).enabled, false);
  assert.equal(cs.status(now).allowed, false);
  assert.equal(cs.status(now).reason, 'CLOUD_DISABLED');
  assert.equal(cs.reserveRequest('op-0', now).allowed, false);

  // Включение без подтверждения владельца отклоняется
  assert.equal(cs.setEnabled(true, { allowedUntil: '2027-01-31' }, now).ok, false);

  // Включение с подтверждением, но без настроенного relay -> заблокировано
  assert.equal(cs.setEnabled(true, { ownerConfirmed: true, allowedUntil: '2027-01-31' }, now).ok, true);
  assert.equal(cs.reserveRequest('op-no-relay', now).code, 'CLOUD_RELAY_NOT_CONFIGURED');

  // Настраиваем relay (мок, без реальной сети!)
  propStore.GIGA_RELAY_ENABLED = 'true';
  propStore.GIGA_RELAY_URL = 'https://relay.example.invalid/giga';
  assert.equal(cs.status(now).allowed, true);

  // Идемпотентность operationId
  const r1 = cs.reserveRequest('op-1', now);
  assert.equal(r1.allowed, true);
  assert.equal(r1.remainingToday, 99);
  const rDup = cs.reserveRequest('op-1', now);
  assert.equal(rDup.allowed, false);
  assert.equal(rDup.code, 'DUPLICATE_OPERATION');

  // Истечение разрешённого периода автоматически блокирует запросы
  const expiredNow = new Date('2027-02-01T00:00:00Z');
  assert.equal(cs.reserveRequest('op-exp', expiredNow).code, 'CLOUD_APPROVAL_EXPIRED');
});

test('CloudSafety v2.2-rc2: daily/monthly limits, cooldown after 3 errors, emergency stop & confirmed recovery', () => {
  const { ctx, propStore } = createGasContext();
  const cs = ctx.AIHubCloudSafety;
  const now = new Date('2026-12-20T05:00:00Z');

  propStore.GIGA_RELAY_ENABLED = 'true';
  propStore.GIGA_RELAY_URL = 'https://relay.example.invalid/giga';

  // Лимиты + идемпотентность configId
  const cfg = cs.updateLimits({ dailyLimit: 2, monthlyLimit: 3, allowedUntil: '2027-01-31' }, { ownerConfirmed: true, configId: 'cfg-1' }, now);
  assert.equal(cfg.ok, true);
  assert.equal(cs.updateLimits({ dailyLimit: 5, monthlyLimit: 5 }, { ownerConfirmed: true, configId: 'cfg-1' }, now).code, 'ALREADY_APPLIED');

  assert.equal(cs.setEnabled(true, { ownerConfirmed: true }, now).ok, true);
  assert.equal(cs.reserveRequest('d-1', now).allowed, true);
  assert.equal(cs.reserveRequest('d-2', now).allowed, true);
  assert.equal(cs.reserveRequest('d-3', now).code, 'CLOUD_DAILY_LIMIT');

  // Смена дня сбрасывает дневной, но сохраняет месячный (остался 1!)
  const nextDay = new Date('2026-12-21T05:00:00Z');
  assert.equal(cs.reserveRequest('d-4', nextDay).allowed, true);
  assert.equal(cs.reserveRequest('d-5', nextDay).code, 'CLOUD_MONTHLY_LIMIT');

  // 3 ошибки подряд включают паузу 10 мин
  cs.reportResult(false, 'TIMEOUT', nextDay);
  cs.reportResult(false, 'TLS_ERROR', nextDay);
  cs.reportResult(false, 'SERVER_ERROR', nextDay);
  const stErr = cs.status(nextDay);
  assert.equal(stErr.consecutiveErrors, 3);
  assert.ok(stErr.cooldownUntil);

  // Аварийная остановка + подтверждаемое восстановление (остаётся выключенным!)
  assert.equal(cs.emergencyStop(nextDay).emergencyStop, true);
  assert.equal(cs.setEnabled(true, { ownerConfirmed: true }, nextDay).code, 'CLOUD_EMERGENCY_STOP');
  assert.equal(cs.recoverEmergencyStop({}, nextDay).code, 'OWNER_CONFIRMATION_REQUIRED');
  const rec = cs.recoverEmergencyStop({ ownerConfirmed: true }, nextDay);
  assert.equal(rec.ok, true);
  assert.equal(rec.emergencyStop, false);
  assert.equal(rec.enabled, false);
});

test('CloudSafety v2.2-rc2: corrupted storage fails closed & /cloud commands work locally without LLM', () => {
  const { ctx, propStore, fetchLog } = createGasContext({
    properties: {
      OWNER_ID: '123456',
      BOT_TOKEN: '123456789:ABCDEFGH_test_token_1234567890'
    }
  });

  // Команды /cloud* работают локально (0 вызовов LLM!)
  for (const cmd of ['/cloud', '/cloud_status', '/cloud_limits', '/cloud_usage', '/cloud_off', '/cloud_stop']) {
    ctx.AIHubMain.handleUpdate({
      update_id: Math.floor(Math.random() * 100000),
      message: { message_id: 1, date: 1734670000, chat: { id: 123456, type: 'private' }, from: { id: 123456 }, text: cmd }
    });
  }
  const tgTexts = fetchLog
    .filter(f => f.url.includes('sendMessage'))
    .map(f => JSON.parse(f.params.payload).text);
  assert.equal(tgTexts.length, 6);
  assert.match(tgTexts[0], /AI Hub Cloud/);
  assert.match(tgTexts[1], /не подключён/);
  assert.match(tgTexts[5], /Аварийная остановка/);

  // Никаких вызовов Arena/GigaChat — только Telegram sendMessage
  assert.equal(fetchLog.every(f => f.url.includes('api.telegram.org')), true);

  // Повреждённое хранилище — безопасный отказ!
  propStore.AIHUB_CLOUD_SAFETY_V22 = '{broken-json';
  const st = ctx.AIHubCloudSafety.status();
  assert.equal(st.corrupted, true);
  assert.equal(st.allowed, false);
  assert.equal(ctx.AIHubCloudSafety.reserveRequest('op-corrupt').code, 'CLOUD_SAFETY_STORAGE_INVALID');
});

test('CloudSafety v2.2-rc2: preserves v2.1.0 user settings, calendars & secrets', () => {
  const { ctx, propStore } = createGasContext({
    properties: {
      OWNER_ID: '999',
      PROVIDER: 'arena',
      ARENA_KEY: 'sk-test-keep',
      CALENDARS: JSON.stringify([{ id: 'cal-1', name: 'Личный' }])
    }
  });

  ctx.AIHubCloudSafety.emergencyStop();
  assert.equal(propStore.PROVIDER, 'arena');
  assert.equal(propStore.ARENA_KEY, 'sk-test-keep');
  assert.equal(propStore.TELEGRAM_TRANSPORT, undefined); // polling не изменён
  assert.deepEqual(JSON.parse(propStore.CALENDARS)[0].name, 'Личный');
});
