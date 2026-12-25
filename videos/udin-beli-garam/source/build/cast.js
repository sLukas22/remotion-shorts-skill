import {THREE,Avatar,box,cyl,sph,mat,tex,tmat,plane,grp,rr} from './lib.js';
const hairBlocks=(H,c,L)=>{for(const[w,h,d,x,y,z,rx=0,rz=0]of L){const b=box(H,w,h,d,mat(c),x,y,z,.1);b.rotation.set(rx,0,rz)}};
export const udin=()=>new Avatar({skin:0xe0a676,shirt:0xe5322d,pants:0x2459c4,pantsLen:.55,shoe:0xffc21a,face:{blush:1},
 shirtTex:tex(512,512,g=>{g.fillStyle='#e5322d';g.fillRect(0,0,512,512);g.fillStyle='#ffd21f';g.beginPath();for(const[i,p]of[[290,90],[150,290],[246,290],[206,430],[366,216],[266,216]].entries())g[i?'lineTo':'moveTo'](...p);g.closePath();g.fill();g.lineWidth=16;g.strokeStyle='#fff';g.lineJoin='round';g.stroke()}),
 extra(a){hairBlocks(a.head,0x2a1a12,[[1.42,.42,1.42,0,1.2,-.04],[1.44,.62,.5,0,.92,-.5],[.24,.5,.9,-.66,.98,-.22],[.24,.5,.9,.66,.98,-.22],[.42,.4,.42,-.45,1.42,.4,.2,.25],[.46,.5,.46,.02,1.5,.36,.35,-.1],[.42,.4,.42,.46,1.4,.34,.2,-.35],[.4,.4,.5,-.2,1.48,-.2,-.2,.3],[.4,.4,.5,.3,1.46,-.3,-.3,-.2]])}});
export const mama=()=>new Avatar({skin:0xe6b088,shirt:0x9b3fc4,sleeveLen:.3,pants:0x9b3fc4,pantsLen:.1,shoe:0xff7fb0,face:{lash:1,blush:1},
 shirtTex:tex(512,512,g=>flower(g,'#9b3fc4',512)),
 extra(a){const t=tex(512,512,g=>flower(g,'#9b3fc4',512),[4,1]);const s=cyl(a.torso,1.0,1.36,1.7,tmat(t),0,-.62,0,4);s.geometry=new THREE.CylinderGeometry(1.36,1.72,1.7,4,1);s.rotation.y=Math.PI/4;s.scale.z=.66;
  box(a.torso,1.5,1.5,.06,mat(0xfff3d6),0,.25,.6,.03);box(a.torso,2.06,.2,1.08,mat(0xffd84d),0,.95,0,.05);
  hairBlocks(a.head,0x3a2015,[[1.44,.44,1.44,0,1.18,-.04],[1.46,.95,.5,0,.78,-.5],[.26,.72,.95,-.67,.86,-.2],[.26,.72,.95,.67,.86,-.2],[1.2,.24,.3,.05,1.16,.6]]);
  sph(a.head,.5,0x3a2015,0,1.62,-.35);for(const[x,c]of[[-.5,0xff6fae],[0,0x57d3e0],[.5,0xff6fae]]){const r=cyl(a.head,.19,.19,.46,c,x,1.43,.42);r.rotation.z=Math.PI/2}
  const sp=a.spat=grp(a.aR,0,-2,.1);const hd=cyl(sp,.09,.09,1.7,0x5b3a22,0,0,.75);hd.rotation.x=Math.PI/2;box(sp,.75,.1,.85,mat(0xc9ced6,{sh:90,sp:0x888888}),0,0,1.9,.04)}});
function flower(g,bg,w){g.fillStyle=bg;g.fillRect(0,0,w,w);for(let i=0;i<5;i++)for(let j=0;j<5;j++){const x=i*110+(j%2)*55+20,y=j*110+30;g.fillStyle=['#ffd84d','#ff8fc6','#fff'][(i+j)%3];for(let k=0;k<5;k++){g.beginPath();g.arc(x+15*Math.cos(k*1.257),y+15*Math.sin(k*1.257),11,0,7);g.fill()}g.fillStyle='#f0762a';g.beginPath();g.arc(x,y,8,0,7);g.fill()}}
export const pak=()=>new Avatar({skin:0xc98d5e,shirt:0xffffff,sleeve:0x1f7a5a,sleeveLen:.45,pants:0x6b3a2a,pantsLen:.8,shoe:0x333333,face:{must:1,browW:22},
 shirtTex:tex(512,512,g=>{g.fillStyle='#1f7a5a';g.fillRect(0,0,512,512);g.strokeStyle='#e8c25a';g.lineWidth=9;for(let i=0;i<5;i++)for(let j=0;j<5;j++){g.beginPath();g.ellipse(i*110+36,j*110+36,36,18,(i+j)%2?.8:-.8,0,7);g.stroke()}g.fillStyle='#174f3c';g.fillRect(248,0,16,512);g.fillStyle='#fff';for(let j=0;j<5;j++){g.beginPath();g.arc(256,60+j*100,10,0,7);g.fill()}}),
 extra(a){a.torso.children[0].material=mat(0x1f7a5a);cyl(a.head,.68,.72,.55,0x17181c,0,1.24,0);hairBlocks(a.head,0x2b2623,[[.2,.4,.7,-.62,.85,-.2],[.2,.4,.7,.62,.85,-.2],[1.2,.4,.3,0,.85,-.52]])}});
export const dito=()=>new Avatar({skin:0xb9794a,shirt:0x19a84f,pants:0xffffff,pantsLen:.5,shoe:0x222222,face:{},
 shirtTex:tex(512,512,g=>{g.fillStyle='#19a84f';g.fillRect(0,0,512,512);g.fillStyle='#fff';g.fillRect(0,60,512,34);g.font='900 280px Poppins';g.textAlign='center';g.fillText('7',256,400)}),
 extra(a){cyl(a.head,.71,.71,.42,0xffb21a,0,1.16,0);const d=sph(a.head,.7,0xffb21a,0,1.32,0);d.scale.y=.5;box(a.head,1.1,.1,.7,mat(0xe08a00),0,1.02,.85,.04);hairBlocks(a.head,0x1a1310,[[1.2,.45,.3,0,.78,-.55]])}});
// ---------- salt, groceries ----------
const packTex=(c1,c2,t,sub)=>tex(512,640,(g,w,h)=>{g.fillStyle=c1;g.fillRect(0,0,w,h);g.fillStyle=c2;g.beginPath();g.moveTo(0,h*.62);g.quadraticCurveTo(w/2,h*.44,w,h*.62);g.lineTo(w,h);g.lineTo(0,h);g.fill();g.textAlign='center';g.fillStyle='#fff';g.strokeStyle=c2;g.lineWidth=26;g.lineJoin='round';let s=150;g.font=`800 ${s}px Poppins`;while(g.measureText(t).width>440){s-=6;g.font=`800 ${s}px Poppins`}g.strokeText(t,w/2,260);g.fillText(t,w/2,260);g.font='800 54px Poppins';g.fillText(sub,w/2,520)});
export function pack(p,c1,c2,t,sub,s=1){const g=grp(p);const m=tmat(packTex(c1,c2,t,sub),{shininess:50});box(g,1.1*s,1.35*s,.5*s,new THREE.MeshPhongMaterial({color:c2}),0,0,0,.14*s);plane(g,.98*s,1.2*s,m,0,0,.255*s);const b=plane(g,.98*s,1.2*s,m,0,0,-.255*s);b.rotation.y=Math.PI;return g}
export const garam=(p,s=1)=>pack(p,'#2f8cff','#0b3fa8','GARAM','DAPUR 500g',s);
export const ITEMS={
 telur(p){const g=grp(p);box(g,1.9,.28,1.3,0x9aa3ad,0,-.15,0,.05);for(let i=0;i<4;i++)for(let j=0;j<3;j++){const e=sph(g,.2,0xf0c49a,-.68+i*.45,.12,-.42+j*.42);e.scale.y=1.25}return g},
 sabun:p=>{const g=grp(p);pack(g,'#ff7fc0','#d11f7a','SABUN','WANGI',.95);return g},
 es(p){const g=grp(p);const c=cyl(g,.36,.04,1,0xdc9a4e,0,-.4,0,18);sph(g,.42,0xff9ecb,0,.2,0);sph(g,.36,0xfff3d0,.02,.66,0);sph(g,.12,0xe5322d,.02,1.06,0);return g},
 galon(p){const g=grp(p);const m=mat(0x58b8ff,{tr:.82,sh:90,sp:0x999999});cyl(g,.72,.72,1.5,m);cyl(g,.25,.7,.35,m,0,.92,0);cyl(g,.26,.26,.25,0x1a55c9,0,1.2,0);cyl(g,.75,.75,.1,m,0,.2,0);return g},
 mie:p=>{const g=grp(p);pack(g,'#ffd21f','#d62a1e','MIE','KUAH',.95);return g},
 kopi:p=>{const g=grp(p);pack(g,'#7a4a28','#3a1d0d','KOPI','TUBRUK',.9);return g},
 krupuk(p){const g=grp(p);cyl(g,.62,.62,1.2,mat(0xdff3ff,{tr:.45,sh:90}));for(let i=0;i<9;i++){const k=sph(g,.24,i%2?0xffe3a8:0xfff4dc,.3*Math.cos(i*2.4),-.4+i*.1,.3*Math.sin(i*2.4));k.scale.z=.4;k.rotation.y=i}cyl(g,.66,.66,.2,0xe5322d,0,.68,0);return g},
 sapu(p){const g=grp(p);cyl(g,.07,.07,3,0xb5793c,0,.6,0);box(g,.9,.8,.25,0xf0a020,0,-1.1,0,.08);box(g,.8,.2,.3,0xe5322d,0,-.66,0,.05);return g},
 bebek(p){const g=grp(p);const b=sph(g,.5,0xffd21f);b.scale.set(1,.8,1.25);sph(g,.34,0xffd21f,0,.55,.3);box(g,.26,.1,.26,0xff7a1a,0,.52,.68,.04);sph(g,.05,0x111111,-.14,.64,.58);sph(g,.05,0x111111,.14,.64,.58);return g}};
export function ball(p){const t=tex(512,256,g=>{g.fillStyle='#fff';g.fillRect(0,0,512,256);g.fillStyle='#1b1b22';for(let i=0;i<5;i++)for(let j=0;j<3;j++){g.beginPath();for(let k=0;k<5;k++)g.lineTo(i*102+(j%2)*51+26+22*Math.cos(k*1.257),j*85+42+22*Math.sin(k*1.257));g.fill()}});return sph(p,.55,tmat(t))}
