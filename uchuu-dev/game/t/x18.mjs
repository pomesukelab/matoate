// VR：戦車のそばの爆発と大破で、新しい計算式が作られないか
import {waitPlay} from './lib.mjs';const {ev,S,btn}=X;await ev(m=>{__vr.VRstart(m);},1);await waitPlay();for(let i=0;i<40;i++){if(await ev(()=>__vr.VTanks.size)>=4)break;await S(1000);}
await ev(()=>{const v=__vr;v.VRS.help=false;v.P.maxhp=v.P.hp=1e6;v.P.invuln=1e9;const t=window.LV=v.VEH.list[0];v.P.pos.set(t.pos.x+4,t.pos.y,t.pos.z-6);v.VR.yaw=Math.PI+t.yaw;});await S(4000);let K=new Set(await ev(()=>__vr.renderer.info.programs.map(p=>p.cacheKey)));
const N=async t=>{const r=await ev(()=>__vr.renderer.info.programs.map(p=>[p.cacheKey,p.name]));const n=r.filter(x=>!K.has(x[0]));for(const x of r)K.add(x[0]);console.log(t,'計',r.length,'新規',n.length,n.map(x=>x[1]+':'+x[0].slice(0,160).replace(/\s+/g,' ')).join(' ／ '));};
for(let i=0;i<3;i++){await ev(i=>__vr.explodeAt(LV.pos.x+3-i*2,1,LV.pos.z+4),i);await S(2500);await N('爆発 '+i);}await ev(()=>__vr.hurtVeh_(LV,1e6));await S(2500);await N('大破');
