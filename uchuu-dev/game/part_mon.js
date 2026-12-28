// ================= 砲手のモニター（Quest の車両）：砲の向いている先を、拡大して映す =================
// 主な武器の席にだけ出す。戦車と装甲車は砲身の先の眺め、ロケット砲車は落ちる所を上から見た眺め。ボタンは使わない
// 映像は小さな絵に描いて貼る（狙撃銃の照準器と同じやり方）。見ているときは 2 コマに 1 回、目のはしにあるときは 5 コマに 1 回、見えないときは描かない
// p＝その席の目から見た置き場所（x＝左、y＝上、z＝前、m）、s＝大きさ、b＝屋根の高さ（モニターの中心から下へ、m）、w＝映す横の角度（度）、f＝砲口からどれだけ前の眺めか（m。砲口の火と煙を写さない）
// ロケット砲車は、砲塔に人が乗らないので、屋根の手すりに付けて、狙う向きへ手すりの上を回す（ring）
const MON={g:null,st:null,pv:null,ry:0,k:'',key:'',n:0,on:false,w:.36,h:.24,rt:null,cam:null},MONP={tank:{p:[-.33,-.36,.76],s:1,b:.51,w:9,f:4,n:'×2.5'},apc:{p:[-.17,-.30,.62],s:.85,b:.17,w:9,f:1.6,n:'×2.5'},mlrs:{p:[-.20,-.27,.52],s:.72,b:.115,w:46,n:'上空',ring:1}};
// 色の付いた部品を、1 つの形にまとめる
const MONC={dk:[.030,.034,.030],ol:[.060,.070,.046],mt:[.16,.16,.155]};
function monGeo(L){const G_=L.map(([q,c])=>{const n=q.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);q.setAttribute('color',new THREE.BufferAttribute(a,3));q.deleteAttribute('uv');return q.index?q.toNonIndexed():q;}),n=G_.reduce((a,q)=>a+q.attributes.position.count,0),m=new THREE.BufferGeometry();
  for(const k of ['position','normal','color']){const a=new Float32Array(n*3);let o=0;for(const q of G_){a.set(q.attributes[k].array,o);o+=q.attributes[k].array.length;}m.setAttribute(k,new THREE.BufferAttribute(a,3));}return m;}
// 屋根に立てる台。原点はモニターの中心、h＝屋根までの深さ
function monStand(h){const {dk,mt}=MONC,c=(r,q,H,y,z)=>new THREE.CylinderGeometry(r,q,H,12).translate(0,y,z||0);return monGeo([[c(.017,.017,h-.02,-h/2-.01,-.10),dk],[c(.024,.027,.05,-h+.035,-.10),mt],[c(.052,.056,.014,-h+.007,-.10),dk],[new THREE.BoxGeometry(.05,.05,.07).translate(0,-.012,-.075),mt],...[0,1,2,3].map(i=>[new THREE.CylinderGeometry(.006,.006,.006,6).translate(Math.cos(i*1.571+.785)*.041,-h+.016,-.10+Math.sin(i*1.571+.785)*.041),mt])]);}
function monMake(){const g=MON.g=new THREE.Group(),W=MON.w,H=MON.h,G_=[],C=(q,c)=>G_.push([q,c]),{dk,ol,mt}=MONC;
  const rr=(w,h,r)=>{const s=new THREE.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);return s;};
  const f=rr(W+.060,H+.074,.016);f.holes.push(rr(W+.018,H+.018,.006)); // 枠。画面の所だけ空ける
  C(new THREE.ExtrudeGeometry(f,{depth:.018,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:2,curveSegments:5}).translate(0,-.007,.004),ol);
  C(new THREE.ExtrudeGeometry(rr(W+.046,H+.060,.012),{depth:.044,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:1,curveSegments:4}).translate(0,-.007,-.046),dk); // 箱
  C(new THREE.BoxGeometry(W+.050,.005,.050).rotateX(.10).translate(0,H/2+.026,.040),dk); // 日よけ
  for(const s of [-1,1])C(new THREE.BoxGeometry(.005,H*.55,.034).translate(s*(W/2+.026),H*.22,.032),dk);
  for(let i=0;i<7;i++)C(new THREE.BoxGeometry(.022,.0105,.006).translate((i-3)*.040,-H/2-.022,.028),i===3?[.30,.085,.02]:mt); // 押しボタン
  for(const s of [-1,1]){C(new THREE.CylinderGeometry(.0095,.0105,.014,14).rotateX(Math.PI/2).translate(s*(W/2+.004),-H/2-.022,.031),mt);
    C(new THREE.CylinderGeometry(.006,.006,H*.62,8).translate(s*(W/2+.050),-.004,.020),mt);for(const t of [-1,1])C(new THREE.CylinderGeometry(.006,.006,.026,8).rotateZ(Math.PI/2).translate(s*(W/2+.040),-.004+t*H*.31,.020),mt);} // 取っ手
  C(new THREE.BoxGeometry(.09,.09,.02).translate(0,-.01,-.056),mt); // 台とつなぐ所
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.15}),body=new THREE.Mesh(monGeo(G_),mat);MON.st=vrOnly(new THREE.Mesh(monStand(.5),mat));MON.st.visible=false;MON.pv=new THREE.Group();MON.pv.add(g,MON.st);
  MON.rt=new THREE.WebGLRenderTarget(576,384);MON.cam=new THREE.PerspectiveCamera(6,1.5,.4,3600);
  const pl=(t,w,h,y,z,o)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),o?new THREE.MeshBasicMaterial(Object.assign({map:t,fog:false,toneMapped:false},o)):vrPic(t));q.position.set(0,y,z);q.renderOrder=o?2:0;g.add(q);return q;},cx=(a,b)=>{const [c,x]=cv(a,b),t=new THREE.CanvasTexture(c);t.anisotropy=4;return {x,t};};
  g.add(body);MON.scr=pl(MON.rt.texture,W,H,0,.010);MON.a=cx(768,512);MON.b=cx(512,56);MON.ovl=pl(MON.a.t,W,H,0,.0115,{transparent:true,depthWrite:false});MON.bar=pl(MON.b.t,W,W*56/512,-H/2+W*28/512,.0125,{transparent:true,depthWrite:false});g.traverse(o=>{o.frustumCulled=false;});MON.st.frustumCulled=false;vrOnly(g);g.visible=false;return g;}
// 出撃の読み込みの終わりに、見えない大きさで 1 回描いておく（part_warm.js の vwmOn から）
function monWarm(tiny){if(!MON.g)monMake();MON.k='';scene.add(MON.pv);MON.pv.position.copy(camera.position);tiny(MON.g);tiny(MON.st);}
const monF=n=>`700 ${n}px "Zen Kaku Gothic New",sans-serif`;
function monT(x,s,X,Y,n,al,c){x.font=monF(n);x.textAlign=al;x.lineWidth=n*.2;x.lineJoin='round';x.strokeStyle='rgba(0,0,0,.75)';x.strokeText(s,X,Y);x.fillStyle=c;x.fillText(s,X,Y);}
// 動かない印（席に着いたときに 1 回だけ描く）。白で描いて、色は材質で付ける
function monMark(k,v){const x=MON.a.x,L=(a,b,c,d)=>{x.moveTo(a,b);x.lineTo(c,d);};x.clearRect(0,0,768,512);const q=x.createRadialGradient(384,256,250,384,256,470);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=q;x.fillRect(0,0,768,512);
  monT(x,vkD(v).wn||'戦車砲',20,44,36,'left','#fff');monT(x,MONP[k].n,748,44,36,'right','#fff');x.lineCap='butt';
  for(const [w,c] of [[12,'rgba(0,0,0,.62)'],[5.5,'#fff']]){x.lineWidth=w;x.strokeStyle=c;x.beginPath();
    if(k==='mlrs'){L(384,196,384,232);L(384,280,384,316);L(324,256,360,256);L(408,256,444,256);}
    else if(k==='tank'){L(70,256,316,256);L(452,256,698,256);L(384,330,384,430);L(384,256,358,294);L(384,256,410,294);for(let i=0;i<3;i++){const s=30-i*7;L(384-s,330+i*36,384+s,330+i*36);}for(const s of [-1,1])for(let i=1;i<4;i++)L(384+s*(68+i*74),242,384+s*(68+i*74),270);} // 戦車砲：山形の先が狙う所。下の目盛りは距離
    else{for(const s of [-1,1]){L(384+s*34,256,384+s*210,256);L(384+s*96,240,384+s*96,272);L(384+s*158,244,384+s*158,268);}L(384,290,384,420);L(366,336,402,336);L(370,378,398,378);} // 機関砲：すきまの空いた十字
    x.stroke();}
  if(k==='apc')for(const [r,c] of [[10,'rgba(0,0,0,.62)'],[6,'#fff']]){x.fillStyle=c;x.beginPath();x.arc(384,256,r,0,7);x.fill();}
  MON.a.t.needsUpdate=true;}
// 下の帯：距離、残りの弾、装填の進み（1 秒に 9 回まで）
function monBar(k,v){const A=vkAmmo(v),o=sgLook(),R=k==='mlrs'?Math.round(SG.d):SG.d>140?0:Math.round(SG.d/2)*2,r=Math.round(o.r*30),key=[k,A.a,R,r,o.e|0,o.w|0].join();if(key===MON.key)return;MON.key=key;
  const x=MON.b.x;x.clearRect(0,0,512,56);x.fillStyle='rgba(4,9,5,.62)';x.fillRect(0,0,512,56);monT(x,R?R+' m':'– – –',256,41,36,'center','#fff');
  if(r<30){x.fillStyle='rgba(0,0,0,.6)';x.fillRect(14,20,132,16);x.fillStyle='#ffb03a';x.fillRect(16,22,128*o.r,12);monT(x,'装填中',498,40,30,'right','#ffb03a');}
  else monT(x,o.e?'弾切れ':'残り '+A.a,498,40,30,'right',o.e?'#ff6a4a':SGC),o.w&&monT(x,'旋回中',14,40,28,'left','#ffb03a');
  MON.b.t.needsUpdate=true;}
const _mn=new V3(),_mu=new V3(),_mq=[];
// 毎コマ：手すりの上のモニターを、狙う向きへなめらかに回す
function monTick(dt){const v=VEH.cur;if(v&&MON.k&&MONP[MON.k].ring&&v.wya!==undefined)MON.ry=wrapPi(MON.ry+clamp(wrapPi(v.wya-v.yaw-MON.ry)*4,-2.6,2.6)*dt);}
// 描く間だけ、映像に入らない物を隠す：自分の車両（上空からの眺めで、近くを狙っているときは映す）、1 つも無い物、細かい粒、（上空からの眺めでは）遠くの景色、並んでいる物のうち映す向きに 1 つも無い種類
function monHide(k,T,C){const L=_mq,p=C.position,f=C.getWorldDirection(_mu),t=Math.tan(C.fov*Math.PI/360)*Math.hypot(1,C.aspect),c=Math.hypot(1,t),hd=o=>{if(o&&o.visible){o.visible=false;L.push(o);}};L.length=0;if(k!=='mlrs'||SG.d>45)hd(T.root);
  for(const o of scene.children)if(o.visible&&(o.isPoints||o.isInstancedMesh&&!o.count||k==='mlrs'&&o.name==='far'))hd(o);
  for(const o of CULL.grp.children){if(!o.visible||!o.isInstancedMesh)continue;const A=o.instanceMatrix.array,b=o.geometry.boundingSphere;if(!b)continue;const R=b.radius+b.center.length();let s=false;
    for(let i=0,n=o.count*16;i<n&&!s;i+=16){const x=A[i+12]-p.x,y=A[i+13]-p.y,z=A[i+14]-p.z,a=x*f.x+y*f.y+z*f.z,r=R*Math.hypot(A[i],A[i+1],A[i+2]);if(a<-r)continue;const q=a*t+r*c;s=q>0&&x*x+y*y+z*z-a*a<q*q;}if(!s)hd(o);}}
// メインの描画の前に、照準器のレンズの代わりに呼ぶ。映像を描いたら true
function monDraw(){const v=VEH.cur,T=v&&VTanks.get(v),k=T&&!v.mg&&!v.dead&&P.downT<=0&&!VR.lobby&&G.state==='playing'&&SG.on&&MONP[v.kind]?v.kind:'';if(!k){if(MON.g)MON.g.visible=MON.st.visible=false;MON.k='';MON.on=false;MON.t=0;return false;}
  if(!MON.g)monMake();const g=MON.g,D=MONP[k],S=k==='tank'?null:vkMine(T),par=S?S.par:T.tur;
  if(MON.k!==k||MON.pv.parent!==par){MON.k=k;MON.key='';MON.ry=D.ring?wrapPi((v.wya===undefined?v.yaw:v.wya)-v.yaw):0;par.add(MON.pv);if(S)MON.pv.position.set(S.x,S.y+.76,S.z);else MON.pv.position.set(0,VRC.eye+TK.seat+T.h*.7,0).sub(par.position);
    g.position.set(D.p[0],D.p[1],D.p[2]);g.rotation.set(Math.atan2(D.p[1],Math.hypot(D.p[0],D.p[2])),Math.atan2(-D.p[0],-D.p[2]),0,'YXZ');g.scale.setScalar(D.s);
    if(MON.sk!==k){MON.sk=k;MON.st.geometry.dispose();MON.st.geometry=monStand(D.b);}MON.st.position.copy(g.position);MON.st.rotation.y=g.rotation.y;monMark(k,v);}
  MON.pv.rotation.y=MON.ry;
  g.visible=MON.st.visible=true;MON.ovl.material.color.set(SG.h>0?'#ff5a44':SGC);g.getWorldPosition(_mn);const a=_mn.sub(camera.position).normalize().dot(_mu.set(0,0,-1).applyQuaternion(camera.quaternion)),n=a>.92?2:a>.6?5:0;
  if(!n){MON.on=false;return false;}if(MON.on&&(++MON.n%n||k==='tank'&&v.rl>2.31))return false; // 戦車砲を撃った瞬間は、弾の光で画面が真っ白になるので、前の絵のままにする
  MON.on=true;const t=performance.now();if(!(t-MON.t<110)){MON.t=t;monBar(k,v);}
  const C=MON.cam;let w=D.w;
  if(k==='mlrs'){const y=v.wya||0;C.position.set(SG.p.x-Math.sin(y)*20,SG.p.y+44,SG.p.z-Math.cos(y)*20);C.up.set(Math.sin(y),.2,Math.cos(y));C.lookAt(SG.p);w=40+sgR(SG.d)*1.2;}
  else{if(!tkMuzzle(C.position,_mu))return false;C.position.addScaledVector(_mu,Math.min(D.f,SG.d*.4));C.up.set(0,1,0);C.lookAt(_mn.copy(C.position).add(_mu));}
  const h=Math.atan(Math.tan(w*Math.PI/360)*MON.h/MON.w)*360/Math.PI;if(Math.abs(C.fov-h)>.01){C.fov=h;C.updateProjectionMatrix();}C.updateMatrixWorld(true);
  monHide(k,T,C);renderer.xr.enabled=false;renderer.setRenderTarget(MON.rt);VL.env=true;try{vlDraw(C);}finally{VL.env=false;renderer.setRenderTarget(null);renderer.xr.enabled=true;for(const o of _mq)o.visible=true;}VL.skip=true;return true;} // このコマは、動く物の影を前のコマのままにして、その分の計算を映像に回す
