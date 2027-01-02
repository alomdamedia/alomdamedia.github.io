/* دعواتي — مسابقة القرآن اليومية للأطفال */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var el = D.el, ar = D.ar, esc = D.esc, save = D.save, load = D.load;
  var PTS = 'dw.quizPoints';
  function dayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function pts() {
    var p = load(PTS, null);
    if (!p || typeof p !== 'object') p = { total: 0, days: {} };
    if (!p.days) p.days = {};
    return p;
  }
  function seeded(seed) {
    var x = seed % 2147483647; if (x <= 0) x += 2147483646;
    return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; };
  }
  function shuffle(arr, rnd) {
    for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  }
  function buildQuestions(surahs) {
    var rnd = seeded(parseInt(dayKey().replace(/-/g, ''), 10));
    var pool = surahs.slice();
    var picked = shuffle(pool, rnd).slice(0, 5);
    var qs = [];
    picked.forEach(function (s, idx) {
      var kind = idx % 3;
      if (kind === 0) {
        var opts = [s.ayahs];
        while (opts.length < 4) { var cand = pool[Math.floor(rnd() * pool.length)].ayahs; if (opts.indexOf(cand) < 0) opts.push(cand); }
        qs.push({ q: 'كم عدد آيات سورة ' + s.name + '؟', opts: shuffle(opts, rnd).map(function (v) { return ar(v) + ' آية'; }), right: ar(s.ayahs) + ' آية' });
      } else if (kind === 1) {
        qs.push({ q: 'سورة ' + s.name + ' مكية ولا مدنية؟', opts: ['مكية', 'مدنية'], right: s.type === 'مكية' ? 'مكية' : 'مدنية' });
      } else {
        var others = shuffle(pool.filter(function (x) { return x.n !== s.n; }), rnd).slice(0, 3);
        qs.push({ q: 'ما اسم السورة رقم ' + ar(s.n) + ' في المصحف؟', opts: shuffle([s.name].concat(others.map(function (x) { return x.name; })), rnd), right: s.name });
      }
    });
    return qs;
  }
  function render() {
    var wrap = el('div', '');
    wrap.innerHTML = '<div class="sect-title"><h2>مسابقة القرآن اليومية</h2><span class="muted" id="qzPts"></span></div>' +
      '<div id="qzBox"><div class="loading">بنجهّز الأسئلة…</div></div>';
    D.view.appendChild(wrap);
    var box = document.getElementById('qzBox');
    function paintPts() {
      var p = pts();
      document.getElementById('qzPts').textContent = ar(p.total) + ' نقطة';
      return p.days[dayKey()];
    }
    var today = paintPts();
    D.getJSON('data/quran/surahs.json').then(function (surahs) {
      var qs = buildQuestions(surahs || []);
      var state = { i: 0, score: 0, answered: false };
      if (today && today.done) {
        box.innerHTML = '<div class="card"><div style="font-size:17px;font-weight:700;color:var(--green)">خلصت مسابقة النهاردة</div>' +
          '<p class="muted" style="margin-top:8px">نتيجتك: ' + ar(today.score) + ' من ' + ar(qs.length) + ' — تعال بكرة لأسئلة جديدة.</p></div>';
        return;
      }
      function draw() {
        if (state.i >= qs.length) {
          var p = pts();
          p.total = (p.total || 0) + state.score;
          p.days[dayKey()] = { score: state.score, done: true };
          save(PTS, p); paintPts();
          box.innerHTML = '<div class="card"><div style="font-size:18px;font-weight:700;color:var(--green)">خلصت! نتيجتك ' + ar(state.score) + ' من ' + ar(qs.length) + '</div>' +
            '<p class="muted" style="margin-top:8px">مجموع نقاطك: ' + ar(p.total) + '</p>' +
            '<div class="acts" style="margin-top:12px"><a class="btn primary sm" href="#/kids">ارجع لوضع الأطفال</a></div></div>';
          return;
        }
        var q = qs[state.i];
        var html = '<div class="card"><div class="muted" style="font-size:13px">سؤال ' + ar(state.i + 1) + ' من ' + ar(qs.length) + '</div>' +
          '<div style="font-size:17px;font-weight:700;margin:10px 0 14px;line-height:1.8">' + esc(q.q) + '</div><div id="qzOpts">';
        q.opts.forEach(function (o, k) {
          html += '<button class="btn ghost sm qzopt" data-k="' + k + '" style="display:block;width:100%;text-align:right;margin-bottom:8px">' + esc(o) + '</button>';
        });
        html += '</div><div id="qzMsg" class="rmsg"></div></div>';
        box.innerHTML = html;
        Array.prototype.forEach.call(box.querySelectorAll('.qzopt'), function (b) {
          b.onclick = function () {
            if (state.answered) return;
            state.answered = true;
            var val = q.opts[parseInt(b.getAttribute('data-k'), 10)];
            var ok = val === q.right;
            if (ok) state.score++;
            Array.prototype.forEach.call(box.querySelectorAll('.qzopt'), function (x) {
              var xv = q.opts[parseInt(x.getAttribute('data-k'), 10)];
              if (xv === q.right) { x.style.background = '#e6f4ec'; x.style.borderColor = '#0b5d43'; }
              else if (x === b) { x.style.background = '#fdeaea'; x.style.borderColor = '#c0392b'; }
            });
            document.getElementById('qzMsg').textContent = ok ? 'صح! بارك الله فيك' : 'الإجابة الصح: ' + q.right;
            setTimeout(function () { state.i++; state.answered = false; draw(); }, 1200);
          };
        });
      }
      draw();
    }).catch(function () {
      box.innerHTML = '<div class="empty">الأسئلة مش راضية تتحمّل — جرّب تفتح النت مرة.</div>';
    });
  }
  D.route(/^quiz$/, render);
})();
