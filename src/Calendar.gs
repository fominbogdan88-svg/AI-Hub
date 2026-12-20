/**
 * AI Hub — модуль работы с Google Calendar (CalendarApp + опционально Calendar API v3).
 *
 * Гарантии безопасности:
 * - По умолчанию календарь работает только для чтения (CALENDAR_WRITE = false).
 * - Точная арифметика дат в часовом поясе Asia/Krasnoyarsk (переходы месяцев и лет).
 * - Защита тренировок и подготовки ко сну от случайного изменения.
 * - Проверка пересечений по ВСЕМ выбранным календарям.
 * - Проверка дубликатов при создании.
 * - Изменение отдельного экземпляра повторяющегося события через Calendar API v3
 *   с проверкой etag (если Advanced Service подключён).
 */

const AIHubCalendar = {
  /**
   * Возвращает смещение часового пояса в минутах (например, Asia/Krasnoyarsk -> +420).
   */
  tzOffsetMinutes(date, tz) {
    const zone = tz || AIHubConfig.timezone();
    const raw = Utilities.formatDate(date || new Date(), zone, "Z"); // например "+0700"
    const m = String(raw).match(/^([+-])(\d{2})(\d{2})$/);
    if (!m) return 0;
    const sign = m[1] === "-" ? -1 : 1;
    return sign * (Number(m[2]) * 60 + Number(m[3]));
  },

  /**
   * Возвращает строковую дату YYYY-MM-DD в заданном часовом поясе.
   */
  dateKey(date, tz) {
    return Utilities.formatDate(date || new Date(), tz || AIHubConfig.timezone(), "yyyy-MM-dd");
  },

  /**
   * Строит Date для конкретной локальной даты/времени в целевом часовом поясе.
   * Корректно работает при переходах между месяцами и годами независимо от TZ хоста.
   */
  zonedDate(ymd, hh, mm, tz) {
    const parts = String(ymd).split("-").map(Number);
    if (parts.length !== 3 || parts.some(n => !Number.isFinite(n))) {
      throw new Error("CALENDAR_INVALID_DATE");
    }
    const utcGuess = Date.UTC(parts[0], parts[1] - 1, parts[2], Number(hh) || 0, Number(mm) || 0, 0, 0);
    const zone = tz || AIHubConfig.timezone();
    let offsetMin = this.tzOffsetMinutes(new Date(utcGuess), zone);
    let ts = utcGuess - offsetMin * 60000;
    // Второй проход для точности на границах DST (для Красноярска смещение стабильно UTC+7)
    const offsetMin2 = this.tzOffsetMinutes(new Date(ts), zone);
    if (offsetMin2 !== offsetMin) {
      ts = utcGuess - offsetMin2 * 60000;
    }
    return new Date(ts);
  },

  addDaysToYmd(ymd, offset) {
    const parts = String(ymd).split("-").map(Number);
    const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + Number(offset || 0)));
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    const day = String(d.getUTCDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  },

  dayStart(offsetOrYmd, now) {
    const tz = AIHubConfig.timezone();
    const ymd = typeof offsetOrYmd === "string" && /^\d{4}-\d{2}-\d{2}$/.test(offsetOrYmd)
      ? offsetOrYmd
      : this.addDaysToYmd(this.dateKey(now || new Date(), tz), Number(offsetOrYmd) || 0);
    return this.zonedDate(ymd, 0, 0, tz);
  },

  dayRange(offsetOrYmd, now) {
    const tz = AIHubConfig.timezone();
    const ymd = typeof offsetOrYmd === "string" && /^\d{4}-\d{2}-\d{2}$/.test(offsetOrYmd)
      ? offsetOrYmd
      : this.addDaysToYmd(this.dateKey(now || new Date(), tz), Number(offsetOrYmd) || 0);
    return {
      ymd: ymd,
      start: this.zonedDate(ymd, 0, 0, tz),
      end: this.zonedDate(this.addDaysToYmd(ymd, 1), 0, 0, tz)
    };
  },

  fmt(date, pattern) {
    return Utilities.formatDate(date, AIHubConfig.timezone(), pattern || "HH:mm");
  },

  icon(name) {
    return AIHUB_APP.CALENDAR_ICONS[name] || "📌";
  },

  isProtectedTitle(title) {
    const norm = AIHubSecurity.normalize(title);
    const keywords = AIHubConfig.protectedKeywords();
    return keywords.some(kw => norm.indexOf(AIHubSecurity.normalize(kw)) >= 0);
  },

  hasAdvancedApi() {
    return Boolean(typeof Calendar !== "undefined" && Calendar && Calendar.Events);
  },

  listAvailableCalendars() {
    const available = CalendarApp.getAllCalendars();
    const selectedIds = this.selectedCalendars().map(c => c.id);
    return available.map(cal => ({
      id: cal.getId(),
      name: cal.getName(),
      primary: typeof cal.isMyPrimaryCalendar === "function" ? cal.isMyPrimaryCalendar() : false,
      selected: selectedIds.indexOf(cal.getId()) >= 0,
      recommended: AIHUB_APP.DEFAULT_CALENDARS
        .some(n => AIHubSecurity.normalize(n) === AIHubSecurity.normalize(cal.getName()))
    }));
  },

  selectedCalendars() {
    const list = AIHubConfig.getJson("CALENDARS", []);
    return Array.isArray(list) ? list : [];
  },

  saveSelectedCalendarsByIds(ids) {
    const wanted = Array.isArray(ids) ? ids.map(String) : [];
    const available = CalendarApp.getAllCalendars();
    const chosen = available
      .filter(cal => wanted.indexOf(cal.getId()) >= 0)
      .map(cal => ({ id: cal.getId(), name: cal.getName() }));
    AIHubConfig.setJson("CALENDARS", chosen);
    return chosen;
  },

  autoConnectDefaults() {
    const available = CalendarApp.getAllCalendars();
    const selected = [];
    const report = [];

    AIHUB_APP.DEFAULT_CALENDARS.forEach(name => {
      const found = available.filter(cal =>
        AIHubSecurity.normalize(cal.getName()) === AIHubSecurity.normalize(name)
      );
      if (found.length === 1) {
        selected.push({ id: found[0].getId(), name: found[0].getName() });
        report.push({ name: name, status: "found" });
      } else if (found.length > 1) {
        report.push({ name: name, status: "ambiguous", count: found.length });
      } else {
        report.push({ name: name, status: "missing" });
      }
    });

    if (selected.length) {
      AIHubConfig.setJson("CALENDARS", selected);
    }
    return { selected: selected, report: report };
  },

  displayName(name, isPrimary) {
    if (isPrimary === true || /@/.test(String(name || ""))) return "Личный";
    return String(name || "Личный");
  },

  writableCalendarsMetadata() {
    const selected = this.selectedCalendars();
    let available = [];
    try {
      available = CalendarApp.getAllCalendars();
    } catch (ignored) {
      available = [];
    }
    return selected.map(item => {
      const cal = available.find(c => c.getId() === item.id) || null;
      const isPrimary = Boolean(
        item.primary === true ||
        (cal && typeof cal.isMyPrimaryCalendar === "function" && cal.isMyPrimaryCalendar()) ||
        /@/.test(String(item.name || ""))
      );
      return {
        id: item.id,
        name: item.name,
        displayName: this.displayName(item.name, isPrimary),
        primary: isPrimary,
        enabled: true,
        canWrite: Boolean(cal ? (typeof cal.isOwnedByMe === "function" ? cal.isOwnedByMe() : true) : true)
      };
    });
  },

  resolveCalendar(nameOrId) {
    const list = this.selectedCalendars();
    if (!list.length) return null;
    if (!nameOrId) return null; // НИКОГДА не возвращаем list[0] вслепую!
    const norm = AIHubSecurity.normalize(nameOrId);
    if (norm === "primary" || norm === "личный" || norm === "основной") {
      const meta = this.writableCalendarsMetadata();
      const prim = meta.find(c => c.primary);
      return prim ? { id: prim.id, name: prim.displayName } : null;
    }
    const byId = list.find(c => c.id === nameOrId);
    if (byId) return byId;
    const exact = list.find(c => AIHubSecurity.normalize(c.name) === norm);
    if (exact) return exact;
    return list.find(c => AIHubSecurity.normalize(c.name).indexOf(norm) >= 0) || null;
  },

  eventsBetween(start, end) {
    const list = this.selectedCalendars();
    if (!list.length) {
      throw new Error("CALENDAR_NOT_CONNECTED");
    }

    const result = [];
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const cal = CalendarApp.getCalendarById(item.id);
      if (!cal) {
        throw new Error("CALENDAR_ACCESS_DENIED");
      }
      const events = cal.getEvents(start, end);
      for (let j = 0; j < events.length; j++) {
        const e = events[j];
        result.push({
          event: e,
          calendarId: item.id,
          calendarName: item.name,
          id: e.getId(),
          title: e.getTitle(),
          start: e.getStartTime(),
          end: e.getEndTime(),
          allDay: e.isAllDayEvent(),
          recurring: e.isRecurringEvent(),
          guestsCount: e.getGuestList().length,
          location: e.getLocation() || "",
          updated: e.getLastUpdated().getTime()
        });
      }
    }

    result.sort((a, b) => a.start.getTime() - b.start.getTime());
    return result;
  },

  eventsForDay(offsetOrYmd, now) {
    const range = this.dayRange(offsetOrYmd, now);
    return { range: range, events: this.eventsBetween(range.start, range.end) };
  },

  findConflicts(start, end, exclude) {
    return this.eventsBetween(start, end).filter(item => {
      if (item.allDay) return false;
      if (exclude) {
        const same = item.calendarId === exclude.calendarId &&
          item.id === exclude.eventId &&
          Math.abs(item.start.getTime() - exclude.startMs) < 1000;
        if (same) return false;
      }
      return item.start.getTime() < end.getTime() && item.end.getTime() > start.getTime();
    });
  },

  findDuplicate(calendarId, title, start, end) {
    const normTitle = AIHubSecurity.normalize(title);
    return this.eventsBetween(start, end).find(item =>
      item.calendarId === calendarId &&
      AIHubSecurity.normalize(item.title) === normTitle &&
      Math.abs(item.start.getTime() - start.getTime()) < 60000 &&
      Math.abs(item.end.getTime() - end.getTime()) < 60000
    ) || null;
  },

  /**
   * Поиск конкретного экземпляра события через Calendar API v3 (для recurring-событий).
   */
  findApiEventInstance(calendarId, baseEventId, startMs, endMs) {
    if (!this.hasAdvancedApi()) return null;
    const cleanId = String(baseEventId || "").replace(/@google\.com$/i, "");
    const timeMin = new Date(startMs - 120000).toISOString();
    const timeMax = new Date(endMs + 120000).toISOString();

    const resp = Calendar.Events.list(calendarId, {
      timeMin: timeMin,
      timeMax: timeMax,
      singleEvents: true
    });
    const items = (resp && resp.items) || [];
    return items.find(ev => {
      const evStart = ev.start && (ev.start.dateTime || ev.start.date);
      const evMs = evStart ? new Date(evStart).getTime() : 0;
      const matchesId = ev.id === cleanId ||
        ev.recurringEventId === cleanId ||
        String(ev.id || "").indexOf(cleanId + "_") === 0 ||
        ev.iCalUID === baseEventId;
      return matchesId && Math.abs(evMs - startMs) < 120000;
    }) || null;
  },

  snapshotItem(item) {
    let apiEventId = "";
    let etag = "";
    let recurringEventId = "";
    if (this.hasAdvancedApi() && item.recurring) {
      try {
        const apiEv = this.findApiEventInstance(
          item.calendarId,
          item.id,
          item.start.getTime(),
          item.end.getTime()
        );
        if (apiEv) {
          apiEventId = apiEv.id || "";
          etag = apiEv.etag || "";
          recurringEventId = apiEv.recurringEventId || "";
        }
      } catch (e) {
        // Если Advanced API недоступен, обработка повторения будет безопасно отклонена
      }
    }
    return {
      eventId: item.id,
      calendarId: item.calendarId,
      calendarName: item.calendarName,
      title: item.title,
      startMs: item.start.getTime(),
      endMs: item.end.getTime(),
      updated: item.updated,
      recurring: item.recurring,
      guestsCount: item.guestsCount,
      allDay: item.allDay,
      protected: this.isProtectedTitle(item.title),
      apiEventId: apiEventId,
      etag: etag,
      recurringEventId: recurringEventId
    };
  },

  formatDaySchedule(offsetOrYmd, now) {
    const data = this.eventsForDay(offsetOrYmd, now);
    const label = this.fmt(data.range.start, "dd.MM.yyyy");
    let out = "📅 Расписание на " + label + "\n\n";
    if (!data.events.length) {
      return out + "🎉 Мероприятий нет.\n\n⚡ Использовано 0 токенов.";
    }
    const items = (typeof AIHubCalendarCleanup !== "undefined")
      ? AIHubCalendarCleanup.groupForDisplay(data.events.map(e => Object.assign({}, e, { protected: this.isProtectedTitle(e.title) })))
      : data.events;
    let dupTotal = 0;
    items.forEach((item, idx) => {
      const timeStr = item.allDay ? "Весь день" : (this.fmt(item.start) + "–" + this.fmt(item.end));
      const lockMark = this.isProtectedTitle(item.title) ? " 🛡" : "";
      const repMark = (item.recurring || item.duplicateCount > 0) ? " 🔁" : "";
      const calLabel = item.duplicateCount > 0
        ? item.sources.map(s => this.displayName(s.calendarName)).filter((v, i, a) => a.indexOf(v) === i).join(" + ")
        : this.displayName(item.calendarName);
      dupTotal += Number(item.duplicateCount || 0);
      out += (idx + 1) + ". " + this.icon(item.calendarName) + " " +
        item.title + lockMark + repMark + "\n";
      out += "   🕐 " + timeStr + " · 📂 " + calLabel + "\n";
      if (item.location) {
        out += "   📍 " + item.location + "\n";
      }
    });
    if (dupTotal > 0) {
      out += "\nℹ️ Визуально объединено дубликатов: " + dupTotal + " (оригиналы не удалялись; подробности: /duplicates).";
    }
    out += "\n⚡ Использовано 0 токенов.";
    return out;
  },

  formatDuplicates(now) {
    if (!this.selectedCalendars().length) {
      return "🔁 Поиск дубликатов\n\nКалендари ещё не подключены.";
    }
    const cur = now || new Date();
    const end = new Date(cur.getTime() + 7 * 86400000);
    const all = this.eventsBetween(cur, end).map(e => Object.assign({}, e, { protected: this.isProtectedTitle(e.title) }));
    const grouped = AIHubCalendarCleanup.groupForDisplay(all).filter(g => g.duplicateCount > 0);
    let out = "🔁 Дублирующиеся события (7 дней)\n\n";
    if (!grouped.length) {
      return out + "✅ Строгих дубликатов не найдено.\n\n⚡ Использовано 0 токенов.";
    }
    grouped.slice(0, 12).forEach((g, idx) => {
      const timeStr = g.allDay ? "Весь день" : (this.fmt(g.start, "dd.MM HH:mm") + "–" + this.fmt(g.end));
      const srcList = g.sources.map(s => this.displayName(s.calendarName)).join(", ");
      out += (idx + 1) + ". " + g.title + " (" + timeStr + ")\n   Источники: " + srcList + "\n";
    });
    out += "\n⚠️ Оригинальные события в Google Calendar НЕ удаляются автоматически.\n⚡ Использовано 0 токенов.";
    return out;
  },

  formatAudit(now) {
    if (!this.selectedCalendars().length) {
      return "🧭 Аудит календаря\n\nКалендари ещё не подключены.";
    }
    const cur = now || new Date();
    const end = new Date(cur.getTime() + 7 * 86400000);
    const all = this.eventsBetween(cur, end).map(e => Object.assign({}, e, { protected: this.isProtectedTitle(e.title) }));
    const grouped = AIHubCalendarCleanup.groupForDisplay(all);
    const dups = grouped.filter(g => g.duplicateCount > 0).length;
    const conflicts = AIHubCalendarCleanup.findConflicts(all);
    const protectedCount = grouped.filter(g => g.protected).length;
    return [
      "🧭 Аудит календаря (ближайшие 7 дней)",
      "",
      "• Всего записей (с дублями): " + all.length,
      "• Уникальных событий: " + grouped.length,
      "• Групп дубликатов: " + dups,
      "• Пересечений (конфликтов): " + conflicts.length,
      "• Защищённых событий (🛡): " + protectedCount,
      "• Режим записи: " + (AIHubConfig.calendarWriteEnabled() ? "включён (с подтверждением)" : "только чтение"),
      "",
      "Подробности: /duplicates · /conflicts",
      "⚡ Использовано 0 токенов."
    ].join("\n");
  },

  formatWeekSchedule(now) {
    let out = "📆 Ближайшие 7 дней\n\n";
    for (let i = 0; i < 7; i++) {
      const d = this.eventsForDay(i, now);
      out += "━━ " + this.fmt(d.range.start, "dd.MM.yyyy") + " ━━\n";
      if (!d.events.length) {
        out += "Свободно\n\n";
        continue;
      }
      d.events.forEach((item, idx) => {
        const timeStr = item.allDay ? "Весь день" : (this.fmt(item.start) + "–" + this.fmt(item.end));
        out += (idx + 1) + ". " + this.icon(item.calendarName) + " " +
          timeStr + " — " + item.title + "\n";
      });
      out += "\n";
    }
    out += "⚡ Использовано 0 токенов.";
    return out;
  },

  formatNextEvent(now) {
    const cur = now || new Date();
    const end = new Date(cur.getTime() + 7 * 86400000);
    const next = this.eventsBetween(cur, end).find(e => e.end.getTime() > cur.getTime());
    if (!next) return "⏭ В ближайшие 7 дней мероприятий не найдено.";
    const timeStr = next.allDay ? "Весь день" : (this.fmt(next.start) + "–" + this.fmt(next.end));
    return "⏭ Следующее мероприятие\n\n" +
      this.icon(next.calendarName) + " " + next.title + "\n" +
      "📅 " + this.fmt(next.start, "dd.MM.yyyy") + " · 🕐 " + timeStr + "\n" +
      "📂 " + next.calendarName;
  },

  computeFreeSlots(offsetOrYmd, minMinutes, now) {
    const minMs = Math.max(15, Number(minMinutes) || 30) * 60000;
    const data = this.eventsForDay(offsetOrYmd, now);
    const tz = AIHubConfig.timezone();
    const winStart = this.zonedDate(data.range.ymd, 8, 0, tz);
    const winEnd = this.zonedDate(data.range.ymd, 23, 0, tz);

    const busy = data.events
      .filter(e => !e.allDay)
      .map(e => ({ s: Math.max(winStart.getTime(), e.start.getTime()), e: Math.min(winEnd.getTime(), e.end.getTime()) }))
      .filter(b => b.e > b.s)
      .sort((a, b) => a.s - b.s);

    const merged = [];
    busy.forEach(b => {
      if (!merged.length || b.s > merged[merged.length - 1].e) {
        merged.push({ s: b.s, e: b.e });
      } else {
        merged[merged.length - 1].e = Math.max(merged[merged.length - 1].e, b.e);
      }
    });

    const free = [];
    let cursor = winStart.getTime();
    merged.forEach(b => {
      if (b.s - cursor >= minMs) {
        free.push({ start: new Date(cursor), end: new Date(b.s) });
      }
      cursor = Math.max(cursor, b.e);
    });
    if (winEnd.getTime() - cursor >= minMs) {
      free.push({ start: new Date(cursor), end: winEnd });
    }
    return { ymd: data.range.ymd, slots: free };
  },

  formatFreeSlots(offsetOrYmd, now) {
    const res = this.computeFreeSlots(offsetOrYmd, 30, now);
    let out = "🕒 Свободные окна на " + res.ymd.split("-").reverse().join(".") + " (08:00–23:00)\n\n";
    if (!res.slots.length) return out + "Свободных окон от 30 минут нет.";
    res.slots.forEach(s => {
      const mins = Math.round((s.end.getTime() - s.start.getTime()) / 60000);
      out += "• " + this.fmt(s.start) + "–" + this.fmt(s.end) + " (" + mins + " мин)\n";
    });
    return out;
  },

  formatWorkload(now) {
    let out = "📊 Загруженность на ближайшие 7 дней\n\n";
    let totalHours = 0;
    for (let i = 0; i < 7; i++) {
      const d = this.eventsForDay(i, now);
      let mins = 0;
      d.events.forEach(e => {
        if (!e.allDay) {
          mins += Math.max(0, Math.round((e.end.getTime() - e.start.getTime()) / 60000));
        }
      });
      const hours = mins / 60;
      totalHours += hours;
      const barCount = Math.min(8, Math.round(hours / 1.5));
      const bar = "█".repeat(barCount) + "░".repeat(8 - barCount);
      out += this.fmt(d.range.start, "dd.MM") + "  " + bar + "  " + hours.toFixed(1) + " ч (" + d.events.length + ")\n";
    }
    out += "\nИтого за неделю: " + totalHours.toFixed(1) + " ч.";
    return out;
  },

  /**
   * Поиск домашних заданий, тестов и контрольных на ближайшие 7 дней (0 токенов).
   */
  formatHomework(now) {
    if (!this.selectedCalendars().length) {
      return "📚 Домашние задания и проверки\n\n⚠️ Календари ещё не подключены. Выберите календари в панели управления.";
    }
    const kw = /(домашк|дз\b|hw\b|тест|контрольн|зачет|зачёт|проверочн|сочинен|эссе|вариант)/i;
    const cur = now || new Date();
    const end = new Date(cur.getTime() + 7 * 86400000);
    const items = this.eventsBetween(cur, end).filter(e => kw.test(String(e.title || "")));
    let out = "📚 Домашние задания и проверки (7 дней)\n\n";
    if (!items.length) {
      return out + "На ближайшие 7 дней помеченных заданий не найдено.\n\n⚡ Использовано 0 токенов.";
    }
    items.forEach((item, idx) => {
      const timeStr = item.allDay ? "Весь день" : (this.fmt(item.start) + "–" + this.fmt(item.end));
      out += (idx + 1) + ". " + this.icon(item.calendarName) + " " + item.title + "\n" +
        "   📅 " + this.fmt(item.start, "dd.MM") + " · 🕐 " + timeStr + " · 📂 " + item.calendarName + "\n";
    });
    out += "\n⚡ Использовано 0 токенов.";
    return out;
  },

  /**
   * Поиск пересечений (конфликтов) событий по всем выбранным календарям на 7 дней (0 токенов).
   */
  formatConflicts(now) {
    if (!this.selectedCalendars().length) {
      return "⚠️ Проверка пересечений\n\nКалендари ещё не подключены. Выберите календари в панели управления.";
    }
    const conflicts = [];
    for (let i = 0; i < 7; i++) {
      const d = this.eventsForDay(i, now);
      const timed = d.events
        .filter(e => !e.allDay && e.end.getTime() > e.start.getTime())
        .sort((a, b) => a.start.getTime() - b.start.getTime());
      for (let a = 0; a < timed.length; a++) {
        for (let b = a + 1; b < timed.length; b++) {
          if (timed[b].start.getTime() < timed[a].end.getTime()) {
            conflicts.push({
              date: this.fmt(d.range.start, "dd.MM.yyyy"),
              first: timed[a],
              second: timed[b]
            });
          } else {
            break;
          }
        }
      }
    }
    let out = "⚠️ Проверка пересечений (7 дней)\n\n";
    if (!conflicts.length) {
      return out + "✅ Пересечений между выбранными календарями не найдено.\n\n⚡ Использовано 0 токенов.";
    }
    conflicts.slice(0, 12).forEach((c, idx) => {
      out += (idx + 1) + ". " + c.date + "\n" +
        "   • " + this.fmt(c.first.start) + "–" + this.fmt(c.first.end) + " " + c.first.title + " (" + c.first.calendarName + ")\n" +
        "   • " + this.fmt(c.second.start) + "–" + this.fmt(c.second.end) + " " + c.second.title + " (" + c.second.calendarName + ")\n";
    });
    if (conflicts.length > 12) {
      out += "\n… и ещё " + (conflicts.length - 12) + " пересечений.";
    }
    out += "\n\n⚡ Использовано 0 токенов.";
    return out;
  }
};
