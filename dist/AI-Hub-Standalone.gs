/**
 * AI Hub v1.2.1 — Standalone-сборка ОДНИМ ФАЙЛОМ для Google Apps Script (V8)
 *
 * Содержит ВСЕ 17 модулей src/*.gs, а также встроенные src/Setup.html и src/Dashboard.html.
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
  dashboard: "<!DOCTYPE html>\n<html lang=\"ru\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n  <title>AI Hub — Панель управления</title>\n  <style>\n    :root {\n      --bg: #0D1117;\n      --card: #161B22;\n      --border: #30363D;\n      --text: #E6EDF3;\n      --muted: #8B949E;\n      --blue: #58A6FF;\n      --green: #3FB950;\n      --amber: #D29922;\n      --red: #F85149;\n      --radius: 16px;\n    }\n\n    * { box-sizing: border-box; }\n\n    body {\n      margin: 0;\n      padding: 20px;\n      background: var(--bg);\n      color: var(--text);\n      font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Inter, sans-serif;\n      font-size: 14px;\n      line-height: 1.5;\n    }\n\n    .container { max-width: 820px; margin: 0 auto; }\n\n    header {\n      display: flex;\n      justify-content: space-between;\n      align-items: center;\n      flex-wrap: wrap;\n      gap: 10px;\n      margin-bottom: 18px;\n    }\n\n    .title { font-size: 20px; font-weight: 700; letter-spacing: 0.04em; }\n    .title span { color: var(--blue); }\n\n    .meta { font-size: 12px; color: var(--muted); }\n\n    .grid {\n      display: grid;\n      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n      gap: 12px;\n      margin-bottom: 14px;\n    }\n\n    .card {\n      background: var(--card);\n      border: 1px solid var(--border);\n      border-radius: var(--radius);\n      padding: 16px;\n      transition: border-color 0.2s, transform 0.2s;\n    }\n\n    .card:hover { border-color: #484F58; }\n\n    .card h3 {\n      margin: 0 0 8px;\n      font-size: 12px;\n      text-transform: uppercase;\n      letter-spacing: 0.06em;\n      color: var(--muted);\n    }\n\n    .value { font-size: 20px; font-weight: 700; }\n    .sub { font-size: 12px; color: var(--muted); margin-top: 4px; }\n\n    .ok { color: var(--green); }\n    .warn { color: var(--amber); }\n    .blue { color: var(--blue); }\n    .err { color: var(--red); }\n\n    .bar-bg {\n      height: 6px;\n      background: #21262D;\n      border-radius: 999px;\n      overflow: hidden;\n      margin-top: 8px;\n    }\n\n    .bar-fill {\n      height: 100%;\n      background: var(--green);\n      border-radius: 999px;\n      transition: width 0.3s ease;\n    }\n\n    .bar-fill.blue { background: var(--blue); }\n\n    .toggles {\n      display: grid;\n      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\n      gap: 10px;\n    }\n\n    .toggle-row {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      padding: 10px 12px;\n      background: var(--bg);\n      border: 1px solid var(--border);\n      border-radius: 12px;\n    }\n\n    .switch {\n      position: relative;\n      width: 42px;\n      height: 24px;\n      flex-shrink: 0;\n    }\n\n    .switch input { opacity: 0; width: 0; height: 0; }\n\n    .slider {\n      position: absolute;\n      inset: 0;\n      background: #30363D;\n      border-radius: 999px;\n      cursor: pointer;\n      transition: background 0.2s;\n    }\n\n    .slider:before {\n      content: \"\";\n      position: absolute;\n      width: 18px;\n      height: 18px;\n      left: 3px;\n      top: 3px;\n      background: #E6EDF3;\n      border-radius: 50%;\n      transition: transform 0.2s;\n    }\n\n    .switch input:checked + .slider { background: var(--green); }\n    .switch input:checked + .slider:before { transform: translateX(18px); }\n\n    .actions {\n      display: flex;\n      flex-wrap: wrap;\n      gap: 8px;\n      margin-top: 14px;\n    }\n\n    .btn {\n      padding: 9px 14px;\n      border-radius: 10px;\n      border: 1px solid var(--border);\n      background: #21262D;\n      color: var(--text);\n      font-size: 13px;\n      font-weight: 600;\n      cursor: pointer;\n      transition: border-color 0.2s, background 0.2s;\n    }\n\n    .btn:hover { border-color: var(--blue); }\n    .btn.danger { border-color: rgba(248, 81, 73, 0.4); color: var(--red); }\n\n    .logs {\n      margin-top: 8px;\n      max-height: 200px;\n      overflow-y: auto;\n      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\n      font-size: 12px;\n    }\n\n    .log-item {\n      padding: 6px 8px;\n      border-bottom: 1px solid #21262D;\n      display: flex;\n      justify-content: space-between;\n      gap: 10px;\n    }\n\n    .notice {\n      margin-top: 10px;\n      padding: 10px 12px;\n      border-radius: 10px;\n      font-size: 12px;\n      background: rgba(88, 166, 255, 0.1);\n      border: 1px solid rgba(88, 166, 255, 0.3);\n      color: var(--blue);\n      display: none;\n      white-space: pre-wrap;\n    }\n\n    .notice.show { display: block; }\n  </style>\n</head>\n<body>\n  <div class=\"container\">\n    <header>\n      <div>\n        <div class=\"title\"><span>◈</span> AI HUB — Панель управления</div>\n        <div class=\"meta\" id=\"headerMeta\">Загрузка состояния...</div>\n      </div>\n      <button class=\"btn\" type=\"button\" id=\"btnRefresh\">Обновить</button>\n    </header>\n\n    <div class=\"grid\">\n      <div class=\"card\">\n        <h3>Telegram</h3>\n        <div class=\"value\" id=\"stTg\">—</div>\n        <div class=\"sub\" id=\"stPoll\">—</div>\n      </div>\n      <div class=\"card\">\n        <h3>Активный провайдер</h3>\n        <div class=\"value\" id=\"stProvider\">—</div>\n        <div class=\"sub\" id=\"stModel\">—</div>\n      </div>\n      <div class=\"card\">\n        <h3>Google Календарь</h3>\n        <div class=\"value\" id=\"stCal\">—</div>\n        <div class=\"sub\" id=\"stCalMeta\">—</div>\n      </div>\n    </div>\n\n    <div class=\"grid\">\n      <div class=\"card\">\n        <h3>GigaChat токены</h3>\n        <div class=\"value ok\" id=\"gigaToday\">0</div>\n        <div class=\"sub\" id=\"gigaSub\">Месяц: 0 · Запросов: 0</div>\n        <div class=\"bar-bg\"><div class=\"bar-fill\" id=\"gigaBar\" style=\"width:0%\"></div></div>\n      </div>\n      <div class=\"card\">\n        <h3>Arena API токены</h3>\n        <div class=\"value blue\" id=\"arenaToday\">0</div>\n        <div class=\"sub\" id=\"arenaSub\">Месяц: 0 · Тарифы не заданы</div>\n        <div class=\"bar-bg\"><div class=\"bar-fill blue\" id=\"arenaBar\" style=\"width:0%\"></div></div>\n      </div>\n      <div class=\"card\">\n        <h3>Локально и очередь</h3>\n        <div class=\"value\" id=\"localCount\">0</div>\n        <div class=\"sub\" id=\"queueSub\">В очереди: 0 · Синхронизация: —</div>\n      </div>\n    </div>\n\n    <div class=\"card\" style=\"margin-bottom: 14px;\">\n      <h3>Переключатели</h3>\n      <div class=\"toggles\">\n        <div class=\"toggle-row\">\n          <span>GigaChat (вкл) / Arena API (выкл)</span>\n          <label class=\"switch\"><input type=\"checkbox\" id=\"tgProvider\"><span class=\"slider\"></span></label>\n        </div>\n        <div class=\"toggle-row\">\n          <span>Изменение календаря</span>\n          <label class=\"switch\"><input type=\"checkbox\" id=\"tgCalWrite\"><span class=\"slider\"></span></label>\n        </div>\n        <div class=\"toggle-row\">\n          <span>Подтверждение изменений (обязательно)</span>\n          <label class=\"switch\"><input type=\"checkbox\" id=\"tgConfirm\" checked disabled><span class=\"slider\"></span></label>\n        </div>\n        <div class=\"toggle-row\">\n          <span>Автомаршрутизация</span>\n          <label class=\"switch\"><input type=\"checkbox\" id=\"tgAutoRoute\"><span class=\"slider\"></span></label>\n        </div>\n        <div class=\"toggle-row\">\n          <span>Экономичный режим</span>\n          <label class=\"switch\"><input type=\"checkbox\" id=\"tgEconomy\"><span class=\"slider\"></span></label>\n        </div>\n        <div class=\"toggle-row\">\n          <span>Ежедневное расписание</span>\n          <label class=\"switch\"><input type=\"checkbox\" id=\"tgDigest\"><span class=\"slider\"></span></label>\n        </div>\n        <div class=\"toggle-row\">\n          <span>Сохранять историю в Таблице</span>\n          <label class=\"switch\"><input type=\"checkbox\" id=\"tgHistory\"><span class=\"slider\"></span></label>\n        </div>\n      </div>\n\n      <div class=\"actions\">\n        <button class=\"btn\" type=\"button\" id=\"btnDiag\">Диагностика</button>\n        <button class=\"btn\" type=\"button\" id=\"btnExport\">Экспорт без секретов</button>\n        <button class=\"btn danger\" type=\"button\" id=\"btnClearHistory\">Очистить историю</button>\n      </div>\n      <div class=\"notice\" id=\"notice\"></div>\n    </div>\n\n    <div class=\"card\">\n      <h3>Последние операции</h3>\n      <div class=\"logs\" id=\"logsBox\"></div>\n    </div>\n  </div>\n\n  <script>\n    (function () {\n      function byId(id) { return document.getElementById(id); }\n\n      function showNotice(text) {\n        var el = byId(\"notice\");\n        el.textContent = text;\n        el.classList.add(\"show\");\n      }\n\n      function render(state) {\n        if (!state) return;\n        byId(\"headerMeta\").textContent =\n          \"Версия \" + state.version + \" · \" + state.timezone +\n          \" · Триггеры: \" + (state.triggersActive ? \"активны\" : \"остановлены\");\n\n        var tgOk = state.secretsConfigured && state.secretsConfigured.botToken;\n        var ownerOk = state.secretsConfigured && state.secretsConfigured.ownerLinked;\n        byId(\"stTg\").textContent = tgOk ? (ownerOk ? \"Подключён\" : \"Ждёт привязки\") : \"Не настроен\";\n        byId(\"stTg\").className = \"value \" + (tgOk ? (ownerOk ? \"ok\" : \"warn\") : \"err\");\n        byId(\"stPoll\").textContent = \"Последний опрос: \" + (state.lastPollAt ? state.lastPollAt.slice(0, 19).replace(\"T\", \" \") : \"—\");\n\n        var isArena = state.provider === \"arena\";\n        byId(\"stProvider\").textContent = isArena ? \"Arena API\" : \"GigaChat\";\n        byId(\"stProvider\").className = \"value \" + (isArena ? \"blue\" : \"ok\");\n        byId(\"stModel\").textContent = \"Модель: \" + (state.activeModel || \"—\");\n\n        byId(\"stCal\").textContent = state.calendars.length + \" шт.\";\n        byId(\"stCalMeta\").textContent = (state.calendarWrite ? \"Чтение и запись\" : \"Только чтение\") +\n          \" · v3 API: \" + (state.advancedCalendarApi ? \"вкл\" : \"выкл\");\n\n        var g = state.stats.giga;\n        byId(\"gigaToday\").textContent = g.today + \" / \" + g.dailyLimit;\n        byId(\"gigaSub\").textContent = \"Месяц: \" + g.month + \" / \" + g.monthlyLimit + \" · Запросов: \" + g.calls;\n        byId(\"gigaBar\").style.width = Math.min(100, Math.round((g.today / Math.max(1, g.dailyLimit)) * 100)) + \"%\";\n\n        var a = state.stats.arena;\n        byId(\"arenaToday\").textContent = a.today + \" / \" + a.dailyLimit;\n        byId(\"arenaSub\").textContent = \"Месяц: \" + a.month + \" / \" + a.monthlyLimit +\n          (a.hasTariff && a.estimatedMonthlyCost !== null\n            ? (\" · ~$\" + a.estimatedMonthlyCost.toFixed(4))\n            : \" · Тарифы не заданы\");\n        byId(\"arenaBar\").style.width = Math.min(100, Math.round((a.today / Math.max(1, a.dailyLimit)) * 100)) + \"%\";\n\n        byId(\"localCount\").textContent = String(state.stats.localCommands || 0);\n        byId(\"queueSub\").textContent = \"В очереди: \" + state.queueCount +\n          \" · Таблица: \" + (state.sheetConnected ? \"подключена\" : \"нет\");\n\n        byId(\"tgProvider\").checked = !isArena;\n        byId(\"tgCalWrite\").checked = Boolean(state.calendarWrite);\n        byId(\"tgConfirm\").checked = true;\n        byId(\"tgAutoRoute\").checked = Boolean(state.autoRoute);\n        byId(\"tgEconomy\").checked = Boolean(state.economyMode);\n        byId(\"tgDigest\").checked = Boolean(state.dailyDigestEnabled);\n        byId(\"tgHistory\").checked = Boolean(state.historyEnabled);\n\n        var logsBox = byId(\"logsBox\");\n        logsBox.textContent = \"\";\n        var logs = state.recentLogs || [];\n        if (!logs.length) {\n          var empty = document.createElement(\"div\");\n          empty.className = \"sub\";\n          empty.textContent = \"Журнал пока пуст.\";\n          logsBox.appendChild(empty);\n        } else {\n          logs.forEach(function (item) {\n            var row = document.createElement(\"div\");\n            row.className = \"log-item\";\n            var left = document.createElement(\"span\");\n            left.textContent = \"[\" + item.type + \"] \" + item.summary;\n            var right = document.createElement(\"span\");\n            right.className = item.status === \"error\" ? \"err\" : \"sub\";\n            right.textContent = (item.at || \"\").slice(11, 19);\n            row.appendChild(left);\n            row.appendChild(right);\n            logsBox.appendChild(row);\n          });\n        }\n      }\n\n      function bindToggle(elId, key, mapFn) {\n        byId(elId).addEventListener(\"change\", function () {\n          var val = mapFn ? mapFn(this.checked) : this.checked;\n          google.script.run\n            .withSuccessHandler(function (res) {\n              if (res && res.ok) {\n                render(res.state);\n              } else {\n                showNotice(\"⚠️ \" + (res ? res.error : \"Не удалось обновить настройку.\"));\n                load();\n              }\n            })\n            .dash_toggle(key, val);\n        });\n      }\n\n      function load() {\n        google.script.run.withSuccessHandler(render).dash_getState();\n      }\n\n      bindToggle(\"tgProvider\", \"provider\", function (checked) { return checked ? \"giga\" : \"arena\"; });\n      bindToggle(\"tgCalWrite\", \"calendarWrite\");\n      bindToggle(\"tgAutoRoute\", \"autoRoute\");\n      bindToggle(\"tgEconomy\", \"economyMode\");\n      bindToggle(\"tgDigest\", \"dailyDigestEnabled\");\n      bindToggle(\"tgHistory\", \"historyEnabled\");\n\n      byId(\"btnRefresh\").addEventListener(\"click\", load);\n      byId(\"btnDiag\").addEventListener(\"click\", function () {\n        showNotice(\"Проверяю подключения...\");\n        google.script.run.withSuccessHandler(function (d) {\n          showNotice(\n            \"Telegram: \" + (d.telegram.ok ? (\"OK @\" + d.telegram.username) : d.telegram.error) + \"\\n\" +\n            \"GigaChat: \" + (d.gigachat.ok ? \"OK\" : d.gigachat.error) + \"\\n\" +\n            \"Arena API: \" + d.arena.status + \"\\n\" +\n            \"Календарей: \" + d.calendars.count + \" · v3 API: \" + (d.calendars.advancedApi ? \"вкл\" : \"выкл\")\n          );\n        }).dash_diagnostics();\n      });\n\n      byId(\"btnExport\").addEventListener(\"click\", function () {\n        google.script.run.withSuccessHandler(function (data) {\n          showNotice(JSON.stringify(data, null, 2));\n        }).dash_exportSafe();\n      });\n\n      byId(\"btnClearHistory\").addEventListener(\"click\", function () {\n        google.script.run.withSuccessHandler(function (res) {\n          if (res && res.ok) {\n            render(res.state);\n            showNotice(\"История диалогов очищена.\");\n          }\n        }).dash_clearHistory();\n      });\n\n      load();\n    })();\n  </script>\n</body>\n</html>\n"
};

/**
 * AI Hub v1.2.1 — объединённая сборка для Google Apps Script (V8)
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
  VERSION: "1.2.1",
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
    const known = /^(GIGA|ARENA|TG|CALENDAR|STORAGE|SETUP)_[A-Z0-9_]+$/;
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
    return {
      keyboard: [
        ["🟢 GigaChat", "🔵 Arena API"],
        ["🧠 Автоматический режим"],
        ["📅 Расписание", "💻 Код"],
        ["📚 Учёба", "💬 Общение"],
        ["🤖 Мои агенты", "📂 Мои чаты"],
        ["➕ Новый чат", "📊 Статистика"],
        ["📋 Задачи", "⚙️ Настройки"],
        ["❌ Отмена"]
      ],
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
    let processed = 0;

    try {
      const offset = AIHubConfig.getNum("TG_OFFSET", 0);
      const updates = this.call("getUpdates", {
        offset: offset,
        limit: 10,
        timeout: 0,
        allowed_updates: ["message", "callback_query"]
      }, false);

      AIHubConfig.set("LAST_POLL_AT", new Date().toISOString());

      if (!Array.isArray(updates) || !updates.length) {
        return { ok: true, processed: 0 };
      }

      for (let i = 0; i < updates.length; i++) {
        if (Date.now() - startedAt > AIHUB_APP.TIMING.POLL_BUDGET_MS) {
          AIHubSecurity.safeLog("warn", "TG_POLL_BUDGET_REACHED");
          break;
        }

        const update = updates[i];
        const updateId = update && update.update_id;

        if (typeof updateId === "number") {
          AIHubConfig.set("TG_OFFSET", Math.max(AIHubConfig.getNum("TG_OFFSET", 0), updateId + 1));
          if (this.isDuplicateUpdate(updateId)) {
            continue;
          }
          this.markUpdateSeen(updateId);
        }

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
    } finally {
      lock.releaseLock();
    }
  }
};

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
    AIHubConfig.cache().removeAll([this.TOKEN_CACHE_KEY, this.TOKEN_FP_KEY]);
  },

  credentialFingerprint(authKey, scope) {
    return AIHubSecurity.fingerprint(String(authKey || "") + "|" + String(scope || ""));
  },

  getAccessToken(forceRefresh, authOverride) {
    const key = (authOverride !== undefined && authOverride !== null
      ? String(authOverride)
      : AIHubConfig.get("GIGA_AUTH", "")
    ).replace(/^Basic\s+/i, "").trim();

    if (!key) {
      throw new Error("GIGA_NO_AUTH_KEY");
    }

    const scope = this.scope();
    const fp = this.credentialFingerprint(key, scope);
    const cache = AIHubConfig.cache();

    // При смене ключа или scope старый кеш автоматически сбрасывается
    if (!forceRefresh && !authOverride) {
      const cached = cache.get(this.TOKEN_CACHE_KEY);
      const cachedFp = cache.get(this.TOKEN_FP_KEY);
      if (cached && cachedFp === fp) {
        return cached;
      }
      if (cached && cachedFp !== fp) {
        this.clearTokenCache();
      }
    }

    let response;
    try {
      response = UrlFetchApp.fetch(AIHUB_APP.GIGA.OAUTH_URL, {
        method: "post",
        contentType: "application/x-www-form-urlencoded",
        headers: {
          "Authorization": "Basic " + key,
          "RqUID": Utilities.getUuid(),
          "Accept": "application/json"
        },
        payload: "scope=" + encodeURIComponent(scope),
        followRedirects: false,
        muteHttpExceptions: true,
        validateHttpsCertificates: true
      });
    } catch (e) {
      throw new Error("GIGA_OAUTH_NETWORK_OR_TLS_ERROR");
    }

    const status = response.getResponseCode();
    if (status === 401 || status === 403) {
      this.clearTokenCache();
      throw new Error("GIGA_OAUTH_HTTP_" + status);
    }
    if (status === 429) {
      throw new Error("GIGA_OAUTH_HTTP_429");
    }
    if (status !== 200) {
      throw new Error("GIGA_OAUTH_HTTP_" + status);
    }

    let data;
    try {
      data = JSON.parse(response.getContentText());
    } catch (e) {
      throw new Error("GIGA_OAUTH_BAD_JSON");
    }

    if (!data || !data.access_token) {
      throw new Error("GIGA_NO_ACCESS_TOKEN");
    }

    // Расчёт TTL по expires_at (unix ms) с запасом 120 сек
    let ttlSec = 1500;
    if (data.expires_at && Number.isFinite(Number(data.expires_at))) {
      const rawMs = Number(data.expires_at);
      const expMs = rawMs < 1e12 ? rawMs * 1000 : rawMs;
      ttlSec = Math.floor((expMs - Date.now()) / 1000) - 120;
    }
    ttlSec = Math.max(60, Math.min(1740, ttlSec));

    if (!authOverride) {
      cache.put(this.TOKEN_CACHE_KEY, data.access_token, ttlSec);
      cache.put(this.TOKEN_FP_KEY, fp, ttlSec);
    }

    return data.access_token;
  },

  listModels(authOverride) {
    const info = this.baseInfo();
    if (!info.ok) {
      throw new Error("GIGA_INVALID_BASE_URL");
    }
    const token = this.getAccessToken(false, authOverride);
    let response;
    try {
      response = UrlFetchApp.fetch(info.url + "/v1/models", {
        method: "get",
        headers: {
          "Authorization": "Bearer " + token,
          "Accept": "application/json"
        },
        followRedirects: false,
        muteHttpExceptions: true,
        validateHttpsCertificates: true
      });
    } catch (e) {
      throw new Error("GIGA_MODELS_NETWORK_OR_TLS_ERROR");
    }

    const status = response.getResponseCode();
    if (status === 401) {
      if (!authOverride) this.clearTokenCache();
      throw new Error("GIGA_HTTP_401");
    }
    if (status !== 200) {
      throw new Error("GIGA_HTTP_" + status);
    }

    const data = JSON.parse(response.getContentText());
    const models = Array.isArray(data && data.data)
      ? data.data.map(m => m && m.id).filter(Boolean)
      : [];
    return {
      models: models,
      legacyUrl: info.legacy,
      baseUrl: info.url
    };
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
      let hint = "";
      if (code === "GIGA_OAUTH_NETWORK_OR_TLS_ERROR" || code === "GIGA_MODELS_NETWORK_OR_TLS_ERROR") {
        hint = "Google Apps Script не смог подключиться по HTTPS (возможна блокировка порта 9443 или отсутствие корневого сертификата НУЦ Минцифры). Не отключайте проверку TLS — см. docs/GIGACHAT.md.";
      } else if (code === "GIGA_OAUTH_HTTP_401" || code === "GIGA_HTTP_401") {
        hint = "Проверьте Authorization Key (без префикса Basic) и scope (GIGACHAT_API_PERS).";
      } else if (code === "GIGA_OAUTH_HTTP_403" || code === "GIGA_HTTP_403") {
        hint = "Доступ запрещён (проверьте права проекта и scope).";
      } else if (code === "GIGA_OAUTH_HTTP_429" || code === "GIGA_HTTP_429") {
        hint = "Превышен лимит запросов GigaChat API. Повторите позже.";
      }
      return { ok: false, code: code, error: hint || ("Ошибка GigaChat: " + code) };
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
        error: "GigaChat пока не подключён. Календарь и локальные команды работают без ключа."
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
    const url = info.url + "/v1/chat/completions";
    const body = {
      model: model,
      messages: messages,
      max_tokens: budget.allowedOutput,
      stream: false
    };

    const attempt = (forceRefresh) => {
      let token;
      try {
        token = this.getAccessToken(forceRefresh);
      } catch (e) {
        return { ok: false, code: AIHubSecurity.sanitizeError(e), status: 0 };
      }

      let response;
      try {
        response = UrlFetchApp.fetch(url, {
          method: "post",
          contentType: "application/json",
          headers: {
            "Authorization": "Bearer " + token,
            "Accept": "application/json"
          },
          payload: JSON.stringify(body),
          followRedirects: false,
          muteHttpExceptions: true,
          validateHttpsCertificates: true
        });
      } catch (e) {
        return { ok: false, code: "GIGA_NETWORK_OR_TLS_ERROR", status: 0 };
      }

      const status = response.getResponseCode();
      return { ok: status === 200, status: status, response: response };
    };

    let res = attempt(false);
    // Однократное обновление OAuth-токена при HTTP 401
    if (!res.ok && res.status === 401) {
      this.clearTokenCache();
      res = attempt(true);
    }

    if (!res.ok) {
      const code = res.code || ("GIGA_HTTP_" + res.status);
      return {
        ok: false,
        code: code,
        error: this.formatHttpError(res.status, code)
      };
    }

    let result;
    try {
      result = JSON.parse(res.response.getContentText());
    } catch (e) {
      return { ok: false, code: "GIGA_BAD_JSON", error: "GigaChat вернул некорректный JSON." };
    }

    const answer = result && result.choices && result.choices[0] &&
      result.choices[0].message && result.choices[0].message.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return { ok: false, code: "GIGA_EMPTY_ANSWER", error: "Модель GigaChat не вернула текстовый ответ." };
    }

    const consumed = AIHubStats.recordUsage("giga", result.usage, inputEstimate + budget.allowedOutput);
    return {
      ok: true,
      provider: "giga",
      model: result.model || model,
      content: answer,
      tokensUsed: consumed,
      legacyWarning: info.legacy
    };
  },

  formatHttpError(status, code) {
    if (status === 401) return "⚠️ GigaChat HTTP 401: проверьте ключ авторизации (другой провайдер не вызван).";
    if (status === 403) return "⚠️ GigaChat HTTP 403: доступ запрещён (проверьте scope и тариф).";
    if (status === 429) return "⚠️ GigaChat HTTP 429: превышен лимит запросов. Повторите чуть позже.";
    if (status >= 500) return "⚠️ GigaChat HTTP " + status + ": временный сбой на стороне сервиса.";
    if (code === "GIGA_NETWORK_OR_TLS_ERROR" || code === "GIGA_OAUTH_NETWORK_OR_TLS_ERROR") {
      return "⚠️ Ошибка сети/TLS при обращении к GigaChat. Проверка сертификатов не отключается — см. docs/GIGACHAT.md.";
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
      return {
        ok: false,
        code: "ARENA_NETWORK_ERROR",
        error: "⚠️ Сетевая ошибка Arena API. GigaChat автоматически не вызван."
      };
    }

    const status = response.getResponseCode();
    if (status !== 200) {
      const headers = response.getHeaders ? response.getHeaders() : {};
      const retryAfter = headers["Retry-After"] || headers["retry-after"] || "";
      return {
        ok: false,
        code: "ARENA_HTTP_" + status,
        error: this.formatHttpError(status, retryAfter)
      };
    }

    let result;
    try {
      result = JSON.parse(response.getContentText());
    } catch (e) {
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
      return { ok: false, code: "ARENA_EMPTY_ANSWER", error: "Модель Arena API не вернула текстовый ответ." };
    }

    const normalizedUsage = result.usage ? {
      prompt_tokens: Number(result.usage.prompt_tokens || result.usage.input_tokens || 0),
      completion_tokens: Number(result.usage.completion_tokens || result.usage.output_tokens || 0),
      total_tokens: Number(result.usage.total_tokens || 0)
    } : null;
    if (normalizedUsage && !normalizedUsage.total_tokens) {
      normalizedUsage.total_tokens = normalizedUsage.prompt_tokens + normalizedUsage.completion_tokens;
    }

    const consumed = AIHubStats.recordUsage("arena", normalizedUsage, inputEstimate + budget.allowedOutput);
    return {
      ok: true,
      provider: "arena",
      model: result.model || model,
      content: answer,
      tokensUsed: consumed
    };
  },

  formatHttpError(status, retryAfter) {
    if (status === 401) return "⚠️ Arena API HTTP 401: проверьте API-ключ. Автоперехода на GigaChat нет.";
    if (status === 403) return "⚠️ Arena API HTTP 403: модель или доступ ограничены для вашего ключа.";
    if (status === 429) {
      const suffix = retryAfter ? (" Retry-After: " + retryAfter + " сек.") : "";
      return "⚠️ Arena API HTTP 429: превышен лимит запросов." + suffix + " Автоперехода на GigaChat нет.";
    }
    if (status >= 500) return "⚠️ Arena API HTTP " + status + ": сбой на стороне сервиса. Автоперехода нет.";
    return "⚠️ Arena API HTTP " + status + ". Автоперехода нет.";
  }
};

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

  resolveCalendar(nameOrId) {
    const list = this.selectedCalendars();
    if (!list.length) return null;
    if (!nameOrId) return list[0];
    const norm = AIHubSecurity.normalize(nameOrId);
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
    data.events.forEach((item, idx) => {
      const timeStr = item.allDay ? "Весь день" : (this.fmt(item.start) + "–" + this.fmt(item.end));
      const lockMark = this.isProtectedTitle(item.title) ? " 🛡" : "";
      const repMark = item.recurring ? " 🔁" : "";
      out += (idx + 1) + ". " + this.icon(item.calendarName) + " " +
        item.title + lockMark + repMark + "\n";
      out += "   🕐 " + timeStr + " · 📂 " + item.calendarName + "\n";
      if (item.location) {
        out += "   📍 " + item.location + "\n";
      }
    });
    out += "\n⚡ Использовано 0 токенов.";
    return out;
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
    if (!s || s === "сегодня") return todayYmd;
    if (s === "завтра") return AIHubCalendar.addDaysToYmd(todayYmd, 1);
    if (s === "послезавтра") return AIHubCalendar.addDaysToYmd(todayYmd, 2);

    // ДД.ММ.ГГГГ или ДД.ММ
    const ru = s.match(/^(\d{1,2})\.(\d{1,2})(?:\.(\d{4}))?$/);
    if (ru) {
      const year = ru[3] ? Number(ru[3]) : Number(todayYmd.slice(0, 4));
      return year + "-" + String(ru[2]).padStart(2, "0") + "-" + String(ru[1]).padStart(2, "0");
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
          errors.push("Календарь не найден: " + (act.calendar || "не указан"));
          continue;
        }
        const ymd = act.targetDate || act.sourceDate || AIHubCalendar.dateKey(curNow, tz);
        if (!act.title || !this.isValidTime(act.startTime)) {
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
        out += (idx + 1) + ". ➕ Создать: " + op.title + "\n" +
          "   📂 " + op.calendarName + " · " +
          AIHubCalendar.fmt(new Date(op.newStartMs), "dd.MM.yyyy HH:mm") + "–" +
          AIHubCalendar.fmt(new Date(op.newEndMs)) + "\n\n";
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

    if (/^(передай|отправь|перешли)( это)? (агенту|в расписание|в календарь|в учебу|мне)/.test(s)) {
      return { category: "forward", confidence: 0.95 };
    }

    if (/^(продолжи|объясни подробнее|исправь это|а почему|а теперь|добавь комментарии|сократи|проверь решение|реши другим способом)/.test(s)) {
      return { category: "continue", confidence: 0.9 };
    }

    if (/(напиши код|исправь код|найди ошибку|ошибка в коде|программирован|скрипт|python|javascript|typescript|html|css|sql|c\+\+|rust|go\b|apps script|json-парсер|алгоритм)/.test(s)) {
      return { category: "code", confidence: 0.9 };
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
      .addItem("Проверить подключения", "menuRunDiagnostics")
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

function openDashboard() {
  try {
    const html = (typeof AIHUB_EMBEDDED_HTML !== "undefined" && AIHUB_EMBEDDED_HTML && AIHUB_EMBEDDED_HTML.dashboard)
      ? HtmlService.createHtmlOutput(AIHUB_EMBEDDED_HTML.dashboard)
      : HtmlService.createHtmlOutputFromFile("Dashboard");
    html
      .setWidth(880)
      .setHeight(680)
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
    SpreadsheetApp.getUi().showModalDialog(html, "◈ AI Hub — Панель управления");
  } catch (e) {
    console.log("Для панели управления добавьте Dashboard.html в проект Apps Script привязанной Google Таблицы или используйте dist/AI-Hub-Standalone.gs.");
  }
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

    if (!message || !message.text) return;
    if (!AIHubSecurity.isOwnerMessage(message)) return;

    this.handleMessage(message);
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
    AIHubTelegram.send(
      "🟢 GigaChat активирован.\n" +
      "Обращения к Arena API остановлены."
    );
  },

  handleCallback(data) {
    const parts = String(data || "").split(":");
    const kind = parts[0];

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

  handleCalendarText(text) {
    const s = AIHubSecurity.normalize(text);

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

    // 2. Простые просмотры (0 токенов!)
    if (/следующ/.test(s)) {
      AIHubTelegram.send(AIHubCalendar.formatNextEvent());
      return;
    }
    if (/свободн/.test(s)) {
      const dayToken = s.indexOf("завтра") >= 0 ? 1 : (s.indexOf("послезавтра") >= 0 ? 2 : 0);
      AIHubTelegram.send(AIHubCalendar.formatFreeSlots(dayToken));
      return;
    }
    if (/загружен/.test(s)) {
      AIHubTelegram.send(AIHubCalendar.formatWorkload());
      return;
    }
    if (/недел/.test(s)) {
      AIHubTelegram.send(AIHubCalendar.formatWeekSchedule(), AIHubKeyboard.calendarQuick());
      return;
    }
    if (/послезавтра/.test(s)) {
      AIHubTelegram.send(AIHubCalendar.formatDaySchedule(2), AIHubKeyboard.calendarQuick());
      return;
    }
    if (/завтра/.test(s)) {
      AIHubTelegram.send(AIHubCalendar.formatDaySchedule(1), AIHubKeyboard.calendarQuick());
      return;
    }
    const dateRu = s.match(/(\d{1,2}\.\d{1,2}(?:\.\d{4})?)/);
    if (dateRu && !/(перенес|удал|отмен|добав|созда|измени)/.test(s)) {
      const ymd = AIHubCalendarPlanner.parseNaturalDay(dateRu[1]);
      if (ymd) {
        AIHubTelegram.send(AIHubCalendar.formatDaySchedule(ymd), AIHubKeyboard.calendarQuick());
        return;
      }
    }

    // 3. Сложный запрос изменения -> формируем структурированный JSON-план через активную модель
    if (/(перенес|удал|отмен|добав|созда|измени|перестро)/.test(s)) {
      const activeReady = AIHubConfig.provider() === "arena"
        ? AIHubArena.isReady()
        : AIHubConfig.hasSecret("GIGA_AUTH");

      if (!activeReady) {
        AIHubTelegram.send(
          "📅 Для быстрого переноса без нейросети используй:\n\n" +
          "Перенеси завтра 3 на 19:00\n\n" +
          "Где 3 — номер мероприятия в /tomorrow.\nИзменения не внесены."
        );
        return;
      }

      AIHubTelegram.typing();
      const todayYmd = AIHubCalendar.dateKey(new Date());
      const planResp = AIHubAgents.callActiveProvider("planner", [
        { role: "system", content: AIHUB_APP.PROMPTS.calendarPlanner },
        {
          role: "user",
          content: "Сегодня: " + todayYmd + " (" + AIHubConfig.timezone() + ").\n" +
            "Запрос пользователя: " + text
        }
      ], { maxTokens: AIHubConfig.outputLimit("planner") });

      if (!planResp.ok) {
        AIHubTelegram.send(planResp.error + "\n\nМожно использовать точную команду: Перенеси завтра 3 на 19:00");
        return;
      }

      const rawJson = AIHubSecurity.parseModelJson(planResp.content);
      const valid = AIHubCalendarPlanner.validatePlanSchema(rawJson);
      if (!valid.ok) {
        AIHubTelegram.send(
          "⚠️ Не удалось безопасно разобрать план изменений: " + valid.error +
          "\nИспользуйте: Перенеси завтра 3 на 19:00"
        );
        return;
      }

      const built = AIHubCalendarPlanner.buildPendingPlan(valid.actions);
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
    }

    AIHubTelegram.send(AIHubCalendar.formatDaySchedule(0), AIHubKeyboard.calendarQuick());
  },

  runAiRequest(category, text, opts) {
    AIHubTelegram.typing();
    const res = AIHubAgents.ask(category, text, opts);
    if (!res.ok) {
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

    if (text === "/start" || text === "/help") {
      AIHubTelegram.send(
        "◈ AI Hub v" + AIHUB_APP.VERSION + "\n\n" +
        "Персональный ассистент.\n" +
        "Провайдер: " + AIHubConfig.providerLabel() + "\n\n" +
        "/today · /tomorrow · /week — расписание\n" +
        "/next · /free · /load — анализ дня и недели\n" +
        "/move завтра 3 19:00 — безопасный перенос\n" +
        "/giga · /arena — переключение провайдера\n" +
        "/auto · /code · /study · /chat — режимы\n" +
        "/agents · /chats · /tasks — агенты, диалоги, задачи\n" +
        "/new · /stats · /settings · /export · /cancel",
        AIHubKeyboard.main()
      );
      return;
    }

    if (text === "🟢 GigaChat" || text === "/giga") { this.switchProvider("giga"); return; }
    if (text === "🔵 Arena API" || text === "/arena") { this.switchProvider("arena"); return; }

    if (Object.prototype.hasOwnProperty.call(modeButtons, text)) {
      const m = modeButtons[text];
      AIHubConfig.set("MODE", m);
      AIHubTelegram.send(
        "✅ Режим: " + m,
        m === "calendar" ? AIHubKeyboard.calendarQuick() : null
      );
      return;
    }

    if (text === "/today" || text === "📆 Сегодня") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatDaySchedule(0), AIHubKeyboard.calendarQuick());
      return;
    }
    if (text === "/tomorrow" || text === "🌅 Завтра") {
      AIHubStats.incLocal();
      AIHubTelegram.send(AIHubCalendar.formatDaySchedule(1), AIHubKeyboard.calendarQuick());
      return;
    }
    if (text === "/week" || text === "🗓 Неделя") {
      AIHubStats.incLocal();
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

    // Обычное сообщение -> маршрутизатор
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
