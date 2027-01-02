/* دعواتي — إشعارات الدعوة (Notification API + Service Worker) */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var el = D.el, ar = D.ar, esc = D.esc, load = D.load, save = D.save, S = D.S;

  /* مفتاح VAPID العام — مفتاح عام آمن للنشر. الخاص في GitHub Secrets فقط. */
  var VAPID_PUBLIC = 'BNS30FFKBOusgQHB7KqQomt10E2XpoNibK5jQ2p9XFVsXk6ewa_XqgybXriCRNZYgDioMKtA_o1dhfaDyugxlio';
  var INBOX = 'https://ntfy.sh/daawati-subs-omda9x4k26dec';

  function hasNotif() { return typeof window.Notification !== 'undefined'; }
  function perm() { return hasNotif() ? Notification.permission : 'unsupported'; }
  function hasSW() { return 'serviceWorker' in navigator; }
  function isIOS() { return /iPad|iPhone|iPod/.test(navigator.userAgent); }
  function isStandalone() {
    try { return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; } catch (e) { return false; }
  }
  function every() {
    var v = D.settings && D.settings.duaEvery;
    return (v === 30 || v === 60) ? v : 0;
  }

  var DUAS = null;
  function getDua() {
    if (DUAS && DUAS.length) return Promise.resolve(DUAS);
    return D.getJSON('data/dua-rotate.json').then(function (j) { DUAS = j.duas || []; return DUAS; });
  }
  function pick(list) {
    var slot = Math.floor(Date.now() / (every() * 60000));
    return list[Math.abs((slot * 2654435761) % list.length)];
  }

  function show(dua) {
    var title = 'دعوة الساعة ';
    var body = dua.t.length > 180 ? dua.t.slice(0, 177) + '…' : dua.t;
    if (hasSW() && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then(function (reg) {
        reg.showNotification(title, {
          body: body,
          icon: 'icons/icon-192.png',
          badge: 'icons/icon-192.png',
          tag: 'dua-hour',
          renotify: true,
          dir: 'rtl',
          lang: 'ar'
        });
      }).catch(function () {});
      return;
    }
    try { new Notification(title, { body: body, icon: 'icons/icon-192.png', dir: 'rtl', lang: 'ar' }); } catch (e) {}
  }

  var timer = null;
  function loop() {
    if (timer) { clearInterval(timer); timer = null; }
    if (perm() !== 'granted' || !every()) return;
    timer = setInterval(function () {
      if (perm() !== 'granted' || !every()) return;
      var slot = Math.floor(Date.now() / (every() * 60000));
      var last = 0;
      try { last = parseInt(localStorage.getItem('dw.notifSlot') || '0', 10); } catch (e) {}
      if (slot === last) return;
      try { localStorage.setItem('dw.notifSlot', String(slot)); } catch (e) {}
      getDua().then(function (list) { if (list && list.length) show(pick(list)); }).catch(function () {});
    }, 60000);
  }

  function statusText() {
    var p = perm();
    if (!hasNotif()) return 'الجهاز/المتصفح ده مش بيدعم الإشعارات — الدعوة بتظهر جوه التطبيق.';
    if (p === 'granted') return 'الإشعارات مفعّلة ✓ هتجيلك كل ' + (every() === 30 ? 'نص ساعة' : 'ساعة') + ' وإنت فاتح التطبيق أو التاب مفتوح في الخلفية.';
    if (p === 'denied') return 'الإشعارات مرفوضة من إعدادات المتصفح. لازم تسمح بيها من إعدادات الموقع في المتصفح الأول.';
    return 'الإشعارات مش مفعّلة. دوس «فعّل الإشعارات» ووافق.';
  }

  function mount(box) {
    if (!box) return;
    var p = perm();
    var html = '<div class="notifrow">' +
      '<div class="notiftitle">إشعارات الدعوة</div>' +
      '<div class="notifstate">' + esc(statusText()) + '</div>';
    if (hasNotif() && p === 'default') html += '<button class="duaopt" id="nAsk">فعّل الإشعارات</button>';
    if (hasNotif() && p === 'granted') {
      html += '<button class="duaopt" id="nTest">جرّب إشعار دلوقتي</button>';
      html += '<button class="duaopt" id="nOff">أوقف الإشعارات</button>';
    }
    html += '</div>';
    box.innerHTML = html;

    var ask = document.getElementById('nAsk');
    if (ask) ask.onclick = function () {
      ask.textContent = '…';
      Notification.requestPermission().then(function () {
        if (perm() !== 'granted') {
          if (D.toast) D.toast('الإشعارات مش مفعّلة');
          mount(box);
          return;
        }
        subscribe().then(function () {
          if (D.toast) D.toast('الإشعارات اتفعّلت ✓');
          mount(box);
        }).catch(function (e) {
          if (D.toast) D.toast(e && e.message === 'no-push' ? 'المتصفح ده مش بيدعم الإشعارات — الدعوة بتظهر جوه التطبيق' : 'مش قادرين نسجل الإشعارات دلوقتي');
          mount(box);
        });
      }).catch(function () { mount(box); });
    };
    var off = document.getElementById('nOff');
    if (off) off.onclick = function () {
      off.textContent = '…';
      unsubscribe().then(function () {
        loop();
        if (D.toast) D.toast('الإشعارات اتوقفت');
        mount(box);
      }).catch(function () { mount(box); });
    };
    var test = document.getElementById('nTest');
    if (test) test.onclick = function () {
      getDua().then(function (list) { if (list && list.length) show(pick(list)); }).catch(function () {});
    };
    loop();
  }

  function b64ToBytes(b64) {
    var pad = '='.repeat((4 - b64.length % 4) % 4);
    var s = (b64 + pad).replace(/-/g, '+').replace(/_/g, '/');
    var raw = atob(s), arr = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
    return arr;
  }

  function subscribe() {
    if (!hasSW() || !('PushManager' in window)) return Promise.reject(new Error('no-push'));
    return navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (existing) {
        if (existing) return existing;
        return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID_PUBLIC) });
      });
    }).then(function (sub) {
      var j = sub.toJSON ? sub.toJSON() : sub;
      return fetch(INBOX, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ sub: j, at: Date.now() })
      }).then(function () {
        try { localStorage.setItem('dw.subEndpoint', (j && j.endpoint) || ''); } catch (e) {}
        return true;
      });
    });
  }

  function unsubscribe() {
    if (!hasSW() || !('PushManager' in window)) return Promise.resolve(false);
    var ep = '';
    try { ep = localStorage.getItem('dw.subEndpoint') || ''; } catch (e) {}
    return navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription();
    }).then(function (sub) {
      var ep2 = ep || (sub && sub.endpoint) || '';
      var done = sub ? sub.unsubscribe() : Promise.resolve(true);
      return done.then(function () {
        if (!ep2) return true;
        return fetch(INBOX, {
          method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({ unsub: ep2 })
        }).then(function () { return true; }).catch(function () { return true; });
      }).then(function () {
        try { localStorage.removeItem('dw.subEndpoint'); } catch (e) {}
        return true;
      });
    });
  }

  window.dwNotifyMount = mount;
  window.dwNotifySubscribe = subscribe;
  window.dwNotifyUnsubscribe = unsubscribe;
  window.dwNotifyShow = function () {
    return getDua().then(function (list) { if (list && list.length) show(pick(list)); });
  };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) loop(); });
  setTimeout(loop, 1500);
})();
