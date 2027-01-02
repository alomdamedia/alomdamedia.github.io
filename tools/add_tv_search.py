import json
sp = 'data/search.json'
s = json.load(open(sp, encoding='utf-8'))
tv = json.load(open('data/tv.json', encoding='utf-8'))
have = {e[0] for e in s['p'] if isinstance(e, list) and e[-1] == 'tv'}
for c in tv['channels']:
    if c['name'] not in have:
        s['p'].append([c['name'], 'تلفزيون', c['cat'] + ' — بث مباشر', 'tv'])
json.dump(s, open(sp, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('p', len(s['p']), 'tv', sum(1 for e in s['p'] if isinstance(e, list) and e[-1] == 'tv'))
