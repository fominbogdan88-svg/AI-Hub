/**
 * AI Hub v2.1.0 — единый модуль определения намерений пользователя (0 токенов LLM).
 *
 * Ключевой принцип:
 *   намерения ИЗМЕНИТЬ расписание, ПРИМЕНИТЬ план и ОТРИЦАНИЯ
 *   проверяются СТРОГО РАНЬШЕ просмотра календаря, финансов и приветствий.
 */

var AIHubSmartIntent = (function () {
  'use strict';

  var INTENT = Object.freeze({
    CREATE_EVENT: 'CREATE_EVENT',
    MOVE_EVENT: 'MOVE_EVENT',
    DELETE_EVENT: 'DELETE_EVENT',
    UPDATE_EVENT: 'UPDATE_EVENT',
    REBUILD_SCHEDULE: 'REBUILD_SCHEDULE',
    APPLY_PLAN: 'APPLY_PLAN',
    CANCEL_PLAN: 'CANCEL_PLAN',
    VIEW_SCHEDULE: 'VIEW_SCHEDULE',
    FREE_TIME: 'FREE_TIME',
    DUPLICATES: 'DUPLICATES',
    CONFIRMATION: 'CONFIRMATION',
    FINANCE: 'FINANCE',
    STATISTICS: 'STATISTICS',
    GREETING: 'GREETING',
    CLARIFY: 'CLARIFY',
    UNKNOWN: 'UNKNOWN'
  });

  function normalize(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/колендар/gi, 'календар')
      .replace(/кридит/gi, 'кредит')
      .replace(/присутсв/gi, 'присутств')
      .replace(/[«»"!?;,]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function result(intent, text, extra) {
    return Object.assign({
      intent: intent,
      normalizedText: text,
      requiresAI: false,
      modifiesCalendar: false,
      requiresConfirmation: false,
      requiresClarification: false,
      route: 'local'
    }, extra || {});
  }

  function detect(rawText) {
    var text = normalize(rawText);
    if (!text) {
      return result(INTENT.UNKNOWN, text);
    }

    // 1. Отмена / применение плана проверяются в самом начале (даже при опечатках вроде "колендарь")
    if (/^(?:отмена|отмени изменения|отмени план|не применяй|не нужно|нет)$/.test(text)) {
      return result(INTENT.CANCEL_PLAN, text, { route: 'pending_plan' });
    }

    if (
      /^(?:(?:в )?(?:гугл |google )?календар[ьея]?\s+)?(?:примени|применяй|подтверди|сохрани)(?:\s+(?:изменения|план))?(?:\s+в\s+(?:гугл |google )?календар[ьея]?)?$/.test(text)
    ) {
      return result(INTENT.APPLY_PLAN, text, {
        requiresConfirmation: true,
        route: 'pending_plan'
      });
    }

    if (/^(?:да|подтверждаю|согласен|выполнить|подтвердить|ок|окей)$/.test(text)) {
      return result(INTENT.CONFIRMATION, text, { route: 'pending_plan' });
    }

    if (/(?:покажи|найди|проверь|какие)\s+дубликат|^дубликат/.test(text)) {
      return result(INTENT.DUPLICATES, text, { route: 'calendar_duplicates' });
    }

    var calendarContext =
      /календар|расписан|событи|задач|заняти|урок|вебинар|трениров|домашк|дз\b|сон\b|клуб|биолог|хими|русск/.test(text);

    var timeContext =
      /сегодня|завтра|послезавтра|понедельник|вторник|сред(?:а|у|ы|ам|е)?|четверг|пятниц|суббот|воскресень|[0-2]?\d:[0-5]\d|\d{1,2}\.\d{1,2}/.test(text);

    var eventContext = calendarContext || timeContext;

    var creates =
      /(?:^|\s)(?:добавь|добавить|создай|создать|запиши|записать|запланируй|внеси|поставь|напомни)(?:\s|$)/.test(text);
    var moves =
      /(?:^|\s)(?:перенеси|сдвинь|переставь|перенести|переносим)(?:\s|$)/.test(text);
    var deletes =
      /(?:^|\s)(?:удали|удалить|убери|отмени|отменить)(?:\s|$)/.test(text);
    var updates =
      /(?:^|\s)(?:измени|изменить|поменяй|сократи|продли|исправь)(?:\s|$)/.test(text);
    var rebuilds =
      /переделай расписание|перестрой расписание|измени расписание|распланируй|перепланируй|перераспредели|подстрой расписание|оптимизируй расписание/.test(text);

    // Отрицания («не удаляй тренировку», «не трогай сон»)
    var negation =
      /(?:^|\s)(?:не|нельзя|никогда не)\s+(?:добавляй|создавай|удаляй|убирай|переноси|меняй|изменяй|трогай|отменяй|добавь|удали|перенеси|измени)/.test(text);

    if (rebuilds) {
      return result(INTENT.REBUILD_SCHEDULE, text, {
        modifiesCalendar: true,
        requiresConfirmation: true,
        requiresClarification: true,
        hasConstraints: negation,
        route: 'calendar_planner'
      });
    }

    var actionCount = [creates, moves, deletes, updates].filter(Boolean).length;

    // Если есть отрицание рядом с календарём или несколько противоречащих действий — только уточнение!
    if (eventContext && (negation || actionCount > 1)) {
      return result(INTENT.CLARIFY, text, {
        requiresClarification: true,
        hasConstraints: negation,
        route: 'calendar_planner'
      });
    }

    if (creates && eventContext) {
      return result(INTENT.CREATE_EVENT, text, {
        modifiesCalendar: true,
        requiresConfirmation: true,
        route: 'calendar_create'
      });
    }

    if (moves && eventContext) {
      return result(INTENT.MOVE_EVENT, text, {
        modifiesCalendar: true,
        requiresConfirmation: true,
        route: 'calendar_move'
      });
    }

    if (deletes && eventContext) {
      return result(INTENT.DELETE_EVENT, text, {
        modifiesCalendar: true,
        requiresConfirmation: true,
        route: 'calendar_delete'
      });
    }

    if (updates && eventContext) {
      return result(INTENT.UPDATE_EVENT, text, {
        modifiesCalendar: true,
        requiresConfirmation: true,
        route: 'calendar_update'
      });
    }

    // Приветствия — только короткие самостоятельные фразы (НЕ «привет помоги с домашкой»!)
    if (
      /^(привет|прив|приветик|здравствуй|здравствуйте|доброе утро|добрый день|добрый вечер|хай|ку|здарова|дарова|спасибо|спс|благодарю|пока|до свидания|до встречи|ты тут|ты здесь|ты на связи|как дела|hello|hi)$/.test(text)
    ) {
      return result(INTENT.GREETING, text, { route: 'local_conversation' });
    }

    // Финансы — только явные финансовые запросы, НЕ упоминание суммы внутри задачи
    if (
      /^(?:покажи |какой |мой )?(?:баланс|деньги|кредиты|расходы|лимиты|тарифы|прогноз)$/.test(text) ||
      /^(?:сколько кредитов осталось|сколько денег осталось|че по деньгам|что по деньгам|сколько потратил)$/.test(text)
    ) {
      return result(INTENT.FINANCE, text, { route: 'finance' });
    }

    if (/^(?:статистика|стата|покажи статистику|моя статистика)$/.test(text)) {
      return result(INTENT.STATISTICS, text, { route: 'stats' });
    }

    if (/^(?:когда я свободен|свободное время|когда свободно|найди свободное время|какие есть окна)(?:\s+.*)?$/.test(text)) {
      return result(INTENT.FREE_TIME, text, { route: 'calendar_view' });
    }

    // Просмотр расписания — ТОЛЬКО когда выше не сработало ни одно изменение
    if (
      /^(?:покажи |скажи |выведи )?(?:мое )?(?:расписание|календарь|план на день)(?:\s+.*)?$/.test(text) ||
      /^(?:что у меня|что запланировано|что будет|какие занятия|что завтра|что сегодня)(?:\s+.*)?$/.test(text) ||
      /^(?:сегодня|завтра|послезавтра|неделя)$/.test(text)
    ) {
      return result(INTENT.VIEW_SCHEDULE, text, { route: 'calendar_view' });
    }

    return result(INTENT.UNKNOWN, text, {
      requiresAI: true,
      route: 'existing_router'
    });
  }

  return {
    INTENT: INTENT,
    normalize: normalize,
    detect: detect
  };
})();
