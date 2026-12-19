/**
 * AI Hub — интеграция с официальным GigaChat API (основной провайдер по умолчанию).
 *
 * ВАЖНЫЕ ОСОБЕННОСТИ (проверено по документации developers.sber.ru, декабрь 2026):
 * - Целевой базовый URL API: https://api.giga.chat (/v1/chat/completions, /v1/models).
 * - Устаревший URL https://gigachat.devices.sberbank.ru/ отключается после 24.12.2026.
 * - OAuth-адрес: https://ngw.devices.sberbank.ru:9443/api/v2/oauth (TTL токена 30 минут).
 * - Проверка TLS-сертификатов ВСЕГДА включена (validateHttpsCertificates: true).
 *   Если среда Apps Script отклонит цепочку сертификатов НУЦ Минцифры или порт 9443,
 *   отключать TLS запрещено — используйте официальный совместимый прокси с установленным CA.
 */

const AIHubGigaChat = {
  TOKEN_CACHE_KEY: "GIGA_ACCESS",
  TOKEN_FP_KEY: "GIGA_ACCESS_FP",

  baseInfo() {
    const raw = AIHubConfig.get("GIGA_BASE_URL", AIHUB_APP.GIGA.DEFAULT_BASE_URL);
    return AIHubSecurity.validateGigaBaseUrl(raw);
  },

  scope() {
    const s = AIHubConfig.get("GIGA_SCOPE", AIHUB_APP.GIGA.DEFAULT_SCOPE);
    const allowed = ["GIGACHAT_API_PERS", "GIGACHAT_API_B2B", "GIGACHAT_API_CORP"];
    return allowed.indexOf(s) >= 0 ? s : AIHUB_APP.GIGA.DEFAULT_SCOPE;
  },

  model() {
    return AIHubConfig.get("GIGA_MODEL", AIHUB_APP.GIGA.DEFAULT_MODEL);
  },

  clearTokenCache() {
    HubGigaConnection.invalidate();
  },

  credentialFingerprint(authKey, scope) {
    return AIHubSecurity.fingerprint(String(authKey || "") + "|" + String(scope || ""));
  },

  getAccessToken(forceRefresh, authOverride) {
    try {
      return HubGigaConnection.getAccessToken(forceRefresh, authOverride);
    } catch (e) {
      throw new Error(AIHubSecurity.sanitizeError(e));
    }
  },

  listModels(authOverride) {
    const info = this.baseInfo();
    if (!info.ok) {
      throw new Error("GIGA_INVALID_BASE_URL");
    }
    const models = HubGigaConnection.getModels(authOverride);
    return {
      models: models,
      legacyUrl: info.legacy,
      baseUrl: info.url
    };
  },

  getBalance(authOverride) {
    return HubGigaConnection.getBalance(authOverride);
  },

  testConnection(authOverride) {
    const info = this.baseInfo();
    if (!info.ok) {
      return { ok: false, error: info.error };
    }
    try {
      const result = this.listModels(authOverride);
      return {
        ok: true,
        models: result.models,
        baseUrl: result.baseUrl,
        legacyWarning: result.legacyUrl
          ? "Используется устаревший адрес gigachat.devices.sberbank.ru. Перейдите на https://api.giga.chat до 25.12.2026."
          : ""
      };
    } catch (err) {
      const code = AIHubSecurity.sanitizeError(err);
      return { ok: false, code: code, error: HubProviderDiagnostics.explain(code) };
    }
  },

  chat(category, messages, options) {
    const opts = options || {};
    const info = this.baseInfo();
    if (!info.ok) {
      return { ok: false, error: info.error, code: "GIGA_INVALID_BASE_URL" };
    }
    if (!AIHubConfig.hasSecret("GIGA_AUTH")) {
      return {
        ok: false,
        code: "GIGA_NOT_CONFIGURED",
        error: "GigaChat пока не подключён. Календарь, финансы и локальные команды работают без ключа."
      };
    }

    const desiredOutput = opts.maxTokens || AIHubConfig.outputLimit(category);
    const inputEstimate = AIHubStats.estimateTokens(messages);
    const budget = AIHubStats.checkBudget("giga", inputEstimate, desiredOutput);
    if (!budget.ok) {
      return {
        ok: false,
        code: "GIGA_BUDGET_" + budget.reason.toUpperCase(),
        error: budget.reason === "monthly_limit_exceeded"
          ? "🚫 Исчерпан месячный лимит токенов GigaChat. Автоперехода на Arena API не будет."
          : "🚫 Недостаточно дневного лимита токенов GigaChat. Автоперехода на Arena API не будет."
      };
    }

    const model = opts.model || this.model();
    const stableRequestId = opts.requestId || ("giga_req_" + Utilities.getUuid());
    const body = {
      model: model,
      messages: messages,
      max_tokens: budget.allowedOutput,
      stream: false
    };

    let res;
    try {
      res = HubGigaConnection.postChat(body, true);
    } catch (err) {
      const code = AIHubSecurity.sanitizeError(err);
      return {
        ok: false,
        code: code,
        error: this.formatHttpError(0, code)
      };
    }

    if (res.status !== 200) {
      const code = "GIGA_HTTP_" + res.status;
      return {
        ok: false,
        code: code,
        error: this.formatHttpError(res.status, code)
      };
    }

    const result = res.data;
    if (!result || typeof result !== "object") {
      return { ok: false, code: "GIGA_BAD_JSON", error: "GigaChat вернул некорректный JSON." };
    }

    const answer = result && result.choices && result.choices[0] &&
      result.choices[0].message && result.choices[0].message.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return { ok: false, code: "GIGA_EMPTY_ANSWER", error: "Модель GigaChat не вернула текстовый ответ." };
    }

    const resolvedModel = result.model || model;
    const consumed = AIHubStats.recordUsage("giga", result.usage, inputEstimate + budget.allowedOutput);

    // Записываем операцию в финансовую книгу без повторного вызова API при сбое таблицы
    try {
      if (typeof HubFinanceLedger !== "undefined") {
        HubFinanceLedger.recordRequest({
          id: result.id || stableRequestId,
          provider: "gigachat",
          model: resolvedModel,
          usage: result.usage,
          source: "api_usage"
        });
      }
    } catch (ledgerErr) {
      AIHubSecurity.safeLog("warn", "GIGA_LEDGER_WRITE_FAILED: " + AIHubSecurity.sanitizeError(ledgerErr));
    }

    return {
      ok: true,
      provider: "giga",
      model: resolvedModel,
      content: answer,
      tokensUsed: consumed,
      legacyWarning: Boolean(res.legacy)
    };
  },

  formatHttpError(status, code) {
    if (status === 401) return "⚠️ GigaChat HTTP 401: проверьте ключ авторизации (другой провайдер не вызван).";
    if (status === 403) return "⚠️ GigaChat HTTP 403: доступ запрещён (проверьте scope и тариф).";
    if (status === 429) return "⚠️ GigaChat HTTP 429: превышен лимит запросов. Повторите чуть позже.";
    if (status >= 500) return "⚠️ GigaChat HTTP " + status + ": временный сбой на стороне сервиса.";
    if (code && typeof HubProviderDiagnostics !== "undefined") {
      return "⚠️ " + HubProviderDiagnostics.explain(code) + " (код: " + code + ", /check_giga).";
    }
    return "⚠️ Ошибка GigaChat (" + code + "). Другой провайдер не вызван.";
  }
};
