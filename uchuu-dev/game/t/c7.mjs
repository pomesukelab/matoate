// 同じ戦車に二人で：席、運転、機銃、替わる、降りる、装甲、大破
import {go,calm,wait,pl} from './go.mjs';const {A,B,S,st,shot}=C;const L=(k,o)=>console.log(k,typeof o==='string'?o:JSON.stringify(o));
const tk=p=>p.evaluate(()=>{const n=__vr,v=n.VEH.list[0],T=n.VTanks.get(v),f=x=>+(+x).toFixed(2);return {me:n.coMe(),mate:n.coMate(),cur:!!n.VEH.cur,mg:!!v.mg,x:f(v.pos.x),z:f(v.pos.z),yaw:f(v.yaw),tur:f(v.turYaw),sp:f(v.spd),am:v.ammo,mga:v.mgA,hp:Math.round(v.hp),dead:v.dead,G:T?T.G.map(g=>[f(g.y),f(g.p)].join()).join(' '):'形なし',mm:JSON.stringify(n.CO.mg)};});
// Quest の砲手のモニター（part_mon.js）は、Quest の人が主な武器の席にいる間だけ出る。スマホには出ない
const mon=async(k,w)=>{const f=p=>p.evaluate(()=>__vr.ev_('!!(MON.g&&MON.g.visible)')),a=await wait(async()=>(await f(A))===w,6000),b=await f(B);L('  モニター '+k,(a&&!b?'OK':'NG')+(w?' 出る':' 出ない'));};
const both=async k=>{L(k,'');L('   Q ',await tk(A));L('   ス',await tk(B));};
await go(+(process.env.ML||1));await calm();await S(1500);L('形',await wait(async()=>(await tk(A)).G!=='形なし'&&(await tk(B)).G!=='形なし',30000));
const near=p=>p.evaluate(()=>{const v=__vr.VEH.list[0];__vr.P.pos.set(v.pos.x+3.4,v.pos.y,v.pos.z);__vr.P.vel.set(0,0,0);});
await near(A);await S(400);await A.evaluate(()=>__vr.vehToggle());await S(600);await both('Quest が乗る');await mon('Quest が乗る',true);
await near(B);await S(400);L('乗車ボタン',await B.evaluate(()=>!document.querySelector('#bVeh').hidden));await B.tap('#bVeh');await S(700);await both('スマホが乗る');L('スマホの札',await B.evaluate(()=>['#bSwap','#bVeh','#w0','#w1','#ammo','#mag'].map(q=>document.querySelector(q).textContent).join(' | ')));
// Quest が運転
const rec=p=>p.evaluate(()=>{window.TR=[];window.TRon=true;const v=__vr.VEH.list[0];const f=()=>{if(!TRon)return;TR.push([performance.now(),v.pos.x,v.pos.z,v.yaw,v.turYaw]);requestAnimationFrame(f);};f();}),stop=p=>p.evaluate(()=>{TRon=false;return TR;});
const smooth=R=>{let sp=[],mx=0;for(let i=1;i<R.length;i++){const d=(R[i][0]-R[i-1][0])/1000;if(d<.004)continue;sp.push(Math.hypot(R[i][1]-R[i-1][1],R[i][2]-R[i-1][2])/d);}let j=0;for(let i=1;i<sp.length;i++)j=Math.max(j,Math.abs(sp[i]-sp[i-1]));sp.sort((a,b)=>a-b);return `コマ ${sp.length} 速さ 中央 ${sp[sp.length>>1]?.toFixed(1)} 最大 ${sp[sp.length-1]?.toFixed(1)} 1コマの変化の最大 ${j.toFixed(2)} m/s`;};
await A.evaluate(()=>dev.controllers.left.updateAxes('thumbstick',.35,-1));await S(1500);await rec(B);await S(3500);const rb=await stop(B);await both('Quest が運転中');L('  スマホから見た動き',smooth(rb));await A.evaluate(()=>dev.controllers.left.updateAxes('thumbstick',0,0));await S(1500);{const a=await tk(A),b=await tk(B);L('  止まったあとのずれ',Math.hypot(a.x-b.x,a.z-b.z).toFixed(2)+'m '+(a.yaw-b.yaw).toFixed(3));}
// スマホが機銃で撃つ
const k0=await A.evaluate(()=>{const v=__vr,t=v.VEH.list[0];for(let i=0;i<8;i++)v.spawnEnemy('ant',t.pos.x+20+(i%4)*3,t.pos.z+20+(i>>2)*3);v.P.invuln=1e9;return v.G.kills;});
await B.evaluate(()=>{window.AIM=setInterval(()=>{const v=__vr,P=v.P,e=v.enemies.filter(e=>!e.dead&&!e.hidden).sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos))[0];if(!e||v.G.state!=='playing')return;const c=v.camera.position,dx=e.pos.x-c.x,dz=e.pos.z-c.z,dy=e.pos.y+.8-c.y;P.yaw=Math.atan2(dx,dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));v.input.fire=true;},50);});
L('スマホの機銃で倒す',await wait(async()=>(await A.evaluate(()=>__vr.G.kills))>=k0+6,20000));await B.evaluate(()=>{clearInterval(AIM);__vr.input.fire=false;});await S(400);await both('撃ったあと');
await B.tap('#bReload');await S(800);L('交換中',await A.evaluate(()=>JSON.stringify(__vr.CO.mg)));L('交換が終わる',await wait(()=>B.evaluate(()=>__vr.VEH.cur.mgA===200),8000));
// 席を替わる → スマホが運転
await B.tap('#bSwap');await S(700);await both('席を替わる');await mon('席を替わって、Quest が機銃',false);await B.evaluate(()=>{__vr.joy.vx=-.3;__vr.joy.vy=-1;});await S(1500);await rec(A);await S(3500);const ra=await stop(A);await both('スマホが運転中');L('  Quest から見た動き',smooth(ra));await B.evaluate(()=>{__vr.joy.vx=0;__vr.joy.vy=0;});await S(1500);{const a=await tk(A),b=await tk(B);L('  止まったあとのずれ',Math.hypot(a.x-b.x,a.z-b.z).toFixed(2)+'m');}
await B.evaluate(()=>{__vr.input.fire=true;});await S(300);L('主砲の反動が Quest に伝わる',await wait(()=>A.evaluate(()=>{const T=__vr.VTanks.get(__vr.VEH.list[0]);return T.rec>0;}),4000));await B.evaluate(()=>{__vr.input.fire=false;});
// Quest が降りる → スマホ一人 → 機銃へ → Quest が乗り直すと運転席
await A.evaluate(()=>__vr.vehToggle());await S(700);await both('Quest が降りる');await B.tap('#bSwap');await S(500);L('スマホ一人で機銃',await tk(B));await near(A);await S(400);await A.evaluate(()=>__vr.vehToggle());await S(700);await both('Quest が乗り直す');await mon('Quest が乗り直す',true);
// 装甲
const h0=(await tk(A)).hp;await A.evaluate(()=>{__vr.hurtTarget_(__vr.RP_(),600);});await S(700);L('装甲',[h0,(await tk(A)).hp,(await tk(B)).hp]);await A.evaluate(()=>{__vr.hurtTarget_(__vr.RP_(),1e6);});await S(900);await both('大破');await mon('大破',false);
L('降ろされた場所',await A.evaluate(()=>[__vr.P.pos.x.toFixed(1),__vr.P.pos.z.toFixed(1)].join())+' / '+await B.evaluate(()=>[__vr.P.pos.x.toFixed(1),__vr.P.pos.z.toFixed(1),__vr.P.hp].join()));
