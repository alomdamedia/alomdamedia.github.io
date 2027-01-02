import json, re, glob

# ---------- 1) UI code: drop emoji-presentation characters ----------
repl = {
    'app.js': [
        ("'\u0631\u0628\u0646\u0627 \u064a\u062a\u0642\u0628\u0644 \U0001F932'", "'\u0631\u0628\u0646\u0627 \u064a\u062a\u0642\u0628\u0644'"),
        ("\U0001F4A1", ""),
        ("\u2B06\uFE0F", "\u2191"),
    ],
    'more.js': [
        ("\u2B06\uFE0F", "\u2191"),
        ("\u2600\uFE0F", ""),
        ("\u2600", ""),
    ],
    'features.js': [
        ("'\u0631\u0628\u0646\u0627 \u064a\u062a\u0642\u0628\u0644 \U0001F932'", "'\u0631\u0628\u0646\u0627 \u064a\u062a\u0642\u0628\u0644'"),
        ("'\u0648\u0642\u062a \u0623\u0630\u0643\u0627\u0631 \u0627\u0644\u0635\u0628\u0627\u062d \U0001F324\uFE0F'", "'\u0648\u0642\u062a \u0623\u0630\u0643\u0627\u0631 \u0627\u0644\u0635\u0628\u0627\u062d'"),
        ("'\u0648\u0642\u062a \u0623\u0630\u0643\u0627\u0631 \u0627\u0644\u0645\u0633\u0627\u0621 \U0001F319'", "'\u0648\u0642\u062a \u0623\u0630\u0643\u0627\u0631 \u0627\u0644\u0645\u0633\u0627\u0621'"),
        ("\u26A0\uFE0F ", ""),
        ("\u26A0\uFE0F", ""),
    ],
    'radio.js': [("\u26A0\uFE0F ", ""), ("\u26A0\uFE0F", "")],
    'tv.js': [("\u26A0\uFE0F ", ""), ("\u26A0\uFE0F", "")],
    'health.js': [("\u26A0\uFE0F ", ""), ("\u26A0\uFE0F", "")],
    'notify.js': [("\U0001F932", "")],
}
for f, pairs in repl.items():
    s = open(f, encoding='utf-8').read()
    for a, b in pairs:
        s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s)

# ---------- 2) fiqh icons: emoji -> first letter badge ----------
d = json.load(open('data/fiqh.json', encoding='utf-8'))
for t in d:
    title = (t.get('title') or '').strip()
    if title.startswith('\u0627\u0644') and len(title) > 3:
        title = title[2:]
    t['icon'] = title[:1] if title else '\u25C6'
json.dump(d, open('data/fiqh.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# ---------- 3) strip unused emoji fields in health/remedy ----------
for f, key, namekey in (('data/health.json', 'emoji', 'name'), ('data/remedy.json', 'emoji', 'title')):
    d = json.load(open(f, encoding='utf-8'))
    for c in d.get('cats', []):
        for it in c.get('items', []):
            if key in it:
                it[key] = ''
    json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

print('patched')

# ---------- 4) verify: any emoji left in code? ----------
emoji_re = re.compile('[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\uFE0F]')
left = {}
for f in glob.glob('*.js') + ['index.html', 'lite/index.html']:
    s = open(f, encoding='utf-8').read()
    for m in emoji_re.finditer(s):
        left.setdefault(f, set()).add(hex(ord(m.group(0))))
print('emoji left in code:', left)
