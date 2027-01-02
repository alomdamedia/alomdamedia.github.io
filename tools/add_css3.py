css = r"""
/* ختمة */
.kcard{padding:14px}
.krow{display:-webkit-box;display:-webkit-flex;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--line);font-size:13.5px}
.krow:last-child{border-bottom:0}
.kbar{height:10px;border-radius:999px;background:rgba(15,76,58,.10);overflow:hidden;margin-top:12px}
.kbar i{display:block;height:100%;background:var(--green);border-radius:999px;transition:width .2s}
.klab{font-size:12px;color:var(--gold);font-weight:700;margin-bottom:8px}
.jrow{display:-webkit-box;display:-webkit-flex;display:flex;align-items:center;gap:10px;width:100%;text-align:right;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin-bottom:8px}
.jrow.on{border-color:var(--green);background:rgba(15,76,58,.06)}
.jnum{width:30px;height:30px;-webkit-flex:0 0 30px;flex:0 0 30px;border-radius:10px;background:rgba(15,76,58,.07);color:var(--green);font-size:12px;display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;align-items:center;justify-content:center}
.jtxt{-webkit-box-flex:1;-webkit-flex:1;flex:1}
.jt{display:block;font-size:14px;font-weight:700;color:var(--ink)}
.js{display:block;font-size:11.5px;color:var(--ink2);margin-top:2px}
.jmark{color:var(--green);font-weight:800}
/* سجل الصلوات */
.scard{padding:14px;margin-bottom:12px}
.srow{display:-webkit-box;display:-webkit-flex;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--line)}
.srow:last-of-type{border-bottom:0}
.sname{font-size:13.5px;font-weight:700}
.sopts{display:-webkit-box;display:-webkit-flex;display:flex;gap:6px}
.sbtn{font-size:11.5px;padding:5px 9px}
.wrow{display:-webkit-box;display:-webkit-flex;display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:12px}
.wday{width:52px;-webkit-flex:0 0 52px;flex:0 0 52px;color:var(--ink2)}
.wbar{-webkit-box-flex:1;-webkit-flex:1;flex:1;height:9px;border-radius:999px;background:rgba(15,76,58,.10);display:-webkit-box;display:-webkit-flex;display:flex;overflow:hidden}
.wbar i{display:block;height:100%}
.wj{background:#0f4c3a}
.wt{background:#3fb98f}
.wl{background:#c9a227}
.wnum{width:34px;text-align:left;color:var(--ink2)}
html.dark .wbar,html.dark .kbar{background:rgba(234,240,236,.10)}
/* ورد اليوم */
.wcard2{padding:14px}
.wbar2{height:10px;border-radius:999px;background:rgba(15,76,58,.10);overflow:hidden}
.wbar2 i{display:block;height:100%;background:var(--green);border-radius:999px;transition:width .2s}
.wpct{font-size:12.5px;color:var(--ink2);margin:8px 0 12px}
.wpct b{color:var(--green);font-size:15px}
.wstep{display:-webkit-box;display:-webkit-flex;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 0;border-top:1px solid var(--line)}
.wstep.on .wt2{color:var(--green)}
.wst{display:-webkit-box;display:-webkit-flex;display:flex;align-items:center;gap:10px;-webkit-box-flex:1;-webkit-flex:1;flex:1}
.wnum2{width:26px;height:26px;-webkit-flex:0 0 26px;flex:0 0 26px;border-radius:50%;background:rgba(15,76,58,.08);color:var(--green);font-size:12px;display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;align-items:center;justify-content:center}
.wt2{font-size:13.5px;font-weight:700}
.ws2{font-size:11.5px;color:var(--ink2);margin-top:2px}
.wacts{display:-webkit-box;display:-webkit-flex;display:flex;gap:6px}
.wstreak2{margin-top:10px;font-size:12px;color:var(--ink2)}
html.dark .wnum2{background:rgba(234,240,236,.08)}
"""
p = 'features.css'
s = open(p, encoding='utf-8').read()
if '.kcard{' not in s:
    s += css
    open(p, 'w', encoding='utf-8').write(s)
print('css appended', '.kcard{' in open(p, encoding='utf-8').read())
