import re

p = 'ibadat2.js'
s = open(p, encoding='utf-8').read()

# ---- qada storage helpers ----
anchor = "  function log() { return load(SKEY, {}); }"
add = """  function log() { return load(SKEY, {}); }

  /* قضاء الفوائت */
  var QKEY = 'dw.qada';
  function qada() { var q = load(QKEY, null); if (!q) { q = { owed: 0, done: 0 }; save(QKEY, q); } return q; }
  function bumpQada(dOwed, dDone) {
    var q = qada();
    q.owed = Math.max(0, (q.owed || 0) + (dOwed || 0));
    q.done = Math.max(0, (q.done || 0) + (dDone || 0));
    save(QKEY, q);
    return q;
  }
"""
assert anchor in s
s = s.replace(anchor, add, 1)

# ---- track missed prayers in the log ----
old_set = """          var p = b.getAttribute('data-p'), s = b.getAttribute('data-s');
          if (L2[t][p] === s) delete L2[t][p]; else L2[t][p] = s;
          save(SKEY, L2);
          paintToday(); paintWeek();"""
new_set = """          var p = b.getAttribute('data-p'), s = b.getAttribute('data-s');
          var before = L2[t][p] || '';
          if (before === s) delete L2[t][p]; else L2[t][p] = s;
          save(SKEY, L2);
          // فاتت: تتحول لفائتة في القضاء | رجعت عنها: تتشال
          if (s === 'late' && before !== 'late') bumpQada(1, 0);
          if (before === 'late' && s !== 'late') bumpQada(-1, 0);
          paintToday(); paintWeek(); paintQada();"""
assert old_set in s
s = s.replace(old_set, new_set, 1)

# ---- qada card in the page markup ----
old_html = """      '<div class="card scard" id="weekCard"></div>' +"""
new_html = """      '<div class="card scard" id="qadaCard"></div>' +
      '<div class="card scard" id="weekCard"></div>' +"""
assert old_html in s
s = s.replace(old_html, new_html, 1)

# ---- paint + bind ----
old_bind = """    paintToday();
    paintWeek();
  }"""
new_bind = """    function paintQada() {
      var q = qada();
      var card = document.getElementById('qadaCard');
      if (!card) return;
      card.innerHTML = '<div class="klab">قضاء الفوائت</div>' +
        '<div class="zline"><span>فاضل عليك</span><b>' + ar(q.owed) + ' صلاة</b></div>' +
        '<div class="zline"><span>قضيت لحد دلوقتي</span><b>' + ar(q.done) + '</b></div>' +
        '<div class="acts" style="display:flex;gap:8px;margin-top:10px">' +
        '<button class="btn primary sm" id="qDone"' + (q.owed ? '' : ' disabled style="opacity:.5"') + '>قضيت واحدة</button>' +
        '<button class="btn ghost sm" id="qAdd">زيد فائتة</button>' +
        '<button class="btn ghost sm" id="qReset">تصفير</button>' +
        '</div>' +
        '<div class="rmsg">كل صلاة بتعلمها «فاتت» في السجل بتتضاف هنا لوحدها.</div>';
      var d = document.getElementById('qDone');
      if (d) d.onclick = function () { var q2 = qada(); if (!q2.owed) return; bumpQada(-1, 1); paintQada(); };
      var a = document.getElementById('qAdd');
      if (a) a.onclick = function () { bumpQada(1, 0); paintQada(); };
      var r = document.getElementById('qReset');
      if (r) r.onclick = function () { save(QKEY, { owed: 0, done: 0 }); paintQada(); };
    }

    paintToday();
    paintQada();
    paintWeek();
  }"""
assert old_bind in s
s = s.replace(old_bind, new_bind, 1)
open(p, 'w', encoding='utf-8').write(s)
print('qada added')
