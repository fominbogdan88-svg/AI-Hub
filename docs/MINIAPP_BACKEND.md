# Live Backend для AI Hub Mini App (`cloud/miniapp/`)

Отдельный **опциональный** серверный модуль (этап 2). Не развёртывается автоматически и не требует оплаты для базового режима `keyboard` (`sendData`).

## Состав пакета (`dist/AI-Hub-MiniApp-Backend.zip`)

- `auth.py` — проверка подписи Telegram `initData` (HMAC-SHA256, `auth_date`, `OWNER_ID`).
- `models.py` — строгие валидаторы запросов (`role`, `subject`, `idempotencyKey`, защита тренировок и сна).
- `calendar_api.py` — чтение расписания и двухэтапное одноразовое подтверждение изменений (`preview` → `confirm`).
- `finance_api.py` — целочисленные nano-единицы, два кошелька Arena (`auto`, `all`), расходы и прогноз без хардкода.
- `agents_api.py` — идемпотентное создание задач и выбор провайдера без автопереключения на платный API.
- `settings_api.py` — профиль, дашборд, статистика и безопасные настройки.
- `handler.py` — HTTP-роутер, строгий CORS allowlist, запрет `initData` в URL и rate limiter.
- `tests/test_auth_and_api.py` — автотесты (`python3 -m unittest discover -s cloud/miniapp/tests -v`).

## Фиксированный список маршрутов

**GET:** `/api/profile`, `/api/dashboard`, `/api/calendar/today`, `/api/calendar/week`, `/api/calendar/free`, `/api/finance/balance`, `/api/finance/expenses`, `/api/finance/forecast`, `/api/statistics`, `/api/providers`, `/api/tasks`, `/api/settings`

**POST:** `/api/tasks/create`, `/api/calendar/preview`, `/api/calendar/confirm`, `/api/providers/select`, `/api/settings/update`

## Авторизация

Каждый запрос обязан содержать заголовок:
```http
Authorization: tma <Telegram.WebApp.initData>
```
Передача `initData` в URL (`?initData=...`) отклоняется с кодом `400 INIT_DATA_IN_URL_FORBIDDEN`.
