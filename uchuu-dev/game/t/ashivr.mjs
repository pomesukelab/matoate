// VR：足音と車両の音（part_ashi.js）。歩いた数だけ鳴るか、4 台とも乗る・走る・降りるで鳴って消えるか、向きの計算（HRTF）が 3 つまでにまとまっているか。最後が「全部 OK」なら通過
//   NODRAW=1 SEED=7 W=480 H=320 node test2.mjs ./ashivr.mjs（約 1 分半。K=tank,scout　ML=0 で地図）
import {waitPlay} from './lib.mjs';const {ev,S,errs}=X,E=process.env,J=s=>ev(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);let ng=0;const ok=(n,b,m='')=>{if(!b)ng++;console.log(b?'OK':'NG',n,m);};
await ev(m=>{__vr.VRstart(m);},+(E.ML||1));await waitPlay();
await J(`(()=>{VRS.help=false;P.maxhp=P.hp=1e6;P.invuln=1e9;npcShoot=()=>{};window.PL=[];const o=vaPlay;vaPlay=function(n,p,q){PL.push([n,q&&q.gain]);return o(n,p,q);};window.HOLD=setInterval(()=>{for(const n of npcs){n.pos.set(0,-60,0);n.alive=false;}G.pending=[{type:'ant',n:1,t:99999}];for(const e of enemies)if(!e.dead){e.dead=true;e.deathT=0;}},30);return 1;})()`);
for(let i=0;i<60;i++){await S(700);if(await J('VTanks.size===4&&AS.raw&&!AS.n&&!!AS.v.fa'))break;}await J("(()=>{for(const t in ASG)asNeed(t);return 1;})()");for(let i=0;i<40&&await J('AS.n');i++)await S(300);
ok('音を読みほどく',await J('Object.keys(AS.h).every(k=>SFX.buf["s_"+k]||SFX.buf["a_s"+k])'),await J('Object.keys(AS.h).length')+' 個　戦車たち '+await J('VTanks.size'));
// 歩く
await J("(()=>{P.pos.set(RW/2-2,floorAt(RW/2-2,BS+4),BS+4);P.vel.set(0,0,0);PL.length=0;window.W0=P.walk;return 1;})()");await ev(()=>dev.controllers.left.updateAxes('thumbstick',0,-1));for(let i=0;i<60&&await J('(P.walk-W0)*.2387')<8;i++)await S(300);await ev(()=>dev.controllers.left.updateAxes('thumbstick',0,0));await S(700);
const w=JSON.parse(await J('JSON.stringify([+((P.walk-W0)*.2387).toFixed(1),PL.filter(q=>/^s_f[asgmwr]\\d/.test(q[0])).length,[...new Set(PL.map(q=>q[0].replace(/\\d+$/,"")))]])'));ok('歩いた数だけ鳴る',w[1]>=5&&Math.abs(w[1]-w[0])<=1.6,`${w[1]} 歩（計算では ${w[0]}）${w[2].join(' ')}`);
// 車両
const LP=()=>J("[...ALO.keys()].filter(k=>/^[ab][egtsc]/.test(k)).sort().join(' ')"),PN=()=>J('new Set([...ALO.values()].map(q=>q.p).filter(p=>p&&p.panningModel==="HRTF")).size');
for(const k of (E.K||'tank,scout,apc,mlrs').split(',')){
 await J(`(()=>{const v=window.LV=VEH.list.find(q=>q.kind==='${k}');VEH.list.forEach((o,j)=>{if(o!==v)o.pos.set(-60+j*12,0,-120);});v.pos.set(RW/2,floorAt(RW/2,BS+14),BS+14);v.yaw=v.turYaw=0;v.spd=0;v.maxhp=v.hp=1e6;P.pos.set(v.pos.x+vkD(v).hw+1,v.pos.y,v.pos.z);P.vel.set(0,0,0);return 1;})()`);
 for(let i=0;i<6&&!await J('!!VEH.cur');i++){await S(500);await J('(()=>{if(!VEH.cur)vehToggle();return 1;})()');}await S(1200);const a=await LP();await ev(()=>dev.controllers.left.updateAxes('thumbstick',.25,-1));let b='',n=0;for(let i=0;i<30;i++){await S(300);b=await LP();n=Math.max(n,await PN());if(await J('LV.spd')>4)break;}const sp=await J('+LV.spd.toFixed(1)');await ev(()=>dev.controllers.left.updateAxes('thumbstick',0,0));
 ok(k+' 乗る・走る',/ae0/.test(a)&&/ae[12]/.test(b)&&(k==='tank'?/at\d/.test(b):/aty/.test(b)),`止まって「${a}」→ ${sp}m/s「${b}」`);ok(k+' 向きの計算',n>0&&n<=3,n+' 個');
 await J('(()=>{LV.spd=0;vehToggle();return 1;})()');await S(900);const c=await LP();ok(k+' 降りると消える',c==='',`「${c}」`);}
ok('動作のエラーなし',!(await J('frame.err?1:0')),await J('frame.err?String(frame.err.stack).slice(0,300):""'));console.log(ng?`NG ${ng} 件`:'全部 OK','エラー',errs.filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
