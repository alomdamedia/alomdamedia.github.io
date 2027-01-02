import re
p = '/workspace/daawati/ibadat.js'
s = open(p, encoding='utf-8').read()

if 'zakatFitr' not in s:
    # 1) extra cards in the markup
    old = """      '<div class="pnote">⚠️ الحاسبة تقديرية للحالات العادية (نقود وذهب وفضة وأسهم). التجارة وعروضها والديون المتعثرة وزكاة الفطر لها أحكام تانية — اسأل أهل العلم في حالتك.</div>';
    D.view.appendChild(wrap);"""
    new = """      '<div class="pnote">⚠️ الحاسبة تقديرية للحالات العادية (نقود وذهب وفضة وأسهم). التجارة وعروضها والديون المتعثرة لها أحكام تانية — اسأل أهل العلم في حالتك.</div>' +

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
    D.view.appendChild(wrap);"""
    s = s.replace(old, new, 1)

    # 2) saved-state defaults
    s = s.replace("var st = load(ZKEY, { cash: '', gold: '', goldPrice: '', silver: '', silverPrice: '', invest: '', owed: '', debt: '' });",
                  "var st = load(ZKEY, { cash: '', gold: '', goldPrice: '', silver: '', silverPrice: '', invest: '', owed: '', debt: '', fgold: '', fgoldp: '', fn: '', famt: '', fkg: '' });")

    # 3) calculations
    hook = """    ['cash', 'gold', 'goldPrice', 'silver', 'silverPrice', 'invest', 'owed', 'debt'].forEach(function (k) {
      var i = document.getElementById('z_' + k);
      if (i) { i.oninput = calc; i.onchange = calc; }
    });
    calc();"""
    add = """    ['cash', 'gold', 'goldPrice', 'silver', 'silverPrice', 'invest', 'owed', 'debt'].forEach(function (k) {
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
    calcGold(); calcFitr();"""
    s = s.replace(hook, add, 1)
    open(p, 'w', encoding='utf-8').write(s)
    print('zakat extra added')
else:
    print('already')
