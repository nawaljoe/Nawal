const {chromium}=require('playwright');const fs=require('fs');
const d=JSON.parse(fs.readFileSync('caps2_items.json','utf8'));
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const [id,h] of Object.entries(d.items)){fs.writeFileSync('caps2/t.html',`<!doctype html><meta charset=utf-8><style>${d.css}</style>${h}`);
await p.goto('file://'+process.cwd()+'/caps2/t.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'caps2/'+id+'_full.png',omitBackground:true});}
await b.close()})()
