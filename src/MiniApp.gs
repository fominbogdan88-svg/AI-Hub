/**
 * AI Hub v2.0 — интеграция с Telegram Mini App (режим keyboard via sendData + заготовка backend).
 *
 * Гарантии безопасности:
 * - По умолчанию отключено (MINI_APP_ENABLED = false).
 * - Работает только по точному совпадению MINI_APP_URL и MINI_APP_APPROVED_URL (только HTTPS).
 * - Проверяет владельца Telegram и личный чат (chat.type === 'private', from.id === chat.id === OWNER_ID).
 * - Принимает строго белый список команд (allowlist) — неизвестные команды НЕ отправляются в LLM.
 * - Ограничивает размер payload (<= 4096 байт) и длину промпта (1..1500 символов).
 * - Все задания для нейросети из Mini App требуют СЕРВЕРНОГО подтверждения в Telegram
 *   (клиентский confirm() в JS не считается разрешением на платный вызов).
 */

var AIHubMiniApp = (function () {
  'use strict';

  var COMMANDS = Object.freeze({
    balance: '/balance',
    arena_balance: '/arena_balance',
    giga_balance: '/giga_balance',
    expenses: '/expenses',
    lastcost: '/lastcost',
    forecast: '/forecast',
    limits: '/limits',
    pricing: '/pricing',
    stats: '/stats',
    usage_today: '/usage_today',
    usage_week: '/usage_week',
    usage_month: '/usage_month',
    speed: '/speed',
    check_giga: '/check_giga',
    check_arena: '/check_arena',
    diagnostics: '/diagnostics',
    providers: '/providers',
    today: '/today',
    tomorrow: '/tomorrow',
    week: '/week',
    next: '/next',
    free: '/free',
    homework: '/homework',
    conflicts: '/conflicts',
    duplicates: '/duplicates',
    calendar_audit: '/calendar_audit',
    pending: '/pending',
    models: '/models',
    model_status: '/model_status',
    help: '/help'
  });

  var ROLES = Object.freeze(['assistant', 'study', 'code']);

  var SUBJECTS = Object.freeze([
    '',
    'Биология',
    'Химия',
    'Русский язык',
    'Другой предмет'
  ]);

  var PENDING_PREFIX = 'MA_PENDING_';

  function props() {
    return PropertiesService.getScriptProperties();
  }

  function cache() {
    return CacheService.getScriptCache();
  }

  function enabled() {
    return props().getProperty('MINI_APP_ENABLED') === 'true';
  }

  function mode() {
    var m = String(props().getProperty('MINI_APP_MODE') || 'keyboard').trim().toLowerCase();
    return m === 'backend' ? 'backend' : 'keyboard';
  }

  function isValidHttpsUrl(url) {
    return /^https:\/\/[a-zA-Z0-9.-]+(?::\d{2,5})?(?:\/[a-zA-Z0-9._~:/?#[\]@!$&'()*+,;=%-]*)?$/.test(
      String(url || '').trim()
    ) && !/^https:\/\/localhost\b/i.test(String(url || '').trim()) &&
      !/^https:\/\/127\.0\.0\.1\b/i.test(String(url || '').trim()) &&
      !/[<>'"\s]/.test(String(url || '').trim());
  }

  function getUrl() {
    var url = String(props().getProperty('MINI_APP_URL') || '').trim();
    if (!isValidHttpsUrl(url)) {
      throw new Error('MINI_APP_INVALID_URL');
    }
    var approvedUrl = String(props().getProperty('MINI_APP_APPROVED_URL') || '').trim();
    if (!approvedUrl || url !== approvedUrl) {
      throw new Error('MINI_APP_URL_NOT_APPROVED');
    }
    return url;
  }

  function statusInfo() {
    var url = String(props().getProperty('MINI_APP_URL') || '').trim();
    var approved = String(props().getProperty('MINI_APP_APPROVED_URL') || '').trim();
    return {
      enabled: enabled(),
      mode: mode(),
      urlConfigured: Boolean(url),
      urlValidHttps: url ? isValidHttpsUrl(url) : false,
      urlApproved: Boolean(url && approved && url === approved),
      url: url,
      approvedUrl: approved
    };
  }

  function isOwner(message) {
    var ownerId = props().getProperty('OWNER_ID');
    if (!ownerId || !message || !message.from || !message.chat) {
      return false;
    }
    return (
      message.chat.type === 'private' &&
      String(message.from.id) === String(ownerId) &&
      String(message.chat.id) === String(ownerId)
    );
  }

  function keyboardButton() {
    if (!enabled()) {
      throw new Error('MINI_APP_DISABLED');
    }
    return {
      text: '🚀 Открыть AI Hub',
      web_app: {
        url: getUrl()
      }
    };
  }

  function keyboard() {
    return {
      keyboard: [
        [keyboardButton()],
        [{ text: '📆 Сегодня' }, { text: '💰 Баланс' }],
        [{ text: '📊 Статистика' }, { text: '/diagnostics' }],
        [{ text: '⚙️ Настройки' }, { text: '❌ Отмена' }]
      ],
      resize_keyboard: true,
      is_persistent: true,
      input_field_placeholder: 'Напиши вопрос или открой AI Hub'
    };
  }

  function hasWebAppData(message) {
    return Boolean(
      message &&
      message.web_app_data &&
      typeof message.web_app_data.data === 'string'
    );
  }

  function hasOwn(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  }

  function parse(message) {
    if (!enabled()) {
      throw new Error('MINI_APP_DISABLED');
    }
    if (!isOwner(message)) {
      throw new Error('MINI_APP_ACCESS_DENIED');
    }
    if (!hasWebAppData(message)) {
      throw new Error('MINI_APP_DATA_MISSING');
    }

    var raw = message.web_app_data.data;
    var byteLength = Utilities.newBlob(raw).getBytes().length;
    if (byteLength > 4096) {
      throw new Error('MINI_APP_DATA_TOO_LARGE');
    }

    var data;
    try {
      data = JSON.parse(raw);
    } catch (ignored) {
      throw new Error('MINI_APP_INVALID_JSON');
    }

    if (!data || Array.isArray(data) || typeof data !== 'object' || data.version !== 1) {
      throw new Error('MINI_APP_INVALID_VERSION');
    }

    if (data.type === 'command') {
      if (typeof data.action !== 'string' || !hasOwn(COMMANDS, data.action)) {
        throw new Error('MINI_APP_COMMAND_REJECTED');
      }
      return {
        type: 'command',
        source: 'miniapp',
        command: COMMANDS[data.action],
        action: data.action,
        requiresAI: false
      };
    }

    if (data.type === 'prompt') {
      if (ROLES.indexOf(data.role) < 0) {
        throw new Error('MINI_APP_ROLE_REJECTED');
      }
      if (typeof data.text !== 'string') {
        throw new Error('MINI_APP_TEXT_INVALID');
      }
      var text = data.text.trim();
      if (text.length < 1 || text.length > 1500 || /\u0000/.test(text)) {
        throw new Error('MINI_APP_TEXT_INVALID');
      }
      var subject = '';
      if (data.role === 'study') {
        if (typeof data.subject !== 'string' || SUBJECTS.indexOf(data.subject) < 0) {
          throw new Error('MINI_APP_SUBJECT_REJECTED');
        }
        subject = data.subject;
      }
      return {
        type: 'prompt',
        source: 'miniapp',
        role: data.role,
        subject: subject,
        text: text,
        newConversation: data.role === 'study' || data.role === 'code',
        requiresBudgetCheck: true,
        requiresServerConfirmation: true
      };
    }

    if (data.type === 'create_event') {
      var title = typeof data.title === 'string' ? data.title.trim() : '';
      if (title.length < 1 || title.length > 160 || /\u0000/.test(title)) {
        throw new Error('MINI_APP_TEXT_INVALID');
      }
      var dateStr = typeof data.date === 'string' ? data.date.trim() : '';
      if (dateStr && !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        throw new Error('MINI_APP_DATE_INVALID');
      }
      var timeStr = typeof data.time === 'string' ? data.time.trim() : '';
      if (timeStr && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(timeStr)) {
        throw new Error('MINI_APP_TIME_INVALID');
      }
      var durNum = data.durationMinutes !== undefined && data.durationMinutes !== null && String(data.durationMinutes) !== ''
        ? Number(data.durationMinutes)
        : null;
      if (durNum !== null && (!Number.isFinite(durNum) || durNum < 5 || durNum > 720)) {
        throw new Error('MINI_APP_DURATION_INVALID');
      }
      var calCat = typeof data.calendarCategory === 'string' ? data.calendarCategory.trim().slice(0, 40) : '';
      // Никогда не доверяем calendarId от клиента — сервер определяет календарь сам!
      return {
        type: 'create_event',
        source: 'miniapp',
        title: title,
        date: dateStr || null,
        time: timeStr || null,
        durationMinutes: durNum,
        allDay: Boolean(data.allDay),
        recurring: Boolean(data.recurring),
        calendarCategory: calCat,
        requiresAI: false,
        requiresConfirmation: true
      };
    }

    throw new Error('MINI_APP_TYPE_REJECTED');
  }

  /**
   * Создаёт одноразовую серверную задачу с подтверждением в Telegram.
   * Клиентское окно confirm() в Mini App НЕ считается разрешением на платную генерацию.
   */
  function storePendingTask(request) {
    var token = Utilities.getUuid().slice(0, 12);
    var category = request.role === 'assistant' ? 'chat' : request.role;
    var provider = AIHubConfig.provider();
    var model = provider === 'arena'
      ? (AIHubArena.modelFor(category) || 'не выбрана')
      : AIHubGigaChat.model();
    var promptText = (request.role === 'study' && request.subject)
      ? ('[' + request.subject + '] ' + request.text)
      : request.text;

    var estCostText = 'Не применимо (GigaChat)';
    if (provider === 'arena') {
      var inputEst = AIHubStats.estimateTokens(promptText);
      var outEst = AIHubConfig.outputLimit(category);
      var estNano = HubFinancePricing.estimateNano('arena', model, inputEst, outEst);
      if (estNano !== null) {
        estCostText = 'до ~' + HubFinanceConfig.formatMoneyNano(estNano, HubFinanceConfig.get('ARENA_CURRENCY') || 'USD');
      } else if (HubFinanceConfig.bool('BLOCK_UNKNOWN_PRICING')) {
        estCostText = 'тариф неизвестен (будет заблокировано защитой BLOCK_UNKNOWN_PRICING)';
      } else {
        estCostText = 'стоимость неизвестна';
      }
    }

    var record = {
      token: token,
      category: category,
      role: request.role,
      subject: request.subject || '',
      text: promptText,
      rawText: request.text,
      newConversation: Boolean(request.newConversation),
      provider: provider,
      model: model,
      createdAt: Date.now(),
      expiresAt: Date.now() + AIHUB_APP.TIMING.PENDING_TTL_MS
    };

    cache().put(PENDING_PREFIX + token, JSON.stringify(record), Math.floor(AIHUB_APP.TIMING.PENDING_TTL_MS / 1000));

    var roleTitle = request.role === 'code'
      ? '💻 Новая задача программирования'
      : (request.role === 'study' ? '📚 Новое задание по учёбе' : '✨ Новый запрос ассистенту');

    var preview = [
      roleTitle,
      '',
      (request.subject ? ('Предмет: ' + request.subject + '\n') : '') +
        'Задача: ' + request.text.slice(0, 400) + (request.text.length > 400 ? '…' : ''),
      '',
      'Провайдер: ' + AIHubConfig.providerLabel(provider),
      'Модель: ' + model,
      'Оценка макс. стоимости: ' + estCostText,
      '',
      'Подтвердите запуск на сервере (действует 10 мин.):'
    ].join('\n');

    return {
      ok: true,
      token: token,
      record: record,
      previewText: preview,
      markup: {
        inline_keyboard: [[
          { text: '✅ Выполнить', callback_data: 'ma_ok:' + token },
          { text: '❌ Отменить', callback_data: 'ma_no:' + token }
        ]]
      }
    };
  }

  function consumePendingTask(token) {
    var key = PENDING_PREFIX + String(token || '');
    var raw = cache().get(key);
    if (!raw) return { ok: false, error: '⌛ Задача истекла или уже была обработана.' };
    if (AIHubSecurity.hasProcessedCallback('ma_' + token)) {
      return { ok: false, error: '⚠️ Эта задача уже была выполнена.' };
    }
    cache().remove(key);
    AIHubSecurity.markCallbackProcessed('ma_' + token);
    try {
      var rec = JSON.parse(raw);
      if (!rec || Date.now() > rec.expiresAt) {
        return { ok: false, error: '⌛ Срок подтверждения задачи истёк.' };
      }
      return { ok: true, record: rec };
    } catch (e) {
      return { ok: false, error: '⚠️ Некорректные данные ожидающей задачи.' };
    }
  }

  function handle(message, handlers) {
    if (!hasWebAppData(message)) {
      return false;
    }
    if (!isOwner(message)) {
      return true;
    }

    var request;
    try {
      request = parse(message);
    } catch (error) {
      var code = AIHubSecurity.sanitizeError(error);
      var msg = code === 'MINI_APP_DATA_TOO_LARGE'
        ? '⚠️ Данные приложения превышают лимит 4096 байт.'
        : (code === 'MINI_APP_DISABLED'
          ? '⚠️ Mini App сейчас отключено в настройках (/app_status).'
          : '⚠️ Не удалось обработать данные приложения (' + code + ').');
      handlers.reply(msg);
      return true;
    }

    if (request.type === 'command') {
      handlers.localCommand(request);
      return true;
    }
    if (request.type === 'create_event') {
      if (typeof handlers.createEvent === 'function') {
        handlers.createEvent(request);
      } else {
        handlers.reply('⚠️ Создание события временно недоступно.');
      }
      return true;
    }
    if (request.type === 'prompt') {
      handlers.preparePrompt(request);
      return true;
    }
    return true;
  }

  function formatStatus() {
    var s = statusInfo();
    return [
      '📱 Статус Telegram Mini App',
      '',
      'Состояние: ' + (s.enabled ? '🟢 включено' : '⚪ отключено'),
      'Режим: ' + s.mode,
      'URL указан: ' + (s.urlConfigured ? 'да' : 'нет'),
      'HTTPS валиден: ' + (s.urlValidHttps ? 'да' : 'нет'),
      'URL подтверждён владельцем: ' + (s.urlApproved ? 'да' : 'нет'),
      '',
      'Команды: /app · /app_status · /app_help'
    ].join('\n');
  }

  function formatHelp() {
    return [
      '📱 AI Hub Mini App (v2.0)',
      '',
      '• /app — показать клавиатуру с кнопкой «🚀 Открыть AI Hub».',
      '• /app_status — проверить состояние, режим и одобрение URL.',
      '• Режим keyboard использует Telegram.WebApp.sendData() — открывать нужно именно через кнопку нижней клавиатуры.',
      '• Любая генерация из приложения требует серверного подтверждения в чате Telegram.',
      '• Чтобы вернуть обычную клавиатуру, отключите MINI_APP_ENABLED в панели Dashboard.'
    ].join('\n');
  }

  return {
    COMMANDS: COMMANDS,
    ROLES: ROLES,
    SUBJECTS: SUBJECTS,
    enabled: enabled,
    mode: mode,
    isValidHttpsUrl: isValidHttpsUrl,
    getUrl: getUrl,
    statusInfo: statusInfo,
    isOwner: isOwner,
    keyboardButton: keyboardButton,
    keyboard: keyboard,
    hasWebAppData: hasWebAppData,
    parse: parse,
    storePendingTask: storePendingTask,
    consumePendingTask: consumePendingTask,
    handle: handle,
    formatStatus: formatStatus,
    formatHelp: formatHelp
  };
})();
