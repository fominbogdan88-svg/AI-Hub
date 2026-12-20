"""Модуль финансового API (целочисленные nano-единицы, два кошелька Arena, без хардкода)."""

from __future__ import annotations

from typing import Any, Dict

MONEY_SCALE = 1_000_000_000


def fmt_nano(nano: int | None, currency: str = "USD") -> str | None:
    if nano is None:
        return None
    whole = nano // MONEY_SCALE
    frac = abs(nano) % MONEY_SCALE
    return f"{whole}.{frac:09d}".rstrip("0").rstrip(".") + f" {currency}"


class FinanceService:
    def __init__(self, state_provider=None):
        self._state_provider = state_provider or (lambda: {})

    def balance(self) -> Dict[str, Any]:
        st = self._state_provider()
        auto_nano = st.get("arenaAutoNano")
        all_nano = st.get("arenaAllNano")
        cur = st.get("currency", "USD")
        return {
            "currency": cur,
            "gigachat": st.get("gigachat", {"status": "not_configured"}),
            "arena": {
                "isCalculated": True,
                "syncedAt": st.get("arenaSyncedAt"),
                "wallets": {
                    "auto": {"amountNano": auto_nano, "formatted": fmt_nano(auto_nano, cur)},
                    "all": {"amountNano": all_nano, "formatted": fmt_nano(all_nano, cur)},
                },
            },
        }

    def expenses(self) -> Dict[str, Any]:
        st = self._state_provider()
        return {
            "currency": st.get("currency", "USD"),
            "series": st.get("expenseSeries", []),
            "totals": st.get("expenseTotals", {"todayNano": 0, "weekNano": 0, "monthNano": 0}),
        }

    def forecast(self) -> Dict[str, Any]:
        st = self._state_provider()
        return {
            "enoughData": bool(st.get("forecastEnoughData", False)),
            "daysLeft": st.get("forecastDaysLeft"),
            "note": st.get("forecastNote", "Недостаточно данных для надёжного прогноза."),
        }
