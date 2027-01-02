p = 'theme.js'
s = open(p, encoding='utf-8').read()

old_apply = """  function apply(t) {
    var dark = t === 'dark';
    document.documentElement.classList[dark ? 'add' : 'remove']('dark');
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', dark ? '#0f1512' : '#0f4c3a');
    var b = document.getElementById('themeBtn');
    if (b) b.setAttribute('aria-label', dark ? 'وضع نهاري' : 'وضع ليلي');
  }"""

new_apply = """  // ألوان البراند بتتحط inline من config.js، فلازم نحفظها ونرجّعها في الوضع النهاري
  var BRAND = null;
  function brand() {
    if (BRAND) return BRAND;
    var rs = document.documentElement.style;
    BRAND = {
      sand: rs.getPropertyValue('--sand'),
      sand2: rs.getPropertyValue('--sand2'),
      green: rs.getPropertyValue('--green'),
      green2: rs.getPropertyValue('--green2'),
      gold: rs.getPropertyValue('--gold')
    };
    return BRAND;
  }
  function apply(t) {
    var dark = t === 'dark';
    document.documentElement.classList[dark ? 'add' : 'remove']('dark');
    var b0 = brand(), rs = document.documentElement.style;
    if (dark) {
      rs.setProperty('--sand', '#0f1512');
      rs.setProperty('--sand2', '#141c18');
      rs.setProperty('--green', '#3fb98f');
      rs.setProperty('--green2', '#54cba2');
      rs.setProperty('--gold', '#e0c070');
    } else {
      if (b0.sand) rs.setProperty('--sand', b0.sand);
      if (b0.sand2) rs.setProperty('--sand2', b0.sand2);
      if (b0.green) rs.setProperty('--green', b0.green);
      if (b0.green2) rs.setProperty('--green2', b0.green2);
      if (b0.gold) rs.setProperty('--gold', b0.gold);
    }
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', dark ? '#0f1512' : (window.DW_CONFIG && window.DW_CONFIG.theme) || '#0f4c3a');
    var b = document.getElementById('themeBtn');
    if (b) b.setAttribute('aria-label', dark ? 'وضع نهاري' : 'وضع ليلي');
  }"""
assert old_apply in s
s = s.replace(old_apply, new_apply, 1)
open(p, 'w', encoding='utf-8').write(s)
print('theme apply patched')
