"""
AI Hub v2.2.0-rc2 — GigaChat Error Engine
"""


ERROR_MESSAGES = {
    "CONNECTION_DISABLED": "Облачное подключение отключено.",
    "AUTH_KEY_MISSING": "Ключ GigaChat не настроен или имеет неверный формат.",
    "INVALID_SCOPE": "Недопустимый параметр scope для GigaChat OAuth.",
    "AUTH_REJECTED": "Сервер отклонил авторизацию.",
    "AUTH_RESPONSE_INVALID": "Сервер вернул некорректный ответ авторизации.",
    "AUTH_TEMPORARILY_UNAVAILABLE": "Авторизация временно недоступна (пауза после ошибки).",
    "ACCESS_DENIED": "Сервер отказал в доступе.",
    "BALANCE_FORBIDDEN": "Получение баланса запрещено или не поддерживается тарифом (например, pay-as-you-go).",
    "BALANCE_UNAVAILABLE": "Метод получения баланса недоступен.",
    "BALANCE_RESPONSE_INVALID": "Не удалось обработать данные баланса.",
    "MODELS_RESPONSE_INVALID": "Некорректный список моделей.",
    "MODELS_EMPTY": "Список доступных моделей пуст.",
    "REDIRECT_REJECTED": "Перенаправление отклонено из соображений безопасности.",
    "DNS_ERROR": "Не удалось определить адрес сервера.",
    "TLS_CERTIFICATE_ERROR": "Ошибка проверки SSL-сертификата.",
    "TLS_ERROR": "Ошибка защищённого соединения TLS.",
    "CA_CONFIGURATION_ERROR": "Ошибка конфигурации доверенных сертификатов.",
    "NETWORK_ERROR": "Ошибка сетевого подключения.",
    "TIMEOUT": "Превышено время ожидания ответа.",
    "OVERALL_TIMEOUT": "Превышен общий бюджет времени диагностики.",
    "RATE_LIMIT": "Превышена частота обращений к API.",
    "SERVER_ERROR": "Временная ошибка сервера GigaChat.",
    "RESPONSE_TOO_LARGE": "Ответ сервера превышает разрешённый размер.",
    "INVALID_JSON": "Сервер вернул некорректные данные.",
    "UNEXPECTED_HTTP_STATUS": "Неожиданный HTTP-статус.",
    "INTERNAL_ERROR": "Внутренняя ошибка подключения.",
}


class GigaError(Exception):
    def __init__(self, code, http_status=None, retry_after=None):
        self.code = code
        self.http_status = http_status
        self.retry_after = retry_after
        self.message = ERROR_MESSAGES.get(code, ERROR_MESSAGES["INTERNAL_ERROR"])
        super().__init__(self.message)

    def public_data(self):
        payload = {
            "code": self.code,
            "message": self.message,
            "http_status": self.http_status,
        }
        if self.retry_after is not None:
            payload["retry_after"] = self.retry_after
        return payload
