import re, json, subprocess

# tiles: ختمة + سجل الصلوات
p = 'app.js'
s = open(p, encoding='utf-8').read()
anchor = "    tiles.appendChild(tile('#/find'"
new = (
 "    tiles.appendChild(tile('#/khatma', 'ختمة القرآن', 'M6 3h12a2 2 0 0 1 2 2v16l-8-4-8 4V5a2 2 0 0 1 2-2zm2 4v2h8V7H8zm0 4v2h5v-2H8z'));\n"
 "    tiles.appendChild(tile('#/salahlog', 'سجل الصلوات', 'M7 2v2H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7zm-2 7h14v10H5V9zm2 2v2h2v-2H7zm4 0v2h2v-2h-2zm4 0v2h2v-2h-2zM7 15v2h2v-2H7zm4 0v2h2v-2h-2z'));\n"
)
assert anchor in s
s = s.replace(anchor, new + anchor, 1)
open(p, 'w', encoding='utf-8').write(s)

# index.html
p = 'index.html'
h = open(p, encoding='utf-8').read()
if 'ibadat2.js' not in h:
    h = h.replace('<script src="reminders.js', '<script src="ibadat2.js?v=20261232a"></script>\n<script src="reminders.js', 1)
h = re.sub(r'\?v=20261231[a-z]', '?v=20261232a', h)
open(p, 'w', encoding='utf-8').write(h)
print([l for l in h.splitlines() if 'ibadat2' in l])

# sw
p = 'sw.js'
w = open(p, encoding='utf-8').read()
w = w.replace("var CACHE = 'daawati-v32';", "var CACHE = 'daawati-v33';")
if 'ibadat2.js' not in w:
    w = w.replace("  './reminders.js',", "  './reminders.js',\n  './ibadat2.js',", 1)
open(p, 'w', encoding='utf-8').write(w)

# search
p = 'data/search.json'
d = json.load(open(p, encoding='utf-8'))
add = [
    ['ختمة القرآن', 'ختمة', 'خطة ٣٠ أو ٦٠ يوم بعداد الأجزاء', 'khatma'],
    ['سجل الصلوات', 'صلوات', 'سجّل صلواتك وإحصائية الأسبوع', 'salahlog'],
]
have = set(tuple(x) for x in d['p'] if isinstance(x, list))
for a in add:
    if tuple(a) not in have:
        d['p'].append(a)
json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('search', len(d['p']))
