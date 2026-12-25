import sys,subprocess,difflib,re,json,numpy as np,soundfile as sf
sys.path.insert(0,'tts')
from lines import *
from supertonic import TTS
from faster_whisper import WhisperModel
from scipy.signal import resample_poly as R
k=int(sys.argv[1]);t=TTS(intra_op_num_threads=1);w=WhisperModel("small",compute_type="int8",cpu_threads=1);sr=t.sample_rate
n=lambda s:re.sub(r'[^a-z ]','',s.lower())
for i,sp,tx in [l for l in LINES if l[0] in SP][k::3]:
    v,spd,pit=V[sp];spd=SP[i];best=None
    for take in range(2):
        a,_=t.synthesize(tx,t.get_voice_style(v),lang="id",total_steps=14,speed=spd);a=np.asarray(a).squeeze()
        e=np.array([np.sqrt((a[j:j+441]**2).mean()) for j in range(0,len(a)-441,441)]);z=np.where(e>.012)[0]
        a=a[max(0,z[0]*441-1300):z[-1]*441+3000]
        seg,_=w.transcribe(R(a,160,441).astype("float32"),language="id",word_timestamps=True)
        ws=[(q.word.strip(),round(float(q.start),2),round(float(q.end),2)) for s in seg for q in s.words]
        h=" ".join(q[0] for q in ws);sc=difflib.SequenceMatcher(None,n(h),n(tx)).ratio()
        if best is None or sc>best[0]+.01: best=(sc,a,h,ws)
    sc,a,h,ws=best
    sf.write(f"tts/raw{i}.wav",a*.9/abs(a).max(),sr)
    f=f"rubberband=pitch={2**(pit/12):.4f}:formant=shifted:pitchq=quality" if pit else "anull"
    subprocess.run(["ffmpeg","-y","-v","error","-i",f"tts/raw{i}.wav","-af",f,"-ar","48000",f"tts/L{i}.wav"],check=True)
    d=len(a)/sr;json.dump(dict(id=i,sp=sp,text=tx,dur=d,words=ws),open(f"tts/L{i}.json","w"))
    print(i,sp,f"{d:.2f}s {sc:.2f}",h,ws,flush=True)
