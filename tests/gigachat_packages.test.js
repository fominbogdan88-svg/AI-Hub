'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createGasContext } = require('./helpers/gasMock');

test('GigaChatPackages v2.2: unknown balance is null (never 0), manual snapshot requires confirmation & blocks silent reset', () => {
  const { ctx, propStore } = createGasContext();
  const pkg = ctx.AIHubGigaPackages;

  assert.equal(pkg.isEnabled(), false); // По умолчанию выключено — не ломает v2.1.0!
  assert.equal(pkg.getEstimatedBalance('lite'), null); // Неизвестный остаток ≠ 0

  assert.throws(() => pkg.syncManualSnapshot({
    balances: { lite: 1000, pro: 500, max: 300, ultra: 200 },
    expiresOn: '2027-01-31'
  }), /OWNER_CONFIRMATION_REQUIRED/);

  pkg.syncManualSnapshot({
    balances: { lite: 1000, pro: 500, max: 300, ultra: 200 },
    expiresOn: '2027-01-31'
  }, { ownerConfirmed: true });

  assert.equal(pkg.getEstimatedBalance('lite'), 1000);
  const report = pkg.formatReport();
  assert.match(report, /Freemium/);
  assert.match(report, /Ручной снимок/);

  // Резервирование + единичный поток (concurrency = 1) + идемпотентность
  const r1 = pkg.reserveTokens('lite', 'req-1', 250);
  assert.equal(r1.ok, true);
  assert.equal(pkg.getEstimatedBalance('lite'), 750);

  const rBusy = pkg.reserveTokens('pro', 'req-2', 100);
  assert.equal(rBusy.ok, false);
  assert.equal(rBusy.code, 'GIGA_CONCURRENCY_LIMIT_1');

  pkg.commitTokens('lite', r1.reservationId, 'req-1', 120);
  assert.equal(pkg.getEstimatedBalance('lite'), 880);

  // Повторный requestId блокируется
  const rDup = pkg.reserveTokens('lite', 'req-1', 100);
  assert.equal(rDup.ok, false);
  assert.equal(rDup.code, 'DUPLICATE_REQUEST');

  // Запрет тихого сброса usageSinceSnapshot при новом снимке без сверки
  assert.throws(() => pkg.syncManualSnapshot({
    balances: { lite: 900, pro: 500, max: 300, ultra: 200 },
    expiresOn: '2027-01-31'
  }, { ownerConfirmed: true }), /LEDGER_RECONCILIATION_REQUIRED/);

  // Проверка истёкшего пакета
  pkg.syncManualSnapshot({
    balances: { lite: 900, pro: 500, max: 300, ultra: 200 },
    expiresOn: '2026-01-01'
  }, { ownerConfirmed: true, reconcileMode: 'explicit_confirmed' });

  const rExp = pkg.reserveTokens('lite', 'req-expired', 10, new Date('2026-12-20T00:00:00Z'));
  assert.equal(rExp.ok, false);
  assert.equal(rExp.code, 'PACKAGE_EXPIRED');

  // Никаких автопереключений на Arena
  assert.equal(propStore.GIGA_AUTOMATIC_ARENA_FALLBACK, undefined);
});

test('GigaModelRouter v2.2: runs after SmartIntent, never invents API model IDs, no auto-fallback', () => {
  const { ctx } = createGasContext();
  const r = ctx.AIHubGigaModelRouter;

  // SmartIntent перехватывает локальные запросы раньше роутера моделей
  const localRec = r.recommend({ provider: 'gigachat', text: 'привет' });
  assert.equal(localRec.allowed, false);
  assert.equal(localRec.local, true);
  assert.equal(localRec.automaticArenaFallback, false);

  // Провайдер arena НЕ переключается на GigaChat
  const wrongProv = r.recommend({ provider: 'arena', text: 'напиши скрипт на python' });
  assert.equal(wrongProv.allowed, false);
  assert.equal(wrongProv.reason, 'PROVIDER_NOT_SELECTED');

  // Правильный выбор пакета (packageId ≠ API model ID!)
  assert.equal(r.recommend({ provider: 'gigachat', text: 'подготовь меня к ЕГЭ по биологии' }).packageId, 'pro');
  assert.equal(r.recommend({ provider: 'gigachat', text: 'напиши скрипт на python' }).packageId, 'max');
  assert.equal(r.recommend({ provider: 'gigachat', text: 'разработай полноценное приложение' }).packageId, 'ultra');
  assert.equal(r.recommend({ provider: 'gigachat', text: 'сократи текст' }).packageId, 'lite');

  // Без GET /v1/models API model ID НЕ выдумывается!
  assert.equal(r.resolveApiModel('ultra', []).resolved, false);
  assert.equal(r.resolveApiModel('pro', ['GigaChat-2-Lite', 'GigaChat-2-Pro']).apiModelId, 'GigaChat-2-Pro');
});
