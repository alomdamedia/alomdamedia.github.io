/* دعواتي — دفتر الدعوات المستجابة */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var el = D.el, ar = D.ar, esc = D.esc, save = D.save, load = D.load;
  var KEY = 'dw.answeredDuas';

  function list() {
    var l = load(KEY, []);
    return Array.isArray(l) ? l : [];
  }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  function render() {
    var wrap = el('div', '');
    wrap.innerHTML = '<div class="sect-title"><h2>دفتر الدعوات المستجابة</h2><span class="muted" id="adCount"></span></div>' +
      '<p class="muted" style="margin:0 2px 12px">اكتب الدعوة اللي دعيت بها، ولما ربنا يستجيب سجّلها هنا — عشان تفتكر نعمة الله عليك.</p>' +
      '<div class="card">' +
      '<div class="zrow"><label for="adText">الدعوة</label><textarea id="adText" class="zin" rows="3" style="width:100%" placeholder="اللهم…"></textarea></div>' +
      '<div class="zrow"><label for="adWhen">تاريخ الدعاء</label><input id="adWhen" class="zin" type="date" value="' + todayStr() + '"></div>' +
      '<div class="acts" style="display:flex;gap:8px;margin-top:10px"><button class="btn primary sm" id="adAdd">أضف الدعوة</button></div>' +
      '</div>' +
      '<div id="adList"></div>' +
      '<div class="pnote">⚠️ الدفتر بيتحفظ على جهازك بس، وبيتدخل في النسخة الاحتياطية. مفيش حد تاني بيشوفه.</div>';
    D.view.appendChild(wrap);

    var box = document.getElementById('adList');
    function paint() {
      var l = list();
      document.getElementById('adCount').textContent = ar(l.length) + ' دعوة';
      if (!l.length) { box.innerHTML = '<div class="empty">لسه مفيش دعوات مسجّلة.</div>'; return; }
      box.innerHTML = '';
      l.forEach(function (item, i) {
        var c = el('div', 'card');
        var answered = item.answered;
        c.innerHTML = '<div style="font-size:15.5px;line-height:1.9">' + esc(item.text) + '</div>' +
          '<div class="muted" style="font-size:12.5px;margin-top:8px">دعيت بها: ' + esc(item.asked || '') +
          (answered ? ' · استُجيبت: ' + esc(item.answeredAt || '') : '') + '</div>' +
          '<div class="acts" style="display:flex;gap:8px;margin-top:10px">' +
          (answered ? '<span class="chip on">مستجابة</span>' : '<button class="btn ghost sm" data-a="ans">ربنا استجاب</button>') +
          '<button class="btn ghost sm" data-a="del">امسح</button></div>';
        var ans = c.querySelector('[data-a=ans]');
        if (ans) ans.onclick = function () {
          var cur = list();
          cur[i].answered = true; cur[i].answeredAt = todayStr();
          save(KEY, cur); paint();
          D.toast('الحمد لله — ربنا يبارك لك');
        };
        c.querySelector('[data-a=del]').onclick = function () {
          var cur = list(); cur.splice(i, 1); save(KEY, cur); paint();
        };
        box.appendChild(c);
      });
    }

    document.getElementById('adAdd').onclick = function () {
      var t = (document.getElementById('adText').value || '').trim();
      if (t.length < 3) { D.toast('اكتب الدعوة الأول'); return; }
      var cur = list();
      cur.unshift({ text: t, asked: document.getElementById('adWhen').value || todayStr(), answered: false });
      save(KEY, cur);
      document.getElementById('adText').value = '';
      paint();
      D.toast('اتحفظت في الدفتر');
    };
    paint();
  }

  D.route(/^dua\/answered$/, render);
})();
