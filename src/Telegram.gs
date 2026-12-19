/**
 * AI Hub — клиент Telegram Bot API, polling через триггеры, дедупликация updates,
 * защита через LockService, отправка длинных сообщений и файлов (sendDocument).
 */

const AIHubTelegram = {
  SEEN_CACHE_KEY: "TG_SEEN_UPDATES",
  SEEN_MAX: 100,

  call(method, payload, isMultipart) {
    const token = AIHubConfig.get("BOT_TOKEN", "");
    if (!token) {
      throw new Error("TG_NO_BOT_TOKEN");
    }

    const url = "https://api.telegram.org/bot" + token + "/" + method;
    const options = {
      method: "post",
      muteHttpExceptions: true,
      followRedirects: false
    };

    if (isMultipart) {
      options.payload = payload;
    } else {
      options.contentType = "application/json";
      options.payload = JSON.stringify(payload || {});
    }

    let response;
    try {
      response = UrlFetchApp.fetch(url, options);
    } catch (err) {
      // Никогда не пробрасываем исходное исключение — оно может содержать URL с BOT_TOKEN
      throw new Error("TG_NETWORK_ERROR");
    }

    const code = response.getResponseCode();
    let data = null;
    try {
      data = JSON.parse(response.getContentText());
    } catch (e) {
      throw new Error("TG_BAD_JSON_HTTP_" + code);
    }

    if (!data || !data.ok) {
      throw new Error("TG_HTTP_" + code);
    }

    return data.result;
  },

  testConnection(tokenOverride) {
    const prev = AIHubConfig.get("BOT_TOKEN", "");
    const candidate = tokenOverride ? String(tokenOverride).trim() : prev;
    if (!candidate) {
      return { ok: false, error: "Токен Telegram-бота не указан." };
    }
    if (!AIHubSecurity.isValidBotTokenFormat(candidate)) {
      return { ok: false, error: "Неверный формат токена Telegram (ожидается ID:строка)." };
    }

    const urlBase = "https://api.telegram.org/bot" + candidate + "/";
    try {
      const meResp = UrlFetchApp.fetch(urlBase + "getMe", {
        method: "post",
        contentType: "application/json",
        payload: "{}",
        muteHttpExceptions: true,
        followRedirects: false
      });
      const meData = JSON.parse(meResp.getContentText());
      if (!meData.ok || !meData.result) {
        return { ok: false, error: "Telegram отклонил токен (HTTP " + meResp.getResponseCode() + ")." };
      }

      const whResp = UrlFetchApp.fetch(urlBase + "getWebhookInfo", {
        method: "post",
        contentType: "application/json",
        payload: "{}",
        muteHttpExceptions: true,
        followRedirects: false
      });
      const whData = JSON.parse(whResp.getContentText());
      const webhookUrl = whData && whData.ok && whData.result ? whData.result.url : "";

      return {
        ok: true,
        username: meData.result.username || "",
        firstName: meData.result.first_name || "",
        hasWebhook: Boolean(webhookUrl),
        webhookWarning: webhookUrl
          ? "У бота уже настроен webhook. Polling не сможет получать сообщения, пока вы не создадите нового бота или явно не отключите webhook."
          : ""
      };
    } catch (e) {
      return { ok: false, error: "Сетевая ошибка при проверке Telegram Bot API." };
    }
  },

  send(text, markup, options) {
    const owner = AIHubConfig.get("OWNER_ID", "");
    if (!owner) return null;

    const opts = options || {};
    const message = String(text === undefined || text === null ? "" : text);
    if (!message.trim()) return null;

    const chunkSize = AIHUB_APP.TIMING.TELEGRAM_CHUNK_SIZE;
    let lastResult = null;
    for (let i = 0; i < message.length; i += chunkSize) {
      const chunk = message.slice(i, i + chunkSize);
      const isLast = i + chunkSize >= message.length;
      const payload = {
        chat_id: owner,
        text: chunk
      };
      if (isLast && markup) {
        payload.reply_markup = markup;
      }
      if (i === 0 && opts.replyToMessageId) {
        payload.reply_to_message_id = opts.replyToMessageId;
      }
      lastResult = this.call("sendMessage", payload, false);
    }
    return lastResult;
  },

  sendDocument(filename, content, caption, markup) {
    const owner = AIHubConfig.get("OWNER_ID", "");
    if (!owner) return null;

    const safeName = String(filename || "output.txt")
      .replace(/[^A-Za-z0-9._-]/g, "_")
      .slice(0, 64) || "output.txt";
    const blob = Utilities.newBlob(String(content || ""), "text/plain; charset=utf-8", safeName);
    const payload = {
      chat_id: String(owner),
      document: blob
    };
    if (caption) {
      payload.caption = String(caption).slice(0, 1000);
    }
    if (markup) {
      payload.reply_markup = JSON.stringify(markup);
    }
    return this.call("sendDocument", payload, true);
  },

  typing() {
    const owner = AIHubConfig.get("OWNER_ID", "");
    if (!owner) return;
    try {
      this.call("sendChatAction", { chat_id: owner, action: "typing" }, false);
    } catch (e) {
      // Не прерываем обработку, если индикатор печати не отправился
    }
  },

  answerCallback(callbackQueryId, text) {
    if (!callbackQueryId) return;
    try {
      const payload = { callback_query_id: callbackQueryId };
      if (text) payload.text = String(text).slice(0, 180);
      this.call("answerCallbackQuery", payload, false);
    } catch (e) {
      // Кнопка могла устареть
    }
  },

  loadSeenIds() {
    const raw = AIHubConfig.cache().get(this.SEEN_CACHE_KEY);
    if (raw) {
      try {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      } catch (e) {
        // fallback ниже
      }
    }
    const saved = AIHubConfig.getJson("TG_SEEN_IDS", []);
    return Array.isArray(saved) ? saved : [];
  },

  saveSeenIds(ids) {
    const trimmed = ids.slice(-this.SEEN_MAX);
    const json = JSON.stringify(trimmed);
    AIHubConfig.cache().put(this.SEEN_CACHE_KEY, json, 21600);
    AIHubConfig.set("TG_SEEN_IDS", json);
  },

  isDuplicateUpdate(updateId) {
    if (updateId === undefined || updateId === null) return false;
    const seen = this.loadSeenIds();
    return seen.indexOf(Number(updateId)) >= 0;
  },

  markUpdateSeen(updateId) {
    if (updateId === undefined || updateId === null) return;
    const seen = this.loadSeenIds();
    const id = Number(updateId);
    if (seen.indexOf(id) < 0) {
      seen.push(id);
      this.saveSeenIds(seen);
    }
  },

  poll(handlers) {
    if (!AIHubConfig.hasSecret("BOT_TOKEN")) {
      return { ok: false, reason: "no_bot_token", processed: 0 };
    }

    const lock = LockService.getScriptLock();
    if (!lock.tryLock(1000)) {
      return { ok: true, reason: "locked", processed: 0 };
    }

    const startedAt = Date.now();
    const pendingUpdates = [];

    try {
      const offset = AIHubConfig.getNum("TG_OFFSET", 0);
      const updates = this.call("getUpdates", {
        offset: offset,
        limit: 10,
        timeout: 0,
        allowed_updates: ["message", "callback_query"]
      }, false);

      AIHubConfig.set("LAST_POLL_AT", new Date().toISOString());

      if (Array.isArray(updates) && updates.length) {
        for (let i = 0; i < updates.length; i++) {
          const update = updates[i];
          const updateId = update && update.update_id;
          if (typeof updateId === "number") {
            AIHubConfig.set("TG_OFFSET", Math.max(AIHubConfig.getNum("TG_OFFSET", 0), updateId + 1));
            if (this.isDuplicateUpdate(updateId)) {
              continue;
            }
            this.markUpdateSeen(updateId);
          }
          pendingUpdates.push(update);
        }
      }
    } finally {
      // Освобождаем глобальный lock ДО длительных сетевых запросов к LLM!
      lock.releaseLock();
    }

    let processed = 0;
    for (let i = 0; i < pendingUpdates.length; i++) {
      if (Date.now() - startedAt > AIHUB_APP.TIMING.POLL_BUDGET_MS) {
        AIHubSecurity.safeLog("warn", "TG_POLL_BUDGET_REACHED");
        break;
      }

      const update = pendingUpdates[i];
      try {
        if (handlers && typeof handlers.onUpdate === "function") {
          handlers.onUpdate(update);
        }
        processed++;
      } catch (err) {
        const safeErr = AIHubSecurity.sanitizeError(err);
        AIHubSecurity.safeLog("error", "TG_UPDATE_ERROR: " + safeErr);
        AIHubStorage.logAction("telegram", "Ошибка обработки update: " + safeErr, "error");
        if (AIHubConfig.hasSecret("OWNER_ID")) {
          try {
            this.send(
              "⚠️ Не удалось выполнить запрос.\n" +
              "Диагностика: " + safeErr + "\n" +
              "Проверь /settings."
            );
          } catch (sendErr) {
            AIHubSecurity.safeLog("error", "TG_ERROR_NOTIFY_FAILED");
          }
        }
      }
    }

    return { ok: true, processed: processed };
  }
};
