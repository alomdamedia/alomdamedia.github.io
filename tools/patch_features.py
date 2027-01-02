import json, re

# 1) tiles + css link + scripts in index.html
p = 'index.html'
s = open(p, encoding='utf-8').read()
s = s.replace('<link rel="stylesheet" href="app.css?v=20261229a">',
              '<link rel="stylesheet" href="app.css?v=20261229a">\n<link rel="stylesheet" href="features.css?v=20261229a">', 1)
s = s.replace('<script src="tv.js?v=20261229c"></script>',
              '<script src="tv.js?v=20261229c"></script>\n<script src="features.js?v=20261229a"></script>', 1)
open(p, 'w', encoding='utf-8').write(s)

# 2) home tiles
p = 'app.js'
s = open(p, encoding='utf-8').read()
anchor = "    tiles.appendChild(tile('#/find'"
new = (
 "    tiles.appendChild(tile('#/qibla', 'القبلة', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm4.2 3.8-5.5 2.6-2.6 5.5 5.5-2.6 2.6-5.5zM12 11a1 1 0 1 1 0 2 1 1 0 0 1 0-2z'));\n"
 "    tiles.appendChild(tile('#/ward', 'ورد القرآن', 'M5 4h6a3 3 0 0 1 3 3v13a4 4 0 0 0-3-1.5H5V4zm14 0h-3a3 3 0 0 0-2 .8V20a4 4 0 0 1 3-1.5h2V4z'));\n"
 "    tiles.appendChild(tile('#/tasbih', 'تسبيح', 'M12 3a3 3 0 0 1 3 3c0 1.2-.7 2.2-1.7 2.7 2.9.9 5 3.6 5 6.8 0 3.9-3.1 7-7 7s-7-3.1-7-7c0-3.2 2.1-5.9 5-6.8A3 3 0 0 1 9 6a3 3 0 0 1 3-3zm0 8a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z'));\n"
)
assert anchor in s
s = s.replace(anchor, new + anchor, 1)
open(p, 'w', encoding='utf-8').write(s)

# 3) search entries
sp = 'data/search.json'
d = json.load(open(sp, encoding='utf-8'))
add = [
    ['القبلة', 'القبلة', 'اتجاه الكعبة من مكانك', 'qibla'],
    ['اتجاه القبلة', 'القبلة', 'بوصلة الكعبة', 'qibla'],
    ['ورد القرآن', 'ورد', 'سورة النهاردة وعدّاد الأيام', 'ward'],
    ['تسبيح', 'تسبيح', 'عدّاد التسبيح والأذكار', 'tasbih'],
    ['عدّاد', 'تسبيح', 'سبحان الله والحمد لله', 'tasbih'],
]
have = set(tuple(e) for e in d['p'] if isinstance(e, list))
for a in add:
    if tuple(a) not in have:
        d['p'].append(a)
json.dump(d, open(sp, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

# 4) search.js route map
p = 'search.js'
s = open(p, encoding='utf-8').read()
old_href = "    if (e.ty === 'p') return e.kind === 'remedy' ? '#/remedy' : (e.kind === 'dreams' ? '#/dreams' : (e.kind === 'radio' ? '#/radio' : (e.kind === 'tv' ? '#/tv' : '#/health')));"
new_href = ("    if (e.ty === 'p') {\n"
            "      var M = { remedy: '#/remedy', dreams: '#/dreams', radio: '#/radio', tv: '#/tv',\n"
            "                qibla: '#/qibla', ward: '#/ward', tasbih: '#/tasbih' };\n"
            "      return M[e.kind] || '#/health';\n"
            "    }")
assert old_href in s
s = s.replace(old_href, new_href, 1)
old_lab = "    if (e.ty === 'p') return (e.kind === 'remedy' ? 'العلاج الطبيعي · ' : (e.kind === 'dreams' ? 'تفسير الأحلام · ' : (e.kind === 'radio' ? 'راديو · ' : (e.kind === 'tv' ? 'تلفزيون · ' : 'الصحة العامة · ')))) + e.cat;"
new_lab = ("    if (e.ty === 'p') {\n"
           "      var L = { remedy: 'العلاج الطبيعي · ', dreams: 'تفسير الأحلام · ', radio: 'راديو · ', tv: 'تلفزيون · ',\n"
           "                qibla: 'القبلة · ', ward: 'ورد القرآن · ', tasbih: 'تسبيح · ' };\n"
           "      return (L[e.kind] || 'الصحة العامة · ') + e.cat;\n"
           "    }")
assert old_lab in s
s = s.replace(old_lab, new_lab, 1)
open(p, 'w', encoding='utf-8').write(s)

# 5) sw.js
p = 'sw.js'
s = open(p, encoding='utf-8').read()
s = s.replace("var CACHE = 'daawati-v26';", "var CACHE = 'daawati-v27';")
s = s.replace("  './app.css',", "  './app.css',\n  './features.css',", 1)
s = s.replace("  './tv.js',", "  './tv.js',\n  './features.js',", 1)
open(p, 'w', encoding='utf-8').write(s)
print('patched all')
