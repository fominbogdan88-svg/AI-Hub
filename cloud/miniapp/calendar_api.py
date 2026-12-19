"""Модуль API календаря (без выдуманных событий, с одноразовым подтверждением)."""

from __future__ import annotations

import secrets
import time
from typing import Any, Callable, Dict, List

from models import ValidationError, validate_calendar_preview


class CalendarService:
    def __init__(self, loader: Callable[[str], List[Dict[str, Any]]] | None = None):
        self._loader = loader or (lambda _scope: [])
        self._pending: Dict[str, Dict[str, Any]] = {}
        self._used_tokens: set[str] = set()

    def today(self) -> Dict[str, Any]:
        return {"timezone": "Asia/Krasnoyarsk", "events": self._loader("today")}

    def week(self) -> Dict[str, Any]:
        return {"timezone": "Asia/Krasnoyarsk", "events": self._loader("week")}

    def free(self) -> Dict[str, Any]:
        return {"timezone": "Asia/Krasnoyarsk", "slots": self._loader("free")}

    def preview(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        clean = validate_calendar_preview(payload)
        if clean["bulk"] and clean["action"] in {"move", "delete"}:
            raise ValidationError("BULK_MUTATION_REQUIRES_INDIVIDUAL_REVIEW")
        token = secrets.token_urlsafe(12)
        expires_at = int(time.time()) + 300
        self._pending[token] = {"request": clean, "expiresAt": expires_at}
        return {
            "ok": True,
            "confirmationToken": token,
            "expiresAt": expires_at,
            "preview": clean,
            "requiresConfirmation": True,
        }

    def confirm(self, token: str, confirmed: bool) -> Dict[str, Any]:
        if not token or token in self._used_tokens:
            return {"ok": False, "error": "TOKEN_EXPIRED_OR_USED"}
        rec = self._pending.pop(token, None)
        if not rec or int(time.time()) > rec["expiresAt"]:
            return {"ok": False, "error": "TOKEN_EXPIRED_OR_USED"}
        self._used_tokens.add(token)
        if not confirmed:
            return {"ok": True, "status": "cancelled"}
        return {
            "ok": True,
            "status": "queued_for_telegram_write",
            "change": rec["request"],
        }
