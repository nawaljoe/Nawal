import json, re, html, subprocess
CAPS=json.load(open('caps_src.json'))
KEY=re.compile(r'(\w*(?:sabar|zalim|islam)\w*)',re.I)
def hl(t):
    t=html.escape(t); return KEY.sub(r'<span class="y">\1</span>',t)
CSS="""@font-face{font-family:A;src:url(amiri.woff2);font-weight:700}
html,body{margin:0;background:transparent}*{box-sizing:border-box}
.y{color:#FFD60A}
.cap{position:absolute;left:50px;width:880px;bottom:450px;text-align:center;font:900 66px/1.14 Inter,sans-serif;color:#fff;
 -webkit-text-stroke:9px #000;paint-order:stroke fill;word-spacing:.09em;text-wrap:balance;text-shadow:0 6px 16px rgba(0,0,0,.55)}
.hook{position:absolute;left:40px;width:1000px;top:1130px;text-align:center;font:900 158px/1.04 Inter,sans-serif;color:#fff;-webkit-text-stroke:18px #000;paint-order:stroke fill;text-shadow:0 10px 26px rgba(0,0,0,.6)}
.pill{position:absolute;left:90px;width:800px;top:560px;text-align:center;font:900 56px/1.2 Inter,sans-serif;color:#fff;background:rgba(0,0,0,.52);border-radius:30px;padding:20px 28px;
 -webkit-text-stroke:7px #000;paint-order:stroke fill;border:3px solid rgba(255,255,255,.18)}
.pill small{display:block;font-size:44px;-webkit-text-stroke:5px #000}
.ic{display:inline-block;width:56px;height:56px;vertical-align:-9px;margin:0 10px}
.credit{position:absolute;left:40px;top:92px;font:800 27px/1 Inter,sans-serif;color:rgba(255,255,255,.88);text-shadow:0 2px 6px #000,0 0 3px #000;-webkit-text-stroke:0}
.ar{position:absolute;left:90px;right:90px;top:635px;text-align:center;direction:rtl;font:700 92px/1.5 A,serif;color:#fff;text-shadow:0 3px 14px rgba(0,0,0,.85),0 0 3px #000}
"""
CHK='<svg class="ic" viewBox="0 0 56 56"><circle cx="28" cy="28" r="27" fill="#22c55e"/><path d="M15 29l9 9 17-19" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
CRS='<svg class="ic" viewBox="0 0 56 56"><circle cx="28" cy="28" r="27" fill="#ef4444"/><path d="M18 18l20 20M38 18L18 38" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>'
items={}
for i,(a,b,t,_) in enumerate(CAPS):
    items[f'cap{i:02d}']=f'<div class="cap">{hl(t)}</div>'
items['hook']='<div class="hook">Kena <span class="y">sabar</span><br>je ke?</div>'
items['t_sabar']=f'<div class="pill"><span class="y">SABAR</span> = tenang + berbincang{CHK}</div>'
items['t_zalim']=f'<div class="pill">{CRS}Ini bukan <span class="y">sabar</span>.<br>Ini <span class="y">kezaliman</span>.</div>'
items['t_help']='<div class="pill" style="top:520px">Perlukan bantuan?<small><span class="y">Talian Kasih 15999</span></small><small>Pejabat Agama Daerah</small></div>'
items['credit']='<div class="credit">Klip: Suamiku Anak Mak</div>'
items['arab']='<div class="ar">لَا ضَرَرَ وَلَا ضِرَارَ</div>'
json.dump({'css':CSS,'items':items},open('caps/items.json','w'),ensure_ascii=False)
