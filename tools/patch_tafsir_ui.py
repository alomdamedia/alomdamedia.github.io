import re

p = 'quran.js'
s = open(p, encoding='utf-8').read()

# ---------- 1) tafsir cache + loader (module level, before renderSurah) ----------
anchor = "  function renderSurah(n) {"
loader = """  /* ---------- التفسير الميسر ---------- */
  var TAF = {};
  function tafsirFile(n) { return 'data/tafsir/' + ('00' + n).slice(-3) + '.json'; }
  function loadTafsir(n) {
    if (TAF[n]) return Promise.resolve(TAF[n]);
    return D.getJSON(tafsirFile(n)).then(function (j) {
      TAF[n] = (j && j.t) || [];
      return TAF[n];
    }).catch(function () { TAF[n] = []; return []; });
  }

  function renderSurah(n) {"""
assert anchor in s
s = s.replace(anchor, loader, 1)

# ---------- 2) toolbar: add tafsir toggle chip ----------
old_bar = """    fs.appendChild(minus); fs.appendChild(plus);
    bar.appendChild(fs);"""
new_bar = """    fs.appendChild(minus); fs.appendChild(plus);
    bar.appendChild(fs);

    var tchip = el('button', 'chip', 'تفسير');
    tchip.setAttribute('aria-label', 'عرض التفسير');
    if (load('dw.tafsirOn', false)) tchip.classList.add('on');
    bar.appendChild(tchip);"""
assert old_bar in s
s = s.replace(old_bar, new_bar, 1)

# ---------- 3) ayah painting: flow vs tafsir mode ----------
old_loop = """      var box = document.getElementById('ayahBox');
      s.ayahs.forEach(function (a) {
        var span = document.createElement('span');
        span.className = 'ayah-s';
        span.id = 'ay-' + a[0];
        span.innerHTML = esc(a[1]) + ' <span class="mark">' + ar(a[0]) + '</span> ';
        span.onclick = function () {
          playFrom(s, a[0]);
          ayahSheet(s.n, s.name, a[0], a[1]);
        };
        box.appendChild(span);
      });"""
new_loop = """      var box = document.getElementById('ayahBox');
      var tafsirOn = load('dw.tafsirOn', false);

      function paintFlow() {
        box.innerHTML = '';
        box.className = 'ayah';
        s.ayahs.forEach(function (a) {
          var span = document.createElement('span');
          span.className = 'ayah-s';
          span.id = 'ay-' + a[0];
          span.innerHTML = esc(a[1]) + ' <span class="mark">' + ar(a[0]) + '</span> ';
          span.onclick = function () {
            playFrom(s, a[0]);
            ayahSheet(s.n, s.name, a[0], a[1]);
          };
          box.appendChild(span);
        });
      }

      function paintTafsir() {
        box.className = 'ayah tmode';
        box.innerHTML = '<div class="loading">بنجيب التفسير…</div>';
        loadTafsir(n).then(function (t) {
          if (!t.length) { box.innerHTML = '<div class="empty">التفسير مش متاح دلوقتي — افتح النت وجرب تاني.</div>'; return; }
          box.innerHTML = '';
          s.ayahs.forEach(function (a, i) {
            var card = el('div', 'aycard');
            card.id = 'ay-' + a[0];
            card.innerHTML = '<div class="ayspan">' + esc(a[1]) + ' <span class="mark">' + ar(a[0]) + '</span></div>' +
              '<div class="aytaf">' + esc(t[i] || '') + '</div>';
            card.onclick = function () {
              playFrom(s, a[0]);
              ayahSheet(s.n, s.name, a[0], a[1]);
            };
            box.appendChild(card);
          });
        });
      }

      if (tafsirOn) paintTafsir(); else paintFlow();

      tchip.onclick = function () {
        tafsirOn = !tafsirOn;
        save('dw.tafsirOn', tafsirOn);
        tchip.classList.toggle('on', tafsirOn);
        if (tafsirOn) paintTafsir(); else paintFlow();
      };"""
assert old_loop in s
s = s.replace(old_loop, new_loop, 1)

# ---------- 4) ayah sheet shows tafsir ----------
old_sheet = """  function ayahSheet(sn, sname, an, text) {
    D.sheet('<h3>سورة ' + esc(sname) + ' — آية ' + ar(an) + '</h3>' +
      '<p class="ayah" style="font-size:21px">' + esc(text) + '</p>' +"""
new_sheet = """  function ayahSheet(sn, sname, an, text) {
    var t = TAF[sn] ? TAF[sn][an - 1] : '';
    D.sheet('<h3>سورة ' + esc(sname) + ' — آية ' + ar(an) + '</h3>' +
      '<p class="ayah" style="font-size:21px">' + esc(text) + '</p>' +
      '<div class="tafbox" id="tafBox">' + (t ? '<div class="tafhead">التفسير الميسر</div><p class="taftxt">' + esc(t) + '</p>'
        : '<div class="tafhead">التفسير الميسر</div><p class="taftxt muted" id="tafWait">بنجيب التفسير…</p>') + '</div>' +"""
assert old_sheet in s
s = s.replace(old_sheet, new_sheet, 1)

# fill the tafsir asynchronously if it was not loaded yet
old_tail = """      '<div class="acts"><button class="btn ghost sm" onclick="closeSheet()">قفل</button></div>');
  }"""
new_tail = """      '<div class="acts"><button class="btn ghost sm" onclick="closeSheet()">قفل</button></div>');
    if (!t) {
      loadTafsir(sn).then(function (list) {
        var box = document.getElementById('tafBox');
        if (!box) return;
        var txt = list[an - 1];
        box.innerHTML = '<div class="tafhead">التفسير الميسر</div><p class="taftxt">' +
          esc(txt || 'التفسير مش متاح دلوقتي.') + '</p>';
      });
    }
  }"""
assert old_tail in s
s = s.replace(old_tail, new_tail, 1)
open(p, 'w', encoding='utf-8').write(s)
print('quran.js patched for tafsir')
