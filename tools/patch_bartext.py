import re, subprocess

p = 'install.js'
s = open(p, encoding='utf-8').read()
old = """      '<span>التثبيت مش بيشتغل هنا. دوس <b>⋯</b> فوق ← <b>افتح في ' + (IS_IOS ? 'Safari' : 'Chrome') + '</b></span></div>' +"""
new = """      '<span>التثبيت مش بيشتغل هنا — افتحه في ' + (IS_IOS ? 'Safari' : 'Chrome') + '</span></div>' +"""
assert old in s, 'bar text pattern not found'
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('bar text shortened')

p = 'index.html'
h = open(p, encoding='utf-8').read()
h = re.sub(r'\?v=20261233[a-z]', '?v=20261233c', h)
open(p, 'w', encoding='utf-8').write(h)

r = subprocess.run(['python3', 'tools/push.py', 'in-app bar: shorter text'], capture_output=True, text=True, timeout=120)
print(r.stdout[-100:])
