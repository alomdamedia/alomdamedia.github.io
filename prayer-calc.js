/* دعواتي — حساب مواقيت الصلاة على الجهاز (بدون نت) */
(function (global) {
  'use strict';
  var DEG = Math.PI / 180;
  function sin(d) { return Math.sin(d * DEG); }
  function cos(d) { return Math.cos(d * DEG); }
  function tan(d) { return Math.tan(d * DEG); }
  function asin(x) { return Math.asin(x) / DEG; }
  function acos(x) { return Math.acos(x) / DEG; }
  function atan2(y, x) { return Math.atan2(y, x) / DEG; }
  function fix(a, b) { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; }

  // اليوم اليولياني
  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  // ميل الشمس ومعادلة الزمن
  function sunPosition(jd) {
    var D = jd - 2451545.0;
    var g = fix(357.529 + 0.98560028 * D, 360);
    var q = fix(280.459 + 0.98564736 * D, 360);
    var L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360);
    var e = 23.439 - 0.00000036 * D;
    var RA = fix(atan2(cos(e) * sin(L), cos(L)) / 15, 24);
    var decl = asin(sin(e) * sin(L));
    var eqTime = q / 15 - RA;
    if (eqTime > 12) eqTime -= 24;
    if (eqTime < -12) eqTime += 24;
    return { decl: decl, eqTime: eqTime };
  }

  var METHODS = {
    5: { name: 'الهيئة المصرية العامة للمساحة', fajr: 19.5, isha: 17.5 },
    4: { name: 'أم القرى (مكة)', fajr: 18.5, isha: 0, ishaMinutes: 90 },
    3: { name: 'رابطة العالم الإسلامي', fajr: 18, isha: 17 },
    2: { name: 'كراتشي', fajr: 18, isha: 18 },
    1: { name: 'أمريكا الشمالية (ISNA)', fajr: 15, isha: 15 }
  };

  function hourAngle(angle, lat, decl) {
    var c = (sin(angle) - sin(lat) * sin(decl)) / (cos(lat) * cos(decl));
    if (c > 1 || c < -1) return null;
    return acos(c) / 15;
  }

  function fmt(h) {
    if (h == null || isNaN(h)) return '--:--';
    h = fix(h, 24);
    var total = Math.round(h * 60);
    var hh = Math.floor(total / 60) % 24;
    var mm = total % 60;
    return (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
  }

  /**
   * مواقيت الصلاة محليًا.
   * opts: {lat, lon, tz (بالساعات، مثل 2), date: Date, method: 5, school: 0 (شافعي) أو 1 (حنفي)}
   */
  function times(opts) {
    var lat = opts.lat, lon = opts.lon;
    var tz = opts.tz;
    if (tz == null) tz = -new Date().getTimezoneOffset() / 60;
    var d = opts.date || new Date();
    var jd = julian(d.getFullYear(), d.getMonth() + 1, d.getDate()) - lon / (15 * 24);
    var sp = sunPosition(jd);
    var m = METHODS[opts.method] || METHODS[5];

    var noon = 12 + tz - lon / 15 - sp.eqTime;

    var riseSet = hourAngle(-0.833, lat, sp.decl);
    var sunrise = riseSet == null ? null : noon - riseSet;
    var sunset = riseSet == null ? null : noon + riseSet;

    var fajrHA = hourAngle(-m.fajr, lat, sp.decl);
    var fajr = fajrHA == null ? null : noon - fajrHA;

    var isha = null;
    if (m.ishaMinutes) isha = sunset == null ? null : sunset + m.ishaMinutes / 60;
    else {
      var ishaHA = hourAngle(-m.isha, lat, sp.decl);
      isha = ishaHA == null ? null : noon + ishaHA;
    }

    var shadow = (opts.school === 1) ? 2 : 1;
    var asrAngle = atan2(1, shadow + tan(Math.abs(lat - sp.decl)));
    var asrHA = hourAngle(asrAngle, lat, sp.decl);
    var asr = asrHA == null ? null : noon + asrHA;

    var dhuhr = noon + 1 / 60; // دقيقة احتياط بعد الزوال

    return {
      Fajr: fmt(fajr), Sunrise: fmt(sunrise), Dhuhr: fmt(dhuhr),
      Asr: fmt(asr), Maghrib: fmt(sunset), Isha: fmt(isha),
      method: m.name, tz: tz
    };
  }

  global.dwPrayerCalc = { times: times, methods: METHODS };
})(window);
