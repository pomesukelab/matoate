// ================= 車両の照準：武器ごとの印と、狙う向きの決め方 =================
// 砲や機銃の向きは、画面のまん中（Quest では手の先）の、決まった距離の点だけで決める。敵や建物に重なっても、銃も印も勝手には動かない
// 印は、いま撃ったら当たる所に、小さな点を 1 つだけ出す（クロスヘアは出さない）。武器ごとの照準の形は、武器をのぞいているとき（sgPeer）だけ：「大きすぎます。三人称視点なのでそういったものは必要ありません」と言われた
// スマホと PC では画面の細かさで描けるように HTML の小さな絵、Quest では同じ絵を板に貼る
// 単位は m と rad。SGD＝狙いを合わせておく距離（スマホは視点から、Quest は手から）
const SGD={tank:105,apc:92,mg:46,vr:400,vrMg:60},SGC='#ffc21a',SGH='#ff4b3a',SGN='#c9c0ac';
const SG={on:false,k:'',key:'',p:new V3(),i:0,t:0,z:0,h:0,r:1,e:false,w:false,d:0,cv:null,W:0,H:0,S:0,ring:null,post:null,v:null};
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
const sgPeer=v=>!VR.on&&G.zoom&&(v.mg||FPV)&&CO.zk>.5;
// ---- いまの印：武器、場所、装填の進み、当たったか
function sgState(dt){const v=VEH.cur,T=v&&VTanks.get(v),k=!T||v.dead||P.downT>0||G.state!=='playing'?'':v.mg?'mg':v.kind==='scout'?'':v.kind;SG.on=false;SG.h=G.hitT>0?.14:Math.max(0,SG.h-dt);if(!k){SG.k='';return false;}
  const A=vkAmmo(v),nw=SG.k!==k;SG.k=k;SG.r=A.r?clamp(A.p,0,1):1;SG.e=!A.r&&A.a<=0;SG.w=false;
  if(k==='mlrs'){if(!T.fp||v.fd===undefined)return false;SG.p.copy(T.fp);SG.d=v.fd;SG.w=v.te>.16;}
  else{if(!(v.mg?mgMuzzle(_g1,_g2):tkMuzzle(_g1,_g2)))return false;if(nw||(SG.i^=1))SG.t=1/clamp(rayWorld(_g1,_g2,.2,400).t,6,160);SG.z=nw?SG.t:SG.z+(SG.t-SG.z)*(1-Math.exp(-dt*24));SG.d=1/SG.z;SG.p.copy(_g1).addScaledVector(_g2,SG.d);} // 当たる物が替わっても、印の奥行きはなめらかに動かす
  return SG.on=true;}
// ---- 絵：S＝一辺（点）。まん中が狙う所。o＝{c 色, r 装填の進み, e 弾切れ, w 向きを合わせている途中, t 距離の文字, b 線の太さ}
function sgPaint(x,S,k,o){const u=S/100,w=o.b||2.7;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,x.canvas.width,x.canvas.height);x.setTransform(u,0,0,u,x.canvas.width/2,x.canvas.height/2);x.lineCap='butt';x.lineJoin='miter';const M=(a,b)=>x.moveTo(a,b),L=(a,b)=>x.lineTo(a,b),bz=o.r<1||o.e,A=bz?.5:1;
  const ln=(f,a,q)=>{q=(q||1)*w;x.globalAlpha=a;x.strokeStyle='rgba(6,8,6,.62)';x.lineWidth=q+2.7;x.beginPath();f();x.stroke();x.strokeStyle=o.c;x.lineWidth=q;x.beginPath();f();x.stroke();x.globalAlpha=1;};
  const dot=(r,a)=>{x.globalAlpha=a;x.fillStyle='rgba(6,8,6,.62)';x.beginPath();x.arc(0,0,r+1.4,0,7);x.fill();x.fillStyle=o.c;x.beginPath();x.arc(0,0,r,0,7);x.fill();x.globalAlpha=1;};
  const arc=(r,a,b)=>{M(Math.cos(a)*r,Math.sin(a)*r);x.arc(0,0,r,a,b);},H=Math.PI/2;
  if(k==='dot'){ // いつもの印：小さな点だけ。装填中は細い輪が進み、当たると赤くなる
    const c=o.h?SGH:o.c,C=(q,a)=>{x.fillStyle=a;x.beginPath();x.arc(0,0,q,0,7);x.fill();};C(11.4,'rgba(6,8,6,.6)');C(7.8,c);if(o.r<1){x.strokeStyle='rgba(6,8,6,.38)';x.lineWidth=8;x.beginPath();x.arc(0,0,27,0,7);x.stroke();x.strokeStyle=c;x.lineWidth=5.4;x.beginPath();x.arc(0,0,27,-H,-H+6.2832*o.r);x.stroke();}
    if(o.h){x.strokeStyle=c;x.lineWidth=5.4;x.beginPath();for(const a of [-1,1])for(const b of [-1,1]){M(a*17,b*17);L(a*25,b*25);}x.stroke();}return;}
  if(k==='tank'){ // 戦車砲：砲手の照準器。山形の先が、砲弾の当たる所
    ln(()=>{for(let i=0;i<4;i++)arc(37,i*H+.26,i*H+H-.26);},A);ln(()=>{M(-27,0);L(-15,0);M(15,0);L(27,0);M(0,20);L(0,31);},A);ln(()=>{M(-10.5,12.5);L(0,0);L(10.5,12.5);},1,1.2);}
  else if(k==='apc'){ // 機関砲：すきまの空いた十字と、四すみのかど
    ln(()=>{M(-29,0);L(-9,0);M(9,0);L(29,0);M(0,9);L(0,29);M(0,-29);L(0,-9);},A);ln(()=>{for(const a of [-1,1])for(const b of [-1,1]){M(a*37,b*25);L(a*37,b*37);L(a*25,b*37);}},A);dot(2.4,1);}
  else if(k==='mg'){ // 機銃：対空の輪の照準。二重の輪と、4 本の細い線
    ln(()=>arc(36,0,6.2832),A);ln(()=>arc(13,0,6.2832),A,.8);ln(()=>{for(let i=0;i<4;i++){const c=Math.cos(i*H),s=Math.sin(i*H);M(c*22,s*22);L(c*36,s*36);}},A,.8);dot(2.3,1);}
  else if(k==='mlrs'){ // ロケット弾：落ちる所の上に立てる、下向きの三角と距離
    x.globalAlpha=bz||o.w?.55:1;x.beginPath();M(0,-1);L(-10,-17);L(10,-17);x.closePath();x.lineWidth=3;x.strokeStyle='rgba(6,8,6,.7)';x.stroke();x.fillStyle=o.w?'rgba(6,8,6,.45)':o.c;x.fill();if(o.w){x.lineWidth=1.8;x.strokeStyle=o.c;x.stroke();}x.globalAlpha=1;
    x.font='900 16px "Zen Kaku Gothic New",sans-serif';x.textAlign='right';x.lineWidth=4;x.lineJoin='round';x.strokeStyle='rgba(6,8,6,.72)';x.strokeText(o.t,-13,-4,34);x.fillStyle=o.c;x.fillText(o.t,-13,-4,34);} // 距離は左に書く（右上は、弾の数の文字と重なる）
  else if(k!=='hit'){ // 画面の外：砲がまだ向いている側を指す矢
    x.rotate(o.a);ln(()=>{M(-9,-13);L(5,0);L(-9,13);},.9,1.5);x.rotate(-o.a);return;}
  if(o.r<1){const r=k==='mlrs'?0:45;if(r){x.globalAlpha=.35;x.strokeStyle='#000';x.lineWidth=4.6;x.beginPath();x.arc(0,0,r,0,7);x.stroke();x.globalAlpha=1;x.strokeStyle=o.c;x.lineWidth=2.8;x.beginPath();x.arc(0,0,r,-H,-H+6.2832*o.r);x.stroke();}
    else{x.fillStyle='rgba(6,8,6,.7)';x.fillRect(-47,3,36,6);x.fillStyle=o.c;x.fillRect(-46,4,34*o.r,4);}} // 装填の進み
  if(o.h&&k!=='mlrs'){const c=o.c;o.c=o.hc||SGH;ln(()=>{for(const a of [-1,1])for(const b of [-1,1]){M(a*28,b*28);L(a*38,b*38);}},1,1.5);o.c=c;}}
const sgLook=()=>({c:SG.e?SGN:SGC,r:SG.r,e:SG.e,w:SG.w,h:SG.h>0,t:SG.e?'弾切れ':SG.r<1?'装填':Math.round(SG.d/5)*5+'m'});
// ---- ロケット弾が落ちる範囲：地面に置いた輪と、低い目線からでも分かる柱。輪の線の太さは、遠くでも画面の上で同じ
function sgMake(){if(SG.ring)return;const g=new THREE.PlaneGeometry(2.3,2.3);g.rotateX(-Math.PI/2);const m=SG.ring=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(SGC)},a:{value:1},s:{value:0},m:{value:0}},transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,extensions:{derivatives:true},
    vertexShader:'varying vec2 u;void main(){u=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 u;uniform vec3 c;uniform float a,s,m;void main(){float r=length(u),w=fwidth(r)+1e-5,q=abs(r-1.)/w,k=mix(1.,smoothstep(-.12,.12,sin(atan(u.y,u.x)*16.)),s);vec2 p=abs(u)/(fwidth(u)+1e-5);
 float l=(1.-smoothstep(.9,1.9,q))*k,o=(1.-smoothstep(2.,3.6,q))*k,t=(1.-smoothstep(.7,1.7,min(p.x,p.y)))*step(.74,r)*step(r,1.),e=(1.-smoothstep(.7,1.7,min(p.x,p.y)))*step(r,.10),b=max(max(l,t*m),e*m),f=m*.14*step(r,1.)*(.3+.7*r*r);
 gl_FragColor=vec4(mix(vec3(.015),c,step(.001,b)*b+(1.-step(.001,max(b,o)))),max(max(b,o*.55),f)*a);if(gl_FragColor.a<.004)discard;}`}));
  const p=SG.post=new THREE.Mesh(new THREE.PlaneGeometry(1,1).translate(0,.5,0),new THREE.MeshBasicMaterial({color:SGC,transparent:true,opacity:.85,depthTest:false,depthWrite:false,fog:false,side:THREE.DoubleSide}));
  for(const o of [m,p]){o.renderOrder=49;o.frustumCulled=false;o.visible=false;o.layers.mask=7;scene.add(o);}}
function sgZone(H,pr){const on=SG.on&&SG.k==='mlrs';if(!on){if(SG.ring)SG.ring.visible=SG.post.visible=false;return;}sgMake();const r=SG.ring,p=SG.post,c=camera.position,d=Math.max(1,Math.hypot(SG.p.x-c.x,SG.p.y-c.y,SG.p.z-c.z)),U=r.material.uniforms,q=SG.e?SGN:SGC,a=(SG.r<1||SG.e||SG.w?.5:1)*(pr?1:.7);
  r.visible=true;p.visible=!!pr;U.m.value=pr?1:0;r.position.copy(SG.p);r.position.y+=.12;r.scale.setScalar(sgR(SG.d));U.c.value.set(q);U.a.value=a;U.s.value=SG.w?1:0;p.position.copy(SG.p);p.rotation.y=Math.atan2(c.x-SG.p.x,c.z-SG.p.z);p.scale.set(d*H*.0042,d*H*.105,1);p.material.color.set(q);p.material.opacity=.85*a;_g3.copy(SG.p);_g3.y+=d*H*.105;}
// ---- スマホと PC：視点を決めたあとに、画面の上の場所を求めて絵を動かす
function sgFrame(dt){if(VR.on)return;const v=VEH.cur,T=!!v&&VTanks.has(v);if(T!==COx){COx=T;H.cross.style.visibility=T?'hidden':'';}const on=T&&sgState(dt);if(!T)SG.on=false;const e=SG.cv,tn=Math.tan(camera.fov*Math.PI/360),pr=on&&sgPeer(v);sgZone(tn,pr);
  if(!on){if(e&&!e.hidden){e.hidden=true;SG.key='';}return;}
  if(!e){const c=SG.cv=document.createElement('canvas');c.className='hud';c.id='vsight';c.style.cssText='left:0;top:0;will-change:transform';H.cross.parentNode.insertBefore(c,H.cross);}
  if(!SG.W){const z=viewSize();SG.W=z[0];SG.H=z[1];}camera.updateMatrixWorld();const W=SG.W,Hh=SG.H,mk=pr&&SG.k==='mlrs',q=_g1.copy(mk?_g3:SG.p).applyMatrix4(camera.matrixWorldInverse),bk=q.z>-.1;let x=q.x/Math.max(.1,-q.z)/(tn*camera.aspect),y=q.y/Math.max(.1,-q.z)/tn,k=pr?SG.k:'dot',a=0;
  if(bk){const m=Math.hypot(q.x,q.y)||1;x=q.x/m*9;y=q.y/m*9;}const m=Math.max(Math.abs(x)/.94,Math.abs(y)/.90);if(bk||m>1){x/=m;y/=m;a=Math.atan2(-y*Hh,x*W);k='edge';}
  const mn=Math.min(W,Hh),S=Math.round(k==='dot'?clamp(mn*.09,34,56):k==='edge'?clamp(mn*.14,50,84):clamp(mn*(mk?.30:k==='mg'?.20:.215),mk?96:76,mk?170:150)),dp=Math.min(3,window.devicePixelRatio||1),o=sgLook(),key=[k,S,dp,o.c,Math.round(o.r*40),o.e|0,o.w|0,o.h|0,k==='edge'?Math.round(a*12):mk?o.t:''].join();
  if(key!==SG.key){SG.key=key;const c=SG.cv,s=Math.round(S*dp);if(c.width!==s){c.width=c.height=s;c.style.width=c.style.height=S+'px';}SG.S=S;o.a=a;sgPaint(c.getContext('2d'),s,k,o);}
  SG.cv.hidden=false;SG.cv.style.transform=`translate3d(${((x*.5+.5)*W-SG.S/2).toFixed(1)}px,${((.5-y*.5)*Hh-SG.S/2).toFixed(1)}px,0)`;}
// ---- Quest：同じ絵を板に貼って、当たる所に置く。装填の輪だけは別の形にして、途中で絵を送り直さない
function sgvMake(){if(SG.v)return SG.v;const V=SG.v={m:{},g:new THREE.Group()},pl=(k,o)=>{const [c,x]=cv(128,128),t=new THREE.CanvasTexture(c);t.anisotropy=2;sgPaint(x,128,k,o);const m=vrFlat(new THREE.PlaneGeometry(2,2),0xffffff,1,51);m.material.map=t;V.g.add(m);V.m[k]=m;return m;};
  pl('dot',{c:'#ffffff',r:1});pl('hit',{c:'#ffffff',hc:'#ffffff',r:1,b:7,h:1}).material.color.set(SGH);
  V.arc=vrFlat(new THREE.RingGeometry(.48,.62,48,1),0xffc21a,.95,52);V.arc.geometry.scale(-1,1,1);V.arc.geometry.rotateZ(-Math.PI/2);V.g.add(V.arc);scene.add(V.g);V.g.traverse(o=>{if(o.material)o.material.toneMapped=false;});return V;}
function sgVr(dt){const on=VEH.cur?sgState(dt):(SG.k='',SG.on=false),V=SG.v;if(!on){sgZone(1);if(V)V.g.visible=false;return;}sgvMake();sgZone(.62);const g=SG.v.g,o=sgLook(),d=Math.max(.5,SG.p.distanceTo(camera.position)),M=SG.v.m,a=SG.v.arc;g.visible=true;
  M.dot.visible=true;M.hit.visible=SG.h>0;M.dot.material.color.set(SG.h>0?SGH:o.c);g.position.copy(SG.p);g.quaternion.copy(camera.quaternion);g.scale.setScalar(d*.028);
  a.visible=o.r<1;if(a.visible)a.geometry.setDrawRange(0,Math.ceil(48*o.r)*6);}
function sgOff(){SG.on=false;SG.k='';if(SG.ring)SG.ring.visible=SG.post.visible=false;if(SG.v)SG.v.g.visible=false;if(SG.cv)SG.cv.hidden=true;SG.key='';}
function sgWarm(show,tiny){sgMake();const g=sgvMake().g;tiny(SG.ring);tiny(SG.post);tiny(g);for(const o of g.children)show(o);}
const _sb={};function sgBox(b){_sb.minX=b.minX-.4;_sb.maxX=b.maxX+.4;_sb.minZ=b.minZ-.4;_sb.maxZ=b.maxZ+.4;_sb.top=b.top+2.4;_sb.y0=b.y0;return _sb;} // 視点が通る道を調べるときの、建物の大きさ
