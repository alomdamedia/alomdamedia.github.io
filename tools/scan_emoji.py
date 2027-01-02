import glob, re, unicodedata

files = ['index.html', 'app.css', 'features.css'] + sorted(glob.glob('*.js')) + sorted(glob.glob('data/*.json')) + sorted(glob.glob('lite/*.html'))
emoji_re = re.compile('[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u2190-\u21FF\u2700-\u27bf]')
hits = {}
for f in files:
    try:
        s = open(f, encoding='utf-8').read()
    except Exception:
        continue
    for m in emoji_re.finditer(s):
        ch = m.group(0)
        if ch in ('\u2190', '\u2192', '\u2190', '\u2039', '\u203a'):
            continue
        line = s[:m.start()].count('\n') + 1
        hits.setdefault((f, ch), []).append(line)
for (f, ch), lines in sorted(hits.items()):
    try:
        name = unicodedata.name(ch)
    except ValueError:
        name = '?'
    print('%-22s U+%04X %-32s lines %s' % (f, ord(ch), name[:32], lines[:6]))
print('total distinct', len(hits))
