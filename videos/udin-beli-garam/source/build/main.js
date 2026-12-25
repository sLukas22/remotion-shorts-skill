import {THREE,cl,ss,lerp,back,hsh,box,cyl,sph,mat,tex,tmat,plane,grp,rr} from './lib.js';
import {udin,mama,pak,dito,garam,ITEMS,ball} from './cast.js';
import {buildHome,buildStreet,buildWarung} from './world.js';
const W=1080,H=1920,FPS=30;
await new FontFace('Poppins','url(Poppins-ExtraBold.ttf)').load().then(f=>document.fonts.add(f));
const TL=await (await fetch('timeline.json')).json();const C=Object.fromEntries(TL.cues.map(c=>[c.id,c]));
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene();const cam=new THREE.PerspectiveCamera(45,W/H,.1,420);
const hemi=new THREE.HemisphereLight(0xffffff,0xb8a890,1.9);S.add(hemi);const sun=new THREE.DirectionalLight(0xfff1d6,2.5);S.add(sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:17,bottom:-15,near:1,far:90});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=4;
const rim=new THREE.DirectionalLight(0xbfe0ff,.7);S.add(rim,rim.target);
const home=buildHome(S),street=buildStreet(S),warung=buildWarung(S);
const U=udin(),M=mama(),P=pak(),D=dito();for(const a of[U,M,P,D])S.add(a.root);
const salt=garam(S,1.15),B=ball(S);
// item tower
const names=['telur','sabun','es','galon','mie','krupuk','kopi','sapu','bebek'];const tower=grp(S);
const slot={telur:[0,0,0,.0],sabun:[-.35,.85,0,.1],es:[.55,1.0,.1,-.1],galon:[0,2.35,0,.05],krupuk:[.1,4.1,0,-.06],mie:[-.3,5.55,0,.15],kopi:[.55,5.5,.1,-.2],bebek:[.05,6.7,0,0],sapu:[1.25,1.9,-.2,-.16]};
const it={};for(const n of names){it[n]=ITEMS[n](tower)}
// thought bubble
const bub=grp(S);const bt=tex(600,440,()=>{});const bg=bt.image.getContext('2d');const bp=plane(bub,3.5,2.57,new THREE.MeshBasicMaterial({map:bt,transparent:true,depthWrite:false,fog:false}));bub.renderOrder=5;
let bkey='';function bubble(k,t){if(k!==bkey){bkey=k;const g=bg;g.clearRect(0,0,600,440);const cs=[[150,190,95],[270,120,95],[410,130,100],[480,215,85],[380,275,90],[220,280,90],[300,200,130]];
 for(const[pad,c]of[[12,'#20242e'],[0,'#ffffff']]){g.fillStyle=c;for(const[x,y,r]of cs){g.beginPath();g.arc(x,y,r+pad,0,7);g.fill()}for(const[x,y,r]of[[215,392,24],[262,428,9]]){g.beginPath();g.arc(x,y,r+pad*.8,0,7);g.fill()}}
 g.textAlign='center';if(k==='salt'){g.save();g.translate(300,205);g.rotate(-.08);g.fillStyle='#2f8cff';rr(g,-75,-105,150,210,18);g.fill();g.fillStyle='#0b3fa8';rr(g,-75,20,150,85,18);g.fill();g.fillStyle='#fff';g.font='800 42px Poppins';g.fillText('GARAM',0,-20);g.font='90px sans-serif';g.restore()}
 else{g.fillStyle=k==='?'?'#e5322d':'#20242e';g.font='800 190px Poppins';g.fillText(k,300,k==='...'?230:270)}bt.needsUpdate=true}}
// letters
const letters=[...'GARAM'].map((ch,i)=>{const g=grp(S);const c=[0xffd21f,0xe5322d,0x37b34a,0x2f8cff,0xff7fc0][i];box(g,1,1,.4,c,0,0,0,.1);const m=tmat(tex(128,128,q=>{q.fillStyle='#fff';q.font='800 104px Poppins';q.textAlign='center';q.fillText(ch,64,102)}),{transparent:true});plane(g,.95,.95,m,0,0,.21);const b=plane(g,.95,.95,m,0,0,-.21);b.rotation.y=Math.PI;return g});
const starM=mat(0xffd21f,{em:0x7a5a00});const stars=[0,1,2,3].map(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.13:.3,a=i*.628+1.57;s[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a))}const q=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false}),starM);S.add(q);return q});
const puffs=[];for(let i=0;i<40;i++){const p=sph(S,1,new THREE.MeshLambertMaterial({color:0xf3ead8,transparent:true}));p.castShadow=p.receiveShadow=false;puffs.push(p)}
const rays=plane(S,26,26,new THREE.MeshBasicMaterial({map:tex(1024,1024,g=>{g.translate(512,512);for(let i=0;i<16;i++){g.rotate(Math.PI/8);const q=g.createRadialGradient(0,0,20,0,0,512);q.addColorStop(0,'rgba(255,240,150,.95)');q.addColorStop(1,'rgba(255,220,90,0)');g.fillStyle=q;g.beginPath();g.moveTo(0,0);g.lineTo(-52,-512);g.lineTo(52,-512);g.fill()}}),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
// ragdoll sim (parts of Udin fall apart)
const T_BREAK=33.42;const sim={};{const v={head:[-.6,9,3.2,1.2,0,2.4],torso:[.3,2.5,-1.6,-1.5,0,.5],aL:[-4.4,6,1.4,2,0,4],aR:[4.2,7,.4,-3,0,-4.4],lL:[-3,3.4,3,3,0,1.6],lR:[3,4,2.6,2.2,0,-2]};const fl={head:.02,torso:.52,aL:.5,aR:.5,lL:.5,lR:.5};
 for(const k in v){let p=U.base[k].clone(),q=v[k].slice(),r=[k[0]==='a'?-2.95:0,0,0],o=[];for(let i=0;i<150;i++){o.push([p.x,p.y,p.z,...r]);const h=1/30;q[1]-=34*h;p.x+=q[0]*h;p.y+=q[1]*h;p.z+=q[2]*h;for(let j=0;j<3;j++)r[j]+=q[3+j]*h*1.4;if(p.y<fl[k]){p.y=fl[k];q[1]=Math.abs(q[1])>3?-q[1]*.36:0;q[0]*=.6;q[2]*=.6;for(let j=0;j<3;j++)q[3+j]*=.45;
   if(k!=='head'){r[0]=lerp(r[0],Math.PI/2*Math.sign(r[0]||1),.45)}else{r[0]*=.5;r[2]*=.5}}}sim[k]=o}}
function shatter(f){const i=cl(Math.round(f),0,149);for(const k in sim){const s=sim[k][i],p=U.parts[k];p.position.set(s[0],s[1],s[2]);p.rotation.set(s[3],s[4],s[5])}}
// ---------- helpers ----------
const SH=[['A1',0],['A2',1.42],['B1',2.92],['B2',5.12],['C',7.35],['D1',9],['D2',10.75],['D3',12.05],['E',14.95],['F',16.32],['G',18.62],['H',22],['I',25],['J',26.5],['K1',28.35],['K2',30.2],['K3',32.02],['L',32.95],['N',34.5]];
const end=i=>SH[i+1]?.[1]??TL.end;
const talk=(ids,t)=>{for(const id of[].concat(ids)){const c=C[id],k=(t-c.s)*FPS;if(k>=0&&k<c.env.length)return cl(lerp(c.env[k|0],c.env[Math.min(c.env.length-1,(k|0)+1)],k%1)*1.15)}return 0};
const wt=(id,n)=>C[id].w[n][1];
const blink=(t,s)=>{const p=(t+s*1.7)%2.7;return p<.16?1-Math.abs(p-.08)/.08:0};
const sayBob=m=>({hx:-.1*m});
function camSet(a,b,u,f0,f1,shake=0,t=0){const p=a[0].map((v,i)=>lerp(v,b[0][i],u)),q=a[1].map((v,i)=>lerp(v,b[1][i],u));
 const n=(s)=>Math.sin(t*1.9+s)*.035+Math.sin(t*3.1+s*2.3)*.018;cam.position.set(p[0]+n(1)+shake*(hsh(t*91)-.5),p[1]+n(5)+shake*(hsh(t*57)-.5),p[2]);cam.fov=lerp(f0,f1,u);cam.up.set(0,1,0);cam.lookAt(q[0]+n(9)*.6+shake*(hsh(t*33)-.5)*.6,q[1]+n(3)*.6,q[2]);cam.updateProjectionMatrix()}
const kick=(t,t0,a=1,d=.35)=>t<t0||t>t0+d?0:a*(1-(t-t0)/d);
function sunAt(x,y,z,dx=-9,dy=17,dz=13){sun.target.position.set(x,y,z);sun.position.set(x+dx,y+dy,z+dz);rim.target.position.set(x,y,z);rim.position.set(x-dx,y+6,z-12)}
function dust(list){let i=0;for(const[x,y,z,r,o]of list){if(i>=puffs.length)break;const p=puffs[i++];p.visible=o>.01;p.position.set(x,y,z);p.scale.setScalar(Math.max(.01,r));p.material.opacity=o}}
function setTower(on,x,y,z,ry,sw,show){tower.visible=on;if(!on)return;tower.position.set(x,y,z);tower.rotation.set(0,ry,0);names.forEach(n=>{const s=slot[n],e=show(n);it[n].visible=!!e;if(!e)return;const lean=sw*s[1]*s[1]*.02;it[n].position.set(s[0]+lean+(e[0]??0),s[1]+(e[1]??0),s[2]+(e[2]??0));it[n].rotation.set(e[3]??0,0,s[3]-sw*.05*s[1]*.4+(e[4]??0));it[n].scale.setScalar(e[5]??1)})}
const walk=(t,f,a)=>{const s=Math.sin(t*f*Math.PI*2);return{ll:s*a,lr:-s*a,al:-s*a*.9,ar:s*a*.9,y:Math.abs(Math.cos(t*f*Math.PI*2))*.18}};
// ---------- composite canvas ----------
const O=document.getElementById('o');O.width=W;O.height=H;const g=O.getContext('2d');let post={};
const vg=g.createRadialGradient(W/2,H*.46,H*.32,W/2,H*.5,H*.66);vg.addColorStop(0,'rgba(20,10,30,0)');vg.addColorStop(1,'rgba(20,10,30,.42)');
const groups=[];for(const c of TL.cues){let cur=[];const fl=()=>{if(cur.length)groups.push({w:cur,sp:c.sp,s:cur[0][1],e:0,end:c.s+c.d});cur=[]};for(const w of c.w){const len=cur.reduce((a,b)=>a+b[0].length+1,0);if(cur.length&&(len+w[0].length>15||cur.length>=3))fl();cur.push(w);if(/[.!?]$/.test(w[0])&&w[0].length>3)fl();}fl()}
groups.forEach((q,i)=>q.e=Math.min(groups[i+1]?.s??TL.end,q.end+.3));
const COL={udin:'#ffe14a',narr:'#ffe14a',mama:'#ff9ae0',pak:'#8df0b8',dito:'#ffbe55'};
function captions(t){const q=groups.find(q=>t>=q.s-.03&&t<q.e);if(!q)return;const a=back(q.s-.03,q.s+.13,t);let fs=q.w.map(w=>w[0]).join(' ').length>13?86:100;const tx=q.w.map(w=>w[0].toUpperCase());if(q.w[0][0].startsWith('Garaaam')||q.w[0][0]==='Gula!')fs=170;
 g.save();g.font=`800 ${fs}px Poppins`;let ww=tx.map(x=>g.measureText(x).width),sp=fs*.3,tot=ww.reduce((a,b)=>a+b,0)+sp*(tx.length-1);if(tot>840){const k=840/tot;fs*=k;ww=ww.map(x=>x*k);sp*=k;tot=840}
 g.font=`800 ${fs}px Poppins`;const shk=fs>120?4:0;g.translate(W/2-22+(hsh(t*70)-.5)*shk*3,1195+(hsh(t*50)-.5)*shk*3);g.scale(.6+.4*a,.6+.4*a);g.rotate(fs>120?-.05:0);let x=-tot/2;g.lineJoin='round';g.textAlign='left';g.textBaseline='middle';
 q.w.forEach((w,i)=>{const on=t>=w[1]-.03&&(i===q.w.length-1||t<q.w[i+1][1]-.03);const s=on?1.07:1;g.save();g.translate(x+ww[i]/2,0);g.scale(s,s);g.lineWidth=fs*.27;g.strokeStyle='#15101c';g.strokeText(tx[i],-ww[i]/2,6);g.fillStyle=on?COL[q.sp]:'#fff';g.fillText(tx[i],-ww[i]/2,0);g.restore();x+=ww[i]+sp});g.restore()}
function hud(t){let title='MISI',tx='Beli garam',n='0/1',ic='🧂',col='#ffd21f',pop=back(.0,.01,1),bump=0;const T1=29.35,T2=32.75;
 if(t>=T1&&t<T2){title='MISI SELESAI';n='1/1 ✔';col='#58e06f';bump=kick(t,T1,1,.4)}else if(t>=T2){title='MISI BARU!';tx='Beli gula';n='0/1';ic='🍚';col='#ff7a5c';bump=kick(t,T2,1,.4)}else if(t>13.72&&t<24.15){tx='Beli ???';ic='❓';bump=kick(t,13.72,1,.4)}else if(t>=24.15)bump=kick(t,24.15,1,.4);
 g.save();g.translate(90,262);g.scale(.92,.92);g.translate(230,70);g.scale(1+bump*.22,1+bump*.22);g.rotate(bump*.05*Math.sin(t*50));g.translate(-230,-70);g.fillStyle='rgba(18,16,30,.74)';rr(g,0,0,470,140,26);g.fill();g.fillStyle=col;rr(g,0,0,14,140,7);g.fill();g.textBaseline='alphabetic';g.textAlign='left';g.fillStyle=col;g.font='800 34px Poppins';g.fillText(title,40,52);g.fillStyle='#fff';g.font='44px "Noto Color Emoji"';g.fillText(ic,36,110);g.font='800 42px Poppins';g.fillText(tx,100,109);g.textAlign='right';g.fillStyle=col;g.font='800 36px Poppins, "Noto Sans Symbols2", sans-serif';g.fillText(n,446,107);g.restore()}
function speedlines(a,t,c='255,255,255'){g.save();g.translate(W/2,800);for(let i=0;i<46;i++){const th=hsh(i+((t*15)|0)*7)*6.283,r0=560+hsh(i*3+((t*15)|0))*260;g.fillStyle=`rgba(${c},${a})`;g.beginPath();g.moveTo(Math.cos(th)*r0,Math.sin(th)*r0*1.35);g.lineTo(Math.cos(th-.012)*1900,Math.sin(th-.012)*1900);g.lineTo(Math.cos(th+.012)*1900,Math.sin(th+.012)*1900);g.fill()}g.restore()}
// ---------- the story ----------
window.renderFrame=fr=>{const t=fr/FPS;let i=SH.length-1;while(SH[i][1]>t+1e-6)i--;const[id,t0]=SH[i],t1=end(i),u=cl((t-t0)/(t1-t0)),dt=t-t0;
 for(const o of[U.root,M.root,P.root,D.root,salt,B,tower,bub,rays,...letters,...stars,...puffs])o.visible=false;
 const loc='D1D2D3J'.includes(id)?'s':'EFG'.includes(id)?'w':'h';home.visible=loc==='h';street.visible=loc==='s';warung.visible=loc==='w';home.sofa.visible=true;
 S.background=new THREE.Color(loc==='h'?0x5aa89e:0x7fd0ff);S.fog=loc==='h'?null:new THREE.Fog(0xa9defc,50,130);
 hemi.intensity=loc==='h'?1.75:1.9;sun.intensity=2.5;sun.color.set(0xfff1d6);post={};
 const sitU=(x=-2.2)=>({x,y:-.1,z:-3.1,ll:1.5,lr:1.5,llz:.12,lrz:.12});
 if(id==='A1'||id==='A2'){hemi.intensity=.95;sun.intensity=2;sun.color.set(0xff9a7a);sunAt(-1,2,-4,9,9,14);post.red=.2}
 else if(loc==='h')sunAt(0,2,-1);
 switch(id){
 case'A1':{const m=talk('01',t);U.pose({...sitU(-2.6),al:.9,ar:.9,aly:.3,ary:-.3,face:'scared',sweat:t+.3,mouth:m,look:[.2*Math.sin(t*9),-.2],hz:.03*Math.sin(t*38),roll:.012*Math.sin(t*44)});
  M.pose({x:-1.35,y:.95,z:-5.75,face:'angry',ar:2.6+.12*Math.sin(t*6),arz:-.12,al:.2,alz:.6,hx:.22,ry:-.08,look:[-.5,.7]});M.root.scale.setScalar(1.22);
  camSet([[-2.2,3.9,5.2],[-2.05,4.35,-4]],[[-2.2,3.6,3.7],[-2.0,4.55,-4]],ss(0,1,u),46,46,.02,t);break}
 case'A2':{M.pose({x:1.6,z:-6.1,face:'angry',ar:2.75+.15*Math.sin(t*10),arz:-.22,al:.15,alz:.75,hx:.25,look:[-.2,.6]});M.root.scale.setScalar(1.22);
  camSet([[1.2,1.3,3.6],[1.5,4.3,-6]],[[1.25,1.0,.6],[1.6,4.75,-6]],ss(0,.9,u),46,48,kick(t,t0,.5),t);post.flash=kick(t,t0,.9,.14)+kick(t,t0+.24,.5,.1);post.lines=.16;break}
 case'B1':{const m=talk('02',t),jp=Math.sin(cl((t-3.02)/.42)*Math.PI);U.pose({...sitU(),y:-.1+jp*1.1,ll:1.5-jp*.6,lr:1.5-jp*.3,al:.7+jp*1.6,ar:.7+jp*1.6,alz:-jp*.5,arz:-jp*.5,face:t<3.8?'shock':'neutral',ry:lerp(0,.55,ss(3.2,3.6,t)),hy:lerp(0,.35,ss(3.2,3.6,t)),look:[.7,0],blink:blink(t,1)});
  M.pose({x:1.75,z:-5.4,ry:-.35,face:'stern',mouth:m,ar:1.45+.25*Math.sin(t*9)+m*.2,arz:-.25,al:.2,alz:.7,hz:.05*Math.sin(t*5),look:[-.5,0],...sayBob(m)});M.root.scale.setScalar(1);
  camSet([[.9,5,9.2],[-.25,3.3,-4]],[[.7,4.8,8.2],[-.2,3.4,-4]],ss(0,1,u),50,50,kick(t,3.05,.25),t);break}
 case'B2':{const m=talk('02',t);M.pose({x:1.75,z:-4.6,ry:-.08,face:'stern',mouth:m,ar:2.35,arz:-.12+.26*Math.sin(t*11),al:.15,alz:.8,hz:.07*Math.sin(t*5.5),lean:.05+m*.03,look:[-.15,.1],blink:blink(t,2),...sayBob(m)});
  camSet([[1.5,4.6,3.4],[1.95,4.1,-4.6]],[[1.6,4.5,2.3],[1.95,4.25,-4.6]],ss(0,1,u),46,46,0,t);break}
 case'C':{const m=talk('03',t),s=back(7.42,7.65,t),h=Math.sin(cl((t-8.35)/.4)*Math.PI);U.pose({x:-1.5,y:h*.9,z:0,sq:-.06*h+.1*kick(t,8.75,1,.15),face:'proud',mouth:m,ar:lerp(0,t<8.3?2.55:2.95,s),arz:t<8.3?.5*s:-.25,al:t>8.3?2.95*ss(8.3,8.45,t):.1,alz:t>8.3?-.25:.15,blink:blink(t,0),hz:.05*Math.sin(t*6),look:[0,0],...sayBob(m)});
  camSet([[-1.2,4.3,10],[-1.3,4,0]],[[-1.3,4.2,8.6],[-1.4,4.1,0]],ss(0,1,u),46,46,0,t);break}
 case'D1':case'D3':{const zU=3.6*(t-9),hit=13.7,m=talk(['04','06'],t),w=walk(t,1.75,t<hit?.75:.12),st=Math.min(t,hit+.25);const z=3.6*(st-9);const wob=t>hit?Math.sin((t-hit)*14)*Math.exp(-(t-hit)*1.6):0;
  const wave=ss(12.1,12.25,t)*(1-ss(13.2,13.4,t));sunAt(0,2,z);
  U.pose({x:-.6,...w,z,al:w.al,ar:lerp(w.ar,2.7,wave),arz:-wave*(.3+.25*Math.sin(t*16)),face:t<hit?(id==='D1'?'happy':'proud'):(t<hit+.45?'dead':'confused'),mouth:m,lean:t>hit?.35*Math.exp(-(t-hit)*2.2)*Math.cos((t-hit)*7):.05,roll:.05*Math.sin(t*11)*(t<hit?1:0)+wob*.12,hz:wob*.3,hx:t>hit?.5*Math.exp(-(t-hit)*3):0,sq:kick(t,hit,.14,.2),blink:t<hit?blink(t,0):0,look:t>14.3?[Math.sin(t*5)*.6,-.6]:[0,0]});
  if(t<hit||t>14.32){bubble(t<hit?'salt':'...',t);bub.visible=true;const s=t<hit?1:back(14.32,14.5,t);bub.position.set(1.05,6.65+.1*Math.sin(t*5)+(t<hit?w.y:0),z);bub.scale.setScalar(.74*s*(1+.05*Math.sin(t*22*(t<hit?1:0)))+.001);bub.lookAt(cam.position)}
  if(t>hit){const q=t-hit;letters.forEach((l,k)=>{l.visible=q<1.15;const vx=[-4.4,-2.2,.4,2.6,4.6][k],vy=[3.5,5.5,6.5,5.2,3.8][k];l.position.set(.4+vx*q,6.4+vy*q-10*q*q,z+1.5+2*q);l.rotation.set(q*5*(k%2?1:-1),q*4,q*6*(k%2?-1:1))});stars.forEach((s,k)=>{s.visible=q>.1&&q<1.2;const a=q*7+k*1.57;s.position.set(-.6+Math.cos(a)*1.35,5.75+.15*Math.sin(a*2),z+Math.sin(a)*1.35);s.rotation.set(0,q*6,0)});dust([0,1,2,3,4,5,6,7].map(k=>{const a=k*.785;return[-.4+Math.cos(a)*(1+q*7),6.9+Math.sin(a)*(1+q*7),z-.3,.55*(1-q)+.1,cl(.9-q*1.7)]}))}
  if(id==='D3'){const kt=13.22,zD=3.6*(13.7-9)-12;D.pose({x:2.5,z:zD,ry:-.2,ar:t<kt?.4:1.6,al:t<kt?.2:-1,lr:t<kt-.2?0:t<kt?-1.1*ss(kt-.2,kt,t):lerp(-1.1,1.5,ss(kt,kt+.12,t))*(1-ss(kt+.35,kt+.7,t)),face:t>hit?'shock':'happy',look:[-.2,0],...(t>hit?{al:2.9,ar:2.9,lr:0}:{})});B.visible=true;const q=(t-kt)/(hit-kt);if(q<0)B.position.set(2.4,.55,zD+1.4);else if(q<1)B.position.set(lerp(2.4,-.45,q),lerp(.55,4.8,q)+Math.sin(q*Math.PI)*2.4,lerp(zD+1.4,z-.9,q));else{const v=t-hit;B.position.set(-.45+5.6*v,Math.max(.55,4.9+7*v-17*v*v),z-1-2*v)}B.rotation.set(t*12,t*5,0)}
  const cz=id==='D1'?z+11:z+10.2;camSet([[1.5,4.5,cz],[.05,5,z]],[[1.2,4.2,cz],[.1,4.9,z]],u,47,46,kick(t,hit,1,.4),t);post.flash=kick(t,hit,.7,.1);break}
 case'D2':{const m=talk('05',t),j=Math.abs(Math.sin((t-10.75)*6.2));sunAt(2,2,-6);D.pose({x:2,y:j*.7,z:-6,ry:-.18,face:'happy',mouth:m,ar:2.7+.2*Math.sin(t*15),arz:-.3+.2*Math.sin(t*15),al:1.0,aly:.2,blink:blink(t,3),hz:.06*Math.sin(t*8),sq:(1-j)*.05});B.visible=true;B.position.set(.35,.55+Math.abs(Math.sin(t*7.5))*2.2,-4.7);B.rotation.set(t*4,0,t*3);
  camSet([[1.4,3.6,4.4],[1.45,3.7,-6]],[[1.6,3.8,3.2],[1.55,3.8,-6]],ss(0,1,u),46,46,0,t);break}
 case'E':{const m=talk('07',t);sunAt(0,3,3);const w=walk(t,1.9,.6*(1-ss(15.2,15.45,t)));U.pose({x:-1.6,z:lerp(8,5,ss(14.9,15.45,t)),ry:Math.PI-.25,...w,face:'confused'});P.pose({x:.95,y:.75,z:-1.35,ry:-.12,face:'happy',mouth:m,al:.9,alz:.1,ar:lerp(.6,2.6,ss(15.1,15.3,t)*(1-ss(15.9,16.2,t))),arz:-.25-.2*Math.sin(t*15),hz:.06*Math.sin(t*6),blink:blink(t,1),look:[-.2,.1],...sayBob(m)});
  camSet([[1.6,6.6,24],[0,6,0]],[[.7,5.6,13.2],[-.1,5,0]],ss(0,.55,u)*.93+u*.07,48,48,0,t);break}
 case'F':{const m=talk('08',t);sunAt(0,3,3,9,16,-12);const d=Math.sin(t*4.2);U.pose({x:0,z:3.6,ry:Math.PI,face:t<17?'confused':'scared',mouth:m,look:[d>.1?.9:d<-.1?-.9:0,-.35],sweat:t*.9,blink:blink(t*1.7,.5),hz:.09*Math.sin(t*2.2),ar:2.85,arz:.16+.06*Math.sin(t*20),ary:0,al:.2,alz:.1,hy:.12*d});bubble(t<17.05?'...':'?',t);bub.visible=true;bub.position.set(-.85,6.42+.06*Math.sin(t*4),3.7);bub.scale.setScalar(.58*(t<17.05?1:back(17.05,17.25,t)));
  camSet([[-.25,4.7,-3.4],[-.1,4.6,3.6]],[[-.15,4.75,-2.7],[-.05,4.55,3.6]],u,46,46,0,t);bub.lookAt(cam.position);break}
 case'G':{const m=talk('09',t);sunAt(0,3,4);const at={telur:18.85,sabun:wt('09',1)-.02,es:wt('09',2),galon:20.95,krupuk:21.08,mie:21.2,kopi:21.3,bebek:21.42,sapu:21.15};let load=0;for(const n in at)load=Math.max(load,kick(t,at[n]+.2,1,.22));const big=ss(20.9,21.4,t);
  U.pose({x:-.9,z:5,ry:.12,y:0,sq:load*.06,face:t<20.7?'confused':(t<21.6?'determined':'proud'),mouth:m,al:1.0,ar:1.0,alz:-.1,arz:-.1,hz:.12+big*.1,hx:-.05,look:[.4,big?-.6:.4],blink:blink(t,0),lean:-big*.1});
  P.pose({x:.9,y:.75,z:-1.2,face:big>.5?'shock':'happy',ar:1.2+.9*Math.abs(Math.sin(t*9)),al:1.2+.9*Math.abs(Math.cos(t*9)),alz:.3,arz:.3,look:[-.1,.2]});
  setTower(true,-.05,2.62,6.7,0,Math.sin(t*7)*.5*big,n=>{const q=(t-at[n]+.18)/.38;if(q<0)return 0;if(q>1)return[0,-.12*load];return[lerp(1.2,0,q),lerp(4-slot[n][1]*.5,0,q)+Math.sin(q*Math.PI)*3,lerp(-7,0,q),(1-q)*7,(1-q)*4]});
  camSet([[.3,5.1,16.6],[-.1,4.9,5]],[[.2,5.6,17.4],[-.05,5.9,5]],ss(.62,.85,u),42,48,load*.12,t);break}
 case'H':{const a=ss(22,22.7,t),mU=talk('10',t),m=talk('11',t),w=walk(t,2.1,.45*(1-a)),x=lerp(-4.6,-1.75,a),sw=Math.sin(t*4.5)*(1.1-.4*a);U.pose({x,z:.6,ry:.62,...w,al:1,ar:1,alz:-.1,arz:-.1,face:t<24.6?'happy':'neutral',mouth:mU,roll:-sw*.05,hz:.2,look:[.4,-.2],blink:blink(t,0)});
  const r=.62,c=Math.cos(r),s=Math.sin(r);setTower(true,x+.75*c+1.7*s,2.62+w.y,.6-.75*s+1.7*c,r,sw,()=>[0,0]);
  M.pose({x:2.15,z:-2.2,ry:-.35,face:t<23.8?'neutral':'stern',mouth:m,al:.35,alz:.85,ar:t<23.8?.3:1.5+.12*Math.sin(t*9),arz:t<23.8?.8:-.1,hz:.16*ss(23.7,23.95,t),look:[-.6,t<23.7?-.4:0],blink:blink(t,2),...sayBob(m)});
  camSet([[.6,5.6,14.2],[.1,4.9,-.5]],[[.8,5.3,12.6],[.3,4.7,-.5]],ss(0,1,u),50,50,0,t);break}
 case'I':{const q=ss(25.1,25.4,t);U.pose({x:-1.6,z:.6,ry:.05,al:1-.75*ss(25.4,25.6,t),ar:1-.75*ss(25.4,25.6,t),face:'shock',look:[0,0],hz:.02*Math.sin(t*50)*ss(25.7,26.4,t),sweat:t>25.7?t:0});
  const dr={bebek:25.3,kopi:25.42,mie:25.5,krupuk:25.62,galon:25.74,es:25.84,sabun:25.9,sapu:25.98,telur:26.08};setTower(true,-.55,2.62,2.3,.05,0,n=>{const v=t-dr[n];if(v<0)return[0,0];const y=slot[n][1]+2.62;return[(hsh(slot[n][1]*3)-.3)*3.5*v,Math.max(-y+.4,-17*v*v),v*.6,v*6,v*5]});
  camSet([[-1.35,5,9.4],[-1.3,4.6,.6]],[[-1.55,4.75,4.7],[-1.6,4.72,.6]],ss(.35,.98,u),46,42,.05*ss(25.8,26.4,t),t);post.desat=ss(25.4,26.2,t)*.5;post.lines=.2*ss(25.9,26.4,t);break}
 case'J':{const m=Math.max(talk('12',t),t<27.95&&t>26.65?.75:0),z=19*(t-26.5)-10;sunAt(0,2,z);const s=Math.sin(t*4.6*Math.PI*2);U.pose({x:Math.sin(t*5)*.35,z,y:Math.abs(Math.cos(t*4.6*Math.PI*2))*.35,ll:s*1.35,lr:-s*1.35,al:2.7+.35*s,ar:2.7-.35*s,alz:-.35,arz:-.35,lean:.28,hx:-.3,roll:.07*s,face:'shock',mouth:m,look:[0,0],sweat:t*2});
  dust(Array.from({length:26},(_,k)=>{const a=((t*24+k)%26)/26,tb=t-a*.75;return[(hsh(((t*24+k)/26|0)*31+k)-.5)*2.4,.35+a*1.5,19*(tb-26.5)-10-.6,.3+a*1.15,cl(.85-a*.85)]}));
  camSet([[1.1,2.6,z+11.5],[0,4.1,z]],[[-.7,2.2,z+8.6],[0,4.1,z]],ss(0,1,u),52,54,.14,t);post.lines=.3;break}
 case'K1':{const m=talk('13',t),l=back(28.95,29.25,t),pant=Math.sin(t*15)*.05*(1-l*.6);U.pose({x:-.8,z:1,ry:.1,sq:pant*.5+.02,lean:lerp(.42,-.08,l),al:lerp(.25,2.95,l),ar:lerp(.25,2.95,l),alz:.14*l,arz:.14*l,face:t<28.9?'tired':'happy',mouth:Math.max(m,t<28.7?.3+.3*Math.sin(t*15):0),hx:lerp(.25,-.12,l),sweat:t*1.3,blink:blink(t,0)});salt.visible=true;salt.position.set(-.8+.1,lerp(2.1,6.75,l),lerp(2.4,1.2,l)+Math.sin(cl(l)*Math.PI)*1.5);salt.rotation.set(0,.1+Math.sin(t*3)*.25*l,0);salt.scale.setScalar(1.35);
  rays.visible=l>.1;rays.position.set(-.8,6.7,-1.5);rays.rotation.z=t*.5;rays.scale.setScalar(Math.max(.01,l));rays.material.opacity=.55*l;
  camSet([[-.2,3.6,10.4],[-.7,3.8,1]],[[-.7,2.9,10.9],[-1.15,5.2,1]],ss(.1,.5,u),48,48,0,t);break}
 case'K2':case'K3':{const m=talk(['14','16'],t),k3=id==='K3';M.pose({x:2,z:-2,ry:-.12,face:k3?'happy':'sheepish',mouth:m,al:k3?2.7:2.6,alz:k3?-.35:.45+.05*Math.sin(t*18),ar:k3?2.7:.3,arz:k3?-.35:.5,y:k3?Math.abs(Math.sin((t-32.02)*8))*.4:0,hz:k3?0:.14+.04*Math.sin(t*4),look:k3?[0,0]:[t>31.75?-.1:-.7,-.45],blink:blink(t,3),...sayBob(m)});
  k3?camSet([[2,4.6,5.2],[1.95,4.45,-2]],[[2,4.6,4.4],[2,4.6,-2]],ss(0,.3,u),46,46,kick(t,32.2,.35),t):camSet([[1.6,4.6,6.4],[2.05,4.2,-2]],[[1.7,4.6,5.2],[2.05,4.4,-2]],ss(0,1,u),46,44,0,t);if(k3)post.lines=.22;break}
 case'L':{const b=(t-T_BREAK)*FPS;U.pose({x:-.8,z:1,ry:.1,al:2.95,ar:2.95,alz:.14,arz:.14,face:b<0?'shock':'dead',roll:b<0?.03*Math.sin(t*60)*ss(33.05,33.4,t):0,look:[0,0]});if(b>=0)shatter(b);salt.visible=true;const v=Math.max(0,t-T_BREAK),y=6.75-17*v*v;salt.position.set(-.1+Math.min(v,1)*1.3,Math.max(.78,y),1.2+Math.min(v,.7)*1.5);salt.rotation.set(0,.1,y<.78?0:v*1.5);salt.scale.setScalar(1.35);
  M.pose({x:2.5,z:-2.9,ry:-.35,face:b<4?'happy':'shock',al:b<4?.2:1.9,ar:b<4?.2:1.9,alz:.2,arz:.2,look:[-.5,b>4?.6:0]});const q=t-T_BREAK;if(q>0)dust(Array.from({length:14},(_,k)=>[-.8+Math.cos(k*.45)*(1+q*5),.4+hsh(k)*1.2*q+.2,1+Math.sin(k*.45)*(1+q*5),.35+q*.7,cl(.8-q*1.3)]));
  camSet([[.1,4.4,13.6],[-.15,4.6,0]],[[.2,4.1,12.8],[0,3.2,0]],ss(.3,.75,u),48,48,kick(t,T_BREAK,.5)+kick(t,T_BREAK+.55,.4),t);break}
 case'N':{const m=talk('15',t);U.pose({x:-.8,z:1,face:t>36.3?'happy':'tired',mouth:m,blink:blink(t,0),look:[0,-.1]});shatter(149);const h=U.parts.head;h.position.set(.62,.0+.05*m,3.6);h.rotation.set(-.1-.08*m,-.02,.1+.05*Math.sin(t*3));
  for(const[k,p,r]of[['torso',[-1.1,.52,-.8],[-1.57,0,.3]],['aL',[-1.5,.5,1.7],[1.57,0,1.1]],['aR',[2.9,.5,1.1],[1.57,0,-.7]],['lL',[-1.9,.5,3.0],[1.57,0,-.5]],['lR',[1.7,.5,-1.6],[1.57,0,.5]]]){U.parts[k].position.set(...p);U.parts[k].rotation.set(...r)}
  salt.visible=true;salt.position.set(1.25,.6,2.9);salt.rotation.set(0,-.3,0);salt.scale.setScalar(.85);M.pose({x:2.5,z:-9.6,ry:-.2,face:'sheepish',al:2.6,alz:.45,ar:.3,arz:.6,look:[-.4,.5]});
  camSet([[-.1,1.7,12],[0,.55,3.4]],[[0,1.5,10.4],[0,.35,3.4]],ss(0,1,u),42,42,0,t);break}}
 if(id!=='A1'&&id!=='A2')M.root.scale.setScalar(1);if(bub.visible)bub.lookAt(cam.position);
 R.render(S,cam);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;if(post.desat){g.filter=`saturate(${1-post.desat}) brightness(${1-post.desat*.35})`}else g.filter=loc==='h'?'saturate(1.12) contrast(1.05)':'saturate(1.12) contrast(1.05)';g.drawImage(R.domElement,0,0);g.filter='none';
 if(post.red){g.globalCompositeOperation='multiply';g.fillStyle=`rgba(255,120,110,${post.red*2})`;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
 g.fillStyle=vg;g.fillRect(0,0,W,H);if(post.lines)speedlines(post.lines,t);
 hud(t);captions(t);if(post.flash>0){g.fillStyle=`rgba(255,255,255,${cl(post.flash)})`;g.fillRect(0,0,W,H)}
 return O.toDataURL('image/jpeg',.94)};
window.N=Math.round(TL.end*FPS);window.ready=true;
