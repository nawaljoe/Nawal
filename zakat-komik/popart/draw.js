const TALK={mat:0,ina:0,kiko:0};
const talk=(w,m)=>TALK[w]>.08?`<ellipse cx="0" cy="66" rx="${18+TALK[w]*8}" ry="${5+TALK[w]*24}" fill="#7d2b36" stroke="#1d1620" stroke-width="5"/>`:mouth(m);
const I='#1d1620';
const st=(w=6)=>`stroke="${I}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const p=(d,f,w=6)=>`<path d="${d}" fill="${f}" ${st(w)}/>`;
const l=(d,w=6)=>`<path d="${d}" fill="none" ${st(w)}/>`;
const sh=d=>`<path d="${d}" fill="#000" opacity=".16"/>`;
const T=(x,y,s,t,c=I)=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="middle">${t}</text>`;
const limb=(d,c,w)=>`<path d="${d}" fill="none" stroke="${I}" stroke-width="${w+12}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const hand=(x,y,s='#E5A97E')=>`<circle cx="${x}" cy="${y}" r="23" fill="${s}" ${st()}/>`;
const eye=(x,y,m)=>m==='happy'?l(`M${x-17} ${y+4}q17-22 34 0`,7):`<ellipse cx="${x}" cy="${y}" rx="17" ry="${m==='shock'?21:15}" fill="#fff" ${st(4)}/><circle cx="${x+2}" cy="${y+1}" r="${m==='shock'?5:9}" fill="${I}"/><circle cx="${x-2}" cy="${y-4}" r="3" fill="#fff"/>`;
const mouth=m=>({happy:p('M-34 48Q0 100 36 46Z','#7d2b36',5)+`<path d="M-24 52Q0 62 26 51" stroke="#fff" stroke-width="9" fill="none"/>`,worry:l('M-28 68q14-14 28 0t30-3'),shock:`<ellipse cx="2" cy="68" rx="19" ry="26" fill="#7d2b36" ${st(5)}/>`,smirk:l('M-24 58q28 24 54-6')})[m];
/* head centre at 0,0 ; feet at y=470 */
function mat(m,pose){
 const skin='#E5A97E';
 const arms={hold:limb('M-62 130Q-110 200-35 215','#8CC3EA',38)+limb('M62 130Q110 200 40 215','#8CC3EA',38),
  thumb:limb('M-62 130Q-105 210-90 270','#8CC3EA',38)+limb('M62 130Q135 185 138 95','#8CC3EA',38),
  down:limb('M-62 130Q-105 210-90 270','#8CC3EA',38)+limb('M62 130Q105 210 90 270','#8CC3EA',38)}[pose];
 return limb('M-32 290L-42 440','#3C4766',50)+limb('M32 290L42 440','#3C4766',50)+
 p('M-70 440q50-8 55 30h-85q0-22 30-30z','#2a2230')+p('M70 440q-50-8-55 30h85q0-22-30-30z','#2a2230')+
 p('M-70 118Q0 92 70 118L62 300H-62Z','#8CC3EA')+sh('M25 108L70 118L62 300H20Z')+
 l('M-26 108L0 140L26 108')+l('M-30 112L0 215L30 112',5)+p('M-24 205h48v62h-48z','#fff',4)+
 p('M-17 70h34v42q-17 16-34 0z',skin)+
 p('M-74-20C-78-108 78-108 74-20C74 50 40 102 0 102C-40 102-74 50-74-20Z',skin)+sh('M40-70C80-30 80 50 20 98C55 60 62 0 40-70Z')+
 p('M-74-5q-26-6-20 22q6 22 24 16z',skin,5)+p('M74-5q26-6 20 22q-6 22-24 16z',skin,5)+
 p('M-78-10C-100-105-30-140 25-122C85-125 100-70 76-8C68-45 62-58 45-66C5-42-40-55-58-62C-68-48-72-35-78-10Z','#2a1c22')+
 eye(-29,-5,m)+eye(31,-5,m)+
 l(m==='worry'?'M-48-30l32-12M18-42l32 12':m==='shock'?'M-48-42q16-14 32-2M16-44q16-12 32 2':'M-48-34q16-10 32-2M16-36q16-8 32 2',7)+
 l('M3 8q14 24-8 30',5)+talk('mat',m)+arms+
 (pose==='hold'?`<g transform="rotate(-6 0 220)">${p('M-78 180h156v92h-156z','#F2BC45')}${l('M-78 184l78 50l78-50',4)}${T(0,262,28,'BONUS')}</g>`+hand(-72,228)+hand(72,228):
  pose==='thumb'?hand(-90,280)+hand(138,86)+limb('M138 72V44','#E5A97E',16):hand(-90,280)+hand(90,280))+
 (m==='worry'?p('M-102-62q-20 32 0 42q20-10 0-42z','#8FDcFF',4)+p('M102-38q-20 32 0 42q20-10 0-42z','#8FDcFF',4):'');
}
function ina(m,point){
 const skin='#EDB58C',c='#7B57C4',b='#C45C86';
 return p('M-38 440h34v30h-60q0-20 26-30z','#3a2a3a')+p('M38 440H4v30h60q0-20-26-30z','#3a2a3a')+
 p('M-62 130Q0 105 62 130L96 450Q0 466-96 450Z',b)+sh('M20 116L62 130L96 450L40 456Z')+
 [[-35,260],[25,320],[-20,390],[45,420]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="#F6C9DA"/>`).join('')+
 p('M-112 175C-80 110-92 40-90-20C-92-140 92-140 90-20C92 40 80 110 112 175Q0 228-112 175Z',c)+sh('M45-105C100-60 75 60 112 175Q80 195 50 200C75 90 80-20 45-105Z')+
 p('M-60-20C-62-80 62-80 60-20C60 40 34 84 0 84C-34 84-60 40-60-20Z',skin)+
 eye(-25,-4,m)+eye(27,-4,m)+`<g fill="none" ${st(5)}><circle cx="-25" cy="-4" r="27"/><circle cx="27" cy="-4" r="27"/><path d="M2-8h0"/></g>`+
 l('M-42-42q16-9 30-1M14-43q16-8 30 1',5)+l('M3 14q9 14-5 18',4)+`<g transform="translate(0 -6) scale(.82)">${talk('ina',m)}</g>`+
 (point?limb('M-55 150Q-100 230-70 280',c,34)+hand(-70,288,skin)+limb('M55 150Q120 170 150 90',c,34)+hand(152,82,skin)+`<g transform="rotate(35 160 60)">${p('M150 10h22v80h-22z','#2a2a2a',4)}${p('M150 0h22v18h-22z','#E94F4F',4)}</g>`
  :limb('M-55 150Q-100 230-30 255',c,34)+limb('M55 150Q100 230 30 255',c,34)+hand(-22,258,skin)+hand(22,258,skin));
}
function kiko(){
 const c='#2FC2AC';
 return limb('M-45 120L-55 190',c,22)+limb('M45 120L55 190',c,22)+p('M-92 190q40-12 55 16h-70z','#1f7f72')+p('M92 190q-40-12-55 16h70z','#1f7f72')+
 limb('M-88 10Q-150 20-145-60',c,22)+limb('M88 20Q140 60 135 110',c,22)+hand(-145,-68,'#fff')+hand(136,118,'#fff')+
 `<rect x="-95" y="-130" width="190" height="265" rx="38" fill="${c}" ${st()}/>`+sh('M45-126h15q32 5 32 38v175q0 40-45 44z')+
 `<rect x="-70" y="-105" width="140" height="92" rx="16" fill="#E8FFF4" ${st(5)}/>`+eye(-27,-68,'n')+eye(27,-68,'n')+(TALK.kiko>.08?`<ellipse cx="0" cy="-34" rx="20" ry="${4+TALK.kiko*16}" fill="#7d2b36" stroke="${I}" stroke-width="4"/>`:p('M-25-42q25 30 50 0z','#7d2b36',4))+
 [0,1,2].map(i=>[0,1,2].map(j=>`<rect x="${-70+i*50}" y="${8+j*38}" width="40" height="28" rx="8" fill="${j===2?'#FFAE3D':'#FFF4DC'}" ${st(4)}/>`).join('')).join('');
}
const G=(x,y,k,c)=>`<g transform="translate(${x} ${y}) scale(${k})">${c}</g>`;
const bubble=(x,y,w,h,lines,tx,ty,s=44)=>p(`M${x+w/2-30} ${y+h-6}L${tx} ${ty}L${x+w/2+30} ${y+h-6}`,'#fff')+`<ellipse cx="${x+w/2}" cy="${y+h/2}" rx="${w/2}" ry="${h/2}" fill="#fff" ${st()}/><path d="M${x+w/2-26} ${y+h-7}L${x+w/2+26} ${y+h-7}" stroke="#fff" stroke-width="12"/>`+lines.map((t,i)=>T(x+w/2,y+h/2+s*.33+(i-(lines.length-1)/2)*s*1.15,s,t)).join('');
const M='Mont';
const H=(x,y,s,t,c=I,sw=0,sc='#fff',r=0)=>`<text x="${x}" y="${y}" font-family="${M}" font-weight="900" font-size="${s}" fill="${c}" text-anchor="middle" ${sw?`stroke="${sc}" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"`:''} transform="rotate(${r} ${x} ${y})">${t}</text>`;
const BG={blue:['#0B3BC4','#1650E0'],red:['#D3121F','#EC2A33'],yellow:['#FFB703','#FFD11F']};
const sun=(c,cy=900)=>`<rect width="1080" height="1920" fill="${BG[c][0]}"/>`+Array.from({length:18},(_,i)=>`<path d="M540 ${cy}l-140 -1700h280z" fill="${BG[c][1]}" transform="rotate(${i*20} 540 ${cy})"/>`).join('')+`<rect width="1080" height="1920" fill="url(#ht)"/>`;
const rays=(c)=>`<rect x="90" y="330" width="900" height="1080" fill="${c==='red'?'#E8323C':c==='yellow'?'#FFC61A':'#2B7BF0'}"/>`+Array.from({length:20},(_,i)=>`<path d="M540 870l-70 -900h140z" fill="#fff" opacity=".22" transform="rotate(${i*18} 540 870)"/>`).join('')+`<rect x="90" y="330" width="900" height="1080" fill="url(#ht)"/>`;
const burst=(cx,cy,rx,ry,f,n=16)=>`<path d="M${Array.from({length:n*2},(_,i)=>{const a=i*Math.PI/n,k=i%2?.74:1;return (cx+Math.cos(a)*rx*k)+' '+(cy+Math.sin(a)*ry*k)}).join('L')}Z" fill="${f}" ${st(9)}/>`;
const badge=`<g transform="rotate(-2 540 190)"><rect x="262" y="110" width="580" height="170" fill="${I}"/><rect x="250" y="96" width="580" height="170" fill="#FFF9EC" ${st(6)}/>${H(540,180,70,'KIRA ZAKAT','#D3121F')}${H(540,240,36,'BERSAMA ABANG MAT','#0B3BC4')}</g>`;
const cap=(a,b)=>`<g transform="rotate(-1 540 1515)"><rect x="112" y="1452" width="880" height="${b?150:112}" fill="${I}"/><rect x="100" y="1440" width="880" height="${b?150:112}" fill="#FFD11F" ${st(7)}/>${H(540,b?1505:1512,44,a)}${b?H(540,1562,44,b):''}</g>`;
const frame=(bg,inner,caption,art,top=true)=>sun(bg)+(top?badge:'')+`<rect x="86" y="326" width="924" height="1104" fill="${I}" opacity=".8" transform="translate(10 12)"/><rect x="78" y="318" width="924" height="1104" fill="#fff" ${st(7)}/><clipPath id="pc"><rect x="90" y="330" width="900" height="1080"/></clipPath><g clip-path="url(#pc)">${rays(inner)}${art}</g><rect x="90" y="330" width="900" height="1080" fill="none" ${st(6)}/>`+caption;
const tick=(x,y)=>`<circle cx="${x}" cy="${y}" r="44" fill="#1E9E54" ${st(6)}/><path d="M${x-20} ${y}l14 16l28-32" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
const rows=(a)=>a.map(([t,v],i)=>{const y=390+i*200;return `<rect x="142" y="${y+10}" width="800" height="160" fill="${I}"/><rect x="132" y="${y}" width="800" height="160" fill="#fff" ${st(7)}/>`+H(410,y+68,44,t)+H(410,y+132,54,v,'#D3121F')+tick(840,y+80)}).join('');
const box=(y,t,c,f='#fff',s=60)=>`<rect x="212" y="${y+10}" width="680" height="130" fill="${I}"/><rect x="200" y="${y}" width="680" height="130" fill="${f}" ${st(7)}/>${H(540,y+87,s,t,c)}`;
const arrowD=y=>`<path d="M515 ${y}h50v30h30l-55 45l-55-45h30z" fill="#FFD11F" ${st(6)}/>`;
const W=`<g transform="translate(0 0)">`;
