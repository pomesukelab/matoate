// 二人プレイ：新しい武器と支援要請を、Quest とスマホの両方から使う。相方の画面にも同じ物が出るか、傷がホストの敵に入るかを見る
// W=KB0,BK0…（使う武器）、SIDE=AB（A=Quest、B=スマホ）。最後が「全部 OK」なら通過
import {go,calm,wait} from './go.mjs';const {A,B,S}=C;let ng=0;const J=(p,s)=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
const ALL='KB0,BK0,KS0,GS0,MS0,EL0,VC0,XR0,DB0,RG0,NP0,VM0,CB0,MN0,TG0,LZ0,FZ0',L=(process.env.W||ALL).split(',');
await go(+(process.env.ML||1));await calm();for(const p of [A,B])await J(p,`(()=>{P.invuln=1e9;P.maxhp=P.hp=1e6;return 1;})()`);
// 隊員は撃たせない（隊員の弾で入った傷を、武器の傷と取りちがえないように）。はじめの向きの先にはビルがあるので、二人とも、車両の置いてない大通りの方（-z）を向く
await J(A,'(()=>{VR.yaw+=Math.PI-P.yaw;P.pos.set(-2.5,0,-4);P.vel.set(0,0,0);return 1;})()');await J(B,'(()=>{P.yaw=Math.PI;P.pos.set(2.5,0,-4);P.vel.set(0,0,0);return 1;})()');await S(600);
// 計算式が作られると、Quest の画面が一瞬止まる。相方が使った物でも作られないことを確かめる
await A.evaluate(()=>{const g=__vr.renderer.getContext(),o=g.linkProgram;window.XLP=0;g.linkProgram=function(...a){XLP++;return o.apply(this,a);};});
const watch=p=>J(p,`(()=>{clearInterval(window.XSMT);window.XSM={支援:0,飛行機:0,隊:0,投げた物:0,地雷:0,自動の銃:0,火の海:0,凍った敵:0,レール:0,弾:0,光線:0,爆発:0,種:[]};const m=(k,v)=>{if(v>XSM[k])XSM[k]=v;};if(!window.XEO){window.XEO=1;const o=FIRE;window.XEXPN=()=>FIRE.list.length+GLOW.list.length+XF.list.length;}window.XSMT=setInterval(()=>{m('支援',AIR.on.length);m('飛行機',AIR.pl.filter(q=>q.ok).length);m('隊',AIR.gun.length);m('投げた物',ARM.thr.length);m('地雷',ARM.mines.length);m('自動の銃',ARM.turs.length);m('火の海',ARM.zones.length);m('凍った敵',enemies.filter(e=>!e.dead&&e.frz>0).length);m('レール',ARM.rail.length);m('弾',rockets.length);m('光線',ARM.beam||ARM.rp?1:0);m('爆発',XEXPN());for(const q of AIR.on)if(!XSM.種.includes(q.seed))XSM.種.push(q.seed);},8);return 1;})()`);
// 使った側のゲームの中の時間で待つ（この環境では、ゲームの時間が本当の時間より遅く進む）
// 手を置きなおしてから投げるまでも、これで待つ（本当の時間で待つと、置きなおした動きが「腕を振った」と数えられて、別の所へ飛ぶことがある）
const until=async(p,t)=>{const a=await J(p,'G.time'),q=Date.now();while(await J(p,'G.time')-a<t&&Date.now()-q<60000)await S(150);};
const seen=p=>J(p,'(()=>{clearInterval(XSMT);return XSM;})()');
for(const id of L)for(const side of (process.env.SIDE||'AB')){const own=side==='A'?A:B,mate=side==='A'?B:A,k=id.replace(/\d+/,''),sup='KBBKKSGSMSEL'.includes(k),call='GSMSEL'.includes(k);
 for(const p of [A,B])await J(p,'(()=>{armClear();for(const r of rockets)scene.remove(r.mesh);rockets=[];return 1;})()');await calm();await S(700);
 await J(own,`(()=>{const i='${id}';if(!save.owned.includes(i))save.owned.push(i);W.slots[0]=i;W.st[0]=wstat(i);W.ammo[0]=W.st[0].mag;W.reloadT[0]=0;W.cur=0;W.fireCd=0;showWeaponModel(W.st[0]);P.vel.set(0,0,0);return 1;})()`);
 const at=JSON.parse(await J(own,'JSON.stringify([P.pos.x,P.pos.y,P.pos.z,P.yaw])')),d=sup?34:k==='FZ'||k==='DB'?11:k==='TG'?24:k==='MN'?14:26;
 await J(A,`(()=>{const a=${JSON.stringify(at)},fx=Math.sin(a[3]),fz=Math.cos(a[3]);window.XFE=[];for(let i=0;i<5;i++){const s=(i-2)*4.2,x=a[0]+fx*${d}+fz*s,z=a[2]+fz*${d}-fx*s;spawnEnemy('ant',x,z);const e=enemies[enemies.length-1];e.hp=e.maxhp=1e6;e.aggro=false;XFE.push([e,x,z]);}clearInterval(window.XFT);window.XFT=setInterval(()=>{for(const n of npcs)n.fireCd=1e9;for(const [e,x,z] of XFE){if(e.dead||e.tum)continue;e.pos.x=x;e.pos.z=z;e.vel.set(0,Math.min(0,e.vel.y),0);}},16);return 1;})()`);await S(900);
 if(own===B)await J(B,`(()=>{P.pitch=${call?-.10:k==='MN'?-.12:'TGRGNP'.includes(k)?-.1:sup?-.05:-.06};return 1;})()`);else await A.evaluate(a=>{const c=dev.controllers.right,v=__vr.VR,q=new v.hq.constructor().setFromEuler(new v.rig.rotation.constructor(a,0,0,'YXZ'));dev.quaternion.set(0,0,0,1);c.position.set(.2,1.15,-.35);c.quaternion.set(q.x,q.y,q.z,q.w);},call?-.06:k==='MN'?-.12:sup?-.05:k==='RG'?0:-.03); // レールガンは細い 1 発なので、体の高さをまっすぐねらう。スマホは後ろの高い所から見ているので、低めにねらわないと、アリの背中の上を通りすぎる
 await S(500);await until(own,.6);const hp0=await J(A,'XFE.reduce((s,q)=>s+q[0].hp,0)');const lp0=await A.evaluate(()=>XLP);await watch(own);await watch(mate);const T=sup?400:'RGNPVMCBMNTG'.includes(k)?300:1800;
 if(own===B)await J(B,'(()=>{input.fire=true;return 1;})()');else await A.evaluate(()=>dev.controllers.right.updateButtonValue('trigger',1));await S(T);if(own===B)await J(B,'(()=>{input.fire=false;return 1;})()');else await A.evaluate(()=>dev.controllers.right.updateButtonValue('trigger',0));
 await until(own,{KB:7.5,BK:9,KS:6.5,GS:9,MS:8.5,EL:12,TG:6,NP:3.5,VM:4.5,CB:3.5,MN:3}[k]||.9);await S(400);const o=await seen(own),m=await seen(mate),hp=hp0-await J(A,'XFE.reduce((s,q)=>s+q[0].hp,0)');
 const miss=Object.keys(o).filter(q=>q!=='爆発'&&q!=='種'&&!(q==='弾'&&'KBBKKSGSMSEL'.includes(k))&&o[q]>0&&!m[q]),lp=await A.evaluate(()=>XLP)-lp0,ok=!lp&&!miss.length&&hp>0&&(!sup||k==='GS'||o.種.join()===m.種.join());if(!ok)ng++;
 const show=q=>Object.entries(q).filter(([a,b])=>a!=='種'&&b>0).map(([a,b])=>a+b).join(' ');console.log(ok?'OK':'NG',id,side==='A'?'Quest が使う':'スマホが使う','傷',Math.round(hp),'Quest で作られた計算式',lp,'｜自分',show(o),'｜相方',show(m),miss.length?'出ない物 '+miss:'');}
await J(A,'(()=>{clearInterval(XFT);return 1;})()');console.log(ng?`NG ${ng} 件`:'全部 OK');
