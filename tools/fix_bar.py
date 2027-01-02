p = 'features.css'
s = open(p, encoding='utf-8').read()

# remove the conflicting margin-top rule (app.css already offsets topbar + view)
s = s.replace("body.has-inapp #topbar{margin-top:var(--inapp-h,56px)}\n", "")

# tighter bar styling
old_bar = """#inappBar{position:fixed;top:0;right:0;left:0;z-index:140;background:#3a2f10;color:#ffe9b0;
  display:-webkit-box;display:-webkit-flex;display:flex;align-items:center;gap:8px;padding:9px 10px;
  font-size:12px;line-height:1.5;box-shadow:0 6px 16px rgba(0,0,0,.25)}"""
new_bar = """#inappBar{position:fixed;top:0;right:0;left:0;z-index:140;background:#3a2f10;color:#ffe9b0;
  display:-webkit-box;display:-webkit-flex;display:flex;align-items:center;gap:6px;padding:6px 8px;
  font-size:11px;line-height:1.45;box-shadow:0 6px 16px rgba(0,0,0,.25);
  padding-top:calc(6px + env(safe-area-inset-top))}"""
s = s.replace(old_bar, new_bar, 1)
s = s.replace(".ib-txt b{display:block;font-size:12.5px;color:#fff3cf}", ".ib-txt b{display:block;font-size:11.5px;color:#fff3cf}")
s = s.replace("""#inappBar button{font:inherit;font-size:11.5px;font-weight:700;color:#3a2f10;background:#ffd979;
  border-radius:999px;padding:7px 11px}""",
"""#inappBar button{font:inherit;font-size:11px;font-weight:700;color:#3a2f10;background:#ffd979;
  border-radius:999px;padding:6px 9px;white-space:nowrap}""")
open(p, 'w', encoding='utf-8').write(s)
print('bar tightened, margin rule removed:', 'margin-top:var(--inapp-h' not in s)
