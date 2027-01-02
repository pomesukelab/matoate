// ================= 作戦 27「南下」：山の主が、高架道路の灯りをたどって、街へ向かう =================
// 倒す作戦ではない。町は停電で真っ暗、点いているのは、線の別な高架道路の街灯だけ。高架の上から始まり、まっすぐな灯りの列の先から、山の主が道路をまたいで歩いてくる。
// 流れ（SK.ph）：0 灯りの道（道路の 3 か所に並べた爆薬か、爆発する武器で高架を落とす。落ちた所から先の街灯が、順に消える）→ 1 見まわす → 2 こっちだ（自分の灯りを見せて、西の外れの交差点まで連れていく）
// 道路の上の爆薬（1 番目と 2 番目）で落とすと、4.4 秒あとに、となりの橋脚も折れて、くずれが自分の足もとまで追ってくる。街灯は道といっしょに落ち、くずれ終わった所で線が切れて、先の街灯が順に消える
//   → 3 消灯（撃たず、動かず、頭の上をまたいで行くのを待つ）→ 4 離れていく
// 山の主の体と動きは part_nushi.js、足音・土けむり・弾の当たりは part_m26.js の物を、そのまま使う（M26.D があると、26 番の流れは動かない）
// Z0 はじめの場所（高架の上の z）、V 速さ、S 自分の始まる所、PB 爆薬のある区間（下に橋脚がある）、FAIL 頭がここを越えたら失敗、EX・EZ 外れの交差点、CAR 階段の下に置く偵察車
const M27C={Z0:-436,V:5.6,S:96,PB:[7,11,15],FAIL:182,EX:-270,EZ:[122,178,234],SEE:150,NEAR:26,CH:4.4,DK:5.7,OFF:24,AH:7,VO:8.4,CAR:[-181,6.4],CITY:[[-420,1700,34,2.6],[260,1800,26,1.9],[-1100,1650,20,1.3]]};
const _m27=new V3(),_m27m=new M4(),M27B={g:null,led:[]};
const M27L=[];/*M27L*/
const B27=()=>{M27B.n=0;M27B.fk=0;M27B.t=-9;};
function m27Head(){const o=M26.o,h=o.R.p[o.R.ix.head],s=Math.sin(o.yaw),c=Math.cos(o.yaw);return _m27.set(o.pos.x+h.x*c+h.z*s,h.y,o.pos.z-h.x*s+h.z*c);}
// 山の主に見せる灯り：倒れていない人のうち、頭に近い方
function m27Lead(){const h=m27Head(),q=t=>Math.hypot(t.pos.x-h.x,t.pos.z-h.z),a=!P.downed,b=NET.on&&RP&&!RP.down;return a&&b?(q(RP)<q(P)?RP:P):b&&!a?RP:P;}
const m27Up=t=>t.pos.y>KO().hw.H-1.4; // 高架の上にいるか
// ---- 高架道路の灯り。落ちた区間のうち、いちばん北の所から先（南）が消える
function m27Lamps(){const H=KO().hw,L=[],W=[1,.70,.36];for(let z=H.z0-20;z>-700;z-=40)L.push(z);for(let z=H.z0+20;z<700;z+=40)L.push(z);
  SKG.L=[];for(const z of L)for(const s of [1,-1]){const x=s>0?H.xa+1.8:H.xb-1.8,y=H.H+7.6;SKG.L.push({x,y,z,s:2.7,c:W,a:1.25,on:1,k:1,w:0,lz:z});if(z>H.z0-150&&z<H.z1+150)SKG.L.push({x:x+s*2.2,y:H.H+.06,z,s:-8,c:W,a:.34,on:1,k:1,w:0,lz:z});}
  M27B.led=M27C.PB.map(k=>({x:H.cx,y:H.H+.32,z:H.K[k]?H.K[k].pz:0,s:.5,c:[1,.10,.05],a:0,on:1,k:1}));SKG.L.push(...M27B.led);
  for(const [x,z,s,q] of M27C.CITY)SKG.L.push({x,y:s*2.2,z,s,c:[1,.60,.30],a:q,on:1,k:1,w:0});SKG.d=1;}
function m27Break(){const H=KO().hw;let z=1e9;for(const K of H.K)if(K&&K.st)z=Math.min(z,K.z0);return z;} // 落ちた区間の、いちばん北の端
function m27Cut(quiet){const v=SK.v,H=KO().hw,B=M27B,z=m27Break();if(z>1e8)return;let n=0;for(const K of H.K)if(K&&K.st)n|=1<<K.k;
  // 落ちる区間の街灯：床の光はすぐ消え、灯りは道といっしょに落ちて、地面で切れる
  if(n!==B.n){if(!quiet)for(const K of H.K)if(K&&K.st&&!(B.n>>K.k&1))SK.ev.push([1.15,()=>m27Dust(K)]);B.n=n;B.t=G.time;for(const q of SKG.L)if(q.lz!==undefined&&q.on&&!q.ft){const K=H.K.find(K=>K&&K.z0<=q.lz&&K.z1>q.lz);if(K&&K.st){if(quiet||q.s<0)q.on=q.k=q.w=0;else{q.ft=1e-3;q.y0=q.y;}}}SKG.d=1;}
  if(v.zb==null){v.zb=z;if(!quiet){skDrop();B.fk=.7;m26Snd('wire',H.cx,9,z,.7,90,1.1);}}
  if(quiet?!(v.ch>0):!NET.guest&&!(v.ch>0)&&G.time-B.t>.75&&(!v.out||z<v.zb)){v.zb=z;m27Out(quiet);if(!quiet)hostEv('sk','c',z);}}
// 道が地面に落ちた所から、砂けむりが高架より高く上がる
function m27Dust(K){const H=KO().hw;for(let i=0,n=VR.on?6:5;i<n;i++)nfxDust(H.cx+rand(-9,9),1.5,rand(K.z0+2,K.z1-2),rand(-3.5,3.5),rand(9,17),rand(-1.5,1.5),4.5,rand(11,16),rand(3.2,4.8),1.1);}
// くずれ終わって、線が切れる：落ちた所に近い街灯から順に消える
function m27Out(quiet){const v=SK.v,H=KO().hw,first=!v.out;let e=v.zb;for(const K of H.K)if(K&&K.st)e=Math.max(e,K.z1);for(const q of SKG.L){if(q.lz===undefined||q.lz<v.zb||!q.on||q.ft)continue;q.on=0;q.w=quiet?0:.35+Math.max(0,q.lz-e)*.0105;if(quiet)q.k=0;}SKG.d=1;v.out=1;
  if(first&&!quiet){m26Snd('wire',H.cx,9,e,.9,90,.8);if(!NET.guest)SK.ev.push([2.6,()=>{if(SK.D&&SK.ph===0)skSay(3,{cut:1});}]);}}
// 落ちていく街灯の灯り、爆発でまたたく街灯、くずれる前の合図（足もとのゆれと、つなぎ目から上がる砂）
function m27Fall(dt){const v=SK.v,B=M27B,H=KO().hw;let d=0;if(B.fk>0){B.fk-=dt;for(const q of SKG.L)if(q.lz!==undefined&&q.on&&!q.ft&&Math.random()<dt*8){q.k=Math.min(q.k,.1);d=1;}}
  for(const q of SKG.L)if(q.ft){q.ft+=dt;const t=Math.max(0,q.ft-.5);q.y=q.y0-4.9*t*t;q.k=Math.random()<dt*14?.2:Math.min(1,q.k+dt*9);if(q.y<2.2)q.ft=q.on=q.k=0;d=1;}if(d)SKG.d=1;
  if(v.ch>0&&v.ch<2&&G.state==='playing'){const K=H.K[v.ck];if(K&&!K.st){G.shake=Math.max(G.shake,(2-v.ch)*.11);if((B.dt=(B.dt||0)-dt)<=0){B.dt=.09;const z=[K.z0,K.pz-3.6,K.pz+3.6,K.z1][Math.random()*4|0];nfxDust(H.cx+rand(-7,7),H.H+.2,z,rand(-.6,.6),rand(1.4,3),rand(-.6,.6),.8,rand(2,3.2),1.1,1.2);}}}}
// ---- 工兵の爆薬：道路を横切って並べた箱と線、まん中の赤い点めつ。3 か所とも使える
const m27At=t=>{const H=KO().hw;for(let i=0;i<3;i++){const K=H.K[M27C.PB[i]];if(K&&!K.st&&Math.abs(t.pos.z-K.pz)<4.6&&Math.abs(t.pos.x-H.cx)<8&&t.pos.y>H.H-1.2&&t.pos.y<H.H+4)return i;}return -1;};
function m27Bomb(){const H=KO().hw,v=SK.v,B=M27B,on=SK.ph===0&&v.zb==null;if(!B.g){if(!on)return;const G=[],bx=(w,h,d,x,y,z)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);G.push(g);};
    for(const x of [-5.3,-2,2,5.3]){bx(.66,.30,.42,x,.15,0);bx(.58,.26,.38,x+.03,.43,.02);bx(.72,.05,.09,x,.31,.13);}bx(10.8,.03,.05,0,.02,.27);bx(.40,.24,.28,0,.12,0);bx(.02,.7,.02,.14,.55,-.09);
    B.g=shade(new THREE.InstancedMesh(mergeGeos(G),mkMat({color:0x3d412b,roughness:.82}),3),true,true);B.g.frustumCulled=false;B.k=-1;scene.add(B.g);}
  B.g.visible=on;let k=0;M27C.PB.forEach((p,i)=>{const K=H.K[p];if(on&&K&&!K.st)k|=1<<i;});if(k!==B.k||on&&B.hw!==H){B.k=k;B.hw=H;for(let i=0;i<3;i++){const K=H.K[M27C.PB[i]],s=k>>i&1?1:0;B.g.setMatrixAt(i,_m27m.makeScale(s,s,s).setPosition(H.cx,H.H+.01,K?K.pz:0));}B.g.instanceMatrix.needsUpdate=true;}
  for(let i=0;i<3;i++){const l=B.led[i],a=!(k>>i&1)?0:v.bt>0&&v.pi===i?(Math.sin(v.bt*v.bt*3)>0?3.4:0):Math.sin(G.time*5+i)>.1?2.4:.25;if(l&&l.a!==a){l.a=a;SKG.d=1;}}}
// ---- 高架の階段。z のそばで、落ちていない所。[高架の上の入り口, 地上の上り口]
// 高架の a と b の間に、落ちた所があるか
function m27Gap(a,b){const p=Math.min(a,b),q=Math.max(a,b);return KO().hw.K.some(K=>K&&K.st&&K.z1>p&&K.z0<q);}
// いちばん近い階段。to（高架の上で行きたい所の z）があれば、そこまで道がつながっている階段を選ぶ
function m27Stair(t,to){const H=KO().hw;let b=null,m=1e9;for(const z of H.ZS){const q=z+17.3,K=H.K.find(K=>K&&K.z0<=q&&K.z1>q);if(K&&K.st)continue;const zb=SK.v.zb,d=Math.abs(q-t.pos.z)+(zb!=null&&(q<zb)!==(t.pos.z<zb)?400:0)+(to!=null&&m27Gap(q,to)?900:0);if(d<m){m=d;b=z;}}return b==null?null:[[H.xa+1.2,b+17.3],[H.R0+1.7,b-1.2]];}
// ---- 目じるし。自分の画面で決める（二人プレイでは、相方は別の所を示されることがある）
function m27Goal(){const S=SK,v=S.v,H=KO().hw,o=M26.o,up=m27Up(P)||VEH.cur&&VEH.cur.pos.y>H.H-1.4;let g=null;
  if(S.ph===0&&v.zb==null){const q=v.bt>0||v.b>1.1,K=v.pb?null:H.K[M27C.PB[q?v.pi:v.i]];if(K){if(!up&&!VEH.cur&&!q){const s=m27Stair(P);if(s)g=[s[1][0],s[1][1],'階段で高架へ'];}if(!g)g=[H.cx,K.pz,v.bt>0?'離れろ あと'+Math.ceil(v.bt)+'秒':q?'爆薬をつないでいる '+Math.min(99,v.b/2.5*100|0)+'%':'爆薬で高架を落とせ',H.H];}}
  else if(S.ph===0&&v.ch>0){const K=H.K[v.ck+1];if(up)g=[H.cx,(K?K.z1:v.zb)+16,'走れ',H.H];}
  else if(S.ph===2&&o){if(up){const s=m27Stair(P);if(s)g=[s[0][0],s[0][1],'階段で地上へ',H.H];}
    if(!g)g=v.on&&v.d<134?[M27C.EX,v.ez,'外れの交差点']:[o.pos.x+Math.sin(o.yaw)*138,o.pos.z+Math.cos(o.yaw)*138,v.on?'離れすぎ 近づけ':'山の主に灯りを見せろ'];}
  const M=M26;if(!g){if(M.goal)skGoal(null);return;}if(!M.goal)skGoal(0,0,'');Object.assign(M.goal,{x:g[0],z:g[1],k:g[2],y:g[3]||0});M.bp=S.ph===2&&g[0]===M27C.EX?(M27B.bp=M27B.bp||[M27C.EX-7,0],M27B.bp[1]=v.ez+7,M27B.bp):null;}
// 高架の上と下に分かれた隊員は、見えていない間に、自分のそばへ移す
function m27Men(dt){if(NET.guest)return;for(const n of npcs){if(!n.alive||n.wait||n.hold){n.up=0;continue;}const dx=n.pos.x-P.pos.x,dz=n.pos.z-P.pos.z,far=Math.abs(n.pos.y-P.pos.y)>5&&P.onGround!==false;n.up=far?(n.up||0)+dt:0;if(n.up<3)continue;const c=camera.position,a=n.pos.x-c.x,b=n.pos.z-c.z,l=Math.hypot(a,b)||1,s=Math.sin(P.yaw),k=Math.cos(P.yaw);if((a*s+b*k)/l>.25&&n.up<14&&l<60)continue;
    n.up=0;n.pos.set(P.pos.x-s*rand(3,6)+k*rand(-2.5,2.5),P.pos.y+.1,P.pos.z-k*rand(3,6)-s*rand(-2.5,2.5));n.vel.set(0,0,0);}}
SKD[27]={L:M27L,gm:{'2_0':'circ P','5_1':'- n','7_0':'- P','8_2':'stop P','11_0':'pt n','12_1':'low n','13_0':'stop P','14_0':'- n','14_1':'- n','16_0':'go'},wave:[0,1,1,2,2],dim:[.03,false], // 住宅街は停電している。点いているのは、線の別な高架道路の街灯だけ
 pre(){m26Pre();},wait:()=>M26.ld===1,keep:K=>KO().hw.K.includes(K),
 on(){const S=SK,M=M26,H=KO().hw,C=M27C;Object.assign(M,{on:true,D:this,ph:3,t:0,k:0,q:0,say:0,s0:0,ride:0,lt:0,wp:0,sy:0,ev:[],rs:null,near:0,spk:0,go:0,br:0,li:0,wt:0,rt:0,fa:0,wa:0,lk:null,heli:null,tr:[],je:0});
  B27();S.v={zb:null,i:0,b:0,bt:0,ch:0,ck:0,out:0,pi:0,at:0,on:0,first:0,sil:0,mv:0,c:0,ez:C.EZ[1],d:0,o:null};m27Lamps();m26Pre();if(M.o)this.show();
  // 高架の上から始まる。偵察車は、階段の下の道へ
  const y=H.H+.02;P.pos.set(H.cx+.6,y,C.S);P.yaw=Math.PI;P.pitch=.05;if(!NET.guest)[[-3.6,-4.5],NET.on?[5.6,.8]:[3.4,-3],[-4.6,3.4],[3.2,5]].forEach(([a,b],i)=>{const n=npcs[i];if(!n||n.wait)return;n.pos.set(P.pos.x+a,y,P.pos.z+b);n.vel.set(0,0,0);n.floor=y;n.yaw=Math.PI;});
  const c=VEH.list.find(v=>v.kind==='scout');if(c){const D=vkD(c),[x0,z0]=C.CAR;let f=null;for(let r=0;r<22&&!f;r+=1.5)for(let i=0,n=r?Math.ceil(r*2.2):1;i<n&&!f;i++){const a=i/n*6.2832,x=x0+Math.sin(a)*r,z=z0+Math.cos(a)*r*.35;if(vkFree(x,z,-Math.PI/2,D,VEH.list.filter(q=>q!==c)))f=[x,z];}if(f){c.pos.set(f[0],floorAt(f[0],f[1]),f[1]);c.yaw=c.turYaw=-Math.PI/2;placeVeh(c);}}
  m27Goal();},
 off(){m26Off();if(M27B.g)M27B.g.visible=false;M27B.k=-1;},
 // 山の主を置く。続きからなら、保存した場所に
 show(){const o=M26.o,v=SK.v,H=KO().hw;if(!o||!H)return;scene.add(o.g);o.g.visible=true;nuNight();const a=Array.isArray(v.o)&&v.o.length>3&&v.o.every(isFinite)?v.o:[H.cx,M27C.Z0,0,0];o.tr={};o.evq=null;o.roar=o.jaw=o.shake=o.ly=o.lp=o.tw=0;o.bk=1;o.look=null;nuPlace(o,a[0],a[1],a[2],0);o.ph=a[3];o.goal=[0,0];o.side_=1;o.wk=1;o.st='stand';nuEyesOn(o,1);for(const b of o.blink)b.g=1;nuTower(o);nuStep(o,.001,0);nfxTiny(1);},
 go(ph){const S=SK,v=S.v,o=M26.o;
  if(ph===1){skSay(4,{cut:1});if(o)o.tv=0;for(const e of enemies)if(!e.dead){e.aggro=false;e.alertT=0;e.flee={x:e.pos.x,z:294};}} // 残った虫も逃げて、静かになる（隊員も撃たない）
  if(ph===2){const z=m27Lead().pos.z;v.ez=M27C.EZ.reduce((a,b)=>Math.abs(b-z-130)<Math.abs(a-z-130)?b:a);v.at=0;}
  if(ph===3){v.p=[P.pos.x,P.pos.z];v.sil=0;v.u=null;v.dk=0;v.f=NET.fireN|0;skSay(11,{cut:1});for(const e of enemies)if(!e.dead){e.aggro=false;e.alertT=0;e.flee={x:clamp(e.pos.x+140,-282,282),z:294};e.spd*=1.5;}if(!NET.guest&&!NPCCMD.hold){v.h=1;NPCCMD.hold=true;for(const n of npcs)if(n.alive&&!n.wait)n.hold=n.pos.clone();}}
  if(ph===4&&v.h){v.h=0;NPCCMD.hold=false;for(const n of npcs)n.hold=null;}},
 // 虫：[秒, 種類, 数, 出し方, 角度]。出し方 0 山の主に追われて、道路の上と両わきを逃げてくる（こちらは見ない）、1 逃げ場をなくして、道路の上を向かってくる、ほかの数 その遠さに現れる
 W0:[[7,'ant',10,0],[15,'ant',5,1],[20,'ant',7,0],[25,'spider',3,1],[33,'wasp',3,66,.9],[40,'acid',3,1],[47,'ant',8,0],[54,'ant',6,1],[64,'wasp',4,70,-.9],[74,'spider',4,1]],
 W2:[[15,'ant',5,62,.5],[22,'wasp',3,72,-.6],[31,'spider',3,58,.7],[40,'ant',6,62,-.5],[50,'acid',3,66,.6],[61,'beetle',1,70,.3],[71,'ant',5,60,-.7],[83,'wasp',4,72,.6],[97,'spider',3,58,-.6]],
 bugs(T,hz){const S=SK,H=KO().hw,L=m27Lead();while(S.k<T.length&&S.t>=T[S.k][0]){const [,k,n,r,a]=T[S.k++];if(r<2&&(S.v.b>0||S.v.bt>0||S.v.zb!=null))continue;if(r>1||r===1&&(!m27Up(L)||hz>L.pos.z-24)){skFoe(k,skN(n),a||rand(-1.2,1.2),r>1?r:58);continue;}
   for(let i=0,m=skN(n);i<m;i++){const d=r===1||i%3<2,x=H.cx+(d?rand(-6,6):(i&1?1:-1)*rand(12,18)),z=clamp(hz+(r===1?rand(26,44):rand(16,58)),-276,L.pos.z-16),e=spawnEnemy(k,x,z);e.yaw=0;if(d){e.pos.y=H.H+.1;e.floor=H.H;}
     if(r===1){e.aggro=true;continue;}e.aggro=false;e.flee={x:d?H.cx+rand(-5,5):x,z:294};e.spd*=rand(1.1,1.3);}}},
 waves(dt){const S=SK,v=S.v,o=M26.o,H=KO().hw,C=M27C;if(M26.ld!==2||!o){S.t=S.T=Math.min(S.T,2);return;}const hz=m27Head().z;
  if(S.ph===0)this.bugs(this.W0,hz);else if(S.ph===2)this.bugs(this.W2,hz);
  if(S.ph===0){if(!v.s0&&S.T>10.5){v.s0=1;skSay(0);}if(v.s0===1&&S.T>21&&v.zb==null&&enemies.some(e=>!e.dead&&e.flee&&Math.abs(e.pos.z-P.pos.z)<30)&&skQuiet()){v.s0=2;skSay(1);}
   if(v.zb==null){const n0=v.i;while(v.i<3&&(!H.K[C.PB[v.i]]||hz>H.K[C.PB[v.i]].z0-20))v.i++;if(v.i>n0&&v.i<3)skSay(2,{cut:n0>0});
     let at=P.downed?-1:m27At(P);if(at<0&&NET.on&&RP&&!RP.down)at=m27At(RP);
     if(v.bt>0){if((v.bt-=dt)<=0){v.bt=0;const K=H.K[C.PB[v.pi]];if(K){for(const [t,x,y,z,R] of [[0,0,.7,0,16],[.09,5,.6,7,11],[.17,-5,.6,-7,11],[.28,4,-5,1,13],[.40,-4,2,13,12],[.54,3,3,-14,13]])S.ev.push([t,()=>explode(new V3(H.cx+x,H.H+y,K.pz+z),R,900,'ally')]);v.pb=K.k;v.pt=.22;if(v.pi<2){v.ck=K.k+2;v.ch=C.CH;S.ev.push([.9,()=>{if(SK.D&&v.ch>0)skSay(15,{cut:1});}]);}}}}
     else if(at>=0&&v.zb==null){v.pi=at;v.b+=dt;if(v.b>=2.5){v.b=0;v.bt=7;v.s0=2;skDrop();this.ev('b');hostEv('sk','b');}}else if(v.b>0)v.b=Math.max(0,v.b-dt*2);}
   if(v.pb&&(v.pt-=dt)<=0){const K=H.K[v.pb];v.pb=0;if(K&&!K.st)koHit(K,1e6,{x:H.cx+6,z:K.pz});}
   if(v.ch>0&&v.zb!=null&&(v.ch-=dt)<=0){v.ch=0;const K=H.K[v.ck];if(K&&!K.st)koHit(K,1e6,{x:H.cx-5,z:K.pz-2});}
   if(v.out&&hz>v.zb-15&&o.v<.6)skGo(1);else if(hz>C.FAIL&&v.zb==null)this.fail();}
  else if(S.ph===1){if(!S.k&&S.t>8.5){S.k=1;skSay(5);}if(S.t>13)skGo(2);}
  else if(S.ph===2){const L=m27Lead(),h=m27Head(),d=Math.hypot(L.pos.x-h.x,L.pos.z-h.z),a=Math.atan2(L.pos.x-o.pos.x,L.pos.z-o.pos.z)-o.yaw,see=d<(v.on?C.SEE:v.first?136:190)&&Math.cos(a)>-.25;v.d=d;v.at=clamp(v.at+(see?dt/1.8:-dt/4),0,1);
   if(!v.on&&v.at>=1){v.on=1;if(!v.first){v.first=1;skSay(6,{cut:1});skSay(7);S.ev.push([14,()=>{if(SK.D&&SK.ph===2)skSay(8);}]);}else skSay(10,{cut:1});}
   else if(v.on&&v.at<=0){v.on=0;skSay(9,{cut:1});}
   if(v.on&&Math.hypot(L.pos.x-C.EX,L.pos.z-v.ez)<11&&d<120)skGo(3);else if(hz>312)this.fail();}
  else if(S.ph===3){if(!v.dk&&S.t>C.DK){v.dk=1;this.ev('d',[1]);hostEv('sk','d',1);}const at=VEH.cur?VEH.cur.pos:P.pos,mv=Math.hypot(at.x-v.p[0],at.z-v.p[1])>2.6,sh=(NET.fireN|0)!==v.f;if(S.t>C.DK+2.4&&(mv||sh)){v.p=[at.x,at.z];v.f=NET.fireN|0;v.sil=0;v.mv++;if(!(v.sc>S.t)){v.sc=S.t+7;skSay(12,{cut:1});}}else if(S.t<=C.DK+2.4){v.p=[at.x,at.z];v.f=NET.fireN|0;}v.sil=S.t>C.DK?v.sil+dt:0;
   if(v.u){const f=(at.x-o.pos.x)*v.u[0]+(at.z-o.pos.z)*v.u[1];if(f<-62)skGo(4);}}
  else if(S.ph===4){if(!S.k&&S.t>2){S.k=1;skSay(13);}if(S.k===1&&S.t>8){S.k=2;skDark(0);hostEv('sk','d',0);}if(S.k===2&&S.t>12&&skQuiet()){S.k=3;skClose();}}
  if(NET.host&&(v.sn=(v.sn||0)-dt)<=0){v.sn=.4;const q=[v.i,+v.b.toFixed(2),+v.bt.toFixed(1),v.pi,v.on,Math.round(v.d),v.ez,+v.ch.toFixed(1),v.ck];if(String(q)!==v.sq){v.sq=String(q);hostEv('sk','v',...q);}}},
 fail(){if(SK.v.lose)return;SK.v.lose=1;radioQ=[];skSay(14);SK.ev.push([5,()=>{if(SK.D&&G.state==='playing')endGame(false);}]);},
 // 歩かせる（部屋を作った側）。速さ、向き、見る所を決める
 walk(dt){const S=SK,v=S.v,o=M26.o,C=M27C,h=m27Head();let sp=0,ty=o.tyaw,lk=null,k=.6;
  const fwd=(r,y,a)=>{const q=o.yaw+(a||0);return {x:o.pos.x+Math.sin(q)*r,y,z:o.pos.z+Math.cos(q)*r};};
  if(S.ph===0){const H=KO().hw;ty=Math.atan2((H.cx-o.pos.x)*.02,1);sp=C.V;const e=v.zb!=null?v.zb-8-h.z:1e9;if(e<26)sp=Math.max(0,Math.min(sp,e*.24));if(e<1.5)sp=0;lk={x:H.cx,y:18,z:h.z+66};}
  else if(S.ph===1){sp=0;const t=S.t;lk=t<1.6?fwd(230,14):t<4.6?fwd(230,30,.75):t<8?fwd(230,34,-.75):fwd(300,40,0);k=.9;}
  else if(S.ph===2){const L=m27Lead();if(v.on||v.at>.2){lk={x:L.pos.x,y:L.pos.y+1.5,z:L.pos.z};k=1.1;}else lk=fwd(280,36);
    if(v.on){ty=Math.atan2(L.pos.x-o.pos.x,L.pos.z-o.pos.z);sp=clamp((v.d-C.NEAR)*.12,0,8.8);}else{ty=Math.atan2(-60-o.pos.x,620-o.pos.z);sp=S.t<1.5||v.at>.4?0:4.4;}
    const e=Math.abs(Math.atan2(Math.sin(ty-o.yaw),Math.cos(ty-o.yaw)));if(e>.7)sp*=.45;}
  else if(S.ph===3){const at=v.p,u=v.u;if(v.sil<=1.6||!u){lk={x:at[0],y:1.5,z:at[1]};k=1.4;if(!u)ty=Math.atan2(at[0]-o.pos.x,at[1]-o.pos.z);if(v.sil>1.6&&Math.abs(o.v)<.1&&Math.abs(o.yr||0)<.02)this.plan();}
    else{const c=v.cl,e=(o.pos.x-c[0])*u[1]-(o.pos.z-c[1])*u[0];ty=Math.atan2(u[0]-u[1]*e*.02,u[1]+u[0]*e*.02);sp=C.VO;lk=fwd(260,30);k=.35;}}
  else{sp=8.4;if(S.t>3)ty=Math.atan2(-1,.22);lk=fwd(260,34);k=.4;}
  o.tv=sp;o.tyaw=ty;o.look=lk;o.lookK=k;},
 // 頭の上を通る道すじ：近い側の前足が、自分のすぐ前の横（足の中心まで 18m くらい）に下りるように、体のまん中の線を横へずらし、足の運びの始まりを合わせる。家を踏む側を選ぶ
 plan(){const v=SK.v,o=M26.o,C=M27C,p=v.p,w=42-C.OFF;let B=null;
  for(const g of [1,-1]){let x=p[0],z=p[1],a=0,b=1;for(let i=0;i<4;i++){const l=Math.hypot(x-o.pos.x,z-o.pos.z)||1;a=(x-o.pos.x)/l;b=(z-o.pos.z)/l;x=p[0]-b*g*C.OFF;z=p[1]+a*g*C.OFF;}const fx=p[0]+b*g*w-a*C.AH,fz=p[1]-a*g*w-b*C.AH;let q=0;for(const h of buildings)if(h.state===0||h.state===undefined)if(h.hp!==Infinity&&h.minX<fx+9&&h.maxX>fx-9&&h.minZ<fz+9&&h.maxZ>fz-9)q+=Math.min(h.maxX,fx+9)-Math.max(h.minX,fx-9);if(!B||q>B.q+.5)B={q,g,u:[a,b],cl:[x,z],fl:[fx,fz]};}
  v.u=B.u;v.cl=B.cl;v.fl=B.fl;const D=(p[0]-o.pos.x)*B.u[0]+(p[1]-o.pos.z)*B.u[1]-C.AH,f=o.F.find(f=>f.f&&f.x===B.g);let d=0,V=0,h=0,dt=1/30;
  for(let i=0;i<2400;i++){V+=Math.min(C.VO-V,1.3*dt);d+=V*dt;const mv=nuS(.3,2.5,V),T=nuL(8.2,6.2,nuS(3,9,V))-.7*nuS(9,11.5,V);if(mv>.01)h+=dt/T*Math.max(.55,mv);if(d+f.home.z+V*T*.37>=D)break;}
  o.ph=((f.p-h)%1+1)%1;},
 // 足を下ろした所：高架道路や塔も壊れる。踏まれた家を数える
 step(f){const x=f.w.x,z=f.w.z,R=f.f?12.5:10.5,v=SK.v;if(NET.guest)return;for(const K of KO().L)if(!K.st&&K.bb.some(b=>{const a=clamp(x,b[0],b[1])-x,c=clamp(z,b[4],b[5])-z;return a*a+c*c<R*R*.72;}))koHit(K,1e7,{x,z});for(const b of buildings)if(b.state&&!b.n27&&b.hp!==Infinity&&x>b.minX-R&&x<b.maxX+R&&z>b.minZ-R&&z<b.maxZ+R){b.n27=1;v.c++;}},
 frame(dt){const o=M26.o,S=SK;m26SndLoad();m26Glow(dt);if(S.ph===0)m27Cut();else if(S.v.zb==null)m27Cut(1);m27Fall(dt);m27Bomb();if(G.state==='playing'){if(NET.guest&&S.v.bt>0)S.v.bt=Math.max(.01,S.v.bt-dt);m27Goal();m27Men(dt);}if(!o||!o.g.parent)return;
  if(dt>0){if(!NET.guest&&G.state==='playing')this.walk(dt);else if(G.state!=='playing')o.tv=0;NU.t+=dt;nuStep(o,dt,NU.t);m26Wind(dt);nfxStep({ph:9,t:0},o,dt);nuTower(o);nuSync(dt);nuSkyK(S.ph===3?(VR.on?1.5:3.6):S.ph===4?(VR.on?1.25:2.2):1,dt);skEye(SK.dark&&S.ph>2?(VR.on?1.25:1.75):1,dt);if(S.ph>2)this.sky(dt);}
  nuBody(o);},
 // 消灯の間：手を離していれば、頭 → すぐ横に下りる足 → 腹 → 去っていく後ろ姿、の順に、ゆっくり目を向ける（スマホと PC）
 sky(dt){const S=SK,v=S.v,o=M26.o,u=v.u;if(VR.on||VEH.cur||P.downed||!u||S.ph===4&&S.t>26)return;if(look.dx||look.dy||input.fire)S.li=0;else S.li=(S.li||0)+dt;if(S.li<1.2)return;
  const h=m27Head(),f=(P.pos.x-o.pos.x)*u[0]+(P.pos.z-o.pos.z)*u[1],bx=o.pos.x-P.pos.x,bz=o.pos.z-P.pos.z,d=Math.hypot(bx,bz),L=v.fl,ft=L&&f<112&&f>70; // f 体のまん中が、自分よりどれだけ手前にあるか
  const pt=S.ph===4?clamp(Math.atan2(46,d),.08,.34):ft?.13:f>70?clamp(Math.atan2(h.y-2,Math.max(Math.hypot(h.x-P.pos.x,h.z-P.pos.z),8)),.1,.46):nuL(.46,.20,nuS(30,-60,f)),y0=f>4?Math.atan2(-u[0],-u[1]):Math.atan2(bx,bz),W=x=>Math.atan2(Math.sin(x),Math.cos(x)),y=ft?y0+clamp(W(Math.atan2(L[0]-P.pos.x,L[1]-P.pos.z)-y0),-1.1,1.1)*.72:y0,k=nuS(1.2,3,S.li)*(1-Math.exp(-dt*(ft?1.7:1)));
  P.yaw+=clamp(W(y-P.yaw),-1.1,1.1)*k;P.pitch+=(pt-P.pitch)*k;},
 save(){const o=M26.o,r=x=>Math.round(x*100)/100;return {v:Object.assign(JSON.parse(JSON.stringify(SK.v)),{o:o?[r(o.pos.x),r(o.pos.z),r(o.yaw),r(o.ph%1)]:null}),tr:M26.tr};},
 load(R,nt){const S=SK,v=S.v;B27();S.v=Object.assign({zb:null,i:0,b:0,bt:0,ch:0,ck:0,out:0,pi:0,at:0,on:0,first:0,sil:0,mv:0,c:0,ez:M27C.EZ[1],d:0,o:null},v);S.v.zb=null;S.v.out=0;m27Cut(1);if(M26.o)this.show();if(S.ph===3&&nt){if(S.v.dk)skDark(1);}else if(S.ph===3){S.v.u=null;S.v.dk=1;S.t=M27C.DK+.1;S.v.p=[P.pos.x,P.pos.z];S.v.f=NET.fireN|0;if(!NET.guest){S.v.h=1;NPCCMD.hold=true;for(const n of npcs)if(n.alive&&!n.wait)n.hold=n.pos.clone();}}if(S.ph===3&&!nt||S.ph===4&&S.k<2)skDark(1);m27Goal();},
 ev(k,a){const v=SK.v;if(k==='d'){skDark(a[0]);if(a[0])banner('消灯','撃つな。動くな。',4);}else if(k==='b')banner('起爆まで 7 秒','離れろ',2.6);else if(k==='v')[v.i,v.b,v.bt,v.pi,v.on,v.d,v.ez,v.ch,v.ck]=a;else if(k==='p')nuGot(a.map(Number));else if(k==='c'){v.zb=a[0];v.ch=0;m27Out();}},
 bgm(){const S=SK,p=S.ph;return p===0?S.T<30&&S.v.zb==null?'silence':'boss':p===2&&S.v.on?'boss':'silence';},
 // 隊員のおしゃべり：軽口は言わない。撃たれた、弾切れ、助けを求める声だけ
 chat:k=>!!{hurt:1,low:1,knock:1,webbed:1,bitten:1,ammo:1,reload:1,down:1,revive:1,phurt:1,pbitten:1,pwebbed:1}[k]};
