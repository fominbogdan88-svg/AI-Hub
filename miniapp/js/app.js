(function () {
  'use strict';

  const PAGES = ['home', 'calendar', 'ai', 'finance', 'study', 'code', 'stats', 'settings'];

  const CHEVRON_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>';

  const ACTION_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/></svg>';

  function setGreeting() {
    const hour = new Date().getHours();
    let label = 'Доброй ночи';
    if (hour >= 5 && hour < 12) label = 'Доброе утро';
    else if (hour >= 12 && hour < 18) label = 'Добрый день';
    else if (hour >= 18) label = 'Добрый вечер';
    // Персональное имя владельца не зашивается в публичный HTML
    const el = document.getElementById('greeting');
    if (el) el.textContent = label + '!';
  }

  function showBanner(text, isError) {
    const el = document.getElementById('status-banner');
    if (!el) return;
    el.textContent = text;
    el.classList.toggle('err', Boolean(isError));
    el.classList.add('show');
    window.setTimeout(() => el.classList.remove('show'), 4500);
  }

  function fillActionList(containerId, items) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.textContent = '';
    items.forEach(([action, title, desc]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'row';
      btn.dataset.action = action;

      const icon = document.createElement('span');
      icon.className = 'row-icon';
      icon.innerHTML = ACTION_SVG;

      const body = document.createElement('span');
      body.className = 'row-body';

      const t = document.createElement('div');
      t.className = 'row-title';
      t.textContent = title;

      const s = document.createElement('div');
      s.className = 'row-sub';
      s.textContent = desc;

      const arrow = document.createElement('span');
      arrow.className = 'arrow';
      arrow.innerHTML = CHEVRON_SVG;

      body.append(t, s);
      btn.append(icon, body, arrow);
      container.appendChild(btn);
    });
  }

  function showPage(name) {
    if (PAGES.indexOf(name) < 0) return;
    document.querySelectorAll('.page').forEach(p => {
      p.classList.toggle('active', p.id === name);
    });
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.page === name);
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
    window.AIHubTG.setBackVisible(name !== 'home');
  }

  function init() {
    window.AIHubApp = {
      showPage: showPage,
      showBanner: showBanner,
      fillActionList: fillActionList
    };

    window.AIHubMiniCalendar.render();
    window.AIHubMiniFinance.render();
    window.AIHubMiniAgents.render();
    window.AIHubMiniSettings.render();
    setGreeting();

    const modeNotice = document.getElementById('mode-notice');
    if (modeNotice) {
      modeNotice.textContent = window.AIHubAPI.isBackendMode
        ? 'Режим Live Backend активен (авторизация по подписи Telegram initData).'
        : 'Режим keyboard (sendData): команды передаются существующему боту, результаты приходят в чат Telegram.';
    }

    document.addEventListener('click', event => {
      const target = event.target.closest('[data-page], [data-action], [data-prompt], [data-subject]');
      if (!target) return;
      window.AIHubTG.haptic();
      if (target.dataset.page) showPage(target.dataset.page);
      else if (target.dataset.action) window.AIHubAPI.sendAction(target.dataset.action);
      else if (target.dataset.prompt) window.AIHubMiniAgents.sendPrompt(target.dataset.prompt);
      else if (target.dataset.subject) window.AIHubMiniAgents.selectSubject(target.dataset.subject);
    });

    window.AIHubTG.ready(() => showPage('home'));
    if (window.AIHubAPI.isBackendMode) {
      window.AIHubMiniCalendar.loadLive();
      window.AIHubMiniFinance.loadLive();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
