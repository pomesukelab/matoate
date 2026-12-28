// 悪い回線（LAT="60 25 1" net.sh up full）で、相方と敵がなめらかに動いて見えるか。二人が走り回り、敵が追いかける場面で、合図の届く間隔と、画面の中の動きの止まり・飛びを測る。SEC=測る秒数、ML=作戦
import {wait,pl} from '../go.mjs';const {A,B,S,st}=C,SEC=+(process.env.SEC||24);
for(const p of [A,B]){await p.tap('#coBtn');if(process.env.ON==='ab'){await p.context().grantPermissions(['microphone'],{origin:'https://game.test'});await p.tap('#coopVpn');await S(1200);}}
await A.tap('#coopHost');for(let i=0;i<60&&!await A.evaluate(()=>!!__vr.NET.room);i++)await S(250);const code=await A.evaluate(()=>__vr.NET.code);
await B.evaluate(c=>{document.querySelector('#coopCode').value=c;},code);await B.tap('#coopJoin');console.log('つなぐ',await wait(async()=>(await st(A)).mate&&(await st(B)).mate,30000));
await A.evaluate(m=>__vr.VRstart(m),+(process.env.ML||0));console.log('出撃',await wait(pl,60000));
// 二人とも、行ったり来たり走り続ける。敵は 30 体
await A.evaluate(()=>{const v=__vr;v.G.pending=[{type:'ant',n:1,t:1e9}];window.K1=setInterval(()=>{const P=v.P,L=v.enemies.filter(e=>!e.dead);P.invuln=1e9;P.hp=P.maxhp;for(let i=L.length;i<30;i++){const a=i*2.4,D=30+(i*7)%40,e=v.spawnEnemy(['ant','spider','ant','beetle'][i%4],P.pos.x+Math.sin(a)*D,P.pos.z+Math.cos(a)*D);e.aggro=true;}},700);});
for(const p of [A,B])await p.evaluate(()=>{const v=__vr;let k=0;v.P.invuln=1e9;window.K2=setInterval(()=>{k++;v.joy.vx=Math.sin(k/14)*.6;v.joy.vy=k%60<30?1:-1;v.P.invuln=1e9;v.P.hp=v.P.maxhp;},100);});
await S(3000);
const rec=(p,sec)=>p.evaluate(async sec=>{const v=__vr,F=[],O=[],t0=performance.now();let lt=null,last=0;const E=new Map();const G=[],EG=[];await new Promise(ok=>{const f=()=>{const n=performance.now(),r=v.RP_();if(r){const k=r.tp.x+','+r.tp.z+','+r.yaw;if(k!==lt){if(last)G.push(n-last);last=n;lt=k;}F.push([n,r.pos.x,r.pos.z]);O.push([n,v.P.pos.x,v.P.pos.z]);}
  for(const e of v.enemies){if(e.dead||!e.seen)continue;const q=E.get(e);if(q!==e.seen){if(q)EG.push(e.seen-q);E.set(e,e.seen);}}if(n-t0<sec*1000)requestAnimationFrame(f);else ok();};f();});
 // 画面の中の速さ：0.1 秒ごとに区切り、走っているはずなのに止まった区切りと、急に飛んだ区切りを数える
 const sp=F=>{const V=[];let i0=0;for(let i=1;i<F.length;i++)if(F[i][0]-F[i0][0]>=100){V.push(Math.hypot(F[i][1]-F[i0][1],F[i][2]-F[i0][2])/((F[i][0]-F[i0][0])/1000));i0=i;}return V;},V=sp(F),W=sp(O),mw=W.slice().sort((a,b)=>a-b)[W.length>>1]||1;const m=V.slice().sort((a,b)=>a-b)[V.length>>1]||1;
 const q=(L,f)=>{const s=L.slice().sort((a,b)=>a-b);return Math.round(s[Math.min(s.length-1,s.length*f|0)]||0);};
 return {コマ:Math.round(F.length/sec),合図の間隔:[q(G,.5),q(G,.95),q(G,.99),q(G,1)],長い途切れ:G.filter(x=>x>250).length,敵の間隔:[q(EG,.5),q(EG,.95),q(EG,.99),q(EG,1)],速さ:+m.toFixed(1),止まり:(V.filter(x=>x<m*.35).length/V.length*100).toFixed(1)+'%',飛び:(V.filter(x=>x>m*1.8).length/V.length*100).toFixed(1)+'%',自分の本当の動きの止まり:(W.filter(x=>x<mw*.35).length/W.length*100).toFixed(1)+'%'};},sec);
const [a,b]=await Promise.all([rec(A,SEC),rec(B,SEC)]);console.log('部屋を作った側の画面',JSON.stringify(a));console.log('参加した側の画面　　',JSON.stringify(b));
const info=p=>p.evaluate(async()=>{let r='-';for(const c of (window.PCS||[])){if(c.connectionState!=='connected')continue;const s=await c.getStats();s.forEach(q=>{if(q.type==='candidate-pair'&&q.nominated&&q.state==='succeeded')r='往復 '+Math.round(q.currentRoundTripTime*1000)+'ms';});let D=[];s.forEach(q=>{if(q.type==='data-channel')D.push(`${q.label.slice(0,6)} 送${q.messagesSent} 受${q.messagesReceived}`);});r+=' '+D.join(' ／ ');}return r;});console.log('線 A',await info(A));console.log('線 B',await info(B));
