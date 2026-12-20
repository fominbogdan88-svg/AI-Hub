# Журнал изменений (CHANGELOG)

## [2.2.0-rc2] — 2026-12-20 — GigaChat Connection Engine & Cloud Safety
*Промежуточный релиз — живая v2.1.0 не изменяется; облачный мост не активируется автоматически.*
### Добавлено
- **Приватный клиент подключения GigaChat (`cloud/gigachat/`, `dist/AI-Hub-Giga-Check.zip`):** OAuth (`POST /api/v2/oauth`), `GET /v1/models`, `GET /v1/balance`, строгий TLS 1.2+, проверка `Retry-After`, отказ от `3xx`-редиректов, сброс кеша при смене ключа/scope, пауза после ошибок, общий дедлайн `MAX_TOTAL_SECONDS=30`, одноразовый refresh на `401`, полное отсутствие методов генерации. Сборщик `scripts/build_giga_check.py` (`npm run build:giga-check`, `npm run test:giga-check`, 14/14 Python-тестов).
- **Защита облачных расходов (`src/CloudSafety.gs`):** выключена по умолчанию (`enabled: false`), лимиты `100/день`, `2000/месяц`, `allowedUntil` без хардкода личной даты гранта, пауза 10 мин после 3 ошибок, `operationId`/`configId` идемпотентность, отсутствие вложенных `LockService`, аварийная остановка + подтверждаемое снятие блокировки (оставляя `enabled: false`).
- **Telegram и Dashboard:** локальные команды `/cloud`, `/cloud_status`, `/cloud_limits`, `/cloud_usage`, `/cloud_off`, `/cloud_stop` + inline-меню + вкладка **☁️ Облако** в `Dashboard.html` (`dash_cloud*`).
- **Документация и тесты:** `docs/GIGACHAT_CONNECTION.md`, `docs/CLOUD_SAFETY.md`, `docs/YANDEX_CLOUD_FREE_TIER.md`, `docs/GIGACHAT_FREEMIUM.md`, обновлены `docs/CLOUD_DIAGNOSTICS.md`, `SECURITY.md`, `docs/UPDATE.md`; добавлен `tests/cloud_safety.test.js` (54/54 JS-теста, 14/14 `cloud/gigachat`, 15/15 `cloud/diagnostics`, 6/6 `cloud/miniapp`).

## [2.2.0-rc1] — 2026-12-20 — Cloud Bridge Diagnostics & GigaChat Packages Foundation
*Промежуточный релиз — живая v2.1.0 не изменяется до фактической проверки Yandex Cloud.*
### Добавлено
- **Диагностический модуль (`cloud/diagnostics/`, `dist/AI-Hub-Network-Test.zip`):** независимая проверка DNS, TCP, TLS 1.2+ (строгая валидация сертификата и hostname) и безопасного HTTP `GET` без ключей API и `Authorization` только для `api.giga.chat:443/v1/models` и `ngw.devices.sberbank.ru:9443/api/v2/oauth`. Сборщик `scripts/build_network_test.py` (`npm run build:network-test`, `npm run test:network`, 15/15 Python-тестов).
- **Модуль пакетов GigaChat (`src/GigaChatPackages.gs`):** раздельные остатки Lite/Pro/Max/Ultra (по умолчанию `null`/unknown, без хардкода), проверка срока `expiresOn`, атомарное резервирование с `requestId`-идемпотентностью и лимитом `concurrency = 1`, запрет тихого сброса расходов без сверки, интеграция с `HubFinanceLedger` (выключена по умолчанию: `GIGA_PACKAGES_ENABLED = false`).
- **Локальный роутер пакетов (`src/GigaModelRouter.gs`):** работает строго после Smart Intent Engine, возвращает только `packageId` (`lite`/`pro`/`max`/`ultra`), сопоставляет реальный API model ID исключительно из `/v1/models`, `automaticArenaFallback = false`.
- **Документация и тесты:** `docs/CLOUD_DIAGNOSTICS.md`, `tests/gigachat_packages.test.js` (всего 50/50 JS-тестов, 15/15 Python diagnostics-тестов, 6/6 Python Mini App backend-тестов).

## [2.1.0] — 2026-12-19 — Smart Intent & Calendar Engine

### Исправлено и добавлено
- **Новые модули (33 модуля в сборке):** `SmartIntent.gs`, `CalendarNaturalParser.gs`, `SmartCalendarSelector.gs`, `CalendarCleanup.gs`, `LocalConversation.gs`, `ConversationState.gs`, `SmartIntentTests.gs` (`testSmartCalendarEngine()`).
- **Единый приоритет маршрутизации (`Main.gs`, `Router.gs`):** намерения создания, переноса, удаления, перестройки расписания, отрицания и подтверждения плана проверяются строго раньше просмотра расписания и приветствий. Слово «завтра» или «понедельник» больше не превращает задачу в просмотр дня/недели.
- **Создание событий без LLM:** интерактивный черновик (время → длительность → календарь → предпросмотр → подтверждение), поддержка `allDay` с исключительной датой окончания (`+1 день`), запрет случайного времени `05:30–06:30`.
- **Автовыбор календаря:** устранён fallback `calendars[0]` в `Calendar.resolveCalendar("")`; личные задачи попадают в `primary` (отображается как «Личный», email скрыт).
- **Визуальное объединение дубликатов (`/duplicates`, `/calendar_audit`):** строгие дубликаты группируются при выводе без удаления оригиналов; разные события в одно время остаются конфликтами.
- **Сложная перестройка и контекст диалога:** локальная проверка конфликтов (например, понедельник 17:00 Биология 2 ч против защищённой Тренировки 15:00–19:00), команды `/pending`, `/plan`, `/confirm`, `/undo`; «в гугл колендаре примени изменения» не вызывает GigaChat.
- **Локальное общение (0 токенов):** приветствия, благодарности и проверка связи без перехвата содержательных запросов («Привет, помоги с домашкой»).
- **Arena & GigaChat:** команды `/models`, `/current_model`, `/arena_auto`, `/model_status`, кнопки при `FINANCE_UNKNOWN_PRICE`; кеширование TLS-ошибки GigaChat на 10 минут для обычных финансовых команд; честный статус при `/giga`.
- **Mini App v2.1:** форма создания события (черновик через `sendData()`, без доверия к клиентскому `calendarId`) и кнопки дубликатов/аудита/ожидающих действий.
- **Документация и тесты:** `docs/SMART_INTENT.md`, `docs/CALENDAR_RULES.md`, обновлены `docs/UPDATE.md`, `CHANGELOG.md`, `README.md`, добавлены `tests/smart_intent.test.js`.

## [2.0.0] — 2026-12-19 — Telegram Mini App

### Добавлено
- **Apps Script (`src/MiniApp.gs`, 26 модулей):** обработка `web_app_data` в `Main.handleUpdate` (до `message.text`, после проверки владельца и личного чата), строгий allowlist команд/ролей/предметов, лимиты 4096 байт и 1500 символов, точное совпадение HTTPS `MINI_APP_URL === MINI_APP_APPROVED_URL`, одноразовое серверное подтверждение генерации (`ma_ok`/`ma_no`), команды `/app`, `/miniapp`, `/app_status`, `/app_help`.
- **Календарь (`src/Calendar.gs`):** нуль-токен команды `/homework` (домашние задания, тесты и контрольные на 7 дней) и `/conflicts` (пересечения между выбранными календарями на 7 дней).
- **Финансы (`src/FinanceLedger.gs`, `src/FinanceLocalEngine.gs`):** два отдельных кошелька Arena (`Arena Auto only` и `All models`) с ручной синхронизацией (без хардкода сумм) и раздельные локальные сводки `/usage_today`, `/usage_week`, `/usage_month`.
- **Dashboard (`src/Dashboard.gs`, `src/Dashboard.html`):** четвёртая вкладка **📱 Mini App** (включение, режим `keyboard`/`backend`, подтверждение HTTPS URL, проверка доступности, отправка клавиатуры, отключение с возвратом обычной клавиатуры) и ручная синхронизация двух кошельков Arena.
- **Публичный интерфейс (`miniapp/`):** модульный русский UI (тёмная/светлая темы, SVG-иконки, safe-area, BackButton, HapticFeedback, адаптация 320–430px и Desktop, без секретов и хардкода балансов). Упакован в `dist/AI-Hub-MiniApp.zip` (`index.html` в корне).
- **Live Backend (`cloud/miniapp/`):** опциональный Python-модуль (этап 2) с проверкой Telegram `initData` HMAC-SHA256, фиксированными GET/POST `/api/*`, CORS allowlist, rate limiting, идемпотентностью и одноразовым подтверждением календаря. Упакован в `dist/AI-Hub-MiniApp-Backend.zip`.
- **Документация и тесты:** `docs/MINIAPP.md`, `docs/MINIAPP_HOSTING.md`, `docs/MINIAPP_SECURITY.md`, `docs/MINIAPP_BACKEND.md`, обновлены `docs/UPDATE.md` и `README.md`; 42/42 JS-теста и 6/6 Python-тестов.

## [1.5.0] — 2026-12-19

### Добавлено
- **Finance Engine** (`src/FinanceConfig.gs`, `src/FinancePricing.gs`, `src/FinanceLedger.gs`, `src/FinanceLocalEngine.gs`, `src/FinanceKeyboard.gs`, `src/Performance.gs`):
  - База операций **`FinanceTransactions`** в существующей Google Таблице (`initializeFinanceEngine()`) с целочисленными нано-единицами (`1e9`, без float-ошибок), SHA-256 идемпотентностью транзакций, защитой от formula injection, кешированием агрегатов и периодами (сегодня/неделя/месяц/всё/с синхронизации).
  - **Защита от случайных расходов**: по умолчанию `BLOCK_UNKNOWN_PRICING = true` (блокирует Arena API без заданного тарифа до сетевого запроса), атомарное резервирование бюджета при параллельных запросах (lock не удерживается во время HTTP), лимиты на запрос/день/месяц, минимальный защитный остаток и уведомления о порогах 50% / 75% / 90%.
  - Поддержка кешированных входных токенов (`prompt_tokens_details.cached_tokens`) и отдельный адаптер для динамического роутера `arena-auto`.
  - **Локальный движок финансовых и диагностических команд (0 токенов LLM)**: `/balance`, `/money`, `/credits`, `/tokens`, `/arena_balance`, `/giga_balance`, `/forecast`, `/lastcost`, `/expenses`, `/limits`, `/pricing`, `/speed`, `/check_giga`, `/check_arena`, `/diagnostics` + русские разговорные фразы и распознавание опечаток Damerau-Levenshtein (строго только для безопасных команд чтения!).
  - Inline-клавиатура **`fin:*`** со строгим allowlist (`HubFinanceKeyboard.resolveCallback`).
  - Телеметрия задержек **`AIHubPerf`** (`/speed`), разделяющая ожидание polling-триггера Telegram и локальную/LLM/Telegram обработку (без секретов и текстов сообщений).
- **GigaChat Repair & Diagnostics** (`src/GigaChatConnection.gs`, `src/ProviderDiagnostics.gs`):
  - Единый модуль авторизации (используется и `GigaChat.gs`, и диагностикой — без дублирования), проверка формата `GIGA_AUTH`, классификация ошибок (`GIGA_TLS_ERROR`, `GIGA_TIMEOUT`, `GIGA_NETWORK_UNAVAILABLE`, `GAS_QUOTA_EXCEEDED`), однократный авто-refresh при HTTP 401, заголовок `User-Agent`, официальный `GET /v1/balance` для предоплаченных пакетов (с корректной обработкой `403` на pay-as-you-go).
  - Глобальные функции диагностики без генерации: `diagnoseGigaChat()`, `diagnoseArena()`, `diagnoseAllProviders()`, `openFinanceDiagnostics()`.
  - Cooldown (15 сек.) для ручной диагностики из Telegram.
- **Панель управления (`src/Dashboard.html` + `src/Dashboard.gs`)**: вкладки **«Обзор»**, **«💰 Финансы»** (ручная синхронизация Arena, лимиты, статус GigaChat, чекбоксы безопасности) и **«💳 Тарифы и скорость»** (таблица тарифов моделей, метрики `/speed`), пункты меню **`💰 Финансы и баланс`**, **`🔧 Проверить подключения`**, **`🛠 Обновить финансовую базу`**.
- Документация: `docs/UPDATE.md`, `docs/FINANCE.md`, `docs/DIAGNOSTICS.md`.
- Набор тестов `tests/finance.test.js` (покрыты все сценарии GigaChat, баланса, тарифов, кеша, идемпотентности, резервирования, блокировок, опечаток, callback-безопасности и сохранения настроек).

### Изменено
- `src/Telegram.gs`: глобальный `LockService` освобождается **до** вызова обработчиков `onUpdate` (после сохранения `TG_OFFSET` и дедупликации), чтобы длинные вызовы LLM не блокировали приём обновлений.
- `src/Arena.gs`: обработка HTTP `402` (`out_of_credits`, `paid_credits_required`, `insufficient_credits_for_request`) и `422`, фиксация `X-Arena-Trace-ID`, резервирование бюджета до сетевого вызова, стабильный ID транзакции.
- `src/Storage.gs`: поддержка `SPREADSHEET_ID` (fallback, если скрипт не привязан напрямую к таблице).
- Сборка теперь объединяет **25 модулей** в `dist/AI-Hub.gs` и `dist/AI-Hub-Standalone.gs`.

## [1.2.1] — 2026-12-19

### Добавлено
- Поддержка **Telegram Deep Linking** (`https://t.me/<bot_username>?start=link_<code>` → `/start link_<code>`) с сохранением резервной команды `/link <code>`; привязка по-прежнему одноразовая, действует 15 минут и работает только в личном чате.
- Две отдельные кнопки в мастере `src/Setup.html` и серверные RPC в `src/Dashboard.gs`:
  - **«Подключить Google Calendar»** (`setup_connectCalendars()`) — автопоиск и подключение `Биология`, `Русский`, `Учёба`, `Химия` с подробным статусом по каждому календарю.
  - **«Привязать Telegram»** (`setup_createTelegramLink()`) — генерация одноразовой Deep Link ссылки (с проверкой отсутствия webhook) и кнопка проверки статуса привязки.
- Поле **«Месячный лимит токенов»** GigaChat в мастере настройки `src/Setup.html`.
- Standalone-сборка одним файлом **`dist/AI-Hub-Standalone.gs`**, включающая все 17 модулей `src/*.gs` и встроенные `Setup.html` и `Dashboard.html` (`HtmlService.createHtmlOutput`).
- Автотесты для Deep Linking, RPC-кнопок мастера, Standalone-сборки и обновлённых лимитов по умолчанию.

### Изменено
- Лимиты GigaChat по умолчанию обновлены на `daily_token_limit: 3000` и `monthly_token_limit: 60000` (Arena `daily_token_limit: 10000` без изменений).
- Текст кнопки установки в мастере обновлён на **«Установить приложение»**.
- `Dashboard.html`: статус ожидания привязки обновлён на «Ждёт привязки».

## [1.2.0] — 2026-12-19

### Добавлено
- Модульная архитектура `src/*.gs` (17 модулей) и манифест `src/appsscript.json` с минимальными OAuth scopes и Advanced Service `Calendar` v3.
- Сборщик `scripts/build.js`, генерирующий единый файл `dist/AI-Hub.gs` и проверяющий синтаксис каждого модуля и общей глобальной области GAS V8.
- Мастер настройки `src/Setup.html` и панель управления `src/Dashboard.html` в тёмной теме (`#0D1117`, `#161B22`, `#58A6FF`, `#3FB950`) без внешних скриптов и без возврата секретов в браузер.
- Меню Google Таблицы `◈ AI Hub` (настройка, панель, диагностика, установка, перезапуск, остановка, экспорт без секретов, сброс).
- Переход на целевой адрес GigaChat API `https://api.giga.chat` (с сохранением предупреждения для legacy `gigachat.devices.sberbank.ru`, отключаемого после 24.12.2026).
- Расчёт TTL OAuth-токена GigaChat по `expires_at`, SHA-256 отпечаток ключа для автосброса кеша, проверка через `GET /v1/models`.
- Интеграция с официальным Arena API (`https://api.arena.ai/v1/chat/completions` и `/v1/responses`), бесплатная проверка `GET /v1/models`, предупреждение при отсутствии модели, обработка `Retry-After`, опциональная оценка стоимости только при заданных пользователем тарифах.
- Часовой пояс `Asia/Krasnoyarsk` с точной арифметикой на границах месяцев и лет.
- Защита тренировок и подготовки ко сну, проверка дубликатов, многошаговый JSON-планировщик, откат (`undo`) и перенос отдельных экземпляров повторяющихся событий через Calendar API v3 с проверкой `etag`.
- Изолированная многосессионная память (`Telegram Message ID -> Session ID -> Provider -> Model -> Agent`), передача результатов между локальными агентами без повторной генерации и без автовыполнения кода, отправка длинного кода через `sendDocument`.
- Задачи (`/tasks`, `/task`, `/done`) и очередь фоновых заданий с учётом лимита времени GAS.
- Автотесты на `node:test` с полным моком среды Google Apps Script (`tests/*.test.js`).
- Полный комплект документации на русском языке (`docs/*.md`).

### Исправлено относительно прототипа v1.1.0
- Устранена зависимость `day(offset)` от локального часового пояса хоста.
- Заменён устаревший URL GigaChat `gigachat.devices.sberbank.ru` на `api.giga.chat`.
- Добавлена дедупликация `update_id` и защита `CB_DONE_<id>` от двойного нажатия inline-кнопок.
- Добавлена санитизация всех исключений `UrlFetchApp`, чтобы исключить утечку `BOT_TOKEN`.
- Реализована реальная проверка защищённых событий (`Тренировка`, `Подготовка ко сну`).

## [1.1.0] — исходный прототип
- Базовый однофайловый скрипт `Code.gs` с привязкой владельца, просмотром 4 календарей, переносом одиночного события и поддержкой GigaChat/Arena.
