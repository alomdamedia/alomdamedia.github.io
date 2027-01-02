/* دعواتي — تنبيه قبل الأذان، تذكير الصيام، ونسخة احتياطية */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var el = D.el, ar = D.ar, esc = D.esc, save = D.save, load = D.load;

  var PRE = 'dw.preAdhan';        // { on:true, min:10, Fajr:true, ... }
  var FAST = 'dw.fastRemind';     // { on:true }
  var FIRED = 'dw.remFired';      // { '2026-12-28:Fajr':true }
  var ADH = 'dw.adhanSound';      // { on:true } — صوت الأذان وقت الصلاة
  var FRI = 'dw.fridayRemind';    // { on:true } — تذكير الجمعة وسورة الكهف

  var PRAYERS = [['Fajr', 'الفجر'], ['Dhuhr', 'الظهر'], ['Asr', 'العصر'], ['Maghrib', 'المغرب'], ['Isha', 'العشاء']];
  var AR_D = '٠١٢٣٤٥٦٧٨٩';
  function toEn(s) { return String(s).replace(/[٠-٩]/g, function (d) { return String(AR_D.indexOf(d)); }); }
  function todayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  function preCfg() {
    var c = load(PRE, { on: true, min: 10 });
    PRAYERS.forEach(function (p) { if (typeof c[p[0]] === 'undefined') c[p[0]] = true; });
    return c;
  }

  /* ------- تذكير الجمعة ------- */
  function fridayOn() { return load(FRI, { on: true }).on !== false; }
  function kahfBar(msg) {
    if (document.getElementById('kahfBar')) return;
    var bar = el('div', 'adhan-bar');
    bar.id = 'kahfBar';
    bar.innerHTML = '<span>' + msg + '</span>' +
      '<button class="btn primary sm" id="kahfGo">سورة الكهف</button>' +
      '<button class="x" id="kahfX" aria-label="إغلاق">✕</button>';
    document.body.appendChild(bar);
    document.getElementById('kahfGo').onclick = function () {
      bar.remove();
      location.hash = '#/quran/18';
    };
    document.getElementById('kahfX').onclick = function () { bar.remove(); };
  }

  /* ------- صوت الأذان ------- */
  function adhanOn() { return load(ADH, { on: true }).on !== false; }
  var audioEl = null;
  function adhanAudio() {
    if (!audioEl) {
      audioEl = new Audio('data/adhan.mp3');
      audioEl.preload = 'auto';
    }
    return audioEl;
  }
  function playAdhan() {
    try {
      var a = adhanAudio();
      a.currentTime = 0;
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () { adhanBar(); });
      return true;
    } catch (e) { adhanBar(); return false; }
  }
  function adhanBar() {
    if (document.getElementById('adhanBar')) return;
    var bar = el('div', 'adhan-bar');
    bar.id = 'adhanBar';
    bar.innerHTML = '<span>وقت الأذان</span>' +
      '<button class="btn primary sm" id="adhanGo">اسمع الأذان</button>' +
      '<button class="x" id="adhanX" aria-label="إغلاق">✕</button>';
    document.body.appendChild(bar);
    document.getElementById('adhanGo').onclick = function () {
      try { var a = adhanAudio(); a.currentTime = 0; a.play(); } catch (e) {}
      bar.remove();
    };
    document.getElementById('adhanX').onclick = function () { bar.remove(); };
  }

  /* ------- تحويل "HH:MM" لميعاد النهاردة ------- */
  function atTime(hhmm, base) {
    var m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm || ''));
    if (!m) return null;
    var d = new Date(base || Date.now());
    d.setHours(parseInt(m[1], 10), parseInt(m[2], 10), 0, 0);
    return d;
  }

  /* ------- الفحص الدوري: تنبيه قبل الأذان + تذكير الصيام ------- */
  var checking = false;
  function tick() {
    if (checking) return;
    checking = true;
    var cfg = preCfg();
    var run = function (data) {
      checking = false;
      if (!data || !data.times) return;
      var now = new Date();
      var fired = load(FIRED, {});
      var tk = todayKey(now);
      if (cfg.on) {
        var min = parseInt(cfg.min, 10) || 10;
        PRAYERS.forEach(function (p) {
          if (!cfg[p[0]]) return;
          var t = atTime(data.times[p[0]], now);
          if (!t) return;
          var start = t.getTime() - min * 60000;
          var key = tk + ':' + p[0];
          if (now.getTime() >= start && now.getTime() < t.getTime() && !fired[key]) {
            fired[key] = true;
            save(FIRED, fired);
            var left = Math.max(1, Math.round((t.getTime() - now.getTime()) / 60000));
            D.toast('فاضل ' + ar(left) + ' دقيقة على أذان ' + p[1]);
          }
        });
      }
      if (adhanOn()) {
        PRAYERS.forEach(function (p) {
          var t = atTime(data.times[p[0]], now);
          if (!t) return;
          var ak = tk + ':' + p[0] + ':adhan';
          if (now.getTime() >= t.getTime() && now.getTime() < t.getTime() + 3 * 60000 && !fired[ak]) {
            fired[ak] = true;
            save(FIRED, fired);
            D.toast('الأذان دلوقتي — ' + p[1]);
            playAdhan();
          }
        });
      }
      if (fridayOn()) {
        var wd = now.getDay();
        var fk1 = tk + ':fri';
        if (wd === 5 && !fired[fk1]) {
          fired[fk1] = true; save(FIRED, fired);
          D.toast('الجمعة — لا تنسَ سورة الكهف والصلاة على النبي ﷺ');
          kahfBar('الجمعة — اقرأ سورة الكهف');
        }
        var fk2 = tk + ':friEve';
        if (wd === 4 && now.getHours() >= 18 && !fired[fk2]) {
          fired[fk2] = true; save(FIRED, fired);
          D.toast('الليلة الجمعة — اقرأ سورة الكهف وصلّ على النبي ﷺ');
          kahfBar('الليلة الجمعة — سورة الكهف');
        }
      }
      var fcfg = load(FAST, { on: true });
      if (fcfg.on) {
        var fk = tk + ':fast';
        if (!fired[fk]) {
          var tm = tomorrow();
          var why = fastReason(tm);
          if (why) {
            fired[fk] = true; save(FIRED, fired);
            D.toast('الصيام بكرة ' + why + ' — لا تنسَ النية');
          }
        }
      }
    };
    try {
      if (window.prayerToday) window.prayerToday().then(run, function () { checking = false; });
      else checking = false;
    } catch (e) { checking = false; }
  }
  function tomorrow() { var d = new Date(); d.setDate(d.getDate() + 1); return d; }

  function hijriDay(d) {
    try {
      var s = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric' }).format(d);
      var n = parseInt(toEn(s).replace(/[^\d]/g, ''), 10);
      return isNaN(n) ? null : n;
    } catch (e) { return null; }
  }
  function fastReason(d) {
    var w = d.getDay();
    var h = hijriDay(d);
    if (h && h >= 13 && h <= 15) return '(أيام البيض)';
    if (w === 1) return '(الاثنين)';
    if (w === 4) return '(الخميس)';
    return '';
  }
  setInterval(tick, 60000);
  setTimeout(tick, 6000);

  /* ------- صفحة التنبيهات ------- */
  function renderReminders() {
    var cfg = preCfg();
    var fcfg = load(FAST, { on: true });
    var wrap = el('div', '');
    var opts = [5, 10, 15, 20, 30].map(function (m) {
      return '<option value="' + m + '"' + (parseInt(cfg.min, 10) === m ? ' selected' : '') + '>' + ar(m) + ' دقيقة</option>';
    }).join('');
    var boxes = PRAYERS.map(function (p) {
      return '<label class="chk"><input type="checkbox" data-p="' + p[0] + '"' + (cfg[p[0]] ? ' checked' : '') + '><span>' + p[1] + '</span></label>';
    }).join('');

    wrap.innerHTML = '<div class="sect-title"><h2>التنبيهات</h2><span class="muted">جوه التطبيق</span></div>' +
      '<div class="card rcard">' +
      '<div class="rline"><span>تنبيه قبل الأذان</span><input type="checkbox" id="preOn"' + (cfg.on ? ' checked' : '') + '></div>' +
      '<div class="rline"><span>قبل الأذان بـ</span><select id="preMin" class="zin">' + opts + '</select></div>' +
      '<div class="chks">' + boxes + '</div>' +
      '</div>' +
      '<div class="card rcard">' +
      '<div class="rline"><span>صوت الأذان وقت الصلاة</span><input type="checkbox" id="adhOn"' + (adhanOn() ? ' checked' : '') + '></div>' +
      '<div class="acts" style="display:flex;gap:8px;margin-top:10px"><button class="btn ghost sm" id="adhTry">جرّب الصوت</button><button class="btn ghost sm" id="adhStop">وقّف</button></div>' +
      '<div class="rmsg" id="adhMsg"></div>' +
      '</div>' +
      '<div class="card rcard">' +
      '<div class="rline"><span>مواقيت أهلِه</span><a class="btn ghost sm" href="#/family">افتح</a></div>' +
      '<div class="rmsg">تنبيه قبل صلاة والدتك أو أي حد تضيفه، حسب مدينته.</div>' +
      '</div>' +
      '<div class="card rcard">' +
      '<div class="rline"><span>تذكير الجمعة وسورة الكهف</span><input type="checkbox" id="friOn"' + (fridayOn() ? ' checked' : '') + '></div>' +
      '<div class="acts" style="display:flex;gap:8px;margin-top:10px"><button class="btn ghost sm" id="friGo">افتح سورة الكهف</button></div>' +
      '<div class="rmsg" id="friMsg"></div>' +
      '</div>' +
      '<div class="card rcard">' +
      '<div class="rline"><span>تذكير الصيام (الاثنين والخميس وأيام البيض)</span><input type="checkbox" id="fastOn"' + (fcfg.on ? ' checked' : '') + '></div>' +
      '<div class="rmsg" id="fastMsg"></div>' +
      '</div>' +
      '<div class="pnote">⚠️ التنبيهات دي بتظهر جوه التطبيق لما يكون مفتوح (مش إشعار والتطبيق مقفول — ده مش متاح على iOS ١٥). سيب التطبيق مفتوح أو مثبّت على الشاشة الرئيسية عشان تسمعها.</div>';
    D.view.appendChild(wrap);

    function persist() {
      var c = { on: document.getElementById('preOn').checked, min: parseInt(document.getElementById('preMin').value, 10) };
      PRAYERS.forEach(function (p) {
        var b = document.querySelector('input[data-p="' + p[0] + '"]');
        c[p[0]] = b ? b.checked : true;
      });
      save(PRE, c);
    }
    document.getElementById('preOn').onchange = persist;
    document.getElementById('preMin').onchange = persist;
    Array.prototype.forEach.call(document.querySelectorAll('input[data-p]'), function (b) { b.onchange = persist; });
    document.getElementById('fastOn').onchange = function () { save(FAST, { on: this.checked }); paintFast(); };
    document.getElementById('friOn').onchange = function () {
      save(FRI, { on: this.checked });
      var m = document.getElementById('friMsg');
      if (m) m.textContent = this.checked ? 'هيظهرلك تنبيه ليلة الجمعة ويومها.' : 'تذكير الجمعة متوقف.';
    };
    document.getElementById('friGo').onclick = function () { location.hash = '#/quran/18'; };
    document.getElementById('adhOn').onchange = function () {
      save(ADH, { on: this.checked });
      var m = document.getElementById('adhMsg');
      if (m) m.textContent = this.checked ? 'هيشتغل وقت كل صلاة والتطبيق مفتوح.' : 'صوت الأذان متوقف.';
    };
    document.getElementById('adhTry').onclick = function () {
      var m = document.getElementById('adhMsg');
      playAdhan();
      if (m) m.textContent = 'بنشغّل الأذان… لو مسمعتش حاجة دوس زرار «اسمع الأذان» اللي هيظهر تحت.';
    };
    document.getElementById('adhStop').onclick = function () {
      try { if (audioEl) { audioEl.pause(); audioEl.currentTime = 0; } } catch (e) {}
      var b = document.getElementById('adhanBar'); if (b) b.remove();
    };

    function paintFast() {
      var msg = document.getElementById('fastMsg');
      if (!msg) return;
      var on = load(FAST, { on: true }).on;
      if (!on) { msg.textContent = 'التذكير متوقف.'; return; }
      var tm = tomorrow();
      var why = fastReason(tm);
      msg.textContent = why ? ('بكرة صيام ' + why + ' — هيظهرلك تنبيه بعد المغرب.' ) : 'بكرة مش من أيام الصيام المعتادة.';
    }
    paintFast();
  }

  /* ------- النسخة الاحتياطية ------- */
  function dump() {
    var out = { app: 'daawati', at: new Date().toISOString(), data: {} };
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('dw.') === 0) out.data[k] = localStorage.getItem(k);
      }
    } catch (e) {}
    return out;
  }

  function renderBackup() {
    var wrap = el('div', '');
    wrap.innerHTML = '<div class="sect-title"><h2>نسخة احتياطية</h2><span class="muted">إعداداتك ومفضلتك</span></div>' +
      '<div class="card rcard">' +
      '<p class="muted" style="font-size:13px;line-height:1.8">بيتحفظ: إعدادات الصلاة والموقع، المفضلة، آخر موضع قراءة، عدّاد التسبيح، ورد القرآن، وإعدادات التنبيهات والوضع الليلي. مش بيتحفظ أي حاجة من المحتوى (القرآن والأحاديث موجودين في التطبيق أصلاً).</p>' +
      '<div class="acts" style="display:flex;gap:8px;margin-top:12px"><button class="btn primary sm" id="bkOut">صدّر نسخة</button>' +
      '<label class="btn ghost sm" style="cursor:pointer">استورد نسخة<input type="file" id="bkIn" accept="application/json,.json" style="display:none"></label></div>' +
      '<div class="rmsg" id="bkMsg"></div>' +
      '</div>';
    D.view.appendChild(wrap);

    var msg = document.getElementById('bkMsg');
    document.getElementById('bkOut').onclick = function () {
      var data = dump();
      var text = JSON.stringify(data, null, 1);
      var name = 'daawati-backup-' + todayKey() + '.json';
      try {
        var file = new File([text], name, { type: 'application/json' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: 'نسخة دعواتي' }).catch(function () {});
          msg.textContent = 'جهزنا الملف — اختار مكان تحفظه.';
          return;
        }
      } catch (e) {}
      var url = 'data:application/json;charset=utf-8,' + encodeURIComponent(text);
      var a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      msg.textContent = 'نزّلنا الملف (' + ar(Object.keys(data.data).length) + ' إعداد).';
    };

    document.getElementById('bkIn').onchange = function () {
      var f = this.files && this.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var j = JSON.parse(String(rd.result));
          var d = j && j.data ? j.data : null;
          if (!d) throw new Error('bad');
          var n = 0;
          Object.keys(d).forEach(function (k) {
            if (k.indexOf('dw.') === 0) { localStorage.setItem(k, d[k]); n++; }
          });
          msg.textContent = 'اترجعت ' + ar(n) + ' إعداد — التطبيق هيعيد التحميل.';
          setTimeout(function () { location.reload(); }, 1200);
        } catch (e) { msg.textContent = 'الملف مش نسخة صحيحة من التطبيق.'; }
      };
      rd.readAsText(f);
    };
  }

  D.route(/^reminders$/, renderReminders);
  D.route(/^backup$/, renderBackup);
})();
