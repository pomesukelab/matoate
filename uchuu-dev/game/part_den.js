// ================= 区画ごとの電気（停電の街に、灯りがもどる・消える） =================
// 街を、道のまん中で切った 56m の区画（12×12）に分け、区画ごとに電気が来ているかを 1 ビットで持つ（PWU、patch_den.py）。窓、店、看板、街灯、信号、自動販売機は、頂点の計算で自分の区画を調べるので、描く手間はほとんど変わらない
// 道と壁に落ちる街灯の光は、スマホと PC は明るさの絵 GLT、Quest は奥まりの絵の 3 つめの色に、区画の分だけ塗る
// denAll(1か0) 全部、denSet(列, 行, 1か0) 1 区画、denNami(一覧, 秒の倍率) 順番に（一覧は [秒, 列, 行, 1か0]）、denMabataki(回) 街じゅうの灯りが一度またたく、denOff() 片づけ（作戦の off から）
const DEN={up:0,b:new Uint16Array(12),k:1,q:[],t:0,bl:0,dt:0,dy:0,gx:0,gy:0,far:0};
function denI(v){return Math.max(0,Math.min(11,Math.floor((v+326)/56)));}
function denOn(x,z){return (PWU.value[denI(z)]>>denI(x)&1)===1;}
// 区画の 1 ビットを、計算式へ渡す。またたいて消えているあいだ（k=0）は、全部 0
function denShow(){const D=DEN,k=D.k>.5;for(let j=0;j<12;j++)PWU.value[j]=k?D.b[j]:0;if(GLP.w){GLP.x=D.gx*(k?1:0);GLP.y=D.gy*(k?1:0);}FU.fEm.value=k?D.far:0;}
// 街灯の光だまり。v：塗るか消すか。i・j が無ければ、全部を塗り直す
function denLamp(i,j,v){const D=DEN,all=i==null;if(QUEST||VR.on){D.dy=1;return;}if(!GLP.w||!GLS.E||!GLT.image.data)return;const S=GLS.S,W=S/2,T=GLT.image.data;
  if(all){GLS.E.fill(0);T.fill(0);GLS.P.clear();}
  for(const it of BK.lamp.items){if(!it.alive||!all&&(denI(it.x)!==i||denI(it.z)!==j))continue;const on=all?D.b[denI(it.z)]>>denI(it.x)&1:v;if(on){if(GLS.P.has(it))continue;const p=[Math.floor(it.x+Math.sin(it.yaw)*1.55+W),Math.floor(it.z+Math.cos(it.yaw)*1.55+W)];GLS.P.set(it,p);glPut(p[0],p[1],1);}else glOff(it);}
  for(const b of buildings){if(!b.sp||b.state)continue;const a=denI((b.minX+b.maxX)/2),c=denI((b.minZ+b.maxZ)/2);if(!all&&(a!==i||c!==j))continue;if(all?D.b[c]>>a&1:v)glShop(b);else if(!all){const R=[b.minX-8,b.maxX+8,b.minZ-8,b.maxZ+8].map(q=>clamp(Math.round(q+W),0,S-1));for(let z=R[2];z<=R[3];z++)for(let x=R[0];x<=R[1];x++)T[(z*S+x)*4+1]=0;}}
  if(all&&D.ex)D.ex();D.dy=1;}
function denUp(){const D=DEN;if(!D.up){D.up=1;D.b.fill(4095);D.k=1;D.q.length=0;D.bl=0;D.gx=GLP.x;D.gy=GLP.y;D.far=FU.fEm.value;}}
function denAll(v){denUp();DEN.b.fill(v?4095:0);denShow();denLamp();}
function denSet(i,j,v){const D=DEN,b=1<<i;denUp();if(!!(D.b[j]&b)===!!v)return;D.b[j]^=b;denShow();denLamp(i,j,v);}
function denNami(L){denUp();DEN.q=L.slice().sort((a,b)=>a[0]-b[0]);DEN.t=0;}
function denMabataki(n){denUp();DEN.bl=n||1;DEN.dt=0;}
function denFrame(dt){const D=DEN;if(!D.up)return;
  if(D.q.length){D.t+=dt;while(D.q.length&&D.q[0][0]<=D.t){const [,i,j,v,f]=D.q.shift();if(f){const b=1<<i;D.b[j]=v?D.b[j]|b:D.b[j]&~b;denShow();}else{D.b[j]=v?D.b[j]&~(1<<i):D.b[j]|1<<i;denSet(i,j,v);if(D.on)D.on(i,j,v);}}} // f：窓だけを、ちらつかせる（道の明るさは塗り直さない）
  if(D.bl>0){D.dt+=dt;const u=D.dt%.62,k=u<.16||u>.24&&u<.34?0:1;if(k!==D.k){D.k=k;denShow();}if(D.dt>.62*D.bl){D.bl=0;if(!D.k){D.k=1;denShow();}}}
  if(D.dy&&(D.dw=(D.dw||0)-dt)<=0){D.dy=0;D.dw=VR.on||QUEST?.5:.13;if(VR.on||QUEST){if(VL.on&&VL.ao.image.data){vlLamps(VL.ao.image.data,512,256);VL.ao.needsUpdate=true;}}else GLT.needsUpdate=true;}}
function denOff(){const D=DEN;if(!D.up)return;D.up=0;D.q.length=0;D.on=null;PWU.value.fill(4095);if(GLP.w){GLP.x=D.gx;GLP.y=D.gy;}}
