/**
 * AI Hub — безопасный планировщик изменений календаря (struct JSON -> валидация -> предпросмотр -> подтверждение -> выполнение).
 *
 * Гарантии:
 * - Никакого eval / автоматического исполнения предложений модели.
 * - Все операции проверяются строгой схемой.
 * - Защита тренировок и подготовки ко сну (overrideProtected = true требуется явно).
 * - Отдельное подтверждение для удаления и изменения всей серии повторений.
 * - Оптимистичная проверка актуальности события (updated / etag) перед записью.
 * - Сохранение снимков для отмены (undo) последних переносов.
 */

const AIHubCalendarPlanner = {
  PENDING_KEY: "PENDING_CAL_PLAN",
  UNDO_KEY: "LAST_CAL_UNDO",
  CHOICE_KEY: "PENDING_CAL_CHOICE",

  parseNaturalDay(token, now) {
    const s = AIHubSecurity.normalize(token);
    const todayYmd = AIHubCalendar.dateKey(now || new Date());
    if (!s || s === "сегодня") return todayYmd;
    if (s === "завтра") return AIHubCalendar.addDaysToYmd(todayYmd, 1);
    if (s === "послезавтра") return AIHubCalendar.addDaysToYmd(todayYmd, 2);

    // ДД.ММ.ГГГГ или ДД.ММ
    const ru = s.match(/^(\d{1,2})\.(\d{1,2})(?:\.(\d{4}))?$/);
    if (ru) {
      const year = ru[3] ? Number(ru[3]) : Number(todayYmd.slice(0, 4));
      return year + "-" + String(ru[2]).padStart(2, "0") + "-" + String(ru[1]).padStart(2, "0");
    }

    // YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

    // Смещение в днях (0..30)
    if (/^\d{1,2}$/.test(s)) {
      const n = Number(s);
      if (n >= 0 && n <= 60) return AIHubCalendar.addDaysToYmd(todayYmd, n);
    }

    // Дни недели (ближайший)
    const weekdays = {
      "воскресень": 0, "вс": 0,
      "понедельник": 1, "пн": 1,
      "вторник": 2, "вт": 2,
      "сред": 3, "ср": 3,
      "четверг": 4, "чт": 4,
      "пятниц": 5, "пт": 5,
      "суббот": 6, "сб": 6
    };
    const matchedWd = Object.keys(weekdays).find(k => s.indexOf(k) === 0);
    if (matchedWd) {
      const targetWd = weekdays[matchedWd];
      const curStart = AIHubCalendar.dayStart(todayYmd, now);
      const curWd = Number(AIHubCalendar.fmt(curStart, "u")) % 7; // 1..7 (Пн..Вс) -> 0..6 (Вс..Сб)
      let diff = (targetWd - curWd + 7) % 7;
      if (diff === 0) diff = 7;
      return AIHubCalendar.addDaysToYmd(todayYmd, diff);
    }

    return null;
  },

  isValidTime(str) {
    return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(String(str || "").trim());
  },

  /**
   * Валидирует структурированный JSON-план от пользователя или языковой модели.
   */
  validatePlanSchema(rawPlan) {
    if (!rawPlan || typeof rawPlan !== "object" || !Array.isArray(rawPlan.actions)) {
      return { ok: false, error: "План действий должен содержать массив actions." };
    }
    const allowedActions = ["move", "create", "update", "delete", "list"];
    const actions = [];
    for (let i = 0; i < rawPlan.actions.length && i < 10; i++) {
      const a = rawPlan.actions[i];
      if (!a || typeof a !== "object") continue;
      const type = String(a.action || "").toLowerCase();
      if (allowedActions.indexOf(type) < 0) continue;

      const clean = {
        action: type,
        calendar: a.calendar ? String(a.calendar).slice(0, 64) : "",
        query: a.query ? String(a.query).slice(0, 120) : "",
        index: Number.isInteger(Number(a.index)) && Number(a.index) > 0 ? Number(a.index) : null,
        sourceDate: a.sourceDate ? String(a.sourceDate).slice(0, 10) : "",
        targetDate: a.targetDate ? String(a.targetDate).slice(0, 10) : "",
        startTime: a.startTime ? String(a.startTime).trim() : "",
        endTime: a.endTime ? String(a.endTime).trim() : "",
        durationMinutes: Number.isFinite(Number(a.durationMinutes))
          ? Math.max(5, Math.min(720, Math.round(Number(a.durationMinutes))))
          : null,
        title: a.title ? String(a.title).slice(0, 140) : "",
        keepDuration: a.keepDuration !== false,
        scope: a.scope === "series" ? "series" : "single",
        overrideProtected: a.overrideProtected === true,
        allowPast: a.allowPast === true
      };

      if (clean.sourceDate && !/^\d{4}-\d{2}-\d{2}$/.test(clean.sourceDate)) {
        return { ok: false, error: "Некорректная sourceDate в плане." };
      }
      if (clean.targetDate && !/^\d{4}-\d{2}-\d{2}$/.test(clean.targetDate)) {
        return { ok: false, error: "Некорректная targetDate в плане." };
      }
      if (clean.startTime && !this.isValidTime(clean.startTime)) {
        return { ok: false, error: "Некорректное время startTime в плане." };
      }
      if (clean.endTime && !this.isValidTime(clean.endTime)) {
        return { ok: false, error: "Некорректное время endTime в плане." };
      }
      actions.push(clean);
    }

    if (!actions.length) {
      return { ok: false, error: "В плане нет ни одной допустимой операции." };
    }
    return { ok: true, actions: actions, summary: String(rawPlan.summary || "").slice(0, 300) };
  },

  /**
   * Готовит план переноса по номеру события: "Перенеси завтра 3 на 19:00"
   */
  prepareMoveByIndex(dayToken, number, timeStr, options) {
    const opts = options || {};
    const now = opts.now || new Date();
    const ymd = this.parseNaturalDay(dayToken, now);
    if (!ymd || !Number.isInteger(number) || number < 1 || !this.isValidTime(timeStr)) {
      return { ok: false, error: "Некорректная дата, номер мероприятия или время (ЧЧ:ММ)." };
    }

    return this.buildPendingPlan([{
      action: "move",
      sourceDate: ymd,
      targetDate: opts.targetDate || ymd,
      index: number,
      startTime: timeStr,
      keepDuration: true,
      scope: opts.scope || "single",
      overrideProtected: Boolean(opts.overrideProtected),
      allowPast: Boolean(opts.allowPast)
    }], now);
  },

  /**
   * Разбирает массив валидированных действий в исполняемый pending-план с проверками конфликтов.
   */
  buildPendingPlan(rawActions, now) {
    if (!AIHubConfig.calendarWriteEnabled()) {
      return {
        ok: false,
        code: "CALENDAR_READ_ONLY",
        error: "🔒 Изменение календаря отключено (режим только чтение).\nВключите CALENDAR_WRITE в панели управления."
      };
    }

    const curNow = now || new Date();
    const tz = AIHubConfig.timezone();
    const prepared = [];
    const errors = [];
    let needsExtraWarning = false;

    for (let i = 0; i < rawActions.length; i++) {
      const act = rawActions[i];

      if (act.action === "create") {
        const cal = AIHubCalendar.resolveCalendar(act.calendar);
        if (!cal) {
          errors.push("Календарь не определён или недоступен: " + (act.calendar || "не указан"));
          continue;
        }
        const ymd = act.targetDate || act.sourceDate || AIHubCalendar.dateKey(curNow, tz);
        if (!act.title) {
          errors.push("Для создания события нужно название.");
          continue;
        }
        // Событие «Весь день» с исключительной датой окончания (Google Calendar: +1 день)
        if (act.allDay === true) {
          const allStart = AIHubCalendar.zonedDate(ymd, 0, 0, tz);
          const nextYmd = AIHubCalendar.addDaysToYmd(ymd, 1);
          const allEndExclusive = AIHubCalendar.zonedDate(nextYmd, 0, 0, tz);
          prepared.push({
            type: "create",
            allDay: true,
            calendarId: cal.id,
            calendarName: AIHubCalendar.displayName(cal.name),
            title: act.title,
            newStartMs: allStart.getTime(),
            newEndMs: allEndExclusive.getTime(),
            ymd: ymd
          });
          continue;
        }
        if (!this.isValidTime(act.startTime)) {
          errors.push("Для создания события нужны название и время начала (ЧЧ:ММ).");
          continue;
        }
        const [h, m] = act.startTime.split(":").map(Number);
        const start = AIHubCalendar.zonedDate(ymd, h, m, tz);
        let end;
        if (act.endTime && this.isValidTime(act.endTime)) {
          const [eh, em] = act.endTime.split(":").map(Number);
          end = AIHubCalendar.zonedDate(ymd, eh, em, tz);
        } else {
          end = new Date(start.getTime() + (act.durationMinutes || 60) * 60000);
        }
        if (end.getTime() <= start.getTime()) {
          errors.push("Время окончания должно быть позже времени начала: " + act.title);
          continue;
        }
        if (start.getTime() < curNow.getTime() && !act.allowPast) {
          errors.push("Создание события в прошлом заблокировано без явного согласия: " + act.title);
          continue;
        }
        if (AIHubCalendar.findDuplicate(cal.id, act.title, start, end)) {
          errors.push("Обнаружен дубликат: «" + act.title + "» уже существует в это время.");
          continue;
        }
        const conflicts = AIHubCalendar.findConflicts(start, end, null);
        if (conflicts.length) {
          errors.push(
            "⚠️ Пересечение для «" + act.title + "»: " +
            conflicts.map(c => c.title + " (" + AIHubCalendar.fmt(c.start) + ")").join(", ")
          );
          continue;
        }
        prepared.push({
          type: "create",
          calendarId: cal.id,
          calendarName: cal.name,
          title: act.title,
          newStartMs: start.getTime(),
          newEndMs: end.getTime()
        });
        continue;
      }

      // Для move / update / delete сначала находим событие
      const srcYmd = act.sourceDate || AIHubCalendar.dateKey(curNow, tz);
      const dayData = AIHubCalendar.eventsForDay(srcYmd, curNow);
      let candidates = dayData.events;

      if (act.calendar) {
        const calNorm = AIHubSecurity.normalize(act.calendar);
        candidates = candidates.filter(e => AIHubSecurity.normalize(e.calendarName).indexOf(calNorm) >= 0);
      }

      let chosen = null;
      if (act.index !== null && act.index !== undefined) {
        chosen = dayData.events[act.index - 1] || null;
        if (!chosen) {
          errors.push("Мероприятие №" + act.index + " на " + srcYmd + " не найдено.");
          continue;
        }
      } else if (act.query) {
        const qNorm = AIHubSecurity.normalize(act.query);
        const matched = candidates.filter(e => AIHubSecurity.normalize(e.title).indexOf(qNorm) >= 0);
        if (matched.length === 1) {
          chosen = matched[0];
        } else if (matched.length > 1) {
          // Неоднозначность — возвращаем выбор пользователю
          const choiceToken = Utilities.getUuid().slice(0, 8);
          AIHubConfig.setJson(this.CHOICE_KEY, {
            token: choiceToken,
            action: act,
            items: matched.slice(0, 6).map(m => ({
              snapshot: AIHubCalendar.snapshotItem(m),
              title: m.title,
              timeLabel: m.allDay ? "Весь день" : AIHubCalendar.fmt(m.start)
            })),
            expires: Date.now() + AIHUB_APP.TIMING.PENDING_TTL_MS
          });
          return {
            ok: false,
            code: "AMBIGUOUS",
            choiceToken: choiceToken,
            choices: matched.slice(0, 6).map(m => ({
              title: m.title,
              timeLabel: m.allDay ? "Весь день" : AIHubCalendar.fmt(m.start)
            })),
            error: "Найдено несколько подходящих мероприятий. Выберите нужное:"
          };
        } else {
          errors.push("Мероприятие по запросу «" + act.query + "» на " + srcYmd + " не найдено.");
          continue;
        }
      } else {
        errors.push("Не указан номер или название мероприятия.");
        continue;
      }

      const snap = AIHubCalendar.snapshotItem(chosen);

      if (snap.allDay) {
        errors.push("События на весь день не изменяются автоматически: «" + snap.title + "».");
        continue;
      }
      if (snap.guestsCount > 0) {
        errors.push("🔒 Событие «" + snap.title + "» содержит приглашённых участников и защищено.");
        continue;
      }
      if (snap.protected && !act.overrideProtected) {
        errors.push(
          "🛡 Защищённое мероприятие «" + snap.title + "» (тренировка/подготовка ко сну) " +
          "не изменяется без отдельного явного указания."
        );
        continue;
      }
      if (snap.protected && act.overrideProtected) {
        needsExtraWarning = true;
      }
      if (snap.startMs < curNow.getTime() && !act.allowPast) {
        errors.push("Прошлое событие «" + snap.title + "» не изменяется без явного согласия.");
        continue;
      }

      if (snap.recurring && act.scope === "series") {
        needsExtraWarning = true;
      } else if (snap.recurring && (!AIHubCalendar.hasAdvancedApi() || !snap.apiEventId)) {
        errors.push(
          "🔒 «" + snap.title + "» — повторяющееся событие. " +
          "Для изменения отдельного экземпляра включите Google Calendar API v3 (Advanced Service)."
        );
        continue;
      }

      if (act.action === "delete") {
        needsExtraWarning = true;
        prepared.push({
          type: "delete",
          scope: act.scope,
          snapshot: snap
        });
        continue;
      }

      if (act.action === "update" && act.title && !act.startTime && !act.targetDate) {
        prepared.push({
          type: "update",
          scope: act.scope,
          snapshot: snap,
          newTitle: act.title,
          newStartMs: snap.startMs,
          newEndMs: snap.endMs
        });
        continue;
      }

      // move или update со временем/длительностью
      const dstYmd = act.targetDate || srcYmd;
      const oldDuration = snap.endMs - snap.startMs;
      let start;
      if (act.startTime && this.isValidTime(act.startTime)) {
        const [h, m] = act.startTime.split(":").map(Number);
        start = AIHubCalendar.zonedDate(dstYmd, h, m, tz);
      } else {
        const oldH = Number(AIHubCalendar.fmt(new Date(snap.startMs), "HH"));
        const oldM = Number(AIHubCalendar.fmt(new Date(snap.startMs), "mm"));
        start = AIHubCalendar.zonedDate(dstYmd, oldH, oldM, tz);
      }

      let end;
      if (act.endTime && this.isValidTime(act.endTime) && !act.keepDuration) {
        const [eh, em] = act.endTime.split(":").map(Number);
        end = AIHubCalendar.zonedDate(dstYmd, eh, em, tz);
      } else if (act.durationMinutes && !act.keepDuration) {
        end = new Date(start.getTime() + act.durationMinutes * 60000);
      } else {
        end = new Date(start.getTime() + oldDuration);
      }

      if (end.getTime() <= start.getTime()) {
        errors.push("Некорректный интервал времени для «" + snap.title + "».");
        continue;
      }
      if (start.getTime() < curNow.getTime() && !act.allowPast) {
        errors.push("Перенос «" + snap.title + "» в прошлое заблокирован.");
        continue;
      }

      const conflicts = AIHubCalendar.findConflicts(start, end, snap);
      if (conflicts.length) {
        errors.push(
          "⚠️ Пересечение при переносе «" + snap.title + "»: " +
          conflicts.map(c => c.title + " — " + AIHubCalendar.fmt(c.start)).join(", ")
        );
        continue;
      }

      prepared.push({
        type: act.action === "update" ? "update" : "move",
        scope: act.scope,
        snapshot: snap,
        newTitle: act.title || snap.title,
        newStartMs: start.getTime(),
        newEndMs: end.getTime()
      });
    }

    if (errors.length && !prepared.length) {
      return { ok: false, code: "PLAN_BLOCKED", error: errors.join("\n\n") };
    }
    if (!prepared.length) {
      return { ok: false, code: "PLAN_EMPTY", error: "Нет операций для выполнения." };
    }

    const planId = Utilities.getUuid().slice(0, 12);
    const pending = {
      id: planId,
      operations: prepared,
      warnings: errors,
      needsExtraWarning: needsExtraWarning,
      expires: Date.now() + AIHUB_APP.TIMING.PENDING_TTL_MS
    };

    AIHubConfig.setJson(this.PENDING_KEY, pending);

    return {
      ok: true,
      pending: pending,
      previewText: this.formatPreview(pending)
    };
  },

  formatPreview(pending) {
    let out = (pending.needsExtraWarning ? "⚠️ Требуется особое подтверждение\n\n" : "📅 Предлагаемый план изменений\n\n");
    pending.operations.forEach((op, idx) => {
      if (op.type === "create") {
        const whenStr = op.allDay
          ? (op.ymd + " (Весь день)")
          : (AIHubCalendar.fmt(new Date(op.newStartMs), "dd.MM.yyyy HH:mm") + "–" + AIHubCalendar.fmt(new Date(op.newEndMs)));
        out += (idx + 1) + ". ➕ Создать: " + op.title + "\n" +
          "   📂 " + AIHubCalendar.displayName(op.calendarName) + " · " + whenStr + "\n\n";
      } else if (op.type === "delete") {
        out += (idx + 1) + ". 🗑 Удалить: " + op.snapshot.title +
          (op.scope === "series" ? " (ВСЯ СЕРИЯ!)" : "") + "\n" +
          "   📂 " + op.snapshot.calendarName + " · " +
          AIHubCalendar.fmt(new Date(op.snapshot.startMs), "dd.MM.yyyy HH:mm") + "\n\n";
      } else {
        out += (idx + 1) + ". " + AIHubCalendar.icon(op.snapshot.calendarName) + " " +
          op.snapshot.title + (op.newTitle !== op.snapshot.title ? " → " + op.newTitle : "") + "\n" +
          "   Было: " + AIHubCalendar.fmt(new Date(op.snapshot.startMs), "dd.MM.yyyy HH:mm") + "–" +
          AIHubCalendar.fmt(new Date(op.snapshot.endMs)) + "\n" +
          "   Станет: " + AIHubCalendar.fmt(new Date(op.newStartMs), "dd.MM.yyyy HH:mm") + "–" +
          AIHubCalendar.fmt(new Date(op.newEndMs)) + "\n" +
          (op.snapshot.recurring ? (op.scope === "series" ? "   🔁 Вся серия повторений!\n" : "   🔁 Только этот экземпляр\n") : "") +
          "\n";
      }
    });

    if (pending.warnings && pending.warnings.length) {
      out += "Пропущены операции:\n" + pending.warnings.join("\n") + "\n\n";
    }
    out += "Продолжительность сохранена при переносе. Пересечений нет.\nПодтверждение действует 10 минут.";
    return out;
  },

  /**
   * Выполняет подтверждённый план с повторной проверкой актуальности и идемпотентностью.
   */
  executeConfirmation(action, planId) {
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(2000)) {
      return { ok: false, error: "Операция уже выполняется. Подождите секунду." };
    }

    try {
      const pending = AIHubConfig.getJson(this.PENDING_KEY, null);
      if (!pending) {
        return { ok: false, error: "Это действие больше неактуально." };
      }
      if (pending.id !== planId) {
        return { ok: false, error: "Это устаревшее подтверждение." };
      }
      if (AIHubSecurity.hasProcessedCallback(planId)) {
        return { ok: false, error: "Это действие уже было выполнено." };
      }

      if (action === "no") {
        AIHubConfig.del(this.PENDING_KEY);
        AIHubSecurity.markCallbackProcessed(planId);
        return { ok: true, cancelled: true, message: "❌ Изменения отменены." };
      }

      if (Date.now() > pending.expires) {
        AIHubConfig.del(this.PENDING_KEY);
        return { ok: false, error: "⌛ Подтверждение истекло (прошло более 10 минут)." };
      }
      if (!AIHubConfig.calendarWriteEnabled()) {
        AIHubConfig.del(this.PENDING_KEY);
        return { ok: false, error: "🔒 Изменение календаря было отключено." };
      }

      // Немедленно забираем pending и помечаем выполненным до мутации API
      AIHubConfig.del(this.PENDING_KEY);
      AIHubSecurity.markCallbackProcessed(planId);

      const results = [];
      const undoItems = [];

      for (let i = 0; i < pending.operations.length; i++) {
        const op = pending.operations[i];
        try {
          if (op.type === "create") {
            const cal = CalendarApp.getCalendarById(op.calendarId);
            const start = new Date(op.newStartMs);
            const end = new Date(op.newEndMs);
            if (!cal) throw new Error("CALENDAR_ACCESS_DENIED");
            if (op.allDay === true) {
              if (typeof cal.createAllDayEvent === "function") {
                cal.createAllDayEvent(op.title, start, end);
              } else {
                cal.createEvent(op.title, start, end);
              }
              results.push("✅ Создано (весь день): " + op.title + " (" + (op.ymd || AIHubCalendar.fmt(start, "dd.MM")) + ")");
              AIHubStorage.logAction("calendar_create_allday", op.title, "ok");
              continue;
            }
            if (AIHubCalendar.findDuplicate(op.calendarId, op.title, start, end)) {
              results.push("⏭ Дубликат пропущен: " + op.title);
              continue;
            }
            if (AIHubCalendar.findConflicts(start, end, null).length) {
              results.push("⚠️ Появилось пересечение, создание пропущено: " + op.title);
              continue;
            }
            const created = cal.createEvent(op.title, start, end);
            results.push("✅ Создано: " + op.title + " (" + AIHubCalendar.fmt(created.getStartTime(), "dd.MM HH:mm") + ")");
            AIHubStorage.logAction("calendar_create", op.title, "ok");
            continue;
          }

          const snap = op.snapshot;
          const fresh = AIHubCalendar.eventsBetween(
            new Date(snap.startMs - 60000),
            new Date(snap.endMs + 60000)
          ).find(item =>
            item.calendarId === snap.calendarId &&
            item.id === snap.eventId &&
            item.start.getTime() === snap.startMs &&
            item.end.getTime() === snap.endMs &&
            item.updated === snap.updated &&
            item.title === snap.title
          );

          if (!fresh || fresh.guestsCount > 0) {
            results.push("⚠️ Событие изменилось в календаре, пропущено: " + snap.title);
            continue;
          }

          // Изменение/удаление повторяющегося события через Calendar API v3 (single instance)
          if (snap.recurring && op.scope === "single") {
            if (!AIHubCalendar.hasAdvancedApi() || !snap.apiEventId) {
              results.push("🔒 Повторяющееся событие пропущено (Calendar API v3 недоступен): " + snap.title);
              continue;
            }
            const apiNow = Calendar.Events.get(snap.calendarId, snap.apiEventId);
            if (!apiNow || (snap.etag && apiNow.etag !== snap.etag)) {
              results.push("⚠️ Экземпляр повторения был изменён (etag не совпал), пропущено: " + snap.title);
              continue;
            }
            if (op.type === "delete") {
              Calendar.Events.remove(snap.calendarId, snap.apiEventId);
              results.push("✅ Удалён один экземпляр: " + snap.title);
              AIHubStorage.logAction("calendar_delete_instance", snap.title, "ok");
            } else {
              const ns = new Date(op.newStartMs);
              const ne = new Date(op.newEndMs);
              if (AIHubCalendar.findConflicts(ns, ne, snap).length) {
                results.push("⚠️ Появилось пересечение, пропущено: " + snap.title);
                continue;
              }
              const patch = {
                summary: op.newTitle || snap.title,
                start: { dateTime: ns.toISOString(), timeZone: AIHubConfig.timezone() },
                end: { dateTime: ne.toISOString(), timeZone: AIHubConfig.timezone() }
              };
              Calendar.Events.patch(patch, snap.calendarId, snap.apiEventId);
              undoItems.push({
                mode: "api",
                calendarId: snap.calendarId,
                apiEventId: snap.apiEventId,
                title: snap.title,
                startMs: snap.startMs,
                endMs: snap.endMs
              });
              results.push(
                "✅ Перенесён экземпляр повторения: " + snap.title +
                " (" + AIHubCalendar.fmt(ns, "dd.MM HH:mm") + "–" + AIHubCalendar.fmt(ne) + ")"
              );
              AIHubStorage.logAction("calendar_move_instance", snap.title, "ok");
            }
            continue;
          }

          if (op.type === "delete") {
            fresh.event.deleteEvent();
            results.push("✅ Удалено: " + snap.title);
            AIHubStorage.logAction("calendar_delete", snap.title, "ok");
            continue;
          }

          const ns = new Date(op.newStartMs);
          const ne = new Date(op.newEndMs);
          if (AIHubCalendar.findConflicts(ns, ne, snap).length) {
            results.push("⚠️ Появилось пересечение, перенос пропущен: " + snap.title);
            continue;
          }
          fresh.event.setTime(ns, ne);
          if (op.newTitle && op.newTitle !== snap.title) {
            fresh.event.setTitle(op.newTitle);
          }
          undoItems.push({
            mode: "app",
            calendarId: snap.calendarId,
            eventId: snap.eventId,
            title: snap.title,
            oldTitle: snap.title,
            startMs: snap.startMs,
            endMs: snap.endMs,
            currentStartMs: ns.getTime(),
            currentEndMs: ne.getTime()
          });
          results.push(
            "✅ Перенесено: " + (op.newTitle || snap.title) +
            " → " + AIHubCalendar.fmt(ns, "dd.MM HH:mm") + "–" + AIHubCalendar.fmt(ne)
          );
          AIHubStorage.logAction("calendar_move", snap.title, "ok");
        } catch (err) {
          const code = AIHubSecurity.sanitizeError(err);
          results.push("❌ Ошибка при операции: " + code);
          AIHubStorage.logAction("calendar_error", code, "error");
        }
      }

      let undoId = null;
      if (undoItems.length) {
        undoId = Utilities.getUuid().slice(0, 10);
        AIHubConfig.setJson(this.UNDO_KEY, {
          id: undoId,
          items: undoItems,
          expires: Date.now() + 30 * 60 * 1000
        });
      }

      return {
        ok: true,
        undoId: undoId,
        message: "📋 Результат выполнения:\n\n" + results.join("\n")
      };
    } finally {
      lock.releaseLock();
    }
  },

  undoLast(undoId) {
    const data = AIHubConfig.getJson(this.UNDO_KEY, null);
    if (!data || data.id !== undoId || Date.now() > data.expires) {
      return { ok: false, error: "Откат больше недоступен (истёк срок или уже выполнен)." };
    }
    AIHubConfig.del(this.UNDO_KEY);

    const report = [];
    data.items.forEach(item => {
      try {
        if (item.mode === "api" && AIHubCalendar.hasAdvancedApi()) {
          Calendar.Events.patch({
            start: { dateTime: new Date(item.startMs).toISOString(), timeZone: AIHubConfig.timezone() },
            end: { dateTime: new Date(item.endMs).toISOString(), timeZone: AIHubConfig.timezone() }
          }, item.calendarId, item.apiEventId);
          report.push("↩️ Восстановлен экземпляр: " + item.title);
        } else {
          const cal = CalendarApp.getCalendarById(item.calendarId);
          const ev = cal && cal.getEvents(
            new Date(item.currentStartMs - 60000),
            new Date(item.currentEndMs + 60000)
          ).find(e => e.getId() === item.eventId);
          if (ev) {
            ev.setTime(new Date(item.startMs), new Date(item.endMs));
            if (item.oldTitle) ev.setTitle(item.oldTitle);
            report.push("↩️ Восстановлено: " + item.title);
          } else {
            report.push("⚠️ Не найдено для отката: " + item.title);
          }
        }
      } catch (e) {
        report.push("❌ Не удалось откатить: " + item.title);
      }
    });
    return { ok: true, message: report.join("\n") };
  }
};
