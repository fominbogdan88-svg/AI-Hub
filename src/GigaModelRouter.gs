/**
 * AI Hub v2.2.0 — локальный маршрутизатор пакетов GigaChat (0 токенов LLM).
 *
 * Подключается ПОСЛЕ Smart Intent Engine.
 * Гарантии:
 * - Возвращает рекомендацию пакета (lite/pro/max/ultra), а НЕ выдуманный API model ID.
 * - Реальные ID моделей определяются ТОЛЬКО из ответа GET /v1/models (resolveApiModel).
 * - НИКОГДА не переключает Arena ↔ GigaChat автоматически (automaticArenaFallback: false).
 * - Не включает новые внутренние лимиты без явного включения GIGA_PACKAGES_ENABLED.
 */

var AIHubGigaModelRouter = (function () {
  'use strict';

  var DEFAULT_ROLES = {
    chat: 'lite',
    short_text: 'lite',
    summary: 'lite',
    study: 'pro',
    exam: 'pro',
    schedule_analysis: 'pro',
    programming: 'max',
    complex_programming: 'ultra',
    complex_analysis: 'ultra',
    solution_review: 'max'
  };

  var ALLOWED = ['lite', 'pro', 'max', 'ultra'];

  function normalize(text) {
    return String(text || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
  }

  function isAllowed(id) {
    return ALLOWED.indexOf(id) !== -1;
  }

  function detectRole(rawText) {
    var text = normalize(rawText);
    if (!text) return 'chat';

    if (/архитектур[ауые] приложения|разработай полноценн|напиши полноценн|создай полноценн|проанализируй весь код|рефакторинг проекта/.test(text)) {
      return 'complex_programming';
    }
    if (/напиши код|напиши скрипт|программирован|исправь код|ошибка в коде|javascript|python|apps script/.test(text)) {
      return 'programming';
    }
    if (/проверь решение|найди ошибки в решении|проверь правильность/.test(text)) {
      return 'solution_review';
    }
    if (/подготов[ьк].*егэ|вариант егэ|задание егэ|огэ/.test(text)) {
      return 'exam';
    }
    if (/домашн.*задани|домашк|реши задачу|объясни тему|конспект|подготовь меня/.test(text)) {
      return 'study';
    }
    if (/проанализируй.*расписани|оцени.*нагрузк|план подготовки/.test(text)) {
      return 'schedule_analysis';
    }
    if (/глубокий анализ|комплексный анализ|детально проанализируй|разработай стратегию/.test(text)) {
      return 'complex_analysis';
    }
    if (/сократи текст|кратко перескажи|выдели главное/.test(text)) {
      return 'summary';
    }
    if (/исправь ошибки в тексте|перефразируй/.test(text)) {
      return 'short_text';
    }
    return 'chat';
  }

  function getRoles() {
    var output = Object.assign({}, DEFAULT_ROLES);
    var raw = PropertiesService.getScriptProperties().getProperty('GIGA_ROLE_ROUTING_JSON');
    if (!raw) return output;
    try {
      var custom = JSON.parse(raw);
      Object.keys(DEFAULT_ROLES).forEach(function (role) {
        if (isAllowed(custom[role])) output[role] = custom[role];
      });
    } catch (ignored) {}
    return output;
  }

  /**
   * Сопоставляет пакет исключительно со списком моделей из официального GET /v1/models.
   * Никогда не выдумывает несуществующие идентификаторы вроде "GigaChat-Ultra-3.5".
   */
  function resolveApiModel(packageId, discoveredModels) {
    if (!isAllowed(packageId)) {
      return { resolved: false, reason: 'INVALID_PACKAGE_ID' };
    }
    var list = Array.isArray(discoveredModels) ? discoveredModels : [];
    if (!list.length) {
      return { resolved: false, reason: 'MODELS_NOT_DISCOVERED' };
    }
    var patternMap = {
      lite: /lite|^(gigachat)(-\d+)?$/i,
      pro: /pro/i,
      max: /max/i,
      ultra: /ultra/i
    };
    var re = patternMap[packageId];
    var matches = list.filter(function (id) { return re.test(String(id || '')); });
    if (!matches.length) {
      return { resolved: false, reason: 'NO_MATCHING_API_MODEL', packageId: packageId };
    }
    return { resolved: true, packageId: packageId, apiModelId: matches[0], candidates: matches };
  }

  function recommend(request) {
    if (!request || request.provider !== 'gigachat') {
      return { allowed: false, reason: 'PROVIDER_NOT_SELECTED', automaticArenaFallback: false };
    }
    if (request.localIntent === true) {
      return { allowed: false, local: true, reason: 'LOCAL_ENGINE_FIRST', automaticArenaFallback: false };
    }
    if (typeof AIHubSmartIntent !== 'undefined' && request.text) {
      var si = AIHubSmartIntent.detect(request.text);
      if (!si.requiresAI) {
        return { allowed: false, local: true, reason: 'SMART_INTENT_LOCAL', intent: si.intent, automaticArenaFallback: false };
      }
    }

    var roles = getRoles();
    var role = detectRole(request.text);
    var mode = request.mode || 'auto';
    if (mode !== 'auto' && !isAllowed(mode)) {
      return { allowed: false, reason: 'INVALID_MODEL_MODE', automaticArenaFallback: false };
    }
    var packageId = mode === 'auto' ? roles[role] : mode;

    return {
      allowed: true,
      provider: 'gigachat',
      role: role,
      packageId: packageId,
      mode: mode,
      packagesEnforced: typeof AIHubGigaPackages !== 'undefined' && AIHubGigaPackages.isEnabled(),
      requiresModelResolution: true,
      requiresAvailabilityCheck: true,
      requiresBudgetCheck: true,
      requiresQueue: true,
      maxConcurrentRequests: 1,
      automaticArenaFallback: false
    };
  }

  return {
    detectRole: detectRole,
    getRoles: getRoles,
    resolveApiModel: resolveApiModel,
    recommend: recommend
  };
})();
