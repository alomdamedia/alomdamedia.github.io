p = 'tv.js'
s = open(p, encoding='utf-8').read()
old = "    video.addEventListener('error', function () { fail('\u0627\u0644\u0642\u0646\u0627\u0629 \u0645\u0634 \u0631\u0627\u062c\u0639\u0629 \u062f\u0644\u0648\u0642\u062a\u064a \u2014 \u062c\u0631\u0651\u0628 \u0642\u0646\u0627\u0629 \u062a\u0627\u0646\u064a\u0629.'); });\n"
new = """    video.addEventListener('error', function () {
      // live streams hiccup: one silent retry before telling the user it is down
      if (cur && !retried) {
        retried = true;
        setStatus('\u0628\u0646\u0639\u064a\u062f \u0627\u0644\u0645\u062d\u0627\u0648\u0644\u0629\u2026', '');
        setTimeout(function () {
          if (!cur) return;
          try { video.load(); var pr = video.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
        }, 1500);
        return;
      }
      fail('\u0627\u0644\u0642\u0646\u0627\u0629 \u0645\u0634 \u0631\u0627\u062c\u0639\u0629 \u062f\u0644\u0648\u0642\u062a\u064a \u2014 \u062c\u0631\u0651\u0628 \u0642\u0646\u0627\u0629 \u062a\u0627\u0646\u064a\u0629.');
    });
"""
assert old in s, 'error handler not found'
s = s.replace(old, new, 1)
s = s.replace("  var video = null, cur = null, timer = null;", "  var video = null, cur = null, timer = null, retried = false;", 1)
s = s.replace("    cur = ch;\n", "    cur = ch; retried = false;\n", 1)
open(p, 'w', encoding='utf-8').write(s)
print('retry added')
