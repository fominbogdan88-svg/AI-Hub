/**
 * AI Hub v2.1.0 — Standalone-сборка ОДНИМ ФАЙЛОМ для Google Apps Script (V8)
 *
 * Содержит ВСЕ 37 модулей src/*.gs, а также встроенные src/Setup.html и src/Dashboard.html.
 * Просто вставьте весь этот файл в Code.gs вашего проекта Apps Script (отдельные HTML-файлы
 * создавать не нужно!).
 *
 * Что дополнительно задать в настройках проекта Apps Script (в файл .gs не встраивается):
 * 1. Часовой пояс: Asia/Krasnoyarsk
 * 2. Для переноса отдельных повторений: Службы (+) -> Google Calendar API v3 -> Добавить
 *    (или вставьте содержимое src/appsscript.json в манифест).
 *
 * Секретные ключи (BOT_TOKEN, GIGA_AUTH, ARENA_KEY) вводятся ТОЛЬКО вами через мастер
 * настройки или Script Properties и НИКОГДА не хранятся в этом файле.
 */

const AIHUB_EMBEDDED_HTML = {
  setup: "<!DOCTYPE html>\n<html lang=\"ru\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n  <title>AI Hub — Мастер настройки</title>\n  <style>\n    :root {\n      --bg: #0D1117;\n      --card: #161B22;\n      --card-elevated: #1C2128;\n      --border: #30363D;\n      --text: #E6EDF3;\n      --muted: #8B949E;\n      --blue: #58A6FF;\n      --green: #3FB950;\n      --amber: #D29922;\n      --red: #F85149;\n      --radius: 16px;\n    }\n\n    * { box-sizing: border-box; }\n\n    body {\n      margin: 0;\n      padding: 20px;\n      background: var(--bg);\n      color: var(--text);\n      font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Inter, sans-serif;\n      font-size: 14px;\n      line-height: 1.5;\n    }\n\n    .shell {\n      max-width: 520px;\n      margin: 0 auto;\n    }\n\n    .hero {\n      text-align: center;\n      margin-bottom: 18px;\n    }\n\n    .brand {\n      font-size: 22px;\n      font-weight: 700;\n      letter-spacing: 0.08em;\n      color: var(--text);\n    }\n\n    .brand span { color: var(--blue); }\n\n    .subtitle {\n      color: var(--muted);\n      font-size: 13px;\n      margin-top: 4px;\n    }\n\n    .stepper {\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      gap: 6px;\n      margin: 16px 0 20px;\n    }\n\n    .dot {\n      width: 10px;\n      height: 10px;\n      border-radius: 50%;\n      background: var(--border);\n      transition: background 0.25s, transform 0.25s;\n    }\n\n    .dot.active { background: var(--blue); transform: scale(1.2); }\n    .dot.done { background: var(--green); }\n    .line { width: 32px; height: 2px; background: var(--border); }\n\n    .card {\n      background: var(--card);\n      border: 1px solid var(--border);\n      border-radius: var(--radius);\n      padding: 18px;\n      margin-bottom: 14px;\n      transition: border-color 0.2s;\n    }\n\n    .card:hover { border-color: #484F58; }\n\n    .step-title {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      font-size: 15px;\n      font-weight: 600;\n      margin: 0 0 12px;\n    }\n\n    .badge {\n      font-size: 11px;\n      padding: 3px 8px;\n      border-radius: 999px;\n      background: #21262D;\n      color: var(--muted);\n      font-weight: 500;\n    }\n\n    .badge.ok { background: rgba(63, 185, 80, 0.16); color: var(--green); }\n    .badge.warn { background: rgba(210, 153, 34, 0.16); color: var(--amber); }\n\n    label {\n      display: block;\n      font-size: 12px;\n      color: var(--muted);\n      margin: 10px 0 4px;\n    }\n\n    input[type=\"text\"],\n    input[type=\"password\"],\n    input[type=\"number\"],\n    select {\n      width: 100%;\n      padding: 10px 12px;\n      background: var(--bg);\n      color: var(--text);\n      border: 1px solid var(--border);\n      border-radius: 10px;\n      font-size: 13px;\n      outline: none;\n      transition: border-color 0.2s;\n    }\n\n    input:focus, select:focus { border-color: var(--blue); }\n\n    .row {\n      display: grid;\n      grid-template-columns: 1fr 1fr;\n      gap: 10px;\n    }\n\n    .btn {\n      display: inline-flex;\n      align-items: center;\n      justify-content: center;\n      gap: 6px;\n      width: 100%;\n      margin-top: 10px;\n      padding: 10px 14px;\n      border-radius: 10px;\n      border: 1px solid var(--border);\n      background: var(--card-elevated);\n      color: var(--text);\n      font-size: 13px;\n      font-weight: 600;\n      cursor: pointer;\n      transition: background 0.2s, border-color 0.2s, opacity 0.2s;\n    }\n\n    .btn:hover { border-color: var(--blue); background: #21262D; }\n    .btn:disabled { opacity: 0.55; cursor: not-allowed; }\n\n    .btn-primary {\n      background: linear-gradient(135deg, #238636, #2EA043);\n      border-color: rgba(63, 185, 80, 0.5);\n      color: #FFFFFF;\n      padding: 13px 16px;\n      font-size: 14px;\n    }\n\n    .btn-primary:hover {\n      background: linear-gradient(135deg, #2EA043, #3FB950);\n      border-color: var(--green);\n    }\n\n    .btn-secondary {\n      background: rgba(88, 166, 255, 0.12);\n      border-color: rgba(88, 166, 255, 0.4);\n      color: var(--blue);\n    }\n\n    .status {\n      margin-top: 8px;\n      font-size: 12px;\n      padding: 8px 10px;\n      border-radius: 10px;\n      display: none;\n      white-space: pre-wrap;\n    }\n\n    .status.show { display: block; }\n    .status.ok { background: rgba(63, 185, 80, 0.12); color: var(--green); border: 1px solid rgba(63, 185, 80, 0.3); }\n    .status.err { background: rgba(248, 81, 73, 0.12); color: var(--red); border: 1px solid rgba(248, 81, 73, 0.3); }\n    .status.warn { background: rgba(210, 153, 34, 0.12); color: var(--amber); border: 1px solid rgba(210, 153, 34, 0.3); }\n\n    .check-row {\n      display: flex;\n      align-items: center;\n      gap: 10px;\n      padding: 6px 0;\n      font-size: 13px;\n      cursor: pointer;\n    }\n\n    .check-row input { width: 16px; height: 16px; accent-color: var(--green); }\n\n    .cal-list {\n      margin-top: 8px;\n      padding: 8px 10px;\n      background: var(--bg);\n      border: 1px solid var(--border);\n      border-radius: 10px;\n      max-height: 150px;\n      overflow-y: auto;\n    }\n\n    .hint {\n      font-size: 11px;\n      color: var(--muted);\n      margin-top: 5px;\n    }\n\n    .arena-box {\n      margin-top: 10px;\n      padding-top: 10px;\n      border-top: 1px solid var(--border);\n    }\n\n    .hidden { display: none; }\n\n    .result-code {\n      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\n      background: var(--bg);\n      border: 1px solid var(--border);\n      border-radius: 8px;\n      padding: 8px 10px;\n      margin-top: 8px;\n      color: var(--blue);\n      user-select: all;\n      font-size: 12px;\n      word-break: break-all;\n    }\n\n    .deep-link {\n      display: inline-block;\n      margin-bottom: 6px;\n      color: var(--green);\n      font-weight: 600;\n      text-decoration: underline;\n    }\n\n    @media (max-width: 480px) {\n      .row { grid-template-columns: 1fr; }\n      body { padding: 12px; }\n    }\n  </style>\n</head>\n<body>\n  <div class=\"shell\">\n    <div class=\"hero\">\n      <div class=\"brand\"><span>◈</span> AI HUB</div>\n      <div class=\"subtitle\">Персональный ИИ-ассистент · Мастер настройки</div>\n      <div class=\"stepper\">\n        <div class=\"dot active\" id=\"dot1\"></div><div class=\"line\"></div>\n        <div class=\"dot\" id=\"dot2\"></div><div class=\"line\"></div>\n        <div class=\"dot\" id=\"dot3\"></div><div class=\"line\"></div>\n        <div class=\"dot\" id=\"dot4\"></div>\n      </div>\n    </div>\n\n    <!-- 01. Telegram -->\n    <section class=\"card\">\n      <h2 class=\"step-title\">\n        <span>01. Telegram</span>\n        <span class=\"badge\" id=\"tgBadge\">Не задан</span>\n      </h2>\n      <label for=\"botToken\">Токен Telegram-бота (оставьте пустым, чтобы сохранить текущий)</label>\n      <input type=\"password\" id=\"botToken\" placeholder=\"123456789:AA...\" autocomplete=\"off\">\n      <div class=\"hint\">Секрет хранится только в Script Properties и никогда не возвращается в браузер.</div>\n      <button class=\"btn btn-secondary\" type=\"button\" id=\"btnTestTg\">Проверить Telegram</button>\n      <button class=\"btn\" type=\"button\" id=\"btnBindTg\">Привязать Telegram</button>\n      <div class=\"status\" id=\"tgStatus\"></div>\n      <div class=\"result-code hidden\" id=\"tgLinkBox\"></div>\n    </section>\n\n    <!-- 02. Нейросети -->\n    <section class=\"card\">\n      <h2 class=\"step-title\">\n        <span>02. Нейросети</span>\n        <span class=\"badge ok\">GigaChat по умолчанию</span>\n      </h2>\n\n      <label for=\"gigaAuth\">GigaChat Authorization Key (без префикса Basic)</label>\n      <input type=\"password\" id=\"gigaAuth\" placeholder=\"Опционально для запуска календаря\" autocomplete=\"off\">\n\n      <label for=\"gigaModel\">Модель GigaChat</label>\n      <input type=\"text\" id=\"gigaModel\" value=\"GigaChat\">\n\n      <div class=\"row\">\n        <div>\n          <label for=\"gigaDailyLimit\">Дневной лимит токенов</label>\n          <input type=\"number\" id=\"gigaDailyLimit\" min=\"100\" value=\"3000\">\n        </div>\n        <div>\n          <label for=\"gigaMonthlyLimit\">Месячный лимит токенов</label>\n          <input type=\"number\" id=\"gigaMonthlyLimit\" min=\"100\" value=\"60000\">\n        </div>\n      </div>\n\n      <label for=\"gigaBaseUrl\">URL GigaChat API (официальный)</label>\n      <input type=\"text\" id=\"gigaBaseUrl\" value=\"https://api.giga.chat\">\n      <div class=\"hint\">Legacy gigachat.devices.sberbank.ru отключается после 24.12.2026.</div>\n\n      <button class=\"btn btn-secondary\" type=\"button\" id=\"btnTestGiga\">Проверить GigaChat</button>\n      <div class=\"status\" id=\"gigaStatus\"></div>\n\n      <div class=\"arena-box\">\n        <label class=\"check-row\">\n          <input type=\"checkbox\" id=\"arenaEnabled\">\n          <span>Подключить Arena API (необязательно, может расходовать баланс)</span>\n        </label>\n        <div id=\"arenaFields\" class=\"hidden\">\n          <label for=\"arenaKey\">Arena API Key</label>\n          <input type=\"password\" id=\"arenaKey\" placeholder=\"Оставьте пустым, чтобы не менять\" autocomplete=\"off\">\n\n          <label for=\"arenaUrl\">Официальный Arena API URL</label>\n          <input type=\"text\" id=\"arenaUrl\" value=\"https://api.arena.ai/v1/chat/completions\">\n\n          <div class=\"row\">\n            <div>\n              <label for=\"arenaCodeModel\">Модель (Код)</label>\n              <input type=\"text\" id=\"arenaCodeModel\" value=\"gpt-6.3-astra-medium\">\n            </div>\n            <div>\n              <label for=\"arenaStudyModel\">Модель (Учёба)</label>\n              <input type=\"text\" id=\"arenaStudyModel\" value=\"gpt-6.1-terra-low\">\n            </div>\n          </div>\n\n          <div class=\"row\">\n            <div>\n              <label for=\"arenaChatModel\">Модель (Общение)</label>\n              <input type=\"text\" id=\"arenaChatModel\" value=\"arena-auto\">\n            </div>\n            <div>\n              <label for=\"arenaDailyLimit\">Дневной лимит Arena</label>\n              <input type=\"number\" id=\"arenaDailyLimit\" min=\"100\" value=\"10000\">\n            </div>\n          </div>\n\n          <div class=\"hint\">Проверка использует GET /v1/models (без платной генерации). Автоперехода на Arena нет.</div>\n          <button class=\"btn btn-secondary\" type=\"button\" id=\"btnTestArena\">Проверить Arena API</button>\n          <div class=\"status\" id=\"arenaStatus\"></div>\n        </div>\n      </div>\n    </section>\n\n    <!-- 03. Google Calendar -->\n    <section class=\"card\">\n      <h2 class=\"step-title\">\n        <span>03. Google Calendar</span>\n        <span class=\"badge\" id=\"calBadge\">0 выбрано</span>\n      </h2>\n      <label for=\"timezone\">Часовой пояс</label>\n      <input type=\"text\" id=\"timezone\" value=\"Asia/Krasnoyarsk\">\n      <button class=\"btn btn-secondary\" type=\"button\" id=\"btnConnectCal\">Подключить Google Calendar</button>\n      <button class=\"btn\" type=\"button\" id=\"btnLoadCal\">Загрузить календари</button>\n      <div class=\"status\" id=\"calStatus\"></div>\n      <div class=\"cal-list\" id=\"calList\">\n        <div class=\"hint\">Нажмите «Подключить Google Calendar» (автопоиск: Биология, Русский, Учёба, Химия) или «Загрузить календари» для ручного выбора.</div>\n      </div>\n    </section>\n\n    <!-- 04. Безопасность и хранение -->\n    <section class=\"card\">\n      <h2 class=\"step-title\"><span>04. Безопасность</span></h2>\n      <label class=\"check-row\">\n        <input type=\"checkbox\" id=\"confirmChanges\" checked disabled>\n        <span>Обязательно подтверждать все изменения календаря</span>\n      </label>\n      <label class=\"check-row\">\n        <input type=\"checkbox\" id=\"calendarWrite\">\n        <span>Разрешить изменение календаря (по умолчанию только чтение)</span>\n      </label>\n      <label class=\"check-row\">\n        <input type=\"checkbox\" id=\"historyEnabled\">\n        <span>Сохранять историю переписки в приватной Google Таблице</span>\n      </label>\n      <label class=\"check-row\">\n        <input type=\"checkbox\" id=\"autoRoute\" checked>\n        <span>Автоматическая маршрутизация запросов</span>\n      </label>\n    </section>\n\n    <button class=\"btn btn-primary\" type=\"button\" id=\"btnInstall\">Установить приложение</button>\n    <button class=\"btn\" type=\"button\" id=\"btnDiag\">Запустить диагностику</button>\n    <div class=\"status\" id=\"mainStatus\"></div>\n    <div class=\"result-code hidden\" id=\"linkBox\"></div>\n  </div>\n\n  <script>\n    (function () {\n      var selectedCalIds = [];\n\n      function byId(id) { return document.getElementById(id); }\n\n      function setStatus(id, kind, text) {\n        var el = byId(id);\n        el.className = \"status show \" + kind;\n        el.textContent = text;\n      }\n\n      function setBadge(id, text, kind) {\n        var el = byId(id);\n        el.textContent = text;\n        el.className = \"badge\" + (kind ? \" \" + kind : \"\");\n      }\n\n      function renderCalendars(items) {\n        var box = byId(\"calList\");\n        box.textContent = \"\";\n        if (!items || !items.length) {\n          var empty = document.createElement(\"div\");\n          empty.className = \"hint\";\n          empty.textContent = \"Календари не найдены.\";\n          box.appendChild(empty);\n          return;\n        }\n        items.forEach(function (cal) {\n          var row = document.createElement(\"label\");\n          row.className = \"check-row\";\n          var cb = document.createElement(\"input\");\n          cb.type = \"checkbox\";\n          cb.value = cal.id;\n          cb.checked = cal.selected || (selectedCalIds.length === 0 && cal.recommended);\n          cb.addEventListener(\"change\", updateCalBadge);\n          var span = document.createElement(\"span\");\n          span.textContent = cal.name + (cal.primary ? \" (основной)\" : \"\");\n          row.appendChild(cb);\n          row.appendChild(span);\n          box.appendChild(row);\n        });\n        updateCalBadge();\n      }\n\n      function getCheckedCalendarIds() {\n        var inputs = byId(\"calList\").querySelectorAll(\"input[type='checkbox']\");\n        var ids = [];\n        for (var i = 0; i < inputs.length; i++) {\n          if (inputs[i].checked) ids.push(inputs[i].value);\n        }\n        return ids;\n      }\n\n      function updateCalBadge() {\n        var count = getCheckedCalendarIds().length;\n        setBadge(\"calBadge\", count + \" выбрано\", count > 0 ? \"ok\" : \"\");\n        if (count > 0) byId(\"dot3\").classList.add(\"done\");\n      }\n\n      function renderLinkBox(targetId, info) {\n        var box = byId(targetId);\n        box.textContent = \"\";\n        if (!info || (!info.linkUrl && !info.deepLink && !info.linkCommand)) {\n          box.classList.add(\"hidden\");\n          return;\n        }\n        var url = info.deepLink || info.linkUrl || \"\";\n        if (url && url.indexOf(\"https://t.me/\") === 0) {\n          var a = document.createElement(\"a\");\n          a.className = \"deep-link\";\n          a.href = url;\n          a.target = \"_blank\";\n          a.rel = \"noopener noreferrer\";\n          a.textContent = \"Открыть бота и подтвердить привязку (Deep Link, 15 мин)\";\n          box.appendChild(a);\n          box.appendChild(document.createElement(\"br\"));\n          var urlLine = document.createElement(\"div\");\n          urlLine.textContent = url;\n          box.appendChild(urlLine);\n        }\n        if (info.deepLinkCommand) {\n          var dlCmd = document.createElement(\"div\");\n          dlCmd.className = \"hint\";\n          dlCmd.textContent = \"Команда Deep Link: \" + info.deepLinkCommand;\n          box.appendChild(dlCmd);\n        }\n        if (info.linkCommand) {\n          var fb = document.createElement(\"div\");\n          fb.className = \"hint\";\n          fb.textContent = \"Резервная команда (если Deep Link не открылся): \" + info.linkCommand;\n          box.appendChild(fb);\n        }\n        if (targetId === \"tgLinkBox\") {\n          var checkBtn = document.createElement(\"button\");\n          checkBtn.type = \"button\";\n          checkBtn.className = \"btn\";\n          checkBtn.textContent = \"Проверить статус привязки\";\n          checkBtn.addEventListener(\"click\", function () {\n            checkBtn.disabled = true;\n            google.script.run\n              .withSuccessHandler(function (state) {\n                checkBtn.disabled = false;\n                applyState(state);\n                if (state && state.secretsConfigured && state.secretsConfigured.ownerLinked) {\n                  setStatus(\"tgStatus\", \"ok\", \"✅ Владелец успешно привязан! Доступ открыт только в личном чате.\");\n                  box.classList.add(\"hidden\");\n                } else {\n                  setStatus(\"tgStatus\", \"warn\", \"Пока не привязано. Откройте ссылку выше, нажмите Start и подождите до 1 минуты.\");\n                }\n              })\n              .withFailureHandler(function () {\n                checkBtn.disabled = false;\n              })\n              .setup_getState();\n          });\n          box.appendChild(checkBtn);\n        }\n        box.classList.remove(\"hidden\");\n      }\n\n      function applyState(state) {\n        if (!state) return;\n        byId(\"timezone\").value = state.timezone || \"Asia/Krasnoyarsk\";\n        byId(\"gigaModel\").value = state.gigaModel || \"GigaChat\";\n        byId(\"gigaDailyLimit\").value = state.gigaDailyLimit || 3000;\n        byId(\"gigaMonthlyLimit\").value = state.gigaMonthlyLimit || 60000;\n        byId(\"gigaBaseUrl\").value = state.gigaBaseUrl || \"https://api.giga.chat\";\n        byId(\"arenaEnabled\").checked = Boolean(state.arenaEnabled);\n        byId(\"arenaFields\").classList.toggle(\"hidden\", !state.arenaEnabled);\n        byId(\"arenaUrl\").value = state.arenaUrl || \"https://api.arena.ai/v1/chat/completions\";\n        byId(\"arenaCodeModel\").value = state.arenaCodeModel || \"\";\n        byId(\"arenaStudyModel\").value = state.arenaStudyModel || \"\";\n        byId(\"arenaChatModel\").value = state.arenaChatModel || \"\";\n        byId(\"arenaDailyLimit\").value = state.arenaDailyLimit || 10000;\n        byId(\"confirmChanges\").checked = true;\n        byId(\"calendarWrite\").checked = Boolean(state.calendarWrite);\n        byId(\"historyEnabled\").checked = Boolean(state.historyEnabled);\n        byId(\"autoRoute\").checked = Boolean(state.autoRoute);\n\n        if (state.secretsConfigured && state.secretsConfigured.botToken) {\n          if (state.secretsConfigured.ownerLinked) {\n            setBadge(\"tgBadge\", state.botUsername ? (\"Привязан · @\" + state.botUsername) : \"Привязан\", \"ok\");\n          } else {\n            setBadge(\"tgBadge\", state.botUsername ? (\"@\" + state.botUsername + \" · ждёт привязки\") : \"Сохранён\", \"warn\");\n          }\n          byId(\"dot1\").classList.add(\"done\");\n        }\n        if (state.secretsConfigured && state.secretsConfigured.gigaAuth) {\n          byId(\"dot2\").classList.add(\"done\");\n        }\n        selectedCalIds = (state.calendars || []).map(function (c) { return c.id; });\n        if (selectedCalIds.length) {\n          setBadge(\"calBadge\", selectedCalIds.length + \" выбрано\", \"ok\");\n          byId(\"dot3\").classList.add(\"done\");\n        }\n      }\n\n      byId(\"arenaEnabled\").addEventListener(\"change\", function () {\n        byId(\"arenaFields\").classList.toggle(\"hidden\", !this.checked);\n      });\n\n      byId(\"btnTestTg\").addEventListener(\"click\", function () {\n        var btn = this;\n        btn.disabled = true;\n        setStatus(\"tgStatus\", \"warn\", \"Проверяю Telegram Bot API...\");\n        google.script.run\n          .withSuccessHandler(function (res) {\n            btn.disabled = false;\n            if (res && res.ok) {\n              var msg = \"🟢 Telegram подключён: @\" + res.username;\n              if (res.webhookWarning) msg += \"\\n⚠️ \" + res.webhookWarning;\n              setStatus(\"tgStatus\", res.webhookWarning ? \"warn\" : \"ok\", msg);\n              setBadge(\"tgBadge\", \"@\" + res.username, res.webhookWarning ? \"warn\" : \"ok\");\n              byId(\"dot1\").classList.add(\"done\");\n            } else {\n              setStatus(\"tgStatus\", \"err\", \"❌ \" + (res ? res.error : \"Ошибка проверки.\"));\n            }\n          })\n          .withFailureHandler(function (err) {\n            btn.disabled = false;\n            setStatus(\"tgStatus\", \"err\", \"❌ \" + (err && err.message ? err.message : \"Ошибка вызова.\"));\n          })\n          .setup_testTelegram(byId(\"botToken\").value.trim());\n      });\n\n      byId(\"btnBindTg\").addEventListener(\"click\", function () {\n        var btn = this;\n        btn.disabled = true;\n        setStatus(\"tgStatus\", \"warn\", \"Готовлю одноразовую Deep Link ссылку...\");\n        google.script.run\n          .withSuccessHandler(function (res) {\n            btn.disabled = false;\n            byId(\"botToken\").value = \"\";\n            if (!res || !res.ok) {\n              setStatus(\"tgStatus\", \"err\", \"❌ \" + (res ? res.error : \"Не удалось создать ссылку привязки.\"));\n              return;\n            }\n            if (res.state) applyState(res.state);\n            if (res.alreadyLinked) {\n              setStatus(\"tgStatus\", \"ok\", \"✅ Владелец уже привязан. Посторонние чаты игнорируются.\");\n              byId(\"tgLinkBox\").classList.add(\"hidden\");\n              return;\n            }\n            var msg = \"🔗 Ссылка создана (действует 15 мин, одноразовая).\";\n            if (!res.triggersActive) {\n              msg += \"\\n⚠️ Сначала нажмите «Установить приложение», чтобы бот начал получать сообщения (до 1 мин задержки).\";\n            } else {\n              msg += \" Откройте ссылку ниже и нажмите Start в личном чате.\";\n            }\n            setStatus(\"tgStatus\", res.triggersActive ? \"ok\" : \"warn\", msg);\n            renderLinkBox(\"tgLinkBox\", res);\n          })\n          .withFailureHandler(function (err) {\n            btn.disabled = false;\n            setStatus(\"tgStatus\", \"err\", \"❌ \" + (err && err.message ? err.message : \"Ошибка вызова.\"));\n          })\n          .setup_createTelegramLink(byId(\"botToken\").value.trim() || null);\n      });\n\n      byId(\"btnTestGiga\").addEventListener(\"click\", function () {\n        var btn = this;\n        btn.disabled = true;\n        setStatus(\"gigaStatus\", \"warn\", \"Проверяю GigaChat API...\");\n        google.script.run\n          .withSuccessHandler(function (res) {\n            btn.disabled = false;\n            if (res && res.ok) {\n              var msg = \"🟢 GigaChat подключён. Доступно моделей: \" + (res.models ? res.models.length : 0);\n              if (res.legacyWarning) msg += \"\\n⚠️ \" + res.legacyWarning;\n              setStatus(\"gigaStatus\", res.legacyWarning ? \"warn\" : \"ok\", msg);\n              byId(\"dot2\").classList.add(\"done\");\n            } else {\n              setStatus(\"gigaStatus\", \"err\", \"❌ \" + (res ? res.error : \"Ошибка GigaChat.\"));\n            }\n          })\n          .withFailureHandler(function (err) {\n            btn.disabled = false;\n            setStatus(\"gigaStatus\", \"err\", \"❌ \" + (err && err.message ? err.message : \"Ошибка вызова.\"));\n          })\n          .setup_testGigaChat(byId(\"gigaAuth\").value.trim() || null);\n      });\n\n      byId(\"btnTestArena\").addEventListener(\"click\", function () {\n        var btn = this;\n        btn.disabled = true;\n        setStatus(\"arenaStatus\", \"warn\", \"Проверяю Arena API (GET /v1/models)...\");\n        google.script.run\n          .withSuccessHandler(function (res) {\n            btn.disabled = false;\n            if (res && res.ok) {\n              var msg = \"🔵 Arena API доступна (\" + res.models.length + \" моделей). \" + res.note;\n              if (res.warnings && res.warnings.length) msg += \"\\n⚠️ \" + res.warnings.join(\"\\n⚠️ \");\n              setStatus(\"arenaStatus\", res.warnings && res.warnings.length ? \"warn\" : \"ok\", msg);\n            } else {\n              setStatus(\"arenaStatus\", \"err\", \"❌ \" + (res ? res.error : \"Ошибка Arena API.\"));\n            }\n          })\n          .withFailureHandler(function (err) {\n            btn.disabled = false;\n            setStatus(\"arenaStatus\", \"err\", \"❌ \" + (err && err.message ? err.message : \"Ошибка вызова.\"));\n          })\n          .setup_testArena(byId(\"arenaKey\").value.trim() || null, byId(\"arenaUrl\").value.trim());\n      });\n\n      byId(\"btnConnectCal\").addEventListener(\"click\", function () {\n        var btn = this;\n        btn.disabled = true;\n        setStatus(\"calStatus\", \"warn\", \"Ищу календари Биология, Русский, Учёба, Химия...\");\n        google.script.run\n          .withSuccessHandler(function (res) {\n            btn.disabled = false;\n            if (!res || !res.ok) {\n              setStatus(\"calStatus\", \"err\", \"❌ \" + (res ? res.error : \"Ошибка подключения календарей.\"));\n              return;\n            }\n            if (res.state) applyState(res.state);\n            if (res.available) renderCalendars(res.available);\n            var lines = (res.report || []).map(function (r) {\n              if (r.status === \"found\") return \"✅ \" + r.name + \" — подключён\";\n              if (r.status === \"ambiguous\") return \"⚠️ \" + r.name + \" — найдено несколько (\" + r.count + \"), выберите вручную\";\n              return \"⚪ \" + r.name + \" — не найден\";\n            });\n            setStatus(\n              \"calStatus\",\n              res.selected && res.selected.length ? \"ok\" : \"warn\",\n              lines.join(\"\\n\") || \"Календари не найдены.\"\n            );\n          })\n          .withFailureHandler(function (err) {\n            btn.disabled = false;\n            setStatus(\"calStatus\", \"err\", \"❌ \" + (err && err.message ? err.message : \"Ошибка подключения.\"));\n          })\n          .setup_connectCalendars();\n      });\n\n      byId(\"btnLoadCal\").addEventListener(\"click\", function () {\n        var btn = this;\n        btn.disabled = true;\n        google.script.run\n          .withSuccessHandler(function (list) {\n            btn.disabled = false;\n            renderCalendars(list);\n          })\n          .withFailureHandler(function (err) {\n            btn.disabled = false;\n            setStatus(\"mainStatus\", \"err\", \"Ошибка загрузки календарей: \" + (err && err.message ? err.message : \"\"));\n          })\n          .setup_listCalendars();\n      });\n\n      byId(\"btnInstall\").addEventListener(\"click\", function () {\n        var btn = this;\n        btn.disabled = true;\n        setStatus(\"mainStatus\", \"warn\", \"Сохраняю настройки и устанавливаю триггеры...\");\n        var payload = {\n          botToken: byId(\"botToken\").value.trim(),\n          gigaAuth: byId(\"gigaAuth\").value.trim(),\n          gigaModel: byId(\"gigaModel\").value.trim(),\n          gigaBaseUrl: byId(\"gigaBaseUrl\").value.trim(),\n          gigaDailyLimit: Number(byId(\"gigaDailyLimit\").value),\n          gigaMonthlyLimit: Number(byId(\"gigaMonthlyLimit\").value),\n          arenaEnabled: byId(\"arenaEnabled\").checked,\n          arenaKey: byId(\"arenaKey\").value.trim(),\n          arenaUrl: byId(\"arenaUrl\").value.trim(),\n          arenaCodeModel: byId(\"arenaCodeModel\").value.trim(),\n          arenaStudyModel: byId(\"arenaStudyModel\").value.trim(),\n          arenaChatModel: byId(\"arenaChatModel\").value.trim(),\n          arenaDailyLimit: Number(byId(\"arenaDailyLimit\").value),\n          timezone: byId(\"timezone\").value.trim(),\n          calendarIds: getCheckedCalendarIds(),\n          confirmChanges: byId(\"confirmChanges\").checked,\n          calendarWrite: byId(\"calendarWrite\").checked,\n          historyEnabled: byId(\"historyEnabled\").checked,\n          autoRoute: byId(\"autoRoute\").checked\n        };\n        google.script.run\n          .withSuccessHandler(function (res) {\n            btn.disabled = false;\n            byId(\"botToken\").value = \"\";\n            byId(\"gigaAuth\").value = \"\";\n            byId(\"arenaKey\").value = \"\";\n            if (!res || !res.ok) {\n              setStatus(\"mainStatus\", \"err\", \"❌ \" + (res ? res.error : \"Установка не удалась.\"));\n              return;\n            }\n            byId(\"dot4\").classList.add(\"done\");\n            var msg = \"✅ AI Hub установлен! Бот: @\" + res.install.username +\n              \"\\nКалендари: \" + ((res.install.calendars || []).join(\", \") || \"не выбраны\");\n            setStatus(\"mainStatus\", \"ok\", msg);\n            if (res.install.linkUrl || res.install.linkCommand) {\n              byId(\"tgLinkBox\").classList.add(\"hidden\");\n              renderLinkBox(\"linkBox\", res.install);\n            } else {\n              byId(\"linkBox\").classList.add(\"hidden\");\n            }\n            applyState(res.state);\n          })\n          .withFailureHandler(function (err) {\n            btn.disabled = false;\n            setStatus(\"mainStatus\", \"err\", \"❌ \" + (err && err.message ? err.message : \"Ошибка установки.\"));\n          })\n          .setup_saveAndInstall(payload);\n      });\n\n      byId(\"btnDiag\").addEventListener(\"click\", function () {\n        setStatus(\"mainStatus\", \"warn\", \"Выполняю диагностику...\");\n        google.script.run\n          .withSuccessHandler(function (d) {\n            var lines = [\n              \"Версия: \" + d.version,\n              \"Telegram: \" + (d.telegram.ok ? (\"OK @\" + d.telegram.username) : d.telegram.error),\n              \"GigaChat: \" + (d.gigachat.ok ? \"OK\" : d.gigachat.error),\n              \"Arena API: \" + d.arena.status,\n              \"Календари: \" + d.calendars.count + \" (\" + (d.calendars.names || []).join(\", \") + \")\",\n              \"Calendar API v3: \" + (d.calendars.advancedApi ? \"включён\" : \"выключен\"),\n              \"Триггеры polling: \" + (d.triggersActive ? \"активны\" : \"остановлены\")\n            ];\n            setStatus(\"mainStatus\", \"ok\", lines.join(\"\\n\"));\n          })\n          .withFailureHandler(function (err) {\n            setStatus(\"mainStatus\", \"err\", \"Ошибка диагностики: \" + (err && err.message ? err.message : \"\"));\n          })\n          .setup_diagnostics();\n      });\n\n      google.script.run\n        .withSuccessHandler(applyState)\n        .setup_getState();\n    })();\n  </script>\n</body>\n</html>\n",
  dashboard: "<!DOCTYPE html>\n<html lang=\"ru\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n  <title>AI Hub — Панель управления</title>\n  <style>\n    :root {\n      --bg: #0D1117;\n      --card: #161B22;\n      --border: #30363D;\n      --text: #E6EDF3;\n      --muted: #8B949E;\n      --blue: #58A6FF;\n      --green: #3FB950;\n      --amber: #D29922;\n      --red: #F85149;\n      --radius: 14px;\n    }\n\n    * { box-sizing: border-box; }\n\n    body {\n      margin: 0;\n      padding: 18px;\n      background: var(--bg);\n      color: var(--text);\n      font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Inter, sans-serif;\n      font-size: 13px;\n      line-height: 1.45;\n    }\n\n    .container { max-width: 880px; margin: 0 auto; }\n\n    header {\n      display: flex;\n      justify-content: space-between;\n      align-items: center;\n      flex-wrap: wrap;\n      gap: 10px;\n      margin-bottom: 14px;\n    }\n\n    .title { font-size: 19px; font-weight: 700; letter-spacing: 0.03em; }\n    .title span { color: var(--blue); }\n    .meta { font-size: 12px; color: var(--muted); }\n\n    .tabs {\n      display: flex;\n      gap: 8px;\n      margin-bottom: 14px;\n      flex-wrap: wrap;\n    }\n\n    .tab-btn {\n      padding: 8px 14px;\n      border-radius: 10px;\n      border: 1px solid var(--border);\n      background: var(--card);\n      color: var(--muted);\n      font-size: 13px;\n      font-weight: 600;\n      cursor: pointer;\n    }\n\n    .tab-btn.active {\n      color: var(--text);\n      border-color: var(--blue);\n      background: rgba(88, 166, 255, 0.12);\n    }\n\n    .tab-panel { display: none; }\n    .tab-panel.active { display: block; }\n\n    .grid {\n      display: grid;\n      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n      gap: 12px;\n      margin-bottom: 12px;\n    }\n\n    .grid-2 {\n      display: grid;\n      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));\n      gap: 12px;\n      margin-bottom: 12px;\n    }\n\n    .card {\n      background: var(--card);\n      border: 1px solid var(--border);\n      border-radius: var(--radius);\n      padding: 14px;\n      margin-bottom: 12px;\n    }\n\n    .card h3 {\n      margin: 0 0 10px;\n      font-size: 12px;\n      text-transform: uppercase;\n      letter-spacing: 0.06em;\n      color: var(--muted);\n    }\n\n    .value { font-size: 19px; font-weight: 700; }\n    .sub { font-size: 12px; color: var(--muted); margin-top: 4px; }\n    .ok { color: var(--green); }\n    .warn { color: var(--amber); }\n    .blue { color: var(--blue); }\n    .err { color: var(--red); }\n\n    .bar-bg {\n      height: 6px;\n      background: #21262D;\n      border-radius: 999px;\n      overflow: hidden;\n      margin-top: 8px;\n    }\n    .bar-fill { height: 100%; background: var(--green); border-radius: 999px; }\n    .bar-fill.blue { background: var(--blue); }\n\n    .toggles {\n      display: grid;\n      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\n      gap: 8px;\n    }\n\n    .toggle-row {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      padding: 9px 11px;\n      background: var(--bg);\n      border: 1px solid var(--border);\n      border-radius: 10px;\n      gap: 8px;\n    }\n\n    .field {\n      display: flex;\n      justify-content: space-between;\n      align-items: center;\n      gap: 10px;\n      margin-bottom: 8px;\n    }\n    .field label { color: var(--muted); font-size: 12px; }\n    .field input, .field select {\n      width: 150px;\n      padding: 6px 8px;\n      background: var(--bg);\n      color: var(--text);\n      border: 1px solid var(--border);\n      border-radius: 8px;\n      font-size: 12px;\n    }\n\n    .check-row {\n      display: flex;\n      align-items: center;\n      gap: 8px;\n      margin-bottom: 6px;\n      font-size: 12px;\n    }\n\n    .switch { position: relative; width: 40px; height: 22px; flex-shrink: 0; }\n    .switch input { opacity: 0; width: 0; height: 0; }\n    .slider { position: absolute; inset: 0; background: #30363D; border-radius: 999px; cursor: pointer; }\n    .slider:before {\n      content: \"\"; position: absolute; width: 16px; height: 16px; left: 3px; top: 3px;\n      background: #E6EDF3; border-radius: 50%; transition: transform 0.2s;\n    }\n    .switch input:checked + .slider { background: var(--green); }\n    .switch input:checked + .slider:before { transform: translateX(18px); }\n\n    .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }\n    .btn {\n      padding: 8px 12px;\n      border-radius: 9px;\n      border: 1px solid var(--border);\n      background: #21262D;\n      color: var(--text);\n      font-size: 12px;\n      font-weight: 600;\n      cursor: pointer;\n      text-decoration: none;\n      display: inline-block;\n    }\n    .btn:hover { border-color: var(--blue); }\n    .btn.primary { border-color: var(--green); color: var(--green); }\n    .btn.danger { border-color: rgba(248, 81, 73, 0.4); color: var(--red); }\n\n    .notice {\n      margin-top: 10px;\n      padding: 10px 12px;\n      border-radius: 10px;\n      font-size: 12px;\n      background: rgba(88, 166, 255, 0.1);\n      border: 1px solid rgba(88, 166, 255, 0.3);\n      color: var(--blue);\n      display: none;\n      white-space: pre-wrap;\n    }\n    .notice.show { display: block; }\n\n    .logs { max-height: 180px; overflow-y: auto; font-family: ui-monospace, Menlo, monospace; font-size: 11px; }\n    .log-item { padding: 5px 6px; border-bottom: 1px solid #21262D; display: flex; justify-content: space-between; gap: 8px; }\n\n    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }\n    th, td { padding: 7px 6px; border-bottom: 1px solid #21262D; text-align: left; }\n    th { color: var(--muted); font-weight: 600; }\n    .price-form { display: grid; grid-template-columns: 90px 1fr 70px 70px 70px 65px 100px auto; gap: 6px; margin-top: 8px; }\n    .price-form input, .price-form select {\n      padding: 6px; background: var(--bg); color: var(--text); border: 1px solid var(--border); border-radius: 7px; font-size: 11px;\n    }\n  </style>\n</head>\n<body data-initial-tab=\"overview\">\n  <div class=\"container\">\n    <header>\n      <div>\n        <div class=\"title\"><span>◈</span> AI HUB — Панель управления</div>\n        <div class=\"meta\" id=\"headerMeta\">Загрузка состояния...</div>\n      </div>\n      <button class=\"btn\" type=\"button\" id=\"btnRefresh\">Обновить</button>\n    </header>\n\n    <div class=\"tabs\">\n      <button class=\"tab-btn active\" type=\"button\" data-tab=\"overview\">Обзор</button>\n      <button class=\"tab-btn\" type=\"button\" data-tab=\"finance\">💰 Финансы</button>\n      <button class=\"tab-btn\" type=\"button\" data-tab=\"pricing\">💳 Тарифы и скорость</button>\n      <button class=\"tab-btn\" type=\"button\" data-tab=\"miniapp\">📱 Mini App</button>\n    </div>\n\n    <!-- Вкладка 1: Обзор -->\n    <div class=\"tab-panel active\" id=\"panel-overview\">\n      <div class=\"grid\">\n        <div class=\"card\">\n          <h3>Telegram</h3>\n          <div class=\"value\" id=\"stTg\">—</div>\n          <div class=\"sub\" id=\"stPoll\">—</div>\n        </div>\n        <div class=\"card\">\n          <h3>Активный провайдер</h3>\n          <div class=\"value\" id=\"stProvider\">—</div>\n          <div class=\"sub\" id=\"stModel\">—</div>\n        </div>\n        <div class=\"card\">\n          <h3>Google Календарь</h3>\n          <div class=\"value\" id=\"stCal\">—</div>\n          <div class=\"sub\" id=\"stCalMeta\">—</div>\n        </div>\n      </div>\n\n      <div class=\"grid\">\n        <div class=\"card\">\n          <h3>GigaChat токены</h3>\n          <div class=\"value ok\" id=\"gigaToday\">0</div>\n          <div class=\"sub\" id=\"gigaSub\">Месяц: 0 · Запросов: 0</div>\n          <div class=\"bar-bg\"><div class=\"bar-fill\" id=\"gigaBar\" style=\"width:0%\"></div></div>\n        </div>\n        <div class=\"card\">\n          <h3>Arena API токены</h3>\n          <div class=\"value blue\" id=\"arenaToday\">0</div>\n          <div class=\"sub\" id=\"arenaSub\">Месяц: 0 · Тарифы не заданы</div>\n          <div class=\"bar-bg\"><div class=\"bar-fill blue\" id=\"arenaBar\" style=\"width:0%\"></div></div>\n        </div>\n        <div class=\"card\">\n          <h3>Локально и очередь</h3>\n          <div class=\"value\" id=\"localCount\">0</div>\n          <div class=\"sub\" id=\"queueSub\">В очереди: 0</div>\n        </div>\n      </div>\n\n      <div class=\"card\">\n        <h3>Переключатели</h3>\n        <div class=\"toggles\">\n          <div class=\"toggle-row\">\n            <span>GigaChat (вкл) / Arena API (выкл)</span>\n            <label class=\"switch\"><input type=\"checkbox\" id=\"tgProvider\"><span class=\"slider\"></span></label>\n          </div>\n          <div class=\"toggle-row\">\n            <span>Изменение календаря</span>\n            <label class=\"switch\"><input type=\"checkbox\" id=\"tgCalWrite\"><span class=\"slider\"></span></label>\n          </div>\n          <div class=\"toggle-row\">\n            <span>Подтверждение изменений (обязательно)</span>\n            <label class=\"switch\"><input type=\"checkbox\" id=\"tgConfirm\" checked disabled><span class=\"slider\"></span></label>\n          </div>\n          <div class=\"toggle-row\">\n            <span>Автомаршрутизация</span>\n            <label class=\"switch\"><input type=\"checkbox\" id=\"tgAutoRoute\"><span class=\"slider\"></span></label>\n          </div>\n          <div class=\"toggle-row\">\n            <span>Экономичный режим</span>\n            <label class=\"switch\"><input type=\"checkbox\" id=\"tgEconomy\"><span class=\"slider\"></span></label>\n          </div>\n          <div class=\"toggle-row\">\n            <span>Ежедневное расписание</span>\n            <label class=\"switch\"><input type=\"checkbox\" id=\"tgDigest\"><span class=\"slider\"></span></label>\n          </div>\n          <div class=\"toggle-row\">\n            <span>Сохранять историю в Таблице</span>\n            <label class=\"switch\"><input type=\"checkbox\" id=\"tgHistory\"><span class=\"slider\"></span></label>\n          </div>\n        </div>\n        <div class=\"actions\">\n          <button class=\"btn\" type=\"button\" id=\"btnDiag\">Диагностика</button>\n          <button class=\"btn\" type=\"button\" id=\"btnExport\">Экспорт без секретов</button>\n          <button class=\"btn danger\" type=\"button\" id=\"btnClearHistory\">Очистить историю</button>\n        </div>\n        <div class=\"notice\" id=\"notice\"></div>\n      </div>\n\n      <div class=\"card\">\n        <h3>Последние операции</h3>\n        <div class=\"logs\" id=\"logsBox\"></div>\n      </div>\n    </div>\n\n    <!-- Вкладка 2: Финансы -->\n    <div class=\"tab-panel\" id=\"panel-finance\">\n      <div class=\"grid-2\">\n        <div class=\"card\">\n          <h3>🔵 Arena API (расчётный учёт)</h3>\n          <div class=\"field\"><label>Баланс (ручная синхронизация):</label><input type=\"text\" id=\"finArenaBal\" placeholder=\"например 50\"></div>\n          <div class=\"field\"><label>Валюта:</label><input type=\"text\" id=\"finCurrency\" value=\"USD\"></div>\n          <div class=\"field\"><label>Срок бонуса (опц.):</label><input type=\"text\" id=\"finBonusExp\" placeholder=\"YYYY-MM-DD\"></div>\n          <div class=\"field\"><label>Расход в сутки (лимит):</label><input type=\"text\" id=\"finDailyCap\" placeholder=\"без лимита\"></div>\n          <div class=\"field\"><label>Расход в месяц (лимит):</label><input type=\"text\" id=\"finMonthlyCap\" placeholder=\"без лимита\"></div>\n          <div class=\"field\"><label>Лимит на запрос:</label><input type=\"text\" id=\"finMaxReq\" placeholder=\"без лимита\"></div>\n          <div class=\"field\"><label>Мин. остаток:</label><input type=\"text\" id=\"finMinBal\" placeholder=\"без лимита\"></div>\n          <div class=\"sub\" id=\"finArenaSummary\">Расчётный остаток: —</div>\n          <div class=\"actions\">\n            <button class=\"btn primary\" type=\"button\" id=\"btnSyncArena\">Синхронизировать баланс</button>\n            <a class=\"btn\" href=\"https://platform.arena.ai\" target=\"_blank\" rel=\"noopener noreferrer\">Открыть кабинет Arena</a>\n          </div>\n        </div>\n\n        <div class=\"card\">\n          <h3>🟢 GigaChat</h3>\n          <div class=\"sub\" id=\"finGigaStatus\">Подключение: Не проверено</div>\n          <div class=\"sub\" id=\"finGigaPkg\">Остаток пакетов: —</div>\n          <div class=\"sub\" id=\"finGigaLocal\">Локальный лимит: —</div>\n          <div class=\"actions\">\n            <button class=\"btn\" type=\"button\" id=\"btnCheckGiga\">Проверить подключение</button>\n            <button class=\"btn\" type=\"button\" id=\"btnFetchGigaBal\">Получить баланс</button>\n            <button class=\"btn\" type=\"button\" id=\"btnInitLedger\">Обновить финансовую базу</button>\n          </div>\n        </div>\n      </div>\n\n      <div class=\"card\">\n        <h3>🛡 Безопасность финансов (ключи не отображаются)</h3>\n        <div class=\"check-row\"><input type=\"checkbox\" id=\"chkBlockUnknown\" checked><label for=\"chkBlockUnknown\">Блокировать неизвестные цены (Arena API)</label></div>\n        <div class=\"check-row\"><input type=\"checkbox\" id=\"chkNoAuto\" checked disabled><label for=\"chkNoAuto\">Не переключаться автоматически на Arena API (всегда включено)</label></div>\n        <div class=\"check-row\"><input type=\"checkbox\" id=\"chkNotify\" checked><label for=\"chkNotify\">Уведомлять о расходах</label></div>\n        <div class=\"check-row\"><input type=\"checkbox\" id=\"chkAlert50\" checked><label for=\"chkAlert50\">Предупреждение при 50%</label></div>\n        <div class=\"check-row\"><input type=\"checkbox\" id=\"chkAlert75\" checked><label for=\"chkAlert75\">Предупреждение при 75%</label></div>\n        <div class=\"check-row\"><input type=\"checkbox\" id=\"chkAlert90\" checked><label for=\"chkAlert90\">Предупреждение при 90%</label></div>\n        <div class=\"actions\">\n          <button class=\"btn primary\" type=\"button\" id=\"btnSaveFinance\">СОХРАНИТЬ</button>\n        </div>\n        <div class=\"notice\" id=\"finNotice\"></div>\n      </div>\n    </div>\n\n    <!-- Вкладка 3: Тарифы и скорость -->\n    <div class=\"tab-panel\" id=\"panel-pricing\">\n      <div class=\"card\">\n        <h3>💳 Тарифы моделей (за 1M токенов, без выдуманных цен)</h3>\n        <div class=\"price-form\">\n          <select id=\"prProvider\">\n            <option value=\"arena\">arena</option>\n            <option value=\"gigachat\">gigachat</option>\n          </select>\n          <input type=\"text\" id=\"prModel\" placeholder=\"ID модели\">\n          <input type=\"text\" id=\"prIn\" placeholder=\"Вход\">\n          <input type=\"text\" id=\"prOut\" placeholder=\"Выход\">\n          <input type=\"text\" id=\"prCache\" placeholder=\"Кеш\">\n          <input type=\"text\" id=\"prCur\" value=\"USD\" placeholder=\"Валюта\">\n          <input type=\"text\" id=\"prSrc\" value=\"manual\" placeholder=\"Источник\">\n          <button class=\"btn primary\" type=\"button\" id=\"btnAddPrice\">Сохранить</button>\n        </div>\n        <table>\n          <thead>\n            <tr><th>Провайдер</th><th>Модель</th><th>Вход</th><th>Выход</th><th>Кеш</th><th>Валюта</th><th>Источник</th><th></th></tr>\n          </thead>\n          <tbody id=\"priceRows\"></tbody>\n        </table>\n      </div>\n\n      <div class=\"card\">\n        <h3>⏱ Скорость обработки и задержка polling</h3>\n        <div id=\"speedBox\" class=\"sub\">Загрузка...</div>\n      </div>\n    </div>\n\n    <!-- Вкладка 4: Telegram Mini App -->\n    <div class=\"tab-panel\" id=\"panel-miniapp\">\n      <div class=\"card\">\n        <h3>📱 Настройки Telegram Mini App (v2.0)</h3>\n        <div class=\"check-row\">\n          <input type=\"checkbox\" id=\"maEnabled\">\n          <label for=\"maEnabled\">Включить Mini App (кнопка «🚀 Открыть AI Hub»)</label>\n        </div>\n        <div class=\"field\">\n          <label>Режим:</label>\n          <select id=\"maMode\">\n            <option value=\"keyboard\">keyboard (sendData, без сервера)</option>\n            <option value=\"backend\">backend (Live API с initData)</option>\n          </select>\n        </div>\n        <div class=\"field\">\n          <label>HTTPS URL приложения:</label>\n          <input type=\"text\" id=\"maUrl\" placeholder=\"https://example.pages.dev\" style=\"width: 300px;\">\n        </div>\n        <div class=\"check-row\">\n          <input type=\"checkbox\" id=\"maApprove\">\n          <label for=\"maApprove\">Подтверждаю этот точный HTTPS URL как разрешённый</label>\n        </div>\n        <div class=\"sub\" id=\"maStatusBox\">Состояние: —</div>\n        <div class=\"actions\">\n          <button class=\"btn primary\" type=\"button\" id=\"btnMaSave\">Сохранить Mini App</button>\n          <button class=\"btn\" type=\"button\" id=\"btnMaCheck\">Проверить доступность</button>\n          <button class=\"btn\" type=\"button\" id=\"btnMaSendKb\">Отправить клавиатуру</button>\n          <button class=\"btn danger\" type=\"button\" id=\"btnMaDisable\">Отключить и вернуть обычную</button>\n        </div>\n        <div class=\"notice\" id=\"maNotice\"></div>\n      </div>\n\n      <div class=\"card\">\n        <h3>👛 Два кошелька Arena (ручная синхронизация, без хардкода)</h3>\n        <div class=\"field\">\n          <label>Arena Auto only:</label>\n          <input type=\"text\" id=\"wAutoAmt\" placeholder=\"например 50\">\n        </div>\n        <div class=\"field\">\n          <label>All models:</label>\n          <input type=\"text\" id=\"wAllAmt\" placeholder=\"например 25\">\n        </div>\n        <div class=\"sub\" id=\"wSummary\">Кошельки ещё не синхронизированы.</div>\n        <div class=\"actions\">\n          <button class=\"btn primary\" type=\"button\" id=\"btnSyncWAuto\">Синхронизировать Auto</button>\n          <button class=\"btn primary\" type=\"button\" id=\"btnSyncWAll\">Синхронизировать All models</button>\n        </div>\n      </div>\n    </div>\n  </div>\n\n  <script>\n    (function () {\n      function byId(id) { return document.getElementById(id); }\n\n      function showNotice(id, text) {\n        var el = byId(id);\n        el.textContent = text;\n        el.classList.add(\"show\");\n      }\n\n      function switchTab(tabName) {\n        var btns = document.querySelectorAll(\".tab-btn\");\n        var panels = document.querySelectorAll(\".tab-panel\");\n        btns.forEach(function (b) { b.classList.toggle(\"active\", b.getAttribute(\"data-tab\") === tabName); });\n        panels.forEach(function (p) { p.classList.toggle(\"active\", p.id === \"panel-\" + tabName); });\n      }\n\n      document.querySelectorAll(\".tab-btn\").forEach(function (btn) {\n        btn.addEventListener(\"click\", function () {\n          switchTab(btn.getAttribute(\"data-tab\"));\n        });\n      });\n\n      function renderOverview(state) {\n        if (!state) return;\n        byId(\"headerMeta\").textContent =\n          \"Версия \" + state.version + \" · \" + state.timezone +\n          \" · Триггеры: \" + (state.triggersActive ? \"активны\" : \"остановлены\");\n\n        var tgOk = state.secretsConfigured && state.secretsConfigured.botToken;\n        var ownerOk = state.secretsConfigured && state.secretsConfigured.ownerLinked;\n        byId(\"stTg\").textContent = tgOk ? (ownerOk ? \"Подключён\" : \"Ждёт привязки\") : \"Не настроен\";\n        byId(\"stTg\").className = \"value \" + (tgOk ? (ownerOk ? \"ok\" : \"warn\") : \"err\");\n        byId(\"stPoll\").textContent = \"Последний опрос: \" + (state.lastPollAt ? state.lastPollAt.slice(0, 19).replace(\"T\", \" \") : \"—\");\n\n        var isArena = state.provider === \"arena\";\n        byId(\"stProvider\").textContent = isArena ? \"Arena API\" : \"GigaChat\";\n        byId(\"stProvider\").className = \"value \" + (isArena ? \"blue\" : \"ok\");\n        byId(\"stModel\").textContent = \"Модель: \" + (state.activeModel || \"—\");\n\n        byId(\"stCal\").textContent = state.calendars.length + \" шт.\";\n        byId(\"stCalMeta\").textContent = (state.calendarWrite ? \"Чтение и запись\" : \"Только чтение\") +\n          \" · v3 API: \" + (state.advancedCalendarApi ? \"вкл\" : \"выкл\");\n\n        var g = state.stats.giga;\n        byId(\"gigaToday\").textContent = g.today + \" / \" + g.dailyLimit;\n        byId(\"gigaSub\").textContent = \"Месяц: \" + g.month + \" / \" + g.monthlyLimit + \" · Запросов: \" + g.calls;\n        byId(\"gigaBar\").style.width = Math.min(100, Math.round((g.today / Math.max(1, g.dailyLimit)) * 100)) + \"%\";\n\n        var a = state.stats.arena;\n        byId(\"arenaToday\").textContent = a.today + \" / \" + a.dailyLimit;\n        byId(\"arenaSub\").textContent = \"Месяц: \" + a.month + \" / \" + a.monthlyLimit;\n        byId(\"arenaBar\").style.width = Math.min(100, Math.round((a.today / Math.max(1, a.dailyLimit)) * 100)) + \"%\";\n\n        byId(\"localCount\").textContent = String(state.stats.localCommands || 0);\n        byId(\"queueSub\").textContent = \"В очереди: \" + state.queueCount +\n          \" · Таблица: \" + (state.sheetConnected ? \"подключена\" : \"нет\");\n\n        byId(\"tgProvider\").checked = !isArena;\n        byId(\"tgCalWrite\").checked = Boolean(state.calendarWrite);\n        byId(\"tgConfirm\").checked = true;\n        byId(\"tgAutoRoute\").checked = Boolean(state.autoRoute);\n        byId(\"tgEconomy\").checked = Boolean(state.economyMode);\n        byId(\"tgDigest\").checked = Boolean(state.dailyDigestEnabled);\n        byId(\"tgHistory\").checked = Boolean(state.historyEnabled);\n\n        var logsBox = byId(\"logsBox\");\n        logsBox.textContent = \"\";\n        var logs = state.recentLogs || [];\n        if (!logs.length) {\n          var empty = document.createElement(\"div\");\n          empty.className = \"sub\";\n          empty.textContent = \"Журнал пока пуст.\";\n          logsBox.appendChild(empty);\n        } else {\n          logs.forEach(function (item) {\n            var row = document.createElement(\"div\");\n            row.className = \"log-item\";\n            var left = document.createElement(\"span\");\n            left.textContent = \"[\" + item.type + \"] \" + item.summary;\n            var right = document.createElement(\"span\");\n            right.className = item.status === \"error\" ? \"err\" : \"sub\";\n            right.textContent = (item.at || \"\").slice(11, 19);\n            row.appendChild(left);\n            row.appendChild(right);\n            logsBox.appendChild(row);\n          });\n        }\n      }\n\n      function renderFinance(fin) {\n        if (!fin) return;\n        byId(\"finCurrency\").value = fin.arena.currency || \"USD\";\n        byId(\"finBonusExp\").value = fin.arena.bonusExpiresAt || \"\";\n        byId(\"finDailyCap\").value = fin.arena.dailySpendLimit || \"\";\n        byId(\"finMonthlyCap\").value = fin.arena.monthlySpendLimit || \"\";\n        byId(\"finMaxReq\").value = fin.arena.maxRequestCost || \"\";\n        byId(\"finMinBal\").value = fin.arena.minBalance || \"\";\n        byId(\"finArenaSummary\").textContent =\n          \"Расчётный остаток: \" + (fin.arena.balance !== null ? fin.arena.balanceFormatted : \"не синхронизирован\") +\n          \" · Расходы: \" + fin.arena.knownSpentFormatted +\n          \" · Запросов без цены: \" + fin.arena.unknownCosts +\n          \" · База FinanceTransactions: \" + (fin.arena.initialized ? \"готова\" : \"не инициализирована\");\n\n        byId(\"finGigaStatus\").textContent = \"Ключ GIGA_AUTH: \" + (fin.giga.configured ? \"сохранён\" : \"не указан\") +\n          \" · Scope: \" + (fin.giga.scope || \"—\");\n        byId(\"finGigaLocal\").textContent = \"Локальный лимит: \" + fin.giga.dailyUsed + \" / \" + fin.giga.dailyLimit + \" (день), \" +\n          fin.giga.monthlyUsed + \" / \" + fin.giga.monthlyLimit + \" (месяц)\";\n\n        byId(\"chkBlockUnknown\").checked = Boolean(fin.safety.blockUnknownPricing);\n        byId(\"chkNotify\").checked = Boolean(fin.safety.notifyExpenses);\n        byId(\"chkAlert50\").checked = Boolean(fin.safety.alert50);\n        byId(\"chkAlert75\").checked = Boolean(fin.safety.alert75);\n        byId(\"chkAlert90\").checked = Boolean(fin.safety.alert90);\n\n        var tbody = byId(\"priceRows\");\n        tbody.textContent = \"\";\n        (fin.prices || []).forEach(function (p) {\n          var tr = document.createElement(\"tr\");\n          [p.provider, p.model, String(p.input), String(p.output), p.cachedInput === null ? \"—\" : String(p.cachedInput), p.currency, p.source].forEach(function (val) {\n            var td = document.createElement(\"td\");\n            td.textContent = val;\n            tr.appendChild(td);\n          });\n          var tdDel = document.createElement(\"td\");\n          var btn = document.createElement(\"button\");\n          btn.type = \"button\";\n          btn.className = \"btn danger\";\n          btn.textContent = \"×\";\n          btn.addEventListener(\"click\", function () {\n            google.script.run.withSuccessHandler(function (res) {\n              if (res && res.ok) renderFinance(res.finance);\n            }).dash_deleteModelPrice(p.provider, p.model);\n          });\n          tdDel.appendChild(btn);\n          tr.appendChild(tdDel);\n          tbody.appendChild(tr);\n        });\n\n        var sp = fin.speed;\n        if (!sp || !sp.count) {\n          byId(\"speedBox\").textContent = \"Замеров задержек пока нет.\";\n        } else {\n          byId(\"speedBox\").textContent =\n            \"Замеров: \" + sp.count +\n            \" · Ожидание polling: ср. \" + (sp.pollingDelay.avg / 1000).toFixed(1) + \" с (p95: \" + (sp.pollingDelay.p95 / 1000).toFixed(1) + \" с)\" +\n            \" · Локально: ср. \" + sp.localTotal.avg + \" мс (p95: \" + sp.localTotal.p95 + \" мс)\" +\n            \" · LLM: ср. \" + sp.llmTotal.avg + \" мс\" +\n            \" · Отправка TG: ср. \" + sp.sendDuration.avg + \" мс\" +\n            \" · Ошибок: \" + sp.errors;\n        }\n      }\n\n      function bindToggle(elId, key, mapFn) {\n        byId(elId).addEventListener(\"change\", function () {\n          var val = mapFn ? mapFn(this.checked) : this.checked;\n          google.script.run.withSuccessHandler(function (res) {\n            if (res && res.ok) renderOverview(res.state);\n            else {\n              showNotice(\"notice\", \"⚠️ \" + (res ? res.error : \"Не удалось обновить настройку.\"));\n              loadAll();\n            }\n          }).dash_toggle(key, val);\n        });\n      }\n\n      function renderMiniApp(data) {\n        if (!data) return;\n        var ma = data.miniApp || {};\n        byId(\"maEnabled\").checked = Boolean(ma.enabled);\n        byId(\"maMode\").value = ma.mode === \"backend\" ? \"backend\" : \"keyboard\";\n        byId(\"maUrl\").value = ma.url || \"\";\n        byId(\"maApprove\").checked = Boolean(ma.urlApproved);\n        byId(\"maStatusBox\").textContent =\n          \"Состояние: \" + (ma.enabled ? \"включено\" : \"отключено\") +\n          \" · Режим: \" + (ma.mode || \"keyboard\") +\n          \" · HTTPS валиден: \" + (ma.urlValidHttps ? \"да\" : \"нет\") +\n          \" · URL подтверждён: \" + (ma.urlApproved ? \"да\" : \"нет\");\n\n        var ws = data.wallets || {};\n        var autoText = ws.auto ? (ws.auto.amount + \" \" + ws.auto.currency) : \"—\";\n        var allText = ws.all ? (ws.all.amount + \" \" + ws.all.currency) : \"—\";\n        var totText = ws.total !== null && ws.total !== undefined ? (ws.total + \" \" + ws.currency) : \"—\";\n        byId(\"wSummary\").textContent =\n          \"Arena Auto only: \" + autoText + \" · All models: \" + allText + \" · Сумма: \" + totText;\n      }\n\n      function loadAll() {\n        google.script.run.withSuccessHandler(renderOverview).dash_getState();\n        google.script.run.withSuccessHandler(renderFinance).dash_getFinanceState();\n        google.script.run.withSuccessHandler(renderMiniApp).dash_getMiniAppState();\n      }\n\n      bindToggle(\"tgProvider\", \"provider\", function (c) { return c ? \"giga\" : \"arena\"; });\n      bindToggle(\"tgCalWrite\", \"calendarWrite\");\n      bindToggle(\"tgAutoRoute\", \"autoRoute\");\n      bindToggle(\"tgEconomy\", \"economyMode\");\n      bindToggle(\"tgDigest\", \"dailyDigestEnabled\");\n      bindToggle(\"tgHistory\", \"historyEnabled\");\n\n      byId(\"btnRefresh\").addEventListener(\"click\", loadAll);\n      byId(\"btnDiag\").addEventListener(\"click\", function () {\n        showNotice(\"notice\", \"Проверяю подключения...\");\n        google.script.run.withSuccessHandler(function (d) {\n          showNotice(\"notice\",\n            \"Telegram: \" + (d.telegram.ok ? (\"OK @\" + d.telegram.username) : d.telegram.error) + \"\\n\" +\n            \"GigaChat: \" + (d.gigachat.ok ? \"OK\" : d.gigachat.error) + \"\\n\" +\n            \"Arena API: \" + d.arena.status + \"\\n\" +\n            \"Календарей: \" + d.calendars.count + \" · v3 API: \" + (d.calendars.advancedApi ? \"вкл\" : \"выкл\")\n          );\n        }).dash_diagnostics();\n      });\n      byId(\"btnExport\").addEventListener(\"click\", function () {\n        google.script.run.withSuccessHandler(function (data) {\n          showNotice(\"notice\", JSON.stringify(data, null, 2));\n        }).dash_exportSafe();\n      });\n      byId(\"btnClearHistory\").addEventListener(\"click\", function () {\n        google.script.run.withSuccessHandler(function (res) {\n          if (res && res.ok) {\n            renderOverview(res.state);\n            showNotice(\"notice\", \"История диалогов очищена.\");\n          }\n        }).dash_clearHistory();\n      });\n\n      byId(\"btnSyncArena\").addEventListener(\"click\", function () {\n        var amount = byId(\"finArenaBal\").value.trim();\n        var cur = byId(\"finCurrency\").value.trim() || \"USD\";\n        var exp = byId(\"finBonusExp\").value.trim();\n        if (!amount) {\n          showNotice(\"finNotice\", \"Введите фактический баланс из личного кабинета Arena.\");\n          return;\n        }\n        google.script.run.withSuccessHandler(function (res) {\n          if (res && res.ok) {\n            renderFinance(res.finance);\n            byId(\"finArenaBal\").value = \"\";\n            showNotice(\"finNotice\", \"✅ Баланс Arena синхронизирован вручную (\" + res.result.balance + \" \" + res.result.currency + \").\");\n          } else {\n            showNotice(\"finNotice\", \"⚠️ \" + (res ? res.error : \"Ошибка синхронизации.\"));\n          }\n        }).dash_syncBalance(\"arena\", amount, cur, exp, true);\n      });\n\n      byId(\"btnSaveFinance\").addEventListener(\"click\", function () {\n        google.script.run.withSuccessHandler(function (res) {\n          if (res && res.ok) {\n            renderFinance(res.finance);\n            showNotice(\"finNotice\", \"✅ Финансовые настройки сохранены.\");\n          } else {\n            showNotice(\"finNotice\", \"⚠️ \" + (res ? res.error : \"Ошибка сохранения.\"));\n          }\n        }).dash_saveFinanceSettings({\n          confirmed: true,\n          currency: byId(\"finCurrency\").value.trim(),\n          bonusExpiresAt: byId(\"finBonusExp\").value.trim(),\n          dailySpendLimit: byId(\"finDailyCap\").value.trim(),\n          monthlySpendLimit: byId(\"finMonthlyCap\").value.trim(),\n          maxRequestCost: byId(\"finMaxReq\").value.trim(),\n          minBalance: byId(\"finMinBal\").value.trim(),\n          blockUnknownPricing: byId(\"chkBlockUnknown\").checked,\n          notifyExpenses: byId(\"chkNotify\").checked,\n          alert50: byId(\"chkAlert50\").checked,\n          alert75: byId(\"chkAlert75\").checked,\n          alert90: byId(\"chkAlert90\").checked\n        });\n      });\n\n      byId(\"btnCheckGiga\").addEventListener(\"click\", function () {\n        showNotice(\"finNotice\", \"Проверяю GigaChat (без генерации)...\");\n        google.script.run.withSuccessHandler(function (res) {\n          showNotice(\"finNotice\", res && res.report ? res.report : \"Ошибка диагностики.\");\n        }).dash_checkGiga();\n      });\n\n      byId(\"btnFetchGigaBal\").addEventListener(\"click\", function () {\n        google.script.run.withSuccessHandler(function (res) {\n          if (res && res.ok && res.balance && res.balance.available) {\n            var text = res.balance.packages.map(function (p) { return p.name + \": \" + p.remaining; }).join(\" · \");\n            byId(\"finGigaPkg\").textContent = \"Остаток пакетов: \" + text;\n            showNotice(\"finNotice\", \"✅ Пакеты GigaChat обновлены.\");\n          } else {\n            var reason = res && res.balance ? res.balance.reason : (res && res.error || \"недоступен\");\n            byId(\"finGigaPkg\").textContent = \"Остаток пакетов: недоступен (\" + reason + \")\";\n            showNotice(\"finNotice\", \"⚪ Автоматический баланс недоступен: \" + reason);\n          }\n        }).dash_fetchGigaBalance();\n      });\n\n      byId(\"btnInitLedger\").addEventListener(\"click\", function () {\n        google.script.run.withSuccessHandler(function (res) {\n          if (res && res.ok) {\n            renderFinance(res.finance);\n            showNotice(\"finNotice\", \"✅ Финансовая база FinanceTransactions готова.\");\n          } else {\n            showNotice(\"finNotice\", \"⚠️ \" + (res ? res.error : \"Таблица не привязана.\"));\n          }\n        }).dash_initFinanceLedger();\n      });\n\n      byId(\"btnAddPrice\").addEventListener(\"click\", function () {\n        google.script.run.withSuccessHandler(function (res) {\n          if (res && res.ok) {\n            renderFinance(res.finance);\n            byId(\"prModel\").value = \"\";\n            byId(\"prIn\").value = \"\";\n            byId(\"prOut\").value = \"\";\n            byId(\"prCache\").value = \"\";\n          } else {\n            showNotice(\"finNotice\", \"⚠️ \" + (res ? res.error : \"Ошибка сохранения тарифа.\"));\n          }\n        }).dash_saveModelPrice(\n          byId(\"prProvider\").value,\n          byId(\"prModel\").value.trim(),\n          byId(\"prIn\").value.trim(),\n          byId(\"prOut\").value.trim(),\n          byId(\"prCache\").value.trim(),\n          byId(\"prCur\").value.trim() || \"USD\",\n          byId(\"prSrc\").value.trim() || \"manual\"\n        );\n      });\n\n      byId(\"btnMaSave\").addEventListener(\"click\", function () {\n        google.script.run.withSuccessHandler(function (res) {\n          if (res && res.ok) {\n            renderMiniApp({ miniApp: res.miniApp, wallets: null });\n            loadAll();\n            showNotice(\"maNotice\", \"✅ Настройки Mini App сохранены.\");\n          } else {\n            showNotice(\"maNotice\", \"⚠️ \" + (res ? res.error : \"Ошибка сохранения Mini App.\"));\n          }\n        }).dash_saveMiniAppSettings({\n          enabled: byId(\"maEnabled\").checked,\n          mode: byId(\"maMode\").value,\n          url: byId(\"maUrl\").value.trim(),\n          approveUrl: byId(\"maApprove\").checked\n        });\n      });\n\n      byId(\"btnMaCheck\").addEventListener(\"click\", function () {\n        showNotice(\"maNotice\", \"Проверяю доступность HTTPS URL...\");\n        google.script.run.withSuccessHandler(function (res) {\n          if (res && res.ok) {\n            showNotice(\"maNotice\", \"✅ URL доступен (HTTP \" + res.status + \").\");\n          } else {\n            showNotice(\"maNotice\", \"⚠️ \" + (res && res.error ? res.error : (\"HTTP \" + (res && res.status || \"?\"))));\n          }\n        }).dash_checkMiniAppUrl(byId(\"maUrl\").value.trim());\n      });\n\n      byId(\"btnMaSendKb\").addEventListener(\"click\", function () {\n        google.script.run.withSuccessHandler(function (res) {\n          showNotice(\"maNotice\", res && res.ok ? \"✅ Клавиатура отправлена в Telegram.\" : (\"⚠️ \" + (res ? res.error : \"Ошибка\")));\n        }).dash_sendMiniAppKeyboard();\n      });\n\n      byId(\"btnMaDisable\").addEventListener(\"click\", function () {\n        google.script.run.withSuccessHandler(function (res) {\n          if (res && res.ok) {\n            renderMiniApp({ miniApp: res.miniApp, wallets: null });\n            loadAll();\n            showNotice(\"maNotice\", \"✅ Mini App отключено, обычная клавиатура восстановлена.\");\n          }\n        }).dash_disableMiniApp();\n      });\n\n      byId(\"btnSyncWAuto\").addEventListener(\"click\", function () {\n        var amt = byId(\"wAutoAmt\").value.trim();\n        if (!amt) { showNotice(\"maNotice\", \"Введите остаток Arena Auto only.\"); return; }\n        google.script.run.withSuccessHandler(function (res) {\n          if (res && res.ok) {\n            byId(\"wAutoAmt\").value = \"\";\n            loadAll();\n            showNotice(\"maNotice\", \"✅ Кошелёк Arena Auto синхронизирован.\");\n          } else {\n            showNotice(\"maNotice\", \"⚠️ \" + (res ? res.error : \"Ошибка\"));\n          }\n        }).dash_syncArenaWallet(\"auto\", amt, \"USD\", true);\n      });\n\n      byId(\"btnSyncWAll\").addEventListener(\"click\", function () {\n        var amt = byId(\"wAllAmt\").value.trim();\n        if (!amt) { showNotice(\"maNotice\", \"Введите остаток All models.\"); return; }\n        google.script.run.withSuccessHandler(function (res) {\n          if (res && res.ok) {\n            byId(\"wAllAmt\").value = \"\";\n            loadAll();\n            showNotice(\"maNotice\", \"✅ Кошелёк All models синхронизирован.\");\n          } else {\n            showNotice(\"maNotice\", \"⚠️ \" + (res ? res.error : \"Ошибка\"));\n          }\n        }).dash_syncArenaWallet(\"all\", amt, \"USD\", true);\n      });\n\n      var initTab = document.body.getAttribute(\"data-initial-tab\") || \"overview\";\n      switchTab(initTab);\n      loadAll();\n    })();\n  </script>\n</body>\n</html>\n"
};

/**
 * AI Hub v2.1.0 — объединённая сборка для Google Apps Script (V8)
 *
 * ВНИМАНИЕ:
 * - Этот файл сгенерирован автоматически командой: npm run build
 * - Не храните в нём API-ключи и токены Telegram — используйте Script Properties
 *   или мастер настройки (Setup.html + Dashboard.html).
 * - По умолчанию активен GigaChat, Arena API отключена, календарь только для чтения.
 * - Для мастера настройки и панели управления дополнительно добавьте файлы
 *   src/Setup.html и src/Dashboard.html в проект Apps Script.
 */

// ====================================================================
// МОДУЛЬ: src/Config.gs
// ====================================================================

/**
 * AI Hub — конфигурация, константы и работа со Script Properties.
 * Все секретные значения хранятся исключительно в Script Properties
 * и никогда не экспортируются в браузер, Google Таблицу или логи.
 */

const AIHUB_APP = {
  NAME: "AI Hub",
  VERSION: "2.1.0",
  DEFAULT_TZ: "Asia/Krasnoyarsk",
  OWNER_BINDING: "deep_link",

  DEFAULT_CALENDARS: [
    "Биология",
    "Русский",
    "Учёба",
    "Химия"
  ],

  OPTIONAL_CALENDARS: [
    "PROGEMS88"
  ],

  CALENDAR_ICONS: {
    "Биология": "🟢",
    "Русский": "🟠",
    "Химия": "🟣",
    "Учёба": "⚪",
    "PROGEMS88": "🔵",
    "Дни рождения": "🎂"
  },

  PROTECTED_KEYWORDS: [
    "тренировк",
    "подготовка ко сну",
    "подготовк ко сну",
    "сон"
  ],

  GIGA: {
    OAUTH_URL: "https://ngw.devices.sberbank.ru:9443/api/v2/oauth",
    DEFAULT_BASE_URL: "https://api.giga.chat",
    LEGACY_BASE_URL: "https://gigachat.devices.sberbank.ru/api",
    DEFAULT_SCOPE: "GIGACHAT_API_PERS",
    DEFAULT_MODEL: "GigaChat",
    DEFAULT_DAILY_LIMIT: 3000,
    DEFAULT_MONTHLY_LIMIT: 60000,
    LEGACY_SHUTDOWN_DATE: "2026-12-25"
  },

  // Подготовка v2.2.0 Cloud Bridge (все флаги безопасны и выключены по умолчанию!)
  CLOUD_BRIDGE_DEFAULTS: {
    GIGA_TRANSPORT: "direct",
    GIGA_ROUTING_MODE: "auto",
    GIGA_RELAY_ENABLED: "false",
    GIGA_RELAY_URL: "",
    GIGA_RELAY_SECRET: "",
    GIGA_MAX_CONCURRENT_REQUESTS: "1",
    GIGA_PACKAGES_ENABLED: "false",
    GIGA_FREEMIUM_PROFILE_ENABLED: "false",
    GIGA_AUTOMATIC_ARENA_FALLBACK: "false",
    GIGA_MODEL_DISCOVERY_ENABLED: "true",
    GIGA_BALANCE_CACHE_SECONDS: "300",
    GIGA_TLS_ERROR_CACHE_SECONDS: "600",
    TELEGRAM_TRANSPORT: "polling",
    CLOUD_DIAGNOSTICS_ENABLED: "false"
  },

  ARENA: {
    DEFAULT_URL: "https://api.arena.ai/v1/chat/completions",
    DEFAULT_BASE_URL: "https://api.arena.ai/v1",
    DEFAULT_DAILY_LIMIT: 10000,
    DEFAULT_MONTHLY_LIMIT: 200000,
    SUGGESTED_CODE_MODEL: "gpt-6.3-astra-medium",
    SUGGESTED_STUDY_MODEL: "gpt-6.1-terra-low",
    SUGGESTED_CHAT_MODEL: "arena-auto"
  },

  OUTPUT_LIMITS: {
    chat: 450,
    study: 1200,
    code: 2000,
    router: 120,
    planner: 600
  },

  ECONOMY_OUTPUT_LIMITS: {
    chat: 250,
    study: 700,
    code: 1200,
    router: 90,
    planner: 400
  },

  TIMING: {
    LINK_TTL_MS: 15 * 60 * 1000,
    PENDING_TTL_MS: 10 * 60 * 1000,
    POLL_BUDGET_MS: 45 * 1000,
    QUEUE_BUDGET_MS: 90 * 1000,
    DEFAULT_RETENTION_DAYS: 30,
    MAX_MESSAGE_LENGTH: 3500,
    TELEGRAM_CHUNK_SIZE: 3900,
    LONG_CODE_THRESHOLD: 2400
  },

  PROMPTS: {
    chat:
      "Ты персональный помощник AI Hub. Отвечай по-русски, кратко и по делу. " +
      "Никогда не утверждай, что изменил календарь, запустил код или выполнил внешнее действие.",

    study:
      "Ты преподаватель и репетитор. Помогай с домашними заданиями по математике, физике, " +
      "химии, биологии, русскому языку и другим предметам. Отвечай по-русски: показывай формулы, " +
      "пошаговое решение, краткую проверку и итоговый ответ.",

    code:
      "Ты senior-программист. Пиши чистый рабочий код и краткую инструкцию по запуску. " +
      "Отвечай по-русски. Не утверждай, что код уже запущен или протестирован на компьютере пользователя.",

    router:
      "Классифицируй сообщение пользователя и верни ТОЛЬКО JSON без пояснений: " +
      '{"category":"calendar|code|study|chat|continue|forward|unknown","confidence":0.0}. ' +
      "Выбирай calendar для расписания и событий, code для программирования, " +
      "study для учёбы и домашки, chat для обычного общения.",

    calendarPlanner:
      "Ты планировщик Google Календаря. Верни ТОЛЬКО валидный JSON вида: " +
      '{"actions":[{"action":"move|create|update|delete|list","calendar":"Биология|Русский|Химия|Учёба|PROGEMS88",' +
      '"query":"подстрока названия","sourceDate":"YYYY-MM-DD","targetDate":"YYYY-MM-DD",' +
      '"startTime":"HH:MM","endTime":"HH:MM","durationMinutes":60,"title":"название",' +
      '"keepDuration":true,"scope":"single|series","overrideProtected":false}],"summary":"краткий план"} ' +
      "Правила: не трогай тренировки и подготовку ко сну без явного указания пользователя; " +
      "не меняй всю серию без явного указания; сохраняй продолжительность при переносе; " +
      "не выдумывай ID событий."
  },

  SECRET_KEYS: [
    "BRIDGE_SECRET", "WEBHOOK_SECRET",
    "BOT_TOKEN",
    "GIGA_AUTH",
    "ARENA_KEY",
    "LINK_CODE"
  ]
};

const AIHubConfig = {
  props() {
    return PropertiesService.getScriptProperties();
  },

  cache() {
    return CacheService.getScriptCache();
  },

  get(key, fallback = "") {
    const value = this.props().getProperty(key);
    return value === null || value === "" ? fallback : value;
  },

  set(key, value) {
    this.props().setProperty(key, String(value));
  },

  setMany(map) {
    const clean = {};
    Object.keys(map).forEach(k => {
      if (map[k] !== undefined && map[k] !== null) {
        clean[k] = String(map[k]);
      }
    });
    if (Object.keys(clean).length) {
      this.props().setProperties(clean, false);
    }
  },

  del(key) {
    this.props().deleteProperty(key);
  },

  getBool(key, fallback = false) {
    const raw = this.props().getProperty(key);
    if (raw === null || raw === "") return Boolean(fallback);
    return String(raw).toLowerCase() === "true";
  },

  getNum(key, fallback = 0) {
    const raw = this.props().getProperty(key);
    if (raw === null || raw === "") return Number(fallback);
    const n = Number(raw);
    return Number.isFinite(n) ? n : Number(fallback);
  },

  getJson(key, fallback = null) {
    const raw = this.get(key, "");
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  },

  setJson(key, value) {
    this.set(key, JSON.stringify(value));
  },

  inc(key, amount = 1) {
    const next = this.getNum(key, 0) + Number(amount);
    this.set(key, next);
    return next;
  },

  timezone() {
    return this.get("TIMEZONE", AIHUB_APP.DEFAULT_TZ);
  },

  provider() {
    const p = this.get("PROVIDER", "giga");
    return p === "arena" ? "arena" : "giga";
  },

  providerLabel(p) {
    const cur = p || this.provider();
    return cur === "arena" ? "🔵 Arena API" : "🟢 GigaChat";
  },

  mode() {
    const m = this.get("MODE", "auto");
    const allowed = ["auto", "calendar", "code", "study", "chat"];
    return allowed.indexOf(m) >= 0 ? m : "auto";
  },

  economyMode() {
    return this.getBool("ECONOMY_MODE", false);
  },

  calendarWriteEnabled() {
    if (AIHubTelegram.capture) return false;
    return this.getBool("CALENDAR_WRITE", false);
  },

  confirmChanges() {
    return this.getBool("CONFIRM_CHANGES", true);
  },

  autoRouteEnabled() {
    return this.getBool("AUTO_ROUTE", true);
  },

  historyEnabled() {
    return this.getBool("HISTORY_ENABLED", false);
  },

  dailyDigestEnabled() {
    return this.getBool("DAILY_DIGEST_ENABLED", false);
  },

  retentionDays() {
    const days = this.getNum("HISTORY_RETENTION_DAYS", AIHUB_APP.TIMING.DEFAULT_RETENTION_DAYS);
    return Math.max(1, Math.min(365, Math.floor(days)));
  },

  outputLimit(category) {
    const table = this.economyMode()
      ? AIHUB_APP.ECONOMY_OUTPUT_LIMITS
      : AIHUB_APP.OUTPUT_LIMITS;
    return table[category] || table.chat;
  },

  protectedKeywords() {
    const custom = this.getJson("PROTECTED_KEYWORDS", null);
    if (Array.isArray(custom) && custom.length) {
      return custom.map(x => String(x)).filter(Boolean);
    }
    return AIHUB_APP.PROTECTED_KEYWORDS.slice();
  },

  hasSecret(key) {
    return Boolean(this.get(key, "").trim());
  },

  /**
   * Экспорт конфигурации БЕЗ каких-либо секретов и персональной истории.
   */
  exportSafe() {
    return {
      app: AIHUB_APP.NAME,
      version: AIHUB_APP.VERSION,
      exportedAt: new Date().toISOString(),
      timezone: this.timezone(),
      ownerBinding: AIHUB_APP.OWNER_BINDING,
      provider: this.provider(),
      mode: this.mode(),
      autoRoute: this.autoRouteEnabled(),
      economyMode: this.economyMode(),
      calendarWrite: this.calendarWriteEnabled(),
      confirmChanges: this.confirmChanges(),
      historyEnabled: this.historyEnabled(),
      historyRetentionDays: this.retentionDays(),
      dailyDigestEnabled: this.dailyDigestEnabled(),
      dailyDigestHour: this.getNum("DAILY_DIGEST_HOUR", 8),
      gigaBaseUrl: this.get("GIGA_BASE_URL", AIHUB_APP.GIGA.DEFAULT_BASE_URL),
      gigaScope: this.get("GIGA_SCOPE", AIHUB_APP.GIGA.DEFAULT_SCOPE),
      gigaModel: this.get("GIGA_MODEL", AIHUB_APP.GIGA.DEFAULT_MODEL),
      gigaDailyLimit: this.getNum("GIGA_DAILY_LIMIT", AIHUB_APP.GIGA.DEFAULT_DAILY_LIMIT),
      gigaMonthlyLimit: this.getNum("GIGA_MONTHLY_LIMIT", AIHUB_APP.GIGA.DEFAULT_MONTHLY_LIMIT),
      arenaEnabled: this.getBool("ARENA_ENABLED", false),
      arenaUrl: this.get("ARENA_URL", AIHUB_APP.ARENA.DEFAULT_URL),
      arenaCodeModel: this.get("ARENA_CODE_MODEL", ""),
      arenaStudyModel: this.get("ARENA_STUDY_MODEL", ""),
      arenaChatModel: this.get("ARENA_CHAT_MODEL", ""),
      arenaTokenParam: this.get("ARENA_TOKEN_PARAM", "max_tokens"),
      arenaDailyLimit: this.getNum("ARENA_DAILY_LIMIT", AIHUB_APP.ARENA.DEFAULT_DAILY_LIMIT),
      arenaMonthlyLimit: this.getNum("ARENA_MONTHLY_LIMIT", AIHUB_APP.ARENA.DEFAULT_MONTHLY_LIMIT),
      arenaInputPricePer1M: this.get("ARENA_INPUT_PRICE_PER_1M", ""),
      arenaOutputPricePer1M: this.get("ARENA_OUTPUT_PRICE_PER_1M", ""),
      financeBlockUnknownPricing: this.getBool("BLOCK_UNKNOWN_PRICING", true),
      financeNotifyExpenses: this.getBool("NOTIFY_EXPENSES", true),
      financeDailySpendLimit: this.get("ARENA_DAILY_SPEND_LIMIT", ""),
      financeMonthlySpendLimit: this.get("ARENA_MONTHLY_SPEND_LIMIT", ""),
      financeMaxRequestCost: this.get("ARENA_MAX_REQUEST_COST", ""),
      financeMinBalance: this.get("ARENA_MIN_BALANCE", ""),
      miniAppEnabled: this.getBool("MINI_APP_ENABLED", false),
      miniAppMode: this.get("MINI_APP_MODE", "keyboard"),
      selectedCalendars: (this.getJson("CALENDARS", []) || []).map(c => ({
        name: c.name
      })),
      secretsConfigured: {
        botToken: this.hasSecret("BOT_TOKEN"),
        gigaAuth: this.hasSecret("GIGA_AUTH"),
        arenaKey: this.hasSecret("ARENA_KEY"),
        ownerLinked: this.hasSecret("OWNER_ID")
      }
    };
  },

  /**
   * Полный сброс пользовательских настроек и секретов (используется только по явному запросу).
   */
  resetAll(keepSecrets = false) {
    const all = this.props().getProperties();
    Object.keys(all).forEach(key => {
      if (keepSecrets && AIHUB_APP.SECRET_KEYS.indexOf(key) >= 0) return;
      this.props().deleteProperty(key);
    });
    const c = this.cache();
    c.removeAll(["GIGA_ACCESS", "GIGA_ACCESS_FP", "ARENA_MODELS_CACHE", "TG_SEEN_UPDATES"]);
  }
};

// ====================================================================
// МОДУЛЬ: src/CloudSafety.gs
// ====================================================================

/**
 * AI Hub v2.2.0-rc2 — Cloud Safety Engine
 *
 * Локальный защитный контур исходящих обращений Google Apps Script → Cloud.
 * ВАЖНО: не является ограничителем биллинга Yandex Cloud или другой платформы.
 *
 * Гарантии:
 * - По умолчанию все облачные запросы ЗАПРЕЩЕНЫ (enabled: false).
 * - Консервативные лимиты: 100/день, 2000/месяц.
 * - Нет хардкода персональных дат гранта — allowedUntil задаётся владельцем.
 * - Идемпотентность по operationId (reserveRequest) и configId (updateLimits).
 * - Без вложенных LockService-блокировок.
 * - Подтверждаемое восстановление после аварийной остановки (enabled остаётся false).
 * - Повреждённое хранилище переводит систему в безопасный отказ (fail-closed).
 */

var AIHubCloudSafety = (function () {
  'use strict';

  var STORAGE_KEY = 'AIHUB_CLOUD_SAFETY_V22';
  var MAX_SEEN_OPS = 200;
  var MAX_CONFIG_IDS = 100;
  var MAX_DAILY_LIMIT = 10000;
  var MAX_MONTHLY_LIMIT = 100000;
  var COOLDOWN_MS = 10 * 60 * 1000;

  function properties() {
    return PropertiesService.getScriptProperties();
  }

  function timezone() {
    return (typeof AIHubConfig !== 'undefined' && AIHubConfig.timezone)
      ? AIHubConfig.timezone()
      : 'Asia/Krasnoyarsk';
  }

  function dateKey(now) {
    return Utilities.formatDate(now || new Date(), timezone(), 'yyyy-MM-dd');
  }

  function monthKey(now) {
    return Utilities.formatDate(now || new Date(), timezone(), 'yyyy-MM');
  }

  function parseAllowedUntil(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    var raw = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      var d = new Date(raw + 'T23:59:59+07:00');
      if (isNaN(d.getTime())) return null;
      return { ymd: raw, iso: d.toISOString(), ms: d.getTime() };
    }
    var ms = Date.parse(raw);
    if (!Number.isFinite(ms)) return null;
    return { ymd: Utilities.formatDate(new Date(ms), timezone(), 'yyyy-MM-dd'), iso: new Date(ms).toISOString(), ms: ms };
  }

  function newState(now) {
    var ts = now || new Date();
    return {
      version: 1,
      enabled: false,
      emergencyStop: false,
      allowedUntil: null,
      dailyLimit: 100,
      monthlyLimit: 2000,
      dailyRequests: 0,
      monthlyRequests: 0,
      day: dateKey(ts),
      month: monthKey(ts),
      consecutiveErrors: 0,
      cooldownUntil: null,
      lastRequestAt: null,
      lastError: null,
      seenOperationIds: [],
      appliedConfigIds: [],
      financialSource: 'manual_unknown',
      updatedAt: ts.toISOString()
    };
  }

  // Внутренние хелперы НИКОГДА не захватывают LockService (нет вложенных блокировок).
  function _read(now) {
    var raw = properties().getProperty(STORAGE_KEY);
    if (!raw) return newState(now);
    var state;
    try {
      state = JSON.parse(raw);
    } catch (error) {
      throw new Error('CLOUD_SAFETY_STORAGE_INVALID');
    }
    if (
      !state ||
      typeof state.enabled !== 'boolean' ||
      typeof state.emergencyStop !== 'boolean' ||
      !Number.isSafeInteger(state.dailyLimit) ||
      !Number.isSafeInteger(state.monthlyLimit) ||
      !Number.isSafeInteger(state.dailyRequests) ||
      !Number.isSafeInteger(state.monthlyRequests) ||
      !Number.isSafeInteger(state.consecutiveErrors) ||
      state.dailyLimit < 0 ||
      state.monthlyLimit < 0 ||
      state.dailyRequests < 0 ||
      state.monthlyRequests < 0 ||
      state.consecutiveErrors < 0
    ) {
      throw new Error('CLOUD_SAFETY_STATE_INVALID');
    }
    if (!Array.isArray(state.seenOperationIds)) state.seenOperationIds = [];
    if (!Array.isArray(state.appliedConfigIds)) state.appliedConfigIds = [];
    return state;
  }

  function _save(state, now) {
    state.updatedAt = (now || new Date()).toISOString();
    properties().setProperty(STORAGE_KEY, JSON.stringify(state));
  }

  function _rotateCounters(state, now) {
    var ts = now || new Date();
    var day = dateKey(ts);
    var month = monthKey(ts);
    if (state.day !== day) {
      state.day = day;
      state.dailyRequests = 0;
    }
    if (state.month !== month) {
      state.month = month;
      state.monthlyRequests = 0;
    }
    return state;
  }

  function _evaluate(state, now) {
    var ts = now || new Date();
    if (state.emergencyStop) {
      return { allowed: false, code: 'CLOUD_EMERGENCY_STOP' };
    }
    if (!state.enabled) {
      return { allowed: false, code: 'CLOUD_DISABLED' };
    }
    var relayOn = typeof AIHubConfig !== 'undefined' && AIHubConfig.get('GIGA_RELAY_ENABLED', 'false') === 'true';
    var relayUrl = typeof AIHubConfig !== 'undefined' ? String(AIHubConfig.get('GIGA_RELAY_URL', '') || '').trim() : '';
    var relaySecret = typeof AIHubConfig !== 'undefined' ? String(AIHubConfig.get('GIGA_RELAY_SECRET', '') || '').trim() : '';
    if (!relayOn || !/^https:\/\/[A-Za-z0-9.-]+(?::\d{1,5})?(?:\/[A-Za-z0-9._~/-]*)?$/.test(relayUrl) || relayUrl.indexOf('..') >= 0 || !relaySecret) {
      return { allowed: false, code: 'CLOUD_RELAY_NOT_CONFIGURED' };
    }
    if (!state.allowedUntil || !Number.isFinite(Date.parse(state.allowedUntil))) {
      return { allowed: false, code: 'CLOUD_APPROVAL_REQUIRED' };
    }
    if (ts.getTime() >= Date.parse(state.allowedUntil)) {
      return { allowed: false, code: 'CLOUD_APPROVAL_EXPIRED' };
    }
    if (state.cooldownUntil) {
      var cdMs = Date.parse(state.cooldownUntil);
      if (!Number.isFinite(cdMs) || ts.getTime() < cdMs) {
        return { allowed: false, code: 'CLOUD_COOLDOWN' };
      }
    }
    if (state.dailyRequests >= state.dailyLimit) {
      return { allowed: false, code: 'CLOUD_DAILY_LIMIT' };
    }
    if (state.monthlyRequests >= state.monthlyLimit) {
      return { allowed: false, code: 'CLOUD_MONTHLY_LIMIT' };
    }
    return { allowed: true, code: 'OK' };
  }

  function _safeReadForStatus(now) {
    try {
      var state = _rotateCounters(_read(now), now);
      return { ok: true, state: state, check: _evaluate(state, now) };
    } catch (e) {
      return { ok: false, error: e.message || 'CLOUD_SAFETY_STORAGE_INVALID' };
    }
  }

  function reserveRequest(operationId, now) {
    if (typeof operationId !== 'string' || !operationId.trim() || operationId.length > 128) {
      return { allowed: false, code: 'INVALID_OPERATION_ID' };
    }
    var opId = operationId.trim();
    var lock = LockService.getScriptLock();
    if (!lock.tryLock(3000)) {
      return { allowed: false, code: 'CLOUD_LOCK_BUSY' };
    }
    try {
      var ts = now || new Date();
      var state;
      try {
        state = _rotateCounters(_read(ts), ts);
      } catch (e) {
        return { allowed: false, code: 'CLOUD_SAFETY_STORAGE_INVALID' };
      }
      if (state.seenOperationIds.indexOf(opId) >= 0) {
        return { allowed: false, code: 'DUPLICATE_OPERATION' };
      }
      var check = _evaluate(state, ts);
      if (!check.allowed) {
        return check;
      }
      state.dailyRequests += 1;
      state.monthlyRequests += 1;
      state.lastRequestAt = ts.toISOString();
      state.seenOperationIds.push(opId);
      if (state.seenOperationIds.length > MAX_SEEN_OPS) {
        state.seenOperationIds = state.seenOperationIds.slice(-MAX_SEEN_OPS);
      }
      _save(state, ts);
      return {
        allowed: true,
        code: 'RESERVED',
        operationId: opId,
        remainingToday: Math.max(0, state.dailyLimit - state.dailyRequests),
        remainingMonth: Math.max(0, state.monthlyLimit - state.monthlyRequests)
      };
    } finally {
      lock.releaseLock();
    }
  }

  function reportResult(success, errorCode, now) {
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var ts = now || new Date();
      var state = _read(ts);
      if (success === true) {
        state.consecutiveErrors = 0;
        state.cooldownUntil = null;
        state.lastError = null;
      } else {
        state.consecutiveErrors += 1;
        state.lastError = (typeof errorCode === 'string' && /^[A-Z0-9_]{1,64}$/.test(errorCode))
          ? errorCode
          : 'CLOUD_ERROR';
        if (state.consecutiveErrors >= 3) {
          state.cooldownUntil = new Date(ts.getTime() + COOLDOWN_MS).toISOString();
        }
      }
      _save(state, ts);
    } finally {
      lock.releaseLock();
    }
  }

  function disable(now) {
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var ts = now || new Date();
      var state = _read(ts);
      state.enabled = false;
      _save(state, ts);
      return { ok: true, enabled: false, message: 'Обращения к облаку отключены. Локальный бот продолжает работать.' };
    } finally {
      lock.releaseLock();
    }
  }

  function emergencyStop(now) {
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var ts = now || new Date();
      var state = _read(ts);
      state.emergencyStop = true;
      state.enabled = false;
      state.lastError = 'EMERGENCY_STOP';
      _save(state, ts);
      return {
        ok: true,
        success: true,
        enabled: false,
        emergencyStop: true,
        message: '🛑 Аварийная остановка облака выполнена. Локальные команды календаря и финансов работают штатно.'
      };
    } finally {
      lock.releaseLock();
    }
  }

  function recoverEmergencyStop(options, now) {
    var opts = options || {};
    if (opts.ownerConfirmed !== true) {
      return { ok: false, code: 'OWNER_CONFIRMATION_REQUIRED', error: 'Требуется явное подтверждение владельца.' };
    }
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var ts = now || new Date();
      var state = _read(ts);
      state.emergencyStop = false;
      state.enabled = false; // После снятия аварии облако остаётся ВЫКЛ до отдельного включения!
      state.consecutiveErrors = 0;
      state.cooldownUntil = null;
      _save(state, ts);
      return {
        ok: true,
        emergencyStop: false,
        enabled: false,
        message: 'Аварийная блокировка снята. Облако остаётся выключенным — включите его отдельно после проверки.'
      };
    } finally {
      lock.releaseLock();
    }
  }

  function setEnabled(enabled, options, now) {
    var opts = options || {};
    if (enabled === false) {
      return disable(now);
    }
    if (opts.ownerConfirmed !== true) {
      return { ok: false, code: 'OWNER_CONFIRMATION_REQUIRED', error: 'Требуется подтверждение владельца.' };
    }
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var ts = now || new Date();
      var state = _read(ts);
      if (state.emergencyStop) {
        return { ok: false, code: 'CLOUD_EMERGENCY_STOP', error: 'Сначала снимите аварийную остановку.' };
      }
      if (opts.allowedUntil) {
        var parsed = parseAllowedUntil(opts.allowedUntil);
        if (!parsed || parsed.ms <= ts.getTime()) {
          return { ok: false, code: 'INVALID_ALLOWED_UNTIL', error: 'Укажите будущую дату окончания разрешения (ГГГГ-ММ-ДД).' };
        }
        state.allowedUntil = parsed.iso;
      }
      if (!state.allowedUntil || Date.parse(state.allowedUntil) <= ts.getTime()) {
        return { ok: false, code: 'CLOUD_APPROVAL_REQUIRED', error: 'Задайте дату окончания разрешения на использование облака.' };
      }
      state.enabled = true;
      _save(state, ts);
      return { ok: true, enabled: true, allowedUntil: state.allowedUntil };
    } finally {
      lock.releaseLock();
    }
  }

  function updateLimits(input, options, now) {
    var opts = options || {};
    if (opts.ownerConfirmed !== true) {
      return { ok: false, code: 'OWNER_CONFIRMATION_REQUIRED', error: 'Требуется подтверждение владельца.' };
    }
    var daily = Number(input && input.dailyLimit);
    var monthly = Number(input && input.monthlyLimit);
    if (!Number.isSafeInteger(daily) || daily < 0 || daily > MAX_DAILY_LIMIT) {
      return { ok: false, code: 'INVALID_DAILY_LIMIT', error: 'Дневной лимит должен быть целым числом от 0 до ' + MAX_DAILY_LIMIT + '.' };
    }
    if (!Number.isSafeInteger(monthly) || monthly < 0 || monthly > MAX_MONTHLY_LIMIT || monthly < daily) {
      return { ok: false, code: 'INVALID_MONTHLY_LIMIT', error: 'Месячный лимит должен быть ≥ дневного и ≤ ' + MAX_MONTHLY_LIMIT + '.' };
    }
    var parsedUntil = null;
    if (input && input.allowedUntil) {
      parsedUntil = parseAllowedUntil(input.allowedUntil);
      if (!parsedUntil) {
        return { ok: false, code: 'INVALID_ALLOWED_UNTIL', error: 'Некорректная дата окончания разрешения.' };
      }
    }

    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var ts = now || new Date();
      var state = _read(ts);
      var cfgId = (opts.configId && typeof opts.configId === 'string') ? opts.configId.trim() : '';
      if (cfgId && state.appliedConfigIds.indexOf(cfgId) >= 0) {
        return { ok: false, code: 'ALREADY_APPLIED', error: 'Эта настройка уже применена.' };
      }
      state.dailyLimit = daily;
      state.monthlyLimit = monthly;
      if (parsedUntil) state.allowedUntil = parsedUntil.iso;
      if (cfgId) {
        state.appliedConfigIds.push(cfgId);
        if (state.appliedConfigIds.length > MAX_CONFIG_IDS) {
          state.appliedConfigIds = state.appliedConfigIds.slice(-MAX_CONFIG_IDS);
        }
      }
      _save(state, ts);
      return { ok: true, dailyLimit: state.dailyLimit, monthlyLimit: state.monthlyLimit, allowedUntil: state.allowedUntil };
    } finally {
      lock.releaseLock();
    }
  }

  function status(now) {
    var res = _safeReadForStatus(now);
    if (!res.ok) {
      return {
        corrupted: true,
        enabled: false,
        allowed: false,
        reason: res.error,
        emergencyStop: true,
        dailyRequests: 0,
        dailyLimit: 100,
        monthlyRequests: 0,
        monthlyLimit: 2000,
        allowedUntil: null,
        consecutiveErrors: 0,
        cooldownUntil: null,
        lastError: res.error,
        relayConfigured: false,
        financialSource: 'unknown'
      };
    }
    var state = res.state;
    var relayOn = typeof AIHubConfig !== 'undefined' && AIHubConfig.get('GIGA_RELAY_ENABLED', 'false') === 'true';
    var relayUrl = typeof AIHubConfig !== 'undefined' ? String(AIHubConfig.get('GIGA_RELAY_URL', '') || '').trim() : '';
    var relaySecret = typeof AIHubConfig !== 'undefined' ? String(AIHubConfig.get('GIGA_RELAY_SECRET', '') || '').trim() : '';
    return {
      corrupted: false,
      enabled: state.enabled,
      allowed: res.check.allowed,
      reason: res.check.code,
      emergencyStop: state.emergencyStop,
      dailyRequests: state.dailyRequests,
      dailyLimit: state.dailyLimit,
      monthlyRequests: state.monthlyRequests,
      monthlyLimit: state.monthlyLimit,
      allowedUntil: state.allowedUntil,
      consecutiveErrors: state.consecutiveErrors,
      cooldownUntil: state.cooldownUntil,
      lastRequestAt: state.lastRequestAt,
      lastError: state.lastError,
      relayConfigured: Boolean(relayOn && /^https:\/\/[A-Za-z0-9.-]+(?::\d{1,5})?(?:\/[A-Za-z0-9._~/-]*)?$/.test(relayUrl) && relayUrl.indexOf('..') < 0 && relaySecret),
      financialSource: state.financialSource || 'manual_unknown'
    };
  }

  function formatStatus(now) {
    var s = status(now);
    var untilText = s.allowedUntil
      ? Utilities.formatDate(new Date(s.allowedUntil), timezone(), 'dd.MM.yyyy')
      : 'не задано';
    return [
      '☁️ AI Hub Cloud — статус',
      '━━━━━━━━━━━━━━━━━━',
      '🔌 Cloud Relay: ' + (s.relayConfigured ? 'настроен (проверяется отдельно)' : 'не подключён'),
      '🛡 Защита GAS → Cloud: ' + (s.enabled ? 'включена' : 'выключена'),
      '🚨 Аварийная остановка: ' + (s.emergencyStop ? 'АКТИВНА' : 'нет'),
      '🚦 Разрешение запросов: ' + (s.allowed ? 'разрешено' : ('заблокировано (' + s.reason + ')')),
      '📅 Разрешено до: ' + untilText,
      '',
      '📊 Обращения AI Hub (GAS → Cloud)',
      'Сегодня: ' + s.dailyRequests + ' / ' + s.dailyLimit,
      'За месяц: ' + s.monthlyRequests + ' / ' + s.monthlyLimit,
      'Ошибок подряд: ' + s.consecutiveErrors + (s.lastError ? (' · последняя: ' + s.lastError) : ''),
      '',
      '💳 Биллинг Yandex Cloud',
      'Фактический расход: нет данных',
      'ℹ️ Лимиты AI Hub не заменяют биллинг облачной платформы.',
      '⚡ Токены ИИ не расходовались.'
    ].join('\n');
  }

  function formatLimits(now) {
    var s = status(now);
    var untilText = s.allowedUntil
      ? Utilities.formatDate(new Date(s.allowedUntil), timezone(), 'dd.MM.yyyy')
      : 'не задано';
    return [
      '⚙️ Лимиты Cloud Safety (GAS → Cloud)',
      '',
      '• Дневной лимит: ' + s.dailyLimit + ' запросов',
      '• Месячный лимит: ' + s.monthlyLimit + ' запросов',
      '• Пауза после 3 ошибок подряд: 10 минут',
      '• Разрешено до: ' + untilText,
      '',
      'Изменение лимитов и включение облака — только вручную через Dashboard с подтверждением владельца.',
      'ℹ️ Это защита Apps Script, а не жёсткий лимит биллинга облака.'
    ].join('\n');
  }

  function formatUsage(now) {
    var s = status(now);
    return [
      '📊 Использование Cloud Safety (GAS → Cloud)',
      '',
      '• Сегодня: ' + s.dailyRequests + ' / ' + s.dailyLimit,
      '• За месяц: ' + s.monthlyRequests + ' / ' + s.monthlyLimit,
      '• Последний запрос: ' + (s.lastRequestAt ? Utilities.formatDate(new Date(s.lastRequestAt), timezone(), 'dd.MM.yyyy HH:mm') : 'не выполнялись'),
      '• Источник финансовых данных облака: нет данных (ручной контроль)',
      '⚡ Генерации ИИ не выполнялись.'
    ].join('\n');
  }

  function formatMenu(now) {
    return formatStatus(now) + '\n\nКоманды: /cloud_status · /cloud_limits · /cloud_usage · /cloud_off · /cloud_stop';
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    reserveRequest: reserveRequest,
    reportResult: reportResult,
    disable: disable,
    emergencyStop: emergencyStop,
    recoverEmergencyStop: recoverEmergencyStop,
    setEnabled: setEnabled,
    updateLimits: updateLimits,
    status: status,
    formatStatus: formatStatus,
    formatLimits: formatLimits,
    formatUsage: formatUsage,
    formatMenu: formatMenu
  };
})();

// ====================================================================
// МОДУЛЬ: src/GigaChatPackages.gs
// ====================================================================

/**
 * AI Hub v2.2.0 — GigaChat Freemium Packages
 *
 * Раздельные остатки четырёх пакетов (Lite, Pro, Max, Ultra).
 * - Не выполняет внешние API-запросы.
 * - Не использует хардкод персональных остатков или сроков (по умолчанию null / unknown).
 * - При неизвестном остатке НИКОГДА не считает его нулевым.
 * - Проверяет срок действия пакета (expiresOn, Asia/Krasnoyarsk).
 * - Поддерживает атомарное резервирование, идемпотентность (requestId) и лимит 1 поток.
 * - Запрещает тихий сброс расходов между ручными снимками без явной сверки.
 */

var AIHubGigaPackages = (function () {
  'use strict';

  var STORAGE_KEY = 'AIHUB_GIGA_PACKAGES_V22';
  var ACTIVE_KEY = 'AIHUB_GIGA_ACTIVE_RES_V22';

  var MODELS = {
    lite: { title: 'GigaChat Lite', icon: '🟢' },
    pro: { title: 'GigaChat Pro', icon: '🔵' },
    max: { title: 'GigaChat Max', icon: '🔴' },
    ultra: { title: 'GigaChat Ultra', icon: '🟣' }
  };

  var RECOMMENDED_LIMITS = {
    lite: { daily: 100000, monthly: 3000000 },
    pro: { daily: 40000, monthly: 1000000 },
    max: { daily: 25000, monthly: 600000 },
    ultra: { daily: 50000, monthly: 1000000 }
  };

  function getProperties() {
    return PropertiesService.getScriptProperties();
  }

  function isEnabled() {
    return getProperties().getProperty('GIGA_PACKAGES_ENABLED') === 'true';
  }

  function maxConcurrency() {
    var val = Number(getProperties().getProperty('GIGA_MAX_CONCURRENT_REQUESTS') || '1');
    return Number.isInteger(val) && val >= 1 ? Math.min(val, 1) : 1;
  }

  function emptyState() {
    var packages = {};
    Object.keys(MODELS).forEach(function (id) {
      packages[id] = {
        id: id,
        title: MODELS[id].title,
        balance: null,
        snapshotAt: null,
        source: 'unknown',
        initialAllocation: null,
        expiresOn: null,
        usageSinceSnapshot: 0,
        reservedTokens: 0,
        dailyLimit: null,
        monthlyLimit: null,
        apiModelIds: [],
        updatedAt: null
      };
    });

    return {
      version: 2,
      provider: 'gigachat',
      tariff: 'unknown',
      packages: packages,
      seenRequestIds: [],
      concurrency: 1,
      updatedAt: null
    };
  }

  function load() {
    var raw = getProperties().getProperty(STORAGE_KEY);
    if (!raw) return emptyState();
    try {
      var state = JSON.parse(raw);
      if (!state || state.version !== 2 || !state.packages || typeof state.packages !== 'object') {
        throw new Error('INVALID_GIGA_PACKAGE_STATE');
      }
      Object.keys(MODELS).forEach(function (id) {
        var item = state.packages[id];
        if (!item || (item.balance !== null && !validAmount(item.balance)) ||
            !validAmount(item.usageSinceSnapshot || 0) || !validAmount(item.reservedTokens || 0) ||
            (item.expiresOn && !validateDate(item.expiresOn))) {
          throw new Error('INVALID_GIGA_PACKAGE_STATE');
        }
      });
      if (!Array.isArray(state.seenRequestIds)) state.seenRequestIds = [];
      return state;
    } catch (error) {
      throw new Error('GIGA_PACKAGE_STORAGE_ERROR');
    }
  }

  function save(state) {
    state.updatedAt = new Date().toISOString();
    getProperties().setProperty(STORAGE_KEY, JSON.stringify(state));
  }

  function validAmount(value) {
    return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
  }

  function validateDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    var d = new Date(value + 'T00:00:00Z');
    return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
  }

  function assertPackage(id) {
    if (!Object.prototype.hasOwnProperty.call(MODELS, id)) {
      throw new Error('UNKNOWN_GIGA_PACKAGE');
    }
  }

  function todayYmd(now) {
    var tz = (typeof AIHubConfig !== 'undefined' && AIHubConfig.timezone)
      ? AIHubConfig.timezone()
      : 'Asia/Krasnoyarsk';
    return Utilities.formatDate(now || new Date(), tz, 'yyyy-MM-dd');
  }

  function isExpired(id, now) {
    assertPackage(id);
    var state = load();
    var item = state.packages[id];
    if (!item.expiresOn || !validateDate(item.expiresOn)) return false;
    return todayYmd(now) > item.expiresOn;
  }

  function syncManualSnapshot(input, options) {
    var opts = options || {};
    if (opts.ownerConfirmed !== true) {
      throw new Error('OWNER_CONFIRMATION_REQUIRED');
    }
    if (!input || !input.balances || !validateDate(input.expiresOn)) {
      throw new Error('INVALID_GIGA_SNAPSHOT');
    }
    if (input.snapshotAt && !Number.isFinite(Date.parse(input.snapshotAt))) throw new Error('INVALID_GIGA_SNAPSHOT_TIME');
    var ids = Object.keys(MODELS);
    ids.forEach(function (id) {
      if (!validAmount(input.balances[id])) {
        throw new Error('INVALID_BALANCE_' + id);
      }
    });

    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var state = load();
      var now = new Date().toISOString();

      ids.forEach(function (id) {
        var item = state.packages[id];
        if (item.usageSinceSnapshot !== 0 && opts.reconcileMode !== 'explicit_confirmed') {
          throw new Error('LEDGER_RECONCILIATION_REQUIRED');
        }
        item.balance = input.balances[id];
        item.snapshotAt = input.snapshotAt || now;
        item.source = 'manual';
        item.expiresOn = input.expiresOn;
        if (opts.reconcileMode === 'explicit_confirmed') {
          item.usageSinceSnapshot = 0;
        }
        item.updatedAt = now;
      });

      state.tariff = input.tariff || 'Freemium';
      save(state);
      return state;
    } finally {
      lock.releaseLock();
    }
  }

  function getEstimatedBalance(id) {
    assertPackage(id);
    var state = load();
    var item = state.packages[id];
    if (!validAmount(item.balance) || !validAmount(item.usageSinceSnapshot)) {
      return null;
    }
    var reserved = validAmount(item.reservedTokens) ? item.reservedTokens : 0;
    return Math.max(0, item.balance - item.usageSinceSnapshot - reserved);
  }

  /**
   * Атомарное резервирование токенов с учётом идемпотентности и лимита 1 поток.
   */
  function reserveTokens(id, requestId, amount, now) {
    assertPackage(id);
    if (!requestId || typeof requestId !== 'string') {
      return { ok: false, code: 'INVALID_REQUEST_ID' };
    }
    if (!validAmount(amount) || amount <= 0) {
      return { ok: false, code: 'INVALID_TOKEN_AMOUNT' };
    }

    var lock = LockService.getScriptLock();
    if (!lock.tryLock(2000)) {
      return { ok: false, code: 'GIGA_CONCURRENCY_BUSY' };
    }
    try {
      var state = load();
      if (state.seenRequestIds.indexOf(requestId) >= 0) {
        return { ok: false, code: 'DUPLICATE_REQUEST' };
      }

      var activeRaw = getProperties().getProperty(ACTIVE_KEY);
      if (activeRaw) {
        try {
          var active = JSON.parse(activeRaw);
          if (active && Date.now() < active.expiresAt) {
            return { ok: false, code: 'GIGA_CONCURRENCY_LIMIT_1' };
          }
          if (active && state.packages[active.packageId]) {
            var stale = state.packages[active.packageId];
            stale.reservedTokens = Math.max(0, (stale.reservedTokens || 0) - (active.amount || 0));
            save(state);
          }
          getProperties().deleteProperty(ACTIVE_KEY);
        } catch (ignored) {
          getProperties().deleteProperty(ACTIVE_KEY);
        }
      }

      var item = state.packages[id];
      if (item.expiresOn && validateDate(item.expiresOn) && todayYmd(now) > item.expiresOn) {
        return { ok: false, code: 'PACKAGE_EXPIRED' };
      }
      if (!validAmount(item.balance)) {
        return { ok: false, code: 'PACKAGE_BALANCE_UNKNOWN' };
      }
      var avail = Math.max(0, item.balance - item.usageSinceSnapshot - (item.reservedTokens || 0));
      if (avail < amount) {
        return { ok: false, code: 'PACKAGE_INSUFFICIENT_TOKENS', available: avail };
      }

      var resId = 'gres_' + Utilities.getUuid().slice(0, 12);
      item.reservedTokens = (item.reservedTokens || 0) + amount;
      item.updatedAt = new Date().toISOString();
      save(state);

      getProperties().setProperty(ACTIVE_KEY, JSON.stringify({
        reservationId: resId,
        packageId: id,
        requestId: requestId,
        amount: amount,
        expiresAt: Date.now() + 120000
      }));

      return { ok: true, reservationId: resId, packageId: id, reserved: amount };
    } finally {
      lock.releaseLock();
    }
  }

  function commitTokens(id, reservationId, requestId, actualTokens) {
    assertPackage(id);
    if (typeof requestId !== 'string' || !requestId || !validAmount(actualTokens)) {
      return { ok: false, code: 'INVALID_TOKEN_AMOUNT' };
    }
    var ledgerRecord = false;
    var result;
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var state = load();
      var item = state.packages[id];
      if (state.seenRequestIds.indexOf(requestId) >= 0) {
        return { ok: true, packageId: id, usageSinceSnapshot: item.usageSinceSnapshot, duplicate: true };
      }
      var activeRaw = getProperties().getProperty(ACTIVE_KEY);
      var active = activeRaw ? JSON.parse(activeRaw) : null;
      if (!active || active.reservationId !== reservationId || active.requestId !== requestId || active.packageId !== id) {
        return { ok: false, code: 'RESERVATION_NOT_FOUND' };
      }
      item.reservedTokens = Math.max(0, (item.reservedTokens || 0) - active.amount);
      item.usageSinceSnapshot = (item.usageSinceSnapshot || 0) + actualTokens;
      state.seenRequestIds.push(requestId);
      if (state.seenRequestIds.length > 100) state.seenRequestIds = state.seenRequestIds.slice(-100);
      save(state);
      getProperties().deleteProperty(ACTIVE_KEY);
      ledgerRecord = isEnabled() && typeof HubFinanceLedger !== 'undefined' && actualTokens > 0;
      result = { ok: true, packageId: id, usageSinceSnapshot: item.usageSinceSnapshot };
    } finally {
      lock.releaseLock();
    }
    // Ledger has its own LockService; never call it while holding the package lock.
    if (ledgerRecord) {
      try {
        HubFinanceLedger.recordRequest({ id: requestId, provider: 'giga', model: 'pkg:' + id, usage: { total_tokens: actualTokens }, source: 'package_snapshot' });
      } catch (ignored) {}
    }
    return result;
  }

  function releaseReservation(id, reservationId) {
    assertPackage(id);
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var activeRaw = getProperties().getProperty(ACTIVE_KEY);
      if (!activeRaw) return { ok: true };
      var active = JSON.parse(activeRaw);
      if (active && active.reservationId === reservationId) {
        var state = load();
        var item = state.packages[id];
        item.reservedTokens = Math.max(0, (item.reservedTokens || 0) - active.amount);
        save(state);
        getProperties().deleteProperty(ACTIVE_KEY);
      }
      return { ok: true };
    } finally {
      lock.releaseLock();
    }
  }

  function formatNumber(value) {
    if (!validAmount(value)) return 'Нет данных';
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function formatDate(value) {
    if (!validateDate(value)) return 'Неизвестно';
    return value.split('-').reverse().join('.');
  }

  function sourceTitle(source) {
    var titles = { manual: 'Ручной снимок', api: 'Подтверждено API', unknown: 'Нет данных' };
    return titles[source] || 'Нет данных';
  }

  function makeProgress(current, initial) {
    if (!validAmount(current) || !validAmount(initial) || initial === 0) return '';
    var percent = Math.max(0, Math.min(100, Math.round((current / initial) * 100)));
    var filled = Math.round(percent / 10);
    return '█'.repeat(filled) + '░'.repeat(10 - filled) + ' ' + percent + '%';
  }

  function formatReport() {
    var state = load();
    var lines = [
      '🟢 GigaChat API',
      '━━━━━━━━━━━━━━━━━━',
      '💎 Тариф: ' + (state.tariff === 'unknown' ? 'Нет данных' : state.tariff),
      '🔄 Макс. одновременных запросов: ' + maxConcurrency(),
      ''
    ];
    var total = 0;
    var known = 0;
    var ids = ['ultra', 'max', 'pro', 'lite'];

    ids.forEach(function (id) {
      var item = state.packages[id];
      var model = MODELS[id];
      lines.push(model.icon + ' ' + model.title);
      if (!validAmount(item.balance) || !validAmount(item.usageSinceSnapshot)) {
        lines.push('⚪ Остаток неизвестен', '');
        return;
      }
      var current = Math.max(0, item.balance - item.usageSinceSnapshot);
      var bar = makeProgress(current, item.initialAllocation);
      if (bar) lines.push(bar);
      lines.push('📦 Остаток на момент снимка: ' + formatNumber(item.balance));
      if (item.usageSinceSnapshot > 0) {
        lines.push('📉 Учтено после снимка: ' + formatNumber(item.usageSinceSnapshot));
        lines.push('🧮 Расчётный остаток: ' + formatNumber(current));
      }
      lines.push('📅 До: ' + formatDate(item.expiresOn) + (isExpired(id) ? ' (ИСТЁК)' : ''));
      lines.push('📊 ' + sourceTitle(item.source));
      if (item.snapshotAt) {
        lines.push('🕐 ' + Utilities.formatDate(new Date(item.snapshotAt), 'Asia/Krasnoyarsk', 'dd.MM.yyyy HH:mm'));
      }
      total += current;
      known += 1;
      lines.push('');
    });

    lines.push('━━━━━━━━━━━━━━━━━━');
    lines.push(known === ids.length ? ('📦 Сумма остатков: ' + formatNumber(total)) : ('📦 Известно пакетов: ' + known + ' из ' + ids.length));
    lines.push('ℹ️ Пакеты не взаимозаменяемы.');
    lines.push('⚡ Генерации ИИ не выполнялись.');
    return lines.join('\n');
  }

  function getRecommendedLimits() {
    return JSON.parse(JSON.stringify(RECOMMENDED_LIMITS));
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    isEnabled: isEnabled,
    maxConcurrency: maxConcurrency,
    load: load,
    isExpired: isExpired,
    syncManualSnapshot: syncManualSnapshot,
    getEstimatedBalance: getEstimatedBalance,
    reserveTokens: reserveTokens,
    commitTokens: commitTokens,
    releaseReservation: releaseReservation,
    formatReport: formatReport,
    getRecommendedLimits: getRecommendedLimits
  };
})();

// ====================================================================
// МОДУЛЬ: src/GigaModelRouter.gs
// ====================================================================

/**
 * AI Hub v2.2.0 — локальный маршрутизатор пакетов GigaChat (0 токенов LLM).
 *
 * Подключается ПОСЛЕ Smart Intent Engine.
 * Гарантии:
 * - Возвращает рекомендацию пакета (lite/pro/max/ultra), а НЕ выдуманный API model ID.
 * - Реальные ID моделей определяются ТОЛЬКО из ответа GET /v1/models (resolveApiModel).
 * - НИКОГДА не переключает Arena ↔ GigaChat автоматически (automaticArenaFallback: false).
 * - Не включает новые внутренние лимиты без явного включения GIGA_PACKAGES_ENABLED.
 */

var AIHubGigaModelRouter = (function () {
  'use strict';

  var DEFAULT_ROLES = {
    chat: 'lite',
    short_text: 'lite',
    summary: 'lite',
    study: 'pro',
    exam: 'pro',
    schedule_analysis: 'pro',
    programming: 'max',
    complex_programming: 'ultra',
    complex_analysis: 'ultra',
    solution_review: 'max'
  };

  var ALLOWED = ['lite', 'pro', 'max', 'ultra'];

  function normalize(text) {
    return String(text || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
  }

  function isAllowed(id) {
    return ALLOWED.indexOf(id) !== -1;
  }

  function detectRole(rawText) {
    var text = normalize(rawText);
    if (!text) return 'chat';

    if (/архитектур[ауые] приложения|разработай полноценн|напиши полноценн|создай полноценн|проанализируй весь код|рефакторинг проекта/.test(text)) {
      return 'complex_programming';
    }
    if (/напиши код|напиши скрипт|программирован|исправь код|ошибка в коде|javascript|python|apps script/.test(text)) {
      return 'programming';
    }
    if (/проверь решение|найди ошибки в решении|проверь правильность/.test(text)) {
      return 'solution_review';
    }
    if (/подготов[ьк].*егэ|вариант егэ|задание егэ|огэ/.test(text)) {
      return 'exam';
    }
    if (/домашн.*задани|домашк|реши задачу|объясни тему|конспект|подготовь меня/.test(text)) {
      return 'study';
    }
    if (/проанализируй.*расписани|оцени.*нагрузк|план подготовки/.test(text)) {
      return 'schedule_analysis';
    }
    if (/глубокий анализ|комплексный анализ|детально проанализируй|разработай стратегию/.test(text)) {
      return 'complex_analysis';
    }
    if (/сократи текст|кратко перескажи|выдели главное/.test(text)) {
      return 'summary';
    }
    if (/исправь ошибки в тексте|перефразируй/.test(text)) {
      return 'short_text';
    }
    return 'chat';
  }

  function getRoles() {
    var output = Object.assign({}, DEFAULT_ROLES);
    var raw = PropertiesService.getScriptProperties().getProperty('GIGA_ROLE_ROUTING_JSON');
    if (!raw) return output;
    try {
      var custom = JSON.parse(raw);
      Object.keys(DEFAULT_ROLES).forEach(function (role) {
        if (isAllowed(custom[role])) output[role] = custom[role];
      });
    } catch (ignored) {}
    return output;
  }

  /**
   * Сопоставляет пакет исключительно со списком моделей из официального GET /v1/models.
   * Никогда не выдумывает несуществующие идентификаторы вроде "GigaChat-Ultra-3.5".
   */
  function resolveApiModel(packageId, discoveredModels) {
    if (!isAllowed(packageId)) {
      return { resolved: false, reason: 'INVALID_PACKAGE_ID' };
    }
    var list = Array.isArray(discoveredModels) ? discoveredModels : [];
    if (!list.length) {
      return { resolved: false, reason: 'MODELS_NOT_DISCOVERED' };
    }
    var patternMap = {
      lite: /lite|^(gigachat)(-\d+)?$/i,
      pro: /pro/i,
      max: /max/i,
      ultra: /ultra/i
    };
    var re = patternMap[packageId];
    var matches = list.filter(function (id) { return re.test(String(id || '')); });
    if (!matches.length) {
      return { resolved: false, reason: 'NO_MATCHING_API_MODEL', packageId: packageId };
    }
    return { resolved: true, packageId: packageId, apiModelId: matches[0], candidates: matches };
  }

  function recommend(request) {
    if (!request || request.provider !== 'gigachat') {
      return { allowed: false, reason: 'PROVIDER_NOT_SELECTED', automaticArenaFallback: false };
    }
    if (request.localIntent === true) {
      return { allowed: false, local: true, reason: 'LOCAL_ENGINE_FIRST', automaticArenaFallback: false };
    }
    if (typeof AIHubSmartIntent !== 'undefined' && request.text) {
      var si = AIHubSmartIntent.detect(request.text);
      if (!si.requiresAI) {
        return { allowed: false, local: true, reason: 'SMART_INTENT_LOCAL', intent: si.intent, automaticArenaFallback: false };
      }
    }

    var roles = getRoles();
    var role = detectRole(request.text);
    var mode = request.mode || 'auto';
    if (mode !== 'auto' && !isAllowed(mode)) {
      return { allowed: false, reason: 'INVALID_MODEL_MODE', automaticArenaFallback: false };
    }
    var packageId = mode === 'auto' ? roles[role] : mode;

    return {
      allowed: true,
      provider: 'gigachat',
      role: role,
      packageId: packageId,
      mode: mode,
      packagesEnforced: typeof AIHubGigaPackages !== 'undefined' && AIHubGigaPackages.isEnabled(),
      requiresModelResolution: true,
      requiresAvailabilityCheck: true,
      requiresBudgetCheck: true,
      requiresQueue: true,
      maxConcurrentRequests: 1,
      automaticArenaFallback: false
    };
  }

  return {
    detectRole: detectRole,
    getRoles: getRoles,
    resolveApiModel: resolveApiModel,
    recommend: recommend
  };
})();

// ====================================================================
// МОДУЛЬ: src/FastBridge.gs
// ====================================================================

// Explicit sandbox only. One private test bot, one Script project, one Worker database.
function fastSandbox_() {
  const token=AIHubConfig.get('BOT_TOKEN'), id=AIHubConfig.get('FAST_TEST_BOT_ID');
  if(!/^\d+$/.test(id)||token.split(':')[0]!==id||!AIHubConfig.hasSecret('OWNER_ID')) throw Error('TEST_BOT_REQUIRED');
  return id;
}
function fastCheck_(packet) {
  const secret=AIHubConfig.get('BRIDGE_SECRET');
  if(!/^[\w-]{32,128}$/.test(secret)||secret===AIHubConfig.get('WEBHOOK_SECRET')||typeof packet.body!=='string'||!/^[\w-]{43}$/.test(packet.mac)) throw Error('AUTH');
  const sig=Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(packet.body,secret,Utilities.Charset.UTF_8)).replace(/=+$/,'');
  let diff=sig.length^packet.mac.length;
  for(let i=0;i<sig.length;i++) diff|=sig.charCodeAt(i)^packet.mac.charCodeAt(i);
  if(diff)throw Error('AUTH');
  const data=JSON.parse(packet.body);
  if(!Number.isSafeInteger(data.time)||Math.abs(Date.now()-data.time)>60000||data.bot!==fastSandbox_())throw Error('STALE');
  return data;
}
function fastDispatch_(data) {
  const u=data.update, q=u.callback_query, m=q?q.message:u.message, owner=AIHubConfig.get('OWNER_ID');
  if(!Number.isSafeInteger(u.update_id)||u.update_id<0||String((q||m).from.id)!==owner||String(m.chat.id)!==owner||m.chat.type!=='private')throw Error('OWNER');
  const lock=LockService.getScriptLock();lock.waitLock(2500);
  try {
    if(AIHubConfig.get('TELEGRAM_TRANSPORT','polling')!=='webhook')throw Error('OFF');
    const recent=AIHubConfig.getJson('FAST_RECENT',[]).filter(x=>x[1]>Date.now()-125000);
    if(recent.length>=160||recent.some(x=>x[0]===u.update_id))throw Error('REPLAY');
    AIHubConfig.setJson('FAST_RECENT',recent.concat([[u.update_id,Date.now()]]));
  } finally {lock.releaseLock();}
  const started=Date.now();
  AIHubTelegram.capture=[];
  try {
    const text=String(m.text||'').trim();
    let calendarMs=null;
    function timeCalls(obj,keys,save){keys.forEach(k=>{const original=obj[k];obj[k]=function(){const t=Date.now();try{return original.apply(this,arguments);}finally{save(Date.now()-t);}};});}
    timeCalls(AIHubCalendar,['formatDaySchedule','formatWeekSchedule','formatNextEvent','formatFreeSlots'],v=>calendarMs=v);
    if(q){
      const safeCallbacks=['fin:balance','fin:expenses','fin:arenaBalance','fin:gigaBalance','fin:forecast','fin:lastCost','fin:speed'];
      if(safeCallbacks.indexOf(q.data)<0)throw Error('DISABLED');
    }else if(m.web_app_data){
      const req=AIHubMiniApp.parse(m);
      if(req.type==='prompt'||req.command==='/models')throw Error('DISABLED');
    }else {
      const normalized=text.toLowerCase().replace(/ё/g,'е').trim();
      const safeCommands=/^\/(balance|money|credits|tokens|arena_balance|giga_balance|expenses|forecast|lastcost|limits|pricing|stats|pending|cancel|model_status|current_model|app|miniapp|app_status|today|tomorrow|week|next|free|help|start|speed|slow|health|cloud|cloud_status|cloud_limits|cloud_usage|cloud_off|cloud_stop)$|^(привет|здарова|здравствуй|покажи статистику|какая модель сейчас|какой сейчас провайдер)$/i;
      if(!safeCommands.test(normalized))return {ok:true,replies:[{text:'Тестовый режим: этот маршрут отключён. /help'}]};
    }
    AIHubMain.handleUpdate(u);
    return {ok:true,replies:AIHubTelegram.capture,calendarMs:calendarMs,providerMs:null,processingMs:Date.now()-started};
  }finally{delete AIHubTelegram.capture;}
}
function doPost(e) {
  let result={ok:false};
  try {
    const raw=String(e.postData&&e.postData.contents||'');
    if(!raw||Utilities.newBlob(raw).getBytes().length>65536)throw Error('SIZE');
    const data=fastCheck_(JSON.parse(raw));
    if(data.probe) result={ok:String(data.owner)===AIHubConfig.get('OWNER_ID') && !!AIHubConfig.get('SPREADSHEET_ID') && !!HubFinanceConfig.spreadsheet(),mode:AIHubConfig.get('TELEGRAM_TRANSPORT','polling')};
    else result=fastDispatch_(data);
  } catch(ignored) {}
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
function fastWorkerUrl_(){
  const url=AIHubConfig.get('FAST_WORKER_URL');
  if(!/^https:\/\/ai-hub-core\.[a-z0-9-]+\.workers\.dev$/.test(url)) throw Error('WORKER_URL');
  return url;
}
function fastPreflight(){
  const id=fastSandbox_(), url=fastWorkerUrl_(), secret=AIHubConfig.get('WEBHOOK_SECRET');
  if(!/^[\w-]{32,128}$/.test(secret)||secret===AIHubConfig.get('BRIDGE_SECRET'))throw Error('SECRET');
  const res=UrlFetchApp.fetch(url+'/ready',{headers:{'X-Telegram-Bot-Api-Secret-Token':secret},followRedirects:false,muteHttpExceptions:true});
  if(res.getResponseCode()!==200||JSON.parse(res.getContentText()).bot!==id)throw Error('NOT_READY');
  const info=AIHubTelegram.call('getWebhookInfo',{});
  if(info.url && info.url!==url+'/telegram')throw Error('OTHER_WEBHOOK');
  return {active:!!info.url,pending:info.pending_update_count};
}
function fastTestSwitch(){
  const id=fastSandbox_();
  if(AIHubConfig.get('FAST_CONFIRM')!=='TEST-'+id)throw Error('CONFIRM_TEST');
  AIHubConfig.del('FAST_CONFIRM');
  const info=fastPreflight();if(info.active||info.pending)throw Error('DRAIN_FIRST');
  const lock=LockService.getScriptLock();lock.waitLock(5000);
  try {
    AIHubConfig.set('TELEGRAM_TRANSPORT','webhook');
    AIHubInstaller.deleteTriggers('pollTelegram');
    AIHubTelegram.call('setWebhook',{url:fastWorkerUrl_()+'/telegram',secret_token:AIHubConfig.get('WEBHOOK_SECRET'),allowed_updates:['message','callback_query'],max_connections:1,drop_pending_updates:false});
    if(!fastPreflight().active)throw Error('VERIFY');
    AIHubTelegram.send('Тест Webhook: отправьте /health, затем /speed.');
  }finally{lock.releaseLock();}
}
function fastTestRollback(){
  const id=fastSandbox_();if(AIHubConfig.get('FAST_CONFIRM')!=='ROLLBACK-'+id)throw Error('CONFIRM_ROLLBACK');
  AIHubConfig.del('FAST_CONFIRM');
  const lock=LockService.getScriptLock();lock.waitLock(5000);
  try {
    const info=AIHubTelegram.call('getWebhookInfo',{});
    if(info.url && info.url!==fastWorkerUrl_()+'/telegram')throw Error('OTHER_WEBHOOK');
    if(info.url)AIHubTelegram.call('deleteWebhook',{drop_pending_updates:false});
    if(AIHubTelegram.call('getWebhookInfo',{}).url)throw Error('STILL_ACTIVE');
    AIHubConfig.set('TELEGRAM_TRANSPORT','polling');
    AIHubInstaller.deleteTriggers('pollTelegram');
    ScriptApp.newTrigger('pollTelegram').timeBased().everyMinutes(1).create();
  }finally{lock.releaseLock();}
}

// ====================================================================
// МОДУЛЬ: src/Security.gs
// ====================================================================

/**
 * AI Hub — безопасность, валидация входных данных, редактирование секретов в логах,
 * проверка владельца и одноразовая привязка Telegram.
 */

const AIHubSecurity = {
  normalize(value) {
    return String(value === undefined || value === null ? "" : value)
      .toLowerCase()
      .replace(/ё/g, "е")
      .replace(/\s+/g, " ")
      .trim();
  },

  escapeHtml(text) {
    return String(text === undefined || text === null ? "" : text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },

  /**
   * Вычисляет SHA-256 hex (для отпечатка ключа в кеше без хранения самого ключа).
   */
  fingerprint(value) {
    if (!value) return "";
    const bytes = Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      String(value),
      Utilities.Charset.UTF_8
    );
    return bytes
      .map(b => ("0" + (b & 0xff).toString(16)).slice(-2))
      .join("")
      .slice(0, 24);
  },

  /**
   * Удаляет секреты и токены из произвольной строки (логи, сообщения об ошибках).
   */
  redact(input) {
    let text = String(input === undefined || input === null ? "" : input);

    // Маскируем точные значения известных секретов из Script Properties
    AIHUB_APP.SECRET_KEYS.forEach(key => {
      const secret = AIHubConfig.get(key, "");
      if (secret && secret.length >= 6) {
        text = text.split(secret).join("[REDACTED:" + key + "]");
      }
    });

    // Шаблоны токенов Telegram, Authorization-заголовков и Bearer/Basic
    text = text.replace(/bot\d{6,}:[A-Za-z0-9_-]{20,}/g, "bot[REDACTED_TG_TOKEN]");
    text = text.replace(/\b\d{7,}:[A-Za-z0-9_-]{25,}\b/g, "[REDACTED_TG_TOKEN]");
    text = text.replace(/(Authorization["']?\s*[:=]\s*["']?Bearer\s+)[^\s"',}]+/gi, "$1[REDACTED]");
    text = text.replace(/(Authorization["']?\s*[:=]\s*["']?Basic\s+)[^\s"',}]+/gi, "$1[REDACTED]");
    text = text.replace(/\b(Bearer|Basic)\s+[A-Za-z0-9._+/=-]{12,}/gi, "$1 [REDACTED]");

    return text;
  },

  safeLog(level, message, meta) {
    const cleanMsg = this.redact(message);
    const suffix = meta ? " " + this.redact(JSON.stringify(meta)) : "";
    const line = "[AI-Hub] " + cleanMsg + suffix;
    if (level === "error") {
      console.error(line);
    } else if (level === "warn") {
      console.warn(line);
    } else {
      console.log(line);
    }
  },

  sanitizeError(error) {
    if (!error) return "UNKNOWN_ERROR";
    const msg = typeof error === "string" ? error : (error.message || error.name || "ERROR");
    const known = /^(GIGA|ARENA|TG|CALENDAR|STORAGE|SETUP|FINANCE|GAS|SPREADSHEET|INVALID|TRANSACTION|MINI_APP)_[A-Z0-9_]+$/;
    if (known.test(msg)) return msg;
    const cleaned = this.redact(msg).slice(0, 160);
    return cleaned || (error.name || "ERROR");
  },

  isOwnerMessage(message) {
    const owner = AIHubConfig.get("OWNER_ID", "");
    if (!owner || !message || !message.from || !message.chat) return false;
    if (message.chat.type !== "private") return false;
    return String(message.from.id) === String(owner);
  },

  isOwnerCallback(query) {
    const owner = AIHubConfig.get("OWNER_ID", "");
    if (!owner || !query || !query.from || !query.message || !query.message.chat) return false;
    if (query.message.chat.type !== "private") return false;
    return String(query.from.id) === String(owner);
  },

  /**
   * Валидация официального URL GigaChat API.
   * По умолчанию разрешается https://api.giga.chat, а также legacy-хост с предупреждением.
   */
  validateGigaBaseUrl(url) {
    const raw = String(url || AIHUB_APP.GIGA.DEFAULT_BASE_URL).trim().replace(/\/+$/, "");
    if (/^https:\/\/api\.giga\.chat(?:\/v1)?$/i.test(raw)) {
      return { ok: true, url: raw.replace(/\/v1$/i, ""), legacy: false };
    }
    if (/^https:\/\/gigachat\.devices\.sberbank\.ru(?:\/api(?:\/v1)?)?$/i.test(raw)) {
      return {
        ok: true,
        url: "https://gigachat.devices.sberbank.ru/api",
        legacy: true
      };
    }
    return {
      ok: false,
      url: raw,
      legacy: false,
      error: "Разрешён только официальный URL GigaChat (https://api.giga.chat)."
    };
  },

  /**
   * Валидация официального URL Arena API (по документации https://platform.arena.ai/docs/api).
   */
  validateArenaUrl(url) {
    const raw = String(url || "").trim().replace(/\/+$/, "");
    const re = /^https:\/\/(?:[a-z0-9-]+\.)*arena\.ai\/(?:[a-z0-9_-]+\/)*v1\/(chat\/completions|responses)$/i;
    const match = raw.match(re);
    if (!match) {
      return {
        ok: false,
        url: raw,
        error: "Укажите официальный Arena API URL (https://api.arena.ai/v1/chat/completions или /v1/responses)."
      };
    }
    const mode = match[1].toLowerCase() === "responses" ? "responses" : "chat_completions";
    const baseUrl = raw.replace(/\/(chat\/completions|responses)$/i, "");
    return { ok: true, url: raw, baseUrl: baseUrl, endpointMode: mode };
  },

  isValidBotTokenFormat(token) {
    return /^\d{6,}:[A-Za-z0-9_-]{25,}$/.test(String(token || "").trim());
  },

  isValidTimeZone(tz) {
    const candidate = String(tz || "").trim();
    if (!candidate || candidate.length > 64) return false;
    try {
      Utilities.formatDate(new Date(), candidate, "yyyy-MM-dd");
      return true;
    } catch (e) {
      return false;
    }
  },

  /**
   * Безопасный разбор JSON от языковой модели без eval/new Function.
   */
  parseModelJson(text) {
    if (typeof text !== "string") return null;
    const trimmed = text.trim();
    if (!trimmed) return null;

    // 1. Попытка прямого JSON.parse
    try {
      return JSON.parse(trimmed);
    } catch (e) {
      // Продолжаем с извлечением блока JSON
    }

    // 2. Извлечение fenced code block ```json ... ```
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced && fenced[1]) {
      try {
        return JSON.parse(fenced[1].trim());
      } catch (e) {
        // Идём дальше
      }
    }

    // 3. Поиск первого сбалансированного объекта {...}
    const start = trimmed.indexOf("{");
    if (start === -1) return null;
    let depth = 0;
    let inString = false;
    let escape = false;
    for (let i = start; i < trimmed.length; i++) {
      const ch = trimmed[i];
      if (inString) {
        if (escape) {
          escape = false;
        } else if (ch === "\\") {
          escape = true;
        } else if (ch === '"') {
          inString = false;
        }
        continue;
      }
      if (ch === '"') {
        inString = true;
      } else if (ch === "{") {
        depth++;
      } else if (ch === "}") {
        depth--;
        if (depth === 0) {
          try {
            return JSON.parse(trimmed.slice(start, i + 1));
          } catch (e) {
            return null;
          }
        }
      }
    }
    return null;
  },

  /**
   * Строит Telegram Deep Link для одноразовой привязки владельца.
   * Ограничение Telegram Bot API: start-параметр до 64 символов [A-Za-z0-9_-].
   */
  buildDeepLink(username, code) {
    const cleanUser = String(username || "").replace(/^@/, "").trim();
    const cleanCode = String(code || "").trim();
    if (!/^[A-Za-z0-9_]{3,64}$/.test(cleanUser)) return "";
    if (!/^[A-Za-z0-9_-]{8,58}$/.test(cleanCode)) return "";
    return "https://t.me/" + cleanUser + "?start=link_" + cleanCode;
  },

  /**
   * Одноразовый код привязки владельца (действует 15 минут).
   * Поддерживает Telegram Deep Linking (?start=link_<code>) и ручную команду /link <code>.
   */
  createLinkCode(botUsername) {
    if (AIHubConfig.hasSecret("OWNER_ID")) {
      return {
        alreadyLinked: true,
        code: null,
        deepLink: null,
        deepLinkCommand: null,
        linkCommand: null,
        expiresAt: null
      };
    }
    const code = Utilities.getUuid();
    const expiresAt = Date.now() + AIHUB_APP.TIMING.LINK_TTL_MS;
    const username = String(botUsername || AIHubConfig.get("TG_BOT_USERNAME", "")).replace(/^@/, "").trim();
    const deepLink = this.buildDeepLink(username, code);
    const deepLinkCommand = "/start link_" + code;
    const linkCommand = "/link " + code;

    AIHubConfig.set("LINK_CODE", code);
    AIHubConfig.set("LINK_EXPIRES", expiresAt);
    // Намеренно выводим одноразовую ссылку/команду только при явном вызове владельцем
    console.log(
      deepLink
        ? ("Одноразовая ссылка привязки (действует 15 минут): " + deepLink + " (резерв: " + linkCommand + ")")
        : ("Одноразовая команда привязки (действует 15 минут): " + deepLinkCommand + " или " + linkCommand)
    );
    return {
      alreadyLinked: false,
      code: code,
      deepLink: deepLink || null,
      deepLinkCommand: deepLinkCommand,
      linkCommand: linkCommand,
      expiresAt: expiresAt
    };
  },

  /**
   * Постоянное сравнение строк (защита от простых timing-атак на код привязки).
   */
  constantTimeEqual(a, b) {
    const s1 = String(a || "");
    const s2 = String(b || "");
    if (s1.length !== s2.length) return false;
    let diff = 0;
    for (let i = 0; i < s1.length; i++) {
      diff |= s1.charCodeAt(i) ^ s2.charCodeAt(i);
    }
    return diff === 0;
  },

  tryLinkOwner(message) {
    if (AIHubConfig.hasSecret("OWNER_ID")) return { linked: false, reason: "already_linked" };
    if (!message || !message.chat || message.chat.type !== "private") {
      return { linked: false, reason: "not_private" };
    }
    if (!message.from || !message.from.id) {
      return { linked: false, reason: "no_sender" };
    }
    const code = AIHubConfig.get("LINK_CODE", "");
    const expires = AIHubConfig.getNum("LINK_EXPIRES", 0);
    if (!code || !expires) return { linked: false, reason: "no_code" };
    if (Date.now() > expires) {
      AIHubConfig.del("LINK_CODE");
      AIHubConfig.del("LINK_EXPIRES");
      return { linked: false, reason: "expired" };
    }
    const text = String(message.text || "").trim();
    const matchesDeepLink = this.constantTimeEqual(text, "/start link_" + code);
    const matchesLegacy = this.constantTimeEqual(text, "/link " + code);
    if (!(matchesDeepLink | matchesLegacy)) {
      return { linked: false, reason: "mismatch" };
    }
    AIHubConfig.set("OWNER_ID", String(message.from.id));
    AIHubConfig.del("LINK_CODE");
    AIHubConfig.del("LINK_EXPIRES");
    return {
      linked: true,
      ownerId: String(message.from.id),
      method: matchesDeepLink ? "deep_link" : "command"
    };
  },

  /**
   * Идемпотентный замок для защиты от повторного выполнения inline-операций.
   */
  hasProcessedCallback(token) {
    if (!token) return false;
    const raw = AIHubConfig.cache().get("CB_DONE_" + token);
    return raw === "1";
  },

  markCallbackProcessed(token) {
    if (!token) return;
    AIHubConfig.cache().put("CB_DONE_" + token, "1", 1800);
  }
};

// ====================================================================
// МОДУЛЬ: src/FinanceConfig.gs
// ====================================================================

/**
 * AI Hub v1.5.0 — централизованная конфигурация финансовой системы.
 * Работает поверх существующих Script Properties и CacheService (без второго хранилища).
 */

var HubFinanceConfig = (function () {
  'use strict';

  var MONEY_SCALE = 1000000000; // 1e9 (нано-единицы валюты: $0.000000001)

  var DEFAULTS = Object.freeze({
    GIGA_SCOPE: 'GIGACHAT_API_PERS',
    GIGA_OAUTH_URL: 'https://ngw.devices.sberbank.ru:9443/api/v2/oauth',
    GIGA_API_BASE: 'https://api.giga.chat/v1',
    // Подтверждено по официальной документации developers.sber.ru (get-balance, 19.11.2026).
    // Для тарифов pay-as-you-go API вернёт HTTP 403 — обрабатывается штатно без ошибки.
    GIGA_BALANCE_ENDPOINT_VERIFIED: true,

    ARENA_API_BASE: 'https://api.arena.ai/v1',

    GIGA_DAILY_LIMIT: 3000,
    GIGA_MONTHLY_LIMIT: 60000,

    ARENA_DAILY_LIMIT: 10000,
    ARENA_MONTHLY_LIMIT: 200000,

    ARENA_CURRENCY: 'USD',
    ARENA_DAILY_SPEND_LIMIT: '',
    ARENA_MONTHLY_SPEND_LIMIT: '',
    ARENA_MAX_REQUEST_COST: '',
    ARENA_MIN_BALANCE: '',

    BALANCE_CACHE_SECONDS: 300,
    STATS_CACHE_SECONDS: 15,
    DIAG_COOLDOWN_SECONDS: 15,
    RESERVATION_TTL_SECONDS: 120,

    TIMEZONE: 'Asia/Krasnoyarsk',

    BLOCK_UNKNOWN_PRICING: true,
    NOTIFY_EXPENSES: true,
    ALERT_50: true,
    ALERT_75: true,
    ALERT_90: true,

    MIN_FORECAST_REQUESTS: 5
  });

  function properties() {
    return PropertiesService.getScriptProperties();
  }

  function cache() {
    return CacheService.getScriptCache();
  }

  function get(key) {
    var value = properties().getProperty(key);
    if (value !== null && value !== '') {
      return value;
    }
    if (key === 'GIGA_API_BASE') {
      var legacyBase = properties().getProperty('GIGA_BASE_URL');
      if (legacyBase !== null && legacyBase !== '') {
        var clean = String(legacyBase).trim().replace(/\/+$/, '');
        return /\/v1$/i.test(clean) ? clean : clean + '/v1';
      }
    }
    return Object.prototype.hasOwnProperty.call(DEFAULTS, key)
      ? DEFAULTS[key]
      : null;
  }

  function set(key, value) {
    if (value === null || value === undefined || value === '') {
      properties().deleteProperty(key);
      return;
    }
    properties().setProperty(key, String(value));
  }

  function number(key) {
    var raw = get(key);
    if (raw === null || raw === '') {
      return null;
    }
    var value = Number(raw);
    if (!Number.isFinite(value) || value < 0) {
      throw new Error('INVALID_CONFIG_' + key);
    }
    return value;
  }

  function bool(key) {
    var raw = get(key);
    if (raw === null || raw === '') return false;
    return String(raw).toLowerCase() === 'true';
  }

  function formatDate(date) {
    return Utilities.formatDate(
      date || new Date(),
      get('TIMEZONE'),
      'dd.MM.yyyy HH:mm'
    );
  }

  function parseDecimalToNano(raw) {
    if (raw === null || raw === undefined) return null;
    var str = String(raw).trim().replace(',', '.');
    if (!str) return null;
    var match = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(str);
    if (!match) {
      var num = Number(str);
      if (!Number.isFinite(num)) return null;
      return Math.round(num * MONEY_SCALE);
    }
    var sign = match[1] === '-' ? -1 : 1;
    var intPart = Number(match[2]);
    var fracStr = (match[3] || '').slice(0, 9);
    while (fracStr.length < 9) fracStr += '0';
    var fracPart = Number(fracStr);
    // Округление десятого знака
    if ((match[3] || '').length > 9 && Number(match[3][9]) >= 5) {
      fracPart += 1;
    }
    var result = sign * (intPart * MONEY_SCALE + fracPart);
    return Number.isSafeInteger(result) ? result : null;
  }

  function toNano(value) {
    var parsed = parseDecimalToNano(value);
    if (parsed === null || !Number.isSafeInteger(parsed)) {
      throw new Error('FINANCE_INVALID_MONEY_VALUE');
    }
    return parsed;
  }

  function fromNano(nano) {
    if (nano === null || nano === undefined || !Number.isFinite(Number(nano))) {
      return null;
    }
    return Number(nano) / MONEY_SCALE;
  }

  function formatMoneyNano(nano, currency) {
    if (nano === null || nano === undefined || !Number.isFinite(Number(nano))) {
      return 'Неизвестно';
    }
    var intVal = Math.round(Number(nano));
    var cur = currency || get('ARENA_CURRENCY') || 'USD';
    var prefix = cur === 'USD' ? '$' : '';
    var suffix = cur === 'USD' ? '' : (' ' + cur);

    if (intVal === 0) {
      return prefix + '0' + suffix;
    }
    var sign = intVal < 0 ? '-' : '';
    var absVal = Math.abs(intVal);
    var whole = Math.floor(absVal / MONEY_SCALE);
    var frac = String(absVal % MONEY_SCALE);
    while (frac.length < 9) frac = '0' + frac;
    // Показываем до 6 знаков (или до 9 если сумма очень маленькая)
    var fracTrimmed = frac.slice(0, 6).replace(/0+$/, '');
    if (whole === 0 && !fracTrimmed && absVal > 0) {
      return sign + 'менее ' + prefix + '0.000001' + suffix;
    }
    return sign + prefix + whole + (fracTrimmed ? ('.' + fracTrimmed) : '') + suffix;
  }

  function spreadsheet() {
    if (typeof SpreadsheetApp === 'undefined') return null;
    var id = get('SPREADSHEET_ID');
    try {
      if (id && typeof SpreadsheetApp.openById === 'function') {
        return SpreadsheetApp.openById(id);
      }
    } catch (e) {
      // Fallback к привязанной таблице ниже
    }
    try {
      return SpreadsheetApp.getActiveSpreadsheet();
    } catch (e2) {
      return null;
    }
  }

  function withLock(callback, timeoutMs) {
    var lock = LockService.getScriptLock();
    if (!lock.tryLock(timeoutMs || 5000)) {
      throw new Error('FINANCE_BUSY');
    }
    try {
      return callback();
    } finally {
      lock.releaseLock();
    }
  }

  function sha256Short(text, length) {
    var digest = Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      String(text),
      Utilities.Charset.UTF_8
    );
    var len = length || 24;
    if (typeof Utilities.base64EncodeWebSafe === 'function') {
      return Utilities.base64EncodeWebSafe(digest).slice(0, len);
    }
    return digest
      .map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); })
      .join('')
      .slice(0, len);
  }

  function safeCell(value) {
    var text = String(value == null ? '' : value).slice(0, 1000);
    return /^[\s]*[=+\-@\t\r]/.test(text) ? ("'" + text) : text;
  }

  return {
    MONEY_SCALE: MONEY_SCALE,
    DEFAULTS: DEFAULTS,
    get: get,
    set: set,
    number: number,
    bool: bool,
    cache: cache,
    properties: properties,
    spreadsheet: spreadsheet,
    formatDate: formatDate,
    toNano: toNano,
    fromNano: fromNano,
    formatMoneyNano: formatMoneyNano,
    withLock: withLock,
    sha256Short: sha256Short,
    safeCell: safeCell
  };
})();

// ====================================================================
// МОДУЛЬ: src/Performance.gs
// ====================================================================

/**
 * AI Hub v1.5.0 — телеметрия задержек (БЕЗ секретов и БЕЗ текстов личных сообщений).
 * Отделяет задержку минутного polling-триггера Telegram от фактического времени обработки.
 */

var AIHubPerf = (function () {
  'use strict';

  var STORE_KEY = 'PERF_SAMPLES_V1';
  // Keep the Script Properties value below the per-property size ceiling.
  var MAX_SAMPLES = 25;

  function safeCommandLabel(cmd) {
    return String(cmd || 'unknown')
      .replace(/[^a-zA-Z0-9_:/-]/g, '')
      .slice(0, 32) || 'unknown';
  }

  function record(sample) {
    if (!sample) return;
    var now = Date.now();
    var msgTime = Number(sample.telegramMessageTime || 0);
    var startedAt = Number(sample.processingStartedAt || now);
    var pollingDelay = msgTime > 0 ? Math.max(0, startedAt - msgTime) : null;

    var entry = {
      at: new Date(now).toISOString(),
      command: safeCommandLabel(sample.command),
      provider: String(sample.provider || 'local').slice(0, 16),
      cacheHit: Boolean(sample.cacheHit),
      pollingDelayMs: pollingDelay,
      routingMs: Math.max(0, Number(sample.routingMs || 0)),
      dbMs: Math.max(0, Number(sample.dbMs || 0)),
      llmMs: Math.max(0, Number(sample.llmMs || 0)),
      sendMs: Math.max(0, Number(sample.sendMs || 0)),
      totalMs: Math.max(0, Number(sample.totalMs || (now - startedAt))),
      error: Boolean(sample.error)
    };

    try {
      var list = AIHubConfig.getJson(STORE_KEY, []) || [];
      if (!Array.isArray(list)) list = [];
      list.unshift(entry);
      AIHubConfig.setJson(STORE_KEY, list.slice(0, MAX_SAMPLES));
    } catch (e) {
      // Метрики никогда не должны ломать ответ пользователю
    }
    return entry;
  }

  function percentile(sorted, p) {
    if (!sorted.length) return 0;
    var idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
    return Math.round(sorted[idx]);
  }

  function statsFor(values) {
    var nums = values.filter(function (v) { return typeof v === 'number' && Number.isFinite(v); }).sort(function (a, b) { return a - b; });
    if (!nums.length) return { count: 0, avg: 0, median: 0, p95: 0 };
    var sum = nums.reduce(function (a, b) { return a + b; }, 0);
    return {
      count: nums.length,
      avg: Math.round(sum / nums.length),
      median: percentile(nums, 50),
      p95: percentile(nums, 95)
    };
  }

  function summary() {
    var list = AIHubConfig.getJson(STORE_KEY, []) || [];
    if (!Array.isArray(list)) list = [];
    var local = list.filter(function (s) { return s.provider === 'local'; });
    var llm = list.filter(function (s) { return s.provider === 'giga' || s.provider === 'arena'; });
    var cacheHits = list.filter(function (s) { return s.cacheHit; }).length;
    var errors = list.filter(function (s) { return s.error; }).length;

    return {
      count: list.length,
      localCount: local.length,
      llmCount: llm.length,
      cacheHits: cacheHits,
      errors: errors,
      pollingDelay: statsFor(list.map(function (s) { return s.pollingDelayMs; })),
      localTotal: statsFor(local.map(function (s) { return s.totalMs; })),
      llmTotal: statsFor(llm.map(function (s) { return s.totalMs; })),
      sendDuration: statsFor(list.map(function (s) { return s.sendMs; })),
      recent: list.slice(0, 10)
    };
  }

  function formatSpeed() {
    var s = summary();
    if (!s.count) {
      return '⏱ Скорость обработки\n\nЗамеров пока нет. Отправьте пару команд и повторите /speed.';
    }
    var lines = [
      '⏱ Скорость AI Hub (' + s.count + ' замеров)',
      '',
      '📩 Ожидание polling Telegram:',
      '  Среднее: ' + (s.pollingDelay.avg / 1000).toFixed(1) + ' с · Медиана: ' + (s.pollingDelay.median / 1000).toFixed(1) + ' с · p95: ' + (s.pollingDelay.p95 / 1000).toFixed(1) + ' с',
      '',
      '⚡ Локальная обработка (0 токенов):',
      '  Запросов: ' + s.localCount + ' · Среднее: ' + s.localTotal.avg + ' мс · p95: ' + s.localTotal.p95 + ' мс',
      '',
      '🤖 Запросы к LLM (GigaChat/Arena):',
      '  Запросов: ' + s.llmCount + (s.llmCount ? (' · Среднее: ' + s.llmTotal.avg + ' мс · p95: ' + s.llmTotal.p95 + ' мс') : ''),
      '',
      '📤 Отправка в Telegram: среднее ' + s.sendDuration.avg + ' мс',
      '💾 Попаданий в кеш: ' + s.cacheHits + ' · Ошибок: ' + s.errors,
      '',
      'ℹ️ Главная задержка сейчас — минутный триггер Google Apps Script (polling), а не локальный код.'
    ];
    return lines.join('\n');
  }

  return {
    record: record,
    summary: summary,
    formatSpeed: formatSpeed
  };
})();

// ====================================================================
// МОДУЛЬ: src/Statistics.gs
// ====================================================================

/**
 * AI Hub — учёт токенов (дневной и месячный), запросов, локальных команд
 * и опциональной стоимости Arena API (ТОЛЬКО при заданных пользователем проверенных тарифах).
 */

const AIHubStats = {
  todayStamp(now) {
    return Utilities.formatDate(now || new Date(), AIHubConfig.timezone(), "yyyyMMdd");
  },

  monthStamp(now) {
    return Utilities.formatDate(now || new Date(), AIHubConfig.timezone(), "yyyyMM");
  },

  dailyKey(provider, now) {
    return "TOK_D_" + provider + "_" + this.todayStamp(now);
  },

  monthlyKey(provider, now) {
    return "TOK_M_" + provider + "_" + this.monthStamp(now);
  },

  usedToday(provider, now) {
    return AIHubConfig.getNum(this.dailyKey(provider, now), 0);
  },

  usedMonth(provider, now) {
    return AIHubConfig.getNum(this.monthlyKey(provider, now), 0);
  },

  dailyLimit(provider) {
    return provider === "arena"
      ? AIHubConfig.getNum("ARENA_DAILY_LIMIT", AIHUB_APP.ARENA.DEFAULT_DAILY_LIMIT)
      : AIHubConfig.getNum("GIGA_DAILY_LIMIT", AIHUB_APP.GIGA.DEFAULT_DAILY_LIMIT);
  },

  monthlyLimit(provider) {
    return provider === "arena"
      ? AIHubConfig.getNum("ARENA_MONTHLY_LIMIT", AIHUB_APP.ARENA.DEFAULT_MONTHLY_LIMIT)
      : AIHubConfig.getNum("GIGA_MONTHLY_LIMIT", AIHUB_APP.GIGA.DEFAULT_MONTHLY_LIMIT);
  },

  /**
   * Консервативная оценка входных токенов (для кириллицы/JSON ~ 1 токен на 2 символа).
   */
  estimateTokens(messages) {
    const raw = typeof messages === "string" ? messages : JSON.stringify(messages);
    return Math.max(1, Math.ceil(raw.length / 2));
  },

  /**
   * Проверка дневного и месячного бюджетов перед запросом к модели.
   */
  checkBudget(provider, inputEstimate, desiredOutput) {
    const dUsed = this.usedToday(provider);
    const dLimit = this.dailyLimit(provider);
    const mUsed = this.usedMonth(provider);
    const mLimit = this.monthlyLimit(provider);

    const dRemaining = dLimit - dUsed;
    const mRemaining = mLimit - mUsed;
    const remaining = Math.min(dRemaining, mRemaining);
    const allowedOutput = Math.min(desiredOutput, remaining - inputEstimate);

    if (dRemaining <= inputEstimate) {
      return {
        ok: false,
        reason: "daily_limit_exceeded",
        allowedOutput: 0,
        dailyRemaining: Math.max(0, dRemaining),
        monthlyRemaining: Math.max(0, mRemaining)
      };
    }
    if (mRemaining <= inputEstimate) {
      return {
        ok: false,
        reason: "monthly_limit_exceeded",
        allowedOutput: 0,
        dailyRemaining: Math.max(0, dRemaining),
        monthlyRemaining: Math.max(0, mRemaining)
      };
    }
    if (!Number.isFinite(allowedOutput) || allowedOutput < 60) {
      return {
        ok: false,
        reason: "insufficient_budget_for_output",
        allowedOutput: 0,
        dailyRemaining: Math.max(0, dRemaining),
        monthlyRemaining: Math.max(0, mRemaining)
      };
    }
    return {
      ok: true,
      allowedOutput: Math.floor(allowedOutput),
      dailyRemaining: dRemaining,
      monthlyRemaining: mRemaining
    };
  },

  /**
   * Расчёт стоимости Arena только если пользователь явно указал проверенные тарифы за 1M токенов.
   */
  computeArenaCost(usage) {
    const inRateRaw = AIHubConfig.get("ARENA_INPUT_PRICE_PER_1M", "");
    const outRateRaw = AIHubConfig.get("ARENA_OUTPUT_PRICE_PER_1M", "");
    if (!inRateRaw || !outRateRaw) return null;

    const inRate = Number(inRateRaw);
    const outRate = Number(outRateRaw);
    if (!Number.isFinite(inRate) || !Number.isFinite(outRate) || inRate < 0 || outRate < 0) {
      return null;
    }

    const promptTokens = Number(usage && usage.prompt_tokens) || 0;
    const completionTokens = Number(usage && usage.completion_tokens) || 0;
    return (promptTokens / 1000000) * inRate + (completionTokens / 1000000) * outRate;
  },

  recordUsage(provider, usage, fallbackEstimate) {
    const total = Number(usage && usage.total_tokens) > 0
      ? Number(usage.total_tokens)
      : Math.max(0, Number(fallbackEstimate) || 0);

    AIHubConfig.inc(this.dailyKey(provider), total);
    AIHubConfig.inc(this.monthlyKey(provider), total);
    AIHubConfig.inc("TOTAL_" + provider, total);
    AIHubConfig.inc("CALLS_" + provider, 1);

    if (provider === "arena") {
      const cost = this.computeArenaCost(usage);
      if (cost !== null) {
        const prev = AIHubConfig.getNum("ARENA_EST_COST_M_" + this.monthStamp(), 0);
        AIHubConfig.set("ARENA_EST_COST_M_" + this.monthStamp(), (prev + cost).toFixed(6));
      }
    }

    AIHubConfig.set("LAST_SYNC_AT", new Date().toISOString());
    return total;
  },

  incLocal() {
    return AIHubConfig.inc("LOCAL_COMMANDS", 1);
  },

  snapshot() {
    const month = this.monthStamp();
    const hasArenaTariff = Boolean(
      AIHubConfig.get("ARENA_INPUT_PRICE_PER_1M", "") &&
      AIHubConfig.get("ARENA_OUTPUT_PRICE_PER_1M", "")
    );
    return {
      provider: AIHubConfig.provider(),
      giga: {
        today: this.usedToday("giga"),
        dailyLimit: this.dailyLimit("giga"),
        month: this.usedMonth("giga"),
        monthlyLimit: this.monthlyLimit("giga"),
        total: AIHubConfig.getNum("TOTAL_giga", 0),
        calls: AIHubConfig.getNum("CALLS_giga", 0)
      },
      arena: {
        today: this.usedToday("arena"),
        dailyLimit: this.dailyLimit("arena"),
        month: this.usedMonth("arena"),
        monthlyLimit: this.monthlyLimit("arena"),
        total: AIHubConfig.getNum("TOTAL_arena", 0),
        calls: AIHubConfig.getNum("CALLS_arena", 0),
        hasTariff: hasArenaTariff,
        estimatedMonthlyCost: hasArenaTariff
          ? AIHubConfig.getNum("ARENA_EST_COST_M_" + month, 0)
          : null
      },
      localCommands: AIHubConfig.getNum("LOCAL_COMMANDS", 0),
      lastSyncAt: AIHubConfig.get("LAST_SYNC_AT", "")
    };
  },

  formatTelegram() {
    const s = this.snapshot();
    let out =
      "📊 AI Hub — статистика\n\n" +
      "🟢 GigaChat\n" +
      "Сегодня: " + s.giga.today + " / " + s.giga.dailyLimit + "\n" +
      "За месяц: " + s.giga.month + " / " + s.giga.monthlyLimit + "\n" +
      "Всего: " + s.giga.total + " · Запросов: " + s.giga.calls + "\n\n" +
      "🔵 Arena API\n" +
      "Сегодня: " + s.arena.today + " / " + s.arena.dailyLimit + "\n" +
      "За месяц: " + s.arena.month + " / " + s.arena.monthlyLimit + "\n" +
      "Всего: " + s.arena.total + " · Запросов: " + s.arena.calls + "\n";

    if (s.arena.hasTariff && s.arena.estimatedMonthlyCost !== null) {
      out += "Оценка за месяц (по вашим тарифам): $" + s.arena.estimatedMonthlyCost.toFixed(4) + "\n";
    } else {
      out += "Стоимость: тарифы не заданы\n";
    }

    out +=
      "\n⚡ Локальных команд: " + s.localCommands + "\n" +
      "Активный провайдер: " + AIHubConfig.providerLabel(s.provider);

    return out;
  }
};

// ====================================================================
// МОДУЛЬ: src/Storage.gs
// ====================================================================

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

// ====================================================================
// МОДУЛЬ: src/Memory.gs
// ====================================================================

/**
 * AI Hub — многосессионная память диалогов.
 * Соответствие: Telegram Message ID -> Session ID -> Provider -> Model -> Agent.
 * Истории разных провайдеров строго изолированы и не передаются друг другу.
 */

const AIHubMemory = {
  STORE_KEY: "MEM_SESSIONS_V2",
  MSG_MAP_KEY: "MEM_MSG_MAP_V2",
  ACTIVE_KEY: "MEM_ACTIVE_BY_KEY",
  MAX_SESSIONS: 12,
  MAX_MESSAGES_PER_SESSION: 6,
  MAX_MSG_MAP: 60,
  MAX_STORE_BYTES: 7500,

  loadSessions() {
    const data = AIHubConfig.getJson(this.STORE_KEY, {});
    return data && typeof data === "object" ? data : {};
  },

  saveSessions(sessions) {
    // Обрезаем устаревшие и самые старые сессии для соблюдения квоты Script Properties
    const entries = Object.keys(sessions)
      .map(id => sessions[id])
      .filter(Boolean)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

    const cutoff = Date.now() - AIHubConfig.retentionDays() * 86400000;
    const kept = {};
    for (let i = 0; i < entries.length && i < this.MAX_SESSIONS; i++) {
      const s = entries[i];
      if ((s.updatedAt || 0) < cutoff) continue;
      kept[s.id] = s;
    }

    let json = JSON.stringify(kept);
    while (
      Utilities.newBlob(json).getBytes().length > this.MAX_STORE_BYTES &&
      Object.keys(kept).length > 1
    ) {
      const ids = Object.keys(kept).sort((a, b) => (kept[a].updatedAt || 0) - (kept[b].updatedAt || 0));
      delete kept[ids[0]];
      json = JSON.stringify(kept);
    }

    AIHubConfig.set(this.STORE_KEY, json);
  },

  loadMsgMap() {
    const map = AIHubConfig.getJson(this.MSG_MAP_KEY, {});
    return map && typeof map === "object" ? map : {};
  },

  saveMsgMap(map) {
    const keys = Object.keys(map);
    if (keys.length > this.MAX_MSG_MAP) {
      keys
        .sort((a, b) => (map[a].at || 0) - (map[b].at || 0))
        .slice(0, keys.length - this.MAX_MSG_MAP)
        .forEach(k => delete map[k]);
    }
    AIHubConfig.setJson(this.MSG_MAP_KEY, map);
  },

  activeKey(provider, agent) {
    return provider + ":" + agent;
  },

  createSession(provider, model, agent) {
    const id = "s_" + Utilities.getUuid().slice(0, 8);
    const sessions = this.loadSessions();
    const session = {
      id: id,
      provider: provider,
      model: model || "",
      agent: agent || "chat",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: []
    };
    sessions[id] = session;
    this.saveSessions(sessions);

    const active = AIHubConfig.getJson(this.ACTIVE_KEY, {}) || {};
    active[this.activeKey(provider, agent || "chat")] = id;
    AIHubConfig.setJson(this.ACTIVE_KEY, active);
    return session;
  },

  getSession(sessionId) {
    if (!sessionId) return null;
    const sessions = this.loadSessions();
    return sessions[sessionId] || null;
  },

  getOrCreateActive(provider, model, agent, forceNew) {
    if (forceNew) {
      return this.createSession(provider, model, agent);
    }
    const active = AIHubConfig.getJson(this.ACTIVE_KEY, {}) || {};
    const id = active[this.activeKey(provider, agent)];
    const existing = id ? this.getSession(id) : null;
    // Не смешиваем историю между разными провайдерами!
    if (existing && existing.provider === provider && existing.agent === agent) {
      if (model && existing.model !== model) {
        existing.model = model;
      }
      return existing;
    }
    return this.createSession(provider, model, agent);
  },

  /**
   * Поиск сессии по reply_to_message_id в Telegram.
   * Возвращает сессию только если провайдер совпадает (не передаём историю чужому провайдеру).
   */
  resolveByReply(replyToMessageId) {
    if (!replyToMessageId) return null;
    const map = this.loadMsgMap();
    const meta = map[String(replyToMessageId)];
    if (!meta || !meta.sessionId) return null;
    const session = this.getSession(meta.sessionId);
    return session ? { meta: meta, session: session } : null;
  },

  linkMessage(telegramMessageId, session) {
    if (!telegramMessageId || !session) return;
    const map = this.loadMsgMap();
    map[String(telegramMessageId)] = {
      sessionId: session.id,
      provider: session.provider,
      model: session.model,
      agent: session.agent,
      at: Date.now()
    };
    this.saveMsgMap(map);
  },

  readMessages(session) {
    if (!session || !Array.isArray(session.messages)) return [];
    return session.messages.map(m => ({ role: m.role, content: m.content }));
  },

  appendTurn(session, userText, assistantText, telegramMessageId) {
    const sessions = this.loadSessions();
    const target = sessions[session.id] || session;
    target.provider = session.provider;
    target.model = session.model;
    target.agent = session.agent;
    target.updatedAt = Date.now();
    target.messages = Array.isArray(target.messages) ? target.messages : [];

    const maxUser = AIHubConfig.economyMode() ? 400 : 700;
    const maxAsst = AIHubConfig.economyMode() ? 650 : 1200;

    target.messages.push({ role: "user", content: String(userText || "").slice(0, maxUser) });
    target.messages.push({ role: "assistant", content: String(assistantText || "").slice(0, maxAsst) });
    target.messages = target.messages.slice(-this.MAX_MESSAGES_PER_SESSION);

    sessions[target.id] = target;
    this.saveSessions(sessions);

    if (telegramMessageId) {
      this.linkMessage(telegramMessageId, target);
    }

    if (AIHubConfig.historyEnabled()) {
      AIHubStorage.appendHistoryRow({
        sessionId: target.id,
        provider: target.provider,
        model: target.model,
        agent: target.agent,
        role: "user",
        content: userText
      });
      AIHubStorage.appendHistoryRow({
        sessionId: target.id,
        provider: target.provider,
        model: target.model,
        agent: target.agent,
        role: "assistant",
        content: assistantText
      });
    }

    return target;
  },

  listSessions() {
    const sessions = this.loadSessions();
    return Object.keys(sessions)
      .map(id => sessions[id])
      .filter(Boolean)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  },

  clearCurrent() {
    const provider = AIHubConfig.provider();
    const agent = AIHubConfig.mode() === "auto"
      ? AIHubConfig.get("LAST_" + provider, "chat")
      : AIHubConfig.mode();

    const active = AIHubConfig.getJson(this.ACTIVE_KEY, {}) || {};
    const key = this.activeKey(provider, agent);
    const id = active[key];
    if (id) {
      const sessions = this.loadSessions();
      delete sessions[id];
      this.saveSessions(sessions);
      delete active[key];
      AIHubConfig.setJson(this.ACTIVE_KEY, active);
    }
    return agent;
  },

  clearAll() {
    AIHubConfig.del(this.STORE_KEY);
    AIHubConfig.del(this.MSG_MAP_KEY);
    AIHubConfig.del(this.ACTIVE_KEY);
    AIHubStorage.clearHistorySheet();
  },

  pruneExpired() {
    this.saveSessions(this.loadSessions());
  },

  exportSafe() {
    return this.listSessions().map(s => ({
      id: s.id,
      provider: s.provider,
      model: s.model,
      agent: s.agent,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
      turns: (s.messages || []).length / 2,
      messages: (s.messages || []).map(m => ({
        role: m.role,
        content: AIHubSecurity.redact(m.content)
      }))
    }));
  },

  formatChatsList() {
    const list = this.listSessions();
    if (!list.length) {
      return "📂 Сохранённых диалогов пока нет.\nНапиши сообщение, чтобы начать новый чат.";
    }
    let out = "📂 Мои активные диалоги (" + list.length + ")\n\n";
    list.slice(0, 8).forEach((s, idx) => {
      const pLabel = s.provider === "arena" ? "🔵 Arena" : "🟢 GigaChat";
      const preview = s.messages && s.messages[0]
        ? s.messages[0].content.slice(0, 45).replace(/\n/g, " ")
        : "(пусто)";
      out += (idx + 1) + ". " + pLabel + " · " + s.agent + " [" + s.id + "]\n";
      out += "   «" + preview + (preview.length >= 45 ? "…" : "") + "»\n";
    });
    out += "\nОтветь (Reply) на сообщение бота, чтобы продолжить именно тот диалог.";
    return out;
  }
};

// ====================================================================
// МОДУЛЬ: src/Keyboard.gs
// ====================================================================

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

// ====================================================================
// МОДУЛЬ: src/FinanceKeyboard.gs
// ====================================================================

/**
 * AI Hub v1.5.0 — inline-клавиатуры для финансовых и диагностических команд.
 */

var HubFinanceKeyboard = (function () {
  'use strict';

  function button(text, callback) {
    return { text: text, callback_data: callback };
  }

  function main() {
    return {
      inline_keyboard: [
        [
          button('💰 Баланс', 'fin:balance'),
          button('📊 Расходы', 'fin:expenses')
        ],
        [
          button('🔵 Arena', 'fin:arenaBalance'),
          button('🟢 GigaChat', 'fin:gigaBalance')
        ],
        [
          button('📈 Прогноз', 'fin:forecast'),
          button('💳 Цена запроса', 'fin:lastCost')
        ],
        [
          button('🔧 Диагностика', 'fin:diagnostics'),
          button('⏱ Скорость', 'fin:speed')
        ],
        [
          button('🔄 Обновить', 'fin:refresh')
        ]
      ]
    };
  }

  function diagnostics() {
    return {
      inline_keyboard: [
        [button('🟢 Проверить GigaChat', 'fin:gigaCheck')],
        [button('🔵 Проверить Arena', 'fin:arenaCheck')],
        [button('💰 Мой баланс', 'fin:balance')]
      ]
    };
  }

  function resolveCallback(data) {
    var allowed = [
      'balance', 'expenses', 'arenaBalance', 'gigaBalance',
      'forecast', 'lastCost', 'diagnostics', 'gigaCheck',
      'arenaCheck', 'refresh', 'speed'
    ];
    var match = /^fin:([a-zA-Z]+)$/.exec(String(data || ''));
    if (!match || allowed.indexOf(match[1]) < 0) {
      return null;
    }
    return match[1];
  }

  return {
    main: main,
    diagnostics: diagnostics,
    resolveCallback: resolveCallback
  };
})();

// ====================================================================
// МОДУЛЬ: src/Telegram.gs
// ====================================================================

/**
 * AI Hub — клиент Telegram Bot API, polling через триггеры, дедупликация updates,
 * защита через LockService, отправка длинных сообщений и файлов (sendDocument).
 */

const AIHubTelegram = {
  SEEN_CACHE_KEY: "TG_SEEN_UPDATES",
  SEEN_MAX: 100,

  call(method, payload, isMultipart) {
    const token = AIHubConfig.get("BOT_TOKEN", "");
    if (!token) {
      throw new Error("TG_NO_BOT_TOKEN");
    }

    const url = "https://api.telegram.org/bot" + token + "/" + method;
    const options = {
      method: "post",
      muteHttpExceptions: true,
      followRedirects: false
    };

    if (isMultipart) {
      options.payload = payload;
    } else {
      options.contentType = "application/json";
      options.payload = JSON.stringify(payload || {});
    }

    let response;
    try {
      response = UrlFetchApp.fetch(url, options);
    } catch (err) {
      // Никогда не пробрасываем исходное исключение — оно может содержать URL с BOT_TOKEN
      throw new Error("TG_NETWORK_ERROR");
    }

    const code = response.getResponseCode();
    let data = null;
    try {
      data = JSON.parse(response.getContentText());
    } catch (e) {
      throw new Error("TG_BAD_JSON_HTTP_" + code);
    }

    if (!data || !data.ok) {
      throw new Error("TG_HTTP_" + code);
    }

    return data.result;
  },

  testConnection(tokenOverride) {
    const prev = AIHubConfig.get("BOT_TOKEN", "");
    const candidate = tokenOverride ? String(tokenOverride).trim() : prev;
    if (!candidate) {
      return { ok: false, error: "Токен Telegram-бота не указан." };
    }
    if (!AIHubSecurity.isValidBotTokenFormat(candidate)) {
      return { ok: false, error: "Неверный формат токена Telegram (ожидается ID:строка)." };
    }

    const urlBase = "https://api.telegram.org/bot" + candidate + "/";
    try {
      const meResp = UrlFetchApp.fetch(urlBase + "getMe", {
        method: "post",
        contentType: "application/json",
        payload: "{}",
        muteHttpExceptions: true,
        followRedirects: false
      });
      const meData = JSON.parse(meResp.getContentText());
      if (!meData.ok || !meData.result) {
        return { ok: false, error: "Telegram отклонил токен (HTTP " + meResp.getResponseCode() + ")." };
      }

      const whResp = UrlFetchApp.fetch(urlBase + "getWebhookInfo", {
        method: "post",
        contentType: "application/json",
        payload: "{}",
        muteHttpExceptions: true,
        followRedirects: false
      });
      const whData = JSON.parse(whResp.getContentText());
      const webhookUrl = whData && whData.ok && whData.result ? whData.result.url : "";

      return {
        ok: true,
        username: meData.result.username || "",
        firstName: meData.result.first_name || "",
        hasWebhook: Boolean(webhookUrl),
        webhookWarning: webhookUrl
          ? "У бота уже настроен webhook. Polling не сможет получать сообщения, пока вы не создадите нового бота или явно не отключите webhook."
          : ""
      };
    } catch (e) {
      return { ok: false, error: "Сетевая ошибка при проверке Telegram Bot API." };
    }
  },

  send(text, markup, options) {
    const owner = AIHubConfig.get("OWNER_ID", "");
    if (!owner) return null;

    const opts = options || {};
    const message = String(text === undefined || text === null ? "" : text);
    if (!message.trim()) return null;

    // FastBridge runs the normal GAS handlers in a sandbox capture mode. It must
    // never send Telegram requests itself; the Worker owns delivery and retries.
    if (Array.isArray(this.capture)) {
      this.capture.push({ text: message, markup: markup || null, options: options || null });
      return { message_id: null, captured: true };
    }

    const chunkSize = AIHUB_APP.TIMING.TELEGRAM_CHUNK_SIZE;
    let lastResult = null;
    for (let i = 0; i < message.length; i += chunkSize) {
      const chunk = message.slice(i, i + chunkSize);
      const isLast = i + chunkSize >= message.length;
      const payload = {
        chat_id: owner,
        text: chunk
      };
      if (isLast && markup) {
        payload.reply_markup = markup;
      }
      if (i === 0 && opts.replyToMessageId) {
        payload.reply_to_message_id = opts.replyToMessageId;
      }
      lastResult = this.call("sendMessage", payload, false);
    }
    return lastResult;
  },

  sendDocument(filename, content, caption, markup) {
    const owner = AIHubConfig.get("OWNER_ID", "");
    if (!owner) return null;

    const safeName = String(filename || "output.txt")
      .replace(/[^A-Za-z0-9._-]/g, "_")
      .slice(0, 64) || "output.txt";
    const blob = Utilities.newBlob(String(content || ""), "text/plain; charset=utf-8", safeName);
    const payload = {
      chat_id: String(owner),
      document: blob
    };
    if (caption) {
      payload.caption = String(caption).slice(0, 1000);
    }
    if (markup) {
      payload.reply_markup = JSON.stringify(markup);
    }
    return this.call("sendDocument", payload, true);
  },

  typing() {
    const owner = AIHubConfig.get("OWNER_ID", "");
    if (!owner) return;
    try {
      this.call("sendChatAction", { chat_id: owner, action: "typing" }, false);
    } catch (e) {
      // Не прерываем обработку, если индикатор печати не отправился
    }
  },

  answerCallback(callbackQueryId, text) {
    if (!callbackQueryId) return;
    if (Array.isArray(this.capture)) return;
    try {
      const payload = { callback_query_id: callbackQueryId };
      if (text) payload.text = String(text).slice(0, 180);
      this.call("answerCallbackQuery", payload, false);
    } catch (e) {
      // Кнопка могла устареть
    }
  },

  loadSeenIds() {
    const raw = AIHubConfig.cache().get(this.SEEN_CACHE_KEY);
    if (raw) {
      try {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      } catch (e) {
        // fallback ниже
      }
    }
    const saved = AIHubConfig.getJson("TG_SEEN_IDS", []);
    return Array.isArray(saved) ? saved : [];
  },

  saveSeenIds(ids) {
    const trimmed = ids.slice(-this.SEEN_MAX);
    const json = JSON.stringify(trimmed);
    AIHubConfig.cache().put(this.SEEN_CACHE_KEY, json, 21600);
    AIHubConfig.set("TG_SEEN_IDS", json);
  },

  isDuplicateUpdate(updateId) {
    if (updateId === undefined || updateId === null) return false;
    const seen = this.loadSeenIds();
    return seen.indexOf(Number(updateId)) >= 0;
  },

  markUpdateSeen(updateId) {
    if (updateId === undefined || updateId === null) return;
    const seen = this.loadSeenIds();
    const id = Number(updateId);
    if (seen.indexOf(id) < 0) {
      seen.push(id);
      this.saveSeenIds(seen);
    }
  },

  poll(handlers) {
    if (!AIHubConfig.hasSecret("BOT_TOKEN")) {
      return { ok: false, reason: "no_bot_token", processed: 0 };
    }

    const lock = LockService.getScriptLock();
    if (!lock.tryLock(1000)) {
      return { ok: true, reason: "locked", processed: 0 };
    }

    const startedAt = Date.now();
    const pendingUpdates = [];

    try {
      const offset = AIHubConfig.getNum("TG_OFFSET", 0);
      const updates = this.call("getUpdates", {
        offset: offset,
        limit: 10,
        timeout: 0,
        allowed_updates: ["message", "callback_query"]
      }, false);

      AIHubConfig.set("LAST_POLL_AT", new Date().toISOString());

      if (Array.isArray(updates) && updates.length) {
        for (let i = 0; i < updates.length; i++) {
          const update = updates[i];
          const updateId = update && update.update_id;
          if (typeof updateId === "number") {
            AIHubConfig.set("TG_OFFSET", Math.max(AIHubConfig.getNum("TG_OFFSET", 0), updateId + 1));
            if (this.isDuplicateUpdate(updateId)) {
              continue;
            }
            this.markUpdateSeen(updateId);
          }
          pendingUpdates.push(update);
        }
      }
    } finally {
      // Освобождаем глобальный lock ДО длительных сетевых запросов к LLM!
      lock.releaseLock();
    }

    let processed = 0;
    for (let i = 0; i < pendingUpdates.length; i++) {
      if (Date.now() - startedAt > AIHUB_APP.TIMING.POLL_BUDGET_MS) {
        AIHubSecurity.safeLog("warn", "TG_POLL_BUDGET_REACHED");
        break;
      }

      const update = pendingUpdates[i];
      try {
        if (handlers && typeof handlers.onUpdate === "function") {
          handlers.onUpdate(update);
        }
        processed++;
      } catch (err) {
        const safeErr = AIHubSecurity.sanitizeError(err);
        AIHubSecurity.safeLog("error", "TG_UPDATE_ERROR: " + safeErr);
        AIHubStorage.logAction("telegram", "Ошибка обработки update: " + safeErr, "error");
        if (AIHubConfig.hasSecret("OWNER_ID")) {
          try {
            this.send(
              "⚠️ Не удалось выполнить запрос.\n" +
              "Диагностика: " + safeErr + "\n" +
              "Проверь /settings."
            );
          } catch (sendErr) {
            AIHubSecurity.safeLog("error", "TG_ERROR_NOTIFY_FAILED");
          }
        }
      }
    }

    return { ok: true, processed: processed };
  }
};

// ====================================================================
// МОДУЛЬ: src/GigaChatConnection.gs
// ====================================================================

/**
 * AI Hub v2.1.0 — единый модуль авторизации и HTTP-клиента GigaChat API.
 *
 * - Проверяет формат Authorization Key (GIGA_AUTH) до отправки запроса.
 * - Разрешает только официальные OAuth и API URL (validateHttpsCertificates: true ВСЕГДА).
 * - Поддерживает https://api.giga.chat/v1 (основной) и legacy https://gigachat.devices.sberbank.ru/api/v1
 *   с предупреждением до даты отключения (25.12.2026).
 * - Кеширует OAuth-токен по SHA-256 отпечатку ключа и scope (автоматический сброс при смене).
 * - Реализует официальный GET /v1/balance (пакеты предоплаченных токенов; HTTP 403 для pay-as-you-go).
 * - Классифицирует сетевые/TLS ошибки для точной диагностики в Apps Script.
 */

var HubGigaConnection = (function () {
  'use strict';

  var CFG = HubFinanceConfig;
  var ALLOWED_SCOPES = ['GIGACHAT_API_PERS', 'GIGACHAT_API_B2B', 'GIGACHAT_API_CORP'];
  var OFFICIAL_OAUTH_URL = 'https://ngw.devices.sberbank.ru:9443/api/v2/oauth';
  var OFFICIAL_API_BASE = 'https://api.giga.chat/v1';
  var LEGACY_API_BASE = 'https://gigachat.devices.sberbank.ru/api/v1';

  function userAgent() {
    var ver = (typeof AIHUB_APP !== 'undefined' && AIHUB_APP.VERSION) ? AIHUB_APP.VERSION : '2.1.0';
    return 'AI-Hub/' + ver;
  }

  // Смена GIGA_AUTH автоматически сбрасывает кеш OAuth-токена (отпечаток ключа).
  function resetTokenCacheOnKeyChange() {
    var fp = CFG.sha256Short(CFG.get('GIGA_AUTH') || '', 24);
    var prev = CFG.properties().getProperty('GIGA_AUTH_FP');
    if (prev && prev !== fp) {
      CFG.cache().removeAll(['GIGA_ACCESS', 'GIGA_ACCESS_FP', 'hub_giga_oauth_' + prev]);
    }
    if (prev !== fp) {
      CFG.properties().setProperty('GIGA_AUTH_FP', fp);
    }
  }

  function secret(authOverride) {
    var raw = authOverride !== undefined && authOverride !== null
      ? authOverride
      : CFG.get('GIGA_AUTH');

    if (!raw) {
      throw new Error('GIGA_KEY_MISSING');
    }

    var key = String(raw).trim().replace(/^Basic\s+/i, '');
    if (!key || /\s/.test(key) || /^Bearer/i.test(key)) {
      throw new Error('GIGA_KEY_FORMAT');
    }
    return key;
  }

  function resolvedScope() {
    var scope = String(CFG.get('GIGA_SCOPE') || 'GIGACHAT_API_PERS').trim();
    if (ALLOWED_SCOPES.indexOf(scope) === -1) {
      throw new Error('GIGA_SCOPE_INVALID');
    }
    return scope;
  }

  function cacheKey(authOverride) {
    return 'hub_giga_oauth_' + CFG.sha256Short(
      secret(authOverride) + ':' + resolvedScope(),
      24
    );
  }

  function oauthUrl() {
    var url = String(CFG.get('GIGA_OAUTH_URL') || OFFICIAL_OAUTH_URL).trim();
    if (url !== OFFICIAL_OAUTH_URL) {
      throw new Error('GIGA_OAUTH_URL_REJECTED');
    }
    return url;
  }

  function apiBaseInfo() {
    var base = String(CFG.get('GIGA_API_BASE') || OFFICIAL_API_BASE).trim().replace(/\/+$/, '');
    if (base === 'https://api.giga.chat') base = OFFICIAL_API_BASE;
    if (base === 'https://gigachat.devices.sberbank.ru/api') base = LEGACY_API_BASE;

    if (base === OFFICIAL_API_BASE) {
      return { url: OFFICIAL_API_BASE, legacy: false };
    }
    if (base === LEGACY_API_BASE) {
      return { url: LEGACY_API_BASE, legacy: true };
    }
    throw new Error('GIGA_API_URL_REJECTED');
  }

  function apiBase() {
    return apiBaseInfo().url;
  }

  function classifyNetworkError(error) {
    var message = String(error && error.message || '');
    if (/ssl|certificate|tls|handshake/i.test(message)) {
      return 'GIGA_TLS_ERROR';
    }
    if (/timeout|timed out/i.test(message)) {
      return 'GIGA_TIMEOUT';
    }
    if (/address unavailable|dns|resolve|connect/i.test(message)) {
      return 'GIGA_NETWORK_UNAVAILABLE';
    }
    if (/quota|too many times/i.test(message)) {
      return 'GAS_QUOTA_EXCEEDED';
    }
    return 'GIGA_NETWORK_ERROR';
  }

  function relaySettings() {
    var props = CFG.properties();
    var baseUrl = String(props.getProperty('GIGA_RELAY_URL') || '').trim().replace(/\/+$/, '');
    var relaySecret = String(props.getProperty('GIGA_RELAY_SECRET') || '');
    if (!baseUrl && !relaySecret) return null;
    var match = /^https:\/\/(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?::(\d{1,5}))?$/i.exec(baseUrl);
    var port = match && match[1] ? Number(match[1]) : null;
    if (!match || (port !== null && (port < 1 || port > 65535)) || !/^[a-f0-9]{64}$/.test(relaySecret)) {
      throw new Error('GIGA_RELAY_CONFIG');
    }
    return { baseUrl: baseUrl, secret: relaySecret };
  }

  function request(url, options) {
    var relay = relaySettings();
    var stage = url === OFFICIAL_OAUTH_URL ? 'OAUTH' : 'API';
    if (relay) {
      var path;
      if (stage === 'OAUTH') {
        if (url !== OFFICIAL_OAUTH_URL) throw new Error('GIGA_PATH_REJECTED');
        path = '/oauth';
      } else {
        var info = apiBaseInfo();
        var allowedApiPaths = ['/models', '/balance', '/chat/completions'];
        path = '';
        allowedApiPaths.some(function (candidate) {
          if (url === info.url + candidate) {
            path = candidate;
            return true;
          }
          return false;
        });
        if (!path) throw new Error('GIGA_PATH_REJECTED');
      }
      var expectedMethod = path === '/oauth' || path === '/chat/completions' ? 'post' : 'get';
      if (options.method !== expectedMethod || ['/oauth', '/models', '/balance', '/chat/completions'].indexOf(path) === -1) {
        throw new Error('GIGA_PATH_REJECTED');
      }
      options = Object.assign({}, options, {
        headers: Object.assign({}, options.headers || {}, { 'X-Relay-Key': relay.secret })
      });
      url = relay.baseUrl + path;
    }

    var response;
    try {
      response = UrlFetchApp.fetch(url, options);
    } catch (error) {
      var networkCode = classifyNetworkError(error);
      if (networkCode === 'GIGA_TLS_ERROR') networkCode = 'GIGA_TLS_' + (relay ? 'RELAY' : stage);
      throw new Error(networkCode);
    }

    var status = response.getResponseCode();
    var text = '';
    var data = null;
    try {
      text = response.getContentText();
      data = JSON.parse(text);
    } catch (ignored) {
      data = null;
    }

    if (relay && data && data.relayError) {
      if (status === 403 && data.relayError === 'AUTH') throw new Error('GIGA_RELAY_AUTH');
      if (status === 502) {
        if (data.relayError === 'TLS') throw new Error('GIGA_TLS_UPSTREAM_' + stage);
        throw new Error('GIGA_NETWORK_ERROR');
      }
    }

    return {
      status: status,
      data: data,
      headers: response.getHeaders ? response.getHeaders() : {}
    };
  }

  function invalidate(authOverride) {
    try {
      CFG.cache().remove(cacheKey(authOverride));
    } catch (ignored) {
      // ignore if key is missing/invalid
    }
    // Совместимость со старым ключом кеша v1.2.x
    CFG.cache().removeAll(['GIGA_ACCESS', 'GIGA_ACCESS_FP']);
  }

  function getAccessToken(forceRefresh, authOverride) {
    var authorizationKey = secret(authOverride);
    if (!authOverride) resetTokenCacheOnKeyChange();
    var scope = resolvedScope();
    var key = 'hub_giga_oauth_' + CFG.sha256Short(authorizationKey + ':' + scope, 24);
    var netErrKey = 'hub_giga_net_err_' + CFG.sha256Short(scope, 12);

    if (!forceRefresh && !authOverride) {
      var cached = CFG.cache().get(key);
      if (cached) {
        return cached;
      }
      var cachedErr = CFG.cache().get(netErrKey);
      if (cachedErr) {
        throw new Error(cachedErr);
      }
    }

    var result;
    try {
      result = request(oauthUrl(), {
        method: 'post',
        headers: {
          Authorization: 'Basic ' + authorizationKey,
          RqUID: Utilities.getUuid(),
          Accept: 'application/json',
          'User-Agent': userAgent()
        },
        contentType: 'application/x-www-form-urlencoded',
        payload: 'scope=' + encodeURIComponent(scope),
        muteHttpExceptions: true,
        validateHttpsCertificates: true,
        followRedirects: false
      });
    } catch (netErr) {
      var netCode = String(netErr && netErr.message || '');
      if (!authOverride && /^GIGA_(TLS|NETWORK|TIMEOUT)/.test(netCode)) {
        // Кешируем сетевую/TLS ошибку на 10 минут для обычных запросов (/balance и др.)
        CFG.cache().put(netErrKey, netCode, 600);
      }
      throw netErr;
    }
    if (!authOverride) {
      CFG.cache().remove(netErrKey);
    }

    if (result.status !== 200) {
      if (result.status === 401 || result.status === 403) {
        CFG.cache().remove(key);
      }
      throw new Error('GIGA_OAUTH_HTTP_' + result.status);
    }

    var data = result.data;
    if (!data || !data.access_token) {
      throw new Error('GIGA_TOKEN_NOT_RETURNED');
    }

    var expiresAt = Number(data.expires_at);
    if (!Number.isFinite(expiresAt)) {
      throw new Error('GIGA_TOKEN_EXPIRY_INVALID');
    }

    var expiryMs = expiresAt < 100000000000 ? expiresAt * 1000 : expiresAt;
    var remainingSeconds = Math.floor((expiryMs - Date.now()) / 1000);
    if (remainingSeconds <= 0) {
      throw new Error('GIGA_TOKEN_EXPIRED');
    }

    var ttl = Math.min(Math.max(remainingSeconds - 120, 0), 21600);
    if (ttl > 0 && !authOverride) {
      CFG.cache().put(key, data.access_token, ttl);
    }

    return data.access_token;
  }

  function get(path, allowRetry, authOverride) {
    var allowedPaths = ['/models'];
    if (CFG.bool('GIGA_BALANCE_ENDPOINT_VERIFIED')) {
      allowedPaths.push('/balance');
    }
    if (allowedPaths.indexOf(path) === -1) {
      throw new Error('GIGA_PATH_REJECTED');
    }

    var token = getAccessToken(false, authOverride);
    var result = request(apiBase() + path, {
      method: 'get',
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/json',
        'User-Agent': userAgent()
      },
      muteHttpExceptions: true,
      validateHttpsCertificates: true,
      followRedirects: false
    });

    if (result.status === 401 && allowRetry !== false) {
      invalidate(authOverride);
      return get(path, false, authOverride);
    }

    if (result.status === 403 && path === '/balance') {
      return { __forbiddenBalance: true, status: 403 };
    }

    if (result.status !== 200) {
      throw new Error('GIGA_API_HTTP_' + result.status);
    }

    if (!result.data) {
      throw new Error('GIGA_INVALID_RESPONSE');
    }

    return result.data;
  }

  function postChat(body, allowRetry) {
    var info = apiBaseInfo();
    var token = getAccessToken(false);
    var result = request(info.url + '/chat/completions', {
      method: 'post',
      contentType: 'application/json',
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/json',
        'User-Agent': userAgent()
      },
      payload: JSON.stringify(body),
      muteHttpExceptions: true,
      validateHttpsCertificates: true,
      followRedirects: false
    });

    if (result.status === 401 && allowRetry !== false) {
      invalidate();
      return postChat(body, false);
    }

    return Object.assign(result, { legacy: info.legacy, baseUrl: info.url });
  }

  function getModels(authOverride) {
    var response = get('/models', true, authOverride);
    if (!Array.isArray(response.data)) {
      throw new Error('GIGA_MODELS_INVALID');
    }
    return response.data
      .map(function (model) { return String(model && model.id || ''); })
      .filter(Boolean);
  }

  function getBalance(authOverride) {
    if (!CFG.bool('GIGA_BALANCE_ENDPOINT_VERIFIED')) {
      return {
        available: false,
        reason: 'ENDPOINT_NOT_VERIFIED'
      };
    }

    var cache = CFG.cache();
    var key = 'hub_giga_bal_' + CFG.sha256Short(secret(authOverride) + ':' + resolvedScope(), 24);
    if (!authOverride) {
      var cached = cache.get(key);
      if (cached) {
        try {
          var parsed = JSON.parse(cached);
          parsed.cacheHit = true;
          return parsed;
        } catch (ignored) {
          cache.remove(key);
        }
      }
    }

    var response = get('/balance', true, authOverride);
    if (response && response.__forbiddenBalance) {
      return {
        available: false,
        reason: 'PAY_AS_YOU_GO_OR_FORBIDDEN',
        note: 'Метод GET /v1/balance доступен только для предоплаченных пакетов токенов (pay-as-you-go возвращает HTTP 403).'
      };
    }

    if (!Array.isArray(response.balance)) {
      return {
        available: false,
        reason: 'UNSUPPORTED_RESPONSE'
      };
    }

    var packages = response.balance
      .filter(function (item) {
        return item &&
          item.value !== null &&
          item.value !== undefined &&
          String(item.value).trim() !== '' &&
          Number.isFinite(Number(item.value));
      })
      .map(function (item) {
        return {
          name: String(item.usage || 'Пакет'),
          remaining: Number(item.value)
        };
      });

    if (!packages.length) {
      return {
        available: false,
        reason: 'NO_PACKAGE_DATA'
      };
    }

    var result = {
      available: true,
      source: 'provider',
      packages: packages,
      updatedAt: new Date().toISOString(),
      cacheHit: false
    };

    var ttl = CFG.number('BALANCE_CACHE_SECONDS') || 300;
    if (!authOverride && ttl > 0) {
      cache.put(key, JSON.stringify(result), ttl);
    }

    return result;
  }

  return {
    ALLOWED_SCOPES: ALLOWED_SCOPES,
    OFFICIAL_OAUTH_URL: OFFICIAL_OAUTH_URL,
    OFFICIAL_API_BASE: OFFICIAL_API_BASE,
    apiBaseInfo: apiBaseInfo,
    resolvedScope: resolvedScope,
    classifyNetworkError: classifyNetworkError,
    getAccessToken: getAccessToken,
    getModels: getModels,
    getBalance: getBalance,
    postChat: postChat,
    invalidate: invalidate
  };
})();

// ====================================================================
// МОДУЛЬ: src/ProviderDiagnostics.gs
// ====================================================================

/**
 * AI Hub v2.1.0 — диагностика подключений GigaChat и Arena API БЕЗ генерации текста.
 * Ограничивает частоту принудительной проверки из Telegram (cooldown).
 * Сохраняет последнее состояние GigaChat (gigaStatus) для чтения без сети.
 */

var HubProviderDiagnostics = (function () {
  'use strict';

  var COOLDOWN_KEY = 'hub_diag_cooldown_';
  var GIGA_STATUS_KEY = 'HUB_GIGA_STATUS_V21';

  function saveGigaStatus(status, reason, balance) {
    try {
      var fp = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, HubFinanceConfig.get('GIGA_AUTH') || 'none'));
      HubFinanceConfig.properties().setProperty(GIGA_STATUS_KEY, JSON.stringify({
        status: status,
        reason: reason || null,
        balance: balance || null,
        keyFp: fp,
        checkedAt: new Date().toISOString()
      }));
    } catch (ignored) {}
  }

  function gigaStatus() {
    try {
      var raw = HubFinanceConfig.properties().getProperty(GIGA_STATUS_KEY);
      if (!raw) return null;
      var rec = JSON.parse(raw);
      var fp = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, HubFinanceConfig.get('GIGA_AUTH') || 'none'));
      if (rec.keyFp !== fp) return null;
      return rec;
    } catch (ignored) {
      return null;
    }
  }

  function explain(code) {
    var errors = {
      GIGA_KEY_MISSING: 'Ключ GigaChat (GIGA_AUTH) не сохранён в Script Properties.',
      GIGA_KEY_FORMAT: 'Неправильный формат Authorization Key (уберите пробелы, Basic/Bearer).',
      GIGA_SCOPE_INVALID: 'Неправильный Scope. Допустимые: GIGACHAT_API_PERS, GIGACHAT_API_B2B, GIGACHAT_API_CORP.',
      GIGA_OAUTH_HTTP_400: 'Сервер отклонил параметры авторизации (HTTP 400).',
      GIGA_OAUTH_HTTP_401: 'Неверный или отозванный Authorization Key (HTTP 401).',
      GIGA_OAUTH_HTTP_403: 'Сервер отказал в доступе к авторизации (HTTP 403). Проверьте scope и проект.',
      GIGA_OAUTH_HTTP_429: 'Превышен лимит запросов к OAuth (HTTP 429). Подождите немного.',
      GIGA_API_HTTP_400: 'API отклонил запрос (HTTP 400).',
      GIGA_API_HTTP_401: 'API отклонил OAuth-токен (HTTP 401).',
      GIGA_API_HTTP_402: 'Проверьте доступные пакеты токенов и оплату (HTTP 402).',
      GIGA_API_HTTP_403: 'Нет прав на выполнение операции (HTTP 403).',
      GIGA_API_HTTP_404: 'Метод API недоступен или адрес устарел (HTTP 404).',
      GIGA_API_HTTP_429: 'Превышено ограничение количества запросов (HTTP 429).',
      GIGA_TLS_ERROR: 'Сбой TLS. Повторите диагностику, чтобы определить этап подключения.',
      GIGA_TIMEOUT: 'Истекло время ожидания ответа сервера GigaChat.',
      GIGA_NETWORK_UNAVAILABLE: 'Сервер GigaChat недоступен из Google Apps Script (возможна блокировка порта 9443).',
      GIGA_NETWORK_ERROR: 'Ошибка сетевого подключения к GigaChat (проверьте docs/GIGACHAT.md).',
      GAS_QUOTA_EXCEEDED: 'Превышена квота Google Apps Script.',
      GIGA_TOKEN_EXPIRED: 'Сервер вернул просроченный OAuth-токен.',
      GIGA_TOKEN_EXPIRY_INVALID: 'Некорректное поле expires_at в ответе OAuth.',
      GIGA_TOKEN_NOT_RETURNED: 'Сервер OAuth не вернул access_token.',
      GIGA_MODELS_INVALID: 'Не удалось распознать список моделей GigaChat.',
      GIGA_OAUTH_URL_REJECTED: 'Адрес OAuth не входит в список разрешённых официальных URL.',
      GIGA_API_URL_REJECTED: 'Адрес GigaChat API не входит в список разрешённых официальных URL.',
      GIGA_PATH_REJECTED: 'Запрошен неразрешённый путь API.',
      GIGA_RELAY_CONFIG: 'Проверьте GIGA_RELAY_URL (HTTPS-домен без пути) и GIGA_RELAY_SECRET (64 символа hex) в Script Properties.',
      GIGA_RELAY_AUTH: 'Собственный шлюз отклонил секрет. Проверьте GIGA_RELAY_SECRET в Script Properties и окружении шлюза.',
      GIGA_TLS_OAUTH: 'Сбой TLS между Apps Script и OAuth GigaChat (ngw.devices.sberbank.ru:9443). Не отключайте проверку сертификатов.',
      GIGA_TLS_API: 'Сбой TLS между Apps Script и API GigaChat. Не отключайте проверку сертификатов.',
      GIGA_TLS_RELAY: 'Сбой TLS между Apps Script и вашим relay. Проверьте публичную цепочку сертификата домена relay.',
      GIGA_TLS_UPSTREAM_OAUTH: 'Сбой TLS между relay и OAuth GigaChat. Проверьте доверенную цепочку CA на собственном сервере.',
      GIGA_TLS_UPSTREAM_API: 'Сбой TLS между relay и API GigaChat. Проверьте доверенную цепочку CA на собственном сервере.',
      GIGA_INVALID_RESPONSE: 'Сервер GigaChat вернул некорректный JSON.',
      FINANCE_BUSY: 'Финансовая база временно занята другим запросом. Повторите через пару секунд.'
    };

    var key = String(code || '');
    if (Object.prototype.hasOwnProperty.call(errors, key)) {
      return errors[key];
    }
    if (/^GIGA_(OAUTH|API)_HTTP_\d{3}$/.test(key)) {
      return 'Ошибка сервера GigaChat: HTTP ' + key.slice(-3) + '.';
    }
    return 'Неизвестная ошибка подключения.';
  }

  function checkCooldown(bucket) {
    var ttl = HubFinanceConfig.number('DIAG_COOLDOWN_SECONDS') || 15;
    if (ttl <= 0) return { ok: true };
    var cache = HubFinanceConfig.cache();
    var k = COOLDOWN_KEY + bucket;
    if (cache.get(k)) {
      return {
        ok: false,
        message: '⏳ Диагностика недавно запускалась. Подождите ' + ttl + ' сек., чтобы не нагружать API.'
      };
    }
    cache.put(k, '1', ttl);
    return { ok: true };
  }

  function checkGiga(options) {
    var opts = options || {};
    if (opts.enforceCooldown) {
      var cd = checkCooldown('giga');
      if (!cd.ok) return cd.message;
    }

    var started = Date.now();
    var lines = ['🔧 Диагностика GigaChat', ''];

    var savedBalance = null;
    try {
      var key = HubFinanceConfig.get('GIGA_AUTH');
      if (!key) {
        throw new Error('GIGA_KEY_MISSING');
      }
      lines.push('✅ Ключ сохранён');

      var scope = HubGigaConnection.resolvedScope();
      lines.push('ℹ️ Scope: ' + scope);

      var info = HubGigaConnection.apiBaseInfo();
      lines.push('ℹ️ API Base: ' + info.url + (info.legacy ? ' (⚠️ устаревает 25.12.2026)' : ''));

      HubGigaConnection.getAccessToken(true);
      lines.push('✅ Авторизация OAuth успешна');

      var models = HubGigaConnection.getModels();
      lines.push('✅ API доступен');
      lines.push('🧠 Доступных моделей: ' + models.length);
      models.slice(0, 12).forEach(function (model) {
        lines.push('  • ' + model);
      });

      try {
        var balance = HubGigaConnection.getBalance();
        savedBalance = balance;
        if (balance.available) {
          lines.push('');
          lines.push('💰 Пакеты GigaChat:');
          balance.packages.forEach(function (item) {
            lines.push('• ' + item.name + ': ' + item.remaining);
          });
        } else if (balance.reason === 'PAY_AS_YOU_GO_OR_FORBIDDEN') {
          lines.push('');
          lines.push('⚪ Баланс пакетов недоступен (HTTP 403 — тариф pay-as-you-go).');
        } else {
          lines.push('');
          lines.push('⚪ Автоматический баланс недоступен (' + balance.reason + ').');
        }
      } catch (balErr) {
        lines.push('');
        lines.push('⚠️ Не удалось получить баланс: ' + explain(balErr.message));
      }

      lines.push('');
      lines.push('🟢 Авторизация и API работают.');
      lines.push('Платная генерация не выполнялась.');
      saveGigaStatus('ready', null, savedBalance);
    } catch (error) {
      saveGigaStatus('error', error && error.message ? String(error.message) : 'ERROR', null);
      lines.push('');
      lines.push('🔴 Ошибка подключения');
      lines.push('Код: ' + (typeof AIHubSecurity !== 'undefined' ? AIHubSecurity.sanitizeError(error) : String(error && error.message || 'ERROR')));
      lines.push(explain(error && error.message));
      lines.push('');
      lines.push('ℹ️ Проверка TLS не отключается. Подробнее: docs/GIGACHAT.md');
    }

    lines.push('');
    lines.push('⏱ Проверка: ' + ((Date.now() - started) / 1000).toFixed(2) + ' сек.');
    return lines.join('\n');
  }

  function checkArena(options) {
    var opts = options || {};
    if (opts.enforceCooldown) {
      var cd = checkCooldown('arena');
      if (!cd.ok) return cd.message;
    }

    var started = Date.now();
    var lines = ['🔧 Диагностика Arena API', ''];
    var key = HubFinanceConfig.get('ARENA_KEY');
    if (!key) {
      return '🔴 Ключ Arena API не сохранён в Script Properties.';
    }
    lines.push('✅ Ключ сохранён');

    try {
      var base = String(HubFinanceConfig.get('ARENA_API_BASE') || 'https://api.arena.ai/v1').replace(/\/+$/, '');
      if (base !== 'https://api.arena.ai/v1') {
        throw new Error('ARENA_URL_REJECTED');
      }

      var response = UrlFetchApp.fetch(base + '/models', {
        method: 'get',
        headers: {
          Authorization: 'Bearer ' + key,
          Accept: 'application/json'
        },
        muteHttpExceptions: true,
        validateHttpsCertificates: true,
        followRedirects: false
      });

      var status = response.getResponseCode();
      var headers = response.getHeaders ? response.getHeaders() : {};
      var traceId = headers['X-Arena-Trace-ID'] || headers['x-arena-trace-id'] || '';

      if (status !== 200) {
        lines.push('❌ HTTP ' + status);
        if (status === 401) lines.push('Проверьте ключ Arena API.');
        if (status === 402) lines.push('Недостаточно средств на балансе Arena.');
        if (status === 403) lines.push('Нет доступа к API.');
        if (status === 429) {
          var retry = headers['Retry-After'] || headers['retry-after'] || '';
          lines.push('Превышено ограничение запросов.' + (retry ? ' Retry-After: ' + retry + ' сек.' : ''));
        }
        if (traceId) lines.push('Trace ID: ' + String(traceId).slice(0, 64));
      } else {
        var data = JSON.parse(response.getContentText());
        if (!Array.isArray(data.data)) {
          lines.push('⚠️ Неизвестный формат списка моделей.');
        } else {
          lines.push('✅ Авторизация успешна');
          lines.push('✅ API доступен');
          lines.push('🧠 Доступных моделей: ' + data.data.length);
          data.data.slice(0, 10).forEach(function (m) {
            if (m && m.id) lines.push('  • ' + String(m.id));
          });
          lines.push('');
          lines.push('🟢 Список моделей получен (GET /v1/models).');
          lines.push('⚪ Автоматического API баланса в документации Arena нет — используется ручная синхронизация.');
          lines.push('Платная генерация не выполнялась.');
        }
      }
    } catch (error) {
      lines.push('🔴 Ошибка сетевого подключения к Arena API.');
    }

    lines.push('');
    lines.push('⏱ Проверка: ' + ((Date.now() - started) / 1000).toFixed(2) + ' сек.');
    return lines.join('\n');
  }

  function checkAll(options) {
    var opts = options || {};
    if (opts.enforceCooldown) {
      var cd = checkCooldown('all');
      if (!cd.ok) return cd.message;
    }
    return [
      checkGiga({ enforceCooldown: false }),
      '',
      '━━━━━━━━━━━━━━',
      '',
      checkArena({ enforceCooldown: false })
    ].join('\n');
  }

  return {
    checkGiga: checkGiga,
    checkArena: checkArena,
    checkAll: checkAll,
    explain: explain,
    gigaStatus: gigaStatus
  };
})();

function diagnoseGigaChat() {
  var result = HubProviderDiagnostics.checkGiga({ enforceCooldown: false });
  console.log(result);
  return result;
}

function diagnoseArena() {
  var result = HubProviderDiagnostics.checkArena({ enforceCooldown: false });
  console.log(result);
  return result;
}

function diagnoseAllProviders() {
  var result = HubProviderDiagnostics.checkAll({ enforceCooldown: false });
  console.log(result);
  return result;
}

function openFinanceDiagnostics() {
  var report = HubProviderDiagnostics.checkAll({ enforceCooldown: false });
  console.log(report);
  try {
    var ui = SpreadsheetApp.getUi();
    ui.alert('AI Hub — Диагностика', report, ui.ButtonSet.OK);
  } catch (e) {
    // outside UI
  }
  return report;
}

// ====================================================================
// МОДУЛЬ: src/FinancePricing.gs
// ====================================================================

/**
 * AI Hub v1.5.0 — тарифы моделей и точный расчёт стоимости в целочисленных нано-единицах (1e9).
 *
 * - Никаких выдуманных тарифов для Arena API!
 * - Неизвестный тариф => known: false (никогда не возвращает $0).
 * - Поддержка кешированных входных токенов (prompt_tokens_details.cached_tokens).
 * - Поддержка специальных адаптеров для моделей с нестандартной тарификацией (например arena-auto).
 */

var HubFinancePricing = (function () {
  'use strict';

  var CFG = HubFinanceConfig;
  var INDEX_KEY = 'HUB_PRICE_INDEX';

  // Реестр специальных адаптеров тарификации для нестандартных моделей
  var SPECIAL_ADAPTERS = {
    'arena:arena-auto': function (tokens, pricing) {
      // arena-auto динамически маршрутизирует запрос и скрывает реальную модель ответа,
      // поэтому расчёт разрешён только если владелец явно ввёл свой потолок тарифа.
      if (!pricing || pricing.source === 'auto_default') {
        return { known: false, reason: 'ROUTER_MODEL_DYNAMIC_PRICING', tokens: tokens };
      }
      return null; // используем введённый владельцем потолок/тариф
    }
  };

  function validNumber(value) {
    return value !== null &&
      value !== undefined &&
      String(value).trim() !== '' &&
      Number.isFinite(Number(value)) &&
      Number(value) >= 0;
  }

  function normalizeProvider(provider) {
    var p = String(provider || '').toLowerCase().trim();
    if (p === 'giga') return 'gigachat';
    return p;
  }

  function priceKey(provider, model) {
    var norm = normalizeProvider(provider) + ':' + String(model || '').trim();
    return 'HUB_PRICE_' + CFG.sha256Short(norm, 32);
  }

  function loadIndex() {
    var raw = CFG.properties().getProperty(INDEX_KEY);
    if (!raw) return [];
    try {
      var list = JSON.parse(raw);
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function saveIndex(list) {
    CFG.properties().setProperty(INDEX_KEY, JSON.stringify(list.slice(0, 60)));
  }

  function savePrice(provider, model, pricing) {
    var normProvider = normalizeProvider(provider);
    var cleanModel = String(model || '').trim();
    if (!normProvider || !cleanModel || !pricing) {
      throw new Error('INVALID_PRICING');
    }
    if (!validNumber(pricing.input) || !validNumber(pricing.output)) {
      throw new Error('INVALID_PRICE');
    }
    if (pricing.cachedInput != null && pricing.cachedInput !== '' && !validNumber(pricing.cachedInput)) {
      throw new Error('INVALID_CACHE_PRICE');
    }

    var record = {
      provider: normProvider,
      model: cleanModel,
      input: Number(pricing.input),
      output: Number(pricing.output),
      inputNanoPer1M: CFG.toNano(pricing.input),
      outputNanoPer1M: CFG.toNano(pricing.output),
      cachedInput: (pricing.cachedInput == null || pricing.cachedInput === '') ? null : Number(pricing.cachedInput),
      cachedInputNanoPer1M: (pricing.cachedInput == null || pricing.cachedInput === '') ? null : CFG.toNano(pricing.cachedInput),
      currency: String(pricing.currency || 'USD').trim().toUpperCase().slice(0, 8),
      source: String(pricing.source || 'manual').trim().slice(0, 120),
      updatedAt: new Date().toISOString()
    };

    var key = priceKey(normProvider, cleanModel);
    CFG.properties().setProperty(key, JSON.stringify(record));

    var idx = loadIndex();
    var entry = normProvider + ':' + cleanModel;
    if (idx.indexOf(entry) === -1) {
      idx.push(entry);
      saveIndex(idx);
    }

    // Совместимость со старыми ключами v1.2.x (не затираем, если не arena)
    CFG.cache().remove('finance_summary_' + normProvider);
    return record;
  }

  function deletePrice(provider, model) {
    var normProvider = normalizeProvider(provider);
    var cleanModel = String(model || '').trim();
    CFG.properties().deleteProperty(priceKey(normProvider, cleanModel));
    var entry = normProvider + ':' + cleanModel;
    saveIndex(loadIndex().filter(function (x) { return x !== entry; }));
    CFG.cache().remove('finance_summary_' + normProvider);
    return true;
  }

  function getPrice(provider, model) {
    var normProvider = normalizeProvider(provider);
    var cleanModel = String(model || '').trim();
    var raw = CFG.properties().getProperty(priceKey(normProvider, cleanModel));
    if (raw) {
      try {
        var rec = JSON.parse(raw);
        if (rec.inputNanoPer1M === undefined) rec.inputNanoPer1M = CFG.toNano(rec.input);
        if (rec.outputNanoPer1M === undefined) rec.outputNanoPer1M = CFG.toNano(rec.output);
        if (rec.cachedInputNanoPer1M === undefined && rec.cachedInput !== null) {
          rec.cachedInputNanoPer1M = CFG.toNano(rec.cachedInput);
        }
        return rec;
      } catch (e) {
        return null;
      }
    }

    // Fallback на старые глобальные тарифы Arena из v1.2.x, ТОЛЬКО если владелец их явно ввёл
    if (normProvider === 'arena') {
      var legacyIn = CFG.properties().getProperty('ARENA_INPUT_PRICE_PER_1M');
      var legacyOut = CFG.properties().getProperty('ARENA_OUTPUT_PRICE_PER_1M');
      if (validNumber(legacyIn) && validNumber(legacyOut)) {
        return {
          provider: 'arena',
          model: cleanModel,
          input: Number(legacyIn),
          output: Number(legacyOut),
          inputNanoPer1M: CFG.toNano(legacyIn),
          outputNanoPer1M: CFG.toNano(legacyOut),
          cachedInput: null,
          cachedInputNanoPer1M: null,
          currency: CFG.get('ARENA_CURRENCY') || 'USD',
          source: 'legacy_manual_global',
          updatedAt: null
        };
      }
    }

    return null;
  }

  function listPrices() {
    var out = [];
    loadIndex().forEach(function (entry) {
      var sep = entry.indexOf(':');
      if (sep < 1) return;
      var rec = getPrice(entry.slice(0, sep), entry.slice(sep + 1));
      if (rec) out.push(rec);
    });
    return out;
  }

  function readUsage(usage) {
    if (!usage) return null;

    var input = usage.prompt_tokens != null ? usage.prompt_tokens : usage.input_tokens;
    var output = usage.completion_tokens != null ? usage.completion_tokens : usage.output_tokens;
    if (!validNumber(input) || !validNumber(output)) return null;

    var details = usage.prompt_tokens_details || usage.input_tokens_details || {};
    var cached = details.cached_tokens == null ? 0 : details.cached_tokens;
    if (!validNumber(cached) || Number(cached) > Number(input)) return null;

    return {
      input: Math.round(Number(input)),
      output: Math.round(Number(output)),
      cached: Math.round(Number(cached)),
      total: Math.round(Number(input)) + Math.round(Number(output))
    };
  }

  function costNanoFromTokens(tokenCount, nanoPer1M) {
    // Точное целочисленное округление до ближайшей нано-единицы
    return Math.round((tokenCount * nanoPer1M) / 1000000);
  }

  function calculate(provider, model, usage) {
    var normProvider = normalizeProvider(provider);
    var cleanModel = String(model || '').trim();
    var pricing = getPrice(normProvider, cleanModel);
    var tokens = readUsage(usage);

    if (!tokens) {
      return { known: false, reason: 'USAGE_MISSING' };
    }

    var adapterKey = normProvider + ':' + cleanModel;
    if (Object.prototype.hasOwnProperty.call(SPECIAL_ADAPTERS, adapterKey)) {
      var special = SPECIAL_ADAPTERS[adapterKey](tokens, pricing);
      if (special) return special;
    }

    if (!pricing) {
      return { known: false, reason: 'PRICING_MISSING', tokens: tokens };
    }

    if (tokens.cached > 0 && (pricing.cachedInput === null || pricing.cachedInputNanoPer1M === null)) {
      return { known: false, reason: 'CACHE_PRICE_MISSING', tokens: tokens };
    }

    var regularInput = tokens.input - tokens.cached;
    var inputNano = costNanoFromTokens(regularInput, pricing.inputNanoPer1M);
    var outputNano = costNanoFromTokens(tokens.output, pricing.outputNanoPer1M);
    var cacheNano = tokens.cached > 0
      ? costNanoFromTokens(tokens.cached, pricing.cachedInputNanoPer1M || 0)
      : 0;
    var totalNano = inputNano + outputNano + cacheNano;

    return {
      known: true,
      amountNano: totalNano,
      amount: CFG.fromNano(totalNano),
      currency: pricing.currency,
      tokens: tokens,
      componentsNano: {
        input: inputNano,
        output: outputNano,
        cache: cacheNano
      },
      components: {
        input: CFG.fromNano(inputNano),
        output: CFG.fromNano(outputNano),
        cache: CFG.fromNano(cacheNano)
      },
      pricingSnapshot: {
        provider: pricing.provider,
        model: pricing.model,
        input: pricing.input,
        output: pricing.output,
        cachedInput: pricing.cachedInput,
        currency: pricing.currency,
        source: pricing.source
      }
    };
  }

  function estimateNano(provider, model, input, maxOutput) {
    var pricing = getPrice(provider, model);
    if (!pricing || !validNumber(input) || !validNumber(maxOutput)) {
      return null;
    }
    var inNano = costNanoFromTokens(Math.round(Number(input)), pricing.inputNanoPer1M);
    var outNano = costNanoFromTokens(Math.round(Number(maxOutput)), pricing.outputNanoPer1M);
    return inNano + outNano;
  }

  function estimate(provider, model, input, maxOutput) {
    var nano = estimateNano(provider, model, input, maxOutput);
    return nano === null ? null : CFG.fromNano(nano);
  }

  return {
    normalizeProvider: normalizeProvider,
    savePrice: savePrice,
    deletePrice: deletePrice,
    getPrice: getPrice,
    listPrices: listPrices,
    readUsage: readUsage,
    calculate: calculate,
    estimateNano: estimateNano,
    estimate: estimate
  };
})();

// ====================================================================
// МОДУЛЬ: src/FinanceLedger.gs
// ====================================================================

/**
 * AI Hub v2.1.0 — финансовая книга операций поверх существующей Google Таблицы.
 *
 * - Все денежные расчёты выполняются в целочисленных нано-единицах (1e9) без float-дрейфа.
 * - Идемпотентная запись транзакций по SHA-256 от стабильного ID обращения к API.
 * - Не перечитывает всю таблицу на каждом сообщении (кеш агрегатов + сброс при записи).
 * - Атомарное резервирование бюджета для параллельных запросов (lock НЕ удерживается во время HTTP).
 * - Уведомления о достижении порогов 50% / 75% / 90% (без спама).
 * - Безопасное чтение старых счётчиков AIHubStats (не выдумывает разделение input/output).
 * - Два ручных снимка кошельков Arena (auto/all) в одной валюте суммируются и
 *   имеют приоритет над старым общим SYNC; счётчик запросов считается от снимка.
 */

var HubFinanceLedger = (function () {
  'use strict';

  var CFG = HubFinanceConfig;
  var SHEET = 'FinanceTransactions';
  var RESERVATIONS_KEY = 'HUB_FIN_RESERVATIONS_V1';
  var TX_CACHE_KEY = 'HUB_FIN_RECENT_TX_IDS';
  var SYNC_FALLBACK_KEY = 'HUB_FIN_SYNC_FALLBACK_';
  var HEADERS = [
    'transactionId',
    'timestamp',
    'provider',
    'model',
    'type',
    'inputTokens',
    'outputTokens',
    'totalTokens',
    'amount',
    'currency',
    'costKnown',
    'pricingSnapshot',
    'source'
  ];

  function normalizeProvider(provider) {
    var p = String(provider || '').toLowerCase().trim();
    if (p === 'giga') return 'gigachat';
    return p;
  }

  function safeSheet() {
    var ss = CFG.spreadsheet();
    if (!ss) return null;
    return ss.getSheetByName(SHEET);
  }

  function initialize() {
    return CFG.withLock(function () {
      var ss = CFG.spreadsheet();
      if (!ss) {
        throw new Error('SPREADSHEET_NOT_CONFIGURED');
      }
      var sheet = ss.getSheetByName(SHEET);
      if (!sheet) {
        sheet = ss.insertSheet(SHEET);
      }
      if (sheet.getLastRow() === 0) {
        sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
        sheet.setFrozenRows(1);
      }
      var existing = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
      if (JSON.stringify(existing) !== JSON.stringify(HEADERS)) {
        throw new Error('FINANCE_SCHEMA_MISMATCH');
      }
      // Переносим прежний ручной SYNC fallback (если пользователь ввёл баланс до инициализации листа)
      ['arena', 'gigachat'].forEach(function (prov) {
        var raw = CFG.properties().getProperty(SYNC_FALLBACK_KEY + prov);
        if (raw) {
          try {
            var fb = JSON.parse(raw);
            sheet.appendRow([
              'balance_migrated_' + CFG.sha256Short(prov + ':' + fb.syncedAt, 16),
              new Date(fb.syncedAt),
              prov,
              '',
              'SYNC',
              '', '', '',
              CFG.fromNano(fb.amountNano),
              CFG.safeCell(fb.currency || 'USD'),
              true,
              '',
              'manual_migrated'
            ]);
            CFG.properties().deleteProperty(SYNC_FALLBACK_KEY + prov);
          } catch (ignored) {
            // ignore corrupted fallback
          }
        }
      });
      invalidateSummary('arena');
      invalidateSummary('gigachat');
      return { ok: true, sheet: SHEET, initialized: true };
    });
  }

  function hashId(id) {
    if (!id) throw new Error('TRANSACTION_ID_REQUIRED');
    return 'tx_' + CFG.sha256Short(String(id), 40);
  }

  function invalidateSummary(provider) {
    var p = normalizeProvider(provider);
    CFG.cache().remove('finance_summary_' + p);
  }

  function loadRecentTxIds() {
    var raw = CFG.cache().get(TX_CACHE_KEY);
    if (!raw) return [];
    try {
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function rememberTxId(txId) {
    var list = loadRecentTxIds();
    if (list.indexOf(txId) === -1) {
      list.push(txId);
      CFG.cache().put(TX_CACHE_KEY, JSON.stringify(list.slice(-150)), 21600);
    }
  }

  function legacyStats(provider) {
    var key = provider === 'arena' ? 'arena' : 'giga';
    var total = Number(CFG.properties().getProperty('TOTAL_' + key) || 0);
    var calls = Number(CFG.properties().getProperty('CALLS_' + key) || 0);
    return {
      totalTokens: Number.isFinite(total) ? total : 0,
      calls: Number.isFinite(calls) ? calls : 0
    };
  }

  function dayKey(date) {
    return Utilities.formatDate(date || new Date(), CFG.get('TIMEZONE'), 'yyyyMMdd');
  }

  function monthKey(date) {
    return Utilities.formatDate(date || new Date(), CFG.get('TIMEZONE'), 'yyyyMM');
  }

  function weekStartMs(now) {
    var d = now ? new Date(now.getTime()) : new Date();
    var isoWd = Number(Utilities.formatDate(d, CFG.get('TIMEZONE'), 'u')) || 1;
    var daysBack = isoWd - 1;
    var start = new Date(d.getTime() - daysBack * 86400000);
    var ymd = Utilities.formatDate(start, CFG.get('TIMEZONE'), 'yyyy-MM-dd');
    return Date.parse(ymd + 'T00:00:00Z') - 7 * 3600000;
  }

  function loadReservations() {
    var raw = CFG.properties().getProperty(RESERVATIONS_KEY);
    if (!raw) return [];
    try {
      var list = JSON.parse(raw);
      if (!Array.isArray(list)) return [];
      var now = Date.now();
      return list.filter(function (r) { return r && r.expiresAt > now; });
    } catch (e) {
      return [];
    }
  }

  function saveReservations(list) {
    var now = Date.now();
    var active = list.filter(function (r) { return r && r.expiresAt > now; }).slice(-30);
    CFG.properties().setProperty(RESERVATIONS_KEY, JSON.stringify(active));
  }

  function reservedNanoFor(provider) {
    var p = normalizeProvider(provider);
    var list = loadReservations();
    var sum = 0;
    list.forEach(function (r) {
      if (r.provider === p) sum += Number(r.amountNano) || 0;
    });
    return sum;
  }

  function checkAndFormatAlerts(provider, sum) {
    if (!CFG.bool('NOTIFY_EXPENSES')) return [];
    var alerts = [];
    var thresholds = [];
    if (CFG.bool('ALERT_50')) thresholds.push(50);
    if (CFG.bool('ALERT_75')) thresholds.push(75);
    if (CFG.bool('ALERT_90')) thresholds.push(90);
    if (!thresholds.length) return alerts;

    // 1. Пороги от дневного / месячного лимита расходов
    var checks = [];
    var dailyCap = CFG.number('ARENA_DAILY_SPEND_LIMIT');
    if (provider === 'arena' && dailyCap !== null && dailyCap > 0) {
      checks.push({
        scope: 'daily_' + dayKey(new Date()),
        label: 'дневного лимита расходов Arena',
        pct: (sum.today.knownSpentNano / CFG.toNano(dailyCap)) * 100
      });
    }
    var monthlyCap = CFG.number('ARENA_MONTHLY_SPEND_LIMIT');
    if (provider === 'arena' && monthlyCap !== null && monthlyCap > 0) {
      checks.push({
        scope: 'monthly_' + monthKey(new Date()),
        label: 'месячного лимита расходов Arena',
        pct: (sum.month.knownSpentNano / CFG.toNano(monthlyCap)) * 100
      });
    }
    if (sum.initialBalanceNano !== null && sum.initialBalanceNano > 0 && sum.knownSpentNano > 0) {
      checks.push({
        scope: 'sync_' + (sum.syncedAt || 'init').slice(0, 19),
        label: 'синхронизированного баланса ' + (provider === 'arena' ? 'Arena' : 'GigaChat'),
        pct: (sum.knownSpentNano / sum.initialBalanceNano) * 100
      });
    }

    checks.forEach(function (c) {
      thresholds.forEach(function (th) {
        if (c.pct >= th) {
          var propKey = 'FIN_ALERT_' + provider + '_' + c.scope + '_' + th;
          if (!CFG.properties().getProperty(propKey)) {
            CFG.properties().setProperty(propKey, new Date().toISOString());
            alerts.push('⚠️ Достигнуто ' + th + '% ' + c.label + ' (' + c.pct.toFixed(1) + '%).');
          }
        }
      });
    });

    return alerts;
  }

  function reserveBudget(provider, model, inputEstimate, maxOutput) {
    var normProvider = normalizeProvider(provider);
    if (normProvider !== 'arena') {
      return { ok: true, reservationId: null, estimatedNano: 0 };
    }

    var pricing = HubFinancePricing.getPrice(normProvider, model);
    if (!pricing && CFG.bool('BLOCK_UNKNOWN_PRICING')) {
      return {
        ok: false,
        code: 'FINANCE_UNKNOWN_PRICING',
        error: '🛡 Запрос к Arena API заблокирован: для модели «' + model +
          '» не задан проверенный тариф. Задайте тариф в панели «💰 Финансы» или отключите блокировку неизвестных цен.'
      };
    }

    var estNano = pricing
      ? HubFinancePricing.estimateNano(normProvider, model, inputEstimate, maxOutput)
      : 0;
    if (estNano === null) estNano = 0;

    var maxReq = CFG.number('ARENA_MAX_REQUEST_COST');
    if (maxReq !== null && estNano > 0 && estNano > CFG.toNano(maxReq)) {
      return {
        ok: false,
        code: 'FINANCE_REQUEST_COST_LIMIT',
        error: '🛡 Запрос к Arena API заблокирован: оценка стоимости (' +
          CFG.formatMoneyNano(estNano, pricing && pricing.currency) +
          ') превышает лимит на один запрос (' + CFG.formatMoneyNano(CFG.toNano(maxReq), 'USD') + ').'
      };
    }

    return CFG.withLock(function () {
      var list = loadReservations();
      var reserved = 0;
      list.forEach(function (r) {
        if (r.provider === normProvider) reserved += Number(r.amountNano) || 0;
      });

      var sum = summaryInternal(normProvider);
      var dailyCap = CFG.number('ARENA_DAILY_SPEND_LIMIT');
      if (dailyCap !== null && estNano > 0 && (sum.today.knownSpentNano + reserved + estNano) > CFG.toNano(dailyCap)) {
        return {
          ok: false,
          code: 'FINANCE_DAILY_SPEND_LIMIT',
          error: '🛡 Исчерпан дневной денежный лимит Arena API (' +
            CFG.formatMoneyNano(CFG.toNano(dailyCap), 'USD') + '). Автоперехода нет.'
        };
      }

      var monthlyCap = CFG.number('ARENA_MONTHLY_SPEND_LIMIT');
      if (monthlyCap !== null && estNano > 0 && (sum.month.knownSpentNano + reserved + estNano) > CFG.toNano(monthlyCap)) {
        return {
          ok: false,
          code: 'FINANCE_MONTHLY_SPEND_LIMIT',
          error: '🛡 Исчерпан месячный денежный лимит Arena API (' +
            CFG.formatMoneyNano(CFG.toNano(monthlyCap), 'USD') + '). Автоперехода нет.'
        };
      }

      var minBal = CFG.number('ARENA_MIN_BALANCE');
      if (minBal !== null && sum.balanceNano !== null && estNano > 0) {
        if ((sum.balanceNano - reserved - estNano) < CFG.toNano(minBal)) {
          return {
            ok: false,
            code: 'FINANCE_MIN_BALANCE_REACHED',
            error: '🛡 Достигнут минимальный защитный остаток баланса Arena (' +
              CFG.formatMoneyNano(CFG.toNano(minBal), sum.currency) + '). Запрос заблокирован.'
          };
        }
      }

      var resId = 'res_' + Utilities.getUuid().slice(0, 12);
      var ttlSec = CFG.number('RESERVATION_TTL_SECONDS') || 120;
      list.push({
        id: resId,
        provider: normProvider,
        model: String(model || ''),
        amountNano: estNano,
        expiresAt: Date.now() + ttlSec * 1000
      });
      saveReservations(list);

      return { ok: true, reservationId: resId, estimatedNano: estNano };
    });
  }

  function releaseReservation(reservationId) {
    if (!reservationId) return;
    try {
      CFG.withLock(function () {
        var list = loadReservations().filter(function (r) { return r.id !== reservationId; });
        saveReservations(list);
      });
    } catch (ignored) {
      // Истечёт автоматически по TTL
    }
  }

  function recordRequest(request) {
    if (!request || !request.id || !request.model || !request.provider) {
      throw new Error('INVALID_TRANSACTION');
    }

    var normProvider = normalizeProvider(request.provider);
    var txId = hashId(normProvider + ':' + request.id);
    var calculated = HubFinancePricing.calculate(normProvider, request.model, request.usage);
    var tokens = calculated.tokens || {};

    return CFG.withLock(function () {
      var sheet = safeSheet();
      if (!sheet) {
        // Финансовый лист ещё не инициализирован — безопасно не падаем и не теряем данные
        return Object.assign({}, calculated, { ledgerPendingInit: true, transactionId: txId, alerts: [] });
      }

      if (loadRecentTxIds().indexOf(txId) >= 0) {
        return { duplicate: true, transactionId: txId, alerts: [] };
      }

      var lastRow = sheet.getLastRow();
      if (lastRow > 1) {
        var finder = sheet.getRange(2, 1, lastRow - 1, 1).createTextFinder(txId);
        if (finder && finder.matchEntireCell(true).useRegularExpression(false).findNext()) {
          rememberTxId(txId);
          return { duplicate: true, transactionId: txId, alerts: [] };
        }
      }

      sheet.appendRow([
        txId,
        new Date(),
        CFG.safeCell(normProvider),
        CFG.safeCell(request.model),
        'REQUEST',
        tokens.input == null ? '' : tokens.input,
        tokens.output == null ? '' : tokens.output,
        tokens.total == null ? '' : tokens.total,
        calculated.known ? CFG.fromNano(calculated.amountNano) : '',
        calculated.known ? CFG.safeCell(calculated.currency) : '',
        Boolean(calculated.known),
        calculated.known ? JSON.stringify(calculated.pricingSnapshot) : '',
        CFG.safeCell(request.source || 'api_usage')
      ]);

      if (typeof SpreadsheetApp !== 'undefined' && typeof SpreadsheetApp.flush === 'function') {
        SpreadsheetApp.flush();
      }
      rememberTxId(txId);
      invalidateSummary(normProvider);

      var alerts = [];
      try {
        var sum = summaryInternal(normProvider);
        alerts = checkAndFormatAlerts(normProvider, sum);
      } catch (ignored) {
        alerts = [];
      }

      return Object.assign({}, calculated, { transactionId: txId, alerts: alerts });
    });
  }

  function setBalance(provider, amount, currency, bonusExpiresAt) {
    var normProvider = normalizeProvider(provider);
    if (['arena', 'gigachat'].indexOf(normProvider) < 0) {
      throw new Error('INVALID_PROVIDER');
    }
    if (amount === null || amount === undefined || String(amount).trim() === '') {
      throw new Error('INVALID_BALANCE');
    }
    var amountNum = Number(amount);
    if (!Number.isFinite(amountNum) || amountNum < 0) {
      throw new Error('INVALID_BALANCE');
    }
    var cleanCur = String(currency || 'USD').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'USD';
    var amountNano = CFG.toNano(amount);
    var nowIso = new Date().toISOString();

    if (bonusExpiresAt !== undefined) {
      CFG.set(normProvider.toUpperCase() + '_BONUS_EXPIRES', String(bonusExpiresAt || '').trim().slice(0, 32));
    }

    return CFG.withLock(function () {
      var sheet = safeSheet();
      if (!sheet) {
        // Сохраняем безопасный снимок до первого initializeFinanceEngine()
        CFG.properties().setProperty(SYNC_FALLBACK_KEY + normProvider, JSON.stringify({
          amountNano: amountNano,
          currency: cleanCur,
          syncedAt: nowIso
        }));
      } else {
        sheet.appendRow([
          'balance_' + Utilities.getUuid(),
          new Date(nowIso),
          normProvider,
          '',
          'SYNC',
          '', '', '',
          CFG.fromNano(amountNano),
          CFG.safeCell(cleanCur),
          true,
          '',
          'manual'
        ]);
        if (typeof SpreadsheetApp !== 'undefined' && typeof SpreadsheetApp.flush === 'function') {
          SpreadsheetApp.flush();
        }
      }
      invalidateSummary(normProvider);
      return { ok: true, provider: normProvider, balance: CFG.fromNano(amountNano), currency: cleanCur, syncedAt: nowIso };
    });
  }

  function emptyBucket() {
    return { requests: 0, pricedRequests: 0, unknownCosts: 0, tokens: 0, knownSpentNano: 0 };
  }

  function summaryInternal(provider) {
    var normProvider = normalizeProvider(provider);
    var legacy = legacyStats(normProvider);
    var result = {
      provider: normProvider,
      initialized: false,
      balanceNano: null,
      balance: null,
      initialBalanceNano: null,
      currency: null,
      syncedAt: null,
      bonusExpiresAt: CFG.get(normProvider.toUpperCase() + '_BONUS_EXPIRES') || null,
      knownSpentNano: 0,
      knownSpent: 0,
      unknownCosts: 0,
      requests: 0,
      pricedRequests: 0,
      tokens: 0,
      lastCostNano: null,
      lastCost: null,
      forecast: null,
      reservedNano: reservedNanoFor(normProvider),
      today: emptyBucket(),
      week: emptyBucket(),
      month: emptyBucket(),
      all: emptyBucket(),
      legacy: legacy
    };

    var sheet = safeSheet();
    var fbRaw = CFG.properties().getProperty(SYNC_FALLBACK_KEY + normProvider);
    if (!sheet) {
      if (fbRaw) {
        try {
          var fb = JSON.parse(fbRaw);
          result.balanceNano = Number(fb.amountNano);
          result.initialBalanceNano = Number(fb.amountNano);
          result.balance = CFG.fromNano(result.balanceNano);
          result.currency = fb.currency || 'USD';
          result.syncedAt = fb.syncedAt;
        } catch (ignored) {
          // ignore
        }
      }
      return result;
    }

    result.initialized = true;
    var lastRow = sheet.getLastRow();
    var rows = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues() : [];

    // Два ручных снимка кошельков Arena (auto/all) в одной валюте имеют приоритет
    // над старым общим SYNC. Счётчик запросов для остатка считается от снимка.
    var walletAnchor = null;
    var walletSyncNano = null;
    if (normProvider === 'arena') {
      var ws = walletsSummary();
      var wAuto = ws.auto, wAll = ws.all;
      if (wAuto && wAll && wAuto.currency === wAll.currency) {
        walletSyncNano = wAuto.amountNano + wAll.amountNano;
        walletAnchor = Math.max(Date.parse(wAuto.syncedAt) || 0, Date.parse(wAll.syncedAt) || 0);
        result.currency = wAuto.currency;
        result.syncedAt = new Date(walletAnchor).toISOString();
      } else if (wAuto || wAll) {
        var wOne = wAuto || wAll;
        walletSyncNano = wOne.amountNano;
        walletAnchor = Date.parse(wOne.syncedAt) || 0;
        result.currency = wOne.currency;
        result.syncedAt = new Date(walletAnchor).toISOString();
      }
      if (walletSyncNano !== null) {
        result.initialBalanceNano = walletSyncNano;
        result.balanceNano = walletSyncNano;
      }
    }

    var now = new Date();
    var curDay = dayKey(now);
    var curMonth = monthKey(now);
    var wkStart = weekStartMs(now);

    // Сортируем SYNC/REQUEST хронологически по timestamp, чтобы старый SYNC не сбрасывал новые записи
    var indexed = rows
      .map(function (row, idx) {
        var ts = row[1] instanceof Date ? row[1].getTime() : Date.parse(row[1]);
        return { row: row, idx: idx, ts: Number.isFinite(ts) ? ts : 0 };
      })
      .filter(function (item) { return normalizeProvider(item.row[2]) === normProvider; })
      .sort(function (a, b) { return a.ts !== b.ts ? a.ts - b.ts : a.idx - b.idx; });

    indexed.forEach(function (item) {
      var row = item.row;
      var type = String(row[4] || '');
      var rowDate = item.ts ? new Date(item.ts) : now;

      if (type === 'SYNC') {
        // Если есть ручные снимки кошельков — общий SYNC их не перетирает.
        if (walletSyncNano !== null) return;
        var syncNano = 0;
        try {
          syncNano = CFG.toNano(row[8]);
        } catch (ignored) {
          return;
        }
        result.initialBalanceNano = syncNano;
        result.balanceNano = syncNano;
        result.currency = String(row[9] || 'USD');
        result.syncedAt = rowDate.toISOString();
        result.knownSpentNano = 0;
        result.unknownCosts = 0;
        result.requests = 0;
        result.pricedRequests = 0;
        result.tokens = 0;
        result.lastCostNano = null;
        return;
      }

      if (type !== 'REQUEST') return;

      var tok = Number(row[7]) || 0;
      var known = row[10] === true || String(row[10]).toLowerCase() === 'true';
      var rowCur = String(row[9] || '');
      var matchingCurrency = result.currency === null || result.currency === rowCur;
      var costNano = null;

      if (known && row[8] !== '' && row[8] !== null && row[8] !== undefined && Number.isFinite(Number(row[8]))) {
        try {
          costNano = CFG.toNano(row[8]);
        } catch (ignored) {
          costNano = null;
        }
      }

      var isToday = dayKey(rowDate) === curDay;
      var isMonth = monthKey(rowDate) === curMonth;
      var isWeek = rowDate.getTime() >= wkStart;

      function applyBucket(bucket) {
        bucket.requests++;
        bucket.tokens += tok;
        if (costNano !== null && matchingCurrency) {
          bucket.pricedRequests++;
          bucket.knownSpentNano += costNano;
        } else {
          bucket.unknownCosts++;
        }
      }

      applyBucket(result.all);
      if (isMonth) applyBucket(result.month);
      if (isWeek) applyBucket(result.week);
      if (isToday) applyBucket(result.today);

      // Статистика с последней синхронизации (для остатка).
      // При ручных снимках кошельков учитываются только записи после снимка.
      if (walletAnchor !== null && item.ts <= walletAnchor) return;
      result.requests++;
      result.tokens += tok;
      if (costNano === null || !matchingCurrency) {
        result.unknownCosts++;
        result.lastCostNano = null;
        return;
      }
      if (result.currency === null) {
        result.currency = rowCur || 'USD';
      }
      result.knownSpentNano += costNano;
      result.pricedRequests++;
      result.lastCostNano = costNano;
      if (result.balanceNano !== null) {
        result.balanceNano -= costNano;
      }
    });

    result.balance = result.balanceNano !== null ? CFG.fromNano(result.balanceNano) : null;
    result.knownSpent = CFG.fromNano(result.knownSpentNano);
    result.lastCost = result.lastCostNano !== null ? CFG.fromNano(result.lastCostNano) : null;

    var minReq = CFG.number('MIN_FORECAST_REQUESTS') || 5;
    if (
      result.balanceNano !== null &&
      result.unknownCosts === 0 &&
      result.pricedRequests >= minReq &&
      result.knownSpentNano > 0
    ) {
      var avgNano = result.knownSpentNano / result.pricedRequests;
      if (avgNano > 0) {
        result.forecast = Math.max(0, Math.floor(result.balanceNano / avgNano));
      }
    }

    return result;
  }

  function summary(provider) {
    var normProvider = normalizeProvider(provider);
    var cacheKey = 'finance_summary_' + normProvider;
    var cached = CFG.cache().get(cacheKey);
    if (cached) {
      try {
        var parsed = JSON.parse(cached);
        parsed.cacheHit = true;
        parsed.reservedNano = reservedNanoFor(normProvider);
        return parsed;
      } catch (ignored) {
        CFG.cache().remove(cacheKey);
      }
    }

    var result = summaryInternal(normProvider);
    result.cacheHit = false;
    var ttl = CFG.number('STATS_CACHE_SECONDS') || 15;
    if (ttl > 0) {
      CFG.cache().put(cacheKey, JSON.stringify(result), ttl);
    }
    return result;
  }

  function setWalletBalance(wallet, amount, currency, note) {
    if (['auto', 'all'].indexOf(wallet) < 0) {
      throw new Error('INVALID_WALLET');
    }
    if (amount === null || amount === undefined || String(amount).trim() === '') {
      throw new Error('INVALID_BALANCE');
    }
    var num = Number(String(amount).replace(',', '.'));
    if (!Number.isFinite(num) || num < 0) {
      throw new Error('INVALID_BALANCE');
    }
    var cleanCur = String(currency || 'USD').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'USD';
    var rec = {
      wallet: wallet,
      amountNano: CFG.toNano(String(amount).replace(',', '.')),
      currency: cleanCur,
      syncedAt: new Date().toISOString(),
      source: 'manual_confirmed',
      note: String(note || '').trim().slice(0, 120)
    };
    CFG.properties().setProperty('HUB_ARENA_WALLET_' + wallet.toUpperCase(), JSON.stringify(rec));
    invalidateSummary('arena');
    return {
      ok: true,
      wallet: wallet,
      amount: CFG.fromNano(rec.amountNano),
      currency: cleanCur,
      syncedAt: rec.syncedAt
    };
  }

  function walletsSummary() {
    function readWallet(w) {
      var raw = CFG.properties().getProperty('HUB_ARENA_WALLET_' + w.toUpperCase());
      if (!raw) return null;
      try {
        var r = JSON.parse(raw);
        var amountNano = Number(r.amountNano);
        var syncedAt = Date.parse(r.syncedAt);
        var currency = String(r.currency || '').trim().toUpperCase();
        if (!Number.isSafeInteger(amountNano) || amountNano < 0 || !Number.isFinite(syncedAt) || !/^[A-Z0-9]{1,8}$/.test(currency)) return null;
        return {
          wallet: w,
          amountNano: amountNano,
          amount: CFG.fromNano(amountNano),
          currency: currency,
          syncedAt: new Date(syncedAt).toISOString(),
          source: r.source || 'manual_confirmed'
        };
      } catch (e) {
        return null;
      }
    }
    var autoW = readWallet('auto');
    var allW = readWallet('all');
    var sameCur = autoW && allW && autoW.currency === allW.currency;
    var totalNano = autoW && allW
      ? (sameCur ? autoW.amountNano + allW.amountNano : null)
      : (autoW ? autoW.amountNano : (allW ? allW.amountNano : null));
    return {
      auto: autoW,
      all: allW,
      totalNano: totalNano,
      total: totalNano !== null ? CFG.fromNano(totalNano) : null,
      currency: autoW && allW && !sameCur ? null : ((autoW && autoW.currency) || (allW && allW.currency) || (CFG.get('ARENA_CURRENCY') || 'USD'))
    };
  }

  return {
    SHEET: SHEET,
    HEADERS: HEADERS,
    initialize: initialize,
    recordRequest: recordRequest,
    setBalance: setBalance,
    setWalletBalance: setWalletBalance,
    walletsSummary: walletsSummary,
    reserveBudget: reserveBudget,
    releaseReservation: releaseReservation,
    summary: summary,
    invalidateSummary: invalidateSummary
  };
})();

function initializeFinanceEngine() {
  return HubFinanceLedger.initialize();
}

// ====================================================================
// МОДУЛЬ: src/GigaChat.gs
// ====================================================================

/**
 * AI Hub — интеграция с официальным GigaChat API (основной провайдер по умолчанию).
 *
 * ВАЖНЫЕ ОСОБЕННОСТИ (проверено по документации developers.sber.ru, декабрь 2026):
 * - Целевой базовый URL API: https://api.giga.chat (/v1/chat/completions, /v1/models).
 * - Устаревший URL https://gigachat.devices.sberbank.ru/ отключается после 24.12.2026.
 * - OAuth-адрес: https://ngw.devices.sberbank.ru:9443/api/v2/oauth (TTL токена 30 минут).
 * - Проверка TLS-сертификатов ВСЕГДА включена (validateHttpsCertificates: true).
 *   Если среда Apps Script отклонит цепочку сертификатов НУЦ Минцифры или порт 9443,
 *   отключать TLS запрещено — используйте официальный совместимый прокси с установленным CA.
 */

const AIHubGigaChat = {
  TOKEN_CACHE_KEY: "GIGA_ACCESS",
  TOKEN_FP_KEY: "GIGA_ACCESS_FP",

  baseInfo() {
    const raw = AIHubConfig.get("GIGA_BASE_URL", AIHUB_APP.GIGA.DEFAULT_BASE_URL);
    return AIHubSecurity.validateGigaBaseUrl(raw);
  },

  scope() {
    const s = AIHubConfig.get("GIGA_SCOPE", AIHUB_APP.GIGA.DEFAULT_SCOPE);
    const allowed = ["GIGACHAT_API_PERS", "GIGACHAT_API_B2B", "GIGACHAT_API_CORP"];
    return allowed.indexOf(s) >= 0 ? s : AIHUB_APP.GIGA.DEFAULT_SCOPE;
  },

  model() {
    return AIHubConfig.get("GIGA_MODEL", AIHUB_APP.GIGA.DEFAULT_MODEL);
  },

  clearTokenCache() {
    HubGigaConnection.invalidate();
  },

  credentialFingerprint(authKey, scope) {
    return AIHubSecurity.fingerprint(String(authKey || "") + "|" + String(scope || ""));
  },

  getAccessToken(forceRefresh, authOverride) {
    try {
      return HubGigaConnection.getAccessToken(forceRefresh, authOverride);
    } catch (e) {
      throw new Error(AIHubSecurity.sanitizeError(e));
    }
  },

  listModels(authOverride) {
    const info = this.baseInfo();
    if (!info.ok) {
      throw new Error("GIGA_INVALID_BASE_URL");
    }
    const models = HubGigaConnection.getModels(authOverride);
    return {
      models: models,
      legacyUrl: info.legacy,
      baseUrl: info.url
    };
  },

  getBalance(authOverride) {
    return HubGigaConnection.getBalance(authOverride);
  },

  testConnection(authOverride) {
    const info = this.baseInfo();
    if (!info.ok) {
      return { ok: false, error: info.error };
    }
    try {
      const result = this.listModels(authOverride);
      return {
        ok: true,
        models: result.models,
        baseUrl: result.baseUrl,
        legacyWarning: result.legacyUrl
          ? "Используется устаревший адрес gigachat.devices.sberbank.ru. Перейдите на https://api.giga.chat до 25.12.2026."
          : ""
      };
    } catch (err) {
      const code = AIHubSecurity.sanitizeError(err);
      return { ok: false, code: code, error: HubProviderDiagnostics.explain(code) };
    }
  },

  chat(category, messages, options) {
    const opts = options || {};
    const info = this.baseInfo();
    if (!info.ok) {
      return { ok: false, error: info.error, code: "GIGA_INVALID_BASE_URL" };
    }
    if (!AIHubConfig.hasSecret("GIGA_AUTH")) {
      return {
        ok: false,
        code: "GIGA_NOT_CONFIGURED",
        error: "GigaChat пока не подключён. Календарь, финансы и локальные команды работают без ключа."
      };
    }

    const desiredOutput = opts.maxTokens || AIHubConfig.outputLimit(category);
    const inputEstimate = AIHubStats.estimateTokens(messages);
    const budget = AIHubStats.checkBudget("giga", inputEstimate, desiredOutput);
    if (!budget.ok) {
      return {
        ok: false,
        code: "GIGA_BUDGET_" + budget.reason.toUpperCase(),
        error: budget.reason === "monthly_limit_exceeded"
          ? "🚫 Исчерпан месячный лимит токенов GigaChat. Автоперехода на Arena API не будет."
          : "🚫 Недостаточно дневного лимита токенов GigaChat. Автоперехода на Arena API не будет."
      };
    }

    const model = opts.model || this.model();
    const stableRequestId = opts.requestId || ("giga_req_" + Utilities.getUuid());
    const body = {
      model: model,
      messages: messages,
      max_tokens: budget.allowedOutput,
      stream: false
    };

    let res;
    try {
      res = HubGigaConnection.postChat(body, true);
    } catch (err) {
      const code = AIHubSecurity.sanitizeError(err);
      return {
        ok: false,
        code: code,
        error: this.formatHttpError(0, code)
      };
    }

    if (res.status !== 200) {
      const code = "GIGA_HTTP_" + res.status;
      return {
        ok: false,
        code: code,
        error: this.formatHttpError(res.status, code)
      };
    }

    const result = res.data;
    if (!result || typeof result !== "object") {
      return { ok: false, code: "GIGA_BAD_JSON", error: "GigaChat вернул некорректный JSON." };
    }

    const answer = result && result.choices && result.choices[0] &&
      result.choices[0].message && result.choices[0].message.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return { ok: false, code: "GIGA_EMPTY_ANSWER", error: "Модель GigaChat не вернула текстовый ответ." };
    }

    const resolvedModel = result.model || model;
    const consumed = AIHubStats.recordUsage("giga", result.usage, inputEstimate + budget.allowedOutput);

    // Записываем операцию в финансовую книгу без повторного вызова API при сбое таблицы
    try {
      if (typeof HubFinanceLedger !== "undefined") {
        HubFinanceLedger.recordRequest({
          id: result.id || stableRequestId,
          provider: "gigachat",
          model: resolvedModel,
          usage: result.usage,
          source: "api_usage"
        });
      }
    } catch (ledgerErr) {
      AIHubSecurity.safeLog("warn", "GIGA_LEDGER_WRITE_FAILED: " + AIHubSecurity.sanitizeError(ledgerErr));
    }

    return {
      ok: true,
      provider: "giga",
      model: resolvedModel,
      content: answer,
      tokensUsed: consumed,
      legacyWarning: Boolean(res.legacy)
    };
  },

  formatHttpError(status, code) {
    if (status === 401) return "⚠️ GigaChat HTTP 401: проверьте ключ авторизации (другой провайдер не вызван).";
    if (status === 403) return "⚠️ GigaChat HTTP 403: доступ запрещён (проверьте scope и тариф).";
    if (status === 429) return "⚠️ GigaChat HTTP 429: превышен лимит запросов. Повторите чуть позже.";
    if (status >= 500) return "⚠️ GigaChat HTTP " + status + ": временный сбой на стороне сервиса.";
    if (code && typeof HubProviderDiagnostics !== "undefined") {
      return "⚠️ " + HubProviderDiagnostics.explain(code) + " (код: " + code + ", /check_giga).";
    }
    return "⚠️ Ошибка GigaChat (" + code + "). Другой провайдер не вызван.";
  }
};

// ====================================================================
// МОДУЛЬ: src/Arena.gs
// ====================================================================

/**
 * AI Hub — интеграция с официальным Arena API (https://platform.arena.ai/docs/api).
 *
 * - По умолчанию ПОЛНОСТЬЮ отключена (ARENA_ENABLED = false).
 * - Активируется только вручную пользователем.
 * - Автоматического перехода с GigaChat на Arena API НЕ СУЩЕСТВУЕТ.
 * - Проверка подключения использует бесплатный GET /v1/models (без генерации токенов).
 * - Поддерживает /v1/chat/completions и опционально /v1/responses.
 * - Не использует cookies, сессии браузера или недокументированные эндпоинты.
 */

const AIHubArena = {
  MODELS_CACHE_KEY: "ARENA_MODELS_CACHE",

  isEnabled() {
    return AIHubConfig.getBool("ARENA_ENABLED", false);
  },

  isReady() {
    return Boolean(
      this.isEnabled() &&
      AIHubConfig.hasSecret("ARENA_KEY") &&
      AIHubSecurity.validateArenaUrl(AIHubConfig.get("ARENA_URL", AIHUB_APP.ARENA.DEFAULT_URL)).ok
    );
  },

  modelFor(category) {
    const map = {
      code: "ARENA_CODE_MODEL",
      study: "ARENA_STUDY_MODEL",
      chat: "ARENA_CHAT_MODEL"
    };
    const key = map[category] || "ARENA_CHAT_MODEL";
    return AIHubConfig.get(key, "");
  },

  listModels(keyOverride, urlOverride) {
    const key = (keyOverride !== undefined && keyOverride !== null
      ? String(keyOverride)
      : AIHubConfig.get("ARENA_KEY", "")
    ).trim();
    if (!key) {
      throw new Error("ARENA_NO_API_KEY");
    }

    const urlInfo = AIHubSecurity.validateArenaUrl(
      urlOverride || AIHubConfig.get("ARENA_URL", AIHUB_APP.ARENA.DEFAULT_URL)
    );
    if (!urlInfo.ok) {
      throw new Error("ARENA_INVALID_URL");
    }

    let response;
    try {
      response = UrlFetchApp.fetch(urlInfo.baseUrl + "/models", {
        method: "get",
        headers: {
          "Authorization": "Bearer " + key,
          "Accept": "application/json"
        },
        followRedirects: false,
        muteHttpExceptions: true,
        validateHttpsCertificates: true
      });
    } catch (e) {
      throw new Error("ARENA_NETWORK_ERROR");
    }

    const status = response.getResponseCode();
    if (status !== 200) {
      throw new Error("ARENA_HTTP_" + status);
    }

    let data;
    try {
      data = JSON.parse(response.getContentText());
    } catch (e) {
      throw new Error("ARENA_BAD_JSON");
    }

    const models = Array.isArray(data && data.data)
      ? data.data.map(m => m && m.id).filter(Boolean)
      : [];

    if (!keyOverride) {
      AIHubConfig.cache().put(this.MODELS_CACHE_KEY, JSON.stringify(models), 900);
    }
    return models;
  },

  testConnection(keyOverride, urlOverride) {
    const urlInfo = AIHubSecurity.validateArenaUrl(
      urlOverride || AIHubConfig.get("ARENA_URL", AIHUB_APP.ARENA.DEFAULT_URL)
    );
    if (!urlInfo.ok) {
      return { ok: false, error: urlInfo.error };
    }
    try {
      const models = this.listModels(keyOverride, urlOverride);
      const codeModel = AIHubConfig.get("ARENA_CODE_MODEL", "");
      const studyModel = AIHubConfig.get("ARENA_STUDY_MODEL", "");
      const warnings = [];
      if (codeModel && models.length && models.indexOf(codeModel) < 0) {
        warnings.push("Модель для кода «" + codeModel + "» не найдена в GET /v1/models.");
      }
      if (studyModel && models.length && models.indexOf(studyModel) < 0) {
        warnings.push("Модель для учёбы «" + studyModel + "» не найдена в GET /v1/models.");
      }
      return {
        ok: true,
        endpointMode: urlInfo.endpointMode,
        models: models,
        warnings: warnings,
        note: "Проверка выполнена через GET /v1/models (без платной генерации)."
      };
    } catch (err) {
      const code = AIHubSecurity.sanitizeError(err);
      return {
        ok: false,
        code: code,
        error: "Не удалось проверить Arena API (" + code + "). Проверьте ключ и официальный URL."
      };
    }
  },

  getCachedModels() {
    const raw = AIHubConfig.cache().get(this.MODELS_CACHE_KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch (e) {
      return null;
    }
  },

  formatModelStatus() {
    const mode = AIHubConfig.mode();
    const provider = AIHubConfig.provider();
    const codeM = this.modelFor("code") || "не задана";
    const studyM = this.modelFor("study") || "не задана";
    const chatM = this.modelFor("chat") || "не задана";
    return [
      "🤖 Статус моделей Arena API",
      "",
      "• Режим маршрутизации AI Hub: " + mode,
      "• Активный провайдер: " + AIHubConfig.providerLabel(provider),
      "• Arena Auto ID: arena-auto (в ответе сервер возвращает arena-router)",
      "• Модель для кода: " + codeM,
      "• Модель для учёбы: " + studyM,
      "• Модель для чата: " + chatM,
      "",
      "ℹ️ Режим auto приложения, провайдер arena, модель arena-auto и конкретная модель — это разные уровни.",
      "Команды: /models · /current_model · /arena_auto · /pricing"
    ].join("\n");
  },

  formatModelsList() {
    const models = this.getCachedModels() || [];
    if (!models.length) {
      try {
        if (AIHubConfig.hasSecret("ARENA_KEY")) {
          const fresh = this.listModels();
          return this._renderModels(fresh);
        }
      } catch (e) {
        return "⚠️ Не удалось загрузить список моделей Arena (" + AIHubSecurity.sanitizeError(e) + ").";
      }
      return "ℹ️ Список моделей пуст. Задайте ARENA_KEY и выполните /check_arena (бесплатный GET /v1/models).";
    }
    return this._renderModels(models);
  },

  _renderModels(models) {
    const hasAuto = models.indexOf("arena-auto") >= 0;
    const lines = [
      "📋 Доступные модели Arena API (" + models.length + " шт., из GET /v1/models)",
      ""
    ];
    models.slice(0, 15).forEach((m, i) => {
      const priced = typeof HubFinancePricing !== "undefined" && HubFinancePricing.getTariff("arena", m) ? " ✅ тариф" : " ⚠️ нет тарифа";
      lines.push((i + 1) + ". " + m + priced);
    });
    if (models.length > 15) lines.push("… и ещё " + (models.length - 15) + " моделей.");
    lines.push("");
    lines.push(hasAuto ? "✅ Модель arena-auto доступна (используйте /arena_auto)." : "ℹ️ arena-auto не найдена в списке.");
    return lines.join("\n");
  },

  selectModel(category, modelId) {
    const clean = String(modelId || "").trim();
    if (!clean || /\s/.test(clean) || clean.length > 100) {
      return { ok: false, error: "Некорректный ID модели." };
    }
    const keyMap = {
      code: "ARENA_CODE_MODEL",
      study: "ARENA_STUDY_MODEL",
      chat: "ARENA_CHAT_MODEL"
    };
    const key = keyMap[category] || "ARENA_CHAT_MODEL";
    AIHubConfig.set(key, clean);
    return { ok: true, key: key, model: clean };
  },

  chat(category, messages, options) {
    const opts = options || {};
    if (!this.isEnabled()) {
      return {
        ok: false,
        code: "ARENA_DISABLED",
        error: "🔒 Arena API отключена. Включите её вручную в настройках, если хотите использовать платный баланс."
      };
    }
    if (!AIHubConfig.hasSecret("ARENA_KEY")) {
      return { ok: false, code: "ARENA_NO_API_KEY", error: "🔒 Не задан Arena API Key." };
    }

    const urlInfo = AIHubSecurity.validateArenaUrl(
      AIHubConfig.get("ARENA_URL", AIHUB_APP.ARENA.DEFAULT_URL)
    );
    if (!urlInfo.ok) {
      return { ok: false, code: "ARENA_INVALID_URL", error: urlInfo.error };
    }

    const model = opts.model || this.modelFor(category);
    if (!model) {
      return {
        ok: false,
        code: "ARENA_NO_MODEL",
        error: "Не указана модель Arena API для категории «" + category + "». Проверьте список доступных моделей в настройках."
      };
    }

    const cachedModels = this.getCachedModels();
    if (cachedModels && cachedModels.length && cachedModels.indexOf(model) < 0) {
      return {
        ok: false,
        code: "ARENA_MODEL_UNAVAILABLE",
        error: "Модель «" + model + "» отсутствует в списке доступных моделей вашего ключа Arena. Выберите одну из: " +
          cachedModels.slice(0, 8).join(", ")
      };
    }

    const desiredOutput = opts.maxTokens || AIHubConfig.outputLimit(category);
    const inputEstimate = AIHubStats.estimateTokens(messages);
    const budget = AIHubStats.checkBudget("arena", inputEstimate, desiredOutput);
    if (!budget.ok) {
      return {
        ok: false,
        code: "ARENA_BUDGET_" + budget.reason.toUpperCase(),
        error: budget.reason === "monthly_limit_exceeded"
          ? "🚫 Исчерпан месячный лимит токенов Arena API. Автоперехода на другого провайдера не будет."
          : "🚫 Недостаточно дневного лимита токенов Arena API. Автоперехода на другого провайдера не будет."
      };
    }

    // Финансовая защита: проверка неизвестных цен и резервирование бюджета ДО сетевого вызова
    let reservationId = null;
    if (typeof HubFinanceLedger !== "undefined") {
      const fin = HubFinanceLedger.reserveBudget("arena", model, inputEstimate, budget.allowedOutput);
      if (!fin.ok) {
        return { ok: false, code: fin.code, error: fin.error };
      }
      reservationId = fin.reservationId;
    }

    const stableRequestId = opts.requestId || ("arena_req_" + Utilities.getUuid());

    let body;
    if (urlInfo.endpointMode === "responses") {
      const systemMsg = messages.find(m => m.role === "system");
      const conv = messages.filter(m => m.role !== "system");
      body = {
        model: model,
        instructions: systemMsg ? systemMsg.content : undefined,
        input: conv,
        max_output_tokens: budget.allowedOutput,
        stream: false
      };
    } else {
      body = {
        model: model,
        messages: messages,
        stream: false
      };
      if (AIHubConfig.get("ARENA_TOKEN_PARAM", "max_tokens") === "max_completion_tokens") {
        body.max_completion_tokens = budget.allowedOutput;
      } else {
        body.max_tokens = budget.allowedOutput;
      }
    }

    let response;
    try {
      response = UrlFetchApp.fetch(urlInfo.url, {
        method: "post",
        contentType: "application/json",
        headers: {
          "Authorization": "Bearer " + AIHubConfig.get("ARENA_KEY", ""),
          "Accept": "application/json"
        },
        payload: JSON.stringify(body),
        followRedirects: false,
        muteHttpExceptions: true,
        validateHttpsCertificates: true
      });
    } catch (e) {
      if (reservationId) HubFinanceLedger.releaseReservation(reservationId);
      return {
        ok: false,
        code: "ARENA_NETWORK_ERROR",
        error: "⚠️ Сетевая ошибка Arena API. GigaChat автоматически не вызван."
      };
    }

    const status = response.getResponseCode();
    const headers = response.getHeaders ? response.getHeaders() : {};
    const traceId = headers["X-Arena-Trace-ID"] || headers["x-arena-trace-id"] || "";

    if (status !== 200) {
      if (reservationId) HubFinanceLedger.releaseReservation(reservationId);
      const retryAfter = headers["Retry-After"] || headers["retry-after"] || "";
      let errCode = "";
      try {
        const parsedErr = JSON.parse(response.getContentText());
        errCode = parsedErr && parsedErr.error && parsedErr.error.code ? String(parsedErr.error.code) : "";
      } catch (ignored) {
        errCode = "";
      }
      return {
        ok: false,
        code: "ARENA_HTTP_" + status,
        traceId: traceId,
        error: this.formatHttpError(status, retryAfter, errCode, traceId)
      };
    }

    let result;
    try {
      result = JSON.parse(response.getContentText());
    } catch (e) {
      if (reservationId) HubFinanceLedger.releaseReservation(reservationId);
      return { ok: false, code: "ARENA_BAD_JSON", error: "Arena API вернула некорректный JSON." };
    }

    let answer = "";
    if (urlInfo.endpointMode === "responses") {
      if (typeof result.output_text === "string") {
        answer = result.output_text;
      } else if (Array.isArray(result.output)) {
        answer = result.output
          .map(item => Array.isArray(item.content)
            ? item.content.map(c => c.text || "").join("")
            : (item.text || ""))
          .join("\n");
      }
    } else {
      answer = result && result.choices && result.choices[0] &&
        result.choices[0].message && result.choices[0].message.content;
    }

    if (typeof answer !== "string" || !answer.trim()) {
      if (reservationId) HubFinanceLedger.releaseReservation(reservationId);
      return { ok: false, code: "ARENA_EMPTY_ANSWER", error: "Модель Arena API не вернула текстовый ответ." };
    }

    const rawUsage = result.usage || null;
    const normalizedUsage = rawUsage ? {
      prompt_tokens: Number(rawUsage.prompt_tokens || rawUsage.input_tokens || 0),
      completion_tokens: Number(rawUsage.completion_tokens || rawUsage.output_tokens || 0),
      total_tokens: Number(rawUsage.total_tokens || 0),
      prompt_tokens_details: rawUsage.prompt_tokens_details || rawUsage.input_tokens_details || undefined
    } : null;
    if (normalizedUsage && !normalizedUsage.total_tokens) {
      normalizedUsage.total_tokens = normalizedUsage.prompt_tokens + normalizedUsage.completion_tokens;
    }

    const resolvedModel = result.model || model;
    const consumed = AIHubStats.recordUsage("arena", normalizedUsage, inputEstimate + budget.allowedOutput);

    let ledgerAlerts = [];
    try {
      if (typeof HubFinanceLedger !== "undefined") {
        const tx = HubFinanceLedger.recordRequest({
          id: result.id || traceId || stableRequestId,
          provider: "arena",
          model: resolvedModel,
          usage: normalizedUsage,
          source: "api_usage"
        });
        if (tx && Array.isArray(tx.alerts)) {
          ledgerAlerts = tx.alerts;
        }
      }
    } catch (ledgerErr) {
      AIHubSecurity.safeLog("warn", "ARENA_LEDGER_WRITE_FAILED: " + AIHubSecurity.sanitizeError(ledgerErr));
    } finally {
      if (reservationId) HubFinanceLedger.releaseReservation(reservationId);
    }

    if (ledgerAlerts.length && AIHubConfig.hasSecret("OWNER_ID")) {
      try {
        AIHubTelegram.send(ledgerAlerts.join("\n"));
      } catch (ignored) {
        // Не ломаем основной ответ из-за уведомления
      }
    }

    return {
      ok: true,
      provider: "arena",
      model: resolvedModel,
      content: answer,
      tokensUsed: consumed,
      traceId: traceId
    };
  },

  formatHttpError(status, retryAfter, errCode, traceId) {
    const traceNote = traceId ? (" Trace ID: " + String(traceId).slice(0, 48)) : "";
    if (status === 401) return "⚠️ Arena API HTTP 401: проверьте API-ключ. Автоперехода на GigaChat нет." + traceNote;
    if (status === 402) return "⚠️ Arena API HTTP 402: недостаточно средств (" + (errCode || "insufficient_credits") + "). Повторы отключены." + traceNote;
    if (status === 403) return "⚠️ Arena API HTTP 403: модель или доступ ограничены для вашего ключа." + traceNote;
    if (status === 422) return "⚠️ Arena API HTTP 422: недопустимый запрос (" + (errCode || "model_not_allowed") + ")." + traceNote;
    if (status === 429) {
      const suffix = retryAfter ? (" Retry-After: " + retryAfter + " сек.") : "";
      return "⚠️ Arena API HTTP 429: превышен лимит запросов." + suffix + " Автоперехода на GigaChat нет." + traceNote;
    }
    if (status >= 500) return "⚠️ Arena API HTTP " + status + ": сбой на стороне сервиса. Автоперехода нет." + traceNote;
    return "⚠️ Arena API HTTP " + status + ". Автоперехода нет.";
  }
};

// ====================================================================
// МОДУЛЬ: src/FinanceLocalEngine.gs
// ====================================================================

/**
 * AI Hub v2.1.0 — локальный обработчик финансовых и диагностических команд (0 токенов LLM!).
 *
 * - Точный индекс фраз + нормализация (регистр, ё->е, пробелы, пунктуация).
 * - Безопасное распознавание опечаток (ограниченный Levenshtein) ТОЛЬКО для безопасных
 *   команд чтения и диагностики — никогда не используется для опасных действий.
 * - Запрос /balance НЕ запускает диагностику всех провайдеров и НЕ выполняет платных запросов.
 * - Ошибка базы данных НИКОГДА не отправляет команду в LLM повторно.
 * - gigaBalance НЕ вызывает провайдера (OAuth/GET /balance): только сохранённое
 *   состояние последней явной диагностики. TLS остаётся включённым.
 */

var HubFinanceLocalEngine = (function () {
  'use strict';

  var COMMANDS = {
    balance: [
      '/balance', '/money', '/credits', '/tokens',
      'баланс', 'деньги', 'кредиты', 'кридиты', 'токены',
      'мой баланс', 'покажи баланс', 'покажи деньги',
      'сколько денег', 'сколько денег осталось', 'сколько осталось денег',
      'сколько у меня денег', 'сколько кредитов', 'сколько кредитов осталось',
      'сколько кридитов', 'сколько кридитов осталось', 'сколько осталось кредитов',
      'сколько осталось кридитов', 'сколько токенов', 'сколько токенов осталось',
      'сколько осталось токенов', 'че по деньгам', 'что по деньгам',
      'че там по деньгам', 'че по балансу', 'что с балансом',
      'остаток средств', 'остаток денег', 'остаток кредитов', 'остаток токенов',
      'сколько бабок осталось', 'скок денег', 'скоко денег', 'скок осталось денег',
      'покажи остаток', 'финансы', 'финансовая статистика', 'скок токенов', 'скок кредитов'
    ],
    arenaBalance: [
      '/arena_balance',
      'баланс арены', 'баланс арена', 'баланс arena',
      'сколько денег на арене', 'сколько осталось на арене', 'сколько на арене',
      'сколько осталось в arena', 'кредиты арены', 'остаток arena',
      'деньги arena', 'сколько долларов осталось'
    ],
    gigaBalance: [
      '/giga_balance',
      'баланс гигачата', 'баланс гигачат', 'баланс gigachat',
      'сколько осталось в гигачате', 'токены гигачата', 'сколько токенов в гигачате',
      'остаток гигачата', 'бесплатные токены', 'сколько бесплатных токенов',
      'пакеты гигачата'
    ],
    forecast: [
      '/forecast',
      'прогноз', 'на сколько хватит', 'на сколько хватит денег',
      'когда закончатся деньги', 'когда закончатся кредиты',
      'сколько запросов осталось', 'сколько еще запросов',
      'сколько еще могу запросов сделать', 'сколько могу сделать запросов',
      'сколько осталось запросов'
    ],
    lastCost: [
      '/lastcost',
      'стоимость запроса', 'сколько стоил запрос', 'сколько стоил последний запрос',
      'цена последнего запроса', 'последний расход', 'сколько потратил на последний запрос'
    ],
    expenses: [
      '/expenses',
      'расходы', 'покажи расходы', 'сколько потратил', 'сколько денег потратил',
      'сколько потрачено', 'сколько ушло денег', 'траты', 'покажи траты'
    ],
    usageToday: ['/usage_today', 'расход за сегодня', 'сколько сегодня потратил'],
    usageWeek: ['/usage_week', 'расход за неделю', 'сколько за неделю потратил'],
    usageMonth: ['/usage_month', 'расход за месяц', 'сколько за месяц потратил'],
    limits: [
      '/limits',
      'лимиты', 'мои лимиты', 'какие лимиты', 'лимит токенов', 'ограничения бюджета'
    ],
    pricing: [
      '/pricing',
      'тарифы', 'цены моделей', 'стоимость моделей', 'прайс'
    ],
    speed: [
      '/speed',
      'скорость', 'задержка', 'пинг', 'почему медленно', 'сколько отвечаешь'
    ],
    gigaCheck: [
      '/check_giga',
      'проверь гигачат', 'проверь gigachat', 'проверка гигачата',
      'гигачат работает', 'почему гигачат не работает', 'что с гигачатом',
      'че с гигачатом', 'диагностика гигачата', 'гигачат не работает'
    ],
    arenaCheck: [
      '/check_arena',
      'проверь арену', 'проверь arena', 'проверка арены',
      'арена работает', 'что с ареной', 'диагностика арены'
    ],
    diagnostics: [
      '/diagnostics', '/providers', '/provider_status',
      'диагностика', 'проверка подключения', 'проверь подключение',
      'проверь нейросети', 'какие нейросети работают', 'что с нейросетями',
      'статус нейросетей', 'все ли работает'
    ]
  };

  // Все команды выше — строго чтение/диагностика. Опасные команды сюда НЕ включаются.
  var FUZZY_SAFE = [
    'balance', 'arenaBalance', 'gigaBalance', 'forecast',
    'lastCost', 'expenses', 'limits', 'pricing', 'speed'
  ];

  function normalize(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[?!.,:;…"'«»()[\]{}]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  var INDEX = Object.create(null);
  var FUZZY_KEYS = [];

  Object.keys(COMMANDS).forEach(function (command) {
    COMMANDS[command].forEach(function (phrase) {
      var norm = normalize(phrase);
      INDEX[norm] = command;
      if (FUZZY_SAFE.indexOf(command) >= 0 && norm.indexOf('/') !== 0 && norm.length >= 5) {
        FUZZY_KEYS.push({ phrase: norm, command: command });
      }
    });
  });

  function levenshtein(a, b, maxDist) {
    if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
    var prevPrev = null;
    var prev = [];
    for (var j = 0; j <= b.length; j++) prev[j] = j;
    for (var i = 1; i <= a.length; i++) {
      var cur = [i];
      var rowMin = i;
      for (var k = 1; k <= b.length; k++) {
        var cost = a[i - 1] === b[k - 1] ? 0 : 1;
        var val = Math.min(cur[k - 1] + 1, prev[k] + 1, prev[k - 1] + cost);
        // Damerau-Levenshtein: перестановка соседних букв (например «баласн» -> «баланс») = 1 правка
        if (i > 1 && k > 1 && prevPrev && a[i - 1] === b[k - 2] && a[i - 2] === b[k - 1]) {
          val = Math.min(val, prevPrev[k - 2] + 1);
        }
        cur[k] = val;
        if (val < rowMin) rowMin = val;
      }
      if (rowMin > maxDist) return maxDist + 1;
      prevPrev = prev;
      prev = cur;
    }
    return prev[b.length];
  }

  function resolve(text) {
    var normalized = normalize(text);
    if (!normalized) return null;

    if (INDEX[normalized]) {
      return INDEX[normalized];
    }

    if (/^(сколько|скок|скоко) (у меня )?(денег|кредитов|кридитов|токенов|бабок)( осталось)?$/.test(normalized)) {
      return 'balance';
    }
    if (/^(покажи|скажи) (мой )?(баланс|остаток денег|остаток средств|расходы)$/.test(normalized)) {
      return normalized.indexOf('расход') >= 0 ? 'expenses' : 'balance';
    }
    if (/^почему (не работает )?(гигачат|gigachat)( не работает)?$/.test(normalized)) {
      return 'gigaCheck';
    }

    // Опечатки — ТОЛЬКО для коротких безопасных команд чтения (не для слэш-команд!)
    if (normalized.indexOf('/') !== 0 && normalized.length >= 5 && normalized.length <= 32) {
      var maxDist = normalized.length >= 9 ? 2 : 1;
      var best = null;
      var bestDist = maxDist + 1;
      for (var i = 0; i < FUZZY_KEYS.length; i++) {
        var item = FUZZY_KEYS[i];
        var d = levenshtein(normalized, item.phrase, maxDist);
        if (d < bestDist) {
          bestDist = d;
          best = item.command;
          if (d === 1 && bestDist === 1) break;
        }
      }
      if (best) return best;
    }

    return null;
  }

  function money(nano, currency) {
    return HubFinanceConfig.formatMoneyNano(nano, currency);
  }

  function arenaBalance() {
    var data = HubFinanceLedger.summary('arena');
    var lines = ['🔵 Arena API', ''];

    if (data.balanceNano === null) {
      lines.push('💵 Баланс не синхронизирован');
      lines.push('Укажите фактический остаток из кабинета Arena (стартовый бонус не подставляется автоматически).');
    } else if (data.unknownCosts > 0) {
      lines.push('⚠️ Точный расчётный остаток неизвестен (есть запросы без тарифа)');
      lines.push('Без учёта неизвестных расходов: ' + money(data.balanceNano, data.currency));
    } else {
      lines.push('💵 Расчётный баланс: ' + money(data.balanceNano, data.currency));
    }

    var wallets = typeof HubFinanceLedger.walletsSummary === 'function' ? HubFinanceLedger.walletsSummary() : null;
    if (wallets && (wallets.auto || wallets.all)) {
      lines.push('');
      lines.push('👛 Кошельки Arena (подтверждено вручную):');
      lines.push('  • Arena Auto only: ' + (wallets.auto ? money(wallets.auto.amountNano, wallets.auto.currency) : 'не синхронизирован'));
      lines.push('  • All models: ' + (wallets.all ? money(wallets.all.amountNano, wallets.all.currency) : 'не синхронизирован'));
      if (wallets.totalNano !== null) {
        lines.push('  • Суммарно: ' + money(wallets.totalNano, wallets.currency));
      }
    }

    lines.push('');
    lines.push('💸 Известные расходы: ' + (data.pricedRequests > 0 ? money(data.knownSpentNano, data.currency) : 'Нет данных'));
    lines.push('📨 Запросов (с синхронизации): ' + data.requests);
    lines.push('🪙 Учтено токенов: ' + data.tokens);
    lines.push('💳 Последний запрос: ' + (data.lastCostNano !== null ? money(data.lastCostNano, data.currency) : 'Стоимость неизвестна'));

    if (data.unknownCosts > 0) {
      lines.push('⚠️ Запросов без цены: ' + data.unknownCosts);
    }
    if (data.forecast !== null) {
      lines.push('📈 Примерно осталось запросов: ' + data.forecast);
    }
    if (data.bonusExpiresAt) {
      lines.push('⏳ Срок бонуса/пакета: ' + data.bonusExpiresAt);
    }
    if (data.syncedAt) {
      lines.push('');
      lines.push('🕐 Синхронизация: ' + HubFinanceConfig.formatDate(new Date(data.syncedAt)));
      lines.push('ℹ️ API баланса Arena отсутствует — это расчётная оценка с последней ручной синхронизации.');
    } else if (data.legacy && data.legacy.totalTokens > 0) {
      lines.push('ℹ️ Ранее учтено (общий счётчик): ' + data.legacy.totalTokens + ' ток. / ' + data.legacy.calls + ' запр.');
    }

    return lines.join('\n');
  }

  function gigaBalance() {
    // Просмотр баланса НИКОГДА не ходит в провайдера (ни OAuth, ни GET /balance).
    // Показываем только сохранённое состояние последней явной диагностики.
    var lines = ['🟢 GigaChat', ''];
    if (!HubFinanceConfig.get('GIGA_AUTH')) {
      lines.push('🔴 Ключ GIGA_AUTH не настроен.');
      return lines.join('\n');
    }

    var saved = null;
    try {
      saved = HubProviderDiagnostics.gigaStatus();
    } catch (ignored) {
      saved = null;
    }

    if (!saved) {
      lines.push('⚪ Состояние проверки пока неизвестно.');
      lines.push('Просмотр баланса не запускает сетевой запрос.');
      lines.push('Диагностика: /check_giga');
    } else if (saved.status === 'ready' && saved.balance && saved.balance.available) {
      (saved.balance.packages || []).forEach(function (item) {
        lines.push('🪙 ' + item.name + ': ' + item.remaining + ' токенов');
      });
      lines.push('');
      lines.push('🕐 Обновлено: ' + HubFinanceConfig.formatDate(new Date(saved.balance.updatedAt)) + ' (из сохранённой диагностики)');
    } else if (saved.status === 'ready' && saved.balance && saved.balance.reason === 'PAY_AS_YOU_GO_OR_FORBIDDEN') {
      lines.push('⚪ Остаток пакетов недоступен: тариф pay-as-you-go возвращает HTTP 403.');
      lines.push('Проверьте остаток в личном кабинете GigaChat.');
      lines.push('Диагностика: /check_giga');
    } else if (saved.status === 'ready') {
      lines.push('⚪ Подключение работает, но остаток пакетов не подтверждён.');
      lines.push('Проверьте остаток в личном кабинете GigaChat.');
      lines.push('Диагностика: /check_giga');
    } else {
      lines.push('⚪ Автоматический баланс недоступен (' + (saved.reason || saved.status) + ').');
      lines.push('Проверьте остаток в личном кабинете GigaChat.');
      lines.push('Диагностика: /check_giga');
    }

    var localDaily = AIHubStats.usedToday('giga');
    var localLimit = AIHubStats.dailyLimit('giga');
    lines.push('🛡 Локальный лимит приложения: ' + localDaily + ' / ' + localLimit + ' ток. сегодня');
    return lines.join('\n');
  }

  function formatExpenses() {
    var data = HubFinanceLedger.summary('arena');
    var cur = data.currency || HubFinanceConfig.get('ARENA_CURRENCY') || 'USD';
    return [
      '📊 Расходы Arena API',
      '',
      'Сегодня: ' + data.today.requests + ' запр. · ' + data.today.tokens + ' ток. · ' +
        (data.today.pricedRequests ? money(data.today.knownSpentNano, cur) : 'Нет данных'),
      'Неделя: ' + data.week.requests + ' запр. · ' + data.week.tokens + ' ток. · ' +
        (data.week.pricedRequests ? money(data.week.knownSpentNano, cur) : 'Нет данных'),
      'Месяц: ' + data.month.requests + ' запр. · ' + data.month.tokens + ' ток. · ' +
        (data.month.pricedRequests ? money(data.month.knownSpentNano, cur) : 'Нет данных'),
      'Запросов без цены (за месяц): ' + data.month.unknownCosts,
      '',
      data.initialized ? 'Источник: FinanceTransactions (целочисленный учёт).' : 'База FinanceTransactions ещё не инициализирована (запустите initializeFinanceEngine()).'
    ].join('\n');
  }

  function formatLimits() {
    var dailySpend = HubFinanceConfig.number('ARENA_DAILY_SPEND_LIMIT');
    var monthlySpend = HubFinanceConfig.number('ARENA_MONTHLY_SPEND_LIMIT');
    var maxReq = HubFinanceConfig.number('ARENA_MAX_REQUEST_COST');
    var minBal = HubFinanceConfig.number('ARENA_MIN_BALANCE');
    return [
      '🛡 Лимиты приложения (отдельно от баланса провайдера)',
      '',
      '🟢 GigaChat:',
      '  Дневной: ' + AIHubStats.usedToday('giga') + ' / ' + AIHubStats.dailyLimit('giga') + ' ток.',
      '  Месячный: ' + AIHubStats.usedMonth('giga') + ' / ' + AIHubStats.monthlyLimit('giga') + ' ток.',
      '',
      '🔵 Arena API:',
      '  Токены (день): ' + AIHubStats.usedToday('arena') + ' / ' + AIHubStats.dailyLimit('arena'),
      '  Токены (месяц): ' + AIHubStats.usedMonth('arena') + ' / ' + AIHubStats.monthlyLimit('arena'),
      '  Денежный лимит/день: ' + (dailySpend !== null ? '$' + dailySpend : 'не задан'),
      '  Денежный лимит/месяц: ' + (monthlySpend !== null ? '$' + monthlySpend : 'не задан'),
      '  Лимит на 1 запрос: ' + (maxReq !== null ? '$' + maxReq : 'не задан'),
      '  Мин. защитный остаток: ' + (minBal !== null ? '$' + minBal : 'не задан'),
      '  Блокировать неизвестные цены: ' + (HubFinanceConfig.bool('BLOCK_UNKNOWN_PRICING') ? 'ДА' : 'нет')
    ].join('\n');
  }

  function formatPricing() {
    var list = HubFinancePricing.listPrices();
    if (!list.length) {
      return '💳 Тарифы моделей не заданы.\n\nВыдуманные цены не подставляются. Задайте проверенные тарифы во вкладке «💰 Финансы» панели управления.';
    }
    var lines = ['💳 Заданные тарифы моделей (за 1M токенов)', ''];
    list.forEach(function (p) {
      lines.push(
        '• ' + p.provider + ' · ' + p.model + ': вход ' + p.input + ' / выход ' + p.output +
        (p.cachedInput !== null ? (' / кеш ' + p.cachedInput) : '') +
        ' ' + p.currency + ' (' + p.source + ')'
      );
    });
    return lines.join('\n');
  }

  function execute(command, options) {
    var opts = options || {};
    var fromTelegram = Boolean(opts.fromTelegram);

    switch (command) {
      case 'balance':
        return [
          '💰 AI Hub — Финансы',
          '',
          arenaBalance(),
          '',
          '━━━━━━━━━━━━━━',
          '',
          gigaBalance(),
          '',
          '⚡ Без генерации нейросетью'
        ].join('\n');
      case 'arenaBalance':
        return arenaBalance();
      case 'gigaBalance':
        return gigaBalance();
      case 'gigaCheck':
        return HubProviderDiagnostics.checkGiga({ enforceCooldown: fromTelegram });
      case 'arenaCheck':
        return HubProviderDiagnostics.checkArena({ enforceCooldown: fromTelegram });
      case 'diagnostics':
        return HubProviderDiagnostics.checkAll({ enforceCooldown: fromTelegram });
      case 'forecast': {
        var data = HubFinanceLedger.summary('arena');
        return data.forecast === null
          ? '📈 Недостаточно данных для прогноза (нужны синхронизированный баланс и ≥5 запросов с известной ценой).'
          : '📈 При текущем среднем расходе хватит примерно на ' + data.forecast + ' запросов.';
      }
      case 'lastCost': {
        var lc = HubFinanceLedger.summary('arena');
        return '💳 Последний запрос Arena: ' +
          (lc.lastCostNano !== null ? money(lc.lastCostNano, lc.currency) : 'Стоимость неизвестна');
      }
      case 'expenses':
        return formatExpenses();
      case 'usageToday': {
        var td = HubFinanceLedger.summary('arena');
        var tdCur = td.currency || HubFinanceConfig.get('ARENA_CURRENCY') || 'USD';
        return '☀️ Расход за сегодня (Arena API)\n\nЗапросов: ' + td.today.requests +
          '\nТокенов: ' + td.today.tokens +
          '\nИзвестные расходы: ' + (td.today.pricedRequests ? money(td.today.knownSpentNano, tdCur) : 'Нет данных') +
          '\nБез цены: ' + td.today.unknownCosts +
          '\n\n🟢 GigaChat сегодня: ' + AIHubStats.usedToday('giga') + ' / ' + AIHubStats.dailyLimit('giga') + ' ток.';
      }
      case 'usageWeek': {
        var wk = HubFinanceLedger.summary('arena');
        var wkCur = wk.currency || HubFinanceConfig.get('ARENA_CURRENCY') || 'USD';
        return '📆 Расход за неделю (Arena API)\n\nЗапросов: ' + wk.week.requests +
          '\nТокенов: ' + wk.week.tokens +
          '\nИзвестные расходы: ' + (wk.week.pricedRequests ? money(wk.week.knownSpentNano, wkCur) : 'Нет данных') +
          '\nБез цены: ' + wk.week.unknownCosts;
      }
      case 'usageMonth': {
        var mo = HubFinanceLedger.summary('arena');
        var moCur = mo.currency || HubFinanceConfig.get('ARENA_CURRENCY') || 'USD';
        return '🗓️ Расход за месяц (Arena API)\n\nЗапросов: ' + mo.month.requests +
          '\nТокенов: ' + mo.month.tokens +
          '\nИзвестные расходы: ' + (mo.month.pricedRequests ? money(mo.month.knownSpentNano, moCur) : 'Нет данных') +
          '\nБез цены: ' + mo.month.unknownCosts +
          '\n\n🟢 GigaChat месяц: ' + AIHubStats.usedMonth('giga') + ' / ' + AIHubStats.monthlyLimit('giga') + ' ток.';
      }
      case 'limits':
        return formatLimits();
      case 'pricing':
        return formatPricing();
      case 'speed':
        return AIHubPerf.formatSpeed();
      default:
        return null;
    }
  }

  function handle(text, options) {
    var command = resolve(text);
    if (!command) return null;

    var started = Date.now();
    try {
      var out = execute(command, options);
      return {
        handled: true,
        command: command,
        requiresAI: false,
        durationMs: Date.now() - started,
        text: out,
        markup: (command === 'gigaCheck' || command === 'arenaCheck' || command === 'diagnostics')
          ? HubFinanceKeyboard.diagnostics()
          : HubFinanceKeyboard.main()
      };
    } catch (error) {
      return {
        handled: true,
        command: command,
        requiresAI: false,
        error: true,
        durationMs: Date.now() - started,
        text: '⚠️ Не удалось получить финансовые данные. Повторно нейросеть не вызывалась. Проверьте установку финансового модуля (initializeFinanceEngine).',
        markup: HubFinanceKeyboard.main()
      };
    }
  }

  return {
    COMMANDS: COMMANDS,
    resolve: resolve,
    execute: execute,
    handle: handle,
    normalize: normalize
  };
})();

// ====================================================================
// МОДУЛЬ: src/SmartIntent.gs
// ====================================================================

/**
 * AI Hub v2.1.0 — единый модуль определения намерений пользователя (0 токенов LLM).
 *
 * Ключевой принцип:
 *   намерения ИЗМЕНИТЬ расписание, ПРИМЕНИТЬ план и ОТРИЦАНИЯ
 *   проверяются СТРОГО РАНЬШЕ просмотра календаря, финансов и приветствий.
 */

var AIHubSmartIntent = (function () {
  'use strict';

  var INTENT = Object.freeze({
    CREATE_EVENT: 'CREATE_EVENT',
    MOVE_EVENT: 'MOVE_EVENT',
    DELETE_EVENT: 'DELETE_EVENT',
    UPDATE_EVENT: 'UPDATE_EVENT',
    REBUILD_SCHEDULE: 'REBUILD_SCHEDULE',
    APPLY_PLAN: 'APPLY_PLAN',
    CANCEL_PLAN: 'CANCEL_PLAN',
    VIEW_SCHEDULE: 'VIEW_SCHEDULE',
    FREE_TIME: 'FREE_TIME',
    DUPLICATES: 'DUPLICATES',
    CONFIRMATION: 'CONFIRMATION',
    FINANCE: 'FINANCE',
    STATISTICS: 'STATISTICS',
    GREETING: 'GREETING',
    CLARIFY: 'CLARIFY',
    UNKNOWN: 'UNKNOWN'
  });

  function normalize(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/колендар/gi, 'календар')
      .replace(/кридит/gi, 'кредит')
      .replace(/присутсв/gi, 'присутств')
      .replace(/[«»"!?;,]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function result(intent, text, extra) {
    return Object.assign({
      intent: intent,
      normalizedText: text,
      requiresAI: false,
      modifiesCalendar: false,
      requiresConfirmation: false,
      requiresClarification: false,
      route: 'local'
    }, extra || {});
  }

  function detect(rawText) {
    var text = normalize(rawText);
    if (!text) {
      return result(INTENT.UNKNOWN, text);
    }

    // 1. Отмена / применение плана проверяются в самом начале (даже при опечатках вроде "колендарь")
    if (/^(?:отмена|отмени изменения|отмени план|не применяй|не нужно|нет)$/.test(text)) {
      return result(INTENT.CANCEL_PLAN, text, { route: 'pending_plan' });
    }

    if (
      /^(?:(?:в )?(?:гугл |google )?календар[ьея]?\s+)?(?:примени|применяй|подтверди|сохрани)(?:\s+(?:изменения|план))?(?:\s+в\s+(?:гугл |google )?календар[ьея]?)?$/.test(text)
    ) {
      return result(INTENT.APPLY_PLAN, text, {
        requiresConfirmation: true,
        route: 'pending_plan'
      });
    }

    if (/^(?:да|подтверждаю|согласен|выполнить|подтвердить|ок|окей)$/.test(text)) {
      return result(INTENT.CONFIRMATION, text, { route: 'pending_plan' });
    }

    if (/(?:покажи|найди|проверь|какие)\s+дубликат|^дубликат/.test(text)) {
      return result(INTENT.DUPLICATES, text, { route: 'calendar_duplicates' });
    }

    var calendarContext =
      /календар|расписан|встреч|мероприяти|событи|задач|заняти|урок|вебинар|трениров|домашк|(?:^|\s)(?:дз|сон|сну)(?:\s|$)|клуб|биолог|хими|русск/.test(text);

    var timeContext =
      /сегодня|завтра|послезавтра|понедельник|вторник|сред(?:а|у|ы|ам|е)?|четверг|пятниц|суббот|воскресень|[0-2]?\d:[0-5]\d|\d{1,2}\.\d{1,2}/.test(text);

    var eventContext = calendarContext || timeContext;

    var creates =
      /(?:^|\s)(?:добавь|добавить|создай|создать|запиши|записать|запланируй|внеси|поставь|напомни)(?:\s|$)/.test(text);
    var moves =
      /(?:^|\s)(?:перенеси|сдвинь|переставь|перенести|переносим)(?:\s|$)/.test(text);
    var deletes =
      /(?:^|\s)(?:удали|удалить|убери|отмени|отменить)(?:\s|$)/.test(text);
    var updates =
      /(?:^|\s)(?:измени|изменить|поменяй|сократи|продли|исправь)(?:\s|$)/.test(text);
    var rebuilds =
      /переделай расписание|перестрой расписание|измени расписание|распланируй|перепланируй|перераспредели|подстрой расписание|оптимизируй расписание/.test(text);

    // Отрицание может ограничивать не только действие, но и дату или объект.
    var actionCount = [creates, moves, deletes, updates].filter(Boolean).length;
    var negation = /(?:^|\s)(?:не|нельзя)(?:\s|$)/.test(text) &&
      (actionCount > 0 || rebuilds || /добавляй|создавай|удаляй|убирай|перенос|меняй|трогай|отменяй|сдвигай|переставляй|продлевай/.test(text));
    if (eventContext && (negation || actionCount > 1)) {
      return result(INTENT.CLARIFY, text, {
        requiresClarification: true,
        hasConstraints: negation,
        route: 'calendar_planner'
      });
    }

    if (rebuilds) {
      return result(INTENT.REBUILD_SCHEDULE, text, {
        modifiesCalendar: true,
        requiresConfirmation: true,
        requiresClarification: true,
        hasConstraints: negation,
        route: 'calendar_planner'
      });
    }

    if (creates && eventContext) {
      return result(INTENT.CREATE_EVENT, text, {
        modifiesCalendar: true,
        requiresConfirmation: true,
        route: 'calendar_create'
      });
    }

    if (moves && eventContext) {
      return result(INTENT.MOVE_EVENT, text, {
        modifiesCalendar: true,
        requiresConfirmation: true,
        route: 'calendar_move'
      });
    }

    if (deletes && eventContext) {
      return result(INTENT.DELETE_EVENT, text, {
        modifiesCalendar: true,
        requiresConfirmation: true,
        route: 'calendar_delete'
      });
    }

    if (updates && eventContext) {
      return result(INTENT.UPDATE_EVENT, text, {
        modifiesCalendar: true,
        requiresConfirmation: true,
        route: 'calendar_update'
      });
    }

    // Приветствия — только короткие самостоятельные фразы (НЕ «привет помоги с домашкой»!)
    if (
      /^(привет|прив|приветик|здравствуй|здравствуйте|доброе утро|добрый день|добрый вечер|хай|ку|здарова|дарова|спасибо|спс|благодарю|пока|до свидания|до встречи|ты тут|ты здесь|ты на связи|как дела|hello|hi)$/.test(text)
    ) {
      return result(INTENT.GREETING, text, { route: 'local_conversation' });
    }

    // Финансы — только явные финансовые запросы, НЕ упоминание суммы внутри задачи
    if (
      /^(?:покажи |какой |мой )?(?:баланс|деньги|кредиты|расходы|лимиты|тарифы|прогноз)$/.test(text) ||
      /^(?:сколько кредитов осталось|сколько денег осталось|че по деньгам|что по деньгам|сколько потратил)$/.test(text)
    ) {
      return result(INTENT.FINANCE, text, { route: 'finance' });
    }

    if (/^(?:статистика|стата|покажи статистику|моя статистика)$/.test(text)) {
      return result(INTENT.STATISTICS, text, { route: 'stats' });
    }

    if (/^(?:когда я свободен|когда я свободна|свободное время|когда свободно|найди свободное время|какие есть окна)(?:\s+.*)?$/.test(text)) {
      return result(INTENT.FREE_TIME, text, { route: 'calendar_view' });
    }

    // Просмотр расписания — ТОЛЬКО когда выше не сработало ни одно изменение
    if (
      /^(?:покажи |скажи |выведи )?(?:мое )?(?:расписание|календарь|план на день)(?:\s+.*)?$/.test(text) ||
      /^(?:что у меня|что запланировано|что будет|какие занятия|что завтра|что сегодня)(?:\s+.*)?$/.test(text) ||
      /^(?:сегодня|завтра|послезавтра|неделя)$/.test(text)
    ) {
      return result(INTENT.VIEW_SCHEDULE, text, { route: 'calendar_view' });
    }

    return result(INTENT.UNKNOWN, text, {
      requiresAI: true,
      route: 'existing_router'
    });
  }

  return {
    INTENT: INTENT,
    normalize: normalize,
    detect: detect
  };
})();

// ====================================================================
// МОДУЛЬ: src/CalendarNaturalParser.gs
// ====================================================================

/**
 * AI Hub v2.1.0 — локальный разбор задач и расписаний без вызова LLM (0 токенов).
 *
 * Гарантии:
 * - Не назначает случайное время (например, 05:30–06:30).
 * - Сохраняет денежную сумму ("25 тысяч") именно в названии задачи.
 * - Корректно считает даты на переходах месяцев и лет в Asia/Krasnoyarsk.
 */

var AIHubCalendarNaturalParser = (function () {
  'use strict';

  var WEEKDAYS = [
    'воскресенье',
    'понедельник',
    'вторник',
    'среда',
    'четверг',
    'пятница',
    'суббота'
  ];

  var DAY_PATTERNS = [
    /воскресень/,
    /понедельник/,
    /вторник/,
    /(?:^|\s)сред(?:а|у|ы|ам|е)(?:\s|$)/,
    /четверг/,
    /пятниц/,
    /суббот/
  ];

  var TIMEZONE = 'Asia/Krasnoyarsk';

  function tz() {
    return (typeof AIHubConfig !== 'undefined' && AIHubConfig.timezone)
      ? AIHubConfig.timezone()
      : TIMEZONE;
  }

  function dateKey(date) {
    return Utilities.formatDate(date || new Date(), tz(), 'yyyy-MM-dd');
  }

  function addDays(key, count) {
    var d = new Date(key + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + Number(count || 0));
    return d.toISOString().slice(0, 10);
  }

  function parseDate(text, now) {
    var norm = AIHubSmartIntent.normalize(text);
    var today = dateKey(now || new Date());

    if (/послезавтра/.test(norm)) {
      return { date: addDays(today, 2), source: 'relative' };
    }
    if (/завтра/.test(norm)) {
      return { date: addDays(today, 1), source: 'relative' };
    }
    if (/сегодня/.test(norm)) {
      return { date: today, source: 'relative' };
    }

    var explicit = norm.match(/(?:^|\s)(\d{1,2})\.(\d{1,2})(?:\.(\d{4}))?(?:\s|$)/);
    if (explicit) {
      var year = explicit[3] || today.slice(0, 4);
      var key = year + '-' + explicit[2].padStart(2, '0') + '-' + explicit[1].padStart(2, '0');
      var parsed = new Date(key + 'T00:00:00Z');
      if (Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === key) {
        return { date: key, source: 'explicit' };
      }
      return { date: null, source: 'invalid' };
    }

    for (var i = 0; i < DAY_PATTERNS.length; i++) {
      if (DAY_PATTERNS[i].test(norm)) {
        var curDay = new Date(today + 'T00:00:00Z').getUTCDay();
        var offset = (i - curDay + 7) % 7;
        if (offset === 0) offset = 7;
        return { date: addDays(today, offset), weekday: WEEKDAYS[i], weekdayIndex: i, source: 'weekday' };
      }
    }

    return { date: null, source: 'missing' };
  }

  function parseTime(text) {
    var norm = AIHubSmartIntent.normalize(text);
    var match = norm.match(/(?:^|\s)(?:в\s+|с\s+)?([01]?\d|2[0-3]):([0-5]\d)(?=\s|$|[.,-])/);
    if (match) {
      return {
        hour: Number(match[1]),
        minute: Number(match[2]),
        formatted: String(match[1]).padStart(2, '0') + ':' + match[2]
      };
    }

    var hourOnly = norm.match(/(?:^|\s)в\s+([01]?\d|2[0-3])\s+(?:час|часа|часов)(?:\s|$)/);
    if (hourOnly) {
      return {
        hour: Number(hourOnly[1]),
        minute: 0,
        formatted: String(hourOnly[1]).padStart(2, '0') + ':00'
      };
    }

    return null;
  }

  function parseDuration(text) {
    var norm = AIHubSmartIntent.normalize(text);
    var hours = norm.match(/(?:^|\s)(?:на|по|длительностью)\s+(\d{1,2})\s*(?:часов|часа|час|ч)(?:\s|$)/);
    if (hours) {
      var hm = Number(hours[1]) * 60;
      if (hm >= 1 && hm <= 1440) return hm;
    }

    var minutes = norm.match(/(?:^|\s)(?:на|по|длительностью)\s+(\d{1,3})\s*(?:минуты|минут|минуту|мин)(?:\s|$)/);
    if (minutes) {
      var mv = Number(minutes[1]);
      if (mv >= 1 && mv <= 999) return mv;
    }

    if (/на полчаса/.test(norm)) return 30;
    if (/на полтора часа/.test(norm)) return 90;
    if (/на час(?:\s|$)/.test(norm)) return 60;
    return null;
  }

  function detectRecurrence(text) {
    var norm = AIHubSmartIntent.normalize(text);
    return /кажд|по понедельник|по вторник|по средам|по четверг|по пятниц|по суббот|по воскресень|всегда|все время|ежедневно|еженедельно/.test(norm);
  }

  function detectSubject(text) {
    var norm = AIHubSmartIntent.normalize(text);
    if (/биолог/.test(norm)) return 'Биология';
    if (/хими/.test(norm)) return 'Химия';
    if (/русск/.test(norm)) return 'Русский';
    return '';
  }

  function detectAttendance(text) {
    var norm = AIHubSmartIntent.normalize(text);
    if (/лично|очно|вживую/.test(norm)) return 'live';
    if (/онлайн|запись|в записи|вебинар/.test(norm)) return 'online';
    return '';
  }

  function extractTitle(rawText) {
    var title = String(rawText || '').trim();
    title = title.replace(/^(?:пожалуйста\s+)?(?:добавь|добавить|создай|создать|запиши|записать|запланируй|внеси|поставь|напомни)\s+/i, '');

    for (var i = 0; i < 4; i++) {
      title = title
        .replace(/^(?:на\s+)?(?:сегодня|завтра|послезавтра)\s+/i, '')
        .replace(/^(?:задачу|событие|напоминание)\s*[:—-]?\s*/i, '')
        .replace(/^(?:в\s+)?(?:гугл\s+|google\s+)?календар[ьея]\s+/i, '')
        .trim();
    }

    title = title
      .replace(/\s+в\s+(?:гугл\s+|google\s+)?календар[ьея]\s*$/i, '')
      .replace(/\s+(?:на\s+)?(?:завтра|сегодня|послезавтра)\s*$/i, '')
      .replace(/\s+в\s+(?:[01]?\d|2[0-3]):[0-5]\d\s*$/i, '')
      .replace(/\s+на\s+\d{1,3}\s*(?:минут[ыу]?|мин|часов|часа|час|ч)\s*$/i, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!title || title.length > 250) return null;
    return title.charAt(0).toUpperCase() + title.slice(1);
  }

  function parse(rawText, now) {
    var normalized = AIHubSmartIntent.normalize(rawText);
    var date = parseDate(normalized, now);
    var time = parseTime(normalized);
    var duration = parseDuration(normalized);
    var recurrence = detectRecurrence(normalized);
    var allDay = /весь день|на весь день/.test(normalized);
    var title = extractTitle(rawText);
    var subject = detectSubject(normalized);
    var attendance = detectAttendance(normalized);

    var missing = [];
    if (!title) missing.push('title');
    if (!date.date) missing.push('date');
    if (!time && !allDay) missing.push('time');
    if (time && !allDay && duration === null) missing.push('duration');
    if (recurrence) missing.push('recurrence_scope');

    return {
      title: title,
      date: date.date,
      dateSource: date.source,
      weekday: date.weekday || null,
      weekdayIndex: date.weekdayIndex !== undefined ? date.weekdayIndex : null,
      time: time,
      durationMinutes: duration,
      recurring: recurrence,
      allDay: allDay,
      subject: subject,
      attendance: attendance,
      timezone: tz(),
      missing: missing,
      requiresClarification: missing.length > 0,
      requiresConfirmation: true
    };
  }

  return {
    parse: parse,
    parseDate: parseDate,
    parseTime: parseTime,
    parseDuration: parseDuration,
    detectRecurrence: detectRecurrence,
    detectSubject: detectSubject,
    detectAttendance: detectAttendance,
    extractTitle: extractTitle,
    addDays: addDays
  };
})();

// ====================================================================
// МОДУЛЬ: src/SmartCalendarSelector.gs
// ====================================================================

/**
 * AI Hub v2.1.0 — автоматический выбор целевого календаря.
 *
 * Гарантии:
 * - НИКОГДА не выбирает calendars[0] как универсальный fallback!
 * - Личные задачи ("положить 25 тысяч на карту") → primary ("Личный").
 * - При неоднозначности или отсутствии календаря требует явный выбор пользователя.
 * - Поддерживает пользовательские правила из Script Properties (CALENDAR_RULES_JSON).
 */

var AIHubSmartCalendarSelector = (function () {
  'use strict';

  var DEFAULT_RULES = [
    {
      category: 'personal',
      patterns: [
        'на карту', 'деньг', 'рубл', 'банк', 'покупк', 'купить', 'магазин',
        'врач', 'поликлиник', 'стоматолог', 'оплатить', 'заплатить', 'закинуть',
        'положить', 'посылк', 'парикмахер', 'продукты', 'домой', 'паспорт'
      ],
      calendar: 'primary'
    },
    {
      category: 'biology',
      patterns: [
        'биолог', 'анатоми', 'генетик', 'ботаник', 'зоологи',
        'водоросл', 'папоротник', 'экологи', 'организм'
      ],
      calendar: 'Биология'
    },
    {
      category: 'chemistry',
      patterns: [
        'хими', 'окислен', 'восстановлен', 'овр', 'алкан', 'алкен',
        'кислот', 'щелоч', 'химическ'
      ],
      calendar: 'Химия'
    },
    {
      category: 'russian',
      patterns: [
        'русск', 'сочинен', 'орфограф', 'пунктуац', 'синтаксис', 'грамматик'
      ],
      calendar: 'Русский'
    },
    {
      category: 'school',
      patterns: [
        'школ', 'классный час', 'учеба', 'трениров', 'подготовка ко сну'
      ],
      calendar: 'Учёба'
    }
  ];

  function loadRules() {
    try {
      if (typeof AIHubConfig !== 'undefined') {
        var custom = AIHubConfig.getJson('CALENDAR_RULES_JSON', null);
        if (Array.isArray(custom) && custom.length) {
          return custom.concat(DEFAULT_RULES);
        }
      }
    } catch (ignored) {}
    return DEFAULT_RULES;
  }

  function displayLabel(calendar) {
    if (!calendar) return 'Не выбран';
    if (calendar.primary === true || calendar === 'primary') return 'Личный';
    var name = String(calendar.name || calendar);
    if (/@/.test(name)) return 'Личный';
    return name;
  }

  function detect(title) {
    var text = AIHubSmartIntent.normalize(title);
    var rules = loadRules();
    var matches = [];

    rules.forEach(function (rule) {
      if (!rule || !Array.isArray(rule.patterns)) return;
      var hit = rule.patterns.some(function (pat) {
        return text.indexOf(AIHubSmartIntent.normalize(pat)) >= 0;
      });
      if (hit && !matches.some(function (m) { return m.calendar === rule.calendar; })) {
        matches.push(rule);
      }
    });

    if (matches.length === 0) {
      return {
        calendar: 'primary',
        category: 'personal',
        confidence: 'default',
        requiresSelection: false
      };
    }

    if (matches.length > 1) {
      return {
        calendar: null,
        category: 'ambiguous',
        confidence: 'ambiguous',
        requiresSelection: true,
        candidates: matches.map(function (r) { return r.calendar; })
      };
    }

    return {
      calendar: matches[0].calendar,
      category: matches[0].category,
      confidence: 'rule',
      requiresSelection: false
    };
  }

  function resolve(title, allowedCalendars) {
    var result = detect(title);
    if (result.requiresSelection) {
      return result;
    }

    var calendars = Array.isArray(allowedCalendars) ? allowedCalendars : [];
    var writable = calendars.filter(function (cal) {
      return cal && cal.enabled !== false && cal.canWrite !== false;
    });

    var matching = writable.filter(function (cal) {
      if (result.calendar === 'primary') {
        return cal.primary === true || /@/.test(String(cal.name || ''));
      }
      return AIHubSmartIntent.normalize(cal.name) === AIHubSmartIntent.normalize(result.calendar);
    });

    if (matching.length !== 1) {
      return {
        calendar: null,
        calendarId: null,
        category: result.category,
        requiresSelection: true,
        reason: 'CALENDAR_NOT_UNIQUE_OR_UNAVAILABLE',
        candidates: writable.map(function (c) {
          return { id: c.id, name: displayLabel(c) };
        })
      };
    }

    return {
      calendar: displayLabel(matching[0]),
      rawName: matching[0].name,
      calendarId: matching[0].id,
      category: result.category,
      confidence: result.confidence,
      requiresSelection: false
    };
  }

  return {
    DEFAULT_RULES: DEFAULT_RULES,
    displayLabel: displayLabel,
    detect: detect,
    resolve: resolve
  };
})();

// ====================================================================
// МОДУЛЬ: src/CalendarCleanup.gs
// ====================================================================

/**
 * AI Hub v2.1.0 — визуальное объединение строго совпадающих дубликатов
 * и точная проверка конфликтов расписания.
 *
 * Гарантии:
 * - НИКОГДА не удаляет оригинальные события из Google Calendar.
 * - НЕ объединяет разные мероприятия, совпадающие только по времени (это конфликт, не дубликат!).
 * - Сохраняет eventId, calendarId, etag, recurringEventId и originalStartTime каждого оригинала.
 */

var AIHubCalendarCleanup = (function () {
  'use strict';

  function normalizeTitle(title) {
    return String(title || '')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function timestamp(value) {
    if (value instanceof Date) return value.getTime();
    if (typeof value === 'number') return value;
    if (!value) return NaN;
    return new Date(value).getTime();
  }

  function makeKey(event) {
    var title = normalizeTitle(event.title);
    var start = timestamp(event.start);
    var end = timestamp(event.end);
    if (!title || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
      return null;
    }
    return JSON.stringify([
      title,
      start,
      end,
      Boolean(event.allDay),
      String(event.location || '').trim().toLowerCase()
    ]);
  }

  function groupForDisplay(events) {
    var groups = Object.create(null);
    var result = [];

    (events || []).forEach(function (event) {
      var key = makeKey(event);
      var sourceMeta = {
        eventId: event.id || event.eventId || '',
        calendarId: event.calendarId || '',
        calendarName: event.calendarName || '',
        etag: event.etag || '',
        recurringEventId: event.recurringEventId || '',
        originalStartTime: event.originalStartTime || null
      };

      if (!key) {
        result.push(Object.assign({}, event, {
          sources: [sourceMeta],
          duplicateCount: 0
        }));
        return;
      }

      if (!groups[key]) {
        groups[key] = Object.assign({}, event, {
          sources: [sourceMeta],
          duplicateCount: 0,
          protected: Boolean(event.protected)
        });
        result.push(groups[key]);
        return;
      }

      groups[key].sources.push(sourceMeta);
      groups[key].duplicateCount += 1;
      groups[key].protected = groups[key].protected || Boolean(event.protected);
    });

    return result.sort(function (a, b) {
      return timestamp(a.start) - timestamp(b.start);
    });
  }

  function overlaps(first, second) {
    var a = timestamp(first.start);
    var b = timestamp(first.end);
    var c = timestamp(second.start);
    var d = timestamp(second.end);
    if (![a, b, c, d].every(Number.isFinite) || b <= a || d <= c) {
      throw new Error('INVALID_CALENDAR_INTERVAL');
    }
    return a < d && b > c;
  }

  function overlapMinutes(first, second) {
    if (!overlaps(first, second)) return 0;
    var start = Math.max(timestamp(first.start), timestamp(second.start));
    var end = Math.min(timestamp(first.end), timestamp(second.end));
    return Math.ceil((end - start) / 60000);
  }

  function findConflicts(events) {
    var list = groupForDisplay((events || []).filter(function (event) {
      return event.cancelled !== true && event.transparency !== 'transparent' && !event.allDay;
    }));

    var conflicts = [];
    for (var i = 0; i < list.length; i++) {
      for (var j = i + 1; j < list.length; j++) {
        if (!overlaps(list[i], list[j])) continue;
        conflicts.push({
          first: list[i],
          second: list[j],
          overlapMinutes: overlapMinutes(list[i], list[j]),
          protectedConflict: Boolean(list[i].protected) || Boolean(list[j].protected)
        });
      }
    }
    return conflicts;
  }

  function checkCandidate(candidate, events) {
    var grouped = groupForDisplay((events || []).filter(function (event) {
      return event.cancelled !== true && event.transparency !== 'transparent' && !event.allDay;
    }));
    return grouped.filter(function (event) {
      if (candidate.eventId && candidate.calendarId &&
          event.sources.some(function (s) {
            return s.eventId === candidate.eventId && s.calendarId === candidate.calendarId;
          })) {
        return false;
      }
      return overlaps(candidate, event);
    }).map(function (event) {
      return {
        event: event,
        minutes: overlapMinutes(candidate, event),
        protected: Boolean(event.protected)
      };
    });
  }

  return {
    normalizeTitle: normalizeTitle,
    groupForDisplay: groupForDisplay,
    findConflicts: findConflicts,
    checkCandidate: checkCandidate,
    overlaps: overlaps,
    overlapMinutes: overlapMinutes
  };
})();

// ====================================================================
// МОДУЛЬ: src/LocalConversation.gs
// ====================================================================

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

// ====================================================================
// МОДУЛЬ: src/ConversationState.gs
// ====================================================================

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

// ====================================================================
// МОДУЛЬ: src/Calendar.gs
// ====================================================================

/**
 * AI Hub — модуль работы с Google Calendar (CalendarApp + опционально Calendar API v3).
 *
 * Гарантии безопасности:
 * - По умолчанию календарь работает только для чтения (CALENDAR_WRITE = false).
 * - Точная арифметика дат в часовом поясе Asia/Krasnoyarsk (переходы месяцев и лет).
 * - Защита тренировок и подготовки ко сну от случайного изменения.
 * - Проверка пересечений по ВСЕМ выбранным календарям.
 * - Проверка дубликатов при создании.
 * - Изменение отдельного экземпляра повторяющегося события через Calendar API v3
 *   с проверкой etag (если Advanced Service подключён).
 */

const AIHubCalendar = {
  /**
   * Возвращает смещение часового пояса в минутах (например, Asia/Krasnoyarsk -> +420).
   */
  tzOffsetMinutes(date, tz) {
    const zone = tz || AIHubConfig.timezone();
    const raw = Utilities.formatDate(date || new Date(), zone, "Z"); // например "+0700"
    const m = String(raw).match(/^([+-])(\d{2})(\d{2})$/);
    if (!m) return 0;
    const sign = m[1] === "-" ? -1 : 1;
    return sign * (Number(m[2]) * 60 + Number(m[3]));
  },

  /**
   * Возвращает строковую дату YYYY-MM-DD в заданном часовом поясе.
   */
  dateKey(date, tz) {
    return Utilities.formatDate(date || new Date(), tz || AIHubConfig.timezone(), "yyyy-MM-dd");
  },

  /**
   * Строит Date для конкретной локальной даты/времени в целевом часовом поясе.
   * Корректно работает при переходах между месяцами и годами независимо от TZ хоста.
   */
  zonedDate(ymd, hh, mm, tz) {
    const parts = String(ymd).split("-").map(Number);
    if (parts.length !== 3 || parts.some(n => !Number.isFinite(n))) {
      throw new Error("CALENDAR_INVALID_DATE");
    }
    const utcGuess = Date.UTC(parts[0], parts[1] - 1, parts[2], Number(hh) || 0, Number(mm) || 0, 0, 0);
    const zone = tz || AIHubConfig.timezone();
    let offsetMin = this.tzOffsetMinutes(new Date(utcGuess), zone);
    let ts = utcGuess - offsetMin * 60000;
    // Второй проход для точности на границах DST (для Красноярска смещение стабильно UTC+7)
    const offsetMin2 = this.tzOffsetMinutes(new Date(ts), zone);
    if (offsetMin2 !== offsetMin) {
      ts = utcGuess - offsetMin2 * 60000;
    }
    return new Date(ts);
  },

  addDaysToYmd(ymd, offset) {
    const parts = String(ymd).split("-").map(Number);
    const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + Number(offset || 0)));
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    const day = String(d.getUTCDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  },

  dayStart(offsetOrYmd, now) {
    const tz = AIHubConfig.timezone();
    const ymd = typeof offsetOrYmd === "string" && /^\d{4}-\d{2}-\d{2}$/.test(offsetOrYmd)
      ? offsetOrYmd
      : this.addDaysToYmd(this.dateKey(now || new Date(), tz), Number(offsetOrYmd) || 0);
    return this.zonedDate(ymd, 0, 0, tz);
  },

  dayRange(offsetOrYmd, now) {
    const tz = AIHubConfig.timezone();
    const ymd = typeof offsetOrYmd === "string" && /^\d{4}-\d{2}-\d{2}$/.test(offsetOrYmd)
      ? offsetOrYmd
      : this.addDaysToYmd(this.dateKey(now || new Date(), tz), Number(offsetOrYmd) || 0);
    return {
      ymd: ymd,
      start: this.zonedDate(ymd, 0, 0, tz),
      end: this.zonedDate(this.addDaysToYmd(ymd, 1), 0, 0, tz)
    };
  },

  fmt(date, pattern) {
    return Utilities.formatDate(date, AIHubConfig.timezone(), pattern || "HH:mm");
  },

  icon(name) {
    return AIHUB_APP.CALENDAR_ICONS[name] || "📌";
  },

  isProtectedTitle(title) {
    const norm = AIHubSecurity.normalize(title);
    const keywords = AIHubConfig.protectedKeywords();
    return keywords.some(kw => norm.indexOf(AIHubSecurity.normalize(kw)) >= 0);
  },

  hasAdvancedApi() {
    return Boolean(typeof Calendar !== "undefined" && Calendar && Calendar.Events);
  },

  listAvailableCalendars() {
    const available = CalendarApp.getAllCalendars();
    const selectedIds = this.selectedCalendars().map(c => c.id);
    return available.map(cal => ({
      id: cal.getId(),
      name: cal.getName(),
      primary: typeof cal.isMyPrimaryCalendar === "function" ? cal.isMyPrimaryCalendar() : false,
      selected: selectedIds.indexOf(cal.getId()) >= 0,
      recommended: AIHUB_APP.DEFAULT_CALENDARS
        .some(n => AIHubSecurity.normalize(n) === AIHubSecurity.normalize(cal.getName()))
    }));
  },

  selectedCalendars() {
    const list = AIHubConfig.getJson("CALENDARS", []);
    return Array.isArray(list) ? list : [];
  },

  saveSelectedCalendarsByIds(ids) {
    const wanted = Array.isArray(ids) ? ids.map(String) : [];
    const available = CalendarApp.getAllCalendars();
    const chosen = available
      .filter(cal => wanted.indexOf(cal.getId()) >= 0)
      .map(cal => ({ id: cal.getId(), name: cal.getName() }));
    AIHubConfig.setJson("CALENDARS", chosen);
    return chosen;
  },

  autoConnectDefaults() {
    const available = CalendarApp.getAllCalendars();
    const selected = [];
    const report = [];

    AIHUB_APP.DEFAULT_CALENDARS.forEach(name => {
      const found = available.filter(cal =>
        AIHubSecurity.normalize(cal.getName()) === AIHubSecurity.normalize(name)
      );
      if (found.length === 1) {
        selected.push({ id: found[0].getId(), name: found[0].getName() });
        report.push({ name: name, status: "found" });
      } else if (found.length > 1) {
        report.push({ name: name, status: "ambiguous", count: found.length });
      } else {
        report.push({ name: name, status: "missing" });
      }
    });

    if (selected.length) {
      AIHubConfig.setJson("CALENDARS", selected);
    }
    return { selected: selected, report: report };
  },

  displayName(name, isPrimary) {
    if (isPrimary === true || /@/.test(String(name || ""))) return "Личный";
    return String(name || "Личный");
  },

  writableCalendarsMetadata() {
    const selected = this.selectedCalendars();
    let available = [];
    try {
      available = CalendarApp.getAllCalendars();
    } catch (ignored) {
      available = [];
    }
    return selected.map(item => {
      const cal = available.find(c => c.getId() === item.id) || null;
      const isPrimary = Boolean(
        item.primary === true ||
        (cal && typeof cal.isMyPrimaryCalendar === "function" && cal.isMyPrimaryCalendar()) ||
        /@/.test(String(item.name || ""))
      );
      return {
        id: item.id,
        name: item.name,
        displayName: this.displayName(item.name, isPrimary),
        primary: isPrimary,
        enabled: true,
        canWrite: Boolean(cal ? (typeof cal.isOwnedByMe === "function" ? cal.isOwnedByMe() : true) : true)
      };
    });
  },

  resolveCalendar(nameOrId) {
    const list = this.selectedCalendars();
    if (!list.length) return null;
    if (!nameOrId) return null; // НИКОГДА не возвращаем list[0] вслепую!
    const norm = AIHubSecurity.normalize(nameOrId);
    if (norm === "primary" || norm === "личный" || norm === "основной") {
      const meta = this.writableCalendarsMetadata();
      const prim = meta.find(c => c.primary);
      return prim ? { id: prim.id, name: prim.displayName } : null;
    }
    const byId = list.find(c => c.id === nameOrId);
    if (byId) return byId;
    const exact = list.find(c => AIHubSecurity.normalize(c.name) === norm);
    if (exact) return exact;
    return list.find(c => AIHubSecurity.normalize(c.name).indexOf(norm) >= 0) || null;
  },

  eventsBetween(start, end) {
    const list = this.selectedCalendars();
    if (!list.length) {
      throw new Error("CALENDAR_NOT_CONNECTED");
    }

    const result = [];
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const cal = CalendarApp.getCalendarById(item.id);
      if (!cal) {
        throw new Error("CALENDAR_ACCESS_DENIED");
      }
      const events = cal.getEvents(start, end);
      for (let j = 0; j < events.length; j++) {
        const e = events[j];
        result.push({
          event: e,
          calendarId: item.id,
          calendarName: item.name,
          id: e.getId(),
          title: e.getTitle(),
          start: e.getStartTime(),
          end: e.getEndTime(),
          allDay: e.isAllDayEvent(),
          recurring: e.isRecurringEvent(),
          guestsCount: e.getGuestList().length,
          location: e.getLocation() || "",
          updated: e.getLastUpdated().getTime()
        });
      }
    }

    result.sort((a, b) => a.start.getTime() - b.start.getTime());
    return result;
  },

  eventsForDay(offsetOrYmd, now) {
    const range = this.dayRange(offsetOrYmd, now);
    return { range: range, events: this.eventsBetween(range.start, range.end) };
  },

  findConflicts(start, end, exclude) {
    return this.eventsBetween(start, end).filter(item => {
      if (item.allDay) return false;
      if (exclude) {
        const same = item.calendarId === exclude.calendarId &&
          item.id === exclude.eventId &&
          Math.abs(item.start.getTime() - exclude.startMs) < 1000;
        if (same) return false;
      }
      return item.start.getTime() < end.getTime() && item.end.getTime() > start.getTime();
    });
  },

  findDuplicate(calendarId, title, start, end) {
    const normTitle = AIHubSecurity.normalize(title);
    return this.eventsBetween(start, end).find(item =>
      item.calendarId === calendarId &&
      AIHubSecurity.normalize(item.title) === normTitle &&
      Math.abs(item.start.getTime() - start.getTime()) < 60000 &&
      Math.abs(item.end.getTime() - end.getTime()) < 60000
    ) || null;
  },

  /**
   * Поиск конкретного экземпляра события через Calendar API v3 (для recurring-событий).
   */
  findApiEventInstance(calendarId, baseEventId, startMs, endMs) {
    if (!this.hasAdvancedApi()) return null;
    const cleanId = String(baseEventId || "").replace(/@google\.com$/i, "");
    const timeMin = new Date(startMs - 120000).toISOString();
    const timeMax = new Date(endMs + 120000).toISOString();

    const resp = Calendar.Events.list(calendarId, {
      timeMin: timeMin,
      timeMax: timeMax,
      singleEvents: true
    });
    const items = (resp && resp.items) || [];
    return items.find(ev => {
      const evStart = ev.start && (ev.start.dateTime || ev.start.date);
      const evMs = evStart ? new Date(evStart).getTime() : 0;
      const matchesId = ev.id === cleanId ||
        ev.recurringEventId === cleanId ||
        String(ev.id || "").indexOf(cleanId + "_") === 0 ||
        ev.iCalUID === baseEventId;
      return matchesId && Math.abs(evMs - startMs) < 120000;
    }) || null;
  },

  snapshotItem(item) {
    let apiEventId = "";
    let etag = "";
    let recurringEventId = "";
    if (this.hasAdvancedApi() && item.recurring) {
      try {
        const apiEv = this.findApiEventInstance(
          item.calendarId,
          item.id,
          item.start.getTime(),
          item.end.getTime()
        );
        if (apiEv) {
          apiEventId = apiEv.id || "";
          etag = apiEv.etag || "";
          recurringEventId = apiEv.recurringEventId || "";
        }
      } catch (e) {
        // Если Advanced API недоступен, обработка повторения будет безопасно отклонена
      }
    }
    return {
      eventId: item.id,
      calendarId: item.calendarId,
      calendarName: item.calendarName,
      title: item.title,
      startMs: item.start.getTime(),
      endMs: item.end.getTime(),
      updated: item.updated,
      recurring: item.recurring,
      guestsCount: item.guestsCount,
      allDay: item.allDay,
      protected: this.isProtectedTitle(item.title),
      apiEventId: apiEventId,
      etag: etag,
      recurringEventId: recurringEventId
    };
  },

  formatDaySchedule(offsetOrYmd, now) {
    const data = this.eventsForDay(offsetOrYmd, now);
    const label = this.fmt(data.range.start, "dd.MM.yyyy");
    let out = "📅 Расписание на " + label + "\n\n";
    if (!data.events.length) {
      return out + "🎉 Мероприятий нет.\n\n⚡ Использовано 0 токенов.";
    }
    const items = (typeof AIHubCalendarCleanup !== "undefined")
      ? AIHubCalendarCleanup.groupForDisplay(data.events.map(e => Object.assign({}, e, { protected: this.isProtectedTitle(e.title) })))
      : data.events;
    let dupTotal = 0;
    items.forEach((item, idx) => {
      const timeStr = item.allDay ? "Весь день" : (this.fmt(item.start) + "–" + this.fmt(item.end));
      const lockMark = this.isProtectedTitle(item.title) ? " 🛡" : "";
      const repMark = (item.recurring || item.duplicateCount > 0) ? " 🔁" : "";
      const calLabel = item.duplicateCount > 0
        ? item.sources.map(s => this.displayName(s.calendarName)).filter((v, i, a) => a.indexOf(v) === i).join(" + ")
        : this.displayName(item.calendarName);
      dupTotal += Number(item.duplicateCount || 0);
      out += (idx + 1) + ". " + this.icon(item.calendarName) + " " +
        item.title + lockMark + repMark + "\n";
      out += "   🕐 " + timeStr + " · 📂 " + calLabel + "\n";
      if (item.location) {
        out += "   📍 " + item.location + "\n";
      }
    });
    if (dupTotal > 0) {
      out += "\nℹ️ Визуально объединено дубликатов: " + dupTotal + " (оригиналы не удалялись; подробности: /duplicates).";
    }
    out += "\n⚡ Использовано 0 токенов.";
    return out;
  },

  formatDuplicates(now) {
    if (!this.selectedCalendars().length) {
      return "🔁 Поиск дубликатов\n\nКалендари ещё не подключены.";
    }
    const cur = now || new Date();
    const end = new Date(cur.getTime() + 7 * 86400000);
    const all = this.eventsBetween(cur, end).map(e => Object.assign({}, e, { protected: this.isProtectedTitle(e.title) }));
    const grouped = AIHubCalendarCleanup.groupForDisplay(all).filter(g => g.duplicateCount > 0);
    let out = "🔁 Дублирующиеся события (7 дней)\n\n";
    if (!grouped.length) {
      return out + "✅ Строгих дубликатов не найдено.\n\n⚡ Использовано 0 токенов.";
    }
    grouped.slice(0, 12).forEach((g, idx) => {
      const timeStr = g.allDay ? "Весь день" : (this.fmt(g.start, "dd.MM HH:mm") + "–" + this.fmt(g.end));
      const srcList = g.sources.map(s => this.displayName(s.calendarName)).join(", ");
      out += (idx + 1) + ". " + g.title + " (" + timeStr + ")\n   Источники: " + srcList + "\n";
    });
    out += "\n⚠️ Оригинальные события в Google Calendar НЕ удаляются автоматически.\n⚡ Использовано 0 токенов.";
    return out;
  },

  formatAudit(now) {
    if (!this.selectedCalendars().length) {
      return "🧭 Аудит календаря\n\nКалендари ещё не подключены.";
    }
    const cur = now || new Date();
    const end = new Date(cur.getTime() + 7 * 86400000);
    const all = this.eventsBetween(cur, end).map(e => Object.assign({}, e, { protected: this.isProtectedTitle(e.title) }));
    const grouped = AIHubCalendarCleanup.groupForDisplay(all);
    const dups = grouped.filter(g => g.duplicateCount > 0).length;
    const conflicts = AIHubCalendarCleanup.findConflicts(all);
    const protectedCount = grouped.filter(g => g.protected).length;
    return [
      "🧭 Аудит календаря (ближайшие 7 дней)",
      "",
      "• Всего записей (с дублями): " + all.length,
      "• Уникальных событий: " + grouped.length,
      "• Групп дубликатов: " + dups,
      "• Пересечений (конфликтов): " + conflicts.length,
      "• Защищённых событий (🛡): " + protectedCount,
      "• Режим записи: " + (AIHubConfig.calendarWriteEnabled() ? "включён (с подтверждением)" : "только чтение"),
      "",
      "Подробности: /duplicates · /conflicts",
      "⚡ Использовано 0 токенов."
    ].join("\n");
  },

  formatWeekSchedule(now) {
    let out = "📆 Ближайшие 7 дней\n\n";
    for (let i = 0; i < 7; i++) {
      const d = this.eventsForDay(i, now);
      out += "━━ " + this.fmt(d.range.start, "dd.MM.yyyy") + " ━━\n";
      if (!d.events.length) {
        out += "Свободно\n\n";
        continue;
      }
      d.events.forEach((item, idx) => {
        const timeStr = item.allDay ? "Весь день" : (this.fmt(item.start) + "–" + this.fmt(item.end));
        out += (idx + 1) + ". " + this.icon(item.calendarName) + " " +
          timeStr + " — " + item.title + "\n";
      });
      out += "\n";
    }
    out += "⚡ Использовано 0 токенов.";
    return out;
  },

  formatNextEvent(now) {
    const cur = now || new Date();
    const end = new Date(cur.getTime() + 7 * 86400000);
    const next = this.eventsBetween(cur, end).find(e => e.end.getTime() > cur.getTime());
    if (!next) return "⏭ В ближайшие 7 дней мероприятий не найдено.";
    const timeStr = next.allDay ? "Весь день" : (this.fmt(next.start) + "–" + this.fmt(next.end));
    return "⏭ Следующее мероприятие\n\n" +
      this.icon(next.calendarName) + " " + next.title + "\n" +
      "📅 " + this.fmt(next.start, "dd.MM.yyyy") + " · 🕐 " + timeStr + "\n" +
      "📂 " + next.calendarName;
  },

  computeFreeSlots(offsetOrYmd, minMinutes, now) {
    const minMs = Math.max(15, Number(minMinutes) || 30) * 60000;
    const data = this.eventsForDay(offsetOrYmd, now);
    const tz = AIHubConfig.timezone();
    const winStart = this.zonedDate(data.range.ymd, 8, 0, tz);
    const winEnd = this.zonedDate(data.range.ymd, 23, 0, tz);

    const busy = data.events
      .filter(e => !e.allDay)
      .map(e => ({ s: Math.max(winStart.getTime(), e.start.getTime()), e: Math.min(winEnd.getTime(), e.end.getTime()) }))
      .filter(b => b.e > b.s)
      .sort((a, b) => a.s - b.s);

    const merged = [];
    busy.forEach(b => {
      if (!merged.length || b.s > merged[merged.length - 1].e) {
        merged.push({ s: b.s, e: b.e });
      } else {
        merged[merged.length - 1].e = Math.max(merged[merged.length - 1].e, b.e);
      }
    });

    const free = [];
    let cursor = winStart.getTime();
    merged.forEach(b => {
      if (b.s - cursor >= minMs) {
        free.push({ start: new Date(cursor), end: new Date(b.s) });
      }
      cursor = Math.max(cursor, b.e);
    });
    if (winEnd.getTime() - cursor >= minMs) {
      free.push({ start: new Date(cursor), end: winEnd });
    }
    return { ymd: data.range.ymd, slots: free };
  },

  formatFreeSlots(offsetOrYmd, now) {
    const res = this.computeFreeSlots(offsetOrYmd, 30, now);
    let out = "🕒 Свободные окна на " + res.ymd.split("-").reverse().join(".") + " (08:00–23:00)\n\n";
    if (!res.slots.length) return out + "Свободных окон от 30 минут нет.";
    res.slots.forEach(s => {
      const mins = Math.round((s.end.getTime() - s.start.getTime()) / 60000);
      out += "• " + this.fmt(s.start) + "–" + this.fmt(s.end) + " (" + mins + " мин)\n";
    });
    return out;
  },

  formatWorkload(now) {
    let out = "📊 Загруженность на ближайшие 7 дней\n\n";
    let totalHours = 0;
    for (let i = 0; i < 7; i++) {
      const d = this.eventsForDay(i, now);
      let mins = 0;
      d.events.forEach(e => {
        if (!e.allDay) {
          mins += Math.max(0, Math.round((e.end.getTime() - e.start.getTime()) / 60000));
        }
      });
      const hours = mins / 60;
      totalHours += hours;
      const barCount = Math.min(8, Math.round(hours / 1.5));
      const bar = "█".repeat(barCount) + "░".repeat(8 - barCount);
      out += this.fmt(d.range.start, "dd.MM") + "  " + bar + "  " + hours.toFixed(1) + " ч (" + d.events.length + ")\n";
    }
    out += "\nИтого за неделю: " + totalHours.toFixed(1) + " ч.";
    return out;
  },

  /**
   * Поиск домашних заданий, тестов и контрольных на ближайшие 7 дней (0 токенов).
   */
  formatHomework(now) {
    if (!this.selectedCalendars().length) {
      return "📚 Домашние задания и проверки\n\n⚠️ Календари ещё не подключены. Выберите календари в панели управления.";
    }
    const kw = /(домашк|дз\b|hw\b|тест|контрольн|зачет|зачёт|проверочн|сочинен|эссе|вариант)/i;
    const cur = now || new Date();
    const end = new Date(cur.getTime() + 7 * 86400000);
    const items = this.eventsBetween(cur, end).filter(e => kw.test(String(e.title || "")));
    let out = "📚 Домашние задания и проверки (7 дней)\n\n";
    if (!items.length) {
      return out + "На ближайшие 7 дней помеченных заданий не найдено.\n\n⚡ Использовано 0 токенов.";
    }
    items.forEach((item, idx) => {
      const timeStr = item.allDay ? "Весь день" : (this.fmt(item.start) + "–" + this.fmt(item.end));
      out += (idx + 1) + ". " + this.icon(item.calendarName) + " " + item.title + "\n" +
        "   📅 " + this.fmt(item.start, "dd.MM") + " · 🕐 " + timeStr + " · 📂 " + item.calendarName + "\n";
    });
    out += "\n⚡ Использовано 0 токенов.";
    return out;
  },

  /**
   * Поиск пересечений (конфликтов) событий по всем выбранным календарям на 7 дней (0 токенов).
   */
  formatConflicts(now) {
    if (!this.selectedCalendars().length) {
      return "⚠️ Проверка пересечений\n\nКалендари ещё не подключены. Выберите календари в панели управления.";
    }
    const conflicts = [];
    for (let i = 0; i < 7; i++) {
      const d = this.eventsForDay(i, now);
      const timed = d.events
        .filter(e => !e.allDay && e.end.getTime() > e.start.getTime())
        .sort((a, b) => a.start.getTime() - b.start.getTime());
      for (let a = 0; a < timed.length; a++) {
        for (let b = a + 1; b < timed.length; b++) {
          if (timed[b].start.getTime() < timed[a].end.getTime()) {
            conflicts.push({
              date: this.fmt(d.range.start, "dd.MM.yyyy"),
              first: timed[a],
              second: timed[b]
            });
          } else {
            break;
          }
        }
      }
    }
    let out = "⚠️ Проверка пересечений (7 дней)\n\n";
    if (!conflicts.length) {
      return out + "✅ Пересечений между выбранными календарями не найдено.\n\n⚡ Использовано 0 токенов.";
    }
    conflicts.slice(0, 12).forEach((c, idx) => {
      out += (idx + 1) + ". " + c.date + "\n" +
        "   • " + this.fmt(c.first.start) + "–" + this.fmt(c.first.end) + " " + c.first.title + " (" + c.first.calendarName + ")\n" +
        "   • " + this.fmt(c.second.start) + "–" + this.fmt(c.second.end) + " " + c.second.title + " (" + c.second.calendarName + ")\n";
    });
    if (conflicts.length > 12) {
      out += "\n… и ещё " + (conflicts.length - 12) + " пересечений.";
    }
    out += "\n\n⚡ Использовано 0 токенов.";
    return out;
  }
};

// ====================================================================
// МОДУЛЬ: src/CalendarPlanner.gs
// ====================================================================

/**
 * AI Hub — безопасный планировщик изменений календаря (struct JSON -> валидация -> предпросмотр -> подтверждение -> выполнение).
 *
 * Гарантии:
 * - Никакого eval / автоматического исполнения предложений модели.
 * - Все операции проверяются строгой схемой.
 * - Защита тренировок и подготовки ко сну (overrideProtected = true требуется явно).
 * - Отдельное подтверждение для удаления и изменения всей серии повторений.
 * - Оптимистичная проверка актуальности события (updated / etag) перед записью.
 * - Сохранение снимков для отмены (undo) последних переносов.
 */

const AIHubCalendarPlanner = {
  PENDING_KEY: "PENDING_CAL_PLAN",
  UNDO_KEY: "LAST_CAL_UNDO",
  CHOICE_KEY: "PENDING_CAL_CHOICE",

  parseNaturalDay(token, now) {
    const s = AIHubSecurity.normalize(token);
    const todayYmd = AIHubCalendar.dateKey(now || new Date());
    if (!s) return todayYmd;
    if (/^(?:сегодня|завтра|послезавтра|\d{1,2}\.\d{1,2}(?:\.\d{4})?)$/.test(s)) {
      return AIHubCalendarNaturalParser.parseDate(s, now).date;
    }

    // YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

    // Смещение в днях (0..30)
    if (/^\d{1,2}$/.test(s)) {
      const n = Number(s);
      if (n >= 0 && n <= 60) return AIHubCalendar.addDaysToYmd(todayYmd, n);
    }

    // Дни недели (ближайший)
    const weekdays = {
      "воскресень": 0, "вс": 0,
      "понедельник": 1, "пн": 1,
      "вторник": 2, "вт": 2,
      "сред": 3, "ср": 3,
      "четверг": 4, "чт": 4,
      "пятниц": 5, "пт": 5,
      "суббот": 6, "сб": 6
    };
    const matchedWd = Object.keys(weekdays).find(k => s.indexOf(k) === 0);
    if (matchedWd) {
      const targetWd = weekdays[matchedWd];
      const curStart = AIHubCalendar.dayStart(todayYmd, now);
      const curWd = Number(AIHubCalendar.fmt(curStart, "u")) % 7; // 1..7 (Пн..Вс) -> 0..6 (Вс..Сб)
      let diff = (targetWd - curWd + 7) % 7;
      if (diff === 0) diff = 7;
      return AIHubCalendar.addDaysToYmd(todayYmd, diff);
    }

    return null;
  },

  isValidTime(str) {
    return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(String(str || "").trim());
  },

  /**
   * Валидирует структурированный JSON-план от пользователя или языковой модели.
   */
  validatePlanSchema(rawPlan) {
    if (!rawPlan || typeof rawPlan !== "object" || !Array.isArray(rawPlan.actions)) {
      return { ok: false, error: "План действий должен содержать массив actions." };
    }
    const allowedActions = ["move", "create", "update", "delete", "list"];
    const actions = [];
    for (let i = 0; i < rawPlan.actions.length && i < 10; i++) {
      const a = rawPlan.actions[i];
      if (!a || typeof a !== "object") continue;
      const type = String(a.action || "").toLowerCase();
      if (allowedActions.indexOf(type) < 0) continue;

      const clean = {
        action: type,
        calendar: a.calendar ? String(a.calendar).slice(0, 64) : "",
        query: a.query ? String(a.query).slice(0, 120) : "",
        index: Number.isInteger(Number(a.index)) && Number(a.index) > 0 ? Number(a.index) : null,
        sourceDate: a.sourceDate ? String(a.sourceDate).slice(0, 10) : "",
        targetDate: a.targetDate ? String(a.targetDate).slice(0, 10) : "",
        startTime: a.startTime ? String(a.startTime).trim() : "",
        endTime: a.endTime ? String(a.endTime).trim() : "",
        durationMinutes: Number.isFinite(Number(a.durationMinutes))
          ? Math.max(5, Math.min(720, Math.round(Number(a.durationMinutes))))
          : null,
        title: a.title ? String(a.title).slice(0, 140) : "",
        keepDuration: a.keepDuration !== false,
        scope: a.scope === "series" ? "series" : "single",
        overrideProtected: a.overrideProtected === true,
        allowPast: a.allowPast === true
      };

      if (clean.sourceDate && !/^\d{4}-\d{2}-\d{2}$/.test(clean.sourceDate)) {
        return { ok: false, error: "Некорректная sourceDate в плане." };
      }
      if (clean.targetDate && !/^\d{4}-\d{2}-\d{2}$/.test(clean.targetDate)) {
        return { ok: false, error: "Некорректная targetDate в плане." };
      }
      if (clean.startTime && !this.isValidTime(clean.startTime)) {
        return { ok: false, error: "Некорректное время startTime в плане." };
      }
      if (clean.endTime && !this.isValidTime(clean.endTime)) {
        return { ok: false, error: "Некорректное время endTime в плане." };
      }
      actions.push(clean);
    }

    if (!actions.length) {
      return { ok: false, error: "В плане нет ни одной допустимой операции." };
    }
    return { ok: true, actions: actions, summary: String(rawPlan.summary || "").slice(0, 300) };
  },

  /**
   * Готовит план переноса по номеру события: "Перенеси завтра 3 на 19:00"
   */
  prepareMoveByIndex(dayToken, number, timeStr, options) {
    const opts = options || {};
    const now = opts.now || new Date();
    const ymd = this.parseNaturalDay(dayToken, now);
    if (!ymd || !Number.isInteger(number) || number < 1 || !this.isValidTime(timeStr)) {
      return { ok: false, error: "Некорректная дата, номер мероприятия или время (ЧЧ:ММ)." };
    }

    return this.buildPendingPlan([{
      action: "move",
      sourceDate: ymd,
      targetDate: opts.targetDate || ymd,
      index: number,
      startTime: timeStr,
      keepDuration: true,
      scope: opts.scope || "single",
      overrideProtected: Boolean(opts.overrideProtected),
      allowPast: Boolean(opts.allowPast)
    }], now);
  },

  /**
   * Разбирает массив валидированных действий в исполняемый pending-план с проверками конфликтов.
   */
  buildPendingPlan(rawActions, now) {
    if (!AIHubConfig.calendarWriteEnabled()) {
      return {
        ok: false,
        code: "CALENDAR_READ_ONLY",
        error: "🔒 Изменение календаря отключено (режим только чтение).\nВключите CALENDAR_WRITE в панели управления."
      };
    }

    const curNow = now || new Date();
    const tz = AIHubConfig.timezone();
    const prepared = [];
    const errors = [];
    let needsExtraWarning = false;

    for (let i = 0; i < rawActions.length; i++) {
      const act = rawActions[i];

      if (act.action === "create") {
        const cal = AIHubCalendar.resolveCalendar(act.calendar);
        if (!cal) {
          errors.push("Календарь не определён или недоступен: " + (act.calendar || "не указан"));
          continue;
        }
        const ymd = act.targetDate || act.sourceDate || AIHubCalendar.dateKey(curNow, tz);
        if (!act.title) {
          errors.push("Для создания события нужно название.");
          continue;
        }
        // Событие «Весь день» с исключительной датой окончания (Google Calendar: +1 день)
        if (act.allDay === true) {
          const allStart = AIHubCalendar.zonedDate(ymd, 0, 0, tz);
          const nextYmd = AIHubCalendar.addDaysToYmd(ymd, 1);
          const allEndExclusive = AIHubCalendar.zonedDate(nextYmd, 0, 0, tz);
          prepared.push({
            type: "create",
            allDay: true,
            calendarId: cal.id,
            calendarName: AIHubCalendar.displayName(cal.name),
            title: act.title,
            newStartMs: allStart.getTime(),
            newEndMs: allEndExclusive.getTime(),
            ymd: ymd
          });
          continue;
        }
        if (!this.isValidTime(act.startTime)) {
          errors.push("Для создания события нужны название и время начала (ЧЧ:ММ).");
          continue;
        }
        const [h, m] = act.startTime.split(":").map(Number);
        const start = AIHubCalendar.zonedDate(ymd, h, m, tz);
        let end;
        if (act.endTime && this.isValidTime(act.endTime)) {
          const [eh, em] = act.endTime.split(":").map(Number);
          end = AIHubCalendar.zonedDate(ymd, eh, em, tz);
        } else {
          end = new Date(start.getTime() + (act.durationMinutes || 60) * 60000);
        }
        if (end.getTime() <= start.getTime()) {
          errors.push("Время окончания должно быть позже времени начала: " + act.title);
          continue;
        }
        if (start.getTime() < curNow.getTime() && !act.allowPast) {
          errors.push("Создание события в прошлом заблокировано без явного согласия: " + act.title);
          continue;
        }
        if (AIHubCalendar.findDuplicate(cal.id, act.title, start, end)) {
          errors.push("Обнаружен дубликат: «" + act.title + "» уже существует в это время.");
          continue;
        }
        const conflicts = AIHubCalendar.findConflicts(start, end, null);
        if (conflicts.length) {
          errors.push(
            "⚠️ Пересечение для «" + act.title + "»: " +
            conflicts.map(c => c.title + " (" + AIHubCalendar.fmt(c.start) + ")").join(", ")
          );
          continue;
        }
        prepared.push({
          type: "create",
          calendarId: cal.id,
          calendarName: cal.name,
          title: act.title,
          newStartMs: start.getTime(),
          newEndMs: end.getTime()
        });
        continue;
      }

      // Для move / update / delete сначала находим событие
      const srcYmd = act.sourceDate || AIHubCalendar.dateKey(curNow, tz);
      const dayData = AIHubCalendar.eventsForDay(srcYmd, curNow);
      let candidates = dayData.events;

      if (act.calendar) {
        const calNorm = AIHubSecurity.normalize(act.calendar);
        candidates = candidates.filter(e => AIHubSecurity.normalize(e.calendarName).indexOf(calNorm) >= 0);
      }

      let chosen = null;
      if (act.index !== null && act.index !== undefined) {
        chosen = dayData.events[act.index - 1] || null;
        if (!chosen) {
          errors.push("Мероприятие №" + act.index + " на " + srcYmd + " не найдено.");
          continue;
        }
      } else if (act.query) {
        const qNorm = AIHubSecurity.normalize(act.query);
        const matched = candidates.filter(e => AIHubSecurity.normalize(e.title).indexOf(qNorm) >= 0);
        if (matched.length === 1) {
          chosen = matched[0];
        } else if (matched.length > 1) {
          // Неоднозначность — возвращаем выбор пользователю
          const choiceToken = Utilities.getUuid().slice(0, 8);
          AIHubConfig.setJson(this.CHOICE_KEY, {
            token: choiceToken,
            action: act,
            items: matched.slice(0, 6).map(m => ({
              snapshot: AIHubCalendar.snapshotItem(m),
              title: m.title,
              timeLabel: m.allDay ? "Весь день" : AIHubCalendar.fmt(m.start)
            })),
            expires: Date.now() + AIHUB_APP.TIMING.PENDING_TTL_MS
          });
          return {
            ok: false,
            code: "AMBIGUOUS",
            choiceToken: choiceToken,
            choices: matched.slice(0, 6).map(m => ({
              title: m.title,
              timeLabel: m.allDay ? "Весь день" : AIHubCalendar.fmt(m.start)
            })),
            error: "Найдено несколько подходящих мероприятий. Выберите нужное:"
          };
        } else {
          errors.push("Мероприятие по запросу «" + act.query + "» на " + srcYmd + " не найдено.");
          continue;
        }
      } else {
        errors.push("Не указан номер или название мероприятия.");
        continue;
      }

      const snap = AIHubCalendar.snapshotItem(chosen);

      if (snap.allDay) {
        errors.push("События на весь день не изменяются автоматически: «" + snap.title + "».");
        continue;
      }
      if (snap.guestsCount > 0) {
        errors.push("🔒 Событие «" + snap.title + "» содержит приглашённых участников и защищено.");
        continue;
      }
      if (snap.protected && !act.overrideProtected) {
        errors.push(
          "🛡 Защищённое мероприятие «" + snap.title + "» (тренировка/подготовка ко сну) " +
          "не изменяется без отдельного явного указания."
        );
        continue;
      }
      if (snap.protected && act.overrideProtected) {
        needsExtraWarning = true;
      }
      if (snap.startMs < curNow.getTime() && !act.allowPast) {
        errors.push("Прошлое событие «" + snap.title + "» не изменяется без явного согласия.");
        continue;
      }

      if (snap.recurring && act.scope === "series") {
        needsExtraWarning = true;
      } else if (snap.recurring && (!AIHubCalendar.hasAdvancedApi() || !snap.apiEventId)) {
        errors.push(
          "🔒 «" + snap.title + "» — повторяющееся событие. " +
          "Для изменения отдельного экземпляра включите Google Calendar API v3 (Advanced Service)."
        );
        continue;
      }

      if (act.action === "delete") {
        needsExtraWarning = true;
        prepared.push({
          type: "delete",
          scope: act.scope,
          snapshot: snap
        });
        continue;
      }

      if (act.action === "update" && act.title && !act.startTime && !act.targetDate) {
        prepared.push({
          type: "update",
          scope: act.scope,
          snapshot: snap,
          newTitle: act.title,
          newStartMs: snap.startMs,
          newEndMs: snap.endMs
        });
        continue;
      }

      // move или update со временем/длительностью
      const dstYmd = act.targetDate || srcYmd;
      const oldDuration = snap.endMs - snap.startMs;
      let start;
      if (act.startTime && this.isValidTime(act.startTime)) {
        const [h, m] = act.startTime.split(":").map(Number);
        start = AIHubCalendar.zonedDate(dstYmd, h, m, tz);
      } else {
        const oldH = Number(AIHubCalendar.fmt(new Date(snap.startMs), "HH"));
        const oldM = Number(AIHubCalendar.fmt(new Date(snap.startMs), "mm"));
        start = AIHubCalendar.zonedDate(dstYmd, oldH, oldM, tz);
      }

      let end;
      if (act.endTime && this.isValidTime(act.endTime) && !act.keepDuration) {
        const [eh, em] = act.endTime.split(":").map(Number);
        end = AIHubCalendar.zonedDate(dstYmd, eh, em, tz);
      } else if (act.durationMinutes && !act.keepDuration) {
        end = new Date(start.getTime() + act.durationMinutes * 60000);
      } else {
        end = new Date(start.getTime() + oldDuration);
      }

      if (end.getTime() <= start.getTime()) {
        errors.push("Некорректный интервал времени для «" + snap.title + "».");
        continue;
      }
      if (start.getTime() < curNow.getTime() && !act.allowPast) {
        errors.push("Перенос «" + snap.title + "» в прошлое заблокирован.");
        continue;
      }

      const conflicts = AIHubCalendar.findConflicts(start, end, snap);
      if (conflicts.length) {
        errors.push(
          "⚠️ Пересечение при переносе «" + snap.title + "»: " +
          conflicts.map(c => c.title + " — " + AIHubCalendar.fmt(c.start)).join(", ")
        );
        continue;
      }

      prepared.push({
        type: act.action === "update" ? "update" : "move",
        scope: act.scope,
        snapshot: snap,
        newTitle: act.title || snap.title,
        newStartMs: start.getTime(),
        newEndMs: end.getTime()
      });
    }

    if (errors.length && !prepared.length) {
      return { ok: false, code: "PLAN_BLOCKED", error: errors.join("\n\n") };
    }
    if (!prepared.length) {
      return { ok: false, code: "PLAN_EMPTY", error: "Нет операций для выполнения." };
    }

    const planId = Utilities.getUuid().slice(0, 12);
    const pending = {
      id: planId,
      operations: prepared,
      warnings: errors,
      needsExtraWarning: needsExtraWarning,
      expires: Date.now() + AIHUB_APP.TIMING.PENDING_TTL_MS
    };

    AIHubConfig.setJson(this.PENDING_KEY, pending);

    return {
      ok: true,
      pending: pending,
      previewText: this.formatPreview(pending)
    };
  },

  formatPreview(pending) {
    let out = (pending.needsExtraWarning ? "⚠️ Требуется особое подтверждение\n\n" : "📅 Предлагаемый план изменений\n\n");
    pending.operations.forEach((op, idx) => {
      if (op.type === "create") {
        const whenStr = op.allDay
          ? (op.ymd + " (Весь день)")
          : (AIHubCalendar.fmt(new Date(op.newStartMs), "dd.MM.yyyy HH:mm") + "–" + AIHubCalendar.fmt(new Date(op.newEndMs)));
        out += (idx + 1) + ". ➕ Создать: " + op.title + "\n" +
          "   📂 " + AIHubCalendar.displayName(op.calendarName) + " · " + whenStr + "\n\n";
      } else if (op.type === "delete") {
        out += (idx + 1) + ". 🗑 Удалить: " + op.snapshot.title +
          (op.scope === "series" ? " (ВСЯ СЕРИЯ!)" : "") + "\n" +
          "   📂 " + op.snapshot.calendarName + " · " +
          AIHubCalendar.fmt(new Date(op.snapshot.startMs), "dd.MM.yyyy HH:mm") + "\n\n";
      } else {
        out += (idx + 1) + ". " + AIHubCalendar.icon(op.snapshot.calendarName) + " " +
          op.snapshot.title + (op.newTitle !== op.snapshot.title ? " → " + op.newTitle : "") + "\n" +
          "   Было: " + AIHubCalendar.fmt(new Date(op.snapshot.startMs), "dd.MM.yyyy HH:mm") + "–" +
          AIHubCalendar.fmt(new Date(op.snapshot.endMs)) + "\n" +
          "   Станет: " + AIHubCalendar.fmt(new Date(op.newStartMs), "dd.MM.yyyy HH:mm") + "–" +
          AIHubCalendar.fmt(new Date(op.newEndMs)) + "\n" +
          (op.snapshot.recurring ? (op.scope === "series" ? "   🔁 Вся серия повторений!\n" : "   🔁 Только этот экземпляр\n") : "") +
          "\n";
      }
    });

    if (pending.warnings && pending.warnings.length) {
      out += "Пропущены операции:\n" + pending.warnings.join("\n") + "\n\n";
    }
    out += "Продолжительность сохранена при переносе. Пересечений нет.\nПодтверждение действует 10 минут.";
    return out;
  },

  /**
   * Выполняет подтверждённый план с повторной проверкой актуальности и идемпотентностью.
   */
  executeConfirmation(action, planId) {
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(2000)) {
      return { ok: false, error: "Операция уже выполняется. Подождите секунду." };
    }

    try {
      const pending = AIHubConfig.getJson(this.PENDING_KEY, null);
      if (!pending) {
        return { ok: false, error: "Это действие больше неактуально." };
      }
      if (pending.id !== planId) {
        return { ok: false, error: "Это устаревшее подтверждение." };
      }
      if (AIHubSecurity.hasProcessedCallback(planId)) {
        return { ok: false, error: "Это действие уже было выполнено." };
      }

      if (action === "no") {
        AIHubConfig.del(this.PENDING_KEY);
        AIHubSecurity.markCallbackProcessed(planId);
        return { ok: true, cancelled: true, message: "❌ Изменения отменены." };
      }

      if (Date.now() > pending.expires) {
        AIHubConfig.del(this.PENDING_KEY);
        return { ok: false, error: "⌛ Подтверждение истекло (прошло более 10 минут)." };
      }
      if (!AIHubConfig.calendarWriteEnabled()) {
        AIHubConfig.del(this.PENDING_KEY);
        return { ok: false, error: "🔒 Изменение календаря было отключено." };
      }

      // Немедленно забираем pending и помечаем выполненным до мутации API
      AIHubConfig.del(this.PENDING_KEY);
      AIHubSecurity.markCallbackProcessed(planId);

      const results = [];
      const undoItems = [];

      for (let i = 0; i < pending.operations.length; i++) {
        const op = pending.operations[i];
        try {
          if (op.type === "create") {
            const cal = CalendarApp.getCalendarById(op.calendarId);
            const start = new Date(op.newStartMs);
            const end = new Date(op.newEndMs);
            if (!cal) throw new Error("CALENDAR_ACCESS_DENIED");
            if (op.allDay === true) {
              if (typeof cal.createAllDayEvent === "function") {
                cal.createAllDayEvent(op.title, start, end);
              } else {
                cal.createEvent(op.title, start, end);
              }
              results.push("✅ Создано (весь день): " + op.title + " (" + (op.ymd || AIHubCalendar.fmt(start, "dd.MM")) + ")");
              AIHubStorage.logAction("calendar_create_allday", op.title, "ok");
              continue;
            }
            if (AIHubCalendar.findDuplicate(op.calendarId, op.title, start, end)) {
              results.push("⏭ Дубликат пропущен: " + op.title);
              continue;
            }
            if (AIHubCalendar.findConflicts(start, end, null).length) {
              results.push("⚠️ Появилось пересечение, создание пропущено: " + op.title);
              continue;
            }
            const created = cal.createEvent(op.title, start, end);
            results.push("✅ Создано: " + op.title + " (" + AIHubCalendar.fmt(created.getStartTime(), "dd.MM HH:mm") + ")");
            AIHubStorage.logAction("calendar_create", op.title, "ok");
            continue;
          }

          const snap = op.snapshot;
          const fresh = AIHubCalendar.eventsBetween(
            new Date(snap.startMs - 60000),
            new Date(snap.endMs + 60000)
          ).find(item =>
            item.calendarId === snap.calendarId &&
            item.id === snap.eventId &&
            item.start.getTime() === snap.startMs &&
            item.end.getTime() === snap.endMs &&
            item.updated === snap.updated &&
            item.title === snap.title
          );

          if (!fresh || fresh.guestsCount > 0) {
            results.push("⚠️ Событие изменилось в календаре, пропущено: " + snap.title);
            continue;
          }

          // Изменение/удаление повторяющегося события через Calendar API v3 (single instance)
          if (snap.recurring && op.scope === "single") {
            if (!AIHubCalendar.hasAdvancedApi() || !snap.apiEventId) {
              results.push("🔒 Повторяющееся событие пропущено (Calendar API v3 недоступен): " + snap.title);
              continue;
            }
            const apiNow = Calendar.Events.get(snap.calendarId, snap.apiEventId);
            if (!apiNow || (snap.etag && apiNow.etag !== snap.etag)) {
              results.push("⚠️ Экземпляр повторения был изменён (etag не совпал), пропущено: " + snap.title);
              continue;
            }
            if (op.type === "delete") {
              Calendar.Events.remove(snap.calendarId, snap.apiEventId);
              results.push("✅ Удалён один экземпляр: " + snap.title);
              AIHubStorage.logAction("calendar_delete_instance", snap.title, "ok");
            } else {
              const ns = new Date(op.newStartMs);
              const ne = new Date(op.newEndMs);
              if (AIHubCalendar.findConflicts(ns, ne, snap).length) {
                results.push("⚠️ Появилось пересечение, пропущено: " + snap.title);
                continue;
              }
              const patch = {
                summary: op.newTitle || snap.title,
                start: { dateTime: ns.toISOString(), timeZone: AIHubConfig.timezone() },
                end: { dateTime: ne.toISOString(), timeZone: AIHubConfig.timezone() }
              };
              Calendar.Events.patch(patch, snap.calendarId, snap.apiEventId);
              undoItems.push({
                mode: "api",
                calendarId: snap.calendarId,
                apiEventId: snap.apiEventId,
                title: snap.title,
                startMs: snap.startMs,
                endMs: snap.endMs
              });
              results.push(
                "✅ Перенесён экземпляр повторения: " + snap.title +
                " (" + AIHubCalendar.fmt(ns, "dd.MM HH:mm") + "–" + AIHubCalendar.fmt(ne) + ")"
              );
              AIHubStorage.logAction("calendar_move_instance", snap.title, "ok");
            }
            continue;
          }

          if (op.type === "delete") {
            fresh.event.deleteEvent();
            results.push("✅ Удалено: " + snap.title);
            AIHubStorage.logAction("calendar_delete", snap.title, "ok");
            continue;
          }

          const ns = new Date(op.newStartMs);
          const ne = new Date(op.newEndMs);
          if (AIHubCalendar.findConflicts(ns, ne, snap).length) {
            results.push("⚠️ Появилось пересечение, перенос пропущен: " + snap.title);
            continue;
          }
          fresh.event.setTime(ns, ne);
          if (op.newTitle && op.newTitle !== snap.title) {
            fresh.event.setTitle(op.newTitle);
          }
          undoItems.push({
            mode: "app",
            calendarId: snap.calendarId,
            eventId: snap.eventId,
            title: snap.title,
            oldTitle: snap.title,
            startMs: snap.startMs,
            endMs: snap.endMs,
            currentStartMs: ns.getTime(),
            currentEndMs: ne.getTime()
          });
          results.push(
            "✅ Перенесено: " + (op.newTitle || snap.title) +
            " → " + AIHubCalendar.fmt(ns, "dd.MM HH:mm") + "–" + AIHubCalendar.fmt(ne)
          );
          AIHubStorage.logAction("calendar_move", snap.title, "ok");
        } catch (err) {
          const code = AIHubSecurity.sanitizeError(err);
          results.push("❌ Ошибка при операции: " + code);
          AIHubStorage.logAction("calendar_error", code, "error");
        }
      }

      let undoId = null;
      if (undoItems.length) {
        undoId = Utilities.getUuid().slice(0, 10);
        AIHubConfig.setJson(this.UNDO_KEY, {
          id: undoId,
          items: undoItems,
          expires: Date.now() + 30 * 60 * 1000
        });
      }

      return {
        ok: true,
        undoId: undoId,
        message: "📋 Результат выполнения:\n\n" + results.join("\n")
      };
    } finally {
      lock.releaseLock();
    }
  },

  undoLast(undoId) {
    const data = AIHubConfig.getJson(this.UNDO_KEY, null);
    if (!data || data.id !== undoId || Date.now() > data.expires) {
      return { ok: false, error: "Откат больше недоступен (истёк срок или уже выполнен)." };
    }
    AIHubConfig.del(this.UNDO_KEY);

    const report = [];
    data.items.forEach(item => {
      try {
        if (item.mode === "api" && AIHubCalendar.hasAdvancedApi()) {
          Calendar.Events.patch({
            start: { dateTime: new Date(item.startMs).toISOString(), timeZone: AIHubConfig.timezone() },
            end: { dateTime: new Date(item.endMs).toISOString(), timeZone: AIHubConfig.timezone() }
          }, item.calendarId, item.apiEventId);
          report.push("↩️ Восстановлен экземпляр: " + item.title);
        } else {
          const cal = CalendarApp.getCalendarById(item.calendarId);
          const ev = cal && cal.getEvents(
            new Date(item.currentStartMs - 60000),
            new Date(item.currentEndMs + 60000)
          ).find(e => e.getId() === item.eventId);
          if (ev) {
            ev.setTime(new Date(item.startMs), new Date(item.endMs));
            if (item.oldTitle) ev.setTitle(item.oldTitle);
            report.push("↩️ Восстановлено: " + item.title);
          } else {
            report.push("⚠️ Не найдено для отката: " + item.title);
          }
        }
      } catch (e) {
        report.push("❌ Не удалось откатить: " + item.title);
      }
    });
    return { ok: true, message: report.join("\n") };
  }
};

// ====================================================================
// МОДУЛЬ: src/Router.gs
// ====================================================================

/**
 * AI Hub — маршрутизатор запросов (7 категорий).
 * Приоритет:
 * 1. Явная команда пользователя.
 * 2. Ответ (Reply) на конкретное сообщение Telegram.
 * 3. Закреплённый режим.
 * 4. Локальный классификатор JavaScript (0 токенов).
 * 5. Короткая JSON-классификация через GigaChat (только при необходимости и наличии лимита).
 * 6. Меню уточнения (unknown).
 */

const AIHubRouter = {
  CATEGORIES: ["calendar", "code", "study", "chat", "continue", "forward", "unknown"],

  localClassify(text) {
    const s = AIHubSecurity.normalize(text);
    if (!s) return { category: "unknown", confidence: 0 };

    if (/(передай|отправь|перешли)/.test(s) && /^(передай|отправь|перешли)( это)? (агенту|в расписание|в календарь|в учебу|мне)/.test(s)) {
      return { category: "forward", confidence: 0.95 };
    }

    if (/^(продолжи|объясни подробнее|исправь это|а почему|а теперь|добавь комментарии|сократи|проверь решение|реши другим способом)/.test(s)) {
      return { category: "continue", confidence: 0.9 };
    }

    if (/(напиши код|исправь код|найди ошибку|ошибка в коде|программирован|скрипт|python|javascript|typescript|html|css|sql|c\+\+|rust|go\b|apps script|json-парсер|алгоритм)/.test(s)) {
      return { category: "code", confidence: 0.9 };
    }

    // Единый приоритет SmartIntent: создание/перенос/перестройка/просмотр календаря
    if (typeof AIHubSmartIntent !== "undefined") {
      const si = AIHubSmartIntent.detect(text);
      if ([
        "CREATE_EVENT", "MOVE_EVENT", "DELETE_EVENT", "UPDATE_EVENT",
        "REBUILD_SCHEDULE", "APPLY_PLAN", "CANCEL_PLAN", "VIEW_SCHEDULE",
        "FREE_TIME", "DUPLICATES", "CLARIFY"
      ].indexOf(si.intent) >= 0) {
        return { category: "calendar", confidence: 0.96, smartIntent: si };
      }
    }

    if (/(расписани|календар|перенес|перестро|отмени событи|удали событи|добавь событи|создай событи|что у меня (сегодня|завтра|послезавтра|на неделе)|свободн(ое|ые) (время|окн)|загруженност|следующее мероприяти|домашку с )/.test(s)) {
      return { category: "calendar", confidence: 0.92 };
    }

    if (/(реши|домашк|домашнее задание|уравнен|задачу|теорем|конспект|реферат|лабораторн|математик|физик|хими|биолог|русск(ий|ого|ому) язык|объясни тему|проверь решение|формул)/.test(s)) {
      return { category: "study", confidence: 0.88 };
    }

    if (/(привет|здравствуй|как дела|спасибо|пока|расскажи|посоветуй|что думаешь|анекдот|поговорим|помоги с идеей)/.test(s)) {
      return { category: "chat", confidence: 0.78 };
    }

    // Короткое неоднозначное сообщение -> передадим на LLM-роутер или уточнение
    if (s.length <= 18) {
      return { category: "unknown", confidence: 0.35 };
    }

    return { category: "chat", confidence: 0.55 };
  },

  /**
   * Короткая классификация через GigaChat (НЕ передаёт большие тексты и НЕ вызывает Arena API).
   */
  gigaClassify(text) {
    if (!AIHubConfig.autoRouteEnabled() || !AIHubConfig.hasSecret("GIGA_AUTH")) {
      return null;
    }
    const snippet = String(text || "").slice(0, 240);
    if (!snippet.trim()) return null;

    const resp = AIHubGigaChat.chat("router", [
      { role: "system", content: AIHUB_APP.PROMPTS.router },
      { role: "user", content: snippet }
    ], { maxTokens: 90 });

    if (!resp.ok) return null;

    const parsed = AIHubSecurity.parseModelJson(resp.content);
    if (!parsed || typeof parsed.category !== "string") return null;
    const cat = parsed.category.toLowerCase();
    if (this.CATEGORIES.indexOf(cat) < 0) return null;
    return { category: cat, confidence: Number(parsed.confidence) || 0.6, via: "gigachat" };
  },

  route(message) {
    const text = String((message && message.text) || "").trim();
    const replyId = message && message.reply_to_message && message.reply_to_message.message_id;

    // 2. Ответ на конкретное сообщение Telegram -> возврат к исходному диалогу
    if (replyId) {
      const linked = AIHubMemory.resolveByReply(replyId);
      if (linked && linked.session) {
        return {
          category: linked.session.agent || "chat",
          source: "reply",
          replySession: linked.session
        };
      }
    }

    // 3. Закреплённый режим
    const pinned = AIHubConfig.mode();
    if (pinned !== "auto") {
      return { category: pinned, source: "pinned" };
    }

    // 4. Локальный классификатор
    const local = this.localClassify(text);
    if (local.category === "continue") {
      const last = AIHubConfig.get("LAST_" + AIHubConfig.provider(), "chat");
      return { category: last, source: "continue", isContinuation: true };
    }
    if (local.category !== "unknown" && local.confidence >= 0.75) {
      return { category: local.category, source: "local" };
    }

    // 5. Короткая классификация GigaChat (только при низкой уверенности)
    if (local.confidence < 0.6 && text.length <= 240 && text.length >= 4) {
      const ai = this.gigaClassify(text);
      if (ai && ai.category !== "unknown") {
        if (ai.category === "continue") {
          return {
            category: AIHubConfig.get("LAST_" + AIHubConfig.provider(), "chat"),
            source: "gigachat_router",
            isContinuation: true
          };
        }
        return { category: ai.category, source: "gigachat_router" };
      }
    }

    // 6. Меню уточнения при неоднозначности
    if (local.category === "unknown") {
      return { category: "unknown", source: "ambiguous" };
    }
    return { category: local.category, source: "local_fallback" };
  },

  savePendingPrompt(text) {
    const token = Utilities.getUuid().slice(0, 8);
    AIHubConfig.cache().put("ROUTE_PROMPT_" + token, String(text || "").slice(0, 2000), 600);
    return token;
  },

  takePendingPrompt(token) {
    const key = "ROUTE_PROMPT_" + token;
    const text = AIHubConfig.cache().get(key);
    if (text) AIHubConfig.cache().remove(key);
    return text || null;
  }
};

// ====================================================================
// МОДУЛЬ: src/Agents.gs
// ====================================================================

/**
 * AI Hub — пользовательские агенты, кэширование сгенерированного кода (без повторных вызовов),
 * передача кода локальным агентам (БЕЗ автовыполнения) и быстрые действия режима «Учёба».
 */

const AIHubAgents = {
  CUSTOM_AGENTS_KEY: "CUSTOM_AGENTS",
  ARTIFACT_PREFIX: "CODE_ART_",

  listCustomAgents() {
    const list = AIHubConfig.getJson(this.CUSTOM_AGENTS_KEY, []);
    return Array.isArray(list) ? list : [];
  },

  addCustomAgent(name, systemPrompt) {
    const cleanName = String(name || "").trim().slice(0, 40);
    const cleanPrompt = String(systemPrompt || "").trim().slice(0, 1200);
    if (!cleanName || !cleanPrompt) {
      return { ok: false, error: "Нужно указать название и системную инструкцию агента." };
    }
    const list = this.listCustomAgents();
    if (list.length >= 10) {
      return { ok: false, error: "Достигнут лимит пользовательских агентов (10)." };
    }
    const agent = {
      id: "ag_" + Utilities.getUuid().slice(0, 6),
      name: cleanName,
      prompt: cleanPrompt,
      createdAt: new Date().toISOString()
    };
    list.push(agent);
    AIHubConfig.setJson(this.CUSTOM_AGENTS_KEY, list);
    return { ok: true, agent: agent };
  },

  removeCustomAgent(id) {
    const list = this.listCustomAgents().filter(a => a.id !== id);
    AIHubConfig.setJson(this.CUSTOM_AGENTS_KEY, list);
    return true;
  },

  formatAgentsList() {
    let out = "🤖 Доступные агенты AI Hub\n\n" +
      "Встроенные:\n" +
      "• 📅 Расписание (Google Calendar, локально)\n" +
      "• 💻 Программирование (независимый контекст)\n" +
      "• 📚 Учёба (пошаговое решение домашки)\n" +
      "• 💬 Общение (персональный помощник)\n";

    const custom = this.listCustomAgents();
    if (custom.length) {
      out += "\nПользовательские:\n";
      custom.forEach(a => {
        out += "• " + a.name + " [" + a.id + "]\n";
      });
    } else {
      out += "\nПользовательские агенты пока не добавлены.\nСоздать: /newagent Название | Инструкция";
    }
    return out;
  },

  extractCodeInfo(answer) {
    const match = String(answer || "").match(/```([a-z0-9_+#.-]*)\n([\s\S]*?)```/i);
    if (!match) {
      return { hasCode: false, lang: "", code: "", filename: "snippet.txt" };
    }
    const lang = (match[1] || "").toLowerCase();
    const extMap = {
      python: "py", py: "py",
      javascript: "js", js: "js",
      typescript: "ts", ts: "ts",
      gas: "gs", gs: "gs",
      html: "html", css: "css",
      sql: "sql", json: "json",
      bash: "sh", sh: "sh",
      cpp: "cpp", "c++": "cpp", c: "c",
      go: "go", rust: "rs"
    };
    const ext = extMap[lang] || "txt";
    return {
      hasCode: true,
      lang: lang,
      code: match[2],
      filename: "aihub_code." + ext
    };
  },

  /**
   * Сохраняет сгенерированный результат, чтобы не вызывать LLM повторно при передаче агенту.
   */
  storeArtifact(data) {
    const id = Utilities.getUuid().slice(0, 8);
    const payload = {
      id: id,
      provider: data.provider || "",
      model: data.model || "",
      filename: data.filename || "code.txt",
      content: String(data.content || "").slice(0, 20000),
      createdAt: Date.now()
    };
    AIHubConfig.cache().put(this.ARTIFACT_PREFIX + id, JSON.stringify(payload), 3600);
    return id;
  },

  getArtifact(id) {
    const raw = AIHubConfig.cache().get(this.ARTIFACT_PREFIX + id);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  },

  /**
   * Обработка inline-кнопок после генерации кода.
   * Код НИКОГДА не исполняется автоматически.
   */
  handleForwardCallback(artifactId, target) {
    if (target === "cancel") {
      return { message: "❌ Передача отменена." };
    }
    const art = this.getArtifact(artifactId);
    if (!art) {
      return { message: "⌛ Сохранённый результат устарел (прошёл 1 час). Запросите генерацию снова." };
    }

    if (target === "self") {
      return { sendFile: true, filename: art.filename, content: art.content, caption: "📩 Копия сохранённого результата (без повторного вызова модели)." };
    }
    if (target === "view") {
      return { message: "👁 Предпросмотр (" + art.filename + "):\n\n" + art.content.slice(0, 3500) };
    }
    if (target === "calendar") {
      AIHubStorage.logAction("agent_forward", "Передача результата агенту расписания: " + art.filename, "ok");
      return {
        message: "📅 Результат сохранён для агента расписания («" + art.filename + "»).\n" +
          "Код НЕ запускался автоматически в целях безопасности."
      };
    }
    if (target === "study") {
      AIHubStorage.logAction("agent_forward", "Передача результата агенту учёбы: " + art.filename, "ok");
      return {
        message: "📚 Результат передан в заметки агента учёбы («" + art.filename + "»).\n" +
          "Код НЕ запускался автоматически."
      };
    }
    if (target === "custom") {
      const custom = this.listCustomAgents();
      if (!custom.length) {
        return { message: "🤖 Пользовательские агенты не созданы. Добавьте: /newagent Название | Инструкция" };
      }
      return {
        message: "🤖 Результат «" + art.filename + "» готов к передаче пользовательскому агенту: " +
          custom.map(a => a.name).join(", ") + ".\nКод автоматически не выполнялся."
      };
    }
    return { message: "Неизвестный получатель." };
  },

  /**
   * Промпты быстрых кнопок режима «Учёба».
   */
  studyActionPrompt(action) {
    const map = {
      detail: "Объясни предыдущее решение подробнее, по шагам, как для ученика.",
      short: "Сократи предыдущее объяснение до краткого конспекта (3–5 пунктов и ответ).",
      check: "Проверь предыдущее решение на ошибки, размерности и граничные случаи.",
      alt: "Реши эту же задачу другим способом и сравни оба подхода."
    };
    return map[action] || null;
  },

  /**
   * Единый вызов активного провайдера (GigaChat или Arena) БЕЗ автоматического fallback.
   */
  callActiveProvider(category, messages, options) {
    const p = AIHubConfig.provider();
    if (p === "arena") {
      return AIHubArena.chat(category, messages, options);
    }
    return AIHubGigaChat.chat(category, messages, options);
  },

  ask(category, text, options) {
    const opts = options || {};
    const provider = AIHubConfig.provider();
    const model = provider === "arena"
      ? AIHubArena.modelFor(category)
      : AIHubGigaChat.model();

    if (String(text || "").length > AIHUB_APP.TIMING.MAX_MESSAGE_LENGTH) {
      return {
        ok: false,
        error: "Сообщение слишком длинное (лимит " + AIHUB_APP.TIMING.MAX_MESSAGE_LENGTH + " символов). Раздели его на части."
      };
    }

    // Новая задача по программированию или учёбе создаёт независимый контекст
    let session = opts.replySession || null;
    if (session && session.provider !== provider) {
      // Не передаём историю от одного провайдера другому без разрешения пользователя
      session = null;
      opts.crossProviderNote = "ℹ️ Начат новый диалог, так как активный провайдер изменился (истории провайдеров изолированы).";
    }
    if (!session) {
      const forceNew = !opts.isContinuation && (category === "code" || category === "study");
      session = AIHubMemory.getOrCreateActive(provider, model, category, forceNew);
    }

    const systemPrompt = AIHUB_APP.PROMPTS[category] || AIHUB_APP.PROMPTS.chat;
    const history = AIHubMemory.readMessages(session);
    const messages = [{ role: "system", content: systemPrompt }]
      .concat(history)
      .concat([{ role: "user", content: text }]);

    const res = this.callActiveProvider(category, messages, opts);
    if (!res.ok) {
      return res;
    }

    AIHubConfig.set("LAST_" + provider, category);

    const artifact = category === "code" ? this.extractCodeInfo(res.content) : null;
    let artifactId = null;
    if (artifact && artifact.hasCode) {
      artifactId = this.storeArtifact({
        provider: provider,
        model: res.model,
        filename: artifact.filename,
        content: res.content
      });
    } else if (category === "code") {
      artifactId = this.storeArtifact({
        provider: provider,
        model: res.model,
        filename: "code_answer.txt",
        content: res.content
      });
    }

    return {
      ok: true,
      provider: provider,
      model: res.model,
      category: category,
      session: session,
      content: res.content,
      tokensUsed: res.tokensUsed,
      artifact: artifact,
      artifactId: artifactId,
      crossProviderNote: opts.crossProviderNote || "",
      legacyWarning: Boolean(res.legacyWarning)
    };
  }
};

// ====================================================================
// МОДУЛЬ: src/Tasks.gs
// ====================================================================

/**
 * AI Hub — персональные задачи и очередь длительных заданий.
 */

const AIHubTasks = {
  TASKS_KEY: "PERSONAL_TASKS",
  QUEUE_KEY: "JOB_QUEUE",

  listTasks() {
    const list = AIHubConfig.getJson(this.TASKS_KEY, []);
    return Array.isArray(list) ? list : [];
  },

  saveTasks(list) {
    AIHubConfig.setJson(this.TASKS_KEY, list.slice(0, 50));
  },

  addTask(title) {
    const clean = String(title || "").trim().slice(0, 200);
    if (!clean) return { ok: false, error: "Текст задачи пуст." };
    const list = this.listTasks();
    const task = {
      id: list.length ? Math.max.apply(null, list.map(t => t.id || 0)) + 1 : 1,
      title: clean,
      done: false,
      createdAt: new Date().toISOString()
    };
    list.push(task);
    this.saveTasks(list);

    if (AIHubStorage.isSheetAvailable()) {
      try {
        const sheet = AIHubStorage.ensureSheet(AIHubStorage.SHEETS.TASKS, ["ID", "Создана", "Статус", "Задача"]);
        if (sheet) sheet.appendRow([task.id, task.createdAt, "open", task.title]);
      } catch (e) {
        // Не критично, основная копия уже сохранена
      }
    }
    return { ok: true, task: task };
  },

  completeTask(id) {
    const list = this.listTasks();
    const found = list.find(t => t.id === Number(id));
    if (!found) return { ok: false, error: "Задача №" + id + " не найдена." };
    found.done = true;
    found.doneAt = new Date().toISOString();
    this.saveTasks(list);
    return { ok: true, task: found };
  },

  formatTasks() {
    const open = this.listTasks().filter(t => !t.done);
    if (!open.length) {
      return "📋 Активных задач нет.\n\nДобавить: /task Купить тетрадь\nЗавершить: /done 1";
    }
    let out = "📋 Мои задачи (" + open.length + ")\n\n";
    open.forEach(t => {
      out += "⬜ " + t.id + ". " + t.title + "\n";
    });
    out += "\nЗавершить: /done <номер>\nДобавить: /task <текст>";
    return out;
  },

  // ── Очередь длительных заданий ──────────────────────────────

  listQueue() {
    const q = AIHubConfig.getJson(this.QUEUE_KEY, []);
    return Array.isArray(q) ? q : [];
  },

  enqueue(type, payload) {
    const q = this.listQueue();
    const job = {
      id: "job_" + Utilities.getUuid().slice(0, 8),
      type: String(type),
      payload: payload || {},
      status: "queued",
      attempts: 0,
      createdAt: new Date().toISOString()
    };
    q.push(job);
    AIHubConfig.setJson(this.QUEUE_KEY, q.slice(-25));
    return job;
  },

  processQueue() {
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(1000)) return { processed: 0, reason: "locked" };
    const started = Date.now();
    let processed = 0;

    try {
      const q = this.listQueue();
      const remaining = [];
      for (let i = 0; i < q.length; i++) {
        const job = q[i];
        if (job.status !== "queued") continue;
        if (Date.now() - started > AIHUB_APP.TIMING.QUEUE_BUDGET_MS) {
          remaining.push(job);
          continue;
        }
        job.attempts++;
        try {
          if (job.type === "prune_memory") {
            AIHubMemory.pruneExpired();
          } else if (job.type === "daily_digest" && AIHubConfig.hasSecret("OWNER_ID")) {
            AIHubTelegram.send(AIHubCalendar.formatDaySchedule(0), AIHubKeyboard.calendarQuick());
          }
          job.status = "done";
          processed++;
        } catch (e) {
          if (job.attempts < 3) {
            remaining.push(job);
          } else {
            AIHubStorage.logAction("queue_error", job.type + ": " + AIHubSecurity.sanitizeError(e), "error");
          }
        }
      }
      AIHubConfig.setJson(this.QUEUE_KEY, remaining);
      return { processed: processed, remaining: remaining.length };
    } finally {
      lock.releaseLock();
    }
  }
};

// ====================================================================
// МОДУЛЬ: src/Dashboard.gs
// ====================================================================

/**
 * AI Hub — меню Google Таблицы и серверные API для Setup.html / Dashboard.html.
 * БЕЗОПАСНОСТЬ: ни одна функция этого модуля НЕ возвращает сохранённые API-ключи
 * или токены обратно в браузер!
 */

function onOpen() {
  try {
    if (typeof SpreadsheetApp === "undefined") return;
    const ui = SpreadsheetApp.getUi();
    if (!ui) return;
    ui.createMenu("◈ AI Hub")
      .addItem("Настроить приложение", "openSetup")
      .addItem("Открыть панель управления", "openDashboard")
      .addSeparator()
      .addItem("💰 Финансы и баланс", "openFinanceDashboard")
      .addItem("🔧 Проверить подключения", "openFinanceDiagnostics")
      .addItem("🛠 Обновить финансовую базу", "initializeFinanceEngine")
      .addSeparator()
      .addItem("Установить Telegram-бота", "install")
      .addItem("Перезапустить", "restartBot")
      .addItem("Остановить", "stopBot")
      .addSeparator()
      .addItem("Экспортировать настройки без секретов", "menuExportSettings")
      .addItem("Сбросить настройки", "menuResetSettings")
      .addToUi();
  } catch (e) {
    // В standalone-скрипте без привязанной таблицы getUi() недоступен
  }
}

function openSetup() {
  try {
    const html = (typeof AIHUB_EMBEDDED_HTML !== "undefined" && AIHUB_EMBEDDED_HTML && AIHUB_EMBEDDED_HTML.setup)
      ? HtmlService.createHtmlOutput(AIHUB_EMBEDDED_HTML.setup)
      : HtmlService.createHtmlOutputFromFile("Setup");
    html
      .setWidth(560)
      .setHeight(720)
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
    SpreadsheetApp.getUi().showModalDialog(html, "◈ AI Hub — Мастер настройки");
  } catch (e) {
    console.log("Для графического мастера добавьте Setup.html в проект Apps Script привязанной Google Таблицы или используйте dist/AI-Hub-Standalone.gs.");
  }
}

function openDashboard(initialTab) {
  try {
    let rawHtml = (typeof AIHUB_EMBEDDED_HTML !== "undefined" && AIHUB_EMBEDDED_HTML && AIHUB_EMBEDDED_HTML.dashboard)
      ? AIHUB_EMBEDDED_HTML.dashboard
      : HtmlService.createHtmlOutputFromFile("Dashboard").getContent();
    if (initialTab === "finance") {
      rawHtml = rawHtml.replace('data-initial-tab="overview"', 'data-initial-tab="finance"');
    }
    const html = HtmlService.createHtmlOutput(rawHtml)
      .setWidth(920)
      .setHeight(720)
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
    SpreadsheetApp.getUi().showModalDialog(html, initialTab === "finance" ? "◈ AI Hub — Финансы и баланс" : "◈ AI Hub — Панель управления");
  } catch (e) {
    console.log("Для панели управления добавьте Dashboard.html в проект Apps Script привязанной Google Таблицы или используйте dist/AI-Hub-Standalone.gs.");
  }
}

function openFinanceDashboard() {
  return openDashboard("finance");
}

function menuRunDiagnostics() {
  const report = AIHubDashboard.diagnostics();
  const text = JSON.stringify(report, null, 2);
  console.log(text);
  try {
    SpreadsheetApp.getUi().alert("Диагностика AI Hub", formatDiagnosticsText(report), SpreadsheetApp.getUi().ButtonSet.OK);
  } catch (e) {
    // ignore outside UI
  }
}

function menuExportSettings() {
  const json = JSON.stringify(AIHubConfig.exportSafe(), null, 2);
  console.log(json);
  try {
    const ui = SpreadsheetApp.getUi();
    ui.alert("Экспорт настроек (без секретов)", json.slice(0, 3500), ui.ButtonSet.OK);
  } catch (e) {
    // ignore outside UI
  }
}

function menuResetSettings() {
  try {
    const ui = SpreadsheetApp.getUi();
    const res = ui.alert(
      "Сброс настроек AI Hub",
      "Удалить все настройки, историю и ключи из Script Properties? Это действие необратимо.",
      ui.ButtonSet.YES_NO
    );
    if (res !== ui.Button.YES) return;
    stopBot();
    AIHubConfig.resetAll(false);
    ui.alert("Настройки AI Hub сброшены.");
  } catch (e) {
    console.log("Используйте AIHubConfig.resetAll() вручную для standalone-скрипта.");
  }
}

function formatDiagnosticsText(d) {
  const tgStatus = d.telegram.ok
    ? ("OK @" + d.telegram.username + (d.telegram.ownerLinked ? " (владелец привязан)" : " (ждёт привязки)"))
    : ("Ошибка: " + d.telegram.error);
  return [
    "Версия: " + d.version,
    "Telegram: " + tgStatus,
    "GigaChat: " + (d.gigachat.ok ? "OK" : d.gigachat.error),
    "Arena API: " + d.arena.status,
    "Календарей подключено: " + d.calendars.count,
    "Calendar API v3: " + (d.calendars.advancedApi ? "включён" : "не включён (повторения защищены)"),
    "Часовой пояс: " + d.timezone
  ].join("\n");
}

const AIHubDashboard = {
  /**
   * Возвращает состояние для Setup.html / Dashboard.html БЕЗ секретов!
   */
  getState() {
    const stats = AIHubStats.snapshot();
    const calendars = AIHubCalendar.selectedCalendars();
    const activeModel = AIHubConfig.provider() === "arena"
      ? (AIHubArena.modelFor("chat") || AIHubArena.modelFor("code") || "не задана")
      : AIHubGigaChat.model();

    return {
      version: AIHUB_APP.VERSION,
      timezone: AIHubConfig.timezone(),
      provider: AIHubConfig.provider(),
      mode: AIHubConfig.mode(),
      activeModel: activeModel,
      autoRoute: AIHubConfig.autoRouteEnabled(),
      economyMode: AIHubConfig.economyMode(),
      calendarWrite: AIHubConfig.calendarWriteEnabled(),
      confirmChanges: AIHubConfig.confirmChanges(),
      historyEnabled: AIHubConfig.historyEnabled(),
      dailyDigestEnabled: AIHubConfig.dailyDigestEnabled(),
      dailyDigestHour: AIHubConfig.getNum("DAILY_DIGEST_HOUR", 8),
      arenaEnabled: AIHubArena.isEnabled(),
      arenaReady: AIHubArena.isReady(),
      arenaUrl: AIHubConfig.get("ARENA_URL", AIHUB_APP.ARENA.DEFAULT_URL),
      arenaCodeModel: AIHubConfig.get("ARENA_CODE_MODEL", AIHUB_APP.ARENA.SUGGESTED_CODE_MODEL),
      arenaStudyModel: AIHubConfig.get("ARENA_STUDY_MODEL", AIHUB_APP.ARENA.SUGGESTED_STUDY_MODEL),
      arenaChatModel: AIHubConfig.get("ARENA_CHAT_MODEL", AIHUB_APP.ARENA.SUGGESTED_CHAT_MODEL),
      arenaDailyLimit: AIHubStats.dailyLimit("arena"),
      arenaMonthlyLimit: AIHubStats.monthlyLimit("arena"),
      arenaInputPricePer1M: AIHubConfig.get("ARENA_INPUT_PRICE_PER_1M", ""),
      arenaOutputPricePer1M: AIHubConfig.get("ARENA_OUTPUT_PRICE_PER_1M", ""),
      gigaBaseUrl: AIHubConfig.get("GIGA_BASE_URL", AIHUB_APP.GIGA.DEFAULT_BASE_URL),
      gigaModel: AIHubGigaChat.model(),
      gigaScope: AIHubGigaChat.scope(),
      gigaDailyLimit: AIHubStats.dailyLimit("giga"),
      gigaMonthlyLimit: AIHubStats.monthlyLimit("giga"),
      botUsername: AIHubConfig.get("TG_BOT_USERNAME", ""),
      secretsConfigured: {
        botToken: AIHubConfig.hasSecret("BOT_TOKEN"),
        gigaAuth: AIHubConfig.hasSecret("GIGA_AUTH"),
        arenaKey: AIHubConfig.hasSecret("ARENA_KEY"),
        ownerLinked: AIHubConfig.hasSecret("OWNER_ID")
      },
      calendars: calendars.map(c => ({ id: c.id, name: c.name })),
      advancedCalendarApi: AIHubCalendar.hasAdvancedApi(),
      sheetConnected: AIHubStorage.isSheetAvailable(),
      stats: stats,
      lastPollAt: AIHubConfig.get("LAST_POLL_AT", ""),
      lastSyncAt: AIHubConfig.get("LAST_SYNC_AT", ""),
      recentLogs: AIHubStorage.recentLogs(10),
      queueCount: AIHubTasks.listQueue().filter(j => j.status === "queued").length,
      triggersActive: AIHubInstaller.countTrigger("pollTelegram") > 0
    };
  },

  diagnostics() {
    const tg = AIHubConfig.hasSecret("BOT_TOKEN")
      ? Object.assign(AIHubTelegram.testConnection(), {
          ownerLinked: AIHubConfig.hasSecret("OWNER_ID")
        })
      : { ok: false, error: "BOT_TOKEN не указан", ownerLinked: AIHubConfig.hasSecret("OWNER_ID") };

    const giga = AIHubConfig.hasSecret("GIGA_AUTH")
      ? AIHubGigaChat.testConnection()
      : { ok: false, error: "GIGA_AUTH не указан (локальные функции работают)" };

    let arena = { ok: false, status: "отключена" };
    if (AIHubArena.isEnabled() && AIHubConfig.hasSecret("ARENA_KEY")) {
      const check = AIHubArena.testConnection();
      arena = { ok: check.ok, status: check.ok ? ("OK (" + check.models.length + " моделей)") : check.error };
    } else if (AIHubArena.isEnabled()) {
      arena = { ok: false, status: "включена, но ключ не указан" };
    }

    return {
      version: AIHUB_APP.VERSION,
      timezone: AIHubConfig.timezone(),
      telegram: tg,
      gigachat: giga,
      arena: arena,
      calendars: {
        count: AIHubCalendar.selectedCalendars().length,
        names: AIHubCalendar.selectedCalendars().map(c => c.name),
        advancedApi: AIHubCalendar.hasAdvancedApi()
      },
      triggersActive: AIHubInstaller.countTrigger("pollTelegram") > 0,
      checkedAt: new Date().toISOString()
    };
  },

  /**
   * Сохраняет настройки из Setup.html. Пустые поля секретов НЕ перезаписывают уже сохранённые.
   */
  saveSetup(payload) {
    if (!payload || typeof payload !== "object") {
      return { ok: false, error: "Некорректные данные формы." };
    }

    if (payload.timezone) {
      if (!AIHubSecurity.isValidTimeZone(payload.timezone)) {
        return { ok: false, error: "Некорректный часовой пояс." };
      }
      AIHubConfig.set("TIMEZONE", String(payload.timezone).trim());
    }

    if (payload.botToken && String(payload.botToken).trim()) {
      const tok = String(payload.botToken).trim();
      if (!AIHubSecurity.isValidBotTokenFormat(tok)) {
        return { ok: false, error: "Неверный формат токена Telegram." };
      }
      AIHubConfig.set("BOT_TOKEN", tok);
    }

    if (payload.gigaAuth && String(payload.gigaAuth).trim()) {
      const key = String(payload.gigaAuth).replace(/^Basic\s+/i, "").trim();
      AIHubConfig.set("GIGA_AUTH", key);
      AIHubGigaChat.clearTokenCache();
    }

    if (payload.gigaBaseUrl) {
      const check = AIHubSecurity.validateGigaBaseUrl(payload.gigaBaseUrl);
      if (!check.ok) return { ok: false, error: check.error };
      AIHubConfig.set("GIGA_BASE_URL", check.url);
    }

    if (payload.gigaModel) {
      AIHubConfig.set("GIGA_MODEL", String(payload.gigaModel).trim().slice(0, 80));
    }

    if (payload.gigaScope) {
      AIHubConfig.set("GIGA_SCOPE", String(payload.gigaScope).trim());
      AIHubGigaChat.clearTokenCache();
    }

    if (payload.arenaKey && String(payload.arenaKey).trim()) {
      AIHubConfig.set("ARENA_KEY", String(payload.arenaKey).trim());
      AIHubConfig.cache().remove(AIHubArena.MODELS_CACHE_KEY);
    }

    if (payload.arenaUrl) {
      const aCheck = AIHubSecurity.validateArenaUrl(payload.arenaUrl);
      if (!aCheck.ok) return { ok: false, error: aCheck.error };
      AIHubConfig.set("ARENA_URL", aCheck.url);
    }

    const numFields = [
      ["gigaDailyLimit", "GIGA_DAILY_LIMIT", 100, 10000000],
      ["gigaMonthlyLimit", "GIGA_MONTHLY_LIMIT", 100, 100000000],
      ["arenaDailyLimit", "ARENA_DAILY_LIMIT", 100, 10000000],
      ["arenaMonthlyLimit", "ARENA_MONTHLY_LIMIT", 100, 100000000]
    ];
    numFields.forEach(f => {
      if (payload[f[0]] !== undefined && payload[f[0]] !== "") {
        const n = Number(payload[f[0]]);
        if (Number.isFinite(n) && n >= f[2] && n <= f[3]) {
          AIHubConfig.set(f[1], Math.floor(n));
        }
      }
    });

    if (payload.arenaCodeModel !== undefined) {
      AIHubConfig.set("ARENA_CODE_MODEL", String(payload.arenaCodeModel).trim().slice(0, 100));
    }
    if (payload.arenaStudyModel !== undefined) {
      AIHubConfig.set("ARENA_STUDY_MODEL", String(payload.arenaStudyModel).trim().slice(0, 100));
    }
    if (payload.arenaChatModel !== undefined) {
      AIHubConfig.set("ARENA_CHAT_MODEL", String(payload.arenaChatModel).trim().slice(0, 100));
    }

    const boolFields = [
      ["arenaEnabled", "ARENA_ENABLED"],
      ["calendarWrite", "CALENDAR_WRITE"],
      ["confirmChanges", "CONFIRM_CHANGES"],
      ["historyEnabled", "HISTORY_ENABLED"],
      ["autoRoute", "AUTO_ROUTE"],
      ["economyMode", "ECONOMY_MODE"],
      ["dailyDigestEnabled", "DAILY_DIGEST_ENABLED"]
    ];
    boolFields.forEach(f => {
      if (typeof payload[f[0]] === "boolean") {
        AIHubConfig.set(f[1], payload[f[0]]);
      }
    });

    if (Array.isArray(payload.calendarIds) && payload.calendarIds.length) {
      AIHubCalendar.saveSelectedCalendarsByIds(payload.calendarIds);
    }

    if (payload.arenaEnabled === false && AIHubConfig.provider() === "arena") {
      AIHubConfig.set("PROVIDER", "giga");
    }

    AIHubStorage.logAction("setup_save", "Настройки сохранены через мастер.", "ok");
    return { ok: true, state: this.getState() };
  },

  toggleSetting(key, value) {
    const allowed = {
      provider: () => {
        if (value === "arena" && !AIHubArena.isReady()) {
          return { ok: false, error: "Arena API ещё не настроена или отключена." };
        }
        AIHubConfig.set("PROVIDER", value === "arena" ? "arena" : "giga");
        return { ok: true };
      },
      calendarWrite: () => {
        AIHubConfig.set("CALENDAR_WRITE", Boolean(value));
        return { ok: true };
      },
      autoRoute: () => {
        AIHubConfig.set("AUTO_ROUTE", Boolean(value));
        return { ok: true };
      },
      economyMode: () => {
        AIHubConfig.set("ECONOMY_MODE", Boolean(value));
        return { ok: true };
      },
      dailyDigestEnabled: () => {
        AIHubConfig.set("DAILY_DIGEST_ENABLED", Boolean(value));
        AIHubInstaller.syncTriggers();
        return { ok: true };
      },
      historyEnabled: () => {
        AIHubConfig.set("HISTORY_ENABLED", Boolean(value));
        return { ok: true };
      },
      confirmChanges: () => {
        // В текущей версии подтверждение изменений календаря всегда обязательно в целях безопасности
        AIHubConfig.set("CONFIRM_CHANGES", true);
        return { ok: true };
      }
    };
    if (!allowed[key]) {
      return { ok: false, error: "Недопустимый переключатель." };
    }
    const res = allowed[key]();
    if (!res.ok) return res;
    AIHubStorage.logAction("toggle", key + " -> " + String(value), "ok");
    return { ok: true, state: this.getState() };
  },

  /**
   * Автоматически ищет и подключает стандартные календари (Биология, Русский, Учёба, Химия).
   */
  connectDefaultCalendars() {
    try {
      const res = AIHubCalendar.autoConnectDefaults();
      const available = AIHubCalendar.listAvailableCalendars();
      AIHubStorage.logAction(
        "calendar_connect",
        "Подключено стандартных календарей: " + res.selected.length,
        res.selected.length ? "ok" : "warn"
      );
      return {
        ok: true,
        selected: res.selected,
        report: res.report,
        available: available,
        state: this.getState()
      };
    } catch (e) {
      return { ok: false, error: AIHubSecurity.sanitizeError(e) };
    }
  },

  /**
   * Генерирует одноразовую Deep Link ссылку для привязки владельца в Telegram.
   * Существующий webhook не перезаписывается.
   */
  createTelegramLink(tokenOverride) {
    if (AIHubConfig.hasSecret("OWNER_ID")) {
      return {
        ok: true,
        alreadyLinked: true,
        username: AIHubConfig.get("TG_BOT_USERNAME", ""),
        deepLink: null,
        deepLinkCommand: null,
        linkCommand: null,
        state: this.getState()
      };
    }

    const candidate = tokenOverride ? String(tokenOverride).trim() : "";
    const hasSaved = AIHubConfig.hasSecret("BOT_TOKEN");
    if (!candidate && !hasSaved) {
      return { ok: false, error: "Сначала введите BOT_TOKEN и проверьте подключение Telegram." };
    }

    const check = AIHubTelegram.testConnection(candidate || undefined);
    if (!check.ok) {
      return { ok: false, error: check.error };
    }
    if (check.hasWebhook) {
      return { ok: false, error: check.webhookWarning };
    }

    if (candidate) {
      AIHubConfig.set("BOT_TOKEN", candidate);
    }
    if (check.username) {
      AIHubConfig.set("TG_BOT_USERNAME", check.username);
    }

    const link = AIHubSecurity.createLinkCode(check.username);
    AIHubStorage.logAction("owner_link_code", "Сгенерирована одноразовая Deep Link ссылка.", "ok");
    return {
      ok: true,
      alreadyLinked: false,
      username: check.username || "",
      deepLink: link.deepLink,
      deepLinkCommand: link.deepLinkCommand,
      linkCommand: link.linkCommand,
      expiresAt: link.expiresAt,
      triggersActive: AIHubInstaller.countTrigger("pollTelegram") > 0,
      state: this.getState()
    };
  }
};

// Глобальные RPC-обёртки для google.script.run в Setup.html и Dashboard.html
function setup_getState() { return AIHubDashboard.getState(); }
function setup_testTelegram(token) { return AIHubTelegram.testConnection(token); }
function setup_createTelegramLink(token) { return AIHubDashboard.createTelegramLink(token); }
function setup_testGigaChat(authKey) { return AIHubGigaChat.testConnection(authKey); }
function setup_testArena(apiKey, url) { return AIHubArena.testConnection(apiKey, url); }
function setup_connectCalendars() { return AIHubDashboard.connectDefaultCalendars(); }
function setup_listCalendars() { return AIHubCalendar.listAvailableCalendars(); }
function setup_saveAndInstall(payload) {
  const saved = AIHubDashboard.saveSetup(payload);
  if (!saved.ok) return saved;
  try {
    const inst = AIHubInstaller.install();
    return { ok: true, install: inst, state: AIHubDashboard.getState() };
  } catch (e) {
    return { ok: false, error: AIHubSecurity.sanitizeError(e) };
  }
}
function setup_diagnostics() { return AIHubDashboard.diagnostics(); }
function dash_getState() { return AIHubDashboard.getState(); }
function dash_toggle(key, value) { return AIHubDashboard.toggleSetting(key, value); }
function dash_diagnostics() { return AIHubDashboard.diagnostics(); }
function dash_exportSafe() { return AIHubConfig.exportSafe(); }
function dash_clearHistory() {
  AIHubMemory.clearAll();
  return { ok: true, state: AIHubDashboard.getState() };
}

// ── Финансовый модуль и скорость (v1.5.0, без возврата секретов) ──

function dash_getFinanceState() {
  var arenaSum = HubFinanceLedger.summary("arena");
  var gigaSum = HubFinanceLedger.summary("gigachat");
  return {
    arena: {
      configured: AIHubConfig.hasSecret("ARENA_KEY"),
      enabled: AIHubArena.isEnabled(),
      balance: arenaSum.balance,
      balanceFormatted: HubFinanceConfig.formatMoneyNano(arenaSum.balanceNano, arenaSum.currency || HubFinanceConfig.get("ARENA_CURRENCY")),
      currency: arenaSum.currency || HubFinanceConfig.get("ARENA_CURRENCY") || "USD",
      syncedAt: arenaSum.syncedAt,
      bonusExpiresAt: arenaSum.bonusExpiresAt || "",
      knownSpentFormatted: arenaSum.pricedRequests > 0 ? HubFinanceConfig.formatMoneyNano(arenaSum.knownSpentNano, arenaSum.currency) : "Нет данных",
      requests: arenaSum.requests,
      unknownCosts: arenaSum.unknownCosts,
      forecast: arenaSum.forecast,
      dailySpendLimit: HubFinanceConfig.get("ARENA_DAILY_SPEND_LIMIT") || "",
      monthlySpendLimit: HubFinanceConfig.get("ARENA_MONTHLY_SPEND_LIMIT") || "",
      maxRequestCost: HubFinanceConfig.get("ARENA_MAX_REQUEST_COST") || "",
      minBalance: HubFinanceConfig.get("ARENA_MIN_BALANCE") || "",
      initialized: arenaSum.initialized
    },
    giga: {
      configured: AIHubConfig.hasSecret("GIGA_AUTH"),
      scope: HubFinanceConfig.get("GIGA_SCOPE"),
      apiBase: HubFinanceConfig.get("GIGA_API_BASE"),
      balanceVerified: HubFinanceConfig.bool("GIGA_BALANCE_ENDPOINT_VERIFIED"),
      dailyUsed: AIHubStats.usedToday("giga"),
      dailyLimit: AIHubStats.dailyLimit("giga"),
      monthlyUsed: AIHubStats.usedMonth("giga"),
      monthlyLimit: AIHubStats.monthlyLimit("giga"),
      initialized: gigaSum.initialized
    },
    safety: {
      blockUnknownPricing: HubFinanceConfig.bool("BLOCK_UNKNOWN_PRICING"),
      noAutoSwitch: true,
      notifyExpenses: HubFinanceConfig.bool("NOTIFY_EXPENSES"),
      alert50: HubFinanceConfig.bool("ALERT_50"),
      alert75: HubFinanceConfig.bool("ALERT_75"),
      alert90: HubFinanceConfig.bool("ALERT_90")
    },
    prices: HubFinancePricing.listPrices(),
    speed: AIHubPerf.summary()
  };
}

function dash_saveFinanceSettings(payload) {
  if (!payload || typeof payload !== "object" || payload.confirmed !== true) {
    return { ok: false, error: "Требуется явное подтверждение изменения финансовых настроек." };
  }

  var numKeys = [
    ["dailySpendLimit", "ARENA_DAILY_SPEND_LIMIT"],
    ["monthlySpendLimit", "ARENA_MONTHLY_SPEND_LIMIT"],
    ["maxRequestCost", "ARENA_MAX_REQUEST_COST"],
    ["minBalance", "ARENA_MIN_BALANCE"]
  ];
  for (var i = 0; i < numKeys.length; i++) {
    var field = numKeys[i][0];
    var prop = numKeys[i][1];
    if (payload[field] !== undefined) {
      var raw = String(payload[field]).trim();
      if (raw === "") {
        HubFinanceConfig.set(prop, "");
      } else {
        var n = Number(raw.replace(",", "."));
        if (!Number.isFinite(n) || n < 0) {
          return { ok: false, error: "Некорректное числовое значение для поля " + field + "." };
        }
        HubFinanceConfig.set(prop, n);
      }
    }
  }

  if (payload.currency !== undefined) {
    var cur = String(payload.currency || "USD").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
    if (cur) HubFinanceConfig.set("ARENA_CURRENCY", cur);
  }
  if (payload.bonusExpiresAt !== undefined) {
    HubFinanceConfig.set("ARENA_BONUS_EXPIRES", String(payload.bonusExpiresAt || "").trim().slice(0, 32));
  }

  var boolKeys = [
    ["blockUnknownPricing", "BLOCK_UNKNOWN_PRICING"],
    ["notifyExpenses", "NOTIFY_EXPENSES"],
    ["alert50", "ALERT_50"],
    ["alert75", "ALERT_75"],
    ["alert90", "ALERT_90"]
  ];
  boolKeys.forEach(function (pair) {
    if (typeof payload[pair[0]] === "boolean") {
      HubFinanceConfig.set(pair[1], pair[0] === "noAutoSwitch" ? false : payload[pair[0]]);
    }
  });

  HubFinanceLedger.invalidateSummary("arena");
  HubFinanceLedger.invalidateSummary("gigachat");
  AIHubStorage.logAction("finance_settings", "Финансовые настройки обновлены владельцем.", "ok");
  return { ok: true, finance: dash_getFinanceState() };
}

function dash_syncBalance(provider, amount, currency, bonusExpiresAt, confirmed) {
  if (confirmed !== true) {
    return { ok: false, error: "Подтвердите ручную синхронизацию баланса." };
  }
  try {
    var res = HubFinanceLedger.setBalance(provider, amount, currency, bonusExpiresAt);
    AIHubStorage.logAction("finance_sync", "Баланс " + provider + " синхронизирован вручную (" + res.currency + ").", "ok");
    return { ok: true, result: res, finance: dash_getFinanceState() };
  } catch (e) {
    return { ok: false, error: AIHubSecurity.sanitizeError(e) };
  }
}

function dash_saveModelPrice(provider, model, input, output, cachedInput, currency, source) {
  try {
    var rec = HubFinancePricing.savePrice(provider, model, {
      input: input,
      output: output,
      cachedInput: (cachedInput === "" || cachedInput === undefined) ? null : cachedInput,
      currency: currency || "USD",
      source: source || "manual"
    });
    AIHubStorage.logAction("finance_price", "Сохранён тариф " + rec.provider + ":" + rec.model, "ok");
    return { ok: true, record: rec, finance: dash_getFinanceState() };
  } catch (e) {
    return { ok: false, error: AIHubSecurity.sanitizeError(e) };
  }
}

function dash_deleteModelPrice(provider, model) {
  HubFinancePricing.deletePrice(provider, model);
  AIHubStorage.logAction("finance_price_del", "Удалён тариф " + provider + ":" + model, "ok");
  return { ok: true, finance: dash_getFinanceState() };
}

function dash_checkGiga() {
  return { ok: true, report: HubProviderDiagnostics.checkGiga({ enforceCooldown: false }) };
}

function dash_checkArena() {
  return { ok: true, report: HubProviderDiagnostics.checkArena({ enforceCooldown: false }) };
}

function dash_fetchGigaBalance() {
  try {
    var bal = HubGigaConnection.getBalance();
    return { ok: true, balance: bal };
  } catch (e) {
    var code = AIHubSecurity.sanitizeError(e);
    return { ok: false, code: code, error: HubProviderDiagnostics.explain(code) };
  }
}

function dash_initFinanceLedger() {
  try {
    var res = HubFinanceLedger.initialize();
    return { ok: true, result: res, finance: dash_getFinanceState() };
  } catch (e) {
    return { ok: false, error: AIHubSecurity.sanitizeError(e) };
  }
}

function dash_syncArenaWallet(wallet, amount, currency, confirmed) {
  if (confirmed !== true) {
    return { ok: false, error: "Подтвердите ручную синхронизацию кошелька." };
  }
  try {
    var res = HubFinanceLedger.setWalletBalance(wallet, amount, currency);
    AIHubStorage.logAction("finance_wallet", "Кошелёк Arena (" + wallet + ") синхронизирован.", "ok");
    return { ok: true, result: res, wallets: HubFinanceLedger.walletsSummary() };
  } catch (e) {
    return { ok: false, error: AIHubSecurity.sanitizeError(e) };
  }
}

// ── Telegram Mini App (v2.0, только HTTPS и подтверждённый URL) ──

function dash_getMiniAppState() {
  return {
    miniApp: AIHubMiniApp.statusInfo(),
    wallets: HubFinanceLedger.walletsSummary()
  };
}

function dash_saveMiniAppSettings(payload) {
  if (!payload || typeof payload !== "object") {
    return { ok: false, error: "Некорректные данные." };
  }
  var url = String(payload.url || "").trim();
  if (url && !AIHubMiniApp.isValidHttpsUrl(url)) {
    return { ok: false, error: "Разрешён только валидный публичный HTTPS-адрес (HTTP и localhost запрещены)." };
  }
  if (payload.mode === "keyboard" || payload.mode === "backend") {
    AIHubConfig.set("MINI_APP_MODE", payload.mode);
  }
  if (url) {
    AIHubConfig.set("MINI_APP_URL", url);
    if (payload.approveUrl === true) {
      AIHubConfig.set("MINI_APP_APPROVED_URL", url);
    }
  }
  if (typeof payload.enabled === "boolean") {
    if (payload.enabled) {
      var info = AIHubMiniApp.statusInfo();
      if (!info.urlValidHttps || !info.urlApproved) {
        return { ok: false, error: "Чтобы включить Mini App, сначала укажите и подтвердите точный HTTPS URL." };
      }
    }
    AIHubConfig.set("MINI_APP_ENABLED", payload.enabled ? "true" : "false");
  }
  AIHubStorage.logAction("miniapp_settings", "Настройки Mini App обновлены.", "ok");
  return { ok: true, miniApp: AIHubMiniApp.statusInfo() };
}

function dash_checkMiniAppUrl(urlOverride) {
  var target = String(urlOverride || AIHubConfig.get("MINI_APP_URL", "")).trim();
  if (!AIHubMiniApp.isValidHttpsUrl(target)) {
    return { ok: false, error: "Неверный HTTPS-адрес приложения." };
  }
  try {
    var resp = UrlFetchApp.fetch(target, {
      method: "get",
      muteHttpExceptions: true,
      validateHttpsCertificates: true,
      followRedirects: true
    });
    var code = resp.getResponseCode();
    return { ok: code >= 200 && code < 400, status: code, url: target };
  } catch (e) {
    return { ok: false, error: "Не удалось открыть HTTPS-адрес приложения." };
  }
}

function dash_sendMiniAppKeyboard() {
  try {
    if (!AIHubConfig.hasSecret("OWNER_ID")) {
      return { ok: false, error: "Сначала привяжите владельца Telegram." };
    }
    AIHubTelegram.send("🚀 Клавиатура запуска AI Hub Mini App обновлена.", AIHubMiniApp.keyboard());
    return { ok: true };
  } catch (e) {
    return { ok: false, error: AIHubSecurity.sanitizeError(e) };
  }
}

function dash_disableMiniApp() {
  AIHubConfig.set("MINI_APP_ENABLED", "false");
  if (AIHubConfig.hasSecret("OWNER_ID")) {
    try {
      AIHubTelegram.send("⌨️ Mini App отключено. Возвращена обычная клавиатура AI Hub.", AIHubKeyboard.main());
    } catch (ignored) {
      // не критично
    }
  }
  AIHubStorage.logAction("miniapp_disable", "Mini App отключено, обычная клавиатура восстановлена.", "ok");
  return { ok: true, miniApp: AIHubMiniApp.statusInfo() };
}

// ====================================================================
// МОДУЛЬ: src/Installer.gs
// ====================================================================

/**
 * AI Hub — установщик, управление триггерами без дублирования и ежедневная сводка.
 */

const AIHubInstaller = {
  countTrigger(handlerName) {
    return ScriptApp.getProjectTriggers().filter(t =>
      t.getHandlerFunction() === handlerName
    ).length;
  },

  deleteTriggers(handlerName) {
    let removed = 0;
    ScriptApp.getProjectTriggers().forEach(t => {
      if (t.getHandlerFunction() === handlerName) {
        ScriptApp.deleteTrigger(t);
        removed++;
      }
    });
    return removed;
  },

  syncTriggers() {
    // 1. Polling Telegram каждую минуту (без дублирования)
    this.deleteTriggers("pollTelegram");
    ScriptApp.newTrigger("pollTelegram")
      .timeBased()
      .everyMinutes(1)
      .create();

    // 2. Очередь задач и очистка устаревшей памяти каждые 15 минут
    this.deleteTriggers("processTaskQueue");
    ScriptApp.newTrigger("processTaskQueue")
      .timeBased()
      .everyMinutes(15)
      .create();

    // 3. Опциональная ежедневная сводка расписания
    this.deleteTriggers("dailyDigest");
    if (AIHubConfig.dailyDigestEnabled()) {
      const hour = Math.max(0, Math.min(23, AIHubConfig.getNum("DAILY_DIGEST_HOUR", 8)));
      ScriptApp.newTrigger("dailyDigest")
        .timeBased()
        .everyDays(1)
        .atHour(hour)
        .inTimezone(AIHubConfig.timezone())
        .create();
    }
  },

  install() {
    if (!AIHubConfig.hasSecret("BOT_TOKEN")) {
      throw new Error("SETUP_NO_BOT_TOKEN");
    }

    const tz = AIHubConfig.timezone();
    const scriptTz = Session.getScriptTimeZone();
    if (scriptTz !== tz) {
      throw new Error("SETUP_TZ_MISMATCH_" + scriptTz);
    }

    const tgCheck = AIHubTelegram.testConnection();
    if (!tgCheck.ok) {
      throw new Error("SETUP_TG_FAILED");
    }
    if (tgCheck.hasWebhook) {
      throw new Error("SETUP_WEBHOOK_EXISTS");
    }
    if (tgCheck.username) {
      AIHubConfig.set("TG_BOT_USERNAME", tgCheck.username);
    }

    // Если календари ещё не выбраны вручную, пробуем найти 4 стандартных
    if (!AIHubCalendar.selectedCalendars().length) {
      AIHubCalendar.autoConnectDefaults();
    }

    // Значения по умолчанию (GigaChat активен, Arena отключена, календарь только для чтения)
    if (!AIHubConfig.get("PROVIDER", "")) AIHubConfig.set("PROVIDER", "giga");
    if (!AIHubConfig.get("MODE", "")) AIHubConfig.set("MODE", "auto");
    if (!AIHubConfig.get("ARENA_ENABLED", "")) AIHubConfig.set("ARENA_ENABLED", "false");
    if (!AIHubConfig.get("CALENDAR_WRITE", "")) AIHubConfig.set("CALENDAR_WRITE", "false");
    if (!AIHubConfig.get("CONFIRM_CHANGES", "")) AIHubConfig.set("CONFIRM_CHANGES", "true");
    if (!AIHubConfig.get("AUTO_ROUTE", "")) AIHubConfig.set("AUTO_ROUTE", "true");

    this.syncTriggers();

    let link = { alreadyLinked: true, code: null, deepLink: null, deepLinkCommand: null, linkCommand: null };
    if (!AIHubConfig.hasSecret("OWNER_ID")) {
      link = AIHubSecurity.createLinkCode(tgCheck.username);
    } else {
      try {
        AIHubTelegram.send("✅ AI Hub v" + AIHUB_APP.VERSION + " установлен и готов к работе.", AIHubKeyboard.main());
      } catch (e) {
        AIHubSecurity.safeLog("warn", "INSTALL_NOTIFY_FAILED");
      }
    }

    AIHubStorage.logAction("install", "Установка завершена @" + tgCheck.username, "ok");

    return {
      ok: true,
      username: tgCheck.username,
      calendars: AIHubCalendar.selectedCalendars().map(c => c.name),
      linkUrl: link.deepLink || null,
      deepLinkCommand: link.deepLinkCommand || null,
      linkCommand: link.linkCommand || null,
      alreadyLinked: link.alreadyLinked
    };
  },

  stop() {
    const r1 = this.deleteTriggers("pollTelegram");
    const r2 = this.deleteTriggers("processTaskQueue");
    const r3 = this.deleteTriggers("dailyDigest");
    AIHubStorage.logAction("stop", "Триггеры остановлены (" + (r1 + r2 + r3) + ")", "ok");
    return { stopped: r1 + r2 + r3 };
  },

  restart() {
    this.syncTriggers();
    AIHubStorage.logAction("restart", "Триггеры перезапущены.", "ok");
    return { ok: true };
  }
};

// Глобальные функции, доступные из редактора Google Apps Script и триггеров
function install() {
  return AIHubInstaller.install();
}

function restartBot() {
  return AIHubInstaller.restart();
}

function stopBot() {
  return AIHubInstaller.stop();
}

function createLinkCode(botUsername) {
  return AIHubSecurity.createLinkCode(botUsername);
}

function connectCalendars() {
  return AIHubCalendar.autoConnectDefaults();
}

function testGigaChat() {
  const res = AIHubGigaChat.testConnection();
  console.log(res.ok ? "✅ Авторизация GigaChat работает." : ("❌ " + res.error));
  return res;
}

function testArena() {
  const res = AIHubArena.testConnection();
  console.log(res.ok ? "✅ Arena API доступна (без генерации)." : ("❌ " + res.error));
  return res;
}

function runDiagnostics() {
  return AIHubDashboard.diagnostics();
}

function pollTelegram() {
  return AIHubTelegram.poll({ onUpdate: AIHubMain.handleUpdate.bind(AIHubMain) });
}

function processTaskQueue() {
  return AIHubTasks.processQueue();
}

function dailyDigest() {
  if (!AIHubConfig.dailyDigestEnabled() || !AIHubConfig.hasSecret("OWNER_ID")) return;
  try {
    AIHubTelegram.send(
      "🌅 Доброе утро! Вот расписание на сегодня:\n\n" + AIHubCalendar.formatDaySchedule(0),
      AIHubKeyboard.calendarQuick()
    );
  } catch (e) {
    AIHubSecurity.safeLog("error", "DAILY_DIGEST_ERROR: " + AIHubSecurity.sanitizeError(e));
  }
}

// ====================================================================
// МОДУЛЬ: src/Main.gs
// ====================================================================

/**
 * AI Hub — главный диспетчер входящих обновлений Telegram (сообщения и inline-кнопки).
 */

const AIHubMain = {
  handleUpdate(update) {
    if (!update) return;

    const message = update.message;
    const query = update.callback_query;

    // Если владелец ещё не привязан — принимаем ТОЛЬКО Deep Link (/start link_<код>) или /link <код> в личке
    if (!AIHubConfig.hasSecret("OWNER_ID")) {
      if (message && message.text) {
        const linked = AIHubSecurity.tryLinkOwner(message);
        if (linked.linked) {
          AIHubTelegram.send(
            "✅ Владелец успешно привязан!\n\n" +
            "◈ AI Hub v" + AIHUB_APP.VERSION + "\n" +
            "Провайдер: " + AIHubConfig.providerLabel() + "\n" +
            "Календарь: только чтение (безопасный режим)\n\n" +
            "Напиши /start или нажми кнопку ниже.",
            AIHubKeyboard.main()
          );
          AIHubStorage.logAction("owner_link", "Владелец успешно привязан.", "ok");
        }
      }
      return;
    }

    if (query) {
      if (!AIHubSecurity.isOwnerCallback(query)) return;
      AIHubTelegram.answerCallback(query.id);
      this.handleCallback(query.data || "", query.message && query.message.message_id);
      return;
    }

    if (!message) return;
    if (!AIHubSecurity.isOwnerMessage(message)) return;

    // Приоритет Mini App web_app_data: обрабатывается ДО проверки message.text!
    if (typeof AIHubMiniApp !== "undefined" && AIHubMiniApp.hasWebAppData(message)) {
      const startedMa = Date.now();
      AIHubMiniApp.handle(message, {
        reply: (txt) => AIHubTelegram.send(txt),
        localCommand: (req) => this.handleLocalMiniAppCommand(req.command, startedMa, message.date),
        createEvent: (req) => this.startCreateEventDraftFromMiniApp(req, message.from.id),
        preparePrompt: (req) => {
          const pending = AIHubMiniApp.storePendingTask(req);
          AIHubTelegram.send(pending.previewText, pending.markup);
        }
      });
      return;
    }

    if (!message.text) return;
    this.handleMessage(message);
  },

  handleLocalMiniAppCommand(command, startedAt, msgDateSec) {
    AIHubStats.incLocal();
    const start = startedAt || Date.now();
    let handled = true;
    const cmd = String(command || "").trim();

    if (cmd === "/today") { AIHubConfig.set("LAST_CAL_ACTION", "view_schedule"); AIHubTelegram.send(AIHubCalendar.formatDaySchedule(0), AIHubKeyboard.calendarQuick()); }
    else if (cmd === "/tomorrow") { AIHubConfig.set("LAST_CAL_ACTION", "view_schedule"); AIHubTelegram.send(AIHubCalendar.formatDaySchedule(1), AIHubKeyboard.calendarQuick()); }
    else if (cmd === "/week") { AIHubConfig.set("LAST_CAL_ACTION", "view_schedule"); AIHubTelegram.send(AIHubCalendar.formatWeekSchedule(), AIHubKeyboard.calendarQuick()); }
    else if (cmd === "/next") AIHubTelegram.send(AIHubCalendar.formatNextEvent());
    else if (cmd === "/free") AIHubTelegram.send(AIHubCalendar.formatFreeSlots(0));
    else if (cmd === "/homework") AIHubTelegram.send(AIHubCalendar.formatHomework());
    else if (cmd === "/conflicts") AIHubTelegram.send(AIHubCalendar.formatConflicts());
    else if (cmd === "/duplicates") AIHubTelegram.send(AIHubCalendar.formatDuplicates());
    else if (cmd === "/calendar_audit") AIHubTelegram.send(AIHubCalendar.formatAudit());
    else if (cmd === "/pending") AIHubTelegram.send(this.formatPendingStatus());
    else if (cmd === "/models") AIHubTelegram.send(AIHubArena.formatModelsList());
    else if (cmd === "/model_status") AIHubTelegram.send(AIHubArena.formatModelStatus());
    else if (cmd === "/stats") AIHubTelegram.send(AIHubStats.formatTelegram());
    else if (cmd === "/help") AIHubTelegram.send(AIHubMiniApp.formatHelp(), AIHubKeyboard.main());
    else {
      const fin = HubFinanceLocalEngine.handle(cmd, { fromTelegram: true });
      if (fin && fin.handled) {
        AIHubTelegram.send(fin.text, fin.markup || HubFinanceKeyboard.main());
      } else {
        handled = false;
        AIHubTelegram.send("⚠️ Локальная команда «" + cmd + "» не поддерживается.");
      }
    }

    AIHubPerf.record({
      telegramMessageTime: msgDateSec ? msgDateSec * 1000 : 0,
      processingStartedAt: start,
      command: "ma:" + cmd,
      provider: "local",
      totalMs: Date.now() - start,
      error: !handled
    });
  },

  formatSettings() {
    const cals = AIHubCalendar.selectedCalendars();
    return (
      "⚙️ AI Hub v" + AIHUB_APP.VERSION + "\n\n" +
      "Провайдер: " + AIHubConfig.providerLabel() + "\n" +
      "Режим: " + AIHubConfig.mode() + "\n" +
      "Часовой пояс: " + AIHubConfig.timezone() + "\n" +
      "Экономичный режим: " + (AIHubConfig.economyMode() ? "вкл" : "выкл") + "\n" +
      "Автомаршрутизация: " + (AIHubConfig.autoRouteEnabled() ? "вкл" : "выкл") + "\n" +
      "Хранение истории: " + (AIHubConfig.historyEnabled() ? "вкл" : "выкл") + "\n\n" +
      "GigaChat: " + (AIHubConfig.hasSecret("GIGA_AUTH") ? ("ключ указан · " + AIHubGigaChat.model()) : "не настроен") + "\n" +
      "Arena API: " + (AIHubArena.isReady() ? "настроена (ручное переключение)" : "отключена") + "\n" +
      "Изменение календаря: " + (AIHubConfig.calendarWriteEnabled() ? "включено" : "отключено") + "\n" +
      "Calendar API v3 (повторения): " + (AIHubCalendar.hasAdvancedApi() ? "включён" : "не включён") + "\n\n" +
      "📅 Календари (" + cals.length + "):\n" +
      (cals.length ? cals.map(c => "• " + c.name).join("\n") : "• Не подключены")
    );
  },

  switchProvider(target) {
    if (target === "arena") {
      if (!AIHubArena.isReady()) {
        AIHubTelegram.send(
          "🔒 Arena API ещё не настроена или отключена.\n" +
          "GigaChat остаётся активным. Автоматического переключения нет."
        );
        return;
      }
      AIHubConfig.set("PROVIDER", "arena");
      AIHubStorage.logAction("provider", "Переключено на Arena API.", "ok");
      AIHubTelegram.send(
        "🔵 Провайдер переключён на Arena API.\n\n" +
        "⚠️ Внимание: новые запросы могут расходовать баланс Arena."
      );
      return;
    }
    AIHubConfig.set("PROVIDER", "giga");
    AIHubStorage.logAction("provider", "Переключено на GigaChat.", "ok");
    const configured = AIHubConfig.hasSecret("GIGA_AUTH");
    let reachableText = "";
    if (!configured) {
      reachableText = "Ключ GIGA_AUTH не задан (configured=false).";
    } else {
      const scope = (typeof HubGigaConnection !== "undefined") ? HubGigaConnection.resolvedScope() : "GIGACHAT_API_PERS";
      const netErrKey = "hub_giga_net_err_" + HubFinanceConfig.sha256Short(scope, 12);
      const cachedErr = AIHubConfig.cache().get(netErrKey);
      if (cachedErr) {
        reachableText = "⚠️ GigaChat выбран, но подключение сейчас недоступно (" + cachedErr + "). Локальные команды продолжают работать. Автоперехода на Arena нет.";
      } else {
        reachableText = "selected=true · configured=true (для проверки доступности: /check_giga).";
      }
    }
    AIHubTelegram.send(
      "🟢 GigaChat выбран.\n" + reachableText + "\nОбращения к Arena API остановлены."
    );
  },

  formatPendingStatus() {
    const pending = AIHubConfig.getJson(AIHubCalendarPlanner.PENDING_KEY, null);
    if (pending && Date.now() <= pending.expires) {
      return AIHubCalendarPlanner.formatPreview(pending);
    }
    const owner = AIHubConfig.get("OWNER_ID", "");
    if (owner && typeof AIHubConversationState !== "undefined") {
      const st = AIHubConversationState.get(owner);
      if (st) {
        const prompt = AIHubConversationState.currentPrompt(owner) || "";
        return "⏳ Есть незавершённое действие (" + st.state + ").\n" + prompt + "\nОтменить: /cancel";
      }
    }
    const last = AIHubConfig.get("LAST_CAL_ACTION", "");
    if (last === "view_schedule") {
      return "⚠️ Сейчас нет подготовленных изменений. Предыдущий запрос привёл только к просмотру расписания. Давай сначала составим план.";
    }
    return "ℹ️ Нет ожидающих планов или черновиков изменений календаря.";
  },

  promptDraftStep(userId, draft) {
    if (!draft.date) {
      AIHubConversationState.save(userId, "WAITING_FOR_DATE", draft.id);
      AIHubTelegram.send(
        "📅 Создание события\n\n📝 " + draft.title + "\n📆 Дата не указана\n\nНа какую дату запланировать? (например: завтра, 25.12.2026)"
      );
      return;
    }
    if (!draft.calendarId && draft.requiresCalendarSelection) {
      const cals = AIHubCalendar.writableCalendarsMetadata();
      AIHubConversationState.save(userId, "WAITING_FOR_CALENDAR", draft.id);
      AIHubTelegram.send(
        "📅 Создание события\n\n📝 " + draft.title + "\n📆 " + draft.date + "\n\nВ какой календарь добавить событие?",
        AIHubKeyboard.calendarPicker(draft.id, cals)
      );
      return;
    }
    const calLabel = draft.calendarName || "Личный";
    if (!draft.allDay && !draft.time) {
      AIHubConversationState.save(userId, "WAITING_FOR_TIME", draft.id);
      AIHubTelegram.send(
        "📅 Создание события\n\n📝 " + draft.title + "\n📆 " + draft.date + "\n📂 " + calLabel + "\n🕐 Время не указано\n\nКогда запланировать?\n\n⚡ Использовано 0 токенов.",
        AIHubKeyboard.timePicker(draft.id)
      );
      return;
    }
    if (!draft.allDay && !draft.durationMinutes) {
      AIHubConversationState.save(userId, "WAITING_FOR_DURATION", draft.id);
      AIHubTelegram.send(
        "📅 Создание события\n\n📝 " + draft.title + "\n📆 " + draft.date + " в " + draft.time + "\n📂 " + calLabel + "\n\nСколько времени займёт задача?",
        AIHubKeyboard.durationPicker(draft.id)
      );
      return;
    }
    AIHubConversationState.save(userId, "WAITING_FOR_PLAN_CONFIRMATION", draft.id);
    const whenText = draft.allDay
      ? (draft.date + " (Весь день)")
      : (draft.date + " · " + draft.time + " (" + draft.durationMinutes + " мин.)");
    AIHubTelegram.send(
      "📅 Предварительный просмотр\n\n📝 " + draft.title + "\n📆 " + whenText + "\n📂 " + calLabel +
      "\n\nДобавить в Google Calendar?\n⚡ Использовано 0 токенов.",
      AIHubKeyboard.draftConfirm(draft.id)
    );
  },

  startCreateEventDraft(rawText, userId, preset) {
    const parsed = preset || AIHubCalendarNaturalParser.parse(rawText, new Date());
    const meta = AIHubCalendar.writableCalendarsMetadata();
    const picked = AIHubSmartCalendarSelector.resolve(
      preset && preset.calendarCategory ? (preset.calendarCategory + " " + parsed.title) : (parsed.title || rawText),
      meta
    );
    const draft = AIHubConversationState.saveDraft(userId, {
      kind: "create",
      title: parsed.title || "Новая задача",
      date: parsed.date || null,
      time: parsed.time ? (typeof parsed.time === "string" ? parsed.time : parsed.time.formatted) : null,
      durationMinutes: parsed.durationMinutes || null,
      allDay: Boolean(parsed.allDay),
      recurring: Boolean(parsed.recurring),
      calendarId: picked.calendarId || null,
      calendarName: picked.calendar || null,
      requiresCalendarSelection: Boolean(picked.requiresSelection)
    });
    AIHubConfig.set("LAST_CAL_ACTION", "draft_created");
    this.promptDraftStep(userId, draft);
  },

  startCreateEventDraftFromMiniApp(req, userId) {
    this.startCreateEventDraft(req.title, userId, {
      title: req.title,
      date: req.date,
      time: req.time,
      durationMinutes: req.durationMinutes,
      allDay: req.allDay,
      recurring: req.recurring,
      calendarCategory: req.calendarCategory
    });
  },

  handleRebuildSchedule(rawText, userId) {
    const parsed = AIHubCalendarNaturalParser.parse(rawText, new Date());
    if (!parsed.date || !parsed.time) {
      AIHubTelegram.send(
        "📅 Чтобы безопасно перестроить расписание без лишних догадок, уточни:\n" +
        "• предмет или событие;\n• день недели / дату;\n• время начала (ЧЧ:ММ) и длительность.\n\nИзменения не внесены. ⚡ Использовано 0 токенов."
      );
      return;
    }
    const dur = parsed.durationMinutes || 60;
    const tz = AIHubConfig.timezone();
    const start = AIHubCalendar.zonedDate(parsed.date, parsed.time.hour, parsed.time.minute, tz);
    const end = new Date(start.getTime() + dur * 60000);
    let existing = [];
    try {
      existing = AIHubCalendar.eventsForDay(parsed.date).events.map(e =>
        Object.assign({}, e, { protected: AIHubCalendar.isProtectedTitle(e.title) })
      );
    } catch (ignored) {
      existing = [];
    }
    const conflicts = AIHubCalendarCleanup.checkCandidate({
      title: parsed.subject || parsed.title || "Занятие",
      start: start,
      end: end
    }, existing);

    const draft = AIHubConversationState.saveDraft(userId, {
      kind: "rebuild",
      title: parsed.subject ? (parsed.subject + " — занятие") : (parsed.title || "Занятие"),
      date: parsed.date,
      time: parsed.time.formatted,
      durationMinutes: dur,
      recurring: Boolean(parsed.recurring),
      calendarId: null,
      calendarName: parsed.subject || "Личный",
      conflicts: conflicts.map(c => ({ title: c.event.title, minutes: c.minutes, protected: c.protected }))
    });
    AIHubConfig.set("LAST_CAL_ACTION", "plan_created");

    if (conflicts.length) {
      const hasProt = conflicts.some(c => c.protected);
      AIHubConversationState.save(userId, "WAITING_FOR_CONFLICT_RESOLUTION", draft.id);
      const lines = [
        "⚠️ Обнаружен конфликт расписания",
        "",
        "Новое занятие: " + (parsed.subject || draft.title) + " · " + parsed.date + " " + parsed.time.formatted + "–" + AIHubCalendar.fmt(end),
        "",
        "В это время запланировано:"
      ];
      conflicts.forEach(c => {
        lines.push((c.protected ? "🛡 " : "• ") + c.event.title + " — " + AIHubCalendar.fmt(c.event.start) + "–" + AIHubCalendar.fmt(c.event.end) + " (пересечение " + c.minutes + " мин.)");
      });
      if (hasProt) {
        lines.push("", "Защищённое событие нельзя сдвигать автоматически.");
      }
      lines.push("", "Как поступить? И применить только к ближайшему разу или ко всем будущим?");
      lines.push("⚡ Использовано 0 токенов.");
      AIHubTelegram.send(lines.join("\n"), AIHubKeyboard.conflictChoices(draft.id));
      return;
    }

    AIHubConversationState.save(userId, "WAITING_FOR_PLAN_CONFIRMATION", draft.id);
    AIHubTelegram.send(
      "📅 Пересечений на " + parsed.date + " " + parsed.time.formatted + "–" + AIHubCalendar.fmt(end) + " не найдено.\n" +
      (parsed.recurring ? "Уточни: только ближайший раз или все будущие повторения?" : "Подтвердить создание?"),
      parsed.recurring ? AIHubKeyboard.conflictChoices(draft.id) : AIHubKeyboard.draftConfirm(draft.id)
    );
  },

  handleActiveDialogReply(text, userId, st) {
    const norm = AIHubSmartIntent.normalize(text);
    const draft = AIHubConversationState.getDraft(userId, st.draftId);
    if (!draft) {
      AIHubConversationState.clear(userId);
      return false;
    }

    if (/^(отмена|отмени|не нужно|нет)$/.test(norm)) {
      AIHubConversationState.clear(userId);
      AIHubTelegram.send("❌ Действие отменено. Изменения не внесены.");
      return true;
    }

    if (st.state === "WAITING_FOR_DATE") {
      const pd = AIHubCalendarNaturalParser.parseDate(text, new Date());
      if (!pd.date) {
        AIHubTelegram.send("Не распознал дату. Пример: «завтра» или «25.12.2026».");
        return true;
      }
      draft.date = pd.date;
      AIHubConversationState.saveDraft(userId, draft);
      this.promptDraftStep(userId, draft);
      return true;
    }

    if (st.state === "WAITING_FOR_TIME") {
      if (/весь день/.test(norm)) {
        draft.allDay = true;
        draft.time = null;
        AIHubConversationState.saveDraft(userId, draft);
        this.promptDraftStep(userId, draft);
        return true;
      }
      const pt = AIHubCalendarNaturalParser.parseTime(text);
      if (!pt) {
        AIHubTelegram.send("Укажи время в формате ЧЧ:ММ (например, 17:00) или выбери кнопку выше.");
        return true;
      }
      draft.time = pt.formatted;
      AIHubConversationState.saveDraft(userId, draft);
      this.promptDraftStep(userId, draft);
      return true;
    }

    if (st.state === "WAITING_FOR_DURATION") {
      const dur = AIHubCalendarNaturalParser.parseDuration(text);
      if (!dur) {
        AIHubTelegram.send("Укажи длительность, например: «на 30 минут» или «на час».");
        return true;
      }
      draft.durationMinutes = dur;
      AIHubConversationState.saveDraft(userId, draft);
      this.promptDraftStep(userId, draft);
      return true;
    }

    if (st.state === "WAITING_FOR_CALENDAR") {
      const cals = AIHubCalendar.writableCalendarsMetadata();
      const target = cals.find(c =>
        (norm.indexOf("основн") >= 0 || norm.indexOf("личн") >= 0) ? c.primary :
        AIHubSmartIntent.normalize(c.displayName).indexOf(norm) >= 0
      );
      if (!target) {
        AIHubTelegram.send("Не нашёл такой календарь. Выбери кнопку из списка.", AIHubKeyboard.calendarPicker(draft.id, cals));
        return true;
      }
      draft.calendarId = target.id;
      draft.calendarName = target.displayName;
      draft.requiresCalendarSelection = false;
      AIHubConversationState.saveDraft(userId, draft);
      this.promptDraftStep(userId, draft);
      return true;
    }

    if (st.state === "WAITING_FOR_RECURRENCE_SCOPE" || st.state === "WAITING_FOR_CONFLICT_RESOLUTION") {
      if (/все понедельник|все будущ/.test(norm)) {
        draft.scope = "series";
        AIHubConversationState.saveDraft(userId, draft);
        AIHubTelegram.send("🔁 Выбрана вся серия. Для изменения серии требуется отдельное подтверждение в календаре (Calendar API v3). Изменения пока не внесены.");
        AIHubConversationState.clear(userId);
        return true;
      }
      if (/только этот|только ближайш/.test(norm)) {
        draft.scope = "single";
        AIHubConversationState.saveDraft(userId, draft);
        AIHubTelegram.send("📅 Выбран только ближайший экземпляр. Для продолжения выберите действие на кнопках.", AIHubKeyboard.draftConfirm(draft.id));
        return true;
      }
      return false;
    }

    if (st.state === "WAITING_FOR_PLAN_CONFIRMATION" && /^(да|подтверждаю|примени|применяй|сохрани)$/.test(norm)) {
      this.finalizeDraftToPendingPlan(userId, draft);
      return true;
    }

    return false;
  },

  finalizeDraftToPendingPlan(userId, draft) {
    AIHubConversationState.clear(userId);
    const plan = AIHubCalendarPlanner.buildPendingPlan([{
      action: "create",
      calendar: draft.calendarId || draft.calendarName || "primary",
      title: draft.title,
      targetDate: draft.date,
      startTime: draft.allDay ? "" : draft.time,
      durationMinutes: draft.durationMinutes || 60,
      allDay: Boolean(draft.allDay),
      keepDuration: true
    }]);
    if (!plan.ok) {
      AIHubTelegram.send(plan.error);
      return;
    }
    AIHubConfig.set("LAST_CAL_ACTION", "plan_created");
    AIHubTelegram.send(plan.previewText, AIHubKeyboard.confirmPlan(plan.pending.id, plan.pending.needsExtraWarning));
  },

  handleCallback(data) {
    const parts = String(data || "").split(":");
    const kind = parts[0];

    if (kind === "mdl") {
      if (parts[1] === "cancel") {
        AIHubTelegram.send("❌ Выбор модели отменён.");
        return;
      }
      if (parts[1] === "list") {
        AIHubTelegram.send(AIHubArena.formatModelsList(), AIHubKeyboard.arenaModelsPicker(AIHubArena.getCachedModels() || ["arena-auto"]));
        return;
      }
      if (parts[1] === "set" && parts[2]) {
        const res = AIHubArena.selectModel("code", parts.slice(2).join(":"));
        AIHubArena.selectModel("study", parts.slice(2).join(":"));
        AIHubArena.selectModel("chat", parts.slice(2).join(":"));
        AIHubTelegram.send(res.ok ? ("✅ Выбрана модель Arena: " + res.model + "\nПроверьте наличие тарифа в /pricing.") : res.error);
        return;
      }
      return;
    }

    if (kind === "draft") {
      const owner = AIHubConfig.get("OWNER_ID", "");
      const draftId = parts[1];
      const sub = parts[2];
      const val = parts[3];
      const draft = owner ? AIHubConversationState.getDraft(owner, draftId) : null;
      if (!draft) {
        AIHubTelegram.send("⌛ Черновик истёк или уже обработан.");
        return;
      }
      if (sub === "cancel") {
        AIHubConversationState.clear(owner);
        AIHubTelegram.send("❌ Создание события отменено.");
        return;
      }
      if (sub === "time") {
        if (val === "allday") { draft.allDay = true; draft.time = null; }
        else if (val === "free") {
          AIHubTelegram.send(AIHubCalendar.formatFreeSlots(draft.date));
          return;
        } else {
          draft.allDay = false;
          draft.time = val.slice(0, 2) + ":" + val.slice(2, 4);
        }
        AIHubConversationState.saveDraft(owner, draft);
        this.promptDraftStep(owner, draft);
        return;
      }
      if (sub === "dur") {
        draft.durationMinutes = Number(val) || 60;
        AIHubConversationState.saveDraft(owner, draft);
        this.promptDraftStep(owner, draft);
        return;
      }
      if (sub === "cal") {
        const cals = AIHubCalendar.writableCalendarsMetadata();
        const chosen = cals[Number(val)];
        if (!chosen) { AIHubTelegram.send("Некорректный выбор календаря."); return; }
        draft.calendarId = chosen.id;
        draft.calendarName = chosen.displayName;
        draft.requiresCalendarSelection = false;
        AIHubConversationState.saveDraft(owner, draft);
        this.promptDraftStep(owner, draft);
        return;
      }
      if (sub === "scope") {
        draft.scope = val === "series" ? "series" : "single";
        AIHubConversationState.saveDraft(owner, draft);
        AIHubTelegram.send(val === "series"
          ? "🔁 Область: все будущие повторения. Для изменения всей серии требуется отдельное подтверждение и Calendar API v3."
          : "📅 Область: только ближайший экземпляр.");
        return;
      }
      if (sub === "conflict") {
        if (val === "alt") {
          AIHubTelegram.send(AIHubCalendar.formatFreeSlots(draft.date));
          return;
        }
        if (val === "allow") {
          AIHubConversationState.save(owner, "WAITING_FOR_PLAN_CONFIRMATION", draft.id);
          AIHubTelegram.send("⚠️ Пересечение разрешено вами. Подтвердить создание?", AIHubKeyboard.draftConfirm(draft.id));
          return;
        }
      }
      if (sub === "confirm") {
        this.finalizeDraftToPendingPlan(owner, draft);
        return;
      }
      return;
    }

    if (kind === "ma_ok" || kind === "ma_no") {
      const consumed = AIHubMiniApp.consumePendingTask(parts[1]);
      if (!consumed.ok) {
        AIHubTelegram.send(consumed.error);
        return;
      }
      if (kind === "ma_no") {
        AIHubTelegram.send("❌ Задача из Mini App отменена.");
        return;
      }
      const rec = consumed.record;
      // Создаём независимую сессию для study / code, проходим стандартный бюджетный контроль
      this.runAiRequest(rec.category, rec.text, {
        forceNew: Boolean(rec.newConversation)
      });
      return;
    }

    if (kind === "fin") {
      const action = HubFinanceKeyboard.resolveCallback(data);
      if (!action) return;
      AIHubStats.incLocal();
      const cmdMap = {
        balance: "balance",
        refresh: "balance",
        expenses: "expenses",
        arenaBalance: "arenaBalance",
        gigaBalance: "gigaBalance",
        forecast: "forecast",
        lastCost: "lastCost",
        diagnostics: "diagnostics",
        gigaCheck: "gigaCheck",
        arenaCheck: "arenaCheck",
        speed: "speed"
      };
      const cmd = cmdMap[action] || "balance";
      const started = Date.now();
      const text = HubFinanceLocalEngine.execute(cmd, { fromTelegram: true });
      const markup = (cmd === "gigaCheck" || cmd === "arenaCheck" || cmd === "diagnostics")
        ? HubFinanceKeyboard.diagnostics()
        : HubFinanceKeyboard.main();
      const sendStart = Date.now();
      AIHubTelegram.send(text, markup);
      AIHubPerf.record({
        command: "fin:" + action,
        provider: "local",
        processingStartedAt: started,
        sendMs: Date.now() - sendStart,
        totalMs: Date.now() - started
      });
      return;
    }

    if (kind === "plan_ok" || kind === "plan_no") {
      const res = AIHubCalendarPlanner.executeConfirmation(kind === "plan_ok" ? "ok" : "no", parts[1]);
      if (res.undoId) {
        AIHubTelegram.send(res.message, AIHubKeyboard.undoLast(res.undoId));
      } else {
        AIHubTelegram.send(res.ok ? res.message : res.error);
      }
      return;
    }

    if (kind === "undo") {
      const res = AIHubCalendarPlanner.undoLast(parts[1]);
      AIHubTelegram.send(res.ok ? res.message : res.error);
      return;
    }

    if (kind === "cal") {
      AIHubStats.incLocal();
      const sub = parts[1];
      if (sub === "today") AIHubTelegram.send(AIHubCalendar.formatDaySchedule(0), AIHubKeyboard.calendarQuick());
      else if (sub === "tomorrow") AIHubTelegram.send(AIHubCalendar.formatDaySchedule(1), AIHubKeyboard.calendarQuick());
      else if (sub === "week") AIHubTelegram.send(AIHubCalendar.formatWeekSchedule(), AIHubKeyboard.calendarQuick());
      else if (sub === "next") AIHubTelegram.send(AIHubCalendar.formatNextEvent());
      else if (sub === "free") AIHubTelegram.send(AIHubCalendar.formatFreeSlots(0));
      else if (sub === "load") AIHubTelegram.send(AIHubCalendar.formatWorkload());
      return;
    }

    if (kind === "fwd") {
      const res = AIHubAgents.handleForwardCallback(parts[1], parts[2]);
      if (res.sendFile) {
        AIHubTelegram.sendDocument(res.filename, res.content, res.caption);
      } else {
        AIHubTelegram.send(res.message);
      }
      return;
    }

    if (kind === "study") {
      const sessionId = parts[1];
      const action = parts[2];
      if (action === "cont") {
        AIHubTelegram.send("💬 Ответь (Reply) на сообщение с решением, чтобы продолжить этот диалог.");
        return;
      }
      if (action === "forward") {
        const s = AIHubMemory.getSession(sessionId);
        const lastAsst = s && s.messages ? s.messages.filter(m => m.role === "assistant").pop() : null;
        if (!lastAsst) {
          AIHubTelegram.send("Не найден ответ для передачи.");
          return;
        }
        const artId = AIHubAgents.storeArtifact({
          provider: s.provider, model: s.model, filename: "study_note.txt", content: lastAsst.content
        });
        AIHubTelegram.send("📤 Кому передать решение?", AIHubKeyboard.codeActions(artId));
        return;
      }
      const prompt = AIHubAgents.studyActionPrompt(action);
      if (!prompt) return;
      const session = AIHubMemory.getSession(sessionId);
      if (!session) {
        AIHubTelegram.send("⌛ Диалог устарел. Отправь задачу заново.");
        return;
      }
      this.runAiRequest("study", prompt, { replySession: session, isContinuation: true });
      return;
    }

    if (kind === "route") {
      const text = AIHubRouter.takePendingPrompt(parts[1]);
      const cat = parts[2];
      if (!text) {
        AIHubTelegram.send("⌛ Запрос устарел. Отправь сообщение повторно.");
        return;
      }
      if (cat === "calendar") {
        AIHubStats.incLocal();
        this.handleCalendarText(text);
      } else {
        this.runAiRequest(cat, text, {});
      }
      return;
    }

    if (kind === "pick") {
      const choice = AIHubConfig.getJson(AIHubCalendarPlanner.CHOICE_KEY, null);
      if (!choice || choice.token !== parts[1]) {
        AIHubTelegram.send("Этот выбор уже неактуален.");
        return;
      }
      AIHubConfig.del(AIHubCalendarPlanner.CHOICE_KEY);
      if (parts[2] === "cancel") {
        AIHubTelegram.send("❌ Действие отменено.");
        return;
      }
      const item = choice.items[Number(parts[2])];
      if (!item || !item.snapshot) {
        AIHubTelegram.send("Некорректный выбор.");
        return;
      }
      const act = Object.assign({}, choice.action, {
        query: item.snapshot.title,
        calendar: item.snapshot.calendarName
      });
      const plan = AIHubCalendarPlanner.buildPendingPlan([act]);
      if (!plan.ok) {
        AIHubTelegram.send(plan.error);
        return;
      }
      AIHubTelegram.send(plan.previewText, AIHubKeyboard.confirmPlan(plan.pending.id, plan.pending.needsExtraWarning));
    }
  },

  handleCalendarText(text, detected) {
    const s = AIHubSecurity.normalize(text);
    const owner = AIHubConfig.get("OWNER_ID", "");

    const si = detected || AIHubSmartIntent.detect(text);
    if (si.intent === "APPLY_PLAN") {
      AIHubTelegram.send(this.formatPendingStatus());
      return;
    }
    if (si.intent === "DUPLICATES") {
      AIHubTelegram.send(AIHubCalendar.formatDuplicates());
      return;
    }
    if (si.intent === "CREATE_EVENT" && owner) {
      this.startCreateEventDraft(text, owner);
      return;
    }
    if (si.intent === "REBUILD_SCHEDULE" && owner) {
      this.handleRebuildSchedule(text, owner);
      return;
    }
    if (si.intent === "CLARIFY") {
      AIHubTelegram.send(
        "⚠️ В запросе есть ограничения/отрицания или несколько действий.\n" +
        "Тренировка и подготовка ко сну защищены.\n" +
        "Уточни, какое одно действие нужно выполнить первым. Изменения не внесены.\n⚡ Использовано 0 токенов."
      );
      return;
    }

    // 1. Точная локальная команда переноса по номеру (0 токенов!)
    const moveMatch = s.match(
      /^(?:перенеси|\/move)\s+(сегодня|завтра|послезавтра|\d{1,2}\.\d{1,2}(?:\.\d{4})?|\d{4}-\d{2}-\d{2}|\d{1,2})\s+(?:№\s*)?(\d+)\s+(?:на\s+)?(\d{1,2}:\d{2})$/
    );
    if (moveMatch) {
      const plan = AIHubCalendarPlanner.prepareMoveByIndex(
        moveMatch[1],
        Number(moveMatch[2]),
        moveMatch[3].length === 4 ? "0" + moveMatch[3] : moveMatch[3]
      );
      if (!plan.ok) {
        AIHubTelegram.send(plan.error);
        return;
      }
      AIHubTelegram.send(plan.previewText, AIHubKeyboard.confirmPlan(plan.pending.id, plan.pending.needsExtraWarning));
      return;
    }

    const action = { MOVE_EVENT: "move", DELETE_EVENT: "delete", UPDATE_EVENT: "update" }[si.intent];
    if (action) return this.planCalendarChange(text, action);

    // Не интерпретируем нераспознанную команду изменения как просмотр.
    if (si.intent === "UNKNOWN" && !/свободн|загружен|следующее мероприяти|^(?:покажи |мое )?(?:расписание|календарь)/.test(s)) {
      AIHubTelegram.send("Уточни действие, событие и дату. Изменения не внесены.");
      return;
    }
    const parsed = AIHubCalendarNaturalParser.parseDate(s, new Date());
    if (parsed.source === "invalid") {
      AIHubTelegram.send("Уточни дату.");
      return;
    }
    const day = parsed.date || 0;
    if (si.intent === "FREE_TIME" || /свободн/.test(s)) {
      AIHubTelegram.send(AIHubCalendar.formatFreeSlots(day));
    } else if (/загружен/.test(s)) {
      AIHubTelegram.send(AIHubCalendar.formatWorkload());
    } else if (/недел/.test(s)) {
      AIHubTelegram.send(AIHubCalendar.formatWeekSchedule(), AIHubKeyboard.calendarQuick());
    } else if (/следующ/.test(s)) {
      AIHubTelegram.send(AIHubCalendar.formatNextEvent());
    } else {
      AIHubTelegram.send(AIHubCalendar.formatDaySchedule(day), AIHubKeyboard.calendarQuick());
    }
  },

  planCalendarChange(text, action) {
    if (!AIHubConfig.calendarWriteEnabled()) {
      AIHubTelegram.send("🔒 Изменение календаря отключено (режим только чтение).");
      return;
    }
    const clarify = () => AIHubTelegram.send(
      "Уточни событие, дату и нужное изменение. Изменения не внесены." +
      (action === "move" ? "\nДля переноса по номеру: Перенеси завтра 3 на 19:00" : "")
    );
    let planResp;
    try {
      const activeReady = AIHubConfig.provider() === "arena"
        ? AIHubArena.isReady()
        : AIHubConfig.hasSecret("GIGA_AUTH");

      if (!activeReady) return clarify();
      AIHubTelegram.typing();
      const todayYmd = AIHubCalendar.dateKey(new Date());
      planResp = AIHubAgents.callActiveProvider("planner", [
        { role: "system", content: AIHUB_APP.PROMPTS.calendarPlanner },
        {
          role: "user",
          content: "Сегодня: " + todayYmd + " (" + AIHubConfig.timezone() + ").\n" +
            "Запрос пользователя: " + text
        }
      ], { maxTokens: AIHubConfig.outputLimit("planner") });
    } catch (_) {
      return clarify();
    }
    if (!planResp || !planResp.ok) return clarify();
    const raw = AIHubSecurity.parseModelJson(planResp.content);
    const valid = AIHubCalendarPlanner.validatePlanSchema(raw);
    if (!valid.ok || raw.actions.length !== 1 || valid.actions[0].action !== action) return clarify();
    // Модель предлагает параметры, но не выдаёт согласие за владельца.
    const candidate = Object.assign({}, valid.actions[0], {
      overrideProtected: false, allowPast: false, scope: "single"
    });
    const built = AIHubCalendarPlanner.buildPendingPlan([candidate]);
    if (built.code === "AMBIGUOUS") {
      AIHubTelegram.send(built.error, AIHubKeyboard.eventChoices(built.choiceToken, built.choices));
      return;
    }
    if (!built.ok) {
      AIHubTelegram.send(built.error);
      return;
    }
    AIHubTelegram.send(built.previewText, AIHubKeyboard.confirmPlan(built.pending.id, built.pending.needsExtraWarning));
    return;
  },

  runAiRequest(category, text, opts) {
    AIHubTelegram.typing();
    const res = AIHubAgents.ask(category, text, opts);
    if (!res.ok) {
      if (res.code === "FINANCE_UNKNOWN_PRICE") {
        AIHubTelegram.send(
          "💳 Для выбранной модели отсутствует тариф.\n" +
          "Выберите доступную модель с проверенной стоимостью или настройте тариф.\n\n" +
          (res.error || ""),
          AIHubKeyboard.arenaUnknownPrice()
        );
        return;
      }
      AIHubTelegram.send(res.error);
      return;
    }

    let prefix = AIHubConfig.providerLabel(res.provider) + " · " + res.model;
    if (res.legacyWarning) {
      prefix += "\n⚠️ Используется legacy-URL GigaChat (отключается 25.12.2026).";
    }
    if (res.crossProviderNote) {
      prefix += "\n" + res.crossProviderNote;
    }

    let markup = null;
    if (category === "code" && res.artifactId) {
      markup = AIHubKeyboard.codeActions(res.artifactId);
    } else if (category === "study" && res.session) {
      markup = AIHubKeyboard.studyActions(res.session.id);
    }

    let sent = null;
    // Для длинного кода отправляем файл через sendDocument
    if (category === "code" && res.content.length > AIHUB_APP.TIMING.LONG_CODE_THRESHOLD && res.artifact) {
      const caption = prefix + "\n\n📎 Код подготовлен в файле " + res.artifact.filename +
        "\nКому передать результат? (код НЕ запускался автоматически)";
      sent = AIHubTelegram.sendDocument(
        res.artifact.filename,
        res.artifact.hasCode ? res.artifact.code : res.content,
        caption,
        markup
      );
    } else {
      const fullText = prefix + "\n\n" + res.content +
        (category === "code" ? "\n\nКому передать результат?" : "");
      sent = AIHubTelegram.send(fullText, markup);
    }

    const msgId = sent && sent.message_id ? sent.message_id : null;
    AIHubMemory.appendTurn(res.session, text, res.content, msgId);
  },

  handleMessage(message) {
    const text = String(message.text || "").trim();
    if (!text) return;

    const modeButtons = {
      "🧠 Автоматический режим": "auto",
      "📅 Расписание": "calendar",
      "💻 Код": "code",
      "📚 Учёба": "study",
      "💬 Общение": "chat",
      "/auto": "auto",
      "/calendar": "calendar",
      "/code": "code",
      "/study": "study",
      "/chat": "chat"
    };

    if (["/cloud", "/cloud_status", "/cloud_limits", "/cloud_usage", "/cloud_off", "/cloud_stop"].indexOf(text) >= 0) {
      AIHubStats.incLocal();
      let report;
      if (text === "/cloud_limits") report = AIHubCloudSafety.formatLimits();
      else if (text === "/cloud_usage") report = AIHubCloudSafety.formatUsage();
      else if (text === "/cloud_off") report = AIHubCloudSafety.disable().message;
      else if (text === "/cloud_stop") report = AIHubCloudSafety.emergencyStop().message;
      else report = AIHubCloudSafety.formatMenu();
      AIHubTelegram.send(report);
      return;
    }

    if (text === "/start" || text === "/help") {
      AIHubTelegram.send(
        "◈ AI Hub v" + AIHUB_APP.VERSION + "\n\n" +
        "Персональный ассистент.\n" +
        "Провайдер: " + AIHubConfig.providerLabel() + "\n\n" +
        "/balance · /expenses · /forecast · /lastcost — финансы (0 токенов)\n" +
        "/arena_balance · /giga_balance · /limits · /pricing\n" +
        "/check_giga · /check_arena · /diagnostics · /speed\n" +
        "/app · /app_status · /app_help — Telegram Mini App\n" +
        "/today · /tomorrow · /week · /homework · /conflicts — расписание\n" +
        "/duplicates · /calendar_audit · /pending · /plan · /confirm · /undo\n" +
        "/models · /current_model · /arena_auto · /model_status\n" +
        "/next · /free · /load — анализ дня и недели\n" +
        "/move завтра 3 19:00 — безопасный перенос\n" +
        "/giga · /arena — переключение провайдера\n" +
        "/auto · /code · /study · /chat — режимы\n" +
        "/agents · /chats · /tasks — агенты, диалоги, задачи\n" +
        "/new · /stats · /settings · /export · /cancel\n" +
        "/cloud_status · /cloud_limits · /cloud_usage · /cloud_off · /cloud_stop — локальная защита облачных запросов",
        AIHubKeyboard.main()
      );
      return;
    }

    if (text === "💰 Баланс") {
      const started = Date.now();
      const finBtn = HubFinanceLocalEngine.handle("/balance", { fromTelegram: true });
      AIHubStats.incLocal();
      const sendStart = Date.now();
      AIHubTelegram.send(finBtn.text, finBtn.markup);
      AIHubPerf.record({
        telegramMessageTime: message.date ? message.date * 1000 : 0,
        processingStartedAt: started,
        command: "/balance",
        provider: "local",
        sendMs: Date.now() - sendStart,
        totalMs: Date.now() - started,
        error: Boolean(finBtn.error)
      });
      return;
    }

    if (text === "🟢 GigaChat" || text === "/giga") { this.switchProvider("giga"); return; }
    if (text === "🔵 Arena API" || text === "/arena") { this.switchProvider("arena"); return; }

    // Локальный движок финансов, диагностики и скорости (выполняется ДО роутера и LLM!)
    const startedAt = Date.now();
    const financialResult = HubFinanceLocalEngine.handle(text, { fromTelegram: true });
    if (financialResult && financialResult.handled) {
      AIHubStats.incLocal();
      const sendStart = Date.now();
      AIHubTelegram.send(financialResult.text, financialResult.markup || HubFinanceKeyboard.main());
      AIHubPerf.record({
        telegramMessageTime: message.date ? message.date * 1000 : 0,
        processingStartedAt: startedAt,
        command: financialResult.command,
        provider: "local",
        sendMs: Date.now() - sendStart,
        totalMs: Date.now() - startedAt,
        error: Boolean(financialResult.error)
      });
      return;
    }

    if (Object.prototype.hasOwnProperty.call(modeButtons, text)) {
      const m = modeButtons[text];
      AIHubConfig.set("MODE", m);
      AIHubTelegram.send(
        "✅ Режим: " + m,
        m === "calendar" ? AIHubKeyboard.calendarQuick() : null
      );
      return;
    }

    if (text === "/app" || text === "/miniapp") {
      if (!AIHubMiniApp.enabled()) {
        AIHubTelegram.send(
          "📱 Telegram Mini App сейчас отключено.\n\n" +
          "Чтобы включить:\n" +
          "1. Разместите интерфейс на HTTPS-хостинге.\n" +
          "2. В панели Dashboard → «📱 Mini App» укажите и подтвердите точный HTTPS URL и включите приложение."
        );
        return;
      }
      try {
        AIHubTelegram.send("🚀 Нажмите кнопку «Открыть AI Hub» на клавиатуре внизу:", AIHubMiniApp.keyboard());
      } catch (e) {
        AIHubTelegram.send("⚠️ Mini App не готово: " + AIHubSecurity.sanitizeError(e) + "\nПроверьте /app_status.");
      }
      return;
    }
    if (text === "/app_status") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubMiniApp.formatStatus());
      return;
    }
    if (text === "/app_help") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubMiniApp.formatHelp());
      return;
    }
    if (text === "/homework") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatHomework());
      return;
    }
    if (text === "/conflicts") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatConflicts());
      return;
    }
    if (text === "/duplicates") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatDuplicates());
      return;
    }
    if (text === "/calendar_audit") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatAudit());
      return;
    }
    if (text === "/pending" || text === "/plan") {
      AIHubStats.incLocal();
      AIHubTelegram.send(this.formatPendingStatus());
      return;
    }
    if (text === "/confirm") {
      AIHubStats.incLocal();
      const pending = AIHubConfig.getJson(AIHubCalendarPlanner.PENDING_KEY, null);
      if (!pending || Date.now() > pending.expires) {
        AIHubTelegram.send(this.formatPendingStatus());
      } else {
        AIHubTelegram.send(
          AIHubCalendarPlanner.formatPreview(pending),
          AIHubKeyboard.confirmPlan(pending.id, pending.needsExtraWarning)
        );
      }
      return;
    }
    if (text === "/undo") {
      AIHubStats.incLocal();
      const lastUndo = AIHubConfig.getJson(AIHubCalendarPlanner.UNDO_KEY, null);
      if (!lastUndo) {
        AIHubTelegram.send("ℹ️ Нет недавнего переноса для отката.");
      } else {
        const res = AIHubCalendarPlanner.undoLast(lastUndo.id);
        AIHubTelegram.send(res.ok ? res.message : res.error);
      }
      return;
    }
    if (text === "/models") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubArena.formatModelsList(), AIHubKeyboard.arenaModelsPicker(AIHubArena.getCachedModels() || ["arena-auto"]));
      return;
    }
    if (text === "/current_model" || text === "/model_status") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubArena.formatModelStatus());
      return;
    }
    if (text === "/arena_auto") {
      AIHubStats.incLocal();
      AIHubArena.selectModel("code", "arena-auto");
      AIHubArena.selectModel("study", "arena-auto");
      AIHubArena.selectModel("chat", "arena-auto");
      AIHubTelegram.send("✅ Установлена модель Arena: arena-auto (в ответах сервер возвращает arena-router).\nПроверьте тарифы: /pricing");
      return;
    }
    if (text === "/today" || text === "📆 Сегодня") {
      AIHubStats.incLocal();
      AIHubConfig.set("LAST_CAL_ACTION", "view_schedule");
      AIHubTelegram.send(AIHubCalendar.formatDaySchedule(0), AIHubKeyboard.calendarQuick());
      return;
    }
    if (text === "/tomorrow" || text === "🌅 Завтра") {
      AIHubStats.incLocal();
      AIHubConfig.set("LAST_CAL_ACTION", "view_schedule");
      AIHubTelegram.send(AIHubCalendar.formatDaySchedule(1), AIHubKeyboard.calendarQuick());
      return;
    }
    if (text === "/week" || text === "🗓 Неделя") {
      AIHubStats.incLocal();
      AIHubConfig.set("LAST_CAL_ACTION", "view_schedule");
      AIHubTelegram.send(AIHubCalendar.formatWeekSchedule(), AIHubKeyboard.calendarQuick());
      return;
    }
    if (text === "/next") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatNextEvent());
      return;
    }
    if (text === "/free") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatFreeSlots(0));
      return;
    }
    if (text === "/load") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatWorkload());
      return;
    }
    if (text === "/stats" || text === "📊 Статистика") {
      AIHubTelegram.send(AIHubStats.formatTelegram());
      return;
    }
    if (text === "/settings" || text === "⚙️ Настройки") {
      AIHubTelegram.send(this.formatSettings(), AIHubKeyboard.main());
      return;
    }
    if (text === "/new" || text === "➕ Новый чат") {
      const cat = AIHubMemory.clearCurrent();
      AIHubTelegram.send("➕ Создан новый диалог (раздел: " + cat + ").");
      return;
    }
    if (text === "/cancel" || text === "❌ Отмена") {
      AIHubConfig.del(AIHubCalendarPlanner.PENDING_KEY);
      AIHubConfig.del(AIHubCalendarPlanner.CHOICE_KEY);
      const ownerId = AIHubConfig.get("OWNER_ID", "");
      if (ownerId && typeof AIHubConversationState !== "undefined") {
        AIHubConversationState.clear(ownerId);
      }
      AIHubTelegram.send("✅ Ожидающее действие отменено.");
      return;
    }
    if (text === "🤖 Мои агенты" || text === "/agents") {
      AIHubTelegram.send(AIHubAgents.formatAgentsList());
      return;
    }
    if (text.indexOf("/newagent ") === 0) {
      const raw = text.slice(10).split("|");
      const res = AIHubAgents.addCustomAgent(raw[0], raw.slice(1).join("|"));
      AIHubTelegram.send(res.ok ? ("✅ Агент создан: " + res.agent.name) : res.error);
      return;
    }
    if (text === "📂 Мои чаты" || text === "/chats") {
      AIHubTelegram.send(AIHubMemory.formatChatsList());
      return;
    }
    if (text === "📋 Задачи" || text === "/tasks") {
      AIHubTelegram.send(AIHubTasks.formatTasks());
      return;
    }
    if (text.indexOf("/task ") === 0) {
      const res = AIHubTasks.addTask(text.slice(6));
      AIHubTelegram.send(res.ok ? ("✅ Задача #" + res.task.id + " добавлена.") : res.error);
      return;
    }
    if (text.indexOf("/done ") === 0) {
      const res = AIHubTasks.completeTask(text.slice(6).trim());
      AIHubTelegram.send(res.ok ? ("☑️ Задача #" + res.task.id + " выполнена.") : res.error);
      return;
    }
    if (text === "/export") {
      AIHubTelegram.sendDocument(
        "ai-hub-settings.json",
        JSON.stringify(AIHubConfig.exportSafe(), null, 2),
        "📦 Экспорт настроек без секретов."
      );
      return;
    }
    if (text.indexOf("/move ") === 0) {
      AIHubStats.incLocal();
      this.handleCalendarText(text);
      return;
    }
    if (text.indexOf("/") === 0) {
      AIHubTelegram.send("Неизвестная команда. Напиши /help.");
      return;
    }

    // 5. Незавершённый многошаговый диалог (короткие ответы: «17:00», «на час», «в основной», «да», «нет»)
    const ownerIdForDialog = String(message.from && message.from.id || "");
    if (ownerIdForDialog && typeof AIHubConversationState !== "undefined") {
      const activeState = AIHubConversationState.get(ownerIdForDialog);
      if (activeState && this.handleActiveDialogReply(text, ownerIdForDialog, activeState)) {
        AIHubStats.incLocal();
        return;
      }
    }

    // 6–12. Единый SmartIntent (0 токенов LLM: план -> календарь -> приветствия)
    if (typeof AIHubSmartIntent !== "undefined") {
      const si = AIHubSmartIntent.detect(text);
      if (si.intent === "CANCEL_PLAN") {
        AIHubStats.incLocal();
        AIHubConfig.del(AIHubCalendarPlanner.PENDING_KEY);
        AIHubConfig.del(AIHubCalendarPlanner.CHOICE_KEY);
        if (ownerIdForDialog) AIHubConversationState.clear(ownerIdForDialog);
        AIHubTelegram.send("❌ Подготовленные изменения отменены. ⚡ Использовано 0 токенов.");
        return;
      }
      if (si.intent === "APPLY_PLAN" || si.intent === "CONFIRMATION") {
        const pending = AIHubConfig.getJson(AIHubCalendarPlanner.PENDING_KEY, null);
        if (pending && Date.now() <= pending.expires) {
          AIHubStats.incLocal();
          AIHubTelegram.send(
            AIHubCalendarPlanner.formatPreview(pending),
            AIHubKeyboard.confirmPlan(pending.id, pending.needsExtraWarning)
          );
          return;
        }
        if (si.intent === "APPLY_PLAN") {
          AIHubStats.incLocal();
          AIHubTelegram.send(this.formatPendingStatus() + "\n⚡ Использовано 0 токенов.");
          return;
        }
      }
      if (si.modifiesCalendar || ["DUPLICATES", "CLARIFY", "VIEW_SCHEDULE", "FREE_TIME"].includes(si.intent)) {
        AIHubStats.incLocal();
        if (si.intent === "VIEW_SCHEDULE" || si.intent === "FREE_TIME") {
          AIHubConfig.set("LAST_CAL_ACTION", "view_schedule");
        }
        this.handleCalendarText(text, si);
        return;
      }
      if (si.intent === "GREETING" && typeof AIHubLocalConversation !== "undefined") {
        const conv = AIHubLocalConversation.handle(text);
        if (conv && conv.handled) {
          AIHubStats.incLocal();
          AIHubTelegram.send(conv.text);
          return;
        }
      }
    }

    // 13. Обычное сообщение -> маршрутизатор (LLM только когда действительно нужно)
    const routed = AIHubRouter.route(message);
    if (routed.category === "unknown") {
      const tok = AIHubRouter.savePendingPrompt(text);
      AIHubTelegram.send("Уточни, куда направить запрос:", AIHubKeyboard.disambiguate(tok));
      return;
    }
    if (routed.category === "calendar") {
      AIHubStats.incLocal();
      this.handleCalendarText(text);
      return;
    }
    this.runAiRequest(routed.category, text, {
      replySession: routed.replySession,
      isContinuation: Boolean(routed.isContinuation)
    });
  }
};

// ====================================================================
// МОДУЛЬ: src/MiniApp.gs
// ====================================================================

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
      'Режим: keyboard (sendData). Live недоступен.',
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

// ====================================================================
// МОДУЛЬ: src/SmartIntentTests.gs
// ====================================================================

/**
 * AI Hub v2.1.0 — ручная диагностика Smart Intent & Calendar Engine.
 * Запускается прямо из редактора Apps Script без вызова LLM и без изменения календаря.
 */

function testSmartCalendarEngine() {
  var engine = AIHubSmartIntent;
  var parser = AIHubCalendarNaturalParser;
  var selector = AIHubSmartCalendarSelector;
  var cleanup = AIHubCalendarCleanup;
  var tests = [];

  function check(name, actual, expected) {
    tests.push({ name: name, success: actual === expected, actual: actual, expected: expected });
  }

  check('Создание задачи вместо просмотра (с "в календарь")',
    engine.detect('добавь на завтра задачу положить 25 тысяч на карту в календарь').intent, 'CREATE_EVENT');
  check('Создание задачи без слова "календарь"',
    engine.detect('добавь на завтра задачу положить 25 тысяч на карту').intent, 'CREATE_EVENT');
  check('Просмотр расписания',
    engine.detect('покажи расписание на завтра').intent, 'VIEW_SCHEDULE');
  check('Перестройка расписания (сложный запрос)',
    engine.detect('на уроках клуба которые стоят на понедельник по биологии я буду присутсвовать лично все время по 2 часа в 17:00 переделай расписание под это').intent, 'REBUILD_SCHEDULE');
  check('Применение изменений (с опечаткой "колендарь")',
    engine.detect('в гугл колендаре примени изменения').intent, 'APPLY_PLAN');
  check('Перенос события',
    engine.detect('перенеси домашку по химии на завтра').intent, 'MOVE_EVENT');
  check('Удаление события',
    engine.detect('удали завтрашнюю домашку по биологии').intent, 'DELETE_EVENT');
  check('Отрицание защищает тренировку',
    engine.detect('не удаляй тренировку').intent, 'CLARIFY');
  check('Смешанный запрос с отрицанием',
    engine.detect('перенеси биологию но не трогай сон').intent, 'CLARIFY');
  check('Простое приветствие — локально',
    engine.detect('привет').intent, 'GREETING');
  check('Привет + просьба — НЕ перехватывается приветствием',
    engine.detect('привет помоги с домашкой').intent, 'UNKNOWN');

  var sampleDate = new Date('2026-12-20T13:00:00+07:00');
  var task = parser.parse('добавь на завтра задачу положить 25 тысяч на карту в календарь', sampleDate);
  check('Дата задачи', task.date, '2026-12-21');
  check('Название задачи', task.title, 'Положить 25 тысяч на карту');
  check('Время не назначено случайно', task.time, null);
  check('Переход года (31.12 -> 01.01)', parser.addDays('2026-12-31', 1), '2027-01-01');

  check('Личная задача → primary (не Биология!)',
    selector.detect('Положить 25 тысяч на карту').calendar, 'primary');
  check('Задача по биологии → Биология',
    selector.detect('Биология — домашка').calendar, 'Биология');
  check('Задача по химии → Химия',
    selector.detect('Решить задание по химии').calendar, 'Химия');
  check('Продолжительность 2 часа = 120 минут',
    parser.parseDuration('занятие по 2 часа в 17:00'), 120);
  check('Время 17:00',
    parser.parseTime('по биологии в 17:00').formatted, '17:00');

  var sampleEvents = [
    { id: '1', title: 'Учёба', start: '2026-12-21T09:00:00+07:00', end: '2026-12-21T15:00:00+07:00', calendarId: 'a' },
    { id: '2', title: 'Учёба', start: '2026-12-21T09:00:00+07:00', end: '2026-12-21T15:00:00+07:00', calendarId: 'b' },
    { id: '3', title: 'Тренировка', start: '2026-12-21T15:00:00+07:00', end: '2026-12-21T19:00:00+07:00', protected: true }
  ];
  check('Скрытие строгого дубликата (3 -> 2)', cleanup.groupForDisplay(sampleEvents).length, 2);

  var diffSameTime = [
    { id: '4', title: 'Биология — веб', start: '2026-12-21T19:00:00+07:00', end: '2026-12-21T20:30:00+07:00', calendarId: 'a' },
    { id: '5', title: 'Домашка — химия', start: '2026-12-21T19:00:00+07:00', end: '2026-12-21T20:30:00+07:00', calendarId: 'b' }
  ];
  check('Разные события в одно время НЕ сливаются', cleanup.groupForDisplay(diffSameTime).length, 2);

  var conflicts = cleanup.checkCandidate({
    title: 'Биология',
    start: '2026-12-21T17:00:00+07:00',
    end: '2026-12-21T19:00:00+07:00'
  }, sampleEvents);
  check('Обнаружение конфликта с тренировкой', conflicts.length, 1);
  check('Пересечение = 120 минут', conflicts[0] && conflicts[0].minutes, 120);
  check('Защищённое событие отмечено', conflicts[0] && conflicts[0].protected, true);

  var passed = tests.filter(function (t) { return t.success; }).length;
  var report = ['🧪 AI HUB v2.1.0 — SMART ENGINE', '', 'Пройдено: ' + passed + '/' + tests.length, ''];
  tests.forEach(function (t) {
    report.push((t.success ? '✅ ' : '❌ ') + t.name + (t.success ? '' : (' (ожидалось ' + t.expected + ', получено ' + t.actual + ')')));
  });
  console.log(report.join('\n'));
  return report.join('\n');
}
