import json
import socket
import ssl
import sys
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import index as cloud_index  # noqa: E402
from network_probe import (  # noqa: E402
    ENDPOINTS,
    build_http_request,
    create_ssl_context,
    describe_http_status,
    diagnose_endpoint,
    run_diagnostics,
)


class NetworkDiagnosticsTests(unittest.TestCase):
    def test_fixed_hosts(self):
        hosts = {item["host"] for item in ENDPOINTS}
        self.assertEqual(hosts, {"api.giga.chat", "ngw.devices.sberbank.ru"})

    def test_fixed_ports(self):
        ports = {item["port"] for item in ENDPOINTS}
        self.assertEqual(ports, {443, 9443})

    def test_only_get_requests(self):
        for item in ENDPOINTS:
            self.assertEqual(item["method"], "GET")

    def test_no_authorization_header_in_probe_request(self):
        for item in ENDPOINTS:
            req = build_http_request(item)
            self.assertNotIn("authorization:", req.lower())
            self.assertNotIn("bearer ", req.lower())
            self.assertNotIn("basic ", req.lower())
            self.assertTrue(req.startswith(f"GET {item['path']} HTTP/1.1\r\n"))

    def test_tls_required_and_minimum_version(self):
        context = create_ssl_context()
        self.assertEqual(context.verify_mode, ssl.CERT_REQUIRED)
        self.assertTrue(context.check_hostname)
        self.assertGreaterEqual(context.minimum_version, ssl.TLSVersion.TLSv1_2)

    def test_http_status_descriptions(self):
        self.assertIn("авторизация", describe_http_status(401).lower())
        self.assertIn("отказал", describe_http_status(403).lower())
        self.assertIn("доступен", describe_http_status(405).lower())
        self.assertIn("ограничение", describe_http_status(429).lower())

    @patch("network_probe.resolve_addresses")
    def test_dns_error(self, resolve):
        resolve.side_effect = socket.gaierror()
        result = diagnose_endpoint(ENDPOINTS[0])
        self.assertEqual(result["status"], "DNS_ERROR")
        self.assertFalse(result["http"])

    @patch("network_probe.resolve_addresses")
    def test_dns_timeout(self, resolve):
        resolve.side_effect = TimeoutError("DNS timeout")
        result = diagnose_endpoint(ENDPOINTS[0])
        self.assertEqual(result["status"], "TIMEOUT")
        self.assertEqual(result["stage"], "dns")

    @patch("network_probe.connect_tcp")
    @patch("network_probe.resolve_addresses")
    def test_tcp_error_and_timeout(self, resolve, connect):
        resolve.return_value = [object()]
        connect.side_effect = ConnectionRefusedError()
        res_err = diagnose_endpoint(ENDPOINTS[0])
        self.assertEqual(res_err["status"], "TCP_ERROR")

        connect.side_effect = TimeoutError("TCP timeout")
        res_to = diagnose_endpoint(ENDPOINTS[0])
        self.assertEqual(res_to["status"], "TIMEOUT")
        self.assertEqual(res_to["stage"], "tcp")

    @patch("network_probe.create_ssl_context")
    @patch("network_probe.connect_tcp")
    @patch("network_probe.resolve_addresses")
    def test_certificate_and_hostname_failure(self, resolve, connect, context):
        resolve.return_value = [object()]
        exc = ssl.SSLCertVerificationError("hostname mismatch")
        exc.verify_code = 62
        exc.verify_message = "Hostname mismatch"
        context.return_value.wrap_socket.side_effect = exc

        result = diagnose_endpoint(ENDPOINTS[0])
        self.assertEqual(result["status"], "TLS_CERTIFICATE_ERROR")
        self.assertEqual(result["verify_code"], 62)
        self.assertEqual(result["verify_message"], "Hostname mismatch")
        self.assertFalse(result["tls"])

    @patch("network_probe.create_ssl_context")
    @patch("network_probe.connect_tcp")
    @patch("network_probe.resolve_addresses")
    def test_generic_tls_error(self, resolve, connect, context):
        resolve.return_value = [object()]
        context.return_value.wrap_socket.side_effect = ssl.SSLError("handshake failure")
        result = diagnose_endpoint(ENDPOINTS[0])
        self.assertEqual(result["status"], "TLS_ERROR")
        self.assertFalse(result["tls"])

    def test_missing_extra_ca_fails_closed(self):
        with patch("network_probe.CA_FILE", Path("/nonexistent/trusted-ca.pem")):
            with self.assertRaises(FileNotFoundError):
                create_ssl_context(use_extra_ca=True)

    @patch("network_probe.ssl.create_default_context")
    def test_extra_ca_loaded_when_file_exists(self, mk_ctx):
        mock_ctx = MagicMock()
        mk_ctx.return_value = mock_ctx
        fake_ca = Path(__file__).resolve()
        with patch("network_probe.CA_FILE", fake_ca):
            create_ssl_context(use_extra_ca=True)
        mock_ctx.load_verify_locations.assert_called_once_with(cafile=str(fake_ca))

    @patch("network_probe.diagnose_endpoint")
    def test_network_ready_and_zero_tokens(self, diagnose):
        diagnose.side_effect = [
            {"id": "gigachat_api", "status": "HTTP_REACHABLE", "tls": True, "http": True},
            {"id": "gigachat_oauth", "status": "HTTP_REACHABLE", "tls": True, "http": True},
        ]
        result = run_diagnostics()
        self.assertTrue(result["network_ready"])
        self.assertTrue(result["tls_verified"])
        self.assertFalse(result["authorization_tested"])
        self.assertFalse(result["generation_tested"])
        self.assertEqual(result["model_tokens_used"], 0)

    @patch("index.run_diagnostics")
    def test_yandex_handler_ignores_arbitrary_event_url(self, mock_run):
        mock_run.return_value = {
            "application": "AI Hub Cloud Diagnostics",
            "network_ready": True,
            "model_tokens_used": 0,
        }
        resp = cloud_index.handler({"url": "https://evil.example", "host": "127.0.0.1"}, None)
        self.assertEqual(resp["statusCode"], 200)
        self.assertEqual(resp["headers"]["Cache-Control"], "no-store")
        body = json.loads(resp["body"])
        self.assertTrue(body["network_ready"])
        mock_run.assert_called_once_with()


if __name__ == "__main__":
    unittest.main()
