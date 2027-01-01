// ================= 当たり判定を、見た目に合わせる =================
// 前は、こわれた建物のがれき、道に落ちた大きなかけら、倒れた木や電柱に、立てる床もぶつかる壁も無く、体が埋もれていた
// 高さの地図（AtP）：物を真上から見て、ます目ごとに、地面から続いている部分のいちばん上の高さを持つ。形 1 つに 1 枚で、同じ形は、置いた数だけ使い回す
//   がれき：建物がこわれたときに、見えている形（part_rub.js の ruBuild）から作る（atRub）
//   かけらと、倒れた木：物理計算の箱が止まったときに作る（atBox）
// 人（自分、隊員）は atMan で、AT_UP より低い所へは上がり、高い所からは押し出される。敵と車両は、ならした高さ（atRough）に乗る。どちらも高さと場所を直すだけで、速さと強さは変えない
const ATC=16,AT_UP=.5,AT_UR=1,AT_UB=.85,AT_R=.30,AT={g:new Map(),R:[],B:[],hit:0,hh:0,nx:0,nz:0,sp:0,f:-1e9,ff:-1e9,st:0,t:0,S:[]}; // g：16m 角ごとの一覧、R：がれきの一覧、S：目印の建物とクレーンの、見えている形
class AtP{constructor(h,nx,nz,s,ox,oz,u,mx){this.h=h;this.nx=nx;this.nz=nz;this.s=this.t=s;this.ox=ox;this.oz=oz;this.u=u;if(mx===undefined){mx=0;for(let i=0;i<h.length;i++)if(h[i]>mx)mx=h[i];}this.mx=mx; // s,t：ますの横と奥行き（m）、ox,oz：ます目の始まり（形の座標）、u：1 の高さ（m）、mx：いちばん高います
  this.x=0;this.y=0;this.z=0;this.c=1;this.n=0;this.k=1;this.r=AT_R;this.up=AT_UP;this.on=true;this.w=null;this.b=null;this.hb=null;this.it=null;this.gr=false;this.K=null;this.x0=this.x1=this.z0=this.z1=0;}
  // x,y,z：置いた所、c,n：向き、k：高さの倍率、r：人の体の半径、up：走っているとき、これより低い所へは上がる、w：ならした高さ（がれきだけ）、b：がれきの元の建物、hb：付いている建物（くずれ始めたら効かない）、it：壊れる物（壊れたら効かない）、gr：高さを、その場の地面から数える（地下ステージ）
  // 同じ形を、ほかの所に置く（a,b：横と奥行きの倍率）
  put(x,y,z,yaw,a,b){const q=new AtP(this.h,this.nx,this.nz,this.s,this.ox,this.oz,this.u,this.mx);q.x=x;q.y=y;q.z=z;q.c=Math.cos(yaw);q.n=Math.sin(yaw);q.r=this.r;q.up=this.up;if(a){q.s*=a;q.t*=b;q.ox*=a;q.oz*=b;}return q;}}
const atKey=(i,j)=>(i+2048)*4096+j+2048;
function atAdd(q){const W=q.nx*q.s,D=q.nz*q.t;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<4;i++){const a=q.ox+(i&1?W:0),b=q.oz+(i&2?D:0),x=q.x+a*q.c+b*q.n,z=q.z-a*q.n+b*q.c;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}
  q.K=[];const m=.6;for(let i=Math.floor((x0-m)/ATC);i<=Math.floor((x1+m)/ATC);i++)for(let j=Math.floor((z0-m)/ATC);j<=Math.floor((z1+m)/ATC);j++){const k=atKey(i,j);let L=AT.g.get(k);if(!L)AT.g.set(k,L=[]);L.push(q);q.K.push(k);}
  q.x0=x0;q.x1=x1;q.z0=z0;q.z1=z1;return q;}
function atDel(q){if(!q||!q.K)return;q.on=false;for(const k of q.K){const L=AT.g.get(k),i=L?L.indexOf(q):-1;if(i>=0)L.splice(i,1);}q.K=null;const i=AT.R.indexOf(q);if(i>=0)AT.R.splice(i,1);}
function atClear(){AT.g.clear();ATB.clear();atFree();AT.R.length=0;for(const o of AT.B)o.b.at=null;AT.B.length=0;AT.S.length=0;}
const atOn=q=>q.on&&!(q.it&&!q.it.alive)&&!(q.hb&&q.hb.state!==0);
const atCell=(x,z)=>AT.g.get(atKey(Math.floor(x/ATC),Math.floor(z/ATC)));
// 三角形を、真上から見た高さの表 F へ写す（ますの中心で測る。同じますでは高いほうを残す）
function atRast(P,I,a,b,F,nx,nz,s,ox,oz){const q=1/s;for(let t=a;t<b;t+=3){const A=I[t]*3,B=I[t+1]*3,C=I[t+2]*3,ax=(P[A]-ox)*q-.5,az=(P[A+2]-oz)*q-.5,bx=(P[B]-ox)*q-.5,bz=(P[B+2]-oz)*q-.5,cx=(P[C]-ox)*q-.5,cz=(P[C+2]-oz)*q-.5,d=(bx-ax)*(cz-az)-(cx-ax)*(bz-az);if(d<1e-5&&d>-1e-5)continue;
    const i0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),i1=Math.min(nx-1,Math.floor(Math.max(ax,bx,cx))),j0=Math.max(0,Math.ceil(Math.min(az,bz,cz))),j1=Math.min(nz-1,Math.floor(Math.max(az,bz,cz)));if(i0>i1||j0>j1)continue;
    const ay=P[A+1],e1=P[B+1]-ay,e2=P[C+1]-ay,w=1/d;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const X=i-ax,Z=j-az,u=(X*(cz-az)-(cx-ax)*Z)*w,v=((bx-ax)*Z-X*(bz-az))*w;if(u<-1e-6||v<-1e-6||u+v>1.000001)continue;const y=ay+e1*u+e2*v,k=j*nx+i;if(y>F[k])F[k]=y;}}}
// ---- がれき 1 軒ぶん。P,I：見えている形の頂点と三角形（建物の中心から）
function atRub(b,P,I,x,z){const s=.25,ex=3.2,nx=Math.ceil((b.w+ex*2)/s),nz=Math.ceil((b.d+ex*2)/s),ox=-nx*s/2,oz=-nz*s/2,F=new Float32Array(nx*nz);atRast(P,I,0,I.length,F,nx,nz,s,ox,oz);
  const h=new Uint8Array(nx*nz);for(let i=0;i<h.length;i++)h[i]=Math.min(250,F[i]*100+.5);const q=new AtP(h,nx,nz,s,ox,oz,.01);q.x=x;q.z=z;q.k=.02;q.b=b;q.up=AT_UR;
  q.w=atSoft(h,nx,nz);AT.R.push(atAdd(q));b.rm=q;}
// 走るときの面：小さなでこぼこをならした高さ。まわりより .6m より高く突き出た所は、まわり＋.6m までとして数え、となりのますの高いほうを取ってから、ぼかす
function atBlur(A,nx,nz,r){const B=new Float32Array(A.length),C=new Float32Array(A.length),n=2*r+1;for(let j=0;j<nz;j++){const o=j*nx;let a=0;for(let i=-r;i<=r;i++)a+=A[o+Math.max(0,Math.min(nx-1,i))];for(let i=0;i<nx;i++){B[o+i]=a/n;a+=A[o+Math.min(nx-1,i+r+1)]-A[o+Math.max(0,i-r)];}}
  for(let i=0;i<nx;i++){let a=0;for(let j=-r;j<=r;j++)a+=B[Math.max(0,Math.min(nz-1,j))*nx+i];for(let j=0;j<nz;j++){C[j*nx+i]=a/n;a+=B[Math.min(nz-1,j+r+1)*nx+i]-B[Math.max(0,j-r)*nx+i];}}return C;}
function atSoft(h,nx,nz){const n=nx*nz,A=atBlur(h,nx,nz,3),C=new Float32Array(n);for(let i=0;i<n;i++)A[i]=Math.min(h[i],A[i]+60);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let m=0;for(let v=j?-1:0;v<=(j<nz-1?1:0);v++)for(let u=i?-1:0;u<=(i<nx-1?1:0);u++){const k=A[(j+v)*nx+i+u];if(k>m)m=k;}C[j*nx+i]=m;}
  const B=atBlur(atBlur(C,nx,nz,2),nx,nz,2),w=new Uint8Array(n);for(let i=0;i<n;i++)w[i]=B[i]+.5;return w;}
function atSoftAt(q,x,z){const u=(x-q.x-q.ox)/q.s-.5,v=(z-q.z-q.oz)/q.s-.5,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=q.nx-1||j>=q.nz-1)return 0;const a=u-i,b=v-j,o=j*q.nx+i,W=q.w;return ((W[o]*(1-a)+W[o+1]*a)*(1-b)+(W[o+q.nx]*(1-a)+W[o+q.nx+1]*a)*b)*q.u*q.k;}
// ならした高さ（敵、車両、死がい、落ちた品物など）。がれきが無ければ -1e9
function atRough(x,z){if(!AT.R.length)return -1e9;const L=atCell(x,z);if(!L)return -1e9;let f=-1e9;for(const q of L)if(q.w){const y=atSoftAt(q,x,z);if(y>f)f=y;}return f<.03?-1e9:f;}
// 見えている面の高さ（弾、ロケット、カメラ）
function atTop(x,z){if(!AT.R.length)return -1e9;const L=atCell(x,z);if(!L)return -1e9;let f=-1e9;for(const q of L){if(!q.w)continue;const i=Math.floor((x-q.x-q.ox)*4),j=Math.floor((z-q.z-q.oz)*4);if(i<0||j<0||i>=q.nx||j>=q.nz)continue;const y=q.h[j*q.nx+i]*.01*q.k;if(y>.03&&y>f)f=y;}return f;} // 無い所は、どの地面よりも下にする（0 を返すと、地面が 0 より低い地底や地下道で、撃ったロケット弾がその場で破裂する）
const atFloor=(x,z)=>Math.max(floorAt(x,z),atRough(x,z));
const atFloorV=(x,z,y)=>{let f=Math.max(groundY(x,z),atRough(x,z));for(const b of bNear(x,z,.5))if(b.state===0&&!(b.y0>y)&&x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ)f=Math.max(f,atRoof(b,x,z));return f;}; // 車両の車輪の下。頭の上の箱（高架の手すりなど）は、床にしない（下をくぐると、車体が跳ねた）
// ---- 人。pos を、つっかえる所から押し出して、足もとの高さを返す（何も無ければ -1e9）。gy：その場の地面
// AT.hit：押された回数、AT.hh：つっかえた物の高さ（足もとから。隊員が、飛びこえられるかを決める）、AT.ff：返した高さ
function atMan(pos,gy,vel){AT.hit=0;AT.hh=0;AT.ff=-1e9;const sp=AT.sp=vel?Math.min(1,Math.hypot(vel.x,vel.z)/3.5):0,L=atCell(pos.x,pos.z);if(!L||!L.length)return -1e9;if(CW&&CW.D)for(const q of L)if(q.gr)q.y=gy;
  let wd=0;for(let t=0;t<4;t++){let mv=false;for(const q of L){if(!atOn(q))continue;const a=AT.nx,b=AT.nz;if(atPush(q,pos)){if(mv||t)if(a*AT.nx+b*AT.nz<-.3)wd++;mv=true;}}if(!mv)break;AT.hit++;}
  let f=-1e9;for(const q of L){if(!atOn(q))continue;let y=atFoot(q,pos,gy);if(q.w){const a=Math.max(gy,q.y+atSoftAt(q,pos.x,pos.z));y=Math.max(y,gy);y+=(a-y)*sp;if(y<=gy)continue;}if(y>f)f=y;}
  if(wd>1&&pos.y>f)f=pos.y; // 体の入らないすきま（塀と生け垣の間など）には、落ちずに、はさまった高さで止まる
  if(AT.hit)collide(pos,.28,.3); // 押し出された先が、建物の中にならないように
  return AT.ff=f;}
function atPush(q,pos){const R=q.r;if(q.y>pos.y+1.6)return false;if(pos.x<q.x0-R||pos.x>q.x1+R||pos.z<q.z0-R||pos.z>q.z1+R)return false;let lim=(pos.y+AT_UP+(q.up-AT_UP)*AT.sp-q.y)/(q.u*q.k);if(q.gr&&lim>239&&pos.y<q.y+2.45)lim=239;if(lim>=q.mx)return false; // 地底の表では、3m（240）より高い物は、どれも 3.05m と書いてある：横の岩の上からでも、上がらない（2.45m より上から落ちてきたときは、上に乗る。中へ落ちると、出られないため）
  const X=pos.x-q.x,Z=pos.z-q.z,s=q.s,t=q.t,lx=X*q.c-Z*q.n-q.ox,lz=X*q.n+Z*q.c-q.oz,nx=q.nx,nz=q.nz;if(lx<-R||lz<-R||lx>nx*s+R||lz>nz*t+R)return false;
  const H=q.h,i0=Math.max(0,Math.floor((lx-R)/s)),i1=Math.min(nx-1,Math.floor((lx+R)/s)),j0=Math.max(0,Math.floor((lz-R)/t)),j1=Math.min(nz-1,Math.floor((lz+R)/t));let bp=1e-4,bx=0,bz=0,ins=false,hh=0;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const v=H[j*nx+i];if(v<=lim)continue;const ax=i*s,az=j*t,dx=lx<ax?lx-ax:lx>ax+s?lx-ax-s:0,dz=lz<az?lz-az:lz>az+t?lz-az-t:0,d2=dx*dx+dz*dz;if(d2>=R*R)continue;if(d2<1e-9){ins=true;hh=v;continue;}const d=Math.sqrt(d2);if(R-d>bp){bp=R-d;bx=dx/d;bz=dz/d;if(!ins)hh=v;}}
  if(ins){ // 体のまん中が中に入っている（飛ばされて突っこんだ、瞬間移動した）：いちばん近い空いた所へ、少しずつ出す
    let bd=1e9;const ci=Math.floor(lx/s),cj=Math.floor(lz/t),m=Math.min(s,t),N=Math.ceil(2.2/m);for(let r=1;r<=N&&r*m-m<bd;r++)for(let j=cj-r;j<=cj+r;j++)for(let i=ci-r;i<=ci+r;i+=j===cj-r||j===cj+r?1:2*r){if(i>=0&&j>=0&&i<nx&&j<nz&&H[j*nx+i]>lim)continue;const dx=(i+.5)*s-lx,dz=(j+.5)*t-lz,d=Math.hypot(dx,dz);if(d<bd){bd=d;bx=dx/d;bz=dz/d;}}
    if(bd>1e8)return false;bp=Math.min(bd,.12);}
  if(bp<=1e-4)return false;const px=bx*q.c+bz*q.n,pz=bz*q.c-bx*q.n;pos.x+=px*bp;pos.z+=pz*bp;AT.nx=px;AT.nz=pz;AT.hh=Math.max(AT.hh,q.y+hh*q.u*q.k-pos.y);return true;}
// 足もと：体のまん中に近いますほど、そのままの高さで数える。離れるほど地面の高さへ寄せるので、段に近づくと、なめらかに上がる。地面から高い物（塀の上など）は、足の真下にあるときだけ
function atFoot(q,pos,gy){if(q.y>gy+1.5)gy=q.y;const R=.40;if(pos.x<q.x0-R||pos.x>q.x1+R||pos.z<q.z0-R||pos.z>q.z1+R)return -1e9;const X=pos.x-q.x,Z=pos.z-q.z,s=q.s,t=q.t,lx=X*q.c-Z*q.n-q.ox,lz=X*q.n+Z*q.c-q.oz,nx=q.nx,nz=q.nz;if(lx<-R||lz<-R||lx>nx*s+R||lz>nz*t+R)return -1e9;
  const uk=q.u*q.k,l0=(pos.y+AT_UP+(q.up-AT_UP)*AT.sp-q.y)/uk,lim=q.gr&&l0>239&&pos.y<q.y+2.45?239:l0,H=q.h,rub=q.w!==null,i0=Math.max(0,Math.floor((lx-R)/s)),i1=Math.min(nx-1,Math.floor((lx+R)/s)),j0=Math.max(0,Math.floor((lz-R)/t)),j1=Math.min(nz-1,Math.floor((lz+R)/t));let f=-1e9;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const v=H[j*nx+i];if(!v||v>lim)continue;const y=q.y+v*uk-gy;if(y<=0||gy+y<=f)continue;const ax=i*s,az=j*t,dx=lx<ax?ax-lx:lx>ax+s?lx-ax-s:0,dz=lz<az?az-lz:lz>az+t?lz-az-t:0,d=Math.sqrt(dx*dx+dz*dz);if(d>=R)continue;let w=1;if(d>.12){if(!rub&&y>.56)continue;w=1-(d-.12)/(R-.12);w*=2-w;}const h=gy+y*w;if(h>f)f=h;}
  return f;}
// 下りの段や坂：足が地面に付いていて、すぐ下に床があるなら、落ちるのを待たずに床へ付ける（前は、下るたびに少し浮いて、足が地面から離れていた）
const atStick=(o,f)=>o.onGround&&o.vel.y<=0&&o.pos.y-f<.42;
// 床へ上がる：がれきや低い物へは、1 秒に AT_VU m までの速さで上がる（よじ登る間は、進みも遅くなる）。ほかの床へは、すぐに付ける
const AT_VU=5.5;function atRise(p,f,v,dt){const d=f-p.y;if(f!==AT.ff||d<=AT_VU*dt||d>1.4){p.y=f;return;}p.y+=AT_VU*dt;const l=d-AT_VU*dt;if(l>.12){const k=Math.exp(-dt*Math.min(1,(l-.12)*2.5)*22);v.x*=k;v.z*=k;}}
// 相方と、参加した側に見える隊員：がれきの形は端末の種類（スマホと Quest）で少し違うので、足もとを自分の画面のがれきに合わせる。見た目だけで、場所は変えない
// o：覚えておく所（aD：ずれ、aY：前の高さ）、p：届いた場所。足す高さを返す
const _atW=new V3();function atShow(o,p,dt){const L=AT.R.length?atCell(p.x,p.z):null,v=(p.y-(o.aY===undefined?p.y:o.aY))/Math.max(dt,1e-3);o.aY=p.y;let t=0,r=false;
  if(L&&v<4&&v>-4)for(const q of L)if(q.w&&p.x>q.x0&&p.x<q.x1&&p.z>q.z0&&p.z<q.z1){r=true;break;}
  if(r){const s=AT.sp,g=groundY(p.x,p.z);AT.sp=0;let f=collide(_atW.set(p.x,p.y+.4,p.z),.3,.3).floor;_atW.set(p.x,p.y+.4,p.z);for(const q of L)if(atOn(q)){const y=atFoot(q,_atW,g);if(y>f)f=y;}AT.sp=s;f-=p.y;if(f<.9&&f>-.9)t=f;}
  o.aD=(o.aD||0)+(t-(o.aD||0))*Math.min(1,dt*10);return o.aD;}
// くずれている途中の建物：屋上の高さ。人は、下りきるまで中へ入れない
function atSink(b){const p=Math.min(1,b.t/2.6);return b.top-(Math.max(b.h,b.top||0)+.2)*p*p;}
// 弾：がれきの面に当たるか。当たらなければ t1 を返す
function atRay(o,d,t0,t1){let best=t1;for(const q of AT.R){const top=q.mx*.01*q.k;if(top<.05)continue;let a=t0,b=best;
    if(Math.abs(d.y)>1e-6){const u=(top-o.y)/d.y,v=(-.1-o.y)/d.y;a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v));}else if(o.y>top)continue;if(a>=b)continue;
    if(Math.abs(d.x)>1e-6){const u=(q.x0-o.x)/d.x,v=(q.x1-o.x)/d.x;a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v));}else if(o.x<q.x0||o.x>q.x1)continue;if(a>=b)continue;
    if(Math.abs(d.z)>1e-6){const u=(q.z0-o.z)/d.z,v=(q.z1-o.z)/d.z;a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v));}else if(o.z<q.z0||o.z>q.z1)continue;if(a>=b)continue;
    const st=.16/Math.max(Math.hypot(d.x,d.z),.25),uk=.01*q.k;let ins=a<=t0;for(let t=a+st*.5;t<b;t+=st){const i=Math.floor((o.x+d.x*t-q.x-q.ox)*4),j=Math.floor((o.z+d.z*t-q.z-q.oz)*4);if(i<0||j<0||i>=q.nx||j>=q.nz)continue;const y=q.h[j*q.nx+i]*uk;if(y>.04&&o.y+d.y*t<y){if(ins&&t-t0<.8)continue;best=Math.max(a,t-st*.5);break;}ins=false;}}
  return best;}
// ---- 物理計算の箱（飛び散ったかけら、倒れた木や電柱、車、死がい）
// がれきの山の上に乗せる：vrPairs と vrPlaneBox（part_phys.js）が使う。箱 A の近くの、がれきのいちばん高い所
function atTopB(A){if(!AT.R.length)return 0;let f=0;const l=A.lowerBound,u=A.upperBound;for(const q of AT.R){if(l.x>q.x1||u.x<q.x0||l.z>q.z1||u.z<q.z0)continue;const y=q.mx*.01*q.k;if(y>f)f=y;}return f;}
// 山が大きくなる前からそこにあって、埋まった物は、埋まったままにする（動きだしたときの深さ bu までは、押し上げない）
function atBury(b){if(b._aw&&b.bu===0)return;const n=b.vk===1?atDeep(b):Math.max(0,atRough(b.position.x,b.position.z)-b.aabb.lowerBound.y);b.bu=b._aw?Math.min(b.bu,n):n;b._aw=1;}
// 倒れた敵は大きく、山のてっぺんをまたいで乗るので、体のまん中ではなく、下側の角のうち、いちばん浅い所の深さで決める
function atDeep(b){const p=b.position,h=b.shapes[0].halfExtents,R=atRot(b.quaternion);let m=1e9;for(let i=0;i<8;i++){const x=i&1?h.x:-h.x,y=i&2?h.y:-h.y,z=i&4?h.z:-h.z,v=R[3]*x+R[4]*y+R[5]*z;if(v>0)continue;m=Math.min(m,atRough(p.x+R[0]*x+R[1]*y+R[2]*z,p.z+R[6]*x+R[7]*y+R[8]*z)-p.y-v);}return Math.max(0,m);}
const _aR=[1,0,0,0,1,0,0,0,1];
function atRot(q){const x=q.x,y=q.y,z=q.z,w=q.w,R=_aR;R[0]=1-2*(y*y+z*z);R[1]=2*(x*y-z*w);R[2]=2*(x*z+y*w);R[3]=2*(x*y+z*w);R[4]=1-2*(x*x+z*z);R[5]=2*(y*z-x*w);R[6]=2*(x*z-y*w);R[7]=2*(y*z+x*w);R[8]=1-2*(x*x+y*y);return R;} // 列が、箱の軸の向き
// 高さ y のすぐ下の床（地面、がれき、建物の屋上）
function atBase(x,y,z){let f=Math.max(groundY(x,z),atRough(x,z));for(const b of bNear(x,z,.5))if(b.state===0&&x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ&&b.top<y+.5)f=Math.max(f,b.top);return f;}
// 止まった箱に、高さの地図を付ける（寝かせた向きのまま、長いほうを地図の横に合わせる）
function atBox(b,hx,hy,hz){const p=b.position,R=atRot(b.quaternion),H=[hx,hy,hz];let m=0,ml=-1;for(let i=0;i<3;i++){const l=H[i]*Math.hypot(R[i],R[6+i]);if(l>ml){ml=l;m=i;}}const hl=Math.hypot(R[m],R[6+m])||1,c=R[m]/hl,n=-R[6+m]/hl,X=[0,0,0],Z=[0,0,0],Y=[0,0,0];let ex=0,ey=0,ez=0;
  for(let i=0;i<3;i++){X[i]=R[i]*c-R[6+i]*n;Z[i]=R[i]*n+R[6+i]*c;Y[i]=R[3+i];ex+=Math.abs(X[i])*H[i];ez+=Math.abs(Z[i])*H[i];ey+=Math.abs(Y[i])*H[i];}
  const s=clamp(Math.min(ex,ez)*.5,.08,.2),nx=Math.max(1,Math.ceil(2*ex/s)),nz=Math.max(1,Math.ceil(2*ez/s)),h=new Uint8Array(nx*nz),ox=-nx*s/2,oz=-nz*s/2,hi=1.6-Math.max(0,p.y-ey-atBase(p.x,p.y-ey,p.z));
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=ox+(i+.5)*s,z=oz+(j+.5)*s;let a=-1e9,e=1e9;for(let k=0;k<3;k++){const u=X[k]*x+Z[k]*z,d=Y[k],g=H[k]+s*.3;if(Math.abs(d)<1e-5){if(Math.abs(u)>g){a=1;e=0;break;}continue;}const t0=(-g-u)/d,t1=(g-u)/d;a=Math.max(a,Math.min(t0,t1));e=Math.min(e,Math.max(t0,t1));}if(a>=e||a+ey>hi)continue;h[j*nx+i]=clamp((Math.min(e,ey)+ey)*50+.5,1,250);} // 1.6m より高い所にだけある部分（立てかけた電柱の先など）は、下を通れる
  const q=new AtP(h,nx,nz,s,ox,oz,.02);q.x=p.x;q.y=p.y-ey;q.z=p.z;q.c=c;q.n=n;q.up=AT_UB;return atAdd(q);}
const atBig=(x,y,z)=>{const a=Math.max(x,y,z),c=Math.min(x,y,z);return x+y+z-a-c>.2&&a>.3;}; // 体が埋もれて見える大きさか（半分の長さで）
// 車の形（ボンネット、窓、屋根、荷台）。車種ごとに 1 回だけ作る。P,I：見えている形（箱の中心から）
const ATC_=new Map();function atProf(key,P,I,he){let q=ATC_.get(key);if(q)return q;const s=.12,nx=Math.ceil(he[0]*2/s)+1,nz=Math.ceil(he[2]*2/s)+1,ox=-nx*s/2,oz=-nz*s/2,F=new Float32Array(nx*nz).fill(-1e3);atRast(P,I,0,I.length,F,nx,nz,s,ox,oz);const h=new Uint8Array(nx*nz);for(let i=0;i<h.length;i++)h[i]=F[i]<-900?0:clamp((F[i]+he[1])*50+.5,1,250);q=new AtP(h,nx,nz,s,ox,oz,.02);q.r=.34;ATC_.set(key,q);return q;}
function atPhys(dt){if((AT.t-=dt)>0)return;AT.t=AT.st?.08:.25;AT.st=0;const B=AT.B; // 動いている物があるときは .08 秒に 1 回、ほかは .25 秒に 1 回
  for(let i=B.length-1;i>=0;i--){const o=B[i];if(o.b.sleepState===2&&o.b.world)continue;atDel(o.q);o.b.at=null;B.splice(i,1);} // 動いたら、消す。止まったら、また作る
  for(const d of debris){const b=d.body;if(b.at){if(d.life<2)b.at.on=false;continue;}const s=d.s;if(b.sleepState===2&&b.world&&d.life>2&&atBig(s.x/2,s.y/2,s.z/2)){b.at=atBox(b,s.x/2,s.y/2,s.z/2);B.push({b,q:b.at});}}
  for(const p of props){const b=p.body;if(!b||b.at||b.sleepState!==2||!b.world)continue;const Q=b.quaternion,flat=Q.x*Q.x+Q.z*Q.z<.003,h=p.he;let q=null;
    if(p.kind==='scrap'){const t=p.rr||9;q=atBox(b,Math.min(h.x,t),h.y,Math.min(h.z,t));}
    else if(!flat)q=atBox(b,h.x,h.y,h.z);
    else if(p.mesh.geometry.userData.prof)q=atAdd(p.mesh.geometry.userData.prof.put(b.position.x,b.position.y-h.y,b.position.z,Math.atan2(2*(Q.w*Q.y+Q.x*Q.z),1-2*(Q.y*Q.y+Q.x*Q.x))));
    if(q){b.at=q;B.push({b,q});}}}
// 弾：箱に当たったあと、形に当たるかを見る。当たらなければ -1
function atRayQ(q,o,d,t){const h=Math.hypot(d.x,d.z),g=Math.min(q.s,q.t)*.7,st=Math.min(g/Math.max(h,1e-3),g/Math.max(Math.abs(d.y),1e-3)),X=o.x-q.x,Z=o.z-q.z,lx=X*q.c-Z*q.n-q.ox,lz=X*q.n+Z*q.c-q.oz,dx=d.x*q.c-d.z*q.n,dz=d.x*q.n+d.z*q.c,uk=q.u*q.k,W=q.nx*q.s,D=q.nz*q.t;
  for(let i=0;i<220;i++,t+=st){const x=lx+dx*t,z=lz+dz*t,y=o.y+d.y*t-q.y;if(i>2&&(x<0&&dx<=0||x>W&&dx>=0||z<0&&dz<=0||z>D&&dz>=0||y<-.1&&d.y<=0||y>q.mx*uk&&d.y>=0))return -1;const a=Math.floor(x/q.s),b=Math.floor(z/q.t);if(a<0||b<0||a>=q.nx||b>=q.nz)continue;const v=q.h[b*q.nx+a];if(v&&y<=v*uk&&y>-.1)return t;}return -1;}
// ---- 街に置いた飾り（庭、公園、生け垣、神社など）：見えている形から、高さの地図を作る
// 地面から続いている部分のいちばん上の高さ。すきまが 1.6m より広い所（木の枝、軒、鉄棒の下）は、下を通れるので数えない。屋根のある囲い（物置など）の中は、屋根の高さまで埋める
const AT_HU=.0125,AT_NB=32,AT_HI=3.1;let atMb=new Uint32Array(0),atTb=new Float32Array(0),atTr=new Float32Array(0);
const atRoom=n=>{if(atTr.length<n*9){const t=new Float32Array(Math.max(n*9,atTr.length*2,36864));t.set(atTr);atTr=t;}},atFree=()=>{atMb=new Uint32Array(0);atTb=atTr=new Float32Array(0);};
// 形 g の三角形のうち、高さ .06〜AT_HI にかかる物を atTr に集めて、枚数を返す。y：地面の高さ、m：置き方、grp：この組だけ、add：これまでの枚数（続きに足す）
function atTris(g,o){const p=g.attributes.position,n=p.count,I=g.index?g.index.array:null,N=I?I.length:n,E=o.m&&o.m.elements,V=new Float32Array(n*3),y0=o.y||0,G=o.grp,G0=G?G.start:0,G1=G?Math.min(N,G.start+G.count):N;
  for(let i=0,j=0;i<n;i++,j+=3){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(E){V[j]=E[0]*x+E[4]*y+E[8]*z+E[12];V[j+1]=E[1]*x+E[5]*y+E[9]*z+E[13]-y0;V[j+2]=E[2]*x+E[6]*y+E[10]*z+E[14];}else{V[j]=x;V[j+1]=y-y0;V[j+2]=z;}}
  const k0=(o.add||0)*9;atRoom(k0/9+(G1-G0)/3);let k=k0;for(let t=G0;t<G1;t+=3){const a=(I?I[t]:t)*3,b=(I?I[t+1]:t+1)*3,c=(I?I[t+2]:t+2)*3,p=V[a+1],q=V[b+1],r=V[c+1];if(p<.06&&q<.06&&r<.06||p>AT_HI&&q>AT_HI&&r>AT_HI)continue;const T=atTr;T[k]=V[a];T[k+1]=p;T[k+2]=V[a+2];T[k+3]=V[b];T[k+4]=q;T[k+5]=V[b+2];T[k+6]=V[c];T[k+7]=r;T[k+8]=V[c+2];k+=9;}return k/9;}
const atMap=(g,s,o)=>atGrid(atTris(g,o||{}),s,o||{});
// atTr の n 枚から、ます s の地図を作る。win：この四角の中だけ、side：四角のこの側は建物の壁（0 横の小さい側、1 横の大きい側、2 奥行きの小さい側、3 大きい側）、hi：高さの上限、trunk：木の幹、cut(x,z)：true の所は空ける
function atGrid(n,s,o){const T=atTr,N=n*9,HI=o.hi||AT_HI,W=o.win;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;if(!n)return null;
  if(W){let lo=1e9;for(let t=0;t<N;t+=9){const u=Math.min(T[t],T[t+3],T[t+6]),v=Math.max(T[t],T[t+3],T[t+6]),p=Math.min(T[t+2],T[t+5],T[t+8]),q=Math.max(T[t+2],T[t+5],T[t+8]);if(u>=W[1]||v<=W[0]||p>=W[3]||q<=W[2])continue;if(u<x0)x0=u;if(v>x1)x1=v;if(p<z0)z0=p;if(q>z1)z1=q;lo=Math.min(lo,T[t+1],T[t+4],T[t+7]);}
    if(lo>=1.6)return null;x0=x0>W[0]?W[0]+Math.floor((x0-W[0])/s)*s:W[0];z0=z0>W[2]?W[2]+Math.floor((z0-W[2])/s)*s:W[2];x1=Math.min(W[1],x1+s*.01);z1=Math.min(W[3],z1+s*.01);if(o.side===0)x0=W[0];if(o.side===1)x1=W[1];if(o.side===2)z0=W[2];if(o.side===3)z1=W[3];} // 形のある所だけに、ちぢめる。頭より高い物だけなら、作らない
  else{for(let i=0;i<N;i+=3){const x=T[i],z=T[i+2];if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;}x0-=s*1.5;z0-=s*1.5;x1+=s*1.5;z1+=s*1.5;}
  const nx=Math.ceil((x1-x0)/s),nz=Math.ceil((z1-z0)/s),C=nx*nz;if(atMb.length<C){atMb=new Uint32Array(C);atTb=new Float32Array(C*AT_NB);}const M=atMb,B=atTb;M.fill(0,0,C);x1=x0+nx*s;z1=z0+nz*s;
  const st=s*.62;let any=false;
  for(let t=0;t<N;t+=9){let a=t,b=t+3,c=t+6;if(W){const u=Math.min(T[a],T[b],T[c]),v=Math.max(T[a],T[b],T[c]),p=Math.min(T[a+2],T[b+2],T[c+2]),q=Math.max(T[a+2],T[b+2],T[c+2]);if(u>=x1||v<=x0||p>=z1||q<=z0)continue;}
    const ab=(T[b]-T[a])**2+(T[b+1]-T[a+1])**2+(T[b+2]-T[a+2])**2,bc=(T[c]-T[b])**2+(T[c+1]-T[b+1])**2+(T[c+2]-T[b+2])**2,ca=(T[a]-T[c])**2+(T[a+1]-T[c+1])**2+(T[a+2]-T[c+2])**2;let l=ab;if(bc>=ab&&bc>=ca){const u=a;a=b;b=c;c=u;l=bc;}else if(ca>ab&&ca>bc){const u=c;c=b;b=a;a=u;l=ca;} // いちばん長い辺を ab にする
    const L=Math.sqrt(l);if(L<1e-6)continue;const ax=T[a],ay=T[a+1],az=T[a+2],bx=T[b],by=T[b+1],bz=T[b+2],cx=T[c],cy=T[c+1],cz=T[c+2],wx=cx-ax,wy=cy-ay,wz=cz-az,d=(wx*(bx-ax)+wy*(by-ay)+wz*(bz-az))/L,h=Math.sqrt(Math.max(0,wx*wx+wy*wy+wz*wz-d*d)),R=Math.ceil(h/st);
    for(let r=0;r<=R;r++){const v=R?r/R:0,X=ax+wx*v,Y=ay+wy*v,Z=az+wz*v,ex=(bx-ax)*(1-v),ey=(by-ay)*(1-v),ez=(bz-az)*(1-v),K=Math.ceil(L*(1-v)/st);let p=0,q=1; // 高さと四角の中に入る分だけを、点にする
      if(ey>1e-6||ey<-1e-6){const u=-Y/ey,w=(HI-Y)/ey;p=Math.max(p,Math.min(u,w));q=Math.min(q,Math.max(u,w));}else if(Y<0||Y>HI)continue;
      if(W){if(ex>1e-6||ex<-1e-6){const u=(x0-X)/ex,w=(x1-X)/ex;p=Math.max(p,Math.min(u,w));q=Math.min(q,Math.max(u,w));}else if(X<x0||X>x1)continue;if(ez>1e-6||ez<-1e-6){const u=(z0-Z)/ez,w=(z1-Z)/ez;p=Math.max(p,Math.min(u,w));q=Math.min(q,Math.max(u,w));}else if(Z<z0||Z>z1)continue;}
      if(p>q)continue;for(let k=Math.floor(p*K),k1=Math.ceil(q*K);k<=k1;k++){const w=K?k/K:0,y=Y+ey*w;if(y<0||y>HI)continue;const i=Math.floor((X+ex*w-x0)/s),j=Math.floor((Z+ez*w-z0)/s);if(i<0||j<0||i>=nx||j>=nz)continue;const c=j*nx+i,e=y*10|0,m=1<<e;any=true;if(M[c]&m){if(B[c*AT_NB+e]<y)B[c*AT_NB+e]=y;}else{M[c]|=m;B[c*AT_NB+e]=y;}}}}
  if(!any)return null;const H=new Uint8Array(C);any=false;
  if(o.trunk){for(let q=0;q<C;q++)if(M[q]>>>2){H[q]=250;any=true;}if(!any)return null;const Q=[],go=q=>{if(!H[q]){H[q]=1;Q.push(q);}};for(let i=0;i<nx;i++){go(i);go((nz-1)*nx+i);}for(let j=0;j<nz;j++){go(j*nx);go(j*nx+nx-1);}for(let a=0;a<Q.length;a++){const q=Q[a],i=q%nx;if(i)go(q-1);if(i<nx-1)go(q+1);if(q>=nx)go(q-nx);if(q<C-nx)go(q+nx);}for(let q=0;q<C;q++)H[q]=H[q]===1?0:250;return atCrop(H,nx,nz,s,x0,z0);} // 木：.2〜1.2m の高さにある幹だけを、高い柱として数える。中は埋める
  const F=new Float32Array(C),A=new Float32Array(C);for(let q=0;q<C;q++){let m=M[q],t=0;if(!m)continue;let a=0;for(let e=0;e<AT_NB-1;e++){if(!(m>>>e&1))continue;const y=B[q*AT_NB+e];a=y;if(t>=0){if(e*.1-t<1.6)t=y;else t=-1-t;}}F[q]=t<0?-1-t:t;A[q]=a;}
  // 外から歩いて入れない所を探す（1m より高い所は壁）。上に屋根があれば、中を屋根の高さまで埋める
  let hi=false;for(let q=0;q<C&&!hi;q++)hi=A[q]>=1.6;const S=new Uint8Array(C),Q=[],E=o.side;let th=1;const go=q=>{if(!S[q]&&F[q]<th){S[q]=1;Q.push(q);}},rim=()=>{for(let i=0;i<nx;i++){if(E!==2)go(i);if(E!==3)go((nz-1)*nx+i);}for(let j=0;j<nz;j++){if(E!==0)go(j*nx);if(E!==1)go(j*nx+nx-1);}};if(hi)rim();
  const fl=Q=>{for(let a=0;a<Q.length;a++){const q=Q[a],i=q%nx;if(i)go(q-1);if(i<nx-1)go(q+1);if(q>=nx)go(q-nx);if(q<C-nx)go(q+nx);}};if(hi)fl(Q);
  if(hi)for(let q=0;q<C;q++){if(S[q]||F[q]>=1)continue;Q.length=0;go(q);fl(Q);let r=0;for(const c of Q)if(A[c]>=1.6)r++;if(r>Q.length*.5)for(const c of Q)F[c]=Math.max(A[c],1.6);}
  if(hi){S.fill(0);Q.length=0;th=2.3;rim();fl(Q);for(let q=0;q<C;q++)if(!S[q])F[q]=HI;} // ジャンプでも入れない所（家の中、建物の壁とベランダの間など）は、埋める。飛ばされて中へ入ると、出られなくなるため
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const q=j*nx+i,f=F[q];if(f<.07)continue;if(o.cut&&o.cut(x0+(i+.5)*s,z0+(j+.5)*s))continue;H[q]=Math.min(250,f/AT_HU+.5);any=true;}
  return any?atCrop(H,nx,nz,s,x0,z0):null;}
// まわりの空いたますを捨てる
function atCrop(H,nx,nz,s,x0,z0){let a=nx,b=-1,c=nz,d=-1;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)if(H[j*nx+i]){if(i<a)a=i;if(i>b)b=i;if(j<c)c=j;if(j>d)d=j;}const X=b-a+1,Z=d-c+1,h=new Uint8Array(X*Z);for(let j=0;j<Z;j++)h.set(H.subarray((j+c)*nx+a,(j+c)*nx+a+X),j*X);return new AtP(h,X,Z,s,x0+a*s,z0+c*s,AT_HU);}
// 飾りの名前ごとの、ますの大きさ。ここに無い物には付けない。形は毎回同じなので、作った地図は作戦をまたいで使い回す（key：同じ名前で形がちがう物）
const AT_DE={庭:.15,畑:.15,公園:.15,生け垣:.12,神社:.18,給水塔:.18,照明塔:.15,車止め:.1,校庭:.12,高架の街灯:.12},AT_MC=new Map(),_atm=new THREE.Matrix4();
function atShape(key,g,s,o){let q=AT_MC.get(key);if(q===undefined){q=atMap(g,s,o);AT_MC.set(key,q);}return q;}
function atDeco(im,o){const s=o&&AT_DE[o.name];if(!s||!im||!im.count)return;const q=atShape(o.name+(o.at===undefined?'':o.at),im.geometry,s);if(!q)return;const A=im.instanceMatrix.array;for(let i=0;i<im.count;i++)atSet(q,A,i*16);}
// 歩道橋。人：段の下はコンクリートの固まりで、床の下には柱が 4 本ある（前は、橋の下から、どちらの中へも入れた）。弾：見えている橋に当たる（前は、階段の両わきに高さ 7.3m の見えない壁があり、床は素通りした）
// wp：床と段の一覧、K：柱の場所
function atBridge(br,wp,K){atSteps(wp.slice(1),br);atSteps(K.map(([x,z])=>({minX:x-.25,maxX:x+.25,minZ:z-.25,maxZ:z+.25,top:5.7})),br);
  const m=br.mesh,L=br.rails,S=new AtS(atSoup('br',[[m.geometry]]),m.position.x,0,m.position.z,m.rotation.y),o={minX:S.minX,maxX:S.maxX,minZ:S.minZ,maxZ:S.maxZ,y0:S.y0,top:S.top,state:0,hp:Infinity,shp:[S],b:L[0]};AT.S.push(o);br.at=o;for(const b of L){b.shp=[];b.sl=o;b.ay=1e9;}}
function atSteps(L,br){for(const p of L){const h=new Uint8Array(1);h[0]=Math.min(250,p.top/AT_HU+.5);const q=new AtP(h,1,1,p.maxX-p.minX,p.minX,p.minZ,AT_HU);q.t=p.maxZ-p.minZ;q.it=br;q.r=.28;atAdd(q);}}
function atIn(n,im,s){const q=atShape(n,im.geometry,s);if(q)for(let i=0;i<im.count;i++)atSet(q,im.instanceMatrix.array,i*16);}
function atSet(q,A,o){const a=Math.hypot(A[o],A[o+2]),b=Math.hypot(A[o+8],A[o+10]);if(a<.01||b<.01)return null;const y=A[o+13],p=q.put(A[o+12],y,A[o+14],Math.atan2(-A[o+2],A[o]),a,b);p.k=Math.hypot(A[o+4],A[o+5],A[o+6]);return atAdd(p);}
// 壊れる物（塀、柵、ベンチ、自転車、街灯、木など）：形ごとの地図を、置いた数だけ使う
function atBks(){for(const n in BK){const d=BK[n],L=d.items;if(!L.length)continue;const tree=!!d.baseLo||!!TREEX.sp&&TREEX.sp[n],br=d.he[0]*d.he[2]*4;const q=atShape('bk:'+n,d.base,tree?.09:br>9?.12:.08,tree?{hi:1.2,trunk:1,grp:d.base.groups[0]}:undefined);if(!q)continue;q.r=.34;for(const it of L){if(!it.alive)continue;const p=q.put(it.x,groundY(it.x,it.z),it.z,it.yaw,it.s,it.s);p.k=it.s;p.it=it;atAdd(p);}}}
// ---- 箱ではなく、見えている形で当てる物（家、岩、荷台のトラック）
// b.ap：人が使う高さの地図の一覧（AtP）。b.ay：この高さより上は、人も、前からの箱で当てる　　b.shp：弾、ロケット、カメラが使う三角形の一覧（AtS）
const atH=(q,x,z)=>{const X=x-q.x,Z=z-q.z,i=Math.floor((X*q.c-Z*q.n-q.ox)/q.s),j=Math.floor((X*q.n+Z*q.c-q.oz)/q.t);if(i<0||j<0||i>=q.nx||j>=q.nz)return -1e9;const v=q.h[j*q.nx+i];return v?q.y+v*q.u*q.k:-1e9;};
const atOver=(b,x,z)=>{let f=-1e9;for(const q of b.ap){const y=atH(q,x,z);if(y>f)f=y;}return f;};
// 人は、箱の中でも、形の外なら歩ける。体のまん中が形の中に入ってしまったとき（飛ばされた、瞬間移動した）は、箱の外へ出す
const atSkip=(b,p)=>p.y<b.ay&&atOver(b,p.x,p.z)<p.y+1;
// 三角形の集まり。近い物どうし 16 枚ずつに分けて、まわりの箱を持つ
const AT_SC=new Map();
function atSoup(key,L){let S=AT_SC.get(key);if(S)return S;let n=0,k=0;for(const [g] of L)n+=(g.index?g.index.count:g.attributes.position.count)/3;const V=new Float32Array(n*9);
  for(const [g,m] of L){const p=g.attributes.position,I=g.index?g.index.array:null,N=I?I.length:p.count,E=m&&m.elements;for(let t=0;t<N;t++){const i=I?I[t]:t;let x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(E){const X=E[0]*x+E[4]*y+E[8]*z+E[12],Y=E[1]*x+E[5]*y+E[9]*z+E[13];z=E[2]*x+E[6]*y+E[10]*z+E[14];x=X;y=Y;}V[k++]=x;V[k++]=y;V[k++]=z;}}
  S=atSoupV(V,n);AT_SC.set(key,S);return S;}
function atSoupV(V,n){const bb=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=0;i<n*9;i+=3)for(let q=0;q<3;q++){const v=V[i+q];if(v<bb[q])bb[q]=v;if(v>bb[q+3])bb[q+3]=v;}
  const sp=v=>{v=(v|v<<16)&0x030000FF;v=(v|v<<8)&0x0300F00F;v=(v|v<<4)&0x030C30C3;return (v|v<<2)&0x09249249;},e=[0,1,2].map(q=>1023/Math.max(1e-6,bb[q+3]-bb[q])),K=new Float64Array(n);for(let t=0;t<n;t++){const o=t*9,c=q=>Math.min(1023,((V[o+q]+V[o+q+3]+V[o+q+6])/3-bb[q])*e[q]|0);K[t]=(sp(c(0))|sp(c(1))<<1|sp(c(2))<<2)*65536+t;}K.sort();
  const T=new Float32Array(n*9),m=Math.ceil(n/16),C=new Float32Array(m*6);for(let t=0;t<n;t++){const o=(K[t]%65536)*9;T.set(V.subarray(o,o+9),t*9);}
  for(let c=0;c<m;c++){const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=c*144,z=Math.min(n*9,i+144);i<z;i+=3)for(let q=0;q<3;q++){b[q]=Math.min(b[q],T[i+q]);b[q+3]=Math.max(b[q+3],T[i+q]);}C.set(b,c*6);}
  return {T,C,n,m,bb};}
class AtS{constructor(S,x,y,z,yaw,a,k,b){this.S=S;this.x=x;this.y=y;this.z=z;this.c=Math.cos(yaw);this.n=Math.sin(yaw);this.a=1/(a||1);this.k=1/(k||1);this.b=1/(b||1);const B=S.bb;this.minX=this.minZ=1e9;this.maxX=this.maxZ=-1e9;for(let i=0;i<4;i++){const u=B[i&1?3:0]*(a||1),v=B[i&2?5:2]*(b||1),X=x+u*this.c+v*this.n,Z=z-u*this.n+v*this.c;this.minX=Math.min(this.minX,X);this.maxX=Math.max(this.maxX,X);this.minZ=Math.min(this.minZ,Z);this.maxZ=Math.max(this.maxZ,Z);}this.y0=y+B[1]*(k||1)-.01;this.top=y+B[4]*(k||1)+.01;}} // minX〜top は、rayBox がそのまま使う
const AT_N=[0,1,0];
// 物 q の三角形に、t0〜t1 で当たる所。当たらなければ -1。当たった面の向きは AT_N
function atSRay(q,o,d,t0,t1){const h=rayBox(o,d,q);if(h<0||h>=t1)return -1;const X=o.x-q.x,Z=o.z-q.z,ox=(X*q.c-Z*q.n)*q.a,oy=(o.y-q.y)*q.k,oz=(X*q.n+Z*q.c)*q.b,f=v=>v>1e-9||v<-1e-9?v:1e-9,dx=f((d.x*q.c-d.z*q.n)*q.a),dy=f(d.y*q.k),dz=f((d.x*q.n+d.z*q.c)*q.b),ix=1/dx,iy=1/dy,iz=1/dz,{T,C,m,n}=q.S;let best=t1,bi=-1;
  for(let c=0,g=0;c<m;c++,g+=6){let a=(C[g]-ox)*ix,b=(C[g+3]-ox)*ix,lo=a<b?a:b,hi=a<b?b:a;a=(C[g+1]-oy)*iy;b=(C[g+4]-oy)*iy;if(a<b){if(a>lo)lo=a;if(b<hi)hi=b;}else{if(b>lo)lo=b;if(a<hi)hi=a;}a=(C[g+2]-oz)*iz;b=(C[g+5]-oz)*iz;if(a<b){if(a>lo)lo=a;if(b<hi)hi=b;}else{if(b>lo)lo=b;if(a<hi)hi=a;}if(lo>hi+1e-5||hi<t0||lo>best)continue;
    for(let i=c*144,z=Math.min(n*9,i+144);i<z;i+=9){const ax=T[i],ay=T[i+1],az=T[i+2],ux=T[i+3]-ax,uy=T[i+4]-ay,uz=T[i+5]-az,vx=T[i+6]-ax,vy=T[i+7]-ay,vz=T[i+8]-az,px=dy*vz-dz*vy,py=dz*vx-dx*vz,pz=dx*vy-dy*vx,D=ux*px+uy*py+uz*pz;if(D<1e-12&&D>-1e-12)continue;const w=1/D,sx=ox-ax,sy=oy-ay,sz=oz-az,u=(sx*px+sy*py+sz*pz)*w;if(u<-1e-5||u>1.00001)continue;const qx=sy*uz-sz*uy,qy=sz*ux-sx*uz,qz=sx*uy-sy*ux,v=(dx*qx+dy*qy+dz*qz)*w;if(v<-1e-5||u+v>1.00001)continue;const t=(vx*qx+vy*qy+vz*qz)*w;if(t>t0&&t<best){best=t;bi=i;}}}
  if(bi<0)return -1;const i=bi,ux=T[i+3]-T[i],uy=T[i+4]-T[i+1],uz=T[i+5]-T[i+2],vx=T[i+6]-T[i],vy=T[i+7]-T[i+1],vz=T[i+8]-T[i+2];let nx=(uy*vz-uz*vy)*q.a,ny=(uz*vx-ux*vz)*q.k,nz=(ux*vy-uy*vx)*q.b;if(nx*dx/q.a+ny*dy/q.k+nz*dz/q.b>0){nx=-nx;ny=-ny;nz=-nz;}const l=1/(Math.hypot(nx,ny,nz)||1);AT_N[0]=(nx*q.c+nz*q.n)*l;AT_N[1]=ny*l;AT_N[2]=(nz*q.c-nx*q.n)*l;return best;}
// 建物 b に当たる所（形があれば形、無ければ箱）。当たらなければ -1
function atRayB(b,o,d,t0,t1){if(!b.shp)return rayBox(o,d,b);let r=-1;for(const q of b.shp){const t=atSRay(q,o,d,t0,r<0?t1:r);if(t>=0)r=t;}return r;}
// 動く物（ロケット、手榴弾、酸など）が、いまのコマで形に当たったか。p：いまの場所、v：速さ、h：時間
const _atO=new V3(),_atD=new V3();function atSeg(b,p,v,h){const L=v.length()*h;if(L<1e-5)return false;_atD.copy(v).normalize();_atO.copy(p).addScaledVector(_atD,-L-.05);return atRayB(b,_atO,_atD,0,L+.1)>=0;}
// 家：形ごとに 1 回だけ作る（地図、三角形）。B：part_house.js の家の一覧
function atHs(key,B){if(key==='ytruck')return atYt(B);if(!/^hs\d/.test(key)||!B.list.length)return;const h=B.list[0].b.h,q=atShape('ie:'+key,B.geo,.1,{y:-h/2}),S=atSoup('ie:'+key,[[B.geo]]);if(!q)return;q.r=.38;for(const {b} of B.list){const x=b.mesh.position.x,z=b.mesh.position.z,w=b.mesh.rotation.y,p=q.put(x,0,z,w);p.hb=b;b.ap=[atAdd(p)];b.ay=2.6;b.shp=[new AtS(S,x,h/2,z,w)];}}
// 港の荷台のトラック：コンテナを積んだ物と、空の物
function atYt(B){const M=new THREE.Matrix4().makeTranslation(-2,2.845,0);for(const {b} of B.list){const c=b.insts.length>1&&IB.ctr,k=c?'yt:1':'yt:0',x=b.mesh.position.x,z=b.mesh.position.z,w=b.mesh.rotation.y,G=c?[[B.geo],[IB.ctr.geo,M]]:[[B.geo]];let q=AT_MC.get(k);if(q===undefined){let n=0;for(const [g,m] of G)n=atTris(g,{m,add:n});q=atGrid(n,.1,{});AT_MC.set(k,q);}if(!q)continue;const p=q.put(x,0,z,w);p.r=.34;p.hb=b;b.ap=[atAdd(p)];b.ay=c?2.6:1e9;b.shp=[new AtS(atSoup(k,G),x,0,z,w)];}}
// 目印の建物（電波塔、ドーム、ホテル、神社、給水塔）と、港のクレーン。前は、見えない箱をいくつか重ねただけだった
// L：その箱（敵と車両は、前のまま箱で当てる）、G：[形, 置き方] の一覧（x,z がまん中）、s：人の地図のますの大きさ（0 なら、人は前からの物のまま）。AT.S の物は、建物の形をしているので、弾の計算が建物と同じに扱える
function atLook(key,L,G,x,z,s){let q=null;if(s){q=AT_MC.get(key);if(q===undefined){let n=0;for(const [g,m] of G)n=atTris(g,{m,add:n});q=atGrid(n,s,{});AT_MC.set(key,q);}if(q){q=atAdd(q.put(x,0,z,0));q.r=.34;}}
  const S=new AtS(atSoup(key,G),x,0,z,0),o={mesh:L[0].mesh,minX:S.minX,maxX:S.maxX,minZ:S.minZ,maxZ:S.maxZ,y0:S.y0,top:S.top,state:0,hp:Infinity,shp:[S],col:L[0].col,b:L[0]};AT.S.push(o);for(const b of L){b.shp=[];b.sl=o;if(q){b.ap=[q];b.ay=2.6;}}}
// 弾が調べる、建物と AT.S の一覧（24m 角ごと。形がはみ出す軒先の分も入れる）。前は、弾 1 発ごと、ロケット 1 発の 1 コマごとに、街の建物を全部（700 軒くらい）調べていた
let ATB=new Map();const _at0=[],atPt=(x,z)=>ATB.get(Math.floor(x/BGC)*8192+Math.floor(z/BGC))||_at0;
function atIdx(){ATB=new Map();for(const b of [...buildings,...AT.S]){let x0=b.minX,x1=b.maxX,z0=b.minZ,z1=b.maxZ;if(b.shp)for(const q of b.shp){x0=Math.min(x0,q.minX);x1=Math.max(x1,q.maxX);z0=Math.min(z0,q.minZ);z1=Math.max(z1,q.maxZ);}
  for(let i=Math.floor(x0/BGC);i<=Math.floor(x1/BGC);i++)for(let j=Math.floor(z0/BGC);j<=Math.floor(z1/BGC);j++){const k=i*8192+j;let L=ATB.get(k);if(!L)ATB.set(k,L=[]);L.push(b);}}}
// 弾の道すじの上の建物を、近い角から順に調べる。当たった所までの長さ（当たらなければ tmax）を返す。AH.b：当たった物、AH.n：当たった面の向き（形の無い建物は null）
const AH={b:null,n:null};function atHitB(o,d,tmin,tmax){let best=tmax,i=Math.floor(o.x/BGC),j=Math.floor(o.z/BGC),t=0;AH.b=AH.n=null;const sx=d.x>0?1:-1,sz=d.z>0?1:-1,ax=Math.abs(d.x),az=Math.abs(d.z),dx=ax>1e-9?BGC/ax:1e9,dz=az>1e-9?BGC/az:1e9;let tx=ax>1e-9?((i+(sx>0?1:0))*BGC-o.x)/d.x:1e9,tz=az>1e-9?((j+(sz>0?1:0))*BGC-o.z)/d.z:1e9;bgStamp++;
  for(let n=0;n<200&&t<=best;n++){const L=ATB.get(i*8192+j);if(L)for(const b of L){if(b._bs===bgStamp)continue;b._bs=bgStamp;if(b.state!==0)continue;const h=b.shp?atRayB(b,o,d,tmin,best):rayBox(o,d,b);if(h>=0&&h>tmin&&h<best){best=h;AH.b=b;AH.n=b.shp?AT_N.slice():null;}}
    if(tx<tz){t=tx;tx+=dx;i+=sx;}else{t=tz;tz+=dz;j+=sz;}}return best;}
function atLand(k,cx,cz,n0,m0){const L=buildings.slice(n0).filter(b=>!b.mesh.geometry||!b.mesh.visible);if(!L.length)return;
  if(k==='shrine')return atLook('la:'+k,L,[[shGeo(),new THREE.Matrix4().makeRotationY(Math.PI)]],cx,cz,0);if(k==='water')return atLook('la:'+k,L,[[wtGeo()]],cx,cz,0);if(k==='school')return;
  const T=new THREE.Matrix4().makeTranslation(-cx,0,-cz),G=[];for(let i=m0;i<worldGroup.children.length;i++){const m=worldGroup.children[i];if(!m.isMesh||m.isInstancedMesh||!m.visible||!m.geometry)continue;m.updateMatrix();G.push([m.geometry,T.clone().multiply(m.matrix)]);}atLook('la:'+k,L,G,cx,cz,.15);}
// 岩（森と渓谷）：もとの形 8 つを、置いた大きさに合わせてのばす
function atRock(o,b){o.updateMatrixWorld(true);b.ap=[];b.ay=1e9;b.shp=[];o.traverse(m=>{if(!m.isMesh)return;const g=m.geometry,s=.025,Y=.62;let q=AT_MC.get(g);if(!q){const p=g.attributes.position,I=g.index?g.index.array:Array.from({length:p.count},(_,i)=>i),P=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){P[i*3]=p.getX(i);P[i*3+1]=p.getY(i)+Y;P[i*3+2]=p.getZ(i);}let R=0;for(let i=0;i<P.length;i++)if(i%3!==1)R=Math.max(R,Math.abs(P[i]));const nx=Math.ceil(R*2/s)+1,F=new Float32Array(nx*nx);atRast(P,I,0,I.length,F,nx,nx,s,-nx*s/2,-nx*s/2);const H=new Uint8Array(nx*nx);for(let i=0;i<H.length;i++)H[i]=F[i]>0?clamp(F[i]/.006+.5,1,250):0;q=new AtP(H,nx,nx,s,-nx*s/2,-nx*s/2,.006);q.r=.36;AT_MC.set(g,q);}
    const E=m.matrixWorld.elements,a=Math.hypot(E[0],E[2]),k=E[5],c=Math.hypot(E[8],E[10]),w=Math.atan2(-E[2],E[0]),p=q.put(E[12],E[13]-Y*k,E[14],w,a,c);p.k=k;p.hb=b;b.ap.push(atAdd(p));b.shp.push(new AtS(atSoup(g,[[g]]),E[12],E[13],E[14],w,a,k,c));});}
const atGone=b=>{if(b.ap)for(const q of b.ap)atDel(q);b.ap=b.shp=null;b.ay=0;};
// 上に乗れる高さ（岩と空のトラックは、見えている形。ほかは箱の上で、玄関先やひさしの下は、足もとの地面）
const atRoof=(b,x,z)=>{if(!b.ap)return b.top;const y=atOver(b,x,z);return b.ay>1e8||y<1?y:b.top;};
function atFloorE(x,z){let f=Math.max(groundY(x,z),atRough(x,z));for(const b of bNear(x,z,.5))if(b.state===0&&x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ)f=Math.max(f,b.top);return f;} // 敵は、箱の上を歩く
// ---- ビル：壁から .3m より先まで出ている物（玄関のひさしの柱、室外機、1 階のバルコニーなど）と、階段で登れる屋上の設備
function atBlds(){for(const b of buildings){const g=b.state===0&&b.rb&&b.rb.geometry,p=g&&g.attributes.position;if(!p||!p.array||p.isInterleavedBufferAttribute)continue;const A=p.array,I=g.index?g.index.array:null,N=I?I.length:p.count,hw=b.w/2,hd=b.d/2,y0=b.rb===b.lm?-b.h/2:0,X=hw+.31,Z=hd+.31,cx=(b.minX+b.maxX)/2,cz=(b.minZ+b.maxZ)/2;
    const go=(y,out)=>{let k=0;for(let t=0;t<N;t+=3){const a=(I?I[t]:t)*3,c=(I?I[t+1]:t+1)*3,d=(I?I[t+2]:t+2)*3,u=A[a+1]-y,v=A[c+1]-y,w=A[d+1]-y;if(u<.06&&v<.06&&w<.06||u>AT_HI&&v>AT_HI&&w>AT_HI)continue;if(out&&A[a]<X&&A[c]<X&&A[d]<X&&A[a]>-X&&A[c]>-X&&A[d]>-X&&A[a+2]<Z&&A[c+2]<Z&&A[d+2]<Z&&A[a+2]>-Z&&A[c+2]>-Z&&A[d+2]>-Z)continue;atRoom(k/9+1);const T=atTr;T[k]=A[a];T[k+1]=u;T[k+2]=A[a+2];T[k+3]=A[c];T[k+4]=v;T[k+5]=A[c+2];T[k+6]=A[d];T[k+7]=w;T[k+8]=A[d+2];k+=9;}return k/9;};
    const put=(q,y)=>{if(!q)return;q.x=cx;q.y=y;q.z=cz;q.hb=b;atAdd(q);},n=go(y0,true),D=3;
    if(n){put(atGrid(n,.1,{win:[-hw-D,hw+D,Z,hd+D],side:2}),0);put(atGrid(n,.1,{win:[-hw-D,hw+D,-hd-D,-Z],side:3}),0);put(atGrid(n,.1,{win:[X,hw+D,-Z,Z],side:0}),0);put(atGrid(n,.1,{win:[-hw-D,-X,-Z,Z],side:1}),0);}
    if(b.vg)put(atGrid(go(y0+b.h,false),.12,{win:[-hw,hw,-hd,hd]}),b.h);}}
// ---- 地底の壁：前は、見えている岩の 2〜5m 手前に見えない壁があり、岩が出っぱった所では体が埋もれ、弾は岩の手前の空中で止まった。見えている網（cvBuild の WP）から、次の 2 つを取る
// wn：段ごと、角度ごとの、だ円（横 w+4、高さ h）に対する大きさ（弾、カメラ）　　wd：体の高さでの、道のまん中から壁までの長さ。左右（人、敵）
const atRim=u=>u>.85?(u-.85)*6:0; // 床のはしは、壁に向かって上がる（cvBuild の FP と同じ）
function atCave(C,WP,J,WW,WI){const S=C.smp,N=S.length,A=new Float32Array(N*WW),D=[new Float32Array(N).fill(1e9),new Float32Array(N).fill(1e9)];let lo=9;
  for(let i=0;i<N;i++){const p=S[i];let pl=0,py=0;for(let c=0;c<WW;c++){const o=((i+J)*WW+c)*3,l=(WP[o+2]-p.z)*p.tx-(WP[o]-p.x)*p.tz,y=WP[o+1]-p.y,n=A[i*WW+c]=Math.hypot(l/(p.w+4),(y+1)/p.h);if(n<lo)lo=n;
      if(c)for(let k=0;k<=6;k++){const L=pl+(l-pl)*k/6,h=py+(y-py)*k/6-atRim(Math.abs(L)/(p.w+3)),s=L>0?0:1;if(h>.15&&h<2.95)D[s][i]=Math.min(D[s][i],Math.abs(L));}pl=l;py=y;}
    for(const d of D)d[i]=Math.min(d[i],p.w+3.5);} // 横穴のような深いくぼみへは、入れない
  C.wn=A;C.wc=WW-1;C.wm=lo;C.wd=D;const R=(WW-1)*6;C.wf=atTip(WP,WI,0,J*R,S[0],[D[0][0],D[1][0]],-1,AT_FR);C.wb=atTip(WP,WI,(N+J-1)*R,(N+J*2-1)*R,S[N-1],[D[0][N-1],D[1][N-1]],1,60);
  const n=J*(WW-1)*2,V=new Float32Array(n*9);for(let t=0,k=0;t<n*3;t++){const o=WI[t]*3;V[k++]=WP[o];V[k++]=WP[o+1];V[k++]=WP[o+2];}atRock3(V,n);} // 入口の岩（奥の壁は cvPast）
const atSide=(r,x,z)=>{const A=CAVE.smp[r.i],B=CAVE.smp[r.i+1];return (z-r.pz)*(B.x-A.x)-(x-r.px)*(B.z-A.z)>0?0:1;};
const atWide=(r,x,z)=>{const d=CAVE.wd[atSide(r,x,z)];return d[r.i]+(d[r.i+1]-d[r.i])*r.t;};
function atOut(r,x,y,z,pad){const C=CAVE,W=r.w+4,u=r.d/W,v=(y-r.y+1)/r.h,q=Math.hypot(u,v)+(pad||0)/W;if(q<C.wm)return false;const a=Math.atan2(Math.max(0,v),atSide(r,x,z)?-u:u)/Math.PI*C.wc,j=Math.min(C.wc-1,a|0),f=a-j,o=r.i*(C.wc+1)+j,e=o+C.wc+1,T=C.wn;return q>(T[o]*(1-f)+T[o+1]*f)*(1-r.t)+(T[e]*(1-f)+T[e+1]*f)*r.t;}
// 両はし：道のまん中からの長さ（.5m ごと。左右）で、道のはしから壁までの奥行き。壁の三角形を、体の 4 つの高さで切って調べる。g=-1 は入口（道の始まりより後ろ）、1 は奥。AT_FR は、外へ出られる限り（車止めの柵のすぐ手前）
const AT_FR=4.5;function atTip(WP,WI,t0,t1,p,D,g,cap){const F=[0,1].map(()=>new Float32Array(128).fill(cap)),l=[0,0,0],a=[0,0,0],y=[0,0,0];
  for(let t=t0;t<t1;t+=3){for(let i=0;i<3;i++){const o=WI[t+i]*3,X=WP[o]-p.x,Z=WP[o+2]-p.z;l[i]=Z*p.tx-X*p.tz;a[i]=(X*p.tx+Z*p.tz)*g;y[i]=WP[o+1]-p.y-atRim(Math.abs(l[i])/(p.w+3));}
    for(const h of [.2,.7,1.2,1.8,2.4,2.9]){const Q=[];for(let i=0;i<3;i++){const j=(i+1)%3,u=y[i]-h,v=y[j]-h;if(u<0!==v<0){const k=u/(u-v);Q.push(l[i]+(l[j]-l[i])*k,a[i]+(a[j]-a[i])*k);}}if(Q.length<4)continue;const n=Math.ceil(Math.abs(Q[2]-Q[0])/.25)+1;for(let i=0;i<=n;i++){const L=Q[0]+(Q[2]-Q[0])*i/n,A=Math.max(0,Q[1]+(Q[3]-Q[1])*i/n),T=F[L>0?0:1],k=Math.min(127,Math.abs(L)*2|0);if(A<T[k])T[k]=A;}}}
  return F.map((T,s)=>{for(let k=Math.floor(D[s]*2);k<128;k++)T[k]=0;return T.map((v,k)=>Math.min(v,T[Math.min(127,k+1)],k?T[k-1]:F[1-s][0]));});}
// 道のはしから先へ、どこまで進めるか。A：はしの点
function atTipAt(F,A,v,m,cap){const l=(v.z-A.z)*A.tx-(v.x-A.x)*A.tz,T=F[l>0?0:1],u=clamp(Math.abs(l)*2-.5,0,126),i=u|0,a=T[i]+(T[i+1]-T[i])*(u-i);return a>cap-.01?cap:Math.max(0,a-m);}
const atRock3=(V,n)=>{const S=new AtS(atSoupV(V,n),0,0,0,0);AT.S.push({minX:S.minX,maxX:S.maxX,minZ:S.minZ,maxZ:S.maxZ,y0:S.y0,top:S.top,state:0,hp:Infinity,shp:[S],cv:true});};
// ---- 地底の岩、石の柱、水晶、きのこ、卵、作業灯、鉄の支え：前は、当たり判定が何も無かった
// cvBuild が 1 つ形を足すたびに、始まりの番号を控えておき（atCv。k が負なら、当てない物）、できあがったあとで、区画ごとに作る。人は、床に立っている物だけを、高さの地図で当てる。弾は、.7m より大きい物の三角形に当たる
let atCvL=null;const atCv=(G,k)=>{if(atCvL)atCvL.push([G,G.I.length,k||0]);return G;};
function atCvDeco(C,ch){const M=new Map();for(const e of atCvL){let L=M.get(e[0]);if(!L)M.set(e[0],L=[]);L.push(e);}atCvL=null;
  for(const h of ch){const O=[];let nt=0;for(const G of [h.r,h.g,h.m]){const L=M.get(G),P=G.P,I=G.I;if(!L)continue;for(let j=0;j<L.length;j++){const a=L[j][1],e=j+1<L.length?L[j+1][1]:I.length;if(L[j][2]<0||e<=a)continue;
        let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;for(let t=a;t<e;t++){const o=I[t]*3,x=P[o],y=P[o+1],z=P[o+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;}
        if(Math.max(x1-x0,y1-y0,z1-z0)>.7){O.push([P,I,a,e]);nt+=(e-a)/3;}
        const x=(x0+x1)/2,z=(z0+z1)/2,c=C.y(x,z);if(y0>c+1.5||y1<c+.15)continue;const u=(x1-x0)*.35,v=(z1-z0)*.35,f=Math.min(c,C.y(x-u,z-v),C.y(x+u,z-v),C.y(x-u,z+v),C.y(x+u,z+v))-.02,T=(atRoom((e-a)/3),atTr);let k=0;
        for(let t=a;t<e;t+=3){const p=I[t]*3,q=I[t+1]*3,r=I[t+2]*3,A=P[p+1]-f,B=P[q+1]-f,D=P[r+1]-f;if(A<.06&&B<.06&&D<.06||A>AT_HI&&B>AT_HI&&D>AT_HI)continue;T[k]=P[p]-x;T[k+1]=A;T[k+2]=P[p+2]-z;T[k+3]=P[q]-x;T[k+4]=B;T[k+5]=P[q+2]-z;T[k+6]=P[r]-x;T[k+7]=D;T[k+8]=P[r+2]-z;k+=9;}
        const q=atGrid(k/9,clamp(Math.min(x1-x0,z1-z0)*.1,.07,.15),{});if(!q)continue;q.x=x;q.y=f;q.z=z;q.r=.34;atAdd(q);}}
    if(!nt)continue;const V=new Float32Array(nt*9);let k=0;for(const [P,I,a,e] of O)for(let t=a;t<e;t++){const o=I[t]*3;V[k++]=P[o];V[k++]=P[o+1];V[k++]=P[o+2];}
    atRock3(V,nt);}}
// ================= 歩いて撃つロケット弾と、壁に押されて近づいたカメラ =================
// ロケット弾が、いまの場所で地面・がれき・岩・建物・板・車などに当たっているか（敵は別。木と死がいは通りぬける）。v と h は、ひとつ前の場所からの動き
const _mzN=new V3(0,-1,0),_mzP=new V3(),_mzV=new V3(),_mzT=new V3(),_mzH=new V3(),_mzR=new V3(),_mzS=new V3();
function atRkt(p,v,h,L){if(p.y<=Math.max(groundY(p.x,p.z),atTop(p.x,p.z))+.2||CAVE&&caveOut(p.x,p.y,p.z))return true;
  for(const b of atPt(p.x,p.z))if(b.state===0&&p.x>b.minX&&p.x<b.maxX&&p.z>b.minZ&&p.z<b.maxZ&&p.y<b.top&&p.y>(b.y0||0)-.2&&(!b.shp||atSeg(b,p,v,h)))return true;
  if(SLABS.length&&inSlab(p,.2))return true;
  for(const q of L){const c=propPos(q);if(Math.abs(c.x-p.x)<q.r+.3&&Math.abs(c.z-p.z)<q.r+.3&&p.y<c.y+q.he.y+.3&&rayProp(p,_mzN,q)>=0)return true;}return false;}
// s から v の向きへまっすぐ、何にも当たらずに飛べる長さ（L まで）。建物と岩の形、細い柱は 1 本の線で、地面や屋根のすぐ上は 40cm ごとの点で調べる
function atClr(s,v,L){{const t=atHitB(s,v,0,L);if(AH.b&&t<L)L=t;}for(const p of AT_PR){const t=rayProp(s,v,p);if(t>=0&&t<L)L=t;}
  for(let t=0;t<L;t+=.4)if(atRkt(_mzP.copy(s).addScaledVector(v,t),v,0,AT_PR))return t;return L;}
// スマホと PC のカメラは右上のうしろにあるので、画面では的が見えていても、肩の筒のすぐ先に岩の出っぱりや車があることがある。前は、そこで破裂して自分だけが傷を受けていた。
// 筒の先 9m までがふさがっているときだけ、撃つ場所を少しずつ（左右は 70cm、上は 1m まで）ずらして、的まで通る所から飛ばす。通る所がなければ、前と同じ
const AT_PR=[],AT_SH=[[.35,0],[-.35,0],[0,.35],[.35,.35],[-.35,.35],[0,.7],[.7,0],[-.7,0],[.7,.35],[-.7,.35],[.35,.7],[-.35,.7],[0,1.05],[.35,1.05],[-.35,1.05]];
const AT_SM=[...AT_SH,[0,1.6],[0,2.2]]; // 35 番：溝の底や、土の山の手前では、カメラからは的が見えていても、筒は土のかげにある。そこだけ、もっと上から飛ばす
function atMz(w,o,m,d,nt){if(VR.on||w.up&&armSky(m))return m;
  const hit=rayAim(o,d,camOff.dist*.9,w.range+camOff.dist),T=_mzT.copy(o).addScaledVector(d,hit.t);
  const go=s=>{const v=_mzV.subVectors(T,s),D=v.length()||1;v.divideScalar(D);if(w.grav)v.y+=.08-6*w.grav/((w.speed||78)**2);if(w.multi&&nt)v.y+=.25;v.normalize();return D-1.2;}; // 飛び出す向き（shoot と同じ。落ちる弾は、12m 先までの弧を、まっすぐな線で近似する）と、的の手前までの長さ
  AT_PR.length=0;for(const p of props){const c=propPos(p);if(Math.abs(c.x-m.x)<14+p.r&&Math.abs(c.z-m.z)<14+p.r)AT_PR.push(p);}
  const L=Math.min(go(m),9);let bl=atClr(m,_mzV,L),best=m;if(bl>=L)return m;
  rightV(_mzR);_mzH.set(P.pos.x,P.pos.y+1.5,P.pos.z);
  for(const [a,b] of M35B.up?AT_SM:AT_SH){const q=_mzS.copy(m).addScaledVector(_mzR,a);q.y+=b;const l=_mzV.subVectors(q,_mzH).length();_mzV.divideScalar(l);if(atClr(_mzH,_mzV,l+.25)<l+.25)continue; // 頭からそこまでに、壁がないこと
    const n=Math.min(go(q),12),t=atClr(q,_mzV,n);if(t>=n)return q.clone();if(t>bl+2){bl=t;best=q.clone();}}
  return best;}
// 地底の狙い（rayWorld）：a から先で、はじめて岩に入る所まで。a がもう岩の中なら、そこで当たる。前は、始まりが岩の中だと、その先の岩を全部すり抜けて、照準に見えている壁の向こうへ飛んでいた。
// 近くは細かく（細い出っぱりをすり抜けない）、遠くは 2m ごとに調べて、間は半分ずつつめる
function atCaveT(o,d,a,L){const C=t=>caveOut(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t);if(C(a))return a+.01;let p=a;
  for(let t=a+.6;t<=L;t+=t-a<12?.6:2){if(C(t)){let u=p,v=t;for(let k=0;k<6;k++){const m=(u+v)/2;if(C(m))v=m;else u=m;}return Math.max(u,a+.01);}p=t;}return Infinity;}
// 照準（画面のまん中）の前を、カメラと自分の間にある岩の出っぱりや屋根のはしがふさぐときは、ふさがない所までカメラを寄せる。前は、照準には壁が見えているのに、弾はその壁の先へ飛んでいた。
// p＝カメラが見る人の頭の上、d＝そこからカメラへの向き、f＝見ている向き、t＝壁にぶつからない長さ、L＝壁がないときの長さ。壁にはすぐに押され（めりこまない）、照準をあけるときは .15 秒ほどで寄り、もどるときは .4 秒ほどかける（前は、壁のはしを通りすぎるたびに、カメラが 1 コマで行ったり来たりしていた）
function atCamT(p,d,f,t,L,dt){if(VR.on||VEH.cur||G.state==='title'){camOff.v=t/L;return t;}
  t=atCamSt(p,d,t);
  const ok=q=>{const s=_mzP.copy(p).addScaledVector(d,q),n=.9*camOff.w*q/L+.25;if(n<.5)return true;atHitB(s,f,0,n);if(AH.b)return false;if(CAVE)for(let k=.2;k<n;k+=.5)if(caveOut(s.x+f.x*k,s.y+f.y*k,s.z+f.z*k))return false;return true;};
  let u=t;if(!ok(t)){let a=t-.7,b=t;while(a>.4&&!ok(a)){b=a;a-=.7;}if(a<.4)a=Math.min(.4,t);for(let i=0;i<4;i++){const m=(a+b)/2;if(ok(m))a=m;else b=m;}u=a;}
  const h=t/L,r=u/L;let v=Math.min(h,camOff.v===undefined?h:camOff.v);v+=(r-v)*Math.min(1,dt*(r<v?10:4));if(Math.abs(r-v)<.002)v=r;camOff.v=v;return L*v;}
// 高架道路の階段と、歩道橋の階段：下りるとき、うしろのカメラが階段の下へもぐって、画面がまっ黒になっていた。足もとの段から、つながった段をうしろへたどって、その 55cm 上でカメラを止める。ビルの非常階段（vst）は、すき間から先が見えるので、前のまま
function atCamSt(p,d,t){const x1=p.x+d.x*t,z1=p.z+d.z*t;for(const b of bridges){const S=b.plats;if(!b.alive||b.vst||S.length<8||b.maxX<Math.min(p.x,x1)||b.minX>Math.max(p.x,x1)||b.maxZ<Math.min(p.z,z1)||b.minZ>Math.max(p.z,z1))continue;
    let g=P.floorY||0,f0=2,s0=0;for(let s=.3;s<=t+.3;s+=.3){const x=p.x+d.x*s,z=p.z+d.z*s;let m=1.1,h=g;for(const q of S)if(x>q.minX-.3&&x<q.maxX+.3&&z>=q.minZ-.01&&z<=q.maxZ+.01){const a=Math.abs(q.top-g);if(a<m){m=a;h=q.top;}}
      if(m===1.1)continue;g=h;const k=p.y+d.y*s-h-.55;if(k<0){t=Math.min(t,Math.max(.6,s0+(s-s0)*f0/(f0-k)));break;}f0=k;s0=s;}}return t;}
// カメラが見る点の高さ。ふだんは足から 2.6m（頭の少し上）。家ののきや玄関のひさしの下では、天井の 30cm 下（低くても、頭のすぐ上の 1.95m）まで下げる。前は、のきの板の中にカメラが入って、画面が板でうまっていた
const AT_SKY=new V3(0,1,0);function atHead(dt){let h=2.6;if(!(VR.on||VEH.cur||G.state==='title')){const t=atHitB(_mzP.set(P.pos.x,P.pos.y+1.5,P.pos.z),AT_SKY,0,1.4);if(AH.b)h=clamp(1.2+t,1.95,2.6);if(CW&&CW.D)h=cwHead(h);}const c=camOff.h||h;return camOff.h=c+(h-c)*Math.min(1,dt*(h<c?12:5));}
// カメラが壁に押されて自分に近づいたら、狙いの計算を始める所（camOff.dist）も近づける。前は、いつも 8.2m うしろにいるつもりで計算していたので、壁を背にすると、目の前の敵と壁を、弾が素通りしていた。
// 離れたい距離は camOff.w に覚える。ほかの所が camOff.dist を書きかえたら（一人称、車両、VR から戻ったとき）、そこから始める。p＝カメラが見る人の頭の上、f＝向き、u＝カメラを上げる分
const atCamW=()=>{if(camOff.dist!==camOff.a)camOff.w=camOff.dist;return camOff;};
function atCam(p,f,u){const c=camera.position;camOff.a=camOff.dist=camOff.w*clamp(((p.x-c.x)*f.x+(p.y-c.y)*f.y+(p.z-c.z)*f.z)/Math.max(.1,camOff.w-u*f.y),.03,1);}
