/**
 * AI Hub — пользовательские агенты, кэширование сгенерированного кода (без повторных вызовов),
 * передача кода локальным агентам (БЕЗ автовыполнения) и быстрые действия режима «Учёба».
 */

const AIHubAgents = {
  CUSTOM_AGENTS_KEY: "CUSTOM_AGENTS",
  ARTIFACT_PREFIX: "CODE_ART_",

  listCustomAgents() {
    const list = AIHubConfig.getJson(this.CUSTOM_AGENTS_KEY, []);
    return Array.isArray(list) ? list : [];
  },

  addCustomAgent(name, systemPrompt) {
    const cleanName = String(name || "").trim().slice(0, 40);
    const cleanPrompt = String(systemPrompt || "").trim().slice(0, 1200);
    if (!cleanName || !cleanPrompt) {
      return { ok: false, error: "Нужно указать название и системную инструкцию агента." };
    }
    const list = this.listCustomAgents();
    if (list.length >= 10) {
      return { ok: false, error: "Достигнут лимит пользовательских агентов (10)." };
    }
    const agent = {
      id: "ag_" + Utilities.getUuid().slice(0, 6),
      name: cleanName,
      prompt: cleanPrompt,
      createdAt: new Date().toISOString()
    };
    list.push(agent);
    AIHubConfig.setJson(this.CUSTOM_AGENTS_KEY, list);
    return { ok: true, agent: agent };
  },

  removeCustomAgent(id) {
    const list = this.listCustomAgents().filter(a => a.id !== id);
    AIHubConfig.setJson(this.CUSTOM_AGENTS_KEY, list);
    return true;
  },

  formatAgentsList() {
    let out = "🤖 Доступные агенты AI Hub\n\n" +
      "Встроенные:\n" +
      "• 📅 Расписание (Google Calendar, локально)\n" +
      "• 💻 Программирование (независимый контекст)\n" +
      "• 📚 Учёба (пошаговое решение домашки)\n" +
      "• 💬 Общение (персональный помощник)\n";

    const custom = this.listCustomAgents();
    if (custom.length) {
      out += "\nПользовательские:\n";
      custom.forEach(a => {
        out += "• " + a.name + " [" + a.id + "]\n";
      });
    } else {
      out += "\nПользовательские агенты пока не добавлены.\nСоздать: /newagent Название | Инструкция";
    }
    return out;
  },

  extractCodeInfo(answer) {
    const match = String(answer || "").match(/```([a-z0-9_+#.-]*)\n([\s\S]*?)```/i);
    if (!match) {
      return { hasCode: false, lang: "", code: "", filename: "snippet.txt" };
    }
    const lang = (match[1] || "").toLowerCase();
    const extMap = {
      python: "py", py: "py",
      javascript: "js", js: "js",
      typescript: "ts", ts: "ts",
      gas: "gs", gs: "gs",
      html: "html", css: "css",
      sql: "sql", json: "json",
      bash: "sh", sh: "sh",
      cpp: "cpp", "c++": "cpp", c: "c",
      go: "go", rust: "rs"
    };
    const ext = extMap[lang] || "txt";
    return {
      hasCode: true,
      lang: lang,
      code: match[2],
      filename: "aihub_code." + ext
    };
  },

  /**
   * Сохраняет сгенерированный результат, чтобы не вызывать LLM повторно при передаче агенту.
   */
  storeArtifact(data) {
    const id = Utilities.getUuid().slice(0, 8);
    const payload = {
      id: id,
      provider: data.provider || "",
      model: data.model || "",
      filename: data.filename || "code.txt",
      content: String(data.content || "").slice(0, 20000),
      createdAt: Date.now()
    };
    AIHubConfig.cache().put(this.ARTIFACT_PREFIX + id, JSON.stringify(payload), 3600);
    return id;
  },

  getArtifact(id) {
    const raw = AIHubConfig.cache().get(this.ARTIFACT_PREFIX + id);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  },

  /**
   * Обработка inline-кнопок после генерации кода.
   * Код НИКОГДА не исполняется автоматически.
   */
  handleForwardCallback(artifactId, target) {
    if (target === "cancel") {
      return { message: "❌ Передача отменена." };
    }
    const art = this.getArtifact(artifactId);
    if (!art) {
      return { message: "⌛ Сохранённый результат устарел (прошёл 1 час). Запросите генерацию снова." };
    }

    if (target === "self") {
      return { sendFile: true, filename: art.filename, content: art.content, caption: "📩 Копия сохранённого результата (без повторного вызова модели)." };
    }
    if (target === "view") {
      return { message: "👁 Предпросмотр (" + art.filename + "):\n\n" + art.content.slice(0, 3500) };
    }
    if (target === "calendar") {
      AIHubStorage.logAction("agent_forward", "Передача результата агенту расписания: " + art.filename, "ok");
      return {
        message: "📅 Результат сохранён для агента расписания («" + art.filename + "»).\n" +
          "Код НЕ запускался автоматически в целях безопасности."
      };
    }
    if (target === "study") {
      AIHubStorage.logAction("agent_forward", "Передача результата агенту учёбы: " + art.filename, "ok");
      return {
        message: "📚 Результат передан в заметки агента учёбы («" + art.filename + "»).\n" +
          "Код НЕ запускался автоматически."
      };
    }
    if (target === "custom") {
      const custom = this.listCustomAgents();
      if (!custom.length) {
        return { message: "🤖 Пользовательские агенты не созданы. Добавьте: /newagent Название | Инструкция" };
      }
      return {
        message: "🤖 Результат «" + art.filename + "» готов к передаче пользовательскому агенту: " +
          custom.map(a => a.name).join(", ") + ".\nКод автоматически не выполнялся."
      };
    }
    return { message: "Неизвестный получатель." };
  },

  /**
   * Промпты быстрых кнопок режима «Учёба».
   */
  studyActionPrompt(action) {
    const map = {
      detail: "Объясни предыдущее решение подробнее, по шагам, как для ученика.",
      short: "Сократи предыдущее объяснение до краткого конспекта (3–5 пунктов и ответ).",
      check: "Проверь предыдущее решение на ошибки, размерности и граничные случаи.",
      alt: "Реши эту же задачу другим способом и сравни оба подхода."
    };
    return map[action] || null;
  },

  /**
   * Единый вызов активного провайдера (GigaChat или Arena) БЕЗ автоматического fallback.
   */
  callActiveProvider(category, messages, options) {
    const p = AIHubConfig.provider();
    if (p === "arena") {
      return AIHubArena.chat(category, messages, options);
    }
    return AIHubGigaChat.chat(category, messages, options);
  },

  ask(category, text, options) {
    const opts = options || {};
    const provider = AIHubConfig.provider();
    const model = provider === "arena"
      ? AIHubArena.modelFor(category)
      : AIHubGigaChat.model();

    if (String(text || "").length > AIHUB_APP.TIMING.MAX_MESSAGE_LENGTH) {
      return {
        ok: false,
        error: "Сообщение слишком длинное (лимит " + AIHUB_APP.TIMING.MAX_MESSAGE_LENGTH + " символов). Раздели его на части."
      };
    }

    // Новая задача по программированию или учёбе создаёт независимый контекст
    let session = opts.replySession || null;
    if (session && session.provider !== provider) {
      // Не передаём историю от одного провайдера другому без разрешения пользователя
      session = null;
      opts.crossProviderNote = "ℹ️ Начат новый диалог, так как активный провайдер изменился (истории провайдеров изолированы).";
    }
    if (!session) {
      const forceNew = !opts.isContinuation && (category === "code" || category === "study");
      session = AIHubMemory.getOrCreateActive(provider, model, category, forceNew);
    }

    const systemPrompt = AIHUB_APP.PROMPTS[category] || AIHUB_APP.PROMPTS.chat;
    const history = AIHubMemory.readMessages(session);
    const messages = [{ role: "system", content: systemPrompt }]
      .concat(history)
      .concat([{ role: "user", content: text }]);

    const res = this.callActiveProvider(category, messages, opts);
    if (!res.ok) {
      return res;
    }

    AIHubConfig.set("LAST_" + provider, category);

    const artifact = category === "code" ? this.extractCodeInfo(res.content) : null;
    let artifactId = null;
    if (artifact && artifact.hasCode) {
      artifactId = this.storeArtifact({
        provider: provider,
        model: res.model,
        filename: artifact.filename,
        content: res.content
      });
    } else if (category === "code") {
      artifactId = this.storeArtifact({
        provider: provider,
        model: res.model,
        filename: "code_answer.txt",
        content: res.content
      });
    }

    return {
      ok: true,
      provider: provider,
      model: res.model,
      category: category,
      session: session,
      content: res.content,
      tokensUsed: res.tokensUsed,
      artifact: artifact,
      artifactId: artifactId,
      crossProviderNote: opts.crossProviderNote || "",
      legacyWarning: Boolean(res.legacyWarning)
    };
  }
};
