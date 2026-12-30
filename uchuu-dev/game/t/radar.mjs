// VR のレーダー：場所（ほかの表示と重ならないか）、向き（敵のいる向きに点が出るか）、点の大きさ、案内の板の幅、設定の「レーダーの大きさ」、描く計算の重さ。
//   印の大きさ・場所・向き（物資が敵の点より小さいか、車両の形など）は radlib.mjs（スマホと PC は radarph.mjs）
// NODRAW=1 SEED=7 W=480 H=320 node test2.mjs ./radar.mjs   （約 50 秒。「全部 OK」なら通過）
// 絵を撮る：SHOT=1 SEED=7 W=480 H=320 node test2.mjs ./radar.mjs （読み込みは小さい画面で済ませ、撮るときだけ PW×PH＝2400×1200（Quest 3 に近い細かさ）にする。K=stand,msg,toast,size,ads,lefty,tanka,tankb,apca,mlrsa で選ぶ、敵と落ちている物資は NF・NI で数、ML=作戦、O=名前の頭、FPS=0 で重さの数字を消す、HEAD=右,上（度）で車両の席で顔を向ける、PAGE=前の版.html。絵は /tmp/sh/、左半分が左目）
import {J,vready,vinit,vstep,vdraw,vshot,clearFoes} from './vlib.mjs';import {radMarks} from './radlib.mjs';const {ev,S,errs,p}=X,E=process.env;let ng=0;const ok=(n,b,v)=>{if(!b)ng++;console.log(b?'OK':'NG',n,v===undefined?'':v);};
await J(`(()=>{VRS.help=false;VRS.fps=${E.FPS!=='0'};const o=svBegin;svBegin=function(){o();SV.seed=${+(E.SEED||7)};if(window.RSEED)RSEED(${+(E.SEED||7)});};return 1;})()`);await ev(m=>{__vr.VRstart(m);},+(E.ML||1));await vready();
await J(`(()=>{P.maxhp=P.hp=1200;P.invuln=1e9;updateWaves=()=>{};G.pending=[];G.bannerT=0;H.banner.style.opacity=0;G.toastT=0;return 1;})()`);await clearFoes();await vinit();await vstep(12);
if(E.SHOT)await shots();else await checks();
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3).join('\n'));if(!E.SHOT)console.log(ng?'NG '+ng:'全部 OK');

async function checks(){
 // ① 場所：両目それぞれの見え方（正面を 1 とした平面）で、表示どうしが重なっていないか
 await J(`(()=>{const v=new V3();window.RDT={};
  // 板の上の、描いてある所のふちの点（絵の中の画素から）。null なら何も描いていない
  RDT.box=q=>{const d=q.x.getImageData(0,0,q.w,q.h).data;let a=q.w,b=q.h,c=-1,e=-1;for(let y=0;y<q.h;y+=2)for(let x=0;x<q.w;x+=2)if(d[(y*q.w+x)*4+3]>20){if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>e)e=y;}if(c<0)return null;const L=[];for(let i=0;i<=8;i++)for(let j=0;j<=8;j++)L.push([((a+(c-a)*i/8)/q.w-.5)*q.W,(.5-(b+(e-b)*j/8)/q.h)*q.H]);return {L,px:[a,b,c,e]};};
  RDT.eye=(m,L,ex)=>{m.updateWorldMatrix(true,false);const I=new M4().compose(new V3(VR.hx,VR.hy,VR.hz),VR.hq,new V3(1,1,1)).premultiply(VR.rig.matrixWorld).invert();return L.map(([x,y])=>{v.set(x,y,0).applyMatrix4(m.matrixWorld).applyMatrix4(I);v.x-=ex;return [v.x/-v.z,v.y/-v.z];});};
  RDT.hull=P_=>{const S=P_.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),X=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),H=[];for(const Q_ of [S,S.slice().reverse()]){const h=[];for(const p of Q_){while(h.length>1&&X(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p);}h.pop();H.push(...h);}return H;};
  // 2 つの形の間のすきま（度。重なっていれば負）
  RDT.gap=(A,B)=>{let g=-1e9;for(const [P1,P2] of [[A,B],[B,A]])for(let i=0;i<P1.length;i++){const a=P1[i],b=P1[(i+1)%P1.length],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l;let m=1e9;for(const p of P2)m=Math.min(m,(p[0]-a[0])*nx+(p[1]-a[1])*ny);g=Math.max(g,m);}return Math.atan(g)*57.3;};
  RDT.all=()=>{VR.rig.updateMatrixWorld(true);const c=[];for(let i=0;i<48;i++)c.push([Math.cos(i/48*6.2832),Math.sin(i/48*6.2832)]);const N={'レーダー':[VRrad.d,c]};for(const [k,q] of [['体力の板',VRst],['弾数の板',VRam],['案内',VRmsg]]){if(q===VRmsg&&!q.m.visible)continue;const b=RDT.box(q);if(b)N[k]=[q.m,b.L];}
   const K=Object.keys(N),R={};for(const ex of [-.0315,.0315]){const h={};for(const k of K)h[k]=RDT.hull(RDT.eye(N[k][0],N[k][1],ex));for(let i=0;i<K.length;i++)for(let j=i+1;j<K.length;j++){const n=K[i]+'と'+K[j];R[n]=Math.min(R[n]===undefined?1e9:R[n],RDT.gap(h[K[i]],h[K[j]]));}}for(const k in R)R[k]=+R[k].toFixed(2);return R;};
  RDT.at=()=>{const p=VRrad.g.position.clone(),l=p.length(),s=VRrad.g.scale.x;return {'右':+(Math.atan2(p.x,-p.z)*57.3).toFixed(1),'上':+(Math.asin(p.y/l)*57.3).toFixed(1),'正面から':+(Math.acos(-p.z/l)*57.3).toFixed(1),'半径':+(Math.atan(s/l)*57.3).toFixed(1),'距離':+l.toFixed(2)};};return 1;})()`);
 const MS=[['駅前防衛','第7市街地　駅前通り'],['MISSION CLEAR','全敵性体の殲滅を確認'],['戦闘不能','相方がそばに3秒いると、起き上がれます'],['回収地点へ走れ','巨大な生き物との交戦は避けること'],['','トリガーを引いたまま腕を振り、離すと投げる'],['','銃を目の前に構えると、照準器をのぞいて狙える'],['','X で8輪装甲車に乗る（ながいなまえのひと と二人で）'],['','作戦は成功。帰還の無線を待っている'],['','回復 +200']];
 for(const rad of [0,1,2])for(const lf of [false,true]){await J(`(()=>{VRS.rad=${rad};VRS.lefty=${lf};vrRadPos();vrHands();VRst.key=VRam.key=null;VR.hudT=0;return 1;})()`);await vstep(1);
  let w={},big=0;for(const [a,b] of MS){await J(a?`(()=>{G.toastT=0;H.toast.style.opacity=0;banner(${JSON.stringify(a)},${JSON.stringify(b)},3);return 1;})()`:`(()=>{G.bannerT=0;H.banner.style.opacity=0;toast(${JSON.stringify(b)});return 1;})()`);await vstep(1);
   const r=await J(`(()=>{const b=VRmsg.m.visible&&RDT.box(VRmsg);return b?{R:RDT.all(),w:b.px[2]-b.px[0]}:null;})()`);if(!r){w['案内が出ない：'+a+b]=-1;continue;}for(const k in r.R)w[k]=Math.min(w[k]===undefined?1e9:w[k],r.R[k]);big=Math.max(big,r.w);}
  ok(`① 重ならない（レーダー ${['小さい','ふつう','大きい'][rad]}、${lf?'左':'右'}利き）`,Object.values(w).every(v=>v>.25),'すきま（度） '+JSON.stringify(w)+' 案内の板の幅 '+big);if(!lf)console.log('   レーダー',JSON.stringify(await J('RDT.at()')));}
 // ② 向き：いろいろな向きを見ながら、いろいろな向きの敵の点が、見ている向きから数えて正しい所に出るか
 await J(`(()=>{VRS.rad=1;VRS.lefty=false;vrRadPos();vrHands();npcs.length=0;VEH.list.length=0;VST.list.length=0;pickups.length=0;RDT.red=()=>{const d=VRrad.x.getImageData(0,0,256,256).data;let n=0,X=0,Y=0,a=256,b=256,c=0,e=0;for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4;if(d[i+3]>200&&d[i]>220&&d[i+1]>50&&d[i+1]<110&&d[i+2]<90){n++;X+=x+.5;Y+=y+.5;a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x+1);e=Math.max(e,y+1);}}if(!n)return null;const u=X/n-128,v=128-Y/n,r=VRrad.d.rotation.z,x=u*Math.cos(r)-v*Math.sin(r),y=u*Math.sin(r)+v*Math.cos(r);return {a:Math.atan2(x,y),r:Math.hypot(x,y)/122,s:Math.max(c-a,e-b)};};return 1;})()`);
 let bad=0,mx=0,mr=0,n=0,sz=0,fr=[9,0];for(const yaw of [0,1.1,2.7,-2]){await J(`(()=>{VR.yaw+=wrapPi(${yaw}-P.yaw);return 1;})()`);await vstep(3);
  for(let k=0;k<8;k++)for(const d of [30,80,180]){const b=k*Math.PI/4,r=await J(`(()=>{for(const e of enemies)e.dead=true;enemies.length=0;const a=P.yaw-${b},e=spawnEnemy('ant',P.pos.x+Math.sin(a)*${d},P.pos.z+Math.cos(a)*${d});e.pos.x=P.pos.x+Math.sin(a)*${d};e.pos.z=P.pos.z+Math.cos(a)*${d};VRrad.d.rotation.z=-P.yaw;const y=P.yaw;P.yaw=0;drawRadar(VRrad.x);P.yaw=y;return RDT.red();})()`);n++;if(!r){bad++;continue;}
   const da=Math.abs(Math.atan2(Math.sin(r.a-b),Math.cos(r.a-b)));mx=Math.max(mx,da);if(d<110){mr=Math.max(mr,Math.abs(r.r-d/110));if(k%2===0)sz=Math.max(sz,r.s);}else{fr[0]=Math.min(fr[0],r.r);fr[1]=Math.max(fr[1],r.r);}if(da>.06)bad++;}}
 ok('② 敵のいる向きに点が出る（見る向き 4 × 敵の向き 8 × 遠さ 3）',!bad&&mr<.02&&fr[0]>.85&&fr[1]<1,`ちがう ${bad}/${n}、いちばん大きなずれ ${(mx*57.3).toFixed(1)} 度、遠さのずれ ${(mr*110).toFixed(1)}m、レーダーより遠い敵は半径の ${fr.map(v=>v.toFixed(2))}`);
 const D=await J('RDT.at()'),dg=sz/122*D['半径'];ok('③ 敵の点の大きさ',dg>.65,`直径 ${dg.toFixed(2)} 度（はじめは .50 度だった）`);
 // ④ 設定のボタンで大きさが変わり、端末に残る
 const q=await J(`(()=>{const o=localStorage.getItem('hf.vr'),R=[];UI.view='pset';for(const i of [2,0,1]){uiDraw();const h=UI.hits.find(h=>h.s==='rad'+i);if(!h){R.push('なし');continue;}h.fn();R.push([VRS.rad,RDT.at()['半径'],JSON.parse(localStorage.getItem('hf.vr')).rad]);}UI.view=null;if(o===null)localStorage.removeItem('hf.vr');else localStorage.setItem('hf.vr',o);const y=UI.hits.map(h=>[h.y,h.h]).filter(v=>v[0]>100).sort((a,b)=>a[0]-b[0]);let ov=0;for(const a of UI.hits)for(const b of UI.hits)if(a!==b&&a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h)ov++;return {R,ov};})()`);
 ok('④ 設定「レーダーの大きさ」',q.R.every(r=>r[0]===r[2])&&q.R[0][1]>q.R[2][1]&&q.R[2][1]>q.R[1][1]&&!q.ov,JSON.stringify(q));
 // ⑤ 描く計算の重さ（敵 130 体）
 const t=await J(`(()=>{for(let i=0;i<130;i++){const a=i*2.4,d=8+i;const e=spawnEnemy(i%9?'ant':'beetle',P.pos.x+Math.sin(a)*d,P.pos.z+Math.cos(a)*d);}const y=P.yaw;P.yaw=0;let b=1e9;for(let k=0;k<8;k++){const t=performance.now();for(let i=0;i<40;i++)drawRadar(VRrad.x);b=Math.min(b,(performance.now()-t)/40);}P.yaw=y;return [enemies.length,+b.toFixed(3)];})()`);ok('⑤ 1 回描く計算',t[1]<1,`敵 ${t[0]} 体で ${t[1]}ms（1 秒に 6〜7 回）`);
 await radMarks(J,ok);await vstep(6);
 const er=await J('frame.err?String(frame.err.stack).slice(0,300):null');ok('こわれた所がない',!er,er||'');
}

async function shots(){const O=E.O||'rad',K=(E.K||'stand,msg').split(','),PW=+(E.PW||2400),PH=+(E.PH||1200),old=await J("typeof VRR==='undefined'");
 await J(`(()=>{const o=new V3(P.pos.x,P.pos.y+3,P.pos.z),d=new V3();let b=0,bd=0;for(let i=0;i<72;i++){const a=i/72*6.2832;d.set(Math.sin(a),0,Math.cos(a));const t=rayWorld(o,d,.3,260).t;if(t>bd){bd=t;b=a;}}window.YAW=b;VR.yaw+=wrapPi(YAW-P.yaw);return b;})()`);await vstep(4);
 await J(`(()=>{let q=7;const R=()=>{q=(q*16807)%2147483647;return q/2147483647;},T=['ant','ant','spider','ant','ant','wasp','ant','ant'];for(let i=0;i<${+(E.NF||34)};i++){const f=i<14,a=YAW+(f?(R()-.5)*.9:R()*6.283),d=f?26+R()*50:16+R()*130,e=spawnEnemy(i===5?'beetle':T[i%8],P.pos.x+Math.sin(a)*d,P.pos.z+Math.cos(a)*d);if(e){e.aggro=true;e.yaw=a+Math.PI;e.hp=e.maxhp=1e6;e.def=Object.assign(Object.create(Object.getPrototypeOf(e.def)),e.def,{spd:0});}}
  for(let i=0;i<${+(E.NI||26)};i++){const c=[[-.3,40],[.45,62],[2.3,36]][i%3],a=YAW+c[0]+(R()-.5)*.5,d=c[1]+(R()-.5)*26,r=R(),k=r<.09?'weapon':r<.45?'armor':'heal';dropPickup(P.pos.x+Math.sin(a)*d,P.pos.z+Math.cos(a)*d,k,k!=='weapon'&&R()<.3);}return 1;})()`);await vstep(12); // 敵と、落ちている物資（NF・NI で数）
 // HEAD=右,上（度）で、顔をその向きへ向けて撮る（車両の席のモニターを見たときなど）
 const [hy,hp]=(E.HEAD||'0,0').split(',').map(v=>+v*Math.PI/360),head=()=>p.evaluate(([a,b])=>{const [u,v,s,k]=[Math.sin(-a),Math.cos(-a),Math.sin(b),Math.cos(b)];dev.quaternion.set(v*s,u*k,-u*s,v*k);},[hy,hp]);
 const cs=(w,h)=>J(`(()=>{const c=renderer.domElement;c.width=${w};c.height=${h};return 1;})()`),snap=async n=>{await cs(PW,PH);await vdraw(1);await vshot(O+'_'+n);await cs(480,320);console.log('撮った',O+'_'+n);};
 if(K.includes('stand'))await snap('stand');
 if(K.includes('msg')){await J(`(()=>{banner(ST.name,MISSIONS[stageIdx].area,3.4);return 1;})()`);await vstep(1);await snap('msg');await J(`(()=>{G.bannerT=0;H.banner.style.opacity=0;return 1;})()`);}
 if(K.includes('toast')){await J(`(()=>{toast('トリガーを引いたまま腕を振り、離すと投げる');return 1;})()`);await vstep(1);await snap('toast');await J(`(()=>{G.toastT=0;H.toast.style.opacity=0;return 1;})()`);}
 if(K.includes('size')&&!old)for(const r of [0,2,1]){await J(`(()=>{VRS.rad=${r};vrRadPos();return 1;})()`);if(r!==1)await snap('size'+r);}
 if(K.includes('ads')){for(let k=0;k<4;k++){await p.evaluate(()=>{const v=__vr,V=v.P.pos.constructor,Q=v.VR.hq.constructor,s=v.ADS.s,c=dev.controllers.right,q=new Q(c.quaternion.x,c.quaternion.y,c.quaternion.z,c.quaternion.w),o=new V(.0315,1.2,0).sub(new V(-s.x,s.y,-s.z+.32).applyQuaternion(q));c.position.set(o.x,o.y,o.z);});await vstep(6);}await vstep(30);await snap('ads');await p.evaluate(()=>{dev.controllers.right.position.set(.2,1.0,-.35);});await vstep(20);}
 if(K.includes('lefty')){await J('(()=>{VRS.lefty=true;vrHands();return 1;})()');await vstep(4);await snap('lefty');await J('(()=>{VRS.lefty=false;vrHands();return 1;})()');}
 for(const [k,s] of [['tank','a'],['tank','b'],['apc','a'],['mlrs','a'],['scout','b']])if(K.includes(k+s)){for(let i=0;i<60&&await J('VTanks.size')<4;i++)await vstep(10);
  await J(`(()=>{if(VEH.cur)vehToggle();const t=VEH.list.find(q=>q.kind==='${k}'),w=VKD['${k}'].hw+1;P.pos.set(t.pos.x+Math.cos(t.yaw)*w,t.pos.y,t.pos.z-Math.sin(t.yaw)*w);P.vel.set(0,0,0);return 1;})()`);await vstep(6);await J('(()=>{vehToggle();return 1;})()');await vstep(8);await J(`(()=>{const v=VEH.cur;if(!v)return 0;if(!!v.mg!==${s==='b'})tkSeat();VR.yaw+=wrapPi(v.yaw-P.yaw);return 1;})()`);await vstep(60);await head();await vstep(60);await snap(k+s);}
}
