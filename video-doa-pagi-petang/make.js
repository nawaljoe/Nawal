const {chromium}=require('playwright'),fs=require('fs');
const S=process.argv[2];
const font=(p)=>'data:font/woff2;base64,'+fs.readFileSync(S+'/fonts/'+p).toString('base64');
const L=[
['بِاسْمِكَ اللَّهُمَّ نَدْعُو','Dengan nama-Mu ya Allah, kami berdoa'],
['فِي غُدُوٍّ وَرَوَاحٍ','Pada waktu pagi dan petang'],
['لَكَ مِنَّا كُلُّ حَمْدٍ','Bagi-Mu segala pujian daripada kami'],
['فِي مَسَاءٍ وَصَبَاحٍ','Pada waktu petang dan pagi'],
['هَبْ لَنَا مِنْكَ رَشَادًا','Kurniakanlah kepada kami petunjuk daripada-Mu'],
['وَاهْدِنَا سُبُلَ الصَّلَاحِ','Dan bimbinglah kami ke jalan kebaikan'],
['إِنَّ تَقْوَى اللَّهِ نُورٌ','Sesungguhnya ketakwaan kepada Allah adalah cahaya'],
['وَطَرِيقٌ لِلْفَلَاحِ','Dan jalan menuju kejayaan']];
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
for(let i=0;i<L.length;i++){await p.setContent(`<meta charset=utf-8><style>
@font-face{font-family:A;src:url(${font('fontsource-amiri-5.3.1/package/files/amiri-arabic-700-normal.woff2')})}
@font-face{font-family:M;src:url(${font('fontsource-montserrat-5.3.1/package/files/montserrat-latin-600-normal.woff2')})}
body{margin:0;width:1080px;height:1920px;background:transparent}
.w{position:absolute;top:760px;left:70px;right:70px;text-align:center;text-shadow:0 3px 8px #000,0 0 28px rgba(0,0,0,.85)}
.a{font:96px/1.8 A;color:#ffd65a}.m{font:44px/1.45 M;color:#fff;margin-top:8px;text-wrap:balance}
.s{position:absolute;top:520px;left:0;right:0;height:760px;background:radial-gradient(ellipse 60% 45% at 50% 50%,rgba(0,0,0,.55),transparent 100%)}
</style><div class=s></div><div class=w><div class=a dir=rtl lang=ar>${L[i][0]}</div><div class=m>${L[i][1]}</div></div>`);
await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`${S}/build/t${i}.png`,omitBackground:true});}
await b.close();})();
