import re, subprocess

p = 'tv.js'
s = open(p, encoding='utf-8').read()
line = "    video.setAttribute('poster', 'icons/icon-512.png');\n"
if line in s:
    s = s.replace(line, '')
    open(p, 'w', encoding='utf-8').write(s)
print('poster removed:', 'poster' not in s)

p = 'index.html'
h = open(p, encoding='utf-8').read()
h = re.sub(r'\?v=20261230[a-z]', '?v=20261230b', h)
open(p, 'w', encoding='utf-8').write(h)
print('versions', sorted(set(re.findall(r'\?v=\d+[a-z]', h))))

r = subprocess.run(['python3', 'tools/push.py', 'tv: no poster image'], capture_output=True, text=True, timeout=120)
print(r.stdout[-200:], r.stderr[-200:])
