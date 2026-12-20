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

  // ── Smart Calendar Draft Keyboards (v2.1.0, 0 токенов) ──

  timePicker(draftId) {
    return {
      inline_keyboard: [
        [
          { text: "📅 Весь день", callback_data: "draft:" + draftId + ":time:allday" },
          { text: "🌅 Утром (09:00)", callback_data: "draft:" + draftId + ":time:0900" }
        ],
        [
          { text: "☀️ Днём (14:00)", callback_data: "draft:" + draftId + ":time:1400" },
          { text: "🌙 Вечером (19:00)", callback_data: "draft:" + draftId + ":time:1900" }
        ],
        [
          { text: "🕒 Свободное окно", callback_data: "draft:" + draftId + ":time:free" },
          { text: "❌ Отменить", callback_data: "draft:" + draftId + ":cancel" }
        ]
      ]
    };
  },

  durationPicker(draftId) {
    return {
      inline_keyboard: [
        [
          { text: "15 мин", callback_data: "draft:" + draftId + ":dur:15" },
          { text: "30 мин", callback_data: "draft:" + draftId + ":dur:30" }
        ],
        [
          { text: "1 час", callback_data: "draft:" + draftId + ":dur:60" },
          { text: "2 часа", callback_data: "draft:" + draftId + ":dur:120" }
        ],
        [
          { text: "❌ Отменить", callback_data: "draft:" + draftId + ":cancel" }
        ]
      ]
    };
  },

  calendarPicker(draftId, cals) {
    const rows = (cals || []).slice(0, 6).map((c, idx) => ([{
      text: "📂 " + (c.displayName || c.name),
      callback_data: "draft:" + draftId + ":cal:" + idx
    }]));
    rows.push([{ text: "❌ Отменить", callback_data: "draft:" + draftId + ":cancel" }]);
    return { inline_keyboard: rows };
  },

  draftConfirm(draftId) {
    return {
      inline_keyboard: [
        [
          { text: "✅ Подтвердить", callback_data: "draft:" + draftId + ":confirm" },
          { text: "❌ Отменить", callback_data: "draft:" + draftId + ":cancel" }
        ]
      ]
    };
  },

  conflictChoices(draftId) {
    return {
      inline_keyboard: [
        [
          { text: "🕒 Найти другое время", callback_data: "draft:" + draftId + ":conflict:alt" },
          { text: "⚠️ Разрешить пересечение", callback_data: "draft:" + draftId + ":conflict:allow" }
        ],
        [
          { text: "📅 Только ближайший", callback_data: "draft:" + draftId + ":scope:single" },
          { text: "🔁 Все будущие", callback_data: "draft:" + draftId + ":scope:series" }
        ],
        [
          { text: "❌ Отменить", callback_data: "draft:" + draftId + ":cancel" }
        ]
      ]
    };
  },

  cloudMenu() {
    return {
      inline_keyboard: [
        [
          { text: "📊 Статус", callback_data: "cloud:status" },
          { text: "⚙️ Лимиты", callback_data: "cloud:limits" }
        ],
        [
          { text: "📈 Использование", callback_data: "cloud:usage" },
          { text: "⏸ Отключить", callback_data: "cloud:off" }
        ],
        [
          { text: "🛑 Аварийная остановка", callback_data: "cloud:stop" }
        ]
      ]
    };
  },

  arenaUnknownPrice() {
    return {
      inline_keyboard: [
        [
          { text: "💳 Проверить тарифы", callback_data: "fin:pricing" },
          { text: "🤖 Выбрать модель", callback_data: "mdl:list" }
        ],
        [
          { text: "✨ Arena Auto", callback_data: "mdl:set:arena-auto" },
          { text: "❌ Отмена", callback_data: "mdl:cancel" }
        ]
      ]
    };
  },

  arenaModelsPicker(models) {
    const rows = [];
    (models || []).slice(0, 6).forEach(m => {
      rows.push([{ text: m, callback_data: "mdl:set:" + String(m).slice(0, 48) }]);
    });
    rows.push([{ text: "❌ Отмена", callback_data: "mdl:cancel" }]);
    return { inline_keyboard: rows };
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
