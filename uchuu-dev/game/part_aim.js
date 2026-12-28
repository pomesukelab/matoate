// ================= 構える：銃を目の前に持ってくると、照準器が目に合う =================
// 手のコントローラーには銃床がないので、照準器を目の高さにぴたりと止めておくのは難しい。そこで、目の近くまで来たら、
// 銃の「場所」だけを目に寄せる（向きは手のまま。弾の飛ぶ向きは変わらない）。寄せる量は、近いほど大きくなる
// 場所は銃の座標（x＝左、y＝上、z＝銃口の向き、原点は握り）で決める。a,b＝照準器から目までの、近いとき・遠いときの距離
const ADS={k:0,on:false,seen:false,eye:1,base:new V3(),off:new V3(),eyes:[new V3(),new V3()],dist:0,lat:0,s:null},ADSV=[new V3(),new V3()],ADSQ=new Q();
const adsFall=(v,a,b)=>{const t=clamp((b-v)/(b-a),0,1);return t*t*(3-2*t);}; // a より小さければ 1、b より大きければ 0
// 照準器のない銃の、のぞく線の高さ（照星の少し上）と、後ろの端。決めていない銃は、真ん中の一番高い所の少し上。上が広い物（箱型のミサイル、無線機）ほど、前が見えるように高くする
const ADSI={BS:[.1200,.010],WH:[.1262,.004]};
function adsTop(c){const p=c.m.geometry.attributes.position;let y=0,w=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))<.012&&p.getZ(i)>-.05&&p.getY(i)>y)y=p.getY(i);
  for(let i=0;i<p.count;i++){const h=p.getY(i);if(h>y-.03&&h<y+.004&&p.getZ(i)>-.15)w=Math.max(w,Math.abs(p.getX(i)));}return y+.006+clamp((w-.02)*.7,0,.06);}
function adsSight(c,w,key){
  if(!c||!w)return null;if(c.ads!==undefined)return c.ads;const H=c.h.meta;let s=null;
  if(H.throw)s=null;
  else if(H.holo)s={x:0,y:H.holo.y,z:H.holo.z,a:.160,b:.240,see:true};
  else if(H.scope){const r=H.scope.r;s={x:0,y:H.scope.y,z:H.scope.z,a:r>.025?.135:.085,b:r>.025?.180:.115,see:true,r,zf:H.scope.zf};}
  else if(w.model==='rl'){const R=H.mz[1]-.06;s={side:R+.03,x:0,y:H.mz[1]+.046,z:.0094,a:.080,b:.125,see:true,r:.0122,fov:11,ret:'rl'};} // 筒の左に付いた照準器
  else if(w.model==='ml'&&H.sup&&H.sup.z0>.2){c.m.geometry.computeBoundingBox();s={side:c.m.geometry.boundingBox.max.x-.0290,x:0,y:H.mz[1]+.044,z:-.0398,a:.080,b:.125,see:true,r:.0148,fov:15,ret:'ml'};}
  else{const q=ADSI[key]||[adsTop(c),.010];s={x:0,y:q[0],z:q[1],a:.150,b:.230,see:false};}
  if(s&&s.ret)renderer.initTexture(adsRet(s.ret)); // のぞいた瞬間に絵を作らないように、先に送っておく
  return c.ads=s;}
const adsNow=()=>{const w=W.st[W.cur],c=FPR.cur,s=c&&FPR.key===fpKey(w)&&!VEH.cur?adsSight(c,w,FPR.key):null;
  if(s&&s.side){const m=VRS.lefty?-1:1;s.x=s.side*m;c.g.scale.x=m;}return s;}; // 左利きは、ロケット砲とミサイルの左右を入れ替える（そのままだと、左目でのぞいたときに筒が右目をふさぐ。筒の文字は裏返る）
function adsEyes(vs){if(vs.length<2){const p=vs[0].transform.position;for(const e of ADS.eyes)e.set(p.x,p.y,p.z);return;}for(const v of vs){const p=v.transform.position;ADS.eyes[v.eye==='left'?0:1].set(p.x,p.y,p.z);}}
// 毎コマ、手の場所を読んだあとに呼ぶ
function adsTick(dt){
  const s=ADS.s=adsNow(),on=ADS.on;let t=0;
  if(s&&VRS.ads&&VR.R.visible&&(VR.lobby||G.state==='playing'&&P.downT<=0&&!P.downed&&!UI.view)&&!VR.loading&&(FPR.rl||0)<.3){ // 作戦室でも、手に持った銃で試せる
    const q=ADSQ.copy(VR.R.quaternion).conjugate(),v=ADSV[0],an=Math.acos(clamp(-v.set(0,0,-1).applyQuaternion(VR.hq).applyQuaternion(q).z,-1,1)),dom=VRS.lefty?0:1;let bl=1e9,X=0,Y=0,d=0,bi=dom;
    for(let i=0;i<2;i++){if(on&&i!==ADS.eye)continue;v.copy(ADS.eyes[i]).sub(VR.R.position).applyQuaternion(q);const x=-v.x-s.x,y=v.y-s.y,l=Math.hypot(x,y),m=l*(i===dom?.8:1);if(m<bl){bl=m;X=x;Y=y;d=s.z+v.z;bi=i;ADS.lat=l;}}
    t=d>.01?adsFall(ADS.lat,on?.095:.050,on?.170:.125)*adsFall(an,on?.56:.38,on?.84:.62)*adsFall(d,on?.64:.56,on?.78:.70):0;ADS.eye=bi;ADS.dist=d;
    if(t>0){const e=clamp(s.a+(d-s.a)*(s.r?.28:.40),Math.min(d,s.a),s.b);ADS.base.set(-X*.9,Y*.9,d-e).applyQuaternion(VR.R.quaternion);}} // 目が、のぞく線の上の e だけ後ろに来るまで動かす。横と縦は 1 割残す（顔に貼り付いたように見えないように）
  ADS.k+=(t-ADS.k)*(1-Math.exp(-dt*(t>ADS.k?15:11)));if(ADS.k<.002)ADS.k=0;
  if(!on&&ADS.k>.55){ADS.on=ADS.seen=true;vrBuzz('gun',.28,18);if(VR.two)vrBuzz('sup',.2,18);}else if(on&&ADS.k<.3)ADS.on=false;
  if(s&&!ADS.seen&&VRS.ads&&G.state==='playing'&&G.time>15&&P.downT<=0&&!(G.bannerT>0)&&!(G.toastT>0)){ADS.seen=true;toast('銃を目の前に構えると、照準器をのぞいて狙える');G.toastT=5;} // まだ一度ものぞいていなければ、1 回だけ知らせる
  ADS.off.copy(ADS.base).multiplyScalar(ADS.k);
  const u=FPU.uCut.value;if(ADS.k>0){const v=ADSV[1].set(0,.80,-.60).applyQuaternion(VR.R.quaternion).applyAxisAngle(ADSV[0].set(0,1,0),VR.yaw);u.set(v.x,v.y,v.z,1-ADS.k);}else u.set(0,0,0,1);
}
// 照準器のレンズ：のぞいたときだけ、拡大した景色を描く（狙撃銃は前からある仕組み。ファルコン、ロケット砲、ミサイルにも広げる）
const ADSR={};
function adsRet(k){ // ロケット砲とミサイルの、照準器の中の印
  if(ADSR[k])return ADSR[k];const [c,x]=cv(256,256),ln=(...a)=>{x.beginPath();for(let i=0;i<a.length;i+=4){x.moveTo(a[i],a[i+1]);x.lineTo(a[i+2],a[i+3]);}x.stroke();};
  if(k==='rl'){x.strokeStyle='rgba(255,62,34,.95)';x.lineWidth=2.6;x.beginPath();x.arc(128,128,30,0,7);x.stroke();ln(128,60,128,98,128,158,128,196,60,128,98,128,158,128,196,128);x.lineWidth=1.8;ln(22,128,40,128,216,128,234,128,128,22,128,40,128,216,128,234);x.fillStyle='#ff4628';x.beginPath();x.arc(128,128,3.2,0,7);x.fill();}
  else{x.strokeStyle='rgba(96,255,140,.95)';x.lineWidth=3;for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])ln(128+a*70,128+b*70,128+a*46,128+b*70,128+a*70,128+b*70,128+a*70,128+b*46);ln(128,114,128,142,114,128,142,128);x.lineWidth=2;ln(26,128,44,128,212,128,230,128);}
  for(let i=0;i<14;i++){x.strokeStyle='rgba(0,0,0,'+(.8*Math.pow(1-i/14,2)).toFixed(3)+')';x.lineWidth=2;x.strokeRect(i*2,i*2,256-i*4,256-i*4);}return ADSR[k]=new THREE.CanvasTexture(c);}
// 四角い接眼部に合わせた、角の丸いレンズ（大きさは丸いレンズと同じ .038）
const ADSG=(()=>{const R=.038,c=.007,s=new THREE.Shape();s.moveTo(-R+c,-R);s.lineTo(R-c,-R);s.quadraticCurveTo(R,-R,R,-R+c);s.lineTo(R,R-c);s.quadraticCurveTo(R,R,R-c,R);s.lineTo(-R+c,R);s.quadraticCurveTo(-R,R,-R,R-c);s.lineTo(-R,-R+c);s.quadraticCurveTo(-R,-R,-R+c,-R);const g=new THREE.ShapeGeometry(s,3),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/R/2+.5,p.getY(i)/R/2+.5);return g;})();
function adsLens(s){ // 銃に、レンズの板を置く
  const g=VSC.g,k=s.r/.038,m=g.children[1].material;if(g.parent!==FPR.gun)FPR.gun.add(g);g.scale.setScalar(k);g.position.set(-s.x,s.y,-s.z-.046*k+.0006);g.children[2].visible=false;
  if(!VSC.geo)VSC.geo=VSC.lens.geometry;VSC.lens.geometry=g.children[1].geometry=s.ret?ADSG:VSC.geo;const t=s.ret?adsRet(s.ret):VSC.ret||(VSC.ret=m.map);if(m.map!==t){if(!VSC.ret)VSC.ret=m.map;m.map=t;}}
