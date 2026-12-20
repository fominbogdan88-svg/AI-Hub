/**
 * AI Hub — меню Google Таблицы и серверные API для Setup.html / Dashboard.html.
 * БЕЗОПАСНОСТЬ: ни одна функция этого модуля НЕ возвращает сохранённые API-ключи
 * или токены обратно в браузер!
 */

function onOpen() {
  try {
    if (typeof SpreadsheetApp === "undefined") return;
    const ui = SpreadsheetApp.getUi();
    if (!ui) return;
    ui.createMenu("◈ AI Hub")
      .addItem("Настроить приложение", "openSetup")
      .addItem("Открыть панель управления", "openDashboard")
      .addSeparator()
      .addItem("💰 Финансы и баланс", "openFinanceDashboard")
      .addItem("🔧 Проверить подключения", "openFinanceDiagnostics")
      .addItem("🛠 Обновить финансовую базу", "initializeFinanceEngine")
      .addSeparator()
      .addItem("Установить Telegram-бота", "install")
      .addItem("Перезапустить", "restartBot")
      .addItem("Остановить", "stopBot")
      .addSeparator()
      .addItem("Экспортировать настройки без секретов", "menuExportSettings")
      .addItem("Сбросить настройки", "menuResetSettings")
      .addToUi();
  } catch (e) {
    // В standalone-скрипте без привязанной таблицы getUi() недоступен
  }
}

function openSetup() {
  try {
    const html = (typeof AIHUB_EMBEDDED_HTML !== "undefined" && AIHUB_EMBEDDED_HTML && AIHUB_EMBEDDED_HTML.setup)
      ? HtmlService.createHtmlOutput(AIHUB_EMBEDDED_HTML.setup)
      : HtmlService.createHtmlOutputFromFile("Setup");
    html
      .setWidth(560)
      .setHeight(720)
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
    SpreadsheetApp.getUi().showModalDialog(html, "◈ AI Hub — Мастер настройки");
  } catch (e) {
    console.log("Для графического мастера добавьте Setup.html в проект Apps Script привязанной Google Таблицы или используйте dist/AI-Hub-Standalone.gs.");
  }
}

function openDashboard(initialTab) {
  try {
    let rawHtml = (typeof AIHUB_EMBEDDED_HTML !== "undefined" && AIHUB_EMBEDDED_HTML && AIHUB_EMBEDDED_HTML.dashboard)
      ? AIHUB_EMBEDDED_HTML.dashboard
      : HtmlService.createHtmlOutputFromFile("Dashboard").getContent();
    if (initialTab === "finance") {
      rawHtml = rawHtml.replace('data-initial-tab="overview"', 'data-initial-tab="finance"');
    }
    const html = HtmlService.createHtmlOutput(rawHtml)
      .setWidth(920)
      .setHeight(720)
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
    SpreadsheetApp.getUi().showModalDialog(html, initialTab === "finance" ? "◈ AI Hub — Финансы и баланс" : "◈ AI Hub — Панель управления");
  } catch (e) {
    console.log("Для панели управления добавьте Dashboard.html в проект Apps Script привязанной Google Таблицы или используйте dist/AI-Hub-Standalone.gs.");
  }
}

function openFinanceDashboard() {
  return openDashboard("finance");
}

function menuRunDiagnostics() {
  const report = AIHubDashboard.diagnostics();
  const text = JSON.stringify(report, null, 2);
  console.log(text);
  try {
    SpreadsheetApp.getUi().alert("Диагностика AI Hub", formatDiagnosticsText(report), SpreadsheetApp.getUi().ButtonSet.OK);
  } catch (e) {
    // ignore outside UI
  }
}

function menuExportSettings() {
  const json = JSON.stringify(AIHubConfig.exportSafe(), null, 2);
  console.log(json);
  try {
    const ui = SpreadsheetApp.getUi();
    ui.alert("Экспорт настроек (без секретов)", json.slice(0, 3500), ui.ButtonSet.OK);
  } catch (e) {
    // ignore outside UI
  }
}

function menuResetSettings() {
  try {
    const ui = SpreadsheetApp.getUi();
    const res = ui.alert(
      "Сброс настроек AI Hub",
      "Удалить все настройки, историю и ключи из Script Properties? Это действие необратимо.",
      ui.ButtonSet.YES_NO
    );
    if (res !== ui.Button.YES) return;
    stopBot();
    AIHubConfig.resetAll(false);
    ui.alert("Настройки AI Hub сброшены.");
  } catch (e) {
    console.log("Используйте AIHubConfig.resetAll() вручную для standalone-скрипта.");
  }
}

function formatDiagnosticsText(d) {
  const tgStatus = d.telegram.ok
    ? ("OK @" + d.telegram.username + (d.telegram.ownerLinked ? " (владелец привязан)" : " (ждёт привязки)"))
    : ("Ошибка: " + d.telegram.error);
  return [
    "Версия: " + d.version,
    "Telegram: " + tgStatus,
    "GigaChat: " + (d.gigachat.ok ? "OK" : d.gigachat.error),
    "Arena API: " + d.arena.status,
    "Календарей подключено: " + d.calendars.count,
    "Calendar API v3: " + (d.calendars.advancedApi ? "включён" : "не включён (повторения защищены)"),
    "Часовой пояс: " + d.timezone
  ].join("\n");
}

const AIHubDashboard = {
  /**
   * Возвращает состояние для Setup.html / Dashboard.html БЕЗ секретов!
   */
  getState() {
    const stats = AIHubStats.snapshot();
    const calendars = AIHubCalendar.selectedCalendars();
    const activeModel = AIHubConfig.provider() === "arena"
      ? (AIHubArena.modelFor("chat") || AIHubArena.modelFor("code") || "не задана")
      : AIHubGigaChat.model();

    return {
      version: AIHUB_APP.VERSION,
      timezone: AIHubConfig.timezone(),
      provider: AIHubConfig.provider(),
      mode: AIHubConfig.mode(),
      activeModel: activeModel,
      autoRoute: AIHubConfig.autoRouteEnabled(),
      economyMode: AIHubConfig.economyMode(),
      calendarWrite: AIHubConfig.calendarWriteEnabled(),
      confirmChanges: AIHubConfig.confirmChanges(),
      historyEnabled: AIHubConfig.historyEnabled(),
      dailyDigestEnabled: AIHubConfig.dailyDigestEnabled(),
      dailyDigestHour: AIHubConfig.getNum("DAILY_DIGEST_HOUR", 8),
      arenaEnabled: AIHubArena.isEnabled(),
      arenaReady: AIHubArena.isReady(),
      arenaUrl: AIHubConfig.get("ARENA_URL", AIHUB_APP.ARENA.DEFAULT_URL),
      arenaCodeModel: AIHubConfig.get("ARENA_CODE_MODEL", AIHUB_APP.ARENA.SUGGESTED_CODE_MODEL),
      arenaStudyModel: AIHubConfig.get("ARENA_STUDY_MODEL", AIHUB_APP.ARENA.SUGGESTED_STUDY_MODEL),
      arenaChatModel: AIHubConfig.get("ARENA_CHAT_MODEL", AIHUB_APP.ARENA.SUGGESTED_CHAT_MODEL),
      arenaDailyLimit: AIHubStats.dailyLimit("arena"),
      arenaMonthlyLimit: AIHubStats.monthlyLimit("arena"),
      arenaInputPricePer1M: AIHubConfig.get("ARENA_INPUT_PRICE_PER_1M", ""),
      arenaOutputPricePer1M: AIHubConfig.get("ARENA_OUTPUT_PRICE_PER_1M", ""),
      gigaBaseUrl: AIHubConfig.get("GIGA_BASE_URL", AIHUB_APP.GIGA.DEFAULT_BASE_URL),
      gigaModel: AIHubGigaChat.model(),
      gigaScope: AIHubGigaChat.scope(),
      gigaDailyLimit: AIHubStats.dailyLimit("giga"),
      gigaMonthlyLimit: AIHubStats.monthlyLimit("giga"),
      botUsername: AIHubConfig.get("TG_BOT_USERNAME", ""),
      secretsConfigured: {
        botToken: AIHubConfig.hasSecret("BOT_TOKEN"),
        gigaAuth: AIHubConfig.hasSecret("GIGA_AUTH"),
        arenaKey: AIHubConfig.hasSecret("ARENA_KEY"),
        ownerLinked: AIHubConfig.hasSecret("OWNER_ID")
      },
      calendars: calendars.map(c => ({ id: c.id, name: c.name })),
      advancedCalendarApi: AIHubCalendar.hasAdvancedApi(),
      sheetConnected: AIHubStorage.isSheetAvailable(),
      cloudSafety: typeof AIHubCloudSafety !== "undefined" ? AIHubCloudSafety.status() : null,
      stats: stats,
      lastPollAt: AIHubConfig.get("LAST_POLL_AT", ""),
      lastSyncAt: AIHubConfig.get("LAST_SYNC_AT", ""),
      recentLogs: AIHubStorage.recentLogs(10),
      queueCount: AIHubTasks.listQueue().filter(j => j.status === "queued").length,
      triggersActive: AIHubInstaller.countTrigger("pollTelegram") > 0
    };
  },

  diagnostics() {
    const tg = AIHubConfig.hasSecret("BOT_TOKEN")
      ? Object.assign(AIHubTelegram.testConnection(), {
          ownerLinked: AIHubConfig.hasSecret("OWNER_ID")
        })
      : { ok: false, error: "BOT_TOKEN не указан", ownerLinked: AIHubConfig.hasSecret("OWNER_ID") };

    const giga = AIHubConfig.hasSecret("GIGA_AUTH")
      ? AIHubGigaChat.testConnection()
      : { ok: false, error: "GIGA_AUTH не указан (локальные функции работают)" };

    let arena = { ok: false, status: "отключена" };
    if (AIHubArena.isEnabled() && AIHubConfig.hasSecret("ARENA_KEY")) {
      const check = AIHubArena.testConnection();
      arena = { ok: check.ok, status: check.ok ? ("OK (" + check.models.length + " моделей)") : check.error };
    } else if (AIHubArena.isEnabled()) {
      arena = { ok: false, status: "включена, но ключ не указан" };
    }

    return {
      version: AIHUB_APP.VERSION,
      timezone: AIHubConfig.timezone(),
      telegram: tg,
      gigachat: giga,
      arena: arena,
      calendars: {
        count: AIHubCalendar.selectedCalendars().length,
        names: AIHubCalendar.selectedCalendars().map(c => c.name),
        advancedApi: AIHubCalendar.hasAdvancedApi()
      },
      triggersActive: AIHubInstaller.countTrigger("pollTelegram") > 0,
      checkedAt: new Date().toISOString()
    };
  },

  /**
   * Сохраняет настройки из Setup.html. Пустые поля секретов НЕ перезаписывают уже сохранённые.
   */
  saveSetup(payload) {
    if (!payload || typeof payload !== "object") {
      return { ok: false, error: "Некорректные данные формы." };
    }

    if (payload.timezone) {
      if (!AIHubSecurity.isValidTimeZone(payload.timezone)) {
        return { ok: false, error: "Некорректный часовой пояс." };
      }
      AIHubConfig.set("TIMEZONE", String(payload.timezone).trim());
    }

    if (payload.botToken && String(payload.botToken).trim()) {
      const tok = String(payload.botToken).trim();
      if (!AIHubSecurity.isValidBotTokenFormat(tok)) {
        return { ok: false, error: "Неверный формат токена Telegram." };
      }
      AIHubConfig.set("BOT_TOKEN", tok);
    }

    if (payload.gigaAuth && String(payload.gigaAuth).trim()) {
      const key = String(payload.gigaAuth).replace(/^Basic\s+/i, "").trim();
      AIHubConfig.set("GIGA_AUTH", key);
      AIHubGigaChat.clearTokenCache();
    }

    if (payload.gigaBaseUrl) {
      const check = AIHubSecurity.validateGigaBaseUrl(payload.gigaBaseUrl);
      if (!check.ok) return { ok: false, error: check.error };
      AIHubConfig.set("GIGA_BASE_URL", check.url);
    }

    if (payload.gigaModel) {
      AIHubConfig.set("GIGA_MODEL", String(payload.gigaModel).trim().slice(0, 80));
    }

    if (payload.gigaScope) {
      AIHubConfig.set("GIGA_SCOPE", String(payload.gigaScope).trim());
      AIHubGigaChat.clearTokenCache();
    }

    if (payload.arenaKey && String(payload.arenaKey).trim()) {
      AIHubConfig.set("ARENA_KEY", String(payload.arenaKey).trim());
      AIHubConfig.cache().remove(AIHubArena.MODELS_CACHE_KEY);
    }

    if (payload.arenaUrl) {
      const aCheck = AIHubSecurity.validateArenaUrl(payload.arenaUrl);
      if (!aCheck.ok) return { ok: false, error: aCheck.error };
      AIHubConfig.set("ARENA_URL", aCheck.url);
    }

    const numFields = [
      ["gigaDailyLimit", "GIGA_DAILY_LIMIT", 100, 10000000],
      ["gigaMonthlyLimit", "GIGA_MONTHLY_LIMIT", 100, 100000000],
      ["arenaDailyLimit", "ARENA_DAILY_LIMIT", 100, 10000000],
      ["arenaMonthlyLimit", "ARENA_MONTHLY_LIMIT", 100, 100000000]
    ];
    numFields.forEach(f => {
      if (payload[f[0]] !== undefined && payload[f[0]] !== "") {
        const n = Number(payload[f[0]]);
        if (Number.isFinite(n) && n >= f[2] && n <= f[3]) {
          AIHubConfig.set(f[1], Math.floor(n));
        }
      }
    });

    if (payload.arenaCodeModel !== undefined) {
      AIHubConfig.set("ARENA_CODE_MODEL", String(payload.arenaCodeModel).trim().slice(0, 100));
    }
    if (payload.arenaStudyModel !== undefined) {
      AIHubConfig.set("ARENA_STUDY_MODEL", String(payload.arenaStudyModel).trim().slice(0, 100));
    }
    if (payload.arenaChatModel !== undefined) {
      AIHubConfig.set("ARENA_CHAT_MODEL", String(payload.arenaChatModel).trim().slice(0, 100));
    }

    const boolFields = [
      ["arenaEnabled", "ARENA_ENABLED"],
      ["calendarWrite", "CALENDAR_WRITE"],
      ["confirmChanges", "CONFIRM_CHANGES"],
      ["historyEnabled", "HISTORY_ENABLED"],
      ["autoRoute", "AUTO_ROUTE"],
      ["economyMode", "ECONOMY_MODE"],
      ["dailyDigestEnabled", "DAILY_DIGEST_ENABLED"]
    ];
    boolFields.forEach(f => {
      if (typeof payload[f[0]] === "boolean") {
        AIHubConfig.set(f[1], payload[f[0]]);
      }
    });

    if (Array.isArray(payload.calendarIds) && payload.calendarIds.length) {
      AIHubCalendar.saveSelectedCalendarsByIds(payload.calendarIds);
    }

    if (payload.arenaEnabled === false && AIHubConfig.provider() === "arena") {
      AIHubConfig.set("PROVIDER", "giga");
    }

    AIHubStorage.logAction("setup_save", "Настройки сохранены через мастер.", "ok");
    return { ok: true, state: this.getState() };
  },

  toggleSetting(key, value) {
    const allowed = {
      provider: () => {
        if (value === "arena" && !AIHubArena.isReady()) {
          return { ok: false, error: "Arena API ещё не настроена или отключена." };
        }
        AIHubConfig.set("PROVIDER", value === "arena" ? "arena" : "giga");
        return { ok: true };
      },
      calendarWrite: () => {
        AIHubConfig.set("CALENDAR_WRITE", Boolean(value));
        return { ok: true };
      },
      autoRoute: () => {
        AIHubConfig.set("AUTO_ROUTE", Boolean(value));
        return { ok: true };
      },
      economyMode: () => {
        AIHubConfig.set("ECONOMY_MODE", Boolean(value));
        return { ok: true };
      },
      dailyDigestEnabled: () => {
        AIHubConfig.set("DAILY_DIGEST_ENABLED", Boolean(value));
        AIHubInstaller.syncTriggers();
        return { ok: true };
      },
      historyEnabled: () => {
        AIHubConfig.set("HISTORY_ENABLED", Boolean(value));
        return { ok: true };
      },
      confirmChanges: () => {
        // В текущей версии подтверждение изменений календаря всегда обязательно в целях безопасности
        AIHubConfig.set("CONFIRM_CHANGES", true);
        return { ok: true };
      }
    };
    if (!allowed[key]) {
      return { ok: false, error: "Недопустимый переключатель." };
    }
    const res = allowed[key]();
    if (!res.ok) return res;
    AIHubStorage.logAction("toggle", key + " -> " + String(value), "ok");
    return { ok: true, state: this.getState() };
  },

  /**
   * Автоматически ищет и подключает стандартные календари (Биология, Русский, Учёба, Химия).
   */
  connectDefaultCalendars() {
    try {
      const res = AIHubCalendar.autoConnectDefaults();
      const available = AIHubCalendar.listAvailableCalendars();
      AIHubStorage.logAction(
        "calendar_connect",
        "Подключено стандартных календарей: " + res.selected.length,
        res.selected.length ? "ok" : "warn"
      );
      return {
        ok: true,
        selected: res.selected,
        report: res.report,
        available: available,
        state: this.getState()
      };
    } catch (e) {
      return { ok: false, error: AIHubSecurity.sanitizeError(e) };
    }
  },

  /**
   * Генерирует одноразовую Deep Link ссылку для привязки владельца в Telegram.
   * Существующий webhook не перезаписывается.
   */
  createTelegramLink(tokenOverride) {
    if (AIHubConfig.hasSecret("OWNER_ID")) {
      return {
        ok: true,
        alreadyLinked: true,
        username: AIHubConfig.get("TG_BOT_USERNAME", ""),
        deepLink: null,
        deepLinkCommand: null,
        linkCommand: null,
        state: this.getState()
      };
    }

    const candidate = tokenOverride ? String(tokenOverride).trim() : "";
    const hasSaved = AIHubConfig.hasSecret("BOT_TOKEN");
    if (!candidate && !hasSaved) {
      return { ok: false, error: "Сначала введите BOT_TOKEN и проверьте подключение Telegram." };
    }

    const check = AIHubTelegram.testConnection(candidate || undefined);
    if (!check.ok) {
      return { ok: false, error: check.error };
    }
    if (check.hasWebhook) {
      return { ok: false, error: check.webhookWarning };
    }

    if (candidate) {
      AIHubConfig.set("BOT_TOKEN", candidate);
    }
    if (check.username) {
      AIHubConfig.set("TG_BOT_USERNAME", check.username);
    }

    const link = AIHubSecurity.createLinkCode(check.username);
    AIHubStorage.logAction("owner_link_code", "Сгенерирована одноразовая Deep Link ссылка.", "ok");
    return {
      ok: true,
      alreadyLinked: false,
      username: check.username || "",
      deepLink: link.deepLink,
      deepLinkCommand: link.deepLinkCommand,
      linkCommand: link.linkCommand,
      expiresAt: link.expiresAt,
      triggersActive: AIHubInstaller.countTrigger("pollTelegram") > 0,
      state: this.getState()
    };
  }
};

// Глобальные RPC-обёртки для google.script.run в Setup.html и Dashboard.html
function setup_getState() { return AIHubDashboard.getState(); }
function setup_testTelegram(token) { return AIHubTelegram.testConnection(token); }
function setup_createTelegramLink(token) { return AIHubDashboard.createTelegramLink(token); }
function setup_testGigaChat(authKey) { return AIHubGigaChat.testConnection(authKey); }
function setup_testArena(apiKey, url) { return AIHubArena.testConnection(apiKey, url); }
function setup_connectCalendars() { return AIHubDashboard.connectDefaultCalendars(); }
function setup_listCalendars() { return AIHubCalendar.listAvailableCalendars(); }
function setup_saveAndInstall(payload) {
  const saved = AIHubDashboard.saveSetup(payload);
  if (!saved.ok) return saved;
  try {
    const inst = AIHubInstaller.install();
    return { ok: true, install: inst, state: AIHubDashboard.getState() };
  } catch (e) {
    return { ok: false, error: AIHubSecurity.sanitizeError(e) };
  }
}
function setup_diagnostics() { return AIHubDashboard.diagnostics(); }
function dash_getState() { return AIHubDashboard.getState(); }
function dash_toggle(key, value) { return AIHubDashboard.toggleSetting(key, value); }
function dash_diagnostics() { return AIHubDashboard.diagnostics(); }
function dash_exportSafe() { return AIHubConfig.exportSafe(); }
function dash_clearHistory() {
  AIHubMemory.clearAll();
  return { ok: true, state: AIHubDashboard.getState() };
}

// ── Финансовый модуль и скорость (v1.5.0, без возврата секретов) ──

function dash_getFinanceState() {
  var arenaSum = HubFinanceLedger.summary("arena");
  var gigaSum = HubFinanceLedger.summary("gigachat");
  return {
    arena: {
      configured: AIHubConfig.hasSecret("ARENA_KEY"),
      enabled: AIHubArena.isEnabled(),
      balance: arenaSum.balance,
      balanceFormatted: HubFinanceConfig.formatMoneyNano(arenaSum.balanceNano, arenaSum.currency || HubFinanceConfig.get("ARENA_CURRENCY")),
      currency: arenaSum.currency || HubFinanceConfig.get("ARENA_CURRENCY") || "USD",
      syncedAt: arenaSum.syncedAt,
      bonusExpiresAt: arenaSum.bonusExpiresAt || "",
      knownSpentFormatted: arenaSum.pricedRequests > 0 ? HubFinanceConfig.formatMoneyNano(arenaSum.knownSpentNano, arenaSum.currency) : "Нет данных",
      requests: arenaSum.requests,
      unknownCosts: arenaSum.unknownCosts,
      forecast: arenaSum.forecast,
      dailySpendLimit: HubFinanceConfig.get("ARENA_DAILY_SPEND_LIMIT") || "",
      monthlySpendLimit: HubFinanceConfig.get("ARENA_MONTHLY_SPEND_LIMIT") || "",
      maxRequestCost: HubFinanceConfig.get("ARENA_MAX_REQUEST_COST") || "",
      minBalance: HubFinanceConfig.get("ARENA_MIN_BALANCE") || "",
      initialized: arenaSum.initialized
    },
    giga: {
      configured: AIHubConfig.hasSecret("GIGA_AUTH"),
      scope: HubFinanceConfig.get("GIGA_SCOPE"),
      apiBase: HubFinanceConfig.get("GIGA_API_BASE"),
      balanceVerified: HubFinanceConfig.bool("GIGA_BALANCE_ENDPOINT_VERIFIED"),
      dailyUsed: AIHubStats.usedToday("giga"),
      dailyLimit: AIHubStats.dailyLimit("giga"),
      monthlyUsed: AIHubStats.usedMonth("giga"),
      monthlyLimit: AIHubStats.monthlyLimit("giga"),
      initialized: gigaSum.initialized
    },
    safety: {
      blockUnknownPricing: HubFinanceConfig.bool("BLOCK_UNKNOWN_PRICING"),
      noAutoSwitch: true,
      notifyExpenses: HubFinanceConfig.bool("NOTIFY_EXPENSES"),
      alert50: HubFinanceConfig.bool("ALERT_50"),
      alert75: HubFinanceConfig.bool("ALERT_75"),
      alert90: HubFinanceConfig.bool("ALERT_90")
    },
    prices: HubFinancePricing.listPrices(),
    speed: AIHubPerf.summary()
  };
}

function dash_saveFinanceSettings(payload) {
  if (!payload || typeof payload !== "object" || payload.confirmed !== true) {
    return { ok: false, error: "Требуется явное подтверждение изменения финансовых настроек." };
  }

  var numKeys = [
    ["dailySpendLimit", "ARENA_DAILY_SPEND_LIMIT"],
    ["monthlySpendLimit", "ARENA_MONTHLY_SPEND_LIMIT"],
    ["maxRequestCost", "ARENA_MAX_REQUEST_COST"],
    ["minBalance", "ARENA_MIN_BALANCE"]
  ];
  for (var i = 0; i < numKeys.length; i++) {
    var field = numKeys[i][0];
    var prop = numKeys[i][1];
    if (payload[field] !== undefined) {
      var raw = String(payload[field]).trim();
      if (raw === "") {
        HubFinanceConfig.set(prop, "");
      } else {
        var n = Number(raw.replace(",", "."));
        if (!Number.isFinite(n) || n < 0) {
          return { ok: false, error: "Некорректное числовое значение для поля " + field + "." };
        }
        HubFinanceConfig.set(prop, n);
      }
    }
  }

  if (payload.currency !== undefined) {
    var cur = String(payload.currency || "USD").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
    if (cur) HubFinanceConfig.set("ARENA_CURRENCY", cur);
  }
  if (payload.bonusExpiresAt !== undefined) {
    HubFinanceConfig.set("ARENA_BONUS_EXPIRES", String(payload.bonusExpiresAt || "").trim().slice(0, 32));
  }

  var boolKeys = [
    ["blockUnknownPricing", "BLOCK_UNKNOWN_PRICING"],
    ["notifyExpenses", "NOTIFY_EXPENSES"],
    ["alert50", "ALERT_50"],
    ["alert75", "ALERT_75"],
    ["alert90", "ALERT_90"]
  ];
  boolKeys.forEach(function (pair) {
    if (typeof payload[pair[0]] === "boolean") {
      HubFinanceConfig.set(pair[1], pair[0] === "noAutoSwitch" ? false : payload[pair[0]]);
    }
  });

  HubFinanceLedger.invalidateSummary("arena");
  HubFinanceLedger.invalidateSummary("gigachat");
  AIHubStorage.logAction("finance_settings", "Финансовые настройки обновлены владельцем.", "ok");
  return { ok: true, finance: dash_getFinanceState() };
}

function dash_syncBalance(provider, amount, currency, bonusExpiresAt, confirmed) {
  if (confirmed !== true) {
    return { ok: false, error: "Подтвердите ручную синхронизацию баланса." };
  }
  try {
    var res = HubFinanceLedger.setBalance(provider, amount, currency, bonusExpiresAt);
    AIHubStorage.logAction("finance_sync", "Баланс " + provider + " синхронизирован вручную (" + res.currency + ").", "ok");
    return { ok: true, result: res, finance: dash_getFinanceState() };
  } catch (e) {
    return { ok: false, error: AIHubSecurity.sanitizeError(e) };
  }
}

function dash_saveModelPrice(provider, model, input, output, cachedInput, currency, source) {
  try {
    var rec = HubFinancePricing.savePrice(provider, model, {
      input: input,
      output: output,
      cachedInput: (cachedInput === "" || cachedInput === undefined) ? null : cachedInput,
      currency: currency || "USD",
      source: source || "manual"
    });
    AIHubStorage.logAction("finance_price", "Сохранён тариф " + rec.provider + ":" + rec.model, "ok");
    return { ok: true, record: rec, finance: dash_getFinanceState() };
  } catch (e) {
    return { ok: false, error: AIHubSecurity.sanitizeError(e) };
  }
}

function dash_deleteModelPrice(provider, model) {
  HubFinancePricing.deletePrice(provider, model);
  AIHubStorage.logAction("finance_price_del", "Удалён тариф " + provider + ":" + model, "ok");
  return { ok: true, finance: dash_getFinanceState() };
}

function dash_checkGiga() {
  return { ok: true, report: HubProviderDiagnostics.checkGiga({ enforceCooldown: false }) };
}

function dash_checkArena() {
  return { ok: true, report: HubProviderDiagnostics.checkArena({ enforceCooldown: false }) };
}

function dash_fetchGigaBalance() {
  try {
    var bal = HubGigaConnection.getBalance();
    return { ok: true, balance: bal };
  } catch (e) {
    var code = AIHubSecurity.sanitizeError(e);
    return { ok: false, code: code, error: HubProviderDiagnostics.explain(code) };
  }
}

function dash_initFinanceLedger() {
  try {
    var res = HubFinanceLedger.initialize();
    return { ok: true, result: res, finance: dash_getFinanceState() };
  } catch (e) {
    return { ok: false, error: AIHubSecurity.sanitizeError(e) };
  }
}

function dash_syncArenaWallet(wallet, amount, currency, confirmed) {
  if (confirmed !== true) {
    return { ok: false, error: "Подтвердите ручную синхронизацию кошелька." };
  }
  try {
    var res = HubFinanceLedger.setWalletBalance(wallet, amount, currency);
    AIHubStorage.logAction("finance_wallet", "Кошелёк Arena (" + wallet + ") синхронизирован.", "ok");
    return { ok: true, result: res, wallets: HubFinanceLedger.walletsSummary() };
  } catch (e) {
    return { ok: false, error: AIHubSecurity.sanitizeError(e) };
  }
}

// ── Telegram Mini App (v2.0, только HTTPS и подтверждённый URL) ──

function dash_getMiniAppState() {
  return {
    miniApp: AIHubMiniApp.statusInfo(),
    wallets: HubFinanceLedger.walletsSummary()
  };
}

function dash_saveMiniAppSettings(payload) {
  if (!payload || typeof payload !== "object") {
    return { ok: false, error: "Некорректные данные." };
  }
  var url = String(payload.url || "").trim();
  if (url && !AIHubMiniApp.isValidHttpsUrl(url)) {
    return { ok: false, error: "Разрешён только валидный публичный HTTPS-адрес (HTTP и localhost запрещены)." };
  }
  if (payload.mode === "keyboard" || payload.mode === "backend") {
    AIHubConfig.set("MINI_APP_MODE", payload.mode);
  }
  if (url) {
    AIHubConfig.set("MINI_APP_URL", url);
    if (payload.approveUrl === true) {
      AIHubConfig.set("MINI_APP_APPROVED_URL", url);
    }
  }
  if (typeof payload.enabled === "boolean") {
    if (payload.enabled) {
      var info = AIHubMiniApp.statusInfo();
      if (!info.urlValidHttps || !info.urlApproved) {
        return { ok: false, error: "Чтобы включить Mini App, сначала укажите и подтвердите точный HTTPS URL." };
      }
    }
    AIHubConfig.set("MINI_APP_ENABLED", payload.enabled ? "true" : "false");
  }
  AIHubStorage.logAction("miniapp_settings", "Настройки Mini App обновлены.", "ok");
  return { ok: true, miniApp: AIHubMiniApp.statusInfo() };
}

function dash_checkMiniAppUrl(urlOverride) {
  var target = String(urlOverride || AIHubConfig.get("MINI_APP_URL", "")).trim();
  if (!AIHubMiniApp.isValidHttpsUrl(target)) {
    return { ok: false, error: "Неверный HTTPS-адрес приложения." };
  }
  try {
    var resp = UrlFetchApp.fetch(target, {
      method: "get",
      muteHttpExceptions: true,
      validateHttpsCertificates: true,
      followRedirects: true
    });
    var code = resp.getResponseCode();
    return { ok: code >= 200 && code < 400, status: code, url: target };
  } catch (e) {
    return { ok: false, error: "Не удалось открыть HTTPS-адрес приложения." };
  }
}

function dash_sendMiniAppKeyboard() {
  try {
    if (!AIHubConfig.hasSecret("OWNER_ID")) {
      return { ok: false, error: "Сначала привяжите владельца Telegram." };
    }
    AIHubTelegram.send("🚀 Клавиатура запуска AI Hub Mini App обновлена.", AIHubMiniApp.keyboard());
    return { ok: true };
  } catch (e) {
    return { ok: false, error: AIHubSecurity.sanitizeError(e) };
  }
}

function dash_disableMiniApp() {
  AIHubConfig.set("MINI_APP_ENABLED", "false");
  if (AIHubConfig.hasSecret("OWNER_ID")) {
    try {
      AIHubTelegram.send("⌨️ Mini App отключено. Возвращена обычная клавиатура AI Hub.", AIHubKeyboard.main());
    } catch (ignored) {
      // не критично
    }
  }
  AIHubStorage.logAction("miniapp_disable", "Mini App отключено, обычная клавиатура восстановлена.", "ok");
  return { ok: true, miniApp: AIHubMiniApp.statusInfo() };
}

function dash_getCloudSafetyState() {
  return AIHubCloudSafety.status();
}

function dash_cloudSetEnabled(enabled, allowedUntil, confirmed) {
  if (enabled === true && confirmed !== true) {
    return { ok: false, error: "Требуется подтверждение владельца." };
  }
  const res = AIHubCloudSafety.setEnabled(Boolean(enabled), {
    ownerConfirmed: confirmed === true,
    allowedUntil: allowedUntil || ""
  });
  if (res.ok) {
    AIHubStorage.logAction("cloud_safety_toggle", enabled ? "Защита GAS→Cloud разрешена владельцем." : "Обращения к облаку отключены.", "ok");
  }
  return Object.assign({}, res, { cloudSafety: AIHubCloudSafety.status() });
}

function dash_cloudUpdateLimits(dailyLimit, monthlyLimit, allowedUntil, confirmed, configId) {
  const res = AIHubCloudSafety.updateLimits(
    {
      dailyLimit: Number(dailyLimit),
      monthlyLimit: Number(monthlyLimit),
      allowedUntil: allowedUntil || ""
    },
    { ownerConfirmed: confirmed === true, configId: configId || "" }
  );
  return Object.assign({}, res, { cloudSafety: AIHubCloudSafety.status() });
}

function dash_cloudEmergencyStop() {
  const res = AIHubCloudSafety.emergencyStop();
  AIHubStorage.logAction("cloud_emergency_stop", "Аварийная остановка облака активирована.", "warn");
  return Object.assign({}, res, { cloudSafety: AIHubCloudSafety.status() });
}

function dash_cloudRecoverStop(confirmed) {
  const res = AIHubCloudSafety.recoverEmergencyStop({ ownerConfirmed: confirmed === true });
  if (res.ok) {
    AIHubStorage.logAction("cloud_emergency_recover", "Аварийная блокировка снята (облако остаётся выключенным).", "ok");
  }
  return Object.assign({}, res, { cloudSafety: AIHubCloudSafety.status() });
}
