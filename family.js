/* دعواتي — مواقيت أهلِه: تضيف أفراد وتشوف مواقيتهم وتتنبه قبلها */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var el = D.el, ar = D.ar, esc = D.esc, save = D.save, load = D.load;
  var KEY = 'dw.familyTimes';
  var CACHE = 'dw.familyCache';
  var FIRED = 'dw.familyFired';
  var PRAYERS = [['Fajr', 'الفجر'], ['Dhuhr', 'الظهر'], ['Asr', 'العصر'], ['Maghrib', 'المغرب'], ['Isha', 'العشاء']];
  var MIN_BEFORE = 10;
  function members() { var l = load(KEY, []); return Array.isArray(l) ? l : []; }
  function dstr(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function todayKey() { return dstr(); }
  function fetchTimes(m) {
    var c = load(CACHE, {});
    var k = m.cityQ + '|' + todayKey();
    if (c[k]) return Promise.resolve(c[k]);
    var url = 'https://api.aladhan.com/v1/timingsByCity/' + dstr() +
      '?city=' + encodeURIComponent(m.cityQ) + '&country=' + encodeURIComponent(m.countryQ || '') + '&method=5';
    return fetch(url).then(function (r) { return r.json(); }).then(function (j) {
      var t = (j && j.data && j.data.timings) || null;
      if (!t) return null;
      var out = {};
      PRAYERS.forEach(function (p) { out[p[0]] = String(t[p[0]] || '').slice(0, 5); });
      var cc = load(CACHE, {}); cc[k] = out; save(CACHE, cc);
      return out;
    }).catch(function () { return null; });
  }
  function atTime(hhmm) {
    var m = /^(\d{1,2}):(\d{2})/.exec(hhmm || '');
    if (!m) return null;
    var d = new Date(); d.setHours(parseInt(m[1], 10), parseInt(m[2], 10), 0, 0); return d;
  }
  function tick() {
    var ms = members(); if (!ms.length) return;
    ms.forEach(function (m) {
      fetchTimes(m).then(function (t) {
        if (!t) return;
        var now = new Date(), fired = load(FIRED, {});
        PRAYERS.forEach(function (p) {
          var at = atTime(t[p[0]]); if (!at) return;
          var key = todayKey() + '|' + m.name + '|' + p[0];
          var left = Math.round((at.getTime() - now.getTime()) / 60000);
          if (left > 0 && left <= MIN_BEFORE && !fired[key]) {
            fired[key] = true; save(FIRED, fired);
            D.toast('فاضل ' + ar(left) + ' دقيقة على ' + p[1] + ' عند ' + m.name);
          }
        });
      });
    });
  }
  function render() {
    var wrap = el('div', '');
    wrap.innerHTML = '<div class="sect-title"><h2>مواقيت أهلِه</h2><span class="muted">تنبيه قبلها</span></div>' +
      '<p class="muted" style="margin:0 2px 12px">ضيف والدتك أو أبوك أو أي حد تحب، والتطبيق ينبهك قبل صلاتهم في بلدهم.</p>' +
      '<div class="card">' +
      '<div class="zrow"><label for="fmName">الاسم</label><input id="fmName" class="zin" type="text" placeholder="مثال: والدتي"></div>' +
      '<div class="zrow"><label for="fmCity">المدينة</label><input id="fmCity" class="zin" type="text" list="fmCities" placeholder="اكتب اسم المدينة"></div>' +
      '<datalist id="fmCities"></datalist>' +
      '<div class="acts" style="display:flex;gap:8px;margin-top:10px"><button class="btn primary sm" id="fmAdd">أضف</button></div>' +
      '</div>' +
      '<div id="fmList"></div>' +
      '<div class="pnote">⚠️ المواقيت بتتجاب حسب المدينة وبتتحفظ لليوم، والتنبيه بيظهر جوه التطبيق لما يكون مفتوح.</div>';
    D.view.appendChild(wrap);
    var cities = [];
    D.getJSON('data/cities.json').then(function (list) {
      cities = list || [];
      document.getElementById('fmCities').innerHTML = cities.map(function (c) { return '<option value="' + esc(c.n) + '">'; }).join('');
    }).catch(function () {});
    var box = document.getElementById('fmList');
    function paint() {
      var ms = members();
      if (!ms.length) { box.innerHTML = '<div class="empty">لسه مفيش حد مضاف.</div>'; return; }
      box.innerHTML = '';
      ms.forEach(function (m, i) {
        var c = el('div', 'card');
        c.innerHTML = '<div class="rline"><span><b>' + esc(m.name) + '</b> — ' + esc(m.city) + '</span>' +
          '<button class="btn ghost sm" data-a="del">مسح</button></div><div class="fmTimes" id="fmT' + i + '">بنحسب…</div>';
        c.querySelector('[data-a=del]').onclick = function () {
          var cur = members(); cur.splice(i, 1); save(KEY, cur); paint();
        };
        box.appendChild(c);
        fetchTimes(m).then(function (t) {
          var holder = document.getElementById('fmT' + i);
          if (!holder) return;
          if (!t) { holder.innerHTML = '<span class="muted">مش قادر أجيب المواقيت دلوقتي — افتح النت.</span>'; return; }
          holder.innerHTML = PRAYERS.map(function (p) {
            return '<span class="fmP"><b>' + p[1] + '</b> ' + ar(t[p[0]]) + '</span>';
          }).join('');
        });
      });
    }
    document.getElementById('fmAdd').onclick = function () {
      var name = (document.getElementById('fmName').value || '').trim();
      var cityName = (document.getElementById('fmCity').value || '').trim();
      if (!name || !cityName) { D.toast('اكتب الاسم والمدينة'); return; }
      var found = null;
      cities.forEach(function (c) { if (c.n === cityName) found = c; });
      var cur = members();
      cur.push({ name: name, city: cityName, cityQ: found ? found.q : cityName, countryQ: found ? found.cq : '' });
      save(KEY, cur);
      document.getElementById('fmName').value = ''; document.getElementById('fmCity').value = '';
      paint();
      D.toast('اتضاف — هينبهك قبل صلاتهم');
    };
    paint();
  }
  D.route(/^family$/, render);
  setInterval(tick, 60000);
  setTimeout(tick, 8000);
})();
