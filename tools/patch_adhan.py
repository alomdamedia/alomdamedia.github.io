import re, shutil, os
os.chdir('/workspace/daawati')

# 1) audio file
shutil.copyfile('/tmp/azan1.mp3', 'data/adhan.mp3')

# 2) sw.js precache + cache bump
s = open('sw.js', encoding='utf-8').read()
if 'adhan.mp3' not in s:
    s = s.replace("  './data/cities.json',", "  './data/cities.json',\n  './data/adhan.mp3',")
s = re.sub(r"var CACHE = 'daawati-v(\d+)'", lambda m: "var CACHE = 'daawati-v%d'" % (int(m.group(1)) + 1), s)
open('sw.js', 'w', encoding='utf-8').write(s)

# 3) reminders.js
r = open('reminders.js', encoding='utf-8').read()
if 'dw.adhanSound' not in r:
    r = r.replace("  var FIRED = 'dw.remFired';      // { '2026-12-28:Fajr':true }",
                  "  var FIRED = 'dw.remFired';      // { '2026-12-28:Fajr':true }\n"
                  "  var ADH = 'dw.adhanSound';      // { on:true } — صوت الأذان وقت الصلاة")

    hook = """  /* ------- صوت الأذان ------- */
  function adhanOn() { return load(ADH, { on: true }).on !== false; }
  var audioEl = null;
  function adhanAudio() {
    if (!audioEl) {
      audioEl = new Audio('data/adhan.mp3');
      audioEl.preload = 'auto';
    }
    return audioEl;
  }
  function playAdhan() {
    try {
      var a = adhanAudio();
      a.currentTime = 0;
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () { adhanBar(); });
      return true;
    } catch (e) { adhanBar(); return false; }
  }
  function adhanBar() {
    if (document.getElementById('adhanBar')) return;
    var bar = el('div', 'adhan-bar');
    bar.id = 'adhanBar';
    bar.innerHTML = '<span>وقت الأذان</span>' +
      '<button class="btn primary sm" id="adhanGo">اسمع الأذان</button>' +
      '<button class="x" id="adhanX" aria-label="إغلاق">✕</button>';
    document.body.appendChild(bar);
    document.getElementById('adhanGo').onclick = function () {
      try { var a = adhanAudio(); a.currentTime = 0; a.play(); } catch (e) {}
      bar.remove();
    };
    document.getElementById('adhanX').onclick = function () { bar.remove(); };
  }

  /* ------- تحويل "HH:MM" لميعاد النهاردة ------- */"""
    r = r.replace('  /* ------- تحويل "HH:MM" لميعاد النهاردة ------- */', hook, 1)

    # fire at prayer time inside tick()
    anchor = """      var fcfg = load(FAST, { on: true });"""
    add = """      if (adhanOn()) {
        PRAYERS.forEach(function (p) {
          var t = atTime(data.times[p[0]], now);
          if (!t) return;
          var ak = tk + ':' + p[0] + ':adhan';
          if (now.getTime() >= t.getTime() && now.getTime() < t.getTime() + 3 * 60000 && !fired[ak]) {
            fired[ak] = true;
            save(FIRED, fired);
            D.toast('الأذان دلوقتي — ' + p[1]);
            playAdhan();
          }
        });
      }
      var fcfg = load(FAST, { on: true });"""
    r = r.replace(anchor, add, 1)

    # settings card in reminders page
    old = """      '<div class="card rcard">' +
      '<div class="rline"><span>تذكير الصيام"""
    new = """      '<div class="card rcard">' +
      '<div class="rline"><span>صوت الأذان وقت الصلاة</span><input type="checkbox" id="adhOn"' + (adhanOn() ? ' checked' : '') + '></div>' +
      '<div class="acts" style="display:flex;gap:8px;margin-top:10px"><button class="btn ghost sm" id="adhTry">جرّب الصوت</button><button class="btn ghost sm" id="adhStop">وقّف</button></div>' +
      '<div class="rmsg" id="adhMsg"></div>' +
      '</div>' +
      '<div class="card rcard">' +
      '<div class="rline"><span>تذكير الصيام"""
    r = r.replace(old, new, 1)

    old2 = """    document.getElementById('fastOn').onchange = function () { save(FAST, { on: this.checked }); paintFast(); };"""
    new2 = """    document.getElementById('fastOn').onchange = function () { save(FAST, { on: this.checked }); paintFast(); };
    document.getElementById('adhOn').onchange = function () {
      save(ADH, { on: this.checked });
      var m = document.getElementById('adhMsg');
      if (m) m.textContent = this.checked ? 'هيشتغل وقت كل صلاة والتطبيق مفتوح.' : 'صوت الأذان متوقف.';
    };
    document.getElementById('adhTry').onclick = function () {
      var m = document.getElementById('adhMsg');
      playAdhan();
      if (m) m.textContent = 'بنشغّل الأذان… لو مسمعتش حاجة دوس زرار «اسمع الأذان» اللي هيظهر تحت.';
    };
    document.getElementById('adhStop').onclick = function () {
      try { if (audioEl) { audioEl.pause(); audioEl.currentTime = 0; } } catch (e) {}
      var b = document.getElementById('adhanBar'); if (b) b.remove();
    };"""
    r = r.replace(old2, new2, 1)
    open('reminders.js', 'w', encoding='utf-8').write(r)

# 4) css
c = open('features.css', encoding='utf-8').read()
if '.adhan-bar' not in c:
    c += """
/* صوت الأذان */
.adhan-bar{position:fixed;left:10px;right:10px;bottom:78px;z-index:9999;display:flex;align-items:center;gap:10px;
  background:#0b5d43;color:#fff;padding:10px 12px;border-radius:14px;box-shadow:0 8px 22px rgba(0,0,0,.28);font-size:14px}
.adhan-bar span{flex:1;font-weight:700}
.adhan-bar .x{background:transparent;border:0;color:#fff;font-size:18px;line-height:1;padding:2px 4px}
"""
    open('features.css', 'w', encoding='utf-8').write(c)

# 5) index.html version bump
h = open('index.html', encoding='utf-8').read()
h2 = re.sub(r'\?v=20261235[a-z]', '?v=20261236a', h)
open('index.html', 'w', encoding='utf-8').write(h2)
print('adhan patch done', h2 != h)
