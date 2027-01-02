/* دعواتي — القبلة، ورد القرآن اليومي، عدّاد التسبيح + تنبيه الأذكار */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var el = D.el, ar = D.ar, esc = D.esc, save = D.save, load = D.load, S = D.S, settings = D.settings;

  var KA_LAT = 21.4225, KA_LON = 39.8262;
  var RAD = Math.PI / 180;

  function key(k) { return 'dw.' + k; }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function dayOfYear() {
    var d = new Date();
    var start = new Date(d.getFullYear(), 0, 1);
    return Math.floor((d - start) / 86400000) + 1;
  }

  /* ================= القبلة ================= */
  function bearing(lat, lon) {
    var dLon = (KA_LON - lon) * RAD;
    var la1 = lat * RAD, la2 = KA_LAT * RAD;
    var y = Math.sin(dLon) * Math.cos(la2);
    var x = Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dLon);
    var b = Math.atan2(y, x) / RAD;
    return (b + 360) % 360;
  }
  function distance(lat, lon) {
    var dLat = (KA_LAT - lat) * RAD, dLon = (KA_LON - lon) * RAD;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat * RAD) * Math.cos(KA_LAT * RAD) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function renderQibla() {
    var wrap = el('div', '');
    wrap.innerHTML = '<div class="sect-title"><h2>اتجاه القبلة</h2><span class="muted">الكعبة</span></div>' +
      '<div class="card qcard">' +
      '<div class="qdial"><div class="qarrow" id="qArrow">' +
      '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6 62 46H38L50 6z" fill="#0f4c3a"/>' +
      '<circle cx="50" cy="50" r="42" fill="none" stroke="rgba(15,76,58,.18)" stroke-width="2"/></svg>' +
      '</div><div class="qkaaba"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="1.5" fill="#1b1b1b"/><rect x="4" y="10" width="16" height="3" fill="#d9b45a"/></svg></div></div>' +
      '<div class="qdeg" id="qDeg">—</div>' +
      '<div class="qsub" id="qSub">بنجهز الاتجاه…</div>' +
      '<div class="qdist" id="qDist"></div>' +
      '<div class="acts"><button class="btn primary sm" id="qCompass">شغّل البوصلة</button>' +
      '<button class="btn ghost sm" id="qLoc">حدّد موقعي من جديد</button></div>' +
      '</div>' +
      '<div class="pnote">لو البوصلة مش متاحة على جهازك، الرقم فوق هو زاوية القبلة من الشمال — حُط التليفون أفقي ولفّه لحد ما الرقم يبقى قدامك صح.</div>';
    D.view.appendChild(wrap);

    var arrow = document.getElementById('qArrow');
    var degTxt = document.getElementById('qDeg');
    var sub = document.getElementById('qSub');
    var distTxt = document.getElementById('qDist');
    var brg = null, heading = null, watchId = null;

    function paint() {
      if (brg == null) return;
      degTxt.textContent = ar(Math.round(brg)) + '°';
      if (heading == null) {
        arrow.style.transform = 'rotate(' + brg + 'deg)';
        sub.textContent = 'زاوية القبلة من الشمال (مش من وضع التليفون)';
        return;
      }
      var rel = (brg - heading + 360) % 360;
      arrow.style.transform = 'rotate(' + rel + 'deg)';
      var diff = Math.abs(((brg - heading + 540) % 360) - 180);
      if (diff < 6) { sub.textContent = 'إنت في اتجاه القبلة ✓'; sub.className = 'qsub ok'; }
      else { sub.textContent = 'لف التليفون ' + ar(Math.round(diff)) + '° ' + (rel < 180 ? 'يمين' : 'شمال'); sub.className = 'qsub'; }
    }

    function useCoords(lat, lon, place) {
      brg = bearing(lat, lon);
      distTxt.textContent = 'المسافة للكعبة: ' + ar(Math.round(distance(lat, lon)).toLocaleString('ar-EG')) + ' كم' +
        (place ? ' · ' + place : '');
      paint();
    }

    function fromSettings() {
      if (settings.lat != null && settings.lon != null) {
        useCoords(settings.lat, settings.lon, settings.place || '');
        return true;
      }
      return false;
    }

    function askGeo() {
      sub.textContent = 'بنسأل على موقعك…';
      if (!navigator.geolocation) { sub.textContent = 'جهازك مش بيدعم تحديد الموقع — اختار مدينتك من الإعدادات.'; return; }
      navigator.geolocation.getCurrentPosition(function (p) {
        var lat = p.coords.latitude, lon = p.coords.longitude;
        settings.lat = lat; settings.lon = lon; settings.mode = 'gps';
        try { D.setSetting('lat', lat); D.setSetting('lon', lon); } catch (e) {}
        useCoords(lat, lon, '');
      }, function () {
        sub.textContent = 'مش قادرين نحدد موقعك — اسمح بالموقع من المتصفح، أو اختار مدينتك من إعدادات الصلاة.';
      }, { timeout: 12000, maximumAge: 600000, enableHighAccuracy: true });
    }

    function onOrient(e) {
      var h = null;
      if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) h = e.webkitCompassHeading;
      else if (typeof e.alpha === 'number' && e.alpha !== null) h = (360 - e.alpha) % 360;
      if (h == null) return;
      heading = h;
      paint();
    }

    function startCompass() {
      var btn = document.getElementById('qCompass');
      function attach() {
        if (window.DeviceOrientationEvent && typeof window.DeviceOrientationEvent.requestPermission === 'function') {
          window.DeviceOrientationEvent.requestPermission().then(function (r) {
            if (r === 'granted') { window.addEventListener('deviceorientationabsolute', onOrient, true); window.addEventListener('deviceorientation', onOrient, true); btn.textContent = 'البوصلة شغالة ✓'; }
            else { sub.textContent = 'محتاجين إذن البوصلة — اسمح من إعدادات سفاري وحدّث الصفحة.'; }
          }).catch(function () { sub.textContent = 'مش قادرين نفتح البوصلة — استخدم الرقم فوق.'; });
          return;
        }
        if (window.DeviceOrientationEvent) {
          window.addEventListener('deviceorientationabsolute', onOrient, true);
          window.addEventListener('deviceorientation', onOrient, true);
          btn.textContent = 'البوصلة شغالة ✓';
          setTimeout(function () { if (heading == null) sub.textContent = 'جهازك مش بيبعت قراءة بوصلة — استخدم زاوية القبلة اللي فوق.'; }, 2500);
        } else {
          sub.textContent = 'جهازك مش فيه بوصلة — استخدم زاوية القبلة اللي فوق.';
        }
      }
      attach();
    }

    document.getElementById('qCompass').onclick = startCompass;
    document.getElementById('qLoc').onclick = askGeo;
    if (!fromSettings()) askGeo(); else paint();
  }

  /* ================= ورد اليوم ================= */
  function renderWard() {
    var wrap = el('div', '');
    wrap.innerHTML = '<div class="sect-title"><h2>ورد اليوم</h2><span class="muted">تلات خطوات</span></div>' +
      '<div class="card wcard2" id="wCard"><div class="loading">بنجهز ورد النهاردة…</div></div>';
    D.view.appendChild(wrap);

    D.getJSON('data/quran/surahs.json').then(function (list) {
      var arr = Array.isArray(list) ? list : (list.surahs || list.data || []);
      if (!arr.length) throw new Error('empty');
      var n = (dayOfYear() % arr.length) + 1;
      var s = arr[n - 1] || arr[0];
      var name = s.name || s.t || ('سورة ' + n);
      var ayahs = s.ayahs || s.a || s.count || '';
      var done = load(key('wardDone'), {});
      var ist = load(key('istighfar'), { d: '', n: 0 });
      if (ist.d !== today()) { ist = { d: today(), n: 0 }; save(key('istighfar'), ist); }
      var streak = load(key('wardStreak'), { last: '', n: 0 });

      function paint() {
        var d2 = load(key('wardDone'), {});
        var ist2 = load(key('istighfar'), { d: today(), n: 0 });
        var st = d2[today()] || {};
        var steps = [st.quran ? 1 : 0, st.adhkar ? 1 : 0, (ist2.n >= 100) ? 1 : 0];
        var pctv = Math.round((steps[0] + steps[1] + steps[2]) / 3 * 100);
        var card = document.getElementById('wCard');
        card.innerHTML =
          '<div class="wbar2"><i style="width:' + pctv + '%"></i></div>' +
          '<div class="wpct"><span class="pct">' + ar(pctv) + '٪</span> خلصت من ورد النهاردة</div>' +

          '<div class="wstep' + (st.quran ? ' on' : '') + '">' +
          '<div class="wst"><span class="wnum2">١</span><div><div class="wt2">قرآن: سورة ' + esc(name) + '</div>' +
          '<div class="ws2">' + (ayahs ? ar(ayahs) + ' آية' : 'سورة رقم ' + ar(n)) + '</div></div></div>' +
          '<div class="wacts"><a class="btn ghost sm" href="#/quran/' + n + '">اقرأ</a>' +
          '<button class="btn ' + (st.quran ? 'primary' : 'ghost') + ' sm" id="wQ">' + (st.quran ? 'تم ✓' : 'تم') + '</button></div>' +
          '</div>' +

          '<div class="wstep' + (st.adhkar ? ' on' : '') + '">' +
          '<div class="wst"><span class="wnum2">٢</span><div><div class="wt2">أذكار الصباح والمساء</div>' +
          '<div class="ws2">٢٤ ذكر</div></div></div>' +
          '<div class="wacts"><a class="btn ghost sm" href="#/dua/c/27">افتح</a>' +
          '<button class="btn ' + (st.adhkar ? 'primary' : 'ghost') + ' sm" id="wA">' + (st.adhkar ? 'تم ✓' : 'تم') + '</button></div>' +
          '</div>' +

          '<div class="wstep' + (ist2.n >= 100 ? ' on' : '') + '">' +
          '<div class="wst"><span class="wnum2">٣</span><div><div class="wt2">استغفار</div>' +
          '<div class="ws2">' + ar(ist2.n) + ' من ' + ar(100) + '</div></div></div>' +
          '<div class="wacts"><button class="btn primary sm" id="wI">+ استغفر</button></div>' +
          '</div>' +

          '<div class="wstreak2">' + (streak.n ? 'أيام متتابعة: ' + ar(streak.n) : 'لسه مفيش أيام متتابعة — ابدأ النهاردة') + '</div>';
        bind();
      }

      function bind() {
        var q = document.getElementById('wQ');
        if (q) q.onclick = function () {
          var d3 = load(key('wardDone'), {});
          var st = d3[today()] || {};
          st.quran = !st.quran; d3[today()] = st; save(key('wardDone'), d3);
          if (st.quran) markStreak();
          paint();
        };
        var a = document.getElementById('wA');
        if (a) a.onclick = function () {
          var d3 = load(key('wardDone'), {});
          var st = d3[today()] || {};
          st.adhkar = !st.adhkar; d3[today()] = st; save(key('wardDone'), d3);
          paint();
        };
        var i = document.getElementById('wI');
        if (i) i.onclick = function () {
          var ist2 = load(key('istighfar'), { d: today(), n: 0 });
          if (ist2.d !== today()) ist2 = { d: today(), n: 0 };
          ist2.n++;
          save(key('istighfar'), ist2);
          if (navigator.vibrate) { try { navigator.vibrate(10); } catch (e) {} }
          if (ist2.n === 100) D.toast('كمّلت ١٠٠ استغفار ✓');
          paint();
        };
      }

      function markStreak() {
        var st = load(key('wardStreak'), { last: '', n: 0 });
        if (st.last === today()) return;
        var y = new Date(Date.now() - 86400000);
        var yk = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
        st.n = (st.last === yk) ? (st.n || 0) + 1 : 1;
        st.last = today();
        save(key('wardStreak'), st);
        D.toast('ربنا يتقبل');
      }

      paint();
      var note = el('div', 'pnote');
      note.innerHTML = 'الورد بيتجدد كل يوم، والعدادات بتتحفظ على جهازك وبتدخل في النسخة الاحتياطية.';
      wrap.appendChild(note);
    }).catch(function () {
      wrap.innerHTML = '<div class="empty">مش قادرين نجهز ورد النهاردة دلوقتي.</div>';
    });
  }

  /* ================= عدّاد التسبيح ================= */
  var TASBIH = ['سبحان الله', 'الحمد لله', 'الله أكبر', 'لا إله إلا الله', 'أستغفر الله', 'لا حول ولا قوة إلا بالله'];

  function renderTasbih() {
    var st = load(key('tasbih'), { i: 0, n: 0, target: 33, total: 0 });
    var wrap = el('div', '');
    wrap.innerHTML = '<div class="sect-title"><h2>عدّاد التسبيح</h2><span class="muted">دوس في أي مكان</span></div>' +
      '<div class="card tcard">' +
      '<div class="tword" id="tWord">' + esc(TASBIH[st.i] || TASBIH[0]) + '</div>' +
      '<button class="tbig" id="tBtn"><span id="tNum">' + ar(st.n) + '</span></button>' +
      '<div class="trow"><span class="muted">الهدف</span>' +
      '<span class="chips" id="tChips">' +
      [33, 100, 1000].map(function (v) { return '<button class="chip' + (st.target === v ? ' on' : '') + '" data-v="' + v + '">' + ar(v) + '</button>'; }).join('') +
      '</span></div>' +
      '<div class="trow"><span class="muted">إجمالي النهاردة: <b id="tTotal">' + ar(st.total || 0) + '</b></span>' +
      '<button class="btn ghost sm" id="tReset">تصفير</button></div>' +
      '<div class="trow"><button class="btn ghost sm" id="tNext">غيّر الذكر ›</button></div>' +
      '</div>' +
      '<div class="card acard"><div class="wlabel">تنبيه أذكار الصباح والمساء</div>' +
      '<div class="trow"><span>الصباح</span><input class="tin" id="aM" type="time" value="' + (load(key('adhkarM'), '07:00')) + '"></div>' +
      '<div class="trow"><span>المساء</span><input class="tin" id="aE" type="time" value="' + (load(key('adhkarE'), '17:00')) + '"></div>' +
      '<div class="trow"><span class="muted" id="aMsg">التنبيه جوه التطبيق بس، وبيظهر مرة واحدة في كل وقت.</span></div>' +
      '</div>';
    D.view.appendChild(wrap);

    var num = document.getElementById('tNum');
    var total = document.getElementById('tTotal');

    document.getElementById('tBtn').onclick = function () {
      st.n += 1; st.total = (st.total || 0) + 1;
      num.textContent = ar(st.n);
      total.textContent = ar(st.total);
      if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
      if (st.n >= st.target) { D.toast('كمّلت ' + ar(st.target) + ' ✓'); }
      save(key('tasbih'), st);
    };
    document.getElementById('tChips').onclick = function (e) {
      var b = e.target.closest ? e.target.closest('.chip') : null;
      if (!b) return;
      st.target = parseInt(b.getAttribute('data-v'), 10);
      var chips = document.querySelectorAll('#tChips .chip');
      for (var i = 0; i < chips.length; i++) chips[i].classList.toggle('on', chips[i] === b);
      save(key('tasbih'), st);
    };
    document.getElementById('tReset').onclick = function () {
      st.n = 0; st.total = 0; num.textContent = ar(0); total.textContent = ar(0);
      save(key('tasbih'), st);
    };
    document.getElementById('tNext').onclick = function () {
      st.i = ((st.i || 0) + 1) % TASBIH.length;
      document.getElementById('tWord').textContent = TASBIH[st.i];
      save(key('tasbih'), st);
    };
    document.getElementById('aM').onchange = function () { save(key('adhkarM'), this.value); };
    document.getElementById('aE').onchange = function () { save(key('adhkarE'), this.value); };
  }

  /* ================= تنبيه الأذكار (جوه التطبيق) ================= */
  function adhkarTick() {
    var now = new Date();
    var hm = (now.getHours() < 10 ? '0' : '') + now.getHours() + ':' + (now.getMinutes() < 10 ? '0' : '') + now.getMinutes();
    var fired = load(key('adhkarFired'), {});
    var m = load(key('adhkarM'), '07:00');
    var e2 = load(key('adhkarE'), '17:00');
    var t = today();
    if (hm === m && fired['m' + t] !== true) {
      fired['m' + t] = true; save(key('adhkarFired'), fired);
      D.toast('وقت أذكار الصباح');
    }
    if (hm === e2 && fired['e' + t] !== true) {
      fired['e' + t] = true; save(key('adhkarFired'), fired);
      D.toast('وقت أذكار المساء');
    }
  }
  setInterval(adhkarTick, 60000);
  setTimeout(adhkarTick, 4000);

  D.route(/^qibla$/, renderQibla);
  D.route(/^ward$/, renderWard);
  D.route(/^tasbih$/, renderTasbih);
})();
