/**
 * AI Hub v2.1.0 — автоматический выбор целевого календаря.
 *
 * Гарантии:
 * - НИКОГДА не выбирает calendars[0] как универсальный fallback!
 * - Личные задачи ("положить 25 тысяч на карту") → primary ("Личный").
 * - При неоднозначности или отсутствии календаря требует явный выбор пользователя.
 * - Поддерживает пользовательские правила из Script Properties (CALENDAR_RULES_JSON).
 */

var AIHubSmartCalendarSelector = (function () {
  'use strict';

  var DEFAULT_RULES = [
    {
      category: 'personal',
      patterns: [
        'на карту', 'деньг', 'рубл', 'банк', 'покупк', 'купить', 'магазин',
        'врач', 'поликлиник', 'стоматолог', 'оплатить', 'заплатить', 'закинуть',
        'положить', 'посылк', 'парикмахер', 'продукты', 'домой', 'паспорт'
      ],
      calendar: 'primary'
    },
    {
      category: 'biology',
      patterns: [
        'биолог', 'анатоми', 'генетик', 'ботаник', 'зоологи',
        'водоросл', 'папоротник', 'экологи', 'организм'
      ],
      calendar: 'Биология'
    },
    {
      category: 'chemistry',
      patterns: [
        'хими', 'окислен', 'восстановлен', 'овр', 'алкан', 'алкен',
        'кислот', 'щелоч', 'химическ'
      ],
      calendar: 'Химия'
    },
    {
      category: 'russian',
      patterns: [
        'русск', 'сочинен', 'орфограф', 'пунктуац', 'синтаксис', 'грамматик'
      ],
      calendar: 'Русский'
    },
    {
      category: 'school',
      patterns: [
        'школ', 'классный час', 'учеба', 'трениров', 'подготовка ко сну'
      ],
      calendar: 'Учёба'
    }
  ];

  function loadRules() {
    try {
      if (typeof AIHubConfig !== 'undefined') {
        var custom = AIHubConfig.getJson('CALENDAR_RULES_JSON', null);
        if (Array.isArray(custom) && custom.length) {
          return custom.concat(DEFAULT_RULES);
        }
      }
    } catch (ignored) {}
    return DEFAULT_RULES;
  }

  function displayLabel(calendar) {
    if (!calendar) return 'Не выбран';
    if (calendar.primary === true || calendar === 'primary') return 'Личный';
    var name = String(calendar.name || calendar);
    if (/@/.test(name)) return 'Личный';
    return name;
  }

  function detect(title) {
    var text = AIHubSmartIntent.normalize(title);
    var rules = loadRules();
    var matches = [];

    rules.forEach(function (rule) {
      if (!rule || !Array.isArray(rule.patterns)) return;
      var hit = rule.patterns.some(function (pat) {
        return text.indexOf(AIHubSmartIntent.normalize(pat)) >= 0;
      });
      if (hit && !matches.some(function (m) { return m.calendar === rule.calendar; })) {
        matches.push(rule);
      }
    });

    if (matches.length === 0) {
      return {
        calendar: 'primary',
        category: 'personal',
        confidence: 'default',
        requiresSelection: false
      };
    }

    if (matches.length > 1) {
      return {
        calendar: null,
        category: 'ambiguous',
        confidence: 'ambiguous',
        requiresSelection: true,
        candidates: matches.map(function (r) { return r.calendar; })
      };
    }

    return {
      calendar: matches[0].calendar,
      category: matches[0].category,
      confidence: 'rule',
      requiresSelection: false
    };
  }

  function resolve(title, allowedCalendars) {
    var result = detect(title);
    if (result.requiresSelection) {
      return result;
    }

    var calendars = Array.isArray(allowedCalendars) ? allowedCalendars : [];
    var writable = calendars.filter(function (cal) {
      return cal && cal.enabled !== false && cal.canWrite !== false;
    });

    var matching = writable.filter(function (cal) {
      if (result.calendar === 'primary') {
        return cal.primary === true || /@/.test(String(cal.name || ''));
      }
      return AIHubSmartIntent.normalize(cal.name) === AIHubSmartIntent.normalize(result.calendar);
    });

    if (matching.length !== 1) {
      return {
        calendar: null,
        calendarId: null,
        category: result.category,
        requiresSelection: true,
        reason: 'CALENDAR_NOT_UNIQUE_OR_UNAVAILABLE',
        candidates: writable.map(function (c) {
          return { id: c.id, name: displayLabel(c) };
        })
      };
    }

    return {
      calendar: displayLabel(matching[0]),
      rawName: matching[0].name,
      calendarId: matching[0].id,
      category: result.category,
      confidence: result.confidence,
      requiresSelection: false
    };
  }

  return {
    DEFAULT_RULES: DEFAULT_RULES,
    displayLabel: displayLabel,
    detect: detect,
    resolve: resolve
  };
})();
