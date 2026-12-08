import json,re
segs=json.load(open("transcript.json"))
toks=[]
for i,s in enumerate(segs):
    if i==len(segs)-1 and s["text"]==segs[i-1]["text"]: continue
    for w in s["words"]:
        t=w["w"].strip()
        if t.startswith("-") and toks: toks[-1]["w"]+=t; toks[-1]["e"]=w["e"]; continue
        toks.append(dict(w=t,s=w["s"],e=w["e"]))
def norm(t): return re.sub(r"[^\w-]","",t).lower()
def rep(seq,new):
    global toks
    i=0
    while i<=len(toks)-len(seq):
        if [norm(x["w"]) for x in toks[i:i+len(seq)]]==[norm(x) for x in seq]:
            a,b=toks[i]["s"],toks[i+len(seq)-1]["e"]; end=toks[i+len(seq)-1]["w"]
            punct=re.search(r"[.,!?]+$",end); p=punct.group(0) if punct else ""
            n=len(new); step=(b-a)/n
            repl=[dict(w=new[k]+(p if k==n-1 else ""),s=a+k*step,e=a+(k+1)*step) for k in range(n)]
            toks[i:i+len(seq)]=repl; i+=n
        else: i+=1
rep(["Majlis","Usama","Johor"],["Majlis","Agama","Islam","Johor"])
rep(["Majlis","Usama","untuk"],["Majlis","Agama","Islam","untuk"])
rep(["permohon","untuk","allowan"],["pemohon","untuk","elaun"])
rep(["dah","hafiz"],["dah","hafaz"])
rep(["di","diri"],["di"])
rep(["diri","Johor"],["di","Johor"])
rep(["mastautin"],["bermastautin"])
rep(["perudian"],["pertandingan"])
rep(["jadi","Di","guru"],["jadi","guru"])
HL={"18","bermastautin","sumbangan","lulus","elaun","5","hafaz","penilaian","layak","memohon"}
chunks=[];cur=[]
def flush():
    global cur
    if cur: chunks.append(cur); cur=[]
CONN={"kepada","yang","dan","di","untuk","tapi","dengan","atau","ataupun","dia","ini","itu","ke","dah","telah","pun","bagi","daripada","selain","walaupun","kalau","maka","tak","sebagaimana"}
for k,t in enumerate(toks):
    if cur:
        last=cur[-1]["w"]; lw=norm(last)
        gap=t["s"]-cur[-1]["e"]
        chars=len(" ".join(x["w"] for x in cur+[t]))
        if re.search(r"[.?!]$",last) or gap>0.3 or (last.endswith(",") and len(cur)>=3) \
           or (len(cur)>=4 and lw not in CONN and chars>20) or len(cur)>=6 or chars>36:
            flush()
    cur.append(t)
flush()
# merge 1-word chunks into neighbour
out=[]
for c in chunks:
    if len(c)<=2 and out and (c[0]["s"]-out[-1][-1]["e"])<0.4 and len(out[-1])+len(c)<=7 and not re.search(r"[.?!]$",out[-1][-1]["w"]): out[-1]+=c
    else: out.append(c)
caps=[]
for j,c in enumerate(out):
    st=c[0]["s"]; en=c[-1]["e"]
    nxt=out[j+1][0]["s"] if j+1<len(out) else en+0.3
    en=min(max(en+0.12,en),nxt-0.02) if nxt-en<0.4 else en+0.18
    ws=[]
    for x in c:
        wd=re.sub(r"[.,!?]+$","",x["w"])
        ws.append(dict(t=wd,hl=norm(wd) in HL or (norm(wd)=="tahun" and ws and ws[-1]["t"] in("18","5"))))
    # also tag "tahun" after 18/5
    caps.append(dict(f0=round(st*30),f1=round(en*30),words=ws))
json.dump(caps,open("captions.json","w"),ensure_ascii=False,indent=1)
for c in caps: print(f'{c["f0"]/30:6.2f}-{c["f1"]/30:6.2f}',' '.join(("*"+w["t"]+"*" if w["hl"] else w["t"]) for w in c["words"]))
