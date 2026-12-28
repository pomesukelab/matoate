// 部屋を作る側のスマホの重さ：一人のときと、相方がいるときで、1 コマの計算の時間を比べる。HOST=ph DRAW=none node coop.mjs ./cowt.mjs（ML=作戦、NE=敵の数、N=くり返し）
// 描く命令は空なので、JavaScript の時間だけ。一人の間も、相方の側では同じ作戦を一人で動かしておく（同じ機械で動かすので、片方が休むと、もう片方が速く出てしまう）。相方は、同じ場面のまま 入る・抜ける をくり返す
import {wait,pl} from './go.mjs';const {A,B,S,st}=C,NE=+(process.env.NE||40),N=+(process.env.N||4),R={一人:[],二人:[],相方:[]};
await A.evaluate(()=>{__vr.hostRoom();});await wait(()=>A.evaluate(()=>!!__vr.NET.room));const code=await A.evaluate(()=>__vr.NET.code);await A.evaluate(m=>__vr.VRstart(m),+(process.env.ML||1));await wait(async()=>(await st(A)).s==='playing',60000);
await A.evaluate(NE=>{const v=__vr;v.P.invuln=1e9;v.G.pending=[{type:'ant',n:1,t:1e9}];for(const e of v.enemies)if(!e.dead)v.hurtEnemy(e,1e6,{x:0,y:0,z:1,normalize(){return this;},lengthSq:()=>1},1);
 window.NEK=setInterval(()=>{const P=v.P;P.hp=P.maxhp;v.G.waveT=0;const L=v.enemies.filter(e=>!e.dead);for(let i=L.length;i<NE;i++){const T=['ant','ant','spider','acid','wasp','beetle','ant','drone'],a=i*2.4,D=25+(i*7.3)%45,e=v.spawnEnemy(T[i%8],P.pos.x+Math.sin(a)*D,P.pos.z+Math.cos(a)*D);e.aggro=true;e.hp=e.maxhp=1e7;}},500);},NE);
const rec=(p,ms)=>p.evaluate(async ms=>{const o=window.requestAnimationFrame,L=[];window.requestAnimationFrame=f=>o.call(window,t=>{const a=performance.now();f(t);L.push(performance.now()-a);});await new Promise(r=>setTimeout(r,ms));window.requestAnimationFrame=o;return L.slice(3);},ms);
await S(4000);await B.evaluate(c=>{__vr.NET.nick='ポメ';__vr.joinRoom(c);},code);await wait(pl,60000);await B.evaluate(()=>{__vr.P.invuln=1e9;});
for(let k=0;k<N;k++){await S(2500);R.二人.push(...await rec(A,6000));R.相方.push(...await rec(B,4000));await B.evaluate(()=>__vr.toTitle());await wait(async()=>!(await st(A)).on,9000);await B.evaluate(m=>__vr.startGame(m,true),+(process.env.ML||1));await S(3500);R.一人.push(...await rec(A,6000));await B.evaluate(()=>__vr.toTitle());await S(500);await B.tap('#coopWant');await wait(pl,60000);await B.evaluate(()=>{__vr.P.invuln=1e9;});}
const q=(L,f)=>{const s=L.slice().sort((a,b)=>a-b);return s[Math.min(s.length-1,s.length*f|0)].toFixed(2);};for(const k in R)console.log(k,'コマ',R[k].length,'まん中',q(R[k],.5)+'ms','平均',(R[k].reduce((a,b)=>a+b,0)/R[k].length).toFixed(2),'重い方から5%',q(R[k],.95));
console.log('敵',(await st(A)).al,(await st(B)).al);
// 通信の量（部屋を作る側。スマホの回線で遊ぶときの目安）
const by=()=>A.evaluate(async()=>{let u=0,d=0;for(const c of window.PCS||[]){if(c.connectionState!=='connected')continue;(await c.getStats()).forEach(q=>{if(q.type==='transport'){u+=q.bytesSent;d+=q.bytesReceived;}});}return [u,d];});
const x=await by();await S(10000);const y=await by();console.log('1 秒に送る量',((y[0]-x[0])/10240).toFixed(1)+'KB','受ける量',((y[1]-x[1])/10240).toFixed(1)+'KB','1 時間で',Math.round((y[0]-x[0]+y[1]-x[1])/10*3600/1048576)+'MB');
