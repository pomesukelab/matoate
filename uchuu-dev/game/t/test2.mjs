import {createRequire} from 'module';import fs from 'fs';import {fpf} from './cvf.mjs';
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright');
const R='/home/claude/uvr2/t/',rd=f=>fs.readFileSync(R+f);
const t3='/home/claude/uvr2/t/'+(process.env.PAGE||'index.html').replace('.html','.three.js'); // 前の版と比べるとき、その版の three
const three=fs.existsSync(t3)?fs.readFileSync(t3):process.env.OLD3?rd('node_modules/three/build/three.min.js'):fs.readFileSync(process.env.FULL3?'/home/claude/uvr2/tv/three-vr.js':'/home/claude/uvr2/tv/three-vr.min.js'),cannon=rd('node_modules/cannon/build/cannon.min.js'),iwer=rd('node_modules/iwer/build/iwer.min.js').toString();
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext({userAgent:'Mozilla/5.0 (X11; Linux x86_64; Quest 3) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/38.2.0.0.0 SamsungBrowser/4.0 Chrome/136.0.0.0 VR Safari/537.36',viewport:{width:+(process.env.W||900),height:+(process.env.H||600)}});
await c.route('**/*',r=>{const u=r.request().url();
 if(u==='https://game.test/')return r.fulfill({contentType:'text/html; charset=utf-8',body:(s=>{for(const q of (process.env.REPL||'').split('@@').filter(Boolean)){const [x,y]=q.split('=>');if(!s.includes(x))console.log('置換なし',x.slice(0,60));s=s.split(x).join(y);}return s;})(rd(process.env.PAGE||'index.html').toString()).replace('window.__vr={','window.__vr={ev_:s=>eval(s),hurtVeh_:(v,d)=>coHit(d,v),camera_:()=>camera,VRmsg_:()=>VRmsg.key,SMOKE,FIRE,GLOW,addFX,boomFX,REALU,FPR,FPU,fpKey,CULLrun:()=>vrCull(1),explodeAt:(x,y,z)=>explode(new V3(x,y,z),9,400,"me"),hurtEnemy,get npcs(){return npcs;},worldGroup,splatMesh,meshes,LODM,smoke,sparks,get props(){return props;},get pickups(){return pickups;},scene,debrisN:()=>debris.length+GIBS.length,VSC,TANK,VRst,VRam,VRrad,VRhd,VRmsg,MISSIONS,WBYID,hurtPlayer,endGame,damageBuilding,VRC,spawnEnemy,startGame,save,VEH,get buildings(){return buildings;},camera,')});
 if(u.includes('/fp/')){try{return r.fulfill({contentType:u.endsWith('.jpg')?'image/jpeg':u.endsWith('.webp')?'image/webp':'application/octet-stream',body:fs.readFileSync(fpf(R,process.env.PAGE||'index.html',u.split('/fp/')[1].split('?')[0]))});}catch(e){return r.fulfill({status:404,body:''});}}

 if(u.includes('meshopt'))return r.fulfill({contentType:'text/javascript',body:rd('meshopt.js')});if(u.includes('/art/'))return r.abort();
 if(u.includes('three'))return r.fulfill({contentType:'text/javascript',body:three,headers:{'access-control-allow-origin':'*'}});
 if(u.includes('cannon'))return r.fulfill({contentType:'text/javascript',body:cannon,headers:{'access-control-allow-origin':'*'}});
 if(u.includes('soldier_glb'))return r.fulfill({contentType:'application/wasm',body:rd('soldier_glb.wasm')});return r.abort();});
await c.addInitScript(iwer+";window.dev=new IWER.XRDevice(IWER.metaQuest3,{stereoEnabled:true});dev.installRuntime({forceInstall:true});dev.position.set(0,1.2,0);dev.primaryInputMode='controller';dev.controllers.right.position.set(.2,1.0,-.35);dev.controllers.left.position.set(-.2,1.0,-.35);");
if(process.env.NODRAW)await c.addInitScript(`for(const P of [window.WebGL2RenderingContext])if(P){for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','generateMipmap','texImage2D','texSubImage2D','texStorage2D','bufferData','bufferSubData'])P.prototype[k]=function(){};}`); // 描かずに速く動かす（絵を撮らない試験だけ）
if(process.env.SEED)await c.addInitScript(s=>{let a=s>>>0;window.RSEED=n=>{a=(n||s)>>>0;};Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};},+process.env.SEED); // SEED=7 で、いつも同じ街
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.stack?.slice(0,400)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,400));});
const ev=(f,a)=>p.evaluate(f,a),S=ms=>p.waitForTimeout(ms);
const st=()=>ev(()=>{const v=__vr,G=v.G,P=v.P;return {s:G.state,t:+G.time?.toFixed(1),load:v.VR.loading,x:+P.pos.x.toFixed(2),y:+P.pos.y.toFixed(2),z:+P.pos.z.toFixed(2),yaw:+P.yaw.toFixed(2),ammo:v.W.ammo.join(),rl:v.W.reloadT.map(x=>+x.toFixed(1)).join(),hp:P.hp|0,kills:G.kills,al:v.enemies.filter(e=>!e.dead).length,cap:v.cap,calls:v.renderer.info.render.calls,tris:v.renderer.info.render.triangles,cam:[v.VR.rig.position.x,v.VR.rig.position.y,v.VR.rig.position.z].map(n=>+n.toFixed(2)).join()}});
const btn=async(h,id,ms=700)=>{await ev(([h,id])=>dev.controllers[h].updateButtonValue(id,1),[h,id]);await S(ms);await ev(([h,id])=>dev.controllers[h].updateButtonValue(id,0),[h,id]);await S(400);};
const shot=n=>p.screenshot({path:R+n+'.png',timeout:120000}).catch(e=>console.log('shot',e.message.slice(0,80)));
await p.goto('https://game.test/',{timeout:120000});await p.waitForSelector('#vrBtn:not([hidden])',{timeout:120000,state:'attached'});await S(3000);await shot('0title');
await ev(()=>document.getElementById('vrBtn').click());
await S(6000);
console.log('lobby',JSON.stringify(await st()),errs);await shot('c0');
globalThis.X={p,ev,S,st,btn,shot,errs,b};
await import(process.argv[2]||'./t1.mjs');
console.log('errs',errs);await b.close();
