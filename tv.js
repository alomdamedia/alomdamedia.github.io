/* دعواتي — تلفزيون: بث مباشر رسمي بقنوات HLS، من غير أي مكتبة خارجية */
(function () {
  'use strict';
  var D = window.__DW;
  if (!D) return;
  var el = D.el, ar = D.ar, esc = D.esc;

  var video = null, cur = null, timer = null, retried = false;

  function ensureVideo() {
    if (video) return video;
    video = document.createElement('video');
    video.id = 'tvVideo';
    video.className = 'tvvideo';
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.setAttribute('controls', 'controls');
    video.setAttribute('preload', 'none');
    video.addEventListener('playing', function () {
      clearTimeout(timer); timer = null;
      setStatus('شغّالة', 'on');
      updateBtn();
    });
    video.addEventListener('pause', function () { setStatus('متوقفة', ''); updateBtn(); });
    video.addEventListener('error', function () {
      // live streams hiccup: one silent retry before telling the user it is down
      if (cur && !retried) {
        retried = true;
        setStatus('بنعيد المحاولة…', '');
        setTimeout(function () {
          if (!cur) return;
          try { video.load(); var pr = video.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
        }, 1500);
        return;
      }
      fail('القناة مش راجعة دلوقتي — جرّب قناة تانية.');
    });
    return video;
  }

  function setStatus(txt, cls) {
    var s = document.getElementById('tvStatus');
    if (!s) return;
    s.textContent = txt;
    s.className = 'rstatus' + (cls ? ' ' + cls : '');
  }
  function updateBtn() {
    var b = document.getElementById('tvBtn');
    if (!b) return;
    b.textContent = (video && !video.paused && cur) ? '⏹ وقف' : '▶ شغّل';
  }
  function fail(msg) {
    clearTimeout(timer); timer = null;
    if (video) { try { video.pause(); } catch (e) {} }
    setStatus(msg || 'حصلت مشكلة — جرّب قناة تانية.', 'err');
    updateBtn();
  }
  function markRows(id) {
    var rows = document.querySelectorAll('.rrow');
    for (var i = 0; i < rows.length; i++) {
      rows[i].classList.toggle('on', rows[i].getAttribute('data-id') === id);
    }
  }
  function isIOS() { return /iPad|iPhone|iPod/.test(navigator.userAgent || ''); }

  function play(ch) {
    var v = ensureVideo();
    try { v.pause(); } catch (e) {}
    cur = ch; retried = false;
    setStatus('بنتصل بالقناة…', '');
    v.src = ch.url;
    try { v.load(); } catch (e) {}
    var pr = v.play();
    if (pr && pr.catch) pr.catch(function () {});
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (v.readyState < 2) {
        fail(isIOS() ? 'القناة مش بترد — جرّب قناة تانية، أو افتح الصفحة في سفاري.'
                     : 'القناة مش بترد على المتصفح ده — على الآيفون بتشتغل من سفاري.');
      }
    }, 16000);
    markRows(ch.id);
    updateBtn();
  }

  function stop() {
    if (video) { try { video.pause(); } catch (e) {} }
    clearTimeout(timer); timer = null;
    setStatus('متوقفة', '');
    updateBtn();
  }

  function render() {
    var head = el('div', '');
    head.innerHTML = '<div class="loading">بنجهز القنوات…</div>';
    D.view.appendChild(head);

    D.getJSON('data/tv.json').then(function (data) {
      head.innerHTML = '';
      var title = el('div', 'sect-title');
      title.innerHTML = '<h2>' + esc(data.title) + '</h2><span class="muted">' + ar(data.channels.length) + ' قناة</span>';
      head.appendChild(title);
      if (data.intro) { var p = el('p', 'muted', data.intro); p.style.margin = '0 2px 10px'; head.appendChild(p); }

      var card = el('div', 'card rplayer');
      card.innerHTML = '<div class="rnow"><span class="rlab">بتشغّل دلوقتي</span>' +
        '<div class="rname" id="tvName">مفيش قناة</div>' +
        '<div class="rstatus" id="tvStatus">متوقفة</div></div>' +
        '<div class="racts"><button class="btn primary sm" id="tvBtn">▶ شغّل</button></div>';
      head.appendChild(card);

      var box = el('div', 'tvbox');
      box.appendChild(ensureVideo());
      head.appendChild(box);

      document.getElementById('tvBtn').onclick = function () {
        if (video && !video.paused) { stop(); return; }
        var ch = cur || data.channels.filter(function (c) { return c.type !== 'yt'; })[0];
        document.getElementById('tvName').textContent = ch.name;
        play(ch);
      };

      data.channels.forEach(function (ch) {
        if (ch.type === 'yt') {
          // قناة على يوتيوب: بتفتح في تطبيق يوتيوب، مش جوه التطبيق
          var a = el('a', 'rrow');
          a.setAttribute('data-id', ch.id);
          a.href = ch.url;
          a.target = '_blank';
          a.rel = 'noopener';
          a.innerHTML = '<span class="ricon yt">YT</span><span class="rgrow"><span class="rt">' + esc(ch.name) + '</span>' +
            '<span class="rs">' + esc(ch.cat) + ' · بتفتح على يوتيوب</span></span><span class="rplay">↗</span>';
          head.appendChild(a);
          return;
        }
        var row = el('button', 'rrow');
        row.setAttribute('data-id', ch.id);
        row.innerHTML = '<span class="ricon">▶</span><span class="rgrow"><span class="rt">' + esc(ch.name) + '</span>' +
          '<span class="rs">' + esc(ch.cat) + (ch.live ? ' · بث مباشر' : '') + '</span></span><span class="rplay">▶</span>';
        row.onclick = function () {
          document.getElementById('tvName').textContent = ch.name;
          if (cur && cur.id === ch.id && video && !video.paused) { stop(); return; }
          play(ch);
        };
        head.appendChild(row);
      });

      var note = el('div', 'pnote');
      note.innerHTML = '' + esc(data.note || '');
      head.appendChild(note);
      updateBtn();
    }).catch(function () {
      head.innerHTML = '<div class="empty">مش قادرين نجيب القنوات دلوقتي.</div>';
    });
  }

  D.route(/^tv$/, render);
  window.dwTvStop = stop;
})();
