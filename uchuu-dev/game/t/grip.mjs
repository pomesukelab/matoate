// 機銃を握る手を、いろいろな角度から近くで見る（頭だけ動かす）
import {l,waitPlay} from './lib.mjs';const {ev,S,st,btn,shot,errs}=X;
await ev(m=>{__vr.VRstart(m);},1);await waitPlay();
await ev(()=>{const v=__vr,t=v.VEH.list[0];v.VRS.help=false;for(const e of v.enemies)e.pos.x+=600;v.P.maxhp=v.P.hp=1e6;v.P.pos.set(t.pos.x-4,t.pos.y,t.pos.z);});await S(1200);await btn('left','x-button',300);await S(1200);await btn('right','b-button',300);
await ev(()=>{const D=dev.position;window.D0={x:D.x,y:D.y,z:D.z};for(const [c,s] of [['right',1],['left',-1]]){dev.controllers[c].position.set(D.x+.16*s,D.y-.40,D.z-.30);dev.controllers[c].quaternion.set(0,0,0,1);}});await S(2500);
// 握りの場所（rig の中）を調べて、そこを見る
const G=await ev(()=>{const v=__vr,T=v.VTanks.get(v.VEH.cur),V=v.P.pos.constructor,inv=v.VR.rig.matrixWorld.clone().invert(),o=[];for(const s of [-1,1]){const p=new V(s*.096,.445-.42,.300-.63).applyMatrix4(T.mgP.matrixWorld).applyMatrix4(inv);o.push(p.toArray());}return o;});console.log('握り',JSON.stringify(G.map(a=>a.map(x=>+x.toFixed(3)))));
const c=[(G[0][0]+G[1][0])/2,(G[0][1]+G[1][1])/2,(G[0][2]+G[1][2])/2];
const view=async(n,dx,dy,dz,k)=>{await ev(([c,d])=>{const v=__vr,V=v.P.pos.constructor,M=v.VR.rig.matrixWorld.constructor,Q=v.VR.hq.constructor;const e=new V(c[0]+d[0],c[1]+d[1],c[2]+d[2]),t=new V(...c),m=new M().lookAt(e,t,new V(0,1,0)),q=new Q().setFromRotationMatrix(m);dev.position.set(e.x,e.y,e.z);dev.quaternion.set(q.x,q.y,q.z,q.w);},[k||c,[dx,dy,dz]]);await S(1700);await shot(n);};
await ev(()=>{__vr.G.state='paused';__vr.UI.view=null;dev.fovy=.42;});
await view('g_l',-.40,.10,.06,G[0]);await view('g_b',-.05,.16,.40,G[0]);await view('g_t',-.02,.42,.06,G[0]);await view('g_f',-.16,.10,-.38,G[0]);await view('g_i',.38,.14,.10,G[0]);await view('g_r',.05,.16,.40,G[1]);
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
