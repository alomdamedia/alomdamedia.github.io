import re, json, subprocess

# ---------- tiles ----------
p = 'app.js'
s = open(p, encoding='utf-8').read()
anchor = "    tiles.appendChild(tile('#/find'"
new = (
 "    tiles.appendChild(tile('#/zakat', 'حاسبة الزكاة', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm.9 3v1.1c-1.5.2-2.6 1.2-2.6 2.6 0 1.6 1.3 2.2 2.9 2.6 1.2.3 1.6.6 1.6 1.1 0 .6-.6 1-1.6 1-1.1 0-1.9-.5-2.4-1.1l-1.2 1.5c.7.8 1.8 1.3 3.3 1.4V20h1.6v-1.1c1.6-.2 2.7-1.3 2.7-2.7 0-1.6-1.2-2.3-3-2.7-1.1-.3-1.5-.5-1.5-1 0-.5.5-.9 1.4-.9.9 0 1.6.3 2.1.9l1.2-1.4c-.7-.7-1.6-1.1-2.9-1.3V7h-1.6z'));\n"
 "    tiles.appendChild(tile('#/names', 'أسماء الله', 'M12 3a3 3 0 0 1 3 3 3 3 0 0 1-1.4 2.5A5.5 5.5 0 0 1 17.5 14v1H6.5v-1a5.5 5.5 0 0 1 3.9-5.5A3 3 0 0 1 9 6a3 3 0 0 1 3-3zm0 11.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM4 18h16v2H4v-2z'));\n"
)
assert anchor in s
s = s.replace(anchor, new + anchor, 1)
open(p, 'w', encoding='utf-8').write(s)
print('tiles added')

# ---------- index.html: load data/names.js + ibadat.js ----------
p = 'index.html'
h = open(p, encoding='utf-8').read()
if 'ibadat.js' not in h:
    h = h.replace('<script src="theme.js', '<script src="data/names.js?v=20261231a"></script>\n<script src="ibadat.js?v=20261231a"></script>\n<script src="theme.js', 1)
open(p, 'w', encoding='utf-8').write(h)
print('scripts:', [l for l in h.splitlines() if 'ibadat' in l or 'names.js' in l])

# ---------- sw cache ----------
p = 'sw.js'
w = open(p, encoding='utf-8').read()
w = w.replace("var CACHE = 'daawati-v30';", "var CACHE = 'daawati-v31';")
if 'ibadat.js' not in w:
    w = w.replace("  './theme.js',", "  './theme.js',\n  './ibadat.js',\n  './data/names.js',", 1)
open(p, 'w', encoding='utf-8').write(w)

# ---------- search entries ----------
p = 'data/search.json'
d = json.load(open(p, encoding='utf-8'))
add = [
    ['حاسبة الزكاة', 'زكاة', 'احسب زكاة مالك', 'zakat'],
    ['زكاة المال', 'زكاة', '٢٫٥٪ والنصاب', 'zakat'],
    ['أسماء الله الحسنى', 'أسماء الله', '٩٩ اسم بمعانيها', 'names'],
]
have = set(tuple(x) for x in d['p'] if isinstance(x, list))
for a in add:
    if tuple(a) not in have:
        d['p'].append(a)
json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('search p', len(d['p']))
