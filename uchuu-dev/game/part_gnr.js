// ================= 砲手の照準器：武器を「ズーム」でのぞいたときの、丸い視野と目盛り =================
// 手本は本物の戦車の照準器。黒く細い目盛りは視野のまん中から動かない。砲が今向いている所は小さな光る点（sgPaint の 'pip'）で出し、砲が向き終わると、まん中に重なる
// 下の黒い帯の光る数字は、まん中に見えている所までの距離（m）。左の四角は、撃てるときに緑に点く。ロケット砲車では、左に方位（北から時計まわりに 6400 ミル）も出す
// 幅の単位はミル（1000 m 先で 1 m）。横の目盛りは、走っている敵の少し先を狙う目安。照準も砲も、敵には寄らない
// a＝丸い視野の角度（度）、up＝のぞく高さ（ロケット砲車だけ。落とす地面が見えるよう、のばした柱の上から見る）
const GNV={tank:{a:22},apc:{a:26},mlrs:{a:34,up:9}};
let GNS='';const GNR={on:false,el:null,c:null,b:null,key:'',bk:'',t:0,R:0,d:0};
const gnrOn=v=>!VR.on&&G.zoom&&!!v&&!v.mg&&!v.dead&&!!GNV[v.kind]&&VTanks.has(v)&&P.downT<=0&&G.state==='playing';
// ---- 眺め：砲身の線の上、砲口のすぐ先から見る（どの距離でも、まん中が当たる所になる。発射の炎と煙は後ろへ行く）。壁に砲を突っこんでいるときは、壁の手前
function gnrCam(dt,T,v){if(!gnrOn(v)){if(GNR.on){GNR.on=false;camOff.dist=FPV?.3:vkD(v).cam[0];camera.fov=66;camera.updateProjectionMatrix();}return false;}
  const D=GNV[v.kind],f=aimDir(tmpF),c=camera.position,W=SG.W||innerWidth,Hh=SG.H||innerHeight;GNR.on=true;camOff.dist=.3;player.visible=false;
  if(D.up){_k1.set(v.pos.x,v.pos.y+3.4,v.pos.z);const u=sgGround(_k1,tmpA.set(0,1,0),0,D.up).t;c.copy(_k1);c.y+=Math.max(0,Math.min(D.up-3.4,u-.5));}
  else{T.root.updateMatrixWorld(true);T.gun.getWorldPosition(_k1);const L=(T.mz?T.mz.z:3)+.6;c.copy(_k1).addScaledVector(f,Math.max(.2,Math.min(L,sgGround(_k1,f,0,L+1).t-.4)));}
  tmpA.copy(f);const sh=reduceMotion?G.shake*.3:G.shake;if(sh>0){tmpA.x+=rand(-sh,sh)*.02;tmpA.y+=rand(-sh,sh)*.02;tmpA.z+=rand(-sh,sh)*.02;}camera.lookAt(tmpA.add(c));
  GNR.R=Math.round(Math.min(W,Hh)*.48);const fov=Math.atan(Math.tan(D.a*Math.PI/360)*Hh/2/GNR.R)*360/Math.PI;if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}return true;}
// ---- 目盛りの絵。単位は、丸い視野の半径を 100 とした長さ。m＝1 ミルの長さ、st＝{l 線の色, h 縁どりの色}
function gnrMarks(x,k,m,st,z){const M=(a,b)=>x.moveTo(a,b),L=(a,b)=>x.lineTo(a,b),ln=(w,f)=>{if(z)w=w<1?w*2.5:w*1.3;for(const [q,c] of [[w+(z?2.2:1),st.h],[w,w>2&&st.p||st.l]]){x.lineWidth=q;x.strokeStyle=c;x.beginPath();f();x.stroke();}};x.lineCap='butt';x.lineJoin='miter';
  const tx=(s,X,Y,n,al)=>{if(z)return;x.font=`700 ${n}px "Barlow Condensed","Zen Kaku Gothic New",sans-serif`;x.textAlign=al||'center';x.textBaseline='middle';x.lineWidth=1;x.strokeStyle=st.h;x.strokeText(s,X,Y);x.fillStyle=st.l;x.fillText(s,X,Y);};
  if(k==='old'){ // 見本：昔の戦車風。まん中の三角の先が当たる所、左右の小さい三角は横へ走る敵の先を狙う目安
    const T=(X,w,h,q)=>ln(q,()=>{M(X,0);L(X-w,h);L(X+w,h);x.closePath();});x.lineJoin='miter';T(0,5.2,9.4,1.5);for(const s of [-1,1])for(const i of [1,2,3])T(s*(8+i*10),2.5,4.6,.95);return;}
  if(k==='tank'){ // 戦車砲：まん中のあいた細い十字と、10 ミルごとの目盛り。右下は、高さ 2.5 m の物の大きさから距離を測る目盛り
    ln(.75,()=>{for(const s of [-1,1]){M(s*9*m,0);L(s*105*m,0);for(let i=1;i<=10;i++){const q=i%5?1.7:4.2;M(s*i*10*m,-q);L(s*i*10*m,q);}}M(0,9*m);L(0,75*m);for(let i=2;i<=7;i++){const q=i===5?4.2:2;M(-q,i*10*m);L(q,i*10*m);}M(0,-9*m);L(0,-34*m);});
    ln(2.8,()=>{M(-97,0);L(-105*m-4,0);M(97,0);L(105*m+4,0);M(0,-97);L(0,-70);});for(const s of [-1,1]){tx('5',s*50*m,9.2,7);tx('10',s*100*m,9.2,7);}
    if(z)return;const X=d=>30+(d-50)*.30,Y=d=>61-2500/d*m;ln(.75,()=>{M(X(45),61);L(X(168),61);for(let d=50;d<=160;d+=5)d===50?M(X(d),Y(d)):L(X(d),Y(d));for(const d of [50,75,100,150]){M(X(d),Y(d)-1.4);L(X(d),Y(d)+1.8);}});for(const d of [50,100,150])tx(String(d),X(d),Y(d)-5.2,5.6);tx('2.5',X(45)-1.5,61,5.6,'right');}
  else if(k==='apc'){ // 機関砲：小さな輪と、20 ミルごとの点。両わきの弧は、横へ走る敵の先を狙う目安
    ln(.75,()=>{M(11*m,0);x.arc(0,0,11*m,0,7);for(let i=0;i<4;i++){const c=Math.round(Math.cos(i*Math.PI/2)),s=Math.round(Math.sin(i*Math.PI/2)),e=i===3?46:i===1?96:120;M(c*17*m,s*17*m);L(c*e*m,s*e*m);}for(const r of [50,100])for(const s of [0,Math.PI]){const q=r===50?.42:.30;M(Math.cos(s-q)*r*m,Math.sin(s-q)*r*m);x.arc(0,0,r*m,s-q,s+q);}});
    for(const [q,c] of [[1.9,st.h],[1.35,st.l]]){x.fillStyle=c;for(let i=0;i<4;i++)for(let j=2;j<=(i===3?2:i===1?4:5);j++){const c2=Math.round(Math.cos(i*Math.PI/2)),s2=Math.round(Math.sin(i*Math.PI/2));x.beginPath();x.arc(c2*j*20*m,s2*j*20*m,q,0,7);x.fill();}}
    ln(2.8,()=>{M(-97,0);L(-120*m-5,0);M(97,0);L(120*m+5,0);M(0,-97);L(0,-66);});for(const s of [-1,1])tx('10',s*100*m+s*5,-33*m-1,6.4);}
  else{ // ロケット弾：砲兵の観測鏡。上下左右に、10 ミルごとの長い目盛り
    ln(.75,()=>{for(const [u,v,n] of [[1,0,21],[-1,0,21],[0,-1,21],[0,1,16]]){M(u*7*m,v*7*m);L(u*(n*10+3)*m,v*(n*10+3)*m);for(let i=1;i<=n;i++){const q=i%5?1.5:i%10?2.8:4;M(u*i*10*m-v*q,v*i*10*m-u*q);L(u*i*10*m+v*q,v*i*10*m+u*q);}}});
    for(const n of [10,20])for(const s of [-1,1])tx(String(n),s*n*10*m,9,6.2);for(const [n,s] of [[10,-1],[20,-1],[10,1]])tx(String(n),7.5,s*n*10*m,6.2,'left');}}
// 光る数字（7 本の棒）。h＝高さ
const GN7={0:63,1:6,2:91,3:79,4:102,5:109,6:125,7:7,8:127,9:111,'-':64};
function gnrNum(x,s,X,Y,h,c){const w=h*.50,p=h*.76,t=h*.068,g=h*.022,K=y=>(h/2-y)*.10;x.fillStyle=c;x.beginPath();for(const ch of s){const b=GN7[ch]|0;[[0,0,w,0],[w,0,w,h/2],[w,h/2,w,h],[0,h,w,h],[0,h/2,0,h],[0,0,0,h/2],[0,h/2,w,h/2]].forEach((q,i)=>{if(!(b>>i&1))return;const v=q[0]===q[2],a=v?q[1]:q[0],z=v?q[3]:q[2];
  [[a+g,0],[a+g+t,-t],[z-g-t,-t],[z-g,0],[z-g-t,t],[a+g+t,t]].forEach(([l,n],k)=>{const u=v?q[0]+n:l,y=v?l:q[1]+n;x[k?'lineTo':'moveTo'](X+u+K(y),Y-h/2+y);});x.closePath();});X+=p;}x.fill();return X;}
// ---- 画面の上に重ねる：黒いふちと目盛り（変わらない絵）と、下の数字（1 秒に 10 回まで）
function gnrMake(){const e=GNR.el=document.createElement('div');e.className='hud';e.id='gsight';e.hidden=true;e.innerHTML='<style>#gsight{inset:0;overflow:hidden;animation:gsin .14s ease-out}#gsight div{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}#gsight canvas{position:absolute;left:0;top:0;width:100%;height:100%}#gsight canvas+canvas{top:auto;bottom:0;height:22%}body.gnr .wslot{display:none}@keyframes gsin{from{transform:scale(1.2);opacity:.3}}@media(prefers-reduced-motion:reduce){#gsight{animation:none}}</style><div><canvas></canvas><canvas></canvas></div>';
  const s=$('hudTL');s.parentNode.insertBefore(e,s);GNR.c=e.querySelectorAll('canvas')[0];GNR.b=e.querySelectorAll('canvas')[1];return e;}
function gnrFace(v){const D=GNR.R*2,dp=Math.min(3,window.devicePixelRatio||1),dk=!!(CAVE||WEATHER[WX]&&WEATHER[WX].night),key=[v.kind,D,dp,dk].join();if(key===GNR.key)return;GNR.key=key;GNR.bk='';const c=GNR.c,x=c.getContext('2d'),s=Math.round(D*dp);c.parentNode.style.width=c.parentNode.style.height=D+'px';c.width=c.height=s;GNR.b.width=s;GNR.b.height=Math.round(s*.22);
  x.setTransform(s/200,0,0,s/200,s/2,s/2);GNR.el.style.background=GNS==='full'?'none':`radial-gradient(circle at 50% 50%,rgba(3,4,3,0) ${GNR.R-2}px,#030403 ${GNR.R-.5}px)`;if(GNS!=='full'){x.fillStyle='rgba(150,165,96,.055)';x.fillRect(-100,-100,200,200);const q=x.createRadialGradient(0,0,80,0,0,100);q.addColorStop(0,'rgba(2,3,2,0)');q.addColorStop(.6,'rgba(2,3,2,.28)');q.addColorStop(.86,'rgba(2,3,2,.80)');q.addColorStop(1,'rgba(2,3,2,1)');x.fillStyle=q;x.fillRect(-100,-100,200,200);}
  if(!GNS){x.fillStyle='#030403';x.fillRect(-100,78,200,24);const g=x.createLinearGradient(0,73,0,78);g.addColorStop(0,'rgba(2,3,2,0)');g.addColorStop(1,'rgba(2,3,2,.9)');x.fillStyle=g;x.fillRect(-100,73,200,5);}
  gnrMarks(x,GNS==='old'?'old':v.kind,.1/Math.tan(GNV[v.kind].a*Math.PI/360),dk?{l:'rgba(236,88,44,.90)',h:'rgba(12,5,2,.5)',p:'rgba(112,34,18,.85)'}:{l:'rgba(5,7,5,.94)',h:'rgba(232,238,214,.20)'});}
function gnrBar(v){const t=performance.now();if(t-GNR.t<100&&GNR.bk)return;GNR.t=t;const o=sgLook(),R=Math.round(v.kind==='mlrs'?SG.d:GNR.d),z=o.e?0:Math.round(o.r*26),az=v.kind==='mlrs'&&SG.W>SG.H?Math.round(((Math.PI-P.yaw)/(2*Math.PI)%1+1)%1*640)*10%6400:0,rd=o.r>=1&&!o.e&&!GNR.w,key=[R,z,o.e|0,rd|0,az].join();if(key===GNR.bk)return;GNR.bk=key;
  const c=GNR.b,x=c.getContext('2d'),s=c.width/200,A='#ff7a34',D=v.kind==='mlrs'&&SG.W>SG.H;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(s,0,0,s,c.width/2,-56*s);
  if(GNS==='old')return gnrOld(R,rd,o);if(GNS==='full'){x.fillStyle='rgba(3,4,3,.62)';x.beginPath();x.roundRect(D?-42:-20,80,D?92:48,17.5,3);x.fill();}const n=R>0&&R<999?String(R).padStart(4,'0'):'----',X=D?6:-16;gnrNum(x,n,X,87,9.5,A);if(D)gnrNum(x,String(az).padStart(4,'0'),-38,87,9.5,A);
  const B=X+32;x.lineWidth=1.3;x.strokeStyle=rd?'#6dff7a':o.e?'#ff4030':A;x.strokeRect(B,83,8,8);if(rd){x.fillStyle='#6dff7a';x.fillRect(B+1.6,84.6,4.8,4.8);}
  if(z<26){x.fillStyle='rgba(255,122,52,.28)';x.fillRect(X,94,26,1.5);x.fillStyle=o.e?'#ff4030':A;x.fillRect(X,94,o.e?26:z,1.5);}}
function gnrFrame(v,on){if(!on){if(GNR.el&&!GNR.el.hidden){GNR.el.hidden=true;document.body.classList.remove('gnr');}return;}if(!GNR.el)gnrMake();gnrFace(v);
  if(v.kind!=='mlrs'&&(GNR.i=(GNR.i|0)+1)%4===1){const h=rayWorld(camera.position,aimDir(_g3),.2,600);GNR.d=h.kind||h.t<599?h.t:0;}gnrBar(v);if(GNR.el.hidden){GNR.el.hidden=false;document.body.classList.add('gnr');}}

// 見本：昔の戦車風の、まわりの距離の目盛り（上の三角の針が指す数字×10 m）と、撃てるときに点くランプ
function gnrOld(R,rd,o){const c=GNR.c,x=c.getContext('2d'),k=GNR.key;GNR.key='';gnrFace(VEH.cur);GNR.key=k;GNR.bk='-';x.save();const st={l:'rgba(5,7,5,.94)',h:'rgba(232,238,214,.25)'},A=d=>-Math.PI/2+(d-clamp(R,0,300))*.0125;x.lineCap='butt';
  for(const [w,q] of [[1,st.h],[0,st.l]]){x.strokeStyle=q;for(let d=0;d<=300;d+=5){const a=A(d);if(Math.abs(a+Math.PI/2)>1.9)continue;const m=d%50===0?6.5:d%25===0?4.6:2.8;x.lineWidth=(d%50===0?1.1:.7)+w;x.beginPath();x.moveTo(Math.cos(a)*76,Math.sin(a)*76);x.lineTo(Math.cos(a)*(76-m),Math.sin(a)*(76-m));x.stroke();}x.lineWidth=.9+w;x.beginPath();x.arc(0,0,76,-Math.PI/2-1.9,-Math.PI/2+1.9);x.stroke();}
  x.font='700 7.4px "Barlow Condensed",sans-serif';x.textAlign='center';x.textBaseline='middle';for(let d=0;d<=300;d+=50){const a=A(d);if(Math.abs(a+Math.PI/2)>1.85)continue;x.save();x.translate(Math.cos(a)*64,Math.sin(a)*64);x.rotate(a+Math.PI/2);x.lineWidth=1.2;x.strokeStyle=st.h;x.strokeText(d/10,0,0);x.fillStyle=st.l;x.fillText(d/10,0,0);x.restore();}
  x.beginPath();x.moveTo(0,-77);x.lineTo(-3.4,-84);x.lineTo(3.4,-84);x.closePath();x.fillStyle=st.l;x.fill();
  x.beginPath();x.arc(0,85,3.4,0,7);x.fillStyle=rd?'#6dff7a':'rgba(90,20,10,.9)';x.fill();x.lineWidth=1.1;x.strokeStyle='#030403';x.stroke();x.restore();}
