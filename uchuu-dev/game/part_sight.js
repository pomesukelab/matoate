// ================= 車両の照準：武器ごとの印と、狙う向きの決め方 =================
// 砲や機銃の向きは、画面のまん中（Quest では手の先）の、決まった距離の点だけで決める。敵や建物に重なっても、銃も印も勝手には動かない
// 印は、銃が向いている先に、小さな物を 1 つだけ出す（sgMark。砲は四すみのかぎ印と点、機銃は短い線と点）。弾は、印の所に見えている物へ飛ぶ（sgShot）
// 大きさは、スマホで 26 点ほど。前は、大きな照準で「大きすぎます。三人称視点なのでそういったものは必要ありません」、点だけにして「クロスヘアがショボいです」と言われた。武器ごとの照準の形は、武器をのぞいているとき（sgPeer）だけ
// スマホと PC では画面の細かさで描けるように HTML の小さな絵、Quest では同じ形を細い板で作る（sgGeo）
// 単位は m と rad。SGD＝狙いを合わせておく距離（スマホは視点から、Quest は手から）
const SGD={tank:105,apc:92,mg:46,vr:400,vrMg:60},SGC='#ffc21a',SGH='#ff4b3a',SGN='#c9c0ac',SGMC='#dcffe9',SGK0='rgba(4,8,6,.58)';
const SG={on:false,k:'',key:'',p:new V3(),i:0,t:0,z:0,R:0,h:0,r:1,a:0,kk:0,e:false,w:false,d:0,cv:null,W:0,H:0,S:0,ring:null,v:null};
const _g1=new V3(),_g2=new V3(),_g3=new V3(),_gm=new M4(),_go={y:0,p:0},_gh={t:0,b:null};
// ---- 向き
function sgPoint(o,D){if(VR.on)return VR.R.getWorldPosition(o).addScaledVector(VR.aim,D);const c=Math.cos(P.pitch);return o.set(Math.sin(P.yaw)*c,Math.sin(P.pitch),Math.cos(P.yaw)*c).multiplyScalar(D).add(camera.position);}
// 砲の付け根から狙う点への向きを返す。y＝世界の座標での左右、p＝車体から見た上下。車体の傾きや揺れの分は、ここで打ち消される
function sgWant(T,g,D){_gm.copy(T.body.matrixWorld).invert();sgPoint(_g1,VR.on?SGD.vr:D).applyMatrix4(_gm);g.getWorldPosition(_g2).applyMatrix4(_gm);const x=_g1.x-_g2.x,z=_g1.z-_g2.z;_go.y=T.root.rotation.y+Math.atan2(x,z);_go.p=Math.atan2(_g1.y-_g2.y,Math.hypot(x,z));return _go;}
// 車体が傾いたり揺れたりしても、砲の向きを空中で保つ（本物の戦車と同じ）。車体の新しい姿勢が決まったところで、毎コマ呼ぶ
const _hq=new THREE.Quaternion(),_hq2=new THREE.Quaternion(),_hv=new V3();
function sgHold(T,v,me,lo,hi){if(!me||v.mg){T.hy=undefined;return;}_hq.copy(T.root.quaternion).multiply(T.body.quaternion);if(!T.hq)T.hq=new THREE.Quaternion();
  if(T.hy!==undefined){const c=Math.cos(v.pitch),a=v.turYaw-T.hy;_hv.set(Math.sin(a)*c,Math.sin(v.pitch),Math.cos(a)*c).applyQuaternion(T.hq).applyQuaternion(_hq2.copy(_hq).invert());v.turYaw+=wrapPi(v.yaw+Math.atan2(_hv.x,_hv.z)-v.turYaw);v.pitch=clamp(Math.asin(clamp(_hv.y,-1,1)),lo,hi);}
  T.hq.copy(_hq);T.hy=v.yaw;}
// ---- 撃つ向き：印の所に見えている物（敵、地面、建物。何も無ければ遠く）へ、銃口から飛ばす。歩いて撃つときと同じ。敵を探して寄せることはしない
// 前は、銃の線が当たる所に印を出していた。視点は銃より高いので、銃の線に敵が入るたびに、印が画面の上で敵のほうへすべっていた（「まだオートエイムが有効になっています」「機銃もあります」）
// sgFar＝銃口から印までの距離、sgEye＝q を「視点から印への向き」にして、銃口のある所までの距離を返す（それより手前の物は数えない）。SGK＝すぐ近くの物を撃つとき、銃の向きから外してよい角度
const SGK={tank:.21,apc:.21,mg:.38},_g4=new V3(),_g5=new V3();
const sgFar=(v,m)=>sgPoint(_g4,VR.on?v.mg?SGD.vrMg:SGD.vr:SGD[v.mg?'mg':v.kind]||SGD.apc).distanceTo(m);
function sgEye(m,q){q.sub(camera.position).normalize();return Math.max(.2,_g4.copy(m).sub(camera.position).dot(q));}
function sgShot(m,d){const v=VEH.cur,q=_g5.copy(m).addScaledVector(d,sgFar(v,m)),a=sgEye(m,q),h=rayAim(camera.position,q,a,a+600);q.multiplyScalar(h.t).add(camera.position).sub(m);const L=q.length();if(L<.5)return d;q.divideScalar(L);
  const A=SGK[v.mg?'mg':v.kind]||.21,c=q.dot(d);if(c>=Math.cos(A))return d.copy(q);q.addScaledVector(d,-c);if(q.lengthSq()<1e-8)return d;q.normalize();return d.multiplyScalar(Math.cos(A)).addScaledVector(q,Math.sin(A)).normalize();}
const sgMate=(d,A)=>{const a=RP&&RP.ad;if(!Array.isArray(a)||a.length!==3)return d;_g4.set(+a[0]||0,+a[1]||0,+a[2]||0);return _g4.lengthSq()>.5&&_g4.normalize().dot(d)>Math.cos(A+.06)?d.copy(_g4):d;}; // 相方の弾：相方が実際に撃った向き（銃の向きと大きく違うときは、銃の向き）
// 視線が地面か建物に当たる所。敵、車、小物、木は通り抜ける
function sgGround(o,d,a,max){let t=max,b0=null;for(const L of [buildings,SLABS])for(const b of L){if(L===buildings&&b.state!==0)continue;const q=rayBox(o,d,b);if(q>a&&q<t){t=q;b0=b;}}
  const f=q=>o.y+d.y*q-groundY(o.x+d.x*q,o.z+d.z*q);let p=0,s=3;for(let q=s;;q+=s){const e=Math.min(q,t);if(f(e)<0){let l=p,h=e;for(let i=0;i<7;i++){const m=(l+h)/2;if(f(m)<0)h=m;else l=m;}t=h;b0=null;break;}if(e>=t)break;p=e;s=Math.min(s*1.15,12);}
  _gh.t=t;_gh.b=b0;return _gh;}
// ロケット弾を落とす所：視線の先の地面か屋根。壁を見ているときは、その壁の手前の地面。空を見ているときは、いちばん遠く
function sgLand(v){const o=_g1,d=_g2;if(VR.on){VR.R.getWorldPosition(o);d.copy(VR.aim);}else{o.copy(camera.position);aimDir(d);}const h=sgGround(o,d,VR.on?.3:camOff.dist*.9,340),c=Math.hypot(d.x,d.z)||1e-3;let x,z;
  if(h.t<340){const w=h.b&&o.y+d.y*h.t<(h.b.top===undefined?1e9:h.b.top)-.3?2/c:0;x=o.x+d.x*(h.t-w)-v.pos.x;z=o.z+d.z*(h.t-w)-v.pos.z;}else{x=d.x/c*190;z=d.z/c*190;}
  v.wd=clamp(Math.hypot(x,z),17,190);v.wya=Math.atan2(x,z);}
const sgR=d=>(1.2+d*.018)*1.7+3.4; // 落ちる範囲の半径：散らばる広さ＋爆発の強い所
// 武器をのぞいているか：機銃の席でズームしたときと、一人称でズームしたとき。車両を後ろから見ているときと、Quest の席からの眺めは、のぞいていない
const sgPeer=v=>gnrOn(v)||!VR.on&&G.zoom&&v.mg&&CO.zk>.5;
// ---- いまの印：武器、場所、装填の進み、当たったか
function sgState(dt){const v=VEH.cur,T=v&&VTanks.get(v),k=!T||v.dead||P.downT>0||G.state!=='playing'?'':v.mg?'mg':v.kind==='scout'?'':v.kind;SG.on=false;SG.h=G.hitT>0?.14:Math.max(0,SG.h-dt);if(!k){SG.k='';return false;}
  const A=vkAmmo(v),nw=SG.k!==k,rr=A.r?clamp(A.p,0,1):1;SG.kk=nw?0:A.a<SG.a?Math.min(1,SG.kk+(k==='mg'?.3:1)):SG.r<1&&rr===1?-.55:SG.kk*Math.exp(-dt*11);SG.a=A.a;SG.k=k;SG.r=rr;SG.e=!A.r&&A.a<=0;SG.w=false;
  if(k==='mlrs'){if(!T.fp||v.fd===undefined)return false;SG.p.copy(T.fp);SG.d=v.fd;SG.w=v.te>.16;}
  else{if(!(v.mg?mgMuzzle(_g1,_g2):tkMuzzle(_g1,_g2)))return false;SG.p.copy(_g1).addScaledVector(_g2,sgFar(v,_g1));
    if(VR.on){const C=camera.position,a=sgEye(_g1,_g2.copy(SG.p));if(nw||(SG.i^=1)){const t=rayAim(C,_g2,a,a+400).t;SG.t=1/clamp(t,2.5,160);SG.R=t<a+399?t-a:0;}SG.z=nw?SG.t:SG.z+(SG.t-SG.z)*(1-Math.exp(-dt*24));SG.d=1/SG.z;SG.p.copy(C).addScaledVector(_g2,SG.d);}} // Quest：左右の目で二重に見えないよう、奥行きだけを、印の所に見えている物に合わせる（目から見た向きは変わらない）
  return SG.on=true;}
// ---- いつもの印。一辺を 40 に分けた単位。線の並び [太さ,x,y,x,y,…] を返す（y は下が正）。h＝当たった（赤くなって開く）、q＝Quest（遠くて細かい線が消えるので、かぎ印と点だけにする）
// 四すみのかぎ印は、戦車砲と機関砲だけ。ロケット砲車には付けない（ロックオンの印 part_lock.js も四すみのかぎ形で、重なると見分けられない）
function sgLines(k,h,q){const g=k==='tank'||k==='apc',w=h?15:13,y=h?11.5:9.5,P=[],X=(...v)=>P.push(v);
  if(g)for(const a of [-1,1])for(const b of [-1,1])X(1.25,a*w,b*(y-5),a*w,b*y,a*(w-5),b*y);
  if(h)for(const a of [-1,1])for(const b of [-1,1])X(1.5,a*4.6,b*4.6,a*9,b*9);else if(!g){X(1.35,-11.5,0,-5,0);X(1.35,5,0,11.5,0);X(1.35,0,5,0,9);if(k==='mlrs')X(1.35,0,-9,0,-5);}else if(!q){X(1.15,-8.5,0,-4.5,0);X(1.15,4.5,0,8.5,0);X(1.15,0,4.5,0,7.2);}
  return P;}
// スマホと PC の絵。o＝{r 装填の進み, e 弾切れ, h 当たった}。装填の進みは下の棒
function sgMark(x,S,k,o){const u=S/40,h=o.h,c=h?SGH:o.e?SGN:SGMC,g=k==='tank'||k==='apc',P=sgLines(k,h);x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,x.canvas.width,x.canvas.height);x.setTransform(u,0,0,u,x.canvas.width/2,x.canvas.height/2);x.lineCap='butt';x.lineJoin='miter';
  for(const [e,s] of [[1.2,SGK0],[0,c]]){x.strokeStyle=s;for(const q of P){x.lineWidth=q[0]+e;x.beginPath();for(let i=1;i<q.length;i+=2)x[i>1?'lineTo':'moveTo'](q[i],q[i+1]);x.stroke();}}
  for(const [q,s] of [[2.3,SGK0],[1.6,h?SGH:o.e?SGN:SGC]]){x.fillStyle=s;x.beginPath();x.arc(0,0,q,0,7);x.fill();}
  if(o.r<1){const W=g?13:11.5,Y=g?13.2:11.8;x.fillStyle=SGK0;x.fillRect(-W-.6,Y-.6,W*2+1.2,3.2);x.fillStyle=SGC;x.fillRect(-W,Y,W*2*o.r,2);}}
// ---- のぞいたときの絵：S＝一辺（点）を 100 に分けた単位。まん中が狙う所。o＝{c 色, r 装填の進み, e 弾切れ, w 向きを合わせている途中, h 当たった}
function sgPaint(x,S,k,o){const u=S/100,w=2.7;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,x.canvas.width,x.canvas.height);x.setTransform(u,0,0,u,x.canvas.width/2,x.canvas.height/2);x.lineCap='butt';x.lineJoin='miter';const M=(a,b)=>x.moveTo(a,b),L=(a,b)=>x.lineTo(a,b),bz=o.r<1||o.e,A=bz?.5:1;
  const ln=(f,a,q)=>{q=(q||1)*w;x.globalAlpha=a;x.strokeStyle='rgba(6,8,6,.62)';x.lineWidth=q+2.7;x.beginPath();f();x.stroke();x.strokeStyle=o.c;x.lineWidth=q;x.beginPath();f();x.stroke();x.globalAlpha=1;};
  const dot=(r,a)=>{x.globalAlpha=a;x.fillStyle='rgba(6,8,6,.62)';x.beginPath();x.arc(0,0,r+1.4,0,7);x.fill();x.fillStyle=o.c;x.beginPath();x.arc(0,0,r,0,7);x.fill();x.globalAlpha=1;};
  const arc=(r,a,b)=>{M(Math.cos(a)*r,Math.sin(a)*r);x.arc(0,0,r,a,b);},H=Math.PI/2;
  if(k==='pip'){ // 照準器の中：砲が今向いている所。装填中と弾切れは、中のあいた輪。当たると赤い 4 本の線が開く
    const c=o.h?SGH:'#ffb43c',C=q=>{x.beginPath();x.arc(0,0,q,0,7);};if(bz||o.w){C(8.5);x.lineWidth=7;x.strokeStyle='rgba(6,8,6,.6)';x.stroke();x.lineWidth=3.6;x.strokeStyle=c;x.stroke();}else{C(8.4);x.fillStyle='rgba(6,8,6,.62)';x.fill();C(5.6);x.fillStyle=c;x.fill();}
    if(o.h)ln(()=>{for(const a of [-1,1])for(const b of [-1,1]){M(a*17,b*17);L(a*30,b*30);}},1,1.3);return;}
  if(k==='mg'){ // 機銃：銃に付いている鉄の輪の照準（対空用）。まん中の点は、弾の当たる所
    const ir=(w,f)=>{x.lineWidth=w+1.4;x.strokeStyle='rgba(0,0,0,.35)';x.beginPath();f();x.stroke();x.lineWidth=w;x.strokeStyle='#15181a';x.beginPath();f();x.stroke();x.save();x.translate(-w*.16,-w*.2);x.lineWidth=w*.26;x.strokeStyle='rgba(150,160,165,.55)';x.beginPath();f();x.stroke();x.restore();};
    ir(2.1,()=>{for(let i=0;i<4;i++){const c=Math.round(Math.cos(i*H)),n=Math.round(Math.sin(i*H));M(c*12,n*12);L(c*38,n*38);}});ir(2.1,()=>arc(12,0,6.2832));ir(3.6,()=>arc(38,0,6.2832));dot(2.1,1);}
  else{ // 画面の外：砲がまだ向いている側を指す矢
    x.rotate(o.a);ln(()=>{M(-9,-13);L(5,0);L(-9,13);},.9,1.5);x.rotate(-o.a);return;}
  if(o.r<1){const r=45;{x.globalAlpha=.35;x.strokeStyle='#000';x.lineWidth=4.6;x.beginPath();x.arc(0,0,r,0,7);x.stroke();x.globalAlpha=1;x.strokeStyle=o.c;x.lineWidth=2.8;x.beginPath();x.arc(0,0,r,-H,-H+6.2832*o.r);x.stroke();}} // 装填の進み
  if(o.h){const c=o.c;o.c=SGH;ln(()=>{for(const a of [-1,1])for(const b of [-1,1]){M(a*28,b*28);L(a*38,b*38);}},1,1.5);o.c=c;}}
const sgLook=()=>({c:SG.e?SGN:SGC,r:SG.r,e:SG.e,w:SG.w,h:SG.h>0});
// ---- ロケット弾が落ちる範囲：地面に置いた輪。線の太さは、遠くでも画面の上で同じ。筒がまだ向いている途中は、とぎれた輪
function sgMake(){if(SG.ring)return;const g=new THREE.PlaneGeometry(2.3,2.3);g.rotateX(-Math.PI/2);const m=SG.ring=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(SGC)},a:{value:1},s:{value:0}},transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,extensions:{derivatives:true},
    vertexShader:'varying vec2 u;void main(){u=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 u;uniform vec3 c;uniform float a,s;void main(){float r=length(u),w=fwidth(r)+1e-5,q=abs(r-1.)/w,k=mix(1.,smoothstep(-.12,.12,sin(atan(u.y,u.x)*16.)),s),l=(1.-smoothstep(.9,1.9,q))*k,o=(1.-smoothstep(2.,3.6,q))*k;gl_FragColor=vec4(mix(vec3(.015),c,l),max(l,o*.55)*a);if(gl_FragColor.a<.004)discard;}`}));
  m.renderOrder=49;m.frustumCulled=false;m.visible=false;m.layers.mask=7;scene.add(m);}
function sgZone(pr){const on=SG.on&&SG.k==='mlrs';if(!on){if(SG.ring)SG.ring.visible=false;return;}sgMake();const r=SG.ring,U=r.material.uniforms;r.visible=true;r.position.copy(SG.p);r.position.y+=.12;r.scale.setScalar(sgR(SG.d));U.c.value.set(SG.e?SGN:SGC);U.a.value=(SG.r<1||SG.e||SG.w?.5:1)*(pr?1:.7);U.s.value=SG.w?1:0;}
// ---- スマホと PC：視点を決めたあとに、画面の上の場所を求めて絵を動かす
function sgFrame(dt){if(VR.on)return;const v=VEH.cur,T=!!v&&VTanks.has(v);if(T!==COx){COx=T;H.cross.style.visibility=T?'hidden':'';}const on=T&&sgState(dt);if(!T)SG.on=false;const e=SG.cv,tn=Math.tan(camera.fov*Math.PI/360),pr=on&&sgPeer(v);sgZone(pr);gnrFrame(v,pr&&gnrOn(v));const nz=nzMgFrame(v);
  if(!on||nz){if(e&&!e.hidden){e.hidden=true;SG.key='';}return;}
  if(!e){const c=SG.cv=document.createElement('canvas');c.className='hud';c.id='vsight';c.style.cssText='left:0;top:0;will-change:transform';H.cross.parentNode.insertBefore(c,H.cross);}
  if(!SG.W){const z=viewSize();SG.W=z[0];SG.H=z[1];}camera.updateMatrixWorld();const W=SG.W,Hh=SG.H,gs=pr&&gnrOn(v),q=_g1.copy(SG.p).applyMatrix4(camera.matrixWorldInverse),bk=q.z>-.1;let x=q.x/Math.max(.1,-q.z)/(tn*camera.aspect),y=q.y/Math.max(.1,-q.z)/tn,k=gs?'pip':pr?SG.k:SG.k==='mg'?'tmg':'tgn',a=0;const tp=!gs&&!pr;
  if(bk){const m=Math.hypot(q.x,q.y)||1;x=q.x/m*9;y=q.y/m*9;}if(gs)GNR.w=SG.k==='mlrs'?SG.w:bk||Math.hypot(x*W,y*Hh)/2/GNR.R>.045;const px=x*W/2,py=y*Hh/2,m=gs?Math.hypot(px/Math.min(GNR.R*1.16,W/2-16),py/Math.min(GNR.R*1.16,Hh/2-16)):Math.max(Math.abs(x)/.94,Math.abs(y)/.90);if(bk||m>1){x/=m;y/=m;a=Math.atan2(-y*Hh,x*W);k='edge';}
  const mn=Math.min(W,Hh),S=Math.round(k==='edge'?clamp(mn*.14,50,84):tp?clamp(mn*.105,40,60):k==='pip'?clamp(mn*.105,38,64):clamp(mn*.34,120,250)),dp=Math.min(3,window.devicePixelRatio||1),o=sgLook(),key=[k,S,dp,o.c,Math.round(o.r*40),o.e|0,o.w|0,o.h|0,k==='edge'?Math.round(a*12):''].join();
  if(key!==SG.key){SG.key=key;const c=SG.cv,s=Math.round(S*dp);if(c.width!==s){c.width=c.height=s;c.style.width=c.style.height=S+'px';}SG.S=S;o.a=a;if(tp&&k!=='edge')sgMark(c.getContext('2d'),s,SG.k,o);else sgPaint(c.getContext('2d'),s,k,o);}
  SG.cv.hidden=false;SG.cv.style.transform=`translate3d(${((x*.5+.5)*W-SG.S/2).toFixed(1)}px,${((.5-y*.5)*Hh-SG.S/2).toFixed(1)}px,0)${tp&&!reduceMotion&&Math.abs(SG.kk)>.02&&k!=='edge'?` scale(${(1+.24*SG.kk).toFixed(3)})`:''}`;}
// ---- Quest：同じ印を、細い板の集まりで作って、当たる所に置く（絵を貼ると、小さく見えるときにぼやけて、点の色がにごる）。g＝線を太らせる分、装填の棒は別の板
function sgGeo(P,f,g,dot,cl){const v=[],c=[],C=new THREE.Color(),tri=(...q)=>{for(let i=0;i<q.length;i+=2){v.push(q[i]/20,-q[i+1]/20,0);c.push(C.r,C.g,C.b);}};C.set(cl[0]);
  for(const q of P){const w=q[0]*f/2+g;for(let i=1;i+3<q.length;i+=2){const [a,b,x,y]=q.slice(i),l=Math.hypot(x-a,y-b)||1,s=(x-a)/l*w,t=(y-b)/l*w,A=[a-s-t,b-t+s],B=[a-s+t,b-t-s],D=[x+s+t,y+t-s],E=[x+s-t,y+t+s];tri(...A,...B,...D,...A,...D,...E);}}
  C.set(cl[1]);for(let i=0,n=18,R=dot+g;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;tri(0,0,Math.cos(a)*R,Math.sin(a)*R,Math.cos(b)*R,Math.sin(b)*R);}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return G;}
function sgvMake(){if(SG.v)return SG.v;const V=SG.v={m:{},g:new THREE.Group()},add=(g,c,a,o)=>{const m=vrFlat(g,c,a,o);V.g.add(m);return m;};
  for(const k of ['tank','mg','mlrs'])for(const h of [0,1]){if(h&&k==='mlrs')continue;const P=sgLines(k,h,1),a=add(sgGeo(P,1.6,.75,2.1,['#ffffff','#ffffff']),0x050807,.55,51),b=add(sgGeo(P,1.6,0,2.1,h?[SGH,SGH]:[SGMC,SGC]),0xffffff,1,52);b.material.vertexColors=true;V.m[(h?'h':'')+k]=[a,b];}
  const bar=(c,a,o,h)=>{const m=add(new THREE.PlaneGeometry(1,h),c,a,o);m.geometry.translate(.5,0,0);m.position.set(-.65,-.76,0);return m;};V.b0=bar(0x050807,.6,53,.19);V.b1=bar(0xffc21a,1,54,.11);
  scene.add(V.g);V.g.traverse(o=>{if(o.material)o.material.toneMapped=false;});return V;}
function sgVr(dt){const on=VEH.cur?sgState(dt):(SG.k='',SG.on=false),V=SG.v;if(!on){sgZone();if(V)V.g.visible=false;return;}sgvMake();sgZone();const g=SG.v.g,o=sgLook(),d=Math.max(.5,SG.p.distanceTo(camera.position)),M=SG.v.m,h=SG.h>0;g.visible=true;
  const n=SG.k==='mlrs'?h?'hmg':'mlrs':(h?'h':'')+(SG.k==='mg'?'mg':'tank');for(const k in M)M[k][0].visible=M[k][1].visible=k===n;M[n][1].material.color.set(o.e?'#8f8a80':'#ffffff');g.position.copy(SG.p);g.quaternion.copy(camera.quaternion);g.scale.setScalar(d*.027*(1+.18*SG.kk));
  const b=o.r<1;SG.v.b0.visible=SG.v.b1.visible=b;if(b){SG.v.b0.scale.x=1.3;SG.v.b1.scale.x=Math.max(.001,1.3*o.r);}}
function sgOff(){SG.on=false;gnrFrame(null,false);SG.k='';if(SG.ring)SG.ring.visible=false;if(SG.v)SG.v.g.visible=false;if(SG.cv)SG.cv.hidden=true;SG.key='';}
function sgWarm(show,tiny){sgMake();const g=sgvMake().g;tiny(SG.ring);tiny(g);for(const o of g.children)show(o);}
const _sb={};function sgBox(b){_sb.minX=b.minX-.4;_sb.maxX=b.maxX+.4;_sb.minZ=b.minZ-.4;_sb.maxZ=b.maxZ+.4;_sb.top=b.top+2.4;_sb.y0=b.y0;return _sb;} // 視点が通る道を調べるときの、建物の大きさ
