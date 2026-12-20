"""
Unit-тесты для AI Hub v2.2.0-rc2 (cloud/gigachat).
Все сетевые обращения полностью замоканы. Реальные ключи и API не используются.
"""

import http.client
import json
import os
import socket
import ssl
import sys
import tempfile
import time
import unittest
from pathlib import Path
from unittest import mock

MODULE_DIR = Path(__file__).resolve().parent.parent
if str(MODULE_DIR) not in sys.path:
    sys.path.insert(0, str(MODULE_DIR))

import auth  # noqa: E402
import client  # noqa: E402
import config  # noqa: E402
import connection  # noqa: E402
import errors  # noqa: E402
import index  # noqa: E402


class FakeResponse:
    def __init__(self, status=200, body=b"{}", headers=None):
        self.status = status
        self._body = body
        self._headers = {k.lower(): v for k, v in (headers or {}).items()}

    def getheader(self, name, default=None):
        return self._headers.get(name.lower(), default)

    def read(self, n=-1):
        if n is None or n < 0:
            return self._body
        return self._body[:n]


class GigaChatConnectionTests(unittest.TestCase):
    def setUp(self):
        self.env_patch = mock.patch.dict(
            os.environ,
            {
                "GIGA_CONNECTION_ENABLED": "true",
                "GIGA_AUTH": "ZmFrZS1rZXk=",
                "GIGA_SCOPE": "GIGACHAT_API_PERS",
                "GIGA_EXTRA_CA_ENABLED": "false",
            },
            clear=False,
        )
        self.env_patch.start()
        index._reset_connection_for_tests()

    def tearDown(self):
        self.env_patch.stop()
        index._reset_connection_for_tests()

    @staticmethod
    def _future_ms(seconds=1800):
        return int((time.time() + seconds) * 1000)

    def test_disabled_connection_blocks_handler_and_client(self):
        with mock.patch.dict(os.environ, {"GIGA_CONNECTION_ENABLED": "false"}):
            resp = index.handler({"url": "https://evil.example", "GIGA_AUTH": "stolen"}, None)
            self.assertEqual(resp["statusCode"], 403)
            self.assertEqual(json.loads(resp["body"])["error"], "CONNECTION_DISABLED")

            c = client.GigaHttpClient()
            with self.assertRaises(errors.GigaError) as ctx:
                c.request_models("tok")
            self.assertEqual(ctx.exception.code, "CONNECTION_DISABLED")

    def test_missing_or_invalid_key_rejected(self):
        for bad_key in ("", "has space", "not-ascii-кириллица", "a" * 9000):
            with mock.patch.dict(os.environ, {"GIGA_AUTH": bad_key}):
                resp = index.handler({}, None)
                self.assertEqual(resp["statusCode"], 400)
                self.assertEqual(json.loads(resp["body"])["error"], "AUTH_KEY_MISSING")

    def test_invalid_scope_rejected(self):
        with mock.patch.dict(os.environ, {"GIGA_SCOPE": "GIGACHAT_API_FAKE"}):
            resp = index.handler({}, None)
            self.assertEqual(resp["statusCode"], 400)
            self.assertEqual(json.loads(resp["body"])["error"], "INVALID_SCOPE")

    def test_strict_tls_context_and_extra_ca_missing_fails_closed(self):
        ctx = client.GigaHttpClient._make_context()
        self.assertTrue(ctx.check_hostname)
        self.assertEqual(ctx.verify_mode, ssl.CERT_REQUIRED)
        self.assertGreaterEqual(ctx.minimum_version, ssl.TLSVersion.TLSv1_2)

        with mock.patch.dict(os.environ, {"GIGA_EXTRA_CA_ENABLED": "true"}):
            with mock.patch.object(config, "CA_FILE", Path("/nonexistent/trusted-ca.pem")):
                with self.assertRaises(errors.GigaError) as err:
                    client.GigaHttpClient._make_context()
                self.assertEqual(err.exception.code, "CA_CONFIGURATION_ERROR")

    def test_fixed_endpoints_and_no_generation_methods(self):
        captured = []

        def fake_conn(host, port, timeout, context):
            rec = {"host": host, "port": port, "requests": []}
            captured.append(rec)

            class FakeConn:
                def request(self, method, path, body=None, headers=None):
                    rec["requests"].append((method, path, body, headers))

                def getresponse(self):
                    path = rec["requests"][-1][1]
                    if path == "/api/v2/oauth":
                        return FakeResponse(200, json.dumps({
                            "access_token": "secret-access-token",
                            "expires_at": int((time.time() + 1800) * 1000),
                        }).encode("utf-8"))
                    if path == "/v1/models":
                        return FakeResponse(200, json.dumps({
                            "data": [{"id": "GigaChat-2"}, {"id": "GigaChat-2-Pro"}, {"id": "GigaChat-2"}]
                        }).encode("utf-8"))
                    return FakeResponse(200, json.dumps({
                        "balance": [{"usage": "GigaChat-2", "value": 12345}]
                    }).encode("utf-8"))

                def close(self):
                    pass

            return FakeConn()

        with mock.patch.object(http.client, "HTTPSConnection", side_effect=fake_conn):
            resp = index.handler(
                {"url": "https://attacker.example/steal", "method": "POST", "model": "fake"},
                None,
            )

        self.assertEqual(resp["statusCode"], 200)
        self.assertEqual(resp["headers"]["Cache-Control"], "no-store")
        body = json.loads(resp["body"])

        # Проверяем, что секреты не попали в отчёт
        self.assertNotIn("secret-access-token", resp["body"])
        self.assertNotIn("ZmFrZS1rZXk=", resp["body"])

        self.assertTrue(body["authenticated"])
        self.assertTrue(body["models_available"])
        self.assertTrue(body["balance_available"])
        self.assertTrue(body["connection_ready"])
        self.assertFalse(body["generation_tested"])
        self.assertFalse(body["generation_enabled"])
        self.assertFalse(body["quota_verified"])
        self.assertEqual(body["model_tokens_used"], 0)
        self.assertEqual(body["models"]["models"], ["GigaChat-2", "GigaChat-2-Pro"])
        self.assertEqual(body["balance"]["mapping_confirmed"], False)
        self.assertEqual(body["token_cache"]["scope"], "instance_memory_only")

        # Строго фиксированные хосты/порты/пути
        self.assertEqual(
            [(r["host"], r["port"], r["requests"][0][0], r["requests"][0][1]) for r in captured],
            [
                ("ngw.devices.sberbank.ru", 9443, "POST", "/api/v2/oauth"),
                ("api.giga.chat", 443, "GET", "/v1/models"),
                ("api.giga.chat", 443, "GET", "/v1/balance"),
            ],
        )
        # OAuth содержит Basic, RqUID и form-urlencoded scope
        oauth_hdrs = captured[0]["requests"][0][3]
        self.assertTrue(oauth_hdrs["Authorization"].startswith("Basic "))
        self.assertIn("RqUID", oauth_hdrs)
        self.assertEqual(captured[0]["requests"][0][2], b"scope=GIGACHAT_API_PERS")
        # В API запросах используется Bearer
        self.assertEqual(captured[1]["requests"][0][3]["Authorization"], "Bearer secret-access-token")

        # Проверяем полное отсутствие методов генерации
        self.assertFalse(hasattr(client.GigaHttpClient, "chat"))
        self.assertFalse(hasattr(client.GigaHttpClient, "completions"))
        self.assertFalse(hasattr(connection.GigaConnection, "generate"))

    def test_token_cache_reuse_expiry_and_key_rotation(self):
        fake_client = mock.Mock()
        fake_client.request_token.side_effect = [
            {"access_token": "tok-1", "expires_at": self._future_ms(1800)},
            {"access_token": "tok-2", "expires_at": self._future_ms(1800)},
            {"access_token": "tok-3", "expires_at": self._future_ms(1800)},
        ]
        mgr = auth.GigaAuthManager(fake_client)

        self.assertEqual(mgr.get_token(), "tok-1")
        self.assertEqual(mgr.get_token(), "tok-1")
        self.assertEqual(fake_client.request_token.call_count, 1)

        # Имитируем истечение токена
        mgr._expires_at = time.time() + 10
        self.assertEqual(mgr.get_token(), "tok-2")
        self.assertEqual(fake_client.request_token.call_count, 2)

        # Смена ключа сбрасывает кеш
        with mock.patch.dict(os.environ, {"GIGA_AUTH": "cm90YXRlZC1rZXk="}):
            self.assertEqual(mgr.get_token(), "tok-3")
            self.assertEqual(fake_client.request_token.call_count, 3)

    def test_oauth_rejects_bad_response_and_enforces_cooldown(self):
        fake_client = mock.Mock()
        fake_client.request_token.return_value = {
            "access_token": "tok-sec",
            "expires_at": int(time.time()) + 1800,  # секунды вместо миллисекунд — отклоняем!
        }
        mgr = auth.GigaAuthManager(fake_client)
        with self.assertRaises(errors.GigaError) as err:
            mgr.get_token()
        self.assertEqual(err.exception.code, "AUTH_RESPONSE_INVALID")

        # Немедленный повтор блокируется паузой
        with self.assertRaises(errors.GigaError) as err2:
            mgr.get_token()
        self.assertEqual(err2.exception.code, "AUTH_TEMPORARILY_UNAVAILABLE")
        self.assertEqual(fake_client.request_token.call_count, 1)

    def test_single_refresh_on_401_for_models_only_once(self):
        fake_client = mock.Mock()
        fake_client.request_token.side_effect = [
            {"access_token": "tok-old", "expires_at": self._future_ms(1800)},
            {"access_token": "tok-new", "expires_at": self._future_ms(1800)},
        ]
        fake_client.request_models.side_effect = [
            errors.GigaError("AUTH_REJECTED", 401),
            {"data": [{"id": "GigaChat-2"}]},
        ]
        conn = connection.GigaConnection(client=fake_client)
        res = conn.get_models()
        self.assertEqual(res["models"], ["GigaChat-2"])
        self.assertEqual(fake_client.request_token.call_count, 2)
        self.assertEqual(fake_client.request_models.call_count, 2)

    def test_403_balance_keeps_connection_ready(self):
        fake_client = mock.Mock()
        fake_client.request_token.return_value = {"access_token": "tok", "expires_at": self._future_ms(1800)}
        fake_client.request_models.return_value = {"data": [{"id": "GigaChat-2"}]}
        fake_client.request_balance.side_effect = errors.GigaError("BALANCE_FORBIDDEN", 403)

        report = connection.GigaConnection(client=fake_client).diagnose()
        self.assertTrue(report["authenticated"])
        self.assertTrue(report["models_available"])
        self.assertFalse(report["balance_available"])
        self.assertTrue(report["connection_ready"])
        self.assertEqual(report["errors"][0]["code"], "BALANCE_FORBIDDEN")

    def test_error_mapping_403_404_405_429_5xx_redirect_timeout_ssl_dns_json(self):
        cases = [
            (FakeResponse(302, b""), "REDIRECT_REJECTED", "models"),
            (FakeResponse(401, b""), "AUTH_REJECTED", "models"),
            (FakeResponse(403, b""), "ACCESS_DENIED", "models"),
            (FakeResponse(403, b""), "BALANCE_FORBIDDEN", "balance"),
            (FakeResponse(404, b""), "BALANCE_UNAVAILABLE", "balance"),
            (FakeResponse(405, b""), "BALANCE_UNAVAILABLE", "balance"),
            (FakeResponse(429, b"", {"Retry-After": "45"}), "RATE_LIMIT", "models"),
            (FakeResponse(503, b""), "SERVER_ERROR", "models"),
            (FakeResponse(200, b"not-json"), "INVALID_JSON", "models"),
            (FakeResponse(200, b"[]"), "INVALID_JSON", "models"),
            (FakeResponse(200, b"x" * (config.MAX_RESPONSE_BYTES + 10)), "RESPONSE_TOO_LARGE", "models"),
        ]
        c = client.GigaHttpClient()
        for resp, expected_code, op in cases:
            class OneConn:
                def __init__(self, *args, **kwargs):
                    pass

                def request(self, *args, **kwargs):
                    pass

                def getresponse(self):
                    return resp

                def close(self):
                    pass

            with mock.patch.object(http.client, "HTTPSConnection", OneConn):
                with self.assertRaises(errors.GigaError) as err:
                    c._request(op, "tok")
                self.assertEqual(err.exception.code, expected_code)
                if expected_code == "RATE_LIMIT":
                    self.assertEqual(err.exception.retry_after, 45)

        exc_cases = [
            (ssl.SSLCertVerificationError("bad cert"), "TLS_CERTIFICATE_ERROR"),
            (ssl.SSLError("tls fail"), "TLS_ERROR"),
            (socket.gaierror("dns fail"), "DNS_ERROR"),
            (TimeoutError("timeout"), "TIMEOUT"),
            (OSError("conn reset"), "NETWORK_ERROR"),
        ]
        for exc, expected_code in exc_cases:
            with mock.patch.object(http.client, "HTTPSConnection", side_effect=exc):
                with self.assertRaises(errors.GigaError) as err:
                    c._request("models", "tok")
                self.assertEqual(err.exception.code, expected_code)

    def test_empty_models_and_unknown_or_invalid_balance(self):
        fake_client = mock.Mock()
        fake_client.request_token.return_value = {"access_token": "tok", "expires_at": self._future_ms(1800)}
        fake_client.request_models.return_value = {"data": []}
        fake_client.request_balance.return_value = {"balance": [{"usage": "x", "value": -1}]}

        conn = connection.GigaConnection(client=fake_client)
        with self.assertRaises(errors.GigaError) as err1:
            conn.get_models()
        self.assertEqual(err1.exception.code, "MODELS_EMPTY")

        with self.assertRaises(errors.GigaError) as err2:
            conn.get_balance()
        self.assertEqual(err2.exception.code, "BALANCE_RESPONSE_INVALID")

    def test_overall_deadline_and_no_secret_in_error_text(self):
        fake_client = mock.Mock()
        fake_client.request_token.side_effect = errors.GigaError("AUTH_REJECTED", 401)
        report = connection.GigaConnection(client=fake_client).diagnose()
        raw = json.dumps(report, ensure_ascii=False)
        self.assertNotIn("ZmFrZS1rZXk=", raw)
        self.assertFalse(report["connection_ready"])

        with self.assertRaises(errors.GigaError) as err:
            connection.GigaConnection._remaining_timeout(time.monotonic() - 1)
        self.assertEqual(err.exception.code, "OVERALL_TIMEOUT")

    def test_retry_after_clamped(self):
        self.assertEqual(client.parse_retry_after("999"), config.MAX_RETRY_AFTER)
        self.assertEqual(client.parse_retry_after("bad"), None)
        self.assertEqual(client.parse_retry_after(None), None)

    def test_build_zip_contents_if_present(self):
        zip_path = MODULE_DIR.parent.parent / "dist" / "AI-Hub-Giga-Check.zip"
        if not zip_path.is_file():
            self.skipTest("ZIP not built yet")
        import zipfile
        with zipfile.ZipFile(zip_path, "r") as zf:
            names = set(zf.namelist())
            self.assertEqual(
                names,
                {"index.py", "config.py", "errors.py", "client.py", "auth.py", "connection.py", "requirements.txt"},
            )


if __name__ == "__main__":
    unittest.main()
