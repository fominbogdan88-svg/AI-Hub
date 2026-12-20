'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const DIST_FILE = path.resolve(__dirname, '../../dist/AI-Hub.gs');

function formatDateInZone(date, tz, pattern) {
  const d = date instanceof Date ? date : new Date(date);
  const zone = tz || 'Asia/Krasnoyarsk';

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    weekday: 'short'
  }).formatToParts(d);

  const map = {};
  parts.forEach(p => { map[p.type] = p.value; });
  if (map.hour === '24') map.hour = '00';

  const wdMap = { Mon: '1', Tue: '2', Wed: '3', Thu: '4', Fri: '5', Sat: '6', Sun: '7' };

  // Смещение TZ в формате +0700 / -0500 через longOffset
  let offsetStr = '+0000';
  const offsetPart = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    timeZoneName: 'longOffset'
  }).formatToParts(d).find(p => p.type === 'timeZoneName');
  if (offsetPart && offsetPart.value && offsetPart.value !== 'GMT') {
    const m = offsetPart.value.match(/GMT([+-])(\d{1,2})(?::?(\d{2}))?/);
    if (m) {
      offsetStr = m[1] + String(m[2]).padStart(2, '0') + String(m[3] || '00').padStart(2, '0');
    }
  }

  // Проверка валидности часового пояса уже выполнена Intl.DateTimeFormat
  return String(pattern)
    .replace(/yyyy/g, map.year)
    .replace(/MM/g, map.month)
    .replace(/dd/g, map.day)
    .replace(/HH/g, map.hour)
    .replace(/mm/g, map.minute)
    .replace(/ss/g, map.second)
    .replace(/Z/g, offsetStr)
    .replace(/u/g, wdMap[map.weekday] || '1');
}

function createGasContext(options) {
  const opts = options || {};
  const propStore = Object.assign({}, opts.properties || {});
  const cacheStore = new Map();
  const triggers = [];
  const fetchLog = [];
  const consoleLogs = [];
  const sheets = new Map();
  let lockHeld = false;
  let scriptTz = opts.scriptTimeZone || 'Asia/Krasnoyarsk';

  const defaultFetchHandler = () => ({
    getResponseCode: () => 200,
    getContentText: () => JSON.stringify({ ok: true, result: [] }),
    getHeaders: () => ({})
  });

  const fetchHandler = opts.fetchHandler || defaultFetchHandler;

  function makeEvent(raw) {
    const ev = {
      id: raw.id || ('ev_' + crypto.randomUUID().slice(0, 8)),
      title: raw.title || 'Event',
      start: new Date(raw.start),
      end: new Date(raw.end),
      allDay: Boolean(raw.allDay),
      recurring: Boolean(raw.recurring),
      guests: Array.isArray(raw.guests) ? raw.guests.slice() : [],
      location: raw.location || '',
      updated: raw.updated ? new Date(raw.updated) : new Date('2026-12-19T01:00:00Z'),
      deleted: false
    };
    return {
      _raw: ev,
      getId: () => ev.id,
      getTitle: () => ev.title,
      getStartTime: () => new Date(ev.start.getTime()),
      getEndTime: () => new Date(ev.end.getTime()),
      isAllDayEvent: () => ev.allDay,
      isRecurringEvent: () => ev.recurring,
      getGuestList: () => ev.guests.slice(),
      getLocation: () => ev.location,
      getLastUpdated: () => new Date(ev.updated.getTime()),
      setTime: (s, e) => {
        ev.start = new Date(s.getTime());
        ev.end = new Date(e.getTime());
        ev.updated = new Date(Date.now());
      },
      setTitle: (t) => {
        ev.title = String(t);
        ev.updated = new Date(Date.now());
      },
      deleteEvent: () => { ev.deleted = true; }
    };
  }

  const calendars = (opts.calendars || []).map(c => {
    const events = (c.events || []).map(makeEvent);
    return {
      id: c.id,
      name: c.name,
      primary: Boolean(c.primary),
      events: events,
      apiObj: {
        getId: () => c.id,
        getName: () => c.name,
        isMyPrimaryCalendar: () => Boolean(c.primary),
        getEvents: (start, end) => events
          .filter(e => !e._raw.deleted && e._raw.start < end && e._raw.end > start),
        createEvent: (title, start, end) => {
          const ev = makeEvent({ title, start, end });
          events.push(ev);
          return ev;
        }
      }
    };
  });

  // Мок расширенного Google Calendar API v3 (для тестов single-instance recurring)
  const apiEvents = opts.apiEvents || {};
  const CalendarAdvanced = opts.disableAdvancedCalendar ? undefined : {
    Events: {
      list: (calendarId, query) => {
        const list = apiEvents[calendarId] || [];
        const tMin = query && query.timeMin ? new Date(query.timeMin).getTime() : 0;
        const tMax = query && query.timeMax ? new Date(query.timeMax).getTime() : Infinity;
        return {
          items: list.filter(ev => {
            const ms = new Date(ev.start.dateTime || ev.start.date).getTime();
            return !ev._deleted && ms >= tMin && ms <= tMax;
          })
        };
      },
      get: (calendarId, eventId) => {
        const list = apiEvents[calendarId] || [];
        const found = list.find(e => e.id === eventId && !e._deleted);
        return found ? Object.assign({}, found) : null;
      },
      patch: (resource, calendarId, eventId) => {
        const list = apiEvents[calendarId] || [];
        const found = list.find(e => e.id === eventId && !e._deleted);
        if (!found) throw new Error('NOT_FOUND');
        if (resource.summary) found.summary = resource.summary;
        if (resource.start) found.start = resource.start;
        if (resource.end) found.end = resource.end;
        found.etag = '"etag-' + Date.now() + '"';
        // Отражаем изменение и в CalendarApp-моке, если есть связанное событие
        const cal = calendars.find(c => c.id === calendarId);
        if (cal) {
          const appEv = cal.events.find(e => e._raw.id === found.recurringEventId || e._raw.id === eventId);
          if (appEv && resource.start && resource.start.dateTime && resource.end && resource.end.dateTime) {
            appEv._raw.start = new Date(resource.start.dateTime);
            appEv._raw.end = new Date(resource.end.dateTime);
            appEv._raw.updated = new Date();
          }
        }
        return Object.assign({}, found);
      },
      remove: (calendarId, eventId) => {
        const list = apiEvents[calendarId] || [];
        const found = list.find(e => e.id === eventId);
        if (found) found._deleted = true;
      }
    }
  };

  function makeSheet(name) {
    const rows = [];
    const sheetObj = {
      name,
      rows,
      appendRow: (r) => { rows.push(r.slice()); },
      setFrozenRows: () => {},
      getLastRow: () => rows.length,
      deleteRows: (start, num) => { rows.splice(start - 1, num); },
      getRange: (row, col, numRows, numCols) => {
        const rStart = row - 1;
        const cStart = col - 1;
        const rCount = numRows || 1;
        const cCount = numCols || 1;
        return {
          getValues: () => {
            const out = [];
            for (let i = 0; i < rCount; i++) {
              const src = rows[rStart + i] || [];
              const line = [];
              for (let j = 0; j < cCount; j++) {
                line.push(src[cStart + j] === undefined ? '' : src[cStart + j]);
              }
              out.push(line);
            }
            return out;
          },
          setValues: (values) => {
            for (let i = 0; i < values.length; i++) {
              while (rows.length <= rStart + i) rows.push([]);
              for (let j = 0; j < values[i].length; j++) {
                rows[rStart + i][cStart + j] = values[i][j];
              }
            }
          },
          createTextFinder: (needle) => {
            const cfg = { exact: false, target: String(needle) };
            const finder = {
              matchEntireCell: (flag) => { cfg.exact = Boolean(flag); return finder; },
              useRegularExpression: () => finder,
              findNext: () => {
                for (let i = 0; i < rCount; i++) {
                  const src = rows[rStart + i] || [];
                  for (let j = 0; j < cCount; j++) {
                    const cell = String(src[cStart + j] === undefined ? '' : src[cStart + j]);
                    const matched = cfg.exact ? cell === cfg.target : cell.includes(cfg.target);
                    if (matched) return { getRow: () => rStart + i + 1, getColumn: () => cStart + j + 1 };
                  }
                }
                return null;
              }
            };
            return finder;
          }
        };
      }
    };
    sheets.set(name, sheetObj);
    return sheetObj;
  }

  const sandbox = {
    console: {
      log: (...args) => consoleLogs.push({ level: 'log', text: args.join(' ') }),
      warn: (...args) => consoleLogs.push({ level: 'warn', text: args.join(' ') }),
      error: (...args) => consoleLogs.push({ level: 'error', text: args.join(' ') })
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => (Object.prototype.hasOwnProperty.call(propStore, k) ? propStore[k] : null),
        setProperty: (k, v) => { propStore[k] = String(v); },
        setProperties: (obj, delOthers) => {
          if (delOthers) Object.keys(propStore).forEach(k => delete propStore[k]);
          Object.keys(obj).forEach(k => { propStore[k] = String(obj[k]); });
        },
        deleteProperty: (k) => { delete propStore[k]; },
        getProperties: () => Object.assign({}, propStore)
      })
    },
    CacheService: {
      getScriptCache: () => ({
        get: (k) => {
          const item = cacheStore.get(k);
          if (!item) return null;
          if (Date.now() > item.expiresAt) {
            cacheStore.delete(k);
            return null;
          }
          return item.value;
        },
        put: (k, v, ttlSec) => {
          cacheStore.set(k, { value: String(v), expiresAt: Date.now() + (Number(ttlSec) || 600) * 1000 });
        },
        remove: (k) => { cacheStore.delete(k); },
        removeAll: (keys) => { keys.forEach(k => cacheStore.delete(k)); }
      })
    },
    LockService: {
      getScriptLock: () => ({
        tryLock: () => {
          if (lockHeld) return false;
          lockHeld = true;
          return true;
        },
        waitLock: () => {
          lockHeld = true;
        },
        releaseLock: () => { lockHeld = false; }
      })
    },
    Utilities: {
      getUuid: () => crypto.randomUUID(),
      formatDate: (date, tz, pattern) => formatDateInZone(date, tz, pattern),
      newBlob: (content, contentType, name) => ({
        getBytes: () => Buffer.from(String(content), 'utf8'),
        getDataAsString: () => String(content),
        getContentType: () => contentType || 'text/plain',
        getName: () => name || 'file.txt'
      }),
      computeDigest: (algo, text) => {
        const buf = crypto.createHash('sha256').update(String(text), 'utf8').digest();
        return Array.from(buf);
      },
      base64EncodeWebSafe: (bytes) => Buffer.from(bytes.map(b => b & 0xff)).toString('base64')
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
      DigestAlgorithm: { SHA_256: 'SHA_256' },
      Charset: { UTF_8: 'UTF_8' }
    },
    Session: {
      getScriptTimeZone: () => scriptTz,
      _setScriptTimeZone: (tz) => { scriptTz = tz; }
    },
    CalendarApp: {
      getAllCalendars: () => calendars.map(c => c.apiObj),
      getCalendarById: (id) => {
        const c = calendars.find(x => x.id === id);
        return c ? c.apiObj : null;
      }
    },
    SpreadsheetApp: opts.disableSpreadsheet ? undefined : {
      getActiveSpreadsheet: () => ({
        getSheetByName: (name) => sheets.get(name) || null,
        insertSheet: (name) => makeSheet(name)
      }),
      openById: () => ({
        getSheetByName: (name) => sheets.get(name) || null,
        insertSheet: (name) => makeSheet(name)
      }),
      flush: () => {},
      getUi: () => { throw new Error('NO_UI_IN_TESTS'); }
    },
    ScriptApp: {
      getProjectTriggers: () => triggers.slice(),
      deleteTrigger: (t) => {
        const idx = triggers.indexOf(t);
        if (idx >= 0) triggers.splice(idx, 1);
      },
      newTrigger: (handlerName) => {
        const cfg = { handler: handlerName, minutes: null, days: null, hour: null, tz: null };
        const builder = {
          timeBased: () => builder,
          everyMinutes: (m) => { cfg.minutes = m; return builder; },
          everyDays: (d) => { cfg.days = d; return builder; },
          atHour: (h) => { cfg.hour = h; return builder; },
          inTimezone: (tz) => { cfg.tz = tz; return builder; },
          create: () => {
            const trig = {
              getHandlerFunction: () => cfg.handler,
              _cfg: cfg
            };
            triggers.push(trig);
            return trig;
          }
        };
        return builder;
      }
    },
    UrlFetchApp: {
      fetch: (url, params) => {
        fetchLog.push({ url, params });
        return fetchHandler(url, params, fetchLog.length);
      }
    },
    Date,
    Math,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    RegExp,
    Error,
    encodeURIComponent,
    decodeURIComponent,
    parseInt,
    parseFloat,
    isNaN,
    isFinite
  };

  if (CalendarAdvanced) {
    sandbox.Calendar = CalendarAdvanced;
  }

  const code = fs.readFileSync(DIST_FILE, 'utf8');
  const ctx = vm.createContext(sandbox);
  vm.runInContext(code, ctx, { filename: 'dist/AI-Hub.gs' });
  const exported = vm.runInContext(
    '({ AIHUB_APP, AIHubConfig, AIHubSecurity, HubFinanceConfig, AIHubPerf, AIHubStats, AIHubStorage, AIHubMemory, ' +
    'AIHubKeyboard, HubFinanceKeyboard, AIHubTelegram, HubGigaConnection, HubProviderDiagnostics, ' +
    'HubFinancePricing, HubFinanceLedger, AIHubGigaChat, AIHubArena, HubFinanceLocalEngine, ' +
    'AIHubCalendar, AIHubCalendarPlanner, AIHubRouter, AIHubAgents, AIHubTasks, AIHubDashboard, ' +
    'AIHubInstaller, AIHubMain, AIHubMiniApp, AIHubSmartIntent, AIHubCalendarNaturalParser, AIHubSmartCalendarSelector, ' +
    'AIHubCalendarCleanup, AIHubLocalConversation, AIHubConversationState, AIHubGigaPackages, AIHubGigaModelRouter, AIHubCloudSafety, testSmartCalendarEngine, ' +
    'dash_saveMiniAppSettings, dash_disableMiniApp, dash_syncArenaWallet, ' +
    'diagnoseGigaChat, diagnoseArena, diagnoseAllProviders, ' +
    'initializeFinanceEngine, openFinanceDashboard, openFinanceDiagnostics })',
    ctx
  );
  Object.assign(ctx, exported);

  return {
    ctx,
    propStore,
    cacheStore,
    triggers,
    fetchLog,
    consoleLogs,
    calendars,
    apiEvents,
    sheets
  };
}

function mockResponse(status, body, headers) {
  return {
    getResponseCode: () => status,
    getContentText: () => (typeof body === 'string' ? body : JSON.stringify(body)),
    getHeaders: () => headers || {}
  };
}

module.exports = { createGasContext, mockResponse };
