
/* ================= VR（Quest のブラウザ、WebXR） =================
   描画だけ VR.cam（VR.rig の子）で行う。ゲーム側の camera には毎フレーム頭の位置と向きを写すので、
   空・音・遠近の切り替えなど camera を見る既存の処理はそのまま動く。
   P.yaw は頭の向き（進む向き・レーダー）、aimDir() は銃を持つ手の向き。
   VR.R は銃の手、VR.L は支える手（左利きの設定では左右が入れ替わる）。 */
// 遊ぶ人が作戦室の「設定」で変える値（この端末に保存）
const VRS={turn:30,vig:2,spd:1,cnt:1,det:1,lefty:false,help:true,fps:true,rad:1};
try{const o=JSON.parse(localStorage.getItem('hf.vr')||'null');if(o)for(const k in VRS)if(typeof o[k]===typeof VRS[k])VRS[k]=o[k];}catch(e){}
const VRC={eye:1.62,           // 立っているときの目の高さ（m）。座っていてもこの高さから見える
  scale:.9,                   // 描画の細かさ（1 が標準）。下げると軽くなる
  q:1,                        // 重いときに自動で下がる（.5〜1）
  speed:.8,count:.45,detail:70,lod:24,vign:.85}; // 下の vrApply() が設定から決める
function vrApply(keep){
  VRC.speed=[.62,.8,1][VRS.spd];        // 歩く速さ（通常版に対する比）
  VRC.count=[.5,1,1.3][VRS.cnt];         // 敵の数（通常版に対する比）
  VRC.detail=[42,70,110][VRS.det];      // 小物を描く遠さ（部品の大きさ×この値＋30m）
  VRC.lod=[16,24,40][VRS.det];          // 敵を細かく描く近さ（m）
  VRC.vign=[0,.5,.85][VRS.vig];         // 移動中に視野の端を暗くする強さ
  if(keep)try{localStorage.setItem('hf.vr',JSON.stringify(VRS));}catch(e){}}
vrApply();
Object.assign(VR,{rig:new THREE.Group(),cam:new THREE.PerspectiveCamera(80,1,.05,3600),R:new THREE.Group(),L:new THREE.Group(),yaw:0,hOff:0,y:0,lx:0,lz:0,hx:0,hy:1.6,hz:0,hq:new Q(),
  ox:0,oz:0,mode:'seat',seat:0,cal:false,btn:{},turned:false,home:null,fireN:0,hudT:0,msgYaw:null,overT:0,rayT:0,src:{},kick:0,fps:72,helpT:0,noPad:0,nearT:0,near:null,hurt:null,lobby:false,wait:false,iv:14,js:0,px:1,canPx:false});
VR.rig.add(VR.cam,VR.R,VR.L);VR.rig.visible=false;scene.add(VR.rig);
renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');renderer.xr.setFramebufferScaleFactor(VRC.scale);
const _vo=new V3(),_vq=new Q(),_vm=new M4(),_vd=new V3(),_vu=new V3(),_r2=[0,0];
function vrOnly(o){o.traverse(m=>{m.layers.mask=6;});return o;} // 両目だけに見せる（照準器の映像には写さない）
function vrBuzz(h,v,ms){try{VR.src[h].gamepad.hapticActuators[0].pulse(v,ms);}catch(e){}}

// ---- 手元と正面の表示。DOM の HUD は VR では見えないので、同じ値を板に描く
function vrPanel(w,h,W_,H_,par,over){const [c,x]=cv(w,h);const t=new THREE.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;
  const m=vrOnly(new THREE.Mesh(new THREE.PlaneGeometry(W_,H_),new THREE.MeshBasicMaterial({map:t,transparent:true,fog:false,depthTest:!over,depthWrite:false})));m.renderOrder=over?60:40;par.add(m);return {c,x,t,m,w,h,W:W_,H:H_,key:null};}
const VRF='"Zen Kaku Gothic New","Noto Sans JP",sans-serif',VRD='"Black Ops One","Zen Kaku Gothic New",sans-serif';
const UC={tx:'#efe6d2',dim:'#a89c86',hz:'#ffc21a',ok:'#63f09a',ng:'#ff4b3a',ink:'#14110e'};
function uT(x,s,px,py,sz,col,al,wt,mw,f){x.font=`${wt||700} ${sz}px ${f||VRF}`;x.fillStyle=col||UC.tx;x.textAlign=al||'left';if(mw)x.fillText(s,px,py,mw);else x.fillText(s,px,py);}
function uWrap(x,s,px,py,w,sz,lh,max,col,wt){x.font=`${wt||500} ${sz}px ${VRF}`;x.fillStyle=col||UC.tx;x.textAlign='left';let ln='',n=0;const out=[];
  for(const ch of String(s)){if(ch==='\n'){out.push(ln);ln='';continue;}if(ln&&x.measureText(ln+ch).width>w&&!'。、」）！？ー'.includes(ch)){out.push(ln);ln='';}ln+=ch;}if(ln)out.push(ln);
  for(const l of out){if(n>=max)break;x.fillText(n===max-1&&out.length>max?l.slice(0,-1)+'…':l,px,py+n*lh);n++;}return py+n*lh;}
function uStripe(x,y,w,h){x.save();x.beginPath();x.rect(0,y,w,h);x.clip();x.fillStyle=UC.ink;x.fillRect(0,y,w,h);x.fillStyle=UC.hz;for(let i=-h*2;i<w+h;i+=h*2.6){x.beginPath();x.moveTo(i,y+h);x.lineTo(i+h,y);x.lineTo(i+h*2.3,y);x.lineTo(i+h*1.3,y+h);x.fill();}x.restore();}
// ---- 画面に固定した表示：左上に装甲と作戦の状況、右上にレーダー（part_rad.js）、銃と反対側の下に弾数。頭に付いてくるので、いつも同じ場所に見える
const VRhd=new THREE.Group(),HUDD=1.5;VRhd.visible=false;VR.cam.add(VRhd); // HUDD＝目からの距離（m）
function vrFix(m,yaw,pit,d=HUDD){const a=yaw*Math.PI/180,b=pit*Math.PI/180;m.position.set(Math.sin(a)*Math.cos(b)*d,Math.sin(b)*d,-Math.cos(a)*Math.cos(b)*d);m.rotation.set(b,-a,0,'YXZ');} // 画面の中の角度（度）で置き、目のほうへ向ける
// 街や敵よりは必ず手前に見せ、目から 0.7m より近い銃や手には隠れるようにする（奥の表示が手前の銃に重なると、二重に見えて疲れる）
function vrOver(m,ord){m.renderOrder=ord;m.frustumCulled=false;m.material.depthTest=true;m.material.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z=(projectionMatrix[3][2]/.7-projectionMatrix[2][2])*gl_Position.w;');};return m;}
const VRst=vrPanel(384,270,.445,.3129,VRhd),VRam=vrPanel(320,116,.33,.1196,VRhd);vrOver(VRst.m,56);vrOver(VRam.m,56);vrFix(VRst.m,-20,10.8);
// 支える手（手袋）。板がなくなると手の場所が分からなくなるので、形だけ見せる
const VRhand=(()=>{const A=[],N=[],box=(w,h,d,x,y,z,rx,ry)=>{const g=new THREE.BoxGeometry(w,h,d).toNonIndexed();g.applyMatrix4(new M4().compose(new V3(x,y,z),new Q().setFromEuler(new THREE.Euler(rx||0,ry||0,0)),new V3(1,1,1)));A.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);};
  box(.032,.08,.08,-.02,0,.012);box(.05,.064,.075,-.01,-.002,.088);for(let i=0;i<4;i++){box(.05,.0175,.024,.002,.03-i*.0205,-.038);box(.02,.0175,.036,.028,.03-i*.0205,-.018);}box(.022,.022,.056,.006,.049,-.004,.22,-.4);
  const m=vrOnly(new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(A,3)).setAttribute('normal',new THREE.Float32BufferAttribute(N,3)),new THREE.MeshLambertMaterial({color:0x4a5040})));VR.L.add(m);return m;})();
const VRmsg=vrPanel(1024,420,1.9,.78,VR.rig,true),VRhR=vrPanel(420,330,.21,.165,VR.R),VRhL=vrPanel(420,330,.21,.165,VR.L),VRmk=vrPanel(256,112,1.7,.744,scene,true);
VRmsg.m.visible=VRmk.m.visible=false;vrOver(VRmsg.m,60);
VRhR.m.material.depthWrite=VRhL.m.material.depthWrite=true; // 手元の操作説明が、画面の表示に重ならないように
function vrAmPos(){const mg=VEH.cur&&VEH.cur.mg;vrFix(VRam.m,VRS.lefty?19.5:mg?-28:-19.5,mg?-10:-12.5);} // 機銃の席では、左の弾薬箱に隠れない所へずらす
function vrHands(){const k=VRS.lefty?-1:1;vrAmPos();VRhand.scale.x=k;
  VRhR.m.position.set(.16*k,.05,.03);VRhR.m.rotation.set(-.6,-.2*k,0);VRhL.m.position.set(-.17*k,.05,.02);VRhL.m.rotation.set(-.6,.2*k,0);
  const [A,B,X,Y]=VRS.lefty?['X','Y','A','B']:['A','B','X','Y'];
  const put=(p,t,L)=>{const x=p.x;x.clearRect(0,0,p.w,p.h);x.fillStyle='rgba(20,17,14,.86)';x.fillRect(0,0,p.w,p.h);uStripe(x,0,p.w,8);uT(x,t,18,46,26,UC.dim);L.forEach((l,i)=>{uT(x,l[0],18,92+i*46,28,UC.hz);uT(x,l[1],170,92+i*46,28,UC.tx,'left',700,238);});p.t.needsUpdate=true;};
  if(VEH.cur){const V=VEH.cur,D=vkD(V),k=V.kind,ma=coMate(),dr=!ma||coMe()===1;put(VRhR,'銃を持つ手',V.mg?[['トリガー','機銃を撃つ'],['向ける','機銃が追う'],['グリップ','弾帯を替える'],[B,ma?'相方と席を替わる':D.gun+(k==='scout'?'へ移る':'に戻る')],['スティック','見る向き']]:k==='scout'?[['トリガー','クラクション'],[B,ma?'相方と席を替わる':'機銃に移る'],['スティック','見る向き']]:[['トリガー',k==='mlrs'?'引く間、次々に撃つ':k==='apc'?'引く間、撃ち続ける':'主砲を撃つ'],['向ける',k==='mlrs'?'落とす場所を狙う':'砲塔が追う'],[B,ma?'相方と席を替わる':'機銃に移る'],['スティック','見る向き']]);put(VRhL,'支える手',dr?[['上下','前進・後退'],['左右',k==='tank'?'曲がる':'ハンドル'],[X,'降りる'],[Y,NET.on?'メニュー':'一時停止']]:[['運転は',String(NET.mateNick||'相方')],[X,'降りる'],[Y,'メニュー']]);return;}
  put(VRhR,'銃を持つ手',[['トリガー','射撃'],['グリップ','リロード'],[A,'ジャンプ'],[B,'武器を替える'],['スティック','向きを変える']]);
  put(VRhL,'支える手',[['スティック','移動'],['押し込む','隊員と歌う'],['グリップ','銃を両手で支える'],[X,'よける・車両に乗る'],[Y,'一時停止']]);}
vrHands();
function vrHud(dt){
  VRhd.visible=G.state==='playing'&&!VR.lobby&&!VR.loading&&!UI.view;if(!VRhd.visible)return;
  const V=VEH.cur;VRrad.d.rotation.z=-P.yaw; // レーダーは北を上にして描いておき、板のほうを毎コマ回す（なめらかで軽い）
  if((VR.hudT-=dt)<=0){VR.hudT=.15;const yw=P.yaw;P.yaw=0;drawRadar(VRrad.x);P.yaw=yw;VRrad.t.needsUpdate=true;
    if((VR.perfT=(VR.perfT||0)-1)<=0){VR.perfT=4;VR.perf=VRS.fps?[Math.round(VR.fps),Math.round(VR.s.frameRate||72),VR.js.toFixed(1),VR.canPx?Math.round(VR.px*100)+'%':'固定']:null;}
    const cur=V?V.hp:P.hp,mx=V?V.maxhp:P.maxhp,hp=Math.max(0,Math.ceil(cur)),k=clamp(cur/mx,0,1),low=k<.3,wv=H.waveNum.textContent||'',lf=H.leftN.textContent||0,sq=$('squadN').textContent,f=VR.perf,mt=NET.on&&RP?[RP.down?1:0,Math.max(0,Math.round(RP.hp/RP.maxhp*20)),Math.round(Math.hypot(RP.pos.x-P.pos.x,RP.pos.z-P.pos.z)/5)*5,NET.mateNick]:null,key=[V?1:0,hp,mx,wv,lf,sq,f,mt].join('|');
    if(key!==VRst.key){VRst.key=key;const x=VRst.x;x.clearRect(0,0,384,270);x.fillStyle='rgba(20,17,14,.58)';x.fillRect(0,0,384,(f?216:148)+(mt?54:0));x.fillStyle=UC.hz;x.fillRect(0,0,384,5);
      uT(x,V?'車両の装甲':'ARMOR',16,42,26,UC.dim);uT(x,String(hp),V?300:290,46,42,low?UC.ng:UC.tx,'right',900);uT(x,'/'+Math.round(mx),368,46,26,UC.dim,'right');
      x.fillStyle='rgba(0,0,0,.55)';x.fillRect(16,58,352,18);x.fillStyle=low?UC.ng:UC.ok;x.fillRect(16,58,352*k,18);
      uT(x,'残敵 '+lf,16,126,42,UC.hz,'left',900);uT(x,wv,368,104,27,UC.tx,'right');uT(x,'隊員 '+sq,368,136,27,UC.tx,'right');
      if(f){x.fillStyle='rgba(239,230,210,.2)';x.fillRect(16,148,352,2);uT(x,f[0]+' / '+f[1]+' fps',16,178,27,f[0]>66?UC.ok:f[0]>50?UC.hz:UC.ng);uT(x,'画素 '+f[3],368,178,27,UC.tx,'right');uT(x,'計算 '+f[2]+' ms',16,207,27,UC.tx);}
      if(mt){const y=f?216:148;x.fillStyle='rgba(239,230,210,.2)';x.fillRect(16,y,352,2);uT(x,String(mt[3]||'相方').slice(0,8),16,y+37,27,'#9fd0ff','left',900,150);if(mt[0])uT(x,'戦闘不能　'+mt[2]+'m',368,y+37,27,UC.ng,'right',900);else{x.fillStyle='rgba(0,0,0,.55)';x.fillRect(176,y+20,118,16);x.fillStyle='#6fb8ff';x.fillRect(176,y+20,118*mt[1]/20,16);uT(x,mt[2]+'m',368,y+37,24,UC.tx,'right');}}
      VRst.t.needsUpdate=true;}}
  const w=W.st[W.cur];if(!w)return;const A=V?vkAmmo(V):null,am=A?A.a:W.ammo[W.cur],mg=A?A.b:w.mag,rl=A?A.r:W.reloadT[W.cur]>0,p=rl?Math.max(0,Math.round((A?A.p:1-W.reloadT[W.cur]/w.reload)*20)):-1,nm=A?A.n:WBYID[W.slots[W.cur]].name,key=[nm,am,p].join();
  if(key!==VRam.key){VRam.key=key;vrAmPos();const x=VRam.x;x.clearRect(0,0,320,116);x.fillStyle='rgba(20,17,14,.58)';x.fillRect(0,0,320,116);x.fillStyle=UC.hz;x.fillRect(0,0,320,5);uT(x,nm,14,40,28,UC.tx,'left',700,292);
    if(rl){uT(x,A?A.t:'リロード',14,92,30,UC.hz);x.fillStyle='rgba(255,255,255,.2)';x.fillRect(150,70,156,22);x.fillStyle=UC.hz;x.fillRect(150,70,156*p/20,22);}
    else{uT(x,String(am),14,102,62,am?UC.tx:UC.ng,'left',900);const aw=x.measureText(String(am)).width;uT(x,(mg==='km/h'?'':'/ ')+mg,26+aw,100,32,UC.dim);}
    VRam.t.needsUpdate=true;}
}
// 正面の短い案内：作戦名、入手品、乗車など。板は文字の幅に合わせ、長い文は 2 行にする。作戦中は、左の体力の板と右のレーダーの間に入る幅（VRMW）まで
const VRMW=830,VRmq=new Q().setFromEuler(new THREE.Euler(.2,.049,0,'YXZ')); // 作戦中の場所：上へ 11.5 度、左へ 2.8 度
function vrMsgDraw(a,b){const x=VRmsg.x,n=a.length>10?64:92,m=(s,n,k)=>{x.font=`${k} ${n}px ${VRF}`;return x.measureText(s).width;};let L=b?[b]:[];
  if(b&&m(b,50,700)>VRMW-40){let k=0,q=1e9;for(let i=2;i<b.length-1;i++){const d=Math.abs(i-b.length/2)+('、。　 '.includes(b[i-1])?0:6);if(d<q){q=d;k=i;}}L=[b.slice(0,k).trim(),b.slice(k).trim()];}
  const W=clamp(Math.max(a?m(a,n,900):0,...L.map(s=>m(s,50,700)))+64,420,VRMW),X0=512-W/2,y0=a?0:150,h=(a?260:110)+(L.length>1?58:0);x.fillStyle='rgba(20,17,14,.8)';x.fillRect(X0,y0,W,h);x.save();x.translate(X0,0);uStripe(x,y0,W,12);x.restore();
  if(a)uT(x,a,512,136,n,UC.tx,'center',900,W-50);L.forEach((s,i)=>uT(x,s,512,(a?218:y0+78)+i*58,50,a?UC.tx:UC.ok,'center',700,W-50));}
function vrMessage(dt){
  let a='',b='';
  if(VR.loading){a='出撃準備中';b='街を作っています。少しお待ちください';}
  else if(VR.noPad>1.5){a='コントローラーを持ってください';b='手だけでは操作できません';}
  else if(UI.view){}
  else if(G.state==='playing'&&P.downed&&!downWon()){a='戦闘不能';b=NET.mateRev>0?'救助中…　'+Math.round(NET.mateRev*100)+'%':'相方がそばに3秒いると、起き上がれます';}
  else if(G.state==='playing'&&NET.on&&RP&&RP.down&&reviveT>0)b='救助中…　'+Math.round(reviveT/REV_T*100)+'%';
  else if(G.bannerT>0&&H.banner.style.opacity!=='0'){a=H.bBig.textContent;b=H.bSub.hidden?'':H.bSub.textContent;}
  else if(G.toastT>0)b=H.toast.textContent;
  else if(G.state==='playing'&&P.downed)b=WONTX;
  else if(G.state==='playing'&&NET.on&&RP&&RP.down)b=(NET.mateNick||'相方')+' が戦闘不能。緑の円に3秒いると救助';
  else if(G.state==='playing'&&VEH.near&&!VEH.cur)b=(VRS.lefty?'A':'X')+' で'+VEH.near.name+'に乗る'+(coMaV()===VEH.near?`（${NET.mateNick||'相方'}と二人で）`:'');
  else if(G.state==='playing'&&!VEH.cur&&VST.near)b='非常階段から屋上へ上がれる';
  const key=a+'|'+b;VRmsg.m.visible=key!=='|';
  if(key!==VRmsg.key){VRmsg.key=key;const x=VRmsg.x;x.clearRect(0,0,1024,420);
    if(key!=='|')vrMsgDraw(a,b);VRmsg.t.needsUpdate=true;}
  if(VRhd.visible&&VRmsg.m.visible&&!VR.loading&&VR.noPad<=1.5){ // 作戦中は、レーダーと同じように画面の上の真ん中に固定する
    VRmsg.m.scale.setScalar(.278);VRmsg.m.quaternion.copy(VR.hq).multiply(VRmq);VRmsg.m.position.set(0,0,-HUDD).applyQuaternion(VRmsg.m.quaternion);VRmsg.m.position.x+=VR.hx;VRmsg.m.position.y+=VR.hy;VRmsg.m.position.z+=VR.hz;VR.msgYaw=null;return;}
  VRmsg.m.scale.setScalar(1); // それ以外（準備中など）は、正面の大きな板。頭の向きにゆっくり付いてくる
  const hy=vrHeadYaw();if(VR.msgYaw==null||!VRmsg.m.visible)VR.msgYaw=hy;let d=wrapPi(hy-VR.msgYaw);if(Math.abs(d)>.35||VR.msgMv){VR.msgMv=Math.abs(d)>.05;VR.msgYaw+=d*Math.min(1,dt*4);}
  VRmsg.m.position.set(VR.hx+Math.sin(VR.msgYaw)*2.4,VR.hy+(a&&!VR.loading?.5:.42),VR.hz+Math.cos(VR.msgYaw)*2.4);VRmsg.m.rotation.set(0,VR.msgYaw+Math.PI,0);
}
function vrHeadYaw(){_vd.set(0,0,-1).applyQuaternion(VR.hq);return Math.atan2(_vd.x,_vd.z);} // rig の中での頭の向き

// ---- 作戦室：任務の合間にいる部屋。街から離れた高い所に置き、街は隠す
function vrRoom(){if(VR.room)return;const g=VR.room=new THREE.Group(),bm=(t,o)=>new THREE.MeshBasicMaterial(Object.assign({map:t,fog:false},o));g.updateMatrixWorld=function(f){if(this.visible||f)THREE.Object3D.prototype.updateMatrixWorld.call(this,f);};
  {const [c,x]=cv(1024,1024);x.fillStyle='#5a564b';x.fillRect(0,0,1024,1024);speckle(x,0,0,1024,1024,9000,.4);const k=1024/13;
    x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=3;for(let i=0;i<=13;i+=1.625){x.beginPath();x.moveTo(i*k,0);x.lineTo(i*k,1024);x.moveTo(0,i*k);x.lineTo(1024,i*k);x.stroke();}
    for(let i=0;i<48;i++){x.beginPath();x.arc(512,512,k*1.15,i/48*6.2832,(i+1)/48*6.2832);x.arc(512,512,k*1.03,(i+1)/48*6.2832,i/48*6.2832,true);x.fillStyle=i%2?'#c99a18':'#1a1814';x.fill();}
    const v=x.createRadialGradient(512,512,k*1.5,512,512,512);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=v;x.fillRect(0,0,1024,1024);
    const m=new THREE.Mesh(new THREE.CircleGeometry(6.5,48),bm(new THREE.CanvasTexture(c)));m.rotation.x=-Math.PI/2;g.add(m);}
  {const [c,x]=cv(2048,512);x.fillStyle='#737a5e';x.fillRect(0,0,2048,512);speckle(x,0,0,2048,512,9000,.45);
    for(let i=0;i<16;i++){const X0=i*128;x.fillStyle='rgba(0,0,0,.5)';x.fillRect(X0,0,3,512);x.fillStyle='rgba(255,255,255,.07)';x.fillRect(X0+3,0,2,512);for(const y of [40,190,340,450])for(const q of [14,114]){x.fillStyle='rgba(0,0,0,.4)';x.beginPath();x.arc(X0+q,y,3.5,0,7);x.fill();}}
    x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,250,2048,4);
    for(const X0 of [150,1174]){uT(x,'04',X0,190,150,'rgba(239,230,210,.5)','left',400,0,VRD);uT(x,'第4分隊 作戦室',X0+230,150,64,'rgba(239,230,210,.5)','left',900);uT(x,'BRIEFING ROOM',X0+232,196,34,'rgba(239,230,210,.34)','left',400,0,VRD);}
    uStripe(x,470,2048,26);const v=x.createLinearGradient(0,0,0,512);v.addColorStop(0,'rgba(0,0,0,.35)');v.addColorStop(.3,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.4)');x.fillStyle=v;x.fillRect(0,0,2048,512);
    const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.repeat.x=-1;const m=new THREE.Mesh(new THREE.CylinderGeometry(6.5,6.5,3.6,48,1,true),bm(t,{side:THREE.BackSide}));m.position.y=1.8;g.add(m);}
  {const m=new THREE.Mesh(new THREE.CircleGeometry(6.5,48),new THREE.MeshBasicMaterial({color:0x33322a,fog:false}));m.rotation.x=Math.PI/2;m.position.y=3.6;g.add(m);
    for(const z of [-2.2,0,2.2]){const l=new THREE.Mesh(new THREE.PlaneGeometry(4.4,.16),new THREE.MeshBasicMaterial({color:0xfff1cf,fog:false}));l.rotation.x=Math.PI/2;l.position.set(0,3.58,z);g.add(l);}}
  g.position.set(0,600,0);scene.add(g);}
function vrHold(k){ensureOwned();W.slots=save.loadout.slice();W.st=W.slots.map(wstat);W.ammo=W.st.map(w=>w.mag);W.reloadT=[0,0];W.cur=k;showWeaponModel(W.st[k]);}
function vrLobby(tab){
  coLobby();  vrRoom();clearWorld();setWeather('clear');G.state='title';G.bannerT=G.toastT=0;G.dmgFlash=0;VEH.cur=null;showHUD(false);$('result').hidden=$('pause').hidden=$('title').hidden=true;
  if(AC&&AC.state==='suspended')AC.resume();worldGroup.visible=false;if(CULL.grp)CULL.grp.visible=false;VR.room.visible=true;VR.lobby=true;VR.cal=false;VR.seat=0;vrHold(0);uiOpen('lobby',tab||'m');fpArmLoad();fpEnv(new V3(P.pos.x,P.pos.y+1.6,P.pos.z));hgEnter();}
