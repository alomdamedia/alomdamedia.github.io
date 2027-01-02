import os
html = '''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>دعواتي — نسخة خفيفة</title>
<meta name="robots" content="noindex">
<link rel="stylesheet" href="../app.css?v=20261228u">
</head>
<body style="display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0">
<div style="text-align:center;font-family:Tahoma,sans-serif;padding:24px">
  <p style="font-size:17px;font-weight:700;color:#0f4c3a">بنجهّز النسخة الخفيفة…</p>
  <p style="font-size:13px;color:#55605a;margin-top:8px">لو الصفحة مااتغيرتش لوحدها،
  <a href="../?nosw=1" style="color:#0f4c3a;font-weight:700">دوس هنا</a>.</p>
</div>
<script>location.replace('../?nosw=1');</script>
</body>
</html>
'''
os.makedirs('lite', exist_ok=True)
open('lite/index.html','w',encoding='utf-8').write(html)
print('lite stub written')
