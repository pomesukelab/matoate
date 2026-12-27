// 小銃の握り：右手（握り）と左手（支える）を近くから見る
import {l,waitPlay} from './lib.mjs';const {ev,S,st,btn,shot,errs}=X;
await ev(m=>{__vr.VRstart(m);},1);await waitPlay();await ev(()=>{const v=__vr;v.VRS.help=false;for(const e of v.enemies)e.pos.x+=600;const D=dev.position;window.D0=[D.x,D.y,D.z];dev.controllers.right.position.set(D.x+.12,D.y-.22,D.z-.26);dev.controllers.right.quaternion.set(0,0,0,1);dev.controllers.left.position.set(D.x+.05,D.y-.24,D.z-.50);dev.controllers.left.quaternion.set(0,0,0,1);dev.controllers.left.updateButtonValue('squeeze',1);});await S(3000);
await ev(()=>{__vr.G.state='paused';__vr.UI.view=null;dev.fovy=.42;});const D=await ev(()=>D0),R=[D[0]+.12,D[1]-.22,D[2]-.26],L=[D[0]+.05,D[1]-.24,D[2]-.50];
const view=async(n,dx,dy,dz,k)=>{await ev(([c,d])=>{const v=__vr,V=v.P.pos.constructor,M=v.VR.rig.matrixWorld.constructor,Q=v.VR.hq.constructor;const e=new V(c[0]+d[0],c[1]+d[1],c[2]+d[2]),t=new V(...c),m=new M().lookAt(e,t,new V(0,1,0)),q=new Q().setFromRotationMatrix(m);dev.position.set(e.x,e.y,e.z);dev.quaternion.set(q.x,q.y,q.z,q.w);},[k,[dx,dy,dz]]);await S(1700);await shot(n);};
await view('h_rl',-.45,.05,.12,R);await view('h_rr',.45,.08,.12,R);await view('h_rb',.03,.22,.42,R);await view('h_ll',-.45,.06,.05,L);await view('h_lr',.45,.0,-.05,L);await view('h_lb',-.10,.30,.40,L);
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
