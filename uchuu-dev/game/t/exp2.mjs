import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,btn,errs}=X;
await ev(m=>{__vr.VRstart(m);},+(process.env.ML||1));await waitPlay();await S(1500);
await ev(()=>{window.TR=[];const G=__vr.scene;const OP=Object.getPrototypeOf(Object.getPrototypeOf(G)).constructor===Object?Object.getPrototypeOf(G):Object.getPrototypeOf(Object.getPrototypeOf(G));let pr=G;while(pr&&!Object.prototype.hasOwnProperty.call(pr,'add'))pr=Object.getPrototypeOf(pr);const o=pr.add;pr.add=function(...a){for(const m of a)if(m&&m.isMesh)TR.push([m.geometry.attributes.position&&m.geometry.attributes.position.count,Object.keys(m.geometry.attributes).join(),new Error().stack.split('\n').slice(2,6).map(s=>s.trim().slice(0,70)).join(' <- ')].join(' | '));return o.apply(this,a);};
const P=__vr.P.pos,a=__vr.VR.yaw;__vr.P.hp=__vr.P.maxhp=1e6;__vr.explode(P.clone().set(P.x-Math.sin(a)*18,1,P.z-Math.cos(a)*18),6,500,'player');});await S(1500);
console.log(await ev(()=>TR.slice(0,12).join('\n')));
