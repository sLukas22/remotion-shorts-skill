import subprocess,json,numpy as np,soundfile as sf
from supertonic import TTS
t=TTS();sr=t.sample_rate
for i,v,tx,spd,pit,tempo in [("12","M1","Garaaam!",.8,4,.5),("16","F1","Gula!",.75,0,.8)]:
    a,_=t.synthesize(tx,t.get_voice_style(v),lang="id",total_steps=14,speed=spd);a=np.asarray(a).squeeze()
    e=np.array([np.sqrt((a[j:j+441]**2).mean()) for j in range(0,len(a)-441,441)]);z=np.where(e>.012)[0]
    a=a[max(0,z[0]*441-1300):z[-1]*441+3000];sf.write(f"tts/raw{i}.wav",a*.9/abs(a).max(),sr)
    subprocess.run(["ffmpeg","-y","-v","error","-i",f"tts/raw{i}.wav","-af",f"rubberband=pitch={2**(pit/12):.4f}:tempo={tempo}:formant=shifted:pitchq=quality","-ar","48000",f"tts/L{i}.wav"],check=True)
    d=sf.info(f"tts/L{i}.wav").duration;json.dump(dict(id=i,sp="udin" if v=="M1" else "mama",text=tx,dur=d,words=[(tx,0,d)]),open(f"tts/L{i}.json","w"));print(i,d)
