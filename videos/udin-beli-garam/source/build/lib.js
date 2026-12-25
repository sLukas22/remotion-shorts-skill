import * as THREE from './node_modules/three/build/three.module.js';
import {RoundedBoxGeometry} from './node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {THREE};
export const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const lerp=(a,b,t)=>a+(b-a)*t;
export const back=(a,b,x)=>{x=cl((x-a)/(b-a));const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
export const hsh=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const mc={};
export function mat(c,o={}){const k=c+JSON.stringify(o);return mc[k]??=new THREE.MeshPhongMaterial({color:c,shininess:o.sh??22,specular:o.sp??0x1c1c1c,emissive:o.em??0,transparent:!!o.tr,opacity:o.tr??1,side:o.ds?2:0})}
export function tex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t}
export const tmat=(t,o={})=>new THREE.MeshPhongMaterial({map:t,shininess:12,specular:0x111111,...o});
const gc={};
export function box(p,w,h,d,m,x=0,y=0,z=0,r=.08){r=Math.min(r,w/2.01,h/2.01,d/2.01);const k=[w,h,d,r].join();const g=gc[k]??=r>.004?new RoundedBoxGeometry(w,h,d,3,r):new THREE.BoxGeometry(w,h,d);const q=new THREE.Mesh(g,typeof m==='number'?mat(m):m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;p&&p.add(q);return q}
export function cyl(p,r1,r2,h,m,x=0,y=0,z=0,n=28){const q=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,n),typeof m==='number'?mat(m):m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;p&&p.add(q);return q}
export function sph(p,r,m,x=0,y=0,z=0){const q=new THREE.Mesh(new THREE.SphereGeometry(r,24,18),typeof m==='number'?mat(m):m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;p&&p.add(q);return q}
export function plane(p,w,h,m,x=0,y=0,z=0){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y,z);p&&p.add(q);return q}
export const grp=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p&&p.add(g);return g};
export const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};

// ---------- faces ----------
const FACES={ // brow: [tilt,raise], eye:[w,h], mouth type
 happy:{b:[0,0],e:[1,1],m:'smile'},neutral:{b:[0,0],e:[1,1],m:'flat'},scared:{b:[-.35,10],e:[1.15,1.25],m:'wobble',tiny:1},
 angry:{b:[.45,-6],e:[1.05,.85],m:'frown'},stern:{b:[.3,-2],e:[1,.9],m:'flat'},proud:{b:[.15,6],e:[1,.75],m:'grin'},
 confused:{b:[-.15,12],e:[1,1.1],m:'small',asym:1},shock:{b:[-.1,22],e:[1.3,1.4],m:'o',tiny:1},tired:{b:[-.3,2],e:[1,.55],m:'wobble'},
 sheepish:{b:[-.3,10],e:[1,.9],m:'smile'},dead:{x:1,b:[0,0],e:[1,1],m:'wobble'},determined:{b:[.35,-2],e:[1.05,.95],m:'grit'}};
export function drawFace(g,name,mouth,blink,look,opt){const F=FACES[name],W=512;g.clearRect(0,0,W,W);g.lineCap='round';g.lineJoin='round';
 const ex=92,ey=205;
 for(const s of[-1,1]){const x=256+s*ex,w=36*F.e[0],h=50*F.e[1]*(1-blink*.92);
  if(F.x){g.strokeStyle='#1d1512';g.lineWidth=16;g.beginPath();g.moveTo(x-28,ey-28);g.lineTo(x+28,ey+28);g.moveTo(x+28,ey-28);g.lineTo(x-28,ey+28);g.stroke();}
  else{g.fillStyle='#fff';g.strokeStyle='#1d1512';g.lineWidth=7;g.beginPath();g.ellipse(x,ey,w,Math.max(4,h),0,0,7);g.fill();g.stroke();
   if(blink<.6){g.save();g.clip();const r=F.tiny?13:22;g.fillStyle='#1d1512';g.beginPath();g.ellipse(x+look[0]*14,ey+look[1]*16,r,r*1.2,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+look[0]*14+r*.35,ey+look[1]*16-r*.5,r*.33,0,7);g.fill();g.restore();}
   if(opt.lash){g.lineWidth=9;g.beginPath();g.moveTo(x+s*w*.8,ey-h*.6);g.lineTo(x+s*(w+20),ey-h*.6-16);g.stroke();}}
  const by=ey-78-F.b[1]-(F.asym&&s>0?18:0);g.strokeStyle=opt.brow??'#1d1512';g.lineWidth=opt.browW??15;g.beginPath();g.moveTo(x-s*36,by+36*F.b[0]);g.lineTo(x+s*36,by-36*F.b[0]);g.stroke();
  if(opt.blush){g.fillStyle='rgba(240,90,90,.28)';g.beginPath();g.ellipse(256+s*150,ey+82,32,20,0,0,7);g.fill();}}
 const my=opt.must?365:345,o=mouth;g.strokeStyle='#3a1512';g.lineWidth=11;
 if(o>.1){const w=44+o*22,h=12+o*58;g.fillStyle='#5a1414';g.beginPath();g.ellipse(256,my,w,h,0,0,7);g.fill();g.save();g.clip();g.fillStyle='#ff7a7a';g.beginPath();g.ellipse(256,my+h*.75,w*.7,h*.55,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(256-w,my-h-2,w*2,Math.min(16,h*.5));g.restore();g.stroke();}
 else{g.beginPath();const m=F.m;
  if(m==='smile'){g.arc(256,my-52,72,.6,Math.PI-.6)}else if(m==='grin'){g.moveTo(190,my-14);g.quadraticCurveTo(270,my+48,330,my-26)}
  else if(m==='frown'){g.arc(256,my+62,68,Math.PI+.7,-.7)}else if(m==='flat'){g.moveTo(214,my);g.lineTo(298,my)}
  else if(m==='small'){g.moveTo(240,my);g.quadraticCurveTo(262,my-14,288,my+4)}else if(m==='o'){g.ellipse(256,my,20,26,0,0,7)}
  else if(m==='wobble'){g.moveTo(200,my);for(let i=1;i<=8;i++)g.lineTo(200+i*14,my+(i%2?-11:9))}
  else if(m==='grit'){g.fillStyle='#fff';g.roundRect(196,my-20,120,40,14);g.fill();for(let i=1;i<5;i++){g.moveTo(196+i*24,my-18);g.lineTo(196+i*24,my+18)}}
  g.stroke();}
 if(opt.must){g.fillStyle='#20160f';g.beginPath();g.moveTo(256,296);g.bezierCurveTo(200,276,150,300,126,346);g.bezierCurveTo(170,344,220,350,256,326);g.bezierCurveTo(292,350,342,344,386,346);g.bezierCurveTo(362,300,312,276,256,296);g.fill();}
 if(opt.sweat){g.fillStyle='#7fd4ff';for(const[x,y,p]of[[88,120,0],[430,150,.4],[70,250,.7]]){const q=(opt.sweat+p)%1;g.globalAlpha=1-q*q;g.beginPath();g.ellipse(x,y+q*120,12,18,0,0,7);g.fill();g.globalAlpha=1}}
}
// ---------- avatar ----------
export class Avatar{
 constructor(o){this.o=o;const R=this.root=grp(null),B=this.body=grp(R);const skin=mat(o.skin);
  this.torso=grp(B,0,2,0);
  const front=o.shirtTex?tmat(o.shirtTex):mat(o.shirt),sm=mat(o.shirt);
  const t=box(this.torso,2,2,1,sm,0,1,0,.1);if(o.shirtTex){const p=plane(this.torso,1.86,1.86,front,0,1,.505);p.receiveShadow=true}
  this.head=grp(B,0,4,0);
  const pts=[[0,0],[.46,0],[.58,.05],[.64,.16],[.64,1.04],[.58,1.16],[.46,1.22],[0,1.22]].map(p=>new THREE.Vector2(...p));
  const h=new THREE.Mesh(new THREE.LatheGeometry(pts,40),skin);h.castShadow=h.receiveShadow=true;this.head.add(h);
  this.fc=document.createElement('canvas');this.fc.width=this.fc.height=512;this.ft=new THREE.CanvasTexture(this.fc);this.ft.colorSpace=THREE.SRGBColorSpace;this.ft.anisotropy=4;
  const A=1.9;const f=new THREE.Mesh(new THREE.CylinderGeometry(.652,.652,1.18,24,1,true,-A/2,A),new THREE.MeshPhongMaterial({map:this.ft,transparent:true,shininess:10,specular:0,polygonOffset:true,polygonOffsetFactor:-2}));f.position.y=.62;f.receiveShadow=true;this.head.add(f);
  const limb=(x,y,c1,c2,split,foot)=>{const g=grp(B,x,y,0);box(g,.98,2*split,.98,mat(c1),0,-split,0,.1);box(g,.94,2*(1-split),.94,mat(c2),0,-2*split-(1-split),0,.1);if(foot)box(g,1,.3,1.16,mat(foot),0,-1.87,.08,.1);return g};
  this.aL=limb(-1.5,3.9,o.sleeve??o.shirt,o.skin,o.sleeveLen??.35);this.aR=limb(1.5,3.9,o.sleeve??o.shirt,o.skin,o.sleeveLen??.35);
  // shoulders pivot a bit below top
  this.lL=limb(-.5,2,o.pants,o.skin,o.pantsLen??.5,o.shoe);this.lR=limb(.5,2,o.pants,o.skin,o.pantsLen??.5,o.shoe);
  o.extra&&o.extra(this);this.parts={torso:this.torso,head:this.head,aL:this.aL,aR:this.aR,lL:this.lL,lR:this.lR};
  this.base={};for(const k in this.parts)this.base[k]=this.parts[k].position.clone();
 }
 pose(p){const R=this.root;R.position.set(p.x??0,p.y??0,p.z??0);R.rotation.set(0,p.ry??0,0);
  const s=p.sq??0;this.body.scale.set(1+s*.5,1-s,1+s*.5);this.body.rotation.set(p.lean??0,0,p.roll??0);
  for(const k in this.parts){this.parts[k].position.copy(this.base[k]);this.parts[k].rotation.set(0,0,0)}
  this.head.rotation.set(p.hx??0,p.hy??0,p.hz??0,'YXZ');
  this.aL.rotation.set(-(p.al??0),p.aly??0,-(p.alz??0),'ZXY');this.aR.rotation.set(-(p.ar??0),p.ary??0,p.arz??0,'ZXY');
  this.lL.rotation.set(-(p.ll??0),0,-(p.llz??0));this.lR.rotation.set(-(p.lr??0),0,p.lrz??0);
  drawFace(this.fc.getContext('2d'),p.face??'neutral',p.mouth??0,p.blink??0,p.look??[0,0],{...this.o.face,sweat:p.sweat});this.ft.needsUpdate=true;R.visible=true;}
}
export const dots=(bg,fn,w=512)=>tex(w,w,(g)=>{g.fillStyle=bg;g.fillRect(0,0,w,w);fn(g)});
