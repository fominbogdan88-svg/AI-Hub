(function () {
  'use strict';

  /**
   * Конфигурация режима Mini App.
   * По умолчанию используется режим keyboard (Telegram.WebApp.sendData) — не требует backend.
   * Для режима backend задайте window.AIHUB_BACKEND_URL на этапе сборки/хостинга (только HTTPS).
   * Секреты и токены доступа никогда не хранятся в браузере или localStorage.
   */
  const BACKEND_URL = String(window.AIHUB_BACKEND_URL || '').trim().replace(/\/+$/, '');
  const IS_BACKEND = Boolean(BACKEND_URL && /^https:\/\//.test(BACKEND_URL));

  function sendPayload(payload) {
    const raw = JSON.stringify(Object.assign({ version: 1 }, payload));
    const bytes = new TextEncoder().encode(raw).length;
    if (bytes > 4096) {
      window.AIHubApp.showBanner('Сообщение слишком длинное (>4096 байт). Сократи текст.', true);
      return false;
    }
    if (!window.AIHubTG.inTelegram()) {
      window.AIHubApp.showBanner('Открой приложение через кнопку «Открыть AI Hub» на клавиатуре Telegram-бота.', true);
      return false;
    }
    try {
      window.AIHubTG.raw.sendData(raw);
      window.AIHubApp.showBanner('Команда отправлена боту. Ответ придёт в чат Telegram.', false);
      return true;
    } catch (e) {
      window.AIHubApp.showBanner('Не удалось отправить данные. Открой приложение через нижнюю клавиатуру бота.', true);
      return false;
    }
  }

  function sendAction(action) {
    return sendPayload({ type: 'command', action: action });
  }

  function sendPrompt(role, text, subject) {
    return sendPayload({
      type: 'prompt',
      role: role,
      subject: role === 'study' ? (subject || '') : '',
      text: text
    });
  }

  function sendCreateEvent(fields) {
    return sendPayload({
      type: 'create_event',
      title: String(fields.title || '').trim(),
      date: String(fields.date || '').trim(),
      time: fields.allDay ? '' : String(fields.time || '').trim(),
      durationMinutes: fields.allDay ? null : (fields.durationMinutes ? Number(fields.durationMinutes) : null),
      allDay: Boolean(fields.allDay),
      recurring: Boolean(fields.recurring),
      calendarCategory: String(fields.calendarCategory || '').trim()
    });
  }

  /**
   * Запрос к опциональному защищённому Live Backend (initData передаётся ТОЛЬКО в заголовке).
   */
  async function backendFetch(path, options) {
    if (!IS_BACKEND) return null;
    const init = window.AIHubTG.initData();
    if (!init) {
      throw new Error('Отсутствует подпись Telegram initData');
    }
    const opts = Object.assign({ method: 'GET', headers: {} }, options || {});
    opts.headers = Object.assign({
      'Accept': 'application/json',
      'Authorization': 'tma ' + init
    }, opts.headers);
    if (opts.body && typeof opts.body !== 'string') {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(opts.body);
    }
    const resp = await fetch(BACKEND_URL + path, opts);
    if (!resp.ok) {
      throw new Error('Ошибка сервера: HTTP ' + resp.status);
    }
    return resp.json();
  }

  window.AIHubAPI = {
    isBackendMode: IS_BACKEND,
    sendAction: sendAction,
    sendPrompt: sendPrompt,
    sendCreateEvent: sendCreateEvent,
    backendFetch: backendFetch
  };
})();
