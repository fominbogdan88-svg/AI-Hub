# ◈ AI Hub

Персональный Telegram-ассистент на базе **Google Apps Script (V8)** с поддержкой **GigaChat API**, **Arena API** (опционально), **Google Calendar**, пользовательских агентов и изолированной памяти диалогов.

Работает в облаке Google — без VPS, без домена и без постоянно включённого компьютера. Исходный код хранится на GitHub; секретные ключи хранятся **только** в приватных `Script Properties` вашей личной копии проекта Google Apps Script.

> **Важно:** репозиторий содержит исходный код и документацию, но не является уже развёрнутым сервером. Внешние API (Telegram, GigaChat, Arena API, Google Calendar) не вызывались в ходе локальных автотестов — после установки их необходимо проверить в вашем аккаунте.

## Возможности

- **GigaChat по умолчанию** — целевой адрес `https://api.giga.chat` (миграция со старого `gigachat.devices.sberbank.ru`, отключаемого после 24.12.2026), кеширование OAuth-токена по `expires_at`, сброс кеша при смене ключа, дневные и месячные лимиты.
- **Arena API (отключена по умолчанию)** — ручное переключение, проверка через `GET /v1/models` без платной генерации, поддержка `/v1/chat/completions` и `/v1/responses`, учёт `Retry-After`, отсутствие автоперехода с GigaChat.
- **Google Calendar (по умолчанию только чтение)** — мульти-календарная работа (`Биология`, `Русский`, `Учёба`, `Химия`, опционально `PROGEMS88`), просмотр расписания на день/неделю/дату, следующее событие, свободные окна, загруженность (0 токенов LLM), защита тренировок и подготовки ко сну, проверка пересечений и дубликатов, подтверждение и откат (`undo`), поддержка изменения отдельного экземпляра повторения через Google Calendar API v3 (`etag`).
- **Личный Telegram-бот** — одноразовая привязка владельца через Deep Link (`https://t.me/<bot>?start=link_<код>`, резерв `/link <код>`, 15 мин), работа только в приватном чате, игнорирование посторонних, дедупликация `update_id`, `LockService`, отправка длинного кода файлом (`sendDocument`).
- **Маршрутизация (7 категорий)** — `calendar`, `code`, `study`, `chat`, `continue`, `forward`, `unknown`; приоритет локальных правил (экономия токенов).
- **Изолированная память диалогов** — привязка `Telegram Message ID -> Session ID -> Provider -> Model -> Agent`, продолжение через Reply, раздельная история провайдеров, настраиваемый срок хранения.
- **Графический мастер и панель управления** — `src/Setup.html` и `src/Dashboard.html` в тёмной теме (`#0D1117` / `#161B22`) через Google Apps Script HTML Service. Секреты никогда не возвращаются в браузер.

## Структура репозитория

```text
AI-Hub/
├── README.md
├── LICENSE
├── SECURITY.md
├── CHANGELOG.md
├── .gitignore
├── package.json
├── scripts/
│   └── build.js              # Сборка модулей src/*.gs -> dist/AI-Hub.gs
├── src/
│   ├── appsscript.json       # Манифест GAS V8, минимальные OAuth scopes, Calendar API v3
│   ├── Config.gs             # Константы, настройки, безопасный экспорт/сброс
│   ├── Security.gs           # Маскирование секретов, валидация URL, привязка владельца, JSON-парсер
│   ├── Statistics.gs         # Дневной/месячный учёт токенов, опциональная стоимость Arena
│   ├── Storage.gs            # Опциональная запись журнала/истории в приватную Google Таблицу
│   ├── Memory.gs             # Многосессионная изолированная память (Reply -> Session)
│   ├── Keyboard.gs           # Reply- и inline-клавиатуры Telegram
│   ├── Telegram.gs           # Клиент Bot API, polling, дедупликация, sendDocument
│   ├── GigaChat.gs           # OAuth, GET /v1/models, POST /v1/chat/completions, лимиты
│   ├── Arena.gs              # Официальный Arena API (выключен по умолчанию)
│   ├── Calendar.gs           # Часовой пояс Asia/Krasnoyarsk, календарь, свободные окна, v3 instances
│   ├── CalendarPlanner.gs    # Валидация JSON-плана, предпросмотр, подтверждение, undo
│   ├── Router.gs             # Локальная и опциональная GigaChat-классификация
│   ├── Agents.gs             # Пользовательские агенты, кэш кода, быстрые действия «Учёбы»
│   ├── Tasks.gs              # Задачи и очередь фоновых заданий
│   ├── Dashboard.gs          # Меню Таблицы и серверные RPC (без утечки секретов)
│   ├── Installer.gs          # install(), restartBot(), stopBot(), триггеры, сводка
│   ├── Main.gs               # Главный диспетчер Telegram-обновлений
│   ├── Setup.html            # Мастер настройки (HTML Service)
│   └── Dashboard.html        # Панель управления (HTML Service)
├── dist/
│   ├── AI-Hub.gs             # Объединённые модули (без встроенного HTML)
│   └── AI-Hub-Standalone.gs  # Установка ОДНИМ файлом (всё + Setup.html + Dashboard.html)
├── docs/
│   ├── INSTALL.md            # Установка (шаблон Google Таблицы и ручная)
│   ├── GIGACHAT.md           # GigaChat API, миграция на api.giga.chat, TLS/порт 9443
│   ├── ARENA.md              # Официальный Arena API и ограничения
│   ├── TELEGRAM.md           # Создание бота и Deep Link привязка
│   ├── CALENDAR.md           # Мульти-календарь, повторения и правила безопасности
│   └── TROUBLESHOOTING.md    # Диагностика и частые ошибки
└── tests/
    ├── helpers/gasMock.js    # Мок среды Google Apps Script
    ├── router.test.js
    ├── calendar.test.js
    ├── budget.test.js
    ├── telegram.test.js
    └── security.test.js
```

## Быстрый старт (без программирования)

1. Создайте нового Telegram-бота через [@BotFather](https://t.me/BotFather) и сохраните токен.
2. Пошагово выполните [docs/INSTALL.md](docs/INSTALL.md) — самый быстрый вариант: вставить **один файл** [`dist/AI-Hub-Standalone.gs`](dist/AI-Hub-Standalone.gs) в `Code.gs` привязанной Google Таблицы (включая встроенные `Setup.html` и `Dashboard.html`).
3. Ключ GigaChat можно подключить позже — расписание, задачи и кнопки Telegram работают сразу без нейросети. Подробности: [docs/GIGACHAT.md](docs/GIGACHAT.md).

## Разработка и автотесты

Зависимости npm не требуются (используется встроенный `node:test` в Node.js 18+/22).

```bash
npm run build   # пересобрать dist/AI-Hub.gs и проверить синтаксис всех модулей
npm run check   # проверить, что dist/AI-Hub.gs актуален
npm test        # пересобрать и запустить все тесты с моками GAS API
```

## Что нужно сделать пользователю самостоятельно

1. Создать бота в `@BotFather` и скопировать `BOT_TOKEN`.
2. При необходимости получить ключ GigaChat в кабинете разработчика Сбера (`GIGACHAT_API_PERS`).
3. Создать **приватную** копию Google Таблицы (или standalone-проекта Apps Script), перенести код, выдать разрешения Google своему проекту и выполнить установку.
4. Привязать себя через одноразовую Deep Link ссылку в мастере (кнопка **«Привязать Telegram»** → открыть `https://t.me/<bot>?start=link_<код>` и нажать Start, действует 15 минут; резерв: `/link <код>`).
5. Проверить реальные подключения к Telegram, Google Календарю и GigaChat функцией `runDiagnostics()` / `testGigaChat()`.

## Стоимость и квоты

| Компонент | Статус |
|---|---|
| GitHub | Бесплатно для хранения исходников |
| Google Apps Script / Calendar API / Sheets | В пределах бесплатных квот Google |
| Telegram Bot API | Бесплатно |
| GigaChat | Зависит от актуальных тарифов и доступности freemium-пакета Сбера |
| Arena API | Отключена по умолчанию; прямые запросы могут списывать баланс |

> Бесплатные лимиты сторонних API могут меняться провайдерами. Актуальные условия проверяйте в личных кабинетах.

## Лицензия

[MIT](LICENSE)
