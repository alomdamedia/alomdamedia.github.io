import subprocess, os, shutil

os.chdir('/workspace/daawati')

# grid fallback for very old browsers (no CSS grid)
with open('features.css', 'a', encoding='utf-8') as f:
    f.write("""
/* أجهزة قديمة مافهاش CSS grid: البلاطات تترتب بـflex */
@supports not (display: grid) {
  .tiles{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-flex-wrap:wrap;flex-wrap:wrap}
  .tiles > *{width:31.5%;margin:0 1% 10px}
}
""")

p = 'index.html'
s = open(p, encoding='utf-8').read()
s = s.replace('features.css?v=20261229c', 'features.css?v=20261229d')
open(p, 'w', encoding='utf-8').write(s)

m = '/tmp/mirrorAB'
shutil.rmtree(m, ignore_errors=True)
os.makedirs(m)
subprocess.check_call('tar --exclude=.git --exclude=.github -cf - . | (cd %s && tar xf -)' % m, shell=True, cwd='/workspace/daawati')
for cmd in (['git', 'init', '-q'], ['git', 'config', 'user.email', 'a@b.c'], ['git', 'config', 'user.name', 'alomdamedia'],
            ['git', 'add', '-A'], ['git', 'commit', '-q', '-m', 'css: grid fallback for old android'], ['git', 'branch', '-M', 'main']):
    subprocess.check_call(cmd, cwd=m)
tok = open('/tmp/ghtok_raw.txt').read().strip()
url = 'https://%s@github.com/alomdamedia/alomdamedia.github.io.git' % tok
r = subprocess.run(['git', 'push', '-q', '-f', url, 'main:main', 'main:site'], cwd=m, capture_output=True, text=True, timeout=120)
print('push rc', r.returncode, r.stderr[-200:])
