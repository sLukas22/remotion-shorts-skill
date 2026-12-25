import json,numpy as np,soundfile as sf
START={"01":.04,"02":3.0,"03":7.5,"04":9.15,"05":10.85,"06":12.1,"07":15.2,"08":17.1,"09":18.85,"10":22.3,"11":23.85,"12":26.6,"13":28.75,"14":30.35,"16":32.2,"15":34.7}
END=37.4;FPS=30;cues=[];mix=np.zeros(int(END*48000))
for i,s in START.items():
    j=json.load(open(f"tts/L{i}.json"));a,sr=sf.read(f"tts/L{i}.wav");assert sr==48000
    if a.ndim>1:a=a.mean(1)
    r=np.sqrt((a[np.abs(a)>.02]**2).mean());a=a*(.13/r);a=np.tanh(a*1.1)/1.1;k=int(s*48000);mix[k:k+len(a)]+=a[:len(mix)-k]
    tk=j["text"].split();ws=j["words"];d=len(a)/48000
    if len(tk)==len(ws): w=[[x,round(s+q[1],3),round(s+q[2],3)] for x,q in zip(tk,ws)]
    else:
        L=np.cumsum([0]+[len(x)+1 for x in tk]);w=[[x,round(s+d*.93*L[n]/L[-1],3),round(s+d*.93*L[n+1]/L[-1],3)] for n,x in enumerate(tk)]
    n=int(d*FPS)+1;env=[round(float(min(1,np.sqrt((a[int(f*1600):int(f*1600)+1600]**2).mean() if len(a[int(f*1600):int(f*1600)+1600]) else 0)/.17)),3) for f in range(n)]
    cues.append(dict(id=i,sp=j["sp"],s=s,d=round(d,3),w=w,env=env));print(i,j["sp"],s,round(s+d,2),j["text"])
sf.write("build/voice.wav",mix,48000);json.dump(dict(end=END,cues=cues),open("build/timeline.json","w"))
