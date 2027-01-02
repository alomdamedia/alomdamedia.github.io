p = 'theme.js'
s = open(p, encoding='utf-8').read()
old = """    var body = opts.text || '';
    var size = body.length > 700 ? 32 : (body.length > 380 ? 38 : (body.length > 180 ? 44 : 50));
    x.font = '400 ' + size + 'px "Geeza Pro","Noto Naskh Arabic",Tahoma,sans-serif';
    var lines = wrap(x, body, W - 200);
    var lh = Math.round(size * 1.85);
    var maxLines = Math.floor((H - y - 320) / lh);
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1] + ' …'; }"""
new = """    var body = opts.text || '';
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
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1] + ' \\u2026'; }"""
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('fit loop added')
