// 隊員の体と敵が、1 コマだけ飛んでいないか：30 秒の戦いを毎コマ測って、飛びの数と、そのときの状態を出す（絵は撮らない。約 50 秒）
// 使い方: ML=7 node pop.mjs（ML=地図の作戦番号、SEC=秒、HZ=1 秒のコマ数、T=ant,beetle で敵の種類、PAGE=前の版.html、V=1 で飛びの前後のコマも出す）
// 隊員は「1 コマだけ速く、前後のコマは遅い」所を数える。走る足の速い動き（10〜30 回）は残る。胴・頭・手・銃は 0〜3 回（アリにくわえられている間は、アリの体の揺れで増えることがある）。敵の 50cm 以上の飛びは、30 秒で都市（ML=1）15 回、港（ML=7）5 回までなら、前と同じ（回ごとに変わるので、多く出たら PAGE= で前の版と並べてくらべる）
import {createRequire} from 'module';import fs from 'fs';
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright');const R='/home/claude/uvr2/t/',rd=f=>fs.readFileSync(R+f),E=process.env;
const three=fs.readFileSync('/home/claude/uvr2/tv/three-vr.min.js'),cannon=rd('node_modules/cannon/build/cannon.min.js');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',viewport:{width:200,height:200},deviceScaleFactor:1,isMobile:true,hasTouch:true});
const HOOK='function write(sk,q,yo){',VRX='window.__vr={',X1=VRX+'EG_:{EN,groundY,REALX},npcs_:()=>npcs,enemies_:()=>enemies,spawnEnemy_:spawnEnemy,NC_:NPCCMD,frame_:t=>frame(t),lastT_:()=>lastT,startGame,';
await c.route('**/*',r=>{const u=r.request().url();const F=(o,t)=>r.fulfill({contentType:t,body:o,headers:{'access-control-allow-origin':'*'}});
 if(u==='https://game.test/'){const s=rd(E.PAGE||'index.html').toString();if(!s.includes(HOOK))console.log('（この版には隊員の新しい動きがないので、敵だけを測る）');return F(s.replace(HOOK,HOOK+'if(window.POPS)POPS(sk,q,yo,P3);').replace(VRX,X1),'text/html; charset=utf-8');}
 if(u.includes('/fp/')){try{return F(fs.readFileSync(R+'fp/'+u.split('/fp/')[1].split('?')[0]),'application/octet-stream');}catch(e){return r.fulfill({status:404,body:''});}}
 if(u.includes('meshopt'))return F(rd('meshopt.js'),'text/javascript');if(u.includes('three'))return F(three,'text/javascript');if(u.includes('cannon'))return F(cannon,'text/javascript');if(u.includes('soldier_glb'))return F(rd('soldier_glb.wasm'),'application/wasm');return r.abort();});
await c.addInitScript(`let s_=7;Math.random=()=>{s_=(s_+0x6D2B79F5)|0;let t=Math.imul(s_^(s_>>>15),1|s_);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};`);
const errs=[],p=await c.newPage();p.on('pageerror',e=>errs.push((e.stack||e.message).slice(0,300)));
const S=ms=>p.waitForTimeout(ms),ev=(f,a)=>p.evaluate(f,a);await p.goto('https://game.test/',{timeout:120000});
for(let i=0;i<120;i++){await S(500);if(await ev(()=>!!window.__vr&&document.body.classList.contains('ready')))break;}
await ev(m=>{document.querySelector('#title').hidden=true;__vr.startGame(m);},+(E.ML||7));await S(1200);
console.log(await ev(async([SEC,HZ,TY,V])=>{const v=__vr,Q=v.EG_,slp=ms=>new Promise(r=>setTimeout(r,ms));Q.REALX.render=()=>{};window.requestAnimationFrame=()=>0;
 const step=()=>v.frame_(v.lastT_()+1000/HZ);for(let i=0;i<80&&!Q.EN.ok;i++){step();await slp(100);}
 // 隊員と自分を港の広場に集めて、敵を次々に出す（だれも倒れない）
 const P=v.P,at=(p,x,z)=>p.set(x,Q.groundY(x,z),z);let a=0;at(P.pos,-75,-70);P.invuln=1e9;v.NC_.hold=false;for(const n of v.npcs_()){n.hold=null;at(n.pos,-75+Math.cos(a)*6,-70+Math.sin(a)*6);n.hp=n.maxhp=1e5;a+=.9;}
 const NM={1:'腰',6:'頭',10:'左手',14:'右手',17:'左足',21:'右足',92:'銃'},pop=[],H=new Map(),EC={};let cnt=0;const FL=[],tS=v.G.time+1; // 始めの 1 秒（全員を集めた直後）は数えない
 window.POPS=(sk,q,yo,P3)=>{const O=sk.root.parent,t=v.G.time;if(q.rd){H.delete(q);return;}
  const ps=O.rotation.y+(yo?q.yo:0),s=O.scale.x,co=Math.cos(ps),si=Math.sin(ps),o=H.get(q),n={t,x:O.position.x,y:O.position.y,z:O.position.z,e:O.position.y+s*(q.oy||0),p:{},v:o?o.v:{},L:o?o.L:[]};
  for(const b in NM){const i=b*3,x=P3[i],y=P3[i+1]+(q.oy||0),z=P3[i+2];n.p[b]=[n.x+s*(x*co+z*si),n.y+s*y,n.z+s*(z*co-x*si)];}
  if(o&&t>o.t&&t-o.t<.1){const d=t-o.t;cnt++;n.L.push(`${t.toFixed(3)} 向${O.rotation.y.toFixed(2)} 腰${n.p[1].map(v=>v.toFixed(2))} 銃${n.p[92].map(v=>v.toFixed(2))}`);if(n.L.length>9)n.L.shift();
   for(const b in NM){const A=n.p[b],B=o.p[b],X=A[0]-B[0],Y=A[1]-B[1],Z=A[2]-B[2],u=X-n.x+o.x,q_=Z-n.z+o.z,w=Math.min(Math.hypot(u,Y-n.y+o.y,q_),Math.hypot(u,Y-n.e+o.e,q_),Math.hypot(X,Y,Z))/d,h=n.v[b]||(n.v[b]=[0,0,'']);
    if(t>tS&&h[1]>4.5&&h[0]<h[1]*.4&&w<h[1]*.4)pop.push([NM[b],h[1],h[2],n.L.slice()]);h[0]=h[1];h[1]=w;h[2]=`${t.toFixed(2)} 秒 ${q.I.me?'自分':'隊員'} ${q.c1}${q.w<1?'←'+q.c0:''}${q.gu>=0?' 起き上がり '+q.gu.toFixed(2):''}${q.hw>0?' くわえられ '+q.hw.toFixed(2):''}`;}}
  H.set(q,n);};
 // 敵：速さで動いた分より、どれだけ余計に動いたか（描く場所 = e.pos + e.vo）
 const foes=t=>{for(const e of v.enemies_()){if(e.dead||Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z)>120)continue;const o=e.vo||{a:0,b:0,c:0},h=H.get(e),n=[e.pos.x+o.a,e.pos.y+o.b,e.pos.z+o.c,Math.hypot(e.vel.x,e.vel.z),Math.abs(e.vel.y),t,h?h[6]+1:0];H.set(e,n);const k=EC[e.type]=EC[e.type]||[0,0,0,0];k[0]++;
  if(h&&h[6]>1&&t-h[5]<.05){const d=t-h[5],m=Math.max(Math.hypot(n[0]-h[0],n[2]-h[2])-Math.max(n[3],h[3])*d,Math.abs(n[1]-h[1])-Math.max(n[4],h[4])*d);if(m>.5){k[m>2?3:m>1?2:1]++;FL.push(`${t.toFixed(2)} 秒 ${e.type} ${m.toFixed(1)}m ${h.slice(0,3).map(v=>v.toFixed(1))} → ${n.slice(0,3).map(v=>v.toFixed(1))} 速さ ${n[3].toFixed(1)} 自分まで ${Math.hypot(n[0]-P.pos.x,n[2]-P.pos.z).toFixed(0)}m`);}}}};
 const T=TY.split(','),t0=v.G.time;let nx=0,w=0;while(v.G.time-t0<SEC){if(v.G.time-t0>=nx){nx+=2.5;v.G.pending=[];const y=T[w++%T.length],an=w*2.4,r=22+w%3*8;for(let i=0;i<3;i++)v.spawnEnemy_(y,P.pos.x+Math.cos(an+i*.3)*r,P.pos.z+Math.sin(an+i*.3)*r);for(const e of v.enemies_())e.aggro=true;}step();foes(v.G.time);}
 window.POPS=null;const g={};for(const e of pop){const k=e[0]+' '+e[2].split(' ').slice(2).join(' ').replace(/ [\d.]+$/,'');(g[k]=g[k]||[]).push(e);}
 return `隊員と自分：調べた ${cnt} 体コマ、1 コマだけの飛び ${pop.length} 回（足 ${pop.filter(e=>/足/.test(e[0])).length}、胴・頭・手・銃 ${pop.filter(e=>!/足/.test(e[0])).length}）\n`+Object.entries(g).sort((a,b)=>b[1].length-a[1].length).slice(0,14).map(([k,x])=>`  ${k}: ${x.length} 回（いちばん速い ${Math.max(...x.map(e=>e[1])).toFixed(1)}m/秒、例 ${x[0][2]}）`+(V?'\n    '+x[0][3].join('\n    '):'')).join('\n')
  +'\n敵（120m より近いもの。出た直後は除く）：\n'+Object.entries(EC).map(([k,c])=>`  ${k}: ${(c[0]/HZ).toFixed(0)} 体秒、飛び 50cm〜 ${c[1]}、1m〜 ${c[2]}、2m〜 ${c[3]}`).join('\n')+(V&&FL.length?'\n    '+FL.slice(0,40).join('\n    '):'');
},[+(E.SEC||30),+(E.HZ||60),E.T||'ant,ant,spider,acid,wasp,beetle',+(E.V||0)]));
console.log('エラー',JSON.stringify([...new Set(errs)].slice(0,4)));await b.close();
