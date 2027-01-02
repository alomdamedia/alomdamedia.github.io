p = 'ibadat2.js'
s = open(p, encoding='utf-8').read()
old = "      var should = Math.min(30, Math.ceil(elapsed * perDay));"
new = "      var should = Math.min(30, Math.floor((elapsed - 1) * perDay));"
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('khatma pacing fixed')
