import re

p = 'index.html'
s = open(p, encoding='utf-8').read()

# 1) remove the old in-app bar implementation (install.js owns it now)
start = s.find('  function inappBar(){')
if start >= 0:
    end = s.find("  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', inappBar); else inappBar();")
    if end > start:
        tail = "  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', inappBar); else inappBar();\n"
        s = s[:start] + s[end + len(tail):]
        print('old inappBar removed')

# 2) load install.js last
if 'install.js' not in s:
    s = s.replace('</body>', '<script src="install.js?v=20261233a"></script>\n</body>', 1)

s = re.sub(r'\?v=20261232[a-z]', '?v=20261233a', s)
open(p, 'w', encoding='utf-8').write(s)
print('install.js:', 'install.js' in s, '| inappBar left:', 'inappBar()' in s)

# 3) app.js: iOS banner "إزاي؟" opens the new modal
p = 'app.js'
a = open(p, encoding='utf-8').read()
old = "      show.onclick = function () { go('#/install'); };"
new = "      show.onclick = function () { if (window.dwInstall) window.dwInstall(); else go('#/install'); };"
if old in a:
    a = a.replace(old, new, 1)
    open(p, 'w', encoding='utf-8').write(a)
    print('ios banner hooked to modal')

# 4) service worker
p = 'sw.js'
w = open(p, encoding='utf-8').read()
w = w.replace("var CACHE = 'daawati-v33';", "var CACHE = 'daawati-v34';")
if 'install.js' not in w:
    w = w.replace("  './reminders.js',", "  './reminders.js',\n  './install.js',", 1)
open(p, 'w', encoding='utf-8').write(w)

# 5) css
css = r"""
/* شريط المتصفح الداخلي */
#inappBar{position:fixed;top:0;right:0;left:0;z-index:140;background:#3a2f10;color:#ffe9b0;
  display:-webkit-box;display:-webkit-flex;display:flex;align-items:center;gap:8px;padding:9px 10px;
  font-size:12px;line-height:1.5;box-shadow:0 6px 16px rgba(0,0,0,.25)}
body.has-inapp #topbar{margin-top:var(--inapp-h,56px)}
.ib-txt{-webkit-box-flex:1;-webkit-flex:1;flex:1;display:block}
.ib-txt b{display:block;font-size:12.5px;color:#fff3cf}
.ib-txt span{display:block;opacity:.92;margin-top:2px}
.ib-acts{display:-webkit-box;display:-webkit-flex;display:flex;gap:6px}
#inappBar button{font:inherit;font-size:11.5px;font-weight:700;color:#3a2f10;background:#ffd979;
  border-radius:999px;padding:7px 11px}
#inappBar button.ghost{background:rgba(255,255,255,.16);color:#ffe9b0}
#inappBar .x{background:none;color:#ffe9b0;font-size:14px;padding:4px 6px}
/* مودال التثبيت */
.ishsheet{position:fixed;top:0;right:0;bottom:0;left:0;z-index:300;background:rgba(10,15,13,.66);
  display:-webkit-box;display:-webkit-flex;display:flex;align-items:flex-end;justify-content:center}
.ishbox{width:100%;max-width:520px;max-height:92vh;overflow:auto;background:var(--card);color:var(--ink);
  border-radius:18px 18px 0 0;padding:14px}
.ishbox .shhead{display:-webkit-box;display:-webkit-flex;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;font-size:15px}
.ishbox .shhead .x{width:30px;height:30px;border-radius:50%;background:rgba(0,0,0,.06);font-size:14px}
html.dark .ishbox .shhead .x{background:rgba(255,255,255,.10)}
.ishbox .steps{margin:8px 0 0;padding-right:18px;font-size:13.5px;line-height:2}
.ishbox .steps li{margin-bottom:6px}
.im-note{font-size:13px;color:var(--ink2);line-height:1.9;margin-bottom:6px}
.ishbox .acts{display:-webkit-box;display:-webkit-flex;display:flex;gap:8px;margin-top:14px}
/* قسم التحميل آخر الصفحة */
.dlfoot{margin:16px 0 4px;padding:12px}
.dlrow{display:-webkit-box;display:-webkit-flex;display:flex;align-items:center;gap:10px}
.dlicon{width:38px;height:38px;-webkit-flex:0 0 38px;flex:0 0 38px;border-radius:12px;background:rgba(15,76,58,.08);
  color:var(--green);display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;align-items:center;justify-content:center}
.dlicon svg{width:19px;height:19px;fill:currentColor}
.dltxt{-webkit-box-flex:1;-webkit-flex:1;flex:1}
.dlt{font-size:14px;font-weight:800;color:var(--green)}
.dls{font-size:11.5px;color:var(--ink2);margin-top:2px}
html.dark .dlicon{background:rgba(234,240,236,.08)}
"""
p = 'features.css'
c = open(p, encoding='utf-8').read()
if '#inappBar{' not in c:
    c += css
    open(p, 'w', encoding='utf-8').write(c)
print('css ok')
