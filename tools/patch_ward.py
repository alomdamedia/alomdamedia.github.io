import re

p = 'features.js'
s = open(p, encoding='utf-8').read()

start = s.index("  /* ================= ورد القرآن اليومي ================= */")
end = s.index("  /* ================= عدّاد التسبيح ================= */")
old = s[start:end]

new = r"""  /* ================= ورد اليوم ================= */
  function renderWard() {
    var wrap = el('div', '');
    wrap.innerHTML = '<div class="sect-title"><h2>ورد اليوم</h2><span class="muted">تلات خطوات</span></div>' +
      '<div class="card wcard2" id="wCard"><div class="loading">بنجهز ورد النهاردة…</div></div>';
    D.view.appendChild(wrap);

    D.getJSON('data/quran/surahs.json').then(function (list) {
      var arr = Array.isArray(list) ? list : (list.surahs || list.data || []);
      if (!arr.length) throw new Error('empty');
      var n = (dayOfYear() % arr.length) + 1;
      var s = arr[n - 1] || arr[0];
      var name = s.name || s.t || ('سورة ' + n);
      var ayahs = s.ayahs || s.a || s.count || '';
      var done = load(key('wardDone'), {});
      var ist = load(key('istighfar'), { d: '', n: 0 });
      if (ist.d !== today()) { ist = { d: today(), n: 0 }; save(key('istighfar'), ist); }
      var streak = load(key('wardStreak'), { last: '', n: 0 });

      function paint() {
        var d2 = load(key('wardDone'), {});
        var ist2 = load(key('istighfar'), { d: today(), n: 0 });
        var st = d2[today()] || {};
        var steps = [st.quran ? 1 : 0, st.adhkar ? 1 : 0, (ist2.n >= 100) ? 1 : 0];
        var pctv = Math.round((steps[0] + steps[1] + steps[2]) / 3 * 100);
        var card = document.getElementById('wCard');
        card.innerHTML =
          '<div class="wbar2"><i style="width:' + pctv + '%"></i></div>' +
          '<div class="wpct"><b>' + ar(pctv) + '</b><span class="pct">٪</span> خلصت من ورد النهاردة</div>' +

          '<div class="wstep' + (st.quran ? ' on' : '') + '">' +
          '<div class="wst"><span class="wnum2">١</span><div><div class="wt2">قرآن: سورة ' + esc(name) + '</div>' +
          '<div class="ws2">' + (ayahs ? ar(ayahs) + ' آية' : 'سورة رقم ' + ar(n)) + '</div></div></div>' +
          '<div class="wacts"><a class="btn ghost sm" href="#/quran/' + n + '">اقرأ</a>' +
          '<button class="btn ' + (st.quran ? 'primary' : 'ghost') + ' sm" id="wQ">' + (st.quran ? 'تم ✓' : 'تم') + '</button></div>' +
          '</div>' +

          '<div class="wstep' + (st.adhkar ? ' on' : '') + '">' +
          '<div class="wst"><span class="wnum2">٢</span><div><div class="wt2">أذكار الصباح والمساء</div>' +
          '<div class="ws2">٢٤ ذكر</div></div></div>' +
          '<div class="wacts"><a class="btn ghost sm" href="#/dua/c/27">افتح</a>' +
          '<button class="btn ' + (st.adhkar ? 'primary' : 'ghost') + ' sm" id="wA">' + (st.adhkar ? 'تم ✓' : 'تم') + '</button></div>' +
          '</div>' +

          '<div class="wstep' + (ist2.n >= 100 ? ' on' : '') + '">' +
          '<div class="wst"><span class="wnum2">٣</span><div><div class="wt2">استغفار</div>' +
          '<div class="ws2">' + ar(ist2.n) + ' من ' + ar(100) + '</div></div></div>' +
          '<div class="wacts"><button class="btn primary sm" id="wI">+ استغفر</button></div>' +
          '</div>' +

          '<div class="wstreak2">' + (streak.n ? 'أيام متتابعة: ' + ar(streak.n) : 'لسه مفيش أيام متتابعة — ابدأ النهاردة') + '</div>';
        bind();
      }

      function bind() {
        var q = document.getElementById('wQ');
        if (q) q.onclick = function () {
          var d3 = load(key('wardDone'), {});
          var st = d3[today()] || {};
          st.quran = !st.quran; d3[today()] = st; save(key('wardDone'), d3);
          if (st.quran) markStreak();
          paint();
        };
        var a = document.getElementById('wA');
        if (a) a.onclick = function () {
          var d3 = load(key('wardDone'), {});
          var st = d3[today()] || {};
          st.adhkar = !st.adhkar; d3[today()] = st; save(key('wardDone'), d3);
          paint();
        };
        var i = document.getElementById('wI');
        if (i) i.onclick = function () {
          var ist2 = load(key('istighfar'), { d: today(), n: 0 });
          if (ist2.d !== today()) ist2 = { d: today(), n: 0 };
          ist2.n++;
          save(key('istighfar'), ist2);
          if (navigator.vibrate) { try { navigator.vibrate(10); } catch (e) {} }
          if (ist2.n === 100) D.toast('كمّلت ١٠٠ استغفار ✓');
          paint();
        };
      }

      function markStreak() {
        var st = load(key('wardStreak'), { last: '', n: 0 });
        if (st.last === today()) return;
        var y = new Date(Date.now() - 86400000);
        var yk = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
        st.n = (st.last === yk) ? (st.n || 0) + 1 : 1;
        st.last = today();
        save(key('wardStreak'), st);
        D.toast('ربنا يتقبل');
      }

      paint();
      var note = el('div', 'pnote');
      note.innerHTML = 'الورد بيتجدد كل يوم، والعدادات بتتحفظ على جهازك وبتدخل في النسخة الاحتياطية.';
      wrap.appendChild(note);
    }).catch(function () {
      wrap.innerHTML = '<div class="empty">مش قادرين نجهز ورد النهاردة دلوقتي.</div>';
    });
  }

"""
s = s[:start] + new + s[end:]
open(p, 'w', encoding='utf-8').write(s)
print('ward replaced, len', len(s))
