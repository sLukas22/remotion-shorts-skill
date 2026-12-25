import json,numpy as np,wave
SR=48000;END=json.load(open('timeline.json'))['end'];N=int(END*SR);rng=np.random.default_rng(4)
mus=np.zeros(N);sfx=np.zeros(N)
def put(b,x,t,g=1):
    k=int(t*SR)
    if k<0:x=x[-k:];k=0
    x=x[:max(0,N-k)];b[k:k+len(x)]+=x*g
T=lambda d:np.arange(int(d*SR))/SR
def lp(x,f):
    X=np.fft.rfft(x);w=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/(1+(w/f)**4),len(x))
def bp(x,a,b):
    X=np.fft.rfft(x);w=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X*np.exp(-((np.log2((w+1)/np.sqrt(a*b)))/(np.log2(b/a)/2))**2),len(x))
ns=lambda d:rng.standard_normal(int(d*SR))
f=lambda m:440*2**((m-69)/12)
def pluck(m,d=.5):
    t=T(d);h=f(m);return sum(np.sin(2*np.pi*h*k*t)*np.exp(-t*(5+3.5*k))/k**1.25 for k in range(1,7))*np.minimum(1,t/.003)
def bass(m,d=.32):t=T(d);return (np.sin(2*np.pi*f(m)*t)+.35*np.sin(4*np.pi*f(m)*t))*np.exp(-t*6)*np.minimum(1,t/.005)
def bell(m,d=.6):t=T(d);h=f(m);return (np.sin(2*np.pi*h*t)+.4*np.sin(2*np.pi*h*2.76*t)*np.exp(-t*9))*np.exp(-t*6)
def sweep(a,b,d,e=3):t=T(d);fr=a*(b/a)**(t/d);return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*e/d)*np.minimum(1,t/.004)
def whoosh(d=.35,a=400,b=2600):
    x=ns(d);t=T(d);return (bp(x,a,b)*np.sin(np.pi*t/d)**2)*2.2
def thud(d=.4):t=T(d);return np.sin(2*np.pi*np.cumsum(45+120*np.exp(-t*28))/SR)*np.exp(-t*9)*1.2+lp(ns(d),900)*np.exp(-t*30)*.8
def pop(p=1):return sweep(380*p,1100*p,.09,2.5)
def step():t=T(.07);return lp(ns(.07),1500)*np.exp(-t*60)*1.4
def bonk():t=T(.35);return (np.sin(2*np.pi*np.cumsum(520-260*t/.35)/SR)+.5*np.sin(2*np.pi*780*t))*np.exp(-t*14)+np.pad(step(),(0,len(t)-len(step())))
def boing(d=.6):t=T(d);return np.sin(2*np.pi*np.cumsum(190+120*np.sin(2*np.pi*11*t)*np.exp(-t*4)+120*t)/SR)*np.exp(-t*5)
def scratch():t=T(.35);return bp(ns(.35),700,3500)*np.abs(np.sin(2*np.pi*(4+9*t)*t))*np.exp(-t*4)*2.5
def cricket():
    t=T(.32);return np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*28*t)>0)*np.sin(np.pi*t/.32)*.35
def thunder():t=T(1.3);return lp(ns(1.3),260)*np.exp(-t*2.6)*4+bp(ns(1.3),900,5000)*np.exp(-t*22)*1.4
def clatter(p=1):t=T(.22);return sum(np.sin(2*np.pi*q*p*t) for q in(710,1130,1870))*np.exp(-t*24)*.5+lp(ns(.22),3000)*np.exp(-t*45)
# ---- music: bouncy pluck loop, 124 bpm
B=60/124;CH=[(48,[60,64,67]),(45,[57,60,64]),(41,[57,60,65]),(43,[59,62,67])]
MEL=[[76,None,79,76,None,74,72,None],[72,None,76,72,None,71,69,None],[69,72,None,77,None,76,74,None],[74,None,71,74,None,79,None,None]]
def loop(a,b,sp=1.,tr=0,mel=True,drum=True):
    e=B/2/sp;t=a;i=0
    while t<b-.02:
        br,c=CH[(i//8)%4];k=i%8
        if k in(0,4):put(mus,bass(br+tr+(7 if k==4 else 0)-0),t,.75)
        if k%2==1:
            for m in c:put(mus,pluck(m+tr,.22),t,.2)
        if mel and MEL[(i//8)%4][k]:put(mus,pluck(MEL[(i//8)%4][k]+tr,.4),t,.36);put(mus,bell(MEL[(i//8)%4][k]+tr+12,.3),t,.07)
        if drum:
            if k%4==0:put(mus,thud(.16),t,.28)
            if k%4==2:put(mus,bp(ns(.09),1200,6000)*np.exp(-T(.09)*45),t,.5)
            put(mus,bp(ns(.03),6000,12000)*np.exp(-T(.03)*130),t,.22)
        t+=e;i+=1
def drone(a,b,m=36):
    t=T(b-a);x=sum(np.sin(2*np.pi*f(m+q)*t*(1+d)) for q,d in((0,0),(0,.004),(7,0),(1,.002),(12,0)))*(.6+.4*np.sin(2*np.pi*6*t));put(mus,lp(x,700)*np.minimum(1,np.minimum(t/.1,(b-a-t)/.08))*.22,a)
drone(0,2.9);loop(2.92,13.66);loop(14.95,16.25,mel=False);loop(18.62,25.2);loop(26.5,28.3,1.45,2)
t=T(1.9)
for m in(60,64,67,72):put(mus,np.sin(2*np.pi*f(m)*t)*np.minimum(1,t/.15)*np.minimum(1,(1.9-t)/.3)*.13,28.95)
loop(30.2,32.0,mel=False,drum=False);loop(34.5,END-.45);[put(mus,pluck(m,.7),END-.45+i*.03,.4) for i,m in enumerate((60,64,67,72,76))]
# ---- sfx
tl={c['id']:c for c in json.load(open('timeline.json'))['cues']}
P=lambda x,t,g:put(sfx,x,t,g)
P(thunder(),1.42,.8);P(whoosh(),1.3,.5);P(whoosh(),2.85,.5);P(boing(.4),3.02,.4);P(whoosh(.25),5.05,.45);P(whoosh(.25),7.28,.45);P(pop(1.2),7.55,.5);P(whoosh(.2,900,4000),8.33,.4);P(thud(.2),8.74,.35)
t=9.0
while t<13.7:
    P(step(),t,.45);t+=1/3.5
for t in(10.9,11.32,11.74):P(thud(.15),t,.35)
P(whoosh(.2),10.7,.4);P(thud(.2),13.22,.7);P(whoosh(.45,600,3500),13.25,.6);P(bonk(),13.7,1.);P(scratch(),13.72,.5)
for i in range(5):P(bell(84-i*3,.35),13.8+i*.09,.28)
for i in range(6):P(bell(96+(i%2)*3,.15),14.0+i*.13,.12)
P(pop(.7),14.35,.45);P(whoosh(),14.88,.45)
for t in(16.4,16.62,18.1):P(cricket(),t,.8)
P(pop(.9),17.06,.5);P(whoosh(.2),18.58,.4)
s9=tl['09'];at=dict(telur=18.85,sabun=s9['w'][1][1]-.02,es=s9['w'][2][1],galon=20.95,krupuk=21.08,sapu=21.15,mie=21.2,kopi=21.3,bebek=21.42)
for i,(n,t) in enumerate(at.items()):P(whoosh(.22,700,3500),t-.15,.3);P(pop(.8+i*.09),t+.17,.55);P(clatter(.8+i*.07),t+.2,.3)
sq=T(.22);P(np.sin(2*np.pi*np.cumsum(900+500*np.sin(np.pi*sq/.22))/SR)*np.sin(np.pi*sq/.22),21.66,.4)
P(whoosh(),21.95,.45);P(scratch(),25.18,.6)
for i,t in enumerate((25.3,25.42,25.5,25.62,25.74,25.84,25.9,25.98,26.08)):P(clatter(.7+(i*37%7)*.1),t+.42,.42);P(sweep(900,300,.3),t,.12)
P(sweep(180,900,.6,.3)*np.linspace(0,1,int(.6*SR)),25.9,.25);P(whoosh(.5,500,4000),26.42,.8)
t=26.55
while t<28.3:P(step(),t,.6);t+=1/9.2
P(whoosh(.3),28.22,.5)
for i,m in enumerate((72,76,79,84)):P(bell(m,.7),29.32+i*.075,.42)
P(whoosh(.25,900,5000),28.93,.4);P(whoosh(.2),30.12,.35);P(thud(.5),32.2,.6);P(sweep(500,250,.12),32.75,.3);P(sweep(400,200,.2),32.89,.3)
P(sweep(1200,1500,.25,1),33.1,.1);P(bonk(),33.42,.7);P(boing(.5),33.44,.35)
for i,t in enumerate((33.72,33.82,33.9,34.0,34.12,34.28)):P(thud(.2),t,.42);P(clatter(.6+i*.08),t,.35)
P(whoosh(.2),34.42,.4);P(pop(1.1),36.2,.45);P(bell(88,.5),36.95,.3)
def rms(x):
    b=x[:len(x)//4800*4800].reshape(-1,4800);r=np.sqrt((b**2).mean(1));r=r[r>r.max()*.1];return np.sqrt((r**2).mean())
def rd(p):
    w=wave.open(p);return np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768
v=rd('voice.wav')[:N];v=np.pad(v,(0,N-len(v)));rv=rms(v)
env=np.convolve(np.abs(v)>.02,np.ones(7200)/7200,'same');duck=1-.45*np.clip(env*1.6,0,1)
mus=mus/rms(mus)*rv*.42*duck;sfx=sfx/np.abs(sfx).max()*np.abs(v).max()*.62*(1-.25*np.clip(env*1.6,0,1))
x=v+mus+sfx;print('voice rms',rv,'mus/voice dB',20*np.log10(rms(mus)/rv),'peak',abs(x).max())
st=np.stack([x,x],1)*.6/abs(x).max()*1.3;w=wave.open('mix.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(st,-1,1)*32767).astype(np.int16).tobytes())
