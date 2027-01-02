import subprocess, os, shutil

os.chdir('/workspace/daawati')
# bump versions
p = 'index.html'
s = open(p, encoding='utf-8').read()
s = s.replace('features.js?v=20261229a', 'features.js?v=20261229b')
s = s.replace('features.css?v=20261229a', 'features.css?v=20261229c')
open(p, 'w', encoding='utf-8').write(s)
print([l for l in s.splitlines() if 'features' in l])

# mirror and push
m = '/tmp/mirrorAA'
shutil.rmtree(m, ignore_errors=True)
os.makedirs(m)
subprocess.check_call('tar --exclude=.git --exclude=.github -cf - . | (cd %s && tar xf -)' % m, shell=True, cwd='/workspace/daawati')
subprocess.check_call(['git', 'init', '-q'], cwd=m)
subprocess.check_call(['git', 'config', 'user.email', 'a@b.c'], cwd=m)
subprocess.check_call(['git', 'config', 'user.name', 'alomdamedia'], cwd=m)
subprocess.check_call(['git', 'add', '-A'], cwd=m)
subprocess.check_call(['git', 'commit', '-q', '-m', 'qibla: drawn kaaba icon, ltr degrees'], cwd=m)
subprocess.check_call(['git', 'branch', '-M', 'main'], cwd=m)
tok = open('/tmp/ghtok_raw.txt').read().strip()
url = 'https://%s@github.com/alomdamedia/alomdamedia.github.io.git' % tok
r = subprocess.run(['git', 'push', '-q', '-f', url, 'main:main', 'main:site'], cwd=m, capture_output=True, text=True, timeout=120)
print('push rc', r.returncode, r.stderr[-300:])
