import re, json

# tiles
p = 'app.js'
s = open(p, encoding='utf-8').read()
anchor = "    tiles.appendChild(tile('#/find'"
new = (
 "    tiles.appendChild(tile('#/reminders', 'التنبيهات', 'M12 22a2.5 2.5 0 0 0 2.5-2.5h-5A2.5 2.5 0 0 0 12 22zm7-6v-5a7 7 0 0 0-5.5-6.8V3a1.5 1.5 0 0 0-3 0v1.2A7 7 0 0 0 5 11v5l-2 2v1h18v-1l-2-2z'));\n"
 "    tiles.appendChild(tile('#/backup', 'نسخة احتياطية', 'M12 3a9 9 0 1 1-9 9h2a7 7 0 1 0 7-7v3L8 4l4-4v3zm-1 7h2v5h3l-4 4-4-4h3V10z'));\n"
)
assert anchor in s
s = s.replace(anchor, new + anchor, 1)
open(p, 'w', encoding='utf-8').write(s)
print('tiles ok')

# index.html
p = 'index.html'
h = open(p, encoding='utf-8').read()
if 'reminders.js' not in h:
    h = h.replace('<script src="theme.js', '<script src="reminders.js?v=20261231c"></script>\n<script src="theme.js', 1)
open(p, 'w', encoding='utf-8').write(h)
print([l for l in h.splitlines() if 'reminders' in l])

# sw
p = 'sw.js'
w = open(p, encoding='utf-8').read()
w = w.replace("var CACHE = 'daawati-v31';", "var CACHE = 'daawati-v32';")
if 'reminders.js' not in w:
    w = w.replace("  './ibadat.js',", "  './ibadat.js',\n  './reminders.js',", 1)
open(p, 'w', encoding='utf-8').write(w)

# search
p = 'data/search.json'
d = json.load(open(p, encoding='utf-8'))
add = [
    ['التنبيهات', 'تنبيهات', 'تنبيه قبل الأذان وتذكير الصيام', 'reminders'],
    ['تنبيه قبل الأذان', 'تنبيهات', 'قبل الصلاة بعشر دقايق', 'reminders'],
    ['نسخة احتياطية', 'نسخة', 'حفظ واسترجاع إعداداتك', 'backup'],
]
have = set(tuple(x) for x in d['p'] if isinstance(x, list))
for a in add:
    if tuple(a) not in have:
        d['p'].append(a)
json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('search', len(d['p']))
