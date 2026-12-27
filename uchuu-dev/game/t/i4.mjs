import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,btn,shot,p,errs}=X;
// 右手の実際の位置（握り）が、頭から見て dx,dy,dz になるように置く
const hold=async(dx,dy,dz,lx,ly,lz,two)=>{for(let i=0;i<3;i++){await ev(([dx,dy,dz,lx,ly,lz,two])=>{const h=dev.position,v=__vr.VR;const f=(c,o,x,y,z)=>{const q=o.position,k=dev.controllers[c].position;dev.controllers[c].position.set(k.x+(v.hx+x-q.x),k.y+(v.hy+y-q.y),k.z+(v.hz+z-q.z));dev.controllers[c].quaternion.set(0,0,0,1);};f('right',v.R,dx,dy,dz);f('left',v.L,lx,ly,lz);dev.controllers.left.updateButtonValue('squeeze',two?1:0);},[dx,dy,dz,lx,ly,lz,two]);await S(900);}};
await S(3000);await ev(()=>{__vr.save.loadout=['LS0','HR0'];});await clk('EASY');await clk('mis1');await clk('出撃');await waitPlay();await ev(()=>{__vr.VR.helpT=0;});await S(3000);
await hold(.0315,-.158,-.20,.0315,-.12,-.52,0);await shot('j0');console.log('scope',await ev(()=>[__vr.VSC.on,__vr.VR.R.position.toArray().map(x=>x.toFixed(3)),__vr.VR.hy.toFixed(3)].join()));
await btn('right','b-button',250);await S(2500);await hold(.0315,-.153,-.26,.0315,-.11,-.56,0);await shot('j1');
await hold(.0315,-.153,-.26,.0315,-.11,-.56,1);await shot('j2');
console.log(errs);
