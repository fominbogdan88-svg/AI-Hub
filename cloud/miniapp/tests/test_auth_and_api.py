"""Тесты авторизации initData и контрактов AI Hub Mini App Backend."""

from __future__ import annotations

import hashlib
import hmac
import json
import sys
import unittest
from pathlib import Path
from urllib.parse import urlencode

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from handler import MiniAppBackend  # noqa: E402

BOT_TOKEN = "123456:TEST_BOT_TOKEN_DO_NOT_USE"
OWNER_ID = 424242
ORIGIN = "https://aihub-demo.pages.dev"
NOW = 1_766_000_000


def make_init_data(user_id: int = OWNER_ID, auth_date: int = NOW, token: str = BOT_TOKEN) -> str:
    fields = {
        "auth_date": str(auth_date),
        "user": json.dumps({"id": user_id, "first_name": "Тест", "username": "testuser"}),
    }
    dcs = "\n".join(f"{k}={v}" for k, v in sorted(fields.items()))
    secret_key = hmac.new(b"WebAppData", token.encode("utf-8"), hashlib.sha256).digest()
    sig = hmac.new(secret_key, dcs.encode("utf-8"), hashlib.sha256).hexdigest()
    fields["hash"] = sig
    return urlencode(fields)


class MiniAppBackendTests(unittest.TestCase):
    def setUp(self):
        self.app = MiniAppBackend(
            bot_token=BOT_TOKEN,
            owner_id=OWNER_ID,
            allowed_origins={ORIGIN},
            rate_limit_max=20,
        )

    def _headers(self, init_data: str | None = None, origin: str = ORIGIN):
        h = {"Origin": origin}
        if init_data is not None:
            h["Authorization"] = f"tma {init_data}"
        return h

    def test_valid_get_endpoints(self):
        init = make_init_data()
        for path in [
            "/api/profile",
            "/api/dashboard",
            "/api/calendar/today",
            "/api/calendar/week",
            "/api/calendar/free",
            "/api/finance/balance",
            "/api/finance/expenses",
            "/api/finance/forecast",
            "/api/statistics",
            "/api/providers",
            "/api/tasks",
            "/api/settings",
        ]:
            status, cors, data = self.app.handle("GET", path, self._headers(init), now_ts=NOW)
            self.assertEqual(status, 200, f"{path} failed: {data}")
            self.assertEqual(cors.get("Access-Control-Allow-Origin"), ORIGIN)

    def test_auth_rejections(self):
        bad_sig = make_init_data(token="WRONG_TOKEN")
        s1, _, d1 = self.app.handle("GET", "/api/profile", self._headers(bad_sig), now_ts=NOW)
        self.assertEqual(s1, 401)
        self.assertEqual(d1["error"], "AUTH_SIGNATURE_INVALID")

        expired = make_init_data(auth_date=NOW - 1000)
        s2, _, d2 = self.app.handle("GET", "/api/profile", self._headers(expired), now_ts=NOW)
        self.assertEqual(s2, 401)
        self.assertEqual(d2["error"], "AUTH_EXPIRED")

        stranger = make_init_data(user_id=999999)
        s3, _, d3 = self.app.handle("GET", "/api/profile", self._headers(stranger), now_ts=NOW)
        self.assertEqual(s3, 403)
        self.assertEqual(d3["error"], "AUTH_FORBIDDEN_USER")

        s4, _, _ = self.app.handle("GET", "/api/profile", self._headers(None), now_ts=NOW)
        self.assertEqual(s4, 401)

    def test_init_data_in_url_and_bad_cors_denied(self):
        init = make_init_data()
        s1, _, d1 = self.app.handle(
            "GET", "/api/profile", self._headers(init), query={"initData": init}, now_ts=NOW
        )
        self.assertEqual(s1, 400)
        self.assertEqual(d1["error"], "INIT_DATA_IN_URL_FORBIDDEN")

        s2, _, d2 = self.app.handle(
            "GET", "/api/profile", self._headers(init, origin="https://evil.example"), now_ts=NOW
        )
        self.assertEqual(s2, 403)
        self.assertEqual(d2["error"], "CORS_ORIGIN_DENIED")

    def test_idempotent_task_creation_and_provider_guard(self):
        init = make_init_data()
        body = {
            "role": "code",
            "text": "Написать бинарный поиск",
            "idempotencyKey": "idem-key-0001",
        }
        s1, _, d1 = self.app.handle("POST", "/api/tasks/create", self._headers(init), body=body, now_ts=NOW)
        self.assertEqual(s1, 200)
        self.assertFalse(d1["duplicate"])
        self.assertTrue(d1["task"]["newConversation"])

        s2, _, d2 = self.app.handle("POST", "/api/tasks/create", self._headers(init), body=body, now_ts=NOW)
        self.assertEqual(s2, 200)
        self.assertTrue(d2["duplicate"])
        self.assertEqual(d1["task"]["id"], d2["task"]["id"])

        s3, _, d3 = self.app.handle(
            "POST", "/api/providers/select", self._headers(init), body={"provider": "arena"}, now_ts=NOW
        )
        self.assertEqual(s3, 400)
        self.assertEqual(d3["error"], "PAID_PROVIDER_CONFIRM_REQUIRED")

    def test_protected_event_and_one_time_calendar_confirm(self):
        init = make_init_data()
        s_prot, _, d_prot = self.app.handle(
            "POST",
            "/api/calendar/preview",
            self._headers(init),
            body={
                "action": "delete",
                "title": "Тренировка в зале",
                "calendar": "Учёба",
                "start": "2026-12-20T18:00:00+07:00",
                "end": "2026-12-20T19:00:00+07:00",
            },
            now_ts=NOW,
        )
        self.assertEqual(s_prot, 400)
        self.assertEqual(d_prot["error"], "PROTECTED_EVENT")

        s_prev, _, d_prev = self.app.handle(
            "POST",
            "/api/calendar/preview",
            self._headers(init),
            body={
                "action": "create",
                "title": "Повторить органику",
                "calendar": "Химия",
                "start": "2026-12-20T15:00:00+07:00",
                "end": "2026-12-20T16:00:00+07:00",
            },
            now_ts=NOW,
        )
        self.assertEqual(s_prev, 200)
        tok = d_prev["confirmationToken"]

        s_ok, _, d_ok = self.app.handle(
            "POST",
            "/api/calendar/confirm",
            self._headers(init),
            body={"confirmationToken": tok, "confirmed": True},
            now_ts=NOW,
        )
        self.assertEqual(s_ok, 200)
        self.assertEqual(d_ok["status"], "queued_for_telegram_write")

        s_dup, _, d_dup = self.app.handle(
            "POST",
            "/api/calendar/confirm",
            self._headers(init),
            body={"confirmationToken": tok, "confirmed": True},
            now_ts=NOW,
        )
        self.assertEqual(s_dup, 400)
        self.assertEqual(d_dup["error"], "TOKEN_EXPIRED_OR_USED")

    def test_rate_limit(self):
        init = make_init_data()
        statuses = [
            self.app.handle("GET", "/api/profile", self._headers(init), now_ts=NOW)[0]
            for _ in range(21)
        ]
        self.assertEqual(statuses[-1], 429)


if __name__ == "__main__":
    unittest.main()
