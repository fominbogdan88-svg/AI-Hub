/**
 * AI Hub — главный диспетчер входящих обновлений Telegram (сообщения и inline-кнопки).
 */

const AIHubMain = {
  handleUpdate(update) {
    if (!update) return;

    const message = update.message;
    const query = update.callback_query;

    // Если владелец ещё не привязан — принимаем ТОЛЬКО Deep Link (/start link_<код>) или /link <код> в личке
    if (!AIHubConfig.hasSecret("OWNER_ID")) {
      if (message && message.text) {
        const linked = AIHubSecurity.tryLinkOwner(message);
        if (linked.linked) {
          AIHubTelegram.send(
            "✅ Владелец успешно привязан!\n\n" +
            "◈ AI Hub v" + AIHUB_APP.VERSION + "\n" +
            "Провайдер: " + AIHubConfig.providerLabel() + "\n" +
            "Календарь: только чтение (безопасный режим)\n\n" +
            "Напиши /start или нажми кнопку ниже.",
            AIHubKeyboard.main()
          );
          AIHubStorage.logAction("owner_link", "Владелец успешно привязан.", "ok");
        }
      }
      return;
    }

    if (query) {
      if (!AIHubSecurity.isOwnerCallback(query)) return;
      AIHubTelegram.answerCallback(query.id);
      this.handleCallback(query.data || "", query.message && query.message.message_id);
      return;
    }

    if (!message) return;
    if (!AIHubSecurity.isOwnerMessage(message)) return;

    // Приоритет Mini App web_app_data: обрабатывается ДО проверки message.text!
    if (typeof AIHubMiniApp !== "undefined" && AIHubMiniApp.hasWebAppData(message)) {
      const startedMa = Date.now();
      AIHubMiniApp.handle(message, {
        reply: (txt) => AIHubTelegram.send(txt),
        localCommand: (req) => this.handleLocalMiniAppCommand(req.command, startedMa, message.date),
        createEvent: (req) => this.startCreateEventDraftFromMiniApp(req, message.from.id),
        preparePrompt: (req) => {
          const pending = AIHubMiniApp.storePendingTask(req);
          AIHubTelegram.send(pending.previewText, pending.markup);
        }
      });
      return;
    }

    if (!message.text) return;
    this.handleMessage(message);
  },

  handleLocalMiniAppCommand(command, startedAt, msgDateSec) {
    AIHubStats.incLocal();
    const start = startedAt || Date.now();
    let handled = true;
    const cmd = String(command || "").trim();

    if (cmd === "/today") { AIHubConfig.set("LAST_CAL_ACTION", "view_schedule"); AIHubTelegram.send(AIHubCalendar.formatDaySchedule(0), AIHubKeyboard.calendarQuick()); }
    else if (cmd === "/tomorrow") { AIHubConfig.set("LAST_CAL_ACTION", "view_schedule"); AIHubTelegram.send(AIHubCalendar.formatDaySchedule(1), AIHubKeyboard.calendarQuick()); }
    else if (cmd === "/week") { AIHubConfig.set("LAST_CAL_ACTION", "view_schedule"); AIHubTelegram.send(AIHubCalendar.formatWeekSchedule(), AIHubKeyboard.calendarQuick()); }
    else if (cmd === "/next") AIHubTelegram.send(AIHubCalendar.formatNextEvent());
    else if (cmd === "/free") AIHubTelegram.send(AIHubCalendar.formatFreeSlots(0));
    else if (cmd === "/homework") AIHubTelegram.send(AIHubCalendar.formatHomework());
    else if (cmd === "/conflicts") AIHubTelegram.send(AIHubCalendar.formatConflicts());
    else if (cmd === "/duplicates") AIHubTelegram.send(AIHubCalendar.formatDuplicates());
    else if (cmd === "/calendar_audit") AIHubTelegram.send(AIHubCalendar.formatAudit());
    else if (cmd === "/pending") AIHubTelegram.send(this.formatPendingStatus());
    else if (cmd === "/models") AIHubTelegram.send(AIHubArena.formatModelsList());
    else if (cmd === "/model_status") AIHubTelegram.send(AIHubArena.formatModelStatus());
    else if (cmd === "/cloud") AIHubTelegram.send(AIHubCloudSafety.formatMenu(), AIHubKeyboard.cloudMenu());
    else if (cmd === "/cloud_status") AIHubTelegram.send(AIHubCloudSafety.formatStatus(), AIHubKeyboard.cloudMenu());
    else if (cmd === "/cloud_limits") AIHubTelegram.send(AIHubCloudSafety.formatLimits());
    else if (cmd === "/cloud_usage") AIHubTelegram.send(AIHubCloudSafety.formatUsage());
    else if (cmd === "/cloud_off") AIHubTelegram.send(AIHubCloudSafety.disable().message);
    else if (cmd === "/cloud_stop") AIHubTelegram.send(AIHubCloudSafety.emergencyStop().message);
    else if (cmd === "/stats") AIHubTelegram.send(AIHubStats.formatTelegram());
    else if (cmd === "/help") AIHubTelegram.send(AIHubMiniApp.formatHelp(), AIHubKeyboard.main());
    else {
      const fin = HubFinanceLocalEngine.handle(cmd, { fromTelegram: true });
      if (fin && fin.handled) {
        AIHubTelegram.send(fin.text, fin.markup || HubFinanceKeyboard.main());
      } else {
        handled = false;
        AIHubTelegram.send("⚠️ Локальная команда «" + cmd + "» не поддерживается.");
      }
    }

    AIHubPerf.record({
      telegramMessageTime: msgDateSec ? msgDateSec * 1000 : 0,
      processingStartedAt: start,
      command: "ma:" + cmd,
      provider: "local",
      totalMs: Date.now() - start,
      error: !handled
    });
  },

  formatSettings() {
    const cals = AIHubCalendar.selectedCalendars();
    return (
      "⚙️ AI Hub v" + AIHUB_APP.VERSION + "\n\n" +
      "Провайдер: " + AIHubConfig.providerLabel() + "\n" +
      "Режим: " + AIHubConfig.mode() + "\n" +
      "Часовой пояс: " + AIHubConfig.timezone() + "\n" +
      "Экономичный режим: " + (AIHubConfig.economyMode() ? "вкл" : "выкл") + "\n" +
      "Автомаршрутизация: " + (AIHubConfig.autoRouteEnabled() ? "вкл" : "выкл") + "\n" +
      "Хранение истории: " + (AIHubConfig.historyEnabled() ? "вкл" : "выкл") + "\n\n" +
      "GigaChat: " + (AIHubConfig.hasSecret("GIGA_AUTH") ? ("ключ указан · " + AIHubGigaChat.model()) : "не настроен") + "\n" +
      "Arena API: " + (AIHubArena.isReady() ? "настроена (ручное переключение)" : "отключена") + "\n" +
      "Изменение календаря: " + (AIHubConfig.calendarWriteEnabled() ? "включено" : "отключено") + "\n" +
      "Calendar API v3 (повторения): " + (AIHubCalendar.hasAdvancedApi() ? "включён" : "не включён") + "\n\n" +
      "📅 Календари (" + cals.length + "):\n" +
      (cals.length ? cals.map(c => "• " + c.name).join("\n") : "• Не подключены")
    );
  },

  switchProvider(target) {
    if (target === "arena") {
      if (!AIHubArena.isReady()) {
        AIHubTelegram.send(
          "🔒 Arena API ещё не настроена или отключена.\n" +
          "GigaChat остаётся активным. Автоматического переключения нет."
        );
        return;
      }
      AIHubConfig.set("PROVIDER", "arena");
      AIHubStorage.logAction("provider", "Переключено на Arena API.", "ok");
      AIHubTelegram.send(
        "🔵 Провайдер переключён на Arena API.\n\n" +
        "⚠️ Внимание: новые запросы могут расходовать баланс Arena."
      );
      return;
    }
    AIHubConfig.set("PROVIDER", "giga");
    AIHubStorage.logAction("provider", "Переключено на GigaChat.", "ok");
    const configured = AIHubConfig.hasSecret("GIGA_AUTH");
    let reachableText = "";
    if (!configured) {
      reachableText = "Ключ GIGA_AUTH не задан (configured=false).";
    } else {
      const scope = (typeof HubGigaConnection !== "undefined") ? HubGigaConnection.resolvedScope() : "GIGACHAT_API_PERS";
      const netErrKey = "hub_giga_net_err_" + HubFinanceConfig.sha256Short(scope, 12);
      const cachedErr = AIHubConfig.cache().get(netErrKey);
      if (cachedErr) {
        reachableText = "⚠️ GigaChat выбран, но подключение сейчас недоступно (" + cachedErr + "). Локальные команды продолжают работать. Автоперехода на Arena нет.";
      } else {
        reachableText = "selected=true · configured=true (для проверки доступности: /check_giga).";
      }
    }
    AIHubTelegram.send(
      "🟢 GigaChat выбран.\n" + reachableText + "\nОбращения к Arena API остановлены."
    );
  },

  formatPendingStatus() {
    const pending = AIHubConfig.getJson(AIHubCalendarPlanner.PENDING_KEY, null);
    if (pending && Date.now() <= pending.expires) {
      return AIHubCalendarPlanner.formatPreview(pending);
    }
    const owner = AIHubConfig.get("OWNER_ID", "");
    if (owner && typeof AIHubConversationState !== "undefined") {
      const st = AIHubConversationState.get(owner);
      if (st) {
        const prompt = AIHubConversationState.currentPrompt(owner) || "";
        return "⏳ Есть незавершённое действие (" + st.state + ").\n" + prompt + "\nОтменить: /cancel";
      }
    }
    const last = AIHubConfig.get("LAST_CAL_ACTION", "");
    if (last === "view_schedule") {
      return "⚠️ Сейчас нет подготовленных изменений. Предыдущий запрос привёл только к просмотру расписания. Давай сначала составим план.";
    }
    return "ℹ️ Нет ожидающих планов или черновиков изменений календаря.";
  },

  promptDraftStep(userId, draft) {
    if (!draft.date) {
      AIHubConversationState.save(userId, "WAITING_FOR_DATE", draft.id);
      AIHubTelegram.send(
        "📅 Создание события\n\n📝 " + draft.title + "\n📆 Дата не указана\n\nНа какую дату запланировать? (например: завтра, 25.12.2026)"
      );
      return;
    }
    if (!draft.calendarId && draft.requiresCalendarSelection) {
      const cals = AIHubCalendar.writableCalendarsMetadata();
      AIHubConversationState.save(userId, "WAITING_FOR_CALENDAR", draft.id);
      AIHubTelegram.send(
        "📅 Создание события\n\n📝 " + draft.title + "\n📆 " + draft.date + "\n\nВ какой календарь добавить событие?",
        AIHubKeyboard.calendarPicker(draft.id, cals)
      );
      return;
    }
    const calLabel = draft.calendarName || "Личный";
    if (!draft.allDay && !draft.time) {
      AIHubConversationState.save(userId, "WAITING_FOR_TIME", draft.id);
      AIHubTelegram.send(
        "📅 Создание события\n\n📝 " + draft.title + "\n📆 " + draft.date + "\n📂 " + calLabel + "\n🕐 Время не указано\n\nКогда запланировать?\n\n⚡ Использовано 0 токенов.",
        AIHubKeyboard.timePicker(draft.id)
      );
      return;
    }
    if (!draft.allDay && !draft.durationMinutes) {
      AIHubConversationState.save(userId, "WAITING_FOR_DURATION", draft.id);
      AIHubTelegram.send(
        "📅 Создание события\n\n📝 " + draft.title + "\n📆 " + draft.date + " в " + draft.time + "\n📂 " + calLabel + "\n\nСколько времени займёт задача?",
        AIHubKeyboard.durationPicker(draft.id)
      );
      return;
    }
    AIHubConversationState.save(userId, "WAITING_FOR_PLAN_CONFIRMATION", draft.id);
    const whenText = draft.allDay
      ? (draft.date + " (Весь день)")
      : (draft.date + " · " + draft.time + " (" + draft.durationMinutes + " мин.)");
    AIHubTelegram.send(
      "📅 Предварительный просмотр\n\n📝 " + draft.title + "\n📆 " + whenText + "\n📂 " + calLabel +
      "\n\nДобавить в Google Calendar?\n⚡ Использовано 0 токенов.",
      AIHubKeyboard.draftConfirm(draft.id)
    );
  },

  startCreateEventDraft(rawText, userId, preset) {
    const parsed = preset || AIHubCalendarNaturalParser.parse(rawText, new Date());
    const meta = AIHubCalendar.writableCalendarsMetadata();
    const picked = AIHubSmartCalendarSelector.resolve(
      preset && preset.calendarCategory ? (preset.calendarCategory + " " + parsed.title) : (parsed.title || rawText),
      meta
    );
    const draft = AIHubConversationState.saveDraft(userId, {
      kind: "create",
      title: parsed.title || "Новая задача",
      date: parsed.date || null,
      time: parsed.time ? (typeof parsed.time === "string" ? parsed.time : parsed.time.formatted) : null,
      durationMinutes: parsed.durationMinutes || null,
      allDay: Boolean(parsed.allDay),
      recurring: Boolean(parsed.recurring),
      calendarId: picked.calendarId || null,
      calendarName: picked.calendar || null,
      requiresCalendarSelection: Boolean(picked.requiresSelection)
    });
    AIHubConfig.set("LAST_CAL_ACTION", "draft_created");
    this.promptDraftStep(userId, draft);
  },

  startCreateEventDraftFromMiniApp(req, userId) {
    this.startCreateEventDraft(req.title, userId, {
      title: req.title,
      date: req.date,
      time: req.time,
      durationMinutes: req.durationMinutes,
      allDay: req.allDay,
      recurring: req.recurring,
      calendarCategory: req.calendarCategory
    });
  },

  handleRebuildSchedule(rawText, userId) {
    const parsed = AIHubCalendarNaturalParser.parse(rawText, new Date());
    if (!parsed.date || !parsed.time) {
      AIHubTelegram.send(
        "📅 Чтобы безопасно перестроить расписание без лишних догадок, уточни:\n" +
        "• предмет или событие;\n• день недели / дату;\n• время начала (ЧЧ:ММ) и длительность.\n\nИзменения не внесены. ⚡ Использовано 0 токенов."
      );
      return;
    }
    const dur = parsed.durationMinutes || 60;
    const tz = AIHubConfig.timezone();
    const start = AIHubCalendar.zonedDate(parsed.date, parsed.time.hour, parsed.time.minute, tz);
    const end = new Date(start.getTime() + dur * 60000);
    let existing = [];
    try {
      existing = AIHubCalendar.eventsForDay(parsed.date).events.map(e =>
        Object.assign({}, e, { protected: AIHubCalendar.isProtectedTitle(e.title) })
      );
    } catch (ignored) {
      existing = [];
    }
    const conflicts = AIHubCalendarCleanup.checkCandidate({
      title: parsed.subject || parsed.title || "Занятие",
      start: start,
      end: end
    }, existing);

    const draft = AIHubConversationState.saveDraft(userId, {
      kind: "rebuild",
      title: parsed.subject ? (parsed.subject + " — занятие") : (parsed.title || "Занятие"),
      date: parsed.date,
      time: parsed.time.formatted,
      durationMinutes: dur,
      recurring: Boolean(parsed.recurring),
      calendarId: null,
      calendarName: parsed.subject || "Личный",
      conflicts: conflicts.map(c => ({ title: c.event.title, minutes: c.minutes, protected: c.protected }))
    });
    AIHubConfig.set("LAST_CAL_ACTION", "plan_created");

    if (conflicts.length) {
      const hasProt = conflicts.some(c => c.protected);
      AIHubConversationState.save(userId, "WAITING_FOR_CONFLICT_RESOLUTION", draft.id);
      const lines = [
        "⚠️ Обнаружен конфликт расписания",
        "",
        "Новое занятие: " + (parsed.subject || draft.title) + " · " + parsed.date + " " + parsed.time.formatted + "–" + AIHubCalendar.fmt(end),
        "",
        "В это время запланировано:"
      ];
      conflicts.forEach(c => {
        lines.push((c.protected ? "🛡 " : "• ") + c.event.title + " — " + AIHubCalendar.fmt(c.event.start) + "–" + AIHubCalendar.fmt(c.event.end) + " (пересечение " + c.minutes + " мин.)");
      });
      if (hasProt) {
        lines.push("", "Защищённое событие нельзя сдвигать автоматически.");
      }
      lines.push("", "Как поступить? И применить только к ближайшему разу или ко всем будущим?");
      lines.push("⚡ Использовано 0 токенов.");
      AIHubTelegram.send(lines.join("\n"), AIHubKeyboard.conflictChoices(draft.id));
      return;
    }

    AIHubConversationState.save(userId, "WAITING_FOR_PLAN_CONFIRMATION", draft.id);
    AIHubTelegram.send(
      "📅 Пересечений на " + parsed.date + " " + parsed.time.formatted + "–" + AIHubCalendar.fmt(end) + " не найдено.\n" +
      (parsed.recurring ? "Уточни: только ближайший раз или все будущие повторения?" : "Подтвердить создание?"),
      parsed.recurring ? AIHubKeyboard.conflictChoices(draft.id) : AIHubKeyboard.draftConfirm(draft.id)
    );
  },

  handleActiveDialogReply(text, userId, st) {
    const norm = AIHubSmartIntent.normalize(text);
    const draft = AIHubConversationState.getDraft(userId, st.draftId);
    if (!draft) {
      AIHubConversationState.clear(userId);
      return false;
    }

    if (/^(отмена|отмени|не нужно|нет)$/.test(norm)) {
      AIHubConversationState.clear(userId);
      AIHubTelegram.send("❌ Действие отменено. Изменения не внесены.");
      return true;
    }

    if (st.state === "WAITING_FOR_DATE") {
      const pd = AIHubCalendarNaturalParser.parseDate(text, new Date());
      if (!pd.date) {
        AIHubTelegram.send("Не распознал дату. Пример: «завтра» или «25.12.2026».");
        return true;
      }
      draft.date = pd.date;
      AIHubConversationState.saveDraft(userId, draft);
      this.promptDraftStep(userId, draft);
      return true;
    }

    if (st.state === "WAITING_FOR_TIME") {
      if (/весь день/.test(norm)) {
        draft.allDay = true;
        draft.time = null;
        AIHubConversationState.saveDraft(userId, draft);
        this.promptDraftStep(userId, draft);
        return true;
      }
      const pt = AIHubCalendarNaturalParser.parseTime(text);
      if (!pt) {
        AIHubTelegram.send("Укажи время в формате ЧЧ:ММ (например, 17:00) или выбери кнопку выше.");
        return true;
      }
      draft.time = pt.formatted;
      AIHubConversationState.saveDraft(userId, draft);
      this.promptDraftStep(userId, draft);
      return true;
    }

    if (st.state === "WAITING_FOR_DURATION") {
      const dur = AIHubCalendarNaturalParser.parseDuration(text);
      if (!dur) {
        AIHubTelegram.send("Укажи длительность, например: «на 30 минут» или «на час».");
        return true;
      }
      draft.durationMinutes = dur;
      AIHubConversationState.saveDraft(userId, draft);
      this.promptDraftStep(userId, draft);
      return true;
    }

    if (st.state === "WAITING_FOR_CALENDAR") {
      const cals = AIHubCalendar.writableCalendarsMetadata();
      const target = cals.find(c =>
        (norm.indexOf("основн") >= 0 || norm.indexOf("личн") >= 0) ? c.primary :
        AIHubSmartIntent.normalize(c.displayName).indexOf(norm) >= 0
      );
      if (!target) {
        AIHubTelegram.send("Не нашёл такой календарь. Выбери кнопку из списка.", AIHubKeyboard.calendarPicker(draft.id, cals));
        return true;
      }
      draft.calendarId = target.id;
      draft.calendarName = target.displayName;
      draft.requiresCalendarSelection = false;
      AIHubConversationState.saveDraft(userId, draft);
      this.promptDraftStep(userId, draft);
      return true;
    }

    if (st.state === "WAITING_FOR_RECURRENCE_SCOPE" || st.state === "WAITING_FOR_CONFLICT_RESOLUTION") {
      if (/все понедельник|все будущ/.test(norm)) {
        draft.scope = "series";
        AIHubConversationState.saveDraft(userId, draft);
        AIHubTelegram.send("🔁 Выбрана вся серия. Для изменения серии требуется отдельное подтверждение в календаре (Calendar API v3). Изменения пока не внесены.");
        AIHubConversationState.clear(userId);
        return true;
      }
      if (/только этот|только ближайш/.test(norm)) {
        draft.scope = "single";
        AIHubConversationState.saveDraft(userId, draft);
        AIHubTelegram.send("📅 Выбран только ближайший экземпляр. Для продолжения выберите действие на кнопках.", AIHubKeyboard.draftConfirm(draft.id));
        return true;
      }
      return false;
    }

    if (st.state === "WAITING_FOR_PLAN_CONFIRMATION" && /^(да|подтверждаю|примени|применяй|сохрани)$/.test(norm)) {
      this.finalizeDraftToPendingPlan(userId, draft);
      return true;
    }

    return false;
  },

  finalizeDraftToPendingPlan(userId, draft) {
    AIHubConversationState.clear(userId);
    const plan = AIHubCalendarPlanner.buildPendingPlan([{
      action: "create",
      calendar: draft.calendarId || draft.calendarName || "primary",
      title: draft.title,
      targetDate: draft.date,
      startTime: draft.allDay ? "" : draft.time,
      durationMinutes: draft.durationMinutes || 60,
      allDay: Boolean(draft.allDay),
      keepDuration: true
    }]);
    if (!plan.ok) {
      AIHubTelegram.send(plan.error);
      return;
    }
    AIHubConfig.set("LAST_CAL_ACTION", "plan_created");
    AIHubTelegram.send(plan.previewText, AIHubKeyboard.confirmPlan(plan.pending.id, plan.pending.needsExtraWarning));
  },

  handleCallback(data) {
    const parts = String(data || "").split(":");
    const kind = parts[0];

    if (kind === "cloud") {
      const action = parts[1];
      if (action === "status") { AIHubTelegram.send(AIHubCloudSafety.formatStatus(), AIHubKeyboard.cloudMenu()); return; }
      if (action === "limits") { AIHubTelegram.send(AIHubCloudSafety.formatLimits()); return; }
      if (action === "usage") { AIHubTelegram.send(AIHubCloudSafety.formatUsage()); return; }
      if (action === "off") { AIHubTelegram.send(AIHubCloudSafety.disable().message); return; }
      if (action === "stop") { AIHubTelegram.send(AIHubCloudSafety.emergencyStop().message); return; }
      return;
    }

    if (kind === "mdl") {
      if (parts[1] === "cancel") {
        AIHubTelegram.send("❌ Выбор модели отменён.");
        return;
      }
      if (parts[1] === "list") {
        AIHubTelegram.send(AIHubArena.formatModelsList(), AIHubKeyboard.arenaModelsPicker(AIHubArena.getCachedModels() || ["arena-auto"]));
        return;
      }
      if (parts[1] === "set" && parts[2]) {
        const res = AIHubArena.selectModel("code", parts.slice(2).join(":"));
        AIHubArena.selectModel("study", parts.slice(2).join(":"));
        AIHubArena.selectModel("chat", parts.slice(2).join(":"));
        AIHubTelegram.send(res.ok ? ("✅ Выбрана модель Arena: " + res.model + "\nПроверьте наличие тарифа в /pricing.") : res.error);
        return;
      }
      return;
    }

    if (kind === "draft") {
      const owner = AIHubConfig.get("OWNER_ID", "");
      const draftId = parts[1];
      const sub = parts[2];
      const val = parts[3];
      const draft = owner ? AIHubConversationState.getDraft(owner, draftId) : null;
      if (!draft) {
        AIHubTelegram.send("⌛ Черновик истёк или уже обработан.");
        return;
      }
      if (sub === "cancel") {
        AIHubConversationState.clear(owner);
        AIHubTelegram.send("❌ Создание события отменено.");
        return;
      }
      if (sub === "time") {
        if (val === "allday") { draft.allDay = true; draft.time = null; }
        else if (val === "free") {
          AIHubTelegram.send(AIHubCalendar.formatFreeSlots(draft.date));
          return;
        } else {
          draft.allDay = false;
          draft.time = val.slice(0, 2) + ":" + val.slice(2, 4);
        }
        AIHubConversationState.saveDraft(owner, draft);
        this.promptDraftStep(owner, draft);
        return;
      }
      if (sub === "dur") {
        draft.durationMinutes = Number(val) || 60;
        AIHubConversationState.saveDraft(owner, draft);
        this.promptDraftStep(owner, draft);
        return;
      }
      if (sub === "cal") {
        const cals = AIHubCalendar.writableCalendarsMetadata();
        const chosen = cals[Number(val)];
        if (!chosen) { AIHubTelegram.send("Некорректный выбор календаря."); return; }
        draft.calendarId = chosen.id;
        draft.calendarName = chosen.displayName;
        draft.requiresCalendarSelection = false;
        AIHubConversationState.saveDraft(owner, draft);
        this.promptDraftStep(owner, draft);
        return;
      }
      if (sub === "scope") {
        draft.scope = val === "series" ? "series" : "single";
        AIHubConversationState.saveDraft(owner, draft);
        AIHubTelegram.send(val === "series"
          ? "🔁 Область: все будущие повторения. Для изменения всей серии требуется отдельное подтверждение и Calendar API v3."
          : "📅 Область: только ближайший экземпляр.");
        return;
      }
      if (sub === "conflict") {
        if (val === "alt") {
          AIHubTelegram.send(AIHubCalendar.formatFreeSlots(draft.date));
          return;
        }
        if (val === "allow") {
          AIHubConversationState.save(owner, "WAITING_FOR_PLAN_CONFIRMATION", draft.id);
          AIHubTelegram.send("⚠️ Пересечение разрешено вами. Подтвердить создание?", AIHubKeyboard.draftConfirm(draft.id));
          return;
        }
      }
      if (sub === "confirm") {
        this.finalizeDraftToPendingPlan(owner, draft);
        return;
      }
      return;
    }

    if (kind === "ma_ok" || kind === "ma_no") {
      const consumed = AIHubMiniApp.consumePendingTask(parts[1]);
      if (!consumed.ok) {
        AIHubTelegram.send(consumed.error);
        return;
      }
      if (kind === "ma_no") {
        AIHubTelegram.send("❌ Задача из Mini App отменена.");
        return;
      }
      const rec = consumed.record;
      // Создаём независимую сессию для study / code, проходим стандартный бюджетный контроль
      this.runAiRequest(rec.category, rec.text, {
        forceNew: Boolean(rec.newConversation)
      });
      return;
    }

    if (kind === "fin") {
      const action = HubFinanceKeyboard.resolveCallback(data);
      if (!action) return;
      AIHubStats.incLocal();
      const cmdMap = {
        balance: "balance",
        refresh: "balance",
        expenses: "expenses",
        arenaBalance: "arenaBalance",
        gigaBalance: "gigaBalance",
        forecast: "forecast",
        lastCost: "lastCost",
        diagnostics: "diagnostics",
        gigaCheck: "gigaCheck",
        arenaCheck: "arenaCheck",
        speed: "speed"
      };
      const cmd = cmdMap[action] || "balance";
      const started = Date.now();
      const text = HubFinanceLocalEngine.execute(cmd, { fromTelegram: true });
      const markup = (cmd === "gigaCheck" || cmd === "arenaCheck" || cmd === "diagnostics")
        ? HubFinanceKeyboard.diagnostics()
        : HubFinanceKeyboard.main();
      const sendStart = Date.now();
      AIHubTelegram.send(text, markup);
      AIHubPerf.record({
        command: "fin:" + action,
        provider: "local",
        processingStartedAt: started,
        sendMs: Date.now() - sendStart,
        totalMs: Date.now() - started
      });
      return;
    }

    if (kind === "plan_ok" || kind === "plan_no") {
      const res = AIHubCalendarPlanner.executeConfirmation(kind === "plan_ok" ? "ok" : "no", parts[1]);
      if (res.undoId) {
        AIHubTelegram.send(res.message, AIHubKeyboard.undoLast(res.undoId));
      } else {
        AIHubTelegram.send(res.ok ? res.message : res.error);
      }
      return;
    }

    if (kind === "undo") {
      const res = AIHubCalendarPlanner.undoLast(parts[1]);
      AIHubTelegram.send(res.ok ? res.message : res.error);
      return;
    }

    if (kind === "cal") {
      AIHubStats.incLocal();
      const sub = parts[1];
      if (sub === "today") AIHubTelegram.send(AIHubCalendar.formatDaySchedule(0), AIHubKeyboard.calendarQuick());
      else if (sub === "tomorrow") AIHubTelegram.send(AIHubCalendar.formatDaySchedule(1), AIHubKeyboard.calendarQuick());
      else if (sub === "week") AIHubTelegram.send(AIHubCalendar.formatWeekSchedule(), AIHubKeyboard.calendarQuick());
      else if (sub === "next") AIHubTelegram.send(AIHubCalendar.formatNextEvent());
      else if (sub === "free") AIHubTelegram.send(AIHubCalendar.formatFreeSlots(0));
      else if (sub === "load") AIHubTelegram.send(AIHubCalendar.formatWorkload());
      return;
    }

    if (kind === "fwd") {
      const res = AIHubAgents.handleForwardCallback(parts[1], parts[2]);
      if (res.sendFile) {
        AIHubTelegram.sendDocument(res.filename, res.content, res.caption);
      } else {
        AIHubTelegram.send(res.message);
      }
      return;
    }

    if (kind === "study") {
      const sessionId = parts[1];
      const action = parts[2];
      if (action === "cont") {
        AIHubTelegram.send("💬 Ответь (Reply) на сообщение с решением, чтобы продолжить этот диалог.");
        return;
      }
      if (action === "forward") {
        const s = AIHubMemory.getSession(sessionId);
        const lastAsst = s && s.messages ? s.messages.filter(m => m.role === "assistant").pop() : null;
        if (!lastAsst) {
          AIHubTelegram.send("Не найден ответ для передачи.");
          return;
        }
        const artId = AIHubAgents.storeArtifact({
          provider: s.provider, model: s.model, filename: "study_note.txt", content: lastAsst.content
        });
        AIHubTelegram.send("📤 Кому передать решение?", AIHubKeyboard.codeActions(artId));
        return;
      }
      const prompt = AIHubAgents.studyActionPrompt(action);
      if (!prompt) return;
      const session = AIHubMemory.getSession(sessionId);
      if (!session) {
        AIHubTelegram.send("⌛ Диалог устарел. Отправь задачу заново.");
        return;
      }
      this.runAiRequest("study", prompt, { replySession: session, isContinuation: true });
      return;
    }

    if (kind === "route") {
      const text = AIHubRouter.takePendingPrompt(parts[1]);
      const cat = parts[2];
      if (!text) {
        AIHubTelegram.send("⌛ Запрос устарел. Отправь сообщение повторно.");
        return;
      }
      if (cat === "calendar") {
        AIHubStats.incLocal();
        this.handleCalendarText(text);
      } else {
        this.runAiRequest(cat, text, {});
      }
      return;
    }

    if (kind === "pick") {
      const choice = AIHubConfig.getJson(AIHubCalendarPlanner.CHOICE_KEY, null);
      if (!choice || choice.token !== parts[1]) {
        AIHubTelegram.send("Этот выбор уже неактуален.");
        return;
      }
      AIHubConfig.del(AIHubCalendarPlanner.CHOICE_KEY);
      if (parts[2] === "cancel") {
        AIHubTelegram.send("❌ Действие отменено.");
        return;
      }
      const item = choice.items[Number(parts[2])];
      if (!item || !item.snapshot) {
        AIHubTelegram.send("Некорректный выбор.");
        return;
      }
      const act = Object.assign({}, choice.action, {
        query: item.snapshot.title,
        calendar: item.snapshot.calendarName
      });
      const plan = AIHubCalendarPlanner.buildPendingPlan([act]);
      if (!plan.ok) {
        AIHubTelegram.send(plan.error);
        return;
      }
      AIHubTelegram.send(plan.previewText, AIHubKeyboard.confirmPlan(plan.pending.id, plan.pending.needsExtraWarning));
    }
  },

  handleCalendarText(text) {
    const s = AIHubSecurity.normalize(text);
    const owner = AIHubConfig.get("OWNER_ID", "");

    // 0. Проверяем намерение СТРОГО ДО просмотра расписания!
    if (typeof AIHubSmartIntent !== "undefined") {
      const si = AIHubSmartIntent.detect(text);
      if (si.intent === "APPLY_PLAN") {
        AIHubTelegram.send(this.formatPendingStatus());
        return;
      }
      if (si.intent === "DUPLICATES") {
        AIHubTelegram.send(AIHubCalendar.formatDuplicates());
        return;
      }
      if (si.intent === "CREATE_EVENT" && owner) {
        this.startCreateEventDraft(text, owner);
        return;
      }
      if (si.intent === "REBUILD_SCHEDULE" && owner) {
        this.handleRebuildSchedule(text, owner);
        return;
      }
      if (si.intent === "CLARIFY") {
        AIHubTelegram.send(
          "⚠️ В запросе есть ограничения/отрицания или несколько действий.\n" +
          "Тренировка и подготовка ко сну защищены.\n" +
          "Уточни, какое одно действие нужно выполнить первым. Изменения не внесены.\n⚡ Использовано 0 токенов."
        );
        return;
      }
    }

    // 1. Точная локальная команда переноса по номеру (0 токенов!)
    const moveMatch = s.match(
      /^(?:перенеси|\/move)\s+(сегодня|завтра|послезавтра|\d{1,2}\.\d{1,2}(?:\.\d{4})?|\d{4}-\d{2}-\d{2}|\d{1,2})\s+(?:№\s*)?(\d+)\s+(?:на\s+)?(\d{1,2}:\d{2})$/
    );
    if (moveMatch) {
      const plan = AIHubCalendarPlanner.prepareMoveByIndex(
        moveMatch[1],
        Number(moveMatch[2]),
        moveMatch[3].length === 4 ? "0" + moveMatch[3] : moveMatch[3]
      );
      if (!plan.ok) {
        AIHubTelegram.send(plan.error);
        return;
      }
      AIHubTelegram.send(plan.previewText, AIHubKeyboard.confirmPlan(plan.pending.id, plan.pending.needsExtraWarning));
      return;
    }

    // 2. Простые просмотры (0 токенов!)
    if (/следующ/.test(s)) {
      AIHubTelegram.send(AIHubCalendar.formatNextEvent());
      return;
    }
    if (/свободн/.test(s)) {
      const dayToken = s.indexOf("завтра") >= 0 ? 1 : (s.indexOf("послезавтра") >= 0 ? 2 : 0);
      AIHubTelegram.send(AIHubCalendar.formatFreeSlots(dayToken));
      return;
    }
    if (/загружен/.test(s)) {
      AIHubTelegram.send(AIHubCalendar.formatWorkload());
      return;
    }
    if (/недел/.test(s)) {
      AIHubTelegram.send(AIHubCalendar.formatWeekSchedule(), AIHubKeyboard.calendarQuick());
      return;
    }
    if (/послезавтра/.test(s)) {
      AIHubTelegram.send(AIHubCalendar.formatDaySchedule(2), AIHubKeyboard.calendarQuick());
      return;
    }
    if (/завтра/.test(s)) {
      AIHubTelegram.send(AIHubCalendar.formatDaySchedule(1), AIHubKeyboard.calendarQuick());
      return;
    }
    const dateRu = s.match(/(\d{1,2}\.\d{1,2}(?:\.\d{4})?)/);
    if (dateRu && !/(перенес|удал|отмен|добав|созда|измени)/.test(s)) {
      const ymd = AIHubCalendarPlanner.parseNaturalDay(dateRu[1]);
      if (ymd) {
        AIHubTelegram.send(AIHubCalendar.formatDaySchedule(ymd), AIHubKeyboard.calendarQuick());
        return;
      }
    }

    // 3. Сложный запрос изменения -> формируем структурированный JSON-план через активную модель
    if (/(перенес|удал|отмен|добав|созда|измени|перестро)/.test(s)) {
      const activeReady = AIHubConfig.provider() === "arena"
        ? AIHubArena.isReady()
        : AIHubConfig.hasSecret("GIGA_AUTH");

      if (!activeReady) {
        AIHubTelegram.send(
          "📅 Для быстрого переноса без нейросети используй:\n\n" +
          "Перенеси завтра 3 на 19:00\n\n" +
          "Где 3 — номер мероприятия в /tomorrow.\nИзменения не внесены."
        );
        return;
      }

      AIHubTelegram.typing();
      const todayYmd = AIHubCalendar.dateKey(new Date());
      const planResp = AIHubAgents.callActiveProvider("planner", [
        { role: "system", content: AIHUB_APP.PROMPTS.calendarPlanner },
        {
          role: "user",
          content: "Сегодня: " + todayYmd + " (" + AIHubConfig.timezone() + ").\n" +
            "Запрос пользователя: " + text
        }
      ], { maxTokens: AIHubConfig.outputLimit("planner") });

      if (!planResp.ok) {
        AIHubTelegram.send(planResp.error + "\n\nМожно использовать точную команду: Перенеси завтра 3 на 19:00");
        return;
      }

      const rawJson = AIHubSecurity.parseModelJson(planResp.content);
      const valid = AIHubCalendarPlanner.validatePlanSchema(rawJson);
      if (!valid.ok) {
        AIHubTelegram.send(
          "⚠️ Не удалось безопасно разобрать план изменений: " + valid.error +
          "\nИспользуйте: Перенеси завтра 3 на 19:00"
        );
        return;
      }

      const built = AIHubCalendarPlanner.buildPendingPlan(valid.actions);
      if (built.code === "AMBIGUOUS") {
        AIHubTelegram.send(built.error, AIHubKeyboard.eventChoices(built.choiceToken, built.choices));
        return;
      }
      if (!built.ok) {
        AIHubTelegram.send(built.error);
        return;
      }
      AIHubTelegram.send(built.previewText, AIHubKeyboard.confirmPlan(built.pending.id, built.pending.needsExtraWarning));
      return;
    }

    AIHubTelegram.send(AIHubCalendar.formatDaySchedule(0), AIHubKeyboard.calendarQuick());
  },

  runAiRequest(category, text, opts) {
    AIHubTelegram.typing();
    const res = AIHubAgents.ask(category, text, opts);
    if (!res.ok) {
      if (res.code === "FINANCE_UNKNOWN_PRICE") {
        AIHubTelegram.send(
          "💳 Для выбранной модели отсутствует тариф.\n" +
          "Выберите доступную модель с проверенной стоимостью или настройте тариф.\n\n" +
          (res.error || ""),
          AIHubKeyboard.arenaUnknownPrice()
        );
        return;
      }
      AIHubTelegram.send(res.error);
      return;
    }

    let prefix = AIHubConfig.providerLabel(res.provider) + " · " + res.model;
    if (res.legacyWarning) {
      prefix += "\n⚠️ Используется legacy-URL GigaChat (отключается 25.12.2026).";
    }
    if (res.crossProviderNote) {
      prefix += "\n" + res.crossProviderNote;
    }

    let markup = null;
    if (category === "code" && res.artifactId) {
      markup = AIHubKeyboard.codeActions(res.artifactId);
    } else if (category === "study" && res.session) {
      markup = AIHubKeyboard.studyActions(res.session.id);
    }

    let sent = null;
    // Для длинного кода отправляем файл через sendDocument
    if (category === "code" && res.content.length > AIHUB_APP.TIMING.LONG_CODE_THRESHOLD && res.artifact) {
      const caption = prefix + "\n\n📎 Код подготовлен в файле " + res.artifact.filename +
        "\nКому передать результат? (код НЕ запускался автоматически)";
      sent = AIHubTelegram.sendDocument(
        res.artifact.filename,
        res.artifact.hasCode ? res.artifact.code : res.content,
        caption,
        markup
      );
    } else {
      const fullText = prefix + "\n\n" + res.content +
        (category === "code" ? "\n\nКому передать результат?" : "");
      sent = AIHubTelegram.send(fullText, markup);
    }

    const msgId = sent && sent.message_id ? sent.message_id : null;
    AIHubMemory.appendTurn(res.session, text, res.content, msgId);
  },

  handleMessage(message) {
    const text = String(message.text || "").trim();
    if (!text) return;

    const modeButtons = {
      "🧠 Автоматический режим": "auto",
      "📅 Расписание": "calendar",
      "💻 Код": "code",
      "📚 Учёба": "study",
      "💬 Общение": "chat",
      "/auto": "auto",
      "/calendar": "calendar",
      "/code": "code",
      "/study": "study",
      "/chat": "chat"
    };

    if (text === "/start" || text === "/help") {
      AIHubTelegram.send(
        "◈ AI Hub v" + AIHUB_APP.VERSION + "\n\n" +
        "Персональный ассистент.\n" +
        "Провайдер: " + AIHubConfig.providerLabel() + "\n\n" +
        "/balance · /expenses · /forecast · /lastcost — финансы (0 токенов)\n" +
        "/arena_balance · /giga_balance · /limits · /pricing\n" +
        "/check_giga · /check_arena · /diagnostics · /speed\n" +
        "/app · /app_status · /app_help — Telegram Mini App\n" +
        "/today · /tomorrow · /week · /homework · /conflicts — расписание\n" +
        "/duplicates · /calendar_audit · /pending · /plan · /confirm · /undo\n" +
        "/models · /current_model · /arena_auto · /model_status\n" +
        "/next · /free · /load — анализ дня и недели\n" +
        "/move завтра 3 19:00 — безопасный перенос\n" +
        "/giga · /arena — переключение провайдера\n" +
        "/auto · /code · /study · /chat — режимы\n" +
        "/agents · /chats · /tasks — агенты, диалоги, задачи\n" +
        "/new · /stats · /settings · /export · /cancel",
        AIHubKeyboard.main()
      );
      return;
    }

    if (text === "💰 Баланс") {
      const started = Date.now();
      const finBtn = HubFinanceLocalEngine.handle("/balance", { fromTelegram: true });
      AIHubStats.incLocal();
      const sendStart = Date.now();
      AIHubTelegram.send(finBtn.text, finBtn.markup);
      AIHubPerf.record({
        telegramMessageTime: message.date ? message.date * 1000 : 0,
        processingStartedAt: started,
        command: "/balance",
        provider: "local",
        sendMs: Date.now() - sendStart,
        totalMs: Date.now() - started,
        error: Boolean(finBtn.error)
      });
      return;
    }

    if (text === "🟢 GigaChat" || text === "/giga") { this.switchProvider("giga"); return; }
    if (text === "🔵 Arena API" || text === "/arena") { this.switchProvider("arena"); return; }

    // Локальный движок финансов, диагностики и скорости (выполняется ДО роутера и LLM!)
    const startedAt = Date.now();
    const financialResult = HubFinanceLocalEngine.handle(text, { fromTelegram: true });
    if (financialResult && financialResult.handled) {
      AIHubStats.incLocal();
      const sendStart = Date.now();
      AIHubTelegram.send(financialResult.text, financialResult.markup || HubFinanceKeyboard.main());
      AIHubPerf.record({
        telegramMessageTime: message.date ? message.date * 1000 : 0,
        processingStartedAt: startedAt,
        command: financialResult.command,
        provider: "local",
        sendMs: Date.now() - sendStart,
        totalMs: Date.now() - startedAt,
        error: Boolean(financialResult.error)
      });
      return;
    }

    if (Object.prototype.hasOwnProperty.call(modeButtons, text)) {
      const m = modeButtons[text];
      AIHubConfig.set("MODE", m);
      AIHubTelegram.send(
        "✅ Режим: " + m,
        m === "calendar" ? AIHubKeyboard.calendarQuick() : null
      );
      return;
    }

    if (text === "/app" || text === "/miniapp") {
      if (!AIHubMiniApp.enabled()) {
        AIHubTelegram.send(
          "📱 Telegram Mini App сейчас отключено.\n\n" +
          "Чтобы включить:\n" +
          "1. Разместите интерфейс на HTTPS-хостинге.\n" +
          "2. В панели Dashboard → «📱 Mini App» укажите и подтвердите точный HTTPS URL и включите приложение."
        );
        return;
      }
      try {
        AIHubTelegram.send("🚀 Нажмите кнопку «Открыть AI Hub» на клавиатуре внизу:", AIHubMiniApp.keyboard());
      } catch (e) {
        AIHubTelegram.send("⚠️ Mini App не готово: " + AIHubSecurity.sanitizeError(e) + "\nПроверьте /app_status.");
      }
      return;
    }
    if (text === "/app_status") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubMiniApp.formatStatus());
      return;
    }
    if (text === "/app_help") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubMiniApp.formatHelp());
      return;
    }
    if (text === "/homework") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatHomework());
      return;
    }
    if (text === "/conflicts") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatConflicts());
      return;
    }
    if (text === "/duplicates") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatDuplicates());
      return;
    }
    if (text === "/calendar_audit") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatAudit());
      return;
    }
    if (text === "/pending" || text === "/plan") {
      AIHubStats.incLocal();
      AIHubTelegram.send(this.formatPendingStatus());
      return;
    }
    if (text === "/confirm") {
      AIHubStats.incLocal();
      const pending = AIHubConfig.getJson(AIHubCalendarPlanner.PENDING_KEY, null);
      if (!pending || Date.now() > pending.expires) {
        AIHubTelegram.send(this.formatPendingStatus());
      } else {
        AIHubTelegram.send(
          AIHubCalendarPlanner.formatPreview(pending),
          AIHubKeyboard.confirmPlan(pending.id, pending.needsExtraWarning)
        );
      }
      return;
    }
    if (text === "/undo") {
      AIHubStats.incLocal();
      const lastUndo = AIHubConfig.getJson(AIHubCalendarPlanner.UNDO_KEY, null);
      if (!lastUndo) {
        AIHubTelegram.send("ℹ️ Нет недавнего переноса для отката.");
      } else {
        const res = AIHubCalendarPlanner.undoLast(lastUndo.id);
        AIHubTelegram.send(res.ok ? res.message : res.error);
      }
      return;
    }
    if (text === "/models") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubArena.formatModelsList(), AIHubKeyboard.arenaModelsPicker(AIHubArena.getCachedModels() || ["arena-auto"]));
      return;
    }
    if (text === "/current_model" || text === "/model_status") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubArena.formatModelStatus());
      return;
    }
    if (text === "/arena_auto") {
      AIHubStats.incLocal();
      AIHubArena.selectModel("code", "arena-auto");
      AIHubArena.selectModel("study", "arena-auto");
      AIHubArena.selectModel("chat", "arena-auto");
      AIHubTelegram.send("✅ Установлена модель Arena: arena-auto (в ответах сервер возвращает arena-router).\nПроверьте тарифы: /pricing");
      return;
    }
    if (text === "/cloud") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCloudSafety.formatMenu(), AIHubKeyboard.cloudMenu());
      return;
    }
    if (text === "/cloud_status") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCloudSafety.formatStatus(), AIHubKeyboard.cloudMenu());
      return;
    }
    if (text === "/cloud_limits") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCloudSafety.formatLimits());
      return;
    }
    if (text === "/cloud_usage") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCloudSafety.formatUsage());
      return;
    }
    if (text === "/cloud_off") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCloudSafety.disable().message);
      return;
    }
    if (text === "/cloud_stop") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCloudSafety.emergencyStop().message);
      return;
    }
    if (text === "/today" || text === "📆 Сегодня") {
      AIHubStats.incLocal();
      AIHubConfig.set("LAST_CAL_ACTION", "view_schedule");
      AIHubTelegram.send(AIHubCalendar.formatDaySchedule(0), AIHubKeyboard.calendarQuick());
      return;
    }
    if (text === "/tomorrow" || text === "🌅 Завтра") {
      AIHubStats.incLocal();
      AIHubConfig.set("LAST_CAL_ACTION", "view_schedule");
      AIHubTelegram.send(AIHubCalendar.formatDaySchedule(1), AIHubKeyboard.calendarQuick());
      return;
    }
    if (text === "/week" || text === "🗓 Неделя") {
      AIHubStats.incLocal();
      AIHubConfig.set("LAST_CAL_ACTION", "view_schedule");
      AIHubTelegram.send(AIHubCalendar.formatWeekSchedule(), AIHubKeyboard.calendarQuick());
      return;
    }
    if (text === "/next") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatNextEvent());
      return;
    }
    if (text === "/free") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatFreeSlots(0));
      return;
    }
    if (text === "/load") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatWorkload());
      return;
    }
    if (text === "/stats" || text === "📊 Статистика") {
      AIHubTelegram.send(AIHubStats.formatTelegram());
      return;
    }
    if (text === "/settings" || text === "⚙️ Настройки") {
      AIHubTelegram.send(this.formatSettings(), AIHubKeyboard.main());
      return;
    }
    if (text === "/new" || text === "➕ Новый чат") {
      const cat = AIHubMemory.clearCurrent();
      AIHubTelegram.send("➕ Создан новый диалог (раздел: " + cat + ").");
      return;
    }
    if (text === "/cancel" || text === "❌ Отмена") {
      AIHubConfig.del(AIHubCalendarPlanner.PENDING_KEY);
      AIHubConfig.del(AIHubCalendarPlanner.CHOICE_KEY);
      const ownerId = AIHubConfig.get("OWNER_ID", "");
      if (ownerId && typeof AIHubConversationState !== "undefined") {
        AIHubConversationState.clear(ownerId);
      }
      AIHubTelegram.send("✅ Ожидающее действие отменено.");
      return;
    }
    if (text === "🤖 Мои агенты" || text === "/agents") {
      AIHubTelegram.send(AIHubAgents.formatAgentsList());
      return;
    }
    if (text.indexOf("/newagent ") === 0) {
      const raw = text.slice(10).split("|");
      const res = AIHubAgents.addCustomAgent(raw[0], raw.slice(1).join("|"));
      AIHubTelegram.send(res.ok ? ("✅ Агент создан: " + res.agent.name) : res.error);
      return;
    }
    if (text === "📂 Мои чаты" || text === "/chats") {
      AIHubTelegram.send(AIHubMemory.formatChatsList());
      return;
    }
    if (text === "📋 Задачи" || text === "/tasks") {
      AIHubTelegram.send(AIHubTasks.formatTasks());
      return;
    }
    if (text.indexOf("/task ") === 0) {
      const res = AIHubTasks.addTask(text.slice(6));
      AIHubTelegram.send(res.ok ? ("✅ Задача #" + res.task.id + " добавлена.") : res.error);
      return;
    }
    if (text.indexOf("/done ") === 0) {
      const res = AIHubTasks.completeTask(text.slice(6).trim());
      AIHubTelegram.send(res.ok ? ("☑️ Задача #" + res.task.id + " выполнена.") : res.error);
      return;
    }
    if (text === "/export") {
      AIHubTelegram.sendDocument(
        "ai-hub-settings.json",
        JSON.stringify(AIHubConfig.exportSafe(), null, 2),
        "📦 Экспорт настроек без секретов."
      );
      return;
    }
    if (text.indexOf("/move ") === 0) {
      AIHubStats.incLocal();
      this.handleCalendarText(text);
      return;
    }
    if (text.indexOf("/") === 0) {
      AIHubTelegram.send("Неизвестная команда. Напиши /help.");
      return;
    }

    // 5. Незавершённый многошаговый диалог (короткие ответы: «17:00», «на час», «в основной», «да», «нет»)
    const ownerIdForDialog = String(message.from && message.from.id || "");
    if (ownerIdForDialog && typeof AIHubConversationState !== "undefined") {
      const activeState = AIHubConversationState.get(ownerIdForDialog);
      if (activeState && this.handleActiveDialogReply(text, ownerIdForDialog, activeState)) {
        AIHubStats.incLocal();
        return;
      }
    }

    // 6–12. Единый SmartIntent (0 токенов LLM: план -> календарь -> приветствия)
    if (typeof AIHubSmartIntent !== "undefined") {
      const si = AIHubSmartIntent.detect(text);
      if (si.intent === "CANCEL_PLAN") {
        AIHubStats.incLocal();
        AIHubConfig.del(AIHubCalendarPlanner.PENDING_KEY);
        AIHubConfig.del(AIHubCalendarPlanner.CHOICE_KEY);
        if (ownerIdForDialog) AIHubConversationState.clear(ownerIdForDialog);
        AIHubTelegram.send("❌ Подготовленные изменения отменены. ⚡ Использовано 0 токенов.");
        return;
      }
      if (si.intent === "APPLY_PLAN" || si.intent === "CONFIRMATION") {
        const pending = AIHubConfig.getJson(AIHubCalendarPlanner.PENDING_KEY, null);
        if (pending && Date.now() <= pending.expires) {
          AIHubStats.incLocal();
          AIHubTelegram.send(
            AIHubCalendarPlanner.formatPreview(pending),
            AIHubKeyboard.confirmPlan(pending.id, pending.needsExtraWarning)
          );
          return;
        }
        if (si.intent === "APPLY_PLAN") {
          AIHubStats.incLocal();
          AIHubTelegram.send(this.formatPendingStatus() + "\n⚡ Использовано 0 токенов.");
          return;
        }
      }
      if (si.intent === "DUPLICATES") {
        AIHubStats.incLocal();
        AIHubTelegram.send(AIHubCalendar.formatDuplicates());
        return;
      }
      if (si.intent === "CREATE_EVENT") {
        AIHubStats.incLocal();
        this.startCreateEventDraft(text, ownerIdForDialog);
        return;
      }
      if (si.intent === "REBUILD_SCHEDULE") {
        AIHubStats.incLocal();
        this.handleRebuildSchedule(text, ownerIdForDialog);
        return;
      }
      if (si.intent === "CLARIFY") {
        AIHubStats.incLocal();
        AIHubTelegram.send(
          "⚠️ В запросе есть ограничения/отрицания или несколько действий.\n" +
          "Тренировка и подготовка ко сну защищены.\n" +
          "Уточни, какое одно действие нужно выполнить первым. Изменения не внесены.\n⚡ Использовано 0 токенов."
        );
        return;
      }
      if (si.intent === "MOVE_EVENT" || si.intent === "DELETE_EVENT" || si.intent === "UPDATE_EVENT") {
        AIHubStats.incLocal();
        this.handleCalendarText(text);
        return;
      }
      if (si.intent === "VIEW_SCHEDULE" || si.intent === "FREE_TIME") {
        AIHubStats.incLocal();
        AIHubConfig.set("LAST_CAL_ACTION", "view_schedule");
        this.handleCalendarText(text);
        return;
      }
      if (si.intent === "GREETING" && typeof AIHubLocalConversation !== "undefined") {
        const conv = AIHubLocalConversation.handle(text);
        if (conv && conv.handled) {
          AIHubStats.incLocal();
          AIHubTelegram.send(conv.text);
          return;
        }
      }
    }

    // 13. Обычное сообщение -> маршрутизатор (LLM только когда действительно нужно)
    const routed = AIHubRouter.route(message);
    if (routed.category === "unknown") {
      const tok = AIHubRouter.savePendingPrompt(text);
      AIHubTelegram.send("Уточни, куда направить запрос:", AIHubKeyboard.disambiguate(tok));
      return;
    }
    if (routed.category === "calendar") {
      AIHubStats.incLocal();
      this.handleCalendarText(text);
      return;
    }
    this.runAiRequest(routed.category, text, {
      replySession: routed.replySession,
      isContinuation: Boolean(routed.isContinuation)
    });
  }
};
