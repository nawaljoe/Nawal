const {chromium}=require('playwright');const fs=require('fs');
const d=JSON.parse(fs.readFileSync('items.json','utf8'));
const css=`html,body{margin:0;background:transparent}*{box-sizing:border-box}
.n{position:absolute;left:90px;top:292px;width:850px;padding:22px 30px 22px 38px;border-radius:26px;background:linear-gradient(160deg,rgba(22,22,28,.88),rgba(8,8,12,.9));border:2px solid rgba(255,255,255,.16);box-shadow:0 18px 50px rgba(0,0,0,.55);font-family:Inter,sans-serif;color:#fff;position:absolute}
.n:before{content:'';position:absolute;left:0;top:18px;bottom:18px;width:9px;border-radius:6px;background:#FFD60A}
.nm{font:900 37px/1.15 Inter;letter-spacing:.01em}.tt{font:700 26px/1.25 Inter;color:#FFD60A;margin-top:9px;letter-spacing:.03em}`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
fs.writeFileSync('n.html',`<!doctype html><meta charset=utf-8><style>${css}</style><div class="n"><div class="nm">ASLIENDAH BINTI KUSAI@MOHD ZAIRE</div><div class="tt">PENOLONG PENGARAH BAHAGIAN PEMBANGUNAN KELUARGA</div></div>`);
await p.goto('file://'+process.cwd()+'/n.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'nama_full.png',omitBackground:true});await b.close()})()
