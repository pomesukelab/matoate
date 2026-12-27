import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,btn,shot,p,errs}=X;
await S(3500);await clk('EASY');await clk('mis1');await clk('出撃');await waitPlay();await ev(()=>{__vr.VR.helpT=0;__vr.P.maxhp=__vr.P.hp=99999;window.__noSpawn=1;});
const ks=(process.env.KS||'HR,FC,HN,TD,PL,BW,BS,WH,SL,AS,LS,QS,HV,SP,ST,RP,GG,CS,HM,MX,GL,TH,IM,FL,LG').split(',');
for(const k of ks){await ev(k=>{const w=Object.assign({},__vr.WBYID[k+'0']);__vr.W.cur=0;__vr.W.st[0]=w;__vr.W.slots[0]=k+'0';__vr.W.ammo[0]=w.mag;__vr.W.reloadT[0]=0;},k);
 for(let i=0;i<40;i++){await S(150);if(await ev(k=>__vr.FPR.key===k&&!!__vr.FPR.cur,k))break;}
 await ev(()=>{dev.controllers.right.position.set(.10,.98,-.27);dev.controllers.left.position.set(.02,1.02,-.55);dev.controllers.right.quaternion.set(0,.03,0,1);dev.controllers.left.updateButtonValue('squeeze',1);});await S(900);await shot('k_'+k);}
console.log(errs);
