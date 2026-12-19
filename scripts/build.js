#!/usr/bin/env node
/**
 * Сборщик AI-Hub: объединяет модули src/*.gs в единый файл dist/AI-Hub.gs
 * для ручной установки в Google Apps Script (без внешних зависимостей).
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const DIST_DIR = path.join(ROOT, 'dist');
const DIST_FILE = path.join(DIST_DIR, 'AI-Hub.gs');

const MODULE_ORDER = [
  'Config.gs',
  'Security.gs',
  'Statistics.gs',
  'Storage.gs',
  'Memory.gs',
  'Keyboard.gs',
  'Telegram.gs',
  'GigaChat.gs',
  'Arena.gs',
  'Calendar.gs',
  'CalendarPlanner.gs',
  'Router.gs',
  'Agents.gs',
  'Tasks.gs',
  'Dashboard.gs',
  'Installer.gs',
  'Main.gs'
];

function readVersion() {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  return pkg.version || '1.2.0';
}

function validateSrcInventory() {
  const filesOnDisk = fs.readdirSync(SRC_DIR)
    .filter(f => f.endsWith('.gs'))
    .sort();
  const ordered = [...MODULE_ORDER].sort();

  const missing = MODULE_ORDER.filter(f => !filesOnDisk.includes(f));
  const extra = filesOnDisk.filter(f => !ordered.includes(f));

  if (missing.length) {
    throw new Error('Отсутствуют модули из MODULE_ORDER: ' + missing.join(', '));
  }
  if (extra.length) {
    throw new Error('Найдены .gs файлы вне MODULE_ORDER: ' + extra.join(', '));
  }
}

function buildBundle() {
  validateSrcInventory();
  const version = readVersion();
  const header = [
    '/**',
    ' * AI Hub v' + version + ' — объединённая сборка для Google Apps Script (V8)',
    ' *',
    ' * ВНИМАНИЕ:',
    ' * - Этот файл сгенерирован автоматически командой: npm run build',
    ' * - Не храните в нём API-ключи и токены Telegram — используйте Script Properties',
    ' *   или мастер настройки (Setup.html + Dashboard.html).',
    ' * - По умолчанию активен GigaChat, Arena API отключена, календарь только для чтения.',
    ' * - Для мастера настройки и панели управления дополнительно добавьте файлы',
    ' *   src/Setup.html и src/Dashboard.html в проект Apps Script.',
    ' */',
    ''
  ].join('\n');

  const chunks = [header];

  for (const file of MODULE_ORDER) {
    const filePath = path.join(SRC_DIR, file);
    const content = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n').trim();

    // Проверка синтаксиса каждого модуля отдельно
    try {
      new vm.Script(content, { filename: 'src/' + file });
    } catch (err) {
      throw new Error('Синтаксическая ошибка в src/' + file + ': ' + err.message);
    }

    const bar = '='.repeat(68);
    chunks.push(
      '// ' + bar + '\n' +
      '// МОДУЛЬ: src/' + file + '\n' +
      '// ' + bar + '\n\n' +
      content + '\n'
    );
  }

  const bundle = chunks.join('\n');

  // Проверка синтаксиса объединённого файла (общая глобальная область GAS V8)
  try {
    new vm.Script(bundle, { filename: 'dist/AI-Hub.gs' });
  } catch (err) {
    throw new Error('Синтаксическая ошибка в объединённом dist/AI-Hub.gs: ' + err.message);
  }

  return bundle;
}

function validateStaticAssets() {
  // Проверка манифеста appsscript.json
  const manifestPath = path.join(SRC_DIR, 'appsscript.json');
  JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  // Проверка синтаксиса клиентских <script> в Setup.html и Dashboard.html
  for (const htmlFile of ['Setup.html', 'Dashboard.html']) {
    const htmlPath = path.join(SRC_DIR, htmlFile);
    const html = fs.readFileSync(htmlPath, 'utf8');
    const match = html.match(/<script>([\s\S]*?)<\/script>/i);
    if (!match) {
      throw new Error('В src/' + htmlFile + ' отсутствует блок <script>.');
    }
    try {
      new vm.Script(match[1], { filename: 'src/' + htmlFile });
    } catch (err) {
      throw new Error('Синтаксическая ошибка JS в src/' + htmlFile + ': ' + err.message);
    }
    // Запрет внешних скриптов (ключи и панель не должны зависеть от CDN)
    if (/<script[^>]+src=/i.test(html)) {
      throw new Error('В src/' + htmlFile + ' найден внешний <script src=...>, это запрещено.');
    }
  }
}

function main() {
  const checkOnly = process.argv.includes('--check');
  validateStaticAssets();
  const bundle = buildBundle();

  if (checkOnly) {
    if (!fs.existsSync(DIST_FILE)) {
      throw new Error('dist/AI-Hub.gs не найден. Запустите npm run build.');
    }
    const existing = fs.readFileSync(DIST_FILE, 'utf8').replace(/\r\n/g, '\n');
    if (existing !== bundle) {
      throw new Error('dist/AI-Hub.gs устарел. Запустите npm run build.');
    }
    console.log('OK: dist/AI-Hub.gs актуален и синтаксически корректен (' + bundle.length + ' символов).');
    return;
  }

  fs.mkdirSync(DIST_DIR, { recursive: true });
  fs.writeFileSync(DIST_FILE, bundle, 'utf8');
  console.log('Собрано: dist/AI-Hub.gs (' + MODULE_ORDER.length + ' модулей, ' + Buffer.byteLength(bundle, 'utf8') + ' байт).');
}

if (require.main === module) {
  main();
}

module.exports = { MODULE_ORDER, buildBundle };
