/* دعواتي — ختمة العيلة: كل واحد يسجّل أجزاءه، واللينك نفسه بيشيل تقدم الكل */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var el = D.el, ar = D.ar, esc = D.esc, save = D.save, load = D.load;
  var KEY = 'dw.groupKhatma';
  function st() {
    var s = load(KEY, null);
    if (!s || typeof s !== 'object') s = { name: '', members: [] };
    if (!Array.isArray(s.members)) s.members = [];
    return s;
  }
  function enc(obj) {
    try {
      return btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (e) { return ''; }
  }
  function dec(str) {
    try {
      var b = String(str).replace(/-/g, '+').replace(/_/g, '/');
      while (b.length % 4) b += '=';
      return JSON.parse(decodeURIComponent(escape(atob(b))));
    } catch (e) { return null; }
  }
  function merge(a, b) {
    var out = (a || []).slice();
    (b || []).forEach(function (m) {
      var found = null;
      out.forEach(function (x) { if (x.n === m.n) found = x; });
      if (!found) out.push({ n: m.n, j: m.j || 0, at: m.at || 0 });
      else if ((m.j || 0) > (found.j || 0)) { found.j = m.j; found.at = m.at || found.at; }
    });
    return out;
  }
  function render() {
    var s = st();
    var wrap = el('div', '');
    wrap.innerHTML = '<div class="sect-title"><h2>ختمة العيلة</h2><span class="muted">مشتركة</span></div>' +
      '<p class="muted" style="margin:0 2px 12px">كل واحد يكتب اسمه وعدد الأجزاء اللي خلّصها، وتشاركوا اللينك مع بعض — اللينك بيشيل تقدم الكل، فأي حد يفتحه يشوف الكل ويكمّل.</p>' +
      '<div class="card">' +
      '<div class="zrow"><label for="kgName">اسمك</label><input id="kgName" class="zin" type="text" placeholder="مثال: محمد"></div>' +
      '<div class="zrow"><label for="kgJuz">أجزاء خلّصتها (٠–٣٠)</label><input id="kgJuz" class="zin" type="number" min="0" max="30" step="1" value="0"></div>' +
      '<div class="acts" style="display:flex;gap:8px;margin-top:10px"><button class="btn primary sm" id="kgSave">سجّل تقدمي</button>' +
      '<button class="btn ghost sm" id="kgShare">شارك اللينك</button></div>' +
      '<div class="rmsg" id="kgMsg"></div>' +
      '<div id="kgLinkBox" style="display:none;margin-top:10px"><input id="kgLink" class="zin" readonly style="width:100%"><div class="muted" style="font-size:12.5px;margin-top:6px">ده لينك العيلة — ابعته لهم، وأي حد يفتحه يشوف تقدم الكل.</div></div>' +
      '</div>' +
      '<div class="card">' +
      '<div class="zrow"><label for="kgPaste">استورد لينك من حد</label><input id="kgPaste" class="zin" type="text" placeholder="الصق لينك الختمة هنا"></div>' +
      '<div class="acts" style="display:flex;gap:8px;margin-top:10px"><button class="btn ghost sm" id="kgImport">استورد</button></div>' +
      '</div>' +
      '<div id="kgList"></div>' +
      '<div class="pnote">⚠️ مفيش سيرفر: تقدمك بيتخزن على جهازك، واللينك بيحمّل تقدم اللي بعتهولك. عشان تشوفوا تقدم بعض لازم تتبادلوا اللينك بعد كل تحديث.</div>';
    D.view.appendChild(wrap);
    var box = document.getElementById('kgList');
    function paint() {
      s = st();
      if (!s.members.length) { box.innerHTML = '<div class="empty">لسه محدش سجّل.</div>'; return; }
      var total = 0;
      box.innerHTML = '';
      s.members.slice().sort(function (a, b) { return (b.j || 0) - (a.j || 0); }).forEach(function (m) {
        total += (m.j || 0);
        var pct = Math.min(100, Math.round((m.j || 0) / 30 * 100));
        var c = el('div', 'card');
        c.innerHTML = '<div class="rline"><span><b>' + esc(m.n) + '</b></span><b>' + ar(m.j || 0) + ' / ٣٠</b></div>' +
          '<div class="kbar"><i style="width:' + pct + '%"></i></div>';
        box.appendChild(c);
      });
      var tot = el('div', 'card');
      tot.innerHTML = '<div class="rline"><span>مجموع الختمات</span><b>' + ar(Math.floor(total / 30)) + ' ختمة + ' + ar(total % 30) + ' جزء</b></div>';
      box.appendChild(tot);
    }
    document.getElementById('kgSave').onclick = function () {
      var name = (document.getElementById('kgName').value || '').trim();
      var juz = parseInt(document.getElementById('kgJuz').value, 10);
      if (!name) { D.toast('اكتب اسمك'); return; }
      if (isNaN(juz) || juz < 0 || juz > 30) { D.toast('اكتب رقم بين ٠ و٣٠'); return; }
      var cur = st(), found = null;
      cur.members.forEach(function (m) { if (m.n === name) found = m; });
      if (found) { found.j = juz; found.at = Date.now(); }
      else cur.members.push({ n: name, j: juz, at: Date.now() });
      save(KEY, cur); paint();
      document.getElementById('kgMsg').textContent = 'اتسجّل — دوس «شارك اللينك» وابعته للعيلة.';
    };
    document.getElementById('kgShare').onclick = function () {
      var cur = st();
      var url = location.origin + location.pathname + '#/khatma-group?d=' + enc({ m: cur.members });
      try { save('dw.lastGroupUrl', url); } catch (e) {}
      var msg = 'ختمة العيلة — تقدمي وتقدم اللي شاركوا:\n' + url;
      if (navigator.share) { navigator.share({ text: msg }).catch(function () {}); return; }
      var t = document.createElement('textarea');
      t.value = url; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); D.toast('اتنسخ اللينك — ابعته للعيلة'); } catch (e) { D.toast('مش قادر أنسخ'); }
      t.remove();
      document.getElementById('kgMsg').textContent = 'اتنسخ اللينك — ابعته للعيلة على واتساب.';
      var lb = document.getElementById('kgLinkBox'); var li = document.getElementById('kgLink');
      if (lb && li) { li.value = url; lb.style.display = 'block'; li.onclick = function () { li.select(); }; }
    };
    document.getElementById('kgImport').onclick = function () {
      var v = (document.getElementById('kgPaste').value || '').trim();
      var m = /[?&]d=([A-Za-z0-9+/=_-]+)/.exec(v);
      var data = m ? dec(m[1]) : null;
      if (!data || !data.m) { D.toast('اللينك مش مفهوم'); return; }
      var cur = st();
      cur.members = merge(cur.members, data.m);
      save(KEY, cur); paint();
      document.getElementById('kgMsg').textContent = 'اتضم تقدم ' + ar(data.m.length) + ' فرد.';
    };
    var h = location.hash || '';
    var mm = /[?&]d=([A-Za-z0-9+/=_-]+)/.exec(h);
    if (mm) {
      var d = dec(mm[1]);
      if (d && d.m) {
        var cur = st();
        cur.members = merge(cur.members, d.m);
        save(KEY, cur);
        D.toast('اتفتحت ختمة فيها ' + ar(d.m.length) + ' فرد');
        setTimeout(function () {
          var m2 = document.getElementById('kgMsg');
          if (m2) m2.textContent = 'اتفتحت ختمة العيلة — فيها ' + ar(d.m.length) + ' فرد. تحت شوف التقدم.';
        }, 200);
      }
    }
    paint();
  }
  D.route(/^khatma-group/, render);
})();
