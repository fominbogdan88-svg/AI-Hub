"""
AI Hub v2.2.0-rc2
GigaChat Connection Configuration

Только фиксированные официальные адреса GigaChat API.
По умолчанию подключение выключено.
"""

import hashlib
import os
from pathlib import Path


VERSION = "2.2.0-rc2"

API_HOST = "api.giga.chat"
API_PORT = 443

OAUTH_HOST = "ngw.devices.sberbank.ru"
OAUTH_PORT = 9443

OAUTH_PATH = "/api/v2/oauth"
MODELS_PATH = "/v1/models"
BALANCE_PATH = "/v1/balance"

DEFAULT_SCOPE = "GIGACHAT_API_PERS"
ALLOWED_SCOPES = (
    "GIGACHAT_API_PERS",
    "GIGACHAT_API_B2B",
    "GIGACHAT_API_CORP",
)

HTTP_TIMEOUT = 8
MAX_TOTAL_SECONDS = 30
TOKEN_REFRESH_MARGIN = 120
AUTH_ERROR_COOLDOWN = 30
MAX_RETRY_AFTER = 120

MAX_RESPONSE_BYTES = 512 * 1024
MAX_MODELS = 500
MAX_BALANCE_ENTRIES = 100

CA_FILE = Path(__file__).resolve().parent / "certs" / "trusted-ca.pem"


def is_enabled(name):
    value = os.environ.get(name, "")
    return value.strip().lower() in ("true", "1", "yes")


def get_scope():
    """
    Возвращает валидированный scope из переменной окружения GIGA_SCOPE
    или значение по умолчанию GIGACHAT_API_PERS.
    При недопустимом значении возвращает None.
    """
    raw = os.environ.get("GIGA_SCOPE", DEFAULT_SCOPE).strip()
    if raw in ALLOWED_SCOPES:
        return raw
    return None


def get_authorization_key():
    """
    Значение должно поступать из защищённого хранилища секретов облачной среды.
    Никогда не выводить содержимое в логи, ошибки или ответы функции.
    """
    value = os.environ.get("GIGA_AUTH", "").strip()
    if not value:
        return None
    if (
        len(value) > 8192
        or not value.isascii()
        or any(c.isspace() for c in value)
        or any(ord(c) < 33 or ord(c) > 126 for c in value)
    ):
        return None
    return value


def get_key_fingerprint(authorization_key, scope):
    """
    Безопасный SHA-256 отпечаток пары (key, scope) только для обнаружения
    смены конфигурации в памяти процесса. Не возвращается наружу.
    """
    raw = f"{authorization_key}|{scope}".encode("ascii")
    return hashlib.sha256(raw).hexdigest()


def connection_enabled():
    return is_enabled("GIGA_CONNECTION_ENABLED")


def extra_ca_enabled():
    return is_enabled("GIGA_EXTRA_CA_ENABLED")
