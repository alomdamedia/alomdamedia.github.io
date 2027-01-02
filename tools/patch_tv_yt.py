p = 'tv.js'
s = open(p, encoding='utf-8').read()

anchor = "      data.channels.forEach(function (ch) {\n        var row = el('button', 'rrow');"
assert anchor in s, 'anchor missing'

yt_branch = """      data.channels.forEach(function (ch) {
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
        var row = el('button', 'rrow');"""

s = s.replace(anchor, yt_branch, 1)

old_default = "        var ch = cur || data.channels[0];"
new_default = "        var ch = cur || data.channels.filter(function (c) { return c.type !== 'yt'; })[0];"
if old_default in s:
    s = s.replace(old_default, new_default, 1)

open(p, 'w', encoding='utf-8').write(s)
print('tv.js patched:', "type === 'yt'" in s, "type !== 'yt'" in s)
