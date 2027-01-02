import re
p = '/workspace/daawati/reminders.js'
r = open(p, encoding='utf-8').read()

if 'dw.fridayRemind' not in r:
    r = r.replace("  var ADH = 'dw.adhanSound';      // { on:true } — صوت الأذان وقت الصلاة",
                  "  var ADH = 'dw.adhanSound';      // { on:true } — صوت الأذان وقت الصلاة\n"
                  "  var FRI = 'dw.fridayRemind';    // { on:true } — تذكير الجمعة وسورة الكهف")

    # helper: friday bar
    hook = "  /* ------- صوت الأذان ------- */"
    add = """  /* ------- تذكير الجمعة ------- */
  function fridayOn() { return load(FRI, { on: true }).on !== false; }
  function kahfBar(msg) {
    if (document.getElementById('kahfBar')) return;
    var bar = el('div', 'adhan-bar');
    bar.id = 'kahfBar';
    bar.innerHTML = '<span>' + msg + '</span>' +
      '<button class="btn primary sm" id="kahfGo">سورة الكهف</button>' +
      '<button class="x" id="kahfX" aria-label="إغلاق">✕</button>';
    document.body.appendChild(bar);
    document.getElementById('kahfGo').onclick = function () {
      bar.remove();
      location.hash = '#/quran/18';
    };
    document.getElementById('kahfX').onclick = function () { bar.remove(); };
  }

  /* ------- صوت الأذان ------- */"""
    r = r.replace(hook, add, 1)

    # fire inside tick, before fasting block
    anchor = "      var fcfg = load(FAST, { on: true });"
    add2 = """      if (fridayOn()) {
        var wd = now.getDay();
        var fk1 = tk + ':fri';
        if (wd === 5 && !fired[fk1]) {
          fired[fk1] = true; save(FIRED, fired);
          D.toast('الجمعة — لا تنسَ سورة الكهف والصلاة على النبي ﷺ');
          kahfBar('الجمعة — اقرأ سورة الكهف');
        }
        var fk2 = tk + ':friEve';
        if (wd === 4 && now.getHours() >= 18 && !fired[fk2]) {
          fired[fk2] = true; save(FIRED, fired);
          D.toast('الليلة الجمعة — اقرأ سورة الكهف وصلّ على النبي ﷺ');
          kahfBar('الليلة الجمعة — سورة الكهف');
        }
      }
      var fcfg = load(FAST, { on: true });"""
    r = r.replace(anchor, add2, 1)

    # settings card
    old = """      '<div class="card rcard">' +
      '<div class="rline"><span>تذكير الصيام"""
    new = """      '<div class="card rcard">' +
      '<div class="rline"><span>تذكير الجمعة وسورة الكهف</span><input type="checkbox" id="friOn"' + (fridayOn() ? ' checked' : '') + '></div>' +
      '<div class="acts" style="display:flex;gap:8px;margin-top:10px"><button class="btn ghost sm" id="friGo">افتح سورة الكهف</button></div>' +
      '<div class="rmsg" id="friMsg"></div>' +
      '</div>' +
      '<div class="card rcard">' +
      '<div class="rline"><span>تذكير الصيام"""
    r = r.replace(old, new, 1)

    old2 = "    document.getElementById('adhOn').onchange = function () {"
    new2 = """    document.getElementById('friOn').onchange = function () {
      save(FRI, { on: this.checked });
      var m = document.getElementById('friMsg');
      if (m) m.textContent = this.checked ? 'هيظهرلك تنبيه ليلة الجمعة ويومها.' : 'تذكير الجمعة متوقف.';
    };
    document.getElementById('friGo').onclick = function () { location.hash = '#/quran/18'; };
    document.getElementById('adhOn').onchange = function () {"""
    r = r.replace(old2, new2, 1)

    open(p, 'w', encoding='utf-8').write(r)
    print('friday added')
else:
    print('already')
