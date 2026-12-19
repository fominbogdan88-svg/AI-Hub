/**
 * AI Hub — необязательное хранилище в приватной Google Таблице.
 * Ключи и токены НИКОГДА не записываются в таблицу.
 * Если скрипт запущен без привязанной таблицы (standalone), модуль безопасно
 * использует компактное хранение в Script Properties.
 */

const AIHubStorage = {
  SHEETS: {
    LOG: "AIHub_Журнал",
    HISTORY: "AIHub_История",
    TASKS: "AIHub_Задачи",
    QUEUE: "AIHub_Очередь"
  },

  spreadsheet() {
    if (typeof HubFinanceConfig !== "undefined") {
      return HubFinanceConfig.spreadsheet();
    }
    if (typeof SpreadsheetApp === "undefined") return null;
    try {
      return SpreadsheetApp.getActiveSpreadsheet();
    } catch (e) {
      return null;
    }
  },

  isSheetAvailable() {
    return Boolean(this.spreadsheet());
  },

  ensureSheet(name, headers) {
    const ss = this.spreadsheet();
    if (!ss) return null;
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
      sheet.appendRow(headers);
      sheet.setFrozenRows(1);
    }
    return sheet;
  },

  /**
   * Журнал операций (без секретов). Хранит последние 15 записей в Properties
   * для панели управления и дублирует в лист таблицы, если она привязана.
   */
  logAction(type, summary, status) {
    const entry = {
      at: new Date().toISOString(),
      type: String(type || "info"),
      summary: AIHubSecurity.redact(String(summary || "")).slice(0, 300),
      status: String(status || "ok")
    };

    const recent = AIHubConfig.getJson("RECENT_LOGS", []) || [];
    recent.unshift(entry);
    AIHubConfig.setJson("RECENT_LOGS", recent.slice(0, 20));

    if (this.isSheetAvailable()) {
      try {
        const sheet = this.ensureSheet(this.SHEETS.LOG, ["Время", "Тип", "Статус", "Описание"]);
        if (sheet) {
          sheet.appendRow([entry.at, entry.type, entry.status, entry.summary]);
        }
      } catch (e) {
        AIHubSecurity.safeLog("warn", "STORAGE_LOG_APPEND_FAILED: " + AIHubSecurity.sanitizeError(e));
      }
    }
    return entry;
  },

  recentLogs(limit = 10) {
    const recent = AIHubConfig.getJson("RECENT_LOGS", []) || [];
    return recent.slice(0, Math.max(1, Math.min(20, limit)));
  },

  appendHistoryRow(record) {
    if (!AIHubConfig.historyEnabled() || !this.isSheetAvailable()) return false;
    try {
      const sheet = this.ensureSheet(
        this.SHEETS.HISTORY,
        ["Время", "Session ID", "Провайдер", "Модель", "Агент", "Роль", "Сообщение"]
      );
      if (!sheet) return false;
      sheet.appendRow([
        record.at || new Date().toISOString(),
        record.sessionId || "",
        record.provider || "",
        record.model || "",
        record.agent || "",
        record.role || "",
        AIHubSecurity.redact(String(record.content || "")).slice(0, 4000)
      ]);
      return true;
    } catch (e) {
      AIHubSecurity.safeLog("warn", "STORAGE_HISTORY_APPEND_FAILED: " + AIHubSecurity.sanitizeError(e));
      return false;
    }
  },

  clearHistorySheet() {
    if (!this.isSheetAvailable()) return false;
    const ss = this.spreadsheet();
    const sheet = ss.getSheetByName(this.SHEETS.HISTORY);
    if (!sheet) return false;
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.deleteRows(2, lastRow - 1);
    }
    return true;
  }
};
