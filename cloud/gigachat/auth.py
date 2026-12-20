"""
AI Hub v2.2.0-rc2 — GigaChat OAuth Manager

Кеш существует ТОЛЬКО в оперативной памяти одного экземпляра функции.
НЕ является распределённым хранилищем.
"""

import threading
import time

import config
from errors import GigaError


class GigaAuthManager:
    def __init__(self, client):
        self.client = client
        self._token = None
        self._expires_at = 0.0
        self._key_fingerprint = None
        self._next_auth_attempt = 0.0
        self._lock = threading.Lock()

    def _clear_locked(self):
        self._token = None
        self._expires_at = 0.0
        self._key_fingerprint = None

    def _is_valid_locked(self, current_fingerprint=None):
        if self._token is None:
            return False
        if current_fingerprint is not None and self._key_fingerprint != current_fingerprint:
            return False
        return time.time() < (self._expires_at - config.TOKEN_REFRESH_MARGIN)

    def invalidate(self):
        with self._lock:
            self._clear_locked()

    def get_token(self, timeout=None):
        if not config.connection_enabled():
            self.invalidate()
            raise GigaError("CONNECTION_DISABLED")

        scope = config.get_scope()
        if not scope:
            self.invalidate()
            raise GigaError("INVALID_SCOPE")

        key = config.get_authorization_key()
        if not key:
            self.invalidate()
            raise GigaError("AUTH_KEY_MISSING")

        fingerprint = config.get_key_fingerprint(key, scope)

        with self._lock:
            # Сброс кеша при смене ключа или scope
            if self._key_fingerprint is not None and self._key_fingerprint != fingerprint:
                self._clear_locked()
                self._next_auth_attempt = 0.0

            if self._is_valid_locked(fingerprint):
                return self._token

            if time.monotonic() < self._next_auth_attempt:
                raise GigaError("AUTH_TEMPORARILY_UNAVAILABLE")

            try:
                response = self.client.request_token(key, scope=scope, timeout=timeout)
                token = response.get("access_token")
                expires_at = response.get("expires_at")

                if (
                    not isinstance(token, str)
                    or not token
                    or len(token) > 16384
                    or not token.isascii()
                    or any(ord(c) < 33 or ord(c) > 126 for c in token)
                ):
                    raise GigaError("AUTH_RESPONSE_INVALID")

                if isinstance(expires_at, bool) or not isinstance(expires_at, int):
                    raise GigaError("AUTH_RESPONSE_INVALID")

                # Актуальный GigaChat API возвращает expires_at в миллисекундах Unix.
                # (В старых примерах REST-справочника встречались секунды — принимаем только
                # миллисекунды >= 1e12 во избежание неоднозначного продления.)
                if expires_at < 1_000_000_000_000:
                    raise GigaError("AUTH_RESPONSE_INVALID")

                expires_seconds = expires_at / 1000.0
                now = time.time()

                if expires_seconds <= (now + config.TOKEN_REFRESH_MARGIN):
                    raise GigaError("AUTH_RESPONSE_INVALID")
                if expires_seconds > (now + 86400):
                    raise GigaError("AUTH_RESPONSE_INVALID")

                self._token = token
                self._expires_at = expires_seconds
                self._key_fingerprint = fingerprint
                self._next_auth_attempt = 0.0
                return self._token

            except GigaError as exc:
                cooldown = config.AUTH_ERROR_COOLDOWN
                if exc.retry_after is not None:
                    cooldown = max(cooldown, min(exc.retry_after, config.MAX_RETRY_AFTER))
                self._next_auth_attempt = time.monotonic() + cooldown
                raise

    def status(self):
        with self._lock:
            active = self._is_valid_locked()
            remaining = max(0, int(self._expires_at - time.time())) if active else 0
            return {
                "cached": active,
                "remaining_seconds": remaining,
                "scope": "instance_memory_only",
            }
