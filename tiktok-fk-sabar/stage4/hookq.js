const {chromium}=require('playwright');const fs=require('fs');
const css=`html,body{margin:0;background:transparent}.hook{position:absolute;left:40px;width:900px;top:1090px;text-align:center;font:900 112px/1.04 Inter,sans-serif;color:#fff;-webkit-text-stroke:14px #000;paint-order:stroke fill;text-shadow:0 10px 26px rgba(0,0,0,.6)}.y{color:#FFD60A}.r{color:#ff3b30}`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
fs.writeFileSync('hq.html',`<!doctype html><meta charset=utf-8><style>${css}</style><div class="hook">Apa beza<br><span class="y">sabar</span> dengan<br><span class="r">dizalimi</span>?</div>`);
await p.goto('file://'+process.cwd()+'/hq.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'hookq_full.png',omitBackground:true});await b.close()})()
