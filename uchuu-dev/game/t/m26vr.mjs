// 作戦26「山の灯り」を VR で。場面ごとに撮りながら進めて、途中で計算式が作られないか（作られると、その瞬間に止まる）と、描く量を見る。「計算式の合計」が 0 なら通過
//   W=480 H=320 node test2.mjs ./m26vr.mjs        P=wake,heli で場面を選ぶ。絵は SH の場所（決めなければ /tmp/sh/）へ
import {J,vready,vinit,vstep,vdraw,vshot} from './vlib.mjs';const {ev,errs}=X,PS=(process.env.P||'start,herd,wake,roar,retreat,near,lz,heli,ride').split(',');
await ev(()=>{const g=__vr.renderer.getContext(),L=window.LG={p:0,t:0,w:[],d:0,k:0,on:0};const w=(n,f)=>{const o=g[n];g[n]=function(...a){f(a);return o.apply(this,a);};};
 w('linkProgram',()=>L.p++);const tex=(a,s)=>{const i=a[a.length-1],W=a.length>7?a[s?4:3]:i&&i.width||0,H=a.length>7?a[s?5:4]:i&&i.height||0;L.t+=W*H*4;if(W*H>250000)L.w.push(W+'x'+H);};w('texImage2D',a=>tex(a,0));w('texSubImage2D',a=>tex(a,1));
 for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const o=g[k],E=k.startsWith('drawE');g[k]=function(...a){if(L.on){L.d++;L.k+=(a[0]===4?(E?a[1]:a[2])/3:0)*(k==='drawElementsInstanced'?a[4]:k==='drawArraysInstanced'?a[3]:1);}return o.apply(this,a);};}
 // 増えた計算式を使っている物の名前
 window.PG=null;window.WHO=()=>{const v=__vr,R=v.renderer,nw=PG?R.info.programs.filter(q=>!PG.has(q)):[],out=[];PG=new Set(R.info.programs);if(nw.length)v.scene.traverse(x=>{for(const m of [].concat(x.material||[],x.customDepthMaterial||[])){const q=R.properties.get(m);if(nw.some(p=>q.currentProgram===p||q.programs&&[...q.programs.values()].includes(p)))out.push(m.type+' '+x.type+' '+(x.name||'')+' ['+Object.keys(x.geometry.attributes)+'] 親 '+(x.parent&&(x.parent.name||x.parent.type)));}});return nw.map(p=>p.name).join()+' '+out.slice(0,6).join(' ／ ');};});
await ev(()=>{__vr.VRstart(25);});console.log('用意',await vready(),'秒',await J("JSON.stringify([M26.ld,!!HLI.g,M26.o&&M26.o.g.visible])"));await J('(()=>{VRS.help=false;P.maxhp=P.hp=1e6;P.invuln=1e9;return 1;})()');await vinit();
let sum=0,bad=0;const N=async t=>{const r=await ev(()=>{const L=LG,r=[L.p,+(L.t/1e6).toFixed(1),L.w.slice(0,6).join()];L.p=L.t=0;L.w=[];r.push(WHO());return r;});sum+=r[0];console.log(t,'計算式',r[0],'絵',r[1]+'MB',r[2],r[0]?r[3]:'');};
const q=async n=>{await ev(()=>{LG.d=LG.k=0;LG.on=1;});await vshot('m26v_'+n);const r=await ev(()=>{LG.on=0;return [LG.d/2|0,LG.k/2000|0];}),e=await J('frame.err?String(frame.err.stack).slice(0,500):0');if(e){bad++;console.log('× 止まった',e);}await N(n+' 描画 '+r[0]+' 三角形 '+r[1]+'k 段階 '+await J('M26.ph+" "+M26.t.toFixed(1)'));};
// 頭を、場所（x,y,z）へ向ける
const face=async(x,y,z)=>{const a=await J(`(()=>{const dx=${x}-P.pos.x,dz=${z}-P.pos.z;VR.yaw=Math.atan2(dx,dz)+Math.PI;return Math.atan2(${y}-P.pos.y-1.5,Math.hypot(dx,dz));})()`);await ev(a=>{dev.quaternion.set(Math.sin(a/2),0,0,Math.cos(a/2));},a);};
const nu=(f,y)=>J(`JSON.stringify([M26.o.pos.x+Math.sin(M26.o.yaw)*${f},${y},M26.o.pos.z+Math.cos(M26.o.yaw)*${f}])`).then(JSON.parse),kill=()=>J('(()=>{enemies=enemies.filter(e=>!e.dead&&e.flee);return 1;})()'),at=(x,z)=>J(`(()=>{P.pos.set(${x},groundY(${x},${z}),${z});P.vel.set(0,0,0);return 1;})()`),till=async(s,n=60)=>{for(let i=0;i<n&&!await J(s);i++)await vstep(60);};
await vdraw(2);await N('*出撃まで');sum=0;
const T={start:async()=>{await face(46,40,-232);await vstep(20);await q('start');},
 herd:async()=>{await at(-10,-60);await J('(()=>{m26Go(1);return 1;})()');await vstep(420);await face(20,10,-200);await q('herd');},
 wake:async()=>{await at(-12,-93);await J('(()=>{enemies=[];M26.k=9;M26.say=1;m26Go(2);return 1;})()');for(const s of [5.2,8.2,10.4,14.7]){await vstep((s-await J('M26.t'))*60);await face(60,38,-215);await q('wake'+s);}},
 roar:async()=>{await till('M26.t>19.5||M26.ph>2');await face(...await nu(60,80));await q('roar');},
 retreat:async()=>{await till('M26.ph>2');await at(20,-10);await vstep(360);await kill();await face(...await nu(50,70));await q('retreat');},
 near:async()=>{const f=JSON.parse(await J('JSON.stringify((()=>{const f=M26.o.F.filter(f=>f.f&&!f.sw)[0]||M26.o.F[1];return [f.w.x,f.w.z];})())'));await at(f[0]+17,f[1]+24);await face(f[0],14,f[1]);await vstep(4);await q('near');},
 lz:async()=>{await at(190,190);await J('(()=>{enemies=[];if(M26.ph<3){m26Go(3);m26Pose({});}nuPlace(M26.o,66,56,.7,0);M26.wp=3;M26.k=99;return 1;})()');await vstep(120);await kill();await face(...await nu(50,70));await q('lz');},
 heli:async()=>{await till('M26.heli&&M26.heli.t>9');await kill();await face(205,18,214);await q('heli9');await till('M26.heli.st>1',30);await kill();await face(205,3,207.5);await q('heli18');},
 ride:async()=>{await J('(()=>{const H=M26.heli;P.pos.set(H.x+Math.cos(H.yaw)*4,H.y,H.z-Math.sin(H.yaw)*4);return 1;})()');await vstep(30);await q('ride0');for(const s of [13,26,42]){await till('M26.heli.t>'+s);await q('ride'+s);}}};
for(const s of PS)await T[s]();
const er=[...new Set(errs)].filter(e=>!e.includes('ERR_FAILED'));console.log('計算式の合計',sum,bad||er.length?'× '+er.slice(0,3).join('\n'):sum?'×':'○');
