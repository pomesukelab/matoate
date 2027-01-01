// 作戦29「灯りの下」を VR で。場面ごとに撮りながら進めて、途中で計算式が作られないか（作られると、その瞬間に止まる）と、描く量を見る。「計算式の合計」が 0 なら通過
//   W=480 H=320 node test2.mjs ./m29vr.mjs        P=start,line,d1,d2,dark,suck,bite,chew,back,eye,bite2,leave で場面を選ぶ（前の場面から順に進む）。絵は SH の場所（決めなければ /tmp/sh/）へ
import {J,vready,vinit,vstep,vdraw,vshot} from './vlib.mjs';const {ev,errs}=X,PS=(process.env.P||'start,line,d1,d2,dark,suck,bite,chew,back,eye,bite2,leave').split(',');
await ev(()=>{const g=__vr.renderer.getContext(),L=window.LG={p:0,t:0,w:[],d:0,k:0,on:0};const w=(n,f)=>{const o=g[n];g[n]=function(...a){f(a);return o.apply(this,a);};};
 w('linkProgram',()=>L.p++);const tex=(a,s)=>{const i=a[a.length-1],W=a.length>7?a[s?4:3]:i&&i.width||0,H=a.length>7?a[s?5:4]:i&&i.height||0;L.t+=W*H*4;if(W*H>250000)L.w.push(W+'x'+H);};w('texImage2D',a=>tex(a,0));w('texSubImage2D',a=>tex(a,1));
 for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const o=g[k],E=k.startsWith('drawE');g[k]=function(...a){if(L.on){L.d++;L.k+=(a[0]===4?(E?a[1]:a[2])/3:0)*(k==='drawElementsInstanced'?a[4]:k==='drawArraysInstanced'?a[3]:1);}return o.apply(this,a);};}
 // 増えた計算式を使っている物の名前
 window.PG=null;window.WHO=()=>{const v=__vr,R=v.renderer,nw=PG?R.info.programs.filter(q=>!PG.has(q)):[],out=[];PG=new Set(R.info.programs);if(nw.length)v.scene.traverse(x=>{for(const m of [].concat(x.material||[],x.customDepthMaterial||[])){const q=R.properties.get(m);if(nw.some(p=>q.currentProgram===p||q.programs&&[...q.programs.values()].includes(p)))out.push(m.type+' '+x.type+' '+(x.name||'')+' ['+Object.keys(x.geometry.attributes)+'] 親 '+(x.parent&&(x.parent.name||x.parent.type))+' 色 '+(m.color?m.color.getHexString():'')+' 絵 '+(m.map?(m.map.image&&m.map.image.width+'x'+m.map.image.height||1):0)+' すけ '+m.transparent+' 頂点の色 '+m.vertexColors+' 点 '+x.geometry.attributes.position.count+' 所 '+[...x.matrixWorld.elements].slice(12,15).map(v=>v.toFixed(0))+' 兄弟 '+(x.parent?x.parent.children.length:0));}});return nw.map(p=>p.name).join()+' '+out.slice(0,6).join(' ／ ');};});
await ev(()=>{__vr.VRstart(28);});console.log('用意',await vready(),'秒',await J("JSON.stringify([M26.ld,!!SK.D,M26.o&&M26.o.g.visible,MISSIONS[stageIdx].sk])"));await J('(()=>{VRS.help=false;P.maxhp=P.hp=1e6;P.invuln=1e9;for(const n of npcs)n.hp=n.maxhp=9999;return 1;})()');await vinit();
let sum=0,bad=0;const N=async t=>{const r=await ev(()=>{const L=LG,r=[L.p,+(L.t/1e6).toFixed(1),L.w.slice(0,6).join()];L.p=L.t=0;L.w=[];r.push(WHO());return r;});sum+=r[0];console.log(t,'計算式',r[0],'絵',r[1]+'MB',r[2],r[0]?r[3]:'');};
const q=async n=>{await ev(()=>{LG.d=LG.k=0;LG.on=1;});await vshot('m29v_'+n);const r=await ev(()=>{LG.on=0;return [LG.d/2|0,LG.k/2000|0];}),e=await J('frame.err?String(frame.err.stack).slice(0,500):0');if(e){bad++;console.log('× 止まった',e);}await N(n+' 描画 '+r[0]+' 三角形 '+r[1]+'k 段階 '+await J('SK.ph+" "+SK.t.toFixed(1)+" 虫 "+enemies.filter(e=>!e.dead).length+" 置いた "+(SK.v.n|0)+" 食事 "+(+SK.v.m||0).toFixed(1)'));};
// 頭を、場所（x,y,z）へ向ける
const face=async(x,y,z)=>{const a=await J(`(()=>{const dx=${x}-P.pos.x,dz=${z}-P.pos.z;VR.yaw=Math.atan2(dx,dz)+Math.PI;return Math.atan2(${y}-P.pos.y-1.5,Math.hypot(dx,dz));})()`);await ev(a=>{dev.quaternion.set(Math.sin(a/2),0,0,Math.cos(a/2));},a);};
const O=s=>J(`JSON.stringify(${s})`).then(JSON.parse),at=(x,z)=>J(`(()=>{const x=${x},z=${z};P.pos.set(x,groundY(x,z)+.05,z);P.vel.set(0,0,0);return 1;})()`),till=async(s,n=80,k=30)=>{for(let i=0;i<n&&!await J(s);i++)await vstep(k);};
const W=(F,R)=>O(`m29W(${F},${R})`),head3=async(dy=0)=>{const h=await O('(h=>[h.x,h.y,h.z])(m27Head())');return [h[0],h[1]+dy,h[2]];};
await vdraw(2);await N('*出撃まで');sum=0;
const T={start:async()=>{const [x,z]=await W(0,-30);await face(x,26,z);await vstep(90);await q('start');},
 // 一つめの列のすぐ横
 line:async()=>{const r=await O('(()=>{const R=M29B.P[0];const a=R[70],b=R[74];return [a[0],a[1],b[0]-a[0],b[1]-a[1]];})()'),l=Math.hypot(r[2],r[3]);await at(r[0]-r[3]/l*13,r[1]+r[2]/l*13);await face(r[0]-r[2]/l*18,2.5,r[1]-r[3]/l*18);await vstep(150);await q('line');},
 d1:async()=>{const d=await O('m29W(...M29C.D[0])');await at(d[0],d[1]);const [x,z]=await W(-30,-30);await face(x,34,z);await vstep(60);await q('d1');await till('(SK.v.n|0)>0',20);await vstep(20);const [a,b]=await W(-60,-52);await at(a,b);await face(d[0],1,d[1]);await vstep(30);await q('dev');},
 d2:async()=>{const d=await O('m29W(...M29C.D[1])');await at(d[0],d[1]);const [x,z]=await W(6,-20);await face(x,40,z);await vstep(60);await q('d2');await till('(SK.v.n|0)>1',20);},
 dark:async()=>{const [x,z]=await W(112,-66);await at(x,z);await face(...await head3());await till('SK.v.m>1.3',60,10);await q('dark');},
 suck:async()=>{await till('SK.v.m>3.2',60,4);await face(...await head3());await q('suck');},
 bite:async()=>{await till('SK.v.m>4.1',60,2);const g=await O('M29B.G');await face(g[0],12,g[1]);await q('bite');await vstep(12);await q('bite1');},
 chew:async()=>{await till('SK.v.m>6.4',60,4);await face(...await head3(-6));await q('chew');},
 back:async()=>{await till('SK.v.m>12.4||!(SK.v.m>0)',80,10);await face(...await head3());await q('back');},
 eye:async()=>{await till('!(SK.v.m>0)',60,10);const d=await O('m29W(...M29C.D[2])');await at(d[0],d[1]);await vstep(40);const e=await O('(()=>{const o=M26.o,i=M29B.ey|0,e=o.h.eyes[i],p=new V3();nuPoint(o,"head",e[0],e[1],e[2],p);return [p.x,p.y,p.z];})()').catch(()=>null);await face(...(e||await head3(-10)));await vstep(30);await q('eye');},
 bite2:async()=>{await till('(SK.v.n|0)>2',30);await till('SK.v.m>4.1',80,2);const g=await O('M29B.G');await face(g[0],12,g[1]);await q('bite2');},
 leave:async()=>{await till('SK.ph>2',60);const e=await O('M29C.E');await at(e[0]-14,e[1]-14);const [x,z]=await W(0,0);await face(x,40,z);await vstep(120);await q('leave');}};
for(const s of PS)await T[s]();
const er=[...new Set(errs)].filter(e=>!e.includes('ERR_FAILED'));console.log('計算式の合計',sum,bad||er.length?'× '+er.slice(0,3).join('\n'):sum?'×':'○');
