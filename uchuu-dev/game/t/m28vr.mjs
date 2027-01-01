// 作戦28「通り道」を VR で。場面ごとに撮りながら進めて、途中で計算式が作られないか（作られると、その瞬間に止まる）と、描く量を見る。「計算式の合計」が 0 なら通過
//   W=480 H=320 node test2.mjs ./m28vr.mjs        P=start,birds,run,run2,see,under,under2,drink,drink2,rise,last で場面を選ぶ（前の場面から順に進む）。絵は SH の場所（決めなければ /tmp/sh/）へ
import {J,vready,vinit,vstep,vdraw,vshot} from './vlib.mjs';const {ev,errs}=X,PS=(process.env.P||'start,birds,run,run2,see,under,under2,drink,drink2,rise,last').split(',');
await ev(()=>{const g=__vr.renderer.getContext(),L=window.LG={p:0,t:0,w:[],d:0,k:0,on:0};const w=(n,f)=>{const o=g[n];g[n]=function(...a){f(a);return o.apply(this,a);};};
 w('linkProgram',()=>L.p++);const tex=(a,s)=>{const i=a[a.length-1],W=a.length>7?a[s?4:3]:i&&i.width||0,H=a.length>7?a[s?5:4]:i&&i.height||0;L.t+=W*H*4;if(W*H>250000)L.w.push(W+'x'+H);};w('texImage2D',a=>tex(a,0));w('texSubImage2D',a=>tex(a,1));
 for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const o=g[k],E=k.startsWith('drawE');g[k]=function(...a){if(L.on){L.d++;L.k+=(a[0]===4?(E?a[1]:a[2])/3:0)*(k==='drawElementsInstanced'?a[4]:k==='drawArraysInstanced'?a[3]:1);}return o.apply(this,a);};}
 // 増えた計算式を使っている物の名前
 window.PG=null;window.WHO=()=>{const v=__vr,R=v.renderer,nw=PG?R.info.programs.filter(q=>!PG.has(q)):[],out=[];PG=new Set(R.info.programs);if(nw.length)v.scene.traverse(x=>{for(const m of [].concat(x.material||[],x.customDepthMaterial||[])){const q=R.properties.get(m);if(nw.some(p=>q.currentProgram===p||q.programs&&[...q.programs.values()].includes(p)))out.push(m.type+' '+x.type+' '+(x.name||'')+' ['+Object.keys(x.geometry.attributes)+'] 親 '+(x.parent&&(x.parent.name||x.parent.type))+' 色 '+(m.color?m.color.getHexString():'')+' 絵 '+(m.map?(m.map.image&&m.map.image.width+'x'+m.map.image.height||1):0)+' すけ '+m.transparent+' 頂点の色 '+m.vertexColors+' 点 '+x.geometry.attributes.position.count+' 所 '+[...x.matrixWorld.elements].slice(12,15).map(v=>v.toFixed(0))+' 兄弟 '+(x.parent?x.parent.children.length:0));}});return nw.map(p=>p.name).join()+' '+out.slice(0,6).join(' ／ ');};});
await ev(()=>{__vr.VRstart(27);});console.log('用意',await vready(),'秒',await J("JSON.stringify([M26.ld,!!SK.D,M26.o&&M26.o.g.visible,MISSIONS[stageIdx].sk])"));await J('(()=>{VRS.help=false;P.maxhp=P.hp=1e6;P.invuln=1e9;for(const n of npcs)n.hp=n.maxhp=9999;return 1;})()');await vinit();
let sum=0,bad=0;const N=async t=>{const r=await ev(()=>{const L=LG,r=[L.p,+(L.t/1e6).toFixed(1),L.w.slice(0,6).join()];L.p=L.t=0;L.w=[];r.push(WHO());return r;});sum+=r[0];console.log(t,'計算式',r[0],'絵',r[1]+'MB',r[2],r[0]?r[3]:'');};
const q=async n=>{await ev(()=>{LG.d=LG.k=0;LG.on=1;});await vshot('m28v_'+n);const r=await ev(()=>{LG.on=0;return [LG.d/2|0,LG.k/2000|0];}),e=await J('frame.err?String(frame.err.stack).slice(0,500):0');if(e){bad++;console.log('× 止まった',e);}await N(n+' 描画 '+r[0]+' 三角形 '+r[1]+'k 段階 '+await J('SK.ph+" "+SK.t.toFixed(1)+" 虫 "+enemies.filter(e=>!e.dead).length+" 抜けた "+SK.v.p'));};
// 頭を、場所（x,y,z）へ向ける
const face=async(x,y,z)=>{const a=await J(`(()=>{const dx=${x}-P.pos.x,dz=${z}-P.pos.z;VR.yaw=Math.atan2(dx,dz)+Math.PI;return Math.atan2(${y}-P.pos.y-1.5,Math.hypot(dx,dz));})()`);await ev(a=>{dev.quaternion.set(Math.sin(a/2),0,0,Math.cos(a/2));},a);};
const at=(x,z)=>J(`(()=>{const x=${x},z=${z};P.pos.set(x,groundY(x,z)+.05,z);P.vel.set(0,0,0);return 1;})()`),till=async(s,n=80)=>{for(let i=0;i<n&&!await J(s);i++)await vstep(30);},head=async()=>JSON.parse(await J('(()=>{const h=m27Head();return JSON.stringify([h.x,h.y-8,h.z]);})()')),up=()=>J('JSON.stringify([m28X(P.pos.z-90),6,P.pos.z-90])').then(JSON.parse);
// 届く所の虫を、毎秒 2 匹ほどたおす（しぶきと倒れる動きも出す）
await J(`(()=>{window.KTV=setInterval(()=>0,1e6);const f=SK.D.frame;let t=0;SK.D.frame=function(dt){if((t-=dt)<=0){t=.5;const c=enemies.filter(e=>!e.dead&&Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z)<60);if(c.length)killEnemy(c[c.length*Math.random()|0],new V3(0,0,1),4);}return f.call(this,dt);};return 1;})()`);
await vdraw(2);await N('*出撃まで');sum=0;
const T={start:async()=>{await face(...await up());await vstep(60);await q('start');},
 birds:async()=>{await till('SK.t>10.5');await face(...(await up()).map((v,i)=>i===1?40:v));await q('birds');},
 run:async()=>{await till('SK.ph>0&&SK.t>7.5');await face(...await up());await q('run');await vstep(90);await q('run1');},
 run2:async()=>{await till('SK.ph>0&&SK.t>20');await face(...await up());await q('run2');},
 see:async()=>{await J('(()=>{const o=M26.o;if(o.pos.z<-262)nuPlace(o,m28X(-250),-250,.1,0);return 1;})()');await till('SK.ph>1');await vstep(120);await face(...await head());await q('see');},
 under:async()=>{await at('M26.o.pos.x+4','M26.o.pos.z+58');await vstep(60*3);await face(...await head());await q('under');},
 under2:async()=>{await at('M26.o.pos.x+3','M26.o.pos.z+16');await vstep(60*2);await face(...await up());await q('under2');await J('(()=>{const o=M26.o;if(o.pos.z<M28C.DZ-40)nuPlace(o,riverX(M28C.DZ-36)-6,M28C.DZ-36,.15,0);return 1;})()');},
 drink:async()=>{await till('SK.ph>2',200);await at('riverX(200)-16','200');await till('SK.t>12');await face(...await head());await q('drink');},
 drink2:async()=>{await at('riverX(158)+34','176');await vstep(60*3);await face(...(await head()).map((v,i)=>i===1?v-16:v));await q('drink2');},
 rise:async()=>{await J('(()=>{SK.k=99;SK.t=Math.max(SK.t,59);for(const e of enemies)if(!e.dead)e.gone26=1;return 1;})()');await till('SK.v.d>0');await vstep(80);await face(...await head());await q('rise');},
 last:async()=>{await till('SK.ph>3&&SK.t>10',120);await at('m28X(130)-22','130');await face(...await up());await vstep(120);await q('last');}};
for(const s of PS)await T[s]();
const er=[...new Set(errs)].filter(e=>!e.includes('ERR_FAILED'));console.log('計算式の合計',sum,bad||er.length?'× '+er.slice(0,3).join('\n'):sum?'×':'○');
