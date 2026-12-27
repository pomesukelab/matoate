// 勝った後の「次の作戦へ」、負けた後の「もう一度」「作戦室へ」の流れ
import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,shot,p,errs}=X;
const until=async(f,ms=60000)=>{const t=Date.now();while(Date.now()-t<ms){if(await ev(f))return true;await S(400);}return false;};
await clk('出撃');await waitPlay();await S(1500);await ev(()=>{for(const e of __vr.enemies)e.pos.x+=400;__vr.P.maxhp=__vr.P.hp=1e6;});
await ev(()=>__vr.endGame(true));console.log('結果',await until(()=>__vr.UI.view==='result'));await S(800);await shot('n0');await clk('次の作戦へ');await S(3000);await waitPlay();await S(1500);console.log('次',await ev(()=>[__vr.stage,__vr.MAPTYPE,__vr.G.state]),(await st()).tris);await shot('n1');
await ev(()=>{__vr.P.hp=1;__vr.hurtPlayer(9999);});console.log('負け',await until(()=>__vr.UI.view==='result'));await S(500);console.log(await ev(()=>[__vr.G.state,__vr.UI.hits.map(h=>h.s).join()]));await clk('もう一度');await S(3000);await waitPlay();await S(1000);console.log('もう一度',await ev(()=>[__vr.stage,__vr.G.state]));
await ev(()=>{__vr.P.hp=1;__vr.hurtPlayer(9999);});await until(()=>__vr.UI.view==='result');await S(500);await clk('作戦室へ');await S(2500);console.log('作戦室',await ev(()=>[__vr.VR.lobby,__vr.UI.view]));await clk('mis3');await clk('出撃');await waitPlay();await S(1500);console.log('4 番',await ev(()=>[__vr.stage,__vr.G.state]));await shot('n2');
