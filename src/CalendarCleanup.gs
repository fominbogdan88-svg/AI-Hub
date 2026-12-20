/**
 * AI Hub v2.1.0 — визуальное объединение строго совпадающих дубликатов
 * и точная проверка конфликтов расписания.
 *
 * Гарантии:
 * - НИКОГДА не удаляет оригинальные события из Google Calendar.
 * - НЕ объединяет разные мероприятия, совпадающие только по времени (это конфликт, не дубликат!).
 * - Сохраняет eventId, calendarId, etag, recurringEventId и originalStartTime каждого оригинала.
 */

var AIHubCalendarCleanup = (function () {
  'use strict';

  function normalizeTitle(title) {
    return String(title || '')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function timestamp(value) {
    if (value instanceof Date) return value.getTime();
    if (typeof value === 'number') return value;
    if (!value) return NaN;
    return new Date(value).getTime();
  }

  function makeKey(event) {
    var title = normalizeTitle(event.title);
    var start = timestamp(event.start);
    var end = timestamp(event.end);
    if (!title || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
      return null;
    }
    return JSON.stringify([
      title,
      start,
      end,
      Boolean(event.allDay),
      String(event.location || '').trim().toLowerCase()
    ]);
  }

  function groupForDisplay(events) {
    var groups = Object.create(null);
    var result = [];

    (events || []).forEach(function (event) {
      var key = makeKey(event);
      var sourceMeta = {
        eventId: event.id || event.eventId || '',
        calendarId: event.calendarId || '',
        calendarName: event.calendarName || '',
        etag: event.etag || '',
        recurringEventId: event.recurringEventId || '',
        originalStartTime: event.originalStartTime || null
      };

      if (!key) {
        result.push(Object.assign({}, event, {
          sources: [sourceMeta],
          duplicateCount: 0
        }));
        return;
      }

      if (!groups[key]) {
        groups[key] = Object.assign({}, event, {
          sources: [sourceMeta],
          duplicateCount: 0,
          protected: Boolean(event.protected)
        });
        result.push(groups[key]);
        return;
      }

      groups[key].sources.push(sourceMeta);
      groups[key].duplicateCount += 1;
      groups[key].protected = groups[key].protected || Boolean(event.protected);
    });

    return result.sort(function (a, b) {
      return timestamp(a.start) - timestamp(b.start);
    });
  }

  function overlaps(first, second) {
    var a = timestamp(first.start);
    var b = timestamp(first.end);
    var c = timestamp(second.start);
    var d = timestamp(second.end);
    if (![a, b, c, d].every(Number.isFinite) || b <= a || d <= c) {
      throw new Error('INVALID_CALENDAR_INTERVAL');
    }
    return a < d && b > c;
  }

  function overlapMinutes(first, second) {
    if (!overlaps(first, second)) return 0;
    var start = Math.max(timestamp(first.start), timestamp(second.start));
    var end = Math.min(timestamp(first.end), timestamp(second.end));
    return Math.ceil((end - start) / 60000);
  }

  function findConflicts(events) {
    var list = groupForDisplay((events || []).filter(function (event) {
      return event.cancelled !== true && event.transparency !== 'transparent' && !event.allDay;
    }));

    var conflicts = [];
    for (var i = 0; i < list.length; i++) {
      for (var j = i + 1; j < list.length; j++) {
        if (!overlaps(list[i], list[j])) continue;
        conflicts.push({
          first: list[i],
          second: list[j],
          overlapMinutes: overlapMinutes(list[i], list[j]),
          protectedConflict: Boolean(list[i].protected) || Boolean(list[j].protected)
        });
      }
    }
    return conflicts;
  }

  function checkCandidate(candidate, events) {
    var grouped = groupForDisplay((events || []).filter(function (event) {
      return event.cancelled !== true && event.transparency !== 'transparent' && !event.allDay;
    }));
    return grouped.filter(function (event) {
      if (candidate.eventId && candidate.calendarId &&
          event.sources.some(function (s) {
            return s.eventId === candidate.eventId && s.calendarId === candidate.calendarId;
          })) {
        return false;
      }
      return overlaps(candidate, event);
    }).map(function (event) {
      return {
        event: event,
        minutes: overlapMinutes(candidate, event),
        protected: Boolean(event.protected)
      };
    });
  }

  return {
    normalizeTitle: normalizeTitle,
    groupForDisplay: groupForDisplay,
    findConflicts: findConflicts,
    checkCandidate: checkCandidate,
    overlaps: overlaps,
    overlapMinutes: overlapMinutes
  };
})();
