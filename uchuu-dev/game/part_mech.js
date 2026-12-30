// ================= 歩行兵器（二足のロボット）：当たった手ごたえ、外れる装甲板、倒したときの大爆発 =================
// 見た目と音だけ。傷の量、攻撃の間合い、まわりへの傷は変えない。変えたのは、見えている腕・頭・足にも弾が当たること（前は、胴と腰の球 2 つだけで、腕は弾がすり抜けていた）
// ・弾は、模型の面（細かさの 2 段目）に当て直して、その場所・向きに火花と光、こげ跡を出す。こげ跡は、その部位にくっついて動く（mchHit）
// ・耐久力が約 1 割へるごとに、最後に撃たれた所にいちばん近い装甲板が 1 枚外れて飛ぶ。半分をきると黒い煙、2 割 5 分をきると火と電気の火花（mchLive）。どれも残りの耐久力から決めるので、セーブと二人プレイの合図は要らない
// ・倒すと、体のあちこちで小さな爆発が続き、最後に手足と装甲が吹き飛ぶ大爆発（mchDie → mchBoom）。残った胴は、しばらく燃える
const MCH={ok:0,w:3,fn:0,ft:-1,die:[],fr:[],lb:[],wk:[],xf:[],T:null,C:null,PL:null,reach:0,now:false,bt:-9,bn:0,im:null,dk:null,pm:null,lm:null};
// 外れる装甲板：[部位, 箱の小さい角, 大きい角, 外れたあとに引っこめる向き, こげ具合, 飛ぶ向き, 薄い向き（0=x 1=y 2=z）]
const MCHP=[null,[3,[1.31,5.05,-.71],[2.29,5.35,.51],[0,-.30,0],.9,[.55,1,0],1],[4,[-2.29,5.05,-.71],[-1.31,5.35,.51],[0,-.30,0],.9,[-.55,1,0],1],
  [0,[.10,3.94,.5],[1.15,4.94,1.28],[0,0,-.16],.95,[.45,.35,1],2],[0,[-1.15,3.94,.5],[-.10,4.94,1.28],[0,0,-.16],.95,[-.45,.35,1],2],[0,[-.62,4.04,-1.82],[.62,4.88,-1.68],[0,0,.15],.95,[0,.3,-1],2],
  [1,[1.16,2.1,-.78],[1.29,3,.06],[-.14,0,0],.9,[1,.3,0],0],[2,[-1.29,2.1,-.78],[-1.16,3,.06],[.14,0,0],.9,[-1,.3,0],0],[0,[-.46,2.78,.32],[.46,3.58,.84],[0,0,-.36],.9,[0,.2,1],2],
  [1,[.56,1.73,-1.28],[1.2,2.37,-.98],[0,0,.2],.9,[0,.2,-1],2],[2,[-1.2,1.73,-1.28],[-.56,2.37,-.98],[0,0,.2],.9,[0,.2,-1],2]];
// 弾が当たる球（胴と腰の 2 つは前のまま）：[動く部品の番号, x, y, z, 半径]。部品：0 腰、1 上半身、2・3 腕、4〜6 右のもも・すね・足、7〜9 左
const MCHS=[[1,0,5.5,.7,.55],[1,.5,5.5,-1.42,.4],[1,-.5,5.5,-1.42,.4],[1,0,4.5,-1.15,.85],[2,1.8,4.62,-.1,.8],[2,1.95,3.71,.38,.55],[2,1.9,3.22,1.74,.5],[2,1.9,3.25,2.85,.42],[3,-1.8,4.62,-.1,.8],[3,-2.06,3.71,.34,.55],[3,-2,3.24,1.55,.55],[3,-1.9,3.2,2.6,.42],
  [4,1,2.65,-.3,.52],[5,.95,1.9,-.85,.45],[5,.93,1,-.2,.42],[6,.9,.25,.25,.5],[6,.9,.15,.95,.42],[7,-1,2.65,-.3,.52],[8,-.95,1.9,-.85,.45],[8,-.93,1,-.2,.42],[9,-.9,.25,.25,.5],[9,-.9,.15,.95,.42]];
const MCHD={k:2,d:[.13,.13,.13],c:[.30,.31,.31],a:.55,z:1.05,t:.62},mchG=(e,j)=>((e.gone||0)>>(j+3))&1; // 塗装のかけらと、うすい煙（part_dust.js の部品で描く）

// ---- 模型を読んだとき（part_en.js の enLoad から。画面の計算へ渡す前）：板の番号を書きこみ、弾を当てる面と、ちぎれる手足・板の形を切り出す
function mchGeo(h,lod){const g=lod[1],at=g.attributes,P=at.position.array,A=at.aL.array,I=g.index.array,nv=P.length/3,E=.008;
  for(let i=0;i<nv;i++)for(let j=1;j<11;j++){const q=MCHP[j],a=q[1],b=q[2],x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(A[i*4]===q[0]&&x>=a[0]-E&&x<=b[0]+E&&y>=a[1]-E&&y<=b[1]+E&&z>=a[2]-E&&z<=b[2]+E){A[i*4+2]=j;break;}}
  const nt=I.length/3,pc=new Uint8Array(nt),pl=new Uint8Array(nt),key=[],mid=v=>{const a=A[v*4+1];return a>230?2:a>127?1:0;};
  for(let t=0;t<nt;t++){const a=I[t*3],b=I[t*3+1],c=I[t*3+2],p=A[a*4],s=Math.round((mid(a)+mid(b)+mid(c))/3),cx=(P[a*3]+P[b*3]+P[c*3])/3,cy=(P[a*3+1]+P[b*3+1]+P[c*3+1])/3,cz=(P[a*3+2]+P[b*3+2]+P[c*3+2])/3;
    pc[t]=p===0?(cy<3.55?0:1):p===3?2:p===4?3:p===1?4+s:7+s;pl[t]=A[a*4+2]===A[b*4+2]&&A[b*4+2]===A[c*4+2]?A[a*4+2]:0;let m=0;const X=clamp((cx+3)*170|0,0,1023),Y=clamp(cy*150|0,0,1023),Z=clamp((cz+3)*150|0,0,1023);for(let k=9;k>=0;k--)m=m*8+((X>>k&1)<<2|(Y>>k&1)<<1|(Z>>k&1));key.push([pc[t],m,t]);}
  key.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const T=MCH.T=new Float32Array(nt*9),L=MCH.PL=new Uint8Array(nt),C=MCH.C=[];let cur=null;
  key.forEach(([p,,t],n)=>{if(!cur||cur.p!==p||cur.n>=16){cur={p,s:n,n:0,b:[1e9,1e9,1e9,-1e9,-1e9,-1e9]};C.push(cur);}cur.n++;L[n]=pl[t];for(let k=0;k<3;k++){const v=I[t*3+k]*3;for(let c=0;c<3;c++){const x=T[n*9+k*3+c]=P[v+c];if(x<cur.b[c])cur.b[c]=x;if(x>cur.b[c+3])cur.b[c+3]=x;}}});
  // 切り出す形。部位の番号は 0 にして、脚の計算を通さない（休みの姿のまま、行列だけで動かす）
  const cut=(f,keep)=>{const M=new Map(),V=[],J=[];for(let t=0;t<nt;t++)if(f(pc[t],pl[t]))for(let k=0;k<3;k++){const v=I[t*3+k];if(!M.has(v)){M.set(v,V.length);V.push(v);}J.push(M.get(v));}
    const q=new THREE.BufferGeometry(),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const k in at){const a=at[k],n=a.itemSize,o=new a.array.constructor(V.length*n);V.forEach((v,i)=>{for(let c=0;c<n;c++)o[i*n+c]=a.array[v*n+c];});q.setAttribute(k,new THREE.BufferAttribute(o,n,a.normalized));}
    const a=q.attributes.aL.array,p=q.attributes.position.array;for(let i=0;i<V.length;i++){a[i*4]=0;a[i*4+1]=0;if(!keep)a[i*4+2]=0;a[i*4+3]=0;for(let c=0;c<3;c++){lo[c]=Math.min(lo[c],p[i*3+c]);hi[c]=Math.max(hi[c],p[i*3+c]);}}
    q.setIndex(new THREE.BufferAttribute(new Uint16Array(J),1));q.boundingSphere=new THREE.Sphere(new V3(),9);q.userData.keep=true;q.userData.c=lo.map((v,i)=>(v+hi[i])/2);q.userData.h=lo.map((v,i)=>(hi[i]-v)/2);return q;};
  MCH.pg=[null];MCH.pp=[0];for(let j=1;j<11;j++){MCH.pg.push(cut((p,l)=>l===j,false));const n=new Uint16Array(10);for(let t=0;t<nt;t++)if(pl[t]===j)n[pc[t]]++;MCH.pp.push(n.indexOf(Math.max(...n)));}
  MCH.lg=[cut(p=>p===2,true),cut(p=>p===3,true),cut(p=>p>3&&p<7,true),cut(p=>p>6,true)];MCH.lp=[2,3,5,8]; // 右腕、左腕、右脚、左脚と、その動く部品
  MCH.h=h;let R=0;for(const q of MCHS)R=Math.max(R,Math.hypot(q[1],q[2],q[3])+q[4]);MCH.reach=R+.45;}
function mchMesh(A){const n=MOB?6:10;MCH.pm=MCH.pg.map((g,j)=>g?mchInst(g,A.m,n):null);MCH.lm=MCH.lg.map(g=>mchInst(g,A.m,MOB?4:6));MCH.ok=1;}
function mchInst(g,m,n){const o=enInst(g,m,n);o.geometry.userData.c=g.userData.c;o.receiveShadow=true;o.name='mchPart';return o;}
// 板の引っこめ方を、計算式へ渡す（4 つ目は、こげ具合。0 番の 4 つ目が 1 なら歩行兵器、0 ならドローン）
const mchUni=k=>({value:Array.from({length:12},(_,j)=>{const q=k==='ROBOT'&&MCHP[j];return q?new THREE.Vector4(q[3][0],q[3][1],q[3][2],q[4]):new THREE.Vector4(0,0,0,!j&&k==='ROBOT'?1:0);})});

// ---- いま描いている姿の、部品ごとの行列。part_en.js の計算式（enPose）と同じ計算を、動く部品 10 個について行う
const _ck=[0,0,0],_cL=[{},{}],_cV=new V3(),_cW=new V3(),_cQ=new Q(),_cM=new M4(),_cI=new M4(),_cS=new V3();
function mchKeep(A){(A.ep||(A.ep=new Float32Array(16),A.mx=new M4(),A.pm=[],A.pi=[],A.ip=new Uint32Array(10),A.ep)).set(EP);A.mx.copy(_m2);A.pu=EN.f;}
const mchFresh=A=>A&&A.ep&&EN.f-A.pu<3;
function mchLeg(E,i,L){const q=MCH.h.piv[i],H=q.h,K=q.k,F=q.a,O=ENS[5],a3=[K[0]-H[0],K[1]-H[1],K[2]-H[2]],b3=[F[0]-K[0],F[1]-K[1],F[2]-K[2]],ul=Math.hypot(a3[0],a3[2]),ux=a3[0]/ul,uz=a3[2]/ul,ph=E[0]+(q.ph||0),am=E[1],l=Math.sin(ph)*O.st*am,k=l+Math.max(0,Math.cos(ph))*O.li*am,v=i===1?Math.max(E[15],0):Math.max(-E[15],0);
  const c0=Math.cos(l),s0=Math.sin(l),c1=Math.cos(k),s1=Math.sin(k),gz=H[2]+a3[2]*c0-a3[1]*s0+b3[2]*c1-b3[1]*s1+v*.55,gy=H[1]+a3[2]*s0+a3[1]*c0+b3[2]*s1+b3[1]*c1+v*1.25;
  _cV.set(F[0]-E[13],gy-1.2-E[7],gz-E[11]).applyQuaternion(_cQ.set(-E[4],-E[5],-E[6],Math.sqrt(Math.max(0,1-E[4]*E[4]-E[5]*E[5]-E[6]*E[6]))));const Dx=_cV.x-H[0],Dy=_cV.y+1.2-H[1],Dz=_cV.z-H[2],hd=Dx*ux+Dz*uz,r2=Math.max(hd*hd+Dy*Dy,.01);
  const ax=ul,ay=a3[1],bx=b3[0]*ux+b3[2]*uz,by=b3[1],aa=ax*ax+ay*ay,bb=bx*bx+by*by,c=clamp((r2-aa-bb)/(2*Math.sqrt(aa*bb)),-.985,.9995),s=-Math.sqrt(1-c*c),f=Math.sqrt(bb/aa),b1x=(ax*c-ay*s)*f,b1y=(ax*s+ay*c)*f,wx=ax+b1x,wy=ay+b1y;
  const qx=(bx*b1x+by*b1y)/bb,qy=(bx*b1y-by*b1x)/bb;let lx=wx*hd+wy*Dy,ly=wx*Dy-wy*hd;const n=Math.hypot(lx,ly);lx/=n;ly/=n;const e=(Dx-F[0]+H[0])/Math.max(-Dy,.5),cc=1/Math.sqrt(1+e*e);
  L.H=H;L.K=K;L.F=F;L.ux=ux;L.uz=uz;L.lx=lx;L.ly=ly;L.sx=lx*qx-ly*qy;L.sy=lx*qy+ly*qx;L.c=cc;L.s=e*cc;L.a3=a3;L.b3=b3;}
// 縦の面の中で回す（計算式の enM。横へは回さない）
function mchRot(L,x,y,z,qx,qy,o){const a=x*L.ux+z*L.uz,h=z*L.ux-x*L.uz,w=a*qx-y*qy;o[0]=w*L.ux-h*L.uz;o[1]=a*qy+y*qx;o[2]=w*L.uz+h*L.ux;return o;}
const _ckA=[0,0,0],_ckB=[0,0,0];
function mchFwd(E,i,x,y,z){ // 休みの姿の点 → いまの姿の点（模型の単位）
  if(i>3){const L=_cL[i>6?1:0],s=(i-4)%3,H=L.H;if(s===0){mchRot(L,x-H[0],y-H[1],z-H[2],L.lx,L.ly,_ckA);x=_ckA[0];y=_ckA[1];z=_ckA[2];}
      else{mchRot(L,L.a3[0],L.a3[1],L.a3[2],L.lx,L.ly,_ckB);if(s===1){const K=L.K;mchRot(L,x-K[0],y-K[1],z-K[2],L.sx,L.sy,_ckA);}else{const F=L.F;mchRot(L,L.b3[0],L.b3[1],L.b3[2],L.sx,L.sy,_ckA);_cV.set(x-F[0],y-F[1],z-F[2]).applyQuaternion(_cQ.set(-E[4],-E[5],-E[6],E.w));_ckA[0]+=_cV.x;_ckA[1]+=_cV.y;_ckA[2]+=_cV.z;}x=_ckA[0]+_ckB[0];y=_ckA[1]+_ckB[1];z=_ckA[2]+_ckB[2];}
      const X=x*L.c-y*L.s;y=x*L.s+y*L.c+H[1];x=X+H[0];z+=H[2];}
  else if(i>1){const q=MCH.h.piv[i+1],H=q.h,l=-(Math.sin(E[0]+(q.ph||0))*ENS[5].st*E[1]*.35+E[14]),c=Math.cos(l),s=Math.sin(l),Y=y-H[1],Z=z-H[2];y=c*Y-s*Z+H[1];z=s*Y+c*Z+H[2]-(i===2?E[10]:0);}
  if(i>0&&i<4){const hy=ENS[5].hd[2],hz=ENS[5].hd[3],a=E[8],b=E[9],Y=y-hy,Z=z-hz,c=Math.cos(a),s=Math.sin(a),y1=c*Y-s*Z,z1=s*Y+c*Z,C=Math.cos(b),S=Math.sin(b);y=y1+hy;const X=C*x+S*z1;z=C*z1-S*x+hz;x=X;}
  _cV.set(x,y-1.2,z).applyQuaternion(_cQ.set(E[4],E[5],E[6],E.w));_ck[0]=_cV.x+E[13];_ck[1]=_cV.y+1.2+E[7];_ck[2]=_cV.z+E[11];return _ck;}
function mchMat(e){const A=e.A;if(!mchFresh(A))return null;if(A.pq===A.pu)return A.pm;A.pq=A.pu;const E=A.ep;E.w=Math.sqrt(Math.max(0,1-E[4]*E[4]-E[5]*E[5]-E[6]*E[6]));mchLeg(E,1,_cL[0]);mchLeg(E,2,_cL[1]);
  for(let i=0;i<10;i++){const M=A.pm[i]||(A.pm[i]=new M4(),A.pi[i]=new M4(),A.pm[i]),m=_cM.elements;let k=mchFwd(E,i,0,3,0);const x=k[0],y=k[1],z=k[2];k=mchFwd(E,i,1,3,0);m[0]=k[0]-x;m[1]=k[1]-y;m[2]=k[2]-z;k=mchFwd(E,i,0,4,0);m[4]=k[0]-x;m[5]=k[1]-y;m[6]=k[2]-z;k=mchFwd(E,i,0,3,1);m[8]=k[0]-x;m[9]=k[1]-y;m[10]=k[2]-z;m[3]=m[7]=m[11]=0;m[15]=1;m[12]=x-3*m[4];m[13]=y-3*m[5];m[14]=z-3*m[6];M.multiplyMatrices(A.mx,_cM);}
  return A.pm;}
// 模型の点（部品 i、休みの姿）→ 世界の点。姿が古いとき（画面の外）は、立っている形で近似する
function mchPt(e,i,x,y,z,o){const M=mchMat(e);if(M)return o.set(x,y,z).applyMatrix4(M[i]);if(e.cq)return o.set(x*e.s,(y-1.2)*e.s,z*e.s).applyQuaternion(e.cq).add(e.cp);const fx=Math.sin(e.yaw),fz=Math.cos(e.yaw),s=e.s;return o.set(e.pos.x+(x*fz+z*fx)*s,e.pos.y+y*s,e.pos.z+(z*fz-x*fx)*s);}
// 弾が当たる球：腕、頭、脚、足（enemySpheres から）
function mchSph(e,out,n){const A=e.A,f=mchFresh(A),k=f?A.pu:-1,B=A&&(A.ls||(A.ls=new Float32Array(MCHS.length*3)));if(!B||!f||A.lf!==k){for(let i=0;i<MCHS.length;i++){const q=MCHS[i];mchPt(e,q[0],q[1],q[2],q[3],_cW);if(B){B[i*3]=_cW.x;B[i*3+1]=_cW.y;B[i*3+2]=_cW.z;}else if(n+i<out.length){out[n+i].c.copy(_cW);out[n+i].r=q[4]*e.s;}}if(A)A.lf=k;}
  if(B)for(let i=0;i<MCHS.length&&n+i<out.length;i++){out[n+i].c.set(B[i*3],B[i*3+1],B[i*3+2]);out[n+i].r=MCHS[i][4]*e.s;}return Math.min(out.length,n+MCHS.length);}
// 弾の線を、模型の面に当てる。o から d の向きへ、tmax まで。当たらなければ、線にいちばん近い面のふちへ寄せる（球には当たっているので、手ごたえは必ず出す）
const MCR={t:0,p:0,x:0,y:0,z:0,nx:0,ny:0,nz:0,pl:0};
function mchRay(e,o,d,tmax){const M=mchMat(e);if(!M||!MCH.T)return false;const A=e.A,T=MCH.T;let best=tmax,hit=-1,pp=-1,R=null,nb=1e9,nn=-1,ox=0,oy=0,oz=0,dx=0,dy=0,dz=0;
  for(const c of MCH.C){if(c.p!==pp){pp=c.p;R=A.pi[pp];if(A.ip[pp]!==A.pu){A.ip[pp]=A.pu;R.copy(M[pp]).invert();}const m=R.elements;ox=m[0]*o.x+m[4]*o.y+m[8]*o.z+m[12];oy=m[1]*o.x+m[5]*o.y+m[9]*o.z+m[13];oz=m[2]*o.x+m[6]*o.y+m[10]*o.z+m[14];dx=m[0]*d.x+m[4]*d.y+m[8]*d.z;dy=m[1]*d.x+m[5]*d.y+m[9]*d.z;dz=m[2]*d.x+m[6]*d.y+m[10]*d.z;}
    const b=c.b;let a0=0,a1=best;{const i=1/(dx||1e-9),u=(b[0]-ox)*i,v=(b[3]-ox)*i;a0=Math.max(a0,Math.min(u,v));a1=Math.min(a1,Math.max(u,v));}{const i=1/(dy||1e-9),u=(b[1]-oy)*i,v=(b[4]-oy)*i;a0=Math.max(a0,Math.min(u,v));a1=Math.min(a1,Math.max(u,v));}{const i=1/(dz||1e-9),u=(b[2]-oz)*i,v=(b[5]-oz)*i;a0=Math.max(a0,Math.min(u,v));a1=Math.min(a1,Math.max(u,v));}
    if(a0>a1){if(hit<0){const x=(b[0]+b[3])/2-ox,y=(b[1]+b[4])/2-oy,z=(b[2]+b[5])/2-oz,l=dx*dx+dy*dy+dz*dz,t=clamp((x*dx+y*dy+z*dz)/l,0,tmax),q=(x-dx*t)**2+(y-dy*t)**2+(z-dz*t)**2;if(q<nb){nb=q;nn=c.s+(c.n>>1);}}continue;}
    for(let k=c.s;k<c.s+c.n;k++){const i=k*9,e1x=T[i+3]-T[i],e1y=T[i+4]-T[i+1],e1z=T[i+5]-T[i+2],e2x=T[i+6]-T[i],e2y=T[i+7]-T[i+1],e2z=T[i+8]-T[i+2],px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,D=e1x*px+e1y*py+e1z*pz;if(D>-1e-12&&D<1e-12)continue;const f=1/D,sx=ox-T[i],sy=oy-T[i+1],sz=oz-T[i+2],u=(sx*px+sy*py+sz*pz)*f;if(u<0||u>1)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=(dx*qx+dy*qy+dz*qz)*f;if(v<0||u+v>1)continue;const t=(e2x*qx+e2y*qy+e2z*qz)*f;if(t>0&&t<best){best=t;hit=k;MCR.p=pp;MCR.x=ox+dx*t;MCR.y=oy+dy*t;MCR.z=oz+dz*t;}}}
  const k=hit<0?nn:hit;if(k<0)return false;const i=k*9;if(hit<0){for(const c of MCH.C)if(k>=c.s&&k<c.s+c.n)MCR.p=c.p;MCR.x=(T[i]+T[i+3]+T[i+6])/3;MCR.y=(T[i+1]+T[i+4]+T[i+7])/3;MCR.z=(T[i+2]+T[i+5]+T[i+8])/3;}
  const ax=T[i+3]-T[i],ay=T[i+4]-T[i+1],az=T[i+5]-T[i+2],bx=T[i+6]-T[i],by=T[i+7]-T[i+1],bz=T[i+8]-T[i+2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const l=Math.hypot(nx,ny,nz)||1;MCR.nx=nx/l;MCR.ny=ny/l;MCR.nz=nz/l;MCR.pl=MCH.PL[k];MCR.t=best;return true;}

// ---- 当たった瞬間の光と火花。1 回の当たりを、とがった光 1 枚、火花 24 本、塗装と鉄のかけら 8 枚で描く。動きは頂点の計算式、描画は全部で 1 回
const MCIN=MOB?30:48,MCIQ=33;
const MI_VS=`attribute vec4 aR,iP,iD,iE;attribute float aK;uniform float uT,uM;varying vec4 vP;varying vec3 vC;
#include <fog_pars_vertex>
${FAR_LIT}
void main(){vec4 mvPosition=vec4(0.,0.,1.,1.);vP=vec4(0.);vC=vec3(0.);float t=uT-iD.w,life=iE.y,S=iP.w,K=iE.z;
 if(t>=0.&&t<life){vec2 q=position.xy;vec3 A=normalize(iD.xyz);vec4 r=fract(aR+iE.x*vec4(.731,.419,.573,.287));float px=uM/projectionMatrix[1][1];
  if(aK<.5){float T=.075+.03*K,k=t/T;vec4 c=viewMatrix*vec4(iP.xyz,1.);float L=-c.z;if(k<1.&&L>.4){float a=iE.x*39.,R=S*mix(.92,1.42,sqrt(k)),f=1.-min(.5,.6*S/L);c.xyz*=f;c.xy+=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a))*R*f;mvPosition=c;vP=vec4(q,k,1.);vC=vec3(iE.x,(1.-k*k)*smoothstep(.8,3.,L),0.);}}
  else{float ph=r.x*6.2832,th=mix(.08,1.5,pow(r.y,.75));vec3 X=normalize(abs(A.y)<.9?vec3(-A.z,0.,A.x):vec3(0.,A.z,-A.y)),d=A*cos(th)+(X*cos(ph)+cross(A,X)*sin(ph))*sin(th);
   if(aK<24.5){float lf=mix(.13,.60,r.w*r.w)*(.85+.35*K),v=mix(5.,27.,r.z*r.z)*(.45+.55*sqrt(S)),s=max(0.,t-.032),e1=(1.-exp(-2.6*t))/2.6,e0=(1.-exp(-2.6*s))/2.6;if(t<lf&&fract(r.x*7.7+r.z)<.55+.45*min(1.,S*.7)){
     vec3 p=iP.xyz+d*v*e1-vec3(0.,9.*t*t,0.),o=iP.xyz+d*v*e0-vec3(0.,9.*s*s,0.);p.y=max(p.y,iE.w+.04);o.y=max(o.y,iE.w+.04);vec3 h=(viewMatrix*vec4(p,1.)).xyz,y=(viewMatrix*vec4(o,1.)).xyz;
     if(h.z<-.4&&y.z<-.4){float w=S*.013*mix(.6,1.4,r.x),W=max(w,-px*.95*h.z);vec2 f=h.xy-y.xy;float L=length(f);f=L>1e-4?f/L:vec2(0.,1.);vec3 c=q.x>0.?h:y;c.xy+=f*(q.x*W)+vec2(-f.y,f.x)*(q.y*W);mvPosition=vec4(c,1.);vP=vec4(q.x*.5+.5,q.y,1.-t/lf,2.);vC=vec3(.55+.6*r.w,mix(1.,w/W,.3),0.);}}}
   else{float lf=life*(.55+.45*r.w),v=mix(2.5,10.,r.z)*(.5+.5*sqrt(S)),e=(1.-exp(-1.2*t))/1.2;vec3 p=iP.xyz+d*v*e-vec3(0.,9.*t*t,0.);if(t<lf){float gd=step(p.y,iE.w+.04);p.y=max(p.y,iE.w+.04);vec3 a=normalize(r.xyz-.499),b=normalize(cross(a,vec3(.31,.9,.2)));float an=r.w*6.28+t*mix(9.,30.,r.x)*(1.-gd);vec3 Y=b*cos(an)+cross(a,b)*sin(an);a=mix(a,vec3(a.x,.05,a.z),gd);
     float z=-(viewMatrix*vec4(p,1.)).z,w=min(S,1.7)*mix(.02,.075,r.w*r.w),W=max(w,px*.9*z);if(z>.5){mvPosition=viewMatrix*vec4(p+(Y*q.x+a*q.y*.7)*W,1.);vec3 N=normalize(cross(Y,a));vP=vec4(q,min(1.,(1.-t/lf)*5.)*mix(1.,w/W,.7),3.);vC=(r.y<.5?vec3(.40,.41,.41):r.y<.8?vec3(.12,.12,.125):vec3(.46,.25,.03))*(mix(F_GD,F_SK,N.y*.5+.5)+F_SC*.6*abs(dot(N,fSun)));}}}}
 }
 gl_Position=mvPosition.z<0.?projectionMatrix*mvPosition:vec4(2.,2.,2.,1.);
#include <fog_vertex>
}`,MI_FS=`varying vec4 vP;varying vec3 vC;
#include <fog_pars_fragment>
void main(){float al,ad;vec3 c;
 if(vP.w<1.5){vec2 p=vP.xy;float l=length(p);if(l>1.)discard;float a=atan(p.y,p.x),s=vC.x*17.,f=.5+.5*sin(a*3.+s),g=.5+.5*sin(a*5.-s*2.3),h=.5+.5*sin(a*8.+s*3.1),f2=f*f,g2=g*g,h4=h*h*h*h,k=f2*f2*f2*f+.8*g2*g2*g2*g2*g2*g+.5*h4*h4*h4*h,R=.24+.76*min(1.,k);al=pow(clamp(1.-l/R,0.,1.),1.6)+.9*exp(-l*l*42.);al*=vC.y;if(al<.01)discard;c=mix(vec3(1.,.42,.09),vec3(1.,.90,.68),clamp(al*1.1,0.,1.))*2.6;al=min(al,1.);ad=.5;}
 else if(vP.w<2.5){al=(1.-vP.y*vP.y)*mix(.08,1.,vP.x*vP.x)*vC.x*vC.y*smoothstep(0.,.25,vP.z);c=mix(vec3(1.,.24,.04),vec3(1.,.78,.42),clamp(vP.z*1.25+vP.x*.35-.45,0.,1.))*2.5;ad=.3;if(al<.01)discard;}
 else{vec2 p=abs(vP.xy);if(p.x+p.y*.6>1.1)discard;al=vP.z;c=vC;ad=1.;}
 gl_FragColor=vec4(c,1.);
#include <fog_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*al,al*ad);
}`;
// ---- こげ跡：部位にくっついて動く板。撃った直後は、ふちが赤く焼けている
const MCDN=MOB?48:80;
const MD_VS=`attribute vec4 iP,iX,iY;uniform float uT;varying vec4 vP;varying vec3 vL;
#include <fog_pars_vertex>
${FAR_LIT}
void main(){vec4 mvPosition=viewMatrix*vec4(iP.xyz+iX.xyz*position.x+iY.xyz*position.y,1.);float L=-mvPosition.z;mvPosition.xyz*=1.-.05/max(L,1.)-.0012;vP=vec4(position.xy,uT-iX.w,iP.w);vec3 N=normalize(cross(iX.xyz,iY.xyz));vL=mix(F_GD,F_SK,N.y*.5+.5)+F_SC*max(dot(N,fSun),0.)*iY.w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,MD_FS=`varying vec4 vP;varying vec3 vL;
#include <fog_pars_fragment>
void main(){vec2 p=vP.xy;float r=length(p),a=atan(p.y,p.x),s=vP.w*31.,n=.5+.5*sin(a*3.+s)*sin(a*5.-s*1.7),m=.5+.5*sin(a*11.+s*2.1)*sin(a*7.-s),so=smoothstep(.62+.36*n*m,.12,r)*.86,co=smoothstep(.25+.05*m,.19,r),ri=smoothstep(.40+.10*n,.30,r)*(1.-co),h=exp(-vP.z*2.6);
 float al=max(so,max(co,ri*.9));if(al<.02)discard;vec3 c=mix(vec3(.020,.018,.017),vec3(.36,.36,.37),ri*.65)*vL;c=mix(c,vec3(.004),co);c+=(mix(vec3(1.,.16,.02),vec3(1.,.55,.18),h)*ri+vec3(1.,.42,.10)*co*.8)*2.2*h;
 gl_FragColor=vec4(c,al);
#include <fog_fragment>
}`;
function mchInit(){const U=SB.m.material.uniforms,mk=(P,I,at,n,st,vs,fs,p,nm)=>{const g=new THREE.InstancedBufferGeometry(),b=new THREE.InstancedInterleavedBuffer(new Float32Array(n*st),st,1);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);at.forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(b,4,i*4)));g.instanceCount=0;g.userData.keep=true;
    const m=new THREE.Mesh(g,farMat(vs,fs,{u:{uT:U.uT,uM:U.uM},p:Object.assign({transparent:true,depthWrite:false,side:THREE.DoubleSide},p)}));m.frustumCulled=false;m.visible=false;m.matrixAutoUpdate=false;m.name=nm;scene.add(m);return {m,g,b,a:b.array,e:new Float32Array(n),n,up:0};};
  const P=[],K=[],R=[],I=[];for(let i=0;i<MCIQ;i++){const r=[sbR(),(i*.618+sbR()*.3)%1,sbR(),sbR()];for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(x,y,0);K.push(i);R.push(...r);}I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);}
  MCH.im=mk(P,I,['iP','iD','iE'],MCIN,12,MI_VS,MI_FS,{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor},'mchHit');MCH.im.g.setAttribute('aK',new THREE.Float32BufferAttribute(K,1));MCH.im.g.setAttribute('aR',new THREE.Float32BufferAttribute(R,4));MCH.im.m.renderOrder=5;
  MCH.dk=mk([-1,-1,0,1,-1,0,1,1,0,-1,1,0],[0,1,2,0,2,3],['iP','iX','iY'],MCDN,12,MD_VS,MD_FS,{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4},'mchMark');MCH.dk.r=new Array(MCDN).fill(null);MCH.dk.m.renderOrder=2;MCH.di=0;}
// 火花を 1 つ。S：大きさ m、K：0 ふつう〜1 大きい（光と火花が長い）
function mchSpark(x,y,z,nx,ny,nz,S,K){const Q=MCH.im;if(!Q)return;const T=SB.T,e=Q.e;let i=0,w=1e9;for(let j=0;j<MCIN;j++){if(e[j]<=T){i=j;break;}if(e[j]<w){w=e[j];i=j;}}const a=Q.a,o=i*12,L=.75+.35*(K||0);a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=S;a[o+4]=nx;a[o+5]=ny+1e-4;a[o+6]=nz;a[o+7]=T;a[o+8]=sbR();a[o+9]=L;a[o+10]=K||0;a[o+11]=groundY(x,z);e[i]=T+L;Q.up=1;}
function mchMark(e,R){const D=MCH.dk;if(!D)return;let i=-1;const T=SB.T;for(let j=0;j<MCDN;j++){const q=D.r[j];if(!q){i=j;break;}}if(i<0){i=MCH.di;MCH.di=(MCH.di+1)%MCDN;}
  const a=sbR()*6.283;let ux=Math.abs(MCR.ny)<.9?-MCR.nz:0,uy=Math.abs(MCR.ny)<.9?0:MCR.nz,uz=Math.abs(MCR.ny)<.9?MCR.nx:-MCR.ny;const l=Math.hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;const vx=MCR.ny*uz-MCR.nz*uy,vy=MCR.nz*ux-MCR.nx*uz,vz=MCR.nx*uy-MCR.ny*ux,c=Math.cos(a)*R,s=Math.sin(a)*R;
  D.r[i]={e,p:MCR.p,pl:MCR.pl,x:MCR.x+MCR.nx*.012,y:MCR.y+MCR.ny*.012,z:MCR.z+MCR.nz*.012,X:[ux*c+vx*s,uy*c+vy*s,uz*c+vz*s],Y:[vx*c-ux*s,vy*c-uy*s,vz*c-uz*s],t:T,s:sbR(),su:1};}
const mchLose=(e,j)=>{const D=MCH.dk;if(D)for(let i=0;i<MCDN;i++){const q=D.r[i];if(q&&q.e===e&&(j<0||q.pl===j))D.r[i]=null;}};

// ---- 弾が当たった（part_spl.js の bleed から）。n：強さ（散弾の 1 粒 5、小銃 14、車両の機銃 24、狙撃銃 30、隊員 4、爆発 12〜26）
const _chp=new V3(),_chn=new V3(),_cho=new V3();
function mchHit(e,p,dir,n){const c=camera.position,L=Math.hypot(p.x-c.x,p.y-c.y,p.z-c.z);if(L>260||!MCH.im)return;if(MCH.ft!==EN.f){MCH.ft=EN.f;MCH.fn=0;}const k=++MCH.fn,A=e.A,q=_chp.copy(p),N=_chn.copy(dir).negate();
  const ok=k<9&&mchRay(e,_cho.copy(p).addScaledVector(dir,-6),dir,40);if(ok){const M=A.pm[MCR.p];q.set(MCR.x,MCR.y,MCR.z).applyMatrix4(M);N.set(MCR.nx,MCR.ny,MCR.nz).transformDirection(M);if(N.dot(dir)>0)N.negate();if(!A.lh)A.lh=[0,0,0,0,0];A.lh[0]=MCR.x;A.lh[1]=MCR.y;A.lh[2]=MCR.z;A.lh[3]=MCR.p;A.lh[4]=SB.T;}
  if(k>6)return;const S=1.35*Math.sqrt(n/14)*(1+clamp((L-14)/45,0,1.2)),d=N.dot(dir),x=dir.x-1.5*d*N.x,y=dir.y-1.5*d*N.y+.12,z=dir.z-1.5*d*N.z; // 火花は、はね返る向きへ
  mchSpark(q.x+N.x*.06,q.y+N.y*.06,q.z+N.z*.06,x*.55+N.x*.6,y*.55+N.y*.6,z*.55+N.z*.6,S*1.05,n>20?.6:n>9?.25:0);
  if(k<4&&L<120&&(n>=10||sbR()<.5))duAdd(q.x,q.y,q.z,N.x,N.y+.1,N.z,S*1.15,MCHD,n>20?1:.8);
  if(ok&&!mchG(e,MCR.pl)&&(n>9||sbR()<.45))mchMark(e,clamp(.085*Math.sqrt(n/14)*(.85+.4*sbR())*(n>20?1.15:1.3),.045,.2));
  if(ok&&!e.dead){const fx=Math.sin(e.yaw),fz=Math.cos(e.yaw),lx=dir.x*fz-dir.z*fx,lz=dir.x*fx+dir.z*fz,f=Math.min(1.6,Math.sqrt(n/14))*.55;A.W[7]=clamp(A.W[7]+(MCR.z*lx-MCR.x*lz)*f*.95,-5,5);A.W[6]=clamp(A.W[6]+(MCR.y-3.4)*lz*f*.55,-5,5);A.W[1]=clamp(A.W[1]-lx*(MCR.y-1.5)*f*.15,-4,4);A.ht=1.6;}} // 当たった所を押されて、上半身がねじれ、のけぞる

// 当たった音：厚い鉄の板の「ガンッ」。強い弾（狙撃銃、砲、爆発）は、低く長く鳴る（part_evo.js の evHit から。force：隊員 3、小銃 4、散弾 6、狙撃銃 12、小数は車両の機銃）
function mchSnd(e,force,blast){if(e.hidden)return;const p=_cfb.set(e.pos.x,e.pos.y+3.6*e.s,e.pos.z);if(blast){if(force>1)evS('robot_hvy',p,1.05,52,mchR(.80,.92),1);return;}if(force<3)return;
  if(force%1)evS('robot_hit',p,.85,48,mchR(.80,.90),1);else if(force>9)evS('robot_hvy',p,1.25,60,1,1);else if(force>=4)evS('robot_hit',p,force>5?1.15:.95,48,force>5?.86:1,1);else evS('robot_hit',p,.42,18,1.1,0,3);}

// 飛ぶ向き（横）を、見る人から w m より近くを通らないように、少しだけ横へそらす。p：場所、v：速さ
function mchAway(p,v,w){const c=camera.position,x=c.x-p.x,z=c.z-p.z,s=Math.hypot(v.x,v.z),d=Math.hypot(x,z);if(s<1||d>60||d<.5)return;const a=x*v.x+z*v.z,k=x*v.z-z*v.x;if(a<=0)return;const n=Math.asin(Math.min(.97,w/d))-Math.atan2(Math.abs(k),a);if(n<=0)return;const f=k<0?-n:n,C=Math.cos(f),S=Math.sin(f),X=v.x*C-v.z*S;v.z=v.x*S+v.z*C;v.x=X;}

// ---- 外れた板。放物線で飛び、地面で 1〜2 回はずんで、平らに寝る
const MCFN=MOB?34:60,_cfa=new V3(),_cfb=new V3(),mchR=(a,b)=>a+sbR()*(b-a),MCRA=[1.08,-1.08,2,-2,0,.54,-.54,3.1]; // MCRA：大爆発の火と砂の輪を置く向き（カメラの方が 0）
function mchFly(e,j,sp,up,o){if(MCH.fr.length>=MCFN)MCH.fr.shift();const g=MCH.pg[j],c=g.userData.c,i=MCH.pp[j],M=mchMat(e),q=new Q(),d=MCHP[j][5],p=mchPt(e,i,c[0],c[1],c[2],new V3());if(M)q.setFromRotationMatrix(_cI.extractRotation(M[i]));else q.setFromAxisAngle(_cV.set(0,1,0),e.yaw);
  const v=_cfa.set(d[0]+mchR(-.35,.35),d[1]+mchR(-.1,.3),d[2]+mchR(-.35,.35)).normalize().applyQuaternion(q).multiplyScalar(sp*mchR(.75,1.25));v.y+=up*mchR(.7,1.3);
  mchAway(p,v,4.5);
  const f=Object.assign({j,p,q,s:e.s,v:v.clone(),w:new V3(mchR(-1,1),mchR(-1,1),mchR(-1,1)).normalize().multiplyScalar(mchR(3,9)),t:0,T:mchR(13,18),b:0,z:0,sm:0,qa:null,qb:null,pos:null,vel:null,spd:20,dm:.35},o||{});f.pos=f.p;f.vel=f.v;MCH.fr.push(f);return f;}
function mchPlate(e,j,show){e.gone=(e.gone||0)|1<<(j+3);if(!show){mchLose(e,j);return;}const A=e.A,f=mchFly(e,j,mchR(5,8),mchR(5,8)),p=f.p,d=_cfb.copy(f.v).normalize();mchLose(e,j);const L=p.distanceTo(camera.position);
  mchSpark(p.x,p.y,p.z,d.x,d.y,d.z,2.1*(1+clamp((L-14)/60,0,1)),1);duAdd(p.x,p.y,p.z,d.x,d.y,d.z,3,MCHD,1);if(xfOn())xfAdd({k:1,f0:.08,x:p.x,y:p.y,z:p.z,vx:d.x*3,vy:1.6,vz:d.z*3,drag:2,rise:.5,s0:1.3,s1:4,life:1.1,al:.5,roll:mchR(-3,3),spin:.2,r:.07,g:.068,b:.065,gy:-1e4});
  if(!evS('robot_plate',p,1.25,40,1,1))playAt('boom1',p,{gain:.3,ref:30,rate:2.4});const c=MCH.pg[j].userData.c;A.W[7]+=c[0]>0?-1.5:c[0]<0?1.5:0;A.W[6]-=1.5;A.W[4]-=.8;A.ht=1.6;A.hj=1;
  if(!A.wd)A.wd=[];if(A.wd.length<4)A.wd.push([MCH.pp[j],c[0],c[1],c[2]]);}
function mchFrags(dt){const L=MCH.fr,U=_cfb.set(0,1,0);let ck=0;for(let i=L.length-1;i>=0;i--){const f=L[i];f.t+=dt;if(f.t>f.T){L.splice(i,1);continue;}if(f.z>=1)continue;
    if(f.z>0){f.z=Math.min(1,f.z+dt/.2);f.q.copy(f.qa).slerp(f.qb,f.z*f.z*(3-2*f.z));continue;}
    const x0=f.p.x,z0=f.p.z;f.v.y-=26*dt;const dr=Math.exp(-dt*.3);f.v.x*=dr;f.v.z*=dr;f.p.addScaledVector(f.v,dt);const w=f.w.length();if(w>1e-3)f.q.premultiply(_cQ.setFromAxisAngle(_cV.copy(f.w).divideScalar(w),w*dt));
    if(f.sm>0){f.sm-=dt;RKT.x.push([f,1.1,1.2,.34]);if(sbR()<dt*16&&FL.list.length<70)flAdd({k:2,x:f.p.x,y:f.p.y,z:f.p.z,vx:f.v.x*.3,vy:1,vz:f.v.z*.3,drag:2,rise:2,s0:1.1,s1:.5,life:.32,roll:mchR(-3,3)});}
    if(f.v.y<0||f.p.y<3){let g=floorAt(f.p.x,f.p.z);if(g>f.p.y+1.4){f.p.x=x0;f.p.z=z0;f.v.x*=-.35;f.v.z*=-.35;g=floorAt(x0,z0);}if(f.v.y<0&&f.p.y<g+.12*f.s){f.p.y=g+.12*f.s;f.b++;
        if(f.b===1&&ck++<2){evS('robot_clank',f.p,.62,20,mchR(.85,1.15),0,3);if(xfOn()&&XF.list.length<60)xfAdd({k:1,f0:.05,x:f.p.x,y:g+.3,z:f.p.z,vx:f.v.x*.2,vy:.5,vz:f.v.z*.2,drag:2,s0:.9,s1:2.6,life:.8,al:.4,roll:mchR(-3,3),r:.28,g:.25,b:.2,gy:g});}
        if(f.v.y>-4.2||f.b>3){f.z=.001;f.qa=f.q.clone();const ax=MCHP[f.j][6];_cfa.set(ax===0?1:0,ax===1?1:0,ax===2?1:0).applyQuaternion(f.q);const s=_cfa.y<0?-1:1;f.qb=new Q().setFromUnitVectors(_cfa.multiplyScalar(s),U.set(mchR(-.12,.12),1,mchR(-.12,.12)).normalize()).multiply(f.q);U.set(0,1,0);}
        else{f.v.y*=-.30;f.v.x*=.55;f.v.z*=.55;f.w.multiplyScalar(.55);}}}}}
// ---- ちぎれた手足。物理計算の箱で転がる（無いときは、板と同じ放物線）
function mchLimb(e,k,vx,vy,vz,sp){const g=MCH.lg[k],c=g.userData.c,h=g.userData.h,i=MCH.lp[k],M=mchMat(e),p=mchPt(e,i,c[0],c[1],c[2],new V3()),q=new Q(),s=e.s;if(M)q.setFromRotationMatrix(_cI.extractRotation(M[i]));else q.setFromAxisAngle(_cV.set(0,1,0),e.yaw);const n=mchR(9,13);
  const o={k,s,p,q,b:null,g:e.gone||0,t:0,T:mchR(24,29),f:n,fT:0,pos:p,vel:new V3(vx,vy,vz),spd:20,sm:1.3,h:0,cl:0};if(PHYS){const b=o.b=new CANNON.Body({mass:30});b.addShape(new CANNON.Box(CV(Math.max(.3,h[0]*.85*s),Math.max(.3,h[1]*.85*s),Math.max(.3,h[2]*.85*s))));b.position.set(p.x,p.y,p.z);b.quaternion.set(q.x,q.y,q.z,q.w);b.velocity.set(vx,vy,vz);b.angularVelocity.set(mchR(-sp,sp),mchR(-sp,sp)*.6,mchR(-sp,sp));b.linearDamping=.06;b.angularDamping=.25;b.sleepSpeedLimit=.5;b.collisionFilterGroup=2;b.collisionFilterMask=1;b.vk=3;PHYS.addBody(b);}
  while(MCH.lb.length>=(MOB?12:20))mchOff(MCH.lb.shift());MCH.lb.push(o);return o;}
// 柱のように立ったまま止まった手足は、細い方へ押して倒す（もうかたむいている側へ。何回か押しても倒れないときは、寄りかかっている物の反対側へ）
function mchTip(o,b){const h=MCH.lg[o.k].userData.h,l=h[1]>h[2]?1:2,U=_cV.set(0,l===1?1:0,l===2?1:0).applyQuaternion(o.q);if(Math.abs(U.y)<.72)return;if(U.y<0)U.negate();const z=l===1&&h[0]<h[2],a=_cfa.set(z||l===2?0:1,0,z?1:0);if(l===2)a.set(h[0]<h[1]?0:1,h[0]<h[1]?1:0,0);a.applyQuaternion(o.q);const n=o.up||0,q=(a.y*U.z-a.z*U.y)*U.x+(a.x*U.y-a.y*U.x)*U.z,w=(Math.abs(q)>.05?Math.sign(q)*(n===3||n===5?-1:1):sbR()<.5?-1:1)*mchR(1,1.35)*(1+.12*n),B=(z?h[0]:l===2&&h[0]<h[1]?h[0]:l===1?h[2]:h[1])*.85*o.s,H=h[l]*.85*o.s;o.up=n+1;b.wakeUp();b.angularVelocity.set(a.x*w,a.y*w,a.z*w);b.velocity.set(-a.z*w*H,Math.abs(w)*B,a.x*w*H);} // 下の角を中心に回る速さ
function mchOff(o){if(o.b&&PHYS)PHYS.remove(o.b);o.b=null;}
function mchLimbs(dt){const L=MCH.lb;for(let i=L.length-1;i>=0;i--){const o=L[i],b=o.b;o.t+=dt;if(o.t>o.T){mchOff(o);L.splice(i,1);continue;}
    if(b){const v=b.velocity;o.p.set(b.position.x,b.position.y,b.position.z);o.q.set(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w);if(o.h<-3&&v.y>o.h*.4&&o.cl<2){o.cl++;evS('robot_clank',o.p,1.1,34,.72,1);if(o.cl===1){const y=floorAt(o.p.x,o.p.z)+.1;evDust(o.p.x,y,o.p.z,[MOB?4:6,3.4,1.2,3.4,.8],WETU.value>0);}}o.h=v.y;o.vel.set(v.x,v.y,v.z);if(o.t>1&&!(o.up>5)&&v.x*v.x+v.y*v.y+v.z*v.z<.5)mchTip(o,b);if(b.position.y<-12){mchOff(o);L.splice(i,1);continue;}}
    else{o.vel.y-=26*dt;o.p.addScaledVector(o.vel,dt);const g=floorAt(o.p.x,o.p.z)+.6;if(o.p.y<g){o.p.y=g;o.vel.set(0,0,0);}}
    if(o.sm>0&&o.vel.lengthSq()>16){o.sm-=dt;RKT.x.push([o,2,1.5,.4]);}
    if(o.t<o.f&&(o.fT-=dt)<=0){const n=FL.list.length;o.fT=mchR(.10,.17)*(n>80?3:n>45?1.8:1);const u=mchR(-.7,.7),g=MCH.lg[o.k].userData.h;_cV.set(0,g[1]*u*o.s,0).applyQuaternion(o.q).add(o.p);const k=clamp((o.f-o.t)/4,.25,1);flAdd({k:sbR()<.5?0:1,x:_cV.x,y:_cV.y-.2,z:_cV.z,vx:0,vy:.3,vz:0,s0:1.3*k,s1:mchR(2.4,3.8)*k,life:mchR(.7,1.1),roll:mchR(-.2,.2)});}}}
// まとめて描く：いまの敵の材質をそのまま使うので、新しい計算式は要らない
function mchPut(m,i,p,q,s,c,dm,gone,z){_m2.compose(p,q,_cS.setScalar(s));_m2.multiply(_cM.makeTranslation(-c[0],-c[1],-c[2]));EP.fill(0);EP[2]=dm;EP[3]=100;EP[12]=gone;enSet(m,i,z,z,z);}
function mchParts(){const w=MCH.w>0||VR.warm>0,cn=MCH.cn||(MCH.cn=new Uint8Array(16));cn.fill(0);
  for(const f of MCH.fr){const m=MCH.pm[f.j],i=cn[f.j];if(i>=m.instanceMatrix.count)continue;cn[f.j]++;const y=f.p.y;if(f.T-f.t<1.4)f.p.y-=(1.4-f.T+f.t)*.5;mchPut(m,i,f.p,f.q,f.s,m.geometry.userData.c,f.dm,0,.8);f.p.y=y;}
  for(const o of MCH.lb){const m=MCH.lm[o.k],i=cn[11+o.k];if(i>=m.instanceMatrix.count)continue;cn[11+o.k]++;const y=o.p.y;if(o.T-o.t<1.6)o.p.y-=(1.6-o.T+o.t)*1.3;mchPut(m,i,o.p,o.q,o.s,m.geometry.userData.c,2.66,o.g,.8);o.p.y=y;}
  for(let j=1;j<11;j++)mchUp(MCH.pm[j],cn[j],w);for(let k=0;k<4;k++)mchUp(MCH.lm[k],cn[11+k],w);}
function mchUp(m,n,w){if(!n&&w){_m2.copy(EN.z);EP.fill(0);enSet(m,0,1,1,1);n=1;}if(n||m.visible)enUp(m,n,true);} // はじめに 1 回、大きさ 0 で描いておく

// ---- 生きている間：残りの耐久力から、外れた板の枚数、煙、火を決める
const mchCnt=g=>{let n=0;for(g=(g||0)>>4;g;g>>=1)n+=g&1;return n;};
function mchPick(e){const A=e.A,h=A.lh&&SB.T-A.lh[4]<2.5?A.lh:null;let b=0,w=1e9;for(let j=1;j<11;j++){if(mchG(e,j))continue;const c=MCH.pg[j].userData.c,d=h?Math.hypot(c[0]-h[0],c[1]-h[1],c[2]-h[2])+(MCH.pp[j]===h[3]?0:.5):((e.nid||7)*j*7919%97)/97;if(d<w){w=d;b=j;}}return b;}
function mchLive(e,dt){const A=e.A,f=clamp(1-e.hp/e.maxhp,0,1),want=Math.min(10,f*11|0);A.dm=.55*f*f;let n=mchCnt(e.gone);
  if(!A.mi){A.mi=1;while(n++<want){const j=mchPick(e);if(!j)break;mchPlate(e,j,false);const c=MCH.pg[j].userData.c;(A.wd=A.wd||[]).length<4&&A.wd.push([MCH.pp[j],c[0],c[1],c[2]]);}} // 途中から始めたとき：外れたあとの姿で出す
  else if(n<want&&!(A.pt>SB.T)){const j=mchPick(e);if(j){A.pt=SB.T+.09;mchPlate(e,j,mchFresh(A));}}
  if(f<.5||!A.wd||!A.wd.length||!mchFresh(A)||dt<=0)return;const L=Math.hypot(e.pos.x-camera.position.x,e.pos.z-camera.position.z);if(L>170)return;const far=L>80?2:1;
  if((A.st=(A.st||0)-dt)<=0){A.st=mchR(.17,.27)*far*(XF.list.length>60?2:1);const q=A.wd[sbR()*A.wd.length|0],p=mchPt(e,q[0],q[1],q[2],q[3],_cfa),c=mchR(.03,.055);if(xfOn())xfAdd({k:1,f0:.06,x:p.x,y:p.y+.3,z:p.z,vx:mchR(-.4,.4),vy:mchR(2.6,3.8),vz:mchR(-.4,.4),drag:.4,rise:.5,s0:1.1,s1:mchR(3.2,4.6),life:mchR(1.5,2.3),al:.28+.34*clamp((f-.5)*3,0,1),roll:mchR(-3,3),spin:mchR(-.3,.3),r:c,g:c*.97,b:c*.94,gy:-1e4});}
  if(f>.74&&(A.fr=(A.fr||0)-dt)<=0){A.fr=mchR(.10,.18)*far*(FL.list.length>80?3:FL.list.length>45?1.8:1);const q=A.wd[sbR()*A.wd.length|0],p=mchPt(e,q[0],q[1],q[2],q[3],_cfa);flAdd({k:sbR()<.5?0:1,x:p.x+mchR(-.3,.3),y:p.y-.3,z:p.z+mchR(-.3,.3),vx:0,vy:0,vz:0,s0:.8,s1:mchR(1.9,3.1),life:mchR(.6,1),roll:mchR(-.2,.2),e});}
  if(f>.62&&(A.el=(A.el||0)-dt)<=0){A.el=mchR(.45,1.5)*(1.6-f);const q=A.wd[sbR()*A.wd.length|0],p=mchPt(e,q[0],q[1],q[2],q[3],_cfa);mchSpark(p.x,p.y,p.z,mchR(-1,1),.2,mchR(-1,1),mchR(1.1,1.7)*(1+clamp((L-14)/60,0,1)),.1);}}

// ---- 倒したとき：体のあちこちで小さな爆発が続き、最後に大爆発
function mchDie(e,dir,force){if(!MCH.ok||!EN.ok||!e.A||!MCH.im)return false;const b=!!e.kb,d={e,t:0,k:0,T:b?.52:1.16,dx:dir?dir.x:0,dz:dir?dir.z:1,ev:b?[0,.17,.32,.43]:[0,.20,.37,.51,.64,.75,.85,.94,1.02],p:new V3()};mchPt(e,1,0,4.2,0,d.p);MCH.die.push(d);return true;}
function mchBurst(d){const e=d.e,A=e.A,T=MCH.T;let k=0,i=0;const cp=camera.position;for(let n=0;n<24;n++){k=sbR()*T.length/9|0;for(const c of MCH.C)if(k>=c.s&&k<c.s+c.n)i=c.p;if(!(i<2||i<4&&T[k*9+1]>4.1))continue;mchPt(e,i,T[k*9],T[k*9+1],T[k*9+2],_cfa);mchPt(e,1,0,4.2,0,_cfb);if((_cfa.x-_cfb.x)*(cp.x-_cfb.x)+(_cfa.z-_cfb.z)*(cp.z-_cfb.z)>(n<18?2.5:0)*Math.hypot(cp.x-_cfb.x,cp.z-_cfb.z))break;} // 胴と肩の、見ている側のどこか
  const K=1+.11*d.k+mchR(0,.3),p=mchPt(e,i,T[k*9],T[k*9+1],T[k*9+2],_cfa).clone(),q=mchPt(e,1,0,4.2,0,_cfb),nx=p.x-q.x,ny=p.y-q.y,nz=p.z-q.z,l=Math.hypot(nx,ny,nz)||1,X=nx/l,Y=ny/l,Z=nz/l;
  if(xfOn()){xfAdd({k:0,x:p.x+X*.8,y:p.y+Y*.8+.2,z:p.z+Z*.8,vx:X*3.5,vy:Y*3+2,vz:Z*3.5,drag:3,s0:3.6*K,s1:6.2*K,life:mchR(.8,1.05),al:1,heat:1.5,roll:mchR(-1,1),r:.06,g:.054,b:.048,gy:-1e4});
    xfAdd({k:1,f0:.1,delay:.22,x:p.x+X*2,y:p.y+Y*2+1,z:p.z+Z*2,vx:X*3,vy:3.5,vz:Z*3,drag:1,rise:.6,s0:2.6*K,s1:6*K,life:mchR(1.2,1.8),al:.6,roll:mchR(-3,3),spin:mchR(-.3,.3),r:.06,g:.057,b:.054,gy:-1e4});}
  else addFX(FIRE,p.x,p.y,p.z,X*4,Y*4+2,Z*4,2,4,.5,'hot');
  for(let j=0;j<3;j++)flAdd({k:2,x:p.x,y:p.y,z:p.z,vx:X*mchR(7,15)+mchR(-4,4),vy:Y*mchR(6,12)+mchR(2,7),vz:Z*mchR(7,15)+mchR(-4,4),drag:2.4,rise:-6,s0:.7*K,s1:2.3*K,life:mchR(.4,.65),roll:mchR(-3,3)});
  mchSpark(p.x,p.y,p.z,X,Y+.2,Z,3.4*K,1);flashLight.position.set(p.x+X*2,p.y+Y*2+1,p.z+Z*2);flashLight.intensity=Math.max(flashLight.intensity,3.4);
  if(!evS('robot_pop',p,1.7,60,mchR(.86,1.14),1))sfx.boomAt(p,.5);G.shake=Math.max(G.shake,.16*clamp(1-p.distanceTo(P.pos)/60,0,1));
  A.W[6]+=mchR(-2.6,2.6);A.W[7]+=mchR(-3,3);A.W[1]+=mchR(-1.2,1.2);A.ht=1.6;A.hj=1;if(sbR()<.7){const j=mchPick(e);if(j){mchPlate2(e,j,mchR(8,13),mchR(5,11));}}d.k++;}
function mchPlate2(e,j,sp,up,sm){e.gone=(e.gone||0)|1<<(j+3);mchLose(e,j);const f=mchFly(e,j,sp,up,{sm:sm||0});return f;}
// 大爆発の火の絵。燃え終わって灰色の煙になった分は、a〜b（寿命の割合）で早く片づける（大きな絵が何枚も重なるので、描く量がそこでいちばん多くなる。黒い煙は別に出す）
function mchFire(a,b,o){o.k=0;o.al=1;MCH.xf.push([xfAdd(o),a,b]);}
function mchFade(){const L=MCH.xf;for(let i=L.length-1;i>=0;i--){const [f,a,b]=L[i],t=f.age/f.life;if(t>=b){f.life=Math.min(f.life,f.age);L.splice(i,1);}else if(t>a)f.al=1-(t-a)/(b-a);}}
// 大爆発。まわりへの効きめ（近くの敵がひるむ、木や看板がたおれる、物が飛ぶ）は、前の爆発（10m、傷 0）と同じ物を、この瞬間に 1 回だけ
function mchBoom(d){const e=d.e,s=e.s,A=e.A,p=mchPt(e,1,0,4.1,0,d.p),V=VR.on,J=MOB&&!V,gy=groundY(p.x,p.z),R=12,now=SB.T;MCH.bn=now-MCH.bt<1?MCH.bn+1:0;MCH.bt=now;const m=1/(1+.45*MCH.bn),N=n=>Math.max(1,Math.round(n*m*clamp(VW.dq||1,.6,1.1)));
  {const b=e.body;e.body=null;MCH.now=true;try{explode(p.clone(),10,0,NET.host?'guest':'host');}finally{MCH.now=false;e.body=b;}}
  // 音、光、ゆれ
  if(evS('robot_boom',p,3.4,150,mchR(.95,1.05),1))playAt('boom1',p,{gain:1.1,ref:90,rate:.8});else sfx.boomAt(p,1);const D=p.distanceTo(P.pos);G.shake=Math.max(G.shake,clamp(1.15-D/115,0,1)*.92);flashLight.position.set(p.x,p.y+3,p.z);flashLight.intensity=Math.max(flashLight.intensity,(V?3.4:7)+(V?4:6)*REALU.night.x);
  mchSpark(p.x,p.y,p.z,0,1,0,R*.85,2);addFX(GLOW,p.x,p.y+1,p.z,0,0,0,R*1.1,R*1.9,.12,'flash');sparkBurst(p,R*1.25);splat(p.x,gy,p.z,mchR(21,25),[.045,.04,.036],45);if(!AIR.wave)AIR.wave={x:p.x,y:gy,z:p.z,R:R*2.4,t:0};
  if(xfOn()){const l=V?1:.8,cx=camera.position.x-p.x,cz=camera.position.z-p.z,cd=Math.hypot(cx,cz)||1,cq=Math.min(R*.36,cd*.28)/cd;for(const f of XF.list)if(Math.hypot(f.x-p.x,f.y-p.y,f.z-p.z)<R*1.7)f.life=Math.min(f.life,Math.max(f.age/.78,f.age+.10));
    mchFire(.44,.66,{x:p.x+cx*cq,y:p.y+R*.10,z:p.z+cz*cq,vx:0,vy:R*.16,vz:0,drag:1,s0:R*2.3,s1:R*3.1,life:2.8,al:1,heat:2.4,roll:mchR(-.3,.3),r:.045,g:.040,b:.036,gy});
    const ca=Math.atan2(cz,cx); // スマホと PC では、火と砂の輪を、カメラから見て横と手前だけに置く（向こう側の板は、火の玉に隠れて見えないのに、描く時間は同じだけかかる）
    for(let i=0,n=N(J?4:MOB||!V?5:6);i<n;i++){const a=V?i/n*6.283+mchR(-.4,.4):ca+MCRA[i]+mchR(-.3,.3),q=R*mchR(.45,.7);mchFire(i&1?.30:.42,i&1?.47:.62,{delay:mchR(.02,.16),x:p.x+Math.cos(a)*q,y:p.y+R*mchR(-.25,.35),z:p.z+Math.sin(a)*q,vx:Math.cos(a)*R*.62,vy:R*mchR(.05,.35),vz:Math.sin(a)*R*.62,drag:2.2,s0:R*mchR(1.3,1.7),s1:R*mchR(1.9,2.4),life:mchR(1.6,2.1),al:1,heat:1.6,roll:mchR(-.9,.9),r:.05,g:.044,b:.04,gy});}
    for(let i=0,n=N(J?3:4),j=J?1.33:1;i<n;i++)mchFire(.44,.65,{delay:.10+.13*i*j,x:p.x+mchR(-.18,.18)*R,y:p.y+R*(.55+.42*i*j),z:p.z+mchR(-.18,.18)*R,vx:0,vy:R*mchR(.5,.75),vz:0,drag:1.1,s0:R*(1.5-.12*i),s1:R*(2.2-.1*i),life:mchR(1.9,2.5),al:1,heat:1.6,roll:mchR(-.6,.6),r:.045,g:.041,b:.037,gy}); // 上へのびる火の柱
    for(let i=0,n=N(J?2:3);i<n;i++){const a=sbR()*6.283,q=R*mchR(.35,.75);mchFire(.37,.55,{delay:.16+(J?.30:.22)*i+mchR(0,.06),x:p.x+Math.cos(a)*q+cx*cq*1.5,y:p.y+R*mchR(-.1,.7),z:p.z+Math.sin(a)*q+cz*cq*1.5,vx:Math.cos(a)*R*.3,vy:R*.3,vz:Math.sin(a)*R*.3,drag:1.8,s0:R*mchR(1.1,1.35),s1:R*mchR(1.8,2.2),life:mchR(1.6,2),al:1,heat:2,roll:mchR(-.9,.9),r:.05,g:.044,b:.04,gy});}
    for(let i=0,n=N(J?6:MOB?7:8);i<n;i++){const c=mchR(.028,.050);xfAdd({k:1,f0:.12,delay:V?.9+.16*i:1.1+.15*i,x:p.x+mchR(-.35,.35)*R,y:p.y+R*(.15+(J?.37:.32)*i),z:p.z+mchR(-.35,.35)*R,vx:mchR(-1,1),vy:R*mchR(.34,.55),vz:mchR(-1,1),drag:.42,rise:.6,s0:R*mchR(1,1.35),s1:R*mchR(1.9,2.6),life:mchR(3.6,5.8)*l,al:V?.85:.74,roll:mchR(-3,3),spin:mchR(-.1,.1),r:c*1.04,g:c,b:c*.95,gy:gy-9});}
    for(let i=0,n=N(J?5:MOB?6:V?10:7);i<n;i++){const a=V?i/n*6.283+mchR(-.25,.25):ca+MCRA[i]*1.04+mchR(-.25,.25),v=R*mchR(1.25,1.9),c=mchR(.85,1.1);xfAdd({k:1,f0:0,delay:mchR(0,.08),x:p.x+Math.cos(a)*R*.3,y:gy+R*.07,z:p.z+Math.sin(a)*R*.3,vx:Math.cos(a)*v,vy:mchR(.5,1.8),vz:Math.sin(a)*v,drag:2,s0:R*.32,s1:R*mchR(.9,1.25)*(V?1:.95),life:mchR(1.7,2.6)*(V?1:.7),al:V?.6:.52,roll:mchR(-.6,.6),r:.30*c,g:.265*c,b:.21*c,gy});}}
  for(let i=0,n=Math.round((MOB?10:18)*m);i<n;i++){const a=sbR()*6.283,u=mchR(.15,1),v=mchR(12,26);flAdd({k:2,x:p.x,y:p.y,z:p.z,vx:Math.cos(a)*v,vy:v*u,vz:Math.sin(a)*v,drag:1.5,rise:-14,s0:1.4,s1:mchR(3.2,5.2),life:mchR(.6,1),roll:mchR(-3,3)});} // 飛び散る火のかたまり
  // 残っていた板と、もう 1 組分のかけら。いくつかは煙を引く
  let k=0;for(let j=1;j<11;j++)if(!mchG(e,j)){mchPlate2(e,j,mchR(13,24),mchR(8,17),k++<(J?3:4)?mchR(.9,1.5):0);}for(let i=0,n=Math.round((MOB?8:16)*m);i<n;i++){const f=mchFly(e,1+(sbR()*10|0),mchR(12,27),mchR(6,19),{sm:i<(J?1:3)?mchR(.9,1.5):0,dm:.7});f.s*=mchR(.35,.8);const a=sbR()*6.283,q=Math.hypot(f.v.x,f.v.z);f.v.x=Math.cos(a)*q;f.v.z=Math.sin(a)*q;mchAway(f.p,f.v,4.5);}
  // 手足
  const fx=Math.sin(e.yaw),fz=Math.cos(e.yaw);for(let i=0;i<4;i++){const sd=i&1?-1:1,arm=i<2,h=arm?mchR(8,13):mchR(5,8),b=mchR(-4,4),v=_cfa.set(sd*fz*h+fx*b,0,-sd*fx*h+fz*b);mchAway(p,v,8);mchLimb(e,i,v.x,arm?mchR(9,15):mchR(6,10),v.z,arm?3.2:2);}
  e.gone=0x3FFF;A.bn=1;A.bt=SB.T;A.dm=2.74+.1*REALU.night.x;mchLose(e,-1); // 部位 1〜4 と、板 1〜10 を全部かくす
  const b=e.body;if(b){b.wakeUp();if(e.sl)e.sl.t=99;const v=b.velocity;v.x=v.x*.4+mchR(-1.6,1.6);v.z=v.z*.4+mchR(-1.6,1.6);v.y=Math.max(v.y,mchR(6.5,8.5));const a=Math.atan2(d.dx,d.dz)+mchR(-.9,.9),w=mchR(1.15,1.6);b.angularVelocity.set(Math.cos(a)*w,mchR(-.5,.5),-Math.sin(a)*w);} // 胴は重いので、少し跳ねて、撃たれた向きへゆっくり倒れながら落ちる
  MCH.wk.push({e,t:0,T:mchR(17,21),x:p.x,z:p.z,gf:0,g:Array.from({length:MOB?4:7},()=>{const a=sbR()*6.283,q=mchR(3,13),x=p.x+Math.cos(a)*q,z=p.z+Math.sin(a)*q;return [x,floorAt(x,z),z,mchR(5,11),mchR(.8,1.5)];})});while(MCH.wk.length>(MOB?4:7))MCH.wk.shift();}
// 残がいの火と黒い煙、地面に散った火
function mchBurn(w,x,y,z,dt,k){const cp=camera.position,X=cp.x-x,Z=cp.z-z,D=Math.hypot(X,Z)||1,far=D>90?2:1;if(D>230)return;
  if(k>.05&&(w.f1=(w.f1||0)-dt)<=0){const n=FL.list.length;w.f1=(MOB?mchR(.13,.19):mchR(.06,.10))*far*(n>90?3.5:n>55?1.8:1);const a=mchR(0,6.283),u=mchR(0,3),q=mchR(2,5.2),s=mchR(.8,1.35)*(.4+.6*k);flAdd({k:sbR()<.6?0:1,x:x+Math.cos(a)*u+X/D*q,y:y+mchR(-1.8,2),z:z+Math.sin(a)*u+Z/D*q,vx:0,vy:.5,vz:0,s0:2.6*s,s1:8*s,life:MOB?mchR(.95,1.4):mchR(.8,1.25),roll:mchR(-.16,.16)});}
  if((VR.on||w.t>1.3)&&(w.f2=(w.f2||0)-dt)<=0&&xfOn()){const n=XF.list.length;w.f2=(MOB?mchR(.42,.56):mchR(.24,.34))*far*(n>70?2.2:n>40?1.4:1);const c=mchR(.024,.042)*(k>.05?1:2);xfAdd({k:1,f0:.05,x:x+mchR(-1.6,1.6),y:y+2.6+mchR(0,1.5),z:z+mchR(-1.6,1.6),vx:mchR(-.5,.5),vy:mchR(6,8.5),vz:mchR(-.5,.5),drag:.22,rise:.4,s0:mchR(2.6,3.6),s1:mchR(9,13),life:mchR(3.2,4.8)*(VR.on?1:.85),al:(VR.on?.68:.58)*(.45+.55*k),roll:mchR(-3,3),spin:mchR(-.25,.25),r:c,g:c*.96,b:c*.93,gy:-1e4});}}
function mchWreck(dt){const L=MCH.wk;for(let i=L.length-1;i>=0;i--){const w=L[i],e=w.e;w.t+=dt;if(w.t>w.T+5||!e.dead||!(e.deathT>.5)){L.splice(i,1);continue;}const b=e.body?e.body.position:null,x=b?b.x:w.x,y=b?b.y:e.pos.y+2,z=b?b.z:w.z;if(w.t>.9){const k=clamp((w.T-w.t)/7,0,1),I=REALU.night.x*k*(1.5+.5*Math.sin(w.t*13)+.35*Math.sin(w.t*31));mchBurn(w,x,y,z,dt,k);if(I>flashLight.intensity){flashLight.position.set(x,y+4,z);flashLight.intensity=I;}}
    if((w.gf-=dt)<=0){const n=FL.list.length;w.gf=(MOB?mchR(.10,.16):mchR(.05,.09))*(n>80?4:n>45?2:1);const q=w.g[sbR()*w.g.length|0];if(w.t<q[3]&&Math.hypot(q[0]-camera.position.x,q[2]-camera.position.z)<130){const k=q[4]*clamp((q[3]-w.t)/3,.3,1);flAdd({k:sbR()<.6?0:1,x:q[0]+mchR(-.6,.6),y:q[1]-.1,z:q[2]+mchR(-.6,.6),vx:0,vy:.2,vz:0,s0:1*k,s1:mchR(1.9,3)*k,life:mchR(.7,1.1),roll:mchR(-.16,.16)});}}}}

// ---- 毎コマ（sbDraw のあと）
function mchFrame(dt){if(!MCH.ok||!EN.ok)return;if(!MCH.im){if(!SB.m)return;mchInit();}
  for(const e of enemies)if(e.type==='robot'&&!e.dead&&!e.hidden&&e.A)mchLive(e,dt);
  for(let i=MCH.die.length-1;i>=0;i--){const d=MCH.die[i],A=d.e.A;d.t+=dt;A.dm=sbR()<.5?.45:2.5;while(d.k<d.ev.length&&d.t>=d.ev[d.k])mchBurst(d);if(d.t>=d.T){MCH.die.splice(i,1);mchBoom(d);}}
  if(dt>0){mchFrags(dt);mchLimbs(dt);mchWreck(dt);mchFade();}mchParts();
  const T=SB.T,w=MCH.w>0||VR.warm>0,I=MCH.im,D=MCH.dk;let n=0;for(let i=0;i<MCIN;i++)if(I.e[i]>T)n=i+1;if(!n&&w){n=1;I.a.fill(0,0,12);I.up=1;}I.m.visible=n>0;I.g.instanceCount=n;if(I.up){I.up=0;I.b.needsUpdate=true;}
  let k=0;const a=D.a;for(let i=0;i<MCDN;i++){const q=D.r[i];if(!q||!mchFresh(q.e.A))continue;const M=mchMat(q.e)[q.p].elements,o=k*12,X=q.X,Y=q.Y;if(q.su===1)q.su=1.01+sbSun(M[0]*q.x+M[4]*q.y+M[8]*q.z+M[12],M[1]*q.x+M[5]*q.y+M[9]*q.z+M[13],M[2]*q.x+M[6]*q.y+M[10]*q.z+M[14]);
    a[o]=M[0]*q.x+M[4]*q.y+M[8]*q.z+M[12];a[o+1]=M[1]*q.x+M[5]*q.y+M[9]*q.z+M[13];a[o+2]=M[2]*q.x+M[6]*q.y+M[10]*q.z+M[14];a[o+3]=q.s;a[o+4]=M[0]*X[0]+M[4]*X[1]+M[8]*X[2];a[o+5]=M[1]*X[0]+M[5]*X[1]+M[9]*X[2];a[o+6]=M[2]*X[0]+M[6]*X[1]+M[10]*X[2];a[o+7]=q.t;a[o+8]=M[0]*Y[0]+M[4]*Y[1]+M[8]*Y[2];a[o+9]=M[1]*Y[0]+M[5]*Y[1]+M[9]*Y[2];a[o+10]=M[2]*Y[0]+M[6]*Y[1]+M[10]*Y[2];a[o+11]=q.su-1.01;k++;}
  if(!k&&w){k=1;a.fill(0,0,12);}D.m.visible=k>0;D.g.instanceCount=k;if(k){D.b.updateRange.count=k*12;D.b.needsUpdate=true;}
  if(n||k){const U=SB.m.material.uniforms;U.uT.value=T;U.uM.value=VR.on?.0018:.0056;if(CAVE)sbCave();}if(MCH.w>0)MCH.w--;}
function mchClear(){for(const o of MCH.lb)mchOff(o);MCH.die.length=MCH.fr.length=MCH.lb.length=MCH.wk.length=MCH.xf.length=0;MCH.w=3;MCH.bt=-9;if(MCH.im){MCH.im.e.fill(0);MCH.im.m.visible=false;MCH.dk.r.fill(null);MCH.dk.m.visible=false;}if(MCH.ok)for(const m of [...MCH.pm,...MCH.lm])if(m){m.count=0;m.visible=false;}}
