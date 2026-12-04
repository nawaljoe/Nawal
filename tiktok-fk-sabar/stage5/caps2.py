import json,re,html
d=json.load(open('/tmp/ust/stt_med.json'))
FIX={0.0:"Okey, cantik soalan itu.",2.4:"Betul, dalam rumah tangga ni kena ada banyak S tu sebenarnya.",
5.8:"Sebab saya kata, selalu kalau saya ceramah kat luar kan, kita ada 5 S.",9.2:"Solat, sabar, syukur, senyum, sentuhan.",
12.3:"Ini kalau dalam rumah tangga kita buat, alhamdulillah, maknanya kita faham.",16.6:"Antara satu sama lain, bukan sahaja kita memberi, malah kita pun menerima.",
20.5:"Sama-sama yang dapat.",22.3:"Soalan tadi, apa beza sabar dengan membiarkan diri dizalimi?",
25.6:"Apa beza antara sabar untuk kita mengawal emosi tu, kan?",28.2:"Sabar dalam Islam tu sebenarnya, sabar ni memang sangat cantik.",
31.8:"Senang cakap, sabar.",33.1:"Sabarlah kalau ada masalah, kan?",35.1:"Tapi tak semua orang boleh sabar dalam ujian yang berada dalam rumah tangga.",
39.5:"Sebab contohnya, sabar dalam Islam bermaksud mengawal emosi,",43.0:"tidak bertindak secara melulu dan berusaha untuk menghadapi ujian.",
47.0:"Dengan cara dia.",49.4:"Contohnya, apabila berlaku perselisihan, faham je.",53.2:"Soalannya, isteri tu kita kena buat apa terus?",
55.5:"Kita kena ada skill, atau kita kena tahu bahawa berdamai tu",60.7:"dalam bila kita dalam keadaan ada konflik.",63.7:"Kita bersabar.",
64.8:"Berdamai tu adalah seni sebenarnya.",66.9:"Kita kena tenang.",68.0:"Kemudian kita kena berbincang secara baik.",70.0:"Itu dia dikatakan sabar.",
71.9:"Dalam konteks Islam tu.",74.2:"Walau bagaimanapun,",75.6:"apa yang dikatakan membiarkan je.",77.2:"Biar jelah.",78.2:"Sayang punya pasal.",
79.2:"Biar je diri dizalimi.",81.7:"Tapi Islam tak ajar macam tu.",85.9:"Islam, bila berlaku kezaliman dalam rumah tangga,",88.7:"sebagai contoh penderaan fizikal,",
90.8:"penghinaan yang berterusan.",92.5:"Kita kadang banyak terima tentang mental torture.",95.0:"Kan dia bagi nampak. Betul.",
96.3:"Tapi kadang-kadang dia dapat tekanan perasaan,",99.2:"sampai ada anxiety disorder,",101.1:"sampai ada depression disorder.",
103.2:"Itu juga, jangan dibiarkan diri tu dizalimi terus.",106.0:"Memang kita kata, sabarlah, tak apa, orang nak uji.",109.2:"Tetapi kalau lah",
111.9:"perkahwinan tu dah jadi satu kezaliman dan kemudaratan,",114.6:"Islam tak ajar macam tu.",116.5:"Jadi bila kita tengok ada ancaman keselamatan,",
119.5:"kita ada pengabaian nafkah,",121.3:"ataupun penderaan emosi,",122.7:"seseorang isteri tidak sepatutnya menganggap",124.8:"bahawa berdiam diri tu,",
126.4:"ataupun terus dia menanggung penderitaan tu,",129.3:"merupakan satu bentuk kesabaran.",132.0:"Maksudnya jangan biar je lah. Tak apalah.",
133.5:"Sabarlah. Sabarlah.",135.0:"Islam menuntut kesabaran tu,",137.9:"tapi pada masa yang sama",139.7:"melarang kezaliman.",
144.6:"Maksudnya tidak boleh melakukan kemudaratan",148.1:"dan tidak boleh membalas juga kemudaratan",150.9:"dengan kemudaratan juga.",
153.5:"Jadi bilamana kita ada sabarnya,",155.9:"sabar tu memang digalakkan oleh Islam,",157.7:"tetapi jangan sampai biarkan diri tu dizalimi.",
160.5:"Sampaikan diri tu tak ada tempat,",162.9:"tak ada tempat dah untuk meluahkan.",165.6:"Jadi jangan biarkan kesabaran",
169.2:"sabar tu memang digalakkan oleh Islam,",171.9:"tapi jangan biarkan diri tu dizalimi",173.5:"sampai kita rasa putus harapan untuk hidup.",
177.5:"Kita banyak,",178.6:"banyak agensi luar,",180.2:"banyak yang profesional dan pakar boleh membantu kita."}
KEY=re.compile(r'(\w*(?:sabar|zalim|islam)\w*)',re.I)
def chunks(txt,maxc=36):
    w=txt.split(); out=[]; cur=[]
    for x in w:
        if cur and len(' '.join(cur+[x]))>maxc: out.append(' '.join(cur)); cur=[x]
        else: cur.append(x)
    if cur: out.append(' '.join(cur))
    # elak ayat satu perkataan di hujung
    if len(out)>1 and len(out[-1].split())==1: out[-2]+=' '+out[-1]; out.pop()
    return out
caps=[]
for s in d:
    txt=FIX.get(round(s['start'],1),s['text'].strip()); a,b=s['start'],s['end']
    ch=chunks(txt); tot=sum(len(c) for c in ch); t=a
    for c in ch:
        du=(b-a)*len(c)/tot; caps.append([round(t,2),round(t+du,2),c]); t+=du
caps.append([141.10,142.72,"Rasulullah SAW bersabda:"]); caps.append([142.72,144.60,"Lā ḍarara wa lā ḍirār"])
caps.sort(key=lambda x:x[0])
json.dump(caps,open('caps2.json','w'),ensure_ascii=False)
items={f'c{i:03d}':'<div class="cap">'+KEY.sub(r'<span class="y">\1</span>',html.escape(c[2]))+'</div>' for i,c in enumerate(caps)}
css=json.load(open('caps/items.json'))['css'].replace('font:900 66px/1.14','font:900 62px/1.14')
json.dump({'css':css,'items':items},open('caps2_items.json','w'),ensure_ascii=False)
print(len(caps))
