import re, subprocess, json

# ---------- 1) toast: cover the header strip instead of page content ----------
p = 'app.css'
s = open(p, encoding='utf-8').read()
old_toast = """#toast{position:fixed;bottom:calc(var(--tb) + 10px);right:12px;left:12px;transform:translateY(12px);
  background:rgba(23,33,29,.95);color:#fff;font-size:13px;line-height:1.5;padding:11px 16px;border-radius:14px;
  opacity:0;pointer-events:none;transition:.22s;z-index:60;text-align:center;
  box-shadow:0 10px 24px rgba(0,0,0,.22)}"""
new_toast = """#toast{position:fixed;top:0;right:0;left:0;transform:translateY(-100%);
  background:#0f4c3a;color:#fff;font-size:13.5px;line-height:1.5;padding:18px 16px;
  border-radius:0 0 16px 16px;opacity:0;pointer-events:none;transition:.22s;z-index:130;text-align:center;
  box-shadow:0 10px 24px rgba(0,0,0,.22)}"""
if old_toast in s:
    s = s.replace(old_toast, new_toast, 1)
    s = s.replace("#toast.show{opacity:1;transform:translateY(0)}", "#toast.show{opacity:1;transform:translateY(0)}")
    s = s.replace("\n/* التنبيه شريط تحت: نوسّع المحتوى عشان مفيش بلاطة تتغطى */\nbody.toast-on #view{padding-bottom:66px}\n", "")
    open(p, 'w', encoding='utf-8').write(s)
    print('toast moved to header strip')
else:
    print('WARN toast rule not matched')

# ---------- 2) tv.json: record the source of every link ----------
p = 'data/tv.json'
d = json.load(open(p, encoding='utf-8'))
srcs = {
    'aljazeera': 'Al Jazeera official HLS (getaj.net)',
    'aljazeera-mubasher': 'Al Jazeera Mubasher official HLS (getaj.net)',
    'alarabiya': 'Al Arabiya official HLS (live.alarabiya.net)',
    'skynews-arabia': 'Sky News Arabia official HLS (stream.skynewsarabia.com)',
    'saudi-quran': 'SBA/GlobeCast CDN (cdn-globecast.akamaized.net, saudi_quran)',
    'saudi-sunnah': 'SBA/GlobeCast CDN (cdn-globecast.akamaized.net, saudi_sunnah)',
    'makkah-yt': 'Official YouTube channel @AlQuran-Official (opens in YouTube app)',
}
for ch in d['channels']:
    ch['source'] = srcs.get(ch['id'], '')
json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('sources recorded')

# ---------- 3) index.html version bump ----------
p = 'index.html'
h = open(p, encoding='utf-8').read()
h = re.sub(r'\?v=20261230[a-z]', '?v=20261231a', h)
open(p, 'w', encoding='utf-8').write(h)
print('bumped')
