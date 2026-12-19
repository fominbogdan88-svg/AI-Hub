# Настройка GigaChat API

GigaChat — основной провайдер AI Hub по умолчанию.

## 1. Актуальные официальные URL (декабрь 2026)

По официальной документации Sber Developers ([developers.sber.ru](https://developers.sber.ru/docs/ru/gigachat/api/reference/rest/gigachat-api)):

- **Целевой URL API:** `https://api.giga.chat/v1` (`/chat/completions`, `/models`, `/balance`).
- **Устаревший URL:** `https://gigachat.devices.sberbank.ru/` работает **только до 24.12.2026** (с 25.12.2026 отключается).
- **OAuth-адрес:** `https://ngw.devices.sberbank.ru:9443/api/v2/oauth` (порт **`9443`**, TTL токена 30 минут).
- **Баланс пакетов токенов:** `GET https://api.giga.chat/v1/balance` (подтверждено в [официальной документации `get-balance`](https://developers.sber.ru/docs/ru/gigachat/api/reference/rest/get-balance), обновлено 19.11.2026). Для **pay-as-you-go** возвращает `HTTP 403 Permission Denied`.
- Покупка новых пакетов токенов напрямую после 1 ноября 2026 года перенесена на Cloud.ru.

## 2. Что было улучшено в v1.5.0

1. Единый клиент **`HubGigaConnection`** используется и в `GigaChat.gs`, и в диагностике — один кеш токена (без дублирования).
2. Проверка формата `GIGA_AUTH` до сетевого вызова (`GIGA_KEY_FORMAT`).
3. Точная классификация сетевых сбоев вместо общей ошибки (`GIGA_TLS_ERROR`, `GIGA_TIMEOUT`, `GIGA_NETWORK_UNAVAILABLE`, `GAS_QUOTA_EXCEEDED`).
4. Автоматическое однократное обновление OAuth-токена при `HTTP 401` и в `getModels()`/`getBalance()`, и в `chat()`.
5. Строгая проверка `expires_at` (`GIGA_TOKEN_EXPIRED`) и заголовок `User-Agent`.
6. Готовая 1-клик функция **`diagnoseGigaChat()`** в Apps Script и команда `/check_giga` в Telegram.

## 3. Почему GigaChat часто недоступен напрямую из Google Apps Script

Серверы GigaChat имеют две особенности:
1. OAuth работает на **нестандартном порту `9443`**.
2. Цепочка сертификатов выпущена **НУЦ Минцифры России** (`Russian Trusted Root CA`).

В `UrlFetchApp` Google Apps Script **нет** параметра для передачи собственного CA-файла, а **отключать проверку TLS (`validateHttpsCertificates: false`) запрещено** (и это всё равно не откроет заблокированный порт `9443`).

## 4. Официальные варианты размещения, доступные из России (без отключения TLS)

Если `diagnoseGigaChat()` вернёт `GIGA_TLS_ERROR` или `GIGA_NETWORK_UNAVAILABLE`:

1. **Cloud.ru Evolution (Serverless Container / VM)** — официальная российская площадка (сюда же перенесена коммерческая тарификация GigaChat). На контейнере/VM устанавливаются корневые сертификаты НУЦ Минцифры с Госуслуг (`Russian_Trusted_Root_CA`) и запускается официальный OpenAI-совместимый прокси **`gpt2giga`** с `verify_ssl_certs=True` на стандартном порту `443` HTTPS.
2. **Yandex Cloud Serverless Containers / Compute VM** — аналогичная схема: свой HTTPS endpoint на порту `443` с валидным сертификатом (Let's Encrypt) для связи с Apps Script, а наружу к GigaChat — с установленным CA Минцифры.
3. **Собственный VPS в РФ (Timeweb Cloud, Selectel, Reg.ru)** — лёгкий Node/Python сервис или `gpt2giga` за Nginx/Caddy на порту `443`, плюс при желании мгновенный Telegram Webhook (вместо минутного polling).

> **Важно:** никогда не передавайте свой `GIGA_AUTH` через сторонние публичные прокси! Только ваш личный контейнер/сервер.
