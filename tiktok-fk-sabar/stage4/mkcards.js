const {chromium}=require('playwright');const fs=require('fs');
const CK='<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="27" fill="#22c55e"/><path d="M15 29l9 9 17-19" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const XX='<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="27" fill="#ef4444"/><path d="M18 18l20 20M38 18L18 38" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>';
const WR='<svg viewBox="0 0 56 56"><path d="M28 4L53 49H3Z" fill="#FFD60A" stroke="#FFD60A" stroke-width="4" stroke-linejoin="round"/><path d="M28 21v16" stroke="#111" stroke-width="6" stroke-linecap="round"/><circle cx="28" cy="43" r="3.6" fill="#111"/></svg>';
const HT='<svg viewBox="0 0 56 56"><path d="M28 50C8 36 4 24 4 17A12 12 0 0 1 28 12 12 12 0 0 1 52 17C52 24 48 36 28 50Z" fill="#ff4d6d"/></svg>';
const SH='<svg viewBox="0 0 56 56"><path d="M28 3L50 11V28C50 41 40 50 28 54 16 50 6 41 6 28V11Z" fill="#38bdf8"/><path d="M17 28l8 8 14-16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PH='<svg viewBox="0 0 56 56"><rect x="6" y="6" width="44" height="44" rx="12" fill="#22c55e"/><path d="M19 15c-3 0-4 3-3 7 2 8 10 17 18 19 4 1 7-1 7-4l-6-4-4 3c-4-2-8-6-10-10l3-4Z" fill="#fff"/></svg>';
const AR='<svg viewBox="0 0 56 56"><path d="M8 28h38M32 14l14 14-14 14" fill="none" stroke="#FFD60A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const row=(ic,t)=>`<div class="row"><i>${ic}</i><span>${t}</span></div>`;
const Y=t=>`<b class="y">${t}</b>`, R=t=>`<b class="r">${t}</b>`, G=t=>`<b class="g">${t}</b>`;
const cards={
 g01:`<div class="big">${R('Dizalimi')}</div><div class="sub">bukan <b class="y">sabar</b></div>`+row(XX,'Biar diri dizalimi')+row(XX,'Islam tak ajar macam tu'),
 g02:`<div class="tag">DEFINISI</div><div class="big">${Y('SABAR')} =</div>`+row(HT,'Mengawal emosi'),
 g03:`<div class="tag">SABAR ITU</div>`+row(XX,'Tidak bertindak melulu')+row(CK,'Terus berusaha')+row(CK,'Hadapi ujian'),
 g04:`<div class="big">${G('Bersabar')}</div><div class="ico" style="margin-top:14px">${CK}</div>`,
 g05:`<div class="tag">LANGKAH</div><div class="flow"><span>${Y('Tenang')}</span><i>${AR}</i><span>${Y('Berbincang')}</span></div><div class="sub">secara baik</div>`,
 g06:`<div class="tag red">AMARAN</div><div class="big">${R('Kezaliman')}</div><div class="sub">dalam rumah tangga</div>`,
 g07:`<div class="tag red">TANDA KEZALIMAN</div>`+row(WR,'Penderaan fizikal')+row(WR,'Penghinaan berterusan'),
 g08:`<div class="tag red">KESAN</div>`+row(WR,'Tekanan perasaan')+row(WR,'Anxiety disorder')+row(WR,'Depression disorder'),
 g09:`<div class="big">${R('Kezaliman')}</div><div class="plus">+</div><div class="big">${R('Kemudaratan')}</div>`,
 g10:`<div class="ico">${WR}</div><div class="big">${R('Ancaman')}</div><div class="sub">keselamatan</div>`,
 g11:`<div class="tag red">JANGAN DIBIARKAN</div>`+row(WR,'Pengabaian nafkah')+row(WR,'Penderaan emosi'),
 g12:`<div class="big">${Y('Islam')}</div><div class="sub">melarang ${R('kezaliman')}</div>`,
 g13:`<div class="tag">لَا ضَرَرَ وَلَا ضِرَارَ</div><div class="sub2">Jangan membalas</div><div class="sub2">${R('kemudaratan')} dengan</div><div class="sub2">${R('kemudaratan')}</div>`,
 g14:`<div class="tag">BANTUAN</div>`+row(SH,'Agensi luar')+row(SH,'Pakar & profesional'),
 g15:`<div class="tag">DAPATKAN BANTUAN</div><div class="ico">${PH}</div><div class="big">${Y('15999')}</div><div class="sub">Talian Kasih</div>`
};
const css=`@font-face{font-family:A;src:url(amiri.woff2);font-weight:700}
html,body{margin:0;background:transparent}*{box-sizing:border-box}
.card{position:absolute;left:110px;width:860px;top:600px;padding:48px 54px;border-radius:48px;background:linear-gradient(160deg,rgba(24,24,30,.86),rgba(10,10,14,.9));border:3px solid rgba(255,255,255,.18);box-shadow:0 30px 90px rgba(0,0,0,.65);font-family:Inter,sans-serif;color:#fff;text-align:center}
.tag{display:inline-block;font:900 36px/1 Inter;letter-spacing:.14em;color:#111;background:#FFD60A;border-radius:999px;padding:14px 30px;margin-bottom:30px}.tag.red{background:#ff3b30;color:#fff}
.big{font:900 112px/1.05 Inter}.sub{font:800 56px/1.2 Inter;color:rgba(255,255,255,.92);margin-top:8px}.sub2{font:900 64px/1.18 Inter}
.plus{font:900 70px/1 Inter;color:#fff;margin:8px 0}
.y{color:#FFD60A;font-weight:900}.r{color:#ff4b3e;font-weight:900}.g{color:#4ade80;font-weight:900}
.row{display:flex;align-items:center;gap:26px;text-align:left;font:900 58px/1.15 Inter;margin:22px 0}.row i{width:72px;height:72px;flex:none}.row svg,.ico svg{width:100%;height:100%}
.flow{display:flex;align-items:center;justify-content:center;gap:26px;font:900 78px/1.1 Inter}.flow i{width:80px;height:80px}.flow svg{width:100%;height:100%}
.ico{width:140px;height:140px;margin:0 auto 14px}.tag+.big,.tag+.sub2{margin-top:6px}
.tag[style]{}
.tag:lang(ar){}`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const [id,h] of Object.entries(cards)){
 const arab=id==='g13'?'.tag{font:700 70px/1.3 A,serif!important;letter-spacing:0;direction:rtl;background:none!important;color:#fff!important;padding:0 0 10px!important}':'';
 fs.writeFileSync('c.html',`<!doctype html><meta charset=utf-8><style>${css}${arab}</style><div class="card">${h}</div>`);
 await p.goto('file://'+process.cwd()+'/c.html');await p.evaluate(()=>document.fonts.ready);
 // vertikal tengah di sekitar y=860
 const bb=await p.evaluate(()=>{const e=document.querySelector('.card').getBoundingClientRect();return {h:e.height}});
 await p.evaluate(h=>{document.querySelector('.card').style.top=(860-h/2)+'px'},bb.h);
 await p.screenshot({path:id+'_full.png',omitBackground:true});}
await b.close()})()
