import subprocess, os, shutil, sys

SRC = '/workspace/daawati'
M = '/workspace/mirror-git'
os.chdir(SRC)

tokp = '/workspace/.secrets/github_daawati_pages'
if not os.path.exists(tokp):
    tokp = '/tmp/ghtok_raw.txt'
tok = open(tokp).read().strip()

# حماية: نرفض نرفع لو فيه نص شبه توكن في أي ملف
_hit = subprocess.run(['grep', '-rlE', '--exclude=push.py', 'ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}', SRC],
                      capture_output=True, text=True).stdout.strip()
if _hit:
    raise SystemExit('REFUSING to push: token-like string found in: ' + _hit[:300])

url = 'https://%s@github.com/alomdamedia/alomdamedia.github.io.git' % tok
msg = sys.argv[1] if len(sys.argv) > 1 else 'update'

fresh = not os.path.isdir(os.path.join(M, '.git'))
if fresh:
    shutil.rmtree(M, ignore_errors=True)
    os.makedirs(M)

# نظّف الملفات القديمة (ما عدا .git) وانسخ الحالي
if not fresh:
    for name in os.listdir(M):
        if name == '.git':
            continue
        p = os.path.join(M, name)
        shutil.rmtree(p, ignore_errors=True) if os.path.isdir(p) else os.remove(p)

subprocess.check_call('tar --exclude=.git --exclude=.github -cf - . | (cd %s && tar xf -)' % M, shell=True, cwd=SRC)

if fresh:
    for cmd in (['git', 'init', '-q'],
                ['git', 'config', 'user.email', 'a@b.c'],
                ['git', 'config', 'user.name', 'alomdamedia'],
                ['git', 'branch', '-M', 'main']):
        subprocess.check_call(cmd, cwd=M)

subprocess.check_call(['git', 'add', '-A'], cwd=M)
r0 = subprocess.run(['git', 'commit', '-q', '-m', msg], cwd=M, capture_output=True, text=True)
if r0.returncode != 0:
    subprocess.run(['git', 'commit', '-q', '--allow-empty', '-m', msg], cwd=M, capture_output=True, text=True)

r = subprocess.run(['git', 'push', '-q', '-f', url, 'main:main', 'main:site'],
                   cwd=M, capture_output=True, text=True, timeout=600)
print('push rc', r.returncode, r.stderr[-300:])
