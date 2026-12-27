// 戦車の機銃：乗る → B で機銃へ → 狙う・撃つ・弾帯を替える・走りながら撃つ・主砲に戻る・降りる
import {l,waitPlay} from './lib.mjs';const {ev,S,st,btn,shot,errs}=X;const Q=process.env.Q;
await ev(m=>{__vr.VRstart(m);},+(process.env.ML||1));await waitPlay();
await ev(()=>{const v=__vr,t=v.VEH.list[0];v.VRS.help=false;for(const e of v.enemies)e.pos.x+=600;v.P.maxhp=v.P.hp=1e6;v.P.pos.set(t.pos.x-4,t.pos.y,t.pos.z);});await S(1200);await btn('left','x-button',300);await S(2500);
const look=(p,y)=>ev(([p,y])=>{const v=__vr,q=new v.VR.hq.constructor().setFromEuler(new v.VR.rig.rotation.constructor(p,y,0,'YXZ'));dev.quaternion.set(q.x,q.y,q.z,q.w);const c=dev.controllers.right;c.quaternion.set(q.x,q.y,q.z,q.w);const o=new v.P.pos.constructor(.16,-.42,-.30).applyQuaternion(new v.VR.hq.constructor().setFromEuler(new v.VR.rig.rotation.constructor(0,y,0,'YXZ')));c.position.set(o.x+dev.position.x,o.y+dev.position.y,o.z+dev.position.z);const o2=new v.P.pos.constructor(-.16,-.42,-.30).applyQuaternion(new v.VR.hq.constructor().setFromEuler(new v.VR.rig.rotation.constructor(0,y,0,'YXZ')));const d=dev.controllers.left;d.quaternion.set(q.x,q.y,q.z,q.w);d.position.set(o2.x+dev.position.x,o2.y+dev.position.y,o2.z+dev.position.z);},[p,y]);
const y0=await ev(()=>Math.PI+__vr.VEH.cur.yaw-__vr.VR.yaw);
const sv=()=>ev(()=>{const v=__vr.VEH.cur,T=v&&__vr.VTanks.get(v);return v?JSON.stringify({mg:!!v.mg,am:v.mgA,rl:+(v.mgR||0).toFixed(2),cn:v.ammo,yaw:+T.mg.y.toFixed(2),p:+T.mg.p.toFixed(2),tur:+(v.turYaw-v.yaw).toFixed(2),sp:+v.spd.toFixed(1),hd:+(__vr.VR.hd||0).toFixed(1),rd:+(__vr.VR.rd||0).toFixed(1),arm:[__vr.FPR.R&&__vr.FPR.R.g.visible,__vr.FPR.L&&__vr.FPR.L.g.visible]}):'降りている';});
await look(-.30,y0);await S(1500);await shot('mg0');console.log('主砲',await sv());
await btn('right','b-button',300);await S(3000);await shot('mg1');console.log('機銃',await sv());
if(!Q){await look(-.10,y0+.9);await S(2500);await shot('mg2');console.log('左を向く',await sv());await look(.35,y0-.8);await S(2500);await shot('mg3');console.log('右上',await sv());await look(-.35,y0+3.0);await S(2500);await shot('mg4');console.log('後ろ',await sv());}
// 敵を撃つ
await look(-.16,y0);await ev(()=>{const v=__vr,P=v.P.pos,a=v.VEH.cur.yaw;window.E1=v.spawnEnemy('ant',P.x+Math.sin(a)*16,P.z+Math.cos(a)*16);E1.yaw=a+Math.PI;window.H0=E1.hp;});await S(1200);console.log('敵の体力',await ev(()=>H0));
await btn('right','trigger',Q?2500:5000);await shot('mg5');console.log('撃ったあと',await sv(),'敵',await ev(()=>[E1.hp|0,E1.dead,__vr.G.kills]));
await ev(()=>{__vr.VEH.cur.mgA=1;});await btn('right','trigger',1200);console.log('弾切れ',await sv());for(let i=0;i<6;i++){await S(700);if(i===2)await shot('mg6');console.log('  交換',await sv());}
await ev(()=>dev.controllers.left.updateAxes('thumbstick',0,-1));await S(5000);console.log('走る',await sv());await ev(()=>dev.controllers.left.updateAxes('thumbstick',0,0));
await btn('right','b-button',300);await S(1500);console.log('主砲へ',await sv());await btn('left','x-button',300);await S(1500);console.log('降りる',await sv(),JSON.stringify(await st()));
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,4).join('\n---\n').slice(0,2500));
