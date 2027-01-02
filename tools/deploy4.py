import re, subprocess, os, shutil

os.chdir('/workspace/daawati')

p = 'index.html'
s = open(p, encoding='utf-8').read()
# theme applied before paint (no flash)
early = ('<script>try{var t=localStorage.getItem("dw.theme");'
         'if(t==="dark"||(!t&&window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches))'
         'document.documentElement.className+=" dark";}catch(e){}</script>\n')
if 'dw.theme' not in s:
    s = s.replace('<link rel="stylesheet" href="app.css', early + '<link rel="stylesheet" href="app.css', 1)
if 'theme.css' not in s:
    s = s.replace('<link rel="stylesheet" href="features.css', '<link rel="stylesheet" href="theme.css?v=20261229f">\n<link rel="stylesheet" href="features.css', 1)
if 'theme.js' not in s:
    s = s.replace('<script src="features.js', '<script src="theme.js?v=20261229f"></script>\n<script src="features.js', 1)
s = re.sub(r'\?v=20261229[a-z]', '?v=20261229f', s)
open(p, 'w', encoding='utf-8').write(s)

# service worker: cache new files
p = 'sw.js'
w = open(p, encoding='utf-8').read()
w = w.replace("var CACHE = 'daawati-v27';", "var CACHE = 'daawati-v28';")
if "theme.js" not in w:
    w = w.replace("  './features.js',", "  './features.js',\n  './theme.js',", 1)
    w = w.replace("  './features.css',", "  './features.css',\n  './theme.css',", 1)
open(p, 'w', encoding='utf-8').write(w)

print([l for l in s.splitlines() if 'theme' in l])

m = '/tmp/mirrorAD'
shutil.rmtree(m, ignore_errors=True)
os.makedirs(m)
subprocess.check_call('tar --exclude=.git --exclude=.github -cf - . | (cd %s && tar xf -)' % m, shell=True, cwd='/workspace/daawati')
for cmd in (['git', 'init', '-q'], ['git', 'config', 'user.email', 'a@b.c'], ['git', 'config', 'user.name', 'alomdamedia'],
            ['git', 'add', '-A'], ['git', 'commit', '-q', '-m', 'dark mode, hadith font size, share-card image'], ['git', 'branch', '-M', 'main']):
    subprocess.check_call(cmd, cwd=m)
tok = open('/tmp/ghtok_raw.txt').read().strip()
url = 'https://%s@github.com/alomdamedia/alomdamedia.github.io.git' % tok
r = subprocess.run(['git', 'push', '-q', '-f', url, 'main:main', 'main:site'], cwd=m, capture_output=True, text=True, timeout=120)
print('push rc', r.returncode, r.stderr[-200:])
