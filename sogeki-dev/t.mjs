// 狙撃訓練場の試験。node t.mjs 場面のファイル [幅 高さ]。時計を手で進めて、見たいコマだけ描く
import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright');
const root=path.resolve(import.meta.dirname,'../sogeki'),ty={html:'text/html; charset=utf-8',js:'text/javascript',jpg:'image/jpeg',webp:'image/webp'};
const sv=http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0].replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':ty[f.split('.').pop()]||'text/plain'});r.end(b);});}).listen(0);
const vr=!!process.env.VR,W=+(process.argv[3]||844),Hh=+(process.argv[4]||390),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext({viewport:{width:W,height:Hh},deviceScaleFactor:+(process.env.DPR||1),hasTouch:!process.env.PC,isMobile:!process.env.PC&&!vr});
if(vr)await c.addInitScript(fs.readFileSync(process.env.IWER).toString()+";window.dev=new IWER.XRDevice(IWER.metaQuest3,{stereoEnabled:true});dev.installRuntime({forceInstall:true});dev.position.set(0,1.2,0);dev.primaryInputMode='controller';dev.controllers.right.position.set(.15,1.0,-.2);dev.controllers.left.position.set(-.2,1.0,-.35);");
if(!vr)await c.addInitScript('window.__noloop=1');
const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push('PE '+e.stack?.slice(0,500)));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|GL Driver/.test(m.text()))errs.push(m.text().slice(0,700));});
await p.goto(`http://localhost:${sv.address().port}/`);await p.waitForFunction('window.__sg',null,{timeout:120000}).catch(e=>console.log(e.message,errs));
const X={p,c,errs,ev:(f,a)=>p.evaluate(f,a),S:ms=>p.waitForTimeout(ms),shot:n=>p.screenshot({path:`/tmp/${n}.png`,timeout:120000}),run:(s,dt=1/30)=>p.evaluate(([s,dt])=>{const r=__sg.renderer,o=r.render;r.render=()=>{};for(let t=0;t<s-1e-6;t+=dt)__sg.step(dt);r.render=o;__sg.redraw?.();__sg.step(1e-4);},[s,dt])};
try{await (await import(path.resolve(process.argv[2]))).default(X);}catch(e){console.log('失敗',e.message);}
console.log('エラー',errs);await b.close();sv.close();
