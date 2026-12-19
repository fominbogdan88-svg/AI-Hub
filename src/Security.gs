/**
 * AI Hub — безопасность, валидация входных данных, редактирование секретов в логах,
 * проверка владельца и одноразовая привязка Telegram.
 */

const AIHubSecurity = {
  normalize(value) {
    return String(value === undefined || value === null ? "" : value)
      .toLowerCase()
      .replace(/ё/g, "е")
      .replace(/\s+/g, " ")
      .trim();
  },

  escapeHtml(text) {
    return String(text === undefined || text === null ? "" : text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },

  /**
   * Вычисляет SHA-256 hex (для отпечатка ключа в кеше без хранения самого ключа).
   */
  fingerprint(value) {
    if (!value) return "";
    const bytes = Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      String(value),
      Utilities.Charset.UTF_8
    );
    return bytes
      .map(b => ("0" + (b & 0xff).toString(16)).slice(-2))
      .join("")
      .slice(0, 24);
  },

  /**
   * Удаляет секреты и токены из произвольной строки (логи, сообщения об ошибках).
   */
  redact(input) {
    let text = String(input === undefined || input === null ? "" : input);

    // Маскируем точные значения известных секретов из Script Properties
    AIHUB_APP.SECRET_KEYS.forEach(key => {
      const secret = AIHubConfig.get(key, "");
      if (secret && secret.length >= 6) {
        text = text.split(secret).join("[REDACTED:" + key + "]");
      }
    });

    // Шаблоны токенов Telegram, Authorization-заголовков и Bearer/Basic
    text = text.replace(/bot\d{6,}:[A-Za-z0-9_-]{20,}/g, "bot[REDACTED_TG_TOKEN]");
    text = text.replace(/\b\d{7,}:[A-Za-z0-9_-]{25,}\b/g, "[REDACTED_TG_TOKEN]");
    text = text.replace(/(Authorization["']?\s*[:=]\s*["']?Bearer\s+)[^\s"',}]+/gi, "$1[REDACTED]");
    text = text.replace(/(Authorization["']?\s*[:=]\s*["']?Basic\s+)[^\s"',}]+/gi, "$1[REDACTED]");
    text = text.replace(/\b(Bearer|Basic)\s+[A-Za-z0-9._+/=-]{12,}/gi, "$1 [REDACTED]");

    return text;
  },

  safeLog(level, message, meta) {
    const cleanMsg = this.redact(message);
    const suffix = meta ? " " + this.redact(JSON.stringify(meta)) : "";
    const line = "[AI-Hub] " + cleanMsg + suffix;
    if (level === "error") {
      console.error(line);
    } else if (level === "warn") {
      console.warn(line);
    } else {
      console.log(line);
    }
  },

  sanitizeError(error) {
    if (!error) return "UNKNOWN_ERROR";
    const msg = typeof error === "string" ? error : (error.message || error.name || "ERROR");
    const known = /^(GIGA|ARENA|TG|CALENDAR|STORAGE|SETUP|FINANCE|GAS|SPREADSHEET|INVALID|TRANSACTION|MINI_APP)_[A-Z0-9_]+$/;
    if (known.test(msg)) return msg;
    const cleaned = this.redact(msg).slice(0, 160);
    return cleaned || (error.name || "ERROR");
  },

  isOwnerMessage(message) {
    const owner = AIHubConfig.get("OWNER_ID", "");
    if (!owner || !message || !message.from || !message.chat) return false;
    if (message.chat.type !== "private") return false;
    return String(message.from.id) === String(owner);
  },

  isOwnerCallback(query) {
    const owner = AIHubConfig.get("OWNER_ID", "");
    if (!owner || !query || !query.from || !query.message || !query.message.chat) return false;
    if (query.message.chat.type !== "private") return false;
    return String(query.from.id) === String(owner);
  },

  /**
   * Валидация официального URL GigaChat API.
   * По умолчанию разрешается https://api.giga.chat, а также legacy-хост с предупреждением.
   */
  validateGigaBaseUrl(url) {
    const raw = String(url || AIHUB_APP.GIGA.DEFAULT_BASE_URL).trim().replace(/\/+$/, "");
    if (/^https:\/\/api\.giga\.chat(?:\/v1)?$/i.test(raw)) {
      return { ok: true, url: raw.replace(/\/v1$/i, ""), legacy: false };
    }
    if (/^https:\/\/gigachat\.devices\.sberbank\.ru(?:\/api(?:\/v1)?)?$/i.test(raw)) {
      return {
        ok: true,
        url: "https://gigachat.devices.sberbank.ru/api",
        legacy: true
      };
    }
    return {
      ok: false,
      url: raw,
      legacy: false,
      error: "Разрешён только официальный URL GigaChat (https://api.giga.chat)."
    };
  },

  /**
   * Валидация официального URL Arena API (по документации https://platform.arena.ai/docs/api).
   */
  validateArenaUrl(url) {
    const raw = String(url || "").trim().replace(/\/+$/, "");
    const re = /^https:\/\/(?:[a-z0-9-]+\.)*arena\.ai\/(?:[a-z0-9_-]+\/)*v1\/(chat\/completions|responses)$/i;
    const match = raw.match(re);
    if (!match) {
      return {
        ok: false,
        url: raw,
        error: "Укажите официальный Arena API URL (https://api.arena.ai/v1/chat/completions или /v1/responses)."
      };
    }
    const mode = match[1].toLowerCase() === "responses" ? "responses" : "chat_completions";
    const baseUrl = raw.replace(/\/(chat\/completions|responses)$/i, "");
    return { ok: true, url: raw, baseUrl: baseUrl, endpointMode: mode };
  },

  isValidBotTokenFormat(token) {
    return /^\d{6,}:[A-Za-z0-9_-]{25,}$/.test(String(token || "").trim());
  },

  isValidTimeZone(tz) {
    const candidate = String(tz || "").trim();
    if (!candidate || candidate.length > 64) return false;
    try {
      Utilities.formatDate(new Date(), candidate, "yyyy-MM-dd");
      return true;
    } catch (e) {
      return false;
    }
  },

  /**
   * Безопасный разбор JSON от языковой модели без eval/new Function.
   */
  parseModelJson(text) {
    if (typeof text !== "string") return null;
    const trimmed = text.trim();
    if (!trimmed) return null;

    // 1. Попытка прямого JSON.parse
    try {
      return JSON.parse(trimmed);
    } catch (e) {
      // Продолжаем с извлечением блока JSON
    }

    // 2. Извлечение fenced code block ```json ... ```
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced && fenced[1]) {
      try {
        return JSON.parse(fenced[1].trim());
      } catch (e) {
        // Идём дальше
      }
    }

    // 3. Поиск первого сбалансированного объекта {...}
    const start = trimmed.indexOf("{");
    if (start === -1) return null;
    let depth = 0;
    let inString = false;
    let escape = false;
    for (let i = start; i < trimmed.length; i++) {
      const ch = trimmed[i];
      if (inString) {
        if (escape) {
          escape = false;
        } else if (ch === "\\") {
          escape = true;
        } else if (ch === '"') {
          inString = false;
        }
        continue;
      }
      if (ch === '"') {
        inString = true;
      } else if (ch === "{") {
        depth++;
      } else if (ch === "}") {
        depth--;
        if (depth === 0) {
          try {
            return JSON.parse(trimmed.slice(start, i + 1));
          } catch (e) {
            return null;
          }
        }
      }
    }
    return null;
  },

  /**
   * Строит Telegram Deep Link для одноразовой привязки владельца.
   * Ограничение Telegram Bot API: start-параметр до 64 символов [A-Za-z0-9_-].
   */
  buildDeepLink(username, code) {
    const cleanUser = String(username || "").replace(/^@/, "").trim();
    const cleanCode = String(code || "").trim();
    if (!/^[A-Za-z0-9_]{3,64}$/.test(cleanUser)) return "";
    if (!/^[A-Za-z0-9_-]{8,58}$/.test(cleanCode)) return "";
    return "https://t.me/" + cleanUser + "?start=link_" + cleanCode;
  },

  /**
   * Одноразовый код привязки владельца (действует 15 минут).
   * Поддерживает Telegram Deep Linking (?start=link_<code>) и ручную команду /link <code>.
   */
  createLinkCode(botUsername) {
    if (AIHubConfig.hasSecret("OWNER_ID")) {
      return {
        alreadyLinked: true,
        code: null,
        deepLink: null,
        deepLinkCommand: null,
        linkCommand: null,
        expiresAt: null
      };
    }
    const code = Utilities.getUuid();
    const expiresAt = Date.now() + AIHUB_APP.TIMING.LINK_TTL_MS;
    const username = String(botUsername || AIHubConfig.get("TG_BOT_USERNAME", "")).replace(/^@/, "").trim();
    const deepLink = this.buildDeepLink(username, code);
    const deepLinkCommand = "/start link_" + code;
    const linkCommand = "/link " + code;

    AIHubConfig.set("LINK_CODE", code);
    AIHubConfig.set("LINK_EXPIRES", expiresAt);
    // Намеренно выводим одноразовую ссылку/команду только при явном вызове владельцем
    console.log(
      deepLink
        ? ("Одноразовая ссылка привязки (действует 15 минут): " + deepLink + " (резерв: " + linkCommand + ")")
        : ("Одноразовая команда привязки (действует 15 минут): " + deepLinkCommand + " или " + linkCommand)
    );
    return {
      alreadyLinked: false,
      code: code,
      deepLink: deepLink || null,
      deepLinkCommand: deepLinkCommand,
      linkCommand: linkCommand,
      expiresAt: expiresAt
    };
  },

  /**
   * Постоянное сравнение строк (защита от простых timing-атак на код привязки).
   */
  constantTimeEqual(a, b) {
    const s1 = String(a || "");
    const s2 = String(b || "");
    if (s1.length !== s2.length) return false;
    let diff = 0;
    for (let i = 0; i < s1.length; i++) {
      diff |= s1.charCodeAt(i) ^ s2.charCodeAt(i);
    }
    return diff === 0;
  },

  tryLinkOwner(message) {
    if (AIHubConfig.hasSecret("OWNER_ID")) return { linked: false, reason: "already_linked" };
    if (!message || !message.chat || message.chat.type !== "private") {
      return { linked: false, reason: "not_private" };
    }
    if (!message.from || !message.from.id) {
      return { linked: false, reason: "no_sender" };
    }
    const code = AIHubConfig.get("LINK_CODE", "");
    const expires = AIHubConfig.getNum("LINK_EXPIRES", 0);
    if (!code || !expires) return { linked: false, reason: "no_code" };
    if (Date.now() > expires) {
      AIHubConfig.del("LINK_CODE");
      AIHubConfig.del("LINK_EXPIRES");
      return { linked: false, reason: "expired" };
    }
    const text = String(message.text || "").trim();
    const matchesDeepLink = this.constantTimeEqual(text, "/start link_" + code);
    const matchesLegacy = this.constantTimeEqual(text, "/link " + code);
    if (!(matchesDeepLink | matchesLegacy)) {
      return { linked: false, reason: "mismatch" };
    }
    AIHubConfig.set("OWNER_ID", String(message.from.id));
    AIHubConfig.del("LINK_CODE");
    AIHubConfig.del("LINK_EXPIRES");
    return {
      linked: true,
      ownerId: String(message.from.id),
      method: matchesDeepLink ? "deep_link" : "command"
    };
  },

  /**
   * Идемпотентный замок для защиты от повторного выполнения inline-операций.
   */
  hasProcessedCallback(token) {
    if (!token) return false;
    const raw = AIHubConfig.cache().get("CB_DONE_" + token);
    return raw === "1";
  },

  markCallbackProcessed(token) {
    if (!token) return;
    AIHubConfig.cache().put("CB_DONE_" + token, "1", 1800);
  }
};
