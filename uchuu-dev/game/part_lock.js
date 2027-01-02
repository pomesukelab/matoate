// ================= ロックオン：誘導ミサイルは、照準を合わせてロックした敵だけを追う =================
// 狙いは寄せない（カメラも銃も砲も、敵には引かれない）。照準のまん中の小さな範囲に敵を入れ続けると、四すみの印が閉じてロックする。ロックしていない敵は追わず、ロックなしで撃つとまっすぐ飛ぶ
// ・壁や建物の向こうの敵にも、同じようにロックできる。弾は、壁をよけて飛んでいく（part_nav.js）。照準の近くにいる、壁の向こうの敵には、小さな◇を出す（見えていない敵に、照準を合わせられるように）
// ・1 体だけロックする物（ハンター、ロケット砲車）：照準を大きく外す、たおれる、まで続く。ほかの敵に照準を合わせ続けると、そちらへ移る
// ・何体もロックする物（マルチロック、スカイフォール）：照準でなぞった敵に次々に付き、1 回の発射で全部に分けて飛ぶ。撃つと消える
// 歩くときの武器で home の付いた物は、どれもここを通る。ロックできる距離は、武器の射程（range）と同じ。飛んでいる途中で敵がたおれても、ほかの敵には移らない
// 印は、スマホと PC では HTML の小さな絵、Quest では同じ絵を板に貼る（車両の照準 part_sight.js と同じやり方）
// n＝同時にロックできる数、t＝1 体にかかる秒、a＝合わせる範囲の広さ（1＝照準の輪の大きさ）、k＝外れたことにする角度（rad）、cl＝撃つと消える
// 表 LKT は patch_lock.py で、武器の一覧（ARSENAL）の前に置く。武器の説明（lkStat）は、ページを開いた瞬間に読まれる。ここに const で置くと、まだ無い物を読んで、ページ全体が「読み込み中」のまま止まる（pub57〜88 で、誘導ミサイルを装備したまま開き直すと起動しなかった）
const LK={on:false,w:null,D:null,L:[],c:null,t:0,g:0,vs:new Map(),nb:0,H:[],hl:[],sv:null,tip:0,el:[],fx:[],v:null},LKH=.2,LKM=6,LKC=[]; // LKH＝◇を出す、照準からの角度（rad。約 11 度）、LKM＝◇の数（照準に近い順）
const _lk0=new V3(),_lk1=new V3(),_lk2=new V3(),_lk3=new V3(),_lk4=new V3(),_lk5=new V3(),_lkq={L:0,a:0,o:0},LKB=[];
// ---- 敵の体のまん中と大きさ（1 倍のとき。高さ、前後、半径）
function lkBody(e){const k=e.type==='queen'&&EN.ok?6:e.def.mesh;let b=LKB[k];if(!b){const S=enSph(e);let y=0,z=0,r=0,q=0;for(const s of S){y+=s[1]/S.length;z+=s[2]/S.length;r+=s[3]/S.length;}for(const s of S)q=Math.max(q,Math.hypot(s[1]-y,s[2]-z));b=LKB[k]=[y,z,r+q*.35];}return b;}
function lkAt(e,o){const b=lkBody(e),s=e.s;return o.set(e.pos.x+Math.sin(e.yaw)*b[1]*s,e.pos.y+b[0]*s,e.pos.z+Math.cos(e.yaw)*b[1]*s);}
// 視線から見た敵：L＝距離、a＝まん中までの角度、o＝体のふちまでの角度（体に重なっていれば 0）
function lkAng(e,o,d){lkAt(e,_lk2);const x=_lk2.x-o.x,y=_lk2.y-o.y,z=_lk2.z-o.z,L=Math.sqrt(x*x+y*y+z*z)||1e-3,c=(x*d.x+y*d.y+z*d.z)/L;_lkq.L=L;_lkq.a=c>-.5?Math.acos(Math.min(1,c)):9;_lkq.o=Math.max(0,_lkq.a-Math.asin(Math.min(1,lkBody(e)[2]*e.s/L)));return _lkq;}
// 見えているか：建物、家、岩（弾と同じ、見えている形で。part_atari.js の atHitB）、橋、地形、地下の壁だけを見る（木、車、がれき、地下の岩や卵（cv）、ほかの敵は、数えない）。ロックできるかどうかではなく、◇を出すかと、見えている敵を先に選ぶために使う
function lkSee(e){const o=camera.position,d=_lk4.subVectors(lkAt(e,_lk3),o),L=d.length()||1e-3,a=VR.on?.3:camOff.dist*.9,m=L-1.6*e.s;d.divideScalar(L);if(m<=a)return true;
  if(atHitB(o,d,a,m)<m&&!AH.b.cv)return false;for(const b of SLABS){const t=rayBox(o,d,b);if(t>a&&t<m)return false;}
  if(CAVE)return !(caveRayLimit(o,d,m)<m);if(TERR.on)for(let i=1;i<12;i++){const t=a+(m-a)*i/12;if(groundY(o.x+d.x*t,o.z+d.z*t)>o.y+d.y*t+.3)return false;}return true;}
// おぼえておく分：1 コマに 3 体までずつ調べて、.2 秒あまり使う
function lkVs(e){let m=LK.vs.get(e);if((!m||time>=m.t||time<m.t-1)&&LK.nb<3){LK.nb++;if(!m){if(LK.vs.size>120)LK.vs.clear();LK.vs.set(e,m={v:true,t:0});}m.v=lkSee(e);m.t=time+.2+LK.nb*.03;}return m?m.v:true;}
// ---- いま、ロックできる武器を使っているか
function lkSpec(){const v=VEH.cur,w=v||W.st[W.cur];if(G.state!=='playing'||P.downT>0||P.downed||(v?v.kind!=='mlrs'||v.mg||v.dead||!VTanks.has(v)||!coAuth(v):!w||!w.home))return null;
  if(LK.w!==w){lkOff();LK.w=w;const q=v?LKT.car:w.multi?LKT.multi:LKT.one;LK.D={n:q.n||w.count||1,t:q.t*(1-(v?0:w.lv||0)*.004),a:q.a,k:q.k,R:q.R||w.range,cl:!!q.cl};}return LK.D;}
const lkHas=e=>{for(const l of LK.L)if(l.e===e)return true;return false;};
function lkFrame(dt){const D=lkSpec();if(!D){if(LK.on)lkOff();return;}LK.on=true;const o=_lk0,d=_lk1;if(VR.on){VR.R.getWorldPosition(o);d.copy(VR.aim);}else{o.copy(camera.position);aimDir(d);}
  if(!SG.W){const z=viewSize();SG.W=z[0];SG.H=z[1];}const px=2*Math.tan(camera.fov*Math.PI/360)/SG.H,a=D.a*(VR.on?.052:Math.max(18*px,.03)),R=D.R+(VR.on?0:camOff.dist); // スマホと PC では、画面のまん中の輪（半径 18px）の中。距離はカメラから測るので、後ろに下がっている分を足す
  // 続いているロック：外れた、遠い、たおれた。壁の向こうへ隠れても続く
  LK.nb=0;for(let i=LK.L.length-1;i>=0;i--){const l=LK.L[i],e=l.e;l.s+=dt;if(e.dead||e.hidden){LK.L.splice(i,1);continue;}const q=lkAng(e,o,d);l.o=q.o/a+q.a*1.5;l.on=q.o<=a*.35;l.x=q.o>D.k||q.L>R*1.15?l.x+dt:0;if(l.x>.35){LK.L.splice(i,1);lkSnd(-1);}}
  // 次にロックする敵：照準にいちばん近い 1 体。同じくらいなら、見えている敵を先にする（.9）。閉じかけている敵は、合わせる範囲にいる間は変えない（.8。敵が固まっていると、手のふるえで次々に入れかわって、いつまでも閉じない）
  let b=null,bs=1e9,n=0;const H=LK.H,full=D.n>1&&LK.L.length>=D.n;H.length=0;for(const e of enemies){if(e.dead||e.hidden)continue;const q=lkAng(e,o,d);if(q.L>R||q.a>LKH&&q.o>a)continue;const c=LKC[n]||(LKC[n]={e:null,a:0,o:0});n++;c.e=e;c.a=q.a;c.o=q.o;}
  if(!full)for(let i=0;i<n;i++){const c=LKC[i];if(c.o>a||lkHas(c.e))continue;const s=c.o/a+c.a*1.5-(c.e===LK.c?.8:0)+(lkVs(c.e)?0:.9);if(s<bs){bs=s;b=c.e;}}
  for(let i=0;i<n;i++){const c=LKC[i];if(lkVs(c.e))continue;let j=H.length;while(j>0&&H[j-1].a>c.a)j--;if(j<LKM){H.splice(j,0,c);if(H.length>LKM)H.length=LKM;}}
  if(b&&D.n<2&&LK.L.length&&(LK.L[0].on||bs>LK.L[0].o+(lkVs(LK.L[0].e)?0:.9)-.2))b=null; // 移るのは、いまの敵から照準が外れていて、次の敵のほうがはっきり近いとき（見えない敵の分の .9 は、両方に足して比べる）
  if(b&&b===LK.c){LK.g=0;LK.t+=dt/D.t;if(LK.t>=1){if(D.n<2)LK.L.length=0;LK.L.push({e:b,s:0,o:0,x:0,on:true});LK.c=null;lkSnd(LK.L.length);}}
  else if(b||!LK.c||LK.c.dead||LK.c.hidden||(LK.g+=dt)>.15){LK.c=b;LK.t=LK.g=0;} // 指や手がふるえて一瞬外れても、はじめからにはしない
  lkDraw(dt);}
function lkOff(){LK.on=false;LK.w=LK.D=LK.c=LK.sv=null;LK.L.length=LK.fx.length=0;LK.t=LK.g=0;LK.vs.clear();LK.H.length=LKC.length=0;for(const m of LK.el)m.c.hidden=true;for(const h of LK.hl)h.c.hidden=true;if(LK.v)LK.v.g.visible=false;}
// ---- 撃つ
function lkTake(w){const L=[];if(LK.w===w)for(const l of LK.L)if(!l.e.dead&&!l.e.hidden)L.push(l.e);if(L.length){if(LK.D.cl){LK.L.length=0;for(const e of L)LK.fx.push({e,t:0});}}else if(!LK.tip&&enemies.some(e=>!e.dead&&!e.hidden&&e.pos.distanceTo(P.pos)<w.range)){LK.tip=1;toastSafe('敵に照準を合わせ続けると、ロックオンします');}return L;}
const lkNid=n=>n?NET.guest?NET.emap&&NET.emap.get(n)||null:enemies.find(x=>x.nid===n)||null:null;
// 相方へ送る分の続き：8・9＝手榴弾の印、10＝飛ぶ秒数（どちらも使わない）、11＝追っている敵の番号、12〜＝真上に上がる物の、落ちる所。前の版の相手は、読まずにまっすぐ飛ばす
const lkNet=(e,up,ap)=>e||up?[0,0,0,e&&e.nid||0,...(up?[1,rd2(ap.x),rd2(ap.y),rd2(ap.z)]:[])]:[];
function lkVis(a,r){const e=lkNid(+a[11]||0);if(e||+a[12])Object.assign(r,{home:true,tgt:e,life:5});if(+a[12]){r.up=true;r.ap=new V3(+a[13]||0,+a[14]||0,+a[15]||0);}return r;}
// ---- 飛んでいる間：追うのは、撃ったときにロックしていた敵だけ
function lkFly(r,dt){const e=r.tgt;if(e.dead||e.hidden){r.tgt=null;return;}const v=lkAt(e,_lk5).sub(r.pos);v.multiplyScalar(r.spd/(v.length()||1));r.vel.lerp(v,Math.min(1,dt*3.2));r.vel.setLength(r.spd);}
const lkAp=(h,p)=>{const q=p.clone();if(!h.kind)q.y=floorAt(q.x,q.z);q.x+=rand(-3,3);q.z+=rand(-3,3);return q;}; // ロックなしのときに落ちる所（空へ向けて撃ったときは、いちばん遠くの地面）
function lkUp(r,o){const e=r.tgt;if(e){if(e.dead||e.hidden){r.tgt=null;r.ap.y=floorAt(r.ap.x,r.ap.z);}else lkAt(e,r.ap);}return o.copy(r.ap);} // 真上に上がる物。たおれたら、最後にいた所へ落ちる
// ロケット砲車：弧の終わりを、ロックした敵に合わせて動かす。筒の向きと、照準の点は動かさない
const lkCar=()=>LK.D&&LK.w===VEH.cur&&LK.L.length?LK.L[0].e:null;
function lkMl(A){const e=LK.sv=lkCar();if(!e)return A;lkAt(e,_lk5);A[6]=_lk5.x;A[7]=_lk5.y;A[8]=_lk5.z;A[9]=.75+Math.hypot(_lk5.x-A[0],_lk5.z-A[2])/66;A[10]=e.nid||0;return A;}
function lkTo(a,vis){const r=rockets[rockets.length-1],e=vis?lkNid(a[10]):LK.sv;if(!e)return;r.tgt=e;const q=RND$()*6.283,s=Math.sqrt(RND$())*Math.min(1.6,lkBody(e)[2]*e.s*.5);r.lo=[Math.sin(q)*s,Math.cos(q)*s];}
function lkPath(r,dt){const e=r.tgt,[a,,c,p]=r.path,k=1-Math.exp(-dt*9);if(e&&(e.dead||e.hidden)){r.tgt=null;r.ly=floorAt(p.x,p.z);}if(r.tgt){lkAt(e,_lk5);p.x+=(_lk5.x+r.lo[0]-p.x)*k;p.y+=(_lk5.y-p.y)*k;p.z+=(_lk5.z+r.lo[1]-p.z)*k;}else p.y+=(r.ly-p.y)*k;const x=p.x-a.x,z=p.z-a.z,L=Math.hypot(x,z);c.set(p.x-x*.1,p.y+L*.30+9,p.z-z*.1);}
// ---- 音：ロックは短く 2 つ、何体もロックする物は 1 つずつ高くなる。外れたときは低く 1 つ
function lkSnd(n){if(n<0){tn({f:820,f2:520,dur:.09,type:'triangle',vol:.07});return;}const f=LK.D.n>1?1500+n*130:1900;tn({f,dur:.05,type:'triangle',vol:.13});if(LK.D.n<2)setTimeout(()=>tn({f:2500,dur:.07,type:'triangle',vol:.13}),70);if(VR.on)vrBuzz('gun',.35,40);}
// ---- 印の絵：h＝かぎ形のまん中からの距離、p＝閉じぐあい（0〜1）、k＝ロックしたか
function lkPaint(x,S,h,p,k,w){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,S,S);x.translate(S/2,S/2);x.lineCap='butt';x.lineJoin='miter';const g=h*(1+(1-p)*.9),a=h*.5;x.beginPath();for(const i of [-1,1])for(const j of [-1,1]){x.moveTo(i*(g-a),j*g);x.lineTo(i*g,j*g);x.lineTo(i*g,j*(g-a));}
  x.strokeStyle='rgba(6,8,6,.55)';x.lineWidth=w*2.1;x.stroke();x.strokeStyle=k===2?'#fff':k?SGH:SGC;x.lineWidth=w;x.stroke();}
const LKO=[];
function lkDraw(dt){const O=LKO;O.length=0;for(const l of LK.L)O.push([l.e,1,1,1,l]);if(LK.c&&LK.t>.04)O.push([LK.c,Math.min(1,LK.t),0,Math.min(1,LK.t*4),null]);for(let i=LK.fx.length-1;i>=0;i--){const f=LK.fx[i];f.t+=dt/.3;if(f.t>=1||f.e.dead)LK.fx.splice(i,1);else O.push([f.e,1-f.t*.4,1,1-f.t,null]);}
  if(VR.on){lkVr(O);return;}if(O.length||LK.H.length)camera.updateMatrixWorld();const W=SG.W,Hh=SG.H,tg=Math.tan(camera.fov*Math.PI/360),mn=Math.min(W,Hh),lo=VEH.cur?clamp(mn*.026,10,14):clamp(mn*.036,14,18),hi=clamp(mn*.046,18,30),dp=Math.min(3,window.devicePixelRatio||1);
  for(let i=0;i<Math.max(O.length,LK.el.length);i++){const q=O[i];let m=LK.el[i];if(!q){if(!m.c.hidden)m.c.hidden=true;continue;}
    const e=q[0],p=lkAt(e,_lk2).applyMatrix4(camera.matrixWorldInverse),z=-p.z,x=p.x/z/(tg*camera.aspect),y=p.y/z/tg,off=z<.3||Math.abs(x)>1||Math.abs(y)>1;if(off){if(m)m.c.hidden=true;continue;}
    if(!m){const c=document.createElement('canvas');c.className='hud lkm';c.style.cssText='left:0;top:0;will-change:transform';H.cross.parentNode.insertBefore(c,H.cross);m=LK.el[i]={c,key:'',S:0};}
    const h=Math.round(clamp(lkBody(e)[2]*e.s*.8/z/tg*Hh/2,lo,hi)/2)*2,k=q[2]?q[4]&&q[4].s<.09?2:1:0,pr=Math.round(q[1]*14)/14,S=Math.ceil(h*4+8),key=[h,k,pr,dp].join();
    if(key!==m.key){m.key=key;const s=Math.round(S*dp);if(m.c.width!==s){m.c.width=m.c.height=s;m.c.style.width=m.c.style.height=S+'px';}m.S=S;lkPaint(m.c.getContext('2d'),s,h*dp,pr,k,(k?2.3:1.8)*dp);}
    m.c.hidden=false;m.c.style.opacity=q[3];m.c.style.transform=`translate3d(${((x*.5+.5)*W-m.S/2).toFixed(1)}px,${((.5-y*.5)*Hh-m.S/2).toFixed(1)}px,0)`;}
  // ◇：壁の向こうの敵。照準から離れるほど、うすくする。ロックした敵は赤
  for(let i=0;i<Math.max(LK.H.length,LK.hl.length);i++){const q=LK.H[i];let m=LK.hl[i];if(!q){if(!m.c.hidden)m.c.hidden=true;continue;}const p=lkAt(q.e,_lk2).applyMatrix4(camera.matrixWorldInverse),z=-p.z,x=p.x/z/(tg*camera.aspect),y=p.y/z/tg;if(z<.3||Math.abs(x)>1||Math.abs(y)>1){if(m)m.c.hidden=true;continue;}
    if(!m){const c=document.createElement('i');c.className='hud lkh';c.style.cssText='left:0;top:0;width:7px;height:7px;margin:-5px 0 0 -5px;border:1.5px solid;box-shadow:0 0 0 1px rgba(6,8,6,.5);will-change:transform';H.cross.parentNode.insertBefore(c,H.cross);m=LK.hl[i]={c,k:-1};}
    const k=lkHas(q.e)?1:0;if(k!==m.k){m.k=k;m.c.style.borderColor=k?SGH:SGC;}m.c.hidden=false;m.c.style.opacity=k?.95:clamp(1.1-q.a/LKH*.65,.45,.9).toFixed(2);m.c.style.transform=`translate3d(${((x*.5+.5)*W).toFixed(1)}px,${((.5-y*.5)*Hh).toFixed(1)}px,0) rotate(45deg)`;}}
// ---- Quest：同じ絵を板に貼り、敵のいる所に置く（大きさは、見た目で 2〜4 度）。照準器の中にも写る
// 奥行きだけを 1.4m にして描く：木や車やほかの敵ごしには見え、手もとの銃と照準器には隠れる（隠さないと、照準器の中の印と二重に見える）
const lkNear=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z=gl_Position.w*(projectionMatrix[3][2]/1.4-projectionMatrix[2][2]);');};
function lkMake(){if(LK.v)return LK.v;const V=LK.v={g:new THREE.Group(),m:[],h:[],T:[]};for(const k of [0,1]){const [c,x]=cv(128,128),t=new THREE.CanvasTexture(c);t.anisotropy=2;lkPaint(x,128,52,1,k,k?8:6);const m=vrFlat(new THREE.PlaneGeometry(1,1),0xffffff,1,51);m.material.map=t;m.material.toneMapped=false;m.material.depthTest=true;m.material.onBeforeCompile=lkNear;V.T.push(m.material);if(!k)V.geo=m.geometry;}
  {const [c,x]=cv(64,64),t=new THREE.CanvasTexture(c);x.translate(32,32);x.rotate(Math.PI/4);x.strokeStyle='rgba(6,8,6,.55)';x.lineWidth=11;x.strokeRect(-14,-14,28,28);x.strokeStyle=SGC;x.lineWidth=6;x.strokeRect(-14,-14,28,28);const m=V.T[0].clone();m.map=t;m.toneMapped=false;m.depthTest=true;m.opacity=.8;m.onBeforeCompile=lkNear;V.T.push(m);} // ◇
  for(let i=0;i<10+LKM;i++){const m=new THREE.Mesh(V.geo,V.T[i<10?i&1:2]);m.renderOrder=51;m.frustumCulled=false;m.visible=false;m.layers.mask=7;(i<10?V.m:V.h).push(m);V.g.add(m);}V.g.visible=false;scene.add(V.g);return V;}
function lkVr(O){const V=LK.v,Q=LK.H;if(!O.length&&!Q.length){if(V)V.g.visible=false;return;}lkMake().g.visible=true;const M=LK.v.m;LK.v.h.forEach((m,i)=>{const q=Q[i];if(m.visible=!!q){const L=Math.max(.5,lkAt(q.e,m.position).distanceTo(camera.position));m.quaternion.copy(camera.quaternion);m.scale.setScalar(L*.024);}});for(let i=0;i<M.length;i++){const m=M[i],q=O[i];m.visible=!!q;if(!q)continue;const e=q[0],L=Math.max(.5,lkAt(e,m.position).distanceTo(camera.position)),h=clamp(lkBody(e)[2]*e.s*.8/L,.018,.034);
    m.material=LK.v.T[q[2]];m.quaternion.copy(camera.quaternion);m.scale.setScalar(h*L*2.46*(1+(1-q[1])*.9)*(q[4]?1+Math.max(0,.12-q[4].s)*2.5:1));}}
function lkWarm(show,tiny){const g=lkMake().g;tiny(g);show(g.children[0]);show(g.children[1]);show(g.children[10]);} // 初めて出たときに止まらないよう、出撃の読み込みの終わりに 1 回描いておく
// ---- 武器の説明の数字
function lkStat(w){const q=w.multi?LKT.multi:LKT.one;return[['威力',Math.round(w.dmg)+(w.count>1?' × '+w.count:'')],['弾数',w.mag],['リロード',w.reload.toFixed(1)+' 秒'],['ロックの距離',w.range+' m'],['ロックの時間',(q.t*(1-(w.lv||0)*.004)).toFixed(1)+' 秒'],['ロックの数',(q.n||w.count)+' 体'],['爆発',w.radius+' m']];}
