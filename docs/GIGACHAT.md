# Настройка GigaChat API

GigaChat — основной провайдер AI Hub по умолчанию.

## 1. Важное предупреждение об URL (декабрь 2026)

По актуальной документации Sber Developers ([developers.sber.ru/docs/ru/gigachat/api/reference/rest/gigachat-api](https://developers.sber.ru/docs/ru/gigachat/api/reference/rest/gigachat-api)):

- **Целевой URL:** `https://api.giga.chat` (эндпоинты `/v1/chat/completions`, `/v1/models`).
- **Устаревший URL:** `https://gigachat.devices.sberbank.ru/` работает **только до 24.12.2026 (включительно)** — с 25 декабря 2026 запросы перестанут обрабатываться.
- В AI Hub по умолчанию уже используется **`https://api.giga.chat`**.
- Покупка новых пакетов токенов напрямую после 1 ноября 2026 года недоступна (платный доступ перенесён на Cloud.ru). Действующие пакеты и условия freemium для физлиц проверяйте в личном кабинете Studio.

## 2. Получение ключа (`GIGA_AUTH`)

1. Откройте [developers.sber.ru/studio](https://developers.sber.ru/studio/) и войдите удобным способом для физлица (например, Сбер ID).
2. Создайте проект **GigaChat API** (название `AI Hub`, тип — **Физическое лицо**).
3. В разделе **Настройки API** нажмите **Получить ключ**.
4. Сохраните **Authorization Key** (это Base64-строка от `Client ID:Client Secret`). Она показывается один раз.
5. В AI Hub сохраните её в поле `GIGA_AUTH` **без префикса `Basic `**.
6. Область доступа (`GIGA_SCOPE`) по умолчанию: `GIGACHAT_API_PERS`.

## 3. Проверка подключения

В мастере настройки нажмите **«Проверить GigaChat»** или запустите `testGigaChat()` в редакторе Apps Script. Проверка выполняет:
1. `POST https://ngw.devices.sberbank.ru:9443/api/v2/oauth` (получение OAuth-токена, действует 30 минут).
2. `GET https://api.giga.chat/v1/models` (не расходует токены генерации).

Токен кешируется в `CacheService` с учётом `expires_at` и автоматически сбрасывается при смене ключа или `GIGA_SCOPE`.

## 4. Ограничение Google Apps Script: порт 9443 и сертификаты НУЦ Минцифры

- Серверы GigaChat используют сертификаты **НУЦ Минцифры России**.
- В `UrlFetchApp` Google Apps Script **нет** возможности передать свой файл корневого сертификата (`Russian Trusted Root CA`), а **отключать проверку TLS (`validateHttpsCertificates: false`) в AI Hub строго запрещено**.
- Кроме того, исходящее соединение из инфраструктуры Google на нестандартный порт **`9443`** может быть недоступно или заблокировано.
- Это поведение **невозможно подтвердить** из локальных автотестов — оно проверяется только запуском `testGigaChat()` в вашем проекте Apps Script.

### Что делать, если `testGigaChat()` вернёт `GIGA_OAUTH_NETWORK_OR_TLS_ERROR`

1. Убедитесь, что не пытаетесь отключить `validateHttpsCertificates`.
2. Если среда Apps Script не доверяет сертификату или не пропускает порт `9443`, используйте совместимый HTTPS-шлюз (например, официальный OpenAI-совместимый прокси `gpt2giga` или свой лёгкий Cloud Function / сервер), где установлен корневой сертификат **Russian Trusted Root CA** с Госуслуг.
3. Пока ключ GigaChat не подключён, AI Hub продолжает полностью обслуживать Telegram, Google Calendar и задачи с нулевым расходом токенов.
