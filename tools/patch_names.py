p = 'ibadat.js'
s = open(p, encoding='utf-8').read()

# 1) add a normaliser for Arabic search (ignore tashkeel and alef/ya/ta variants)
anchor = "  /* ================= أسماء الله الحسنى ================= */"
norm = """  /* ================= أسماء الله الحسنى ================= */
  function norm(t) {
    return String(t || '')
      .replace(/[\\u064B-\\u0652\\u0670\\u0640]/g, '')
      .replace(/[\\u0623\\u0625\\u0622]/g, '\\u0627')
      .replace(/\\u0649/g, '\\u064A')
      .replace(/\\u0629/g, '\\u0647')
      .trim();
  }
"""
assert anchor in s
s = s.replace(anchor, norm, 1)

# 2) use it in the filter
old = """    function draw(q) {
      q = (q || '').trim();
      box.innerHTML = '';
      all.forEach(function (n, i) {
        if (q && n[0].indexOf(q) < 0 && n[1].indexOf(q) < 0) return;"""
new = """    function draw(q) {
      q = norm(q);
      box.innerHTML = '';
      all.forEach(function (n, i) {
        if (q && norm(n[0]).indexOf(q) < 0 && norm(n[1]).indexOf(q) < 0) return;"""
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('names search normalised')
