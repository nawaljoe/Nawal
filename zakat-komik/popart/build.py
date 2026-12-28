# Usage: python3 build.py <folder with kak_ina/narrator/kiko/Mat mp3>
import sys,glob,json,subprocess,array,math,random,wave
SR=44100; D=sys.argv[1]
def load(k):
    f=glob.glob(f'{D}/*{k}.mp3')[0]
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    a=array.array('f');a.frombytes(raw);pk=max(map(abs,a));return array.array('f',(x*0.85/pk for x in a))
src={k:load(n) for k,n in [('ina','kak_ina'),('nar','narrator'),('kiko','kiko'),('mat','Mat')]}
# scene: lead seconds, lines (speaker, cut start, cut end, subtitle), tail seconds
S=[
(.35,[('nar',0,4.25,'Abang Mat dapat bonus. Tapi... dia sorok!')],.25),
(.3,[('ina',0,1.95,'Bonus apa, bang?')],.6),
(.35,[('kiko',0,3.62,'Bonus empat ribu, kak! Zakat belum kira!')],.35),
(.3,[('nar',4.6,6.75,'Jom kira zakat pendapatan!')],.25),
(.25,[('nar',6.88,13.55,'Cara satu. RM72,700 darab 2.5%... seribu lapan ratus lebih!'),('mat',0,1.65,'Mak aiii!')],.5),
(.25,[('ina',2.36,9.75,'Bangun, bang. Boleh tolak perbelanjaan. Teka, tinggal berapa? Tiga... dua... satu!')],.35),
(.2,[('ina',10.0,14.25,'Tolak diri sendiri, isteri, anak empat orang, mak ayah...')],.3),
(.2,[('ina',14.32,18.9,'...sekolah anak, ubat anak, Tabung Haji, dan KWSP.')],.8),
(.25,[('nar',13.9,20.52,'Tolak RM24,400, baki RM48,300. Darab 2.5%.')],.5),
(.3,[('kiko',3.8,9.5,'RM1,207.50 setahun! Kalau cukup nisab, wajib ya!')],.8),
(.25,[('mat',2.0,4.9,'Baki bonus... boleh beli joran?'),('ina',18.95,21.707,'Boleh. Lepas beli beras.')],.7),
(.25,[('nar',20.56,23.56,'Kongsi dengan member yang suka sorok bonus!'),('kiko',9.6,11.65,'Saya dah tag bini dia.'),('mat',4.95,7.0,'KIKOOO!')],1.2),
]
t=0;scenes=[];lines=[]
for lead,ls,tail in S:
    st=t;t+=lead
    for i,(k,a,b,txt) in enumerate(ls):
        if i:t+=.2
        lines.append({'who':k,'start':round(t,3),'end':round(t+b-a,3),'a':a,'b':b,'text':txt,'scene':len(scenes)});t+=b-a
    t+=tail;scenes.append([round(st,3),round(t,3)])
N=int(t*SR)+1;mix=array.array('f',bytes(4*N))
for l in lines:
    seg=src[l['who']][int(l['a']*SR):int(l['b']*SR)];o=int(l['start']*SR);n=len(seg);fd=int(.02*SR)
    for i,x in enumerate(seg): mix[o+i]+=x*min(1,i/fd,(n-i)/fd)
# mouth envelope, 30 per second
env=[0]*(int(t*30)+2)
for f in range(len(env)):
    a=int(f/30*SR);c=mix[a:a+SR//30]
    env[f]=round(min(1,math.sqrt(sum(x*x for x in c)/len(c))*5),2) if len(c) else 0
def add(at,dur,fn,vol):
    o=int(at*SR)
    for i in range(int(dur*SR)):
        if o+i<N: mix[o+i]+=fn(i/SR)*vol
random.seed(1)
def ting(u):return math.sin(2*math.pi*1760*u)*math.exp(-u*12)
def boom(u):return math.sin(2*math.pi*(90-60*u)*u)*math.exp(-u*7)
def whoosh(u):return random.uniform(-1,1)*math.sin(math.pi*min(u/.22,1))**2
def at(scene,src_t):
    for l in lines:
        if l['scene']==scene and l['a']<=src_t<=l['b']: return round(l['start']+src_t-l['a'],3)
    raise ValueError((scene,src_t))
ev={'count':[at(5,x) for x in (7.28,8.24,9.1)],'c7':[at(6,x) for x in (10.42,11.52,12.3,13.48)],'c8':[at(7,x) for x in (14.4,15.56,16.5,17.72)],
    's5':[at(4,x) for x in (8.02,10.22,11.54)],'s9':[at(8,x) for x in (14.0,14.4,16.56,18.42)],'ans':at(9,4.16),'stamp':at(0,2.3)}
for s,_ in scenes[1:]: add(s-.11,.22,whoosh,.12)
for x in ev['count']+ev['c7']+ev['c8']+ev['s5'][:2]+ev['s9'][1:]: add(x,.35,ting,.16)
for x in [ev['stamp'],scenes[1][0]+.05,[l for l in lines if l['text']=='Mak aiii!'][0]['start']+.15,ev['ans']]: add(x,.5,boom,.55)
w=wave.open('assets/audio.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR)
w.writeframes(array.array('h',(int(max(-1,min(1,x))*32000) for x in mix)).tobytes());w.close()
dur=round(t,3)
json.dump(0,open('/dev/null','w'))
open('timing.js','w').write('const TM='+json.dumps({'dur':dur,'scenes':scenes,'lines':lines,'env':env,'ev':ev})+';\n')
html=open('template.html').read().replace('__DUR__',str(dur));open('index.html','w').write(html)
print(dur,scenes)
