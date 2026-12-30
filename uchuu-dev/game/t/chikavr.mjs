// 地下の作戦 13・14・15 の道を全部まわり、前と後ろを見て、撃って、爆発させて、途中で計算式が作られない（一瞬止まらない）ことと、描く量を確かめる
// VR     W=480 H=320 ML=12 node test2.mjs ./chikavr.mjs      （ML は 12・13・14 を 1 つずつ。1〜2 分。EV=35 で何 m ごとに見るか、LN=0,1 で道、V=1 で作られた材質。「全部 OK」なら通過）
// スマホ  LAZY=1 ML=12 node soloph_run.mjs ./chikavr.mjs     （UA=pc で PC）
// 描く量は、その 1 コマの合計（スマホは、影と仕上げも含む）。目安は、街の作戦（ML=5 EV=0 で、始まりの場所だけ）と同じくらいまで。スマホと PC では、地下の物の分だけを数える（敵の模型や落とし物の分は、どの地図でも、初めて見えたときに作られる）
const {ev,S}=X,E=process.env,m=+(E.ML||12),EV=+(E.EV||35),VRM=await ev(()=>!!window.dev);let ng=0;const ok=(b,...a)=>{if(!b)ng++;console.log(b?'○':'×',...a);};
const {J,...T}=VRM?await import('./vlib.mjs'):await import('./alib.mjs');
await ev(()=>{const g=__vr.renderer.getContext(),o=g.linkProgram;window.LP=0;g.linkProgram=function(...a){if(!__vr.ev_('VR.loading||VR.warm>0'))LP++;return o.apply(this,a);};
 const r=__vr.renderer,b=r.renderBufferDirect;window.LL=[];r.renderBufferDirect=function(c,s,g,m,ob,gr){const a=LP,v=b.apply(this,arguments);if(LP>a){let q=ob,nm=[];while(q){nm.push((q.name||q.type)+(q.userData&&Object.keys(q.userData).length?'{'+Object.keys(q.userData).slice(0,6)+'}':''));q=q.parent;}LL.push([m.type,m.name,nm.join('<'),g.attributes?Object.keys(g.attributes).join():''].join(' / '));}return v;};});
let step,draw,fire;
if(VRM){await ev(m=>{__vr.VRstart(m);},m);await T.vready();await J(`(()=>{VRS.help=false;P.maxhp=P.hp=1e6;G.pending=[{type:'ant',n:1,t:99999}];for(const n of npcs)n.hp=1e9;return 1;})()`);await T.clearFoes();await T.vinit();step=T.vstep;draw=()=>T.vdraw(1);fire=T.trig;await draw();await draw();await T.aim(-.02);}
else{for(let i=0;i<240;i++){if(await J(`!!(G.state==='playing'&&stageIdx===${m}&&(!CWK[${m}]||CW.D))`))break;await S(250);}await T.init();step=T.step;draw=()=>J('(()=>{const I=renderer.info;I.autoReset=false;I.reset();window.__draw=true;frame(lastT+8);return 1;})()');fire=v=>J(`(()=>{W.fireCd=0;keys.fire=${!!v};return 1;})()`).catch(()=>0);for(let i=0;i<6;i++){await draw();await step(2);}}
await ev(()=>{LP=0;LL.length=0;});
const info=()=>J('[renderer.info.render.calls,renderer.info.render.triangles]'),made=async()=>{const n=await ev(()=>{const n=LP;LP=0;return n;}),L=await ev(()=>LL.splice(0));if(E.V)for(const x of L)console.log('   作られた：',x);return VRM?n:L.filter(x=>x.includes('cw')).length;};
if(EV){const LEN=JSON.parse(await J('JSON.stringify(CW.D?CW.D.lan.map(l=>l[3]):[])'));ok(LEN.length>1,'新しい地下で始まる',LEN.map(x=>Math.round(x)+'m').join(' '));const LS=E.LN?E.LN.split(',').map(Number):LEN.map((_,i)=>i);
 const go=(l,u,b)=>J(`(()=>{const o={},q={};cwlAt(${l},${u},0,o);cwlAt(${l},${Math.min(LEN[l]-1,u+4)},0,q);P.pos.set(o.x,groundY(o.x,o.z),o.z);P.vel.set(0,0,0);const a=Math.atan2(q.x-o.x,q.z-o.z)+${b?Math.PI:0};if(VR.on)VR.yaw+=a-P.yaw;else{P.yaw=a;P.pitch=0;}return 1;})()`);
 for(const l of LS){let mx=[0,0,''],mt=[0,0,''],n=0,lost=0;
  for(let u=6;u<LEN[l]-3;u+=EV)for(const b of [0,1]){await go(l,u,b);await step(3);await draw();const [c,t]=await info();n++;lost+=await J(`CW.J.reduce((a,j)=>a+[...j.M,...j.E].filter(q=>q.visible&&(VR.on?!CULL.live.includes(q):q.parent!==worldGroup)).length,0)`);if(c>mx[0])mx=[c,t,`${u}m${b?' 後ろ向き':''}`];if(t>mt[1])mt=[c,t,`${u}m${b?' 後ろ向き':''}`];}
  ok(!lost,`道 ${l}：見えるはずの岩や物が、描く一覧に全部入っている（もれ ${lost}）`);
  const lp=await made();ok(!lp,`道 ${l}：${n} 回描いて、作られた計算式 ${lp}。いちばん多い描画 ${mx[0]} 回（${mx[2]}）、三角形 ${(mt[1]/1e4).toFixed(0)} 万（${mt[2]}）`);}
 // 戦う：敵を出して撃つ、爆発、倒す
 for(const l of LS){await go(l,Math.round(LEN[l]*.45),0);await T.foes('ant',4,16);await T.foes('spider',2,20);await step(20);await fire(1);await step(12);await draw();
  await J(`(()=>{const f=[Math.sin(P.yaw),Math.cos(P.yaw)],x=P.pos.x+f[0]*15,z=P.pos.z+f[1]*15;explode(new V3(x,groundY(x,z)+1,z),8,400,'me');return 1;})()`);await step(3);await draw();await step(20);await draw();await fire(0);await step(60);await draw();await J(`(()=>{for(const e of enemies)e.dead||(e.dead=true,e.deathT=0);enemies=[];return 1;})()`);}
 const lp=await made();ok(!lp,'撃つ、爆発、倒す：作られた計算式',lp);}
else{const [c,t]=await info();console.log('始まりの場所：描画',c,'回、三角形',(t/1e4).toFixed(0),'万');}
const er=(X.errs||[]).filter(e=>!e.includes('ERR_FAILED')),fe=await J('frame.err?String(frame.err.stack).slice(0,400):""');ok(!er.length&&!fe,'誤りなし',er.slice(0,3),fe);
console.log(ng?'NG '+ng:'全部 OK');
