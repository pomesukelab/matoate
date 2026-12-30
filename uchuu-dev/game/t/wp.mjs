// 描画を止めて、計算だけの時間を関数ごとに比べる。SEED=7 で、どの版も同じ街になる（付けないと街が毎回変わり、同じ版でも 1〜2 割ずれる）
import {createRequire} from 'module';import fs from 'fs';import {fpf} from './cvf.mjs';
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright');const R='/home/claude/uvr2/t/',rd=f=>fs.readFileSync(R+f);
const three0=fs.readFileSync('/home/claude/uvr2/tv/three-vr.min.js'),cannon=rd('node_modules/cannon/build/cannon.min.js');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
for(const pg of process.argv.slice(2)){
const t3=R+pg.replace('.html','.three.js'),three=fs.existsSync(t3)?fs.readFileSync(t3):three0; // 前の版の three（あれば）
const c=await b.newContext({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',viewport:{width:844,height:390},deviceScaleFactor:3,isMobile:true,hasTouch:true});
await c.route('**/*',r=>{const u=r.request().url();const F=(o,t)=>r.fulfill({contentType:t,body:o,headers:{'access-control-allow-origin':'*'}});
 if(u==='https://game.test/')return F(rd(pg).toString().replace('NET.on=false;NET.seed=null;','NET.on=false;NET.seed=window.__seed||null;').replace('window.__vr={','window.__vr={startGame,NET_:NET,VEH,camera,scene_:scene,renderer_:renderer,fpvToggle_:fpvToggle,vehToggle_:()=>vehToggle(),joy_:joy,'),'text/html; charset=utf-8');
 if(u.includes('/fp/')){try{return F(fs.readFileSync(fpf(R,pg,u.split('/fp/')[1].split('?')[0])),u.endsWith('.jpg')?'image/jpeg':u.endsWith('.webp')?'image/webp':'application/octet-stream');}catch(e){return r.fulfill({status:404,body:''});}}
 if(u.includes('meshopt'))return F(rd('meshopt.js'),'text/javascript');if(u.includes('three'))return F(three,'text/javascript');if(u.includes('cannon'))return F(cannon,'text/javascript');
 if(u.includes('soldier_glb'))return F(rd('soldier_glb.wasm'),'application/wasm');return r.abort();});
await c.addInitScript(`(()=>{for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','generateMipmap','texImage2D','texSubImage2D','texStorage2D','bufferData','bufferSubData'])WebGL2RenderingContext.prototype[k]=function(){};
 const W=window.WT={on:0,L:[],lt:[]};const ra=window.requestAnimationFrame;window.requestAnimationFrame=f=>ra(t=>{const a=performance.now();f(t);const d=performance.now()-a;if(W.on)W.L.push(d);if(d>120)W.lt.push(Math.round(d));});})();`);
const p=await c.newPage();await p.goto('https://game.test/');const S=ms=>p.waitForTimeout(ms),ev=(f,a)=>p.evaluate(f,a);
for(let i=0;i<60;i++){await S(1000);if(await ev(()=>!!window.__vr&&document.body.classList.contains('ready')))break;}await S(2000);const cdp=await c.newCDPSession(p);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:500});
await ev(sd=>{document.querySelector('#title').hidden=true;WT.lt=[];if(sd)window.__seed=+sd;__vr.startGame(1);if(sd)__vr.NET_.seed=null;},process.env.SEED||'');await S(6000);console.log('==',pg,'出撃直後の長いコマ(ms)',await ev(()=>WT.lt.join(' ')));
const m=async n=>{await ev(()=>{WT.L=[];WT.on=1;WT.lt=[];});await cdp.send('Profiler.start');await S(3500);const {profile:P}=await cdp.send('Profiler.stop');const r=await ev(()=>{WT.on=0;const L=WT.L.slice().sort((a,b)=>a-b);return [L.length,L.reduce((a,b)=>a+b,0)/L.length,L[L.length>>1],L[Math.floor(L.length*.95)],WT.lt.join(' ')];});
 const self=new Map(),dt=P.timeDeltas,id=new Map(P.nodes.map(n=>[n.id,n]));P.samples.forEach((s,i)=>{const n=id.get(s),k=n.callFrame.functionName||'(無名)'+n.callFrame.lineNumber;self.set(k,(self.get(k)||0)+dt[i]/1000);});const T=[...self].filter(x=>!/idle|program|garbage/.test(x[0])).sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,v])=>k+' '+(v/r[0]).toFixed(2)).join(', '),gc=(self.get('(garbage collector)')||0)/r[0];
 console.log('  '+n,'コマ',r[0],'平均',r[1].toFixed(1),'中央',r[2].toFixed(1),'95%',r[3].toFixed(1),'GC',gc.toFixed(2),'長い',r[4],'\n     ',T);};
await m('歩く前');await ev(()=>{__vr.joy_.vy=-1;__vr.P.invuln=1e9;});await m('走る');await ev(()=>{__vr.joy_.vy=0;const v=__vr.VEH.list[0].pos;__vr.P.pos.set(v.x+3,v.y,v.z);});await S(700);await ev(()=>__vr.vehToggle_());await S(800);await ev(()=>{__vr.joy_.vy=-1;});await m('戦車で走る');await ev(()=>__vr.fpvToggle_());await S(500);await m('一人称の戦車で走る');await c.close();}
await b.close();
