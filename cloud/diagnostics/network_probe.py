"""
AI Hub Cloud Network Diagnostics
Version: 2.2.0

Проверка исходящего подключения к официальным серверам GigaChat.
- Без ключей API и без заголовка Authorization.
- Без платных запросов и без генераций (0 токенов).
- Без отключения проверки TLS-сертификатов.
- Фиксированный список официальных адресов (защита от SSRF).
"""

import http.client
import queue
import socket
import ssl
import threading
import time
from datetime import datetime, timezone
from pathlib import Path

VERSION = "2.2.0"

DNS_TIMEOUT = 3.0
TCP_TIMEOUT = 4.0
TLS_TIMEOUT = 5.0
HTTP_TIMEOUT = 5.0

CA_FILE = Path(__file__).resolve().parent / "certs" / "trusted-ca.pem"

ENDPOINTS = (
    {
        "id": "gigachat_api",
        "name": "GigaChat API",
        "host": "api.giga.chat",
        "port": 443,
        "path": "/v1/models",
        "method": "GET",
    },
    {
        "id": "gigachat_oauth",
        "name": "GigaChat OAuth",
        "host": "ngw.devices.sberbank.ru",
        "port": 9443,
        "path": "/api/v2/oauth",
        "method": "GET",
    },
)


def now_iso():
    return datetime.now(timezone.utc).isoformat()


def elapsed_ms(start):
    return round((time.monotonic() - start) * 1000, 2)


def resolve_addresses(host, port):
    """Ограниченная по времени проверка DNS для фиксированных адресов из ENDPOINTS."""
    result_queue = queue.Queue(maxsize=1)

    def worker():
        try:
            addresses = socket.getaddrinfo(
                host,
                port,
                family=socket.AF_UNSPEC,
                type=socket.SOCK_STREAM,
            )
            result_queue.put(("ok", addresses))
        except Exception as exc:
            result_queue.put(("error", exc))

    thread = threading.Thread(target=worker, daemon=True)
    thread.start()

    try:
        status, result = result_queue.get(timeout=DNS_TIMEOUT)
    except queue.Empty as exc:
        raise TimeoutError("DNS timeout") from exc

    if status == "error":
        raise result

    if not result:
        raise socket.gaierror("No addresses")

    return result


def connect_tcp(addresses):
    """Установка TCP-соединения с общим лимитом времени на все полученные адреса."""
    deadline = time.monotonic() + TCP_TIMEOUT
    last_error = None

    for family, socktype, proto, _, sockaddr in addresses:
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise TimeoutError("TCP timeout")

        sock = socket.socket(family, socktype, proto)
        try:
            sock.settimeout(remaining)
            sock.connect(sockaddr)
            return sock
        except OSError as exc:
            last_error = exc
            sock.close()

    if last_error:
        raise last_error

    raise ConnectionError("TCP connection failed")


def create_ssl_context(use_extra_ca=False):
    """Строгая проверка TLS (TLS 1.2+, проверка цепочки и hostname)."""
    context = ssl.create_default_context()
    context.check_hostname = True
    context.verify_mode = ssl.CERT_REQUIRED
    context.minimum_version = ssl.TLSVersion.TLSv1_2

    if use_extra_ca:
        if not CA_FILE.is_file():
            raise FileNotFoundError("Trusted CA file is missing")
        context.load_verify_locations(cafile=str(CA_FILE))

    return context


def certificate_summary(tls_socket):
    certificate = tls_socket.getpeercert() or {}
    issuer = {}
    for entry in certificate.get("issuer", ()):
        for key, value in entry:
            issuer[key] = value

    return {
        "verified": True,
        "hostname_verified": True,
        "issuer": issuer.get("commonName"),
        "valid_from": certificate.get("notBefore"),
        "valid_until": certificate.get("notAfter"),
        "protocol": tls_socket.version(),
    }


def build_http_request(endpoint):
    """Формирует безопасный GET-запрос без Authorization и без тела."""
    host = endpoint["host"]
    port = endpoint["port"]
    host_header = host if port == 443 else f"{host}:{port}"
    return (
        f"{endpoint['method']} {endpoint['path']} HTTP/1.1\r\n"
        f"Host: {host_header}\r\n"
        f"User-Agent: AIHub-NetworkDiagnostics/{VERSION}\r\n"
        "Accept: application/json\r\n"
        "Connection: close\r\n"
        "\r\n"
    )


def send_http_probe(tls_socket, endpoint):
    """Запрос без Authorization и без API-ключей. Токен доступа не запрашивается."""
    request = build_http_request(endpoint)
    tls_socket.settimeout(HTTP_TIMEOUT)
    tls_socket.sendall(request.encode("ascii"))

    response = http.client.HTTPResponse(tls_socket)
    try:
        response.begin()
        return {
            "status_code": response.status,
            "reachable": True,
        }
    finally:
        response.close()


def describe_http_status(code):
    if 200 <= code < 300:
        return "HTTPS-сервер ответил. Авторизация не проверялась."
    if code == 401:
        return "Сервер доступен. Ожидается авторизация."
    if code == 403:
        return "HTTPS работает, но сервер отказал в доступе. Причина требует проверки."
    if code == 405:
        return "Сервер доступен. Метод диагностического запроса не поддерживается."
    if code == 404:
        return "HTTPS работает, но маршрут не найден."
    if code == 429:
        return "Сервер доступен. Применено ограничение запросов."
    if 300 <= code < 400:
        return "Сервер вернул перенаправление. Оно не выполнялось."
    if code >= 500:
        return "HTTPS работает, но сервер сообщил о внутренней ошибке."
    return "Получен HTTP-ответ. Необходим дополнительный анализ."


def diagnose_endpoint(endpoint, use_extra_ca=False):
    started = time.monotonic()

    result = {
        "id": endpoint["id"],
        "name": endpoint["name"],
        "host": endpoint["host"],
        "port": endpoint["port"],
        "ca_mode": "system_plus_extra" if use_extra_ca else "system",
        "status": "PENDING",
        "stage": "initialization",
        "dns": False,
        "tcp": False,
        "tls": False,
        "http": False,
        "http_status": None,
        "certificate": None,
        "timings_ms": {},
        "message": None,
    }

    raw_socket = None
    tls_socket = None
    stage_start = started

    try:
        result["stage"] = "ca_setup"
        stage_start = time.monotonic()
        context = create_ssl_context(use_extra_ca=use_extra_ca)
        result["timings_ms"]["ca_setup"] = elapsed_ms(stage_start)

        result["stage"] = "dns"
        stage_start = time.monotonic()
        addresses = resolve_addresses(endpoint["host"], endpoint["port"])
        result["dns"] = True
        result["timings_ms"]["dns"] = elapsed_ms(stage_start)

        result["stage"] = "tcp"
        stage_start = time.monotonic()
        raw_socket = connect_tcp(addresses)
        result["tcp"] = True
        result["timings_ms"]["tcp"] = elapsed_ms(stage_start)

        result["stage"] = "tls"
        stage_start = time.monotonic()
        raw_socket.settimeout(TLS_TIMEOUT)
        tls_socket = context.wrap_socket(raw_socket, server_hostname=endpoint["host"])
        result["tls"] = True
        result["certificate"] = certificate_summary(tls_socket)
        result["timings_ms"]["tls"] = elapsed_ms(stage_start)

        result["stage"] = "http"
        stage_start = time.monotonic()
        response = send_http_probe(tls_socket, endpoint)
        result["http"] = True
        result["http_status"] = response["status_code"]
        result["timings_ms"]["http"] = elapsed_ms(stage_start)

        result["status"] = "HTTP_REACHABLE"
        result["message"] = describe_http_status(response["status_code"])
        result["stage"] = "complete"

    except ssl.SSLCertVerificationError as exc:
        result["status"] = "TLS_CERTIFICATE_ERROR"
        result["verify_code"] = getattr(exc, "verify_code", None)
        result["verify_message"] = getattr(exc, "verify_message", None)
        result["message"] = "Не удалось подтвердить доверие к сертификату сервера или его имя."

    except ssl.SSLError:
        result["status"] = (
            "CA_CONFIGURATION_ERROR" if result["stage"] == "ca_setup" else "TLS_ERROR"
        )
        result["message"] = "Ошибка настройки сертификатов или защищённого соединения TLS."

    except socket.gaierror:
        result["status"] = "DNS_ERROR"
        result["message"] = "Не удалось определить сетевой адрес."

    except TimeoutError:
        result["status"] = "TIMEOUT"
        result["message"] = f"Превышено время ожидания на этапе {result['stage']}."

    except FileNotFoundError:
        result["status"] = "CA_FILE_MISSING"
        result["message"] = "Дополнительный доверенный сертификат не найден."

    except http.client.HTTPException:
        result["status"] = "HTTP_PROTOCOL_ERROR"
        result["message"] = "Получен некорректный HTTP-ответ."

    except OSError:
        stage_errors = {
            "ca_setup": "CA_CONFIGURATION_ERROR",
            "dns": "DNS_ERROR",
            "tcp": "TCP_ERROR",
            "tls": "TLS_CONNECTION_ERROR",
            "http": "HTTP_CONNECTION_ERROR",
        }
        result["status"] = stage_errors.get(result["stage"], "NETWORK_ERROR")
        result["message"] = f"Сетевая ошибка на этапе {result['stage']}."

    except Exception:
        result["status"] = "INTERNAL_ERROR"
        result["message"] = "Внутренняя ошибка диагностического модуля."

    finally:
        if result["stage"] != "complete":
            result["timings_ms"][result["stage"]] = elapsed_ms(stage_start)
        result["timings_ms"]["total"] = elapsed_ms(started)
        if tls_socket is not None:
            tls_socket.close()
        if raw_socket is not None:
            raw_socket.close()

    return result


def run_diagnostics():
    started = time.monotonic()

    reports = [diagnose_endpoint(endpoint) for endpoint in ENDPOINTS]

    extra_ca_available = CA_FILE.is_file()
    extra_reports = []

    if extra_ca_available:
        for endpoint, report in zip(ENDPOINTS, reports):
            if report["status"] == "TLS_CERTIFICATE_ERROR":
                extra_reports.append(diagnose_endpoint(endpoint, use_extra_ca=True))

    effective_reports = {item["id"]: item for item in reports}
    for item in extra_reports:
        if item["http"]:
            effective_reports[item["id"]] = item

    all_reachable = all(item["http"] for item in effective_reports.values())
    all_tls_verified = all(item["tls"] for item in effective_reports.values())

    if all_reachable:
        conclusion = (
            "Оба HTTPS-сервера доступны. "
            "Можно переходить к отдельной проверке авторизации."
        )
    elif all_tls_verified:
        conclusion = "TLS работает, но не от всех серверов получен HTTP-ответ."
    else:
        conclusion = "Обнаружены проблемы сетевого подключения или TLS."

    return {
        "application": "AI Hub Cloud Diagnostics",
        "version": VERSION,
        "timestamp": now_iso(),
        "network_ready": all_reachable,
        "tls_verified": all_tls_verified,
        "authorization_tested": False,
        "generation_tested": False,
        "model_tokens_used": 0,
        "extra_ca_available": extra_ca_available,
        "system_ca_results": reports,
        "extra_ca_results": extra_reports,
        "duration_ms": elapsed_ms(started),
        "conclusion": conclusion,
    }
