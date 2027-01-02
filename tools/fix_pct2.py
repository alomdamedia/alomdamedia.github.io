import re, subprocess

# percent: force LTR ordering inside the span so it reads ٢٫٥٪ left-to-right
p = 'features.css'
c = open(p, encoding='utf-8').read()
c = c.replace('.pct{unicode-bidi:isolate;direction:rtl;white-space:nowrap}',
              '.pct{unicode-bidi:isolate;direction:ltr;white-space:nowrap;display:inline-block}')
open(p, 'w', encoding='utf-8').write(c)

for f in ('ibadat.js', 'stats.js'):
    s = open(f, encoding='utf-8').read()
    s = s.replace('\u200f', '')
    open(f, 'w', encoding='utf-8').write(s)

p = 'index.html'
h = open(p, encoding='utf-8').read()
h = re.sub(r'\?v=20261231[a-z]', '?v=20261231e', h)
open(p, 'w', encoding='utf-8').write(h)
print('pct ltr', '.pct{direction:ltr' in c)
r = subprocess.run(['python3', 'tools/push.py', 'percent: ltr ordering'], capture_output=True, text=True, timeout=120)
print(r.stdout[-120:])
