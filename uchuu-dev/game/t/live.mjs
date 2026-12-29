// ゲームを開いたままにして、命令を送って撮る（人の模型の下見用。hv.mjs と同じ場面づくり）
// 元は sq.mjs：撃つ・弾を入れかえる・走る・飛ばされる・倒れる動きを、ゲームの時間を少しずつ進めながら撮る（mv.mjs の隊員版。WHO=me なら A=roll も）
// A=fire WP=ar node sq.mjs 出力名（PAGE=ページ、WHO=npc|me で隊員か自分、I=0〜3 で何人目の隊員、A=idle|look|run|walk|strafe|fire|reload|turn|hurt|grab（かまれる）|knock|die|jump|runjump、WP=ar|sr|sg|rl、N=枚数、DT=間隔（秒）、
//   PRE=撮り始める前に進める秒数、D=撃つ相手までの距離、CAM=角度,高さの角度,距離,見る高さ,画角、FW=1 で隊員を追う、DIR=front|back|left|right、F=力、KS=倒れ方の乱数、SG=0 で必ずひざ立ち・1 で必ず立つ、LOG=1）
import {createRequire} from 'module';import fs from 'fs';
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright');const R='/home/claude/uvr2/t/',rd=f=>fs.readFileSync(R+f),E=process.env,OUT=process.argv[2]||'sq';
const three=fs.readFileSync('/home/claude/uvr2/tv/three-vr.min.js'),cannon=rd('node_modules/cannon/build/cannon.min.js');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const browser_=b;const c=await b.newContext({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',viewport:{width:+(E.BW||480),height:+(E.BH||480)},deviceScaleFactor:+(E.DSF||1),isMobile:true,hasTouch:true});
const X1='window.__vr={EG_:{THREE,TYPES,camera,scene,groundY,EN:typeof EN=="undefined"?null:EN,REALX,sun,DF,SKIN,SOLDIER_S},SQ_:typeof SQ=="undefined"?null:SQ,npcs_:()=>npcs,BL_:()=>buildings,NC_:NPCCMD,hurtNPC,knockNPC,knockPlayer,hurtP_:d=>hurtPlayer(d),inp_:input,joy_:joy,roll_:jumpOrRoll,TP_:TP,phys_:()=>PHYS,clr_:(x,z,r)=>{const q=PHYS;PHYS=null;bkNear(x,z,r,it=>breakBk(it,0,0,0));PHYS=q;for(const p of props)if(p.body&&Math.hypot(p.body.position.x-x,p.body.position.z-z)<r){p.body.position.y=-60;p.body.type=CANNON.Body.STATIC;p.mesh.visible=false;}},hurtEnemy,frame_:t=>frame(t),lastT_:()=>lastT,boom_:(x,y,z,R,d)=>explode(new V3(x,y,z),R,d,"me"),startGame,spawnEnemy,startReload,';
await c.route('**/*',r=>{const u=r.request().url();const F=(o,t)=>r.fulfill({contentType:t,body:o,headers:{'access-control-allow-origin':'*'}});
 if(u==='https://game.test/')return F(rd(E.PAGE||'index.html').toString().replace('window.__vr={',X1).replace('updateCamera(dt);phLod(dt);','updateCamera(dt);window.ECAM&&ECAM(camera);phLod(dt);'),'text/html; charset=utf-8');
 if(u.includes('/fp/')){try{return F(fs.readFileSync(R+'fp/'+u.split('/fp/')[1].split('?')[0]),u.endsWith('.jpg')?'image/jpeg':u.endsWith('.webp')?'image/webp':'application/octet-stream');}catch(e){return r.fulfill({status:404,body:''});}}
 if(u.includes('meshopt'))return F(rd('meshopt.js'),'text/javascript');if(u.includes('three'))return F(three,'text/javascript');if(u.includes('cannon'))return F(cannon,'text/javascript');if(u.includes('soldier_glb'))return F(rd('soldier_glb.wasm'),'application/wasm');return r.abort();});
await c.addInitScript(`let s_=${+(E.SEED||7)};window.RSEED=n=>{s_=n||${+(E.SEED||7)};};Math.random=()=>{s_=(s_+0x6D2B79F5)|0;let t=Math.imul(s_^(s_>>>15),1|s_);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};`);
const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push('PE '+e.stack?.slice(0,700)));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('ERR_FAILED'))errs.push(m.text().slice(0,1200));});
const S=ms=>p.waitForTimeout(ms),ev=(f,a)=>p.evaluate(f,a);await p.goto('https://game.test/',{timeout:120000});
for(let i=0;i<90;i++){await S(700);if(await ev(()=>!!window.__vr&&document.body.classList.contains('ready')&&__vr.EG_.SKIN.ready))break;}await S(300);
await ev(ml=>{document.querySelector('#title').hidden=true;window.RSEED&&RSEED();__vr.startGame(ml);},+(E.ML||7));await S(1500);
for(let i=0;i<80;i++){const q=await ev(()=>{const E=__vr.EG_.EN;return !E||E.ok||E.ld===3?1:0;});if(q)break;await S(500);}
const AT=(E.AT||'80,-25,1.2').split(',').map(Number);
await ev(([at,clr])=>{const v=__vr,R=v.EG_.REALX;window.RR=R.render;R.render=()=>{};window.AN=v.P.pos.clone();if(at.length<3||isNaN(at[0])){let bm=-1,bp=[0,0];for(let x=-100;x<=100;x+=5)for(let z=-100;z<=100;z+=5){let m=60;for(const q of v.BL_())if(q.state===0||q.state===undefined){const dx=Math.max(q.minX-x,0,x-q.maxX),dz=Math.max(q.minZ-z,0,z-q.maxZ);m=Math.min(m,Math.hypot(dx,dz));}if(Math.abs(v.EG_.groundY(x,z)-v.EG_.groundY(x+4,z+4))>.05)m-=9;if(m>bm){bm=m;bp=[x,z];}}at=[bp[0],bp[1],1.2];window.ATP=[...at,bm];}AN.x=at[0];AN.z=at[1];AN.y=v.EG_.groundY(at[0],at[1]);window.AY=at[2];v.G.pending=[];v.clr_(AN.x,AN.z,clr);
 window.STEP=(s,h)=>{h=h||60;for(let i=Math.round(s*h);i>0&&v.G.state!=='title';i--)v.frame_(v.lastT_()+1000/h);};
 window.SHOT=()=>{const R=v.EG_.REALX;let u=null;R.render=RR;try{const t=v.lastT_();v.frame_(t+.01);u=document.querySelector('canvas#c,canvas').toDataURL('image/jpeg',.92);}finally{R.render=()=>{};}return u;};window.requestAnimationFrame=()=>0;},[AT,+(E.CLR||48)]);await ev(s=>{window.SGR=s;},E.SG===undefined?undefined:+E.SG);
console.log('場所',await ev(()=>JSON.stringify(window.ATP||[AN.x,AN.z,AY])));const A=(E.A||'fire').split(','),WP=(E.WP||'ar').split(','),KS=(E.KS||'0').split(',').map(Number),files=[];

await p.exposeFunction('NLOG',(...a)=>console.log(...a));
const POSE=([a,wp,D,dir,cam,fw,who,I,ks])=>{const v=__vr,Q=v.EG_,P=v.P,me=who==='me';window.RSEED&&RSEED(ks||0);{const j=v.joy_;j.id=null;j.vx=j.vy=0;if(me&&(/run/.test(a)||a==='roll'||a==='strafe')){j.id=1;j.vx=/run/.test(a)?0:1;j.vy=/run/.test(a)?-1:0;}}for(const e of v.enemies)if(e.body)v.phys_().remove(e.body);v.enemies.length=0;v.G.pending=[];v.G.spawnT=1e9;v.inp_.fire=false;
  const NP=v.npcs_();NP.forEach((n,i)=>{if(!me&&i===I)return;n.pos.set(0,-60,0);n.alive=false;n.deadT=-1;if(n.m){n.m.root.visible=false;n.m.sh.visible=false;}});const n=me?null:NP[I];window.NN=n;P.invuln=1e9;P.hp=P.maxhp=1e9;P.heldBy=null;P.downT=0;P.vel.set(0,0,0);
  const f=[Math.sin(AY),Math.cos(AY)];if(me){P.pos.copy(AN);P.yaw=AY;P.pitch=0;}else{P.pos.set(AN.x-f[0]*26,AN.y,AN.z-f[1]*26);P.yaw=AY;n.pos.copy(AN);n.vel.set(0,0,0);n.yaw=AY;n.wpn=wp;n.alive=true;n.hp=n.maxhp=1e6;n.downT=0;n.deadT=0;n.burst=0;n.fireCd=.2;n.tgt=null;n.retgt=0;n.m.root.visible=true;n.mg=undefined;n.rlT=0;n.kn=0;n.sgr=window.SGR;v.NC_.hold=true;n.hold=n.pos.clone();n.wait=false;if(n.mv)n.mv=null;}
  if(/run/.test(a)||a==='walk'){const L=/run/.test(a)?90:5.8,x=AN.x-f[0]*(/run/.test(a)?30:3),z=AN.z-f[1]*(/run/.test(a)?30:3);if(n){n.pos.set(x,v.EG_.groundY(x,z),z);n.hold.set(x+f[0]*L,AN.y,z+f[1]*L);}}
  if(a==='grab')D=5.6;if(a==='fire'||a==='grab'||a==='turn'||a==='strafe'||a==='reload'&&n){const an=a==='turn'?AY+2.4:AY,x=AN.x+Math.sin(an)*D,z=AN.z+Math.cos(an)*D,e=v.spawnEnemy('ant',x,z);e.pos.set(x,Q.groundY(x,z),z);e.yaw=an+Math.PI;e.tgt=P;e.retgt=1e9;e.cd=e.cd2=e.webCd=e.jumpT=1e9;e.aggro=true;e.beh='pause';e.bT=1e9;e.spd*=.001;e.hp=e.maxhp=1e12;window.EL=e;if(a==='strafe'&&n){n.pos.x+=f[1]*14;n.pos.z-=f[0]*14;n.hold.set(AN.x-f[1]*40,AN.y,AN.z+f[0]*40);}}
  const T=me?P:n,yw=AY;const DI={front:[-f[0],-f[1]],back:[f[0],f[1]],left:[f[1],-f[0]],right:[-f[1],f[0]]};const d=DI[dir]||DI.front;window.HD=new Q.THREE.Vector3(d[0],0,d[1]);window.TT=T;
  const [ang,el,CD,h,fov]=cam,off=new Q.THREE.Vector3(Math.sin(yw+ang)*Math.cos(el)*CD,Math.sin(el)*CD,Math.cos(yw+ang)*Math.cos(el)*CD),tg=new Q.THREE.Vector3(AN.x,AN.y+h,AN.z);
  window.ECAM=c=>{if(fw){tg.set(T.pos.x,(fw>1?AN.y:T.pos.y)+h,T.pos.z);}const cp=tg.clone().add(off);cp.y=Math.max(cp.y,Q.groundY(cp.x,cp.z)+.25);c.position.copy(cp);c.up.set(0,1,0);c.lookAt(tg);c.fov=fov||38;c.near=.1;c.updateProjectionMatrix();c.updateMatrixWorld(true);};
 };
const http=(await import('http')).createServer(async(q,r)=>{let b='';for await(const x of q)b+=x;const u=new URL(q.url,'http://x'),g=k=>u.searchParams.get(k);let o;try{
  if(u.pathname==='/pose'){const a=JSON.parse(b||'{}');await ev(POSE,[a.a||'idle',a.wp||'ar',a.D||30,a.dir||'front',a.cam||[0,.12,3,.95,38],a.fw||0,a.who||'npc',a.I||0,a.ks||0]);if(a.pre)await ev(s=>STEP(s),a.pre);o='ok';}
  else if(u.pathname==='/ev')o=await p.evaluate(b);
  else if(u.pathname==='/shot'){const c=(g('cam')||'0,.12,3,.95,38').split(',').map(Number);await ev(([ang,el,CD,h,fov])=>{const v=__vr,Q=v.EG_,T=TT;window.ECAM=c=>{const yw=AY,off=new Q.THREE.Vector3(Math.sin(yw+ang)*Math.cos(el)*CD,Math.sin(el)*CD,Math.cos(yw+ang)*Math.cos(el)*CD),tg=new Q.THREE.Vector3(T.pos.x,T.pos.y+h,T.pos.z);const cp=tg.clone().add(off);cp.y=Math.max(cp.y,Q.groundY(cp.x,cp.z)+.15);c.position.copy(cp);c.up.set(0,1,0);c.lookAt(tg);c.fov=fov||38;c.near=.05;c.updateProjectionMatrix();c.updateMatrixWorld(true);};},c);
    const d=await ev(()=>SHOT());fs.writeFileSync(g('f'),Buffer.from(d.split(',')[1],'base64'));o='saved';}
  else if(u.pathname==='/size'){await p.setViewportSize({width:+g('w'),height:+g('h')});await S(200);o='ok';}
  else if(u.pathname==='/err')o=[...new Set(errs)].slice(0,6);
  else if(u.pathname==='/quit'){r.end('bye');await browser_.close();process.exit(0);}
 }catch(e){o='ERR '+(e.stack||e);}r.end(typeof o==='string'?o:JSON.stringify(o)??'undefined');});
http.listen(8123,'127.0.0.1');console.log('READY');setTimeout(()=>process.exit(0),+(E.LIFE||5400)*1000);
