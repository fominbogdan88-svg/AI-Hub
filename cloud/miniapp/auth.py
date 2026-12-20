"""
Проверка подписи Telegram WebApp initData (HMAC-SHA256).

Соответствует официальной спецификации Telegram Mini Apps:
  secret_key = HMAC_SHA256("WebAppData", bot_token)
  data_check_string = отсортированные пары key=value через '\\n' (без hash)
  calculated_hash = hex(HMAC_SHA256(secret_key, data_check_string))

Никогда не доверяет initDataUnsafe. Не логирует initData и BOT_TOKEN.
"""

from __future__ import annotations

import hashlib
import hmac
import json
import time
from dataclasses import dataclass
from typing import Dict
from urllib.parse import parse_qsl


class AuthError(Exception):
    """Ошибка проверки подлинности Telegram Mini App."""


@dataclass(frozen=True)
class AuthenticatedUser:
    user_id: int
    first_name: str
    username: str
    auth_date: int


def parse_and_verify_init_data(
    init_data: str,
    bot_token: str,
    owner_id: int,
    max_age_seconds: int = 300,
    now_ts: int | None = None,
) -> AuthenticatedUser:
    if not bot_token or not owner_id:
        raise AuthError("AUTH_CONFIG_MISSING")
    if not init_data or not isinstance(init_data, str):
        raise AuthError("AUTH_INIT_DATA_MISSING")
    if len(init_data) > 8192:
        raise AuthError("AUTH_INIT_DATA_TOO_LARGE")

    pairs: Dict[str, str] = dict(parse_qsl(init_data, keep_blank_values=True))
    received_hash = pairs.pop("hash", "")
    if not received_hash:
        raise AuthError("AUTH_HASH_MISSING")

    data_check_string = "\n".join(f"{k}={v}" for k, v in sorted(pairs.items()))
    secret_key = hmac.new(b"WebAppData", bot_token.encode("utf-8"), hashlib.sha256).digest()
    calculated_hash = hmac.new(
        secret_key, data_check_string.encode("utf-8"), hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(calculated_hash, received_hash.lower()):
        raise AuthError("AUTH_SIGNATURE_INVALID")

    try:
        auth_date = int(pairs.get("auth_date", "0"))
    except ValueError as exc:
        raise AuthError("AUTH_DATE_INVALID") from exc

    now = int(time.time()) if now_ts is None else int(now_ts)
    if auth_date <= 0 or auth_date > now + 30:
        raise AuthError("AUTH_DATE_FUTURE_OR_INVALID")
    if now - auth_date > max_age_seconds:
        raise AuthError("AUTH_EXPIRED")

    raw_user = pairs.get("user", "")
    if not raw_user:
        raise AuthError("AUTH_USER_MISSING")
    try:
        user_obj = json.loads(raw_user)
    except json.JSONDecodeError as exc:
        raise AuthError("AUTH_USER_INVALID") from exc

    user_id = int(user_obj.get("id", 0))
    if user_id != int(owner_id):
        raise AuthError("AUTH_FORBIDDEN_USER")

    return AuthenticatedUser(
        user_id=user_id,
        first_name=str(user_obj.get("first_name", ""))[:64],
        username=str(user_obj.get("username", ""))[:64],
        auth_date=auth_date,
    )
