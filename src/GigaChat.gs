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
    AIHubConfig.cache().removeAll([this.TOKEN_CACHE_KEY, this.TOKEN_FP_KEY]);
  },

  credentialFingerprint(authKey, scope) {
    return AIHubSecurity.fingerprint(String(authKey || "") + "|" + String(scope || ""));
  },

  getAccessToken(forceRefresh, authOverride) {
    const key = (authOverride !== undefined && authOverride !== null
      ? String(authOverride)
      : AIHubConfig.get("GIGA_AUTH", "")
    ).replace(/^Basic\s+/i, "").trim();

    if (!key) {
      throw new Error("GIGA_NO_AUTH_KEY");
    }

    const scope = this.scope();
    const fp = this.credentialFingerprint(key, scope);
    const cache = AIHubConfig.cache();

    // При смене ключа или scope старый кеш автоматически сбрасывается
    if (!forceRefresh && !authOverride) {
      const cached = cache.get(this.TOKEN_CACHE_KEY);
      const cachedFp = cache.get(this.TOKEN_FP_KEY);
      if (cached && cachedFp === fp) {
        return cached;
      }
      if (cached && cachedFp !== fp) {
        this.clearTokenCache();
      }
    }

    let response;
    try {
      response = UrlFetchApp.fetch(AIHUB_APP.GIGA.OAUTH_URL, {
        method: "post",
        contentType: "application/x-www-form-urlencoded",
        headers: {
          "Authorization": "Basic " + key,
          "RqUID": Utilities.getUuid(),
          "Accept": "application/json"
        },
        payload: "scope=" + encodeURIComponent(scope),
        followRedirects: false,
        muteHttpExceptions: true,
        validateHttpsCertificates: true
      });
    } catch (e) {
      throw new Error("GIGA_OAUTH_NETWORK_OR_TLS_ERROR");
    }

    const status = response.getResponseCode();
    if (status === 401 || status === 403) {
      this.clearTokenCache();
      throw new Error("GIGA_OAUTH_HTTP_" + status);
    }
    if (status === 429) {
      throw new Error("GIGA_OAUTH_HTTP_429");
    }
    if (status !== 200) {
      throw new Error("GIGA_OAUTH_HTTP_" + status);
    }

    let data;
    try {
      data = JSON.parse(response.getContentText());
    } catch (e) {
      throw new Error("GIGA_OAUTH_BAD_JSON");
    }

    if (!data || !data.access_token) {
      throw new Error("GIGA_NO_ACCESS_TOKEN");
    }

    // Расчёт TTL по expires_at (unix ms) с запасом 120 сек
    let ttlSec = 1500;
    if (data.expires_at && Number.isFinite(Number(data.expires_at))) {
      const rawMs = Number(data.expires_at);
      const expMs = rawMs < 1e12 ? rawMs * 1000 : rawMs;
      ttlSec = Math.floor((expMs - Date.now()) / 1000) - 120;
    }
    ttlSec = Math.max(60, Math.min(1740, ttlSec));

    if (!authOverride) {
      cache.put(this.TOKEN_CACHE_KEY, data.access_token, ttlSec);
      cache.put(this.TOKEN_FP_KEY, fp, ttlSec);
    }

    return data.access_token;
  },

  listModels(authOverride) {
    const info = this.baseInfo();
    if (!info.ok) {
      throw new Error("GIGA_INVALID_BASE_URL");
    }
    const token = this.getAccessToken(false, authOverride);
    let response;
    try {
      response = UrlFetchApp.fetch(info.url + "/v1/models", {
        method: "get",
        headers: {
          "Authorization": "Bearer " + token,
          "Accept": "application/json"
        },
        followRedirects: false,
        muteHttpExceptions: true,
        validateHttpsCertificates: true
      });
    } catch (e) {
      throw new Error("GIGA_MODELS_NETWORK_OR_TLS_ERROR");
    }

    const status = response.getResponseCode();
    if (status === 401) {
      if (!authOverride) this.clearTokenCache();
      throw new Error("GIGA_HTTP_401");
    }
    if (status !== 200) {
      throw new Error("GIGA_HTTP_" + status);
    }

    const data = JSON.parse(response.getContentText());
    const models = Array.isArray(data && data.data)
      ? data.data.map(m => m && m.id).filter(Boolean)
      : [];
    return {
      models: models,
      legacyUrl: info.legacy,
      baseUrl: info.url
    };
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
      let hint = "";
      if (code === "GIGA_OAUTH_NETWORK_OR_TLS_ERROR" || code === "GIGA_MODELS_NETWORK_OR_TLS_ERROR") {
        hint = "Google Apps Script не смог подключиться по HTTPS (возможна блокировка порта 9443 или отсутствие корневого сертификата НУЦ Минцифры). Не отключайте проверку TLS — см. docs/GIGACHAT.md.";
      } else if (code === "GIGA_OAUTH_HTTP_401" || code === "GIGA_HTTP_401") {
        hint = "Проверьте Authorization Key (без префикса Basic) и scope (GIGACHAT_API_PERS).";
      } else if (code === "GIGA_OAUTH_HTTP_403" || code === "GIGA_HTTP_403") {
        hint = "Доступ запрещён (проверьте права проекта и scope).";
      } else if (code === "GIGA_OAUTH_HTTP_429" || code === "GIGA_HTTP_429") {
        hint = "Превышен лимит запросов GigaChat API. Повторите позже.";
      }
      return { ok: false, code: code, error: hint || ("Ошибка GigaChat: " + code) };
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
        error: "GigaChat пока не подключён. Календарь и локальные команды работают без ключа."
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
    const url = info.url + "/v1/chat/completions";
    const body = {
      model: model,
      messages: messages,
      max_tokens: budget.allowedOutput,
      stream: false
    };

    const attempt = (forceRefresh) => {
      let token;
      try {
        token = this.getAccessToken(forceRefresh);
      } catch (e) {
        return { ok: false, code: AIHubSecurity.sanitizeError(e), status: 0 };
      }

      let response;
      try {
        response = UrlFetchApp.fetch(url, {
          method: "post",
          contentType: "application/json",
          headers: {
            "Authorization": "Bearer " + token,
            "Accept": "application/json"
          },
          payload: JSON.stringify(body),
          followRedirects: false,
          muteHttpExceptions: true,
          validateHttpsCertificates: true
        });
      } catch (e) {
        return { ok: false, code: "GIGA_NETWORK_OR_TLS_ERROR", status: 0 };
      }

      const status = response.getResponseCode();
      return { ok: status === 200, status: status, response: response };
    };

    let res = attempt(false);
    // Однократное обновление OAuth-токена при HTTP 401
    if (!res.ok && res.status === 401) {
      this.clearTokenCache();
      res = attempt(true);
    }

    if (!res.ok) {
      const code = res.code || ("GIGA_HTTP_" + res.status);
      return {
        ok: false,
        code: code,
        error: this.formatHttpError(res.status, code)
      };
    }

    let result;
    try {
      result = JSON.parse(res.response.getContentText());
    } catch (e) {
      return { ok: false, code: "GIGA_BAD_JSON", error: "GigaChat вернул некорректный JSON." };
    }

    const answer = result && result.choices && result.choices[0] &&
      result.choices[0].message && result.choices[0].message.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return { ok: false, code: "GIGA_EMPTY_ANSWER", error: "Модель GigaChat не вернула текстовый ответ." };
    }

    const consumed = AIHubStats.recordUsage("giga", result.usage, inputEstimate + budget.allowedOutput);
    return {
      ok: true,
      provider: "giga",
      model: result.model || model,
      content: answer,
      tokensUsed: consumed,
      legacyWarning: info.legacy
    };
  },

  formatHttpError(status, code) {
    if (status === 401) return "⚠️ GigaChat HTTP 401: проверьте ключ авторизации (другой провайдер не вызван).";
    if (status === 403) return "⚠️ GigaChat HTTP 403: доступ запрещён (проверьте scope и тариф).";
    if (status === 429) return "⚠️ GigaChat HTTP 429: превышен лимит запросов. Повторите чуть позже.";
    if (status >= 500) return "⚠️ GigaChat HTTP " + status + ": временный сбой на стороне сервиса.";
    if (code === "GIGA_NETWORK_OR_TLS_ERROR" || code === "GIGA_OAUTH_NETWORK_OR_TLS_ERROR") {
      return "⚠️ Ошибка сети/TLS при обращении к GigaChat. Проверка сертификатов не отключается — см. docs/GIGACHAT.md.";
    }
    return "⚠️ Ошибка GigaChat (" + code + "). Другой провайдер не вызван.";
  }
};
