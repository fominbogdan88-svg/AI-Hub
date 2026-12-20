/**
 * AI Hub — конфигурация, константы и работа со Script Properties.
 * Все секретные значения хранятся исключительно в Script Properties
 * и никогда не экспортируются в браузер, Google Таблицу или логи.
 */

const AIHUB_APP = {
  NAME: "AI Hub",
  VERSION: "2.1.0",
  DEFAULT_TZ: "Asia/Krasnoyarsk",
  OWNER_BINDING: "deep_link",

  DEFAULT_CALENDARS: [
    "Биология",
    "Русский",
    "Учёба",
    "Химия"
  ],

  OPTIONAL_CALENDARS: [
    "PROGEMS88"
  ],

  CALENDAR_ICONS: {
    "Биология": "🟢",
    "Русский": "🟠",
    "Химия": "🟣",
    "Учёба": "⚪",
    "PROGEMS88": "🔵",
    "Дни рождения": "🎂"
  },

  PROTECTED_KEYWORDS: [
    "тренировк",
    "подготовка ко сну",
    "подготовк ко сну",
    "сон"
  ],

  GIGA: {
    OAUTH_URL: "https://ngw.devices.sberbank.ru:9443/api/v2/oauth",
    DEFAULT_BASE_URL: "https://api.giga.chat",
    LEGACY_BASE_URL: "https://gigachat.devices.sberbank.ru/api",
    DEFAULT_SCOPE: "GIGACHAT_API_PERS",
    DEFAULT_MODEL: "GigaChat",
    DEFAULT_DAILY_LIMIT: 3000,
    DEFAULT_MONTHLY_LIMIT: 60000,
    LEGACY_SHUTDOWN_DATE: "2026-12-25"
  },

  // Подготовка v2.2.0 Cloud Bridge (все флаги безопасны и выключены по умолчанию!)
  CLOUD_BRIDGE_DEFAULTS: {
    GIGA_TRANSPORT: "direct",
    GIGA_ROUTING_MODE: "auto",
    GIGA_RELAY_ENABLED: "false",
    GIGA_RELAY_URL: "",
    GIGA_RELAY_SECRET: "",
    GIGA_MAX_CONCURRENT_REQUESTS: "1",
    GIGA_PACKAGES_ENABLED: "false",
    GIGA_FREEMIUM_PROFILE_ENABLED: "false",
    GIGA_AUTOMATIC_ARENA_FALLBACK: "false",
    GIGA_MODEL_DISCOVERY_ENABLED: "true",
    GIGA_BALANCE_CACHE_SECONDS: "300",
    GIGA_TLS_ERROR_CACHE_SECONDS: "600",
    TELEGRAM_TRANSPORT: "polling",
    CLOUD_DIAGNOSTICS_ENABLED: "false"
  },

  ARENA: {
    DEFAULT_URL: "https://api.arena.ai/v1/chat/completions",
    DEFAULT_BASE_URL: "https://api.arena.ai/v1",
    DEFAULT_DAILY_LIMIT: 10000,
    DEFAULT_MONTHLY_LIMIT: 200000,
    SUGGESTED_CODE_MODEL: "gpt-6.3-astra-medium",
    SUGGESTED_STUDY_MODEL: "gpt-6.1-terra-low",
    SUGGESTED_CHAT_MODEL: "arena-auto"
  },

  OUTPUT_LIMITS: {
    chat: 450,
    study: 1200,
    code: 2000,
    router: 120,
    planner: 600
  },

  ECONOMY_OUTPUT_LIMITS: {
    chat: 250,
    study: 700,
    code: 1200,
    router: 90,
    planner: 400
  },

  TIMING: {
    LINK_TTL_MS: 15 * 60 * 1000,
    PENDING_TTL_MS: 10 * 60 * 1000,
    POLL_BUDGET_MS: 45 * 1000,
    QUEUE_BUDGET_MS: 90 * 1000,
    DEFAULT_RETENTION_DAYS: 30,
    MAX_MESSAGE_LENGTH: 3500,
    TELEGRAM_CHUNK_SIZE: 3900,
    LONG_CODE_THRESHOLD: 2400
  },

  PROMPTS: {
    chat:
      "Ты персональный помощник AI Hub. Отвечай по-русски, кратко и по делу. " +
      "Никогда не утверждай, что изменил календарь, запустил код или выполнил внешнее действие.",

    study:
      "Ты преподаватель и репетитор. Помогай с домашними заданиями по математике, физике, " +
      "химии, биологии, русскому языку и другим предметам. Отвечай по-русски: показывай формулы, " +
      "пошаговое решение, краткую проверку и итоговый ответ.",

    code:
      "Ты senior-программист. Пиши чистый рабочий код и краткую инструкцию по запуску. " +
      "Отвечай по-русски. Не утверждай, что код уже запущен или протестирован на компьютере пользователя.",

    router:
      "Классифицируй сообщение пользователя и верни ТОЛЬКО JSON без пояснений: " +
      '{"category":"calendar|code|study|chat|continue|forward|unknown","confidence":0.0}. ' +
      "Выбирай calendar для расписания и событий, code для программирования, " +
      "study для учёбы и домашки, chat для обычного общения.",

    calendarPlanner:
      "Ты планировщик Google Календаря. Верни ТОЛЬКО валидный JSON вида: " +
      '{"actions":[{"action":"move|create|update|delete|list","calendar":"Биология|Русский|Химия|Учёба|PROGEMS88",' +
      '"query":"подстрока названия","sourceDate":"YYYY-MM-DD","targetDate":"YYYY-MM-DD",' +
      '"startTime":"HH:MM","endTime":"HH:MM","durationMinutes":60,"title":"название",' +
      '"keepDuration":true,"scope":"single|series","overrideProtected":false}],"summary":"краткий план"} ' +
      "Правила: не трогай тренировки и подготовку ко сну без явного указания пользователя; " +
      "не меняй всю серию без явного указания; сохраняй продолжительность при переносе; " +
      "не выдумывай ID событий."
  },

  SECRET_KEYS: [
    "BOT_TOKEN",
    "GIGA_AUTH",
    "ARENA_KEY",
    "LINK_CODE"
  ]
};

const AIHubConfig = {
  props() {
    return PropertiesService.getScriptProperties();
  },

  cache() {
    return CacheService.getScriptCache();
  },

  get(key, fallback = "") {
    const value = this.props().getProperty(key);
    return value === null || value === "" ? fallback : value;
  },

  set(key, value) {
    this.props().setProperty(key, String(value));
  },

  setMany(map) {
    const clean = {};
    Object.keys(map).forEach(k => {
      if (map[k] !== undefined && map[k] !== null) {
        clean[k] = String(map[k]);
      }
    });
    if (Object.keys(clean).length) {
      this.props().setProperties(clean, false);
    }
  },

  del(key) {
    this.props().deleteProperty(key);
  },

  getBool(key, fallback = false) {
    const raw = this.props().getProperty(key);
    if (raw === null || raw === "") return Boolean(fallback);
    return String(raw).toLowerCase() === "true";
  },

  getNum(key, fallback = 0) {
    const raw = this.props().getProperty(key);
    if (raw === null || raw === "") return Number(fallback);
    const n = Number(raw);
    return Number.isFinite(n) ? n : Number(fallback);
  },

  getJson(key, fallback = null) {
    const raw = this.get(key, "");
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  },

  setJson(key, value) {
    this.set(key, JSON.stringify(value));
  },

  inc(key, amount = 1) {
    const next = this.getNum(key, 0) + Number(amount);
    this.set(key, next);
    return next;
  },

  timezone() {
    return this.get("TIMEZONE", AIHUB_APP.DEFAULT_TZ);
  },

  provider() {
    const p = this.get("PROVIDER", "giga");
    return p === "arena" ? "arena" : "giga";
  },

  providerLabel(p) {
    const cur = p || this.provider();
    return cur === "arena" ? "🔵 Arena API" : "🟢 GigaChat";
  },

  mode() {
    const m = this.get("MODE", "auto");
    const allowed = ["auto", "calendar", "code", "study", "chat"];
    return allowed.indexOf(m) >= 0 ? m : "auto";
  },

  economyMode() {
    return this.getBool("ECONOMY_MODE", false);
  },

  calendarWriteEnabled() {
    return this.getBool("CALENDAR_WRITE", false);
  },

  confirmChanges() {
    return this.getBool("CONFIRM_CHANGES", true);
  },

  autoRouteEnabled() {
    return this.getBool("AUTO_ROUTE", true);
  },

  historyEnabled() {
    return this.getBool("HISTORY_ENABLED", false);
  },

  dailyDigestEnabled() {
    return this.getBool("DAILY_DIGEST_ENABLED", false);
  },

  retentionDays() {
    const days = this.getNum("HISTORY_RETENTION_DAYS", AIHUB_APP.TIMING.DEFAULT_RETENTION_DAYS);
    return Math.max(1, Math.min(365, Math.floor(days)));
  },

  outputLimit(category) {
    const table = this.economyMode()
      ? AIHUB_APP.ECONOMY_OUTPUT_LIMITS
      : AIHUB_APP.OUTPUT_LIMITS;
    return table[category] || table.chat;
  },

  protectedKeywords() {
    const custom = this.getJson("PROTECTED_KEYWORDS", null);
    if (Array.isArray(custom) && custom.length) {
      return custom.map(x => String(x)).filter(Boolean);
    }
    return AIHUB_APP.PROTECTED_KEYWORDS.slice();
  },

  hasSecret(key) {
    return Boolean(this.get(key, "").trim());
  },

  /**
   * Экспорт конфигурации БЕЗ каких-либо секретов и персональной истории.
   */
  exportSafe() {
    return {
      app: AIHUB_APP.NAME,
      version: AIHUB_APP.VERSION,
      exportedAt: new Date().toISOString(),
      timezone: this.timezone(),
      ownerBinding: AIHUB_APP.OWNER_BINDING,
      provider: this.provider(),
      mode: this.mode(),
      autoRoute: this.autoRouteEnabled(),
      economyMode: this.economyMode(),
      calendarWrite: this.calendarWriteEnabled(),
      confirmChanges: this.confirmChanges(),
      historyEnabled: this.historyEnabled(),
      historyRetentionDays: this.retentionDays(),
      dailyDigestEnabled: this.dailyDigestEnabled(),
      dailyDigestHour: this.getNum("DAILY_DIGEST_HOUR", 8),
      gigaBaseUrl: this.get("GIGA_BASE_URL", AIHUB_APP.GIGA.DEFAULT_BASE_URL),
      gigaScope: this.get("GIGA_SCOPE", AIHUB_APP.GIGA.DEFAULT_SCOPE),
      gigaModel: this.get("GIGA_MODEL", AIHUB_APP.GIGA.DEFAULT_MODEL),
      gigaDailyLimit: this.getNum("GIGA_DAILY_LIMIT", AIHUB_APP.GIGA.DEFAULT_DAILY_LIMIT),
      gigaMonthlyLimit: this.getNum("GIGA_MONTHLY_LIMIT", AIHUB_APP.GIGA.DEFAULT_MONTHLY_LIMIT),
      arenaEnabled: this.getBool("ARENA_ENABLED", false),
      arenaUrl: this.get("ARENA_URL", AIHUB_APP.ARENA.DEFAULT_URL),
      arenaCodeModel: this.get("ARENA_CODE_MODEL", ""),
      arenaStudyModel: this.get("ARENA_STUDY_MODEL", ""),
      arenaChatModel: this.get("ARENA_CHAT_MODEL", ""),
      arenaTokenParam: this.get("ARENA_TOKEN_PARAM", "max_tokens"),
      arenaDailyLimit: this.getNum("ARENA_DAILY_LIMIT", AIHUB_APP.ARENA.DEFAULT_DAILY_LIMIT),
      arenaMonthlyLimit: this.getNum("ARENA_MONTHLY_LIMIT", AIHUB_APP.ARENA.DEFAULT_MONTHLY_LIMIT),
      arenaInputPricePer1M: this.get("ARENA_INPUT_PRICE_PER_1M", ""),
      arenaOutputPricePer1M: this.get("ARENA_OUTPUT_PRICE_PER_1M", ""),
      financeBlockUnknownPricing: this.getBool("BLOCK_UNKNOWN_PRICING", true),
      financeNotifyExpenses: this.getBool("NOTIFY_EXPENSES", true),
      financeDailySpendLimit: this.get("ARENA_DAILY_SPEND_LIMIT", ""),
      financeMonthlySpendLimit: this.get("ARENA_MONTHLY_SPEND_LIMIT", ""),
      financeMaxRequestCost: this.get("ARENA_MAX_REQUEST_COST", ""),
      financeMinBalance: this.get("ARENA_MIN_BALANCE", ""),
      miniAppEnabled: this.getBool("MINI_APP_ENABLED", false),
      miniAppMode: this.get("MINI_APP_MODE", "keyboard"),
      selectedCalendars: (this.getJson("CALENDARS", []) || []).map(c => ({
        name: c.name
      })),
      secretsConfigured: {
        botToken: this.hasSecret("BOT_TOKEN"),
        gigaAuth: this.hasSecret("GIGA_AUTH"),
        arenaKey: this.hasSecret("ARENA_KEY"),
        ownerLinked: this.hasSecret("OWNER_ID")
      }
    };
  },

  /**
   * Полный сброс пользовательских настроек и секретов (используется только по явному запросу).
   */
  resetAll(keepSecrets = false) {
    const all = this.props().getProperties();
    Object.keys(all).forEach(key => {
      if (keepSecrets && AIHUB_APP.SECRET_KEYS.indexOf(key) >= 0) return;
      this.props().deleteProperty(key);
    });
    const c = this.cache();
    c.removeAll(["GIGA_ACCESS", "GIGA_ACCESS_FP", "ARENA_MODELS_CACHE", "TG_SEEN_UPDATES"]);
  }
};
