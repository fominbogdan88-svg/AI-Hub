"""Модуль профиля, сводки, статистики и безопасных настроек (без секретов)."""

from __future__ import annotations

from typing import Any, Dict

from models import validate_settings_update


class SettingsService:
    def __init__(self):
        self._settings: Dict[str, Any] = {
            "theme": "dark",
            "timezone": "Asia/Krasnoyarsk",
            "calendarWrite": False,
            "miniAppMode": "backend",
        }

    def profile(self, first_name: str = "") -> Dict[str, Any]:
        return {"firstName": first_name, "timezone": self._settings["timezone"]}

    def dashboard(self, calendar_svc, finance_svc, agents_svc) -> Dict[str, Any]:
        return {
            "provider": agents_svc.list_providers()["active"],
            "todayEventsCount": len(calendar_svc.today()["events"]),
            "finance": finance_svc.balance(),
        }

    def statistics(self) -> Dict[str, Any]:
        return {"requestsToday": 0, "tokensToday": 0, "localCommands": 0}

    def get_settings(self) -> Dict[str, Any]:
        return dict(self._settings)

    def update_settings(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        patch = validate_settings_update(payload)
        self._settings.update(patch)
        return {"ok": True, "settings": dict(self._settings)}
