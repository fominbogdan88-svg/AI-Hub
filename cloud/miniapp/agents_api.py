"""Модуль задач и провайдеров (без автопереключения на платный API)."""

from __future__ import annotations

import secrets
import time
from typing import Any, Dict, List

from models import validate_provider_select, validate_task_create


class AgentsService:
    def __init__(self):
        self._tasks: List[Dict[str, Any]] = []
        self._idem_map: Dict[str, Dict[str, Any]] = {}
        self._provider = "gigachat"

    def list_tasks(self) -> Dict[str, Any]:
        return {"tasks": list(self._tasks[-50:])}

    def create_task(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        clean = validate_task_create(payload)
        existing = self._idem_map.get(clean["idempotencyKey"])
        if existing:
            return {"ok": True, "duplicate": True, "task": existing}
        task = {
            "id": secrets.token_urlsafe(8),
            "role": clean["role"],
            "subject": clean["subject"],
            "text": clean["text"],
            "newConversation": clean["role"] in {"study", "code"},
            "provider": self._provider,
            "status": "awaiting_telegram_confirmation",
            "createdAt": int(time.time()),
        }
        self._tasks.append(task)
        self._idem_map[clean["idempotencyKey"]] = task
        return {"ok": True, "duplicate": False, "task": task}

    def list_providers(self) -> Dict[str, Any]:
        return {
            "active": self._provider,
            "autoFallbackEnabled": False,
            "providers": [
                {"id": "gigachat", "label": "GigaChat", "billing": "tokens"},
                {"id": "arena", "label": "Arena API", "billing": "usd_manual_sync"},
            ],
        }

    def select_provider(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        clean = validate_provider_select(payload)
        self._provider = clean["provider"]
        return {"ok": True, "active": self._provider, "autoFallbackEnabled": False}
