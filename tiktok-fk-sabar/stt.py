import json, wave, numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
w=wave.open('/tmp/ust/a16.wav');aud=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
seg,info=m.transcribe(aud,language='ms',word_timestamps=True,vad_filter=True,beam_size=5)
out=[]
for s in seg:
    out.append({'start':s.start,'end':s.end,'text':s.text.strip(),'words':[(w.word,w.start,w.end) for w in s.words]})
    print(f'{s.start:7.2f}-{s.end:7.2f} {s.text.strip()}',flush=True)
json.dump(out,open('/tmp/ust/stt.json','w'),ensure_ascii=False)
