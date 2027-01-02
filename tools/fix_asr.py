p = 'prayer-calc.js'
s = open(p, encoding='utf-8').read()
old = "    var asrAngle = -atan2(1, shadow + tan(Math.abs(lat - sp.decl)));"
new = "    var asrAngle = atan2(1, shadow + tan(Math.abs(lat - sp.decl)));"
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('asr fixed')
