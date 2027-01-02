/* دعواتي — التثبيت: كشف المتصفح الداخلي (واتساب)، مودال الخطوات، وبانر واضح */
(function () {
  'use strict';
  var D = window.__DW;

  var UA = navigator.userAgent || '';
  var INAPP = /(WhatsApp|FBAN|FBAV|FB_IAB|Instagram|Line\/|Telegram|TikTok|Twitter|Snapchat|MicroMessenger|GSA\/)/i.test(UA);
  var IS_IOS = /iPad|iPhone|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var IS_ANDROID = /Android/i.test(UA);
  var STANDALONE = false;
  try {
    STANDALONE = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  } catch (e) {}
  var APP_NAME = (window.DW_CONFIG && window.DW_CONFIG.name) || 'التطبيق';

  function openInSafari() {
    var url = location.href;
    if (IS_IOS) { location.href = 'x-safari-' + url.replace(/^https?:\/\//, 'https://'); return; }
    window.open(url, '_blank');
  }
  function copyLink() {
    var u = location.href;
    try {
      navigator.clipboard.writeText(u).then(function () { toast('اتنسخ اللينك — افتحه في سفاري أو كروم'); },
        function () { fallback(); });
    } catch (e) { fallback(); }
    function fallback() {
      var t = document.createElement('textarea');
      t.value = u; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch (e) {}
      t.remove();
      toast('اتنسخ اللينك — افتحه في سفاري أو كروم');
    }
  }
  function toast(msg) {
    if (D && D.toast) D.toast(msg);
    else if (window.__dwFail) window.__dwFail(msg);
  }

  /* ---------------- بانر فوق ---------------- */
  function banner() {
    if (!INAPP || STANDALONE) return;
    if (document.getElementById('inappBar')) return;
    var bar = document.createElement('div');
    bar.id = 'inappBar';
    bar.innerHTML =
      '<div class="ib-txt"><b>إنت فاتح جوه ' + (/(WhatsApp)/i.test(UA) ? 'واتساب' : 'تطبيق تاني') + '</b>' +
      '<span>التثبيت مش بيشتغل هنا — افتحه في ' + (IS_IOS ? 'Safari' : 'Chrome') + '</span></div>' +
      '<div class="ib-acts"><button id="ibOpen">افتح في ' + (IS_IOS ? 'Safari' : 'Chrome') + '</button>' +
      '<button id="ibCopy" class="ghost">انسخ اللينك</button></div>' +
      '<button id="ibX" class="x" aria-label="إغلاق">✕</button>';
    document.body.appendChild(bar);
    document.body.classList.add('has-inapp');
    var setH = function () { document.documentElement.style.setProperty('--inapp-h', bar.offsetHeight + 'px'); };
    setH(); setTimeout(setH, 300); window.addEventListener('resize', setH);
    document.getElementById('ibOpen').onclick = openInSafari;
    document.getElementById('ibCopy').onclick = copyLink;
    document.getElementById('ibX').onclick = function () {
      bar.remove();
      document.body.classList.remove('has-inapp');
      document.documentElement.style.removeProperty('--inapp-h');
    };
  }

  /* ---------------- مودال الخطوات ---------------- */
  function stepsHtml() {
    if (INAPP) {
      return '<p class="im-note">إنت فاتح اللينك من جوه ' + (/(WhatsApp)/i.test(UA) ? 'واتساب' : 'تطبيق تاني') +
        '، والتثبيت مش بيشتغل في المتصفح الداخلي بتاعه.</p>' +
        '<ol class="steps">' +
        '<li>دوس <b>⋯</b> أو <b>⋮</b> فوق في المتصفح الداخلي.</li>' +
        '<li>اختار <b>«افتح في ' + (IS_IOS ? 'Safari' : 'Chrome') + '»</b>.</li>' +
        '<li>بعد ما الصفحة تفتح في المتصفح، ارجع دوس «نزّل التطبيق» وامشي على الخطوات.</li>' +
        '</ol>';
    }
    if (IS_IOS) {
      return '<ol class="steps">' +
        '<li>دوس زرار المشاركة <b>↑</b> تحت في سفاري.</li>' +
        '<li>انزل في القايمة واختار <b>«إضافة إلى الشاشة الرئيسية»</b>.</li>' +
        '<li>دوس <b>إضافة</b> — هتلاقي أيقونة «' + APP_NAME + '» مع تطبيقاتك.</li>' +
        '</ol>' +
        '<p class="im-note">لازم من سفاري. لو فاتحه من كروم على الآيفون، افتحه في سفاري الأول.</p>';
    }
    if (IS_ANDROID) {
      return (window.__installPrompt
        ? '<p class="im-note">متصفحك بيدعم التثبيت بضغطة واحدة.</p>'
        : '') +
        '<ol class="steps">' +
        '<li>دوس قايمة المتصفح <b>⋮</b> فوق على الشمال.</li>' +
        '<li>اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li>' +
        '<li>أكّد — هتلاقي أيقونة «' + APP_NAME + '» على الشاشة.</li>' +
        '</ol>';
    }
    return '<ol class="steps">' +
      '<li>على الكمبيوتر: من كروم أو إيدج دوس على أيقونة <b>التثبيت</b> اللي في شريط العنوان (شكل شاشة صغيرة بـ↓) أو من قايمة ⋮ اختار <b>«تثبيت ' + APP_NAME + '»</b>.</li>' +
      '<li>هيتفتح كنافذة مستقلة بأيقونته، وتلاقيه في قايمة البرامج.</li>' +
      '<li>على الموبايل: افتح اللينك من سفاري (آيفون) أو كروم (أندرويد) وامشي على خطوات الإضافة للشاشة الرئيسية.</li>' +
      '</ol>' +
      '<p class="im-note">على الآيفون التثبيت من سفاري بس. على أندرويد من كروم أو أي متصفح بيدعم التثبيت.</p>';
  }

  function modal() {
    var old = document.getElementById('installSheet');
    if (old) old.remove();
    var box = document.createElement('div');
    box.id = 'installSheet';
    box.className = 'ishsheet';
    var primary = '';
    if (INAPP) primary = '<button class="btn primary sm" id="imOpen">افتح في ' + (IS_IOS ? 'Safari' : 'Chrome') + '</button>' +
      '<button class="btn ghost sm" id="imCopy">انسخ اللينك</button>';
    else if (IS_ANDROID && window.__installPrompt) primary = '<button class="btn primary sm" id="imPrompt">ثبّت التطبيق</button>';
    else primary = '<a class="btn primary sm" href="#/install">صفحة التنزيل بالخطوات</a>';

    box.innerHTML = '<div class="ishbox">' +
      '<div class="shhead"><b>تثبيت ' + APP_NAME + ' على الشاشة الرئيسية</b><button class="x" id="imX">✕</button></div>' +
      '<div class="im-body">' + stepsHtml() + '</div>' +
      '<div class="acts">' + primary + '</div>' +
      '</div>';
    document.body.appendChild(box);
    box.onclick = function (e) { if (e.target === box) box.remove(); };
    document.getElementById('imX').onclick = function () { box.remove(); };
    var o = document.getElementById('imOpen'); if (o) o.onclick = openInSafari;
    var c = document.getElementById('imCopy'); if (c) c.onclick = copyLink;
    var pr = document.getElementById('imPrompt');
    if (pr) pr.onclick = function () {
      var p = window.__installPrompt;
      if (!p) { toast('التثبيت مش متاح دلوقتي — استخدم قايمة المتصفح'); return; }
      p.prompt();
      p.userChoice.then(function () { window.__installPrompt = null; box.remove(); });
    };
  }

  window.dwInstall = function () {
    if (STANDALONE) { toast('التطبيق متسطّب عندك ✓'); return; }
    if (INAPP) { banner(); modal(); return; }
    modal();
  };

  /* ---------------- الزرار + قسم التحميل ---------------- */
  function hookButton() {
    var b = document.getElementById('installBtn');
    if (!b || b.getAttribute('data-inst') === '1') return;
    b.setAttribute('data-inst', '1');
    b.onclick = function (e) { e.preventDefault(); window.dwInstall(); };
  }

  function footer() {
    var hash = (location.hash || '#/').replace(/^#\/?/, '');
    if (hash.indexOf('install') === 0 || hash.indexOf('admin') === 0) return;
    if (STANDALONE) return;
    var view = document.getElementById('view');
    if (!view || !view.children.length) return;
    if (view.querySelector('.dlfoot')) return;
    var card = document.createElement('div');
    card.className = 'card dlfoot';
    card.innerHTML = '<div class="dlrow"><span class="dlicon">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a1 1 0 0 1 1 1v9.6l2.3-2.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L11 13.6V4a1 1 0 0 1 1-1zM4 19a1 1 0 0 1 1-1h14a1 1 0 1 1 0 2H5a1 1 0 0 1-1-1z"/></svg>' +
      '</span><div class="dltxt"><div class="dlt">للتحميل اضغط هنا</div>' +
      '<div class="dls">' + (INAPP ? 'افتح اللينك في ' + (IS_IOS ? 'Safari' : 'Chrome') + ' الأول' : 'تثبيت على الشاشة الرئيسية') + '</div></div>' +
      '<button class="btn primary sm" id="dlBtn">تحميل</button></div>';
    view.appendChild(card);
    document.getElementById('dlBtn').onclick = function () { window.dwInstall(); };
  }

  function afterRender() {
    hookButton();
    footer();
    banner();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', afterRender);
  else afterRender();
  window.addEventListener('hashchange', function () { setTimeout(afterRender, 300); });
  try {
    var view = document.getElementById('view');
    if (view && window.MutationObserver) new MutationObserver(function () { setTimeout(afterRender, 60); }).observe(view, { childList: true });
  } catch (e) {}
})();
