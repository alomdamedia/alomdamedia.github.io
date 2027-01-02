/* دعواتي — وضع الأطفال: شاشة مبسّطة بخط كبير وأزرار كبيرة */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var el = D.el, ar = D.ar, esc = D.esc;

  var SHORT = [78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97,
    98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114];

  function svg(p) { return '<svg viewBox="0 0 24 24"><path d="' + p + '"/></svg>'; }

  function render() {
    var surahs = [];
    var byNum = {};
    surahs.forEach(function (s) { byNum[s.n] = s; });

    var wrap = el('div', 'kids-wrap');
    var big = [
      ['#/quran/112', 'سورة الإخلاص', 'M12 2l2.4 5.2 5.6.7-4.1 3.9 1 5.6-4.9-2.8-4.9 2.8 1-5.6L4 8l5.6-.7L12 2z'],
      ['#/quran/113', 'سورة الفلق', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 0 1 0 14V5z'],
      ['#/quran/114', 'سورة الناس', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12z'],
      ['#/dua/adhkar', 'أذكار الصباح والمساء', 'M12 2a1 1 0 0 1 1 1v1.1a7 7 0 0 1 5.9 6.9V17l2 3H3l2-3v-6a7 7 0 0 1 5.9-6.9V3a1 1 0 0 1 1-1z'],
      ['#/names', 'أسماء الله الحسنى', 'M12 2l3 6 6 .9-4.4 4.2 1 6-5.6-3-5.6 3 1-6L3 8.9 9 8l3-6z'],
      ['#/tasbih', 'سبّح وعدّ', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'],
      ['#/quiz', 'مسابقة القرآن', 'M12 2l2.4 5.2 5.6.7-4.1 3.9 1 5.6-4.9-2.8-4.9 2.8 1-5.6L4 8l5.6-.7L12 2z'],
      ['#/quran', 'اقرأ القرآن', 'M6 3h12a2 2 0 0 1 2 2v16l-8-4-8 4V5a2 2 0 0 1 2-2z'],
      ['#/dua', 'أدعية', 'M12 21s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 12c0 4.6-7 9-7 9z']
    ].map(function (t) {
      return '<a class="kbig" href="' + t[0] + '">' + svg(t[2]) + '<b>' + esc(t[1]) + '</b></a>';
    }).join('');


    function draw() {
    wrap.innerHTML =
      '<div class="khead"><h2>وضع الأطفال</h2><a class="kback" href="#/">العودة للتطبيق</a></div>' +
      '<p class="kintro">دوس على أي حاجة تفتح على طول. كل سورة فيها زرار سماع.</p>' +
      '<div class="kbigs">' + big + '</div>' +
      '<div class="sect-title" style="margin-top:18px"><h2>سور قصار</h2><span class="muted">من النبأ للناس</span></div>' +
      '<div class="sect-title" style="margin-top:18px"><h2>قصص الأنبياء</h2><span class="muted">من القرآن</span></div>' +
      '<div class="kstories">' + (window.DW_PROPHETS || []).filter(function (pr) { if (pr.hide) return false; return (pr.story && pr.story.length) || (window.DW_PROPHETS_FULL || {})[pr.key]; }).map(function (pr) {
        return '<a class="kstory" href="#/kids/story/' + pr.key + '"><b>' + esc(pr.name) + '</b><span>' + esc(pr.short) + '</span></a>';
      }).join('') + '</div>' +
      '<div class="kchips">' + SHORT.map(function (n) { var s2 = byNum[n]; return '<a class="kchip" href="#/quran/' + n + '"><b>' + ar(n) + '</b><span>' + esc(s2 ? s2.name : '') + '</span></a>'; }).join('') + '</div>' +
      '<div class="pnote">⚠️ ده مجرد شكل مبسّط بنفس المحتوى الموجود في التطبيق — مفيش محتوى جديد ولا قصص. لو عايز قصص الأنبياء للأطفال، محتاج مصدر موثوق ننقل منه بالنص.</div>';
    D.view.appendChild(wrap);
    }
    D.getJSON('data/quran/surahs.json').then(function (list) {
      surahs = list || [];
      surahs.forEach(function (x) { byNum[x.n] = x; });
      draw();
    }).catch(function () { draw(); });
  }

  /* ------- قصة نبي ------- */
  function renderStory(id) {
    var list = window.DW_PROPHETS || [];
    var pr = null;
    list.forEach(function (x) { if (String(x.key) === String(id)) pr = x; });
    var wrap = el('div', 'kids-wrap');
    if (!pr) {
      wrap.innerHTML = '<div class="khead"><h2>القصة مش موجودة</h2><a class="kback" href="#/kids">رجوع</a></div>';
      D.view.appendChild(wrap);
      return;
    }
    var idx = list.indexOf(pr);
    var prev = list[idx - 1], next = list[idx + 1];
    var FULL = (window.DW_PROPHETS_FULL || {})[pr.key] || null;
    var paras = FULL ? FULL.paras : pr.story;
    var srcLine = FULL ? FULL.src : pr.src;
    var full = pr.name + '. ' + paras.join(' ');
    wrap.innerHTML =
      '<div class="khead"><h2>' + esc(pr.name) + '</h2><a class="kback" href="#/kids">رجوع</a></div>' +
      '<div class="kstory-body">' + paras.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>' +
      '<div class="klesson"><b>الدرس:</b> ' + esc(pr.lesson) + '</div>' +
      '<div class="acts" style="display:flex;gap:8px;margin:12px 2px">' +
      '<button class="btn primary sm" id="kSpeak">اسمع القصة بصوت حكواتي</button>' +
      '<button class="btn ghost sm" id="kStop">وقّف</button></div>' +
      '<div class="kdur" id="kDur"></div>' +
      '<div class="ksrc">المصدر: ' + esc(srcLine) + '</div>' +
      '<div class="knav">' +
      (prev ? '<a class="kback" href="#/kids/story/' + prev.key + '">السابق: ' + esc(prev.name) + '</a>' : '<span></span>') +
      (next ? '<a class="kback" href="#/kids/story/' + next.key + '">التالي: ' + esc(next.name) + '</a>' : '<span></span>') +
      '</div>';
    D.view.appendChild(wrap);

    var spk = document.getElementById('kSpeak');
    var durEl = document.getElementById('kDur');
    var aud = null;
    function fmt(s) {
      s = Math.round(s);
      var m = Math.floor(s / 60), r = s % 60;
      return ar(m) + ':' + (r < 10 ? '٠' : '') + ar(r);
    }
    function stopAll() {
      try { if (aud) { aud.pause(); aud.currentTime = 0; } } catch (e) {}
      try { window.speechSynthesis.cancel(); } catch (e) {}
      if (spk) spk.textContent = 'اسمع القصة بصوت حكواتي';
    }
    function ensureAudio() {
      if (aud) return aud;
      aud = new Audio();
      aud.preload = 'metadata';
      aud.src = 'data/audio/' + pr.key + '.mp3';
      aud.onloadedmetadata = function () {
        if (durEl && isFinite(aud.duration)) durEl.textContent = 'مدة الصوت: ' + fmt(aud.duration);
      };
      aud.onerror = function () {
        if (durEl) durEl.textContent = '';
        if (spk) { spk.disabled = true; spk.textContent = 'الصوت لسه بيتجهز'; }
        D.toast('صوت القصة لسه بيتجهز — جرّب تاني بعد شوية');
      };
      aud.onended = function () { if (spk) spk.textContent = 'اسمع القصة بصوت حكواتي'; };
      return aud;
    }
    spk.onclick = function () {
      var a = ensureAudio();
      if (a.paused) {
        try { a.currentTime = 0; } catch (e) {}
        var p2 = a.play();
        if (p2 && p2.catch) p2.catch(function () { if (durEl) durEl.textContent = ''; if (spk) { spk.disabled = true; spk.textContent = 'الصوت لسه بيتجهز'; } });
        spk.textContent = 'وقّف القصة';
      } else {
        a.pause();
        spk.textContent = 'اسمع القصة بصوت حكواتي';
      }
    };
    document.getElementById('kStop').onclick = stopAll;
    ensureAudio();

  }

  D.route(/^kids$/, render);
  D.route(/^kids\/story\/([a-z]+)$/, function (m) { renderStory(m[1]); });
})();
