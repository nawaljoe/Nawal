/* Komik zakat pendapatan: every frame is drawn from time t (seconds). */
const I='#3a2440';
const st=(w=8)=>`stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const T=(x,y,s,t,c=I,a='middle')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="${a}">${t}</text>`;
const R=(x,y,w,h,f,r=0,sw=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${st(sw)}/>`;
const C=(x,y,r,f,sw=6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${st(sw)}/>`;
const G=(tr,c)=>`<g transform="${tr}">${c}</g>`;
const clamp=v=>Math.max(0,Math.min(1,v));
const back=p=>1+2.7*Math.pow(p-1,3)+1.7*Math.pow(p-1,2);
const sin=Math.sin;
/* pop in around (cx,cy) at second s */
const P=(t,s,cx,cy,c)=>{if(t<s)return'';const k=back(clamp((t-s)/.4));return G(`translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`,c);};
const num=(t,s,v,dec=0)=>(v*clamp((t-s)/.9)).toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec});

/* ---------- characters ---------- */
function eyes(m,t){
  if(m==='happy')return `<path d="M-90 0q35-50 70 0M20 0q35-50 70 0" fill="none" ${st(12)}/>`;
  const r=m==='shock'?14:24, blink=(t%3.1)<.13?.1:1;
  return [-58,58].map(x=>G(`translate(${x} 0) scale(1 ${blink})`,`<ellipse rx="34" ry="42" fill="#fff" ${st()}/><circle cx="3" cy="5" r="${r}" fill="#2a1b14"/><circle cx="-6" cy="-8" r="${r/2.6}" fill="#fff"/>`)).join('');
}
function mouth(m,t,talk){
  if(talk){const h=14+Math.abs(sin(t*13))*38;return `<ellipse cx="0" cy="100" rx="40" ry="${h}" fill="#8a2f45" ${st()}/>`;}
  return {happy:`<path d="M-55 75q55 80 110 0z" fill="#8a2f45" ${st()}/>`,worry:`<path d="M-60 95q20-28 40 0t40 0t40 0" fill="none" ${st(10)}/>`,
    shock:`<ellipse cx="0" cy="105" rx="34" ry="48" fill="#8a2f45" ${st()}/>`,calm:`<path d="M-40 85q40 35 80 0" fill="none" ${st(10)}/>`}[m];
}
const face=(m,t,talk)=>`${eyes(m,t)}${mouth(m,t,talk)}<ellipse cx="-112" cy="62" rx="30" ry="18" fill="#FF8FAB"/><ellipse cx="112" cy="62" rx="30" ry="18" fill="#FF8FAB"/>`;
const sweat=(x,y,t)=>{const d=(t*70+x)%80;return `<path d="M${x} ${y+d}q-28 46 0 60q28-14 0-60z" fill="#7FD6FF" ${st(6)} opacity="${1-d/100}"/>`;};
const body=c=>`<path d="M-140 330Q-125 130 0 130Q125 130 140 330Z" fill="${c}" ${st()}/>`;
function mat(x,y,k,m,t,{talk=false,env=false}={}){
  const jit=m==='shock'?sin(t*45)*5:0, tilt=sin(t*1.7)*2.5;
  return G(`translate(${x+jit} ${y+sin(t*2.4)*8}) scale(${k})`,
   body('#8FD0FF')+`<path d="M-45 145L0 270L45 145" fill="none" stroke="#C0392B" stroke-width="14"/>`+R(-35,260,70,60,'#fff',8)+
   G(`rotate(${tilt} 0 150)`,C(0,0,170,'#FFD3B0',8)+`<path d="M-170-20C-170-230 170-250 170-20Q100-120 10-95Q-100-50-170-20Z" fill="${I}" ${st()}/>`+face(m,t,talk))+
   (m==='worry'||m==='shock'?sweat(-195,-90,t)+sweat(195,-60,t):'')+
   (env?G(`rotate(${-12+sin(t*6)*5} 150 220)`,R(50,165,210,125,'#FFC94A',10,8)+`<path d="M50 170l105 68 105-68" fill="none" ${st(6)}/>`+T(155,275,34,'BONUS'))+C(65,265,36,'#FFD3B0',8):''));
}
function ina(x,y,k,m,t,{talk=false}={}){
  return G(`translate(${x} ${y+sin(t*2.1+1)*7}) scale(${k})`,
   body('#B89CFF')+G(`rotate(${sin(t*1.4)*2} 0 150)`,
   `<path d="M-215 210Q-200 150-195 0C-195-260 195-260 195 0Q200 150 215 210Q0 290-215 210Z" fill="#8F6AE0" ${st()}/><ellipse cy="15" rx="148" ry="155" fill="#FFD3B0" ${st()}/>`+
   face(m,t+1.3,talk)+`<g fill="none" ${st(7)}><circle cx="-58" r="52"/><circle cx="58" r="52"/><path d="M-8 0h16"/></g>`));
}
function kiko(x,y,k,t,{talk=false}={}){
  const wave=sin(t*6)*14;
  return G(`translate(${x} ${y+sin(t*3)*14}) rotate(${sin(t*2)*3}) scale(${k})`,
   `<path d="M-190 40q-90 0-100 100" fill="none" ${st(30)}/>`+G(`rotate(${wave} 190 0)`,`<path d="M190 0q80-20 75-130" fill="none" ${st(30)}/>`)+
   R(-200,-280,400,580,'#4FE0C8',90,8)+R(-155,-235,310,190,'#EFFFF5',36,8)+
   G('translate(0 -160) scale(.8)',eyes('calm',t+.7))+G('translate(0 -170) scale(.8)',mouth('happy',t,talk))+
   [0,1,2].map(i=>[0,1,2].map(j=>R(-148+i*108,5+j*85,80,60,(Math.floor(t*4)%9)===(i+j*3)?'#FF8FAB':j===2?'#FFB347':'#FFF6E0',22)).join('')).join(''));
}

/* ---------- backgrounds ---------- */
const cloud=(x,y,k)=>G(`translate(${x} ${y}) scale(${k})`,`<path d="M0 40q-40 0-35-30q5-28 40-20q10-40 55-30q35 8 30 38q40-5 40 22q0 22-35 20z" fill="#fff"/>`);
const coin=(x,y,k,t,o)=>G(`translate(${x} ${y+sin(t*1.8+o)*18}) scale(${k*(Math.abs(sin(t*1.5+o))*.5+.5)} ${k})`,C(0,0,34,'#FFC94A')+T(0,11,30,'RM'));
const spark=(x,y,t,o)=>{const k=.5+.5*Math.abs(sin(t*3+o));return G(`translate(${x} ${y}) scale(${k})`,`<path d="M0-30Q5-5 30 0Q5 5 0 30Q-5 5-30 0Q-5-5 0-30Z" fill="#fff" ${st(4)}/>`);};
const plant=(x,y,t)=>G(`translate(${x} ${y})`,[-55,-25,5,35,60].map((a,i)=>G(`rotate(${a+sin(t*1.5+i)*4})`,`<ellipse cy="-90" rx="30" ry="80" fill="${i%2?'#5CC47A':'#3FA964'}" ${st(5)}/>`)).join('')+`<path d="M-65 0H65L48 100H-48Z" fill="#E9825A" ${st(6)}/>`);
const mug=(x,y,t)=>[0,1,2].map(i=>`<path d="M${x+22+i*30} ${y-12}q${sin(t*3+i)*18}-30 0-55q${-sin(t*3+i)*18}-25 0-50" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>`).join('')+
  `<path d="M${x+110} ${y+25}q55 5 30 55q-12 20-35 15" fill="none" ${st(14)}/>`+R(x,y,115,125,'#FF5C93',18)+T(x+57,y+80,34,'KOPI','#fff');
function office(t){
  const cl=[0,1,2].map(i=>cloud(((t*22+i*180)%520)+60,690+i*75,.9)).join('');
  return `<rect width="1080" height="1920" fill="#BFE9FF"/>`+Array.from({length:12},(_,i)=>`<rect x="${i*96}" width="48" height="1560" fill="#fff" opacity=".18"/>`).join('')+
   /* window + city */
   R(60,620,470,520,'#8FD8FF',24,10)+`<clipPath id="win"><rect x="66" y="626" width="458" height="508" rx="18"/></clipPath><g clip-path="url(#win)">`+C(440,700,48,'#FFE066',0)+cl+
   [[70,970,70,170],[150,900,60,240],[225,1010,80,130],[320,860,45,280],[375,860,45,280],[440,960,90,180]].map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#7C8FD6"/>`+Array.from({length:Math.floor(h/45)},(_,i)=>`<rect x="${x+12}" y="${y+14+i*45}" width="${w-24}" height="14" fill="#FFF0A8" opacity="${(i+x)%3?.9:.3}"/>`).join('')).join('')+
   `</g><path d="M295 620v520M60 880h470" fill="none" ${st(10)}/>`+
   /* clock */
   C(880,700,85,'#fff',10)+G(`rotate(${t*60} 880 700)`,`<path d="M880 700V635" ${st(9)}/>`)+G(`rotate(${t*6} 880 700)`,`<path d="M880 700h45" ${st(12)}/>`)+
   /* shelf */
   R(690,1000,340,26,'#C98B55',8)+['#FF5C93','#4FE0C8','#FFC94A','#8F6AE0','#8FD0FF','#FF8F5C'].map((c,i)=>R(710+i*40,880+(i%3)*14,34,120-(i%3)*14,c,6,5)).join('')+G('translate(990 960) scale(.4)',plant(0,0,t))+
   R(690,1200,340,26,'#C98B55',8)+R(720,1095,110,105,'#FFF0A8',10)+T(775,1160,30,'ZAKAT')+C(930,1160,40,'#4FE0C8')+
   /* desk */
   `<rect y="1520" width="1080" height="400" fill="#E3A968"/><rect y="1520" width="1080" height="45" fill="#F2C185"/><path d="M0 1520H1080" ${st(10)}/>`+
   G('translate(140 1745)',plant(0,0,t))+R(330,1630,330,200,'#5b4a70',18)+R(350,1650,290,160,'#8FD0FF',8)+R(290,1830,410,34,'#C9C3D8',14)+
   [0,1,2,3].map(i=>`<rect x="${380+i*60}" y="${1770-30-i*22-sin(t*2+i)*8}" width="40" height="${30+i*22+sin(t*2+i)*8}" fill="#fff"/>`).join('')+
   mug(770,1700,t)+[0,1,2].map(i=>R(930,1800-i*24,110,22,'#FFC94A',11,5)).join('');
}
function home(t){
  return `<rect width="1080" height="1920" fill="#FFE8D6"/>`+Array.from({length:90},(_,i)=>`<circle cx="${(i%9)*130+(Math.floor(i/9)%2)*65}" cy="${Math.floor(i/9)*160+60}" r="9" fill="#FFC9A8"/>`).join('')+
   R(60,680,330,420,'#4C5FA8',20,10)+C(300,770,42,'#FFF0A8',0)+C(318,755,38,'#4C5FA8',0)+spark(140,760,t,0)+spark(200,900,t,2)+
   `<path d="M30 650q120 220 20 480h-20zM420 650q-120 220-20 480h20z" fill="#FF8FAB" ${st()}/>`+R(20,625,420,40,'#C98B55',20)+
   R(760,690,260,200,'#fff',12,10)+[810,890,970].map((x,i)=>C(x,770,30,'#FFD3B0',5)+`<path d="M${x-36} 870q36-90 72 0z" fill="${['#8FD0FF','#B89CFF','#4FE0C8'][i]}"/>`).join('')+
   `<path d="M900 1010v240" ${st(14)}/><path d="M820 1020l40-90h80l40 90z" fill="#FFC94A" ${st()}/><ellipse cx="900" cy="1035" rx="120" ry="40" fill="#FFF0A8" opacity="${.45+.2*sin(t*3)}"/>`+
   R(40,1230,1000,330,'#4FBFA8',60,10)+R(20,1360,130,240,'#3AA892',50,10)+R(930,1360,130,240,'#3AA892',50,10)+
   `<rect y="1550" width="1080" height="370" fill="#C98B55"/><path d="M0 1550H1080" ${st(10)}/><ellipse cx="540" cy="1760" rx="430" ry="120" fill="#8F6AE0" ${st()}/><ellipse cx="540" cy="1760" rx="310" ry="80" fill="#B89CFF"/>`+
   G('translate(100 1680) scale(.8)',plant(0,0,t))+mug(820,1620,t);
}
function burst(t,a,b){
  return `<rect width="1080" height="1920" fill="${a}"/>`+G(`translate(540 1000) rotate(${t*12})`,Array.from({length:18},(_,i)=>G(`rotate(${i*20})`,`<path d="M0 0L-150-1400H150Z" fill="${b}"/>`)).join(''))+
   Array.from({length:45},(_,i)=>{const x=(i*173)%1080,y=(i*311+t*(130+i%5*40))%2000-40;return G(`translate(${x} ${y}) rotate(${t*90+i*40})`,`<rect width="18" height="32" rx="5" fill="${['#FF5C93','#4FE0C8','#FFC94A','#8F6AE0'][i%4]}"/>`);}).join('');
}
const floats=t=>coin(80,520,1,t,0)+coin(1005,560,.9,t,2)+coin(560,1300,.7,t,4)+spark(1000,1330,t,1)+spark(70,1300,t,3);

/* ---------- speech bubble & panels ---------- */
function bub(t,s,x,y,w,h,lines,tx,ty,fs=58){
  const m=Math.max(x+80,Math.min(x+w-80,tx));
  return P(t,s,tx,ty,`<path d="M${x+50} ${y}H${x+w-50}Q${x+w} ${y} ${x+w} ${y+50}V${y+h-50}Q${x+w} ${y+h} ${x+w-50} ${y+h}H${m+45}L${tx} ${ty}L${m-35} ${y+h}H${x+50}Q${x} ${y+h} ${x} ${y+h-50}V${y+50}Q${x} ${y} ${x+50} ${y}Z" fill="#fff" ${st()}/>`+
    lines.map((l,i)=>T(x+w/2,y+h/2+fs*.34+(i-(lines.length-1)/2)*fs*1.3,fs,l)).join(''));
}
const tag=(t,s,y,txt,c,fs=44)=>P(t,s,510,y+60,G(`translate(510 ${y+60}) scale(${1+.03*sin(t*6)}) translate(-510 ${-y-60})`,R(90,y,840,120,c,40,8)+T(510,y+60+fs*.35,fs,txt,'#fff')));
const head=(t,y,txt,c,fs=58)=>P(t,0.1,510,y,R(90,y-75,840,110,'#fff',55,8)+T(510,y,fs,txt,c));
const note=R(100,1455,830,66,'#fff',33,4)+T(515,1500,30,'Contoh ikut kadar Johor. Semak nisab &amp; kadar semasa.');
const during=(t,a,b)=>t>=a&&t<b;

/* ---------- scenes: [duration, draw(local t)] ---------- */
const SCENES=[
[4.5,t=>office(t)+bub(t,.5,70,200,900,330,['Gaji RM5K...','zakat kau berapa?'],680,640,78)+kiko(700,930,1,t,{talk:during(t,.6,2.8)})+mat(300,1090,1,'worry',t,{env:true})+tag(t,2.6,1400,'JANGAN SWIPE KALAU DAH TAHU 👀','#FF5C93',40)],
[4.5,t=>burst(t,'#FFE066','#FFF0A8')+P(t,.1,510,260,G(`translate(510 300) rotate(${sin(t*8)*3})`,`<text y="0" font-size="130" text-anchor="middle" fill="#E0447A" stroke="#fff" stroke-width="18" paint-order="stroke">KA-CHING! 💰</text>`))+bub(t,.8,90,400,860,320,['BONUS MASUK!','Rezeki anak soleh!'],510,820,70)+mat(510,1070,1.5,'happy',t,{talk:during(t,.9,3.2),env:true})+coin(130,900,1.3,t,0)+coin(920,880,1.5,t,2)+coin(150,1350,1,t,3)+coin(900,1400,1.2,t,5)],
[7,t=>office(t)+bub(t,.3,70,180,620,280,['Alhamdulillah.','Zakat dah kira?'],640,590,62)+kiko(720,880,1,t,{talk:during(t,.4,2.5)})+bub(t,2.8,70,520,400,240,['Errr... RM50','cukup kot?'],270,860,50)+mat(300,1100,.95,'worry',t,{talk:during(t,2.9,4.8)})+P(t,5.2,510,1480,R(240,1420,540,120,'#fff',60)+T(510,1505,70,'KRIK... KRIK...'))],
[8,t=>office(t)+`<rect width="1080" height="1520" fill="#FF8F8F" opacity=".45"/>`+floats(t)+head(t,240,'CARA 1: TANPA TOLAKAN','#C0392B',56)+
  P(t,.6,520,540,R(80,280,880,520,'#fff',36,10)+T(520,380,48,'Pendapatan setahun')+T(520,450,36,'(gaji + elaun + bonus)')+T(520,560,96,'RM'+num(t,.9,72700))+(t>2.6?T(520,650,60,'× 2.5%'):'')+(t>3.8?T(520,750,90,'= RM'+num(t,3.8,1817.5,2),'#C0392B'):''))+
  bub(t,5.2,90,850,480,150,['MAK AIII! 😱'],330,1070,62)+mat(340,1220,.95,t>5?'shock':'worry',t,{talk:false})+kiko(780,1200,.7,t,{talk:during(t,.8,4.8)})],
[5.5,t=>home(t)+bub(t,.5,70,200,900,360,['Relaks bang.','Ada cara','DENGAN TOLAKAN ✨'],640,660,68)+ina(660,960,1.25,'calm',t,{talk:during(t,.6,3.6)})+mat(230,1170,.8,t>3.6?'happy':'shock',t)+spark(1000,700,t,0)+spark(420,680,t,2)+tag(t,3.8,1360,'Tengok caranya 👇','#8F6AE0',50)],
[11,t=>home(t)+head(t,200,'TOLAKAN DIBENARKAN 📌',I)+P(t,.3,520,700,R(80,240,880,930,'#fff',36,10))+
  [['Diri sendiri','9,000'],['Isteri','3,000'],['Anak (4 orang)','4,000'],['Mak ayah','2,400'],['Sekolah anak','1,200'],['Ubat anak','2,400'],['Tabung Haji','600'],['KWSP','1,800']].map((r,i)=>{const s=.9+i*.85;if(t<s)return'';const dx=(1-back(clamp((t-s)/.4)))*-200;
    return G(`translate(${dx} 0)`,(t<s+.85?R(105,278+i*88,830,76,'#FFF0A8',20,0).replace(/stroke[^/]*/,''):'')+T(130,330+i*88,46,r[0],I,'start')+T(910,330+i*88,46,'RM'+r[1],I,'end'));}).join('')+
  P(t,8,520,1080,`<path d="M120 1020H920" ${st()}/>`+T(130,1110,52,'JUMLAH','#C0392B','start')+T(910,1110,60,'RM'+num(t,8,24400),'#C0392B','end'))+
  ina(270,1300,.55,'happy',t,{talk:during(t,.9,8.8)})+P(t,9.2,690,1300,R(480,1240,460,100,'#FF5C93',50)+T(710,1308,50,'SCREENSHOT NI!','#fff'))+note],
[8.5,t=>office(t)+`<rect width="1080" height="1520" fill="#8FE3A8" opacity=".45"/>`+floats(t)+head(t,240,'CARA 2: DENGAN TOLAKAN','#1D7A4F',54)+
  P(t,.4,520,590,R(80,280,880,620,'#fff',36,10)+T(520,390,56,'RM72,700 − RM24,400')+(t>1.6?T(520,500,80,'= RM'+num(t,1.6,48300)):'')+(t>3?T(520,600,60,'× 2.5%'):'')+(t>3.8?T(520,720,54,'Zakat setahun')+T(520,840,108,'RM'+num(t,3.8,1207.5,2),'#1D7A4F'):''))+
  bub(t,5.6,90,950,520,200,['Cukup nisab,','wajib zakat ya!'],690,1150,50)+kiko(750,1230,.65,t,{talk:during(t,5.7,7.6)})+mat(260,1280,.6,t>4.5?'happy':'calm',t)+(t>4.5?spark(150,800,t,0)+spark(900,800,t,2):'')+note],
[6.5,t=>home(t)+bub(t,.3,70,190,900,270,['Sebulan RM100.63 je?','Boleh ni! 😄'],300,590,66)+bub(t,3,430,540,540,220,['Kopi abang tu','kurangkan sikit.'],750,840,52)+mat(310,1100,1.1,t>3.8?'shock':'happy',t,{talk:during(t,.4,2.6)})+ina(750,1140,1,'calm',t,{talk:during(t,3.1,5.2)})],
[7,t=>burst(t,'#FFC9DD','#FFE3EF')+head(t,230,'KORANG PILIH MANA?',I,66)+P(t,.6,510,395,R(80,280,880,230,'#fff',36,10)+T(510,375,52,'A: Tanpa tolakan')+T(510,465,64,'RM1,817.50','#C0392B'))+P(t,1.5,510,655,R(80,540,880,230,'#fff',36,10)+T(510,635,52,'B: Dengan tolakan')+T(510,725,64,'RM1,207.50','#1D7A4F'))+
  P(t,2.6,510,850,R(190,800,640,100,'#fff',50)+T(510,872,60,'Komen A atau B 👇'))+kiko(770,1140,.65,t)+mat(250,1170,.65,'happy',t,{talk:during(t,2.6,5.5)})+ina(500,1180,.62,'happy',t)+tag(t,3.8,1360,'SAVE &amp; SHARE kat member 🔖','#FF5C93',44)]
];
const DURATION=SCENES.reduce((a,s)=>a+s[0],0);
function draw(t){
  let s=0,i=0;while(i<SCENES.length-1&&t>=s+SCENES[i][0])s+=SCENES[i++][0];
  const l=t-s, wipe=i&&l<.35?`<circle cx="540" cy="960" r="${1200*(1-l/.35)}" fill="#fff"/>`:'';
  return SCENES[i][1](l)+wipe;
}
