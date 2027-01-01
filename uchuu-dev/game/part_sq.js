// ================= 隊員の動き（撃つ、撃たれる、飛ばされる、倒れる、起き上がる） =================
// 立つ・歩く・走る・転がる動き（クリップ）を土台に、構え、ひざ立ち、反動、弾の入れかえ、足の踏みかえ、体の揺れを、骨の向きの計算で足す。
// 飛ばされたときと倒れたときは、体を 17 の点と棒で表して力を計算し、骨をその形に合わせる。
// 自分（三人称）と二人プレイの相方も同じ。一人称、車両、歌の間は、前からの動き（SKIN の中の update）を使う。
// 計算は「体の座標」（足もとが原点、y が上、z が前、x が左。兵士の大きさをかける前）で行い、最後に骨へ書く
const SQ=(()=>{
const N=23,B=['root','pelvis','spine_01','spine_02','spine_03','neck_01','Head','clavicle_l','upperarm_l','lowerarm_l','hand_l','clavicle_r','upperarm_r','lowerarm_r','hand_r','thigh_l','calf_l','foot_l','ball_l','thigh_r','calf_r','foot_r','ball_r'];
const PR=[-1,0,1,2,3,4,5,4,7,8,9,4,11,12,13,1,15,16,17,1,19,20,21];
const PE=1,S1=2,S2=3,S3=4,NE=5,HE=6,CL=7,UL=8,LL=9,HL=10,CR=11,UR=12,LR=13,HR=14,TL=15,KL=16,FL=17,BL=18,TR=19,KR=20,FR=21,BR=22;
// Q と P は、番号で呼ぶ入れ物。0〜：体の座標での骨、LO〜：親から見た骨、R0〜：手を広げて立つ形（体の座標）、RL〜：その親から見た値、そのあとは作業用
const LO=23,R0=46,RL=69,GQ=92,CHR=94,CHL=95,A0=96,A1=97,A2=98,A3=99,A4=100,A5=101,FQ=102,BQ=103,ID=104,LF=105,LB=106,RF=107,RB=108,TH=109,CA=110,UAL=111,LAL=112,UAR=113,LAR=114,GS=115,DP=116,DC=117,D1=118,D2=119,F0=120,F1=121,YQ=122,HK=123,QN=124;
const Q=new Float64Array(QN*4),P3=new Float64Array(QN*3);Q[ID*4+3]=1;
const SC=SOLDIER_S,mix=(a,b,t)=>a+(b-a)*t,cl=(x,a,b)=>x<a?a:x>b?b:x,ez=t=>t*t*(3-2*t),wr=a=>{while(a>Math.PI)a-=6.283185307;while(a<-Math.PI)a+=6.283185307;return a;},sat=x=>x<0?0:x>1?1:x;
function mul(a,b,o){a*=4;b*=4;o*=4;const ax=Q[a],ay=Q[a+1],az=Q[a+2],aw=Q[a+3],bx=Q[b],by=Q[b+1],bz=Q[b+2],bw=Q[b+3];Q[o]=aw*bx+ax*bw+ay*bz-az*by;Q[o+1]=aw*by-ax*bz+ay*bw+az*bx;Q[o+2]=aw*bz+ax*by-ay*bx+az*bw;Q[o+3]=aw*bw-ax*bx-ay*by-az*bz;}
function mli(a,b,o){a*=4;b*=4;o*=4;const ax=-Q[a],ay=-Q[a+1],az=-Q[a+2],aw=Q[a+3],bx=Q[b],by=Q[b+1],bz=Q[b+2],bw=Q[b+3];Q[o]=aw*bx+ax*bw+ay*bz-az*by;Q[o+1]=aw*by-ax*bz+ay*bw+az*bx;Q[o+2]=aw*bz+ax*by-ay*bx+az*bw;Q[o+3]=aw*bw-ax*bx-ay*by-az*bz;} // a の逆 × b
function mlr(a,b,o){a*=4;b*=4;o*=4;const ax=Q[a],ay=Q[a+1],az=Q[a+2],aw=Q[a+3],bx=-Q[b],by=-Q[b+1],bz=-Q[b+2],bw=Q[b+3];Q[o]=aw*bx+ax*bw+ay*bz-az*by;Q[o+1]=aw*by-ax*bz+ay*bw+az*bx;Q[o+2]=aw*bz+ax*by-ay*bx+az*bw;Q[o+3]=aw*bw-ax*bx-ay*by-az*bz;} // a × b の逆
const V=[0,0,0];function rot(q,x,y,z){q*=4;const a=Q[q],b=Q[q+1],c=Q[q+2],w=Q[q+3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);V[0]=x+w*tx+b*tz-c*ty;V[1]=y+w*ty+c*tx-a*tz;V[2]=z+w*tz+a*ty-b*tx;return V;}
function eul(o,y,x,z){const c1=Math.cos(x/2),c2=Math.cos(y/2),c3=Math.cos(z/2),s1=Math.sin(x/2),s2=Math.sin(y/2),s3=Math.sin(z/2);o*=4;Q[o]=s1*c2*c3+c1*s2*s3;Q[o+1]=c1*s2*c3-s1*c2*s3;Q[o+2]=c1*c2*s3-s1*s2*c3;Q[o+3]=c1*c2*c3+s1*s2*s3;} // YXZ の順
function nl(a,b,t,o){a*=4;b*=4;o*=4;const s=Q[a]*Q[b]+Q[a+1]*Q[b+1]+Q[a+2]*Q[b+2]+Q[a+3]*Q[b+3]<0?-t:t,u=1-t,x=Q[a]*u+Q[b]*s,y=Q[a+1]*u+Q[b+1]*s,z=Q[a+2]*u+Q[b+2]*s,w=Q[a+3]*u+Q[b+3]*s,l=1/Math.sqrt(x*x+y*y+z*z+w*w||1);Q[o]=x*l;Q[o+1]=y*l;Q[o+2]=z*l;Q[o+3]=w*l;}
function nl0(a,b,t,o){a*=4;b*=4;o*=4;const u=1-t,x=Q[a]*u+Q[b]*t,y=Q[a+1]*u+Q[b+1]*t,z=Q[a+2]*u+Q[b+2]*t,w=Q[a+3]*u+Q[b+3]*t,l=1/Math.sqrt(x*x+y*y+z*z+w*w||1);Q[o]=x*l;Q[o+1]=y*l;Q[o+2]=z*l;Q[o+3]=w*l;} // 符号を見ない nl
function cp(a,o){a*=4;o*=4;Q[o]=Q[a];Q[o+1]=Q[a+1];Q[o+2]=Q[a+2];Q[o+3]=Q[a+3];}
function sw(o,ax,ay,az,bx,by,bz){const la=Math.sqrt(ax*ax+ay*ay+az*az)||1,lb=Math.sqrt(bx*bx+by*by+bz*bz)||1,k=1/(la*lb);let w=1+(ax*bx+ay*by+az*bz)*k,x,y,z;if(w<1e-5){w=0;if(Math.abs(ax)>Math.abs(az)){x=-ay;y=ax;z=0;}else{x=0;y=-az;z=ay;}}else{x=(ay*bz-az*by)*k;y=(az*bx-ax*bz)*k;z=(ax*by-ay*bx)*k;}
  const l=1/Math.sqrt(x*x+y*y+z*z+w*w);o*=4;Q[o]=x*l;Q[o+1]=y*l;Q[o+2]=z*l;Q[o+3]=w*l;} // a を b に向ける、いちばん短い回し方
function axes(o,yx,yy,yz,zx,zy,zz){ // y 軸と z 軸（直角でなくてもよい。y を優先）から向きを作る
  let l=1/(Math.sqrt(yx*yx+yy*yy+yz*yz)||1);yx*=l;yy*=l;yz*=l;l=zx*yx+zy*yy+zz*yz;zx-=yx*l;zy-=yy*l;zz-=yz*l;l=Math.sqrt(zx*zx+zy*zy+zz*zz);if(l<1e-6){if(Math.abs(yx)<.9){zx=1-yx*yx;zy=-yx*yy;zz=-yx*yz;}else{zx=-yy*yx;zy=1-yy*yy;zz=-yy*yz;}l=Math.sqrt(zx*zx+zy*zy+zz*zz);}zx/=l;zy/=l;zz/=l;
  const xx=yy*zz-yz*zy,xy=yz*zx-yx*zz,xz=yx*zy-yy*zx,t=xx+yy+zz;let x,y,z,w,s;o*=4;
  if(t>0){s=.5/Math.sqrt(t+1);w=.25/s;x=(yz-zy)*s;y=(zx-xz)*s;z=(xy-yx)*s;}else if(xx>yy&&xx>zz){s=2*Math.sqrt(1+xx-yy-zz);w=(yz-zy)/s;x=.25*s;y=(yx+xy)/s;z=(zx+xz)/s;}else if(yy>zz){s=2*Math.sqrt(1+yy-xx-zz);w=(zx-xz)/s;x=(yx+xy)/s;y=.25*s;z=(zy+yz)/s;}else{s=2*Math.sqrt(1+zz-xx-yy);w=(xy-yx)/s;x=(zx+xz)/s;y=(zy+yz)/s;z=.25*s;}
  Q[o]=x;Q[o+1]=y;Q[o+2]=z;Q[o+3]=w;}
const setP=(o,x,y,z)=>{o*=3;P3[o]=x;P3[o+1]=y;P3[o+2]=z;};
function fk(i){const p=PR[i],k=(LO+i)*3;mul(p,LO+i,i);rot(p,P3[k],P3[k+1],P3[k+2]);P3[i*3]=P3[p*3]+V[0];P3[i*3+1]=P3[p*3+1]+V[1];P3[i*3+2]=P3[p*3+2]+V[2];} // 親が決まっている骨の、体の座標での場所と向き
function fkp(i){const p=PR[i],k=(LO+i)*3;rot(p,P3[k],P3[k+1],P3[k+2]);P3[i*3]=P3[p*3]+V[0];P3[i*3+1]=P3[p*3+1]+V[1];P3[i*3+2]=P3[p*3+2]+V[2];}
const loc=i=>mli(PR[i],i,LO+i);
// ---- 土台の動き：クリップを、使う骨だけ 1 秒 30 コマの表にしておく（前は 1 人 195 本の曲線を毎コマ計算していた）
const CP={},LOCO={Walk_Loop:1.5,Jog_Fwd_Loop:3.9,Sprint_Loop:6.8},FG={};let ok=false,L1=0,L2=0,A1L=0,A2L=0;const AB=[0,0,0],FY0=[0,0]; // AB：足首から見たつま先の付け根までの逆（足の向きをそろえた座標）
function bake(){const K=SKIN.K,T=K&&K.tpl();if(!T)return false;const G_=T.G,by={};for(const b of G_.bones)by[b.name]=b;G_.root.updateMatrixWorld(true);const v=new V3(),s=new V3(),q=new THREE.Quaternion();
  const put=(a,o,x)=>{o*=a===Q?4:3;a[o]=x.x;a[o+1]=x.y;a[o+2]=x.z;if(a===Q)a[o+3]=x.w;};
  for(let i=0;i<N;i++){const b=by[B[i]];if(!b||i&&by[B[PR[i]]]!==b.parent){console.warn('隊員の骨が合いません',B[i]);return false;}b.matrixWorld.decompose(v,q,s);put(Q,R0+i,q);put(P3,R0+i,v);put(Q,RL+i,b.quaternion);put(P3,RL+i,b.position);put(Q,LO+i,b.quaternion);put(P3,LO+i,b.position);}
  cp(R0,0);setP(0,0,0,0);
  for(const nm of ['Idle_Loop','Walk_Loop','Jog_Fwd_Loop','Sprint_Loop','Jump_Loop','Roll']){const c=T.clips[nm];if(!c)return false;const n=Math.max(2,Math.round(c.duration*30)+1),qa=new Float32Array(n*N*4),pa=new Float32Array(n*3);
    for(let f=0;f<n;f++){for(let i=0;i<N;i++)for(let k=0;k<4;k++)qa[(f*N+i)*4+k]=Q[(RL+i)*4+k];for(let k=0;k<3;k++)pa[f*3+k]=P3[(RL+PE)*3+k];}
    for(const t of c.tracks){const m=/^(.+)\.(quaternion|position)$/.exec(t.name),i=m?B.indexOf(m[1]):-1;if(i<1||m[2]==='position'&&i!==PE)continue;const it=t.createInterpolant();
      for(let f=0;f<n;f++){const r=it.evaluate(Math.min(c.duration,f/(n-1)*c.duration));if(m[2]==='position')for(let k=0;k<3;k++)pa[f*3+k]=r[k];else{const o=(f*N+i)*4,p=o-N*4;let d=1;if(f){d=0;for(let k=0;k<4;k++)d+=r[k]*qa[p+k];}for(let k=0;k<4;k++)qa[o+k]=d<0?-r[k]:r[k];}}}
    let my=0;for(let f=0;f<n-1;f++)my+=pa[f*3+2];CP[nm]={n,d:c.duration,q:qa,p:pa,m:my/(n-1)};}
  const D=(a,b)=>{a=(R0+a)*3;b=(R0+b)*3;return Math.hypot(P3[a]-P3[b],P3[a+1]-P3[b+1],P3[a+2]-P3[b+2]);},E=(a,b,k)=>P3[(R0+a)*3+k]-P3[(R0+b)*3+k];L1=D(TL,KL);L2=D(KL,FL);A1L=D(UL,LL);A2L=D(LL,HL);
  // 脚と腕：骨の向きと、ひざ・ひじの曲がる向きから、骨の回し方を出すための元の値
  axes(A0,E(KL,TL,0),E(KL,TL,1),E(KL,TL,2),0,0,1);mli(A0,R0+TL,TH);axes(A0,E(FL,KL,0),E(FL,KL,1),E(FL,KL,2),0,0,1);mli(A0,R0+KL,CA);
  axes(A0,E(LL,UL,0),E(LL,UL,1),E(LL,UL,2),0,0,1);mli(A0,R0+UL,UAL);axes(A0,E(HL,LL,0),E(HL,LL,1),E(HL,LL,2),0,0,1);mli(A0,R0+LL,LAL);axes(A0,E(LR,UR,0),E(LR,UR,1),E(LR,UR,2),0,0,1);mli(A0,R0+UR,UAR);axes(A0,E(HR,LR,0),E(HR,LR,1),E(HR,LR,2),0,0,1);mli(A0,R0+LR,LAR);
  // 足：まっすぐ前に向けて地面に置いた形
  for(const [f,b,o,p,k] of [[FL,BL,LF,LB,0],[FR,BR,RF,RB,1]]){const y=Math.atan2(E(b,f,0),E(b,f,2));eul(A0,-y,0,0);mul(A0,R0+f,o);mul(A0,R0+b,p);FY0[k]=y;if(!k){rot(A0,-E(b,f,0),-E(b,f,1),-E(b,f,2));AB[0]=0;AB[1]=V[1];AB[2]=V[2];AB[3]=P3[(R0+b)*3+1];}}
  // 手：銃の座標での向き（引き金の手と、支える手）
  const w=n=>{by[n].matrixWorld.decompose(v,q,s);return v.clone();},hand=(h,sd,ps,f,p,o)=>{const H=w(h),fd=w('middle_01_'+sd).sub(H).normalize(),ac=w('index_01_'+sd).sub(w('pinky_01_'+sd)),pn=new V3().crossVectors(fd,ac).normalize().multiplyScalar(ps);axes(A0,fd.x,fd.y,fd.z,pn.x,pn.y,pn.z);axes(A1,f[0],f[1],f[2],p[0],p[1],p[2]);mlr(A1,A0,A2);mul(A2,R0+B.indexOf(h),o);};
  hand('hand_r','r',T.palm.r,[.45,-.35,.8],[1,0,0],CHR);hand('hand_l','l',T.palm.l,[-.9,0,.45],[0,1,0],CHL);mli(A0,R0+HL,HK);
  return ok=true;}
const FB=[];for(const s of ['l','r'])for(const f of ['index','middle','ring','pinky'])for(const k of [1,2,3])FB.push(f+'_0'+k+'_'+s);
const FBL=FB.slice(0,12),FO={},FF={};
const TBL=['thumb_01_l','thumb_02_l','thumb_03_l'],TO={},TF={};
function thumbs(sk,ps){const W=n=>sk.byName[n].getWorldPosition(new V3()),H=W('hand_l'),fd=W('middle_01_l').sub(H).normalize(),ac=W('index_01_l').sub(W('pinky_01_l')),pn=new V3().crossVectors(fd,ac).normalize().multiplyScalar(ps);ac.crossVectors(pn,fd).normalize();if(ac.dot(W('index_01_l').sub(W('pinky_01_l')))<0)ac.negate();
  const D=[[.80,.52,.10],[.62,.42,-.62],[.25,.10,-1]],pq=new THREE.Quaternion(),dq=new THREE.Quaternion();for(let i=0;i<3;i++){const b=sk.byName[TBL[i]];TO[TBL[i]]=b.quaternion.clone();const c=b.children.find(x=>x.isBone),e=c?c.getWorldPosition(new V3()).sub(b.getWorldPosition(new V3())).normalize():null,d=D[i],t=new V3().addScaledVector(fd,d[0]).addScaledVector(pn,d[1]).addScaledVector(ac,d[2]).normalize();
    if(e){dq.setFromUnitVectors(e,t);b.parent.getWorldQuaternion(pq);b.quaternion.premultiply(pq).premultiply(dq).premultiply(pq.invert());b.updateMatrixWorld(true);}TF[TBL[i]]=b.quaternion.clone();}for(const n of TBL)sk.byName[n].quaternion.copy(TO[n]);sk.byName.hand_l.updateMatrixWorld(true);}
function make(sk){const q={wu:1,oy:0,se:{y:NaN,o:0,v:0},cs:new Float64Array(N*4),cz:new Float64Array(N*4),hw:0,hu:0,hq:0,he:null,hvx:0,hvz:0,on:false,b:B.map(n=>sk.byName[n]),c1:'Idle_Loop',t1:Math.random()*2,c0:null,t0:0,w:1,ws:1,kn:0,ai:0,po:0,ro:0,tw:0,air:0,
  F:[{x:0,z:0,h:0,y:0,p:0,s:0,T:.24,fx:0,fz:0,fh:0,fy:0,fp:0},{x:0,z:0,h:0,y:0,p:0,s:0,T:.24,fx:0,fz:0,fh:0,fy:0,fp:0}],fi:false,yo:0,
  k:0,kv:0,r:0,rv:0,fx:0,fz:0,vx:0,vz:0,dk:0,dv:0,sh:-1,hp:-1,ft:0,lkT:1,lkY:0,lkP:0,ly:0,lp:0,ca:0,cb:0,px:0,pz:0,sd:Math.random(),rd:null,gu:-1,I:{wp:'ar',aim:0,kn:0,rl:-1,sh:0,hp:1,pit:0,run:0},T:0,lv:0,ln:0,ls:0,pvx:0,pvz:0,
  gT:0,gTw:0,gL:null,gLt:0,gLw:0,gLy:0,gLp:0,gW:0,ge:null,gN:null,gI:2+Math.random()*12,g1:0,g2:0,g3:0};return q;} // 身ぶりの値も、はじめに全部作っておく（あとから名前で足すと、q を読むのが全部おそくなる）
// 使い始め：骨を元の長さに戻し、指を銃を握る形にする。前からの動きへ戻すときは、元の計算が全部の骨を書き直せるようにする
function rest(sk){const T=SKIN.K.tpl();for(const b of T.G.bones){const o=sk.byName[b.name];if(!o)continue;o.position.copy(b.position);o.quaternion.copy(b.quaternion);o.scale.copy(b.scale);}sk.root.rotation.set(0,0,0);}
function enter(sk,q){sk.mixer.stopAllAction();rest(sk);if(!FG.ok){const K=SKIN.K,T=K.tpl();sk.root.parent.updateMatrixWorld(true);K.curl(sk.fingR,T.palm.r*T.curlS.r,1.75);for(const n of FBL)FO[n]=sk.byName[n].quaternion.clone();thumbs(sk,T.palm.l);K.curl(sk.fingL,T.palm.l*T.curlS.l,2.5);for(const n of FBL){FF[n]=sk.byName[n].quaternion.clone();sk.byName[n].quaternion.copy(FO[n]);}K.curl(sk.fingL,T.palm.l*T.curlS.l,1.0);for(const n of FB)FG[n]=sk.byName[n].quaternion.clone();FG.ok=true;}else for(const n of FB)sk.byName[n].quaternion.copy(FG[n]);
  q.on=true;q.fi=false;q.w=1;q.c0=null;q.gx=null;q.ge=null;q.g1=q.g2=q.g3=0;}
function leave(sk,q){q.on=false;q.gl=null;q.rd=null;q.gu=-1;rest(sk);sk.mixer.stopAllAction();sk.cur=null;sk.act=null;sk.pz=null;sk.gp.position.set(-.1,.54,.18);sk.gp.rotation.set(q.I.pit,0,0);}
function samp(C,t,w){let f=t/C.d*(C.n-1);f=f<0?0:f>C.n-1.001?C.n-1.001:f;const i=f|0,u=f-i,a=C.q,p=C.p;let o=(LO+1)*4,r=(i*N+1)*4,r2=r+N*4;
  for(let b=1;b<N;b++,o+=4,r+=4,r2+=4){let x=a[r]+(a[r2]-a[r])*u,y=a[r+1]+(a[r2+1]-a[r+1])*u,z=a[r+2]+(a[r2+2]-a[r+2])*u,k=a[r+3]+(a[r2+3]-a[r+3])*u;
    if(w<1){const s=(x*Q[o]+y*Q[o+1]+z*Q[o+2]+k*Q[o+3]<0?-1:1)*w,v=1-w;x=x*s+Q[o]*v;y=y*s+Q[o+1]*v;z=z*s+Q[o+2]*v;k=k*s+Q[o+3]*v;}const l=1/Math.sqrt(x*x+y*y+z*z+k*k);Q[o]=x*l;Q[o+1]=y*l;Q[o+2]=z*l;Q[o+3]=k*l;}
  const j=i*3,c=(LO+PE)*3,m=C===CP.Sprint_Loop?.35:C===CP.Jog_Fwd_Loop?.55:C===CP.Walk_Loop?.7:1,h=p[j+2]+(p[j+5]-p[j+2])*u,q=[p[j]+(p[j+3]-p[j])*u,p[j+1]+(p[j+4]-p[j+1])*u,C.m+(h-C.m)*m];for(let k=0;k<3;k++)P3[c+k]=w<1?mix(P3[c+k],q[k],w):q[k];}
// 2 本の骨を、行き先（t）と曲がる向き（pole）に合わせる。leg：脚（ひざは前に曲がる）／腕（ひじは後ろに曲がる）
function limb(u,l,h,tx,ty,tz,px,py,pz,a,b,ca,cb,s,w){const A=u*3,ax=P3[A],ay=P3[A+1],az=P3[A+2];let dx=tx-ax,dy=ty-ay,dz=tz-az,D=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6;dx/=D;dy/=D;dz/=D;D=cl(D,.14,a+b-.004);
  let k=px*dx+py*dy+pz*dz;px-=dx*k;py-=dy*k;pz-=dz*k;k=Math.sqrt(px*px+py*py+pz*pz);if(k<1e-5){px=0;py=0;pz=1;k=1;}px/=k;py/=k;pz/=k;
  const c=cl((a*a+D*D-b*b)/(2*a*D),-1,1),r=Math.sqrt(1-c*c)*a,ux=dx*a*c+px*r,uy=dy*a*c+py*r,uz=dz*a*c+pz*r,vx=dx*D-ux,vy=dy*D-uy,vz=dz*D-uz;
  axes(A0,ux,uy,uz,px*s,py*s,pz*s);mul(A0,ca,A1);if(w<1)nl(u,A1,w,u);else cp(A1,u);fkp(l);axes(A0,vx,vy,vz,px*s,py*s,pz*s);mul(A0,cb,A1);if(w<1)nl(l,A1,w,l);else cp(A1,l);fkp(h);}
// 腕：手の向きに合わせて、前腕も半分ねじる
function arm(u,l,h,tx,ty,tz,px,py,pz,ca,cb,hq){limb(u,l,h,tx,ty,tz,px,py,pz,A1L,A2L,ca,cb,-1,1);cp(hq,h);mlr(h,RL+h,A0);mli(l,A0,A1);const t=Math.atan2(Q[A1*4+1],Q[A1*4+3]);let a=wr(t*2)*.5;a=cl(a,-1.2,1.2);const s=A2*4;Q[s]=0;Q[s+1]=Math.sin(a/2);Q[s+2]=0;Q[s+3]=Math.cos(a/2);mul(l,A2,l);}
// ---- 銃の種類ごと：b 肩に当たる所、l 支える手（どちらも銃の座標）、k 反動（下がる長さ、はね上がる角度、戻る速さ）、t 肩にかつぐ筒
const GK={ar:{b:[0,-.01,-.2],l:[.048,-.037,.40],k:[.016,.018,30]},sg:{b:[0,-.02,-.26],l:[.044,-.05,.46],k:[.052,.12,15]},sr:{b:[0,-.02,-.215],l:[.046,-.042,.5],k:[.062,.14,12]},rl:{t:1,l:[.03,-.02,.34],k:[.05,.06,9]},gl:{b:[0,-.02,-.2],l:[.048,-.06,.42],k:[.045,.09,14]}};
GK.ml={t:1,l:[.03,-.02,.34],k:[.04,.05,9]};GK.ft={b:GK.ar.b,l:[.048,-.05,.42],k:[.002,.002,30]};GK.lg={b:GK.ar.b,l:[.048,-.05,.42],k:[.006,.005,30]};GK.hand={b:GK.ar.b,l:[.048,-.05,.2],k:[0,0,20]};
// ---- 隊員の銃の形：散弾銃、狙撃銃、ロケット砲（突撃銃は前からの物）。使う材質は、前からある 3 つだけ
const GF={},MZ={ar:[0,.02,.76],sg:[0,.028,.85],sr:[0,.022,1.18],rl:[0,.075,.68]};
function kit(k){if(GF[k])return GF[k];const M=troopMat('squad'),par=new THREE.Group(),A=M.gun,L=M.gunL,O=M.helm;
  const C=(w,h,d,b,m,x,y,z,rx)=>tMesh(cbxGeo(w,h,d,b),m,par,x,y,z,rx||0),Y=(r0,r1,len,m,x,y,z,sg)=>tMesh(new THREE.CylinderGeometry(r1,r0,len,sg||12),m,par,x,y,z,Math.PI/2),R=(a,b,r,m,sg)=>tRod(a,b,r,r,m,par,sg||8);
  C(.034,.1,.046,.01,A,0,-.085,.16,.3);C(.008,.006,.08,.002,A,0,-.06,.235);
  if(k==='sg'){C(.05,.076,.27,.012,A,0,-.002,.265);C(.024,.010,.2,.003,L,0,.041,.27);Y(.0135,.0135,.46,A,0,.026,.6);Y(.0145,.0145,.35,A,0,-.013,.56);Y(.017,.015,.026,L,0,-.013,.745);C(.03,.062,.02,.004,A,0,.007,.71);C(.007,.02,.012,.002,A,0,.049,.81);
    C(.05,.05,.19,.012,L,0,-.015,.47);for(let i=0;i<5;i++)C(.054,.03,.01,.002,A,0,-.016,.40+i*.034);for(let i=0;i<5;i++)C(.014,.05,.017,.005,L,.031,.0,.185+i*.024);
    R([0,.008,.14],[0,.004,-.05],.016,A);C(.04,.085,.17,.014,A,0,-.018,-.13);C(.044,.12,.025,.007,L,0,-.022,-.228);}
  else if(k==='sr'){C(.048,.068,.36,.012,A,0,0,.3);C(.05,.052,.34,.012,L,0,0,.64);for(let i=0;i<5;i++)C(.053,.014,.036,.003,A,0,.006,.53+i*.055);tRod([0,.022,.5],[0,.022,1.1],.013,.0105,A,par,10);C(.034,.03,.078,.005,A,0,.022,1.135);C(.038,.012,.014,.002,L,0,.022,1.12);C(.038,.012,.014,.002,L,0,.022,1.15);
    C(.03,.075,.085,.006,A,0,-.065,.335);R([-.02,.012,.235],[-.062,-.012,.23],.005,A,6);C(.017,.017,.017,.006,L,-.066,-.015,.23);
    C(.034,.05,.24,.01,A,0,-.004,.0);C(.04,.12,.06,.01,A,0,-.03,-.155);C(.028,.024,.14,.006,A,0,-.078,-.08);C(.034,.022,.15,.008,L,0,.04,-.03);C(.044,.13,.025,.007,L,0,-.026,-.196);
    Y(.0165,.0165,.22,A,0,.096,.28);Y(.018,.03,.06,A,0,.096,.41,14);Y(.03,.03,.08,A,0,.096,.48,14);Y(.024,.018,.05,A,0,.096,.155,14);Y(.025,.025,.03,L,0,.096,.12,14);C(.02,.024,.02,.004,L,0,.122,.285);C(.024,.018,.018,.004,L,-.026,.096,.285);for(const z of [.215,.35])C(.014,.056,.022,.004,A,0,.062,z);
    for(const x of [1,-1])R([x*.026,-.03,.76],[x*.036,-.044,.99],.0055,L,6);}
  else{Y(.055,.055,.98,O,0,.075,.12,16);Y(.055,.064,.05,A,0,.075,.63,16);Y(.082,.055,.12,A,0,.075,-.43,16);for(const z of [-.24,.26,.5])Y(.0585,.0585,.028,A,0,.075,z,16);C(.066,.034,.14,.012,L,0,.012,-.12);
    C(.04,.05,.13,.008,A,0,-.01,.2);C(.034,.09,.036,.01,A,0,-.026,.36,.1);C(.03,.022,.06,.004,A,.062,.098,.17);Y(.019,.019,.15,A,.098,.125,.16);Y(.019,.026,.03,A,.098,.125,.25);Y(.022,.022,.025,L,.098,.125,.078);C(.01,.045,.022,.003,A,0,.15,.5);C(.018,.02,.09,.004,L,0,.138,-.02);}
  const by=new Map();for(const m of par.children){m.updateMatrix();const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry;g.applyMatrix4(m.matrix);if(!by.has(m.material))by.set(m.material,[]);by.get(m.material).push(g);}
  return GF[k]=[...by].map(([m,l])=>{let n=0;for(const g of l)n+=g.attributes.position.count;const p=new Float32Array(n*3),q=new Float32Array(n*3);let o=0;for(const g of l){p.set(g.attributes.position.array,o);q.set(g.attributes.normal.array,o);o+=g.attributes.position.array.length;g.dispose();}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.computeBoundingSphere();return [g,m];});}
// 持っている銃の形を、種類に合わせる（n は隊員）
function fit(n,wp){const T=n.m.T,k=wp==='sg'||wp==='sr'||wp==='rl'?wp:'ar';if((n.m.gk||'ar')===k||!T.gun)return;const old=T.gun.children.slice();if(!n.m.g0)n.m.g0=old;n.m.gk=k;for(const o of old)T.gun.remove(o);
  if(k==='ar'){T.gun.add(...n.m.g0);return;}for(const [g,m] of kit(k)){const o=new THREE.Mesh(g,m);o.castShadow=!!old[0]&&old[0].castShadow;o.matrixAutoUpdate=false;T.gun.add(o);}if(VR.on&&n.m.root.userData.vrOK){T.gun.userData.vrBk=false;vrBake(T.gun);}}
const muz=n=>{const m=MZ[n.m.gk]||MZ.ar;return new V3(m[0],m[1],m[2]);};
// 弾の入れかえ：左手が通る所。[進み, 0 銃の座標／1 胸の座標（立った形での場所）, x, y, z]
const RM=[[.0,0,0,0,0],[.09,0,0,0,0],[.20,0,.03,-.17,.31],[.27,0,.03,-.20,.31],[.40,1,.13,1.03,.16],[.49,1,.12,1.05,.17],[.62,0,.03,-.26,.30],[.70,0,.03,-.16,.31],[.79,0,.055,.05,.22],[.85,0,.055,.05,.17],[.95,0,0,0,0],[1.01,0,0,0,0]];
const RS=[[.0,0,0,0,0],[.08,0,0,0,0],[.18,1,.13,1.02,.15],[.29,0,.02,-.07,.27],[.35,0,.02,-.04,.33],[.46,1,.13,1.02,.15],[.57,0,.02,-.07,.27],[.63,0,.02,-.04,.33],[.74,1,.13,1.02,.15],[.84,0,.02,-.07,.27],[.90,0,.02,-.04,.33],[.98,0,0,0,0],[1.01,0,0,0,0]];
const RR=[[.0,0,0,0,0],[.10,0,0,0,0],[.30,1,.17,1.16,-.16],[.42,1,.17,1.20,-.15],[.62,0,.10,.10,.66],[.74,0,.05,.12,.46],[.92,0,0,0,0],[1.01,0,0,0,0]];
const RP_=(g,p,o)=>{let i=1;while(i<g.length-1&&p>g[i][0])i++;const a=g[i-1],b=g[i],u=ez(sat((p-a[0])/(b[0]-a[0])));return[a,b,u];};
const step=(a,b,x)=>ez(sat((x-a)/(b-a)));
// つりあいへ戻るばね（1 コマが長くても暴れない）
const spr=(q,a,b,w,dt)=>{const e=Math.exp(-w*dt),j=(q[b]+w*q[a])*dt;q[b]=(q[b]-w*j)*e;q[a]=(q[a]+j)*e;};
// 足を置く所（体の座標で、つま先の付け根の x、z、足の向き、かかとの上がり）：構え、ふだん、ひざ立ち
const FT=[[[.14,.27,.06,0],[-.17,-.11,-.62,.10]],[[.125,.13,.14,0],[-.135,.02,-.36,0]],[[.15,.37,.05,0],[-.165,-.37,-.22,1.05]]],DF_=[[0,0,0,0],[0,0,0,0]];
// 足が地面に付いた：近い人だけ鳴らす
function ftS(q,x,y,z,g){if(q.air>0||q.gu>=0||q.hw>0)return;const c=camera.position,d=(x-c.x)**2+(z-c.z)**2;if(q.I.me||d<330)evFoot(x,y,z,g,q.I.me?1:0);}
function feet(q,O,ps,dt,on,kt){const S=O.scale.x,c=Math.cos(ps),s=Math.sin(ps),x0=O.position.x,z0=O.position.z,F=q.F;
  if(!on||!q.fi){const keep=q.fi&&q.ws>.02; // 歩いている間は、クリップの足の場所をおぼえるだけ。歩き出しは、置いてあった足を残したまま重みで移す（急に飛ばない）
    for(let k=0;k<2;k++){const f=k?FR:FL,b=k?BR:BL,X=P3[b*3],Z=P3[b*3+2],G_=F[k];const gx=x0+S*(X*c+Z*s),gz=z0+S*(Z*c-X*s),h=P3[b*3+1]-AB[3];if(h>.10)G_.up=1;else if(G_.up&&h<.066&&h>G_.lh-dt*.5){G_.up=0;ftS(q,gx,O.position.y,gz,.55+.45*Math.min(1,q.sp/7));}G_.lh=h;if(keep)continue;G_.x=gx;G_.z=gz;G_.h=Math.max(0,h);G_.y=ps+Math.atan2(X-P3[f*3],Z-P3[f*3+2]);G_.p=0;G_.s=0;}q.fi=true;if(!on)return;}
  const A=FT[kt?2:q.ai>.35?0:1];let e=[0,0];
  for(let k=0;k<2;k++){const d=A[k],G_=F[k],X=d[0]+q.px*.8,Z=d[1]+q.pz*.8,D=DF_[k];D[0]=x0+S*(X*c+Z*s);D[1]=z0+S*(Z*c-X*s);D[2]=ps+d[2];D[3]=d[3];const l=Math.hypot(D[0]-G_.x,D[1]-G_.z);
    if(l>3){G_.x=D[0];G_.z=D[1];G_.y=D[2];G_.p=D[3];G_.h=0;G_.s=0;}else e[k]=l/.14+Math.abs(wr(D[2]-G_.y))/.5+(G_.h>.02?3:0)+Math.abs(G_.p-D[3])/.4;}
  for(let k=0;k<2;k++){const G_=F[k],D=DF_[k],o=F[1-k];
    if(G_.s<=0&&e[k]>1&&(o.s<=0?e[k]>=e[1-k]||e[1-k]<1:o.s>.55&&e[k]>1.8||e[k]>8)){G_.s=1e-4;G_.fx=G_.x;G_.fz=G_.z;G_.fh=G_.h;G_.fy=G_.y;G_.fp=G_.p;G_.tx=D[0];G_.tz=D[1];G_.ty=D[2];G_.tp=D[3];{const l=Math.hypot(D[0]-G_.x,D[1]-G_.z);G_.T=l>1?.16:.19+.13*l;}}
    if(G_.s>0){G_.s+=dt/G_.T;const j=1-Math.exp(-dt*14);G_.tx+=(D[0]-G_.tx)*j;G_.tz+=(D[1]-G_.tz)*j;G_.ty+=wr(D[2]-G_.ty)*j;G_.tp+=(D[3]-G_.tp)*j;const u=Math.min(1,G_.s),t=ez(u),b=Math.sin(Math.PI*u),l=Math.min(1,Math.hypot(G_.tx-G_.fx,G_.tz-G_.fz)*2);G_.x=mix(G_.fx,G_.tx,t);G_.z=mix(G_.fz,G_.tz,t);G_.h=mix(G_.fh,0,t)+b*(.045+.06*l);G_.y=G_.fy+wr(G_.ty-G_.fy)*t;G_.p=mix(G_.fp,G_.tp,t)+Math.sin(Math.PI*2*u)*.22;if(u>=1){G_.s=0;G_.h=0;G_.p=G_.tp;G_.up=0;ftS(q,G_.x,O.position.y,G_.z,.5);}}}}
const pole=(x,y,z,ro)=>{if(ro>0){rot(A5,x,y,z);x=mix(x,V[0],ro);y=mix(y,V[1],ro);z=mix(z,V[2],ro);}V[0]=x;V[1]=y;V[2]=z;}; // ひじの向き。転がる間は、胸といっしょに回す
// くわえられているとき：腰をアリのあごの場所に合わせる。体と脚は、振られる勢いで遅れてゆれる
const HB={f:-1,l:[]},_hb=new V3();
function jaws(O,q){const T=q.I.T;if(T){const e=T.heldBy;if(!e||e.dead||e.hidden||e.type!=='ant'||!EN.ok||!e.A){q.he=null;return false;}bugPoint(e,0,.45,3.5,_hb,1);if(q.he!==e){q.he=e;q.hb=0;q.h0=[q.wx||O.position.x,q.wy||O.position.y+1,q.wz||O.position.z];}return true;}
  if(HB.f!==EN.f){HB.f=EN.f;HB.l.length=0;for(const e of enemies)if(e.type==='ant'&&!e.dead&&!e.hidden&&e.A&&e.A.c===3)HB.l.push(e);}
  const ok=e=>{bugPoint(e,0,.45,3.5,_hb,1);const x=_hb.x-O.position.x,z=_hb.z-O.position.z;return x*x+z*z<4.4&&Math.abs(_hb.y-O.position.y)<4;};
  if(q.he&&HB.l.includes(q.he)&&ok(q.he))return true;for(const e of HB.l)if(ok(e)){q.he=e;q.hb=0;q.h0=[q.wx||O.position.x,q.wy||O.position.y+1,q.wz||O.position.z];return true;}q.he=null;return false;}
function held(q,O,ps,dt,on){if(on){const x=_hb.x,y=_hb.y,z=_hb.z,S=O.scale.x;if(!(q.hu>0)||!q.hm){q.hm=[x,y,z];q.hvx=q.hvz=0;}const m=q.hm,k=1-Math.exp(-dt*16),c=Math.cos(ps),s=Math.sin(ps),vx=(x-m[0])/dt,vz=(z-m[2])/dt;if(dt>.001){q.hvx+=(cl(vx*c-vz*s,-14,14)-q.hvx)*k;q.hvz+=(cl(vx*s+vz*c,-14,14)-q.hvz)*k;}m[0]=x;m[1]=y;m[2]=z;
    const b=ez(q.hb=Math.min(1,q.hb+dt/.24)),dx=(mix(q.h0[0],x,b)-O.position.x)/S,dz=(mix(q.h0[2],z,b)-O.position.z)/S;q.hx=dx*c-dz*s;q.hy=(mix(q.h0[1],y,b)-O.position.y)/S;q.hz=dx*s+dz*c;}else{const k=Math.exp(-dt*10);q.hvx*=k;q.hvz*=k;}
  q.hu=sat(q.hu+(on?dt/.24:-dt/.32));q.hw=ez(q.hu);q.hq=on?1:Math.max(0,q.hq-dt/.45);} // hw：脚と体のゆれの重み、hq：腰の場所の重み
// ---- 身ぶり：声を出すのに合わせて、左手で合図をし、話す相手や敵へ顔を向ける（右手は銃を持ったまま）。見た目だけで、撃つ数も場所も変えない
// 手の形：[左, 上, 前（左の肩から。基準が 1 なら頭、2 なら胸、3 なら銃）, 指の向き 3, 手のひらの向き 3, ひじの向き 3, 人さし指, ほかの指（1 のばす、0 銃を持つ形、-1 にぎる）, 基準]
const GP={stop:[.20,.25,.12,.05,1,.05,0,0,1,1,-.5,-.2,-1,-1],flat:[.09,.30,.10,.05,1,.12,-1,0,.1,1,-.6,-.2,1,1],chop:[0,.05,.49,0,.1,1,-1,-.1,0,.6,-1,0,1,1],
  come0:[.12,.0,.45,0,.2,1,0,1,-.2,.6,-1,0,1,1],come1:[.12,.10,.27,0,1,-.1,0,.1,-1,.8,-1,0,.6,.5],thumb:[.12,.05,.40,0,.15,1,-.85,.53,0,.6,-1,0,-1,-1],
  pump0:[.05,-.10,.27,-.1,1,.25,-.2,0,-1,.8,-1,0,-1,-1],pump1:[.12,.25,.17,0,1,.1,-.2,0,-1,1,-.6,0,-1,-1],low0:[.16,.10,.40,-.1,.1,1,0,-1,.1,.9,-.6,0,1,1],low1:[.16,-.09,.40,-.1,-.12,1,0,-1,-.12,.9,-.6,0,1,1],
  circ:[.03,.47,.05,0,1,.05,-1,0,0,1,-.4,-.1,1,-1],see:[-.10,-.08,.31,-.6,.45,.45,0,.4,-1,.7,-1,0,.9,.8],away0:[.02,-.06,.28,-.4,.4,.8,0,.6,-1,.8,-1,0,.6,.5],away:[.30,.03,.30,.6,.1,.8,-.1,1,0,.5,-1,-.1,.9,.7],
  ear:[.155,-.03,.02,-.22,1,-.12,-1,-.1,-.05,.8,-1,.1,.8,.6,1],helm:[.165,.12,.05,-.42,.9,-.12,-.9,-.35,-.25,1,-.8,.1,.8,.7,1],pat0:[.13,1.16,.26,-.8,-.35,-.2,-.1,-.1,-1,1,-.6,-.1,.8,.8,2],pat1:[.12,1.14,.20,-.8,-.35,-.15,-.1,-.1,-1,1,-.6,-.1,.8,.8,2],
  belly:[.06,1.02,.21,-1,-.15,.1,0,0,-1,1,-.5,-.1,.8,.8,2],tap0:[.03,-.27,.30,0,0,0,0,0,0,.45,-1,0,.7,.7,3],tap1:[.03,-.17,.31,0,0,0,0,0,0,.45,-1,0,.7,.7,3],shake0:[.17,-.25,.20,.2,-.9,.4,-1,0,0,.7,-.6,-.3,1,1],shake1:[.20,-.27,.18,.35,-.85,.3,-1,.2,.2,.7,-.6,-.3,.3,.2]};
// 動きの並び：[秒, 形]…。はじめと終わりは銃を支える所
const GQS={pt:[[.27,'pt'],[1.25,'pt']],stop:[[.30,'stop'],[1.5,'stop']],go:[[.27,'flat'],[.44,'flat'],[.62,'chop'],[1.05,'chop']],here:[[.30,'come0'],[.52,'come1'],[.76,'come0'],[.98,'come1'],[1.12,'come1']],ok:[[.30,'thumb'],[1.25,'thumb']],
  pump:[[.24,'pump0'],[.40,'pump1'],[.57,'pump0'],[.73,'pump1'],[1.0,'pump1']],low:[[.30,'low0'],[.52,'low1'],[.72,'low0'],[.94,'low1'],[1.15,'low1']],circ:[[.34,'circ'],[1.55,'circ']],see:[[.50,'see'],[2.3,'see']],away:[[.22,'away0'],[.46,'away'],[1.0,'away']],
  ear:[[.40,'ear'],[2.6,'ear']],helm:[[.42,'helm'],[1.15,'helm']],pat:[[.36,'pat0'],[.46,'pat1'],[.60,'pat0'],[.70,'pat1'],[.95,'pat1']],belly:[[.45,'belly'],[2.0,'belly']],tap:[[.30,'tap0'],[.42,'tap1'],[.58,'tap0'],[.70,'tap1']],shake:[[.30,'shake0'],[.45,'shake1'],[.60,'shake0'],[.75,'shake1'],[.90,'shake0']]};
// 台詞ごとの身ぶり（LINES の並びのまま。-＝なし、ptl/ptr＝左右を指す）
const GM={start:{S:'go low circ go',M:'pump - tap here',A:'pt',R:'pt'},spot:{S:'pt pt pt ptl pt',M:'pt pt pt pt',A:'pt pt pt pt',R:'pt pt - pt'},hold:{S:'stop low -',M:'- pt',R:'low pt'},engage:{S:'go go - - ptl pt low go',M:'- - here',R:'low ptr - - - ptl low'},kill:{M:'pump - pump'},multi:{S:'ok ok pump',M:'away away ok',R:'ok'},reload:{M:'ok'},
  clear:{S:'low tap circ ear',M:'away pump belly pump',A:'- pat see pump',R:'- - low'},final:{S:'pump go',M:'pump go'},mclear:{S:'ok ok',M:'pump pump',A:'pump',R:'ok'},phurt:{S:'- here'},despair:{S:'stop stop',M:'away away',R:'- low'},hq:{S:'ear ear',M:'away ear',A:'ear',R:'ear'},reinf:{S:'here here',M:'here',A:'here'},
  idle:{M:'- belly',A:'- - see'},cave:{S:'helm'},revive:{S:'here',M:'ok',A:'ok'},pickup:{M:'ok',A:'ok'},retreat:{S:'here here'}},GMP={ant:'ant',biter:'ant',acid:'acid',spider:'spider',wasp:'wasp',beetle:'beetle',queen:'queen',pbitten:'ant',pwebbed:'spider',spot:'',hold:'',engage:''};
const GTX=[[/震え|すみません/,'see'],[/へいへい|損だろ|違いねえ/,'away'],[/気を抜くな|警戒/,'circ'],[/パン|腹|飯/,'belly'],[/景色|空/,'sky']];let _sp=null;
// 作戦 26 の話の台詞（M26L の 組_行）：身ぶりと、見る先（n 山の主、e いちばん近い虫、P 自分）。27 番から先は、作戦ごとの gm（part_m27.js など）
const GMN={'1_1':'low e','1_2':'pt e','2_1':'- P','3_0':'pt n','3_2':'pt n','4_2':'go','6_0':'- n','12_0':'pt n','12_1':'- n'},GMW=[.3,.25,.95,.1,.45],_np={pos:new V3(),s:.1};
function nuAt(){const o=M26.o;if(o&&M26.ld===2){const h=o.R.p[o.R.ix.head],a=Math.sin(o.yaw),c=Math.cos(o.yaw);_np.pos.set(o.pos.x+h.x*c+h.z*a,h.y,o.pos.z-h.x*a+h.z*c);if(M26.ph<3&&h.y<62){const u=h.y<0?0:h.y/62;_np.pos.set(mix(o.pos.x,_np.pos.x,u),62,mix(o.pos.z,_np.pos.z,u));}}else _np.pos.set(M26C.S[0],62,M26C.S[1]);return _np;} // 眠っている間は頭が低いので、山の上（鳥居と鉄塔）を見る
const sqOf=n=>{const T=n&&n.m&&n.m.T;return T&&T.sk&&T.sk.sq||null;},gesOk=n=>{const q=n&&n.alive&&!(n.downT>0)&&!n.heldBy&&sqOf(n);return q&&q.on&&!q.rd&&q.gu<0&&!(q.hw>0)?q:null;};
function gesOn(n,k,T,o){const q=gesOk(n);if(!q||q.ge||n.rlT>0)return false;const s=GQS[k];if(!s)return false;const e=s[s.length-1][0],x=T?Math.max(0,T-e-.3):0;q.ge={s,k,t:0,x,e:e+x,o:o||null,a:0};return true;}
function look(q,o,t){q.gL=o;q.gLt=t;}
function tale(n,q,m,T){const c=/^cm_(\d+)_(\d+_\d+)$/.exec(m.key||''),L=c&&(c[1]==='25'?GMN:SK.D&&SK.D.gm),[g,w]=(L&&L[c[2]]||'- P').split(' ');let o=w==='P'?P:w==='n'?nuAt():w==='g'&&SK.D&&SK.D.eye?SK.D.eye(n):null;if(w==='e'){let bd=2e4;for(const e of enemies){if(e.dead||e.hidden)continue;const d=(e.pos.x-n.pos.x)**2+(e.pos.z-n.pos.z)**2;if(d<bd){bd=d;o=e;}}}
  if(o&&(g==='pt'||!q.I.aim))look(q,o,T);if(g==='-'||g==='pt'&&(!o||q.sp>1&&Math.abs(wr(Math.atan2(o.pos.x-n.pos.x,o.pos.z-n.pos.z)-n.yaw))>2))return;gesOn(n,g,g==='pt'?Math.min(T,2.6):0,o);}
// 声が出る瞬間に呼ぶ（無線の列から 1 つ取り出したとき。参加した人の画面でも同じ）
function say(m){if(!ok||G.state!=='playing')return;const by=nm=>{for(const n of npcs)if(n.alive&&n.name===nm)return n;return null;},T=Math.min(5,Math.max(1.4,m.t.length*.13+.3));
  if(m.hq&&!(m.story&&by(m.sp))){let b=null,bd=700;for(const n of npcs){const q=gesOk(n);if(!q||q.ge||q.I.aim||Math.random()<.3)continue;const d=(n.pos.x-P.pos.x)**2+(n.pos.z-P.pos.z)**2;if(d<bd){bd=d;b=n;}}if(b)gesOn(b,'ear',Math.min(4,T));_sp=null;return;}
  const n=by(m.sp),q=gesOk(n),a=/^q_(t?)([a-zA-Z]+)_([SMAR])_(\d+)/.exec(m.key||'');if(!q){_sp=null;return;}q.gT=T;if(!a){_sp=null;tale(n,q,m,T);return;}
  if(a[1]||a[2]==='idleR'){const nx=radioQ[0]&&/^q_t/.test(radioQ[0].key)?radioQ[0].sp:null,o=by(_sp&&_sp!==m.sp?_sp:nx||'');if(o&&!q.I.aim){look(q,o,T+1.6);const r=gesOk(o);if(r&&!r.I.aim)look(r,n,T+1.8);}const x=GTX.find(x=>x[0].test(m.t));if(x)x[1]==='sky'?look(q,{x:n.pos.x+Math.sin(n.yaw)*9,y:n.pos.y+7,z:n.pos.z+Math.cos(n.yaw)*9},T):gesOn(n,x[1]);_sp=m.sp;return;}
  _sp=m.sp;const k=a[2],ty=GMP[k];let g=((GM[k]&&GM[k][a[3]]||'').split(' ')[+a[4]])||(ty&&k!=='spot'?'pt':'-'),o=null;
  if(ty!==undefined){let bd=2e4;for(const e of enemies){if(e.dead||e.hidden||ty&&e.type!==ty)continue;let d=(e.pos.x-n.pos.x)**2+(e.pos.z-n.pos.z)**2;if(k==='pbitten'&&!e.grab&&!(e.A&&e.A.c===3))d+=1e4;if(d<bd){bd=d;o=e;}}if(o&&(g==='pt'||!q.I.aim))look(q,o,1.7);else if(!o&&g==='pt')g='-';}
  else if(k==='down'){const f=npcs.find(x=>!x.alive&&m.t.includes(x.name));if(f)look(q,f,2.2);}
  else if(!q.I.aim)look(q,k==='idle'&&m.t.includes('空が')?{x:n.pos.x+Math.sin(n.yaw)*9,y:n.pos.y+7,z:n.pos.z+Math.cos(n.yaw)*9}:P,T+.3);
  if(g!=='-'){const w=g;if(g==='ptl'||g==='ptr'){if(gesOn(n,'pt'))q.ge.a=w==='ptl'?1.15:-.95;}else gesOn(n,g,g==='ear'?T:0,o);}}
// 敵がいないときの体の向き：めいめい別の方を見張る（前は、全員が隊長のカメラといっしょに回っていた）。話す相手が横や後ろにいるときは、そちらへ向き直る
const FO_={'佐伯':.3,'マルコ':1.0,'東':-.85,'リン':2.7};
function face(n,dt){if(G.song)return P.yaw;const q=sqOf(n);if(n.fo===undefined){n.fo=FO_[n.name]!==undefined?FO_[n.name]:(Math.random()-.5)*4;n.fy=P.yaw+n.fo;n.ft=0;n.fw=5+Math.random()*9;}
  const L=q&&q.gL&&q.gLt>.25?q.gL:null;if(L){const p=L.pos||L,a=Math.atan2(p.x-n.pos.x,p.z-n.pos.z),d=wr(a-n.yaw);if(Math.abs(d)>1.05||n.fl){n.fl=1;return a-(n.fs||(n.fs=d>0?.45:-.45));}return n.yaw;}if(n.fl){n.fl=0;n.fy=n.yaw;n.ft=-2.5;n.fw=3+Math.random()*4;}n.fs=0;
  const w=P.yaw+n.fo;n.ft=Math.abs(wr(w-n.fy))>.9?n.ft+dt:0;if(n.ft>.8||(n.fw-=dt)<0){n.ft=0;n.fw=6+Math.random()*10;n.fy=w+(Math.random()-.5)*.7;}return n.fy;}
// 毎コマ：顔を向ける先、話すときの頭の動き、ひまなときのしぐさ
function gesUp(q,O,ps,dt,busy){if(q.gT>0)q.gT-=dt;const tk=q.gT>0&&!busy?1:0;if(tk||q.gTw>.002)q.gTw+=(tk-q.gTw)*(1-Math.exp(-dt*6));else q.gTw=0;
  if(q.gL&&(q.gLt-=dt)>0&&!busy){if(q.gL===_np)nuAt();const p=q.gL.pos||q.gL,s=q.gL.s,x=p.x-O.position.x,z=p.z-O.position.z,y=p.y+(q.gL.pos?s?s*.9:q.gL.alive===false?.3:1.55:0)-O.position.y-1.6,a=wr(Math.atan2(x,z)-ps),f=q.gLw>.02?1-Math.exp(-dt*9):1;q.gLy+=(a-q.gLy)*f;q.gLp+=(-Math.atan2(y,Math.sqrt(x*x+z*z)||1)-q.gLp)*f;q.gLw+=((Math.abs(a)>2.4?0:1)-q.gLw)*(1-Math.exp(-dt*6));}
  else{if(q.gLt<=0)q.gL=null;if(q.gLw>.004)q.gLw*=Math.exp(-dt*4.5);else q.gLw=0;}
  const g=q.ge;if(g){g.t+=dt;if(busy||q.I.rl>=0)g.c=1;q.gW+=((g.c||g.t>g.e?0:1)-q.gW)*(1-Math.exp(-dt*9));}else{if(q.gW>.002)q.gW*=Math.exp(-dt*9);else q.gW=0;
    if(q.I.T&&q.I.T!==P&&q.I.T.alive||NET.guest&&!q.I.me){if(q.I.aim||busy||q.sp>.6)q.gI=3+Math.random()*9;else if((q.gI-=dt)<=0){q.gI=8+Math.random()*14;q.gN=['shake','tap','helm','ear','pat','shake'][Math.random()*6|0];}}}}
const _ga=new Float64Array(9),_gb=new Float64Array(9),_gp=new Float64Array(15);
// 形 k の手の場所を o に、向きを Q の i 番に入れる（x、y、z と A4 は、銃を支える所）
function gesP(k,q,g,ps,o,i,x,y,z){if(!k){o[0]=x;o[1]=y;o[2]=z;o[3]=.45;o[4]=-1;o[5]=o[6]=o[7]=0;o[8]=0;cp(A4,i);return;}let G_=GP[k];
  if(k==='pt'){let a=g.a,p=.03;if(g.o&&!g.a){const e=g.o.pos,dx=e.x-q.wx,dz=e.z-q.wz;a=wr(Math.atan2(dx,dz)-ps);p=Math.atan2(e.y+(g.o.s||1)*.6-q.wy-.55,Math.hypot(dx,dz));if(g.y===undefined){g.y=a;g.p=p;}a=g.y+=wr(a-g.y)*.2;p=g.p+=(p-g.p)*.2;}a=cl(a,-.95,1.9);p=cl(p+.13,-.4,1.1);const c=Math.cos(p),s=Math.sin(a),C=Math.cos(a),L=(A1L+A2L)*.95;G_=_gp;G_[0]=s*c*L;G_[1]=Math.sin(p)*L;G_[2]=C*c*L;G_[3]=s*c;G_[4]=Math.sin(p);G_[5]=C*c;G_[6]=-.8*C;G_[7]=-.6;G_[8]=.8*s;G_[9]=.6;G_[10]=-1;G_[11]=-.1;G_[12]=1;G_[13]=-1;G_[14]=0;}
  const f=G_[14]|0;for(let j=0;j<5;j++)o[3+j]=G_[9+j];o[8]=k==='thumb'?0:Math.max(0,-G_[13]);
  if(f===3){rot(GQ,G_[0],G_[1],G_[2]);const b=GQ*3;o[0]=P3[b]+V[0];o[1]=P3[b+1]+V[1];o[2]=P3[b+2]+V[2];cp(A4,i);return;}
  axes(i,G_[3],G_[4],G_[5],G_[6],G_[7],G_[8]);if(!f){const b=UL*3;o[0]=P3[b]+G_[0];o[1]=P3[b+1]+G_[1];o[2]=P3[b+2]+G_[2];}
  else{const b=(f===1?HE:S3),r=(R0+b)*3;mlr(b,R0+b,A3);if(f===1)rot(A3,G_[0],G_[1],G_[2]);else rot(A3,G_[0]-P3[r],G_[1]-P3[r+1],G_[2]-P3[r+2]);o[0]=P3[b*3]+V[0];o[1]=P3[b*3+1]+V[1];o[2]=P3[b*3+2]+V[2];mul(A3,i,i);}mul(i,HK,i);}
function gesArm(sk,q,ps,x,y,z){const g=q.ge,s=g.s;let t=g.t;if(g.x){const h=s[s.length-2][0];if(t>h)t=h+Math.max(0,t-h-g.x);} // x：止めておく時間をのばす
  if(g.c){g.cw=(g.cw||0)+.12;}const E=s[s.length-1][0],B=.34;if(t>=E+B||g.cw>=1){gesEnd(sk,q);arm(UL,LL,HL,x,y,z,.45,-1,0,UAL,LAL,A4);return;}
  let i=0;while(i<s.length&&t>=s[i][0])i++;const k0=i?s[i-1][1]:'',k1=i<s.length?s[i][1]:'',t0=i?s[i-1][0]:0,t1=i<s.length?s[i][0]:E+B,u=ez(sat((t-t0)/(t1-t0)));gesP(k0,q,g,ps,_ga,F0,x,y,z);if(k1===k0){_gb.set(_ga);cp(F0,F1);}else gesP(k1,q,g,ps,_gb,F1,x,y,z);
  const w=Math.sin(Math.PI*u)*(!k0||!k1?1:0),T=q.T,j=g.k==='see'?.006*Math.sin(T*47)+.004*Math.sin(T*61):.004*Math.sin(T*5.3);let X=mix(_ga[0],_gb[0],u)+w*.05,Y=mix(_ga[1],_gb[1],u)+j,Z=mix(_ga[2],_gb[2],u)+w*.05;if(g.k==='circ'){const h=sat((t-.3)*4)*sat((E+.1-t)*4);X+=.075*h*Math.cos(T*8);Z+=.075*h*Math.sin(T*8);}if(g.k==='belly'){X+=.02*Math.cos(T*6);Y+=.02*Math.sin(T*6);}
  nl(F0,F1,u,A4);let c=g.cw?1-ez(sat(g.cw)):1;if(c<1){mul(GQ,CHL,F0);nl(F0,A4,c,A4);X=mix(x,X,c);Y=mix(y,Y,c);Z=mix(z,Z,c);}arm(UL,LL,HL,X,Y,Z,mix(_ga[3],_gb[3],u),mix(_ga[4],_gb[4],u),mix(_ga[5],_gb[5],u),UAL,LAL,A4);fing(sk,q,mix(_ga[6],_gb[6],u)*c,mix(_ga[7],_gb[7],u)*c,mix(_ga[8],_gb[8],u)*c);}
// 左手の指：a 人さし指、b ほかの指、c 親指を折る
const nq=(o,A,B,u)=>{const d=A._x*B._x+A._y*B._y+A._z*B._z+A._w*B._w<0?-u:u,x=A._x*(1-u)+B._x*d,y=A._y*(1-u)+B._y*d,z=A._z*(1-u)+B._z*d,w=A._w*(1-u)+B._w*d,l=1/Math.sqrt(x*x+y*y+z*z+w*w);o._x=x*l;o._y=y*l;o._z=z*l;o._w=w*l;};
function fing(sk,q,a,b,c){if(Math.abs(a-(q.g1||0))+Math.abs(b-(q.g2||0))+Math.abs(c-(q.g3||0))<.004&&(a||b||c))return;q.g1=a;q.g2=b;q.g3=c;for(let i=0;i<12;i++){const n=FBL[i],w=i<3?a:b;nq(sk.byName[n].quaternion,FG[n],w>0?FO[n]:FF[n],Math.abs(w));}for(const n of TBL)nq(sk.byName[n].quaternion,TO[n],TF[n],c);}
function gesEnd(sk,q){q.ge=null;q.gN=null;if(q.g1||q.g2||q.g3)fing(sk,q,0,0,0);}
function pose(sk,q,dt,st){
  const O=sk.root.parent,I=q.I,hs=q.sp=st.hs||0,S=O.scale.x,ps=O.rotation.y+q.yo;q.T+=dt;
  // 土台のクリップ
  const jw=!st.roll&&q.gu<0&&!st.far&&jaws(O,q);if(jw||q.hw>.001||q.hq>0)held(q,O,ps,dt,jw);else q.hw=q.hu=0;const hw=q.hw,hl=hw*cl(-q.hvx*.055,-.62,.62)||0,hf=hw*cl(-q.hvz*.05,-.45,.45)||0;
  // 着地：落ちてきた勢いだけ、ひざを曲げて沈みこむ
  if(!st.air&&q.air>.12&&q.fv>2&&!st.roll&&!jw)q.dv+=Math.min(6.5,q.fv*.8);if(dt>1e-4){q.fv=st.air&&q.air>0?(q.fy-O.position.y)/dt:0;q.fy=O.position.y;}
  q.air=st.air?q.air+dt:0;q.lc=sat((q.lc||0)+(st.air?-dt/.12:dt/.05));const air=q.air>.12||jw,roll=!!st.roll,c=q.c1,nc=roll?'Roll':air?'Jump_Loop':hs<(c==='Idle_Loop'?.7:.45)?'Idle_Loop':hs<(c==='Walk_Loop'?2.8:2.3)?'Walk_Loop':hs<(c==='Jog_Fwd_Loop'?6.8:6.1)?'Jog_Fwd_Loop':'Sprint_Loop',C=CP[nc];
  if(nc!==c){if(q.w<1){q.cz.set(q.cs);q.c0='*';}else q.c0=c;q.t0=q.t1;q.w=0;q.t1=LOCO[nc]&&LOCO[c]?q.t1/CP[c].d*C.d:0;q.c1=nc;}
  let tw=0,back=false;if(LOCO[nc]&&st.rel!=null){let r=wr(st.rel-q.yo);if(Math.abs(r)>Math.PI/2+.15){back=true;r=wr(r-Math.PI);}tw=cl(r,-1.2,1.2);}q.tw+=cl((tw-q.tw)*Math.min(1,dt*8),-7*dt,7*dt);
  const adv=(t,d,r,lp)=>{t+=dt*r;if(lp){t%=d;if(t<0)t+=d;}else t=Math.min(t,d);return t;},ra=LOCO[nc]?cl(hs/(LOCO[nc]*.94),.6,1.9)*(back?-1:1):roll?C.d/.66:1;q.t1=adv(q.t1,C.d,ra,!roll);
  if(q.w<1&&q.c0){q.w+=dt/(roll?.06:q.c0==='Roll'?.14:.2);if(q.c0==='*'){for(let i=4;i<N*4;i++)Q[LO*4+i]=q.cz[i];for(let k=0;k<3;k++)P3[(LO+PE)*3+k]=q.cz[k];}else{const K=CP[q.c0];q.t0=LOCO[nc]&&LOCO[q.c0]?q.t1/C.d*K.d:adv(q.t0,K.d,1,q.c0!=='Roll');samp(K,q.t0,1);}samp(C,q.t1,ez(sat(q.w)));
    for(let i=4;i<N*4;i++)q.cs[i]=Q[LO*4+i];for(let k=0;k<3;k++)q.cs[k]=P3[(LO+PE)*3+k];}else samp(C,q.t1,1);
  // 走り出しと止まるときの、体のかたむき
  {const vx=st.hs!=null?hs*Math.sin(st.rel||0):0,vz=hs*Math.cos(st.rel||0),k=1-Math.exp(-dt*7),ax=cl((vx-q.pvx)/Math.max(dt,.008),-40,40),az=cl((vz-q.pvz)/Math.max(dt,.008),-40,40);q.pvx=vx;q.pvz=vz;q.ln+=(az*.0055-q.ln)*k;q.ls+=(ax*.0045-q.ls)*k;}
  const on=hs<.6&&!air&&!roll,kt=on&&I.kn>0&&q.gu<0||q.gu>=0&&q.gu<.72,far=!!st.far;
  q.wu=sat(q.wu+(on?dt/.28:-dt/.20));q.ws=ez(q.wu);q.kn+=((kt?1:0)-q.kn)*(1-Math.exp(-dt*(kt?8:hs>1?11:6)));
  const fast=I.me&&input.fire,at=q.gu>=0&&q.gu<.7?0:roll?0:I.aim;q.ai+=(at-q.ai)*(1-Math.exp(-dt*(fast?32:at>q.ai?11:3.5)));q.po+=((hs>3.4&&at<.5&&!air||roll?1:0)-q.po)*(1-Math.exp(-dt*(fast?32:at>.5?13:6)));
  q.ro+=((roll?1:0)-q.ro)*(1-Math.exp(-dt*(roll?40:16)));const ro=q.ro<.01?0:q.ro;
  const ws=q.ws<.01?0:q.ws>.99?1:q.ws,kn=q.kn,ai=q.ai,G_=GK[I.wp]||GK.ar;
  // 撃った反動
  if(q.sh!==I.sh){const d=q.sh<0?0:Math.min(3,(I.sh-q.sh)>>>0);q.sh=I.sh;if(d&&d<4){const w=G_.k[2]*2.718;q.kv+=G_.k[0]*w*(.85+Math.random()*.3);q.rv+=G_.k[1]*w*(.75+Math.random()*.5);q.lsT=q.T;}}
  spr(q,'k','kv',G_.k[2],dt);spr(q,'r','rv',G_.k[2]*.9,dt);
  // 撃たれた揺れ
  if(I.hp<q.hp-.5&&q.T>q.ft){const f=cl((q.hp-I.hp)/I.mhp*6,.3,1);q.ft=q.T+.22;hit(q,O.position,ps,f);}q.hp=I.hp;spr(q,'fx','vx',9,dt);spr(q,'fz','vz',9,dt);spr(q,'dk','dv',8,dt);q.px=q.fx*.34;q.pz=q.fz*.34;
  // 見まわす（敵がいないとき）
  if((q.lkT-=dt)<=0){q.lkT=1.2+Math.random()*3;const s=Math.random();q.lkY=ai>.5||s<.3?0:(Math.random()-.5)*2;q.lkP=(Math.random()-.6)*.25;if(M26.on&&st.n&&ai<.5&&!q.gL&&Math.random()<GMW[M26.ph])look(q,nuAt(),q.lkT+.8);}q.ly+=((1-ai)*q.lkY*(on?1:.5)-q.ly)*(1-Math.exp(-dt*4.5));q.lp+=((1-ai)*q.lkP-q.lp)*(1-Math.exp(-dt*4));
  gesUp(q,O,ps,dt,roll||hw>0||q.gu>=0);const gw=q.gW||0,gl=q.gLw*(1-ro);
  // 腰
  const br=P3[(LO+PE)*3+2]-C.m,pit=I.pit,rl=I.rl>=0&&I.rl<1?I.rl:-1,ra_=rl>=0?step(0,.12,rl)*(1-step(.84,.98,rl)):0;fk(PE);eul(A0,q.tw,0,0);mul(A0,PE,PE);
  let lag=0;if(ws>0&&q.fi){const A=FT[kt?2:ai>.35?0:1];lag=cl((wr(q.F[0].y-ps-A[0][2])+wr(q.F[1].y-ps-A[1][2]))*.25,-.5,.5)*ws;}
  const yp=mix(mix(-.24,-.46,ai),-.52,kn)+lag;
  if(ws>0){eul(A0,yp,.03+.05*ai+q.fz*.25,-q.fx*.25);mul(A0,R0+PE,A1);nl(PE,A1,ws,PE);const p=PE*3;P3[p]=mix(P3[p],.01+q.px,ws);P3[p+1]=mix(P3[p+1],mix(mix(.868,.812,ai),.49,kn)+br*(1-kn*.6)-ra_*.02,ws);P3[p+2]=mix(P3[p+2],mix(-.04,-.11,kn)+q.pz,ws);}
  P3[PE*3+1]-=q.dk*(1-kn*.7);
  if(q.hq>0){const p=PE*3,w=ez(q.hq);P3[p]=mix(P3[p],q.hx,w);P3[p+1]=mix(P3[p+1],Math.max(.35,q.hy),w);P3[p+2]=mix(P3[p+2],q.hz,w);}
  for(let i=TL;i<=BR;i++)fk(i);
  {const d=q.dk*(1-kn*.7)*(1-ws)*q.lc*(1-ro)*(1-hw);if(d>.002&&!far)for(let k=0;k<2;k++){const t=k?TR:TL,f=k?FR:FL,a=t*3,e=a+3,g=f*3,x=P3[g],y=P3[g+1],z=P3[g+2];limb(t,t+1,f,x,y+d,z,P3[e]-(P3[a]+x)/2+Math.sin(q.tw)*.03,P3[e+1]-(P3[a+1]+y)/2,P3[e+2]-(P3[a+2]+z)/2+Math.cos(q.tw)*.03,L1,L2,TH,CA,1,1);fkp(k?BR:BL);}} // 沈む間も、走る足は地面にもぐらせない
  if(hw>0)for(let k=0;k<2;k++){const t=k?TR:TL,u=q.T*10.5+k*2.7+q.sd*6;eul(D1,0,hw*(-.12-.42*Math.sin(u))-hf*.9,hl*1.1+hw*(k?-.10:.10));mul(D1,t,t);fk(t+1);eul(D1,0,hw*(.30+.45*Math.max(0,Math.cos(u))),0);mul(D1,t+1,t+1);fk(t+2);fk(t+3);} // 脚をばたつかせる
  feet(q,O,ps,dt,on,kt);
  if(ws>0){const c2=Math.cos(ps),s2=Math.sin(ps);for(let k=0;k<2;k++){const F=q.F[k],dx=(F.x-O.position.x)/S,dz=(F.z-O.position.z)/S,bx=dx*c2-dz*s2,bz=dx*s2+dz*c2,y=cl(wr(F.y-ps),-1.25,1.25),t=k?TR:TL,f=k?FR:FL,b=k?BR:BL;eul(FQ,y,F.p,0);rot(FQ,AB[0],AB[1],AB[2]);const ax=bx+V[0],ay=AB[3]+F.h+(F.g||0)+V[1],az=bz+V[2];
      const kx=k?mix(Math.sin(y),-.05,kn):Math.sin(y)+.2*kn,ky=k?-.6*kn:.5*kn,kz=k?mix(Math.cos(y),.8,kn):Math.cos(y);limb(t,t+1,f,ax,ay,az,kx,ky,kz,L1,L2,TH,CA,1,ws);
      mul(FQ,k?RF:LF,A0);eul(A2,y,0,0);mul(A2,k?RB:LB,A1);if(ws<1){nl(f,A0,ws,f);nl(b,A1,ws,b);}else{cp(A0,f);cp(A1,b);}}}
  // 胸と頭
  const run=1-ws,sp=Math.min(hs,12)*.022,yc=mix(mix(-.20,-.42,ai),-.12,run*(1-ai))+lag*.25-q.k*1.7*(G_.t?.3:1)+gl*cl(q.gLy,-1.1,1.1)*(.32-.2*ai),len=mix(mix(.05,.17,ai)+kn*.07,.06+sp,run)+pit*.32*ai+q.ln+q.fz-q.k*1.8+ra_*.05+q.dk*.9+hf-.10*hw,sd=-q.fx-q.ls-hl;
  fk(S1);fk(S2);fk(S3);eul(A0,yc+q.ly*.22,len,sd);mul(A0,R0+S3,A1);mlr(A1,S3,DC);nl(ID,DC,mix(.62,.9,ws)*(1-ro),DC);nl(ID,DC,.34,D1);nl(ID,DC,.68,D2);mul(D1,S1,S1);mul(D2,S2,S2);mul(DC,S3,S3);fkp(S2);fkp(S3);
  {const tv=q.gTw,hy=mix(mix(q.ly,-.03,ai),cl(q.gLy-yc,-1.2,1.2)+yc,gl)+tv*.05*Math.sin(q.T*3.4+q.sd*5),hp=mix(mix(.04+q.lp+(run>.5?-.02:0),pit*.85+.07,ai),cl(q.gLp,-.75,.7),gl)+tv*(.045*Math.sin(q.T*6.3+q.sd*9)+.03*Math.sin(q.T*9.7))+ra_*.38-q.fz*.6-q.r*.5,hr=.17*ai*(G_.t?.4:1)*(1-ra_)+q.fx*.5;eul(A0,(hy+yc)*.5,(hp+len)*.5,(hr+sd)*.5);mul(A0,R0+NE,A1);fk(NE);nl(NE,A1,.85*(1-ro),NE);if(ro>0)fk(HE);else fkp(HE);eul(A0,hy,hp,hr);mul(A0,R0+HE,A1);if(ro>0)nl(HE,A1,1-ro,HE);else cp(A1,HE);}
  // 銃：肩に当てて敵へ向ける／先を下げて持つ／走るときは胸の前に斜めに持つ
  fk(CL);fk(CR);fk(UL);fk(UR);mlr(S3,R0+S3,A5);const g=GQ*3,sw1=Math.sin(q.T*1.7+q.sd*9)*.007,sw2=Math.sin(q.T*2.3+q.sd*5)*.006,lw=(1-ai)*(1-q.po);
  eul(GQ,mix(.24,sw1*(1-kn*.6),ai)+lag*.1,mix(.60,pit+sw2*(1-kn*.6),ai)+gw*.09,0);
  if(G_.t){rot(A5,-.075,.035,.10);P3[g]=P3[UR*3]+V[0];P3[g+1]=P3[UR*3+1]+V[1]-lw*.06;P3[g+2]=P3[UR*3+2]+V[2]+.10;}
  else{rot(A5,.065,.069,.114);const x=P3[UR*3]+V[0],y=P3[UR*3+1]+V[1]-lw*.03,z=P3[UR*3+2]+V[2];rot(GQ,G_.b[0],G_.b[1],G_.b[2]);P3[g]=x-V[0];P3[g+1]=y-V[1];P3[g+2]=z-V[2];}
  if(q.po>.004){const po=ez(sat(q.po)),ph=LOCO[nc]?q.t1/C.d*6.2832:0,b=Math.sin(ph),e=Math.cos(ph*2);eul(D1,G_.t?.35:.98+b*.10,(G_.t?-.35:-.52)+e*.035,-.30);if(ro>0){mul(A5,D1,D2);nl(D1,D2,ro,D1);}nl(GQ,D1,po,GQ);rot(A5,G_.t?-.20:-.185,G_.t?.12:-.115,G_.t?.16:.235);P3[g]=mix(P3[g],P3[S3*3]+V[0]+b*.012,po);P3[g+1]=mix(P3[g+1],P3[S3*3+1]+V[1]+e*.010,po);P3[g+2]=mix(P3[g+2],P3[S3*3+2]+V[2],po);}
  if(ra_>0){const t=G_.t;eul(D1,t?.25:.12,t?-.22:-.20,(t?.15:-.42)+Math.sin(rl*20)*.03);mul(GQ,D1,D2);nl(GQ,D2,ra_,GQ);P3[g+1]-=ra_*(t?.10:.035);P3[g+2]-=ra_*.02;const jk=I.wp==='ar'||I.wp==='sr'?step(.66,.69,rl)*(1-step(.69,.76,rl)):0;P3[g+1]+=jk*.018;}
  if(q.r!==0||q.k!==0){eul(D1,(q.sd-.5)*q.r*.4,-q.r,q.r*.25);mul(GQ,D1,GQ);rot(GQ,0,0,-q.k);P3[g]+=V[0];P3[g+1]+=V[1];P3[g+2]+=V[2];}
  if(!far||q.gu>=0){
    rot(GQ,-.0234,-.08,.14);let x=P3[g]+V[0],y=P3[g+1]+V[1],z=P3[g+2]+V[2];
    if(I.wp==='sr'&&!I.me&&q.lsT&&rl<0){const u=(q.T-q.lsT-.22)/.62;if(u>0&&u<1){const s=Math.sin(Math.PI*sat(u*1.1)),e=Math.sin(Math.PI*sat((u-.2)/.6));rot(GQ,-.035*s,.085*s,.05*s-.07*e);x+=V[0];y+=V[1];z+=V[2];}} // 狙撃銃は、1 発ごとに遊底を引く
    mul(GQ,CHR,A4);pole(mix(-.62,-.85,q.po),-.75,mix(-.25,-.45,q.po),ro);arm(UR,LR,HR,x,y,z,V[0],V[1],V[2],UAR,LAR,A4);
    let l=G_.l,lz=l[2];if(I.wp==='sg'&&!I.me&&q.lsT&&rl<0){const u=(q.T-q.lsT-.2)/.34;if(u>0&&u<1)lz-=.085*Math.sin(Math.PI*u);} // 散弾銃は、1 発ごとに先台を引く
    rot(GQ,l[0],l[1],lz);x=P3[g]+V[0];y=P3[g+1]+V[1];z=P3[g+2]+V[2];
    {const a=UL*3,dx=x-P3[a],dy=y-P3[a+1],dz=z-P3[a+2],R=A1L+A2L-.02,d2=dx*dx+dy*dy+dz*dz;if(d2>R*R){rot(GQ,0,0,1);const b=Math.max(0,dx*V[0]+dy*V[1]+dz*V[2]),e=b*b-d2+R*R,s=e>0?b-Math.sqrt(e):b;x-=V[0]*s;y-=V[1]*s;z-=V[2]*s;}} // 届かないときは、銃にそって手前を持つ
    if(rl>=0){const K=RP_(I.wp==='sg'?RS:G_.t?RR:RM,rl),pt=k=>{if(!k[2]&&!k[3]&&!k[4])return[x,y,z];if(k[1]){rot(A5,k[2]-P3[(R0+S3)*3],k[3]-P3[(R0+S3)*3+1],k[4]-P3[(R0+S3)*3+2]);return[P3[S3*3]+V[0],P3[S3*3+1]+V[1],P3[S3*3+2]+V[2]];}rot(GQ,k[2],k[3],k[4]);return[P3[g]+V[0],P3[g+1]+V[1],P3[g+2]+V[2]];},a=pt(K[0]),b=pt(K[1]);x=mix(a[0],b[0],K[2]);y=mix(a[1],b[1],K[2]);z=mix(a[2],b[2],K[2]);}
    mul(GQ,CHL,A4);pole(mix(.45,.75,q.po),-1,0,ro);if(q.ge)gesArm(sk,q,ps,x,y,z);else arm(UL,LL,HL,x,y,z,V[0],V[1],V[2],UAL,LAL,A4);mag(sk,q,rl);}
  for(let i=S1;i<N;i++)loc(i);
  if(q.gu>=0)rise(q,O,dt,hs);
  write(sk,q,true);}
// 骨と銃へ書く（回転の知らせを出さないよう、中の値へ直接書く）
function write(sk,q,yo){const b=q.b;for(let i=S1;i<N;i++){const a=b[i].quaternion,k=(LO+i)*4;a._x=Q[k];a._y=Q[k+1];a._z=Q[k+2];a._w=Q[k+3];}
  let e=PE,x=P3[PE*3],y=P3[PE*3+1]+q.oy,z=P3[PE*3+2],gq=GQ,gx=P3[GQ*3],gy=P3[GQ*3+1]+q.oy,gz=P3[GQ*3+2];if(yo&&q.yo){eul(YQ,q.yo,0,0);mul(YQ,PE,A0);e=A0;rot(YQ,x,y,z);x=V[0];z=V[2];mul(YQ,GQ,A1);gq=A1;rot(YQ,gx,gy,gz);gx=V[0];gz=V[2];}
  {const O=sk.root.parent,S=O.scale.x,c=Math.cos(O.rotation.y),s=Math.sin(O.rotation.y);q.wx=O.position.x+S*(x*c+z*s);q.wy=O.position.y+S*y;q.wz=O.position.z+S*(z*c-x*s);}
  mli(0,e,A2);const a=b[PE].quaternion,k=A2*4;a._x=Q[k];a._y=Q[k+1];a._z=Q[k+2];a._w=Q[k+3];b[PE].position.set(x,-z,y);
  const g=sk.gp,h=g.quaternion,j=gq*4,T=sk.T,G_=q.gl||(q.gl=new Float64Array(7));for(let i=0;i<4;i++)G_[i]=Q[j+i];G_[4]=gx;G_[5]=gy;G_[6]=gz;h._x=Q[j];h._y=Q[j+1];h._z=Q[j+2];h._w=Q[j+3];g.position.set(gx,gy-.95,gz);if(T.bd.rotation.x!==0||T.bd.rotation.z!==0)T.bd.rotation.set(0,0,0);T.bd.position.set(0,.95,0);g.visible=true;}
// 撃たれた・かまれた揺れ：f は強さ 0〜1、向き（世界の x、z）がなければ、いちばん近い敵の反対へ
function hit(q,p,ps,f,dx,dz){if(dx===undefined){let b=900;dx=dz=0;for(const e of enemies){if(e.dead)continue;const x=p.x-e.pos.x,z=p.z-e.pos.z,d=x*x+z*z;if(d<b){b=d;dx=x;dz=z;}}const l=Math.hypot(dx,dz);if(l<.05){const a=Math.random()*6.28;dx=Math.sin(a);dz=Math.cos(a);}else{dx/=l;dz/=l;}}
  const c=Math.cos(ps),s=Math.sin(ps),x=dx*c-dz*s,z=dx*s+dz*c;q.vx+=x*f*10;q.vz+=z*f*10;q.dv+=f*2;}
// 近くの爆発：飛ばされない所にいる兵士も、身をすくめてよろける
function boom(p,R){const r=Math.max(10,R*3.4),f=(q,o,ps)=>{if(!q||!q.on||q.rd||q.gu>=0)return;const x=o.x-p.x,y=o.y-p.y,z=o.z-p.z,d=Math.sqrt(x*x+y*y+z*z);if(d>r||d<.01)return;const k=(1-d/r)*.9;hit(q,o,ps,k*.6,x/d,z/d);q.dv=Math.min(q.dv+k*4.2,6);const l=Math.hypot(q.vx,q.vz);if(l>9){q.vx*=9/l;q.vz*=9/l;}};
  for(const n of npcs)if(n.alive&&n.m.T.sk)f(n.m.T.sk.sq,n.pos,n.yaw);if(TP.sk&&!FP.on&&!VR.on)f(TP.sk.sq,P.pos,P.yaw);if(RP&&RP.m.T.sk)f(RP.m.T.sk.sq,RP.pos,RP.yaw);}
// 入れかえる弾倉：左手に持つ小さな箱（近くの隊員だけ）
const MG={g:null,m:null},RSA=[[.22,'sol_mag0',1],[.68,'sol_mag1',1],[.83,'sol_mag2',1]],RSN={hand:[[.4,'gear',1.15]],sg:[[.32,'sol_mag1',1.3],[.60,'sol_mag1',1.36],[.87,'sol_mag1',1.26],[.97,'sol_mag2',.85]],rl:[[.70,'sol_mag1',.62]]}; // 弾を入れかえる音（手の動きに合わせる）
function mag(sk,q,rl){if(!q.I.me){const a=q.rs;if(rl>=0&&a>=0&&a<rl)for(const [t,n,r] of RSN[q.I.wp]||RSA)if(a<t&&rl>=t){const o=sk.root.parent.position,c=camera.position;if((o.x-c.x)**2+(o.z-c.z)**2<500)evS(n,_thP.set(o.x,o.y+1.2,o.z),.55,5,r,0,1);}q.rs=rl;}
  const w=rl>.20&&rl<.70&&q.I.wp!=='sg'&&GK[q.I.wp]===GK.ar||rl>.20&&rl<.70&&q.I.wp==='sr',r=rl>.42&&rl<.75&&GK[q.I.wp]&&GK[q.I.wp].t&&q.I.wp==='rl';let m=q.mag;if(!w&&!r){if(m)m.visible=false;return;}
  if(!m){if(!MG.g){MG.g=new THREE.BoxGeometry(.03,.17,.07);MG.m=troopMat('squad').gun;MG.r=new THREE.CylinderGeometry(.05,.05,.34,10);}m=q.mag=new THREE.Mesh(MG.g,MG.m);m.castShadow=false;q.b[HL].add(m);for(let o=q.b[HL];o&&o.isBone;o=o.parent)o.vrND=false;}
  m.geometry=r?MG.r:MG.g;m.position.set(.0,.09,r?.06:.05);m.rotation.set(r?1.5:.2,0,r?0:1.4);m.visible=true;
  if(r&&rl>.54){const u=ez(sat((rl-.54)/.08)),h=HL*3,k=HL*4,p=m.position,o=m.quaternion;Q[A0*4]=-Q[k];Q[A0*4+1]=-Q[k+1];Q[A0*4+2]=-Q[k+2];Q[A0*4+3]=Q[k+3];rot(GQ,0,.075,mix(.88,.48,ez(sat((rl-.60)/.14))));rot(A0,P3[GQ*3]+V[0]-P3[h],P3[GQ*3+1]+V[1]-P3[h+1],P3[GQ*3+2]+V[2]-P3[h+2]);p.set(mix(p.x,V[0],u),mix(p.y,V[1],u),mix(p.z,V[2],u));mul(A0,GQ,A1);eul(A2,0,Math.PI/2,0);mul(A1,A2,A3);_mq.set(Q[A3*4],Q[A3*4+1],Q[A3*4+2],Q[A3*4+3]);o.slerp(_mq,u);}} // ロケット弾は、筒の中心にそって、まっすぐ入れる
const _mq=new THREE.Quaternion();
// ---- 飛ばされる・倒れる：17 の点（腰 2、腹、肩 2、首、頭、ひじ、手、ひざ、足首、銃の握りと先）を棒でつなぐ
const RN=17,RW=[.11,.11,.10,.115,.115,.085,.115,.055,.045,.055,.045,.065,.07,.065,.07,.03,.025],IM=[.7,.7,.6,.7,.7,.9,1,1.5,2,1.5,2,1.3,1.6,1.3,1.6,2,2];
const SK_=[0,1,0,2,1,2,3,4,3,2,4,2,5,3,5,4,5,2,6,5,3,7,7,8,4,9,9,10,0,11,11,12,1,13,13,14,15,16]; // 長さの変わらない棒
const LM=[6,2,.40,9,6,3,.21,9,6,4,.21,9,0,3,.39,.525,1,4,.39,.525,0,4,.47,.59,1,3,.47,.59,5,0,.43,9,5,1,.43,9,3,8,.20,9,4,10,.20,9,0,12,.30,9,1,14,.30,9,7,2,.19,9,9,2,.19,9,8,2,.17,9,10,2,.17,9,8,6,.16,9,10,6,.16,9,11,13,.13,.58,12,14,.11,.92,11,2,.24,9,13,2,.24,9,12,2,.30,9,14,2,.30,9,8,10,.09,9]; // 近づきすぎ・離れすぎの限り（関節の曲がる範囲と、体への食いこみ）
const RPT=[TL,TR,S2,UL,UR,NE,-1,LL,HL,LR,HR,KL,FL,KR,FR];
// 起き上がりの行き先（Q の k 番）の符号を、前のコマにそろえる。最初のコマでは、元の形（a の i 番）のほうを、近い回り方にそろえる
const hemi=(s,a,i,k,n)=>{const v=s.pv,j=n*4,m=k*4;if(v[j]||v[j+1]||v[j+2]||v[j+3]){if(v[j]*Q[m]+v[j+1]*Q[m+1]+v[j+2]*Q[m+2]+v[j+3]*Q[m+3]<0)for(let c=0;c<4;c++)Q[m+c]=-Q[m+c];}else if(a[i*4]*Q[m]+a[i*4+1]*Q[m+1]+a[i*4+2]*Q[m+2]+a[i*4+3]*Q[m+3]<0)for(let c=0;c<4;c++)a[i*4+c]=-a[i*4+c];for(let c=0;c<4;c++)v[j+c]=Q[m+c];};
const ld=(a,i,o)=>{i*=4;o*=4;Q[o]=a[i];Q[o+1]=a[i+1];Q[o+2]=a[i+2];Q[o+3]=a[i+3];},sv=(i,a,o)=>{i*=4;o*=4;a[o]=Q[i];a[o+1]=Q[i+1];a[o+2]=Q[i+2];a[o+3]=Q[i+3];};
function grab(sk,q){const b=q.b;for(let i=1;i<N;i++){const a=b[i].quaternion,k=(LO+i)*4;Q[k]=a._x;Q[k+1]=a._y;Q[k+2]=a._z;Q[k+3]=a._w;}const v=b[PE].position,k=(LO+PE)*3;P3[k]=v.x;P3[k+1]=v.y;P3[k+2]=v.z;for(let i=1;i<N;i++)fk(i);const G_=q.gl;if(G_){for(let i=0;i<4;i++)Q[GQ*4+i]=G_[i];setP(GQ,G_[4],G_[5],G_[6]);}else{const g=sk.gp,h=g.quaternion,j=GQ*4;Q[j]=h._x;Q[j+1]=h._y;Q[j+2]=h._z;Q[j+3]=h._w;setP(GQ,g.position.x,g.position.y+.95,g.position.z);}}
const pfr=(p,a,b,c,d,o)=>{const m=(k)=>d<0?(p[a*3+k]+p[b*3+k])/2:p[d*3+k],xx=p[a*3]-p[b*3],xy=p[a*3+1]-p[b*3+1],xz=p[a*3+2]-p[b*3+2],yx=p[c*3]-m(0),yy=p[c*3+1]-m(1),yz=p[c*3+2]-m(2);axes(o,yx,yy,yz,xy*yz-xz*yy,xz*yx-xx*yz,xx*yy-xy*yx);};
function ragStart(sk,q,st){gesEnd(sk,q);q.gT=0;const O=sk.root.parent,I=q.I,S=O.scale.x,ps=O.rotation.y,c=Math.cos(ps),s=Math.sin(ps);if(!q.on){enter(sk,q);sk.gp.position.set(-.1,.54,.18);}grab(sk,q);
  const R=q.rd={p:new Float64Array(RN*3),o:new Float64Array(RN*3),L:new Float64Array(SK_.length/2),q:new Float64Array(N*4),l:new Float64Array(N*4),f:new Float64Array(8),hp:[0,0,0],d:new Float64Array(30),gu:[0,1,0],t:0,h:0,sl:0,quiet:0,dead:!!st.dead,held:true,free:st.dead?.12+Math.random()*.35:9,f0:0,gx:0,gz:0,tone:st.dead?.16+Math.random()*.2:.07,kind:Math.random(),c:new Uint8Array(RN),ac:0,air:true,rx:0,ry:0,rz:0,ra:9},p=R.p,o=R.o;
  const W=(i,x,y,z)=>{i*=3;p[i]=O.position.x+S*(x*c+z*s);p[i+1]=O.position.y+S*y;p[i+2]=O.position.z+S*(z*c-x*s);};
  for(let i=0;i<15;i++){const k=RPT[i]*3;if(k>=0)W(i,P3[k],P3[k+1],P3[k+2]);}
  mlr(HE,R0+HE,A0);rot(A0,0,.13,.015);W(6,P3[HE*3]+V[0],P3[HE*3+1]+V[1],P3[HE*3+2]+V[2]);
  W(15,P3[HR*3],P3[HR*3+1],P3[HR*3+2]);rot(GQ,.0234,.10,.60);W(16,P3[HR*3]+V[0],P3[HR*3+1]+V[1],P3[HR*3+2]+V[2]);
  for(let i=0;i<R.L.length;i++){const a=SK_[i*2]*3,b=SK_[i*2+1]*3;R.L[i]=Math.hypot(p[a]-p[b],p[a+1]-p[b+1],p[a+2]-p[b+2]);}
  eul(YQ,ps,0,0);for(let i=1;i<N;i++){mul(YQ,i,A0);sv(A0,R.q,i);sv(LO+i,R.l,i);}rot(YQ,...(()=>{rot(GQ,0,1,0);return V;})());R.gu=[V[0],V[1],V[2]];
  pfr(p,0,1,2,-1,A0);sv(A0,R.f,0);pfr(p,3,4,5,2,A0);sv(A0,R.f,1);for(let k=0;k<3;k++)R.hp[k]=0;{const k=PE*3,x=P3[k],y=P3[k+1],z=P3[k+2];R.hp[0]=O.position.x+S*(x*c+z*s)-(p[0]+p[3])/2;R.hp[1]=O.position.y+S*y-(p[1]+p[4])/2;R.hp[2]=O.position.z+S*(z*c-x*s)-(p[2]+p[5])/2;}
  const D=R.d,dr=[3,7,7,8,4,9,9,10,0,11,11,12,1,13,13,14,5,6];for(let i=0;i<9;i++)for(let k=0;k<3;k++)D[i*3+k]=p[dr[i*2+1]*3+k]-p[dr[i*2]*3+k];
  // はじめの速さ：根もとの動き＋回る勢い＋ばらつき。弾やかまれて倒れるときは、上体が押される
  const v=st.v||{x:0,y:0,z:0},f=Math.hypot(v.x,v.z);let dx,dz;if(f>1.5){dx=v.x/f;dz=v.z/f;}else{const a=Math.atan2(q.fx,q.fz)+ps;if(Math.abs(q.fx)+Math.abs(q.fz)+Math.abs(q.vx)+Math.abs(q.vz)>.02&&(q.fx||q.fz)){dx=Math.sin(a);dz=Math.cos(a);}else{let b=900;dx=dz=0;for(const e of enemies){if(e.dead)continue;const x=O.position.x-e.pos.x,z=O.position.z-e.pos.z,d=x*x+z*z;if(d<b){b=d;dx=x;dz=z;}}const l=Math.hypot(dx,dz);if(l>.05){dx/=l;dz/=l;}else{dx=-s;dz=-c;}}}
  const big=f>5,w=big?cl(f*.24,1.4,4.6)*(R.kind<.72?1:-.8)*(.7+Math.random()*.6):st.dead?1.3+Math.random()*1.2:1,wy=(Math.random()-.5)*(big?5:2.4),cx=(p[0]+p[3])/2,cy=p[1]-(big?0:.75),cz=(p[2]+p[5])/2,h=1/60,R_=()=>(Math.random()-.5)*(big?2.6:.8);R.h=h;
  for(let i=0;i<RN;i++){const k=i*3,x=p[k]-cx,y=p[k+1]-cy,z=p[k+2]-cz,wx=dz*w,wz=-dx*w,lim=i>6?1:0;o[k]=p[k]-h*(v.x+wy*z-wz*y+lim*R_());o[k+1]=p[k+1]-h*(v.y+wz*x-wx*z+lim*R_()*.6);o[k+2]=p[k+2]-h*(v.z+wx*y-wy*x+lim*R_());}
  R.cx=cx;R.cz=cz;q.oy=0;q.se.y=NaN;q.yo=0;q.gu=-1;q.sn=null;q.hw=q.hu=q.hq=0;q.he=null;q.fx=q.fz=q.vx=q.vz=q.dk=q.dv=0;if(q.mag)q.mag.visible=false;R.fl=st.fl;ragFloor(R,O,st);}
// 足もとの高さ：坂では、まわり 3 点から面を作る
function ragFloor(R,O,st){const x=O.position.x,z=O.position.z,f=st.fl===undefined?floorAt(x,z):st.fl;R.f0=f;R.gx=R.gz=0;R.fx=x;R.fz=z;if(TERR.on&&!CAVE||CAVE){const g=groundY(x,z);if(Math.abs(g-f)<.35){R.gx=cl((groundY(x+.7,z)-groundY(x-.7,z))/1.4,-1.2,1.2);R.gz=cl((groundY(x,z+.7)-groundY(x,z-.7))/1.4,-1.2,1.2);}}}
function ragStep(q,O,dt,st){const R=q.rd,p=R.p,o=R.o,c=R.c;if((R.ac+=dt)<.007)return;dt=R.ac;R.ac=0;ragFloor(R,O,st);const up=O.position.y-R.f0>.12,n=Math.max(1,Math.min(6,Math.ceil(dt/.0185))),h=dt/n,g=(up?28:R.dead?14:24)*h*h;R.air=up;
  const back=()=>{pfr(p,3,4,5,2,A0);rot(A0,0,0,1);return V[1];};let mv=0;
  for(let s=0;s<n;s++){const r=cl(h/R.h,.4,2.5);R.h=h;R.t+=h;const pk=.075*sat(back()*1.4);
    for(let i=0;i<RN*3;i+=3){for(let k=0;k<3;k++){const v=(p[i+k]-o[i+k])*r*.997;o[i+k]=p[i+k];p[i+k]+=v;}p[i+1]-=g;}
    // 根もと（ゲームの中での場所）から離れすぎないように引く。空中では高さも合わせる
    {const x=O.position.x-(p[0]+p[3])/2,z=O.position.z-(p[2]+p[5])/2,l=Math.hypot(x,z),fr=up?0:R.dead?.65:.12,a=l>fr?(l-fr)/l*(1-Math.exp(-h*(up?11:7))):0,y=up?(O.position.y+.80-(p[1]+p[4])/2)*(1-Math.exp(-h*9)):0;if(a||y)for(let i=0;i<RN*3;i+=3){p[i]+=x*a;o[i]+=x*a;p[i+2]+=z*a;o[i+2]+=z*a;p[i+1]+=y;o[i+1]+=y;}}
    const tn=R.dead?R.tone*Math.exp(-R.t*7):R.tone,held=R.held=R.held&&R.t<R.free;c.fill(0);
    for(let it=0;it<7;it++){
      const pull=(a,b,L,k)=>{const x=p[a]-p[b],y=p[a+1]-p[b+1],z=p[a+2]-p[b+2],d=Math.sqrt(x*x+y*y+z*z)||1e-6,wa=IM[a/3],wb=IM[b/3],e=(d-L)/d/(wa+wb)*k,ea=e*wa,eb=e*wb;p[a]-=x*ea;p[a+1]-=y*ea;p[a+2]-=z*ea;p[b]+=x*eb;p[b+1]+=y*eb;p[b+2]+=z*eb;};
      if(held){for(let k=0;k<3;k++){const m=(p[30+k]*.8+p[45+k]*.2);p[30+k]=p[45+k]=m;}}
      if(tn>.004){const A_=R.dead?.50:.38,B_=R.dead?.77:.58;pull(9,24,A_,tn*.5);pull(12,30,A_,tn*.5);pull(0,36,B_,tn);pull(3,42,B_,tn);if(!R.dead)pull(18,6,.47,tn);}
      for(let i=0;i<LM.length;i+=4){const a=LM[i]*3,b=LM[i+1]*3,x=p[a]-p[b],y=p[a+1]-p[b+1],z=p[a+2]-p[b+2],d=Math.sqrt(x*x+y*y+z*z)||1e-6;if(d<LM[i+2])pull(a,b,LM[i+2],.8);else if(d>LM[i+3])pull(a,b,LM[i+3],.8);}
      for(let i=0;i<R.L.length;i++)pull(SK_[i*2]*3,SK_[i*2+1]*3,R.L[i],1);
      if(it&1){pfr(p,0,1,2,-1,A0);rot(A0,0,0,1);for(let k=0;k<2;k++){const a=k*3,b=33+k*6,e=36+k*6,d=(p[b]-(p[a]+p[e])/2)*V[0]+(p[b+1]-(p[a+1]+p[e+1])/2)*V[1]+(p[b+2]-(p[a+2]+p[e+2])/2)*V[2];if(d<.035){const f=(.035-d)*.45;for(let j=0;j<3;j++){p[b+j]+=V[j]*f;p[a+j]-=V[j]*f*.3;p[e+j]-=V[j]*f*.5;}}}} // ひざは前へだけ曲がる
      for(let i=0;i<RN;i++){const k=i*3,f=R.f0+R.gx*(p[k]-R.fx)+R.gz*(p[k+2]-R.fz)+RW[i]+(i>1&&i<5?pk:0);if(p[k+1]<f){p[k+1]=f;c[i]=1;}}}
    const fr=Math.exp(-h*(R.t<.25?6:15));for(let i=0;i<RN;i++)if(c[i]){const k=i*3,vy=p[k+1]-o[k+1];o[k]=p[k]-(p[k]-o[k])*fr;o[k+2]=p[k+2]-(p[k+2]-o[k+2])*fr;if(vy<0)o[k+1]=p[k+1]+vy*.12;else o[k+1]=p[k+1]-vy*.5;
      if(vy<-.05&&i<7&&!R.th&&R.t>.12){R.th=1;thud(q,p[k],p[k+1],p[k+2],cl(-vy/h/8,.3,1));}}
    mv=0;for(let i=0;i<RN*3;i++)mv=Math.max(mv,Math.abs(p[i]-o[i]));mv/=h;}
  R.quiet=mv<.07?R.quiet+dt:0;if(R.dead&&(R.quiet>.35||R.t>7)&&!up)R.sl=1;}
// 体が地面に落ちた音と土けむり
function thud(q,x,y,z,f){const d=Math.hypot(x-camera.position.x,z-camera.position.z);if(d<70){if(d<45&&!evS('sol_fall',_thP.set(x,y,z),.9*f,7,1,1))playAt('boom1',_thP,{gain:.10*f,ref:7,rate:2.3+Math.random()*.4});for(let i=0;i<(QLV>1?5:3);i++)addFX(SMOKE,x+rand(-.4,.4),y,z+rand(-.4,.4),rand(-1,1),rand(.2,.7),rand(-1,1),.25,.9,rand(.5,.9),'dust');}}
const _thP=new V3();
function ragPose(sk,q,yaw){const R=q.rd,p=R.p,O=sk.root.parent,ps=O.rotation.y,S=O.scale.x,c=Math.cos(ps),s=Math.sin(ps),D=R.d;eul(YQ,-ps,0,0);
  const sk_=R.sink||0,toM=(o,x,y,z)=>{x-=O.position.x;y-=O.position.y+sk_;z-=O.position.z;setP(o,(x*c-z*s)/S,y/S,(x*s+z*c)/S);},put=(dl,i)=>{ld(R.q,i,A0);mul(dl,A0,A1);mul(YQ,A1,i);};
  pfr(p,0,1,2,-1,A0);ld(R.f,0,A1);mlr(A0,A1,DP);pfr(p,3,4,5,2,A0);ld(R.f,1,A1);mlr(A0,A1,DC);
  put(DP,PE);rot(DP,R.hp[0],R.hp[1],R.hp[2]);toM(PE,(p[0]+p[3])/2+V[0],(p[1]+p[4])/2+V[1],(p[2]+p[5])/2+V[2]);nl(DP,DC,.34,D1);put(D1,S1);nl(DP,DC,.68,D1);put(D1,S2);put(DC,S3);put(DC,CL);put(DC,CR);
  const seg=(pd,a,b,i,o)=>{a*=3;b*=3;rot(pd,D[i*3],D[i*3+1],D[i*3+2]);sw(A0,V[0],V[1],V[2],p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]);mul(A0,pd,o);};
  seg(DC,5,6,8,D2);nl(DC,D2,.5,D1);put(D1,NE);put(D2,HE);
  // 手足：曲がっている向きに、ひざとひじを合わせる。まっすぐに近いときは、元の向きから回す
  const L2_=(pd,a,b,e,i,u,l,ca,cb,sg)=>{seg(pd,a,b,i,A3);put(A3,u);seg(A3,b,e,i+1,A4);put(A4,l);a*=3;b*=3;e*=3;let x=p[e]-p[a],y=p[e+1]-p[a+1],z=p[e+2]-p[a+2],k=(p[b]-p[a])*x+(p[b+1]-p[a+1])*y+(p[b+2]-p[a+2])*z;k/=x*x+y*y+z*z||1;x=p[b]-p[a]-x*k;y=p[b+1]-p[a+1]-y*k;z=p[b+2]-p[a+2]-z*k;const w=sat((Math.sqrt(x*x+y*y+z*z)-.02)/.06);
    if(w>0){axes(A0,p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2],x*sg,y*sg,z*sg);mul(A0,ca,A1);mul(YQ,A1,A2);nl(u,A2,w,u);axes(A0,p[e]-p[b],p[e+1]-p[b+1],p[e+2]-p[b+2],x*sg,y*sg,z*sg);mul(A0,cb,A1);mul(YQ,A1,A2);nl(l,A2,w,l);}};
  L2_(DC,3,7,8,0,UL,LL,UAL,LAL,-1);L2_(DC,4,9,10,2,UR,LR,UAR,LAR,-1);L2_(DP,0,11,12,4,TL,KL,TH,CA,1);L2_(DP,1,13,14,6,TR,KR,TH,CA,1);
  for(const i of [S1,S2,S3,NE,HE,CL,UL,LL,CR,UR,LR,TL,KL,TR,KR])loc(i);
  const k=sat(R.t*3);eul(A2,0,-.72,0);const oy=O.position.y+sk_;for(const i of [FL,FR]){ld(R.l,i,A0);nl(A0,A2,k,LO+i);fk(i);fk(i+1);const a=i*3,b=a+3,x=P3[b]-P3[a],y=P3[b+1]-P3[a+1],z=P3[b+2]-P3[a+2],w=(i===FL?12:14)*3,m=(R.f0+R.gx*(p[w]-R.fx)+R.gz*(p[w+2]-R.fz)-oy+.05)/S-P3[a+1];if(y<m){const L=x*x+y*y+z*z,h=Math.sqrt(Math.max(.0001,L-m*m));let hx=x,hz=z,l=Math.hypot(x,z);if(l<.02){hx=P3[a]-P3[a-3];hz=P3[a+2]-P3[a-1];l=Math.hypot(hx,hz)||1;}sw(A0,x,y,z,hx/l*h,m,hz/l*h);mul(A0,i,i);loc(i);}}for(const i of [BL,BR])ld(R.l,i,LO+i);for(const i of [HL,HR]){ld(R.l,i,A0);nl(A0,RL+i,k*.7,LO+i);}
  // 銃：手に持っている間は手に付き、離れたら地面に寝る
  let fx=p[48]-p[45],fy=p[49]-p[46],fz=p[50]-p[47];const G_=R.gu;if((p[46]+p[49])/2-R.f0<.22){let x=-fz,z=fx,l=Math.hypot(x,z)||1;if(x*G_[0]+z*G_[2]<0)l=-l;x/=l;z/=l;const e=.18;G_[0]+=(x-G_[0])*e;G_[1]+=(0-G_[1])*e;G_[2]+=(z-G_[2])*e;}
  {const l=fx*fx+fy*fy+fz*fz||1,d=(G_[0]*fx+G_[1]*fy+G_[2]*fz)/l;axes(A3,G_[0]-fx*d,G_[1]-fy*d,G_[2]-fz*d,fx,fy,fz);const L=Math.hypot(G_[0]-fx*d,G_[1]-fy*d,G_[2]-fz*d)||1;G_[0]=(G_[0]-fx*d)/L;G_[1]=(G_[1]-fy*d)/L;G_[2]=(G_[2]-fz*d)/L;}
  mul(YQ,A3,GQ);rot(A3,-.0234*S,-.08*S,.14*S);toM(GQ,p[45]-V[0],p[46]-V[1],p[47]-V[2]);
  if(R.held){fkp(LR);mul(GQ,CHR,A0);mlr(HR,HR,A1);mli(LR,A0,A1);nl(LO+HR,A1,.55,LO+HR);}
  write(sk,q,false);R.rx=O.position.x;R.ry=O.position.y;R.rz=O.position.z;R.ra=ps;}
// ---- 起き上がる：倒れた形をおぼえ、ひざ立ちの形へ、上体・脚・腕の順にずらして近づける。左手は地面をつく
function riseStart(sk,q){const O=sk.root.parent,R=q.rd,p=R.p,S=O.scale.x,ps=O.rotation.y;grab(sk,q);const s=q.sn={pv:null,l:new Float64Array(N*4),pq:new Float64Array(4),pp:[0,0,0],gq:new Float64Array(4),rh:[0,0,0],lh:[0,0,0],hd:[0,0,0]};for(let i=1;i<N;i++)sv(LO+i,s.l,i);
  eul(YQ,ps,0,0);mul(YQ,PE,A0);sv(A0,s.pq,0);mul(YQ,GQ,A0);sv(A0,s.gq,0);const W=(i,o)=>{rot(YQ,P3[i*3],P3[i*3+1],P3[i*3+2]);o[0]=O.position.x+V[0]*S;o[1]=O.position.y+V[1]*S;o[2]=O.position.z+V[2]*S;};W(PE,s.pp);W(HR,s.rh);W(HL,s.lh);
  pfr(p,0,1,2,-1,A0);rot(A0,0,0,1);const fu=V[1],fx=V[0],fz=V[2];let ax=p[15]-(p[0]+p[3])/2,az=p[17]-(p[2]+p[5])/2;const l=Math.hypot(ax,az);let h;if(l<.22)h=Math.atan2(fx,fz);else h=fu>0?Math.atan2(-ax,-az):Math.atan2(ax,az);
  q.yo=wr(h-ps);q.gu=0;q.fi=false;const hs=Math.sin(h),hc=Math.cos(h);s.hd=[p[9]*.5+p[6]*.5+hc*.12+hs*(fu>0?-.10:.12),R.f0+.05,p[11]*.5+p[8]*.5-hs*.12+hc*(fu>0?-.10:.12)];q.up=fu>0;
  q.yv=undefined;q.kn=1;q.ai=0;q.po=0;q.ws=q.wu=1;q.c1='Idle_Loop';q.w=1;q.c0=null;q.tw=0;q.rd=null;
  for(let k=0;k<2;k++){const F=q.F[k],a=(k?42:36);F.x=p[a]+hs*.10;F.z=p[a+2]+hc*.10;F.h=0;F.y=h;F.p=.5;F.s=0;}q.fi=true;}
function rise(q,O,dt,hs){const s=q.sn;if(!s){q.gu=-1;return;}q.gu+=dt/(q.I.me?.62:hs>2?.6:.98);const g=q.gu;if(g>=1){q.gu=-1;q.sn=null;return;}
  const ps=O.rotation.y+q.yo,S=O.scale.x,tb=step(0,.55,g),tl=step(.06,.62,g),tp=step(.08,.66,g),k=PE*3,a=HR*3,b=GQ*3;
  // 構えの計算が出した、銃を握る所（あとで、ここへ近づける）
  rot(GQ,-.0234,-.08,.14);const hx=P3[b]+V[0],hy=P3[b+1]+V[1],hz=P3[b+2]+V[2],lx=P3[HL*3],ly=P3[HL*3+1],lz=P3[HL*3+2];cp(GQ,D1);
  eul(YQ,-ps,0,0);if(!s.pv)s.pv=new Float64Array(N*4);ld(s.pq,0,A0);mul(YQ,A0,A1);{const e=s.pe||(s.pe=[0,0,0,0]);for(let c=0;c<4;c++)e[c]=Q[A1*4+c];hemi(s,e,0,PE,0);if(e[0]!==Q[A1*4]||e[3]!==Q[A1*4+3]||e[1]!==Q[A1*4+1]||e[2]!==Q[A1*4+2]){for(let c=0;c<4;c++){s.pq[c]=-s.pq[c];Q[A1*4+c]=-Q[A1*4+c];}}}nl0(A1,PE,step(0,.6,g),PE);rot(YQ,s.pp[0]-O.position.x,s.pp[1]-O.position.y,s.pp[2]-O.position.z);P3[k]=mix(V[0]/S,P3[k],tp);P3[k+1]=mix(V[1]/S,P3[k+1],tp);P3[k+2]=mix(V[2]/S,P3[k+2],tp);
  const L_=step(.52,.92,g);for(let i=S1;i<N;i++){const t=i<=HE||i===CL||i===CR?tb:i>=TL?tl:i<=HL?L_:1;if(t<1){hemi(s,s.l,i,LO+i,i);ld(s.l,i,A0);nl0(A0,LO+i,t,LO+i);}}
  for(let i=S1;i<=HR;i++)fk(i);
  // 左手は、先に地面をついて体を押し上げる
  {const t=step(0,.18,g),u=step(.42,.92,g),e=step(0,.16,g);rot(YQ,s.lh[0]-O.position.x,s.lh[1]-O.position.y,s.lh[2]-O.position.z);const x0=V[0]/S,y0=V[1]/S,z0=V[2]/S;rot(YQ,s.hd[0]-O.position.x,s.hd[1]-O.position.y,s.hd[2]-O.position.z);
    limb(UL,LL,HL,mix(mix(x0,V[0]/S,t),lx,u),mix(mix(y0,V[1]/S+.06,t),ly,u)+.10*Math.sin(Math.PI*u),mix(mix(z0,V[2]/S,t),lz,u),mix(.5,.45,u),mix(.4,-1,u),mix(-.6,0,u),A1L,A2L,UAL,LAL,-1,1);for(const i of [UL,LL]){loc(i);if(e<1){ld(s.l,i,A0);nl(A0,LO+i,e,LO+i);fk(i);}}}
  // 右手は銃を持ったまま、体のわきを通して前へ回し、起きてから両手で構える
  {const t=step(0,.34,g),u=step(.52,.94,g);rot(YQ,s.rh[0]-O.position.x,s.rh[1]-O.position.y,s.rh[2]-O.position.z);const x0=V[0]/S,y0=V[1]/S,z0=V[2]/S,x1=P3[UR*3]-.07,y1=Math.max(.13,P3[UR*3+1]-.44),z1=P3[UR*3+2]+.20;
    const X=mix(mix(x0,x1,t),hx,u),Y=mix(mix(y0,y1,t),hy,u),Z=mix(mix(z0,z1,t),hz,u);ld(s.gq,0,A0);mul(YQ,A0,A2);eul(D2,.12,.34,-.25);const dq=(a,b)=>Q[a*4]*Q[b*4]+Q[a*4+1]*Q[b*4+1]+Q[a*4+2]*Q[b*4+2]+Q[a*4+3]*Q[b*4+3]<0?-1:1,ng=a=>{for(let c=0;c<4;c++)Q[a*4+c]=-Q[a*4+c];};
    s.g1=s.g1||dq(A2,D2);if(s.g1<0)ng(D2);nl0(A2,D2,t,GQ);if(u>0){s.g2=s.g2||dq(GQ,D1);if(s.g2<0)ng(D1);nl0(GQ,D1,u,GQ);}
    mul(GQ,CHR,A4);arm(UR,LR,HR,X,Y,Z,-.55,-.35,-.75,UAR,LAR,A4);for(const i of [UR,LR,HR])loc(i);const e=step(0,.16,g);if(e<1)for(const i of [UR,LR,HR]){ld(s.l,i,A0);nl(A0,LO+i,e,LO+i);fk(i);}
    rot(GQ,-.0234,-.08,.14);P3[b]=P3[a]-V[0];P3[b+1]=P3[a+1]-V[1];P3[b+2]=P3[a+2]-V[2];}}
// ---- 毎コマ：SKIN.update の代わり
function info(q,st){const I=q.I,n=st.n;I.me=!!st.me;I.T=NET.guest?null:n||(st.me?P:RP);I.pit=0;
  if(n){I.wp=n.wpn||(n.wpn=wpn(n));I.aim=n.aT>0||n.aimd?1:0;I.kn=n.kn||0;I.rl=n.rlT>0?1-n.rlT/n.rlD:-1;I.sh=n.shN|0;I.hp=n.hp;I.mhp=n.maxhp||350;}
  else if(st.me){const w=W.st[W.cur];I.wp=w&&GK[w.model]?w.model:'ar';if(input.fire||I.sh!==NET.fireN)q.meF=q.T;I.aim=q.T-(q.meF||-9)<1.4||G.zoom||(st.hs||0)<3?1:0;I.kn=0;const r=w?W.reloadT[W.cur]:0;I.rl=r>0&&w.reload>0&&w.model!=='hand'?1-r/w.reload:-1;I.sh=NET.fireN|0;I.hp=P.hp;I.mhp=P.maxhp;}
  else{const r=st.rp;I.wp=GK[r.wm]?r.wm:'ar';if(I.sh!==(r.shN|0))q.meF=q.T;I.aim=q.T-(q.meF||-9)<1.4||(st.hs||0)<3?1:0;I.kn=0;I.rl=-1;I.sh=r.shN|0;I.hp=r.hp;I.mhp=r.maxhp;}}
// 段差：足もとが 1 コマで 20cm 上がっても、体（と自分のカメラ）はなめらかに持ち上げる。上がり続ける間は遅れず、上がりきったあとも浮かない
function stepY(s,y,dt,gr){const d=y-s.y;s.y=y;if(!(Math.abs(d)<1.5)){s.o=s.v=0;return 0;}if(!(dt>0))return s.o;
  if(gr){s.o-=d;for(let n=Math.ceil(dt/.02),h=dt/n;n>0;n--){s.v-=s.o*100*h;s.o+=(s.v-20*s.o)*h;if(s.o*s.v>0)s.v*=Math.exp(-h*20);}s.o=cl(s.o,-.4,.4);}else{s.v=0;s.o*=Math.exp(-dt*14);}
  if(Math.abs(s.o)<.001&&Math.abs(s.v)<.01)s.o=s.v=0;return s.o;}
const _ps={y:NaN,o:0,v:0,t:-1};function plStep(dt){if(_ps.t!==G.time){_ps.t=G.time;if(VEH.cur||P.heldBy){_ps.y=NaN;_ps.o=_ps.v=0;}else stepY(_ps,P.pos.y,dt,P.onGround&&!(P.downT>0));}return _ps.o;}
// 隊員の体の向き：ねらう敵が替わっても、人が回れる速さで回る（ゆっくり追う間は遅れない）。向ききるまでは撃たない（can）
function turn(sk,q,n,dt){const y=sk.root.parent.rotation.y,up=q.gu>=0;
  if(q.yv===undefined||q.yr||G.time-q.yt>.5){if(!up)q.yo=0;q.yv=y+q.yo;q.yw=0;q.yr=0;}
  else if(up&&q.gu<=.34){q.yo=q.yv-y;q.yw=0;}
  else if(dt>1e-4){const e=wr(y-q.yv),f=cl(wr(y-q.yg)/dt,-1.5,1.5),m=up?5:q.I.aim?9.5:q.sp>1?7:3.4,v=cl(e*(q.I.aim||q.sp>1?16:7),-m,m)+f,a=95*dt;q.yw+=cl(v-q.yw,-a,a);let k=q.yw*dt;if(k*e>0&&Math.abs(k)>Math.abs(e)){k=e;q.yw=f;}q.yv+=k;q.yo=up?q.yv-y:wr(q.yv-y);if(Math.abs(q.yo)<.002)q.yo=0;} // 起き上がる間は、角度を折り返さない（四元数の符号が替わって、体が飛ぶ）
  q.yg=y;q.yt=G.time;n.yl=Math.abs(wr(q.yo));n.ylT=G.time;}
function update(sk,dt,st,old){if(!sk)return;let q=sk.sq;const rag=st.down||st.dead;
  if(!ok&&!bake()||!(st.n||st.me||st.rp)||st.fp||st.sit||st.crew||G.song&&!rag&&!(q&&(q.rd||q.gu>=0))){if(q&&q.on)leave(sk,q);return old(sk,dt,st);}
  if(!q)q=sk.sq=make(sk);info(q,st);if(st.n&&(st.n.m.gk||'ar')!==q.I.wp)fit(st.n,q.I.wp);{const a=sk.gp.rotation.x;q.pt=st.me||q.pt===undefined?a:q.pt+(a-q.pt)*(1-Math.exp(-dt*(st.rp?18:11)));q.I.pit=q.pt;}if(dt>.2)dt=.2;
  if(rag&&!q.rd&&(q.gu<0&&!q.dnW||st.dead||st.dn>q.dn0+.05)){ragStart(sk,q,st);if(q.hp<0)q.hp=q.I.hp;}q.dn0=st.dn;q.dnW=rag;
  if(q.rd){const R=q.rd,O=sk.root.parent;if(st.dead)R.dead=true;
    if(rag&&(st.dead||!(st.dn<.36&&!R.air&&R.t>.3))){R.sink=st.sink||0;if(R.sl){if(!R.sink&&Math.abs(O.position.y-R.ry)+Math.abs(O.position.x-R.rx)+Math.abs(O.position.z-R.rz)+Math.abs(wr(O.rotation.y-R.ra))<1e-4)return;}else ragStep(q,O,dt,st);ragPose(sk,q);return;}
    riseStart(sk,q);}
  if(!q.on)enter(sk,q);const O_=sk.root.parent;
  if(st.roll&&st.rollRel!=null){q.yo=wr(q.yo+wr(st.rollRel-q.yo)*(1-Math.exp(-dt*28)));q.yr=1;} // 転がる向きへ体を向ける
  else if(st.n)turn(sk,q,st.n,dt);
  else if(q.yo&&(q.gu<0||q.gu>.34)){const r=(q.yr?9:cl(Math.abs(q.yo)*4,1.5,5))*dt;q.yo=Math.abs(q.yo)<=r?0:q.yo-Math.sign(q.yo)*r;if(!q.yo)q.yr=0;}
  if(q.gN){const k=q.gN;q.gN=null;if(st.n&&!q.ge)gesOn(st.n,k);}
  if(q.gu>=0&&q.gu<.3)q.se.y=NaN;q.oy=(st.me?plStep(dt):st.n&&!NET.guest?stepY(q.se,O_.position.y,dt,!st.air):0)/O_.scale.x*(1-(q.hq||0));
  pose(sk,q,dt,st);}
// ---- 隊員の考え（ホストと 1 人のとき）：銃を向けてから撃つ、弾を入れかえる、止まって撃つ間はひざ立ち
const MAGN={ar:30,sg:6,sr:5},RLT={ar:2.0,sg:2.1,sr:2.3};
function tick(n,dt,lk){n.aT=lk&&n.downT<=0?Math.min(1,(n.aT||0)+dt*5):Math.max(0,(n.aT||0)-dt*1.2);if(n.rlT>0)n.rlT-=dt;if(n.upT>0)n.upT-=dt;if(n.downT>0)n.upT=.62;
  if(n.sgr===undefined)n.sgr=Math.random();const hs=Math.hypot(n.vel.x,n.vel.z);if(hs>.45||!n.onGround||n.downT>0||!lk){n.stT=0;n.kn=0;n.knC=0;}
  else{n.stT=(n.stT||0)+dt;if(!n.knC&&n.stT>.3){n.knC=1;const wp=n.wpn||'ar',d=Math.hypot(lk.pos.x-n.pos.x,lk.pos.z-n.pos.z);if(d>15&&d<130&&lk.pos.y-n.pos.y<d*.45&&n.sgr<(wp==='sr'?.95:wp==='rl'?.55:wp==='sg'?.2:.5))n.kn=kneelOk(n,lk)?1:0;}
    else if(n.kn&&Math.hypot(lk.pos.x-n.pos.x,lk.pos.z-n.pos.z)<9)n.kn=0;}}
// ひざ立ちの高さの銃から、敵の方が見えているか（植えこみや車のかげで撃たないように）
const _kO=new V3(),_kD=new V3();function kneelOk(n,e){const S=SOLDIER_S;_kO.set(n.pos.x,n.pos.y+1.08*S,n.pos.z);_kD.set(e.pos.x-_kO.x,e.pos.y+1.1*e.s-_kO.y,e.pos.z-_kO.z);const L=_kD.length()||1;_kD.divideScalar(L);_kO.addScaledVector(_kD,.5);const h=rayWorld(_kO,_kD,.3,Math.min(L,45));return !h.kind||h.kind==='enemy'||h.t>Math.min(L,45)-2;}
const can=n=>!(n.rlT>0)&&!(n.upT>.12)&&n.aT>=.9&&!(n.yl>.3&&G.time-n.ylT<.1);
// 撃ったとき。弾倉が空になったら入れかえる（その分と、向き直ってからねらう分、いつもの撃つ間をつめて、1 分に撃つ数と当てる傷は前と同じにする。60 秒の戦いを 6 組くらべた）
function fired(n,wp){n.shN=(n.shN|0)+1;const M=MAGN[wp];if(!M){if(wp==='rl'){n.rlT=n.rlD=Math.min(2.6,n.fireCd-.35);}return;}if(n.mg===undefined)n.mg=1+Math.random()*M|0;n.mg--;
  if(wp==='ar'){if(n.burst<=0)n.fireCd=rand(.30,.75);}else n.fireCd=wp==='sg'?rand(.62,1.05):rand(1,1.75);
  if(n.mg<=0&&(wp!=='ar'||n.burst<=0)){n.mg=M;n.rlT=n.rlD=RLT[wp];n.fireCd=n.rlT+.12;if(Math.random()<.22)chatter('ammo',n.name);}}
// 倒れた隊員：勢いのまま飛び、壁で止まり、すべって止まる。しばらく残してから、地面へ沈めて消す
const DEADT=14;function dead(n,dt){const v=n.vel;n.deadT-=dt;v.y-=28*dt;n.pos.addScaledVector(v,dt);if(v.x*v.x+v.z*v.z>.04||v.y<-2){const c=collide(n.pos,.5,.3);n.floor=c.floor;clampB(n.pos,.5);}
  if(n.pos.y<=n.floor){n.pos.y=n.floor;v.y=0;const k=Math.max(0,1-dt*6);v.x*=k;v.z*=k;}return sink(n);}
function sink(n){const m=n.m;if(n.deadT<=0){if(m.root.visible)m.root.visible=m.sh.visible=false;return .9;}return n.deadT<1.4?ez(1-n.deadT/1.4)*.75:0;}
// 自分が力尽きたとき（作戦失敗の表示が出るまでの間）：体が倒れる。一人称では目の高さを下げる
function meDie(dt){if(VR.on||VEH.cur||!TP.sk)return;const v=P.vel;v.y-=28*dt;P.pos.addScaledVector(v,dt);const c=collide(P.pos,.55,.3);clampB(P.pos,.5);P.floorY=c.floor;if(P.pos.y<=c.floor){P.pos.y=c.floor;v.y=0;const k=Math.max(0,1-dt*6);v.x*=k;v.z*=k;}
  player.position.copy(P.pos);pShadow.position.set(P.pos.x,c.floor+.04,P.pos.z);if(FP.on){P.downT=1;return;}if(player.visible)SKIN.update(TP.sk,dt,{me:1,hs:0,dead:true,down:true,dn:9,v,fl:c.floor});}
// 二人プレイ：隊員の構え・ひざ立ち・弾の入れかえ・銃の種類を 1 つの数で送る
const WL=['ar','rl','sg','sr'],bits=n=>(n.aT>.4?1:0)|(n.kn?2:0)|(n.rlT>0?4:0)|Math.max(0,WL.indexOf(n.wpn||wpn(n)))<<3,wpn=n=>n.extra?['ar','ar','rl','sg'][(n.name.length+(n.grp||0))%4]:'ar';
function net(n,b){if(b===undefined)return;n.aimd=b&1;n.kn=b&2?1:0;const w=WL[b>>3&3];n.wpn=w;if(b&4){if(!n.rlF){n.rlF=1;n.rlT=n.rlD=RLT[w]||2.4;}}else n.rlF=0;}
function netDead(n,dt){if(!n.dsk){n.dsk=1;n.deadT=DEADT;}n.deadT-=dt;return sink(n);}
return {say,face,fresh(){const k=TP.sk,q=k&&k.sq;if(q&&q.on)leave(k,q);},ges:(n,k,T)=>gesOn(n,k,T),RS:m=>RSN[m]||RSA,step:plStep,update,tick,can,fired,dead,bits,net,netDead,wpn,DEADT,GK,muz,fit,meDie,boom,get ok(){return ok;},dbg:{Q,P3,CP,feet}};
})();
