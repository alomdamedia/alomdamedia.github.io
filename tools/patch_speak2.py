import re

# ---------- 1) tafsir: listen buttons ----------
p = 'quran.js'
s = open(p, encoding='utf-8').read()

# a) in the ayah sheet: a button to hear the tafsir
old_acts = """      '<button class="btn primary sm" onclick="__dwQuranPlay(' + sn + ',' + an + ')">▶ اسمع الآية</button>' +"""
new_acts = """      '<button class="btn primary sm" onclick="__dwQuranPlay(' + sn + ',' + an + ')">▶ اسمع الآية</button>' +
      '<button class="btn ghost sm" id="tafSpeak">🔊 اسمع التفسير</button>' +"""
assert old_acts in s
s = s.replace(old_acts, new_acts, 1)

# bind it after the sheet is created
old_bind = """    if (!t) {
      loadTafsir(sn).then(function (list) {"""
new_bind = """    var tsBtn = document.getElementById('tafSpeak');
    if (tsBtn) tsBtn.onclick = function () {
      var box0 = document.getElementById('tafBox');
      var txt0 = box0 ? (box0.querySelector('.taftxt') || {}).textContent : '';
      if (txt0 && window.dwSpeak) window.dwSpeak(txt0);
    };
    if (!t) {
      loadTafsir(sn).then(function (list) {"""
assert old_bind in s
s = s.replace(old_bind, new_bind, 1)

# b) in tafsir mode cards: speak the tafsir
old_card = """            card.innerHTML = '<div class="ayspan">' + esc(a[1]) + ' <span class="mark">' + ar(a[0]) + '</span></div>' +
              '<div class="aytaf">' + esc(t[i] || '') + '</div>';"""
new_card = """            card.innerHTML = '<div class="ayspan">' + esc(a[1]) + ' <span class="mark">' + ar(a[0]) + '</span></div>' +
              '<div class="aytaf">' + esc(t[i] || '') + '</div>' +
              '<div class="tafacts"><button class="btn ghost sm tafspk">🔊 اسمع التفسير</button>' +
              '<button class="btn ghost sm ayplay">▶ اسمع الآية</button></div>';"""
assert old_card in s
s = s.replace(old_card, new_card, 1)

old_click = """            card.onclick = function () {
              playFrom(s, a[0]);
              ayahSheet(s.n, s.name, a[0], a[1]);
            };
            box.appendChild(card);"""
new_click = """            card.onclick = function () {
              playFrom(s, a[0]);
              ayahSheet(s.n, s.name, a[0], a[1]);
            };
            var sp = card.querySelector('.tafspk');
            if (sp) sp.onclick = function (e) { e.stopPropagation(); if (window.dwSpeak) window.dwSpeak(t[i] || ''); };
            var ap = card.querySelector('.ayplay');
            if (ap) ap.onclick = function (e) { e.stopPropagation(); playFrom(s, a[0]); };
            box.appendChild(card);"""
assert old_click in s
s = s.replace(old_click, new_click, 1)
open(p, 'w', encoding='utf-8').write(s)
print('tafsir speak added')

# ---------- 2) desktop install steps ----------
p = 'install.js'
t = open(p, encoding='utf-8').read()
old_desk = """    return '<ol class="steps">' +
      '<li>افتح اللينك من متصفح على الموبايل (سفاري أو كروم).</li>' +
      '<li>من قايمة المتصفح اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li>' +
      '</ol>';"""
new_desk = """    return '<ol class="steps">' +
      '<li>على الكمبيوتر: من كروم أو إيدج دوس على أيقونة <b>التثبيت</b> اللي في شريط العنوان (شكل شاشة صغيرة بـ↓) أو من قايمة ⋮ اختار <b>«تثبيت ' + APP_NAME + '»</b>.</li>' +
      '<li>هيتفتح كنافذة مستقلة بأيقونته، وتلاقيه في قايمة البرامج.</li>' +
      '<li>على الموبايل: افتح اللينك من سفاري (آيفون) أو كروم (أندرويد) وامشي على خطوات الإضافة للشاشة الرئيسية.</li>' +
      '</ol>' +
      '<p class="im-note">على الآيفون التثبيت من سفاري بس. على أندرويد من كروم أو أي متصفح بيدعم التثبيت.</p>';"""
assert old_desk in t
t = t.replace(old_desk, new_desk, 1)
open(p, 'w', encoding='utf-8').write(t)
print('desktop steps added')

# ---------- 3) css for the tafsir action row ----------
p = 'features.css'
c = open(p, encoding='utf-8').read()
if '.tafacts' not in c:
    c += "\n.tafacts{display:-webkit-box;display:-webkit-flex;display:flex;gap:8px;margin-top:8px}\n"
    open(p, 'w', encoding='utf-8').write(c)
print('css ok')
