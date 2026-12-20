(function () {
  'use strict';

  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;

  function ready(onBack) {
    if (!tg) return;
    tg.ready();
    tg.expand();
    if (tg.isVersionAtLeast && tg.isVersionAtLeast('6.1') && tg.BackButton) {
      tg.BackButton.onClick(onBack);
    }
  }

  function setBackVisible(show) {
    if (tg && tg.isVersionAtLeast && tg.isVersionAtLeast('6.1') && tg.BackButton) {
      if (show) tg.BackButton.show();
      else tg.BackButton.hide();
    }
  }

  function haptic() {
    if (tg && tg.isVersionAtLeast && tg.isVersionAtLeast('6.1') && tg.HapticFeedback) {
      tg.HapticFeedback.selectionChanged();
    }
  }

  function alertBox(text) {
    if (tg && tg.isVersionAtLeast && tg.isVersionAtLeast('6.2') && tg.initData && tg.showAlert) {
      tg.showAlert(text);
    } else if (window.AIHubApp && window.AIHubApp.showBanner) {
      window.AIHubApp.showBanner(text, false);
    }
  }

  function confirmBox(text, cb) {
    if (tg && tg.isVersionAtLeast && tg.isVersionAtLeast('6.2') && tg.initData && tg.showConfirm) {
      tg.showConfirm(text, cb);
    } else {
      cb(window.confirm(text));
    }
  }

  function inTelegram() {
    return Boolean(tg && tg.platform && tg.platform !== 'unknown');
  }

  function initData() {
    return tg && tg.initData ? tg.initData : '';
  }

  function colorScheme() {
    return tg && tg.colorScheme ? tg.colorScheme : 'dark';
  }

  window.AIHubTG = {
    raw: tg,
    ready: ready,
    setBackVisible: setBackVisible,
    haptic: haptic,
    alertBox: alertBox,
    confirmBox: confirmBox,
    inTelegram: inTelegram,
    initData: initData,
    colorScheme: colorScheme
  };
})();
