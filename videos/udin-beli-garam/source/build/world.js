import {THREE,box,cyl,sph,mat,tex,tmat,plane,grp,hsh,rr} from './lib.js';
import {ITEMS,garam} from './cast.js';
const tile=(a,b,n,rep)=>tex(512,512,g=>{const s=512/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){g.fillStyle=(i+j)%2?a:b;g.fillRect(i*s,j*s,s,s);g.strokeStyle='rgba(0,0,0,.08)';g.lineWidth=3;g.strokeRect(i*s,j*s,s,s)}},rep);
export function buildHome(S){const G=grp(S);
 const f=plane(G,40,40,tmat(tile('#f3e3c4','#e6cfa4',2,[10,10]),{shininess:40}),0,0,0);f.rotation.x=-Math.PI/2;f.receiveShadow=true;
 const wall=tmat(tex(512,512,g=>{g.fillStyle='#7fd0c4';g.fillRect(0,0,512,512);g.fillStyle='#74c4b8';for(let i=0;i<8;i+=2)g.fillRect(i*64,0,64,512)},[1.5,1]));
 const W=(w,h,x,y,z,ry=0)=>{const b=box(G,w,h,.4,wall,x,y,z,.001);b.rotation.y=ry;return b};
 W(11,14,-5.3,7,-7);W(12,14,11.6,7,-7);W(5.6,5.4,2.9,11.3,-7); // door gap x .2..5.6, y<8.6
 W(22,14,-9.5,7,3,Math.PI/2);W(22,14,10.5,7,3,Math.PI/2);
 box(G,11,.8,.2,0xffffff,-5.3,.4,-6.7,.03);box(G,12,.8,.2,0xffffff,11.6,.4,-6.7,.03);
 for(const x of[.15,5.65])box(G,.4,8.8,.7,0x8a5230,x,4.4,-6.9,.05);box(G,5.9,.45,.7,0x8a5230,2.9,8.75,-6.9,.05);
 // kitchen beyond
 const k=grp(G,2.9,0,-13);box(k,14,14,.3,mat(0xffe08a),0,7,-1,.01);const kc=box(k,9,2.9,1.6,0xffffff,0,1.45,.2,.06);box(k,9.2,.25,1.8,0x5a6270,0,3,.2,.04);
 box(k,2.2,.25,1.2,0x2d3036,1.2,3.25,.3,.04);cyl(k,.8,.62,.9,mat(0xb8bec8,{sh:90,sp:0x888888}),1.2,3.85,.3);box(k,8,2.2,1,0xf08a3c,0,7.4,-.3,.06);for(let i=0;i<4;i++)box(k,1.8,1.9,.1,0xffb060,-3+i*2,7.4,.25,.05);
 for(let i=0;i<4;i++)cyl(k,.22,.22,.7,[0xe5322d,0x2f8cff,0x37b34a,0xffffff][i],-3+i*.6,3.5,.3);
 // sofa
 const s=G.sofa=grp(G,-3,0,-3.4);const sc=mat(0xf47c2c),sd=mat(0xd9641a);box(s,6.4,1.1,3,sd,0,.75,0,.2);box(s,6.4,2.6,.9,sc,0,2.3,-1.2,.25);for(const x of[-3,3])box(s,.9,2.1,3.1,sc,x,1.35,0,.25);for(const x of[-1.27,1.27])box(s,2.45,.55,2.4,sc,x,1.5,.2,.18);
 const pl=box(s,1.3,1.3,.5,0xffd84d,-2,2.4,-.4,.2);pl.rotation.set(-.25,.2,.15);
 // rug
 const rug=box(G,8,.08,5,tmat(tex(512,320,g=>{['#c0392b','#f4d58d','#2a6f97','#f4d58d','#c0392b'].forEach((c,i)=>{g.fillStyle=c;rr(g,i*26,i*26,512-i*52,320-i*52,20);g.fill()})})),-.6,.05,1.8,.02);
 // pictures, clock, window
 const pic=(x,y,w,h,fn)=>{box(G,w+.3,h+.3,.16,0x6b3f22,x,y,-6.74,.04);plane(G,w,h,tmat(tex(256,256,fn)),x,y,-6.64)};
 pic(-4.6,7.6,2.2,2.2,g=>{g.fillStyle='#bfe8ff';g.fillRect(0,0,256,256);g.fillStyle='#3a8f4a';g.beginPath();g.moveTo(0,200);g.lineTo(90,70);g.lineTo(170,180);g.lineTo(210,120);g.lineTo(256,190);g.lineTo(256,256);g.lineTo(0,256);g.fill();g.fillStyle='#ffd21f';g.beginPath();g.arc(200,60,26,0,7);g.fill()});
 pic(-1.7,8.2,1.4,1.8,g=>{g.fillStyle='#fff';g.fillRect(0,0,256,256);g.fillStyle='#d62a1e';g.fillRect(0,0,256,60);g.fillStyle='#fff';g.font='800 40px Poppins';g.textAlign='center';g.fillText('KALENDER',128,45,230);g.fillStyle='#444';g.font='800 24px Poppins';for(let i=0;i<28;i++)g.fillText(i+1,24+(i%7)*35,100+(i/7|0)*42)});
 // lamp + tv table right
 const tv=grp(G,8.6,0,-4);box(tv,3,1.6,1.8,0x8a5230,0,.8,0,.08);box(tv,2.8,1.9,.3,0x1b1c22,0,2.7,0,.08);plane(tv,2.5,1.6,new THREE.MeshBasicMaterial({color:0x5fc8ff}),0,2.7,.16);
 const pt=grp(G,-7.6,0,-5);cyl(pt,.7,.5,1.2,0xc9562c,0,.6,0);for(let i=0;i<8;i++){const l=box(pt,.35,2.6,.08,0x2f9e4a,Math.cos(i*.785)*.6,2.2,Math.sin(i*.785)*.6,.03);l.rotation.set(Math.sin(i*.785)*.5,-i*.785,-Math.cos(i*.785)*.5)}
 return G}
function tree(p,x,z,s=1){const g=grp(p,x,0,z);g.scale.setScalar(s);cyl(g,.4,.5,4,0x8a5a34,0,2,0,8);box(g,3.6,2.2,3.6,0x3fae49,0,4.8,0,.3);box(g,2.5,1.7,2.5,0x55c65a,.2,6.4,.1,.3);box(g,1.6,1.4,1.6,0x3fae49,-1.6,5.7,1,.25);return g}
function house(p,x,z,ry,c,roof){const g=grp(p,x,0,z);g.rotation.y=ry;box(g,9,6,7,c,0,3,0,.05);const r=new THREE.Mesh(new THREE.CylinderGeometry(.01,6.6,3.6,4,1),mat(roof));r.rotation.y=Math.PI/4;r.scale.set(1.08,1,.9);r.position.y=7.75;r.castShadow=true;g.add(r);box(g,1.8,3.8,.2,0x7a4526,-1.8,1.9,3.55,.04);box(g,.2,.2,.1,0xffd84d,-1.2,1.9,3.7,.03);for(const wx of[1.8]){box(g,2.8,2.2,.2,0xffffff,wx,3.4,3.55,.04);box(g,2.4,1.8,.22,mat(0x8fd6ff,{sh:90,sp:0x777777}),wx,3.4,3.58,.02);box(g,.12,1.9,.26,0xffffff,wx,3.4,3.6,.01)}box(g,9.6,.4,2,0xcfc4b2,0,.2,4.2,.04);for(const q of[-3.4,0,3.2]){cyl(g,.4,.3,.6,0xc9562c,q,.7,4.6);sph(g,.55,q?0x3fae49:0xff6fae,q,1.35,4.6)}return g}
const stud=()=>tex(256,256,g=>{g.fillStyle='#62c24f';g.fillRect(0,0,256,256);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle='rgba(0,60,0,.18)';g.beginPath();g.arc(i*64+34,j*64+36,18,0,7);g.fill();g.fillStyle='#70d05c';g.beginPath();g.arc(i*64+32,j*64+32,18,0,7);g.fill()}},[50,50]);
export const roadTex=()=>tex(256,512,g=>{g.fillStyle='#7d828c';g.fillRect(0,0,256,512);for(let i=0;i<260;i++){g.fillStyle=i%2?'rgba(255,255,255,.06)':'rgba(0,0,0,.07)';g.fillRect(hsh(i)*256,hsh(i+500)*512,5,5)}g.fillStyle='#f4f0e4';g.fillRect(120,60,16,230)},[1,24]);
export function buildStreet(S){const G=grp(S);const gr=plane(G,300,300,tmat(stud()),0,-.02,0);gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;
 const rd=plane(G,9,240,tmat(roadTex()),0,.01,0);rd.rotation.x=-Math.PI/2;rd.receiveShadow=true;
 for(const s of[-1,1]){box(G,.6,.35,240,0xd9d3c4,s*4.8,.15,0,.05)}
 const cs=[0xffe08a,0xff9e80,0x9ad7ff,0xc7f0a8,0xf4b6e0,0xfff0d0],rs=[0xc9462c,0xb5532a,0x9c3a2a];
 for(let i=0;i<14;i++){const z=-78+i*12;house(G,-11.5,z,Math.PI/2,cs[i%6],rs[i%3]);house(G,11.5,z+5,-Math.PI/2,cs[(i+3)%6],rs[(i+1)%3]);
  if(i%2)tree(G,-6.4,z+6,.62);else tree(G,6.5,z-1,.6);
  const px=-5.7;if(i%2==0){cyl(G,.16,.2,12,0x9a9488,5.7,6,z+3,8);box(G,2.6,.2,.2,0x6b5a45,5.7,11,z+3,.03);for(const w of[-1,0,1]){const l=box(G,.05,.05,24,0x333333,5.7+w,11.05,z+15,.001);l.castShadow=false}}}
 // strings of small flags
 for(let k=0;k<7;k++){const z=-60+k*22;for(let i=0;i<12;i++){const x=-5.4+i*.98,y=9.4-1.3*Math.sin((i+.5)/12*Math.PI);const f=new THREE.Mesh(new THREE.CircleGeometry(.46,3),mat([0xe5322d,0xffffff,0xffd21f,0x2f8cff][i%4],{ds:1}));f.rotation.z=-Math.PI/2;f.position.set(x,y,z);G.add(f)}}
 clouds(G);return G}
export function clouds(G){const m=new THREE.MeshBasicMaterial({color:0xffffff,fog:false});for(let i=0;i<16;i++){const g=grp(G,(hsh(i)-.5)*190,34+hsh(i+9)*30,-95-hsh(i+4)*30);for(let j=0;j<4;j++){const b=box(g,9+hsh(i*7+j)*8,4+hsh(i+j)*3,4,m,j*6-9,hsh(j+i*3)*3,j%2,1.2);b.castShadow=b.receiveShadow=false}}}
export function buildWarung(S){const G=grp(S);const gr=plane(G,200,200,tmat(stud()),0,-.02,0);gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;
 const pv=plane(G,30,16,tmat(tile('#d8d2c4','#cbc4b4',2,[8,4])),0,.01,7);pv.rotation.x=-Math.PI/2;pv.receiveShadow=true;
 const wd=mat(0xb5763f),wd2=mat(0x8f5a2c);
 box(G,11,8.6,.3,tmat(tex(512,512,g=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#59a8d8':'#4f9ccc';g.fillRect(i*64,0,64,512)}})),0,4.3,-5,.01);for(const x of[-5.4,5.4]){box(G,.3,8.6,6,0x4f9ccc,x,4.3,-2,.01);box(G,.45,9,.45,wd2,x,4.5,1.2,.05)}
 // counter
 box(G,10.6,2.7,1.5,wd,0,1.35,.6,.05);for(let i=0;i<9;i++)box(G,.08,2.6,.06,wd2,-4.7+i*1.17,1.35,1.36,.01);box(G,11,.28,2,0xf4d7a4,0,2.84,.6,.06);
 // shelves
 const pc=[0xe5322d,0xffd21f,0x2f8cff,0x37b34a,0xff7fc0,0xf47c2c,0xffffff,0x9b3fc4];for(let r=0;r<4;r++){const y=2.6+r*1.45;box(G,10.4,.15,1.3,wd2,0,y,-4.2,.02);for(let i=0;i<13;i++){const c=pc[(i*3+r*5)%8],x=-4.8+i*.8;if((i+r)%3==0)cyl(G,.27,.27,.9,c,x,y+.55,-4,14);else{box(G,.6,.95,.45,c,x,y+.55,-4,.06);box(G,.4,.3,.05,0xffffff,x,y+.6,-3.76,.01)}}}
 // roof awning stripes
 for(let i=0;i<11;i++){const a=box(G,1.04,.16,4.2,i%2?0xffffff:0xe5322d,-5.2+i*1.04,8.5,2.1,.02);a.rotation.x=.3}box(G,12,.3,7,0x9c3a2a,0,9.2,-2,.05);
 // sign
 box(G,9.4,2.1,.3,0x173f8a,0,10.35,1.2,.1);plane(G,9.1,1.85,tmat(tex(1024,208,(g,w,h)=>{g.fillStyle='#ffd21f';g.fillRect(0,0,w,h);g.fillStyle='#d62a1e';g.fillRect(0,0,w,18);g.fillRect(0,h-18,w,18);g.font='800 108px Poppins';g.textAlign='center';g.fillStyle='#173f8a';g.fillText('WARUNG PAK KUMIS',w/2,145,960)})),0,10.35,1.37);
 // hanging sachets
 for(let i=0;i<9;i++){if(i>2&&i<6)continue;for(let j=0;j<5-(i%2);j++)box(G,.5,.42,.07,pc[(i*3)%8],-4.8+i*1.2,7.4-j*.47,1.5,.02)}
 // things on counter & floor
 const k=ITEMS.krupuk(G);k.position.set(-4.2,3.7,.7);k.scale.setScalar(1.1);const e=ITEMS.telur(G);e.position.set(4,3.3,.7);
 for(const[x,c]of[[-5,0x37b34a],[-3.6,0x37b34a]]){cyl(G,.6,.6,1.1,c,x,.6,2.7);cyl(G,.25,.3,.35,c,x,1.3,2.7);const t=new THREE.Mesh(new THREE.TorusGeometry(.3,.06,8,20),mat(c));t.rotation.x=1.57;t.position.set(x,1.55,2.7);G.add(t)}
 for(const x of[4,5.5]){const q=ITEMS.galon(G);q.position.set(x,.8,2.8)}
 box(G,3.4,.2,1,wd,-8,1.4,3,.05);for(const x of[-9.4,-6.6])box(G,.25,1.4,.8,wd2,x,.7,3,.03);
 tree(G,-11,-3,1.2);tree(G,11,-4,1.3);
 // opposite side (seen from inside)
 for(let i=0;i<5;i++)house(G,-24+i*12,26,Math.PI,[0xffe08a,0x9ad7ff,0xff9e80,0xc7f0a8,0xf4b6e0][i],[0xc9462c,0x9c3a2a][i%2]);for(let i=0;i<6;i++)tree(G,-20+i*8,18.5,.8);
 const rd=plane(G,200,5,mat(0x7d828c),0,.012,16.5);rd.rotation.x=-Math.PI/2;clouds(G);const c2=grp(G);c2.rotation.y=Math.PI;clouds(c2);return G}
