# Безопасность AI Hub Mini App (v2.0.0)

## Модель угроз и реализованные меры

| Угроза | Защита в AI Hub v2.0.0 |
| --- | --- |
| Утечка API-ключей или `BOT_TOKEN` | Секреты хранятся только в приватных `Script Properties`. В `miniapp/` и `dist/AI-Hub-MiniApp.zip` нет ключей, URL таблицы, ID владельца и балансов. |
| Подмена URL Mini App | Разрешён только валидный HTTPS (`http://` и `localhost` блокируются). `MINI_APP_URL` обязан точно совпадать с `MINI_APP_APPROVED_URL`. Команды Telegram не могут менять URL. |
| Чужие пользователи / группы | `AIHubMiniApp.parse()` проверяет `chat.type === 'private'`, `from.id === OWNER_ID` и `chat.id === OWNER_ID` до обработки payload. |
| Переполнение / мусорный payload | Проверка UTF-8 размера (`<= 4096` байт), `JSON.parse`, `version === 1`, белый список команд и ролей, длина текста `1..1500`, запрет null-байтов. |
| Нежелательный вызов LLM | Неизвестные команды отклоняются локально и никогда не передаются в LLM. |
| Несанкционированный платный запрос | Клиентский `confirm()` в Mini App **не считается** разрешением. Бот создаёт одноразовую серверную задачу с кнопками `[✅ Выполнить]` / `[❌ Отменить]` в Telegram. |
| Повторная доставка / двойное нажатие | Дедупликация `update_id` в `Telegram.poll()` и одноразовый `consumePendingTask(token)`. |
| Автопереход с GigaChat на Arena | Полностью отключён; ручное подтверждение и бюджетная проверка перед запуском. |
| Подделка `initData` в backend-режиме | `cloud/miniapp/auth.py` проверяет `HMAC-SHA256("WebAppData", BOT_TOKEN)` с `hmac.compare_digest`, срок `auth_date` и совпадение `user.id === OWNER_ID`. `initDataUnsafe` не используется. |
| Утечка `initData` в логи или URL | В `backend`-режиме `initData` передаётся только в заголовке `Authorization: tma <initData>`; передача в query string блокируется (`400`). |
| XSS / CORS / DDoS в backend | Все тексты в DOM добавляются через `textContent`; строгий CORS allowlist (без `*`); скользящий rate limiter (`429`). |
| Автовыполнение кода от нейросети | Сгенерированный код никогда не исполняется автоматически. |

## Рекомендация по ранее раскрытым ключам

Если `BOT_TOKEN` или `GIGA_AUTH` ранее отправлялись в чат открытым текстом, обязательно перевыпустите их (BotFather `/revoke` и кабинет разработчика GigaChat) и обновите в `Script Properties`.
