# ◈ AI Hub v2.1.0 — Smart Intent & Calendar Engine

Персональный Telegram-ассистент на базе **Google Apps Script (V8)** (33 модуля) с **Smart Intent & Calendar Engine** (умное управление календарём, дубликатами и диалогами за 0 токенов), **Telegram Mini App**, **Finance Engine**, **Arena API** и диагностикой **GigaChat API**.

## Документация v2.1.0
- [Smart Intent и приоритет маршрутизации](docs/SMART_INTENT.md)
- [Правила календаря, дубликаты и защита](docs/CALENDAR_RULES.md)
- [Неразрушающее обновление до v2.1.0](docs/UPDATE.md)

---

# ◈ AI Hub v2.0.0 — Telegram Mini App

Персональный Telegram-ассистент на базе **Google Apps Script (V8)** с **Telegram Mini App** (`keyboard`/`sendData` без сервера и опциональный Live Backend `cloud/miniapp/`), **Finance Engine**, диагностикой **GigaChat API**, безопасной поддержкой **Arena API** и **Google Calendar**.

## Артефакты сборки (`dist/`)
- `dist/AI-Hub-Standalone.gs` — единый файл для вставки в Apps Script (26 модулей, встроенные `Setup.html` и `Dashboard.html`).
- `dist/AI-Hub.gs` — объединённый серверный код (26 модулей).
- `dist/AI-Hub-MiniApp.zip` — публичный статический интерфейс Telegram Mini App (`index.html` в корне, без секретов).
- `dist/AI-Hub-MiniApp-Backend.zip` — опциональный Python backend (этап 2, с проверкой Telegram `initData`).

## Документация v2.0.0
- [Telegram Mini App](docs/MINIAPP.md)
- [Бесплатный HTTPS-хостинг (Cloudflare Pages / Netlify)](docs/MINIAPP_HOSTING.md)
- [Безопасность Mini App](docs/MINIAPP_SECURITY.md)
- [Live Backend API](docs/MINIAPP_BACKEND.md)
- [Обновление до v2.0.0 без потери настроек](docs/UPDATE.md)

---

# ◈ AI Hub v1.5.0

Персональный Telegram-ассистент на базе **Google Apps Script (V8)** с **Finance Engine**, исправленным подключением и диагностикой **GigaChat API**, безопасной поддержкой **Arena API**, **Google Calendar** и локальной обработкой финансовых/диагностических команд (0 токенов LLM).

Работает в облаке Google — без VPS, без домена и без постоянно включённого компьютера. Исходный код хранится на GitHub; секретные ключи хранятся **только** в приватных `Script Properties` вашей личной копии проекта Google Apps Script.

> **Важно:** репозиторий содержит исходный код и документацию, но не является уже развёрнутым сервером. Внешние API (Telegram, GigaChat, Arena API, Google Calendar) не вызывались в ходе локальных автотестов — после обновления проверьте подключения функциями `diagnoseGigaChat()` / `diagnoseArena()` в вашем Apps Script.

## Новое в v1.5.0 — Finance Engine & GigaChat Repair

- **💰 Финансы и баланс без нейросети (0 токенов):** `/balance`, `/arena_balance`, `/giga_balance`, `/expenses`, `/forecast`, `/lastcost`, `/limits`, `/pricing`, `/speed` + разговорные фразы и опечатки (`сколько кридитов осталось`, `че по деньгам`, `баласн`, `расхады`).
- **🛡 Защита от случайных расходов:** по умолчанию `BLOCK_UNKNOWN_PRICING = true`, целочисленный учёт в нано-единицах (`1e9`), идемпотентный лист `FinanceTransactions`, атомарное резервирование при параллельных запросах, лимиты на запрос/день/месяц, мин. защитный остаток и предупреждения 50% / 75% / 90%.
- **🔧 Единое подключение и диагностика GigaChat (`HubGigaConnection` + `diagnoseGigaChat()`):** проверка формата `GIGA_AUTH`, классификация `GIGA_TLS_ERROR` / `GIGA_NETWORK_UNAVAILABLE`, авто-refresh на HTTP 401, официальный `GET /v1/balance` (пакеты токенов; штатный ответ при `403` pay-as-you-go).
- **⏱ Телеметрия `/speed`:** разделяет задержку 1-минутного polling-триггера Telegram от времени локальной/LLM/Telegram обработки; глобальный `LockService` освобождается до вызовов LLM.
- **Панель управления (`Dashboard.html`):** вкладки **«Обзор»**, **«💰 Финансы»** и **«💳 Тарифы и скорость»**.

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
│   ├── FinanceConfig.gs      # Конфигурация финансов и нано-арифметика (1e9)
│   ├── Performance.gs        # Телеметрия задержек (/speed) без секретов
│   ├── Statistics.gs         # Дневной/месячный учёт токенов, опциональная стоимость Arena
│   ├── Storage.gs            # Хранилище в приватной Google Таблице (+ SPREADSHEET_ID)
│   ├── Memory.gs             # Многосессионная изолированная память (Reply -> Session)
│   ├── Keyboard.gs           # Reply- и inline-клавиатуры Telegram
│   ├── FinanceKeyboard.gs    # Inline-кнопки fin:* для баланса и диагностики
│   ├── Telegram.gs           # Клиент Bot API, polling (lock до LLM), sendDocument
│   ├── GigaChatConnection.gs # Единый клиент OAuth, /models, /balance (strict TLS)
│   ├── ProviderDiagnostics.gs# diagnoseGigaChat(), diagnoseArena(), cooldown
│   ├── FinancePricing.gs     # Тарифы моделей, кешированные токены, arena-auto адаптер
│   ├── FinanceLedger.gs      # FinanceTransactions, идемпотентность, резервирование бюджета
│   ├── GigaChat.gs           # Обёртка генерации GigaChat поверх HubGigaConnection
│   ├── Arena.gs              # Официальный Arena API (402/422, Trace ID, резервирование)
│   ├── FinanceLocalEngine.gs # Локальные команды финансов и Damerau-Levenshtein опечатки
│   ├── Calendar.gs           # Часовой пояс Asia/Krasnoyarsk, календарь, свободные окна, v3 instances
│   ├── CalendarPlanner.gs    # Валидация JSON-плана, предпросмотр, подтверждение, undo
│   ├── Router.gs             # Локальная и опциональная GigaChat-классификация
│   ├── Agents.gs             # Пользовательские агенты, кэш кода, быстрые действия «Учёбы»
│   ├── Tasks.gs              # Задачи и очередь фоновых заданий
│   ├── Dashboard.gs          # Меню Таблицы и серверные RPC (без утечки секретов)
│   ├── Installer.gs          # install(), restartBot(), stopBot(), триггеры, сводка
│   ├── Main.gs               # Главный диспетчер Telegram-обновлений
│   ├── Setup.html            # Мастер настройки (HTML Service)
│   └── Dashboard.html        # Панель управления (Обзор, Финансы, Тарифы и скорость)
├── dist/
│   ├── AI-Hub.gs             # Объединённые 25 модулей (без встроенного HTML)
│   ├── AI-Hub-Standalone.gs  # Установка ОДНИМ файлом (всё + Setup.html + Dashboard.html)
│   └── AI-Hub-v1.5.0.tar.gz  # Архив исходников и документации (без секретов)
├── docs/
│   ├── INSTALL.md            # Установка (шаблон Google Таблицы и ручная)
│   ├── UPDATE.md             # Обновление без потери настроек и ключей
│   ├── FINANCE.md            # Баланс, тарифы, безопасность и локальные команды
│   ├── DIAGNOSTICS.md        # diagnoseGigaChat(), коды ошибок и /speed
│   ├── GIGACHAT.md           # GigaChat API, api.giga.chat, TLS/порт 9443, облака в РФ
│   ├── ARENA.md              # Официальный Arena API и ограничения
│   ├── TELEGRAM.md           # Создание бота и Deep Link привязка
│   ├── CALENDAR.md           # Мульти-календарь, повторения и правила безопасности
│   └── TROUBLESHOOTING.md    # Диагностика и частые ошибки
└── tests/
    ├── helpers/gasMock.js    # Мок среды Google Apps Script
    ├── finance.test.js       # Finance Engine, GigaChat Repair, диагностика, опечатки
    ├── router.test.js
    ├── calendar.test.js
    ├── budget.test.js
    ├── telegram.test.js
    ├── standalone.test.js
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
