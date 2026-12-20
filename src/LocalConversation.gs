/**
 * AI Hub v2.1.0 — локальные приветствия, благодарности и проверка связи (0 токенов LLM).
 *
 * Гарантии:
 * - Не перехватывает содержательные запросы ("Привет, помоги решить задачу по химии" → LLM).
 * - Не хранит персональное имя владельца в исходном коде (берётся из OWNER_DISPLAY_NAME при наличии).
 */

var AIHubLocalConversation = (function () {
  'use strict';

  function ownerNameSuffix() {
    try {
      if (typeof AIHubConfig !== 'undefined') {
        var name = String(AIHubConfig.get('OWNER_DISPLAY_NAME', '') || '').trim();
        if (name && name.length <= 40) return ', ' + name;
      }
    } catch (ignored) {}
    return '';
  }

  function pick(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  function handle(rawText) {
    var text = AIHubSmartIntent.normalize(rawText);
    var suffix = ownerNameSuffix();

    if (/^(привет|прив|приветик|ку|хай|хелло|hello|hi|здаров|здарова|дарова|здравствуйте|здравствуй|добрый день|добрый вечер|доброе утро)$/.test(text)) {
      return {
        handled: true,
        tokens: 0,
        text: pick([
          'Привет' + suffix + '! 👋 Чем займёмся?',
          'Привет! 😊 Готов помочь с учёбой, кодом или расписанием.',
          'На связи! ⚡ Расписание, финансы или задачи работают даже без нейросети.'
        ])
      };
    }

    if (/^(спасибо|спс|благодарю|спасибки|спасибо большое|большое спасибо)$/.test(text)) {
      return {
        handled: true,
        tokens: 0,
        text: pick([
          'Всегда пожалуйста! 😊',
          'Обращайся! 💜',
          'Рад помочь! 🚀'
        ])
      };
    }

    if (/^(пока|до свидания|до встречи|покеда)$/.test(text)) {
      return {
        handled: true,
        tokens: 0,
        text: pick([
          'Пока! 👋 Хорошего дня!',
          'До встречи' + suffix + '! 😊'
        ])
      };
    }

    if (/^(ты тут|ты здесь|ты работаешь|как дела|ты на связи|ау)$/.test(text)) {
      return {
        handled: true,
        tokens: 0,
        text: 'Я на связи и готов помочь! ⚡ (Локальный ответ · 0 токенов)'
      };
    }

    return { handled: false };
  }

  return { handle: handle };
})();
