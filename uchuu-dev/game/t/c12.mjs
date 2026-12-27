// 戦車に乗ったまま：途中参加、抜ける、切れる、作戦室へ戻る
import {go,calm,wait,pl} from './go.mjs';const {A,B,S,st}=C;const L=(k,o)=>console.log(k,typeof o==='string'?o:JSON.stringify(o));
const q=p=>p.evaluate(()=>{const v=__vr,t=v.VEH.list[0];return [v.coMe()+'/'+v.coMate(),!!v.VEH.cur,!!t.mg,t.pos.x.toFixed(1),t.pos.z.toFixed(1),v.G.state,v.NET.on,!!v.RP_(),v.VTanks.size].join(' ');});
const both=async k=>L(k,'Q '+await q(A)+'　ス '+await q(B));
const near=p=>p.evaluate(()=>{const v=__vr.VEH.list[0];__vr.P.pos.set(v.pos.x+3.4,v.pos.y,v.pos.z);__vr.P.vel.set(0,0,0);});
const drive=async(p,y)=>{if(p===A)await A.evaluate(y=>dev.controllers.left.updateAxes('thumbstick',0,y),y);else await B.evaluate(y=>{__vr.joy.vy=y;},y);};
// Quest だけで出撃 → 戦車で機銃 → スマホが途中参加 → 乗ると運転席
await A.evaluate(()=>{__vr.hostRoom();});await wait(()=>A.evaluate(()=>!!__vr.NET.room));const code=await A.evaluate(()=>__vr.NET.code);await A.evaluate(()=>__vr.VRstart(1));L('Quest だけ出撃',await wait(async()=>{const a=await st(A);return a.s==='playing'&&!a.load;},60000));await calm();await wait(()=>A.evaluate(()=>__vr.VTanks.size>0));
await near(A);await S(400);await A.evaluate(()=>__vr.vehToggle());await S(300);await A.evaluate(()=>__vr.tkSeat());await drive(A,-1);await S(2500);await drive(A,0);
await B.evaluate(c=>{__vr.NET.nick='ポメ';__vr.joinRoom(c);},code);L('途中参加',await wait(pl,60000));await wait(()=>B.evaluate(()=>__vr.VTanks.size>0),20000);await S(1500);await both('入った直後');await near(B);await S(600);await B.evaluate(()=>__vr.vehToggle());await S(800);await both('スマホが乗る（運転のはず）');
await drive(B,-1);await S(2500);await both('スマホが運転');
// 走っている途中でスマホが作戦室へ
await B.evaluate(()=>__vr.toTitle());await S(1500);await both('スマホが抜ける');await drive(A,-1);await S(2000);await drive(A,0);await both('Quest が運転を続ける');
await B.tap('#coopWant');L('途中から参加',await wait(pl,60000));await S(1500);await near(B);await S(600);await B.evaluate(()=>__vr.vehToggle());await S(800);await both('もう一度乗る');
// ページを読み直す
await B.reload();for(let i=0;i<60;i++){await S(1000);if(await B.evaluate(()=>!!window.__vr&&document.body.classList.contains('ready')).catch(()=>false))break;}await S(800);L('読み直し中の Quest',await q(A));await B.evaluate(c=>{__vr.joinRoom(c);},code);L('入り直し',await wait(pl,60000));await S(2500);await both('入り直した直後');await near(B);await S(600);await B.evaluate(()=>__vr.vehToggle());await S(800);await both('また乗る');
// 作戦室へ → 次の出撃
await A.evaluate(()=>__vr.lobby_());await S(1200);L('作戦室',JSON.stringify([await A.evaluate(()=>[__vr.CO.h,__vr.CO.g,!!__vr.VEH.cur]),await B.evaluate(()=>[__vr.CO.h,__vr.CO.g,!!__vr.VEH.cur,__vr.VTanks.size,__vr.G.state])]));await A.evaluate(()=>__vr.VRstart(9));L('次の出撃',await wait(pl,60000));await S(1500);await both('森');
// 部屋を出て、スマホ 1 人で遊ぶ
await B.evaluate(()=>__vr.toTitle());await S(500);await B.tap('#coopLeave');await S(800);await B.evaluate(()=>{document.querySelector('#title').hidden=true;__vr.startGame(1);});await S(2500);L('スマホ 1 人',await B.evaluate(()=>JSON.stringify([__vr.NET.on,__vr.NET.role,__vr.VTanks.size,__vr.VEH.list[0].g.root.visible,__vr.VST.list.length,document.querySelector('#bSwap').textContent,!!__vr.RP_()])));L('Quest 側',await A.evaluate(()=>JSON.stringify([__vr.NET.on,__vr.NET.role,!!__vr.NET.matePeer,__vr.G.state])));
