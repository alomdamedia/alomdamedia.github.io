import re, subprocess, os, shutil

os.chdir('/workspace/daawati')
p = 'index.html'
s = open(p, encoding='utf-8').read()
s = re.sub(r'\?v=20261229[a-z]', '?v=20261229e', s)
open(p, 'w', encoding='utf-8').write(s)
print(sorted(set(re.findall(r'\?v=\d+[a-z]', s))))

m = '/tmp/mirrorAC'
shutil.rmtree(m, ignore_errors=True)
os.makedirs(m)
subprocess.check_call('tar --exclude=.git --exclude=.github -cf - . | (cd %s && tar xf -)' % m, shell=True, cwd='/workspace/daawati')
for cmd in (['git', 'init', '-q'], ['git', 'config', 'user.email', 'a@b.c'], ['git', 'config', 'user.name', 'alomdamedia'],
            ['git', 'add', '-A'], ['git', 'commit', '-q', '-m', 'ui: no emoji anywhere (tofu on old devices)'], ['git', 'branch', '-M', 'main']):
    subprocess.check_call(cmd, cwd=m)
tok = open('/tmp/ghtok_raw.txt').read().strip()
url = 'https://%s@github.com/alomdamedia/alomdamedia.github.io.git' % tok
r = subprocess.run(['git', 'push', '-q', '-f', url, 'main:main', 'main:site'], cwd=m, capture_output=True, text=True, timeout=120)
print('push rc', r.returncode, r.stderr[-200:])
