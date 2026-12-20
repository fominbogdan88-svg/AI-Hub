"""
AI Hub v2.2.0-rc2 — Private GigaChat Connection Diagnostics

Только для приватного запуска владельцем в облачной среде.
Не публиковать как общедоступную функцию.
Не принимает ключи, URL, методы или модели из event.
"""

import json
import threading

import config
from connection import GigaConnection
from errors import GigaError


_connection = None
_init_lock = threading.Lock()


def get_connection():
    global _connection
    with _init_lock:
        if _connection is None:
            _connection = GigaConnection()
        return _connection


def _reset_connection_for_tests():
    global _connection
    with _init_lock:
        _connection = None


def make_response(status, payload):
    return {
        "statusCode": status,
        "headers": {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
        },
        "body": json.dumps(payload, ensure_ascii=False, indent=2, allow_nan=False),
    }


def handler(event, context):
    # Входящий event полностью игнорируется: невозможно передать ключ, URL или модель.
    try:
        if not config.connection_enabled():
            return make_response(403, {"success": False, "error": "CONNECTION_DISABLED"})

        if not config.get_scope():
            return make_response(400, {"success": False, "error": "INVALID_SCOPE"})

        if not config.get_authorization_key():
            return make_response(400, {"success": False, "error": "AUTH_KEY_MISSING"})

        report = get_connection().diagnose()
        return make_response(200, report)

    except GigaError as exc:
        return make_response(502, {"success": False, "error": exc.public_data()})
    except Exception:
        return make_response(500, {"success": False, "error": "INTERNAL_ERROR"})
