/* دعواتي — تحدي رمضان: صيام، تراويح، ختمة، تسبيح */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var el = D.el, ar = D.ar, esc = D.esc, save = D.save, load = D.load;

  var RKEY = 'dw.ramadan';

  function state() {
    var s = load(RKEY, null);
    if (!s) { s = { year: '', days: [], tara: [] }; save(RKEY, s); }
    if (!s.days) s.days = [];
    if (!s.tara) s.tara = [];
    return s;
  }
  function khatmaDone() {
    var k = load('dw.khatma', null);
    return k && k.done ? k.done.length : 0;
  }
  function tasbihTotal() {
    var t = load('dw.tasbih', null);
    return t && t.total ? parseInt(t.total, 10) || 0 : 0;
  }

  function bar(pct) {
    return '<div class="kbar"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div>';
  }

  function render() {
    var s = state();
    var wrap = el('div', '');
    var total = 30 * 2 + 30; // صيام + تراويح + أجزاء
    var got = s.days.length + s.tara.length + Math.min(30, khatmaDone());
    var pct = Math.round(got / total * 100);

    var dayChips = '';
    for (var i = 1; i <= 30; i++) {
      dayChips += '<button class="chip' + (s.days.indexOf(i) >= 0 ? ' on' : '') + '" data-k="day" data-i="' + i + '">' + ar(i) + '</button>';
    }
    var taraChips = '';
    for (var j = 1; j <= 30; j++) {
      taraChips += '<button class="chip' + (s.tara.indexOf(j) >= 0 ? ' on' : '') + '" data-k="tara" data-i="' + j + '">' + ar(j) + '</button>';
    }

    wrap.innerHTML =
      '<div class="sect-title"><h2>تحدي رمضان</h2><span class="muted">' + ar(pct) + '٪</span></div>' +
      '<div class="card kcard">' +
      '<div class="krow"><span>إجمالي التقدم</span><b>' + ar(got) + ' من ' + ar(total) + '</b></div>' +
      bar(pct) +
      '<div class="krow" style="margin-top:10px"><span>أيام صمت فيها</span><b id="rD">' + ar(s.days.length) + ' / ٣٠</b></div>' +
      '<div class="krow"><span>ليالي تراويح</span><b id="rT">' + ar(s.tara.length) + ' / ٣٠</b></div>' +
      '<div class="krow"><span>أجزاء الختمة</span><b>' + ar(Math.min(30, khatmaDone())) + ' من ٣٠</b></div>' +
      '<div class="krow"><span>إجمالي التسبيح</span><b>' + ar(tasbihTotal()) + '</b></div>' +
      '</div>' +
      '<div class="acts" style="display:flex;gap:8px;margin:10px 2px">' +
      '<button class="btn primary sm" id="rShare">شارك إنجازك</button>' +
      '<button class="btn ghost sm" id="rReset">ابدأ من جديد</button></div>' +
      '<div class="sect-title" style="margin-top:14px"><h2>أيام الصيام</h2><span class="muted">دوس على اليوم</span></div>' +
      '<div class="chips" id="rDays" style="display:flex;flex-wrap:wrap;gap:8px">' + dayChips + '</div>' +
      '<div class="sect-title" style="margin-top:16px"><h2>التراويح</h2><span class="muted">دوس على الليلة</span></div>' +
      '<div class="chips" id="rTara" style="display:flex;flex-wrap:wrap;gap:8px">' + taraChips + '</div>' +
      '<div class="pnote">⚠️ التحدي ده للمتابعة الشخصية بس — مش حكم شرعي. الختمة بتتحدث من صفحة «ختمة القرآن» والتسبيح من العدّاد، والعدّاد بيتحفظ على جهازك.</div>';
    D.view.appendChild(wrap);

    function paint() {
      s = state();
      var got2 = s.days.length + s.tara.length + Math.min(30, khatmaDone());
      var p2 = Math.round(got2 / total * 100);
      var t = wrap.querySelector('.sect-title .muted');
      if (t) t.textContent = ar(p2) + '٪';
      var b = wrap.querySelector('.kbar i');
      if (b) b.style.width = p2 + '%';
      var k = wrap.querySelector('.kcard .krow b');
      if (k) k.textContent = ar(got2) + ' من ' + ar(total);
      document.getElementById('rD').textContent = ar(s.days.length) + ' من ٣٠';
      document.getElementById('rT').textContent = ar(s.tara.length) + ' من ٣٠';
    }

    wrap.querySelectorAll('.chip[data-k]').forEach(function (c) {
      c.onclick = function () {
        var i = parseInt(c.getAttribute('data-i'), 10);
        var k = c.getAttribute('data-k');
        var cur = state();
        var arr = k === 'day' ? cur.days : cur.tara;
        var at = arr.indexOf(i);
        if (at >= 0) arr.splice(at, 1); else arr.push(i);
        arr.sort(function (a, b) { return a - b; });
        if (k === 'day') cur.days = arr; else cur.tara = arr;
        save(RKEY, cur);
        c.classList.toggle('on');
        paint();
      };
    });

    document.getElementById('rReset').onclick = function () {
      if (!confirm('تصفير تحدي رمضان؟ (الختمة والتسبيح مش هيتأثروا)')) return;
      save(RKEY, { year: '', days: [], tara: [] });
      D.renderRoute();
    };

    document.getElementById('rShare').onclick = function () {
      var cur = state();
      var txt = 'تحدي رمضان في دعواتي\n' +
        'صيام: ' + ar(cur.days.length) + ' من ٣٠\n' +
        'تراويح: ' + ar(cur.tara.length) + ' من ٣٠\n' +
        'ختمة: ' + ar(Math.min(30, khatmaDone())) + ' من ٣٠ جزء\n' +
        'تسبيح: ' + ar(tasbihTotal()) + '\n' +
        'https://alomdamedia.github.io/';
      try {
        if (navigator.share) { navigator.share({ text: txt, title: 'تحدي رمضان' }).catch(function () {}); return; }
      } catch (e) {}
      var a = document.createElement('textarea');
      a.value = txt;
      document.body.appendChild(a);
      a.select();
      try { document.execCommand('copy'); D.toast('اتنسخ — الصقه في أي مكان'); } catch (e) { D.toast('مش قادر أنسخ على الجهاز ده'); }
      a.remove();
    };
  }

  D.route(/^ramadan$/, render);
})();
