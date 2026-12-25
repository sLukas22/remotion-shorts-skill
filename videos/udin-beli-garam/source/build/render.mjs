// node render.mjs <outdir> <"a,b,c" | "from-to"> [workers]
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';
const {chromium}=createRequire(import.meta.url)('playwright');const [,,out,spec,wk='1']=process.argv;fs.mkdirSync(out,{recursive:true});
const root=path.dirname(new URL(import.meta.url).pathname),mt={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
const sv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':mt[path.extname(f)]??'application/octet-stream'});r.end(d)})}).listen(0);
const port=sv.address().port;let L=[];for(const s of spec.split(',')){const[a,b]=s.split('-').map(Number);for(let i=a;i<=(b??a);i++)L.push(i)}
L=L.filter(i=>!process.env.RESUME||!fs.existsSync(`${out}/f${String(i).padStart(4,'0')}.jpg`));let k=0,t0=Date.now();
await Promise.all(Array.from({length:+wk},async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>{console.log('ERR',e.message);process.exit(1)});p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&console.log(m.text()));await p.goto(`http://127.0.0.1:${port}/index.html`);await p.waitForFunction('window.ready',null,{timeout:60000});
 while(k<L.length){const i=L[k++];const d=await p.evaluate(i=>renderFrame(i),i);fs.writeFileSync(`${out}/f${String(i).padStart(4,'0')}.tmp`,Buffer.from(d.split(',')[1],'base64'));fs.renameSync(`${out}/f${String(i).padStart(4,'0')}.tmp`,`${out}/f${String(i).padStart(4,'0')}.jpg`);if(k%60==0)console.log(k,'/',L.length,((Date.now()-t0)/k).toFixed(0)+'ms/f')}await b.close()}));
console.log('done',L.length,((Date.now()-t0)/1000).toFixed(1)+'s');sv.close();
