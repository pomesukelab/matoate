// 敵の動きの連続写真：攻撃・ひるみ・倒れ方を、ゲームの時間を少しずつ進めながら撮る。
// T=ant A=atk node mv.mjs 出力名（PAGE=ページ、KS=1,2,3 で倒れ方の乱数を変えて何回も撮る、A=atk|hold|jump|stomp|walk|hit|die|blast、N=枚数、DT=間隔（秒）、D=相手までの距離、CAM=角度,高さの角度,距離,見る高さ,画角、FW=1 で敵を追う、DIR=front|back|left|right|rand、VR はなし）
import {createRequire} from 'module';import fs from 'fs';
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright');const R='/home/claude/uvr2/t/',rd=f=>fs.readFileSync(R+f),E=process.env,OUT=process.argv[2]||'mv';
const three=fs.existsSync(R+(E.PAGE||'x').replace('.html','.three.js'))?rd((E.PAGE||'x').replace('.html','.three.js')):fs.readFileSync('/home/claude/uvr2/tv/three-vr.min.js'),cannon=rd('node_modules/cannon/build/cannon.min.js');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',viewport:{width:+(E.BW||640),height:+(E.BH||400)},deviceScaleFactor:1,isMobile:true,hasTouch:true});
const X1='window.__vr={EG_:{THREE,TYPES,camera,scene,groundY,EN:typeof EN=="undefined"?null:EN,REALX,sun,DF,bugPoint,bl:()=>buildings,pr:()=>props,wg:worldGroup,BX:typeof GRID_END=="undefined"?150:GRID_END},phys_:()=>PHYS,clr_:(x,z,r)=>{const q=PHYS;PHYS=null;bkNear(x,z,r,it=>breakBk(it,0,0,0));PHYS=q;for(const p of props)if(p.body&&Math.hypot(p.body.position.x-x,p.body.position.z-z)<r){p.body.position.y=-60;p.body.type=CANNON.Body.STATIC;p.mesh.visible=false;}},hurtEnemy,killEnemy,frame_:t=>frame(t),lastT_:()=>lastT,boom_:(x,y,z,R,d)=>explode(new V3(x,y,z),R,d,"me"),startGame,spawnEnemy,';
await c.route('**/*',r=>{const u=r.request().url();const F=(o,t)=>r.fulfill({contentType:t,body:o,headers:{'access-control-allow-origin':'*'}});
 if(u==='https://game.test/')return F(rd(E.PAGE||'index.html').toString().replace('window.__vr={',X1).replace('updateCamera(dt);phLod(dt);','updateCamera(dt);phLod(dt);window.ECAM&&ECAM(camera);'),'text/html; charset=utf-8');
 if(u.includes('/fp/')){try{return F(fs.readFileSync(R+'fp/'+u.split('/fp/')[1].split('?')[0]),u.endsWith('.jpg')?'image/jpeg':u.endsWith('.webp')?'image/webp':'application/octet-stream');}catch(e){return r.fulfill({status:404,body:''});}}
 if(u.includes('meshopt'))return F(rd('meshopt.js'),'text/javascript');if(u.includes('three'))return F(three,'text/javascript');if(u.includes('cannon'))return F(cannon,'text/javascript');if(u.includes('soldier_glb'))return F(rd('soldier_glb.wasm'),'application/wasm');return r.abort();});
if(E.SEED)await c.addInitScript(`let s_=${+E.SEED};window.RSEED=n=>{s_=n||${+E.SEED};};Math.random=()=>{s_=(s_+0x6D2B79F5)|0;let t=Math.imul(s_^(s_>>>15),1|s_);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};`);
const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push('PE '+e.stack?.slice(0,500)));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('ERR_FAILED'))errs.push(m.text().slice(0,1200));});
const S=ms=>p.waitForTimeout(ms),ev=(f,a)=>p.evaluate(f,a);await p.goto('https://game.test/',{timeout:120000});
for(let i=0;i<90;i++){await S(700);if(await ev(()=>!!window.__vr&&document.body.classList.contains('ready')))break;}await S(500);
await ev(ml=>{document.querySelector('#title').hidden=true;window.RSEED&&RSEED();__vr.startGame(ml);},+(E.ML||1));await S(1500);
for(let i=0;i<80;i++){const q=await ev(()=>{const E=__vr.EG_.EN;return !E||E.ok||E.ld===3?1:0;});if(q)break;await S(500);}
await ev(()=>{const v=__vr,R=v.EG_.REALX;window.RR=R.render;R.render=()=>{};/* ふだんは描かず、撮るときだけ描く */window.AN=v.P.pos.clone();window.AY=v.P.yaw;v.G.pending=[];
 window.STEP=(s)=>{const g0=v.G.time;for(let i=0;i<4000&&v.G.time-g0<s-1e-4&&v.G.state!=='title';i++)v.frame_(v.lastT_()+1000/60);};
 window.SHOT=()=>{const R=v.EG_.REALX;let u=null;R.render=RR;try{const t=v.lastT_();v.frame_(t+.01);u=document.querySelector('canvas#c,canvas').toDataURL('image/jpeg',.92);}finally{R.render=()=>{};}return u;};
 window.requestAnimationFrame_=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;});
if(E.FIND){console.log(await ev(()=>{const Q=__vr.EG_,B=Q.bl().filter(b=>b.state===0||b.state===undefined),L=[];for(let x=-150;x<=150;x+=5)for(let z=-150;z<=150;z+=5){let d=1e9;for(const b of B)d=Math.min(d,Math.hypot(Math.max(0,b.minX-x,x-b.maxX),Math.max(0,b.minZ-z,z-b.maxZ)));for(const p of Q.pr()){const q=p.pos||p.mesh?.position;if(q&&q.y>-20)d=Math.min(d,Math.hypot(x-q.x,z-q.z)*1.5);}d=Math.min(d,155-Math.abs(x),155-Math.abs(z));L.push([+d.toFixed(1),x,z,+Q.groundY(x,z).toFixed(1)]);}L.sort((a,b)=>b[0]-a[0]);return JSON.stringify([Object.keys(B[0]||{}).slice(0,30),L.slice(0,16)]);}));await b.close();process.exit(0);}
if(E.AT)await ev(a=>{AN.x=a[0];AN.z=a[1];AN.y=__vr.EG_.groundY(a[0],a[1]);AY=a[2];},E.AT.split(',').map(Number));
if(E.SEED)await ev(()=>RSEED());
if(E.CLR)await ev(r=>__vr.clr_(AN.x,AN.z,r),+E.CLR); // まわりの木や柱をどけて、敵が見えるようにする
const cvs=await ev(()=>[...document.querySelectorAll('canvas')].map(c=>[c.id,c.width,c.height].join(':')));console.log('canvas',cvs.join(' '));
const list=(E.T||'ant').split(','),A=(E.A||'atk').split(',');const files=[];
const DD={ant:7.5,acid:30,spider:26,wasp:20,beetle:24,queen:40,drone:24,robot:44};
const KS=(E.KS||'0').split(',').map(Number);for(const t of list)for(const a of A)for(const ks of KS){
 await ev(([t,a,D,dir,cam,fw])=>{const v=__vr,Q=v.EG_,P=v.P;window.RSEED&&RSEED();for(const e of v.enemies)if(e.body)v.phys_().remove(e.body);v.enemies.length=0;v.G.pending=[];v.G.spawnT=1e9;for(const n of v.npcs){n.pos.set(0,-60,0);n.alive=false;if(n.m)n.m.root.visible=false;}P.pos.copy(AN);P.yaw=AY;P.vel.set(0,0,0);P.hp=P.maxhp=1e9;P.invuln=a==='hold'?0:1e9;P.heldBy=null;
  const f=[Math.sin(AY),Math.cos(AY)],x=AN.x+f[0]*D,z=AN.z+f[1]*D,e=v.spawnEnemy(t,x,z);window.EL=e;e.pos.set(x,v.groundY(x,z)+(e.def.fly?(t==='wasp'?6:7):0),z);if(e.def.fly){e.alt=t==='wasp'?6:7;}e.yaw=AY+Math.PI;e.tgt=P;e.retgt=1e9;e.cd=1e9;e.cd2=1e9;e.webCd=1e9;e.jumpT=1e9;e.aggro=true;e.beh='pause';e.bT=1e9;e.moving=0;e.vel.set(0,0,0);e.spd*=(a==='hit'||a==='die'||a==='blast'||a==='idle')?0.001:1;e.phase=.9;STEP(.4);
  const DI={front:[-Math.sin(e.yaw),-Math.cos(e.yaw)],back:[Math.sin(e.yaw),Math.cos(e.yaw)],left:[Math.cos(e.yaw),-Math.sin(e.yaw)],right:[-Math.cos(e.yaw),Math.sin(e.yaw)]};const d=DI[dir]||DI.front;window.HD=new Q.THREE.Vector3(d[0],0,d[1]);
  const [ang,el,CD,h,fov,ah]=cam;const s=e.s,y=e.yaw+ang,tg0=new Q.THREE.Vector3(e.pos.x+Math.sin(e.yaw)*(ah||0)*s,e.pos.y+h*s,e.pos.z+Math.cos(e.yaw)*(ah||0)*s);const off=new Q.THREE.Vector3(Math.sin(y)*Math.cos(el)*CD*s,Math.sin(el)*CD*s,Math.cos(y)*Math.cos(el)*CD*s);
  window.ECAM=c=>{const tg=tg0;if(fw){const p=EL.cq?EL.cp:EL.pos;tg.set(p.x+Math.sin(AY+Math.PI)*(ah||0)*s,(fw>1?tg.y:p.y+(EL.cq?0:h*s)),p.z+Math.cos(AY+Math.PI)*(ah||0)*s);}const cp=tg.clone().add(off);cp.y=Math.max(cp.y,v.groundY(cp.x,cp.z)+.4);c.position.copy(cp);c.up.set(0,1,0);c.lookAt(tg);c.fov=fov||38;c.near=.1;c.updateProjectionMatrix();c.updateMatrixWorld(true);};
 },[t,a,+(E.D||(a==='hold'?6.6:DD[t])),E.DIR||'front',(E.CAM||'1.35,.10,8.5,1.7,42,0.6').split(',').map(Number),+(E.FW||0)]);
 const N=+(E.N||12),dt=+(E.DT||.15);const pre=+((E.PRE||'0').split(',')[list.indexOf(t)]||(E.PRE||'0').split(',')[0]);
 await ev(([t,a])=>{const v=__vr,e=EL,DF=v.EG_.DF;
  if(a==='atk'||a==='hold'){if(t==='ant')e.bwind=1;else if(t==='acid')e.wind=1.05;else if(t==='queen')e.qwind=1.3;else if(t==='spider')e.wwind=1.05;else if(t==='wasp'){e.burst=DF.needle;e.burstT=.62;}else if(t==='beetle')e.cwind=1.25;else if(t==='drone')e.dwind=.9;else if(t==='robot')e.rwind=1.4;}
  else if(a==='jump'){e.jwind=.85;e.jang=0;}else if(a==='stomp')e.swind=1.2;else if(a==='walk')e.beh='chase';},[t,a]);
 if(pre)await ev(s=>STEP(s),pre);
 const row=[];
 for(let i=0;i<N;i++){
  if(i===1||(+E.HE&&i&&i%(+E.HE)===1))await ev(([a,frc,dm,ks])=>{const v=__vr,e=EL;if(ks){RSEED(ks);e.nid=ks;}if(a==='hit')v.hurtEnemy(e,e.maxhp*dm,HD.clone(),frc);else if(a==='die'&&!e.dead)v.hurtEnemy(e,1e9,HD.clone(),frc);else if(a==='blast'&&!e.dead)v.boom_(e.pos.x-HD.x*3,e.pos.y+.4,e.pos.z-HD.z*3,8,1e9);},[a,+(E.F||4),+(E.DM||.06),ks]);
  if(i)await ev(s=>STEP(s),dt);const u=await ev(()=>SHOT());const f=`${OUT}_${t}_${a}${KS.length>1?ks:''}_${String(i).padStart(2,'0')}.jpg`;fs.writeFileSync(R+f,Buffer.from(u.split(',')[1],'base64'));row.push(f);
  if(E.LOG)console.log(i,JSON.stringify(await ev(()=>{const e=EL,p=e.cq?e.cp:e.pos,r=v=>+(+v||0).toFixed(2);return {t:r(__vr.G.time),uy:e.cq?r(1-2*(e.cq.x*e.cq.x+e.cq.z*e.cq.z)):1,sw:r(e.A&&e.A.sw),y:r(p.y-(e.floor||0)),x:r(p.x-AN.x),z:r(p.z-AN.z),vp:r(e.vp),rec:r(e.rec),cr:r(e.crouch),lunge:r(e.lunge),stag:r(e.stag),dead:e.dead,ch:r(e.charging),b:e.burst};})));}
 files.push(row);console.log(row[0],row.length);}
console.log('エラー',[...new Set(errs)].slice(0,4));await b.close();
