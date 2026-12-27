// Quest の重さ：出撃地点で、車両の側と反対側（版ごとに同じ場面）
import {waitPlay} from './lib.mjs';const {ev,S}=X;await ev(m=>{__vr.VRstart(m);},+(process.env.ML||1));await waitPlay();await S(4000);
await ev(()=>{const v=__vr;v.VRS.help=false;for(const e of v.enemies)e.pos.x+=600;v.P.maxhp=v.P.hp=1e6;v.G.pending=[{type:'ant',n:1,t:99999}];});
for(const y of [0,1.57,3.14,4.71]){await ev(y=>{const v=__vr;v.VR.yaw=Math.PI+y;},y);await S(2500);console.log('向き',y,await ev(()=>new Promise(r=>{const a=[];let n=0;const f=()=>{const i=__vr.renderer.info.render;a.push([i.calls,i.triangles]);if(++n<5)setTimeout(f,300);else r('描画 '+Math.round(a.reduce((s,x)=>s+x[0],0)/5)+' 三角形 '+Math.round(a.reduce((s,x)=>s+x[1],0)/5000)+'k');};f();})));}
