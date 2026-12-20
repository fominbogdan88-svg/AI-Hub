/**
 * AI Hub — интеграция с официальным Arena API (https://platform.arena.ai/docs/api).
 *
 * - По умолчанию ПОЛНОСТЬЮ отключена (ARENA_ENABLED = false).
 * - Активируется только вручную пользователем.
 * - Автоматического перехода с GigaChat на Arena API НЕ СУЩЕСТВУЕТ.
 * - Проверка подключения использует бесплатный GET /v1/models (без генерации токенов).
 * - Поддерживает /v1/chat/completions и опционально /v1/responses.
 * - Не использует cookies, сессии браузера или недокументированные эндпоинты.
 */

const AIHubArena = {
  MODELS_CACHE_KEY: "ARENA_MODELS_CACHE",

  isEnabled() {
    return AIHubConfig.getBool("ARENA_ENABLED", false);
  },

  isReady() {
    return Boolean(
      this.isEnabled() &&
      AIHubConfig.hasSecret("ARENA_KEY") &&
      AIHubSecurity.validateArenaUrl(AIHubConfig.get("ARENA_URL", AIHUB_APP.ARENA.DEFAULT_URL)).ok
    );
  },

  modelFor(category) {
    const map = {
      code: "ARENA_CODE_MODEL",
      study: "ARENA_STUDY_MODEL",
      chat: "ARENA_CHAT_MODEL"
    };
    const key = map[category] || "ARENA_CHAT_MODEL";
    return AIHubConfig.get(key, "");
  },

  listModels(keyOverride, urlOverride) {
    const key = (keyOverride !== undefined && keyOverride !== null
      ? String(keyOverride)
      : AIHubConfig.get("ARENA_KEY", "")
    ).trim();
    if (!key) {
      throw new Error("ARENA_NO_API_KEY");
    }

    const urlInfo = AIHubSecurity.validateArenaUrl(
      urlOverride || AIHubConfig.get("ARENA_URL", AIHUB_APP.ARENA.DEFAULT_URL)
    );
    if (!urlInfo.ok) {
      throw new Error("ARENA_INVALID_URL");
    }

    let response;
    try {
      response = UrlFetchApp.fetch(urlInfo.baseUrl + "/models", {
        method: "get",
        headers: {
          "Authorization": "Bearer " + key,
          "Accept": "application/json"
        },
        followRedirects: false,
        muteHttpExceptions: true,
        validateHttpsCertificates: true
      });
    } catch (e) {
      throw new Error("ARENA_NETWORK_ERROR");
    }

    const status = response.getResponseCode();
    if (status !== 200) {
      throw new Error("ARENA_HTTP_" + status);
    }

    let data;
    try {
      data = JSON.parse(response.getContentText());
    } catch (e) {
      throw new Error("ARENA_BAD_JSON");
    }

    const models = Array.isArray(data && data.data)
      ? data.data.map(m => m && m.id).filter(Boolean)
      : [];

    if (!keyOverride) {
      AIHubConfig.cache().put(this.MODELS_CACHE_KEY, JSON.stringify(models), 900);
    }
    return models;
  },

  testConnection(keyOverride, urlOverride) {
    const urlInfo = AIHubSecurity.validateArenaUrl(
      urlOverride || AIHubConfig.get("ARENA_URL", AIHUB_APP.ARENA.DEFAULT_URL)
    );
    if (!urlInfo.ok) {
      return { ok: false, error: urlInfo.error };
    }
    try {
      const models = this.listModels(keyOverride, urlOverride);
      const codeModel = AIHubConfig.get("ARENA_CODE_MODEL", "");
      const studyModel = AIHubConfig.get("ARENA_STUDY_MODEL", "");
      const warnings = [];
      if (codeModel && models.length && models.indexOf(codeModel) < 0) {
        warnings.push("Модель для кода «" + codeModel + "» не найдена в GET /v1/models.");
      }
      if (studyModel && models.length && models.indexOf(studyModel) < 0) {
        warnings.push("Модель для учёбы «" + studyModel + "» не найдена в GET /v1/models.");
      }
      return {
        ok: true,
        endpointMode: urlInfo.endpointMode,
        models: models,
        warnings: warnings,
        note: "Проверка выполнена через GET /v1/models (без платной генерации)."
      };
    } catch (err) {
      const code = AIHubSecurity.sanitizeError(err);
      return {
        ok: false,
        code: code,
        error: "Не удалось проверить Arena API (" + code + "). Проверьте ключ и официальный URL."
      };
    }
  },

  getCachedModels() {
    const raw = AIHubConfig.cache().get(this.MODELS_CACHE_KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch (e) {
      return null;
    }
  },

  formatModelStatus() {
    const mode = AIHubConfig.mode();
    const provider = AIHubConfig.provider();
    const codeM = this.modelFor("code") || "не задана";
    const studyM = this.modelFor("study") || "не задана";
    const chatM = this.modelFor("chat") || "не задана";
    return [
      "🤖 Статус моделей Arena API",
      "",
      "• Режим маршрутизации AI Hub: " + mode,
      "• Активный провайдер: " + AIHubConfig.providerLabel(provider),
      "• Arena Auto ID: arena-auto (в ответе сервер возвращает arena-router)",
      "• Модель для кода: " + codeM,
      "• Модель для учёбы: " + studyM,
      "• Модель для чата: " + chatM,
      "",
      "ℹ️ Режим auto приложения, провайдер arena, модель arena-auto и конкретная модель — это разные уровни.",
      "Команды: /models · /current_model · /arena_auto · /pricing"
    ].join("\n");
  },

  formatModelsList() {
    const models = this.getCachedModels() || [];
    if (!models.length) {
      try {
        if (AIHubConfig.hasSecret("ARENA_KEY")) {
          const fresh = this.listModels();
          return this._renderModels(fresh);
        }
      } catch (e) {
        return "⚠️ Не удалось загрузить список моделей Arena (" + AIHubSecurity.sanitizeError(e) + ").";
      }
      return "ℹ️ Список моделей пуст. Задайте ARENA_KEY и выполните /check_arena (бесплатный GET /v1/models).";
    }
    return this._renderModels(models);
  },

  _renderModels(models) {
    const hasAuto = models.indexOf("arena-auto") >= 0;
    const lines = [
      "📋 Доступные модели Arena API (" + models.length + " шт., из GET /v1/models)",
      ""
    ];
    models.slice(0, 15).forEach((m, i) => {
      const priced = typeof HubFinancePricing !== "undefined" && HubFinancePricing.getTariff("arena", m) ? " ✅ тариф" : " ⚠️ нет тарифа";
      lines.push((i + 1) + ". " + m + priced);
    });
    if (models.length > 15) lines.push("… и ещё " + (models.length - 15) + " моделей.");
    lines.push("");
    lines.push(hasAuto ? "✅ Модель arena-auto доступна (используйте /arena_auto)." : "ℹ️ arena-auto не найдена в списке.");
    return lines.join("\n");
  },

  selectModel(category, modelId) {
    const clean = String(modelId || "").trim();
    if (!clean || /\s/.test(clean) || clean.length > 100) {
      return { ok: false, error: "Некорректный ID модели." };
    }
    const keyMap = {
      code: "ARENA_CODE_MODEL",
      study: "ARENA_STUDY_MODEL",
      chat: "ARENA_CHAT_MODEL"
    };
    const key = keyMap[category] || "ARENA_CHAT_MODEL";
    AIHubConfig.set(key, clean);
    return { ok: true, key: key, model: clean };
  },

  chat(category, messages, options) {
    const opts = options || {};
    if (!this.isEnabled()) {
      return {
        ok: false,
        code: "ARENA_DISABLED",
        error: "🔒 Arena API отключена. Включите её вручную в настройках, если хотите использовать платный баланс."
      };
    }
    if (!AIHubConfig.hasSecret("ARENA_KEY")) {
      return { ok: false, code: "ARENA_NO_API_KEY", error: "🔒 Не задан Arena API Key." };
    }

    const urlInfo = AIHubSecurity.validateArenaUrl(
      AIHubConfig.get("ARENA_URL", AIHUB_APP.ARENA.DEFAULT_URL)
    );
    if (!urlInfo.ok) {
      return { ok: false, code: "ARENA_INVALID_URL", error: urlInfo.error };
    }

    const model = opts.model || this.modelFor(category);
    if (!model) {
      return {
        ok: false,
        code: "ARENA_NO_MODEL",
        error: "Не указана модель Arena API для категории «" + category + "». Проверьте список доступных моделей в настройках."
      };
    }

    const cachedModels = this.getCachedModels();
    if (cachedModels && cachedModels.length && cachedModels.indexOf(model) < 0) {
      return {
        ok: false,
        code: "ARENA_MODEL_UNAVAILABLE",
        error: "Модель «" + model + "» отсутствует в списке доступных моделей вашего ключа Arena. Выберите одну из: " +
          cachedModels.slice(0, 8).join(", ")
      };
    }

    const desiredOutput = opts.maxTokens || AIHubConfig.outputLimit(category);
    const inputEstimate = AIHubStats.estimateTokens(messages);
    const budget = AIHubStats.checkBudget("arena", inputEstimate, desiredOutput);
    if (!budget.ok) {
      return {
        ok: false,
        code: "ARENA_BUDGET_" + budget.reason.toUpperCase(),
        error: budget.reason === "monthly_limit_exceeded"
          ? "🚫 Исчерпан месячный лимит токенов Arena API. Автоперехода на другого провайдера не будет."
          : "🚫 Недостаточно дневного лимита токенов Arena API. Автоперехода на другого провайдера не будет."
      };
    }

    // Финансовая защита: проверка неизвестных цен и резервирование бюджета ДО сетевого вызова
    let reservationId = null;
    if (typeof HubFinanceLedger !== "undefined") {
      const fin = HubFinanceLedger.reserveBudget("arena", model, inputEstimate, budget.allowedOutput);
      if (!fin.ok) {
        return { ok: false, code: fin.code, error: fin.error };
      }
      reservationId = fin.reservationId;
    }

    const stableRequestId = opts.requestId || ("arena_req_" + Utilities.getUuid());

    let body;
    if (urlInfo.endpointMode === "responses") {
      const systemMsg = messages.find(m => m.role === "system");
      const conv = messages.filter(m => m.role !== "system");
      body = {
        model: model,
        instructions: systemMsg ? systemMsg.content : undefined,
        input: conv,
        max_output_tokens: budget.allowedOutput,
        stream: false
      };
    } else {
      body = {
        model: model,
        messages: messages,
        stream: false
      };
      if (AIHubConfig.get("ARENA_TOKEN_PARAM", "max_tokens") === "max_completion_tokens") {
        body.max_completion_tokens = budget.allowedOutput;
      } else {
        body.max_tokens = budget.allowedOutput;
      }
    }

    let response;
    try {
      response = UrlFetchApp.fetch(urlInfo.url, {
        method: "post",
        contentType: "application/json",
        headers: {
          "Authorization": "Bearer " + AIHubConfig.get("ARENA_KEY", ""),
          "Accept": "application/json"
        },
        payload: JSON.stringify(body),
        followRedirects: false,
        muteHttpExceptions: true,
        validateHttpsCertificates: true
      });
    } catch (e) {
      if (reservationId) HubFinanceLedger.releaseReservation(reservationId);
      return {
        ok: false,
        code: "ARENA_NETWORK_ERROR",
        error: "⚠️ Сетевая ошибка Arena API. GigaChat автоматически не вызван."
      };
    }

    const status = response.getResponseCode();
    const headers = response.getHeaders ? response.getHeaders() : {};
    const traceId = headers["X-Arena-Trace-ID"] || headers["x-arena-trace-id"] || "";

    if (status !== 200) {
      if (reservationId) HubFinanceLedger.releaseReservation(reservationId);
      const retryAfter = headers["Retry-After"] || headers["retry-after"] || "";
      let errCode = "";
      try {
        const parsedErr = JSON.parse(response.getContentText());
        errCode = parsedErr && parsedErr.error && parsedErr.error.code ? String(parsedErr.error.code) : "";
      } catch (ignored) {
        errCode = "";
      }
      return {
        ok: false,
        code: "ARENA_HTTP_" + status,
        traceId: traceId,
        error: this.formatHttpError(status, retryAfter, errCode, traceId)
      };
    }

    let result;
    try {
      result = JSON.parse(response.getContentText());
    } catch (e) {
      if (reservationId) HubFinanceLedger.releaseReservation(reservationId);
      return { ok: false, code: "ARENA_BAD_JSON", error: "Arena API вернула некорректный JSON." };
    }

    let answer = "";
    if (urlInfo.endpointMode === "responses") {
      if (typeof result.output_text === "string") {
        answer = result.output_text;
      } else if (Array.isArray(result.output)) {
        answer = result.output
          .map(item => Array.isArray(item.content)
            ? item.content.map(c => c.text || "").join("")
            : (item.text || ""))
          .join("\n");
      }
    } else {
      answer = result && result.choices && result.choices[0] &&
        result.choices[0].message && result.choices[0].message.content;
    }

    if (typeof answer !== "string" || !answer.trim()) {
      if (reservationId) HubFinanceLedger.releaseReservation(reservationId);
      return { ok: false, code: "ARENA_EMPTY_ANSWER", error: "Модель Arena API не вернула текстовый ответ." };
    }

    const rawUsage = result.usage || null;
    const normalizedUsage = rawUsage ? {
      prompt_tokens: Number(rawUsage.prompt_tokens || rawUsage.input_tokens || 0),
      completion_tokens: Number(rawUsage.completion_tokens || rawUsage.output_tokens || 0),
      total_tokens: Number(rawUsage.total_tokens || 0),
      prompt_tokens_details: rawUsage.prompt_tokens_details || rawUsage.input_tokens_details || undefined
    } : null;
    if (normalizedUsage && !normalizedUsage.total_tokens) {
      normalizedUsage.total_tokens = normalizedUsage.prompt_tokens + normalizedUsage.completion_tokens;
    }

    const resolvedModel = result.model || model;
    const consumed = AIHubStats.recordUsage("arena", normalizedUsage, inputEstimate + budget.allowedOutput);

    let ledgerAlerts = [];
    try {
      if (typeof HubFinanceLedger !== "undefined") {
        const tx = HubFinanceLedger.recordRequest({
          id: result.id || traceId || stableRequestId,
          provider: "arena",
          model: resolvedModel,
          usage: normalizedUsage,
          source: "api_usage"
        });
        if (tx && Array.isArray(tx.alerts)) {
          ledgerAlerts = tx.alerts;
        }
      }
    } catch (ledgerErr) {
      AIHubSecurity.safeLog("warn", "ARENA_LEDGER_WRITE_FAILED: " + AIHubSecurity.sanitizeError(ledgerErr));
    } finally {
      if (reservationId) HubFinanceLedger.releaseReservation(reservationId);
    }

    if (ledgerAlerts.length && AIHubConfig.hasSecret("OWNER_ID")) {
      try {
        AIHubTelegram.send(ledgerAlerts.join("\n"));
      } catch (ignored) {
        // Не ломаем основной ответ из-за уведомления
      }
    }

    return {
      ok: true,
      provider: "arena",
      model: resolvedModel,
      content: answer,
      tokensUsed: consumed,
      traceId: traceId
    };
  },

  formatHttpError(status, retryAfter, errCode, traceId) {
    const traceNote = traceId ? (" Trace ID: " + String(traceId).slice(0, 48)) : "";
    if (status === 401) return "⚠️ Arena API HTTP 401: проверьте API-ключ. Автоперехода на GigaChat нет." + traceNote;
    if (status === 402) return "⚠️ Arena API HTTP 402: недостаточно средств (" + (errCode || "insufficient_credits") + "). Повторы отключены." + traceNote;
    if (status === 403) return "⚠️ Arena API HTTP 403: модель или доступ ограничены для вашего ключа." + traceNote;
    if (status === 422) return "⚠️ Arena API HTTP 422: недопустимый запрос (" + (errCode || "model_not_allowed") + ")." + traceNote;
    if (status === 429) {
      const suffix = retryAfter ? (" Retry-After: " + retryAfter + " сек.") : "";
      return "⚠️ Arena API HTTP 429: превышен лимит запросов." + suffix + " Автоперехода на GigaChat нет." + traceNote;
    }
    if (status >= 500) return "⚠️ Arena API HTTP " + status + ": сбой на стороне сервиса. Автоперехода нет." + traceNote;
    return "⚠️ Arena API HTTP " + status + ". Автоперехода нет.";
  }
};
