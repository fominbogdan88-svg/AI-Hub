"""
AI Hub v2.2.0-rc2 — GigaChat HTTPS Client

Только фиксированные официальные адреса:
- POST https://ngw.devices.sberbank.ru:9443/api/v2/oauth
- GET  https://api.giga.chat:443/v1/models
- GET  https://api.giga.chat:443/v1/balance

Строгая проверка TLS 1.2+ (CERT_REQUIRED + check_hostname).
Без произвольных URL, без автоматических перенаправлений,
без методов генерации ответов и расходования токенов моделей.
"""

import email.utils
import http.client
import json
import socket
import ssl
import uuid
from datetime import datetime, timezone
from urllib.parse import urlencode

import config
from errors import GigaError


def parse_retry_after(header_value):
    """
    Разбирает заголовок Retry-After (секунды или HTTP-date).
    Ограничивает результат диапазоном [0, MAX_RETRY_AFTER].
    """
    if not header_value:
        return None
    raw = str(header_value).strip()
    if raw.isdigit():
        return max(0, min(int(raw), config.MAX_RETRY_AFTER))
    try:
        dt = email.utils.parsedate_to_datetime(raw)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        delta = int((dt - datetime.now(timezone.utc)).total_seconds())
        return max(0, min(delta, config.MAX_RETRY_AFTER))
    except (TypeError, ValueError, OverflowError):
        return None


class GigaHttpClient:
    def __init__(self, context_factory=None):
        self._context_factory = context_factory or self._make_context
        self._extra_ca_flag = config.extra_ca_enabled()
        self.context = self._context_factory()

    @staticmethod
    def _make_context():
        try:
            context = ssl.create_default_context()
            context.check_hostname = True
            context.verify_mode = ssl.CERT_REQUIRED
            context.minimum_version = ssl.TLSVersion.TLSv1_2

            if config.extra_ca_enabled():
                if not config.CA_FILE.is_file():
                    raise GigaError("CA_CONFIGURATION_ERROR")
                context.load_verify_locations(cafile=str(config.CA_FILE))

            return context
        except GigaError:
            raise
        except (OSError, ValueError, ssl.SSLError) as exc:
            raise GigaError("CA_CONFIGURATION_ERROR") from exc

    def _ensure_context(self):
        current_flag = config.extra_ca_enabled()
        if current_flag != self._extra_ca_flag:
            self._extra_ca_flag = current_flag
            self.context = self._context_factory()

    def _request(self, operation, credential, scope=None, timeout=None):
        if not config.connection_enabled():
            raise GigaError("CONNECTION_DISABLED")

        self._ensure_context()

        if operation == "oauth":
            effective_scope = scope or config.get_scope()
            if effective_scope not in config.ALLOWED_SCOPES:
                raise GigaError("INVALID_SCOPE")
            host = config.OAUTH_HOST
            port = config.OAUTH_PORT
            path = config.OAUTH_PATH
            method = "POST"
            body = urlencode({"scope": effective_scope}).encode("ascii")
            headers = {
                "Authorization": "Basic " + credential,
                "RqUID": str(uuid.uuid4()),
                "Content-Type": "application/x-www-form-urlencoded",
                "Accept": "application/json",
            }
        elif operation in ("models", "balance"):
            host = config.API_HOST
            port = config.API_PORT
            path = config.MODELS_PATH if operation == "models" else config.BALANCE_PATH
            method = "GET"
            body = None
            headers = {
                "Authorization": "Bearer " + credential,
                "Accept": "application/json",
            }
        else:
            raise GigaError("INTERNAL_ERROR")

        req_timeout = config.HTTP_TIMEOUT
        if timeout is not None:
            if timeout <= 0:
                raise GigaError("OVERALL_TIMEOUT")
            req_timeout = max(0.5, min(float(timeout), float(config.HTTP_TIMEOUT)))

        connection = None
        try:
            connection = http.client.HTTPSConnection(
                host=host,
                port=port,
                timeout=req_timeout,
                context=self.context,
            )
            connection.request(method, path, body=body, headers=headers)
            response = connection.getresponse()
            status = response.status

            if 300 <= status < 400:
                raise GigaError("REDIRECT_REJECTED", status)

            if status == 401:
                raise GigaError("AUTH_REJECTED", status)

            if status == 403:
                raise GigaError(
                    "BALANCE_FORBIDDEN" if operation == "balance" else "ACCESS_DENIED",
                    status,
                )

            if status in (404, 405):
                if operation == "balance":
                    raise GigaError("BALANCE_UNAVAILABLE", status)
                raise GigaError("UNEXPECTED_HTTP_STATUS", status)

            if status == 429:
                retry_after = parse_retry_after(response.getheader("Retry-After"))
                raise GigaError("RATE_LIMIT", status, retry_after=retry_after)

            if status >= 500:
                raise GigaError("SERVER_ERROR", status)

            if not 200 <= status < 300:
                raise GigaError("UNEXPECTED_HTTP_STATUS", status)

            raw = response.read(config.MAX_RESPONSE_BYTES + 1)
            if len(raw) > config.MAX_RESPONSE_BYTES:
                raise GigaError("RESPONSE_TOO_LARGE", status)

            try:
                result = json.loads(raw.decode("utf-8"))
            except (UnicodeDecodeError, json.JSONDecodeError) as exc:
                raise GigaError("INVALID_JSON", status) from exc

            if not isinstance(result, dict):
                raise GigaError("INVALID_JSON", status)

            return result

        except GigaError:
            raise
        except ssl.SSLCertVerificationError as exc:
            raise GigaError("TLS_CERTIFICATE_ERROR") from exc
        except ssl.SSLError as exc:
            raise GigaError("TLS_ERROR") from exc
        except socket.gaierror as exc:
            raise GigaError("DNS_ERROR") from exc
        except TimeoutError as exc:
            raise GigaError("TIMEOUT") from exc
        except (OSError, http.client.HTTPException) as exc:
            raise GigaError("NETWORK_ERROR") from exc
        finally:
            if connection is not None:
                try:
                    connection.close()
                except OSError:
                    pass

    def request_token(self, authorization_key, scope=None, timeout=None):
        return self._request("oauth", authorization_key, scope=scope, timeout=timeout)

    def request_models(self, access_token, timeout=None):
        return self._request("models", access_token, timeout=timeout)

    def request_balance(self, access_token, timeout=None):
        return self._request("balance", access_token, timeout=timeout)
