// スマホの重さを比べる：1 コマの描画回数・三角形・計算式の数・計算時間（版ごとに同じ場面で）
import {createRequire} from 'module';import fs from 'fs';
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright');const R='/home/claude/uvr2/t/',rd=f=>fs.readFileSync(R+f);
const three=fs.readFileSync('/home/claude/uvr2/tv/three-vr.min.js'),cannon=rd('node_modules/cannon/build/cannon.min.js');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
for(const pg of process.argv.slice(2)){
const c=await b.newContext({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',viewport:{width:844,height:390},deviceScaleFactor:3,isMobile:true,hasTouch:true});let bytes=0;const fl=[];
await c.route('**/*',r=>{const u=r.request().url();const F=(o,t)=>{bytes+=o.length;fl.push([u.split('/').pop().slice(0,22),o.length>>10]);return r.fulfill({contentType:t,body:o,headers:{'access-control-allow-origin':'*'}});};
 if(u==='https://game.test/')return r.fulfill({contentType:'text/html; charset=utf-8',body:rd(pg).toString().replace('window.__vr={','window.__vr={startGame,hurtEnemy_:hurtEnemy,VTanks_:VTanks,VEH,camera,scene_:scene,renderer_:renderer,fpvToggle_:fpvToggle,vehToggle_:()=>vehToggle(),')});
 if(u.includes('/fp/')){try{return F(fs.readFileSync(R+'fp/'+u.split('/fp/')[1].split('?')[0]),u.endsWith('.jpg')?'image/jpeg':u.endsWith('.webp')?'image/webp':'application/octet-stream');}catch(e){return r.fulfill({status:404,body:''});}}
 if(u.includes('meshopt'))return F(rd('meshopt.js'),'text/javascript');if(u.includes('three'))return F(three,'text/javascript');if(u.includes('cannon'))return F(cannon,'text/javascript');
 if(u.includes('soldier_glb'))return F(rd('soldier_glb.wasm'),'application/wasm');return r.abort();});
await c.addInitScript(`(()=>{const P=WebGL2RenderingContext.prototype,W=window.WT={d:0,t:0,p:0,u:0,prog:new Set(),fb:{},cf:'0',ms:0,n:0,on:0};
 const cnt=(m,n,inst)=>{if(!W.on)return;const t=(m===4?n/3:0)*(inst||1);W.d++;W.t+=t;const f=W.fb[W.cf]=W.fb[W.cf]||[0,0];f[0]++;f[1]+=t;};
 for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){P[k]=function(m,a,b,c,d){if(k==='drawElements')cnt(m,a);else if(k==='drawArrays')cnt(m,b);else if(k==='drawElementsInstanced')cnt(m,a,arguments[4]);else cnt(m,b,arguments[3]);};}
 const bf=P.bindFramebuffer,vp=P.viewport;let id=0;P.bindFramebuffer=function(t,f){W.cf=f?(f.__i||(f.__i=++id)):0;return bf.call(this,t,f);};
 const up=P.useProgram;P.useProgram=function(p){if(W.on)W.p++;return up.call(this,p);};const lp=P.linkProgram;P.linkProgram=function(p){W.prog.add(p);return lp.call(this,p);};
 const bs=P.bufferSubData,bd=P.bufferData;P.bufferSubData=function(t,o,d){if(W.on&&d)W.u+=d.byteLength||0;return bs.apply(this,arguments);};P.bufferData=function(t,d){if(W.on&&d&&d.byteLength)W.u+=d.byteLength;return bd.apply(this,arguments);};
 const ra=window.requestAnimationFrame;window.requestAnimationFrame=f=>ra(t=>{const a=performance.now();f(t);if(W.on){W.ms+=performance.now()-a;W.n++;}});})();`);
const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));await p.goto('https://game.test/');const S=ms=>p.waitForTimeout(ms),ev=(f,a)=>p.evaluate(f,a);
for(let i=0;i<60;i++){await S(1000);if(await ev(()=>!!window.__vr&&document.body.classList.contains('ready')))break;}await S(2500);
const t0=Date.now();await ev(()=>{document.querySelector('#title').hidden=true;__vr.startGame(1);});await S(7000);
const m=async n=>{await ev(()=>{const W=WT;W.on=1;W.d=W.t=W.p=W.u=W.ms=W.n=0;W.fb={};});await S(3000);const r=await ev(()=>{const W=WT;W.on=0;return {コマ:W.n,描画:Math.round(W.d/W.n),三角形k:Math.round(W.t/W.n/1000),計算ms:+(W.ms/W.n).toFixed(1),転送KB:Math.round(W.u/W.n/1024),式:W.prog.size,面ごと:Object.entries(W.fb).map(([k,v])=>k+':'+Math.round(v[0]/W.n)+'/'+Math.round(v[1]/W.n/1000)+'k').join(' ')};});console.log('  '+n,JSON.stringify(r));};
console.log('==',pg);await ev(()=>{const v=__vr;v.P.invuln=1e9;v.G.pending=[{type:'ant',n:1,t:99999}];for(const e of v.enemies)if(!e.dead)v.hurtEnemy_(e,1e6,new v.P.pos.constructor(0,0,1),1);});await S(6000);
const L=await ev(()=>__vr.VEH.list.map(v=>[v.kind,v.pos.x.toFixed(1),v.pos.z.toFixed(1)].join(' ')).join(' / ')+' 自分 '+[__vr.P.pos.x.toFixed(1),__vr.P.pos.z.toFixed(1),__vr.P.yaw.toFixed(2)]);console.log('  ',L);
for(const [t,y] of [['車両の側を向く',+(process.env.YW||.25)],['反対を向く',+(process.env.YW||.25)+3.14]]){await ev(y=>{__vr.P.yaw=y;__vr.P.pitch=-.1;},y);await S(800);for(let k=0;k<3;k++){for(const on of [1,0]){await ev(on=>{for(const v of __vr.VEH.list)if(v.kind!=='tank'){const T=__vr.VTanks_.get(v);if(on){if(T._ps){v.dead=false;T.root.visible=true;T.root.parent||T._ps.add(T.root);}}else{T._ps=T.root.parent;T.root.parent.remove(T.root);}}},on);await S(500);await m(t+(on?' 3台あり':' 3台なし'));}}await ev(()=>{for(const v of __vr.VEH.list)if(v.kind!=='tank'){const T=__vr.VTanks_.get(v);if(!T.root.parent)T._ps.add(T.root);}});}
console.log('  エラー',errs.slice(0,3));await c.close();}
await b.close();
