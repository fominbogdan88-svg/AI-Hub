# Диагностика и устранение неполадок

Сначала запустите **`diagnoseGigaChat()`** / **`diagnoseArena()`** (или меню **`◈ AI Hub → 🔧 Проверить подключения`**). Подробный разбор всех кодов ошибок подключения: [DIAGNOSTICS.md](DIAGNOSTICS.md).

| Симптом / Код | Причина | Решение |
|---|---|---|
| `SETUP_NO_BOT_TOKEN` | Не указан токен бота | Добавьте `BOT_TOKEN` в мастере настройки или `Script Properties` |
| `SETUP_TZ_MISMATCH_*` | Часовой пояс проекта Apps Script отличается от `TIMEZONE` | В настройках проекта Apps Script выберите `Asia/Krasnoyarsk` |
| `SETUP_WEBHOOK_EXISTS` | У Telegram-бота уже активен webhook | Создайте нового бота в `@BotFather` (или вручную отключите старый webhook) |
| Бот молчит после Deep Link / `/link` | Код истёк (15 мин), открыта не личка или не запущены триггеры | Нажмите **«Привязать Telegram»**, убедитесь, что нажата **«Установить приложение»**, откройте ссылку в личке и подождите ~1 мин |
| `GIGA_TLS_ERROR` / `GIGA_NETWORK_UNAVAILABLE` | Apps Script не пропустил порт `9443` или сертификат НУЦ Минцифры | **Не отключайте TLS!** Используйте собственный HTTPS-шлюз с CA Минцифры — см. [GIGACHAT.md](GIGACHAT.md) |
| `GIGA_KEY_FORMAT` | Лишние пробелы или префикс `Bearer` в `GIGA_AUTH` | Вставьте чистый Base64 Authorization Key без `Basic ` |
| `GIGA_OAUTH_HTTP_401` | Неверный/отозванный ключ или неверный `scope` | Проверьте ключ и `GIGA_SCOPE = GIGACHAT_API_PERS` |
| `GIGA_HTTP_403` на `/balance` | Аккаунт на тарифе pay-as-you-go | Это штатное поведение API GigaChat — пакетный баланс доступен только для предоплаченных пакетов |
| `FINANCE_UNKNOWN_PRICING` | Arena вызвана без тарифа модели (`BLOCK_UNKNOWN_PRICING = true`) | Добавьте проверенный тариф во вкладке **«💳 Тарифы и скорость»** |
| `FINANCE_MIN_BALANCE_REACHED` | Защитный остаток баланса Arena достигнут | Пополните баланс и выполните ручную синхронизацию или скорректируйте порог |
| `ARENA_HTTP_402` | Недостаточно средств (`out_of_credits` / `paid_credits_required`) | Проверьте баланс в кабинете Arena; автоповторы отключены |
| `ARENA_HTTP_422` | Недопустимая модель или не задан `max_tokens` | Выберите модель из `GET /v1/models` |
| `ARENA_HTTP_429` | Превышен лимит запросов (rate limit) | Подождите время из `Retry-After`; автоперехода на GigaChat нет |
| «включите Google Calendar API v3» | Попытка изменить повторяющееся событие без Advanced Service | В Apps Script слева нажмите **Службы (`+`) → Google Calendar API v3 → Добавить** |
| Медленные ответы Telegram (10–60 сек.) | Задержка 1-минутного триггера Google Apps Script | Проверьте `/speed`: локальный код выполняется быстро; для мгновенного отклика нужен переход на Telegram Webhook через HTTPS-сервер / Cloudflare Worker |
| Дублирующиеся сообщения или сбой триггеров | Старые триггеры от предыдущей версии | Нажмите **`◈ AI Hub → Перезапустить`** (`restartBot()`) |

## Важные ограничения Google Apps Script

- Максимальное время одного выполнения (обычный Gmail-аккаунт): **6 минут** (AI Hub ограничивает polling 45 секундами, очередь — 90 секундами).
- Квота `UrlFetchApp` для обычного Gmail-аккаунта: 20 000 запросов в сутки (~1 440 запросов/сутки на polling).
- Размер одного значения `CacheService`: до 100 KB.
