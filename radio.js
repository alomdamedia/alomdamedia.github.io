/* دعواتي — راديو: محطات حقيقية بمشغّل صوت بسيط */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var el = D.el, ar = D.ar, esc = D.esc, save = D.save, S = D.S;

  var audio = null, cur = null, timer = null;

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'none';
    audio.setAttribute('playsinline', '');
    audio.volume = 0.9;
    audio.addEventListener('playing', function () {
      clearTimeout(timer); timer = null;
      setStatus('شغّالة ♪', 'on');
      updateBtn();
    });
    audio.addEventListener('pause', function () { setStatus('متوقفة', ''); updateBtn(); });
    audio.addEventListener('error', function () { fail('المحطة مش راجعة دلوقتي — جرّب محطة تانية.'); });
    audio.addEventListener('waiting', function () { if (cur) setStatus('بتحمّل…', ''); });
    return audio;
  }

  function setStatus(txt, cls) {
    var s = document.getElementById('radioStatus');
    if (!s) return;
    s.textContent = txt;
    s.className = 'rstatus' + (cls ? ' ' + cls : '');
  }
  function updateBtn() {
    var b = document.getElementById('radioBtn');
    if (!b) return;
    b.textContent = (audio && !audio.paused && cur) ? '⏹ وقف' : '▶ اسمع';
  }
  function fail(msg) {
    clearTimeout(timer); timer = null;
    if (audio) { try { audio.pause(); } catch (e) {} }
    setStatus(msg || 'حصلت مشكلة — جرّب محطة تانية.', 'err');
    updateBtn();
  }

  function markRows(id) {
    var rows = document.querySelectorAll('.rrow');
    for (var i = 0; i < rows.length; i++) {
      rows[i].classList.toggle('on', rows[i].getAttribute('data-id') === id);
    }
  }

  function play(station) {
    var a = ensureAudio();
    try { a.pause(); } catch (e) {}
    cur = station;
    setStatus('بنتصل بالمحطة…', '');
    a.src = station.url;
    try { a.load(); } catch (e) {}
    var pr = a.play();
    if (pr && pr.catch) pr.catch(function () { fail('المتصفح منع التشغيل — دوس على المحطة تاني.'); });
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (a.readyState < 2) fail('المحطة مش بترد — يمكن وقفت. جرّب محطة تانية.');
    }, 14000);
    markRows(station.id);
    updateBtn();
    try { save(S.radioLast, station.id); } catch (e) {}
  }

  function stop() {
    if (audio) { try { audio.pause(); } catch (e) {} }
    clearTimeout(timer); timer = null;
    setStatus('متوقفة', '');
    updateBtn();
  }

  function render() {
    var frag = document.createDocumentFragment();
    var head = el('div', '');
    head.innerHTML = '<div class="loading">بنجهز المحطات…</div>';
    frag.appendChild(head);
    D.view.appendChild(frag);

    D.getJSON('data/radio.json').then(function (data) {
      head.innerHTML = '';
      var title = el('div', 'sect-title');
      title.innerHTML = '<h2>' + esc(data.title) + '</h2><span class="muted">' + ar(data.stations.length) + ' محطة</span>';
      head.appendChild(title);
      if (data.intro) { var p = el('p', 'muted', data.intro); p.style.margin = '0 2px 10px'; head.appendChild(p); }

      var card = el('div', 'card rplayer');
      card.innerHTML = '<div class="rnow"><span class="rlab">بتشغّل دلوقتي</span>' +
        '<div class="rname" id="radioName">مفيش محطة</div>' +
        '<div class="rstatus" id="radioStatus">متوقفة</div></div>' +
        '<div class="racts"><button class="btn primary sm" id="radioBtn">▶ اسمع</button></div>' +
        '<div class="rvol"><span>الصوت</span><input id="radioVol" type="range" min="0" max="100" value="90"></div>';
      head.appendChild(card);

      var btn = document.getElementById('radioBtn');
      btn.onclick = function () {
        if (audio && !audio.paused) { stop(); return; }
        var s = cur || data.stations[0];
        document.getElementById('radioName').textContent = s.name;
        play(s);
      };
      var vol = document.getElementById('radioVol');
      vol.oninput = function () {
        var v = parseInt(vol.value, 10) / 100;
        if (audio) audio.volume = v;
        try { save(S.radioVol, String(v)); } catch (e) {}
      };

      var cats = {};
      data.stations.forEach(function (s) { (cats[s.cat] = cats[s.cat] || []).push(s); });
      Object.keys(cats).forEach(function (c) {
        var sec = el('div', 'sect-title');
        sec.innerHTML = '<h2>' + esc(c) + '</h2><span class="muted">' + ar(cats[c].length) + '</span>';
        head.appendChild(sec);
        cats[c].forEach(function (s) {
          var row = el('button', 'rrow');
          row.setAttribute('data-id', s.id);
          row.innerHTML = '<span class="ricon">♪</span><span class="rgrow"><span class="rt">' + esc(s.name) + '</span>' +
            '<span class="rs">' + esc(s.cat) + (s.live ? ' · بث مباشر' : '') + '</span></span><span class="rplay">▶</span>';
          row.onclick = function () {
            document.getElementById('radioName').textContent = s.name;
            if (cur && cur.id === s.id && audio && !audio.paused) { stop(); return; }
            play(s);
          };
          head.appendChild(row);
        });
      });

      var note = el('div', 'pnote');
      note.innerHTML = '' + esc(data.note || '');
      head.appendChild(note);
      updateBtn();
    }).catch(function () {
      head.innerHTML = '<div class="empty">مش قادرين نجيب المحطات دلوقتي.</div>';
    });
  }

  D.route(/^radio$/, render);
  window.dwRadioStop = stop;
})();
