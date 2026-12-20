/**
 * AI Hub — маршрутизатор запросов (7 категорий).
 * Приоритет:
 * 1. Явная команда пользователя.
 * 2. Ответ (Reply) на конкретное сообщение Telegram.
 * 3. Закреплённый режим.
 * 4. Локальный классификатор JavaScript (0 токенов).
 * 5. Короткая JSON-классификация через GigaChat (только при необходимости и наличии лимита).
 * 6. Меню уточнения (unknown).
 */

const AIHubRouter = {
  CATEGORIES: ["calendar", "code", "study", "chat", "continue", "forward", "unknown"],

  localClassify(text) {
    const s = AIHubSecurity.normalize(text);
    if (!s) return { category: "unknown", confidence: 0 };

    if (/(передай|отправь|перешли)/.test(s) && /^(передай|отправь|перешли)( это)? (агенту|в расписание|в календарь|в учебу|мне)/.test(s)) {
      return { category: "forward", confidence: 0.95 };
    }

    if (/^(продолжи|объясни подробнее|исправь это|а почему|а теперь|добавь комментарии|сократи|проверь решение|реши другим способом)/.test(s)) {
      return { category: "continue", confidence: 0.9 };
    }

    if (/(напиши код|исправь код|найди ошибку|ошибка в коде|программирован|скрипт|python|javascript|typescript|html|css|sql|c\+\+|rust|go\b|apps script|json-парсер|алгоритм)/.test(s)) {
      return { category: "code", confidence: 0.9 };
    }

    // Единый приоритет SmartIntent: создание/перенос/перестройка/просмотр календаря
    if (typeof AIHubSmartIntent !== "undefined") {
      const si = AIHubSmartIntent.detect(text);
      if ([
        "CREATE_EVENT", "MOVE_EVENT", "DELETE_EVENT", "UPDATE_EVENT",
        "REBUILD_SCHEDULE", "APPLY_PLAN", "CANCEL_PLAN", "VIEW_SCHEDULE",
        "FREE_TIME", "DUPLICATES", "CLARIFY"
      ].indexOf(si.intent) >= 0) {
        return { category: "calendar", confidence: 0.96, smartIntent: si };
      }
    }

    if (/(расписани|календар|перенес|перестро|отмени событи|удали событи|добавь событи|создай событи|что у меня (сегодня|завтра|послезавтра|на неделе)|свободн(ое|ые) (время|окн)|загруженност|следующее мероприяти|домашку с )/.test(s)) {
      return { category: "calendar", confidence: 0.92 };
    }

    if (/(реши|домашк|домашнее задание|уравнен|задачу|теорем|конспект|реферат|лабораторн|математик|физик|хими|биолог|русск(ий|ого|ому) язык|объясни тему|проверь решение|формул)/.test(s)) {
      return { category: "study", confidence: 0.88 };
    }

    if (/(привет|здравствуй|как дела|спасибо|пока|расскажи|посоветуй|что думаешь|анекдот|поговорим|помоги с идеей)/.test(s)) {
      return { category: "chat", confidence: 0.78 };
    }

    // Короткое неоднозначное сообщение -> передадим на LLM-роутер или уточнение
    if (s.length <= 18) {
      return { category: "unknown", confidence: 0.35 };
    }

    return { category: "chat", confidence: 0.55 };
  },

  /**
   * Короткая классификация через GigaChat (НЕ передаёт большие тексты и НЕ вызывает Arena API).
   */
  gigaClassify(text) {
    if (!AIHubConfig.autoRouteEnabled() || !AIHubConfig.hasSecret("GIGA_AUTH")) {
      return null;
    }
    const snippet = String(text || "").slice(0, 240);
    if (!snippet.trim()) return null;

    const resp = AIHubGigaChat.chat("router", [
      { role: "system", content: AIHUB_APP.PROMPTS.router },
      { role: "user", content: snippet }
    ], { maxTokens: 90 });

    if (!resp.ok) return null;

    const parsed = AIHubSecurity.parseModelJson(resp.content);
    if (!parsed || typeof parsed.category !== "string") return null;
    const cat = parsed.category.toLowerCase();
    if (this.CATEGORIES.indexOf(cat) < 0) return null;
    return { category: cat, confidence: Number(parsed.confidence) || 0.6, via: "gigachat" };
  },

  route(message) {
    const text = String((message && message.text) || "").trim();
    const replyId = message && message.reply_to_message && message.reply_to_message.message_id;

    // 2. Ответ на конкретное сообщение Telegram -> возврат к исходному диалогу
    if (replyId) {
      const linked = AIHubMemory.resolveByReply(replyId);
      if (linked && linked.session) {
        return {
          category: linked.session.agent || "chat",
          source: "reply",
          replySession: linked.session
        };
      }
    }

    // 3. Закреплённый режим
    const pinned = AIHubConfig.mode();
    if (pinned !== "auto") {
      return { category: pinned, source: "pinned" };
    }

    // 4. Локальный классификатор
    const local = this.localClassify(text);
    if (local.category === "continue") {
      const last = AIHubConfig.get("LAST_" + AIHubConfig.provider(), "chat");
      return { category: last, source: "continue", isContinuation: true };
    }
    if (local.category !== "unknown" && local.confidence >= 0.75) {
      return { category: local.category, source: "local" };
    }

    // 5. Короткая классификация GigaChat (только при низкой уверенности)
    if (local.confidence < 0.6 && text.length <= 240 && text.length >= 4) {
      const ai = this.gigaClassify(text);
      if (ai && ai.category !== "unknown") {
        if (ai.category === "continue") {
          return {
            category: AIHubConfig.get("LAST_" + AIHubConfig.provider(), "chat"),
            source: "gigachat_router",
            isContinuation: true
          };
        }
        return { category: ai.category, source: "gigachat_router" };
      }
    }

    // 6. Меню уточнения при неоднозначности
    if (local.category === "unknown") {
      return { category: "unknown", source: "ambiguous" };
    }
    return { category: local.category, source: "local_fallback" };
  },

  savePendingPrompt(text) {
    const token = Utilities.getUuid().slice(0, 8);
    AIHubConfig.cache().put("ROUTE_PROMPT_" + token, String(text || "").slice(0, 2000), 600);
    return token;
  },

  takePendingPrompt(token) {
    const key = "ROUTE_PROMPT_" + token;
    const text = AIHubConfig.cache().get(key);
    if (text) AIHubConfig.cache().remove(key);
    return text || null;
  }
};
