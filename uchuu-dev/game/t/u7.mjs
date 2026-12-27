import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,btn,shot,p,errs}=X;
await point('出撃');await waitPlay();await S(1500);
await ev(()=>{const v=__vr;for(const [t,r,a] of [['ant',34,-.3],['spider',40,.25]]){const y=v.P.yaw-a,e=v.spawnEnemy(t,v.P.pos.x+Math.sin(y)*r,v.P.pos.z+Math.cos(y)*r);e.aggro=true;}});await S(1200);await shot('y0');
await ev(()=>dev.updateVisibilityState?dev.updateVisibilityState('visible-blurred'):0);await S(900);console.log('blurred',await ev(()=>[__vr.G.state,__vr.UI.view]));await ev(()=>dev.updateVisibilityState?dev.updateVisibilityState('visible'):0);await S(900);
if((await st()).s==='playing'){await btn('left','y-button',200);await S(700);}console.log('paused',await ev(()=>[__vr.G.state,__vr.UI.view]));await shot('y1');
await point('作戦を中止して作戦室へ');await S(1500);console.log('lobby',await ev(()=>[__vr.G.state,__vr.VR.lobby,__vr.UI.view]));
await point('VRを終わる');await S(3500);console.log('exit',await ev(()=>[__vr.VR.on,__vr.G.state]));
await ev(()=>document.getElementById('goBtn').click());await S(6000);await l('normal');await shot('y2');await ev(()=>document.getElementById('quitBtn').click());await S(2500);
await ev(()=>document.getElementById('vrBtn').click());await S(6000);console.log('again',await ev(()=>[__vr.VR.on,__vr.VR.lobby,__vr.UI.view]));await point('出撃');await waitPlay();await S(1500);await l('play again');await shot('y3');
