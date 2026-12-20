"""
AI Hub Network Test
Yandex Cloud Functions entry point
"""

import json

from network_probe import run_diagnostics


def handler(event, context):
    """
    Функция предназначена для приватного ручного запуска владельцем.
    Содержимое event не используется для выбора серверов или параметров сети.
    """
    try:
        report = run_diagnostics()
        return {
            "statusCode": 200,
            "headers": {
                "Content-Type": "application/json; charset=utf-8",
                "Cache-Control": "no-store",
            },
            "body": json.dumps(report, ensure_ascii=False, indent=2),
        }
    except Exception:
        return {
            "statusCode": 500,
            "headers": {
                "Content-Type": "application/json; charset=utf-8",
                "Cache-Control": "no-store",
            },
            "body": json.dumps(
                {
                    "success": False,
                    "error": "DIAGNOSTIC_INTERNAL_ERROR",
                    "message": "Не удалось завершить диагностику.",
                },
                ensure_ascii=False,
            ),
        }


if __name__ == "__main__":
    print(json.dumps(run_diagnostics(), ensure_ascii=False, indent=2))
