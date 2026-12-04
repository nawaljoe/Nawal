const {chromium}=require('playwright');const fs=require('fs');
const d=JSON.parse(fs.readFileSync('items.json','utf8'));
const extra=`.r{color:#ff3b30}`;
const it={qcap:'<div class="cap">Apa beza <span class="y">sabar</span> dengan membiarkan diri <span class="y">dizalimi</span>?</div>',
 qpill:'<div class="pill"><span class="y">SABAR</span> <span style="color:#ff3b30">≠</span> <span class="y">DIZALIMI</span>?</div>'};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const [id,h] of Object.entries(it)){fs.writeFileSync('t1.html',`<!doctype html><meta charset=utf-8><style>${d.css}${extra}</style>${h}`);
await p.goto('file://'+process.cwd()+'/t1.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:id+'_full.png',omitBackground:true});}
await b.close()})()
