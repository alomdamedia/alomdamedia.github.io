/* دعواتي — حاسبة الزكاة وأسماء الله الحسنى */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var el = D.el, ar = D.ar, esc = D.esc, save = D.save, load = D.load;

  /* ================= حاسبة الزكاة ================= */
  var ZKEY = 'dw.zakat';
  var GOLD_NISAB = 85;     // جرام ذهب
  var SILVER_NISAB = 595;  // جرام فضة

  function num(v) {
    var n = parseFloat(String(v == null ? '' : v).replace(/[^\d.]/g, ''));
    return isNaN(n) ? 0 : n;
  }
  function money(n) {
    var v = Math.round(n * 100) / 100;
    return ar(v.toLocaleString('en-US', { maximumFractionDigits: 2 }));
  }

  function renderZakat() {
    var st = load(ZKEY, { cash: '', gold: '', goldPrice: '', silver: '', silverPrice: '', invest: '', owed: '', debt: '', fgold: '', fgoldp: '', fn: '', famt: '', fkg: '' });
    var wrap = el('div', '');
    wrap.innerHTML =
      '<div class="sect-title"><h2>حاسبة الزكاة</h2><span class="muted pct">٢٫٥٪</span></div>' +
      '<p class="muted" style="margin:0 2px 12px">اكتب اللي معاك، والحاسبة تقولك عليه زكاة ولا لأ وقد إيه.</p>' +
      '<div class="card zcard">' +
      field('cash', 'نقود وأرصدة في البنك', st.cash) +
      field('gold', 'ذهب (جرام)', st.gold) +
      field('goldPrice', 'سعر جرام الذهب النهاردة (اختياري)', st.goldPrice) +
      field('silver', 'فضة (جرام)', st.silver) +
      field('silverPrice', 'سعر جرام الفضة (اختياري)', st.silverPrice) +
      field('invest', 'أسهم أو استثمارات (قيمة)', st.invest) +
      field('owed', 'فلوس لك عند الناس', st.owed) +
      field('debt', 'ديون عليك (تُخصم)', st.debt) +
      '<div class="zout" id="zOut"></div>' +
      '</div>' +
      '<div class="pnote">⚠️ الحاسبة تقديرية للحالات العادية (نقود وذهب وفضة وأسهم). التجارة وعروضها والديون المتعثرة لها أحكام تانية — اسأل أهل العلم في حالتك.</div>' +

      '<div class="sect-title" style="margin-top:18px"><h2>زكاة الذهب لوحده</h2><span class="muted">٨٥ جرام</span></div>' +
      '<div class="card zcard">' +
      '<div class="zrow"><label for="zf_g">وزن الذهب (جرام)</label><input id="zf_g" class="zin" inputmode="decimal" type="number" min="0" step="any" value="' + esc(st.fgold) + '"></div>' +
      '<div class="zrow"><label for="zf_p">سعر جرام الذهب</label><input id="zf_p" class="zin" inputmode="decimal" type="number" min="0" step="any" value="' + esc(st.fgoldp) + '"></div>' +
      '<div class="zout" id="zgOut"></div>' +
      '</div>' +
      '<div class="pnote">النصاب ٨٥ جرام ذهب (٢٠ مثقال)، والزكاة ٢٫٥٪ بعد مرور سنة هجرية على الملك. الحُلي اللي بتلبسيها: الحنفية يقولون مفيش زكاة فيها، والجمهور يقولون فيها زكاة — اتبع مفتي بلدك.</div>' +

      '<div class="sect-title" style="margin-top:18px"><h2>زكاة الفطر</h2><span class="muted">قبل صلاة العيد</span></div>' +
      '<div class="card zcard">' +
      '<div class="zrow"><label for="zf_n">عدد الأشخاص (عنك وعن اللي بتعولهم)</label><input id="zf_n" class="zin" inputmode="numeric" type="number" min="0" step="1" value="' + esc(st.fn) + '"></div>' +
      '<div class="zrow"><label for="zf_amt">قيمة الفرد (اختياري — لو هتطلع فلوس)</label><input id="zf_amt" class="zin" inputmode="decimal" type="number" min="0" step="any" value="' + esc(st.famt) + '"></div>' +
      '<div class="zrow"><label for="zf_kg">أو كيلو الطعام للفرد (اختياري)</label><input id="zf_kg" class="zin" inputmode="decimal" type="number" min="0" step="any" value="' + esc(st.fkg) + '"></div>' +
      '<div class="zout" id="zfOut"></div>' +
      '</div>' +
      '<div class="pnote">المقدار صاع من غالب طعام البلد (أرز أو قمح أو تمر…) ≈ ٢٫٥ لـ ٣ كجم للفرد. الجمهور على إخراجها طعامًا، وإخراجها مالًا جائز عند الحنفية وجماعة من المعاصرين — اسأل مفتي بلدك. لازم تخرج قبل صلاة العيد.</div>';
    D.view.appendChild(wrap);

    function field(id, label, val) {
      return '<div class="zrow"><label for="z_' + id + '">' + esc(label) + '</label>' +
        '<input id="z_' + id + '" class="zin" inputmode="decimal" type="number" min="0" step="any" value="' + esc(val) + '"></div>';
    }

    function calc() {
      var v = {};
      ['cash', 'gold', 'goldPrice', 'silver', 'silverPrice', 'invest', 'owed', 'debt'].forEach(function (k) {
        var i = document.getElementById('z_' + k);
        v[k] = i ? i.value : '';
      });
      save(ZKEY, v);

      var cash = num(v.cash), gold = num(v.gold), gp = num(v.goldPrice);
      var silver = num(v.silver), sp = num(v.silverPrice);
      var invest = num(v.invest), owed = num(v.owed), debt = num(v.debt);

      var goldValue = gold * gp;
      var silverValue = silver * sp;
      var total = cash + goldValue + silverValue + invest + owed - debt;
      if (total < 0) total = 0;

      // النصاب: قيمة ٨٥ جرام ذهب أو ٥٩٥ جرام فضة — ناخد الأقل لو الاتنين معروفين
      var nisabMoney = null, nisabNote = '';
      if (gp > 0) { nisabMoney = GOLD_NISAB * gp; nisabNote = 'نصاب الذهب: ٨٥ جرام × ' + money(gp); }
      if (sp > 0) {
        var sn = SILVER_NISAB * sp;
        if (nisabMoney == null || sn < nisabMoney) { nisabMoney = sn; nisabNote = 'نصاب الفضة: ٥٩٥ جرام × ' + money(sp); }
      }

      var out = document.getElementById('zOut');
      if (!out) return;

      var lines = '';
      if (nisabMoney == null) {
        lines += '<div class="zline"><span>إجمالي مالك</span><b>' + money(total) + '</b></div>';
        lines += '<div class="zmsg">اكتب سعر جرام الذهب أو الفضة عشان نعرف توصل للنصاب ولا لأ.</div>';
      } else {
        lines += '<div class="zline"><span>إجمالي مالك الزكوي</span><b>' + money(total) + '</b></div>';
        lines += '<div class="zline"><span>' + nisabNote + '</span><b>' + money(nisabMoney) + '</b></div>';
        if (total >= nisabMoney && nisabMoney > 0) {
          var z = total * 0.025;
          lines += '<div class="zres ok"><div class="zlab">الزكاة المستحقة (<span class="pct">٢٫٥٪</span>)</div><div class="zval">' + money(z) + '</div></div>';
        } else {
          lines += '<div class="zres"><div class="zlab">مالك أقل من النصاب</div><div class="zval">مفيش زكاة دلوقتي</div></div>';
        }
      }
      out.innerHTML = lines;
    }

    ['cash', 'gold', 'goldPrice', 'silver', 'silverPrice', 'invest', 'owed', 'debt'].forEach(function (k) {
      var i = document.getElementById('z_' + k);
      if (i) { i.oninput = calc; i.onchange = calc; }
    });
    calc();

    /* --- زكاة الذهب لوحده --- */
    function calcGold() {
      var g = num((document.getElementById('zf_g') || {}).value);
      var pr = num((document.getElementById('zf_p') || {}).value);
      var out = document.getElementById('zgOut');
      if (!out) return;
      var val = g * pr;
      var h = '';
      h += '<div class="zline"><span>قيمة الذهب</span><b>' + money(val) + '</b></div>';
      if (g <= 0) {
        h += '<div class="zmsg">اكتب وزن الذهب بالجرام.</div>';
      } else if (g < GOLD_NISAB) {
        h += '<div class="zres"><div class="zlab">أقل من النصاب (٨٥ جرام)</div><div class="zval">مفيش زكاة</div></div>';
      } else {
        h += '<div class="zres ok"><div class="zlab">الزكاة المستحقة (٢٫٥٪)</div><div class="zval">' + money(val * 0.025) + '</div></div>';
      }
      out.innerHTML = h;
    }

    /* --- زكاة الفطر --- */
    function calcFitr() {
      var n = num((document.getElementById('zf_n') || {}).value);
      var amt = num((document.getElementById('zf_amt') || {}).value);
      var kg = num((document.getElementById('zf_kg') || {}).value);
      var out = document.getElementById('zfOut');
      if (!out) return;
      var h = '';
      if (n <= 0) {
        h += '<div class="zmsg">اكتب عدد الأشخاص.</div>';
      } else {
        h += '<div class="zline"><span>عدد الأشخاص</span><b>' + ar(n) + '</b></div>';
        if (amt > 0) {
          h += '<div class="zres ok"><div class="zlab">الإجمالي بالفلوس (' + ar(n) + ' × ' + money(amt) + ')</div><div class="zval">' + money(n * amt) + '</div></div>';
        }
        if (kg > 0) {
          h += '<div class="zline"><span>لو هتطلع طعام (' + ar(n) + ' × ' + ar(kg) + ' كجم)</span><b>' + ar(Math.round(n * kg * 10) / 10) + ' كجم</b></div>';
        }
        if (amt <= 0 && kg <= 0) {
          h += '<div class="zmsg">حدّد قيمة الفرد بالفلوس أو كيلو الطعام.</div>';
        }
      }
      out.innerHTML = h;
    }

    document.getElementById('zf_g').oninput = function () { savePart(); calcGold(); };
    document.getElementById('zf_p').oninput = function () { savePart(); calcGold(); };
    document.getElementById('zf_n').oninput = function () { savePart(); calcFitr(); };
    document.getElementById('zf_amt').oninput = function () { savePart(); calcFitr(); };
    document.getElementById('zf_kg').oninput = function () { savePart(); calcFitr(); };
    function savePart() {
      var cur = load(ZKEY, {});
      cur.fgold = document.getElementById('zf_g').value;
      cur.fgoldp = document.getElementById('zf_p').value;
      cur.fn = document.getElementById('zf_n').value;
      cur.famt = document.getElementById('zf_amt').value;
      cur.fkg = document.getElementById('zf_kg').value;
      save(ZKEY, cur);
    }
    calcGold(); calcFitr();
  }

  /* ================= أسماء الله الحسنى ================= */
  function norm(t) {
    return String(t || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .trim();
  }

  function renderNames() {
    var all = window.DW_NAMES || [];
    var wrap = el('div', '');
    wrap.innerHTML = '<div class="sect-title"><h2>أسماء الله الحسنى</h2><span class="muted">' + ar(all.length) + ' اسم</span></div>' +
      '<div class="searchbox"><svg viewBox="0 0 24 24"><path d="M10 3a7 7 0 0 1 5.6 11.2l4.6 4.6a1 1 0 0 1-1.4 1.4l-4.6-4.6A7 7 0 1 1 10 3zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/></svg>' +
      '<input type="search" id="nq" placeholder="دوّر على اسم…"></div>' +
      '<div id="nList"></div>' +
      '<div class="pnote">⚠️ المعاني مختصرة ومتداولة، والشرح الكامل لكل اسم في كتب العقيدة — راجع أهل العلم لو حبيت تتوسع.</div>';
    D.view.appendChild(wrap);

    var box = document.getElementById('nList');
    function draw(q) {
      q = norm(q);
      box.innerHTML = '';
      all.forEach(function (n, i) {
        if (q && norm(n[0]).indexOf(q) < 0 && norm(n[1]).indexOf(q) < 0) return;
        var row = el('div', 'nrow');
        row.innerHTML = '<div class="nnum">' + ar(i + 1) + '</div><div class="ntxt"><div class="nname">' + esc(n[0]) + '</div>' +
          '<div class="nmean">' + esc(n[1]) + '</div></div>';
        box.appendChild(row);
      });
      if (!box.children.length) box.innerHTML = '<div class="empty">مفيش اسم بالبحث ده.</div>';
    }
    var inp = document.getElementById('nq');
    inp.oninput = function () { draw(inp.value); };
    draw('');
  }

  D.route(/^zakat$/, renderZakat);
  D.route(/^names$/, renderNames);
})();
