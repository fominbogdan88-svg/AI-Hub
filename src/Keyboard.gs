/**
 * AI Hub — reply-клавиатура и inline-клавиатуры Telegram.
 */

const AIHubKeyboard = {
  main() {
    const keyboard = [
      ["🟢 GigaChat", "🔵 Arena API"],
      ["🧠 Автоматический режим"],
      ["📅 Расписание", "💻 Код"],
      ["📚 Учёба", "💬 Общение"],
      ["🤖 Мои агенты", "📂 Мои чаты"],
      ["➕ Новый чат", "📊 Статистика"],
      ["💰 Баланс", "📋 Задачи"],
      ["⚙️ Настройки", "❌ Отмена"]
    ];
    if (typeof AIHubMiniApp !== "undefined" && AIHubMiniApp.enabled()) {
      try {
        keyboard.unshift([AIHubMiniApp.keyboardButton()]);
      } catch (ignored) {
        // Если URL не подтверждён или некорректен — сохраняем рабочую обычную клавиатуру
      }
    }
    return {
      keyboard: keyboard,
      resize_keyboard: true,
      is_persistent: true
    };
  },

  confirmPlan(pendingId, needsExtraWarning) {
    return {
      inline_keyboard: [
        [
          {
            text: needsExtraWarning ? "⚠️ Подтвердить (особое)" : "✅ Применить",
            callback_data: "plan_ok:" + pendingId
          },
          {
            text: "❌ Отмена",
            callback_data: "plan_no:" + pendingId
          }
        ]
      ]
    };
  },

  undoLast(undoId) {
    return {
      inline_keyboard: [
        [
          {
            text: "↩️ Отменить перенос",
            callback_data: "undo:" + undoId
          }
        ]
      ]
    };
  },

  calendarQuick() {
    return {
      inline_keyboard: [
        [
          { text: "📆 Сегодня", callback_data: "cal:today" },
          { text: "🌅 Завтра", callback_data: "cal:tomorrow" },
          { text: "🗓 Неделя", callback_data: "cal:week" }
        ],
        [
          { text: "⏭ Следующее", callback_data: "cal:next" },
          { text: "🕒 Свободные окна", callback_data: "cal:free" },
          { text: "📊 Загруженность", callback_data: "cal:load" }
        ]
      ]
    };
  },

  codeActions(artifactId) {
    return {
      inline_keyboard: [
        [
          { text: "📅 Агент расписания", callback_data: "fwd:" + artifactId + ":calendar" },
          { text: "📚 Агент учёбы", callback_data: "fwd:" + artifactId + ":study" }
        ],
        [
          { text: "🤖 Другой агент", callback_data: "fwd:" + artifactId + ":custom" },
          { text: "📩 Отправить только мне", callback_data: "fwd:" + artifactId + ":self" }
        ],
        [
          { text: "👁 Посмотреть код", callback_data: "fwd:" + artifactId + ":view" },
          { text: "❌ Отмена", callback_data: "fwd:" + artifactId + ":cancel" }
        ]
      ]
    };
  },

  studyActions(sessionId) {
    return {
      inline_keyboard: [
        [
          { text: "💡 Объяснить подробнее", callback_data: "study:" + sessionId + ":detail" },
          { text: "📝 Сократить", callback_data: "study:" + sessionId + ":short" }
        ],
        [
          { text: "✅ Проверить решение", callback_data: "study:" + sessionId + ":check" },
          { text: "🔄 Другой способ", callback_data: "study:" + sessionId + ":alt" }
        ],
        [
          { text: "📤 Передать агенту", callback_data: "study:" + sessionId + ":forward" },
          { text: "💬 Продолжить диалог", callback_data: "study:" + sessionId + ":cont" }
        ]
      ]
    };
  },

  disambiguate(promptToken) {
    return {
      inline_keyboard: [
        [
          { text: "📅 Расписание", callback_data: "route:" + promptToken + ":calendar" },
          { text: "📚 Учёба", callback_data: "route:" + promptToken + ":study" }
        ],
        [
          { text: "💻 Код", callback_data: "route:" + promptToken + ":code" },
          { text: "💬 Общение", callback_data: "route:" + promptToken + ":chat" }
        ]
      ]
    };
  },

  eventChoices(token, items) {
    const rows = items.slice(0, 6).map((item, idx) => [{
      text: (idx + 1) + ". " + item.title.slice(0, 28) + " (" + item.timeLabel + ")",
      callback_data: "pick:" + token + ":" + idx
    }]);
    rows.push([{ text: "❌ Отмена", callback_data: "pick:" + token + ":cancel" }]);
    return { inline_keyboard: rows };
  }
};
