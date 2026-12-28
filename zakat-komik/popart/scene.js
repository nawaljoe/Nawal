const clamp=x=>Math.max(0,Math.min(1,x));
const back=x=>{x=clamp(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
const ease=x=>1-Math.pow(1-clamp(x),3);
const pop=(t,t0,cx,cy,c,d=.3)=>t<t0?'':`<g transform="translate(${cx} ${cy}) scale(${Math.max(.01,back((t-t0)/d))}) translate(${-cx} ${-cy})">${c}</g>`;
const slide=(t,t0,dx,dy,c,d=.4)=>t<t0?'':`<g transform="translate(${dx*(1-back((t-t0)/d))} ${dy*(1-back((t-t0)/d))})">${c}</g>`;
const shake=(t,t0,c,a=18)=>{const u=t-t0;if(u<0||u>.45)return c;const k=a*(1-u/.45);return `<g transform="translate(${Math.sin(u*90)*k} ${Math.cos(u*70)*k})">${c}</g>`;};
const bob=(t,p=0)=>Math.sin(t*3.2+p)*7;
const C=(x,y,k,c,t,p=0)=>G(x,y+bob(t,p),k,c);
const L=(i,n=0)=>TM.lines.filter(l=>l.scene===i)[n];
const confetti=(t,t0)=>t<t0?'':Array.from({length:70},(_,i)=>{const u=t-t0,x=(i*173)%880+100,y=340+((i*97)%400)-300+u*(260+(i%7)*60);return y>330&&y<1390?`<rect x="${x+Math.sin(u*4+i)*24}" y="${y}" width="18" height="30" fill="${['#FFD11F','#1E9E54','#0B3BC4','#D3121F','#fff'][i%5]}" transform="rotate(${i*40+u*260} ${x} ${y})"/>`:''}).join('');
const card=(i,[n,v])=>{const y=390+i*200;return `<rect x="142" y="${y+10}" width="800" height="160" fill="${I}"/><rect x="132" y="${y}" width="800" height="160" fill="#fff" ${st(7)}/>`+H(410,y+68,44,n)+H(410,y+132,54,v,'#D3121F')+tick(840,y+80);};
const cards=(t,at,a)=>a.map((r,i)=>slide(t,at[i]-.12,i%2?900:-900,0,card(i,r),.35)).join('');
const scenesDef=[
(t,s,ev)=>['blue','yellow',cap('ABANG MAT DAPAT BONUS...'),
  slide(t,s,-700,0,C(540,850,1.7,mat('smirk','hold'),t),.7)+pop(t,s+.6,540,425,box(360,'BONUS RM4,000','#0B3BC4'))+
  pop(t,ev.stamp,540,570,`<g transform="rotate(-10 540 560)"><rect x="250" y="500" width="580" height="140" fill="#fff" stroke="#D3121F" stroke-width="14"/>${H(540,602,96,'RAHSIA!','#D3121F')}</g>`,.22)],
(t,s)=>{const z=1+ease((t-s)/.5)*.3;return ['yellow','blue',cap('KANTOI DENGAN BINI!'),
  G(360,830,1.75*z,mat('shock','down'))+slide(t,s+.15,500,0,C(810,900,1.35,ina('smirk',false),t))+pop(t,s+.05,520,490,burst(520,490,400,170,'#D3121F')+H(520,530,104,'ALAMAK!','#FFD11F',18,I,-5))];},
(t,s)=>{const a=L(2).start;return ['red','red',cap('KIKO BONGKAR RAHSIA'),
  C(330,900,1.45,mat(t>a+1.8?'worry':'shock','down'),t)+slide(t,s,0,800,C(760,1090,1.6,kiko(),t*2),.5)+pop(t,a,540,510,bubble(140,360,800,300,['Bonus 4 ribu, kak!',t>a+1.7?'Zakat BELUM KIRA!':' '],720,820,60))];},
(t,s)=>['yellow','blue',cap('EDISI GAJI RM5,000'),
  `<g transform="translate(540 800) rotate(${(1-ease((t-s)/.7))*-200}) scale(${Math.max(.01,back((t-s)/.6))}) translate(-540 -800)">${burst(540,800,450,430,'#FFF9EC')}${H(540,690,104,'ZAKAT','#D3121F')}${H(540,810,84,'PENDAPATAN','#0B3BC4')}${H(540,930,60,'KIRA 2 CARA')}</g>`+slide(t,s+.4,0,500,C(540,1190,.8,kiko(),t*2)),false],
(t,s,ev)=>{const m=L(4,1).start,fall=ease((t-m-.15)/.3);return ['red','yellow',cap('CARA 1: TANPA TOLAKAN'),shake(t,m+.4,
  pop(t,ev.s5[0],540,435,box(370,'RM72,700',I,'#fff',76))+pop(t,ev.s5[1],540,595,box(530,'× 2.5%','#0B3BC4'))+pop(t,ev.s5[2],540,755,box(690,'RM'+(1817.5*ease((t-ev.s5[2])/.8)).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),'#fff','#D3121F',80))+
  (t<m+.15?C(360,1060,.75,mat('worry','down'),t):`<g transform="translate(${360} ${1060+210*fall}) rotate(${-90*fall}) scale(${.75+.3*fall})">${mat('shock','down')}</g>`)+pop(t,m+.45,720,960,H(720,980,80,'GEDEBUK!','#D3121F',16,'#fff',8),.22))];},
(t,s,ev)=>{const n=ev.count.filter(x=>t>=x).length;return ['blue','red',cap('KOMEN TEKAAN KORANG!'),
  pop(t,s,540,540,burst(540,540,390,190,'#FFF9EC')+H(540,570,72,'TEKA DULU!','#D3121F'))+(n?pop(t,ev.count[n-1],540,780,H(540,830,190,String(4-n),'#FFD11F',24,I),.2):'')+C(540,1070,1.35,ina(n?'happy':'smirk',true),t)];},
(t,s,ev)=>['yellow','blue',cap('TOLAKAN DIBENARKAN'),cards(t,ev.c7,[['DIRI SENDIRI','RM9,000'],['ISTERI','RM3,000'],['4 ORANG ANAK','RM4,000'],['MAK AYAH','RM2,400']])],
(t,s,ev)=>['blue','red',cap('JUMLAH TOLAKAN: RM24,400'),cards(t,ev.c8,[['SEKOLAH ANAK','RM1,200'],['UBAT ANAK','RM2,400'],['TABUNG HAJI','RM600'],['KWSP','RM1,800']])+pop(t,ev.c8[3]+1,540,1290,burst(540,1290,330,120,'#FFD11F')+H(540,1315,66,'RM24,400','#D3121F'))],
(t,s,ev)=>{const a=ev.s9;return ['red','blue',cap('CARA 2: DENGAN TOLAKAN'),
  pop(t,a[0],540,425,box(360,'RM72,700',I))+pop(t,a[1]-.15,540,550,arrowD(505))+pop(t,a[1],540,655,box(590,'− RM24,400','#D3121F'))+pop(t,a[2]-.15,540,780,arrowD(735))+pop(t,a[2],540,885,box(820,'RM48,300','#0B3BC4'))+pop(t,a[3]-.15,540,1010,arrowD(965))+pop(t,a[3],540,1115,box(1050,'× 2.5%',I,'#FFD11F'))+C(150,1190,.45,kiko(),t)+C(930,1100,.55,mat('happy','down'),t,2)];},
(t,s,ev)=>['yellow','red',cap('SEBULAN RM100.63','KALAU CUKUP NISAB'),
  pop(t,s,540,640,burst(540,640,450,280,'#FFF9EC')+H(540,600,50,'ZAKAT SETAHUN'))+pop(t,ev.ans,540,690,H(540,720,100,'RM1,207.50','#1E9E54'))+C(350,990,1.15,mat('happy','thumb'),t)+C(770,1140,1.2,kiko(),t,2)+confetti(t,ev.ans)],
(t,s)=>{const a=L(10,0).start,b=L(10,1).start;return ['blue','yellow',cap('BAKI BONUS NAK BUAT APA?'),
  C(300,900,1.55,mat(t>b+.9?'worry':'happy','down'),t)+C(790,990,1.45,ina('smirk',false),t,2)+pop(t,a,330,455,bubble(110,345,440,220,['Boleh beli','joran?'],290,690,54))+pop(t,b,740,625,bubble(520,520,440,210,[t>b+.9?'Boleh. Lepas':'Boleh.',t>b+.9?'beli beras.':' '],780,775,46))];},
(t,s)=>{const k=L(11,1).start,m=L(11,2).start;return ['red','blue',cap('SAVE &amp; SHARE','CONTOH KADAR JOHOR'),shake(t,m,
  pop(t,s,540,500,H(540,450,66,'KONGSI DENGAN','#fff',18,I,-3)+H(540,560,82,'MEMBER ANDA!','#FFD11F',18,I,-3))+C(240,980,1.05,mat(t>k?'shock':'happy','down'),t)+C(560,990,1.05,ina('happy',false),t,2)+C(850,1230,1.05,kiko(),t,4)+
  (t<m?pop(t,k,730,720,bubble(500,620,460,200,['Saya dah tag','bini dia.'],830,950,44)):pop(t,m,540,740,burst(540,740,390,150,'#D3121F')+H(540,775,100,'KIKOOO!','#FFD11F',16,I,-4))))];}
];
const who={nar:['NARATOR','#FFF9EC'],mat:['MAT','#8CC3EA'],ina:['KAK INA','#D9C7FF'],kiko:['KIKO','#8FF0DD']};
function wrap(text){const out=[''];for(const w of text.split(' ')){const i=out.length-1;if((out[i]+' '+w).trim().length>24)out.push(w);else out[i]=(out[i]+' '+w).trim();}return out;}
function subtitle(t){const l=TM.lines.find(l=>t>=l.start-.05&&t<l.end+.1);if(!l)return '';
  const rows=wrap(l.text),pages=[];for(let i=0;i<rows.length;i+=2)pages.push(rows.slice(i,i+2));
  const total=l.text.length;let u=clamp((t-l.start)/(l.end-l.start-.15))*total,pg=pages[pages.length-1];
  for(const p of pages){const n=p.join(' ').length+1;if(u<=n){pg=p;break;}u-=n;}
  const [name,col]=who[l.who];
  return H(540,1660,34,name,col,10,I)+pg.map((r,i)=>H(540,1722+i*62,50,r.replace('&','&amp;'),'#fff',14,I)).join('');}
function render(t){
  const i=Math.max(0,TM.scenes.findIndex(([a,b])=>t>=a&&t<b));
  const idx=t>=TM.dur?scenesDef.length-1:i,[s]=TM.scenes[idx];
  const l=TM.lines.find(l=>t>=l.start&&t<l.end),amp=TM.env[Math.floor(t*30)]||0;
  for(const k in TALK)TALK[k]=l&&l.who===k?amp:0;
  const [bg,inner,caption,art,top]=scenesDef[idx](t,s,TM.ev);
  const flash=idx?Math.max(0,1-(t-s)/.14):0;
  return `<defs><pattern id="ht" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3.2" fill="#000" opacity=".09"/></pattern></defs>`+
    frame(bg,inner,pop(t,s,540,1500,caption,.25),art,top!==false)+subtitle(t)+(flash?`<rect width="1080" height="1920" fill="#fff" opacity="${flash*.8}"/>`:'');
}
