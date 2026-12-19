/**
 * AI Hub — установщик, управление триггерами без дублирования и ежедневная сводка.
 */

const AIHubInstaller = {
  countTrigger(handlerName) {
    return ScriptApp.getProjectTriggers().filter(t =>
      t.getHandlerFunction() === handlerName
    ).length;
  },

  deleteTriggers(handlerName) {
    let removed = 0;
    ScriptApp.getProjectTriggers().forEach(t => {
      if (t.getHandlerFunction() === handlerName) {
        ScriptApp.deleteTrigger(t);
        removed++;
      }
    });
    return removed;
  },

  syncTriggers() {
    // 1. Polling Telegram каждую минуту (без дублирования)
    this.deleteTriggers("pollTelegram");
    ScriptApp.newTrigger("pollTelegram")
      .timeBased()
      .everyMinutes(1)
      .create();

    // 2. Очередь задач и очистка устаревшей памяти каждые 15 минут
    this.deleteTriggers("processTaskQueue");
    ScriptApp.newTrigger("processTaskQueue")
      .timeBased()
      .everyMinutes(15)
      .create();

    // 3. Опциональная ежедневная сводка расписания
    this.deleteTriggers("dailyDigest");
    if (AIHubConfig.dailyDigestEnabled()) {
      const hour = Math.max(0, Math.min(23, AIHubConfig.getNum("DAILY_DIGEST_HOUR", 8)));
      ScriptApp.newTrigger("dailyDigest")
        .timeBased()
        .everyDays(1)
        .atHour(hour)
        .inTimezone(AIHubConfig.timezone())
        .create();
    }
  },

  install() {
    if (!AIHubConfig.hasSecret("BOT_TOKEN")) {
      throw new Error("SETUP_NO_BOT_TOKEN");
    }

    const tz = AIHubConfig.timezone();
    const scriptTz = Session.getScriptTimeZone();
    if (scriptTz !== tz) {
      throw new Error("SETUP_TZ_MISMATCH_" + scriptTz);
    }

    const tgCheck = AIHubTelegram.testConnection();
    if (!tgCheck.ok) {
      throw new Error("SETUP_TG_FAILED");
    }
    if (tgCheck.hasWebhook) {
      throw new Error("SETUP_WEBHOOK_EXISTS");
    }
    if (tgCheck.username) {
      AIHubConfig.set("TG_BOT_USERNAME", tgCheck.username);
    }

    // Если календари ещё не выбраны вручную, пробуем найти 4 стандартных
    if (!AIHubCalendar.selectedCalendars().length) {
      AIHubCalendar.autoConnectDefaults();
    }

    // Значения по умолчанию (GigaChat активен, Arena отключена, календарь только для чтения)
    if (!AIHubConfig.get("PROVIDER", "")) AIHubConfig.set("PROVIDER", "giga");
    if (!AIHubConfig.get("MODE", "")) AIHubConfig.set("MODE", "auto");
    if (!AIHubConfig.get("ARENA_ENABLED", "")) AIHubConfig.set("ARENA_ENABLED", "false");
    if (!AIHubConfig.get("CALENDAR_WRITE", "")) AIHubConfig.set("CALENDAR_WRITE", "false");
    if (!AIHubConfig.get("CONFIRM_CHANGES", "")) AIHubConfig.set("CONFIRM_CHANGES", "true");
    if (!AIHubConfig.get("AUTO_ROUTE", "")) AIHubConfig.set("AUTO_ROUTE", "true");

    this.syncTriggers();

    let link = { alreadyLinked: true, code: null, deepLink: null, deepLinkCommand: null, linkCommand: null };
    if (!AIHubConfig.hasSecret("OWNER_ID")) {
      link = AIHubSecurity.createLinkCode(tgCheck.username);
    } else {
      try {
        AIHubTelegram.send("✅ AI Hub v" + AIHUB_APP.VERSION + " установлен и готов к работе.", AIHubKeyboard.main());
      } catch (e) {
        AIHubSecurity.safeLog("warn", "INSTALL_NOTIFY_FAILED");
      }
    }

    AIHubStorage.logAction("install", "Установка завершена @" + tgCheck.username, "ok");

    return {
      ok: true,
      username: tgCheck.username,
      calendars: AIHubCalendar.selectedCalendars().map(c => c.name),
      linkUrl: link.deepLink || null,
      deepLinkCommand: link.deepLinkCommand || null,
      linkCommand: link.linkCommand || null,
      alreadyLinked: link.alreadyLinked
    };
  },

  stop() {
    const r1 = this.deleteTriggers("pollTelegram");
    const r2 = this.deleteTriggers("processTaskQueue");
    const r3 = this.deleteTriggers("dailyDigest");
    AIHubStorage.logAction("stop", "Триггеры остановлены (" + (r1 + r2 + r3) + ")", "ok");
    return { stopped: r1 + r2 + r3 };
  },

  restart() {
    this.syncTriggers();
    AIHubStorage.logAction("restart", "Триггеры перезапущены.", "ok");
    return { ok: true };
  }
};

// Глобальные функции, доступные из редактора Google Apps Script и триггеров
function install() {
  return AIHubInstaller.install();
}

function restartBot() {
  return AIHubInstaller.restart();
}

function stopBot() {
  return AIHubInstaller.stop();
}

function createLinkCode(botUsername) {
  return AIHubSecurity.createLinkCode(botUsername);
}

function connectCalendars() {
  return AIHubCalendar.autoConnectDefaults();
}

function testGigaChat() {
  const res = AIHubGigaChat.testConnection();
  console.log(res.ok ? "✅ Авторизация GigaChat работает." : ("❌ " + res.error));
  return res;
}

function testArena() {
  const res = AIHubArena.testConnection();
  console.log(res.ok ? "✅ Arena API доступна (без генерации)." : ("❌ " + res.error));
  return res;
}

function runDiagnostics() {
  return AIHubDashboard.diagnostics();
}

function pollTelegram() {
  return AIHubTelegram.poll({ onUpdate: AIHubMain.handleUpdate.bind(AIHubMain) });
}

function processTaskQueue() {
  return AIHubTasks.processQueue();
}

function dailyDigest() {
  if (!AIHubConfig.dailyDigestEnabled() || !AIHubConfig.hasSecret("OWNER_ID")) return;
  try {
    AIHubTelegram.send(
      "🌅 Доброе утро! Вот расписание на сегодня:\n\n" + AIHubCalendar.formatDaySchedule(0),
      AIHubKeyboard.calendarQuick()
    );
  } catch (e) {
    AIHubSecurity.safeLog("error", "DAILY_DIGEST_ERROR: " + AIHubSecurity.sanitizeError(e));
  }
}
