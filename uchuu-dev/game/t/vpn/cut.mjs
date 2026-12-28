// 作戦の途中で VPN の線が切れたとき、もどれば作戦が続くか（ON=ab vpn/run.sh full cut）。CUT=5,15,25 で切る秒数。NSX＝線を切る場所（rt の vpn）
import {execSync} from 'child_process';import {wait,pl,calm} from '../go.mjs';const {A,B,S,st}=C;let ng=0;const ok=(n,v,x='')=>{if(!v)ng++;console.log(v?'OK':'NG',n,x);};
for(const p of [A,B]){await p.tap('#coBtn');if(process.env.ON==='ab'){await p.context().grantPermissions(['microphone'],{origin:'https://game.test'});await p.tap('#coopVpn');await S(1200);}}
await A.tap('#coopHost');for(let i=0;i<60&&!await A.evaluate(()=>!!__vr.NET.room);i++)await S(250);const code=await A.evaluate(()=>__vr.NET.code);
await B.evaluate(c=>{document.querySelector('#coopCode').value=c;},code);await B.tap('#coopJoin');console.log('つなぐ',await wait(async()=>(await st(A)).mate&&(await st(B)).mate,30000));
await A.evaluate(()=>__vr.VRstart(1));console.log('出撃',await wait(pl,60000));await calm();for(const p of [A,B])await p.evaluate(()=>{__vr.P.invuln=1e9;});await S(1500);
const link=v=>execSync(`ip netns exec rt ip link set vpn ${v}`);
// 相方の位置が最後に新しくなった時刻を、それぞれの画面で記録する
for(const p of [A,B])await p.evaluate(()=>{window.LG=[];let last=-1;const v=__vr;window.LT=setInterval(()=>{const r=v.RP_(),q=(r?1:0)+(v.NET.on?2:0)+(v.G.state==='playing'?4:0),fresh=r&&performance.now()-r.seenAt<400?8:0,k=q|fresh;if(k!==last){last=k;LG.push([Date.now(),k]);}v.P.pos.x+=.01;},50);});
for(const sec of (process.env.CUT||'5,15,25').split(',').map(Number)){
  const t0=Date.now();link('down');await S(sec*1000);link('up');const t1=Date.now();
  const w=await wait(async()=>{const f=p=>p.evaluate(()=>{const v=__vr,r=v.RP_();return !!r&&v.NET.on&&performance.now()-r.seenAt<400;});return await f(A)&&await f(B);},45000);
  const g=async p=>(await p.evaluate(()=>LG.splice(0))).map(([t,k])=>`${((t-t0)/1000).toFixed(1)}秒:${k&8?'動く':'止まる'}${k&2?'':'・一人'}${k&4?'':'・作戦の外'}`).join(' ');
  ok(`${sec} 秒切れる`,!/切れ/.test(w)&&(await st(A)).s==='playing'&&(await st(B)).s==='playing',`もどってから ${w} でまた動く`);console.log('   作った側',await g(A));console.log('   参加した側',await g(B),await B.evaluate(()=>__vr.NET.msg));await S(4000);}
console.log(ng?`NG ${ng} 件`:'全部 OK');
