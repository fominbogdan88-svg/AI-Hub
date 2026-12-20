/**
 * AI Hub v2.1.0 — хранение состояния многошагового диалога и черновиков (атомарно, только владелец).
 */

var AIHubConversationState = (function () {
  'use strict';

  var PREFIX = 'AIHUB_DIALOG_V2_';
  var DRAFT_PREFIX = 'AIHUB_DRAFT_V2_';
  var TTL_MS = 15 * 60 * 1000;

  var ALLOWED_STATES = [
    'WAITING_FOR_DATE',
    'WAITING_FOR_TIME',
    'WAITING_FOR_DURATION',
    'WAITING_FOR_CALENDAR',
    'WAITING_FOR_EVENT_SELECTION',
    'WAITING_FOR_RECURRENCE_SCOPE',
    'WAITING_FOR_CONFLICT_RESOLUTION',
    'WAITING_FOR_PLAN_CONFIRMATION'
  ];

  function properties() {
    return PropertiesService.getScriptProperties();
  }

  function ownerId() {
    return String(properties().getProperty('OWNER_ID') || '');
  }

  function validateOwner(userId) {
    if (!ownerId() || String(userId) !== ownerId()) {
      throw new Error('ACCESS_DENIED');
    }
  }

  function key(userId) {
    validateOwner(userId);
    return PREFIX + String(userId);
  }

  function get(userId) {
    var raw = properties().getProperty(key(userId));
    if (!raw) return null;
    try {
      var rec = JSON.parse(raw);
      if (!rec || ALLOWED_STATES.indexOf(rec.state) < 0 || !Number.isFinite(rec.expiresAt) || rec.expiresAt <= Date.now()) {
        return null;
      }
      return rec;
    } catch (ignored) {
      return null;
    }
  }

  function save(userId, state, draftId) {
    validateOwner(userId);
    if (ALLOWED_STATES.indexOf(state) < 0) throw new Error('INVALID_DIALOG_STATE');
    if (typeof draftId !== 'string' || !/^[a-zA-Z0-9_-]{8,120}$/.test(draftId)) {
      throw new Error('INVALID_DRAFT_ID');
    }
    var rec = {
      state: state,
      draftId: draftId,
      version: Utilities.getUuid(),
      createdAt: Date.now(),
      expiresAt: Date.now() + TTL_MS
    };
    properties().setProperty(key(userId), JSON.stringify(rec));
    return rec;
  }

  function saveDraft(userId, draftObj) {
    validateOwner(userId);
    var id = (draftObj && draftObj.id && /^[a-zA-Z0-9_-]{8,120}$/.test(draftObj.id))
      ? draftObj.id
      : ('draft_' + Utilities.getUuid().slice(0, 12));
    var payload = Object.assign({}, draftObj, {
      id: id,
      updatedAt: Date.now(),
      expiresAt: Date.now() + TTL_MS
    });
    properties().setProperty(DRAFT_PREFIX + id, JSON.stringify(payload));
    return payload;
  }

  function getDraft(userId, draftId) {
    validateOwner(userId);
    if (!draftId) return null;
    var raw = properties().getProperty(DRAFT_PREFIX + draftId);
    if (!raw) return null;
    try {
      var d = JSON.parse(raw);
      if (!d || (d.expiresAt && d.expiresAt <= Date.now())) {
        properties().deleteProperty(DRAFT_PREFIX + draftId);
        return null;
      }
      return d;
    } catch (ignored) {
      return null;
    }
  }

  function clear(userId) {
    var existing = get(userId);
    if (existing && existing.draftId) {
      properties().deleteProperty(DRAFT_PREFIX + existing.draftId);
    }
    properties().deleteProperty(key(userId));
  }

  function currentPrompt(userId) {
    var rec = get(userId);
    if (!rec) return null;
    var prompts = {
      WAITING_FOR_DATE: 'На какую дату запланировать?',
      WAITING_FOR_TIME: 'На какое время поставить задачу?',
      WAITING_FOR_DURATION: 'Сколько времени займёт задача?',
      WAITING_FOR_CALENDAR: 'В какой календарь добавить событие?',
      WAITING_FOR_EVENT_SELECTION: 'Какое событие необходимо изменить?',
      WAITING_FOR_RECURRENCE_SCOPE: 'Только одно событие или все будущие повторения?',
      WAITING_FOR_CONFLICT_RESOLUTION: 'Как поступить с пересечением событий?',
      WAITING_FOR_PLAN_CONFIRMATION: 'Подтверди подготовленные изменения.'
    };
    return prompts[rec.state] || null;
  }

  return {
    ALLOWED_STATES: ALLOWED_STATES,
    get: get,
    save: save,
    saveDraft: saveDraft,
    getDraft: getDraft,
    clear: clear,
    currentPrompt: currentPrompt
  };
})();
