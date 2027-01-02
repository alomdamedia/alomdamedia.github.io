p = 'ibadat2.js'
s = open(p, encoding='utf-8').read()

old = """  function renderKhatma() {
    var k = khatma();"""
new = """  var SURAH_NAMES = [];

  function renderKhatma() {
    var k = khatma();"""
assert old in s
s = s.replace(old, new, 1)

# show surah name when available
old_row = """          '<span class="js">سورة ' + ar(j[0]) + ' · آية ' + ar(j[1]) + '</span></span>' +"""
new_row = """          '<span class="js">' + (SURAH_NAMES[j[0] - 1] ? 'سورة ' + esc(SURAH_NAMES[j[0] - 1]) : 'سورة ' + ar(j[0])) + ' · آية ' + ar(j[1]) + '</span></span>' +"""
assert old_row in s
s = s.replace(old_row, new_row, 1)

# load names once, then paint
old_tail = """    document.getElementById('kPlan').onclick = function (e) {"""
new_tail = """    D.getJSON('data/quran/surahs.json').then(function (list) {
      var arr = Array.isArray(list) ? list : (list.surahs || list.data || []);
      SURAH_NAMES = arr.map(function (x) { return x.name || x.t || ''; });
      paint();
    }).catch(function () {});

    document.getElementById('kPlan').onclick = function (e) {"""
assert old_tail in s
s = s.replace(old_tail, new_tail, 1)
open(p, 'w', encoding='utf-8').write(s)
print('khatma shows surah names')
