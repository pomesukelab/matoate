// ================= 砲手の照準器：武器を「ズーム」でのぞいたときの眺めと目盛り =================
// 手本は、いまの戦車の砲手が見る画面。明るい線の十字と四すみのかぎ印は、画面のまん中から動かない。砲が今向いている所は小さな光る点（sgPaint の 'pip'）で出し、砲が向き終わると、まん中に重なる
// 上は方位（北から時計まわりの度）。下は、車体と砲の向き、まん中に見えている所までの距離（m）、撃てるか（射撃可・装填中・旋回中・弾切れ・射程外）
// まわりを黒くかくさない（見本を見て「黒い縁は不要」と言われた）。景色は画面いっぱいに見せる。前の黒く細い目盛りは「クロスヘアがショボいです」と言われて、作り直した
// 横の目盛りの単位はミル（1000 m 先で 1 m）。走っている敵の少し先を狙う目安。照準も砲も、敵には寄らない
// a＝目盛りの絵の幅（画面の短い辺の 96%）が受け持つ角度（度）、up＝のぞく高さ（ロケット砲車だけ。落とす地面が見えるよう、のばした柱の上から見る）
const GNV={tank:{a:22},apc:{a:26},mlrs:{a:34,up:9}};
const GNR={on:false,el:null,c:null,b:null,key:'',bk:'',t:0,R:0,d:0};
const gnrOn=v=>!VR.on&&G.zoom&&!!v&&!v.mg&&!v.dead&&!!GNV[v.kind]&&VTanks.has(v)&&P.downT<=0&&G.state==='playing';
// ---- 眺め：砲身の線の上、砲口のすぐ先から見る（どの距離でも、まん中が当たる所になる。発射の炎と煙は後ろへ行く）。壁に砲を突っこんでいるときは、壁の手前
function gnrCam(dt,T,v){if(!gnrOn(v)){if(GNR.on){GNR.on=false;camOff.dist=FPV?.3:vkD(v).cam[0];camera.fov=66;camera.updateProjectionMatrix();}return false;}
  const D=GNV[v.kind],f=aimDir(tmpF),c=camera.position,W=SG.W||innerWidth,Hh=SG.H||innerHeight;GNR.on=true;camOff.dist=.3;player.visible=false;
  if(D.up){_k1.set(v.pos.x,v.pos.y+3.4,v.pos.z);const u=sgGround(_k1,tmpA.set(0,1,0),0,D.up).t;c.copy(_k1);c.y+=Math.max(0,Math.min(D.up-3.4,u-.5));}
  else{T.root.updateMatrixWorld(true);T.gun.getWorldPosition(_k1);const L=(T.mz?T.mz.z:3)+.6;c.copy(_k1).addScaledVector(f,Math.max(.2,Math.min(L,sgGround(_k1,f,0,L+1).t-.4)));}
  tmpA.copy(f);const sh=(reduceMotion?.3:1)*G.shake*.01;if(sh>0){tmpA.x+=rand(-sh,sh);tmpA.y+=rand(-sh,sh);tmpA.z+=rand(-sh,sh);}camera.lookAt(tmpA.add(c));
  GNR.R=Math.round(Math.min(W,Hh)*.48);const fov=Math.atan(Math.tan(D.a*Math.PI/360)*Hh/2/GNR.R)*360/Math.PI;if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}return true;}
// ---- 絵の道具。x の単位は画面の点（絵の半分 GNR.R を 187 とした長さ）。暗い縁どりの上に明るい線を引くので、空でも夜でも見える
const GNK='rgba(3,8,6,.62)',GNF=(w,n,j)=>`${w} ${n}px ${j?"'M PLUS 1p','Hiragino Sans'":"Rajdhani,'DIN Condensed','Avenir Next Condensed','M PLUS 1p'"},sans-serif`;
const gnLn=(x,w,c,f)=>{for(const [q,s] of [[w+1.3,GNK],[w,c]]){x.lineWidth=q;x.strokeStyle=s;x.beginPath();f();x.stroke();}};
const gnTx=(x,s,X,Y,n,c,al,j,w)=>{x.font=GNF(w||(j?700:600),n,j);x.textAlign=al||'center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=Math.max(1.3,n*.18);x.strokeStyle=GNK;x.strokeText(s,X,Y);x.lineJoin='miter';x.fillStyle=c;x.fillText(s,X,Y);};
// ---- 動かない目盛り。m＝1 ミルの長さ
function gnrMarks(x,k,m,c){const M=(a,b)=>x.moveTo(a,b),L=(a,b)=>x.lineTo(a,b);x.lineCap='butt';x.lineJoin='miter';
  const box=(w,h,l)=>gnLn(x,1.5,c,()=>{for(const a of [-1,1])for(const b of [-1,1]){M(a*w,b*(h-l));L(a*w,b*h);L(a*(w-l),b*h);}});
  const cross=(g,e,u)=>gnLn(x,1.05,c,()=>{for(const s of [-1,1]){M(s*g,0);L(s*e,0);}M(0,g);L(0,e);M(0,-g);L(0,-u);});
  const row=(a,b,q,l)=>gnLn(x,1.05,c,()=>{for(const s of [-1,1]){for(let i=a;i<=b;i+=q)if(l){M(s*i*m,0);L(s*i*m,i%50?3:6);}else{M(s*i*m,-1.7);L(s*i*m,1.7);}if(l){M(s*(a-1)*m,0);L(s*(b+2)*m,0);}}});
  if(k==='tank'){cross(8,32,22);box(78,50,15);row(40,80,10);row(100,150,10,1);for(const s of [-1,1])gnTx(x,'100',s*100*m,14.5,10,c);} // 戦車砲
  else if(k==='apc'){ // 機関砲：小さな輪。両わきの縦の線は、横へ走る敵の先を狙う目安（近い線ほど、おそい敵）
    gnLn(x,1.15,c,()=>{for(let i=0;i<4;i++){const a=i*Math.PI/2+.42,b=(i+1)*Math.PI/2-.42;M(Math.cos(a)*15,Math.sin(a)*15);x.arc(0,0,15,a,b);}});cross(19,34,28);box(70,44,13);
    gnLn(x,1.25,c,()=>{for(const s of [-1,1])[[60,8],[90,6.5],[120,5],[150,3.5]].forEach(([q,h])=>{M(s*q*m,-h);L(s*q*m,h);});});gnLn(x,1.05,c,()=>{for(const s of [-1,1]){M(s*96*m,0);L(s*184*m,0);}});}
  else{cross(12,46,30);box(104,42,16);row(120,240,20);gnLn(x,1.05,c,()=>{for(const s of [-1,1])for(const q of [60,120]){M(s*6,q*m);L(s*(q===60?13:9),q*m);}});}} // ロケット弾：高い所から、落とす地面を見下ろす
// ---- 方位の帯。字は 1 回だけ描いておき（GNR.lb）、向きが変わったコマだけ、線と字を置き直す。両はしは薄くなる
const GNA=2.4,GNW=112,GND={0:'北',45:'北東',90:'東',135:'南東',180:'南',225:'南西',270:'西',315:'北西'};
function gnrTape(az){if(Math.abs(az-GNR.az)<.07)return;GNR.az=az;const x=GNR.n.getContext('2d'),q=GNR.k*GNR.dp,C=GNR.col;x.clearRect(-GNW,-22,GNW*2,44);
  for(const [w,s] of [[2.35,GNR.g0],[1.05,GNR.g1]]){x.lineWidth=w;x.strokeStyle=s;x.beginPath();for(let d=Math.ceil((az-46)/5)*5;d<=az+46;d+=5){const X=(d-az)*GNA;x.moveTo(X,d%15?3:0);x.lineTo(X,7);}x.stroke();}
  for(let d=Math.ceil((az-46)/15)*15;d<=az+46;d+=15){const X=(d-az)*GNA,A=Math.abs(X);if(A<27)continue;x.globalAlpha=clamp((GNW-A)/34,0,1);x.drawImage(GNR.lb,Math.round(d/15+48)%24*28*q,0,28*q,16*q,X-14,-16,28,16);}
  x.globalAlpha=1;x.fillStyle='rgba(3,8,6,.5)';x.fillRect(-15,-16,30,14.5);x.lineWidth=.9;x.strokeStyle=C;x.strokeRect(-15,-16,30,14.5);x.font=GNF(700,13.5);x.textAlign='center';x.textBaseline='middle';x.fillStyle=C;x.fillText(String(Math.round(az)%360).padStart(3,'0'),0,-8.3);
  x.beginPath();x.moveTo(0,9.5);x.lineTo(3.6,15);x.lineTo(-3.6,15);x.closePath();x.lineWidth=1.3;x.strokeStyle=GNK;x.stroke();x.fillStyle=SGC;x.fill();}
// ---- 画面の上に重ねる物を作る
function gnrMake(){const e=GNR.el=document.createElement('div');e.className='hud';e.id='gsight';e.hidden=true;e.innerHTML=`<style>#gsight{inset:0;overflow:hidden;animation:gsin .14s ease-out}#gsight div,#gsight canvas{position:absolute}#gsight>div{left:50%;top:50%;transform:translate(-50%,-50%)}#gsight .m{left:0;top:0;width:100%;height:100%}#gsight .hu{will-change:transform}body.gnr .wslot{display:none}@keyframes gsin{from{transform:scale(1.2);opacity:.3}}@media(prefers-reduced-motion:reduce){#gsight{animation:none}}</style><div><canvas class="m"></canvas><canvas class="hu"></canvas><canvas class="b"></canvas><canvas class="n"></canvas></div>`;
  const s=$('hudTL');s.parentNode.insertBefore(e,s);const q=n=>e.querySelector(n);GNR.c=q('.m');GNR.hu=q('.hu');GNR.b=q('.b');GNR.n=q('.n');GNR.lb=document.createElement('canvas');
  if(document.fonts&&document.fonts.load)Promise.all([GNF(600,20),GNF(700,20),GNF(700,20,1)].map(f=>document.fonts.load(f,'0123456789m距離射撃可装填中旋回弾切程外北東南西').catch(()=>0))).then(()=>{GNR.key='';});return e;} // 字の形が届いたら、描き直す
// 絵を置く：まん中から (X,Y) の所に、幅 w・高さ h
const gnrPut=(e,X,Y,w,h,k,dp)=>{e.width=Math.round(w*k*dp);e.height=Math.round(h*k*dp);Object.assign(e.style,{width:w*k+'px',height:h*k+'px',left:GNR.R+(X-w/2)*k+'px',top:GNR.R+(Y-h/2)*k+'px'});const x=e.getContext('2d');x.setTransform(k*dp,0,0,k*dp,w/2*k*dp,h/2*k*dp);return x;};
function gnrFace(v){const D=GNR.R*2,k=GNR.R/187,dp=Math.min(3,window.devicePixelRatio||1),dk=!!(CAVE||WEATHER[WX]&&WEATHER[WX].night),key=[v.kind,D,dp,dk,SG.W>SG.H].join();if(key===GNR.key)return;GNR.key=key;GNR.bk='';GNR.az=-9;GNR.k=k;GNR.dp=dp;const c=GNR.c,s=Math.round(D*dp),C=GNR.col=dk?'#c4ffd6':'#ecfff3';c.parentNode.style.width=c.parentNode.style.height=D+'px';c.width=c.height=s;
  let x=c.getContext('2d');x.setTransform(k*dp,0,0,k*dp,s/2,s/2);gnrMarks(x,v.kind,18.7/Math.tan(GNV[v.kind].a*Math.PI/360)/100,C);
  const u=k*dp,lb=GNR.lb;lb.width=Math.round(28*24*u);lb.height=Math.round(16*u);x=lb.getContext('2d');x.setTransform(u,0,0,u,0,0);for(let i=0;i<24;i++){const n=GND[i*15];gnTx(x,n||String(i*15).padStart(3,'0'),i*28+14,8.3,n?10:10.5,C,'center',!!n);}
  x=gnrPut(GNR.n,0,-103,GNW*2,44,k,dp);const gr=c=>{const g=x.createLinearGradient(-GNW,0,GNW,0);[[0,0],[.3,1],[.7,1],[1,0]].forEach(([p,a])=>g.addColorStop(p,c(a)));return g;};GNR.g0=gr(a=>`rgba(3,8,6,${.62*a})`);GNR.g1=gr(a=>dk?`rgba(196,255,214,${a})`:`rgba(236,255,243,${a})`);
  const Y=SG.W>SG.H?122:105; // 縦向きは、「降車」のボタンの上
  x=gnrPut(GNR.hu,-108,Y,34,34,k,dp);gnLn(x,1.1,C,()=>{x.rect(-6.5,-9.5,13,19);x.moveTo(-6.5,-4.6);x.lineTo(6.5,-4.6);});gnrPut(GNR.b,0,Y,250,34,k,dp);}
// 撃てるかの表示 [字, 字の色, 枠の色, 地の色]。Quest のモニター（part_mon.js）と同じ物
const GNST=[['射撃可','#7dffa0','#63ff8b','rgba(6,22,12,.62)'],['装填中','#ffd58a',SGC,'rgba(24,14,4,.62)'],['旋回中','#ffd58a',SGC,'rgba(24,14,4,.62)'],['弾切れ','#ff9a8c','#ff4b3a','rgba(26,6,4,.62)'],['射程外','#c3cfc6','#9fb3a6','rgba(10,14,12,.62)']];
// ---- 下の数字と、撃てるか（1 秒に 10 回まで）。方位は、向きが変わるたびに帯をずらす
function gnrBar(v){const C=GNR.col;gnrTape(((Math.PI-P.yaw)/(2*Math.PI)%1+1)%1*360);GNR.hu.style.transform=`rotate(${(v.turYaw-v.yaw).toFixed(3)}rad)`;GNR.c.style.transform=reduceMotion||Math.abs(SG.kk)<.02?'':`scale(${(1+.035*SG.kk).toFixed(4)})`;
  const t=performance.now();if(t-GNR.t<100&&GNR.bk)return;GNR.t=t;const o=sgLook(),R=Math.round(v.kind==='mlrs'?SG.d:GNR.d),z=o.e?0:Math.round(o.r*28),st=o.e?3:o.r<1?1:GNR.w?2:R>(RGV[v.kind]||999)?4:0,key=[R,z,st].join();if(key===GNR.bk)return;GNR.bk=key;
  const x=GNR.b.getContext('2d'),n=R>0&&R<999?String(R):'---';x.clearRect(-125,-17,250,34);gnTx(x,n,-2,0,27,st===4?'#9fb3a6':C,'right',0,700);const w=x.measureText(n).width;gnTx(x,'m',2,4,14,st===4?'#9fb3a6':C,'left');gnTx(x,'距離',-8-w,2.5,9.5,C,'right',1);
  x.beginPath();x.moveTo(-109,-15);x.lineTo(-107,-15);x.lineTo(-107,-3);x.lineTo(-104.4,-2);x.lineTo(-104.4,4);x.lineTo(-111.6,4);x.lineTo(-111.6,-2);x.lineTo(-109,-3);x.closePath();x.lineWidth=1.2;x.strokeStyle=GNK;x.stroke();x.fillStyle=SGC;x.fill(); // 砲（いつも上向き。車体の絵のほうが回る）
  const [b,q,l,f]=GNST[st];x.fillStyle=f;x.fillRect(24,-9,56,18);if(st===1){x.fillStyle='rgba(255,181,46,.45)';x.fillRect(24,-9,2*z,18);}x.lineWidth=1.1;x.strokeStyle=l;x.strokeRect(24.5,-8.5,55,17);x.font=GNF(700,11,1);x.textAlign='center';x.textBaseline='middle';x.fillStyle=q;x.fillText(b,52,.6);}
// 近く（18 m まで）にいる隊員と相方の、頭の上の体力の棒は出さない。大きくして見ているので、すぐ前に立たれると棒が目盛りをふさぐ
function gnrTags(on){for(const n of RP?[...npcs,RP]:npcs){const g=n.m&&n.m.root;if(!g)continue;const b=on&&camera.position.distanceToSquared(n.pos)<324?VRHID:0;for(const o of g.children)if(o.isSprite)o.layers.set(b);}}
function gnrFrame(v,on){if(!on){if(GNR.el&&!GNR.el.hidden){GNR.el.hidden=true;document.body.classList.remove('gnr');gnrTags(false);}return;}gnrTags(true);if(!GNR.el)gnrMake();gnrFace(v);
  if(v.kind!=='mlrs'&&(GNR.i=(GNR.i|0)+1)%6===1){const h=rayAim(camera.position,aimDir(_g3),.2,600);GNR.d=h.kind||h.t<599?h.t:0;}gnrBar(v);if(GNR.el.hidden){GNR.el.hidden=false;document.body.classList.add('gnr');}}
