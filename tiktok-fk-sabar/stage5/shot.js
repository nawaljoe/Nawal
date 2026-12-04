const {chromium}=require('playwright');const fs=require('fs');
const S=JSON.parse(fs.readFileSync(__dirname+'/sprites.json','utf8'));
const css=`@font-face{font-family:A;src:url(amiri.woff2);font-weight:700}
html,body{margin:0;background:transparent}*{box-sizing:border-box}
.y{color:#FFC400}
.p{display:inline-block;position:absolute;left:100px;top:100px;font-family:Inter,sans-serif;font-weight:900;padding:.42em .95em;border-radius:999px;white-space:nowrap;box-shadow:0 10px 28px rgba(18,27,74,.28);letter-spacing:.01em}
.navy{background:none;color:#fff;box-shadow:none;text-shadow:0 3px 14px rgba(0,0,0,.6);padding:.2em .3em}.green{background:#2EB67D;color:#fff}.red{background:#E53935;color:#fff}.yellow{background:#FFC400;color:#18181c}
.lab{position:absolute;left:100px;top:100px;font:900 38px Inter;color:#fff;white-space:nowrap}
.big{position:absolute;left:100px;top:100px;font:900 120px/1 Inter;color:#fff}
.row{position:absolute;left:100px;top:100px;font:900 50px Inter;color:#fff;white-space:nowrap;padding:.3em .2em}
.ban{position:absolute;left:100px;top:100px;font:900 50px Inter;color:#fff;background:linear-gradient(180deg,#26262c,#131316);padding:.42em 1.2em .58em;border-radius:26px;box-shadow:0 12px 30px rgba(10,15,60,.45);border-bottom:6px solid #FFC400;white-space:nowrap}
.nm{position:absolute;left:100px;top:100px;width:900px}
.n1{display:inline-block;font:900 36px Inter;color:#fff;background:#18181c;padding:14px 26px 12px 30px;border-radius:12px 12px 0 0;border-left:8px solid #FFC400;box-shadow:0 8px 24px rgba(10,15,60,.35)}
.n2{display:block;width:fit-content;font:800 22px Inter;letter-spacing:.02em;color:#18181c;background:#fff;padding:11px 26px 10px 30px;border-radius:0 0 12px 12px;box-shadow:0 8px 24px rgba(10,15,60,.3)}
.ar{position:absolute;left:100px;top:100px;width:860px;text-align:center;background:linear-gradient(180deg,#26262c,#131316);padding:26px 30px 24px;border-radius:30px;box-shadow:0 14px 34px rgba(10,15,60,.45);border-bottom:6px solid #FFC400}
.a1{font:700 86px/1.5 A,serif;color:#fff;direction:rtl}.a2{font:700 28px Inter;color:#FFC400;margin-top:4px}`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:700},deviceScaleFactor:1});
for(const [id,h] of Object.entries(S)){fs.writeFileSync(__dirname+'/t.html',`<!doctype html><meta charset=utf-8><style>${css}</style>${h}`);
 await p.goto('file://'+__dirname+'/t.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:__dirname+'/'+id+'_raw.png',omitBackground:true});}
await b.close()})()
