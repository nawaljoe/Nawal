import subprocess, numpy as np, json, sys
from faster_whisper import WhisperModel
raw = subprocess.run(["ffmpeg","-v","error","-i","../dl/ustaz.mp4","-vn","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout
audio = np.frombuffer(raw, dtype=np.float32)
m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=4)
segs, info = m.transcribe(audio, language="ms", word_timestamps=True, vad_filter=True, beam_size=5,
    initial_prompt="Ceramah ustaz dalam Bahasa Melayu. Assalamualaikum, Allah SWT, Rasulullah SAW, ustaz, iman, taqwa, solat, doa, rezeki.")
out=[]
for s in segs:
    out.append({"start":s.start,"end":s.end,"text":s.text.strip(),"words":[{"w":w.word,"s":w.start,"e":w.end,"p":w.probability} for w in s.words]})
    print(f"{s.start:.2f}-{s.end:.2f} {s.text.strip()}", flush=True)
json.dump(out, open("transcript.json","w"), ensure_ascii=False, indent=1)
print("DONE")
