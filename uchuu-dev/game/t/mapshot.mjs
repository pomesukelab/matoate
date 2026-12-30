// 地図の見た目を、好きな場所から撮る（街・森・渓谷・港・地下。人と敵は止める）。描く回数と面の数も出る
// 例：MODE=ph ML=0,9 TS=7 node mapshot.mjs　MODE ph スマホ・pc・vr　ML 作戦の番号　TS 街の種　PAGE=前の版.html　ONLY=a00,a20 で場所を選ぶ　LS=hf.q:low で画質「低」　W・H 画面の大きさ
// 場所は mapviews.json：地図の名前（全部の地図は "*"）ごとに [名前, x, y, z, 見る点の x, y, z, 画角]、または [名前, "式"]（式は、上の数字の並びを返す）。絵は OUT（はじめは /tmp/sh/map_ph）に、作戦の番号と場所の名前を付けて保存する
import {createRequire} from 'module';import fs from 'fs';import {fpf} from './cvf.mjs';
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright');
const GD=process.env.GD||'/home/claude/uvr2',R=GD+'/t/',rd=f=>fs.readFileSync(R+f),MODE=process.env.MODE||'ph',OUT=process.env.OUT||'/tmp/sh/map_'+MODE;fs.mkdirSync(OUT.replace(/[^/]*$/,''),{recursive:true});
const three=fs.readFileSync(GD+'/tv/three-vr.min.js'),cannon=rd('node_modules/cannon/build/cannon.min.js'),iwer=rd('node_modules/iwer/build/iwer.min.js').toString();
const W=+(process.env.W||(MODE==='vr'?900:960)),H=+(process.env.H||(MODE==='vr'?600:540));
const UA={ph:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',pc:'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36',vr:'Mozilla/5.0 (X11; Linux x86_64; Quest 3) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/38.2.0.0.0 SamsungBrowser/4.0 Chrome/136.0.0.0 VR Safari/537.36'}[MODE];
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const EXP='window.__vr={frame_:(t,x)=>frame(t,x),lastT_:()=>lastT,startGame_:startGame,setWeather_:setWeather,worldGroup_:worldGroup,camera_:camera,scene_:scene,THREE_:THREE,REALX_:REALX,V3_:V3,skyMesh_:()=>skyMesh,spire_:spireGroup,H_:H,updateSun_:updateSun,VSK_:typeof VSK!=="undefined"?VSK:null,vrCull_:typeof vrCull!=="undefined"?vrCull:null,player_:player,gunPivot_:gunPivot,buildWorld_:buildWorld,MISSIONS_:MISSIONS,REALU_:REALU,BOUNDS_:BOUNDS,evalIn_:s=>eval(s),';
const c=await b.newContext({userAgent:UA,viewport:{width:W,height:H},deviceScaleFactor:1,isMobile:MODE==='ph',hasTouch:MODE==='ph'});
await c.route('**/*',r=>{const u=r.request().url();
 if(u==='https://game.test/')return r.fulfill({contentType:'text/html; charset=utf-8',body:(s=>{for(const q of (process.env.REPL||'').split('@@').filter(Boolean)){const [x,y]=q.split('=>');if(!s.includes(x))console.log('置換なし',x.slice(0,60));s=s.split(x).join(y);}return s;})(rd(process.env.PAGE||'index.html').toString()).replace('NET.on=false;NET.seed=null;','NET.on=false;NET.seed=window.__seed||null;').replace('window.__vr={',EXP)});
 if(u.includes('/fp/')){try{return r.fulfill({contentType:u.endsWith('.jpg')?'image/jpeg':u.endsWith('.webp')?'image/webp':'application/octet-stream',body:fs.readFileSync(fpf(R,process.env.PAGE||'index.html',u.split('/fp/')[1].split('?')[0]))});}catch(e){return r.fulfill({status:404,body:''});}}
 if(u.includes('meshopt'))return r.fulfill({contentType:'text/javascript',body:rd('meshopt.js')});if(u.includes('/art/'))return r.abort();
 if(u.includes('three'))return r.fulfill({contentType:'text/javascript',body:three,headers:{'access-control-allow-origin':'*'}});
 if(u.includes('cannon'))return r.fulfill({contentType:'text/javascript',body:cannon,headers:{'access-control-allow-origin':'*'}});
 if(u.includes('soldier_glb'))return r.fulfill({contentType:'application/wasm',body:rd('soldier_glb.wasm')});return r.abort();});
if(MODE==='vr')await c.addInitScript(iwer+";window.dev=new IWER.XRDevice(IWER.metaQuest3,{stereoEnabled:false});dev.installRuntime({forceInstall:true});dev.position.set(0,1.62,0);dev.primaryInputMode='controller';dev.controllers.right.position.set(.2,1.0,-.35);dev.controllers.left.position.set(-.2,1.0,-.35);");
if(process.env.SEED)await c.addInitScript(s=>{let a=s>>>0;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};},+process.env.SEED);
if(process.env.LS)await c.addInitScript(q=>{for(const kv of q.split(',')){const i=kv.indexOf(':');try{localStorage.setItem(kv.slice(0,i),kv.slice(i+1));}catch(e){}}},process.env.LS); // LS=hf.q:low
const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push('PE '+e.stack?.slice(0,500)));p.on('console',m=>{const t=m.text();if(m.type()==='error'&&!t.includes('ERR_FAILED'))errs.push(t.slice(0,400));else if(t.startsWith('@'))console.log(t);});
const S=ms=>p.waitForTimeout(ms),ev=(f,a)=>p.evaluate(f,a),T0=Date.now(),el=()=>((Date.now()-T0)/1000).toFixed(0)+'s';
p.on("pageerror",e=>console.log("PAGEERR",(e.stack||e.message).slice(0,700)));
await p.goto('https://game.test/',{timeout:120000});for(let i=0;i<90;i++){await S(700);if(await ev(()=>!!window.__vr&&document.body.classList.contains('ready')))break;}
if(MODE==='vr'){await p.waitForSelector('#vrBtn:not([hidden])',{timeout:120000,state:'attached'});await S(1500);await ev(()=>document.getElementById('vrBtn').click());await S(5000);}
const VW=JSON.parse(fs.readFileSync(process.env.V||new URL('./mapviews.json',import.meta.url),'utf8'));
globalThis.X={p,ev,S,errs,b,el};
for(const ml of (process.env.ML||'1').split(',').map(Number)){
  if(process.env.TS)await ev(s=>{window.__seed=s;},+process.env.TS); // TS=数字：街の形を同じにする
  if(MODE==='vr'){if(globalThis.__n2)await ev(()=>{__vr.evalIn_('renderer.setAnimationLoop((t,xf)=>{try{frame(t,xf);}catch(e){console.error(e);}})');});globalThis.__n2=1;await S(400);await ev(m=>__vr.VRstart(m),ml);for(let i=0;i<120;i++){await S(700);if(await ev(()=>__vr.G.state==='playing'&&!__vr.VR.loading))break;}await S(3500);}
  else{await ev(m=>{document.querySelector('#title').hidden=true;__vr.startGame_(m);},ml);for(let i=0;i<80;i++){await S(300);if(await ev(m=>{try{return __vr.evalIn_(`stageIdx===${m}&&MAPTYPE===MISSIONS[${m}].map&&(MAPTYPE!=='underground'||!!CAVE)`);}catch(e){return true;}},ml))break;}await S(2500);} // 地下は読み終わるまで待つ
  await ev(()=>{const v=__vr;v.renderer.setAnimationLoop(null);if(v.renderer.xr&&v.renderer.xr.setAnimationLoop)v.renderer.xr.setAnimationLoop(null);});
  const map=await ev(()=>__vr.MAPTYPE);console.log(el(),'作戦',ml,map);
  for(let i=0;i<24;i++){if(await ev(()=>{try{return __vr.evalIn_('typeof FTX==="undefined"||!FTX.ld||([FTX.tr,FTX.cn].every(t=>t.value.image.width>1)&&(MAPTYPE!=="gorge"||FTX.cl.value.image.width>1))&&(typeof NXU==="undefined"||NXU.ok>=NXU.n)&&(typeof SGT==="undefined"||SGT.image.width>4||MAPTYPE!=="underground")&&(MAPTYPE==="underground"||(VKA.ld===2&&TK.ld===2))&&EN.ld===2&&(typeof PSK==="undefined"||VR.on||MAPTYPE==="underground"||(PSK.key===SKYPIC[WX]&&PSK.go&&(PSK.on.value=1)))');}catch(e){return true;}}))break;await S(400);}
  // __av(場所の番号, 向き, 目の高さ, 見る先の高さ)：0 出撃の場所、1 高架道路の下、2・3 細い道（森などでは、道から外れた所）
  await ev(s=>{__vr.evalIn_(s);},`window.__ap=(()=>{const L=[],y=P.yaw,p=P.pos;L.push([p.x,p.z,y]);
 if(typeof GRIDMAP!=='undefined'&&GRIDMAP[MAPTYPE]){const c=i=>ORG+PITCH*i+RW/2;for(const [i,j,q] of [[2,3,.0],[4,2,1.57],[3,5,3.14]]){L.push([c(i)+2.2,c(j)+PITCH*.45,q]);}}
 else for(const [a,b,q] of [[-45,30,.6],[40,-50,2.4],[-20,-70,4.1]])L.push([a,b,q]);
 return L;})();
window.__av=(k,a,h,d)=>{const [x,z,y0]=__ap[k],y=y0+a,g=(typeof CAVE!=='undefined'&&CAVE)?P.pos.y:groundY(x,z);return [x,g+(h||1.7),z,x+Math.sin(y)*20,g+(h||1.7)+(d||1),z+Math.cos(y)*20,75];};`);
  if(process.env.PRE)await ev(s=>{__vr.evalIn_(s);},process.env.PRE);
  const L=(VW[map]||[]).concat(VW['*']||[]).filter(v=>!process.env.ONLY||process.env.ONLY.split(',').includes(v[0]));
  for(const V0 of L){/*EXPRV*/let [name,x,y,z,tx,ty,tz,fov]=V0;if(typeof x==='string'){const q=await ev(s=>__vr.evalIn_(s),x);if(!q){console.log(name,'場所なし');continue;}[x,y,z,tx,ty,tz,fov]=q;}
    const r=await ev(([x,y,z,tx,ty,tz,fov,vr])=>{const v=__vr,cam=v.camera_,P=v.P,V3=v.V3_;v.G.bannerT=0;
      P.pos.set(x,0,z);P.hp=1e6;for(const e of v.enemies){e.pos.set(0,-400,0);e.dead=true;}v.enemies.length=0;
      const hideL=[];
      if(!vr){
        const st=[];for(let i=0;i<3;i++){v.G.state='playing';P.pos.set(x,v.evalIn_('!!CAVE')?y-1.7:Math.max(0,y-1.7),z);P.vel.set(0,0,0);const t=v.lastT_()+16;v.frame_(t);}
        cam.fov=fov||70;cam.near=.1;cam.aspect=v.renderer.domElement.width/v.renderer.domElement.height;cam.updateProjectionMatrix();cam.position.set(x,y,z);cam.lookAt(new V3(tx,ty,tz));cam.updateMatrixWorld(true);v.skyMesh_().position.copy(cam.position);
        if(!window.__notw)v.evalIn_('if(typeof twFrame==="function"){TWS.dirty=true;twFrame();}if(typeof twTerr==="function"&&typeof TWT!=="undefined"){TWT.n=0;TWT.x=1e9;twTerr();}');const pv=v.player_.visible,gv=v.gunPivot_.visible;v.player_.visible=false;v.gunPivot_.visible=false;v.scene_.updateMatrixWorld();if(v.evalIn_('typeof WETU!=="undefined"&&WETU.value>0'))v.REALX_.render(); // ぬれた道は、ひとつ前の画面を使う
        v.REALX_.render();const cv=v.renderer.domElement,u=cv.toDataURL('image/jpeg',.92);v.player_.visible=pv;v.gunPivot_.visible=gv;const i=v.renderer.info;return {u};
      }else{
        const VR=v.VR;P.pos.set(x,v.evalIn_('!!CAVE')?y-1.7:Math.max(0,y-1.7),z);
        v.evalIn_(`(()=>{const R=renderer,xr=R.xr.enabled;P.pos.set(${x},CAVE?${y-1.7}:${Math.max(0,y-1.7)},${z});camera.position.set(${x},${y},${z});camera.lookAt(new V3(${tx},${ty},${tz}));camera.updateMatrixWorld(true);if(typeof twTerr==='function'&&typeof TWT!=='undefined'){TWT.n=0;TWT.x=1e9;twTerr();} // 地面は、向いている側の区画だけを描くので、向きを変えたら選び直す
          if(typeof CW!=='undefined'&&CW.D){CW.c=-1;cwFrame();} // 地下：近くの区画を選び直す
          for(let i=0;i<40;i++){CULL.t=-1;vrCull(1);}if(typeof gsFrame==='function'){GSS.x=1e9;gsFrame(true);}if(typeof unFrame==='function'){UND.x=1e9;unFrame(true);}if(typeof cvFrame==='function'&&CAVE){for(let i=0;i<9;i++)cvFrame();for(const f of UG.F)if(f.s)f.L.intensity=cvPow(f.s);}
          const C=window.__cam||(window.__cam=new THREE.PerspectiveCamera(75,1,.1,1500));C.fov=${fov||75};C.aspect=R.domElement.width/R.domElement.height;C.updateProjectionMatrix();C.position.copy(camera.position);C.quaternion.copy(camera.quaternion);C.updateMatrixWorld(true);C.layers.set(0);C.layers.enable(1);skyMesh.position.copy(camera.position);
          R.xr.enabled=false;const rg=VR.rig.visible;VR.rig.visible=false;const gp=gunPivot.visible;gunPivot.visible=false;
          const w=worldGroup.children;worldGroup.children=CULL.live;try{REALX.up();R.setRenderTarget(null);R.setViewport(0,0,R.domElement.width,R.domElement.height);vlDraw(C);}finally{worldGroup.children=w;R.xr.enabled=xr;VR.rig.visible=rg;gunPivot.visible=gp;}
          window.__u=R.domElement.toDataURL('image/jpeg',.92);})()`);
        return {u:window.__u};}
    },[x,y,z,tx,ty,tz,fov,MODE==='vr']).catch(e=>({err:e.message.slice(0,600)}));
    if(r.err){console.log(name,'失敗',r.err);continue;}
    fs.writeFileSync(`${OUT}_${ml}_${name}.jpg`,Buffer.from(r.u.split(',')[1],'base64'));
    const inf=await ev(()=>{const i=__vr.renderer.info.render;return [i.calls,i.triangles];});console.log(el(),name,'描画',inf[0],'面',inf[1]);
  }
  if(process.env.POST){const s=await ev(s=>JSON.stringify(__vr.evalIn_(s)),process.env.POST);console.log('POST',s);}
  if(process.env.ML&&process.env.ML.includes(','))await ev(()=>{});
}
console.log('エラー',[...new Set(errs)].slice(0,4));await b.close();
