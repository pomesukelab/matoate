// スマホ 1 人：敵が近づく・吹き飛ぶ・倒れて残る姿を、動いたまま撮る。node soloph_run.mjs ./en3.mjs（ML=地図、T=種類、O=絵の名前、D=爆発の強さ）
const {ev,S,shot,view}=X,T=(process.env.T||'ant,spider,beetle,acid,ant,wasp').split(','),O=process.env.O||'e3';
const gt=s=>ev(s=>{const v=__vr,R=v.REALX_,r=R.render,a=v.G.time;R.render=()=>{};for(let i=0;i<900&&v.G.time-a<s&&v.G.state!=='title';i++)v.frame_(v.lastT_()+33);R.render=r;},s); // 描かずにゲームの時間を進める
for(let i=0;i<60;i++){if(await ev(()=>!__vr.EN||__vr.EN.ok||__vr.EN.ld===3))break;await S(500);}
await ev(T=>{const v=__vr,P=v.P;P.invuln=1e9;P.hp=P.maxhp=1e6;v.G.pending=[];v.enemies.length=0;for(const n of v.npcs)n.pos.set(0,-60,0);window.L3=[];T.forEach((t,i)=>{const a=P.yaw+(i-(T.length-1)/2)*.17,d=t==='robot'||t==='queen'?46:26+(i%2)*7,e=v.spawnEnemy(t,P.pos.x+Math.sin(a)*d,P.pos.z+Math.cos(a)*d);if(e){e.aggro=true;L3.push(e);}});},T);
const st=()=>ev(()=>JSON.stringify({時刻:+__vr.G.time.toFixed(1),新しい模型:!!(__vr.EN&&__vr.EN.ok),敵:L3.map(e=>[e.type,e.dead?1:0,+(e.pos.y-e.floor).toFixed(1),e.cq?'転':'',e.gone||0,Math.round(Math.hypot(e.pos.x-__vr.P.pos.x,e.pos.z-__vr.P.pos.z))].join(' '))}));
const Y=await ev(()=>__vr.P.yaw);await view(Y,-.05);await gt(.8);console.log('歩く',await st());await shot(O+'_a');await gt(.7);await shot(O+'_b');console.log('近い',await st());
await ev(D=>{const v=__vr;for(const e of L3)v.boom_(e.pos.x+1.5,e.pos.y+.5,e.pos.z+1,7,D);},+(process.env.D||900));await gt(.35);await shot(O+'_c');console.log('爆発',await st());await gt(+(process.env.W3||3.5));
await view(Y,-.16);await S(300);await shot(O+'_d');console.log('倒れた',await st());
for(let i=0;i<+(process.env.C||0);i++){await ev(i=>{const v=__vr,e=L3[i],p=e.cq?e.cp:e.pos,P=v.P,a=P.yaw+2.4*i;let x=p.x-Math.sin(a)*13,z=p.z-Math.cos(a)*13;P.pos.set(x,v.groundY_(x,z),z);P.vel.set(0,0,0);P.yaw=a;P.pitch=-.2;for(const h of document.querySelectorAll('#hud,#touch'))h.style.opacity=.15;},i);await gt(.1);await S(900);await shot(O+'_n'+i);} // C=数：倒れた体を近くから
