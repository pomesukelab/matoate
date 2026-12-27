// 敵を NE 体並べて、見た目と描く量を見る
import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;
const m=+(process.env.M||1),NE=+(process.env.NE||100);await ev(m=>{__vr.VRstart(m);},m);await waitPlay();console.log(JSON.stringify(await ev(()=>__vr.VTM)));
await ev(NE=>{const v=__vr,P=v.P;P.hp=P.maxhp=1e6;for(const e of v.enemies)e.hp=.01;const T=['ant','ant','ant','spider','wasp','beetle','drone','robot'];for(let i=0;i<NE;i++){const a=v.P.yaw+(i%2?1:-1)*(.12+Math.random()*.5),d=(+(window.__d0||7))+Math.pow(i/NE,1.2)*75;const e=v.spawnEnemy(T[i%T.length],P.pos.x+Math.sin(a)*d,P.pos.z+Math.cos(a)*d);if(e)e.aggro=true;}},NE);
await S(2500);await l('敵');await shot('e0');console.log('細かさ別',await ev(()=>{const v=__vr,E=v.EN&&v.EN.ok?v.EN:v.VE,L=E.L,sh=E.S||E.sh;return JSON.stringify([L.map(q=>q.map(m=>m.geometry.index.count/3)),L.map(q=>q.map(m=>m.count)),sh.map(m=>m.count)]);}));await S(4000);await l('敵2');await shot('e1');
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,6).join('\n---\n').slice(0,5000));errs.length=0;
