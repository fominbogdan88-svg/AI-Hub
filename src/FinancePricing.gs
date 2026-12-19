/**
 * AI Hub v1.5.0 — тарифы моделей и точный расчёт стоимости в целочисленных нано-единицах (1e9).
 *
 * - Никаких выдуманных тарифов для Arena API!
 * - Неизвестный тариф => known: false (никогда не возвращает $0).
 * - Поддержка кешированных входных токенов (prompt_tokens_details.cached_tokens).
 * - Поддержка специальных адаптеров для моделей с нестандартной тарификацией (например arena-auto).
 */

var HubFinancePricing = (function () {
  'use strict';

  var CFG = HubFinanceConfig;
  var INDEX_KEY = 'HUB_PRICE_INDEX';

  // Реестр специальных адаптеров тарификации для нестандартных моделей
  var SPECIAL_ADAPTERS = {
    'arena:arena-auto': function (tokens, pricing) {
      // arena-auto динамически маршрутизирует запрос и скрывает реальную модель ответа,
      // поэтому расчёт разрешён только если владелец явно ввёл свой потолок тарифа.
      if (!pricing || pricing.source === 'auto_default') {
        return { known: false, reason: 'ROUTER_MODEL_DYNAMIC_PRICING', tokens: tokens };
      }
      return null; // используем введённый владельцем потолок/тариф
    }
  };

  function validNumber(value) {
    return value !== null &&
      value !== undefined &&
      String(value).trim() !== '' &&
      Number.isFinite(Number(value)) &&
      Number(value) >= 0;
  }

  function normalizeProvider(provider) {
    var p = String(provider || '').toLowerCase().trim();
    if (p === 'giga') return 'gigachat';
    return p;
  }

  function priceKey(provider, model) {
    var norm = normalizeProvider(provider) + ':' + String(model || '').trim();
    return 'HUB_PRICE_' + CFG.sha256Short(norm, 32);
  }

  function loadIndex() {
    var raw = CFG.properties().getProperty(INDEX_KEY);
    if (!raw) return [];
    try {
      var list = JSON.parse(raw);
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function saveIndex(list) {
    CFG.properties().setProperty(INDEX_KEY, JSON.stringify(list.slice(0, 60)));
  }

  function savePrice(provider, model, pricing) {
    var normProvider = normalizeProvider(provider);
    var cleanModel = String(model || '').trim();
    if (!normProvider || !cleanModel || !pricing) {
      throw new Error('INVALID_PRICING');
    }
    if (!validNumber(pricing.input) || !validNumber(pricing.output)) {
      throw new Error('INVALID_PRICE');
    }
    if (pricing.cachedInput != null && pricing.cachedInput !== '' && !validNumber(pricing.cachedInput)) {
      throw new Error('INVALID_CACHE_PRICE');
    }

    var record = {
      provider: normProvider,
      model: cleanModel,
      input: Number(pricing.input),
      output: Number(pricing.output),
      inputNanoPer1M: CFG.toNano(pricing.input),
      outputNanoPer1M: CFG.toNano(pricing.output),
      cachedInput: (pricing.cachedInput == null || pricing.cachedInput === '') ? null : Number(pricing.cachedInput),
      cachedInputNanoPer1M: (pricing.cachedInput == null || pricing.cachedInput === '') ? null : CFG.toNano(pricing.cachedInput),
      currency: String(pricing.currency || 'USD').trim().toUpperCase().slice(0, 8),
      source: String(pricing.source || 'manual').trim().slice(0, 120),
      updatedAt: new Date().toISOString()
    };

    var key = priceKey(normProvider, cleanModel);
    CFG.properties().setProperty(key, JSON.stringify(record));

    var idx = loadIndex();
    var entry = normProvider + ':' + cleanModel;
    if (idx.indexOf(entry) === -1) {
      idx.push(entry);
      saveIndex(idx);
    }

    // Совместимость со старыми ключами v1.2.x (не затираем, если не arena)
    CFG.cache().remove('finance_summary_' + normProvider);
    return record;
  }

  function deletePrice(provider, model) {
    var normProvider = normalizeProvider(provider);
    var cleanModel = String(model || '').trim();
    CFG.properties().deleteProperty(priceKey(normProvider, cleanModel));
    var entry = normProvider + ':' + cleanModel;
    saveIndex(loadIndex().filter(function (x) { return x !== entry; }));
    CFG.cache().remove('finance_summary_' + normProvider);
    return true;
  }

  function getPrice(provider, model) {
    var normProvider = normalizeProvider(provider);
    var cleanModel = String(model || '').trim();
    var raw = CFG.properties().getProperty(priceKey(normProvider, cleanModel));
    if (raw) {
      try {
        var rec = JSON.parse(raw);
        if (rec.inputNanoPer1M === undefined) rec.inputNanoPer1M = CFG.toNano(rec.input);
        if (rec.outputNanoPer1M === undefined) rec.outputNanoPer1M = CFG.toNano(rec.output);
        if (rec.cachedInputNanoPer1M === undefined && rec.cachedInput !== null) {
          rec.cachedInputNanoPer1M = CFG.toNano(rec.cachedInput);
        }
        return rec;
      } catch (e) {
        return null;
      }
    }

    // Fallback на старые глобальные тарифы Arena из v1.2.x, ТОЛЬКО если владелец их явно ввёл
    if (normProvider === 'arena') {
      var legacyIn = CFG.properties().getProperty('ARENA_INPUT_PRICE_PER_1M');
      var legacyOut = CFG.properties().getProperty('ARENA_OUTPUT_PRICE_PER_1M');
      if (validNumber(legacyIn) && validNumber(legacyOut)) {
        return {
          provider: 'arena',
          model: cleanModel,
          input: Number(legacyIn),
          output: Number(legacyOut),
          inputNanoPer1M: CFG.toNano(legacyIn),
          outputNanoPer1M: CFG.toNano(legacyOut),
          cachedInput: null,
          cachedInputNanoPer1M: null,
          currency: CFG.get('ARENA_CURRENCY') || 'USD',
          source: 'legacy_manual_global',
          updatedAt: null
        };
      }
    }

    return null;
  }

  function listPrices() {
    var out = [];
    loadIndex().forEach(function (entry) {
      var sep = entry.indexOf(':');
      if (sep < 1) return;
      var rec = getPrice(entry.slice(0, sep), entry.slice(sep + 1));
      if (rec) out.push(rec);
    });
    return out;
  }

  function readUsage(usage) {
    if (!usage) return null;

    var input = usage.prompt_tokens != null ? usage.prompt_tokens : usage.input_tokens;
    var output = usage.completion_tokens != null ? usage.completion_tokens : usage.output_tokens;
    if (!validNumber(input) || !validNumber(output)) return null;

    var details = usage.prompt_tokens_details || usage.input_tokens_details || {};
    var cached = details.cached_tokens == null ? 0 : details.cached_tokens;
    if (!validNumber(cached) || Number(cached) > Number(input)) return null;

    return {
      input: Math.round(Number(input)),
      output: Math.round(Number(output)),
      cached: Math.round(Number(cached)),
      total: Math.round(Number(input)) + Math.round(Number(output))
    };
  }

  function costNanoFromTokens(tokenCount, nanoPer1M) {
    // Точное целочисленное округление до ближайшей нано-единицы
    return Math.round((tokenCount * nanoPer1M) / 1000000);
  }

  function calculate(provider, model, usage) {
    var normProvider = normalizeProvider(provider);
    var cleanModel = String(model || '').trim();
    var pricing = getPrice(normProvider, cleanModel);
    var tokens = readUsage(usage);

    if (!tokens) {
      return { known: false, reason: 'USAGE_MISSING' };
    }

    var adapterKey = normProvider + ':' + cleanModel;
    if (Object.prototype.hasOwnProperty.call(SPECIAL_ADAPTERS, adapterKey)) {
      var special = SPECIAL_ADAPTERS[adapterKey](tokens, pricing);
      if (special) return special;
    }

    if (!pricing) {
      return { known: false, reason: 'PRICING_MISSING', tokens: tokens };
    }

    if (tokens.cached > 0 && (pricing.cachedInput === null || pricing.cachedInputNanoPer1M === null)) {
      return { known: false, reason: 'CACHE_PRICE_MISSING', tokens: tokens };
    }

    var regularInput = tokens.input - tokens.cached;
    var inputNano = costNanoFromTokens(regularInput, pricing.inputNanoPer1M);
    var outputNano = costNanoFromTokens(tokens.output, pricing.outputNanoPer1M);
    var cacheNano = tokens.cached > 0
      ? costNanoFromTokens(tokens.cached, pricing.cachedInputNanoPer1M || 0)
      : 0;
    var totalNano = inputNano + outputNano + cacheNano;

    return {
      known: true,
      amountNano: totalNano,
      amount: CFG.fromNano(totalNano),
      currency: pricing.currency,
      tokens: tokens,
      componentsNano: {
        input: inputNano,
        output: outputNano,
        cache: cacheNano
      },
      components: {
        input: CFG.fromNano(inputNano),
        output: CFG.fromNano(outputNano),
        cache: CFG.fromNano(cacheNano)
      },
      pricingSnapshot: {
        provider: pricing.provider,
        model: pricing.model,
        input: pricing.input,
        output: pricing.output,
        cachedInput: pricing.cachedInput,
        currency: pricing.currency,
        source: pricing.source
      }
    };
  }

  function estimateNano(provider, model, input, maxOutput) {
    var pricing = getPrice(provider, model);
    if (!pricing || !validNumber(input) || !validNumber(maxOutput)) {
      return null;
    }
    var inNano = costNanoFromTokens(Math.round(Number(input)), pricing.inputNanoPer1M);
    var outNano = costNanoFromTokens(Math.round(Number(maxOutput)), pricing.outputNanoPer1M);
    return inNano + outNano;
  }

  function estimate(provider, model, input, maxOutput) {
    var nano = estimateNano(provider, model, input, maxOutput);
    return nano === null ? null : CFG.fromNano(nano);
  }

  return {
    normalizeProvider: normalizeProvider,
    savePrice: savePrice,
    deletePrice: deletePrice,
    getPrice: getPrice,
    listPrices: listPrices,
    readUsage: readUsage,
    calculate: calculate,
    estimateNano: estimateNano,
    estimate: estimate
  };
})();
