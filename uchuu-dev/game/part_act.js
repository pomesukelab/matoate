// ================= 敵の身ぶり：攻撃、ひるみ、倒れ方 =================
// 見た目の動きだけを付ける（攻撃の間合い・時間・威力は、写実版の計算のまま）。足は地面に付けたまま、体・頭・前脚を別々に動かす（計算式は part_en.js の enPose）。
// e.A.o の並び：0 体の縦の傾き（+で鼻先が下）、1 横の傾き、2 ひねり、3 左右、4 上下、5 前後、6・7 頭の縦と横、8 前脚を上げる量、9 前脚の形、10 あごの開き、11 腹の曲げ、12 腹の縮み（マイナスは、もがき）
// 動きの番号 A.c：アリ 1 かむ構え 2 かみつく 3 くわえて振り回す／黒アリ 1 腹を前へ曲げる 2 酸を飛ばす／女王 1 のけぞる 2 吐く／クモ 1 前脚を上げる 2 糸を投げる 3・4 跳ぶ前のしゃがみ 5 着地／ハチ 1 腹を曲げる 2 針／甲虫 1 地面をかく 2 突進 3 角を振り上げる／ドローン 1 ねらう 2 撃つ／ロボット 1 構える 2 撃つ 3 足を上げる 4 踏み下ろす
const ACT={d:{ant:[0,1,.44,0,0,.3],acid:[0,1.05,.70,0,0,.3],queen:[0,1.3,1.1,0,0,.3],spider:[0,1.05,.38,.85,.32,.46],wasp:[0,.62,0],beetle:[0,1.25,0,.70],drone:[0,.9,0],robot:[0,1.4,0,1.2,1.0]},
  lie:{ant:[.30,.24],acid:[.30,.24],queen:[.38,0],spider:[.12,.34],beetle:[.10,.05],robot:[.30,0]}, // 弾で倒したとき、横になる割合と、背中になる割合（残りは腹ばい）
  h:{ant:[0,0,.44],acid:[0,0,.70],queen:[0,0,1.1],spider:[0,0,.38],beetle:[0,0,0,.70],robot:[0,0,0,0,1.0]}, // 技が終わっても、しばらく続ける秒数
  // pv=のけぞるときに動かさない所（高さ、前後）、w=揺れの速さ、z=揺れのおさまり、m=撃たれたときの動きやすさ、n=頭が横を向く限度
  k:[{pv:[1.9,-.35],w:13,z:.34,m:1,n:.62},{pv:[1.2,-.1],w:14,z:.34,m:1.15,n:0,tw:.34},{pv:[1.1,0],w:12,z:.26,m:1.5,n:.5},{pv:[1.0,-.8],w:10,z:.42,m:.42,n:.2},{pv:[1.3,0],w:15,z:.22,m:1.5,n:0},{pv:[3.1,-.1],w:8,z:.36,m:.48,n:.5},{pv:[1.9,-.35],w:6.5,z:.40,m:.26,n:.5}]};
const aSS=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);},_aq=new Q(),_aq2=new Q(),_av=new V3(),_ae=new THREE.Euler();let _aU=-1;
function actNew(e){const f=n=>new Float32Array(n),z=1e-9;return e.A={c:0,n:0,hs:0,b:0,b0:0,c0:-1,k:e.type==='queen'?6:e.def.mesh,sf:-1,sb:null,t:z,u:z,yw:e.yaw+z,o:f(13),S:f(13),V:f(13),g:f(13),H:f(8),W:f(8),q:new Q(),T:new V3(),ht:z,hj:z,pl:z,rc:z,dt:z,pw:z,gp:z,vf:z,ad:z,ja:z,tr:z,t0:z,td:z,a0:z,by:z,sw:z,bk:z,zz:z,dr:z,ep:null,mx:null,pm:null,pi:null,ip:null,ls:null,lh:null,wd:null,pu:-9,pq:-9,lf:-9,mi:0,bn:0,bt:-9,dm:z,pt:z,st:z,fr:z,el:z};}
// いまの動きの番号と、進み（_aU。わからないときは -1）
const aNow=(v,d)=>{_aU=1-v/d;return 1;};
function actNow(e){const f=aNow;_aU=-1;switch(e.type){
  case 'ant':if(e.grab)return 3;if(e.bwind>0)return f(e.bwind,BITE_WIND);if(e.lunge>0)return 2;break;
  case 'acid':if(e.wind>0)return f(e.wind,ACID_WIND);if(e.lunge>0)return 2;break;
  case 'queen':if(e.qwind>0)return f(e.qwind,QUEEN_WIND);if(e.lunge>0)return 2;break;
  case 'spider':if(e.wwind>0)return f(e.wwind,WEB_WIND);if(e.lunge>0)return 2;if(e.jwind>0){f(e.jwind,JUMP_WIND);return 3;}if(e.hopW>0){f(e.hopW,.32);return 4;}if(e.landT>0&&e.landA)return 5;break;
  case 'wasp':if(e.burst>0)return e.burst>=DF.needle&&e.burstT>.17?f(e.burstT,.62):2;break;
  case 'beetle':if(e.charging>0)return 2;if(e.cwind>0)return f(e.cwind,CHARGE_WIND);break;
  case 'drone':if(e.dwind>0)return f(e.dwind,.9);if(e.burst>0)return 2;break;
  case 'robot':if(e.swind>0){f(e.swind,1.2);return 3;}if(e.rwind>0)return f(e.rwind,1.4);if(e.burst>0)return 2;break;}
  return e.landT>0&&!e.def.fly?5:0;}
// 種類ごとの目標の姿。g に書き、なじむ秒数を返す
const ACTG=[
 function(e,A,g,c,t,u,T){const p=e.phase||0; // アリ
  if(e.type==='acid'){ // 黒いアリ：後ろの脚で立ち、腹を体の下から前へ曲げて、先から酸を飛ばす
   if(c===1){const a=aSS(0,.28,u),b=aSS(.16,.66,u),h=aSS(.66,1,u);g[4]=-.28*a*(1-b)+1.02*b;g[0]=-.50*b+Math.sin(T*41+p)*.010*h;g[5]=-.10*a;g[11]=2.36*b;g[6]=.44*b;g[8]=.50*b;g[10]=.10+.22*b;g[12]=h*(.55+.45*Math.sin(T*27));return .085;}
   if(c===2){const q=t<.34?1:0;g[4]=1.02*q;g[0]=-.50*q;g[11]=2.36*q;g[6]=.44*q;g[8]=.50*q;g[10]=.35;g[12]=Math.max(0,Math.cos(t*36))*Math.exp(-t*4.5)*1.6;return q?.05:.115;}}
  else if(c===1){const a=aSS(0,.52,u),h=aSS(.45,1,u);g[0]=-.38*a-.07*h+Math.sin(T*37+p)*.012*h;g[5]=-.55*a-.35*h;g[4]=.10*a;g[6]=-.26*a;g[7]=Math.sin(T*6.3+p)*.10*h;g[1]=Math.sin(T*4.1+p)*.03*a;g[10]=.14+.66*a;g[8]=.95*a;g[11]=-.30*a;return .09;}
  else if(c===2){if(t<.20){g[0]=.20;g[5]=1.15;g[4]=-.30;g[6]=.34;g[10]=0;g[8]=.95;g[9]=1;g[11]=-.10;return .032;}g[0]=.06;g[5]=.25;g[4]=-.12;g[10]=.10;g[8]=.35;g[9]=1;return .12;}
  else if(c===3){const w=T*9+p,env=.45+.55*Math.max(0,Math.sin(T*2.1+p*3)),s=Math.sin(w*1.13)*env,l=aSS(.04,.34,t);g[0]=.10-.06*l+.05*Math.sin(w*.9);g[5]=.35-.45*Math.max(0,Math.sin(T*3.1+p));g[4]=-.34+.08*l;g[6]=.16-.15*l+.09*Math.sin(w*.8);g[7]=.36*s;g[2]=-.13*s;g[1]=.08*s;g[3]=.16*s;g[8]=1;g[9]=1;g[10]=.17+.05*Math.sin(T*13);return .045;}
  if(c===5){const k=Math.max(0,1-t/.3);g[4]=-.55*k;g[0]=.06*k;return .04;}return .15;},
 function(e,A,g,c,t,u,T){const p=e.phase||0; // クモ
  if(c===1){const a=aSS(0,.36,u),h=aSS(.62,1,u),s=Math.sin(T*6.6+p)*a*(1-h);g[0]=-.40*a-.10*h;g[4]=.30*a-.10*h;g[5]=-.25*a-.35*h;g[3]=.30*s;g[1]=-.10*s;g[8]=a;g[11]=(.10+.25*Math.sin(T*19))*a*(1-h)+1.15*h;g[10]=.6*a;return .065;}
  if(c===2){if(t<.17){g[0]=.22;g[5]=.70;g[4]=-.25;g[8]=.85;g[9]=1;g[11]=-.30;return .030;}return .11;}
  if(c===3||c===4){const m=c===3?1:.62,a=Math.sin(Math.min(1,u*1.15)*Math.PI*.5)*m;g[4]=-.62*a;g[0]=-.05*a-.15*u*u*m;g[5]=-.28*a;g[2]=c===3?Math.sin(T*25)*.05*aSS(.30,.55,u)*(1-aSS(.82,.95,u)):0;g[11]=.12+.14*Math.sin(T*22)*a;return .055;}
  if(c===5){const k=(e.landA||.6)*Math.pow(Math.max(0,1-t/.46),1.2);g[4]=-.66*k;g[0]=.07*k;return .028;}return .14;},
 function(e,A,g,c,t,u,T){ // ハチ：腹を前へ曲げ、体を起こして、針を撃つたびに腹がはねる
  if(c===1){const a=aSS(0,.75,u);g[0]=-.98*a+.12*aSS(0,.3,u)*(1-a);g[11]=.95*a;g[5]=-.55*a;g[4]=.25*a;g[10]=.42*a;return .075;}
  if(c===2){g[0]=-.98;g[11]=.95;g[5]=-.55;g[4]=.25;g[10]=.42;g[12]=.8;return .05;}return .16;},
 function(e,A,g,c,t,u,T){const p=e.phase||0; // カブトムシ：角を下げて前脚で地面をかき、突進して、角を振り上げる
  if(c===1){const a=aSS(0,.25,u),v=clamp((u-.20)/.76,0,.9999)*3,i=v|0,f=v-i,L=i&1?1:-1,l=aSS(0,.18,f)*(1-aSS(.80,1,f))*(u>.2?1:0);g[0]=.13*a;g[4]=-.20*a;g[5]=-.40*a-.20*aSS(.85,1,u);g[6]=.30*a+Math.sin(T*5+p)*.03;g[1]=-.055*L*a*l+Math.sin(T*33)*.010*u;g[8]=L*l;A.pw=2+Math.min(.999,.12+f*.80);g[9]=A.pw;return .075;}
  if(c===2){g[0]=.10;g[6]=.27;g[4]=-.10;g[5]=.10;return .07;}
  if(c===3){if(t<.20){g[6]=-.60;g[0]=-.26;g[5]=.40;g[4]=.22;return .038;}if(t<.45){g[0]=.05;g[6]=-.10;return .07;}return .13;}
  if(c===5){const k=Math.max(0,1-t/.3);g[4]=-.28*k;return .04;}return .16;},
 function(e,A,g,c,t,u,T){ // ドローン：機首を相手へ向けて止まり、撃つたびに押し戻される
  if(c===1){const a=aSS(0,.5,u);g[0]=.24*a+Math.sin(T*47)*.010*a;g[4]=-.10*a;return .10;}if(c===2){g[0]=.24;return .07;}return .17;},
 function(e,A,g,c,t,u,T){ // ロボット：腰を落として構え、撃つたびに上半身がのけぞる。踏みつけは、片足を高く上げてから
  if(c===1){const a=aSS(0,.45,u),h=aSS(.5,1,u);g[4]=-.36*a;g[6]=.10*a;g[7]=-.10*a;g[9]=.10*a;g[5]=.05*a;g[6]+=Math.sin(T*24)*.003*h;return .17;}
  if(c===2){g[4]=-.36;g[6]=.12;g[7]=-.10;g[9]=.10;return .12;}
  if(c===3){const a=aSS(.05,.62,u);g[12]=a;g[3]=-.42*a;g[4]=-.12*a;g[6]=-.17*a;g[1]=.05*a;g[9]=.38*a;g[7]=.10*a;return .12;}
  if(c===4){if(t<.22){g[4]=-.62;g[6]=.30;g[5]=.18;g[9]=-.12;return .030;}g[4]=-.16*(1-t);g[6]=.05;return .20;}return .24;},
 function(e,A,g,c,t,u,T){const p=e.phase||0; // 女王：前脚を広げて大きくのけぞり、振り下ろしながら吐く
  if(c===1){const b=aSS(0,.60,u),h=aSS(.55,1,u);g[0]=-.34*b-.05*h;g[6]=-.36*b;g[4]=.16*b;g[5]=-.45*b-.25*h;g[8]=b;g[10]=.14+.74*b;g[11]=.42*b;g[12]=b*(.5+.5*Math.sin(T*13))*.9;g[1]=Math.sin(T*2.3+p)*.035*b;g[7]=Math.sin(T*3.1+p)*.10*b;return .16;}
  if(c===2){if(t<.30){g[0]=.19;g[6]=.44;g[5]=.95;g[4]=-.22;g[8]=.30;g[9]=1;g[10]=.92;g[11]=-.15;g[12]=1.4;return .065;}g[10]=.30;return .22;}return .28;}];
const ACTS=[.15,.14,.16,.16,.17,.24,.28]; // 何もしていないときの、なじむ秒数
// 弾が当たった側から押される。dir=弾の進む向き、連射は小さな揺れが重なる
function actHit(e,dir,force,dmg,blast,ric){if(!EN.ok||e.dead)return;e.fln=1;evHit(e,force||0,blast,ric);const A=e.A||actNew(e),K=ACT.k[A.k],fx=Math.sin(e.yaw),fz=Math.cos(e.yaw),f=dir.x*fx+dir.z*fz,s=dir.x*fz-dir.z*fx,k=Math.min(1.7,.16+(force||0)*.085+Math.min(.5,dmg/e.maxhp)*2.2)*K.m*(ric?.5:1)*(K.w/13),W=A.W,r=()=>RND$()*2-1;
  W[0]+=f*k*3.6;W[1]-=s*k*4.6;W[2]+=(s*1.5+r()*1.2)*k;W[3]+=s*k*5.4;W[4]-=k*2.4;W[5]+=f*k*5.0;W[6]+=(-f*2.4+r()*1.4)*k;W[7]+=(s*2.4+r()*2.4)*k;for(let i=0;i<8;i++)W[i]=clamp(W[i],-8,8);A.ht=1.6;A.hj=Math.min(1,(A.hj||0)+k*.55);}
const actKick=(A,i,v)=>{A.W[i]+=v;A.ht=1.6;};
// 技のとちゅうの出来事：反動、土ぼこり
let _bT=0,_b0=0,_bE=null,_bN=false;const aAt=x=>_b0<x&&_bT>=x,aDust=(x,z,n,v)=>{if(!_bN)return;const e=_bE,s=e.s,fx=Math.sin(e.yaw),fz=Math.cos(e.yaw);for(let i=0;i<n;i++){const X=e.pos.x+(x*fz+z*fx)*s+rand(-.5,.5)*s,Z=e.pos.z+(-x*fx+z*fz)*s+rand(-.5,.5)*s;smoke.emit(X,e.pos.y+.15,Z,rand(-1,1)*v,rand(.3,1)*v*.5,rand(-1,1)*v,rand(.4,.9),.46,.42,.36);}};
function actBeat(e,A,c,t,dt,near){const at=aAt,dust=aDust;_bT=t;_b0=t-dt;_bE=e;_bN=near;
  switch(e.type){
  case 'acid':if(c===2){if(at(.0001)){actKick(A,5,-3.2);actKick(A,0,-1.0);}if(at(.17)||at(.31))actKick(A,5,-1.3);if(at(.52)){actKick(A,4,-3.4);actKick(A,0,.8);dust(2.6,3.2,2,1.4);dust(-2.6,3.2,2,1.4);}}break;
  case 'ant':if(c===2&&at(.05)){actKick(A,7,(RND$()*2-1)*2.5);}break;
  case 'queen':if(c===2&&at(.16)){actKick(A,4,-2.4);actKick(A,0,.5);dust(4,4.2,7,3);dust(-4,4.2,7,3);const d=Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z);if(d<55)G.shake=Math.max(G.shake||0,.22*(1-d/55));}break;
  case 'spider':if(c===2&&at(.12)){actKick(A,0,-1.6);dust(2.6,3.4,1,1.5);dust(-2.6,3.4,1,1.5);}break;
  case 'beetle':if(c===1){const v=(t/1.25-.20)/.76*3,f=v-Math.floor(v),v0=((t-dt)/1.25-.20)/.76*3,f0=v0-Math.floor(v0);if(v>0&&v<3&&f>=.52&&f0<.52&&f0<f){dust((v|0)&1?3.3:-3.3,1.8,3,2.2);actKick(A,5,.8);}}
    else if(c===2){const n=e.hitSet?e.hitSet.size:0;if(n>A.hs){A.hs=n;actKick(A,6,-7);actKick(A,0,-2.6);}if((A.dt=(A.dt||0)-dt)<=0){A.dt=.09;dust(rand(-3,3),-2,1,2.4);}}
    else if(c===3){if(at(.0001)){dust(3,2.4,4,3);dust(-3,2.4,4,3);}if(at(.24)){actKick(A,4,-2.2);actKick(A,0,.9);}}break;
  case 'robot':if(c===4&&at(.0001)){actKick(A,4,-1.6);dust(1.2,.8,8,4);}break;}}
// 撃った数が減ったとき（相方の画面では、時間で数える）の反動
function actShot(e,A){switch(e.type){case 'wasp':actKick(A,0,2.7);actKick(A,5,-2.6);actKick(A,4,1.2);A.pl=1;break;case 'drone':actKick(A,5,-3.4);actKick(A,0,-2.2);actKick(A,2,(RND$()*2-1)*1.2);break;case 'robot':actKick(A,6,-1.25);actKick(A,7,1.05);actKick(A,5,-.9);actKick(A,4,-.5);A.rc=1;break;}}
const actNear=e=>{if(!RP||RP.down)return P;const a=RP.pos.x-e.pos.x,b=RP.pos.z-e.pos.z,c=P.pos.x-e.pos.x,d=P.pos.z-e.pos.z;return a*a+b*b<c*c+d*d?RP:P;}; // 相方の画面では、近い方のプレイヤーを見る
const ASHOT={wasp:[.17,.17],drone:[.16,.16],robot:[.22,.22]};
function actStep(e,A,dt,time,near){const D=ACT.d[e.type],Hd=ACT.h[e.type],K=ACT.k[A.k],g=A.g,S=A.S,V=A.V,H=A.H,W=A.W,o=A.o,air=e.tum>0||e.climb||!e.onGround&&!e.def.fly;if(e.dead){A.td+=dt;if(A.td>4&&!(A.ht>0))return;}
  let c=e.dead?0:e.remote?(e.nac|0):actNow(e),U=e.remote?-1:_aU;const c0=A.c;
  if(!e.remote&&c===0&&!(e.stag>.1)&&!e.dead){if(e.type==='robot'&&c0===3&&A.u>.9)c=4;else if(e.type==='beetle'&&c0===2)c=3;}
  if(c!==c0&&(c||e.dead||e.remote||!Hd||A.t>=(Hd[c0]||0))){A.c=c;A.t=e.remote?(e.nau||0)*(D[c]||0):0;A.n=0;A.hs=0;}else A.t+=dt;
  c=A.c;if(U>=0&&c&&c!==2)A.t=U*D[c];const t=A.t,u=A.u=D[c]?Math.min(1,t/D[c]):0;{const nw=A.c0!==c||t<A.t0,t1=Math.max(t,.0002);if(c&&t<4&&(nw||t1>A.t0)){actBeat(e,A,c,t1,nw?t1+1:t1-A.t0,near);evBeat(e,c,t1);}A.t0=t1;A.c0=c;}
  if(ASHOT[e.type]&&!e.dead){if(e.remote){if(c===2){const n=1+Math.floor(t/ASHOT[e.type][0]);if(n>A.n&&n<=6){A.n=n;actShot(e,A);}}}else{const b=e.burst|0;if(b<(A.b||0))actShot(e,A);A.b=b;}}
  g.fill(0);let st=.15;const p=e.phase||0;
  if(e.dead){const q=aSS(.3,2.4,A.td),d=A.dr||0;st=.22;if(A.k===5){g[6]=.40;g[7]=.22*d;g[9]=-.34;}else if(A.k!==4){g[10]=.34;g[11]=(A.k===1?.35:A.k===2?.7:.42)*q;g[6]=.26;g[7]=.30*d;}}
  else if(air){st=.09;if(e.tum)g[12]=e.tum===3?-1:e.tum===1?-.62:e.tum===4?-.7:-.15;else if(e.down>0)g[12]=-.8;g[10]=e.tum?.45:.12;}
  else{if(e.remote&&e.down>0){g[12]=-.8;g[10]=.45;}
    st=c?ACTG[A.k](e,A,g,c,t,u,time):ACTS[A.k];
    // 頭を相手へ向ける（クモは体ごとひねる）。気づいていないときは、ゆっくり見回す
    if(!e.def.mech||A.k===5){const q=e.remote?actNear(e):e.tgt;
      if(e.aggro&&q&&q.pos){const dx=q.pos.x-e.pos.x,dz=q.pos.z-e.pos.z,d=Math.sqrt(dx*dx+dz*dz)||1,y=clamp(wrapPi(Math.atan2(dx,dz)-e.yaw),-1.6,1.6),w=c===3&&A.k===0?0:1;if(K.n){g[7]+=clamp(y*.75,-K.n,K.n)*w;if(A.k!==5)g[6]+=clamp(Math.atan2(e.pos.y+2.2*e.s-q.pos.y-1.2,d)*.55,-.30,.34)*w*(A.k===3?.35:1)*(e.def.fly?.6:1);}else if(K.tw)g[2]+=clamp(y*.6,-K.tw,K.tw);}
      else if(K.n){g[7]+=Math.sin(time*.61+p*7)*Math.sin(time*.23+p)*.55*K.n;g[6]+=Math.sin(time*.43+p*3)*.10;}}
    if(!c)g[10]=Math.max(g[10],.08+.07*Math.max(0,Math.sin((time+p*9)*1.7)));
    // 弱ってくると、体が沈んでふらつく
    const w=clamp((.45-e.hp/e.maxhp)/.45,0,1);if(w>0&&!e.def.mech&&!e.def.fly){g[4]-=.16*w;g[1]+=Math.sin(time*2.3+p)*.045*w;g[0]+=Math.sin(time*1.7+p)*.02*w;}
    if(e.stag>.2){const q=Math.min(1,e.stag*1.6);g[4]-=.22*q*(A.k===5?.6:1);g[10]=Math.max(g[10],.55*q);st=Math.min(st,.09);}
    if(e.def.fly){const fx=Math.sin(e.yaw),fz=Math.cos(e.yaw),vf=e.vel.x*fx+e.vel.z*fz,vs=e.vel.x*fz-e.vel.z*fx,m=e.def.mech?1:.8;g[0]+=clamp(vf*.016,-.22,.26)*m*(c?.3:1);g[1]-=clamp(vs*.024,-.36,.36)*m;}
    else if(!e.def.mech){const fx=Math.sin(e.yaw),fz=Math.cos(e.yaw),vf=(e.vel.x*fx+e.vel.z*fz)/e.s;A.vf+=(vf-A.vf)*Math.min(1,dt*5);const a=clamp(vf-A.vf,-5,5);g[5]-=a*.05;g[0]-=a*.012;}} // 走り出すときは体が遅れ、止まるときは前へのめる
  {let w=2/st,x=w*dt,ex=1/(1+x+.48*x*x+.235*x*x*x);const w0=w,e0=ex;
    for(let i=0;i<13;i++){if(i>7&&i<11){w=2/(i===10?(c===2?.022:Math.min(st,.09)):i===9?(g[9]>1.5?1e-3:.05):g[9]>1.5?.02:st);x=w*dt;ex=1/(1+x+.48*x*x+.235*x*x*x);}else{w=w0;ex=e0;}
      const q=g[i],d=S[i]-q,m=(V[i]+w*d)*dt;V[i]=(V[i]-w*m)*ex;S[i]=q+(d+m)*ex;if(S[i]!==S[i])S[i]=V[i]=0;}}
  if(A.ht>0){A.ht-=dt;const n=Math.max(1,Math.ceil(dt*K.w/.4)),h=dt/n,w2=K.w*K.w,z2=2*K.z*K.w;for(let j=0;j<n;j++)for(let i=0;i<8;i++){W[i]+=(-w2*H[i]-z2*W[i])*h;H[i]+=W[i]*h;}if(A.ht<=0){H.fill(0);W.fill(0);}}
  for(let i=0;i<13;i++)o[i]=S[i]+(i<8?H[i]:0);
  if(A.hj>0){A.hj=Math.max(0,A.hj-dt*3.2);if(!e.dead)o[10]=Math.min(.95,o[10]+A.hj*.5);}
  if(A.pl>0){A.pl=Math.max(0,A.pl-dt*9);o[11]+=.30*A.pl;}if(A.k===5){A.rc=Math.max(0,(A.rc||0)-dt*5);o[8]=.42*A.rc*A.rc*(3-2*A.rc);}
  // その場で向きを変えるときは、足を踏みかえる
  {const w=dt>0?Math.abs(wrapPi(e.yaw-A.yw))/dt:0;A.yw=e.yaw;A.tr=(A.tr||0)+(Math.min(3,w)-(A.tr||0))*Math.min(1,dt*10);A.gp+=(A.tr*1.9+(e.stag>.15?9:0))*dt;}}
// 体の向きとずれ（A.q と A.T。のけぞるときは、後ろの脚の付け根を動かさない）。wob=歩くときの揺れ [縦, 横, 上下]
function actPose(A,wx,wz,wy){const o=A.o,K=ACT.k[A.k],p=clamp(o[0]+wx,-1.35,.9)*.5,r=clamp(o[1]+wz,-.7,.7)*.5,t=clamp(o[2],-.6,.6)*.5,a=Math.cos(p),b=Math.sin(p),c=Math.cos(t),d=Math.sin(t),e=Math.cos(r),f=Math.sin(r),u=a*a-b*b,v=2*a*b,y=K.pv[0]-1.2,z=K.pv[1];
  A.q.set(b*c*e+a*d*f,a*d*e-b*c*f,a*c*f-b*d*e,a*c*e+b*d*f);A.T.set(clamp(o[3],-1,1),clamp(o[4],-1.2,1.4)+wy+y-(y*u-z*v),clamp(o[5],-1.4,1.6)+z-(y*v+z*u));}
// 模型の中の点（足もとが 0）を、いまの姿での場所にする。part：0 体、1 頭（ロボットは上半身）、2 腹の先
// 見た目の場所：壁や仲間に押されて 1 コマで飛んだぶんを少しだけ残し、すばやく追いつかせる（弾の当たる球も、見た目に合う）
function enEase(e,dt,k){const p=e.pos,v=e.vel;let E=e.vo;if(!E){e.vo={x:p.x,y:p.y,z:p.z,u:v.x,v:v.y,w:v.z,a:0,b:0,c:0};return;}if(!(dt>0))return;
  let x=p.x-E.x,y=p.y-E.y,z=p.z-E.z;const X=x-E.u*dt,Y=y-E.v*dt,Z=z-E.w*dt,n=X*X+Y*Y+Z*Z;x-=v.x*dt;y-=v.y*dt;z-=v.z*dt;let m=x*x+y*y+z*z;if(n<m){x=X;y=Y;z=Z;m=n;}
  if(m>49||e.tum||e.remote||e.dead)E.a=E.b=E.c=0;
  else{const L=.10+1.4*dt*Math.sqrt(Math.max(v.x*v.x+v.y*v.y+v.z*v.z,E.u*E.u+E.v*E.v+E.w*E.w));if(m>L*L){E.a-=x;E.b-=y;E.c-=z;const l=E.a*E.a+E.b*E.b+E.c*E.c;if(l>16){const q=4/Math.sqrt(l);E.a*=q;E.b*=q;E.c*=q;}}E.a*=k;E.b*=k;E.c*=k;}
  E.x=p.x;E.y=p.y;E.z=p.z;E.u=v.x;E.v=v.y;E.w=v.z;}
const enEaseAll=dt=>{const k=Math.exp(-dt*10);for(const e of enemies)enEase(e,dt,k);}; // 敵が全部動いたあとに 1 回
function actPoint(e,part,x,y,z,out){const A=e.A,h=ENS[A.k].hd,o=A.o;out.set(x,y,z);
  if(part===3){const c=Math.cos(o[9]),s=Math.sin(o[9]),Y=y-4.72,Z=z+.1;out.y=4.72+Y*c+Z*s;out.z=Z*c-Y*s-.1;part=1;}
  if(part===1&&h){_ae.set(o[6],o[7],0,'YXZ');out.y-=h[2];out.z-=h[3];out.applyEuler(_ae);out.y+=h[2];out.z+=h[3];}
  else if(part===2){const q=EN.h[A.k].piv[13];if(q){const a=q.k[0]*o[11],L=ENS[A.k].ab,rx=(v,t)=>{const c=Math.cos(t),s=Math.sin(t),Y=v.y*c-v.z*s;v.z=v.y*s+v.z*c;v.y=Y;};out.y-=q.h[1];out.z-=q.h[2]-.45*L;rx(out,a*.42);out.z-=.45*L;rx(out,a*.58);out.y+=q.h[1];out.z+=q.h[2];}}
  out.y-=1.2;out.applyQuaternion(A.q).add(A.T).multiplyScalar(e.s);if(e.pitch||e.roll){_ae.set(e.pitch,e.yaw,e.roll,'YXZ');out.applyEuler(_ae);}else{const c=Math.cos(e.yaw),s=Math.sin(e.yaw),X=out.x*c+out.z*s;out.z=out.z*c-out.x*s;out.x=X;}
  const E=e.vo;if(E){out.x+=E.a;out.y+=E.b;out.z+=E.c;}out.x+=e.pos.x;out.y+=e.pos.y+1.2*e.s;out.z+=e.pos.z;return out;}
// 弾の当たる球（胴と頭か腹）の場所。1 コマのあいだは、計算した答えを使い回す
function actSph(e,L,out){const A=e.A,mi=e.def.mesh,B=A.sb||(A.sb=[new V3(),new V3()]);if(A.sf!==EN.f){A.sf=EN.f;for(let i=0;i<L.length;i++){const s=L[i];actPoint(e,s[2]>1.2||s[1]>4?1:s[2]<-1&&mi!==3?2:0,s[0],s[1],s[2],B[i]);}}for(let i=0;i<L.length;i++)out[i].c.copy(B[i]);}
// かまれている相手の場所。自分と相方は、画面が揺れないように、頭の振りを入れない所にする
function bitePoint(e,H_,out){if(EN.ok&&e.A&&H_!==P&&H_!==RP)return bugPoint(e,0,.45,3.5,out,1);const r=3.4*e.s;return out.set(e.pos.x+Math.sin(e.yaw)*r,e.pos.y+1.6*e.s,e.pos.z+Math.cos(e.yaw)*r);}
// 前の模型で描くとき（新しい模型を読めなかったとき）だけ、写実版の体の傾きを使う
const actOld=e=>EN.ok?0:(e.vp||0)-(e.rec||0)*.32;
// 二人プレイ：動きの番号（4 ビット）と進み（4 ビット）を送る。相方の画面では、弾が当たった合図で小さく揺らす
function actPack(L){let s='';for(const e of L){const A=e.A,c=A?A.c:0,d=c?ACT.d[e.type][c]:0;s+=String.fromCharCode(c<<4|(d?Math.min(15,Math.round(A.t/d*15)):0));}return btoa(s);}
function actNet(e){evCry(e,true,.5);if(!EN.ok||!e.A||e.A.ht>1.45)return;const q=RP&&!RP.down?RP:P;actHit(e,TMu.set(e.pos.x-q.pos.x,0,e.pos.z-q.pos.z).normalize(),3,e.maxhp*.03,false,false);}
// ================= 倒れ方 =================
// 弾で倒したとき：脚の力が 1 本ずつ抜けて、撃たれた向きへくずれ落ちる（脚は地面に付けたまま。ひざが外へ張り出し、あとからゆっくり縮む）。
// 爆発や車で倒したとき：いまの姿のまま、押された向きへ回りながら飛ぶ。飛ぶ虫：羽をばたつかせて、回りながら落ちる。
// 体は 1 つの箱として物理計算にまかせ、立っている間だけ、4 か所を脚の力で支える。
// CBX：箱の半分の大きさ（横、高さ、前後）、中心の高さと前後、腹ばいになったときに頭を下げる角度
const CBX={ant:[1.15,1.02,2.6,2.0,-.3,.17],queen:[1.5,1.35,3.1,2.1,-.7,.17],spider:[1.4,1.05,2.4,1.75,-.45,0],wasp:[.75,.7,1.9,1.25,-.7,0],beetle:[1.85,1.2,2.6,1.75,-.1,0],drone:[1.2,.5,1.2,1.4,0,0],robot:[1.5,1.6,1.0,4.4,-.15,0]};CBX.acid=CBX.ant;
const _adq=new Q(),_adv=new V3(),_adp=new V3();let thudT=0,hopT=0;
function actDie(e,dir,force){const live=enemies.filter(x=>x.body);if(live.length>=MAXCORPSE)live[0].deathT=Math.min(live[0].deathT,.8);
  let n_=(e.nid||1)*48271%2147483647;const R_=()=>(n_=n_*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*R_();for(let i=0;i<3;i++)R_(); // 乱数は敵の番号から作る：二人プレイで、相方の画面でも同じ倒れ方になる
  const A=e.A||actNew(e),B=CBX[e.type],s=e.s,m=1/e.mass,fly=!!e.def.fly,tk=Math.sqrt(s/1.65);
  // いま描いている姿（土台の向き × 体の傾き）を、そのまま始まりの姿にする
  if(e.tum&&e.tq)_adq.copy(e.tq);else _adq.setFromEuler(_ae.set(e.pitch,e.yaw,e.roll,'YXZ'));
  const E_=e.vo,p0=new V3(e.pos.x+(E_?E_.a:0),e.pos.y+(E_?E_.b:0)+(1.2+(fly?0:tumLift(e))+(A.by||0))*s,e.pos.z+(E_?E_.c:0)),q0=_adq.clone();e.cq=q0.clone().multiply(A.q);e.cp=A.T.clone().multiplyScalar(s).applyQuaternion(q0).add(p0);
  for(const L of [A.S,A.V,A.H,A.W,A.o])for(let i=0;i<6;i++)L[i]=0;A.td=0;
  e.co=new V3(0,(B[3]-1.2)*s,B[4]*s);_adv.copy(e.co).applyQuaternion(e.cq).add(e.cp);
  const b=new CANNON.Body({mass:e.type==='queen'?300:e.type==='beetle'?30:e.type==='robot'?120:8});b.addShape(new CANNON.Box(CV(B[0]*s,B[1]*s,B[2]*s)));b.position.set(_adv.x,_adv.y,_adv.z);b.quaternion.set(e.cq.x,e.cq.y,e.cq.z,e.cq.w);b.updateInertiaWorld(true);b.aabbNeedsUpdate=true;
  b.linearDamping=.08;b.angularDamping=.3;b.sleepSpeedLimit=.3;b.vk=1;PHYS.addBody(b);e.body=b;
  const fx=Math.sin(e.yaw),fz=Math.cos(e.yaw),lx=dir.x*fz-dir.z*fx,lz=dir.x*fx+dir.z*fz,V=b.velocity,W=b.angularVelocity,ran=!e.kb&&(VEH.list||[]).some(v=>Math.abs(v.spd||0)>5&&Math.hypot(v.pos.x-e.pos.x,v.pos.z-e.pos.z)<e.r+5.5);
  const spin=(k,a)=>{TMv.set(rr(-1,1),rr(-.6,.6),rr(-1,1)).normalize();W.set(dir.z*k+TMv.x*a,TMv.y*a,-dir.x*k+TMv.z*a);};
  const kick=(i,v)=>{A.W[i]+=v;A.ht=1.6;};kick(6,rr(-4,-1.5));kick(7,rr(-5,5));A.dr=rr(-1,1);
  if(e.tum&&e.tw){V.set(e.vel.x+dir.x*force*m*.5,e.vel.y+(e.kb?force*.4*m:0),e.vel.z+dir.z*force*m*.5);W.set(e.tw.x,e.tw.y,e.tw.z);} // もう飛ばされている途中：動きをそのまま続ける
  else if(e.kb||ran){V.set(dir.x*force*m*1.3+e.vel.x*.4,(3+force*.75)*m,dir.z*force*m*1.3+e.vel.z*.4);if(e.type!=='queen'&&e.type!=='robot'&&e.kb&&R_()<(force>10?.3:.12)){V.y=rr(20,32);V.x+=dir.x*rr(4,10);V.z+=dir.z*rr(4,10);}
    const g=26,T=clamp(2*V.y/g+(fly?Math.sqrt(2*Math.max(0,e.pos.y-e.floor)/g):0),.28,2.6),n=Math.max(0,Math.round((3.3*T/Math.PI-1)/2)),a=(e.def.mech?rr(.3,1.1):Math.PI*(2*n+1)+rr(-.7,.7))*(R_()<.2?.45:1);spin(Math.min(a/T,5.5),1.2);}
  else if(fly){{const q=e.def.mech?.7:1.05;V.set(e.vel.x*.6+dir.x*force*m*q,Math.max(-2,e.vel.y*.5)+(e.def.mech?1.5:3.4),e.vel.z*.6+dir.z*force*m*q);}const w=(R_()<.5?1:-1)*(e.def.mech?rr(5,11):rr(4,9));spin(.8,1.2);W.y+=w*.4;e.sl={t:0,fl:1,T:e.def.mech?rr(.5,1.3):rr(.35,1.15),w};}
  else if(e.climb){const d=Math.max(0,dir.x*fx+dir.z*fz),k=force*m*.6,h=Math.max(1,e.pos.y-atFloorE(e.pos.x-fx*2,e.pos.z-fz*2)),q=rr(1.5,2.6)/((3+Math.sqrt(9+52*h))/26); // 壁を登っている：壁から離れ、頭が壁の反対へ倒れながら落ちる（まっすぐ落ちると、壁にもたれて立ったまま止まる）
    V.set(e.vel.x*.5+(dir.x-fx*d)*k-fx*5.5,3,e.vel.z*.5+(dir.z-fz*d)*k-fz*5.5);spin(0,.7);W.x-=fz*q;W.z+=fx*q;e.sl={t:1,T:0,fl:1,w:0};}
  else if(!e.onGround){V.set(e.vel.x*.8+dir.x*force*m*.6,e.vel.y*.8+2,e.vel.z*.8+dir.z*force*m*.6);spin(.9,1.6);e.sl={t:1,T:0,fl:1,w:0};}
  else{ // 地面に立っている：撃たれた向きへ軽く跳ね上がり、落ちた所でくずれる（女王とロボットは重いので、跳ねずにくずれる）
    const k=Math.min(3.2,force*m*.75)*(e.type==='robot'||e.type==='queen'?.4:1);V.set(e.vel.x*.55+dir.x*k,0,e.vel.z*.55+dir.z*k);
    const sd=Math.abs(lx)>.35?Math.sign(lx):R_()<.5?1:-1,fr=R_()<(lz>.4?.45:.72)?1:-1,r=R_(),C=ACT.lie[e.type]||[.3,.2],back=r<C[1],side=back||r<C[0]+C[1],f=[],w=[];
    for(let i=0;i<4;i++){const x=i&1?1:-1,z=i&2?1:-1,a=x===sd,c=z===fr;f.push((e.type==='robot'?rr(.75,.9)+(a?0:.35):side?(a?rr(.03,.14)+(c?0:.10):rr(.42,.58)+(c?0:.06)):rr(.05,.16)+(c?0:rr(.10,.30))+(a?0:rr(.02,.16)))*tk);w.push(side&&!a?1.5:1.12);}
    e.sl={t:0,f,w,ro:side?-sd:0,rx:e.type==='robot'&&!side?(lz<-.3&&R_()<.6?-1:1):0,ru:back?-.80:.10,T:Math.max(...f)+(e.type==='robot'?.55:side?back?1.5:.75:.30)*tk,tk,p:p0,q:q0,qi:q0.clone().conjugate(),y0:p0.y-1.2*s,h:p0.y+e.co.y-(e.pos.y),x:p0.x,z:p0.z,fd:(e.type==='robot'?.5:.22)*tk};A.sw=1;
    if(e.type!=='queen'&&e.type!=='robot'&&force>=2)actHop(e,b,dir,force,rr,side?-sd:0,_adv.set(0,0,1).applyQuaternion(e.cq));}
  return true;}
// 跳ね上がる速さと回り方。強い弾ほど高く、重い敵ほど低い。上を向いた面が撃った人から遠ざかる向きに少し傾き、横へ倒れるときは、その向きにも回る
function actHop(e,b,dir,force,rr,ro,f){const L=e.sl,V=b.velocity,W=b.angularVelocity,s=e.s,h=HOP.h*(.62+.062*Math.min(12,force))*Math.sqrt(s/1.65)*(e.type==='beetle'?.8:1)*rr(.85,1.2),k=HOP.k*(.8+.05*Math.min(12,force))*(e.type==='beetle'?.6:1),q=HOP.q*rr(.7,1.3),w=ro*HOP.w*rr(.7,1.3);
  V.x=V.x*.6+dir.x*k;V.z=V.z*.6+dir.z*k;V.y=Math.sqrt(52*h);W.set(dir.z*q+f.x*w,rr(-.8,.8),-dir.x*q+f.z*w);L.hp=1;L.ha=0;for(let i=0;i<4;i++)L.f[i]*=HOP.f;L.fd*=.4;L.T*=.8;}
// 胴のいちばん低い所の、床（地面、がれきの山、屋上）からの高さ（箱の角は、丸い腹より先に床へ届くので、内側で測る）
const actLow=(b,B,s)=>{const q=b.quaternion;return b.position.y-atFloorE(b.position.x,b.position.z)-s*(Math.abs(2*(q.x*q.y+q.z*q.w))*B[0]*.7+Math.abs(1-2*(q.x*q.x+q.z*q.z))*B[1]+Math.abs(2*(q.y*q.z-q.x*q.w))*B[2]*.45);};
const HOP={h:1.05,k:2.4,q:.45,w:1.2,f:.1};
// 脚の力で支える：箱の四すみを、立っていた高さまで押し上げる。力は脚ごとに別の時に抜ける
function actPush(b,rx,rz,j){b.velocity.y+=j*b.invMass;_acv.set(-rz*j,0,rx*j);b.invInertiaWorld.vmult(_acv,_acv);b.angularVelocity.vadd(_acv,b.angularVelocity);}
const _acv=window.CANNON?CV(0,0,0):null;
function actFall(e,b,dt){const A=e.A,L=e.sl,s=e.s,B=CBX[e.type],aw=b.sleepState!==2,V=b.velocity,W=b.angularVelocity;if(aw)A.zz=0;else if((A.zz+=dt)>1.5)return;
  if(aw&&A.td>.7&&(!L||L.t>=L.T)){const v=V.norm2()+W.norm2();if(v<4){b.linearDamping=.55;b.angularDamping=.7;b.sleepSpeedLimit=.7;b.sleepTimeLimit=.4;}else if(v>16){b.linearDamping=.08;b.angularDamping=.3;}} // 転がり終えたら、早く落ち着かせて、物理計算を休ませる
  if(L&&L.hp&&aw&&dt>0){if(L.t>50)L.hp=0;else{L.ha+=dt;A.sw=Math.max(0,A.sw-dt/.10);const g=atFloorE(b.position.x,b.position.z); // 跳ねている間は、足を地面から離す。落ちてきたら、その場所に足を付け直して、くずれ始める
    if(V.y<0&&b.position.y-g-L.h<.22*s&&A.sw<.01){L.hp=0;L.t=0;L.ld=1;_adv.set(0,0,1).applyQuaternion(e.cq);const y=Math.atan2(_adv.x,_adv.z);_adv.set(0,0,1).applyQuaternion(L.q);const a=(y-Math.atan2(_adv.x,_adv.z))/2;L.q.premultiply(_adq.set(0,Math.sin(a),0,Math.cos(a)));L.qi.copy(L.q).conjugate();L.p.set(e.cp.x,g+1.2*s,e.cp.z);L.y0=g;}
    else if(L.ha>1.6){L.hp=0;L.t=L.T;}}} // 車や段の上に乗った、屋上から落ちている：脚では支えず、そのまま転がる
  if(L&&!L.hp&&aw&&L.t<L.T&&dt>0){L.t+=dt;const t=L.t,Q_=b.quaternion;
    if(L.fl){const u=1-t/L.T;V.y+=26*(e.def.mech?.72:.62)*Math.max(0,u)*dt;W.y+=(L.w-W.y)*Math.min(1,dt*3);const c=Math.cos(L.w*dt*.55),n=Math.sin(L.w*dt*.55),x=V.x;V.x=x*c+V.z*n;V.z=V.z*c-x*n;if(b.position.y-e.floor<1.6*s)L.t=L.T;} // 片方の羽だけがきいて、回りながら落ちる
    else{let sup=0;_adq.set(Q_.x,Q_.y,Q_.z,Q_.w);const hy=e.type==='robot'?L.h-Math.min(1,t/(.85*L.tk))*1.5*s:L.h; // ロボットは、ひざが少しずつ折れる
      for(let i=0;i<4;i++){const S=1-aSS(L.f[i],L.f[i]+L.fd,t);if(S<=0)continue;_adv.set((i&1?1:-1)*(e.type==='robot'?.95:1.35)*s,0,(i&2?1:-1)*(e.type==='robot'?.8:1.7)*s).applyQuaternion(_adq);const h=b.position.y+_adv.y-L.y0,v=V.y+W.z*_adv.x-W.x*_adv.z;sup+=S;
        actPush(b,_adv.x,_adv.z,b.mass*26*.25*clamp(1+(hy-h)*2.4/s-v*.30/Math.sqrt(s),0,2.4)*L.w[i]*S*dt);}
      if(L.ro||L.rx){_adv.set(L.rx?1:0,0,L.rx?0:1).applyQuaternion(_adq);const rb=e.type==='robot',uy=1-2*(Q_.x*Q_.x+Q_.z*Q_.z),wz=W.x*_adv.x+W.y*_adv.y+W.z*_adv.z,k=((L.ro||L.rx)*(rb?2.6*aSS(.55*L.tk,1.1*L.tk,t):3.4/L.tk*(uy>.9?.6+t*2.5:1))-wz)*Math.min(1,dt*(uy<.35&&!rb?18:7));if(uy>L.ru){W.x+=_adv.x*k;W.y+=_adv.y*k;W.z+=_adv.z*k;if(uy<.8&&!rb){const c=Math.exp(-dt*(uy>.3||L.ru>0?9:1.2));V.x*=c;V.z*=c;}}else L.ro=L.rx=0;} // 横や背中へ転がる：脚が縮むのにつれて、ゆっくり回る
      const k=Math.exp(-dt*(1.1*sup));V.x*=k;V.z*=k;W.y*=k;W.x*=Math.exp(-dt*.5*sup);W.z*=Math.exp(-dt*.5*sup);}}
  // 物理計算は 1 秒に 50 回なので、その間は速さから進めて、なめらかに見せる
  const h=aw?Math.min(VRB.t||0,.03):0;e.cq.set(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w);if(h>0){_adq.set(W.x*h*.5,W.y*h*.5,W.z*h*.5,0).multiply(e.cq);e.cq.set(e.cq.x+_adq.x,e.cq.y+_adq.y,e.cq.z+_adq.z,e.cq.w+_adq.w).normalize();}
  _adv.copy(e.co).applyQuaternion(e.cq);e.cp.set(b.position.x+V.x*h-_adv.x,b.position.y+V.y*h-_adv.y,b.position.z+V.z*h-_adv.z);
  // 地面に落ちた：土ぼこりと音。大きな敵は、画面も少し揺れる
  const vy=V.y;if((e.lv||0)<-3.2&&vy>e.lv*.45){const q=clamp(-e.lv/14,.25,1)*Math.min(2.4,s/1.65),d=Math.hypot(e.cp.x-P.pos.x,e.cp.z-P.pos.z);
    if(L&&(L.hp===0||L.fl)&&!L.bn&&e.lv<-3.6&&actLow(b,B,s)<.2*s){L.bn=1;V.y=Math.max(V.y,Math.min(L.fl?4.6:3.2,-e.lv*.5)); // 落ちた瞬間：1 回だけ小さくはずみ、体液が少しはね、体のまわりへ土ぼこりが広がる
      if(d<70&&!e.def.mech)sbLand(e,b.position,atFloorE(b.position.x,b.position.z));
      if(d<70&&!(G.time-hopT<.05&&G.time>=hopT)){hopT=G.time;const k=Math.sqrt(s/1.65);const g=atFloorE(b.position.x,b.position.z)+.1;for(let i=0;i<4;i++){_adv.set((i&1?1:-1)*1.5*s,0,(i&2?1:-1)*2.1*s).applyQuaternion(e.cq);evDust(b.position.x+_adv.x,g,b.position.z+_adv.z,[MOB?2:3,2.6*k,.8*k,2.6*k,.8],WETU.value>0);}}}
    if(d<90&&!(e.nl>2)){e.nl=(e.nl||0)+1;const n=Math.round((MOB?5:9)*Math.min(1.6,q)),y=b.position.y-B[1]*s*.8;for(let i=0;i<n;i++){const a=rand(0,6.283),r=s*rand(.8,2.2);smoke.emit(b.position.x+Math.cos(a)*r,Math.max(y,.1),b.position.z+Math.sin(a)*r,Math.cos(a)*rand(1.5,4)*q,rand(.3,1.3),Math.sin(a)*rand(1.5,4)*q,rand(.5,1.0),.46,.42,.36);}
      if(thudT<G.time-.07||thudT>G.time){thudT=G.time;if(!evBody(e,q))playAt('boom1',e.cp,{gain:.16*q,ref:18,rate:clamp(2.3-s*.28,.7,2)});}
      if(s>2.7&&d<70)G.shake=Math.max(G.shake||0,(e.type==='robot'?.42:.34)*(1-d/70));}}e.lv=aw?vy:0;
  // 背中や横になったら、脚を腹の側へたたむ（回りながら飛んでいる間は変えない）
  if(A.k<4||A.k===6){const w=Math.hypot(W.x,W.y,W.z);if(L&&!L.fl||w<2.2)A.bk=(A.bk||0)+(aSS(.45,-.55,1-2*(e.cq.x*e.cq.x+e.cq.z*e.cq.z))-(A.bk||0))*Math.min(1,dt*5);}
  // 足を地面に付けておく割合：腹ばいのままなら残し、横や背中になったとき、動かされたときは離す
  if(L&&!L.fl&&!L.hp&&(A.sw>0||L.ld)){const uy=1-2*(e.cq.x*e.cq.x+e.cq.z*e.cq.z),q=(L.t<L.T?1:.74)*aSS(.25,.75,uy)*(1-aSS(.35,1.1,Math.hypot(e.cp.x-L.p.x,e.cp.z-L.p.z)/s));if(L.ld){A.sw=Math.min(q,A.sw+dt/.07);if(A.sw>=q)L.ld=0;}else if(q<A.sw)A.sw=Math.max(q,A.sw-dt/(.34*L.tk));}}
let _bkE=null;const bkStep=(it,dx,dz)=>{const e=_bkE,d=Math.hypot(dx,dz)||1;breakBk(it,e.vel.x*.8+dx/d*3,3,e.vel.z*.8+dz/d*3);}; // 敵が歩いて、木や柵を倒す（中身は写実版と同じ。毎コマ、敵の数だけ関数を作っていたのをやめた）
// 倒れた敵を描くときの土台と体の向き（_q、_p に土台、A.q と A.T に体のずれを入れる）
function actLie(e,A){const L=e.sl,s=e.s,uy=1-2*(e.cq.x*e.cq.x+e.cq.z*e.cq.z),B=CBX[e.type];
  if(L&&L.p&&(e.type==='robot'?!L.rig:A.sw>.015)){_q.copy(L.q);_p.copy(L.p);A.q.copy(L.qi).multiply(e.cq);A.T.copy(e.cp).sub(L.p).applyQuaternion(L.qi).divideScalar(s);
    if(e.type==='robot'&&(uy<.86||L.t>=L.T)){L.rig=1;L.rq=A.q.clone();L.rT=A.T.clone();}} // ロボット：足が地面を離れたら、そのときの脚の形のまま倒れる
  else if(L&&L.rig){A.q.copy(L.rq);A.T.copy(L.rT);_q.copy(e.cq).multiply(_adq.copy(L.rq).conjugate());_p.copy(e.cp).sub(_adv.copy(L.rT).multiplyScalar(s).applyQuaternion(_q));}
  else{_q.copy(e.cq);_p.copy(e.cp);A.q.identity();A.T.set(0,0,0);}
  const a=B?B[5]*aSS(.6,.97,uy)*aSS(.5,1.1,A.td):0;if(a>.002){_adv.set(0,-2.35*Math.sin(a),0).applyQuaternion(A.q);A.T.add(_adv);A.q.multiply(_adq.set(Math.sin(a/2),0,0,Math.cos(a/2)));}
  if(A.q.w<0)A.q.set(-A.q.x,-A.q.y,-A.q.z,-A.q.w);}
