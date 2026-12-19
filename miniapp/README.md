# AI Hub Telegram Mini App (v2.0.0)

Публичный статический интерфейс для существующего бота AI Hub. Не содержит API-ключей, `BOT_TOKEN`, ID владельца, URL приватной Google Таблицы или личных данных.

## Режимы работы

1. **`keyboard` (по умолчанию)** — использует `Telegram.WebApp.sendData()` через обычную кнопку `KeyboardButton.web_app` (`/app`). Не требует платного сервера. Ответы приходят в чат Telegram.
2. **`backend` (опционально)** — подключается к защищённому серверному API (`cloud/miniapp/`), передавая подпись `Telegram.WebApp.initData` в заголовке `Authorization: tma <initData>` (никогда не в URL).

## Размещение (Cloudflare Pages Direct Upload)

1. Скачайте и распакуйте `dist/AI-Hub-MiniApp.zip` (файл `index.html` в корне).
2. В Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Direct Upload** загрузите распакованную папку.
3. Получите HTTPS-адрес (`https://<project>.pages.dev`).
4. В Google Таблице → **`◈ AI Hub → Открыть панель управления → 📱 Mini App`**:
   - вставьте HTTPS URL;
   - отметьте подтверждение URL и включите Mini App;
   - нажмите **«Отправить клавиатуру»** (или отправьте `/app` боту).

Подробнее: `docs/MINIAPP_HOSTING.md` и `docs/MINIAPP_SECURITY.md`.
