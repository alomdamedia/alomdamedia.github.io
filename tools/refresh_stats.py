#!/usr/bin/env python3
"""يقرأ أرقام Abacus ويكتب stats.json على الموقع. يُشغَّل دوريًا."""
import json, os, subprocess, sys, time, urllib.request, datetime

NS = 'daawati-alomda'
ROOT = '/workspace/daawati'
PATH = os.path.join(ROOT, 'stats.json')


def get(key):
    try:
        with urllib.request.urlopen('https://abacus.jasoncameron.dev/get/%s/%s' % (NS, key), timeout=15) as r:
            v = json.load(r).get('value')
            return v if isinstance(v, int) else None
    except Exception:
        return None


def main():
    cairo = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=2)
    dk = 'day-' + cairo.strftime('%Y-%m-%d')
    out = {
        'visits': get('visits-live') or 0,
        'views': get('views-live') or 0,
        'today': get(dk) or 0,
        'installs': get('installs-live') or 0,
        'today_key': dk,
        'updated_at': cairo.strftime('%Y-%m-%dT%H:%M:%S+02:00'),
    }
    old = {}
    try:
        old = json.load(open(PATH, encoding='utf-8'))
    except Exception:
        pass
    same = all(out.get(k) == old.get(k) for k in ('visits', 'views', 'today', 'installs'))
    fresh = False
    try:
        prev = datetime.datetime.strptime(old.get('updated_at', ''), '%Y-%m-%dT%H:%M:%S+02:00').replace(tzinfo=datetime.timezone.utc)
        age_h = (cairo - prev).total_seconds() / 3600.0
        fresh = age_h < 3
    except Exception:
        fresh = False
    if same and fresh:
        print('no change (stamp under 3h)', out)
        return 0
    with open(PATH, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print('written', out)
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools/push.py'), 'stats: snapshot ' + out['updated_at']],
                       capture_output=True, text=True, timeout=240)
    print(r.stdout[-300:], r.stderr[-200:])
    return r.returncode


if __name__ == '__main__':
    sys.exit(main())
