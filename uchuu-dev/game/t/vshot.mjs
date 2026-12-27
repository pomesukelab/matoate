// 作った車両を、手元のゲームの街に置いて撮る（公開版には入れない）
import {createRequire} from 'module';import fs from 'fs';
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright');const R='/home/claude/uvr2/t/',rd=f=>fs.readFileSync(R+f);
const three=fs.readFileSync('/home/claude/uvr2/tv/three-vr.min.js'),cannon=rd('node_modules/cannon/build/cannon.min.js'),VB=fs.readFileSync('/home/claude/veh/veh_build.js','utf8');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext({viewport:{width:+(process.env.BW||1200),height:+(process.env.BH||675)},deviceScaleFactor:1});
await c.route('**/*',r=>{const u=r.request().url();const F=(o,t)=>r.fulfill({contentType:t,body:o,headers:{'access-control-allow-origin':'*'}});
 if(u==='https://game.test/')return F(rd('index.html').toString().replace('window.__vr={','window.__vr={startGame,VEH,camera,scene_:scene,renderer_:renderer,THREE_:THREE,fpGeo_:fpGeo,fpTex_:fpTex,tkMat_:tkMat,tkSplit_:tkSplit,REALX_:REALX,TK_:TK,player_:player,groundY_:groundY,SKIN_:SKIN,').replace('let RS=TQ.rs;','let RS=1;').replace('function adapt(){','function adapt(){return;'),'text/html; charset=utf-8');
 if(u.includes('/fp_veh/')){try{return F(fs.readFileSync(R+'fp_veh/'+u.split('/fp_veh/')[1]),u.endsWith('.jpg')?'image/jpeg':'application/octet-stream');}catch(e){return r.fulfill({status:404,body:''});}}
 if(u.includes('/fp/')){try{return F(fs.readFileSync(R+'fp/'+u.split('/fp/')[1].split('?')[0]),u.endsWith('.jpg')?'image/jpeg':u.endsWith('.webp')?'image/webp':'application/octet-stream');}catch(e){return r.fulfill({status:404,body:''});}}
 if(u.includes('meshopt'))return F(rd('meshopt.js'),'text/javascript');if(u.includes('three'))return F(three,'text/javascript');if(u.includes('cannon'))return F(cannon,'text/javascript');
 if(u.includes('soldier_glb'))return F(rd('soldier_glb.wasm'),'application/wasm');return r.abort();});
const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,300)));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('ERR_FAILED'))errs.push(m.text().slice(0,300));});
await p.goto('https://game.test/',{timeout:180000});const S=ms=>p.waitForTimeout(ms),ev=(f,a)=>p.evaluate(f,a);
for(let i=0;i<60;i++){await S(1000);if(await ev(()=>!!window.__vr&&document.body.classList.contains('ready')))break;}await S(1500);
await ev(ml=>{document.querySelector('#title').hidden=true;__vr.startGame(ml);},+(process.env.ML||1));for(let i=0;i<60;i++){await S(1000);if(await ev(()=>__vr.TK_.ld===2))break;}await S(1500);
await p.addScriptTag({content:VB+';window.vehMake=vehMake;window.VDEF=VDEF;'});
await ev(async()=>{const v=__vr,T=v.THREE_;v.renderer_.setAnimationLoop(null);window.requestAnimationFrame=()=>0;document.querySelectorAll('body > *:not(#game)').forEach(e=>{e.style.visibility='hidden';});for(const e of document.querySelectorAll('#game > *:not(canvas)'))e.style.visibility='hidden';
 const C=new Map(),load=k=>{if(!C.has(k))C.set(k,(async()=>{const u='https://game.test/fp_veh/'+k,[b,c,n,m]=await Promise.all([fetch(u+'.bin').then(r=>r.arrayBuffer()),v.fpTex_(u+'_c.jpg',8),v.fpTex_(u+'_n.jpg',4),v.fpTex_(u+'_m.jpg',2)]);const {g,h}=v.fpGeo_(b);return {g,h,mat:v.tkMat_({c,n,m},14)};})());return C.get(k);};
 const mgm=async()=>{const u='https://game.test/fp/tank/TKM',[b,c,n,m]=await Promise.all([fetch(u+'.bin').then(r=>r.arrayBuffer()),v.fpTex_(u+'_c.jpg',8),v.fpTex_(u+'_n.jpg',4),v.fpTex_(u+'_m.jpg',2)]);const {g,h}=v.fpGeo_(b);return {g,h,mat:v.tkMat_({c,n,m},14)};};
 window.EV={THREE:T,load,split:v.tkSplit_,mg:mgm,glass:new T.MeshStandardMaterial({color:0x26383c,transparent:true,opacity:.34,roughness:.06,metalness:0,depthWrite:false})};window.CARS={};for(const k in VDEF){CARS[k]=await vehMake(EV,k);v.scene_.add(CARS[k].root);CARS[k].root.visible=false;}},null);
const cam=async(n,a,t,f)=>{await ev(([a,t,f])=>{const v=__vr,c=v.camera;c.position.set(...a);c.lookAt(...t);c.fov=f;c.near=.05;c.updateProjectionMatrix();c.updateMatrixWorld(true);v.scene_.updateMatrixWorld(true);for(let i=0;i<2;i++)v.REALX_.render();},[a,t,f]);await p.screenshot({path:R+n+'.png',timeout:180000});};
globalThis.X={p,ev,S,cam,b};await import(process.argv[2]);console.log('エラー',[...new Set(errs)].slice(0,5));await b.close();
