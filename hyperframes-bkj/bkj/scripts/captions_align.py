"""Sejajarkan skrip VO (ejaan betul) dengan word-timestamp Whisper -> captions.json (kapsyen berkumpulan)."""
import json, re, sys, difflib
script = open(sys.argv[1], encoding="utf-8").read()
words_json = json.load(open(sys.argv[2], encoding="utf-8"))
out = sys.argv[3]
script = re.sub(r"\[[^\]]*\]", " ", script)
sw = [w for w in re.findall(r"[^\s]+", script)]
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
ww = [(w, s, e) for seg in words_json for (w, s, e) in seg["w"]]
A = [norm(w) for w in sw]; B = [norm(w[0]) for w in ww]
n, m = len(A), len(B); GAP = 0.65
sim = lambda a, b: 1.0 if a == b else difflib.SequenceMatcher(None, a, b).ratio()
D = [[0.0] * (m + 1) for _ in range(n + 1)]
for i in range(1, n + 1): D[i][0] = i * GAP
for j in range(1, m + 1): D[0][j] = j * GAP
for i in range(1, n + 1):
    for j in range(1, m + 1):
        c = 1 - sim(A[i - 1], B[j - 1])
        D[i][j] = min(D[i - 1][j - 1] + c * 1.2, D[i - 1][j] + GAP, D[i][j - 1] + GAP)
i, j = n, m; match = {}
while i > 0 and j > 0:
    c = 1 - sim(A[i - 1], B[j - 1])
    if abs(D[i][j] - (D[i - 1][j - 1] + c * 1.2)) < 1e-9: 
        if c < 0.6: match[i - 1] = j - 1
        i -= 1; j -= 1
    elif abs(D[i][j] - (D[i - 1][j] + GAP)) < 1e-9: i -= 1
    else: j -= 1
st = [None] * n; en = [None] * n
for k, jj in match.items(): st[k], en[k] = ww[jj][1], ww[jj][2]
# interpolasi untuk perkataan tak dipadankan
k = 0
while k < n:
    if st[k] is None:
        a = k
        while k < n and st[k] is None: k += 1
        t0 = en[a - 1] if a > 0 else 0.0; t1 = st[k] if k < n else ww[-1][2]
        cnt = k - a
        for q in range(cnt): st[a + q] = t0 + (t1 - t0) * q / cnt; en[a + q] = t0 + (t1 - t0) * (q + 1) / cnt
    else: k += 1
HI = {"fasa", "sukarelawan", "penggali", "kubur", "elaun", "tauliah", "mengajar", "luas", "muallaf", "jenazah", "hafaz", "dihargai", "disantuni", "santuni", "hargai", "bkj", "dua", "kali!", "banyak", "asnaf", "spm", "jurunikah", "berkahwin", "nilainya", "manfaat"}
chunks = []; cur = []
def flush():
    global cur
    if cur: chunks.append(cur); cur = []
for k, w in enumerate(sw):
    cur.append(k)
    endp = w[-1] in ".,!?…:;" if w else False
    sent = w[-1] in ".!?…"
    if len(cur) >= 5 or sent or (endp and len(cur) >= 3) or sum(len(sw[x]) + 1 for x in cur) > 30: flush()
flush()
res = []
for idx, ch in enumerate(chunks):
    ws = []
    for k in ch:
        base = norm(sw[k]); prev = norm(sw[k - 1]) if k > 0 else ""
        hi = base in HI or (base.isdigit() and prev == "fasa") or base in ("tauliah",)
        ws.append([sw[k], 1 if hi else 0])
    res.append({"t": round(max(0, st[ch[0]] - 0.04), 2), "e": round(en[ch[-1]] + 0.18, 2), "w": ws})
for a, b in zip(res, res[1:]): a["e"] = round(min(a["e"], b["t"] - 0.02), 2) if a["e"] > b["t"] - 0.02 else a["e"]
json.dump(res, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(len(res), "kapsyen;", len(match), "/", n, "dipadankan")
