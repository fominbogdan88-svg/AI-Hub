"""
HTTP-роутер AI Hub Mini App Backend (фиксированный список endpoints).

Обеспечивает:
- Проверку Telegram initData HMAC-SHA256 в заголовке Authorization: tma <initData>.
- Запрет передачи initData в URL.
- Строгий CORS allowlist (никогда не '*').
- Rate limit (скользящее окно).
- Безопасные ошибки без утечки токенов и стектрейсов.
"""

from __future__ import annotations

import time
from typing import Any, Dict, List, Set, Tuple

from agents_api import AgentsService
from auth import AuthError, parse_and_verify_init_data
from calendar_api import CalendarService
from finance_api import FinanceService
from models import ValidationError
from settings_api import SettingsService


class RateLimiter:
    def __init__(self, max_requests: int = 60, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: Dict[str, List[float]] = {}

    def allow(self, key: str, now_ts: float | None = None) -> bool:
        now = time.time() if now_ts is None else now_ts
        bucket = [t for t in self._hits.get(key, []) if now - t < self.window_seconds]
        if len(bucket) >= self.max_requests:
            self._hits[key] = bucket
            return False
        bucket.append(now)
        self._hits[key] = bucket
        return True


class MiniAppBackend:
    def __init__(
        self,
        bot_token: str,
        owner_id: int,
        allowed_origins: Set[str],
        rate_limit_max: int = 60,
    ):
        self.bot_token = bot_token
        self.owner_id = int(owner_id)
        self.allowed_origins = {o.rstrip("/") for o in allowed_origins if o.startswith("https://")}
        self.limiter = RateLimiter(max_requests=rate_limit_max, window_seconds=60)
        self.calendar = CalendarService()
        self.finance = FinanceService()
        self.agents = AgentsService()
        self.settings = SettingsService()

    def _cors_headers(self, origin: str | None) -> Dict[str, str]:
        clean = (origin or "").rstrip("/")
        if clean and clean in self.allowed_origins:
            return {
                "Access-Control-Allow-Origin": clean,
                "Access-Control-Allow-Headers": "Authorization, Content-Type",
                "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
                "Vary": "Origin",
            }
        return {}

    def handle(
        self,
        method: str,
        path: str,
        headers: Dict[str, str],
        body: Dict[str, Any] | None = None,
        query: Dict[str, str] | None = None,
        now_ts: int | None = None,
    ) -> Tuple[int, Dict[str, str], Dict[str, Any]]:
        low_headers = {k.lower(): v for k, v in (headers or {}).items()}
        origin = low_headers.get("origin", "")
        cors = self._cors_headers(origin)

        if method == "OPTIONS":
            if origin and not cors:
                return 403, {}, {"ok": False, "error": "CORS_ORIGIN_DENIED"}
            return 204, cors, {}

        if origin and not cors:
            return 403, {}, {"ok": False, "error": "CORS_ORIGIN_DENIED"}

        if query and ("initdata" in {k.lower() for k in query.keys()}):
            return 400, cors, {"ok": False, "error": "INIT_DATA_IN_URL_FORBIDDEN"}

        auth_header = low_headers.get("authorization", "")
        if not auth_header.startswith("tma "):
            return 401, cors, {"ok": False, "error": "AUTH_HEADER_REQUIRED"}
        init_data = auth_header[4:].strip()

        try:
            user = parse_and_verify_init_data(
                init_data=init_data,
                bot_token=self.bot_token,
                owner_id=self.owner_id,
                now_ts=now_ts,
            )
        except AuthError as exc:
            code = str(exc)
            status = 403 if code == "AUTH_FORBIDDEN_USER" else 401
            return status, cors, {"ok": False, "error": code}

        if not self.limiter.allow(str(user.user_id), now_ts=float(now_ts) if now_ts else None):
            return 429, cors, {"ok": False, "error": "RATE_LIMIT_EXCEEDED"}

        payload = body or {}
        try:
            if method == "GET":
                routes = {
                    "/api/profile": lambda: self.settings.profile(user.first_name),
                    "/api/dashboard": lambda: self.settings.dashboard(self.calendar, self.finance, self.agents),
                    "/api/calendar/today": self.calendar.today,
                    "/api/calendar/week": self.calendar.week,
                    "/api/calendar/free": self.calendar.free,
                    "/api/finance/balance": self.finance.balance,
                    "/api/finance/expenses": self.finance.expenses,
                    "/api/finance/forecast": self.finance.forecast,
                    "/api/statistics": self.settings.statistics,
                    "/api/providers": self.agents.list_providers,
                    "/api/tasks": self.agents.list_tasks,
                    "/api/settings": self.settings.get_settings,
                }
                if path in routes:
                    return 200, cors, routes[path]()

            if method == "POST":
                post_routes = {
                    "/api/tasks/create": lambda: self.agents.create_task(payload),
                    "/api/calendar/preview": lambda: self.calendar.preview(payload),
                    "/api/calendar/confirm": lambda: self.calendar.confirm(
                        str(payload.get("confirmationToken", "")),
                        bool(payload.get("confirmed", False)),
                    ),
                    "/api/providers/select": lambda: self.agents.select_provider(payload),
                    "/api/settings/update": lambda: self.settings.update_settings(payload),
                }
                if path in post_routes:
                    res = post_routes[path]()
                    code = 200 if res.get("ok", True) else 400
                    return code, cors, res

            return 404, cors, {"ok": False, "error": "NOT_FOUND"}
        except ValidationError as exc:
            return 400, cors, {"ok": False, "error": str(exc)}
