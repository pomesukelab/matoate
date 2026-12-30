// ================= 地下ステージの当たり判定と、敵・隊員の道案内（形と明かりは part_cw.js）=================
// CW.D の表：H 床の高さ（.5m ごと）、W・E 人と敵の歩ける所（はしまでの長さ。中が正）、dI・dH 置いた物の高さ、B・T 岩までの距離（1.5m ごと）
// CW.S は、作戦を始めるときに作る物：G 岩の網の表、N 道案内の点、F 目あてからの道のり（自分と相方）、w 水面の高さ、R レーダーの線
// ---- 岩までの長さ（空気の中が正。6m まで）
function cwD(x,y,z){const D=CW.D,[bx,by,bz,,gx,gy,gz,gv]=D.bg;x=(x-gx)/gv;y=(y-gy)/gv;z=(z-gz)/gv;const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),a=i>>3,b=j>>3,c=k>>3;if(a<0||b<0||c<0||a>=bx||b>=by||c>=bz)return -6;const q=D.B[a+bx*(b+by*c)];if(q<0)return q===-1?-6.3:6.3;x-=i;y-=j;z-=k;const o=q*729+(i&7)+9*((j&7)+9*(k&7)),T=D.T;
  const u0=T[o]+(T[o+1]-T[o])*x,u1=T[o+9]+(T[o+10]-T[o+9])*x,v0=T[o+81]+(T[o+82]-T[o+81])*x,v1=T[o+90]+(T[o+91]-T[o+90])*x,u=u0+(u1-u0)*y,v=v0+(v1-v0)*y;return (u+(v-u)*z)*.05;}
// 歩ける所のはしまでの長さ（M は W か E。中が正、12m まで）
function cwM(M,x,z){const [w,h,gx,gz,gc]=CW.D.wg;x=clamp((x-gx)/gc,0,w-1.001);z=clamp((z-gz)/gc,0,h-1.001);const i=x|0,j=z|0,o=j*w+i;x-=i;z-=j;return ((M[o]*(1-x)+M[o+1]*x)*(1-z)+(M[o+w]*(1-x)+M[o+w+1]*x)*z)*.1;}
const cwW=(x,z)=>cwM(CW.D.W,x,z);
// v を、歩ける所の、はしから m より内側へ出す
function cwPut(M,v,m){for(let n=0;n<4;n++){const q=cwM(M,v.x,v.z);if(q>=m-.02)break;const e=.6;let a=cwM(M,v.x+e,v.z)-cwM(M,v.x-e,v.z),b=cwM(M,v.x,v.z+e)-cwM(M,v.x,v.z-e),l=Math.hypot(a,b);if(l<.05){const r=CAVE.near(v.x,v.z);a=r.px-v.x;b=r.pz-v.z;l=Math.hypot(a,b)||1;}const k=Math.min(m-q,6)/l;v.x+=a*k;v.z+=b*k;}return v;}
const cwClamp=(v,m)=>cwPut(CW.D.W,v,m);
function cwOut(x,y,z,pad){return cwD(x,y,z)<(pad||0)&&(y>CAVE.y(x,z)+.4||y<CAVE.y(x,z)-.6);}
// 岩に当たるまでの長さ（床は数えない）。当たらなければ Infinity
function cwRay(o,d,T){let t=0;for(let n=0;n<160&&t<=T;n++){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t,q=cwD(x,y,z);if(q<.05){const g=CAVE.y(x,z);if(y>g+.4||y<g-.6)return t;t+=.35;continue;}t+=Math.max(.12,q*.8);}return Infinity;}
// 真上の岩まで
const _cwO=new V3(),_cwU=new V3(0,1,0),_cwV=new V3();
function cwUp(x,y,z){const t=cwRay(_cwO.set(x,y,z),_cwU,80);return t>80?80:t;}
// 飛ぶ敵：岩から r より離す
function cwAir(p,r){const q=cwD(p.x,p.y,p.z);if(q>=r)return;const e=.7,a=cwD(p.x+e,p.y,p.z)-cwD(p.x-e,p.y,p.z),b=cwD(p.x,p.y+e,p.z)-cwD(p.x,p.y-e,p.z),c=cwD(p.x,p.y,p.z+e)-cwD(p.x,p.y,p.z-e),l=Math.sqrt(a*a+b*b+c*c);if(l<.05){const n=CAVE.near(p.x,p.z);p.x+=(n.px-p.x)*.1;p.z+=(n.pz-p.z)*.1;return;}const k=Math.min(r-q,1.2)/l;p.x+=a*k;p.y+=b*k;p.z+=c*k;}
// ---- 岩の網：弾が当たった所と、面の向きを正しく出すための表。4m 角の箱ごとに、三角形の番号を持つ（水面も）
function cwGrid(D){const S=Math.round(4/D.sc),M=D.mats.map((m,k)=>[m,k]).filter(([m])=>m.nv&&(m.m<3||m.m===6)),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(const [m] of M)for(let i=0,p=m.p;i<p.length;i+=4)for(let k=0;k<3;k++){const v=p[i+k];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v;}
  const n=[0,1,2].map(k=>Math.floor((hi[k]-lo[k])/S)+1),C=new Uint32Array(n[0]*n[1]*n[2]+1),go=f=>{for(const [m,k] of M){const p=m.p,I=m.i,h=k<<28;for(const [s,e] of m.m===6?[[0,m.l0[D.nc]]]:m.dk)for(let t=s;t<e;t+=3){const a=I[t]*4,b=I[t+1]*4,c=I[t+2]*4;
      const x0=(Math.min(p[a],p[b],p[c])-lo[0])/S|0,x1=(Math.max(p[a],p[b],p[c])-lo[0])/S|0,y0=(Math.min(p[a+1],p[b+1],p[c+1])-lo[1])/S|0,y1=(Math.max(p[a+1],p[b+1],p[c+1])-lo[1])/S|0,z0=(Math.min(p[a+2],p[b+2],p[c+2])-lo[2])/S|0,z1=(Math.max(p[a+2],p[b+2],p[c+2])-lo[2])/S|0;
      for(let z=z0;z<=z1;z++)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)f(x+n[0]*(y+n[1]*z),h|t);}}};
  go(c=>{C[c+1]++;});for(let i=1;i<C.length;i++)C[i]+=C[i-1];const R=new Uint32Array(C[C.length-1]),A=C.slice(0,C.length-1);go((c,r)=>{R[A[c]++]=r;});return {S,lo,n,C,R};}
// 弾の答え。g：床なら 1、水面なら 2、岩なら 0。n：面の向き
const CWH={g:0,n:null};
// 弾が、a から先で、岩・床・水面に当たる所（b まで）。当たらなければ b。4m の箱を、弾の通る順に 1 つずつ調べる
function cwHit(o,d,a,b){const D=CW.D,{S,lo,n,C,R}=CW.S.G,s=1/D.sc,ox=(o.x-D.c0[0])*s,oy=(o.y-D.c0[1])*s,oz=(o.z-D.c0[2])*s,dx=Math.abs(d.x*s)<1e-6?1e-6:d.x*s,dy=Math.abs(d.y*s)<1e-6?1e-6:d.y*s,dz=Math.abs(d.z*s)<1e-6?1e-6:d.z*s;
  let t0=a,t1=b,u=(lo[0]-ox)/dx,v=(lo[0]+n[0]*S-ox)/dx;t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v));u=(lo[1]-oy)/dy;v=(lo[1]+n[1]*S-oy)/dy;t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v));u=(lo[2]-oz)/dz;v=(lo[2]+n[2]*S-oz)/dz;t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v));if(!(t0<t1))return b;
  let x=clamp(Math.floor((ox+dx*t0-lo[0])/S),0,n[0]-1),y=clamp(Math.floor((oy+dy*t0-lo[1])/S),0,n[1]-1),z=clamp(Math.floor((oz+dz*t0-lo[2])/S),0,n[2]-1);const ix=dx>0?1:-1,iy=dy>0?1:-1,iz=dz>0?1:-1,ex=S/Math.abs(dx),ey=S/Math.abs(dy),ez=S/Math.abs(dz);
  let mx=((x+(dx>0?1:0))*S+lo[0]-ox)/dx,my=((y+(dy>0?1:0))*S+lo[1]-oy)/dy,mz=((z+(dz>0?1:0))*S+lo[2]-oz)/dz,best=b,bm=null,bt=0;
  for(;;){const c=x+n[0]*(y+n[1]*z);for(let i=C[c],e1=C[c+1];i<e1;i++){const m=D.mats[R[i]>>>28],p=m.p,e=R[i]&0xfffffff,A=m.i[e]*4,B=m.i[e+1]*4,F=m.i[e+2]*4,ax=p[A],ay=p[A+1],az=p[A+2],ux=p[B]-ax,uy=p[B+1]-ay,uz=p[B+2]-az,vx=p[F]-ax,vy=p[F+1]-ay,vz=p[F+2]-az,px=dy*vz-dz*vy,py=dz*vx-dx*vz,pz=dx*vy-dy*vx,E=ux*px+uy*py+uz*pz;if(E<1e-6&&E>-1e-6)continue;const w=1/E,sx=ox-ax,sy=oy-ay,sz=oz-az,f=(sx*px+sy*py+sz*pz)*w;if(f<-1e-4||f>1.0001)continue;const qx=sy*uz-sz*uy,qy=sz*ux-sx*uz,qz=sx*uy-sy*ux,g=(dx*qx+dy*qy+dz*qz)*w;if(g<-1e-4||f+g>1.0001)continue;const h=(vx*qx+vy*qy+vz*qz)*w;if(h>=a&&h<best){best=h;bm=m;bt=e;}}
    if(mx<my&&mx<mz){if(best<=mx||mx>=t1)break;x+=ix;if(x<0||x>=n[0])break;mx+=ex;}else if(my<mz){if(best<=my||my>=t1)break;y+=iy;if(y<0||y>=n[1])break;my+=ey;}else{if(best<=mz||mz>=t1)break;z+=iz;if(z<0||z>=n[2])break;mz+=ez;}}
  if(!bm)return b;CWH.g=bm.m===6?2:bm.m===1?1:0;if(CWH.g===2){CWH.n=[0,1,0];return best;}const p=bm.p,A=bm.i[bt]*4,B=bm.i[bt+1]*4,F=bm.i[bt+2]*4,ux=p[B]-p[A],uy=p[B+1]-p[A+1],uz=p[B+2]-p[A+2],vx=p[F]-p[A],vy=p[F+1]-p[A+1],vz=p[F+2]-p[A+2],X=uy*vz-uz*vy,Y=uz*vx-ux*vz,Z=ux*vy-uy*vx,l=(X*dx+Y*dy+Z*dz>0?-1:1)/(Math.sqrt(X*X+Y*Y+Z*Z)||1);CWH.n=[X*l,Y*l,Z*l];return best;}
// 飛んでいる物が、いまの 1 歩（速さ v で h 秒）で面を通りぬけたか。壁の向こうまで行ってしまった物も当たりにする
const _cwP=new V3(),_cwQ=new V3();
function cwPass(p,v,h){const l=Math.sqrt(v.x*v.x+v.y*v.y+v.z*v.z),L=l*h+.04;if(l<1e-4)return false;_cwQ.set(v.x/l,v.y/l,v.z/l);_cwP.set(p.x-v.x*h,p.y-v.y*h,p.z-v.z*h);if(cwHit(_cwP,_cwQ,0,L)<L)return true;if(cwD(p.x,p.y,p.z)<-1.6&&p.y>CAVE.y(p.x,p.z)-1){CWH.g=0;CWH.n=[-_cwQ.x,-_cwQ.y,-_cwQ.z];return true;}return false;}
// 投げる前の点線の 1 歩（part_toss.js の tossSim）：p を h 秒進める。床か岩に当たったら、その所で止めて true
function cwTos(p,v,h,g){const x=p.x,y=p.y,z=p.z,F=(x,z)=>Math.max(groundY(x,z),atRough(x,z))+.1;v.y-=g*h;p.addScaledVector(v,h);p.y+=g*h*h/2;let q=p.y<=F(p.x,p.z);
  if(q){let a=0,b=1;const X=p.x-x,Y=p.y-y,Z=p.z-z;for(let i=0;i<4;i++){const m=(a+b)/2;if(y+Y*m<=F(x+X*m,z+Z*m))b=m;else a=m;}p.set(x+X*b,y+Y*b,z+Z*b);}
  const l=Math.hypot(p.x-x,p.y-y,p.z-z);if(l>.01&&cwD(p.x,p.y,p.z)<2){_cwP.set(x,y,z);_cwQ.set((p.x-x)/l,(p.y-y)/l,(p.z-z)/l);const t=cwHit(_cwP,_cwQ,0,l);if(t<l&&CWH.n[1]<.6){p.copy(_cwP).addScaledVector(_cwQ,t);q=true;}}return q||outB(p,40);}
// 手榴弾のはね返り
function cwBnc(v){const n=CWH.n,q=v.x*n[0]+v.y*n[1]+v.z*n[2];if(q<0){v.x-=1.42*q*n[0];v.y-=1.42*q*n[1];v.z-=1.42*q*n[2];}}
// ---- 水面の高さ（無い所は -1e9）。水の形を、真上から .5m ごとに写す
function cwWatMake(D){const m=D.mats.find(q=>q.m===6&&q.nv);if(!m)return null;const P=new Float32Array(m.nv*3);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0,a=0;i<P.length;i+=3,a+=4){const x=P[i]=m.p[a]*D.sc+D.c0[0],z=P[i+2]=m.p[a+2]*D.sc+D.c0[2];P[i+1]=m.p[a+1]*D.sc+D.c0[1];x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}
  const s=.5,nx=Math.ceil((x1-x0)/s)+2,nz=Math.ceil((z1-z0)/s)+2,F=new Float32Array(nx*nz).fill(-1e9);atRast(P,m.i,0,m.l0[D.nc],F,nx,nz,s,x0,z0);return {F,nx,nz,x0,z0};}
function cwWat(x,z){const w=CW.S&&CW.S.w;if(!w)return -1e9;const i=Math.floor((x-w.x0)*2),j=Math.floor((z-w.z0)*2);return i<0||j<0||i>=w.nx||j>=w.nz?-1e9:w.F[j*w.nx+i];}
// ---- 置いた物（岩、柱、水晶、卵、灯り）。人は高さの地図（atMan）、弾とカメラは三角形（atRock3）に当たる
function cwProps(D){const [T,nx,nz,x0,z0,s,n]=D.dm,W=T*s;CW.S.dt=new Int16Array(nx*nz).fill(-1);for(let i=0;i<n;i++){CW.S.dt[D.dI[i]]=i;const a=D.dI[i]%nx,b=D.dI[i]/nx|0,q=new AtP(D.dH[i],T,T,s,x0+a*W,z0+b*W,.0125);q.r=.32;q.up=AT_UB;q.gr=true;atAdd(q);}
  const M=new Map(),S=16,{sc,c0}=D,add=(m,s,e)=>{const p=m.p,I=m.i;for(let t=s;t<e;t+=3){const a=I[t]*4,b=I[t+1]*4,c=I[t+2]*4,k=Math.floor(((p[a]+p[b]+p[c])/3*sc+c0[0])/S)*8192+Math.floor(((p[a+2]+p[b+2]+p[c+2])/3*sc+c0[2])/S);let L=M.get(k);if(!L)M.set(k,L=[]);for(const v of [a,b,c])L.push(p[v]*sc+c0[0],p[v+1]*sc+c0[1],p[v+2]*sc+c0[2]);}};
  for(const m of D.mats){if(!m.nv||m.m===6)continue;for(const [,s,e] of m.dk)add(m,s,e);if(m.eg)add(m,m.eg.s[1],m.eg.s[2]);}
  for(const L of M.values())atRock3(new Float32Array(L),L.length/9);}
// ---- 物理計算：倒れた敵、ちぎれた体、かけらを、見えている床と壁に当てる（箱の角ごとに調べる）
var CWP;function cwFloor(){if(!PHYS)return;if(PGROUND&&PGROUND.world)PHYS.remove(PGROUND);CWP=new CANNON.Body({mass:0});CWP.addShape(new CANNON.Plane());CWP.quaternion.setFromAxisAngle(CV(1,0,0),-Math.PI/2);CWP.position.set(0,-900,0);PHYS.addBody(CWP);worldBodies.push(CWP);}
function cwBox(N,si,sj,xi,xj,qj,bi,bj){const B=BX.B,h=sj.halfExtents,S=bj.vk===1?.14:.03;bxRot(qj,B);let c=0;for(let i=0;i<8;i++){const a=(i&1?1:-1)*h.x,b=(i&2?1:-1)*h.y,e=(i&4?1:-1)*h.z,x=a*B[0]+b*B[3]+e*B[6],y=a*B[1]+b*B[4]+e*B[7],z=a*B[2]+b*B[5]+e*B[8],X=xj.x+x,Y=xj.y+y,Z=xj.z+z,g=Y-CAVE.y(X,Z)+S;
    if(g<=0){bxPt(N,si,sj,bi,bj,xj,0,1,0,x,y,z,Math.max(g,-.14));c++;}
    else if(g>.6){const q=cwD(X,Y,Z);if(q<0&&q>-4){const f=.7,u=cwD(X+f,Y,Z)-cwD(X-f,Y,Z),v=cwD(X,Y+f,Z)-cwD(X,Y-f,Z),w=cwD(X,Y,Z+f)-cwD(X,Y,Z-f),l=Math.sqrt(u*u+v*v+w*w);if(l>.1){bxPt(N,si,sj,bi,bj,xj,u/l,v/l,w/l,x,y,z,Math.max(q,-.14));c++;}}}}
  if(c)bxFric(N,c);}
// ================= 人の歩き方 =================
// 坂と段：床の表の傾きが CWSM より急な所へは、歩いて上がれない（壁のように止まる）。上からは下りられて、その上に立つと、すべり下りる。段へは、跳んで上がる。前は、段のふちと急な坂の上に、見えない壁があった
// 戻り値は、つかえたか。o：歩く人（pos、onGround）
const CWSM=1.45,_cwS={x:0,z:0};function cwGr(x,z){const e=.22;_cwS.x=(CAVE.y(x+e,z)-CAVE.y(x-e,z))/(2*e);_cwS.z=(CAVE.y(x,z+e)-CAVE.y(x,z-e))/(2*e);return Math.hypot(_cwS.x,_cwS.z);}
function cwSteep(p,on,dt){let h=false;for(let n=0;n<3;n++){const f=CAVE.y(p.x,p.z)-p.y;if(f<.01)break;const g=cwGr(p.x,p.z);if(g<=CWSM)break;const k=Math.min(f/g,.4)/g;p.x-=_cwS.x*k;p.z-=_cwS.z*k;h=true;}
  if(on&&!h){const g=cwGr(p.x,p.z);if(g>CWSM+.12){const k=5*dt/g;p.x-=_cwS.x*k;p.z-=_cwS.z*k;}}return h;}
// 上り坂での速さ（(x,z) から向き (ux,uz) へ）。急になるほど遅くなる
function cwUphill(x,z,ux,uz){cwGr(x,z);const s=_cwS.x*ux+_cwS.z*uz;return s<.7?1:Math.max(.42,1-(s-.7)*.9);}
// 回りこみ：岩、柱、箱、壁の出っぱりに当たって進めなくなったら、歩く向きだけを曲げて、横を通る。見ている向きと狙いは変えない。
// 1 コマの .06 秒ぶん以上つかえたら、まわりを .22m のますに区切って、そこから先へ .9m 進める所まで、いちばん短い道をさがす（cwFind）。回りこむ道の長さは lim まで（見て進むときは短く、見えない後ろや横へ進むときは長く）。無ければ、そのまま止まる
// o：歩く人（pos、vel、onGround）、A：覚えておく所（t：つかえている秒、T：回りこむ残りの秒、gx,gz：回りこむ先、ux,uz：もとの向き）
const cwaNew=()=>({t:0,T:0,a:0,ux:0,uz:0,gx:0,gz:0}),CWA=cwaNew(),_cwA=new V3(),_cwB=new V3(),_cwC=new V3();
// p を、向き (ux,uz) へ L m 歩かせてみて、進めた長さを返す。dn より深く落ちるなら -1
function cwTry(p,ux,uz,L,dn){const n=Math.ceil(L/.17),h=L/n,x0=p.x,z0=p.z;_cwC.set(ux*8,0,uz*8);for(let i=0;i<n;i++){const x=p.x,z=p.z;p.x+=ux*h;p.z+=uz*h;cwSteep(p,false,0);const f=Math.max(collide(p,.55,.3).floor,atMan(p,groundY(p.x,p.z),_cwC));if(f<p.y-dn)return -1;p.y=f;clampB(p,.5);if(i&&(p.x-x)*ux+(p.z-z)*uz<h*.15)break;}return (p.x-x0)*ux+(p.z-z0)*uz;}
// 置いた物の高さ（床から）
function cwObj(x,z){const [T,nx,nz,x0,z0,s]=CW.D.dm;x=Math.floor((x-x0)/s);z=Math.floor((z-z0)/s);if(x<0||z<0||x>=nx*T||z>=nz*T)return 0;const k=CW.S.dt[(z/T|0)*nx+(x/T|0)];return k<0?0:CW.D.dH[k][(z%T)*T+x%T]*.0125;}
// 高さ y から来た人が、(x,z) に立てるか。立てれば、その床の高さ、立てなければ -1e9
const CWR=[.32,0,-.32,0,0,.32,0,-.32,.226,.226,-.226,.226,.226,-.226,-.226,-.226];
function cwStand(x,z,y){if(cwW(x,z)<.5)return -1e9;const g=CAVE.y(x,z),o=cwObj(x,z),m=Math.min(y+AT_UB-g,y<g+2.45?2.99:99);if(o>Math.min(m,y+.6-g))return -1e9;const f=g+o;for(let k=0;k<16;k+=2)if(cwObj(x+CWR[k],z+CWR[k+1])>m)return -1e9;if(f<y-.6)return -1e9;if(g>y+.02&&cwGr(x,z)>CWSM)return -1e9;return f;}
const CFN=25,CFS=.22,_cf={y:new Float32Array(CFN*CFN),c:new Float32Array(CFN*CFN),f:new Int16Array(CFN*CFN),d:new Uint8Array(CFN*CFN),B:Array.from({length:64},()=>[])};
function cwFind(P0,ux,uz,lim,A){const N=CFN,S=CFS,H=N>>1,{y,c,f,d,B}=_cf;c.fill(1e9);d.fill(0);y.fill(NaN);for(const b of B)b.length=0;const at=(i,j)=>{const o=j*N+i;return o;},o0=H*N+H;y[o0]=P0.y;c[o0]=0;f[o0]=-1;B[0].push(o0);
  for(let b=0;b<64;b++)for(let e=0;e<B[b].length;e++){const o=B[b][e];if(d[o])continue;d[o]=1;const i=o%N,j=o/N|0,X=(i-H)*S,Z=(j-H)*S,q=X*ux+Z*uz;
    // ここから先へ進めるか：もとの場所より .9m 先まで
    if(o!==o0){let Y=y[o],k=0,L=Math.max(.7,.95-q);for(;k<L;k+=S){const v=cwStand(P0.x+X+ux*(k+S),P0.z+Z+uz*(k+S),Y);if(v<-1e8)break;Y=v;}
      if(k>=L){ // 道をたどり、まっすぐ行けるいちばん先のますを、行き先にする
        let g=o,p=o;const W=[];while(p!==o0){W.push(p);p=f[p];}W.reverse();g=W[0];for(let w=1;w<W.length;w++){const x1=(W[w]%N-H)*S,z1=((W[w]/N|0)-H)*S,l=Math.hypot(x1,z1),n=Math.ceil(l/.16);let v=P0.y,ok=true;for(let t=1;t<=n&&ok;t++){v=cwStand(P0.x+x1*t/n,P0.z+z1*t/n,v);ok=v>-1e8;}if(!ok)break;g=W[w];}
        A.gx=P0.x+(g%N-H)*S;A.gz=P0.z+((g/N|0)-H)*S;return c[o];}}
    if(c[o]>lim)continue;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){if(!u&&!v)continue;const a=i+u,k=j+v;if(a<0||k<0||a>=N||k>=N)continue;const n=k*N+a,C=c[o]+(u&&v?1.414:1)*S;if(d[n]||C>=c[n]-1e-4||C>lim)continue;const h=cwStand(P0.x+(a-H)*S,P0.z+(k-H)*S,y[o]);if(h<-1e8)continue;y[n]=h;c[n]=C;f[n]=o;B[Math.min(63,C/.06|0)].push(n);}}
  return 0;}
// 進みたい向き w に足す角度。lim：回りこむ道の長さ
function cwTurn(o,A,w,dt,lim){const l=Math.hypot(w.x,w.z);if(l<.15||!o.onGround){A.T=0;return 0;}const ux=w.x/l,uz=w.z/l,P0=o.pos,p=_cwA;
  if(A.T>0){A.T-=dt;const x=A.gx-P0.x,z=A.gz-P0.z,d=Math.hypot(x,z);if(A.T>0&&d>.1&&ux*A.ux+uz*A.uz>.86&&cwTry(p.copy(P0),ux,uz,.9,9)<.72)return Math.atan2(x,z)-Math.atan2(ux,uz);A.T=0;A.t=d>.1?0:.06;if(d>.1)return 0;}
  if(A.t<.06||l<.5)return 0;A.t=-.16;if(cwTry(p.copy(P0),ux,uz,.9,9)>.72)return 0;const c=cwFind(P0,ux,uz,lim||1.5,A);if(!c)return 0;
  const x=A.gx-P0.x,z=A.gz-P0.z;A.T=Math.hypot(x,z)/(l*8.8)*1.6+.12;A.ux=ux;A.uz=uz;return Math.atan2(x,z)-Math.atan2(ux,uz);}
// 1 コマ歩いたあと：進もうとした長さの 3 割 5 分も進めていないか（x,z：歩く前の場所）
function cwWalk(o,A,x,z,dt){const v=o.vel,q=v.x*v.x+v.z*v.z;if(q<2||!o.onGround)A.t=Math.min(A.t,0);else if(((o.pos.x-x)*v.x+(o.pos.z-z)*v.z)<.35*q*dt)A.t+=dt;else A.t=0;}
const cwRot=(w,a,q)=>{const c=Math.cos(a),s=Math.sin(a);return q.set(w.x*c+w.z*s,0,w.z*c-w.x*s);};
// 頭の上の岩：カメラが見る点を、岩の 25cm 下まで下げる（まわり .3m と、少し先も調べる）
function cwHead(h){const p=P.pos,v=P.vel;let m=9;for(let k=0;k<6;k++){const a=k*1.5708,r=k<4?.3:0,x=p.x+Math.sin(a)*r+(k===5?v.x*.1:0),z=p.z+Math.cos(a)*r+(k===5?v.z*.1:0);if(k===5&&cwW(x,z)<.3)break;m=Math.min(m,cwHit(_cwO.set(x,p.y+1.2,z),_cwU,0,1.8));}return Math.min(h,clamp(.95+m,1.9,2.6));}
// 跳んで、頭が岩に当たったら、そこから落ち始める
function cwBump(p,v,dt){if(v.y>0&&1.2+cwHit(_cwO.set(p.x,p.y+1.2,p.z),_cwU,0,1.6)<1.95+v.y*dt)v.y=0;}
// ================= 道案内 =================
// 敵の歩ける所を 2m ごとの点にして、つなぐ。目あて（自分、相方）からの道のりを .4 秒ごとに測り、目あてまでまっすぐ行けない敵と隊員は、道のりが短くなる方へ進む
// まっすぐ歩いて行けるか：ふちから m より内側だけを通って、終わりの手前 cut まで。はじめからふちにいるときは、ふちから離れて行く向きなら通れる
function cwSeg(M,x0,z0,x1,z1,m,cut){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(L/(L<8?.4:.7))),e=cut?Math.floor(n*(1-cut/Math.max(L,cut))):n;let e0=9;for(let i=1;i<e;i++){const t=i/n,q=cwM(M,x0+(x1-x0)*t,z0+(z1-z0)*t);if(q<m){if(e0===9)e0=cwM(M,x0,z0);if(!(e0<m+.15&&q>=e0-.03+.25*t*L))return false;}}return true;}
function cwNav(D){const [w,h,gx,gz,gc]=D.wg,E=D.E,K=4,nx=Math.floor(w/K),nz=Math.floor(h/K),id=new Int32Array(nx*nz).fill(-1),X=[],Z=[],R=[];
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let b=3,q=-1;for(let v=0;v<K;v++)for(let u=0;u<K;u++){const o=(j*K+v)*w+i*K+u,e=E[o]-(Math.abs(u-1.5)+Math.abs(v-1.5))*.4;if(E[o]>3&&e>b){b=e;q=o;}}if(q>=0){id[j*nx+i]=X.length;X.push(gx+(q%w)*gc);Z.push(gz+(q/w|0)*gc);R.push(E[q]*.1);}}
  const n=X.length,A=new Int32Array(n+1),B=[],C=[],L=Array.from({length:n},()=>[]);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=id[j*nx+i];if(a<0)continue;for(const [u,v] of [[1,0],[0,1],[1,1],[-1,1]]){const p=i+u,q=j+v;if(p<0||p>=nx||q>=nz)continue;const b=id[q*nx+p];if(b<0||!cwSeg(E,X[a],Z[a],X[b],Z[b],.15))continue;const c=Math.min(63,Math.round(Math.hypot(X[a]-X[b],Z[a]-Z[b])*10*(1+.35*Math.max(0,1.8-Math.min(R[a],R[b])))));L[a].push(b,c);L[b].push(a,c);}}
  for(let i=0;i<n;i++){A[i]=B.length;for(let k=0;k<L[i].length;k+=2){B.push(L[i][k]);C.push(L[i][k+1]);}}A[n]=B.length;
  return {nx,nz,id,X:Float32Array.from(X),Z:Float32Array.from(Z),R:Float32Array.from(R),A,B:Int32Array.from(B),C:Uint8Array.from(C),n,x0:gx,z0:gz,s:K*gc};}
// いちばん近い点（無ければ -1）。まっすぐ歩いて行ける点があれば、それを選ぶ（うすい岩の向こうの点を選ばない）
function cwNode(x,z,F){const N=CW.S.N,i=Math.floor((x-N.x0)/N.s),j=Math.floor((z-N.z0)/N.s);let b=-1,bd=1e9,c=-1,cd=1e9;for(let r=0;r<7;r++){for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u+=Math.abs(v)===r?1:Math.max(1,2*r)){const p=i+u,q=j+v;if(p<0||q<0||p>=N.nx||q>=N.nz)continue;const k=N.id[q*N.nx+p];if(k<0||F&&F.d[k]>=65535)continue;const d=(N.X[k]-x)**2+(N.Z[k]-z)**2;if(d<cd){cd=d;c=k;}if(d<bd&&cwSeg(CW.D.E,x,z,N.X[k],N.Z[k],.12)){bd=d;b=k;}}if(b>=0&&bd<=(r*N.s)**2+1||r>3&&c>=0)break;}return b>=0?b:c;}
const cwFld=()=>({k:-1,t:0,d:new Uint16Array(CW.S.N.n).fill(65535),p:new Int32Array(CW.S.N.n).fill(-1)}),CWB=Array.from({length:64},()=>[]);
// 目あての点 k からの道のり（10cm きざみ）と、目あてへ近づく次の点。end：この点に着いたらやめる
function cwFlood(F,k,end){const N=CW.S.N,{A,B,C}=N,d=F.d,p=F.p;F.k=k;d.fill(65535);p.fill(-1);if(k<0)return;d[k]=0;CWB[0].push(k);let left=1;for(let c=0;left>0;c++){const Q=CWB[c&63];for(let i=0;i<Q.length;i++){const a=Q[i];left--;if(d[a]!==c)continue;if(a===end){for(const q of CWB)q.length=0;return;}for(let e=A[a];e<A[a+1];e++){const b=B[e],v=c+C[e];if(v<d[b]){d[b]=v;p[b]=a;CWB[v&63].push(b);left++;}}}Q.length=0;}}
function cwField(t){return t===RP&&CW.S.F[1]?CW.S.F[1]:CW.S.F[0];}
function cwTick(){const S=CW.S,t=G.time||0;if(S.t>t+1)S.t=0;if(t<S.t)return;S.t=t+.4;S.i^=1;cwFlank(t);const two=NET.on&&RP;if(two&&!S.F[1])S.F[1]=cwFld();if(!two)S.F[1]=null;const F=two&&S.i?S.F[1]:S.F[0],q=two&&S.i?RP.pos:P.pos,k=cwNode(q.x,q.z);if(k!==F.k&&k>=0)cwFlood(F,k);if(two)S.t=t+.2;}
// (x,z) から、道のりの表 F をたどって、まっすぐ行けるいちばん先の点を g.x、g.z に入れる。返すのは道のり（m）。たどれなければ -1
// もう点の上にいるときは、次の点へ（角で、同じ点のまわりを回り続けない）
function cwAhead(F,x,z,g,m){const N=CW.S.N,k=cwNode(x,z,F);if(k<0)return -1;const l=Math.hypot(N.X[k]-x,N.Z[k]-z);let b=k,q=k;if(l<1.4&&F.p[k]>=0)b=F.p[k];for(let i=0;i<16;i++){q=F.p[q];if(q<0||!cwSeg(CW.D.E,x,z,N.X[q],N.Z[q],m))break;b=q;}g.x=N.X[b];g.z=N.Z[b];return F.d[k]*.1+l;}
// 敵：目あて T が見えているか（g.see）、まっすぐ歩いて行けるか（g.clr）。行けないときは、進む向き g.mx、g.mz
function cwGuide(e,T,dist,dx,dz){let g=e.cg;if(!g)g=e.cg={t:0,see:true,clr:true,x:0,z:0,mx:0,mz:0,len:0,o:(e.phase%1-.5)*2,up:20,px:0,pz:0,pt:0,bl:0,sd:e.phase%1<.5?1:-1};const now=G.time,tp=T.pos;
  if(now>=g.t||g.t>now+1){g.t=now+.22+(e.phase%1)*.12;const y=e.pos.y+(e.def.fly?0:1.5*e.s),X=tp.x-e.pos.x,Y=tp.y+1.3-y,Z=tp.z-e.pos.z,L=Math.sqrt(X*X+Y*Y+Z*Z)||1;g.see=cwRay(_cwO.set(e.pos.x,y,e.pos.z),_cwV.set(X/L,Y/L,Z/L),L-1.2)>L;
    g.clr=e.def.fly?g.see:g.see&&dist<110&&cwSeg(CW.D.E,e.pos.x,e.pos.z,tp.x,tp.z,.45,3);if(!g.clr){g.len=cwAhead(cwField(T),e.pos.x,e.pos.z,g,.55);if(g.len<0)g.clr=true;else{const a=g.x-e.pos.x,b=g.z-e.pos.z,l=Math.hypot(a,b);if(l>5){const u=g.x-b/l*g.o*3,v=g.z+a/l*g.o*3;if(cwM(CW.D.E,u,v)>.8&&cwSeg(CW.D.E,e.pos.x,e.pos.z,u,v,.55)){g.x=u;g.z=v;}}}}
    // 進もうとしているのに動けていない（角や、置いた物に引っかかった）：横へよける
    if(!e.def.fly&&!g.clr&&e.onGround&&now-g.pt<.6&&Math.hypot(e.pos.x-g.px,e.pos.z-g.pz)<.09*e.spd){if(++g.bl>1){const E=CW.D.E,x=e.pos.x,z=e.pos.z,a0=Math.atan2(g.x-x,g.z-z);if(g.bl%4===0)g.sd=-g.sd;for(const q of [.8,1.4,-.8,2,-1.4,2.7,-2]){const a=a0+q*g.sd,u=x+Math.sin(a)*3,v=z+Math.cos(a)*3;if(cwM(E,u,v)>.35&&cwSeg(E,x,z,u,v,.12)){g.x=u;g.z=v;g.t=now+.55;break;}}}}else g.bl=0;g.px=e.pos.x;g.pz=e.pos.z;g.pt=now;
    if(e.def.fly)g.up=cwUp(e.pos.x,e.pos.y,e.pos.z);}
  if(!g.clr){const a=g.x-e.pos.x,b=g.z-e.pos.z,l=Math.hypot(a,b);if(l<1.6)g.t=0;if(l>.05){g.mx=a/l;g.mz=b/l;}else{g.mx=dx;g.mz=dz;}}return g;}
// 飛ぶ敵の高さ：道より 6m 低い所（湖や穴の上）までは下りない。天井から 3m は空ける
function cwFlyY(e){const r=CAVE.near(e.pos.x,e.pos.z),f=Math.max(e.floor,r.y-6),u=e.cg?e.cg.up:20;return Math.max(f+2.5,Math.min(f+e.alt,e.pos.y+u-3));}
// クモの跳ぶ長さ：歩ける所の中に下りるように縮める
function cwLeap(x,z,ux,uz,D){let t=1;while(t<D&&cwM(CW.D.E,x+ux*t,z+uz*t)>.25)t+=.8;return Math.max(2.2,Math.min(D,t));}
// 隊員：行き先（gx,gz）へまっすぐ行けなければ、道をたどる向きを返す
const _cwG={x:0,z:0},_cwN=new V3();
function cwWay(n,gx,gz){_cwN.set(gx,0,gz);cwPut(CW.D.W,_cwN,.9);_cwG.x=_cwN.x;_cwG.z=_cwN.z;if(!cwSeg(CW.D.E,n.pos.x,n.pos.z,_cwN.x,_cwN.z,.45,1.5)){if(cwAhead(CW.S.F[0],n.pos.x,n.pos.z,_cwG,.55)<0){_cwG.x=_cwN.x;_cwG.z=_cwN.z;}}return _cwG;}
// 敵の歩けない所（棚田の上の段、空中）にいるとき：まわり 45m の、まっすぐ見える点。e：敵の側
function cwSee(p,e){const N=CW.S.N,L=[];for(let i=0;i<N.n;i++){const d=(N.X[i]-p.x)**2+(N.Z[i]-p.z)**2;if(d<2025)L.push([d,i]);}L.sort((a,b)=>a[0]-b[0]);for(let i=0,n=0,g=Math.max(1,L.length>>5);i<L.length&&n<30;i+=g,n++){const k=L[i][1],x=N.X[k],z=N.Z[k],o=_cwT.set(x,CAVE.y(x,z)+2.6,z);if(e?nvClr(o,p,1.5,.8):nvClr(p,o,0,.8))return k;}return -1;}
// 誘導ミサイルの道（part_nav.js の nvTun の代わり）：敵の道案内と同じ点をたどるので、柱の多い広間でも、まわりこめる。曲がり角の点の並びを返す（終わりは p1）。道が無ければ null。高さは床から 1.7〜2.8m（きのこのかさや、倒れた柱の下を通る）
const _cwT=new V3();function cwTun(p0,p1){const S=CW.S,N=S.N;let a=cwNode(p0.x,p0.z,S.F[0]),b=cwNode(p1.x,p1.z,S.F[0]);if(a<0)a=cwSee(p0,0);if(b<0)b=cwSee(p1,1);if(a<0||b<0)return null;const F=S.Q||(S.Q=cwFld());cwFlood(F,b,a);if(F.d[a]>=65535)return null;
  const L=[a];for(let k=F.p[a];k>=0;k=F.p[k])L.push(k);L.unshift(a);L.push(b);const n=L.length-1,V=[p0],X=i=>i?i<n?N.X[L[i]]:p1.x:p0.x,Z=i=>i?i<n?N.Z[L[i]]:p1.z:p0.z,at=i=>{if(V[i])return V[i];if(i===n)return V[i]=p1.clone();const x=X(i),z=Z(i),f=CAVE.y(x,z),u=Math.min(cwUp(x,f+1.2,z),atHitB(_cwT.set(x,f+1.2,z),_cwU,0,4));return V[i]=new V3(x,f+1.2+clamp(u*.5,.5,1.6),z);},R=[];
  for(let i=0;i<n;){let j=i+1;while(j<n&&cwSeg(CW.D.E,X(i),Z(i),X(j+1),Z(j+1),clamp(Math.min(N.R[L[i]],N.R[L[j+1]])-.1,.4,1.4)))j++;while(j>i+1&&!cwFre(at(i),at(j),j===n?1.5:0))j=i+(j-i>>1);if(j<n&&(!cwRoom(at(j))||j===i+1&&!cwFre(at(i),at(j),0)))V[j]=cwDuck(at(i),at(j))||V[j];R.push(at(j));i=j;}return R;}
// 角の点のまわり 1.2m に、柱などが無いか（曲がるときは、角の外へ少しふくらむ）
const cwRoom=p=>{for(let k=0;k<8;k++)if(atHitB(p,_cwT.set(Math.sin(k*.7854),0,Math.cos(k*.7854)),0,1.2)<1.2)return false;return true;};
// となりの点へ、まっすぐ飛べないとき（木枠の筋かい、つり下がった物、かたむいた柱）と、点のすぐそばに柱があるとき：点の高さと横を少しずつ変えて、通れる所をさがす。無ければ null
const CWDK=[[0,1.5],[0,2.2],[.9,1.7],[-.9,1.7],[0,3.4],[.9,2.7],[-.9,2.7],[1.7,1.9],[-1.7,1.9]];// まっすぐ飛べるか：まん中と、左右 .4m・.8m の 5 本で見る（細い柱のすぐそばを通らない）
const cwFre=(a,b,s)=>nvClr(a,b,s,.8)&&nvClr(a,b,s,.4);
function cwDuck(a,b){const l=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=(b.z-a.z)/l,nz=(a.x-b.x)/l,o=new V3();for(const w of [.8,.4,0])for(const [u,h] of CWDK){o.set(b.x+nx*u,0,b.z+nz*u);o.y=CAVE.y(o.x,o.z)+h;if(cwD(o.x,o.y,o.z)>.7&&(!w||cwRoom(o))&&nvClr(a,o,0,w)&&(w!==.8||nvClr(a,o,0,.4)))return o;}return null;}
// ---- 群れの待つ場所：道の点の番号
const CWS={c13:[3.7,5.8,8.2,10.9,13.2,16.9],c14:[2.7,7.6,10,12.8],c15:[4.1,6.3,9,11.2,14.2]};
function cwAt(i){const C=CAVE.cs,k=Math.floor(i),s=C[k]+(C[Math.min(C.length-1,k+1)]-C[k])*(i-k),S=CAVE.smp,n=CAVE.n0-1;return S[clamp(Math.round(s/CAVE.L*n),0,n)];}
// 分かれ道でも待つ群れ：[道, 割合]。その波の群れを、もとの道と半分ずつに分ける（数と強さは変えない）
const CWS2={c13:[[1,.55],0,0,[2,.6],[3,.5],0],c14:[[1,.42],0,[2,.45],[3,.45]],c15:[[1,.42],[1,.78],0,[2,.42],[3,.42]]};
const cwIdx=(i,n)=>{const m=CWS[CWK[stageIdx]].length-1;return clamp(Math.round(i*m/Math.max(1,n-1)),0,m);};
function cwSpot(i,n){return cwAt(CWS[CWK[stageIdx]][cwIdx(i,n)]);}
function cwSpot2(i,n){const q=CWS2[CWK[stageIdx]][cwIdx(i,n)];return q&&CW.D.lan[q[0]]?cwLane(q[0],q[1]):null;}
// 群れのかたまり k の、まん中と、どちらの道か
function cwClu(k,nc,x,z){const s=nc>1&&k&1?cwSpot2(G.wave,WAVES.length):null;return s?[s.x+rand(-10,10),s.z+rand(-10,10),s]:[x+rand(-10,10),z+rand(-10,10),null];}
// 片方の群れが気づいたら、もう片方も、少しおくれて動き出す（分かれ道をまわって来る）
function cwFlank(t){if(NET.guest||G.state!=='playing'){CW.wa=0;return;}let a=false,n=0;for(const e of enemies)if(!e.dead&&e.cs){if(e.aggro)a=true;else if(e.alertT<=0)n++;}if(!a||!n){CW.wa=0;return;}if(!CW.wa||CW.wa>t+20){CW.wa=t+rand(8,13);return;}if(t<CW.wa)return;CW.wa=0;
  for(const e of enemies)if(!e.dead&&e.cs&&!e.aggro&&e.alertT<=0)e.alertT=rand(.2,3);if(n>2){const q={sp:'オペレーター',t:AMB_TEXT.amb_0,key:'amb_0',hq:true,story:true};radioQ=radioQ.filter(m=>m.story);radioQ.unshift(q);subT=Math.min(subT,0);hostEv('say',q.sp,q.t,q.key);}}
// 群れの 1 匹ずつの場所：待つ場所から、岩にさえぎられずに歩いて行ける所まで寄せる
function cwNear(v,c){c=c||cwSpot(G.wave,WAVES.length);for(let k=0;k<7;k++){if(cwM(CW.D.E,v.x,v.z)>.5&&cwSeg(CW.D.E,c.x,c.z,v.x,v.z,.1))return v;v.x+=(c.x-v.x)*.3;v.z+=(c.z-v.z)*.3;}return v;}
// 不意打ち：自分からの道のりで、場所を選ぶ
function cwAmbush(kind,n){const N=CW.S.N,F=CW.S.F[0],s0=CAVE.near(P.pos.x,P.pos.z).s,lo=kind==='behind'?260:100,hi=kind==='behind'?620:300,L=[];cwFlood(F,cwNode(P.pos.x,P.pos.z));for(let i=0;i<N.n;i++){const d=F.d[i];if(d<lo||d>hi||N.R[i]<1.2)continue;if(kind==='behind'&&CAVE.near(N.X[i],N.Z[i]).s>s0-12)continue;L.push(i);}
  if(!L.length)return null;const Q=[0,1,2].map(()=>L[RND$()*L.length|0]),pts=[];for(let i=0;i<n;i++){const k=Q[i%3],v=cwPut(CW.D.E,new V3(N.X[k]+rand(-4,4),0,N.Z[k]+rand(-4,4)),1);pts.push([v.x,null,v.z]);}return pts;}
// ---- レーダー：歩ける所のふちを線にする
function cwEdge(D){const [w,h,gx,gz,gc]=D.wg,W=D.W,K=3,nx=Math.floor((w-1)/K),nz=Math.floor((h-1)/K),at=(i,j)=>W[j*K*w+i*K]+.5,N=new Map(),Q=new Map(),pt=(e,i,j,a,b)=>{const t=clamp(a/(a-b),0,1);Q.set(e,e&1?[gx+i*K*gc,gz+(j+t)*K*gc]:[gx+(i+t)*K*gc,gz+j*K*gc]);},ln=(a,b)=>{for(const [p,q] of [[a,b],[b,a]]){let L=N.get(p);if(!L)N.set(p,L=[]);L.push(q);}},O=nx+2;
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=at(i,j),b=at(i+1,j),c=at(i,j+1),d=at(i+1,j+1),E=[],T=2*(j*O+i),B=2*((j+1)*O+i),l=T+1,r=T+3;if(a>0!==b>0){pt(T,i,j,a,b);E.push(T);}if(a>0!==c>0){pt(l,i,j,a,c);E.push(l);}if(b>0!==d>0){pt(r,i+1,j,b,d);E.push(r);}if(c>0!==d>0){pt(B,i,j+1,c,d);E.push(B);}if(E.length===2)ln(E[0],E[1]);else if(E.length===4){ln(E[0],a>0?E[2]:E[1]);ln(a>0?E[1]:E[2],E[3]);}}
  const seen=new Set(),out=[];for(const k of N.keys()){if(seen.has(k))continue;const go=(k0)=>{const L=[];let c=k0;for(;;){let n=-1;for(const q of N.get(c))if(!seen.has(q)){n=q;break;}if(n<0)break;seen.add(n);L.push(n);c=n;}return L;};seen.add(k);const A=go(k),B=go(k).reverse();const L=[...B,k,...A];if(L.length<4)continue;const V=L.map(q=>Q.get(q));if(N.get(L[0]).includes(L[L.length-1]))V.push(V[0]);
    // まっすぐに近い点を抜く
    const S=[V[0]],rd=(a,b)=>{let m=0,k=-1;const [x,z]=V[a],[X,Z]=V[b],l=Math.hypot(X-x,Z-z);for(let i=a+1;i<b;i++){const d=l>.1?Math.abs((V[i][0]-x)*(Z-z)-(V[i][1]-z)*(X-x))/l:Math.hypot(V[i][0]-x,V[i][1]-z);if(d>m){m=d;k=i;}}if(m>.8){rd(a,k);rd(k,b);}else S.push(V[b]);};rd(0,V.length-1);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const [x,z] of S){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}out.push({S,x0,x1,z0,z1});}
  return out;}
function cwRadar(c,toR,x,z,R){c.strokeStyle='#86c4d0';/* 岩の壁。赤い線（作戦の範囲の外）だと、敵の点とまぎれる */for(const q of CW.S.R){if(q.x0>x+R||q.x1<x-R||q.z0>z+R||q.z1<z-R)continue;const S=q.S;let a=false,i=0;for(;i<S.length;i++){const p=S[i],n=S[i+1]||p,m=S[i-1]||p,near=u=>u[0]>x-R&&u[0]<x+R&&u[1]>z-R&&u[1]<z+R;if(!near(p)&&!near(n)&&!near(m)){a=false;continue;}const [X,Y]=toR(p[0],p[1]);if(a)c.lineTo(X,Y);else{c.moveTo(X,Y);a=true;}}}}
// ---- 作戦を始めるとき
function cwSetup(D){const S=CW.S={t:0,i:0,F:[]};S.w=cwWatMake(D);S.G=cwGrid(D);S.N=cwNav(D);S.F=[cwFld(),null];S.R=cwEdge(D);cwProps(D);cwFloor();cwFlood(S.F[0],cwNode(SPAWN.x,SPAWN.z));}
