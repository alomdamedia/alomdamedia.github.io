import re

# ---------- 1) quran search results: tap -> sheet with tafsir ----------
p = 'quran.js'
s = open(p, encoding='utf-8').read()
old = """            html += '<p class="ayah" style="font-size:19px;margin-bottom:10px">' + esc(ay[1]) +
              ' <span class="mark">' + ar(an) + '</span></p>';"""
new = """            html += '<p class="ayah ares" data-sn="' + sn + '" data-an="' + an + '" style="font-size:19px;margin-bottom:10px">' + esc(ay[1]) +
              ' <span class="mark">' + ar(an) + '</span></p>';"""
assert old in s
s = s.replace(old, new, 1)

old2 = """          card.innerHTML = html;
          box.appendChild(card);"""
new2 = """          card.innerHTML = html;
          Array.prototype.forEach.call(card.querySelectorAll('.ares'), function (p2) {
            p2.onclick = function () {
              var sn2 = parseInt(p2.getAttribute('data-sn'), 10);
              var an2 = parseInt(p2.getAttribute('data-an'), 10);
              var ay2 = (loaded[sn2] && loaded[sn2].ayahs || []).filter(function (a) { return a[0] === an2; })[0];
              ayahSheet(sn2, names[sn2] || '', an2, ay2 ? ay2[1] : p2.textContent);
            };
          });
          box.appendChild(card);"""
assert old2 in s
s = s.replace(old2, new2, 1)
open(p, 'w', encoding='utf-8').write(s)
print('search results clickable')

# ---------- 2) adhkar: search inside the dhikr text too ----------
p = 'more.js'
m = open(p, encoding='utf-8').read()
old3 = """      function draw(q) {
        rows.innerHTML = '';
        chs.filter(function (c) { return !q || c.title.indexOf(q) !== -1; }).forEach(function (c) {"""
new3 = """      function nz(t) {
        return String(t || '').replace(/[\\u064B-\\u0652\\u0670\\u0640]/g, '')
          .replace(/[\\u0623\\u0625\\u0622]/g, '\\u0627').replace(/\\u0649/g, '\\u064A').replace(/\\u0629/g, '\\u0647');
      }
      function draw(q) {
        rows.innerHTML = '';
        var qq = nz(q || '');
        var list = chs.filter(function (c) {
          if (!qq) return true;
          if (nz(c.title).indexOf(qq) !== -1) return true;
          var items = c.items || [];
          for (var i = 0; i < items.length; i++) {
            var it = items[i];
            var txt = typeof it === 'string' ? it : (it.t || it.text || it.z || '');
            if (nz(txt).indexOf(qq) !== -1) return true;
          }
          return false;
        });
        if (!list.length) { rows.innerHTML = '<div class="empty">مفيش ذكر فيه «' + esc(q) + '»</div>'; return; }
        list.forEach(function (c) {"""
assert old3 in m
m = m.replace(old3, new3, 1)
open(p, 'w', encoding='utf-8').write(m)
print('adhkar search widened')
