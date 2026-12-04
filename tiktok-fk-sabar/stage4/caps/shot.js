const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const d=JSON.parse(fs.readFileSync(__dirname+'/items.json','utf8'));
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const [id,h] of Object.entries(d.items)){
 fs.writeFileSync(__dirname+'/tmp.html',`<!doctype html><meta charset=utf-8><style>${d.css}</style>${h}`);
 await p.goto('file://'+__dirname+'/tmp.html');await p.evaluate(()=>document.fonts.ready);
 await p.screenshot({path:__dirname+'/'+id+'_full.png',omitBackground:true});}
await b.close()})()
