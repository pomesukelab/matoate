// VR：途中のセーブから続きを始めても、銃を構えられて、手榴弾を振って投げられるか。飛んでいる途中の発煙筒も、正しい形で戻るか
//   node sv_hold.mjs     最後の行が「全部 ○」で「エラー」が空なら通過
import {open} from './svlib.mjs';
const T=await open('q'),{X,S,ev}=T;let ng=0;const ok=(k,v,d='')=>{if(!v)ng++;console.log((v?'○ ':'× ')+k,typeof d==='string'?d:JSON.stringify(d));};
await T.boot();await X("save.owned=ARSENAL.map(w=>w.id),save.loadout=['TH0','HR0'],VRS.help=false,1");await ev(()=>document.getElementById('vrBtn').click());ok('作戦室',await T.until('VR.on&&VR.lobby',40000));
await X('vrStart(1)');ok('作戦中',await T.until("G.state==='playing'&&!VR.loading",90000));
// 真上へ投げた発煙筒が飛んでいる間に、セーブする
const h=await X("(()=>{P.invuln=1e9;W.ammo[0]=3;armThrown(wstat('KB0'),new V3(P.pos.x,P.pos.y+2,P.pos.z+3),new V3(0,60,0),true);const h=svPut('m'),s=localStorage.getItem('hf.sv1.m.1')||'{}';return h&&JSON.parse(s.slice(s.indexOf('\\n')+1)).arm.thr;})()");ok('飛んでいる発煙筒を保存',!!h&&h.length===1&&h[0][0]==='KB0',h);
await T.boot();await ev(()=>document.getElementById('contBtn').click());ok('続きから',await T.until("G.state==='playing'&&!VR.loading",90000));
ok('発煙筒が戻る',await T.until("ARM.thr.some(o=>o.w.id==='KB0'&&!o.vm)||AIR.on.length>0",8000),await X("[ARM.thr.map(o=>[o.w.id,!!o.vm]),AIR.on.length]"));
ok('手榴弾を持っている',await T.until("W.st[W.cur].id==='TH0'&&FPR.key==='TH'&&!!FPR.cur",30000),await X('[W.slots,W.cur,W.ammo,FPR.key]'));
await X(`(()=>{P.invuln=1e9;const E=VR.rig.rotation.constructor,D=Math.PI/180;
  window.hvSet=(p,q)=>{const c=dev.controllers.right,o=new V3(.004,-.016,.05).applyQuaternion(q);c.position.set(p.x-o.x,p.y-o.y,p.z-o.z);c.quaternion.set(q.x,q.y,q.z,q.w);};window.hvQ=(p,y)=>new Q().setFromEuler(new E(p,y,0,'YXZ'));
  window.hvT=u=>{const m=u*u*u*(10+u*(-15+6*u)),f=(-60+135*m)*D;hvSet(new V3(.17-.10*m,1.08+.5*Math.cos(f),-(-.12+.20*m+.5*Math.sin(f))),hvQ(1.35-f,.05));};return 1;})()`);
// 本当の時計で振る（この環境のコマは粗いので、ここでは飛ぶかどうかだけを見る。向きと強さは toss.mjs で見る）
await X("hvT(0),dev.controllers.right.updateButtonValue('trigger',1),1");ok('ピンを抜く',await T.until('TOSS.arm',15000,60));const n0=await X('W.ammo[0]');
await ev(()=>new Promise(r=>{const t0=performance.now(),f=()=>{const u=Math.min(1,(performance.now()-t0)/900);hvT(u);if(u>.62)dev.controllers.right.updateButtonValue('trigger',0);if(u<1)setTimeout(f,8);else r();};f();}));
ok('振って投げる',await T.until("rockets.some(r=>r.vm)||W.ammo[0]<"+n0,8000,40),await X('[+TOSS.v.length().toFixed(1),W.ammo[0],rockets.filter(r=>r.vm).length]'));
await X('swap(),1');ok('銃に持ち替える',await T.until("FPR.key==='HR'&&!!FPR.cur&&!!ADS.s",30000));
await X("(()=>{const s=ADS.s,p=new V3(.0315+.006,1.2-.006,0).sub(new V3(-s.x,s.y,-s.z+.24));dev.position.set(0,1.2,0);dev.quaternion.set(0,0,0,1);hvSet(p,hvQ(0,0));return 1;})()");
ok('目の前に構える',await T.until('ADS.on&&ADS.k>.9',20000),await X('[+ADS.k.toFixed(2),ADS.on,+ADS.lat.toFixed(3)]'));
console.log(ng?`× ${ng} 件`:'全部 ○','エラー '+JSON.stringify([...new Set(T.errs)].slice(0,6)));await T.close();
