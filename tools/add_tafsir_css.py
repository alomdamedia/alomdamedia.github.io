css = r"""
/* وضع التفسير */
.ayah.tmode{line-height:1.9}
.aycard{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:10px}
.ayspan{font-family:"KFGQPC HAFS Uthmanic Script","Noto Naskh Arabic","Geeza Pro",serif;font-size:var(--qfs,25px);line-height:2.05;text-align:justify;color:var(--ink)}
.aytaf{margin-top:8px;padding-top:8px;border-top:1px dashed var(--line);font-size:13.5px;line-height:1.95;color:var(--ink2)}
.tafbox{margin-top:10px;padding-top:10px;border-top:1px dashed var(--line)}
.tafhead{font-size:12px;font-weight:800;color:var(--gold);margin-bottom:4px}
.taftxt{font-size:13.5px;line-height:1.95;color:var(--ink2)}
.chip.on{background:var(--green);color:#fff}
html.dark .chip.on{background:#3fb98f;color:#08130f}
"""
p = 'features.css'
s = open(p, encoding='utf-8').read()
if '.aycard{' not in s:
    s += css
    open(p, 'w', encoding='utf-8').write(s)
print('tafsir css', '.aycard{' in open(p, encoding='utf-8').read())
