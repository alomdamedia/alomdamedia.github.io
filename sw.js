/* دعواتي — service worker: تخزين أوفلاين */
var CACHE = 'daawati-v51';
var CORE = [
  './',
  './index.html',
  './app.css',
  './features.css',
  './theme.css',
  './config.js',
  './app.js',
  './prayer.js',
  './prayer-calc.js',
  './quran.js',
  './more.js',
  './ramadan.js',
  './kids.js',
  './dua-answered.js',
  './quiz.js',
  './family.js',
  './khatma-group.js',
  './search.js',
  './radio.js',
  './tv.js',
  './features.js',
  './theme.js',
  './ibadat.js',
  './reminders.js',
  './install.js',
  './ibadat2.js',
  './data/names.js',
  './notify.js',
  './health.js',
  './stats.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './data/duas.js',
  './data/cities.json',
  './data/prophets.js',
  './data/duas-sections.js',
  './dua-sections.js',
  './data/prophets-full.js',
  './data/adhan.mp3',
  './data/fiqh.json',
  './data/tips.json',
  './data/health.json',
  './data/remedy.json',
  './data/dua-rotate.json',
  './data/dreams.json',
  './data/radio.json',
  './data/tv.json',
  './data/adhkar.json',
  './data/quran/surahs.json',
  './data/hadith/topics.json',
  './data/hadith/idx.json'
];

// مهلة: لو الطلب اتأخر أكتر من كذا ثانية، نفّذ الخطة البديلة (كاش) بدل ما نستنى
function withTimeout(promise, ms, fallback) {
  return new Promise(function (resolve, reject) {
    var done = false;
    var t = setTimeout(function () {
      if (done) return;
      done = true;
      Promise.resolve().then(fallback).then(resolve, function () { reject(new Error('offline')); });
    }, ms);
    promise.then(function (v) {
      if (done) return; done = true; clearTimeout(t); resolve(v);
    }, function (err) {
      if (done) return; done = true; clearTimeout(t);
      Promise.resolve().then(fallback).then(resolve, function () { reject(err); });
    });
  });
}

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(CORE.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  // فتح التطبيق: جرّب النت الأول وارجع للكاش لو مفيش
  if (req.mode === 'navigate') {
    e.respondWith(
      withTimeout(fetch(req).then(function (r) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put('./index.html', copy); });
        return r;
      }), 4500, function () {
        // النت بطيء أو الشبكة بتحجب: اعرض النسخة المتخزنة على طول بدل شاشة فاضية
        return caches.match('./index.html').then(function (r) { return r || caches.match('./'); });
      })
    );
    return;
  }

  // صوت/فيديو: سيبها للنت على طول (البث المباشر مش بيتخزن، وتخزينه بيعلّق التشغيل)
  if (req.destination === 'audio' || req.destination === 'video' ||
      /\.(mp3|m3u8|m4a|aac|ogg|opus|ts)(\?|$)/i.test(url.pathname) ||
      req.headers.get('range')) {
    return;
  }

  var isCode = /\.(js|css|html|webmanifest)$/.test(url.pathname) || url.pathname === '/' ;

  // الكود (html/css/js): النت الأول عشان أي تحديث يوصل فورًا، والكاش احتياطي
  if (url.origin === location.origin && isCode) {
    e.respondWith(
      withTimeout(fetch(req).then(function (r) {
        if (r && r.status === 200) {
          var copy = r.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return r;
      }), 4500, function () {
        return caches.match(req).then(function (r) { return r || fetch(req); });
      })
    );
    return;
  }

  // بيانات التطبيق والأيقونات: الكاش الأول
  if (url.origin === location.origin) {
    e.respondWith(
      caches.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (r) {
          if (r && r.status === 200) {
            var copy = r.clone();
            caches.open(CACHE).then(function (c) { c.put(req, copy); });
          }
          return r;
        }).catch(function () { return hit; });
      })
    );
    return;
  }

  // مواقيت الصلاة (خارج الموقع): النت الأول مع كاش احتياطي
  e.respondWith(
    fetch(req).then(function (r) {
      var copy = r.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return r;
    }).catch(function () { return caches.match(req); })
  );
});

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: (e.data && e.data.text && e.data.text()) || '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'دعوة الساعة', {
    body: d.body || '',
    icon: 'icons/icon-192.png',
    badge: 'icons/icon-192.png',
    dir: 'rtl',
    lang: 'ar',
    tag: 'dua-hour'
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ('focus' in list[i]) return list[i].focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('./');
    })
  );
});
