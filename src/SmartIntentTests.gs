/**
 * AI Hub v2.1.0 — ручная диагностика Smart Intent & Calendar Engine.
 * Запускается прямо из редактора Apps Script без вызова LLM и без изменения календаря.
 */

function testSmartCalendarEngine() {
  var engine = AIHubSmartIntent;
  var parser = AIHubCalendarNaturalParser;
  var selector = AIHubSmartCalendarSelector;
  var cleanup = AIHubCalendarCleanup;
  var tests = [];

  function check(name, actual, expected) {
    tests.push({ name: name, success: actual === expected, actual: actual, expected: expected });
  }

  check('Создание задачи вместо просмотра (с "в календарь")',
    engine.detect('добавь на завтра задачу положить 25 тысяч на карту в календарь').intent, 'CREATE_EVENT');
  check('Создание задачи без слова "календарь"',
    engine.detect('добавь на завтра задачу положить 25 тысяч на карту').intent, 'CREATE_EVENT');
  check('Просмотр расписания',
    engine.detect('покажи расписание на завтра').intent, 'VIEW_SCHEDULE');
  check('Перестройка расписания (сложный запрос)',
    engine.detect('на уроках клуба которые стоят на понедельник по биологии я буду присутсвовать лично все время по 2 часа в 17:00 переделай расписание под это').intent, 'REBUILD_SCHEDULE');
  check('Применение изменений (с опечаткой "колендарь")',
    engine.detect('в гугл колендаре примени изменения').intent, 'APPLY_PLAN');
  check('Перенос события',
    engine.detect('перенеси домашку по химии на завтра').intent, 'MOVE_EVENT');
  check('Удаление события',
    engine.detect('удали завтрашнюю домашку по биологии').intent, 'DELETE_EVENT');
  check('Отрицание защищает тренировку',
    engine.detect('не удаляй тренировку').intent, 'CLARIFY');
  check('Смешанный запрос с отрицанием',
    engine.detect('перенеси биологию но не трогай сон').intent, 'CLARIFY');
  check('Простое приветствие — локально',
    engine.detect('привет').intent, 'GREETING');
  check('Привет + просьба — НЕ перехватывается приветствием',
    engine.detect('привет помоги с домашкой').intent, 'UNKNOWN');

  var sampleDate = new Date('2026-12-20T13:00:00+07:00');
  var task = parser.parse('добавь на завтра задачу положить 25 тысяч на карту в календарь', sampleDate);
  check('Дата задачи', task.date, '2026-12-21');
  check('Название задачи', task.title, 'Положить 25 тысяч на карту');
  check('Время не назначено случайно', task.time, null);
  check('Переход года (31.12 -> 01.01)', parser.addDays('2026-12-31', 1), '2027-01-01');

  check('Личная задача → primary (не Биология!)',
    selector.detect('Положить 25 тысяч на карту').calendar, 'primary');
  check('Задача по биологии → Биология',
    selector.detect('Биология — домашка').calendar, 'Биология');
  check('Задача по химии → Химия',
    selector.detect('Решить задание по химии').calendar, 'Химия');
  check('Продолжительность 2 часа = 120 минут',
    parser.parseDuration('занятие по 2 часа в 17:00'), 120);
  check('Время 17:00',
    parser.parseTime('по биологии в 17:00').formatted, '17:00');

  var sampleEvents = [
    { id: '1', title: 'Учёба', start: '2026-12-21T09:00:00+07:00', end: '2026-12-21T15:00:00+07:00', calendarId: 'a' },
    { id: '2', title: 'Учёба', start: '2026-12-21T09:00:00+07:00', end: '2026-12-21T15:00:00+07:00', calendarId: 'b' },
    { id: '3', title: 'Тренировка', start: '2026-12-21T15:00:00+07:00', end: '2026-12-21T19:00:00+07:00', protected: true }
  ];
  check('Скрытие строгого дубликата (3 -> 2)', cleanup.groupForDisplay(sampleEvents).length, 2);

  var diffSameTime = [
    { id: '4', title: 'Биология — веб', start: '2026-12-21T19:00:00+07:00', end: '2026-12-21T20:30:00+07:00', calendarId: 'a' },
    { id: '5', title: 'Домашка — химия', start: '2026-12-21T19:00:00+07:00', end: '2026-12-21T20:30:00+07:00', calendarId: 'b' }
  ];
  check('Разные события в одно время НЕ сливаются', cleanup.groupForDisplay(diffSameTime).length, 2);

  var conflicts = cleanup.checkCandidate({
    title: 'Биология',
    start: '2026-12-21T17:00:00+07:00',
    end: '2026-12-21T19:00:00+07:00'
  }, sampleEvents);
  check('Обнаружение конфликта с тренировкой', conflicts.length, 1);
  check('Пересечение = 120 минут', conflicts[0] && conflicts[0].minutes, 120);
  check('Защищённое событие отмечено', conflicts[0] && conflicts[0].protected, true);

  var passed = tests.filter(function (t) { return t.success; }).length;
  var report = ['🧪 AI HUB v2.1.0 — SMART ENGINE', '', 'Пройдено: ' + passed + '/' + tests.length, ''];
  tests.forEach(function (t) {
    report.push((t.success ? '✅ ' : '❌ ') + t.name + (t.success ? '' : (' (ожидалось ' + t.expected + ', получено ' + t.actual + ')')));
  });
  console.log(report.join('\n'));
  return report.join('\n');
}
