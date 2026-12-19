/**
 * AI Hub — многосессионная память диалогов.
 * Соответствие: Telegram Message ID -> Session ID -> Provider -> Model -> Agent.
 * Истории разных провайдеров строго изолированы и не передаются друг другу.
 */

const AIHubMemory = {
  STORE_KEY: "MEM_SESSIONS_V2",
  MSG_MAP_KEY: "MEM_MSG_MAP_V2",
  ACTIVE_KEY: "MEM_ACTIVE_BY_KEY",
  MAX_SESSIONS: 12,
  MAX_MESSAGES_PER_SESSION: 6,
  MAX_MSG_MAP: 60,
  MAX_STORE_BYTES: 7500,

  loadSessions() {
    const data = AIHubConfig.getJson(this.STORE_KEY, {});
    return data && typeof data === "object" ? data : {};
  },

  saveSessions(sessions) {
    // Обрезаем устаревшие и самые старые сессии для соблюдения квоты Script Properties
    const entries = Object.keys(sessions)
      .map(id => sessions[id])
      .filter(Boolean)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

    const cutoff = Date.now() - AIHubConfig.retentionDays() * 86400000;
    const kept = {};
    for (let i = 0; i < entries.length && i < this.MAX_SESSIONS; i++) {
      const s = entries[i];
      if ((s.updatedAt || 0) < cutoff) continue;
      kept[s.id] = s;
    }

    let json = JSON.stringify(kept);
    while (
      Utilities.newBlob(json).getBytes().length > this.MAX_STORE_BYTES &&
      Object.keys(kept).length > 1
    ) {
      const ids = Object.keys(kept).sort((a, b) => (kept[a].updatedAt || 0) - (kept[b].updatedAt || 0));
      delete kept[ids[0]];
      json = JSON.stringify(kept);
    }

    AIHubConfig.set(this.STORE_KEY, json);
  },

  loadMsgMap() {
    const map = AIHubConfig.getJson(this.MSG_MAP_KEY, {});
    return map && typeof map === "object" ? map : {};
  },

  saveMsgMap(map) {
    const keys = Object.keys(map);
    if (keys.length > this.MAX_MSG_MAP) {
      keys
        .sort((a, b) => (map[a].at || 0) - (map[b].at || 0))
        .slice(0, keys.length - this.MAX_MSG_MAP)
        .forEach(k => delete map[k]);
    }
    AIHubConfig.setJson(this.MSG_MAP_KEY, map);
  },

  activeKey(provider, agent) {
    return provider + ":" + agent;
  },

  createSession(provider, model, agent) {
    const id = "s_" + Utilities.getUuid().slice(0, 8);
    const sessions = this.loadSessions();
    const session = {
      id: id,
      provider: provider,
      model: model || "",
      agent: agent || "chat",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: []
    };
    sessions[id] = session;
    this.saveSessions(sessions);

    const active = AIHubConfig.getJson(this.ACTIVE_KEY, {}) || {};
    active[this.activeKey(provider, agent || "chat")] = id;
    AIHubConfig.setJson(this.ACTIVE_KEY, active);
    return session;
  },

  getSession(sessionId) {
    if (!sessionId) return null;
    const sessions = this.loadSessions();
    return sessions[sessionId] || null;
  },

  getOrCreateActive(provider, model, agent, forceNew) {
    if (forceNew) {
      return this.createSession(provider, model, agent);
    }
    const active = AIHubConfig.getJson(this.ACTIVE_KEY, {}) || {};
    const id = active[this.activeKey(provider, agent)];
    const existing = id ? this.getSession(id) : null;
    // Не смешиваем историю между разными провайдерами!
    if (existing && existing.provider === provider && existing.agent === agent) {
      if (model && existing.model !== model) {
        existing.model = model;
      }
      return existing;
    }
    return this.createSession(provider, model, agent);
  },

  /**
   * Поиск сессии по reply_to_message_id в Telegram.
   * Возвращает сессию только если провайдер совпадает (не передаём историю чужому провайдеру).
   */
  resolveByReply(replyToMessageId) {
    if (!replyToMessageId) return null;
    const map = this.loadMsgMap();
    const meta = map[String(replyToMessageId)];
    if (!meta || !meta.sessionId) return null;
    const session = this.getSession(meta.sessionId);
    return session ? { meta: meta, session: session } : null;
  },

  linkMessage(telegramMessageId, session) {
    if (!telegramMessageId || !session) return;
    const map = this.loadMsgMap();
    map[String(telegramMessageId)] = {
      sessionId: session.id,
      provider: session.provider,
      model: session.model,
      agent: session.agent,
      at: Date.now()
    };
    this.saveMsgMap(map);
  },

  readMessages(session) {
    if (!session || !Array.isArray(session.messages)) return [];
    return session.messages.map(m => ({ role: m.role, content: m.content }));
  },

  appendTurn(session, userText, assistantText, telegramMessageId) {
    const sessions = this.loadSessions();
    const target = sessions[session.id] || session;
    target.provider = session.provider;
    target.model = session.model;
    target.agent = session.agent;
    target.updatedAt = Date.now();
    target.messages = Array.isArray(target.messages) ? target.messages : [];

    const maxUser = AIHubConfig.economyMode() ? 400 : 700;
    const maxAsst = AIHubConfig.economyMode() ? 650 : 1200;

    target.messages.push({ role: "user", content: String(userText || "").slice(0, maxUser) });
    target.messages.push({ role: "assistant", content: String(assistantText || "").slice(0, maxAsst) });
    target.messages = target.messages.slice(-this.MAX_MESSAGES_PER_SESSION);

    sessions[target.id] = target;
    this.saveSessions(sessions);

    if (telegramMessageId) {
      this.linkMessage(telegramMessageId, target);
    }

    if (AIHubConfig.historyEnabled()) {
      AIHubStorage.appendHistoryRow({
        sessionId: target.id,
        provider: target.provider,
        model: target.model,
        agent: target.agent,
        role: "user",
        content: userText
      });
      AIHubStorage.appendHistoryRow({
        sessionId: target.id,
        provider: target.provider,
        model: target.model,
        agent: target.agent,
        role: "assistant",
        content: assistantText
      });
    }

    return target;
  },

  listSessions() {
    const sessions = this.loadSessions();
    return Object.keys(sessions)
      .map(id => sessions[id])
      .filter(Boolean)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  },

  clearCurrent() {
    const provider = AIHubConfig.provider();
    const agent = AIHubConfig.mode() === "auto"
      ? AIHubConfig.get("LAST_" + provider, "chat")
      : AIHubConfig.mode();

    const active = AIHubConfig.getJson(this.ACTIVE_KEY, {}) || {};
    const key = this.activeKey(provider, agent);
    const id = active[key];
    if (id) {
      const sessions = this.loadSessions();
      delete sessions[id];
      this.saveSessions(sessions);
      delete active[key];
      AIHubConfig.setJson(this.ACTIVE_KEY, active);
    }
    return agent;
  },

  clearAll() {
    AIHubConfig.del(this.STORE_KEY);
    AIHubConfig.del(this.MSG_MAP_KEY);
    AIHubConfig.del(this.ACTIVE_KEY);
    AIHubStorage.clearHistorySheet();
  },

  pruneExpired() {
    this.saveSessions(this.loadSessions());
  },

  exportSafe() {
    return this.listSessions().map(s => ({
      id: s.id,
      provider: s.provider,
      model: s.model,
      agent: s.agent,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
      turns: (s.messages || []).length / 2,
      messages: (s.messages || []).map(m => ({
        role: m.role,
        content: AIHubSecurity.redact(m.content)
      }))
    }));
  },

  formatChatsList() {
    const list = this.listSessions();
    if (!list.length) {
      return "📂 Сохранённых диалогов пока нет.\nНапиши сообщение, чтобы начать новый чат.";
    }
    let out = "📂 Мои активные диалоги (" + list.length + ")\n\n";
    list.slice(0, 8).forEach((s, idx) => {
      const pLabel = s.provider === "arena" ? "🔵 Arena" : "🟢 GigaChat";
      const preview = s.messages && s.messages[0]
        ? s.messages[0].content.slice(0, 45).replace(/\n/g, " ")
        : "(пусто)";
      out += (idx + 1) + ". " + pLabel + " · " + s.agent + " [" + s.id + "]\n";
      out += "   «" + preview + (preview.length >= 45 ? "…" : "") + "»\n";
    });
    out += "\nОтветь (Reply) на сообщение бота, чтобы продолжить именно тот диалог.";
    return out;
  }
};
