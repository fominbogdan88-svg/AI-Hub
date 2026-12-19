/**
 * AI Hub v1.5.0 — телеметрия задержек (БЕЗ секретов и БЕЗ текстов личных сообщений).
 * Отделяет задержку минутного polling-триггера Telegram от фактического времени обработки.
 */

var AIHubPerf = (function () {
  'use strict';

  var STORE_KEY = 'PERF_SAMPLES_V1';
  var MAX_SAMPLES = 60;

  function safeCommandLabel(cmd) {
    return String(cmd || 'unknown')
      .replace(/[^a-zA-Z0-9_:/-]/g, '')
      .slice(0, 32) || 'unknown';
  }

  function record(sample) {
    if (!sample) return;
    var now = Date.now();
    var msgTime = Number(sample.telegramMessageTime || 0);
    var startedAt = Number(sample.processingStartedAt || now);
    var pollingDelay = msgTime > 0 ? Math.max(0, startedAt - msgTime) : null;

    var entry = {
      at: new Date(now).toISOString(),
      command: safeCommandLabel(sample.command),
      provider: String(sample.provider || 'local').slice(0, 16),
      cacheHit: Boolean(sample.cacheHit),
      pollingDelayMs: pollingDelay,
      routingMs: Math.max(0, Number(sample.routingMs || 0)),
      dbMs: Math.max(0, Number(sample.dbMs || 0)),
      llmMs: Math.max(0, Number(sample.llmMs || 0)),
      sendMs: Math.max(0, Number(sample.sendMs || 0)),
      totalMs: Math.max(0, Number(sample.totalMs || (now - startedAt))),
      error: Boolean(sample.error)
    };

    try {
      var list = AIHubConfig.getJson(STORE_KEY, []) || [];
      if (!Array.isArray(list)) list = [];
      list.unshift(entry);
      AIHubConfig.setJson(STORE_KEY, list.slice(0, MAX_SAMPLES));
    } catch (e) {
      // Метрики никогда не должны ломать ответ пользователю
    }
    return entry;
  }

  function percentile(sorted, p) {
    if (!sorted.length) return 0;
    var idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
    return Math.round(sorted[idx]);
  }

  function statsFor(values) {
    var nums = values.filter(function (v) { return typeof v === 'number' && Number.isFinite(v); }).sort(function (a, b) { return a - b; });
    if (!nums.length) return { count: 0, avg: 0, median: 0, p95: 0 };
    var sum = nums.reduce(function (a, b) { return a + b; }, 0);
    return {
      count: nums.length,
      avg: Math.round(sum / nums.length),
      median: percentile(nums, 50),
      p95: percentile(nums, 95)
    };
  }

  function summary() {
    var list = AIHubConfig.getJson(STORE_KEY, []) || [];
    if (!Array.isArray(list)) list = [];
    var local = list.filter(function (s) { return s.provider === 'local'; });
    var llm = list.filter(function (s) { return s.provider === 'giga' || s.provider === 'arena'; });
    var cacheHits = list.filter(function (s) { return s.cacheHit; }).length;
    var errors = list.filter(function (s) { return s.error; }).length;

    return {
      count: list.length,
      localCount: local.length,
      llmCount: llm.length,
      cacheHits: cacheHits,
      errors: errors,
      pollingDelay: statsFor(list.map(function (s) { return s.pollingDelayMs; })),
      localTotal: statsFor(local.map(function (s) { return s.totalMs; })),
      llmTotal: statsFor(llm.map(function (s) { return s.totalMs; })),
      sendDuration: statsFor(list.map(function (s) { return s.sendMs; })),
      recent: list.slice(0, 10)
    };
  }

  function formatSpeed() {
    var s = summary();
    if (!s.count) {
      return '⏱ Скорость обработки\n\nЗамеров пока нет. Отправьте пару команд и повторите /speed.';
    }
    var lines = [
      '⏱ Скорость AI Hub (' + s.count + ' замеров)',
      '',
      '📩 Ожидание polling Telegram:',
      '  Среднее: ' + (s.pollingDelay.avg / 1000).toFixed(1) + ' с · Медиана: ' + (s.pollingDelay.median / 1000).toFixed(1) + ' с · p95: ' + (s.pollingDelay.p95 / 1000).toFixed(1) + ' с',
      '',
      '⚡ Локальная обработка (0 токенов):',
      '  Запросов: ' + s.localCount + ' · Среднее: ' + s.localTotal.avg + ' мс · p95: ' + s.localTotal.p95 + ' мс',
      '',
      '🤖 Запросы к LLM (GigaChat/Arena):',
      '  Запросов: ' + s.llmCount + (s.llmCount ? (' · Среднее: ' + s.llmTotal.avg + ' мс · p95: ' + s.llmTotal.p95 + ' мс') : ''),
      '',
      '📤 Отправка в Telegram: среднее ' + s.sendDuration.avg + ' мс',
      '💾 Попаданий в кеш: ' + s.cacheHits + ' · Ошибок: ' + s.errors,
      '',
      'ℹ️ Главная задержка сейчас — минутный триггер Google Apps Script (polling), а не локальный код.'
    ];
    return lines.join('\n');
  }

  return {
    record: record,
    summary: summary,
    formatSpeed: formatSpeed
  };
})();
