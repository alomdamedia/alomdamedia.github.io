import re

# ---------- 1) hadith cards: add a speak button ----------
p = 'more.js'
s = open(p, encoding='utf-8').read()
old = """          '<span class="hact">' +"""
# there are two occurrences (home cards + section cards). Add speak into both by appending a helper button after the share button we added earlier.
count = s.count("hact")
print('hact occurrences', count)

# Find hadithCard builder and inject a speak button next to the existing actions
old_card = """      '<span class="hact">' +"""
idx = s.find('function hadithCard')
print('hadithCard at', idx)

# simpler: add a speak button inside the .htxt block via post-processing at render time
# patch: after card is created in hadithCard, append a button
if 'data-speak' not in s:
    old2 = """  function hadithCard(book, num, text, meta) {"""
    new2 = """  function hadithCard(book, num, text, meta) {
    var card = buildHadithCard(book, num, text, meta);
    try {
      var host = card.querySelector('.hact') || card;
      if (!card.querySelector('.spk')) {
        var sb = document.createElement('button');
        sb.className = 'icon-btn spk';
        sb.setAttribute('aria-label', 'اسمع الحديث');
        sb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a6.8 6.8 0 0 1 0 13.4v2.1a8.9 8.9 0 0 0 0-17.6z"/></svg>';
        sb.onclick = function (e) { e.preventDefault(); e.stopPropagation(); window.dwSpeak(text); };
        host.appendChild(sb);
      }
    } catch (e) {}
    return card;
  }

  function buildHadithCard(book, num, text, meta) {"""
    assert old2 in s, 'hadithCard not found'
    s = s.replace(old2, new2, 1)
    open(p, 'w', encoding='utf-8').write(s)
    print('hadith speak added')
