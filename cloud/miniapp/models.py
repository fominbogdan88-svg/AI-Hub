"""Строгие схемы валидации запросов для AI Hub Mini App Backend."""

from __future__ import annotations

from typing import Any, Dict

ALLOWED_ROLES = {"assistant", "study", "code", "calendar"}
ALLOWED_SUBJECTS = {"", "Биология", "Химия", "Русский язык", "Другой предмет"}
ALLOWED_PROVIDERS = {"gigachat", "arena"}
ALLOWED_THEMES = {"dark", "light"}
PROTECTED_KEYWORDS = ("тренировк", "подготовка ко сну")


class ValidationError(Exception):
    """Ошибка валидации входного JSON."""


def require_str(payload: Dict[str, Any], key: str, max_len: int = 1500, min_len: int = 1) -> str:
    val = payload.get(key)
    if not isinstance(val, str):
        raise ValidationError(f"INVALID_{key.upper()}")
    cleaned = val.strip()
    if "\x00" in cleaned or len(cleaned) < min_len or len(cleaned) > max_len:
        raise ValidationError(f"INVALID_{key.upper()}_LENGTH")
    return cleaned


def validate_task_create(payload: Dict[str, Any]) -> Dict[str, Any]:
    role = require_str(payload, "role", max_len=20)
    if role not in ALLOWED_ROLES:
        raise ValidationError("ROLE_REJECTED")
    text = require_str(payload, "text", max_len=1500)
    subject = str(payload.get("subject", "")).strip()
    if role == "study" and subject not in ALLOWED_SUBJECTS:
        raise ValidationError("SUBJECT_REJECTED")
    idem_key = require_str(payload, "idempotencyKey", max_len=64, min_len=8)
    return {
        "role": role,
        "text": text,
        "subject": subject if role == "study" else "",
        "idempotencyKey": idem_key,
    }


def validate_calendar_preview(payload: Dict[str, Any]) -> Dict[str, Any]:
    action = require_str(payload, "action", max_len=20)
    if action not in {"create", "move", "delete"}:
        raise ValidationError("CALENDAR_ACTION_REJECTED")
    title = require_str(payload, "title", max_len=160)
    if action in {"move", "delete"} and any(k in title.lower() for k in PROTECTED_KEYWORDS):
        raise ValidationError("PROTECTED_EVENT")
    calendar = require_str(payload, "calendar", max_len=80)
    start_iso = require_str(payload, "start", max_len=40)
    end_iso = require_str(payload, "end", max_len=40)
    return {
        "action": action,
        "title": title,
        "calendar": calendar,
        "start": start_iso,
        "end": end_iso,
        "bulk": bool(payload.get("bulk", False)),
    }


def validate_provider_select(payload: Dict[str, Any]) -> Dict[str, Any]:
    provider = require_str(payload, "provider", max_len=20).lower()
    if provider not in ALLOWED_PROVIDERS:
        raise ValidationError("PROVIDER_REJECTED")
    confirm_paid = bool(payload.get("confirmPaid", False))
    if provider == "arena" and not confirm_paid:
        raise ValidationError("PAID_PROVIDER_CONFIRM_REQUIRED")
    return {"provider": provider, "confirmPaid": confirm_paid}


def validate_settings_update(payload: Dict[str, Any]) -> Dict[str, Any]:
    out: Dict[str, Any] = {}
    if "theme" in payload:
        theme = str(payload["theme"]).strip().lower()
        if theme not in ALLOWED_THEMES:
            raise ValidationError("THEME_REJECTED")
        out["theme"] = theme
    if "timezone" in payload:
        tz = require_str(payload, "timezone", max_len=64)
        out["timezone"] = tz
    return out
