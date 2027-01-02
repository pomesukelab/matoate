// ---- がれきの物理計算を軽くする：動いている物がないコマは計算しない。あるときも、周りの建物だけを調べる
const VRB={sum:-1,cells:new Map(),big:[],dyn:[],h:.02,bp:null,cm:null,cp:null,busy:0,f:new Float32Array(4096)};
const vrHit=(a,b)=>a.lowerBound.x<=b.upperBound.x&&a.upperBound.x>=b.lowerBound.x&&a.lowerBound.y<=b.upperBound.y&&a.upperBound.y>=b.lowerBound.y&&a.lowerBound.z<=b.upperBound.z&&a.upperBound.z>=b.lowerBound.z;
// 地下道のある街（都市、高層、港）では、地面が平面ではなく箱なので、がれきの山を受けもつ面を別に置く。倒れた敵(vk=1)と、ちぎれた体(vk=3)だけが乗る（ほかの物は前のまま、山の中の地面に落ちる）
var RUBP;function vrRub(){RUBP=new CANNON.Body({mass:0});RUBP.addShape(new CANNON.Plane());RUBP.quaternion.setFromAxisAngle(CV(1,0,0),-Math.PI/2);PHYS.addBody(RUBP);worldBodies.push(RUBP);}
// 体のちぎれた部分(vk=3)は建物と地面だけに当てる。動く物が多いときは、死体(1)とがれき(2)どうしも当てない（車などの物とは当てる）
function vrPairs(w,p1,p2){const B=w.bodies,dyn=VRB.dyn;dyn.length=0;let sum=0,aw=0;
  for(let i=0;i<B.length;i++){const b=B[i];if(b.type===CANNON.Body.STATIC)sum+=b.id*7+1;else if(b.sleepState!==2){if(b.aabbNeedsUpdate)b.computeAABB();if(AT.R.length)atBury(b);dyn.push(b);if(b.vk!==3)aw++;}}
  VRB.busy=aw;const na=dyn.length;for(let i=0;i<B.length;i++){const b=B[i];if(b.type!==CANNON.Body.STATIC&&b.sleepState===2&&b.vk!==3){if(b.aabbNeedsUpdate)b.computeAABB();dyn.push(b);}}
  if(sum!==VRB.sum){VRB.sum=sum;VRB.cells.clear();VRB.big.length=0;
    for(const b of B){if(b.type!==CANNON.Body.STATIC)continue;b.computeAABB();const l=b.aabb.lowerBound,u=b.aabb.upperBound;
      if(!(u.x-l.x<90&&u.z-l.z<90)){VRB.big.push(b);continue;}
      for(let i=Math.floor(l.x/16);i<=Math.floor(u.x/16);i++)for(let j=Math.floor(l.z/16);j<=Math.floor(u.z/16);j++){const k=i*4096+j;let L=VRB.cells.get(k);if(!L)VRB.cells.set(k,L=[]);L.push(b);}}}
  const many=aw>14,N=dyn.length;if(VRB.f.length<N*4)VRB.f=new Float32Array(N*8);const F=VRB.f;for(let i=0;i<N;i++){const q=dyn[i].aabb,o=i*4;F[o]=q.lowerBound.x;F[o+1]=q.upperBound.x;F[o+2]=q.lowerBound.z;F[o+3]=q.upperBound.z;}
  for(let i=0;i<na;i++){const d=dyn[i],A=d.aabb;
    for(const b of VRB.big)if(b===CWP||(b===RUBP?(d.vk===1||d.vk===3)&&A.lowerBound.y<atTopB(A):b.shapes[0].type===CANNON.Shape.types.PLANE?A.lowerBound.y<b.position.y+.02||A.lowerBound.y<b.position.y+atTopB(A)+.02:vrHit(A,b.aabb))){p1.push(d);p2.push(b);}
    const i0=Math.floor(A.lowerBound.x/16),i1=Math.floor(A.upperBound.x/16),j0=Math.floor(A.lowerBound.z/16),j1=Math.floor(A.upperBound.z/16);
    for(let ci=i0;ci<=i1;ci++)for(let cj=j0;cj<=j1;cj++){const L=VRB.cells.get(ci*4096+cj);if(L)for(const b of L)if(b._vs!==d&&vrHit(A,b.aabb)){b._vs=d;p1.push(d);p2.push(b);}}
    for(let q=p1.length-1;q>=0&&p1[q]===d;q--)p2[q]._vs=null;
    if(d.vk===3)continue;const lx=A.lowerBound.x,ux=A.upperBound.x,lz=A.lowerBound.z,uz=A.upperBound.z,f=many&&d.vk;
    for(let j=i+1;j<N;j++){const o=j*4;if(F[o]>ux||F[o+1]<lx||F[o+2]>uz||F[o+3]<lz)continue;const e=dyn[j];if(e.vk===3||f&&e.vk)continue;if(vrHit(A,e.aabb)){p1.push(d);p2.push(e);}}}}
// ---- 箱どうし、箱と地面の当たり判定。元の部品（一般の多面体用）と同じ答えを、箱だけの式で出す
const BX={A:new Float64Array(9),B:new Float64Array(9),R:new Float64Array(9),Q:new Float64Array(9),a:new Float64Array(3),b:new Float64Array(3),t:new Float64Array(3),p:new Float64Array(60),o:new Float64Array(60)};
function bxRot(q,m){const x=q.x,y=q.y,z=q.z,w=q.w;m[0]=1-2*(y*y+z*z);m[1]=2*(x*y+z*w);m[2]=2*(x*z-y*w);m[3]=2*(x*y-z*w);m[4]=1-2*(x*x+z*z);m[5]=2*(y*z+x*w);m[6]=2*(x*z+y*w);m[7]=2*(y*z-x*w);m[8]=1-2*(x*x+y*y);}
function bxClip(p,n,o,k,lim){ // |座標k| が lim 以下の部分だけ残す
  for(let s=1;s>=-1;s-=2){let m=0;for(let i=0;i<n;i++){const a=i*3,b=((i+1)%n)*3,da=s*p[a+k]-lim,db=s*p[b+k]-lim;
      if(da<=0){o[m]=p[a];o[m+1]=p[a+1];o[m+2]=p[a+2];m+=3;}
      if((da<0&&db>0)||(da>0&&db<0)){const f=da/(da-db);o[m]=p[a]+(p[b]-p[a])*f;o[m+1]=p[a+1]+(p[b+1]-p[a+1])*f;o[m+2]=p[a+2]+(p[b+2]-p[a+2])*f;m+=3;}}
    n=m/3;for(let i=0;i<m;i++)p[i]=o[i];if(!n)return 0;}
  return n;}
function bxFric(N,n){N.createFrictionFromAverage(n);const F=N.frictionResult,L=F.length;if(L>1&&n>1)for(let i=L-2;i<L;i++){F[i].minForce*=n;F[i].maxForce*=n;}}
// すべる箱：cannon.js の「まさつの力の上限」は、1 回の計算（1/50 秒）で消してよい勢いとして使われるので、地面に触れた箱は、すぐ止まる。箱の mu が 0 でないときは、その箱だけ、1 秒に mu m/s ずつ遅くなる（すべる）ように、全部の当たりを調べ終わった所で書きかえる。向きは、すべっている向きにそろえる（元のままだと、縦と横に別々に効いて、ななめに押しても道にそって曲がっていく）（part_osu.js が、放射器で押している死がいに使う。箱の地面、平らな面、森や渓谷のでこぼこの地面、地底のどれでも同じ）
const bxMu=f=>{const a=f.bi.mu,b=f.bj.mu;return a>.01&&!(b>.01&&b<a)?f.bi:b>.01?f.bj:null;};
// 森や渓谷の地面（Heightfield）は、三角の柱のならびなので、となりの柱の横の面に、ひっかかることがある。本当の斜面には無い、ほぼ横向きの当たりは、すべる箱では数えない
const bxSeam=(f,q,y)=>{const o=f.bi===q?f.bj:f.bi;return y<.2&&y>-.2&&o.mass===0&&o.shapes[0]&&o.shapes[0].type===CANNON.Shape.types.HEIGHTFIELD;};
function bxSlide(R,F){const c=BX.c||(BX.c=new CANNON.Vec3());for(const e of R){const q=bxMu(e);if(q&&bxSeam(e,q,e.ni.y))e.enabled=false;}
  for(let i=0;i+1<F.length;i+=2){const q=bxMu(F[i]);if(q)q.mc=0;}for(let i=0;i+1<F.length;i+=2){const q=bxMu(F[i]);if(q)q.mc++;}
  for(let i=0;i+1<F.length;i+=2){const g=F[i],f=F[i+1],q=bxMu(g);if(!q)continue;g.t.cross(f.t,c);if(bxSeam(g,q,c.y)){g.enabled=f.enabled=false;continue;}const m=q.mass*q.mu*VRB.h/q.mc,V=q.velocity;const u=V.x*c.x+V.y*c.y+V.z*c.z,x=V.x-c.x*u,y=V.y-c.y*u,z=V.z-c.z*u,l=Math.sqrt(x*x+y*y+z*z);if(l>.05){g.t.set(x/l,y/l,z/l);c.cross(g.t,f.t);}g.minForce=f.minForce=-m;g.maxForce=f.maxForce=m;}}
// 放射器で押した死がい（箱の gt が 1。触れた死がいにも移る。消えるまでそのまま：押したあとの山は重なったまま眠るので、もどすと、次に何かが当たったときに、はじけ飛ぶ）が、ほかの死がいや車と深く重なっているとき（動いている物が多い間は、すりぬけるので、重なることがある）：元のままだと、秒速 20〜30m ではじけ飛んで、押しているように見えない。.5m より浅ければ、ゆっくり離し、それより深ければ、重なったまま押していく。銃や爆発で倒したときの飛び方は、前のまま
const BXD=[.5,.8,.15]; // 重なりの m：ここまでは離す、ここから先は離さない、1 回の計算で離すときの深さの上限
function vrBoxBox(si,sj,xi,xj,qi,qj,bi,bj){
  const {A,B,R,Q,a,b,t,p,o}=BX,ha=si.halfExtents,hb=sj.halfExtents;a[0]=ha.x;a[1]=ha.y;a[2]=ha.z;b[0]=hb.x;b[1]=hb.y;b[2]=hb.z;
  bxRot(qi,A);bxRot(qj,B);const dx=xj.x-xi.x,dy=xj.y-xi.y,dz=xj.z-xi.z;let best=1e9,kind=-1,d;
  for(let i=0;i<3;i++){const i3=i*3,ax=A[i3],ay=A[i3+1],az=A[i3+2];t[i]=dx*ax+dy*ay+dz*az;
    for(let j=0;j<3;j++){const j3=j*3,v=ax*B[j3]+ay*B[j3+1]+az*B[j3+2];R[i3+j]=v;Q[i3+j]=Math.abs(v);}
    d=a[i]+b[0]*Q[i3]+b[1]*Q[i3+1]+b[2]*Q[i3+2]-Math.abs(t[i]);if(d<0)return;if(d<best){best=d;kind=i;}}
  for(let j=0;j<3;j++){d=b[j]+a[0]*Q[j]+a[1]*Q[3+j]+a[2]*Q[6+j]-Math.abs(t[0]*R[j]+t[1]*R[3+j]+t[2]*R[6+j]);if(d<0)return;if(d<best-1e-9){best=d;kind=3+j;}}
  for(let i=0;i<3;i++){const i1=(i+1)%3,i2=(i+2)%3;for(let j=0;j<3;j++){const r=R[i*3+j],l2=1-r*r;if(l2<1e-4)continue;const j1=(j+1)%3,j2=(j+2)%3;
    d=a[i1]*Q[i2*3+j]+a[i2]*Q[i1*3+j]+b[j1]*Q[i*3+j2]+b[j2]*Q[i*3+j1]-Math.abs(t[i2]*R[i1*3+j]-t[i1]*R[i2*3+j]);if(d<0)return;d/=Math.sqrt(l2);if(d*1.03+.004<best){best=d;kind=6+i*3+j;}}}
  let lim=-1e9;if((bi.gt||bj.gt)&&bi.mass>0&&bj.mass>0){if(bi.vk===1)bi.gt=1;if(bj.vk===1)bj.gt=1;if(best>BXD[1])return;lim=-BXD[2]*Math.min(1,(BXD[1]-best)/(BXD[1]-BXD[0]));}
  // 離す向き s（j から i へ）
  let sx,sy,sz;if(kind<3){const k=kind*3;sx=A[k];sy=A[k+1];sz=A[k+2];}else if(kind<6){const k=kind*3-9;sx=B[k];sy=B[k+1];sz=B[k+2];}
  else{const u=((kind-6)/3|0)*3,v=(kind%3)*3;sx=A[u+1]*B[v+2]-A[u+2]*B[v+1];sy=A[u+2]*B[v]-A[u]*B[v+2];sz=A[u]*B[v+1]-A[u+1]*B[v];const l=1/Math.sqrt(sx*sx+sy*sy+sz*sz);sx*=l;sy*=l;sz*=l;}
  if(sx*dx+sy*dy+sz*dz>0){sx=-sx;sy=-sy;sz=-sz;}
  let jb=0,vb=0,ia=0,va=0;for(let k=0;k<3;k++){const u=B[k*3]*sx+B[k*3+1]*sy+B[k*3+2]*sz,v=A[k*3]*sx+A[k*3+1]*sy+A[k*3+2]*sz;if(Math.abs(u)>Math.abs(vb)){vb=u;jb=k;}if(Math.abs(v)>Math.abs(va)){va=v;ia=k;}}
  const sb=vb>0?1:-1,sa=va>0?-1:1,j1=(jb+1)%3,j2=(jb+2)%3,i1=(ia+1)%3,i2=(ia+2)%3;
  for(let q=0;q<4;q++){const u=q===0||q===3?b[j1]:-b[j1],v=q<2?b[j2]:-b[j2];for(let k=0;k<3;k++)p[q*3+k]=t[k]+sb*b[jb]*R[k*3+jb]+u*R[k*3+j1]+v*R[k*3+j2];}
  let n=bxClip(p,4,o,i1,a[i1]);if(n)n=bxClip(p,n,o,i2,a[i2]);if(!n)return;
  let m=0;for(let i=0;i<n;i++){const dp=sa*p[i*3+ia]-a[ia];if(dp<=0){o[m*4]=p[i*3];o[m*4+1]=p[i*3+1];o[m*4+2]=p[i*3+2];o[m*4+3]=dp;m++;}}if(!m)return;
  let keep=-1;if(m>4){keep=0;for(let w=0;w<4;w++){let bi_=0,bv=-1e9;for(let i=0;i<m;i++){const u=o[i*4+i1],v=o[i*4+i2],s=(w<2?u+v:u-v)*(w&1?-1:1)-o[i*4+3]*.5;if(s>bv){bv=s;bi_=i;}}keep|=1<<bi_;}}
  const nx=sa*A[ia*3],ny=sa*A[ia*3+1],nz=sa*A[ia*3+2],ox=xi.x-bi.position.x,oy=xi.y-bi.position.y,oz=xi.z-bi.position.z,qx=xi.x-bj.position.x,qy=xi.y-bj.position.y,qz=xi.z-bj.position.z;let c=0;
  for(let i=0;i<m;i++){if(!(keep&1<<i))continue;const u=o[i*4],v=o[i*4+1],w=o[i*4+2],dp=Math.max(o[i*4+3],lim),x=u*A[0]+v*A[3]+w*A[6],y=u*A[1]+v*A[4]+w*A[7],z=u*A[2]+v*A[5]+w*A[8];
    const r=this.createContactEquation(bi,bj,si,sj);r.ni.set(-sx,-sy,-sz);r.ri.set(x-nx*dp+ox,y-ny*dp+oy,z-nz*dp+oz);r.rj.set(x+qx,y+qy,z+qz);this.result.push(r);c++;}
  if(c)bxFric(this,c);}
function bxPt(N,si,sj,bi,bj,xj,nx,ny,nz,x,y,z,dp){const r=N.createContactEquation(bi,bj,si,sj),p=bi.position,q=bj.position;r.ni.set(nx,ny,nz);r.ri.set(xj.x+x-nx*dp-p.x,xj.y+y-ny*dp-p.y,xj.z+z-nz*dp-p.z);r.rj.set(xj.x+x-q.x,xj.y+y-q.y,xj.z+z-q.z);N.result.push(r);}
function vrPlaneBox(si,sj,xi,xj,qi,qj,bi,bj){ // si=平面 sj=箱
  if(bi===CWP)return cwBox(this,si,sj,xi,xj,qj,bi,bj); // 地下ステージの床と壁（part_cwg.js）
  const {A,B}=BX,h=sj.halfExtents;bxRot(qi,A);bxRot(qj,B);const nx=A[6],ny=A[7],nz=A[8],D=(xj.x-xi.x)*nx+(xj.y-xi.y)*ny+(xj.z-xi.z)*nz;
  const u=(B[0]*nx+B[1]*ny+B[2]*nz)*h.x,v=(B[3]*nx+B[4]*ny+B[5]*nz)*h.y,w=(B[6]*nx+B[7]*ny+B[8]*nz)*h.z;const T=AT.R.length&&ny>.9?atTopB(bj.aabb):0,G=bi!==RUBP,S=(bj.bu||0)+(bj.vk===1?.3:0);if(D-Math.abs(u)-Math.abs(v)-Math.abs(w)>T||!T&&!G)return;let c=0; // T：がれきの山の高さ。山の上では、角ごとに、そこの高さに当てる（part_atari.js）
  for(let i=0;i<8;i++){const a=i&1?1:-1,b=i&2?1:-1,e=i&4?1:-1;let dp=D+a*u+b*v+e*w;if(dp>T)continue;const x=a*h.x*B[0]+b*h.y*B[3]+e*h.z*B[6],y=a*h.x*B[1]+b*h.y*B[4]+e*h.z*B[7],z=a*h.x*B[2]+b*h.y*B[5]+e*h.z*B[8];if(T){const f=atRough(xj.x+x,xj.z+z)-S;if(f>0)dp=Math.max(dp-f,-.12);else if(!G)continue;}if(dp>0)continue;
    bxPt(this,si,sj,bi,bj,xj,nx,ny,nz,x,y,z,dp);c++;}
  if(T&&bj.vk===1){ // 倒れた敵は大きいので、角だけだと、山のてっぺんが体の中へ入る。下を向いた面のまん中と、その四方でも受ける。.3m までは、がれきにめりこませる（ならした面は、見えている面より少し高い）
    const a=Math.abs(u/h.x),b=Math.abs(v/h.y),e=Math.abs(w/h.z),k=b>=a&&b>=e?1:a>=e?0:2,i=(k+1)%3,j=(k+2)%3,hk=(k===0?h.x:k===1?h.y:h.z)*(B[k*3+1]>0?-1:1),hi=(i===0?h.x:i===1?h.y:h.z)*.6,hj=(j===0?h.x:j===1?h.y:h.z)*.6;
    for(let q=0;q<5;q++){const m=q===1?hi:q===2?-hi:0,n=q===3?hj:q===4?-hj:0,x=hk*B[k*3]+m*B[i*3]+n*B[j*3],y=hk*B[k*3+1]+m*B[i*3+1]+n*B[j*3+1],z=hk*B[k*3+2]+m*B[i*3+2]+n*B[j*3+2],f=atRough(xj.x+x,xj.z+z)-S;if(!(f>0))continue;const dp=Math.max(D+x*nx+y*ny+z*nz-f,-.12);if(dp>0)continue;bxPt(this,si,sj,bi,bj,xj,nx,ny,nz,x,y,z,dp);c++;}}
  if(c)bxFric(this,c);}
function vrPhysOn(){if(!PHYS||VRB.bp)return;VRB.bp=PHYS.broadphase;VRB.cm=PHYS.collisionMatrix;VRB.cp=PHYS.collisionMatrixPrevious;VRB.sum=-1;
  const b=new CANNON.Broadphase();b.collisionPairs=vrPairs;PHYS.broadphase=b;const N=PHYS.narrowphase,T=CANNON.Shape.types;N[T.BOX|T.BOX]=N.boxBox=vrBoxBox;N[T.PLANE|T.BOX]=N.planeBox=vrPlaneBox;const gc=N.getContacts;N.getContacts=function(a,b,w,r,o,F,P){gc.call(this,a,b,w,r,o,F,P);if(OSU.L.length)bxSlide(r,F);};
  PHYS.collisionMatrix=PHYS.collisionMatrixPrevious={get:()=>true,set(){},reset(){},setNumObjects(){}};} // 衝突の通知はこのゲームでは使っていない
function vrPhysOff(){if(!VRB.bp)return;const N=PHYS.narrowphase,T=CANNON.Shape.types;delete N[T.BOX|T.BOX];delete N.boxBox;delete N[T.PLANE|T.BOX];delete N.planeBox;delete N.getContacts;
  PHYS.broadphase=VRB.bp;PHYS.collisionMatrix=VRB.cm;PHYS.collisionMatrixPrevious=VRB.cp;VRB.cm.setNumObjects(PHYS.bodies.length);VRB.cp.setNumObjects(PHYS.bodies.length);VRB.bp=null;}
const vrAwake=b=>b&&b.sleepState!==2;
function vrPhys(dt){ // スマホや PC も同じ計算を使う（元の部品は、物の数の 2 乗に比例して毎コマ重い）
  if(VR.on)vwPropPos();
  if(!debris.some(d=>vrAwake(d.body))&&!GIBS.some(g=>vrAwake(g.body))&&!props.some(p=>vrAwake(p.body))&&!enemies.some(e=>vrAwake(e.body))){VRB.t=0;return;}
  VRB.t=(VRB.t||0)+dt;if(VRB.t<1/50)return;const h=VRB.h=Math.min(VRB.t,1/30);AT.st=1;PHYS.step(h);VRB.t=0;
  // ほとんど止まっているのに揺れ続けて眠らない物は、少し待って眠らせる
  const lim=VRB.busy>14?.4:.16,wt=VRB.busy>14?.35:.8;for(const b of PHYS.bodies){if(b.type!==CANNON.Body.DYNAMIC)continue;if(b.sleepState===2){b._aw=0;continue;}const v=b.velocity,w=b.angularVelocity;if(v.x*v.x+v.y*v.y+v.z*v.z+(w.x*w.x+w.y*w.y+w.z*w.z)*.15<lim){b._q=(b._q||0)+h;if(b._q>wt){b._q=0;b._aw=0;b.sleep();}}else b._q=0;}}
