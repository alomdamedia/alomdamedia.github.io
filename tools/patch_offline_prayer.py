import re

p = 'prayer.js'
s = open(p, encoding='utf-8').read()

# add a local-calculation fallback used when the API is unreachable
old = "  window.prayerToday = fetchTimings;"
new = """  /* لو النت قطع: نحسب المواقيت على الجهاز (نفس المعادلات الفلكية) */
  function localTimings(loc) {
    if (!window.dwPrayerCalc || loc.lat == null || loc.lon == null) return null;
    var t = window.dwPrayerCalc.times({
      lat: loc.lat, lon: loc.lon, method: settings.method, school: settings.school, date: new Date()
    });
    if (!t || !t.Fajr || t.Fajr === '--:--') return null;
    return {
      times: { Fajr: t.Fajr, Sunrise: t.Sunrise, Dhuhr: t.Dhuhr, Asr: t.Asr, Maghrib: t.Maghrib, Isha: t.Isha },
      place: loc.place || '',
      hijri: '',
      local: true,
      at: Date.now()
    };
  }

  function fetchTimingsOfflineSafe() {
    return fetchTimings().catch(function (err) {
      return resolveLoc().then(function (loc) {
        var lt = localTimings(loc);
        if (lt) return lt;
        throw err;
      });
    });
  }

  window.prayerToday = fetchTimingsOfflineSafe;
  window.prayerLocal = function () {
    return resolveLoc().then(function (loc) { return localTimings(loc); });
  };"""
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('offline fallback wired')

# index.html: load the calculator before prayer.js
p = 'index.html'
h = open(p, encoding='utf-8').read()
if 'prayer-calc.js' not in h:
    h = h.replace('<script src="prayer.js', '<script src="prayer-calc.js?v=20261235a"></script>\n<script src="prayer.js', 1)
h = re.sub(r'\?v=20261234[a-z]', '?v=20261235a', h)
open(p, 'w', encoding='utf-8').write(h)
print('calc script:', 'prayer-calc.js' in h)

# sw cache
p = 'sw.js'
w = open(p, encoding='utf-8').read()
w = w.replace("var CACHE = 'daawati-v35';", "var CACHE = 'daawati-v36';")
if 'prayer-calc.js' not in w:
    w = w.replace("  './prayer.js',", "  './prayer.js',\n  './prayer-calc.js',", 1)
open(p, 'w', encoding='utf-8').write(w)
print('sw ok')
