'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const STANDALONE_FILE = path.join(ROOT, 'dist', 'AI-Hub-Standalone.gs');
const SETUP_HTML_FILE = path.join(ROOT, 'src', 'Setup.html');
const DASH_HTML_FILE = path.join(ROOT, 'src', 'Dashboard.html');

test('Standalone-сборка dist/AI-Hub-Standalone.gs содержит встроенные Setup.html и Dashboard.html', () => {
  assert.equal(fs.existsSync(STANDALONE_FILE), true, 'Файл dist/AI-Hub-Standalone.gs должен существовать');
  const code = fs.readFileSync(STANDALONE_FILE, 'utf8');
  const setupHtml = fs.readFileSync(SETUP_HTML_FILE, 'utf8').replace(/\r\n/g, '\n');
  const dashHtml = fs.readFileSync(DASH_HTML_FILE, 'utf8').replace(/\r\n/g, '\n');

  const dialogs = [];
  const createdFromString = [];
  let createdFromFileCalls = 0;

  const sandbox = {
    console: { log: () => {}, warn: () => {}, error: () => {} },
    HtmlService: {
      XFrameOptionsMode: { DEFAULT: 'DEFAULT' },
      createHtmlOutput: (html) => {
        createdFromString.push(html);
        const obj = {
          html,
          setWidth: () => obj,
          setHeight: () => obj,
          setXFrameOptionsMode: () => obj
        };
        return obj;
      },
      createHtmlOutputFromFile: () => {
        createdFromFileCalls++;
        throw new Error('Standalone must not rely on external HTML files');
      }
    },
    SpreadsheetApp: {
      getUi: () => ({
        showModalDialog: (output, title) => { dialogs.push({ output, title }); }
      })
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: () => null,
        setProperty: () => {},
        setProperties: () => {},
        deleteProperty: () => {},
        getProperties: () => ({})
      })
    },
    CacheService: {
      getScriptCache: () => ({
        get: () => null, put: () => {}, remove: () => {}, removeAll: () => {}
      })
    },
    Date, Math, JSON, Number, String, Boolean, Array, Object, RegExp, Error,
    encodeURIComponent, decodeURIComponent, parseInt, parseFloat, isNaN, isFinite
  };

  const ctx = vm.createContext(sandbox);
  vm.runInContext(code, ctx, { filename: 'dist/AI-Hub-Standalone.gs' });

  ctx.openSetup();
  ctx.openDashboard();

  assert.equal(createdFromFileCalls, 0);
  assert.equal(createdFromString.length, 2);
  assert.equal(createdFromString[0], setupHtml);
  assert.equal(createdFromString[1], dashHtml);
  assert.equal(dialogs.length, 2);
  assert.match(dialogs[0].title, /Мастер настройки/);
  assert.match(dialogs[1].title, /Панель управления/);
});
