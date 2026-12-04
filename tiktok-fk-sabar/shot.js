const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file:///tmp/arab/card.html');await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:'/tmp/arab/arab_card.png',omitBackground:true});await b.close()})()
