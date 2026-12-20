# Подключение к GigaChat — AI Hub v2.2.0-rc2 (`AI-Hub-Giga-Check.zip`)

Независимый приватный модуль проверки подключения к GigaChat API (`cloud/gigachat/`). **На этом этапе генерация ответов полностью отключена** — в сборке отсутствуют вызовы `chat/completions`, `embeddings` и любые операции расходования токенов.

## 4 этапа внедрения

| Этап | Архив / компонент | Секреты | Назначение |
| --- | --- | --- | --- |
| **Этап 1** | `dist/AI-Hub-Network-Test.zip` | Не нужны | Проверка DNS, TCP, TLS 1.2+ и HTTP `GET` без ключей |
| **Этап 2** | `dist/AI-Hub-Giga-Check.zip` | `GIGA_AUTH` (только в защищённом хранилище облака) | Проверка OAuth, `GET /v1/models`, `GET /v1/balance` (0 генераций) |
| **Этап 3** | Защищённый Cloud Relay (rc3) | Секрет relay + `GIGA_AUTH` | Полноценный приватный мост `GAS → Cloud → GigaChat` |
| **Этап 4** | Тестовая генерация | Те же + явное разрешение владельца | Отдельная проверка генерации с учётом квот |

## Официальный контракт GigaChat API (проверено 20.12.2026)

- **Единый целевой адрес:** `https://api.giga.chat` (старый `https://gigachat.devices.sberbank.ru/` отключается с **25.12.2026**).
- **OAuth:** `POST https://ngw.devices.sberbank.ru:9443/api/v2/oauth`
  - Заголовки: `Authorization: Basic <GIGA_AUTH>`, `RqUID: <UUIDv4>`, `Content-Type: application/x-www-form-urlencoded`, `Accept: application/json`.
  - Тело: `scope=GIGACHAT_API_PERS` (также поддерживаются `GIGACHAT_API_B2B`, `GIGACHAT_API_CORP`).
  - Срок действия токена: **30 минут** (лимит до 10 запросов/сек). Поле `expires_at` обрабатывается в миллисекундах Unix.
- **Модели:** `GET https://api.giga.chat:443/v1/models` (`Authorization: Bearer <access_token>`).
- **Баланс:** `GET https://api.giga.chat:443/v1/balance` (возвращает `403` на pay-as-you-go; это **не** означает недоступность генерации).
- **Строгий TLS:** `CERT_REQUIRED`, `check_hostname=True`, минимум TLS 1.2. При необходимости доверенный корневой сертификат НУЦ Минцифры подключается только через `GIGA_EXTRA_CA_ENABLED=true` и `cloud/gigachat/certs/trusted-ca.pem` (в первый архив не включается).

## Состав архива `dist/AI-Hub-Giga-Check.zip`

`index.py`, `config.py`, `errors.py`, `client.py`, `auth.py`, `connection.py`, `requirements.txt` (все в корне архива, только stdlib Python 3.10+).

## Переменные окружения (только для Этапа 2 после успешного Этапа 1!)

| Переменная | По умолчанию | Назначение |
| --- | --- | --- |
| `GIGA_CONNECTION_ENABLED` | `false` | Включает проверку (`true`) |
| `GIGA_AUTH` | *(пусто)* | Authorization Key из защищённого хранилища секретов (не из `event`!) |
| `GIGA_SCOPE` | `GIGACHAT_API_PERS` | `GIGACHAT_API_PERS` / `GIGACHAT_API_B2B` / `GIGACHAT_API_CORP` |
| `GIGA_EXTRA_CA_ENABLED` | `false` | Включить `certs/trusted-ca.pem`, если системный CA облака не содержит корень Минцифры |

## Важные ограничения

- **Кеш `access_token` действует только в памяти одного экземпляра функции (`instance_memory_only`)**, а не как распределённое хранилище.
- Доступность `/v1/models` **не доказывает** наличие бесплатной квоты для каждой модели.
- Недоступность `/v1/balance` (`403`/`404`/`405`) **не сбрасывает** `authenticated` или `connection_ready`.
- `balance.mapping_confirmed = false`: сырые поля `usage` **не** приписываются автоматически пакетам `lite/pro/max/ultra` до фактической проверки ответа.
- **Проблема подключения не считается решённой до фактического запуска Этапов 1 и 2 в Yandex Cloud.**
