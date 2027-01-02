import re

# --- percent sign: force RTL ordering so ٢٫٥٪ shows as ٢٫٥٪ ---
fixes = {
    'ibadat.js': [
        ('<span class="muted">\u0662\u066b\u0665\u066a</span>', '<span class="muted pct">\u200f\u0662\u066b\u0665\u066a</span>'),
        ('(\u0662\u066b\u0665\u066a)', '(<span class="pct">\u200f\u0662\u066b\u0665\u066a</span>)'),
    ],
    'stats.js': [
        ("ar(pct) + '\u066a'", "'<span class=\"pct\">\\u200f' + ar(pct) + '\u066a</span>'"),
    ],
}
for f, pairs in fixes.items():
    s = open(f, encoding='utf-8').read()
    for a, b in pairs:
        if a in s:
            s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s)

css = "\n.pct{unicode-bidi:isolate;direction:rtl;white-space:nowrap}\n"
p = 'features.css'
c = open(p, encoding='utf-8').read()
if '.pct{' not in c:
    c += css
    open(p, 'w', encoding='utf-8').write(c)
print('percent fixed')
