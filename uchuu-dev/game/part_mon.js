// ================= 砲手のモニター（Quest の車両）：砲の向いている先を、拡大して映す =================
// 主な武器の席にだけ出す。戦車と装甲車は砲の先の眺め、ロケット砲車は落ちる所を上から見た眺め。ボタンは使わない。印と数字は、スマホの照準器（part_gnr.js。本人が選んだ「かぎ印とデジタル画面」）と同じ形。まわりを暗くしない（「黒い縁は不要」）
// 戦車と装甲車のまん中は、いつも「目から見て、印（part_sight.js の sgVr）の所に見えている物」＝弾の行く所。そのために、砲口からではなく、目と印を結ぶ線の上の、砲口のすぐ先から映す。砲口から映すと、近い敵では 1m ほどずれる。敵へ寄せることはしない
// 映像は小さな絵に描いて貼る（狙撃銃の照準器と同じやり方）。見ているときは 2 コマに 1 回、目のはしにあるときは 5 コマに 1 回、見えないときは描かない。コマ数が落ちている間は、その半分（monN）
// p＝その席の目から見た置き場所（x＝左、y＝上、z＝前、m）、s＝大きさ、b＝屋根の高さ（モニターの中心から下へ、m）、w＝映す横の角度（度）、f＝砲口からどれだけ前の眺めか（m。砲口の火と煙を写さない）
// ロケット砲車は、砲塔に人が乗らないので、屋根の手すりに付けて、手の向いている方へ手すりの上を回す（ring）
const MON={g:null,st:null,pv:null,ry:0,k:'',key:'',n:0,on:false,t:0,w:.36,h:.24,rt:null,cam:null,u:null,a:{},b:null,z:null,sl:0,sn:0,sw:false,bk:20,q:new V3(),R:0,tw:false},MONP={tank:{p:[-.33,-.36,.76],s:1,b:.51,w:9,f:4,n:'×2.5'},apc:{p:[-.17,-.30,.62],s:.85,b:.17,w:9,f:1.6,n:'×2.5'},mlrs:{p:[-.20,-.27,.52],s:.72,b:.115,w:46,n:'上空',ring:1}};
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
  const mk=()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.15}),mat=mk(),bd=new THREE.Mesh(monGeo(G_),mat);mat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+MONZ('mvPosition'));};MON.st=vrOnly(new THREE.Mesh(monStand(.5),mk()));MON.st.visible=false;MON.pv=new THREE.Group();MON.pv.add(g,MON.st);
  MON.rt=new THREE.WebGLRenderTarget(576,384);MON.rt.texture.encoding=THREE.sRGBEncoding;MON.cam=new THREE.PerspectiveCamera(6,1.5,.4,3600);
  const cx=(a,b)=>{const [c,x]=cv(a,b),t=new THREE.CanvasTexture(c);t.anisotropy=4;t.premultiplyAlpha=true;return {x,t};};for(const k in MONP)MON.a[k]=cx(512,342);MON.b=cx(512,128);MON.z=cx(2048,64);MON.z.t.wrapS=THREE.RepeatWrapping;
  const U=MON.u={t:{value:MON.rt.texture},m:{value:MON.a.tank.t},b:{value:MON.b.t},z:{value:MON.z.t},h:{value:new THREE.Color(1,1,1)},a:{value:0}};
  g.add(bd,new THREE.Mesh(new THREE.PlaneGeometry(W,H).translate(0,0,.010),new THREE.ShaderMaterial({uniforms:U,toneMapped:false,fog:false,vertexShader:'varying vec2 u;void main(){u=uv;vec4 q=modelViewMatrix*vec4(position,1.);'+MONZ('q')+'}',fragmentShader:MONS})));
  g.traverse(o=>{o.frustumCulled=false;});MON.st.frustumCulled=false;vrOnly(g);g.visible=false;monInk();
  if(document.fonts&&document.fonts.load)Promise.all([GNF(600,20),GNF(700,20),GNF(700,20,1)].map(f=>document.fonts.load(f,'0123456789m×.-距離残り射撃可装填中旋回弾切程外上空北東南西').catch(()=>0))).then(monInk);return g;} // 字の形が届いたら、描き直す
// 頭の表示（レーダーなど。part_a.js の vrOver が、目から 0.7m の奥行きで描く）より手前に見せる。モニターのほうが目に近いのに、顔を向けるとレーダーがかぶさるため。見える場所と大きさは同じで、奥行きの値だけを近くする
const MONZ=q=>`gl_Position=projectionMatrix*vec4(${q}.xyz*.55,1.);`;
// 画面の材質。絵を 1 回で重ねる：t＝映像、m＝動かない印（h＝当たったときの色。方位の帯より下だけ）、z＝方位の帯（360 度ぶんを描いておき、ずらすだけ）、b＝上の半分が下の帯、下の半分が方位の数字。p＝画面の点（横 512）。印の絵は、透けた分を先に掛けた色（premultiplyAlpha）
const MONS=`uniform sampler2D t,m,b,z;uniform vec3 h;uniform float a;varying vec2 u;vec3 on(vec3 c,vec4 q){return c*(1.-q.a)+q.rgb;}
void main(){vec2 p=vec2(u.x,1.-u.y)*vec2(512.,341.333);float X=abs(p.x-256.),y=p.y-4.,i=step(0.,y)*step(y,64.);vec4 q=texture2D(m,u,-.7);vec3 c=on(texture2D(t,u).rgb,vec4(q.rgb*mix(vec3(1.),h,step(78.,p.y)),q.a));
c=on(c,texture2D(z,vec2(a+(p.x-256.)/2048.,1.-y/64.),-.7)*i*(1.-smoothstep(96.,140.,X))*mix(smoothstep(38.,46.,X),1.,step(37.,y)));c=on(c,texture2D(b,vec2((p.x-208.)/512.,(64.-y)/128.),-.7)*i*step(X,48.));
y=p.y-274.;c=on(c,texture2D(b,vec2(u.x,1.-y/128.),-.7)*step(0.,y)*step(y,64.));gl_FragColor=vec4(c,1.);}`;
// 出撃の読み込みの終わりに、見えない大きさで 1 回描いておく（part_warm.js の vwmOn から）
function monWarm(tiny){if(!MON.g)monMake();MON.k='';MON.sl=MON.sn=0;MON.sw=false;scene.add(MON.pv);MON.pv.position.copy(camera.position);tiny(MON.g);tiny(MON.st);for(const k in MON.a)renderer.initTexture(MON.a[k].t);}
// 1 回だけ描く絵：車両ごとの動かない印と、方位の帯。小さな画面（Quest では横 270〜300 点）なので、線と字は、スマホの照準器より太く大きく、数を減らす
const MONC1='#ecfff3';
function monInk(){for(const k in MONP){const D=MONP[k],x=MON.a[k].x,C=MONC1,M=(a,b)=>x.moveTo(a,b),N=(a,b)=>x.lineTo(a,b),m=256/(Math.tan(D.w*Math.PI/360)*1000)/1.9;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,512,342);
    gnTx(x,D.n,500,27,k==='mlrs'?27:30,C,'right',k==='mlrs');x.beginPath();x.moveTo(256,63);x.lineTo(264,75);x.lineTo(248,75);x.closePath();x.lineWidth=4;x.strokeStyle=GNK;x.stroke();x.fillStyle=SGC;x.fill();
    x.setTransform(1.9,0,0,1.9,256,171);x.lineCap='butt';x.lineJoin='miter';const [w,h,l]=k==='tank'?[78,48,15]:k==='apc'?[70,44,13]:[92,48,16];gnLn(x,2.2,C,()=>{for(const a of [-1,1])for(const b of [-1,1]){M(a*w,b*(h-l));N(a*w,b*h);N(a*(w-l),b*h);}});
    const X=(g,e,u,d)=>gnLn(x,1.7,C,()=>{for(const s of [-1,1]){M(s*g,0);N(s*e,0);}M(0,g);N(0,d);M(0,-g);N(0,-u);});
    if(k==='tank'){X(9,36,24,36);gnLn(x,1.6,C,()=>{for(const s of [-1,1])for(let i=30;i<=60;i+=10){M(s*i*m,-2.6);N(s*i*m,2.6);}});} // 横の目盛りは 10 ミルおき（1000m 先で 10m）
    else if(k==='apc'){gnLn(x,1.8,C,()=>{for(let i=0;i<4;i++){const a=i*Math.PI/2+.42,b=(i+1)*Math.PI/2-.42;M(Math.cos(a)*16,Math.sin(a)*16);x.arc(0,0,16,a,b);}});X(21,38,31,34);gnLn(x,1.8,C,()=>{for(const s of [-1,1])for(const [q,h] of [[30,8],[60,5.5]]){M(s*q*m,-h);N(s*q*m,h);}});} // 両わきの縦の線は、横へ走る敵の先を狙う目安
    else X(12,40,26,34);
    if(k!=='mlrs'){x.beginPath();x.arc(0,0,4,0,7);x.fillStyle=GNK;x.fill();x.beginPath();x.arc(0,0,2.7,0,7);x.fillStyle=SGC;x.fill();}MON.a[k].t.needsUpdate=true;}
  const x=MON.z.x,q=2048/360;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,2048,64);x.lineCap='butt';gnLn(x,2.6,MONC1,()=>{for(let d=0;d<=360;d+=5){x.moveTo(d*q,d%15?45:40);x.lineTo(d*q,55);}});for(let i=0;i<=24;i++){const n=GND[i%24*15];gnTx(x,n||String(i*15).padStart(3,'0'),i*15*q,20,n?27:30,MONC1,'center',!!n,700);}MON.z.t.needsUpdate=true;MON.key='';}
// 字と数字（1 秒に 9 回まで。変わったときだけ描く）：下の帯は、車体と砲の向き、距離、撃てるか、残りの弾。上は方位の数字
function monBar(k,v,az){const A=vkAmmo(v),o=sgLook(),R=Math.round(k==='mlrs'?SG.d:SG.R),z=o.e?0:Math.round(o.r*24),st=o.e?3:o.r<1?1:MON.tw?2:R>(RGV[k]||999)?4:0,hu=Math.round(wrapPi((k==='mlrs'?v.wya||0:v.turYaw)-v.yaw)*20)/20,key=[k,A.a,R,z,st,hu,az].join();if(key===MON.key)return;MON.key=key;
  const x=MON.b.x,C=MONC1,[b,q,l,f]=GNST[st],n=R>0&&R<999?String(R):'---';x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,512,128);
  x.save();x.translate(34,33);x.scale(1.75,1.75);x.save();x.rotate(hu);gnLn(x,1.5,C,()=>{x.rect(-6.5,-9.5,13,19);x.moveTo(-6.5,-4.6);x.lineTo(6.5,-4.6);});x.restore();x.beginPath();for(const [a,b] of [[-1.1,-13.5],[1.1,-13.5],[1.1,-3],[3.7,-2],[3.7,4],[-3.7,4],[-3.7,-2],[-1.1,-3]])x.lineTo(a,b);x.closePath();x.lineWidth=1.4;x.strokeStyle=GNK;x.stroke();x.fillStyle=SGC;x.fill();x.restore(); // 砲はいつも上向き。車体の絵のほうが回る
  gnTx(x,n,198,34,54,st===4?'#9fb3a6':C,'right',0,700);const w=x.measureText(n).width;gnTx(x,'m',204,42,30,st===4?'#9fb3a6':C,'left');gnTx(x,'距離',190-w,40,23,C,'right',1);
  x.fillStyle=f;x.fillRect(246,12,118,42);if(st===1){x.fillStyle='rgba(255,181,46,.45)';x.fillRect(246,12,118*z/24,42);}x.lineWidth=3;x.strokeStyle=l;x.strokeRect(247.5,13.5,115,39);x.font=GNF(700,30,1);x.textAlign='center';x.textBaseline='middle';x.fillStyle=q;x.fillText(b,305,34.5);
  gnTx(x,String(A.a),500,34,44,A.a?C:'#ff9a8c','right',0,700);const e=x.measureText(String(A.a)).width;gnTx(x,'残り',492-e,40,23,C,'right',1);
  x.fillStyle='rgba(3,8,6,.72)';x.fillRect(12,66,72,36);x.lineWidth=2.4;x.strokeStyle=C;x.strokeRect(13.2,67.2,69.6,33.6);x.font=GNF(700,34);x.textAlign='center';x.fillStyle=C;x.fillText(String(az%360).padStart(3,'0'),48,85.5);MON.b.t.needsUpdate=true;}
const _mn=new V3(),_mu=new V3(),_mq=[];
// 毎コマ：手すりの上のモニターを、手の向いている方へなめらかに回す（砲塔の向き wya は、すぐ前の壁を指すと手の向きとずれるので使わない）
const monYaw=v=>Math.hypot(VR.aim.x,VR.aim.z)>.2?wrapPi(Math.atan2(VR.aim.x,VR.aim.z)-v.yaw):MON.ry;
function monTick(dt){const v=VEH.cur;if(v&&MON.k&&MONP[MON.k].ring)MON.ry=wrapPi(MON.ry+clamp(wrapPi(monYaw(v)-MON.ry)*4,-2.6,2.6)*dt);}
// 描く間だけ、映像に入らない物を隠す：自分の車両（上空からの眺めで、近くを狙っているときは映す）、1 つも無い物、細かい粒、（上空からの眺めでは）遠くの景色、並んでいる物のうち映す向きに 1 つも無い種類
function monHide(k,T,C){const L=_mq,p=C.position,f=C.getWorldDirection(_mu),t=Math.tan(C.fov*Math.PI/360)*Math.hypot(1,C.aspect),c=Math.hypot(1,t),hd=o=>{if(o&&o.visible){o.visible=false;L.push(o);}};L.length=0;if(k!=='mlrs'||SG.d>45)hd(T.root);
  for(const o of scene.children)if(o.visible&&(o.isPoints||o.isInstancedMesh&&!o.count||k==='mlrs'&&o.name==='far'))hd(o);
  for(const o of CULL.grp.children){if(!o.visible||!o.isInstancedMesh)continue;const A=o.instanceMatrix.array,b=o.geometry.boundingSphere;if(!b)continue;const R=b.radius+b.center.length();let s=false;
    for(let i=0,n=o.count*16;i<n&&!s;i+=16){const x=A[i+12]-p.x,y=A[i+13]-p.y,z=A[i+14]-p.z,a=x*f.x+y*f.y+z*f.z,r=R*Math.hypot(A[i],A[i+1],A[i+2]);if(a<-r)continue;const q=a*t+r*c;s=q>0&&x*x+y*y+z*z-a*a<q*q;}if(!s)hd(o);}}
// 何コマに 1 回映すか。見えないときは 0。コマ数が落ちている間（目標の 9 割に届かない）は半分にする。もどすのは、落ちるたびに遅くする（半分にすると足りる重さのとき、もどす・落ちるをくり返さないように）
function monN(a){const T=1000/(VR.s&&VR.s.frameRate||72);MON.sl=clamp(MON.sl+(VR.iv>T*1.1?.02:-.008/(2<<MON.sn)),0,1);const w=MON.sl>.6||MON.sw&&MON.sl>.2;if(w&&!MON.sw)MON.sn=Math.min(5,MON.sn+1);MON.sw=w;return a<=.6?0:(a>.92?2:5)*(MON.sw?2:1);}
// メインの描画の前に、照準器のレンズの代わりに呼ぶ。映像を描いたら true
function monDraw(){if(VR.warm>0)return false;const v=VEH.cur,T=v&&VTanks.get(v),k=T&&!v.mg&&!v.dead&&!VR.lobby&&MONP[v.kind]&&(G.state==='playing'?P.downT<=0:MON.k===v.kind)?v.kind:'';if(!k){if(MON.g)MON.g.visible=MON.st.visible=false;MON.k='';MON.on=false;return false;}
  if(!MON.g)monMake();const g=MON.g,D=MONP[k],S=k==='tank'?null:vkMine(T),par=S?S.par:T.tur,U=MON.u;
  if(MON.k!==k||MON.pv.parent!==par){MON.k=k;MON.key='';MON.on=MON.tw=false;MON.bk=20;MON.ry=D.ring?monYaw(v):0;par.add(MON.pv);if(S)MON.pv.position.set(S.x,S.y+.76,S.z);else MON.pv.position.set(0,VRC.eye+TK.seat+T.h*.7,0).sub(par.position);
    g.position.set(D.p[0],D.p[1],D.p[2]);g.rotation.set(Math.atan2(D.p[1],Math.hypot(D.p[0],D.p[2])),Math.atan2(-D.p[0],-D.p[2]),0,'YXZ');g.scale.setScalar(D.s);U.m.value=MON.a[k].t;
    if(MON.sk!==k){MON.sk=k;MON.st.geometry.dispose();MON.st.geometry=monStand(D.b);}MON.st.position.copy(g.position);MON.st.rotation.y=g.rotation.y;}
  MON.pv.rotation.y=MON.ry;g.visible=MON.st.visible=true;if(G.state!=='playing'||!SG.on)return false; // 一時停止と、作戦が終わったあとは、最後の絵のまま
  if(SG.h>0)U.h.value.setRGB(1,.3,.23);else U.h.value.setRGB(1,1,1);const q=MON.q.copy(SG.p).sub(camera.position).normalize(),az=((Math.PI-(k==='mlrs'?v.wya||0:Math.atan2(q.x,q.z)))/(2*Math.PI)%1+1)%1;U.a.value=az;
  g.getWorldPosition(_mn);const n=monN(_mn.sub(camera.position).normalize().dot(_mu.set(0,0,-1).applyQuaternion(camera.quaternion))),t=performance.now(),bar=()=>{MON.t=t;monTurn(k,v,q);monBar(k,v,Math.round(az*360));};if(!n){MON.on=false;return false;}
  if(MON.on&&(++MON.n%n||k==='tank'&&v.rl>2.31)){if(t-MON.t>110)bar();return false;} // 字を描き直すのは、映像を描かないコマで。戦車砲を撃った瞬間は、弾の光で画面が真っ白になるので、前の絵のままにする
  if(!MON.on)bar();MON.on=true;const C=MON.cam;let w=D.w;
  if(k==='mlrs'){const y=v.wya||0,b=MON.bk;C.position.set(SG.p.x-Math.sin(y)*b,SG.p.y+48-b*.2,SG.p.z-Math.cos(y)*b);C.up.set(Math.sin(y),.2,Math.cos(y));C.lookAt(SG.p);w=40+sgR(SG.d)*1.2;}
  else{if(!tkMuzzle(_mn,_mu))return false;const a=sgEye(_mn,_mu.copy(SG.p));C.position.copy(camera.position).addScaledVector(q,a+Math.max(0,Math.min(D.f,(SG.d-a)*.4)));C.up.set(0,1,0);C.lookAt(_mn.copy(C.position).add(q));}
  const h=Math.atan(Math.tan(w*Math.PI/360)*MON.h/MON.w)*360/Math.PI;if(Math.abs(C.fov-h)>.01){C.fov=h;C.updateProjectionMatrix();}C.updateMatrixWorld(true);
  monHide(k,T,C);renderer.xr.enabled=false;renderer.setRenderTarget(MON.rt);VL.env=true;try{vlDraw(C);}finally{VL.env=false;renderer.setRenderTarget(null);renderer.xr.enabled=true;for(const o of _mq)o.visible=true;}VL.skip=true;return true;} // このコマは、動く物の影を前のコマのままにして、その分の計算を映像に回す
// 砲がまだ、手の向いている先へ回っている途中か（回りきれない向きを指しているときは、途中とは言わない）。ロケット砲車の上からの眺めは、後ろの建物にかくれるときは、真上に寄せる
const _mt=new V3(),_mv=new V3();
function monTurn(k,v,q){if(k==='mlrs'){MON.tw=SG.w;const y=v.wya||0,L=_mt.set(-Math.sin(y)*20,44,-Math.cos(y)*20).length();_mv.copy(SG.p);_mv.y+=.6;MON.bk+=((sgGround(_mv,_mt.divideScalar(L),0,L).t<L-1?1:20)-MON.bk)*.35;return;}
  const m=_mv.dot(q);_mv.copy(q);MON.tw=sgPoint(_mt,SGD.vr).sub(camera.position).normalize().dot(q)<.9990&&m<.999995;}
