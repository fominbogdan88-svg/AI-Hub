"""
AI Hub v2.2.0-rc2 — GigaChat Connection Engine

Доступные операции (строго чтение/проверка):
- OAuth (POST /api/v2/oauth)
- Models (GET /v1/models)
- Balance (GET /v1/balance)

Генерация ответов и методы расходования токенов ОТСУТСТВУЮТ.
"""

import math
import re
import time
from datetime import datetime, timezone

import config
from auth import GigaAuthManager
from client import GigaHttpClient
from errors import GigaError


MODEL_ID_PATTERN = re.compile(r"^[A-Za-z0-9._:/+-]{1,160}$")


def timestamp():
    return datetime.now(timezone.utc).isoformat()


def measure_ms(start):
    return round((time.monotonic() - start) * 1000, 2)


class GigaConnection:
    def __init__(self, client=None):
        self.client = client or GigaHttpClient()
        self.auth = GigaAuthManager(self.client)

    @staticmethod
    def _remaining_timeout(deadline):
        if deadline is None:
            return config.HTTP_TIMEOUT
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise GigaError("OVERALL_TIMEOUT")
        return min(config.HTTP_TIMEOUT, remaining)

    def _authorized_request(self, operation, deadline=None):
        """
        Выполняет только безопасные операции чтения (models, balance).
        При HTTP 401 делает ровно ОДНУ попытку обновления токена.
        """
        if operation == "models":
            request = self.client.request_models
        elif operation == "balance":
            request = self.client.request_balance
        else:
            raise GigaError("INTERNAL_ERROR")

        token = self.auth.get_token(timeout=self._remaining_timeout(deadline))
        try:
            return request(token, timeout=self._remaining_timeout(deadline))
        except GigaError as exc:
            if exc.code != "AUTH_REJECTED":
                raise
            self.auth.invalidate()
            fresh_token = self.auth.get_token(timeout=self._remaining_timeout(deadline))
            return request(fresh_token, timeout=self._remaining_timeout(deadline))

    def get_models(self, deadline=None):
        response = self._authorized_request("models", deadline=deadline)
        data = response.get("data")
        if not isinstance(data, list) or len(data) > config.MAX_MODELS:
            raise GigaError("MODELS_RESPONSE_INVALID")

        models = []
        seen = set()
        for item in data:
            if not isinstance(item, dict):
                continue
            model_id = item.get("id")
            if not isinstance(model_id, str) or not MODEL_ID_PATTERN.fullmatch(model_id):
                continue
            if model_id in seen:
                continue
            models.append(model_id)
            seen.add(model_id)

        if not models:
            raise GigaError("MODELS_EMPTY")

        return {
            "source": "api",
            "count": len(models),
            "models": models,
            "updated_at": timestamp(),
        }

    def get_balance(self, deadline=None):
        response = self._authorized_request("balance", deadline=deadline)
        raw_balance = response.get("balance")
        if not isinstance(raw_balance, list) or len(raw_balance) > config.MAX_BALANCE_ENTRIES:
            raise GigaError("BALANCE_RESPONSE_INVALID")

        entries = []
        for item in raw_balance:
            if not isinstance(item, dict):
                raise GigaError("BALANCE_RESPONSE_INVALID")
            usage = item.get("usage")
            value = item.get("value")
            if (
                not isinstance(usage, str)
                or not usage.strip()
                or len(usage) > 160
                or not usage.isprintable()
            ):
                raise GigaError("BALANCE_RESPONSE_INVALID")
            if (
                isinstance(value, bool)
                or not isinstance(value, (int, float))
                or value < 0
                or value > 9007199254740991
                or not math.isfinite(value)
            ):
                raise GigaError("BALANCE_RESPONSE_INVALID")
            entries.append({"usage": usage, "value": value})

        return {
            "source": "api",
            "count": len(entries),
            "entries": entries,
            "mapping_confirmed": False,
            "updated_at": timestamp(),
        }

    def diagnose(self):
        started = time.monotonic()
        deadline = started + config.MAX_TOTAL_SECONDS

        report = {
            "application": "AI Hub",
            "version": config.VERSION,
            "timestamp": timestamp(),
            "configured": bool(config.get_authorization_key()),
            "enabled": config.connection_enabled(),
            "tls_verified": True,
            "extra_ca_enabled": config.extra_ca_enabled(),
            "authenticated": False,
            "models_available": False,
            "balance_available": False,
            "connection_ready": False,
            "quota_verified": False,
            "generation_tested": False,
            "generation_enabled": False,
            "model_tokens_used": 0,
            "models": None,
            "balance": None,
            "token_cache": self.auth.status(),
            "errors": [],
            "notes": [
                "Доступность /v1/models не доказывает наличие бесплатной квоты для каждой модели.",
                "Недоступность /v1/balance (например, 403) не означает недоступность генерации.",
                "Кеш access_token действует только в памяти одного экземпляра функции.",
                "Сопоставление полей usage из /v1/balance с пакетами Lite/Pro/Max/Ultra не подтверждено и не выполняется автоматически.",
            ],
            "timings_ms": {},
        }

        if not report["enabled"]:
            report["errors"].append(GigaError("CONNECTION_DISABLED").public_data())
            report["timings_ms"]["total"] = measure_ms(started)
            return report

        if not config.get_scope():
            report["errors"].append(GigaError("INVALID_SCOPE").public_data())
            report["timings_ms"]["total"] = measure_ms(started)
            return report

        # 1. Авторизация OAuth
        stage = time.monotonic()
        try:
            self.auth.get_token(timeout=self._remaining_timeout(deadline))
            report["authenticated"] = True
        except GigaError as exc:
            report["errors"].append(exc.public_data())
            report["timings_ms"]["total"] = measure_ms(started)
            report["token_cache"] = self.auth.status()
            return report
        finally:
            report["timings_ms"]["oauth"] = measure_ms(stage)

        # 2. Список моделей
        stage = time.monotonic()
        try:
            report["models"] = self.get_models(deadline=deadline)
            report["models_available"] = True
        except GigaError as exc:
            report["errors"].append(exc.public_data())
            if exc.code == "AUTH_REJECTED":
                report["authenticated"] = False
        finally:
            report["timings_ms"]["models"] = measure_ms(stage)

        # 3. Баланс токенов (не влияет на connection_ready при 403/404/405!)
        if report["authenticated"]:
            stage = time.monotonic()
            try:
                balance = self.get_balance(deadline=deadline)
                report["balance"] = balance
                report["balance_available"] = balance["count"] > 0
            except GigaError as exc:
                report["errors"].append(exc.public_data())
                if exc.code == "AUTH_REJECTED":
                    report["authenticated"] = False
            finally:
                report["timings_ms"]["balance"] = measure_ms(stage)

        report["connection_ready"] = bool(report["authenticated"] and report["models_available"])
        report["token_cache"] = self.auth.status()
        report["timings_ms"]["total"] = measure_ms(started)
        return report
