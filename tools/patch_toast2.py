import re, subprocess, os, shutil

os.chdir('/workspace/daawati')

# toast: reserve space so the last tile row is never covered
p = 'app.js'
s = open(p, encoding='utf-8').read()
old = "    toast._t = setTimeout(function () { t.classList.remove('show'); }, 2400);"
new = ("    toast._t = setTimeout(function () { t.classList.remove('show'); document.body.classList.remove('toast-on'); }, 2400);\n"
       "    document.body.classList.add('toast-on');")
if old in s:
    s = s.replace(old, new, 1)
    open(p, 'w', encoding='utf-8').write(s)
    print('toast class hook added')
else:
    print('toast hook pattern not found; will rely on css only')

p = 'app.css'
c = open(p, encoding='utf-8').read()
if 'body.toast-on #view' not in c:
    c += "\n/* التنبيه شريط تحت: نوسّع المحتوى عشان مفيش بلاطة تتغطى */\nbody.toast-on #view{padding-bottom:66px}\n"
    open(p, 'w', encoding='utf-8').write(c)
    print('css padding rule added')

p = 'index.html'
h = open(p, encoding='utf-8').read()
h = re.sub(r'\?v=20261229[a-z]', '?v=20261229m', h)
open(p, 'w', encoding='utf-8').write(h)

m = '/tmp/mirrorPUSH'
shutil.rmtree(m, ignore_errors=True)
os.makedirs(m)
subprocess.check_call('tar --exclude=.git --exclude=.github -cf - . | (cd %s && tar xf -)' % m, shell=True, cwd='/workspace/daawati')
for cmd in (['git', 'init', '-q'], ['git', 'config', 'user.email', 'a@b.c'], ['git', 'config', 'user.name', 'alomdamedia'],
            ['git', 'add', '-A'], ['git', 'commit', '-q', '-m', 'toast: reserve space under content'], ['git', 'branch', '-M', 'main']):
    subprocess.check_call(cmd, cwd=m)
tok = open('/tmp/ghtok_raw.txt').read().strip()
url = 'https://%s@github.com/alomdamedia/alomdamedia.github.io.git' % tok
r = subprocess.run(['git', 'push', '-q', '-f', url, 'main:main', 'main:site'], cwd=m, capture_output=True, text=True, timeout=120)
print('push rc', r.returncode, r.stderr[-200:])
