/* دعواتي — أدعية مصنّفة بالبحث والفلاتر */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var el = D.el, ar = D.ar, esc = D.esc, load = D.load, save = D.save;

  function norm(t) {
    return String(t || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .trim();
  }

  function render() {
    var SECTIONS = window.DW_DUA_SECTIONS || [];
    var wrap = el('div', '');
    var total = SECTIONS.reduce(function (a, c) { return a + c.items.length; }, 0);
    wrap.innerHTML = '<div class="sect-title"><h2>أدعية</h2><span class="muted">' + ar(total) + ' دعاء</span></div>' +
      '<div class="searchbox"><svg viewBox="0 0 24 24"><path d="M10 3a7 7 0 0 1 5.6 11.2l4.6 4.6a1 1 0 0 1-1.4 1.4l-4.6-4.6A7 7 0 1 1 10 3zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/></svg>' +
      '<input type="search" id="dsq" placeholder="دوّر على دعاء…"></div>' +
      '<div class="chips" id="dsCats" style="flex-wrap:wrap;display:flex;gap:8px;margin:10px 2px"></div>' +
      '<div id="dsList"></div>' +
      '<div class="pnote">⚠️ كل دعاء مكتوب بمصدره. عدد التكرار مكتوب فقط لو ورد في الحديث الصحيح نفسه، واللي مكتوب جنبه «من غير عدد محدد» يبقى ما وردش فيه عدد — تدعو به ما شئت. مفيش هنا أي عمل سحر أو توكيل — الدعاء والرقية الشرعية بس.</div>';
    D.view.appendChild(wrap);

    var list = document.getElementById('dsList');
    var cats = document.getElementById('dsCats');
    var active = 'all';

    var chips = [{ id: 'all', name: 'الكل' }].concat(SECTIONS.map(function (c) { return { id: c.id, name: c.name }; }));
    cats.innerHTML = chips.map(function (c) {
      return '<button class="chip' + (c.id === 'all' ? ' on' : '') + '" data-c="' + c.id + '">' + esc(c.name) + '</button>';
    }).join('');
    Array.prototype.forEach.call(cats.querySelectorAll('.chip'), function (b) {
      b.onclick = function () {
        active = b.getAttribute('data-c');
        Array.prototype.forEach.call(cats.querySelectorAll('.chip'), function (x) { x.classList.toggle('on', x === b); });
        draw();
      };
    });

    function draw() {
      var q = norm(document.getElementById('dsq').value || '');
      list.innerHTML = '';
      var shown = 0;
      SECTIONS.forEach(function (c) {
        if (active !== 'all' && active !== c.id) return;
        var catHit = q && norm(c.name).indexOf(q) >= 0;
        var items = c.items.filter(function (it) {
          if (!q) return true;
          if (catHit) return true;
          return norm(it.t).indexOf(q) >= 0 || norm(it.src).indexOf(q) >= 0;
        });
        if (!items.length) return;
        var h = el('div', '');
        h.innerHTML = '<div class="sect-title" style="margin-top:14px"><h2>' + esc(c.name) + '</h2><span class="muted">' + ar(items.length) + '</span></div>';
        list.appendChild(h);
        items.forEach(function (it) {
          shown++;
          var card = el('div', 'card dcard');
          var rep = it.n ? ('التكرار: ' + (/مر/.test(String(it.n)) ? ar(it.n) : ar(it.n) + ' مرة')) : 'من غير عدد محدد';
          card.innerHTML = '<div class="dtext">' + esc(it.t) + '</div>' +
            '<div class="dsrc">' + esc(it.src) + '</div>' +
            '<div class="drep">' + esc(rep) + '</div>' +
            '<div class="acts" style="display:flex;gap:8px;margin-top:10px">' +
            '<button class="btn ghost sm" data-a="spk">اسمع الدعاء</button>' +
            '<button class="btn ghost sm" data-a="fav">حفظ في المفضلة</button></div>';
          var sp = card.querySelector('[data-a=spk]');
          sp.onclick = function () {
            if (window.dwSpeak) window.dwSpeak(it.t.replace(/[﴿﴾۝]/g, ''));
            else D.toast('الصوت العربي مش متاح على الجهاز');
          };
          card.querySelector('[data-a=fav]').onclick = function () {
            var f = load('dw.duaFav', []);
            if (!Array.isArray(f)) f = [];
            if (f.indexOf(it.t) < 0) f.push(it.t);
            save('dw.duaFav', f);
            D.toast('اتحفظ في المفضلة');
          };
          list.appendChild(card);
        });
      });
      if (!shown) list.innerHTML = '<div class="empty">مفيش دعاء بالبحث ده.</div>';
    }

    document.getElementById('dsq').oninput = draw;
    draw();
  }

  D.route(/^dua\/sections$/, render);
})();
