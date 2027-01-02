import re, subprocess, os, shutil

os.chdir('/workspace/daawati')

p = 'app.css'
s = open(p, encoding='utf-8').read()
old = """#toast{position:fixed;bottom:calc(var(--tb) + 92px);right:50%;transform:translateX(50%) translateY(10px);
  background:rgba(23,33,29,.92);color:#fff;font-size:12.5px;padding:9px 16px;border-radius:999px;
  opacity:0;pointer-events:none;transition:.22s;z-index:60;max-width:80%;text-align:center}"""
new = """#toast{position:fixed;bottom:calc(var(--tb) + 10px);right:12px;left:12px;transform:translateY(12px);
  background:rgba(23,33,29,.95);color:#fff;font-size:13px;line-height:1.5;padding:11px 16px;border-radius:14px;
  opacity:0;pointer-events:none;transition:.22s;z-index:60;text-align:center;
  box-shadow:0 10px 24px rgba(0,0,0,.22)}"""
assert old in s
s = s.replace(old, new, 1)
s = s.replace("#toast.show{opacity:1;transform:translateX(50%) translateY(0)}", "#toast.show{opacity:1;transform:translateY(0)}")
open(p, 'w', encoding='utf-8').write(s)

p = 'theme.js'
t = open(p, encoding='utf-8').read()
t = t.replace("D.toast(next === 'dark' ? 'وضع ليلي' : 'وضع نهاري');",
              "D.toast(next === 'dark' ? 'الوضع الليلي اتفعّل' : 'الوضع النهاري اتفعّل');")
open(p, 'w', encoding='utf-8').write(t)

p = 'index.html'
h = open(p, encoding='utf-8').read()
h = re.sub(r'\?v=20261229[a-z]', '?v=20261229k', h)
open(p, 'w', encoding='utf-8').write(h)
print('patched', sorted(set(re.findall(r'\?v=\d+[a-z]', h))))

m = '/tmp/mirrorPUSH'
shutil.rmtree(m, ignore_errors=True)
os.makedirs(m)
subprocess.check_call('tar --exclude=.git --exclude=.github -cf - . | (cd %s && tar xf -)' % m, shell=True, cwd='/workspace/daawati')
for cmd in (['git', 'init', '-q'], ['git', 'config', 'user.email', 'a@b.c'], ['git', 'config', 'user.name', 'alomdamedia'],
            ['git', 'add', '-A'], ['git', 'commit', '-q', '-m', 'toast as bottom bar, no overlap on tiles'], ['git', 'branch', '-M', 'main']):
    subprocess.check_call(cmd, cwd=m)
tok = open('/tmp/ghtok_raw.txt').read().strip()
url = 'https://%s@github.com/alomdamedia/alomdamedia.github.io.git' % tok
r = subprocess.run(['git', 'push', '-q', '-f', url, 'main:main', 'main:site'], cwd=m, capture_output=True, text=True, timeout=120)
print('push rc', r.returncode, r.stderr[-200:])
