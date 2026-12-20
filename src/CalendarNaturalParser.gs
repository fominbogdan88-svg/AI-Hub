/**
 * AI Hub v2.1.0 — локальный разбор задач и расписаний без вызова LLM (0 токенов).
 *
 * Гарантии:
 * - Не назначает случайное время (например, 05:30–06:30).
 * - Сохраняет денежную сумму ("25 тысяч") именно в названии задачи.
 * - Корректно считает даты на переходах месяцев и лет в Asia/Krasnoyarsk.
 */

var AIHubCalendarNaturalParser = (function () {
  'use strict';

  var WEEKDAYS = [
    'воскресенье',
    'понедельник',
    'вторник',
    'среда',
    'четверг',
    'пятница',
    'суббота'
  ];

  var DAY_PATTERNS = [
    /воскресень/,
    /понедельник/,
    /вторник/,
    /(?:^|\s)сред(?:а|у|ы|ам|е)(?:\s|$)/,
    /четверг/,
    /пятниц/,
    /суббот/
  ];

  var TIMEZONE = 'Asia/Krasnoyarsk';

  function tz() {
    return (typeof AIHubConfig !== 'undefined' && AIHubConfig.timezone)
      ? AIHubConfig.timezone()
      : TIMEZONE;
  }

  function dateKey(date) {
    return Utilities.formatDate(date || new Date(), tz(), 'yyyy-MM-dd');
  }

  function addDays(key, count) {
    var d = new Date(key + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + Number(count || 0));
    return d.toISOString().slice(0, 10);
  }

  function parseDate(text, now) {
    var norm = AIHubSmartIntent.normalize(text);
    var today = dateKey(now || new Date());

    if (/послезавтра/.test(norm)) {
      return { date: addDays(today, 2), source: 'relative' };
    }
    if (/завтра/.test(norm)) {
      return { date: addDays(today, 1), source: 'relative' };
    }
    if (/сегодня/.test(norm)) {
      return { date: today, source: 'relative' };
    }

    var explicit = norm.match(/(?:^|\s)(\d{1,2})\.(\d{1,2})(?:\.(\d{4}))?(?:\s|$)/);
    if (explicit) {
      var year = explicit[3] || today.slice(0, 4);
      var key = year + '-' + explicit[2].padStart(2, '0') + '-' + explicit[1].padStart(2, '0');
      var parsed = new Date(key + 'T00:00:00Z');
      if (Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === key) {
        return { date: key, source: 'explicit' };
      }
      return { date: null, source: 'invalid' };
    }

    for (var i = 0; i < DAY_PATTERNS.length; i++) {
      if (DAY_PATTERNS[i].test(norm)) {
        var curDay = new Date(today + 'T00:00:00Z').getUTCDay();
        var offset = (i - curDay + 7) % 7;
        if (offset === 0) offset = 7;
        return { date: addDays(today, offset), weekday: WEEKDAYS[i], weekdayIndex: i, source: 'weekday' };
      }
    }

    return { date: null, source: 'missing' };
  }

  function parseTime(text) {
    var norm = AIHubSmartIntent.normalize(text);
    var match = norm.match(/(?:^|\s)(?:в\s+|с\s+)?([01]?\d|2[0-3]):([0-5]\d)(?=\s|$|[.,-])/);
    if (match) {
      return {
        hour: Number(match[1]),
        minute: Number(match[2]),
        formatted: String(match[1]).padStart(2, '0') + ':' + match[2]
      };
    }

    var hourOnly = norm.match(/(?:^|\s)в\s+([01]?\d|2[0-3])\s+(?:час|часа|часов)(?:\s|$)/);
    if (hourOnly) {
      return {
        hour: Number(hourOnly[1]),
        minute: 0,
        formatted: String(hourOnly[1]).padStart(2, '0') + ':00'
      };
    }

    return null;
  }

  function parseDuration(text) {
    var norm = AIHubSmartIntent.normalize(text);
    var hours = norm.match(/(?:^|\s)(?:на|по|длительностью)\s+(\d{1,2})\s*(?:часов|часа|час|ч)(?:\s|$)/);
    if (hours) {
      var hm = Number(hours[1]) * 60;
      if (hm >= 1 && hm <= 1440) return hm;
    }

    var minutes = norm.match(/(?:^|\s)(?:на|по|длительностью)\s+(\d{1,3})\s*(?:минуты|минут|минуту|мин)(?:\s|$)/);
    if (minutes) {
      var mv = Number(minutes[1]);
      if (mv >= 1 && mv <= 999) return mv;
    }

    if (/на полчаса/.test(norm)) return 30;
    if (/на полтора часа/.test(norm)) return 90;
    if (/на час(?:\s|$)/.test(norm)) return 60;
    return null;
  }

  function detectRecurrence(text) {
    var norm = AIHubSmartIntent.normalize(text);
    return /кажд|по понедельник|по вторник|по средам|по четверг|по пятниц|по суббот|по воскресень|всегда|все время|ежедневно|еженедельно/.test(norm);
  }

  function detectSubject(text) {
    var norm = AIHubSmartIntent.normalize(text);
    if (/биолог/.test(norm)) return 'Биология';
    if (/хими/.test(norm)) return 'Химия';
    if (/русск/.test(norm)) return 'Русский';
    return '';
  }

  function detectAttendance(text) {
    var norm = AIHubSmartIntent.normalize(text);
    if (/лично|очно|вживую/.test(norm)) return 'live';
    if (/онлайн|запись|в записи|вебинар/.test(norm)) return 'online';
    return '';
  }

  function extractTitle(rawText) {
    var title = String(rawText || '').trim();
    title = title.replace(/^(?:пожалуйста\s+)?(?:добавь|добавить|создай|создать|запиши|записать|запланируй|внеси|поставь|напомни)\s+/i, '');

    for (var i = 0; i < 4; i++) {
      title = title
        .replace(/^(?:на\s+)?(?:сегодня|завтра|послезавтра)\s+/i, '')
        .replace(/^(?:задачу|событие|напоминание)\s*[:—-]?\s*/i, '')
        .replace(/^(?:в\s+)?(?:гугл\s+|google\s+)?календар[ьея]\s+/i, '')
        .trim();
    }

    title = title
      .replace(/\s+в\s+(?:гугл\s+|google\s+)?календар[ьея]\s*$/i, '')
      .replace(/\s+(?:на\s+)?(?:завтра|сегодня|послезавтра)\s*$/i, '')
      .replace(/\s+в\s+(?:[01]?\d|2[0-3]):[0-5]\d\s*$/i, '')
      .replace(/\s+на\s+\d{1,3}\s*(?:минут[ыу]?|мин|часов|часа|час|ч)\s*$/i, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!title || title.length > 250) return null;
    return title.charAt(0).toUpperCase() + title.slice(1);
  }

  function parse(rawText, now) {
    var normalized = AIHubSmartIntent.normalize(rawText);
    var date = parseDate(normalized, now);
    var time = parseTime(normalized);
    var duration = parseDuration(normalized);
    var recurrence = detectRecurrence(normalized);
    var allDay = /весь день|на весь день/.test(normalized);
    var title = extractTitle(rawText);
    var subject = detectSubject(normalized);
    var attendance = detectAttendance(normalized);

    var missing = [];
    if (!title) missing.push('title');
    if (!date.date) missing.push('date');
    if (!time && !allDay) missing.push('time');
    if (time && !allDay && duration === null) missing.push('duration');
    if (recurrence) missing.push('recurrence_scope');

    return {
      title: title,
      date: date.date,
      dateSource: date.source,
      weekday: date.weekday || null,
      weekdayIndex: date.weekdayIndex !== undefined ? date.weekdayIndex : null,
      time: time,
      durationMinutes: duration,
      recurring: recurrence,
      allDay: allDay,
      subject: subject,
      attendance: attendance,
      timezone: tz(),
      missing: missing,
      requiresClarification: missing.length > 0,
      requiresConfirmation: true
    };
  }

  return {
    parse: parse,
    parseDate: parseDate,
    parseTime: parseTime,
    parseDuration: parseDuration,
    detectRecurrence: detectRecurrence,
    detectSubject: detectSubject,
    detectAttendance: detectAttendance,
    extractTitle: extractTitle,
    addDays: addDays
  };
})();
