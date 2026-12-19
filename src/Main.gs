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

    if (cmd === "/today") AIHubTelegram.send(AIHubCalendar.formatDaySchedule(0), AIHubKeyboard.calendarQuick());
    else if (cmd === "/tomorrow") AIHubTelegram.send(AIHubCalendar.formatDaySchedule(1), AIHubKeyboard.calendarQuick());
    else if (cmd === "/week") AIHubTelegram.send(AIHubCalendar.formatWeekSchedule(), AIHubKeyboard.calendarQuick());
    else if (cmd === "/next") AIHubTelegram.send(AIHubCalendar.formatNextEvent());
    else if (cmd === "/free") AIHubTelegram.send(AIHubCalendar.formatFreeSlots(0));
    else if (cmd === "/homework") AIHubTelegram.send(AIHubCalendar.formatHomework());
    else if (cmd === "/conflicts") AIHubTelegram.send(AIHubCalendar.formatConflicts());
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
    AIHubTelegram.send(
      "🟢 GigaChat активирован.\n" +
      "Обращения к Arena API остановлены."
    );
  },

  handleCallback(data) {
    const parts = String(data || "").split(":");
    const kind = parts[0];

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
    if (text === "/today" || text === "📆 Сегодня") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatDaySchedule(0), AIHubKeyboard.calendarQuick());
      return;
    }
    if (text === "/tomorrow" || text === "🌅 Завтра") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatDaySchedule(1), AIHubKeyboard.calendarQuick());
      return;
    }
    if (text === "/week" || text === "🗓 Неделя") {
      AIHubStats.incLocal();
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

    // Обычное сообщение -> маршрутизатор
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
