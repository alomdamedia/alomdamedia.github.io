/* دعواتي — ختمة القرآن وسجل الصلوات */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var el = D.el, ar = D.ar, esc = D.esc, save = D.save, load = D.load;

  function key(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function parseKey(s) {
    var p = String(s || '').split('-');
    return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
  }
  function daysBetween(a, b) {
    var ms = 86400000;
    var A = new Date(a.getFullYear(), a.getMonth(), a.getDate());
    var B = new Date(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((B - A) / ms);
  }

  /* ================= ختمة القرآن ================= */
  // بدايات الأجزاء (٣٠ جزء) في المصحف المدني: [رقم السورة, رقم الآية]
  var JUZ = [
    [1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41],
    [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56],
    [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1]
  ];
  var KKEY = 'dw.khatma';

  function khatma() {
    var k = load(KKEY, null);
    if (!k) { k = { plan: 30, start: key(), done: [] }; save(KKEY, k); }
    if (!k.done) k.done = [];
    return k;
  }

  var SURAH_NAMES = [];

  function renderKhatma() {
    var k = khatma();
    var wrap = el('div', '');
    wrap.innerHTML = '<div class="sect-title"><h2>ختمة القرآن</h2><span class="muted">' + ar(k.plan) + ' يوم</span></div>' +
      '<div class="card kcard">' +
      '<div class="krow"><span>الخطة</span><span class="chips" id="kPlan">' +
      [30, 60].map(function (n) { return '<button class="chip' + (k.plan === n ? ' on' : '') + '" data-n="' + n + '">' + ar(n) + ' يوم</button>'; }).join('') +
      '</span></div>' +
      '<div class="krow"><span>بدأت في</span><b id="kStart">' + esc(k.start) + '</b></div>' +
      '<div id="kStat"></div>' +
      '</div>' +
      '<div class="kbar"><i id="kBar"></i></div>' +
      '<a class="card" href="#/khatma-group" style="display:block;text-decoration:none;color:inherit;margin:10px 0">' +
      '<div class="row" style="padding:0"><div class="grow"><div class="t">ختمة العيلة</div>' +
      '<div class="s">كل واحد يسجّل أجزاءه وتشوفوا تقدم بعض بلينك واحد</div></div><div class="arrow">‹</div></div></a>' +
      '<div class="sect-title" style="margin-top:14px"><h2>الأجزاء</h2><span class="muted">دوس على الجزء لما تخلصه</span></div>' +
      '<div id="kJuz"></div>' +
      '<div class="pnote">⚠️ بدايات الأجزاء على ترتيب المصحف المدني. لو مصحفك مقسّم غير كده، امشي على مصحفك — والعدّاد بيحسب الجزء اللي علّمته.</div>';
    D.view.appendChild(wrap);

    function paint() {
      k = khatma();
      var done = k.done.length;
      var perDay = 30 / k.plan;
      var elapsed = Math.max(0, daysBetween(parseKey(k.start), new Date())) + 1;
      var should = Math.min(30, Math.floor((elapsed - 1) * perDay));
      var todayTarget = Math.min(30 - (should - Math.ceil(perDay)), Math.ceil(perDay));
      var behind = Math.max(0, should - done);
      var stat = document.getElementById('kStat');
      if (stat) {
        var lines = '<div class="zline"><span>خلصت</span><b>' + ar(done) + ' من ' + ar(30) + ' جزء</b></div>' +
          '<div class="zline"><span>اليوم ' + ar(elapsed) + ' من ' + ar(k.plan) + '</span><b>المفروض ' + ar(should) + ' جزء</b></div>';
        if (done >= 30) lines += '<div class="zres ok"><div class="zlab">مبروك</div><div class="zval">ختمت القرآن ✓</div></div>';
        else if (behind > 0) {
          var todo = Math.min(30 - done, behind + Math.ceil(perDay));
          lines += '<div class="zres"><div class="zlab">متأخر ' + ar(behind) + ' جزء</div><div class="zval">اقرا ' + ar(todo) + ' جزء النهاردة تلحق</div></div>';
        } else {
          lines += '<div class="zres ok"><div class="zlab">إنت في الخطة</div><div class="zval">النهاردة: ' + ar(Math.min(30 - done, Math.ceil(perDay))) + ' جزء</div></div>';
        }
        stat.innerHTML = lines;
      }
      var bar = document.getElementById('kBar');
      if (bar) bar.style.width = Math.round(done / 30 * 100) + '%';

      var box = document.getElementById('kJuz');
      if (!box) return;
      box.innerHTML = '';
      JUZ.forEach(function (j, i) {
        var n = i + 1;
        var isDone = k.done.indexOf(n) >= 0;
        var row = el('button', 'jrow' + (isDone ? ' on' : ''));
        row.innerHTML = '<span class="jnum">' + ar(n) + '</span>' +
          '<span class="jtxt"><span class="jt">الجزء ' + ar(n) + '</span>' +
          '<span class="js">' + (SURAH_NAMES[j[0] - 1] ? 'سورة ' + esc(SURAH_NAMES[j[0] - 1]) : 'سورة ' + ar(j[0])) + ' · آية ' + ar(j[1]) + '</span></span>' +
          '<span class="jmark">' + (isDone ? '✓' : '') + '</span>';
        row.onclick = function () {
          var kk = khatma();
          var idx = kk.done.indexOf(n);
          if (idx >= 0) kk.done.splice(idx, 1); else kk.done.push(n);
          save(KKEY, kk);
          paint();
        };
        box.appendChild(row);
      });
    }

    D.getJSON('data/quran/surahs.json').then(function (list) {
      var arr = Array.isArray(list) ? list : (list.surahs || list.data || []);
      SURAH_NAMES = arr.map(function (x) { return x.name || x.t || ''; });
      paint();
    }).catch(function () {});

    document.getElementById('kPlan').onclick = function (e) {
      var b = e.target.closest ? e.target.closest('.chip') : null;
      if (!b) return;
      var kk = khatma();
      kk.plan = parseInt(b.getAttribute('data-n'), 10);
      save(KKEY, kk);
      var chips = document.querySelectorAll('#kPlan .chip');
      for (var i = 0; i < chips.length; i++) chips[i].classList.toggle('on', chips[i] === b);
      paint();
    };
    paint();
  }

  /* ================= سجل الصلوات ================= */
  var SKEY = 'dw.salah';
  var NAMES = [['Fajr', 'الفجر'], ['Dhuhr', 'الظهر'], ['Asr', 'العصر'], ['Maghrib', 'المغرب'], ['Isha', 'العشاء']];
  var STATES = [['time', 'في وقتها'], ['jamah', 'جماعة'], ['late', 'فاتت']];

  function log() { return load(SKEY, {}); }

  /* قضاء الفوائت */
  var QKEY = 'dw.qada';
  function qada() { var q = load(QKEY, null); if (!q) { q = { owed: 0, done: 0 }; save(QKEY, q); } return q; }
  function bumpQada(dOwed, dDone) {
    var q = qada();
    q.owed = Math.max(0, (q.owed || 0) + (dOwed || 0));
    q.done = Math.max(0, (q.done || 0) + (dDone || 0));
    save(QKEY, q);
    return q;
  }


  function renderSalah() {
    var wrap = el('div', '');
    wrap.innerHTML = '<div class="sect-title"><h2>سجل الصلوات</h2><span class="muted">آخر ٧ أيام</span></div>' +
      '<div class="card scard" id="todayCard"></div>' +
      '<div class="card scard" id="qadaCard"></div>' +
      '<div class="card scard" id="weekCard"></div>' +
      '<div class="pnote">⚠️ السجل بيتحفظ على جهازك بس، وبيدخل في النسخة الاحتياطية.</div>';
    D.view.appendChild(wrap);

    function paintToday() {
      var L = log();
      var tk = key();
      var day = L[tk] || {};
      var card = document.getElementById('todayCard');
      var html = '<div class="klab">النهاردة</div>';
      NAMES.forEach(function (p) {
        var cur = day[p[0]] || '';
        html += '<div class="srow"><span class="sname">' + p[1] + '</span><span class="sopts">' +
          STATES.map(function (s) {
            return '<button class="chip sbtn' + (cur === s[0] ? ' on' : '') + '" data-p="' + p[0] + '" data-s="' + s[0] + '">' + s[1] + '</button>';
          }).join('') + '</span></div>';
      });
      var done = NAMES.filter(function (p) { return day[p[0]] === 'time' || day[p[0]] === 'jamah'; }).length;
      html += '<div class="zline" style="margin-top:8px"><span>صلّيت النهاردة</span><b>' + ar(done) + ' من ' + ar(5) + '</b></div>';
      card.innerHTML = html;
      Array.prototype.forEach.call(card.querySelectorAll('.sbtn'), function (b) {
        b.onclick = function () {
          var L2 = log();
          var t = key();
          L2[t] = L2[t] || {};
          var p = b.getAttribute('data-p'), s = b.getAttribute('data-s');
          var before = L2[t][p] || '';
          if (before === s) delete L2[t][p]; else L2[t][p] = s;
          save(SKEY, L2);
          // فاتت: تتحول لفائتة في القضاء | رجعت عنها: تتشال
          if (s === 'late' && before !== 'late') bumpQada(1, 0);
          if (before === 'late' && s !== 'late') bumpQada(-1, 0);
          paintToday(); paintWeek(); paintQada();
        };
      });
    }

    function paintWeek() {
      var L = log();
      var card = document.getElementById('weekCard');
      var rows = '', tot = { time: 0, jamah: 0, late: 0 }, days = 0;
      for (var i = 6; i >= 0; i--) {
        var d = new Date();
        d.setDate(d.getDate() - i);
        var k = key(d);
        var day = L[k] || {};
        var c = { time: 0, jamah: 0, late: 0 };
        NAMES.forEach(function (p) { if (day[p[0]]) c[day[p[0]]]++; });
        tot.time += c.time; tot.jamah += c.jamah; tot.late += c.late;
        if (c.time + c.jamah + c.late) days++;
        var label = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'][d.getDay()];
        rows += '<div class="wrow"><span class="wday">' + label + '</span><span class="wbar">' +
          '<i class="wj" style="width:' + (c.jamah / 5 * 100) + '%"></i>' +
          '<i class="wt" style="width:' + (c.time / 5 * 100) + '%"></i>' +
          '<i class="wl" style="width:' + (c.late / 5 * 100) + '%"></i></span>' +
          '<span class="wnum">' + ar(c.jamah + c.time) + '/' + ar(5) + '</span></div>';
      }
      var all = tot.time + tot.jamah + tot.late;
      var pct = all ? Math.round((tot.jamah + tot.time) / all * 100) : 0;
      card.innerHTML = '<div class="klab">آخر ٧ أيام</div>' + rows +
        '<div class="zline" style="margin-top:10px"><span>جماعة</span><b>' + ar(tot.jamah) + '</b></div>' +
        '<div class="zline"><span>في وقتها</span><b>' + ar(tot.time) + '</b></div>' +
        '<div class="zline"><span>فاتت</span><b>' + ar(tot.late) + '</b></div>' +
        '<div class="zres ok"><div class="zlab">نسبة الالتزام (من اللي سجلته)</div><div class="zval">' + ar(pct) + '<span class="pct">٪</span></div></div>';
    }

    function paintQada() {
      var q = qada();
      var card = document.getElementById('qadaCard');
      if (!card) return;
      card.innerHTML = '<div class="klab">قضاء الفوائت</div>' +
        '<div class="zline"><span>فاضل عليك</span><b>' + ar(q.owed) + ' صلاة</b></div>' +
        '<div class="zline"><span>قضيت لحد دلوقتي</span><b>' + ar(q.done) + '</b></div>' +
        '<div class="acts" style="display:flex;gap:8px;margin-top:10px">' +
        '<button class="btn primary sm" id="qDone"' + (q.owed ? '' : ' disabled style="opacity:.5"') + '>قضيت واحدة</button>' +
        '<button class="btn ghost sm" id="qAdd">زيد فائتة</button>' +
        '<button class="btn ghost sm" id="qReset">تصفير</button>' +
        '</div>' +
        '<div class="rmsg">كل صلاة بتعلمها «فاتت» في السجل بتتضاف هنا لوحدها.</div>';
      var d = document.getElementById('qDone');
      if (d) d.onclick = function () { var q2 = qada(); if (!q2.owed) return; bumpQada(-1, 1); paintQada(); };
      var a = document.getElementById('qAdd');
      if (a) a.onclick = function () { bumpQada(1, 0); paintQada(); };
      var r = document.getElementById('qReset');
      if (r) r.onclick = function () { save(QKEY, { owed: 0, done: 0 }); paintQada(); };
    }

    paintToday();
    paintQada();
    paintWeek();
  }

  D.route(/^khatma$/, renderKhatma);
  D.route(/^salahlog$/, renderSalah);
})();
