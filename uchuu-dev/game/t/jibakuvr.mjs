// VR：敵を全部たおしたあとに自爆しても、作戦失敗にならないか。倒れている間の字、結果の画面と作戦室で手が見えるか
// W=480 H=320 node test2.mjs ./jibakuvr.mjs（「全部 OK」なら通過。SHOT=1 で絵 jv_*.png、PAGE=前の版.html で前の版）
import {point,clk,waitPlay} from './lib.mjs';const {ev,S,shot}=X;let ng=0;const ok=(n,v,x='')=>{if(!v)ng++;console.log(v?'OK':'NG',n,x);};
const h=s=>ev(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s),wait=async(s,ms=60000)=>{const t=Date.now();while(Date.now()-t<ms){if(await h(s))return ((Date.now()-t)/1000).toFixed(1)+'秒';await S(150);}return '時間切れ';},pic=async n=>{if(process.env.SHOT)await shot('jv_'+n);};
const now=()=>h(`JSON.stringify({s:G.state,dn:!!P.downed,hp:P.hp|0,dT:+P.downT.toFixed(1),key:VRmsg.key,on:VRmsg.m.visible,seat:+VR.seat.toFixed(2),red:+VRvig.material.uniforms.r.value.toFixed(2),e:window.JE,view:UI.view||'',lobby:!!VR.lobby,hand:[FPR.R,FPR.L].map(q=>!!(q&&q.g.visible)).join(),ray:VR.R.visible,gun:FPR.gun.visible,clr:!!save.cleared[diffIdx+':'+stageIdx],err:frame.err?String(frame.err.stack).slice(0,300):''})`).then(JSON.parse);
await point('出撃');await waitPlay();await S(1200);
await h(`(()=>{const E=endGame,U=updateRadio;window.JE=[];endGame=function(w){const a=G.state;E(w);if(a!==G.state)JE.push(!!w);};updateRadio=function(dt){if(G.extract>0){radioQ=[];subT=0;return;}U(dt);};
 window.LAST=()=>{G.wave=WAVES.length-1;G.waveT=5;G.pending=[];G.clearing=false;for(const e of enemies)e.dead||(e.dead=true,e.deathT=0);};window.BOOM=()=>{P.invuln=0;explode(new V3(P.pos.x,P.pos.y+.6,P.pos.z+.4),9,1e5);};save.cleared={};return 1;})()`);
const a0=await now();ok('出撃：手が見える',a0.hand==='true,true',a0.hand);
await h('(()=>{LAST();return 1;})()');await wait('G.cleared');await S(400);await h('(()=>{BOOM();return 1;})()');await S(500);const a=await now();await pic('1');
ok('クリア後の自爆：倒れるが、作戦は続く',a.s==='playing'&&a.dn&&a.hp===0,`${a.s} 体力 ${a.hp}`);ok('「MISSION CLEAR」の字が残る',/^MISSION CLEAR/.test(a.key)&&a.on,a.key);
await wait("!/^MISSION/.test(VRmsg.key)||G.state!=='playing'",90000);const b=await now();await pic('2');ok('そのあと「成功」の案内',b.s==='playing'&&/作戦は成功/.test(b.key),b.key);ok('赤いふちは、体力が少ないときと同じ濃さまで',b.red<=.31,b.red);ok('目の高さが下がり、手も銃も出ない',b.seat<-.3&&b.hand==='false,false'&&!b.gun,`${b.seat}m ${b.hand} ${b.gun}`);
await wait("G.state!=='playing'");await wait("UI.view==='result'&&!UI.dirty",60000);await S(1200);const c=await now();await pic('3');ok('成功になる',c.s==='win'&&c.e.join()==='true'&&c.clr&&!c.err,`${c.s} ${c.e} ${c.err}`);ok('結果の画面で、手が見える',c.view==='result'&&c.hand==='true,true'&&c.gun,`${c.hand} 倒れる残り ${c.dT} 目の高さ ${c.seat}`);
const go=async()=>{const n=await h("(UI.hits.find(q=>/作戦室|lobby/.test(q.s))||{}).s||UI.hits.map(q=>q.s).join()");await point(n);await wait('VR.lobby&&!VR.loading',20000);await S(1500);return n;};
const n1=await go(),d=await now();await pic('4');ok('作戦室へ戻っても、手が見える',d.lobby&&d.hand==='true,true',`${n1} ${d.hand}`);
// クリア前の自爆：これまでどおり失敗。そのあとの結果と作戦室でも、手が見える（絵を撮るときは省く）
if(!process.env.SHOT){
await point('出撃');await waitPlay();await S(1000);await h('(()=>{JE.length=0;save.cleared={};G.pending=[{type:"ant",n:1,t:99999}];BOOM();return 1;})()');await wait("G.state!=='playing'",20000);await wait("UI.view==='result'&&!UI.dirty",60000);await S(1200);const e=await now();await pic('5');
ok('クリア前の自爆は失敗',e.s==='over'&&e.e.join()==='false'&&!e.clr&&!e.err,`${e.s} ${e.e} ${e.err}`);ok('失敗の画面で、手が見える',e.view==='result'&&e.hand==='true,true'&&e.gun,`${e.hand} 倒れる残り ${e.dT}`);
const n2=await go(),f=await now();ok('作戦室へ戻っても、手が見える（失敗のあと）',f.lobby&&f.hand==='true,true',`${n2} ${f.hand}`);
}
console.log(ng?`NG ${ng} 件`:'全部 OK');
