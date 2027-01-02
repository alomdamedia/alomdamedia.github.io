/* دعواتي — الوضع الليلي، حجم خط الحديث، وكارت صورة يتشارك على واتساب */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var KEY = 'dw.theme';
  var AR_D = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_D[+d]; }); }

  /* ---------------- الوضع الليلي ---------------- */
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function systemDark() { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); }
  function current() { var s = stored(); if (s === 'dark' || s === 'light') return s; return systemDark() ? 'dark' : 'light'; }
  // ألوان البراند بتتحط inline من config.js، فلازم نحفظها ونرجّعها في الوضع النهاري
  var BRAND = null;
  function brand() {
    if (BRAND) return BRAND;
    var rs = document.documentElement.style;
    BRAND = {
      sand: rs.getPropertyValue('--sand'),
      sand2: rs.getPropertyValue('--sand2'),
      green: rs.getPropertyValue('--green'),
      green2: rs.getPropertyValue('--green2'),
      gold: rs.getPropertyValue('--gold')
    };
    return BRAND;
  }
  function apply(t) {
    var dark = t === 'dark';
    document.documentElement.classList[dark ? 'add' : 'remove']('dark');
    var b0 = brand(), rs = document.documentElement.style;
    if (dark) {
      rs.setProperty('--sand', '#0f1512');
      rs.setProperty('--sand2', '#141c18');
      rs.setProperty('--green', '#3fb98f');
      rs.setProperty('--green2', '#54cba2');
      rs.setProperty('--gold', '#e0c070');
    } else {
      if (b0.sand) rs.setProperty('--sand', b0.sand);
      if (b0.sand2) rs.setProperty('--sand2', b0.sand2);
      if (b0.green) rs.setProperty('--green', b0.green);
      if (b0.green2) rs.setProperty('--green2', b0.green2);
      if (b0.gold) rs.setProperty('--gold', b0.gold);
    }
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', dark ? '#0f1512' : (window.DW_CONFIG && window.DW_CONFIG.theme) || '#0f4c3a');
    var b = document.getElementById('themeBtn');
    if (b) b.setAttribute('aria-label', dark ? 'وضع نهاري' : 'وضع ليلي');
  }
  apply(current());
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onChange = function (e) { if (!stored()) apply(e.matches ? 'dark' : 'light'); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }
  window.dwToggleTheme = function () {
    var next = current() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch (e) {}
    apply(next);
    D.toast(next === 'dark' ? 'الوضع الليلي اتفعّل' : 'الوضع النهاري اتفعّل');
  };

  var MOON = 'M13.5 3a8.5 8.5 0 1 0 7.3 12.9A7 7 0 0 1 13.5 3z';
  var SUN = 'M12 5.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zm0-4v2.2m0 16.6V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6m11 11 1.6 1.6m0-14.2-1.6 1.6m-11 11-1.6 1.6';

  function mountThemeBtn() {
    var tb = document.querySelector('#topbar .tb-left');
    if (!tb || document.getElementById('themeBtn')) return;
    var b = document.createElement('button');
    b.className = 'tb-btn icon';
    b.id = 'themeBtn';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + MOON + '"/></svg>';
    b.onclick = function () { window.dwToggleTheme(); };
    var inst = document.getElementById('installBtn');
    if (inst && inst.parentNode === tb) tb.insertBefore(b, inst);
    else tb.appendChild(b);
    apply(current());
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountThemeBtn);
  else mountThemeBtn();

  /* ---------------- حجم خط الحديث ---------------- */
  var HF = 'dw.hfs';
  function hfs() { try { var v = parseInt(localStorage.getItem(HF) || '17', 10); return isNaN(v) ? 17 : v; } catch (e) { return 17; } }
  function setHfs(v) {
    v = Math.max(13, Math.min(30, v));
    try { localStorage.setItem(HF, String(v)); } catch (e) {}
    document.documentElement.style.setProperty('--hfs', v + 'px');
    var lab = document.getElementById('hfsVal');
    if (lab) lab.textContent = ar(v);
  }
  setHfs(hfs());

  function hadithBar() {
    var out = document.getElementById('secOut');
    if (!out || document.getElementById('hfsBar')) return;
    var bar = document.createElement('div');
    bar.id = 'hfsBar';
    bar.className = 'chips';
    bar.style.margin = '0 0 10px';
    bar.innerHTML = '<span class="muted" style="font-size:12px;align-self:center">حجم الخط</span>' +
      '<button class="chip fsbtn" id="hfsMinus" aria-label="تصغير الخط">\u0623\u2212</button>' +
      '<span class="chip" style="pointer-events:none"><b id="hfsVal">' + ar(hfs()) + '</b></span>' +
      '<button class="chip fsbtn" id="hfsPlus" aria-label="تكبير الخط">\u0623+</button>';
    out.parentNode.insertBefore(bar, out);
    document.getElementById('hfsMinus').onclick = function () { setHfs(hfs() - 1); };
    document.getElementById('hfsPlus').onclick = function () { setHfs(hfs() + 1); };
  }

  /* ---------------- كارت صورة ---------------- */
  function wrap(ctx, text, maxW) {
    var words = String(text).split(/\s+/), lines = [], line = '';
    for (var i = 0; i < words.length; i++) {
      var t = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = words[i]; }
      else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawCard(opts) {
    var W = 1080, H = 1350, dark = document.documentElement.classList.contains('dark');
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d');
    var bg = dark ? '#101714' : '#f6f0e2';
    var ink = dark ? '#eaf0ec' : '#17211d';
    var soft = dark ? '#9fb0a7' : '#5a665f';
    var green = dark ? '#3fb98f' : '#0f4c3a';
    var gold = dark ? '#e0c070' : '#b8912f';
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    // إطار
    x.strokeStyle = dark ? 'rgba(224,192,112,.35)' : 'rgba(184,145,47,.45)';
    x.lineWidth = 4;
    x.strokeRect(46, 46, W - 92, H - 92);

    x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'top';

    var y = 150;
    if (opts.label) {
      x.fillStyle = gold; x.font = '600 34px "Geeza Pro",Tahoma,sans-serif';
      x.fillText(opts.label, W / 2, y);
      y += 78;
    }
    if (opts.title) {
      x.fillStyle = green; x.font = '700 46px "Geeza Pro",Tahoma,sans-serif';
      x.fillText(opts.title, W / 2, y);
      y += 100;
    }
    var body = opts.text || '';
    // نصغّر الخط بالتدريج لحد ما النص كله يدخل في الكارت
    var avail = H - y - 300;
    var sizes = [50, 46, 42, 38, 34, 30, 27, 24];
    var size = sizes[0], lines = [], lh = 0;
    for (var si = 0; si < sizes.length; si++) {
      size = sizes[si];
      x.font = '400 ' + size + 'px "Geeza Pro","Noto Naskh Arabic",Tahoma,sans-serif';
      lines = wrap(x, body, W - 200);
      lh = Math.round(size * 1.8);
      if (lines.length * lh <= avail) break;
    }
    var maxLines = Math.floor(avail / lh);
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1] + ' \u2026'; }
    x.fillStyle = ink;
    for (var i = 0; i < lines.length; i++) { x.fillText(lines[i], W / 2, y); y += lh; }

    if (opts.source) {
      y += 26;
      x.fillStyle = soft; x.font = '400 30px "Geeza Pro",Tahoma,sans-serif';
      var sl = wrap(x, opts.source, W - 240).slice(0, 3);
      for (var j = 0; j < sl.length; j++) { x.fillText(sl[j], W / 2, y); y += 44; }
    }

    // تذييل
    x.fillStyle = green; x.font = '700 34px "Geeza Pro",Tahoma,sans-serif';
    x.fillText('دعواتي', W / 2, H - 150);
    x.fillStyle = soft; x.font = '400 26px Tahoma,sans-serif';
    x.fillText('alomdamedia.github.io', W / 2, H - 100);
    return c;
  }

  function sheet(canvas) {
    var old = document.getElementById('shareSheet');
    if (old) old.parentNode.removeChild(old);
    var box = document.createElement('div');
    box.id = 'shareSheet';
    box.className = 'shsheet';
    box.innerHTML = '<div class="shbox"><div class="shhead"><b>الكارت جاهز</b>' +
      '<button class="x" id="shClose">\u2715</button></div>' +
      '<img id="shImg" alt="كارت">' +
      '<div class="acts"><button class="btn primary sm" id="shShare">شارك على واتساب</button>' +
      '<a class="btn ghost sm" id="shSave" download="daawati.png">حفظ الصورة</a></div>' +
      '<div class="pnote">لو زرار المشاركة مش متاح على جهازك، دوس مطوّل على الصورة واختار «حفظ الصورة»، وبعدين ابعتها من واتساب.</div></div>';
    document.body.appendChild(box);
    var url = canvas.toDataURL('image/png');
    document.getElementById('shImg').src = url;
    document.getElementById('shSave').href = url;
    document.getElementById('shClose').onclick = function () { box.parentNode.removeChild(box); };
    box.onclick = function (e) { if (e.target === box) box.parentNode.removeChild(box); };
    document.getElementById('shShare').onclick = function () {
      if (!navigator.canShare) { D.toast('المشاركة مش متاحة — احفظ الصورة وابعتها'); return; }
      canvas.toBlob(function (blob) {
        if (!blob) { D.toast('مش قادرين نجهز الصورة'); return; }
        var file = new File([blob], 'daawati.png', { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: 'دعواتي' }).catch(function () {});
        } else {
          D.toast('المشاركة مش متاحة — احفظ الصورة وابعتها');
        }
      }, 'image/png');
    };
  }

  window.dwShareCard = function (opts) {
    try { sheet(drawCard(opts || {})); }
    catch (e) { D.toast('مش قادرين نجهز الكارت'); }
  };

  /* ---------------- أزرار «صورة» على الكروت ---------------- */
  var IMG = 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2v10h14V7H5zm2.5 1.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM6 15l3.5-4 2.5 3 2-2.5L18 15H6z';

  function decorate() {
    var cards = document.querySelectorAll('.hcard');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.getAttribute('data-sh') === '1') continue;
      var txtEl = card.querySelector('.htxt');
      if (!txtEl) continue;
      card.setAttribute('data-sh', '1');
      var host = card.querySelector('.hact') || card;
      var b = document.createElement('button');
      b.className = 'icon-btn shbtn';
      b.setAttribute('aria-label', 'اعمل صورة للحديث');
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + IMG + '"/></svg>';
      b.onclick = function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        var t = txtEl.textContent || '';
        var srcEl = card.querySelector('.hsrc, .hmeta');
        window.dwShareCard({ label: 'من السنة النبوية', text: t, source: srcEl ? srcEl.textContent : '' });
      };
      host.appendChild(b);
    }
    var dua = document.querySelector('.duatxt');
    if (dua && dua.getAttribute('data-sh') !== '1') {
      dua.setAttribute('data-sh', '1');
      var src = document.querySelector('.duasrc');
      var btn = document.createElement('button');
      btn.className = 'btn ghost sm';
      btn.style.marginTop = '10px';
      btn.textContent = 'اعمل صورة للدعاء';
      btn.onclick = function () {
        window.dwShareCard({ label: 'دعاء', text: dua.textContent || '', source: src ? src.textContent : '' });
      };
      if (src && src.parentNode) src.parentNode.insertBefore(btn, src.nextSibling);
      else dua.parentNode.appendChild(btn);
    }
  }

  var t = null;
  function schedule() {
    if (t) clearTimeout(t);
    t = setTimeout(function () { try { decorate(); hadithBar(); } catch (e) {} }, 350);
  }
  window.addEventListener('hashchange', schedule);
  document.addEventListener('DOMContentLoaded', schedule);
  schedule();
  try {
    var view = document.getElementById('view');
    if (view && window.MutationObserver) {
      new MutationObserver(schedule).observe(view, { childList: true, subtree: true });
    }
  } catch (e) {}
})();
