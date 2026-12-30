// 地下ステージ（作戦 13・14・15）の形と明かりを、前もって計算する。gcc -O3 -march=native -ffast-math -fopenmp cave.c -o cave -lm
// ./cave 番号(13〜15) 細かさ(m) 出力.bin [下見の指定…]   使い方は README.md
#include "core.h"
#include "deco.h"
static msh W;static bvh BV; // W は岩と床、そのあとに置いた物
typedef struct{v3 p,c;float I,r,R;int fl;}lit; // I 強さ、r 光る物の大きさ、R 届く長さ（0 なら強さから決める）。fl=1 は動く物を照らす光にしない
static lit LT[4000];static int NL;
static float WM[6000][4];static int NWM;static void worm(v3 p,float r){if(NWM<6000){float t[4]={p.x,p.y,p.z,r};memcpy(WM[NWM++],t,sizeof t);}} // 光る虫：点だけ（形は無い）
static void light(v3 p,v3 c,float I,float r){LT[NL++]=(lit){p,c,I,r,0,0};}
static void lightF(v3 p,v3 c,float I,float r){LT[NL++]=(lit){p,c,I,r,0,1};} // 岩だけを照らす小さな灯り（動く物には当てない）
// 上からさす光のすじ：p を通って d の向きへ、太さ r。ゲームでは、空中の光の筒も描く（v はその濃さ）
typedef struct{v3 p,d,c;float r,I,L,v;}sunT;static sunT SUN[12];static int NSUN;static void sun(v3 p,v3 d,v3 c,float r,float I,float L,float v){SUN[NSUN++]=(sunT){p,nrm(d),c,r,I,L,v};}
static float CPS[64];
static float *HG;static int hx,hz;static float hx0,hz0; // 床の高さ（.5m ごと）
static float floH(float x,float z){float u=(x-hx0)*2,v=(z-hz0)*2;int i=clampf(u,0,hx-2),j=clampf(v,0,hz-2);u=clampf(u-i,0,1);v=clampf(v-j,0,1);const float*p=HG+j*hx+i;return mixf(mixf(p[0],p[1],u),mixf(p[hx],p[hx+1],u),v);}
// 道の高さを、横へなめらかにのばした物
// 道が 2 本以上近いときは、道ごとの高さを先に出してから、近いほうを強くして混ぜる（まん中あたりの数 m で移りかわる）
static float laneY(int l,float x,float z){const lan*q=LN+l;float b=1e18f;for(int i=q->a;i<=q->b;i+=6){float dx=FS[i].x-x,dz=FS[i].z-z,d=dx*dx+dz*dz;if(d<b)b=d;}float s=0,w=0;for(int i=q->a;i<=q->b;i+=6){float dx=FS[i].x-x,dz=FS[i].z-z,d=(dx*dx+dz*dz-b)/110;if(d<9){float e=expf(-d);s+=FS[i].y*e;w+=e;}}return s/w;}
// がけ：高さが大きくちがう 2 本の道が近い所は、混ぜずに、決めた線で切り立たせる。hi 上の道、lo 下の道、w はがけの線（正なら下の道のまん中から、負なら上の道のまん中からの長さ）
static struct{int hi,lo;float w;}CLF[4];static int NCF;
static float clfN(float x,float z){return .9f*gn(x*.16f,3,z*.16f)+.35f*gn(x*.47f,5,z*.47f);}
static float pathY(float x,float z){nl1 R[LNM];int n=nearL(x,z,R);if(n==1)return laneY(R[0].l,x,z);float Y[LNM],K[LNM],s=0,w=0;for(int i=0;i<n;i++){float d=(R[i].d2-R[0].d2)/YMIX;K[i]=d>12?0:expf(-d);Y[i]=K[i]>0?laneY(R[i].l,x,z):0;}
  for(int c=0;c<NCF;c++){int a=-1,b=-1;for(int i=0;i<n;i++){if(R[i].l==CLF[c].hi)a=i;if(R[i].l==CLF[c].lo)b=i;}if(a<0||b<0||K[a]+K[b]<=0)continue;if(K[a]<=0)Y[a]=laneY(R[a].l,x,z);if(K[b]<=0)Y[b]=laneY(R[b].l,x,z);float t=ss(1.4f,3.6f,Y[a]-Y[b]);if(t<=0)continue;float k=CLF[c].w>0?ss(CLF[c].w-.45f,CLF[c].w+.75f,sqrtf(R[b].d2)+clfN(x,z)):1-ss(-CLF[c].w-.45f,-CLF[c].w+.75f,sqrtf(R[a].d2)+clfN(x,z)),q=K[a]+K[b];K[a]=mixf(K[a],q*k,t);K[b]=mixf(K[b],q*(1-k),t);}
  for(int i=0;i<n;i++){s+=K[i]*Y[i];w+=K[i];}return s/w;}
static float tube1(v3 p,int l,float u,float o,float al,float y){const lan*L=LN+l;sta t=stAt(L->T,L->nt,l?(u-L->u0)/L->L:u);float yy=p.y-y,cy=t.c*t.h,ry=yy>cy?t.h-cy:cy+3,a=(al?hypotf(o,al):fabsf(o))/t.w,b=fabsf(yy-cy)/ry,m=t.m,q=powf(powf(a,m)+powf(b,m),1/m);if(q<1e-3f)return fminf(t.w,ry);float ga=powf(a/q,m-1)/t.w,gb=powf(b/q,m-1)/ry;return (1-q)/fmaxf(hypotf(ga,gb),1e-3f);}
static float tubeD(v3 p,const nea*n){float d=tube1(p,n->l,n->u,n->o,n->al,n->y);for(int i=0;i<n->nq;i++)d=smax(d,tube1(p,n->q[i].l,n->q[i].u,n->q[i].o,n->q[i].al,n->q[i].y),2.5f);return d;}
// 広間：平面の形は a×b のだ円（角ばり m1）、高さ h（天井の形 m2）、床からの深さ dn
static float hall(v3 p,v3 c,float a,float b,float yaw,float h,float dn,float m1,float m2){float x=p.x-c.x,z=p.z-c.z,y=p.y-c.y,cs=cosf(yaw),sn=sinf(yaw),u=fabsf(x*cs-z*sn)/a,v=fabsf(x*sn+z*cs)/b,r=y>0?h:dn,w=fabsf(y)/r,k=powf(powf(u,m1)+powf(v,m1),1/m1),q=powf(powf(k,m2)+powf(w,m2),1/m2);if(q<1e-3f)return fminf(a,h);float g=hypotf(powf(k/q,m2-1)/fminf(a,b),powf(w/q,m2-1)/r);return (1-q)/fmaxf(g,1e-3f);}
static float (*AIR)(v3 p,const nea*n,float d);static float (*FLO)(float x,float z,const nea*n,float y);static void (*MAT)(v3 p,v3 n,const nea*q,v3*c,float*k,int*f);static void (*DEC)(void);
static float (*CAR)(v3 p,const nea*n,float d); // 床を作ったあとで、下をくりぬく（橋の下など）
static float BB[4]={70,70,-14,60}; // もとの道から、横・奥・下・上への広さ
#define BBR 40 // 分かれ道から、横・奥への広さ
static float fieldN(v3 p,const nea*n){float d=AIR(p,n,tubeD(p,n));d=smin(d,p.y-floH(p.x,p.z),1.4f);return CAR?CAR(p,n,d):d;}
static float field(v3 p){nea n=nearP(p.x,p.z);return fieldN(p,&n);}
static v3 gradF(v3 p,float h){v3 g=V(field(V(p.x+h,p.y,p.z))-field(V(p.x-h,p.y,p.z)),field(V(p.x,p.y+h,p.z))-field(V(p.x,p.y-h,p.z)),field(V(p.x,p.y,p.z+h))-field(V(p.x,p.y,p.z-h)));return nrm(g);}
// ---- 道すじへ光線を飛ばして、壁や天井を探す
static int hitW(v3 o,v3 d,float T,v3*p,v3*n){float t=T,u,v;int h=bvhHit(&BV,o,d,&t,&u,&v,0);if(h<0)return 0;*p=mad(o,d,t);const vtx*a=W.v+W.i[h*3],*b=W.v+W.i[h*3+1],*c=W.v+W.i[h*3+2];*n=nrm(add(add(mul(a->n,1-u-v),mul(b->n,u)),mul(c->n,v)));return 1;}
static float gy(float x,float z){return floH(x,z);}
// ---- 水面（材質 6）。光線には当てないので、光は底まで届く。lv は水の高さ（水のない所は -999）と、流れの向き。K は [流れの x, 流れの z, 深さ, 0]
static void (*WAT)(void);
static int WMAT=6; // 6 水、5 溶岩（まわりを照らすので、明かりの前に置く。K は [流れの x, 流れの z, 熱さ, 0]）
static float LVS=0; // 溶岩の割れ目の細かさ：0 近くで見る川、1 遠くから見下ろす湖
static void water(float xa,float za,float xb,float zb,float st,float (*lv)(float,float,float*,float*)){int w=(int)((xb-xa)/st)+1,h=(int)((zb-za)/st)+1;int*G=malloc(4*w*h);float*Y=malloc(4*w*h),*D=malloc(4*w*h),*X=malloc(4*w*h),*Z=malloc(4*w*h);char*K=calloc(w*h,1);
  #pragma omp parallel for schedule(dynamic,4)
  for(int o=0;o<w*h;o++){float x=xa+o%w*st,z=za+o/w*st;G[o]=-1;X[o]=Z[o]=0;Y[o]=lv(x,z,X+o,Z+o);D[o]=LVS>0&&Y[o]>-900?4:Y[o]-floH(x,z);K[o]=Y[o]>-900?D[o]>-.25f&&field(V(x,Y[o]+.4f,z))>-2.5f?3:1:0;}
  for(int j=0;j<h-1;j++)for(int i=0;i<w-1;i++){int o=j*w+i,q[4]={o,o+1,o+w+1,o+w},a=0,b=1;for(int k=0;k<4;k++){if(K[q[k]]==3)a=1;if(!K[q[k]])b=0;}if(!a||!b)continue;if(fabsf(Y[o]-Y[q[2]])>.6f)continue;for(int k=0;k<4;k++)if(G[q[k]]<0)G[q[k]]=mv(&W,V(xa+q[k]%w*st,Y[q[k]],za+q[k]/w*st),V(0,1,0),V(1,1,1),E0,X[q[k]]*.5f+.5f,Z[q[k]]*.5f+.5f,clampf(D[q[k]]/(WMAT==5?2.f:4.f),0,1),WMAT==5?LVS:0);if(WMAT==5)for(int k=0;k<4;k++){vtx*v=W.v+G[q[k]];v->a=2;v->e=mul(V(2.6f,.60f,.11f),LVS>0?.33f:1);}mt(&W,G[q[0]],G[q[3]],G[q[1]],WMAT);mt(&W,G[q[1]],G[q[3]],G[q[2]],WMAT);}
  free(G);free(Y);free(D);free(X);free(Z);free(K);}
// ---- 滝。x, z, 上の高さ, 下の高さ, 幅, 向き, 前へ出る長さ
static float FALL[12][10];static int NFALL; // 終わりの 3 つは、その場所の光
static void fall(float x,float z,float y1,float y0,float w,float yaw,float sp){float t[10]={x,z,y1,y0,w,yaw,sp,0,0,0};memcpy(FALL[NFALL++],t,sizeof t);}
#include "common.h"
#include "man.h"
#include "veg.h"
#include "nest.h"
#include "bra.h"
static int (*NOE)(float x,float z); // 敵を入れない所
static int (*NOW)(float x,float z); // 人も入れない所（トンネルのコンクリートの板の裏など）
static float (*LOWY)(float x,float z,float y); // 道の高さの代わりに、これより WALKD 低い床へは入れない、とする高さ（広間へ張り出した棚の下など）
static float (*WLV)(float x,float z); // 水面の高さ（無い所は -999）。胸より深い水（1.05m）へは入れない
#include "s13.h"
#include "b13.h"
#include "s14.h"
#include "b14.h"
#include "s15.h"
#include "b15.h"
// ================= 形を取り出す（surface nets）
static float *DG;static int *IG;static int nx,ny,nz;static float VX,x0,gy0,z0;
#define ID(i,j,k) ((size_t)(i)+(size_t)nx*((j)+(size_t)ny*(k)))
static void mesh(void){float xa=1e9,xb=-1e9,ya=1e9,yb=-1e9,za=1e9,zb=-1e9;for(int i=0;i<NF;i++){float a=FS[i].l?BBR-BB[0]:0,b=FS[i].l?BBR-BB[1]:0;xa=fminf(xa,FS[i].x-a);xb=fmaxf(xb,FS[i].x+a);ya=fminf(ya,FS[i].y);yb=fmaxf(yb,FS[i].y);za=fminf(za,FS[i].z-b);zb=fmaxf(zb,FS[i].z+b);}
  x0=xa-BB[0];z0=za-BB[1];gy0=ya+BB[2];hx0=x0-2;hz0=z0-2;hx=(int)((xb-xa+BB[0]*2+4)*2)+2;hz=(int)((zb-za+BB[1]*2+4)*2)+2;HG=malloc(sizeof(float)*hx*hz);
  #pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<hz;j++)for(int i=0;i<hx;i++){float x=hx0+i*.5f,z=hz0+j*.5f;nea n=nearP(x,z);HG[j*hx+i]=hypotf(x-n.x,z-n.z)<BB[0]+30?FLO(x,z,&n,pathY(x,z)):n.y;}
  const int B=16;nx=((int)((xb-xa+BB[0]*2)/VX/B)+1)*B+1;ny=((int)((yb-ya-BB[2]+BB[3])/VX/B)+1)*B+1;nz=((int)((zb-za+BB[1]*2)/VX/B)+1)*B+1;DG=calloc((size_t)nx*ny*nz,4);IG=calloc((size_t)nx*ny*nz,4);
  int bx=nx/B,by=ny/B,bz=nz/B,nb=bx*by*bz;unsigned char*F=calloc(nb,1);int st=4,cx=(nx-1)/st+1,cy=(ny-1)/st+1,cz=(nz-1)/st+1;float*CG=malloc(sizeof(float)*(size_t)cx*cy*cz);
  #pragma omp parallel for collapse(2) schedule(dynamic,8)
  for(int k=0;k<cz;k++)for(int i=0;i<cx;i++){float x=x0+i*st*VX,z=z0+k*st*VX;nea n=nearP(x,z);for(int j=0;j<cy;j++)CG[i+cx*(j+(size_t)cy*k)]=fieldN(V(x,gy0+j*st*VX,z),&n);}
  int nf=0;for(int b=0;b<nb;b++){int i=b%bx,j=b/bx%by,k=b/bx/by,s=0,m=0;for(int c=0;c<=B/st;c++)for(int e=0;e<=B/st;e++)for(int a=0;a<=B/st;a++){float d=CG[i*B/st+a+cx*(j*B/st+e+(size_t)cy*(k*B/st+c))];if(d>0)s|=1;else s|=2;if(fabsf(d)<6*VX+1)m=1;}if(s==3||m){F[b]=1;nf++;}}
  #pragma omp parallel for schedule(dynamic,2)
  for(int b=0;b<nb;b++)if(F[b]){int bi=b%bx*B,bj=b/bx%by*B,bk=b/bx/by*B;for(int k=0;k<=B;k++)for(int i=0;i<=B;i++){float x=x0+(bi+i)*VX,z=z0+(bk+k)*VX;nea n=nearP(x,z);for(int j=0;j<=B;j++){float d=fieldN(V(x,gy0+(bj+j)*VX,z),&n);if(fabsf(d)<1e-6f)d=1e-6f;DG[ID(bi+i,bj+j,bk+k)]=d;}}}
  for(int b=0;b<nb;b++)if(F[b]){int bi=b%bx*B,bj=b/bx%by*B,bk=b/bx/by*B;for(int k=bk;k<bk+B;k++)for(int j=bj;j<bj+B;j++)for(int i=bi;i<bi+B;i++){float d[8];int s=0;for(int c=0;c<8;c++){d[c]=DG[ID(i+(c&1),j+(c>>1&1),k+(c>>2))];if(d[c]>0)s|=1<<c;}if(s==0||s==255)continue;
      static const int E[12][2]={{0,1},{2,3},{4,5},{6,7},{0,2},{1,3},{4,6},{5,7},{0,4},{1,5},{2,6},{3,7}};float X=0,Y=0,Z=0;int n=0;for(int e=0;e<12;e++){int a=E[e][0],c=E[e][1];if((s>>a&1)==(s>>c&1))continue;float t=d[a]/(d[a]-d[c]);X+=(a&1)+t*((c&1)-(a&1));Y+=(a>>1&1)+t*((c>>1&1)-(a>>1&1));Z+=(a>>2)+t*((c>>2)-(a>>2));n++;}
      IG[ID(i,j,k)]=1+mv(&W,V(x0+(i+X/n)*VX,gy0+(j+Y/n)*VX,z0+(k+Z/n)*VX),V(0,1,0),V(1,1,1),E0,0,0,0,0);}}
  // 場の面へ寄せて、向きを決める
  #pragma omp parallel for schedule(dynamic,256)
  for(int i=0;i<W.nv;i++){v3 p=W.v[i].p,q=p;for(int t=0;t<3;t++){v3 g=gradF(p,.25f*VX);float d=field(p);float gl=(field(mad(p,g,.2f))-d)/.2f;if(fabsf(gl)<.2f)break;p=mad(p,g,-clampf(d/gl,-.5f*VX,.5f*VX));}if(len(sub(p,q))<.75f*VX)W.v[i].p=p;W.v[i].n=gradF(W.v[i].p,.5f*VX);}
  for(int b=0;b<nb;b++)if(F[b]){int bi=b%bx*B,bj=b/bx%by*B,bk=b/bx/by*B;for(int k=bk;k<bk+B;k++)for(int j=bj;j<bj+B;j++)for(int i=bi;i<bi+B;i++){float d=DG[ID(i,j,k)];
      #define QD(A_,B_,C_,D_,f) {int a=IG[A_],b_=IG[B_],c=IG[C_],e=IG[D_];if(a&&b_&&c&&e){a--;b_--;c--;e--;float l1=len(sub(W.v[a].p,W.v[c].p)),l2=len(sub(W.v[b_].p,W.v[e].p));if(f){if(l1<l2){mt(&W,a,b_,c,0);mt(&W,a,c,e,0);}else{mt(&W,b_,c,e,0);mt(&W,b_,e,a,0);}}else{if(l1<l2){mt(&W,a,c,b_,0);mt(&W,a,e,c,0);}else{mt(&W,b_,e,c,0);mt(&W,b_,a,e,0);}}}}
      if(j>0&&k>0){float e=DG[ID(i+1,j,k)];if(d*e<0)QD(ID(i,j-1,k-1),ID(i,j,k-1),ID(i,j,k),ID(i,j-1,k),d<0)}
      if(i>0&&k>0){float e=DG[ID(i,j+1,k)];if(d*e<0)QD(ID(i-1,j,k-1),ID(i-1,j,k),ID(i,j,k),ID(i,j,k-1),d<0)}
      if(i>0&&j>0){float e=DG[ID(i,j,k+1)];if(d*e<0)QD(ID(i-1,j-1,k),ID(i,j-1,k),ID(i,j,k),ID(i-1,j,k),d<0)}}}
  free(CG);free(F);free(DG);free(IG);}
#include "coll.h"
// 岩と床に色と材質を付ける。床は、上を向いた床の面に近い三角形
static void paint(void){int nv=W.nv;unsigned char*fl=malloc(nv);
  #pragma omp parallel for schedule(static,512)
  for(int i=0;i<nv;i++){vtx*q=W.v+i;nea n=nearP(q->p.x,q->p.z);int f=q->n.y>.72f&&fabsf(q->p.y-floH(q->p.x,q->p.z))<.8f;MAT(q->p,q->n,&n,&q->c,q->k,&f);fl[i]=f;}
  for(int i=0;i<W.ni;i+=3)if(fl[W.i[i]]&&fl[W.i[i+1]]&&fl[W.i[i+2]])W.m[i/3]=1;
  int*D=calloc(nv,4);for(int i=0;i<W.ni;i++)if(!W.m[i/3]&&fl[W.i[i]]){int a=W.i[i];if(!D[a]){vtx q=W.v[a];nea n=nearP(q.p.x,q.p.z);int f=0;MAT(q.p,q.n,&n,&q.c,q.k,&f);D[a]=mv(&W,q.p,q.n,q.c,q.e,q.k[0],q.k[1],q.k[2],q.k[3]);}W.i[i]=D[a];}{ // 床のふち（壁の岩と分け合う点）に印を付ける：K の 3 つ目は、石の多さ（0〜.5）か、ふち（.5〜1）
    float*E=calloc(nv,4),*Z=calloc(nv,4);for(int i=0;i<nv;i++)if(D[i]&&fl[i])E[i]=1;for(int i=0;i<W.ni;i+=3)if(W.m[i/3]==1){float e=0;for(int k=0;k<3;k++)e=fmaxf(e,E[W.i[i+k]]);for(int k=0;k<3;k++)Z[W.i[i+k]]=fmaxf(Z[W.i[i+k]],e*.42f);}for(int i=0;i<nv;i++)if(fl[i]){float e=fmaxf(E[i],Z[i]);W.v[i].k[2]=e>0?.5f+.5f*e:clampf(W.v[i].k[2],0,1)*.5f;}free(E);free(Z);}
  free(D);free(fl);}
// ================= 明かり
typedef struct{v3 d,l;float w;}gi;static v3 *RAD,*LD,*LI,*DD;static float *DW;
#define ALB .40f
static unsigned char *SEE;static int SHQ=1;static long long RAYN;
static void bake(int bounce,int rays){int n=W.nv;RAD=calloc(n,sizeof(v3));LD=calloc(n,sizeof(v3));LI=calloc(n,sizeof(v3));DD=calloc(n,sizeof(v3));DW=calloc(n,4);v3*NX=calloc(n,sizeof(v3)),*D2=calloc(n,sizeof(v3));float*W2=calloc(n,4);
  #pragma omp parallel for schedule(dynamic,256)
  for(int i=0;i<n;i++){const vtx*q=W.v+i;rng r={i*7+1};v3 o=mad(q->p,q->n,.08f),L=E0,D=E0;float w=0;for(int j=0;j<NL;j++){const lit*t=LT+j;v3 d=sub(t->p,o);float d2=dot(d,d),l=sqrtf(d2),e=t->I/(d2+t->r*t->r*.6f+.2f);if(e<.02f)continue;e*=ss(.02f,.07f,e);if(t->R>0)e*=ss(t->R,t->R*.6f,l);float c=q->a>2.5f?.62f:dot(d,q->n)/fmaxf(l,1e-3f)*.86f+.14f;if(c<=0||e<=0)continue;e*=c;int m=SEE&&!SEE[i]?1:e>.25f?6*SHQ:e>.06f?3*SHQ:SHQ,h=0;for(int k=0;k<m;k++){v3 g=V(rnr(&r,-1,1),rnr(&r,-1,1),rnr(&r,-1,1));v3 s=sub(mad(t->p,g,t->r*.8f),o);float sl=len(s),T=sl-t->r*1.05f-.12f;if(T<=.05f){h++;continue;}s=mul(s,1/sl);if(bvhHit(&BV,o,s,&T,0,0,1)<0)h++;}
      e*=(float)h/m;L=mad(L,t->c,e);float y=e*lum(t->c);D=mad(D,d,y/fmaxf(l,1e-3f));w+=y;}
    for(int j=0;j<NSUN;j++){const sunT*t=SUN+j;float c=q->a>2.5f?.62f:-dot(t->d,q->n);if(c<=0)continue;v3 g=sub(o,t->p);float a=dot(g,t->d),l=len(mad(g,t->d,-a)),k=ss(t->r,t->r*.70f,l+t->r*.16f*gn(o.x*.35f,o.y*.1f,o.z*.35f));if(a<=0||k<=0)continue;int h=0,m=5;for(int e=0;e<m;e++){v3 s=nrm(add(mul(t->d,-1),mul(V(rnr(&r,-1,1),rnr(&r,-1,1),rnr(&r,-1,1)),.022f)));float T=a;if(bvhHit(&BV,o,s,&T,0,0,1)<0)h++;}float e=t->I*k*c*h/m;L=mad(L,t->c,e);float y=e*lum(t->c);D=mad(D,t->d,-y);w+=y;}
    LD[i]=L;DD[i]=D;DW[i]=w;}
  for(int b=0;b<bounce;b++){
    #pragma omp parallel for
    for(int i=0;i<n;i++){const vtx*q=W.v+i;v3 a=mul(q->c,ALB);RAD[i]=add(had(a,add(LD[i],LI[i])),q->a>1.5f&&q->a<2.5f?q->e:E0);} // a=2 の光る物は、光の一覧に入れていないので、ここで照らす
    int N0=b==bounce-1?rays:rays/3;
    #pragma omp parallel for schedule(dynamic,256)
    for(int i=0;i<n;i++){if(SEE&&!SEE[i]&&b==bounce-1)continue;const int N=N0;const vtx*q=W.v+i;rng r={i*131+b*977+5};v3 X,Y,o=mad(q->p,q->n,.06f),L=E0,D=E0;float w=0;basis(q->n,&X,&Y);float ju=rnf(&r),jv=rnf(&r);for(int k=0;k<N;k++){float u=(k+ju)/N,p=2*PI*(k*.61803399f+jv),s=sqrtf(u),c=sqrtf(1-u);v3 d=add(add(mul(X,s*cosf(p)),mul(Y,s*sinf(p))),mul(q->n,q->a>2.5f&&k&1?-c:c));float t=400,a,g;int h=bvhHit(&BV,o,d,&t,&a,&g,0);if(h<0)continue;const int*I=W.i+h*3;v3 e=add(add(mul(RAD[I[0]],1-a-g),mul(RAD[I[1]],a)),mul(RAD[I[2]],g));L=add(L,e);float y=lum(e);D=mad(D,d,y);w+=y;}
      NX[i]=mul(L,1.f/N);D2[i]=mul(D,1.f/N);W2[i]=w/N;}
    memcpy(LI,NX,n*sizeof(v3));}
  // ざらつきをならす（となりの点と、向きが近ければ混ぜる）
  for(int t=0;t<2;t++){v3*S=calloc(n,sizeof(v3)),*T=calloc(n,sizeof(v3));float*U=calloc(n,4),*Z=calloc(n,4);for(int i=0;i<W.ni;i+=3)for(int e=0;e<3;e++){int a=W.i[i+e],b=W.i[i+(e+1)%3];float k=powf(fmaxf(0,dot(W.v[a].n,W.v[b].n)),8);S[a]=mad(S[a],LI[b],k);S[b]=mad(S[b],LI[a],k);T[a]=mad(T[a],D2[b],k);T[b]=mad(T[b],D2[a],k);Z[a]+=W2[b]*k;Z[b]+=W2[a]*k;U[a]+=k;U[b]+=k;}
    for(int i=0;i<n;i++){float k=1/(1+U[i]*.6f);LI[i]=mul(mad(LI[i],S[i],.6f),k);D2[i]=mul(mad(D2[i],T[i],.6f),k);W2[i]=(W2[i]+Z[i]*.6f)*k;}free(S);free(T);free(U);free(Z);}
  for(int i=0;i<n;i++){DD[i]=add(DD[i],D2[i]);DW[i]+=W2[i];}free(NX);free(D2);free(W2);}
// 明かりは時間がかかるので、LITC にファイルの名前があれば、とっておいて使い回す（形と灯りが 1 つでも変わったら、計算し直す）
static void litC(int bounce,int rays){const char*f=getenv("LITC");if(!f||SEE){bake(bounce,rays);return;}uint64_t h=14695981039346656037ull;
  #define HS(p,n) {const unsigned char*q_=(const unsigned char*)(p);for(size_t i_=0;i_<(size_t)(n);i_++)h=(h^q_[i_])*1099511628211ull;}
  HS(W.v,W.nv*sizeof(vtx))HS(W.i,(size_t)W.ni*4)HS(LT,NL*sizeof(lit))HS(SUN,NSUN*sizeof(sunT))HS(&bounce,4)HS(&rays,4)HS(&SHQ,4)
  uint64_t g=0;size_t n=W.nv;FILE*F=fopen(f,"rb");if(F&&fread(&g,8,1,F)==1&&g==h){LD=malloc(n*12);LI=malloc(n*12);DD=malloc(n*12);DW=malloc(n*4);if(fread(LD,12,n,F)==n&&fread(LI,12,n,F)==n&&fread(DD,12,n,F)==n&&fread(DW,4,n,F)==n){fclose(F);fprintf(stderr,"明かりは、前の物を使う\n");return;}}if(F)fclose(F);
  bake(bounce,rays);F=fopen(f,"wb");if(F){fwrite(&h,8,1,F);fwrite(LD,12,n,F);fwrite(LI,12,n,F);fwrite(DD,12,n,F);fwrite(DW,4,n,F);fclose(F);}}
// ================= 下見：書いた場所から見た絵
static v3 aces(v3 c){float*q=&c.x;for(int i=0;i<3;i++){float x=q[i];x=(x*(2.51f*x+.03f))/(x*(2.43f*x+.59f)+.14f);q[i]=powf(clampf(x,0,1),1/2.2f);}return c;}
static v3 FOGC={.02f,.022f,.026f};static float FOGN=16,FOGF=175,EXP=1;
static v3 texA(v3 p){float a=.5f+.5f*fbm(p.x*.9f,p.y*.9f,p.z*.9f,4),b=.5f+.5f*fbm(p.x*.17f+9,p.y*.3f,p.z*.17f,3);return mul(V(1,.96f,.92f),.045f+.16f*a*(.4f+1.1f*b));}
static void see(v3 e,v3 t,float fov,int w,int h){v3 z=nrm(sub(t,e)),x=nrm(crs(z,V(0,1,0))),y=crs(x,z);float k=tanf(fov*PI/360);
  #pragma omp parallel for schedule(dynamic,4)
  for(int j=0;j<h;j++)for(int i=0;i<w;i++){float u=((i+.5f)/w*2-1)*k*w/h,v=(1-(j+.5f)/h*2)*k,T=600;v3 d=nrm(add(z,add(mul(x,u),mul(y,v))));int q=bvhHit(&BV,e,d,&T,0,0,0);if(q>=0)for(int a=0;a<3;a++)SEE[W.i[q*3+a]]=1;}}
static void view(const char*f,v3 e,v3 t,float fov,int w,int h){unsigned char*O=malloc(w*h*3);v3 z=nrm(sub(t,e)),x=nrm(crs(z,V(0,1,0))),y=crs(x,z);float k=tanf(fov*PI/360);
  #pragma omp parallel for schedule(dynamic,4)
  for(int j=0;j<h;j++)for(int i=0;i<w;i++){v3 c=E0;for(int s=0;s<2;s++){float u=((i+.25f+.5f*s)/w*2-1)*k*w/h,v=(1-(j+.25f+.5f*(1-s))/h*2)*k;v3 d=nrm(add(z,add(mul(x,u),mul(y,v))));float T=600,a,g;int q=bvhHit(&BV,e,d,&T,&a,&g,0);v3 r=FOGC;if(q>=0){const int*I=W.i+q*3;const vtx*A=W.v+I[0],*B=W.v+I[1],*C=W.v+I[2];float b0=1-a-g;v3 p=mad(e,d,T);
        #define MX(m) add(add(mul(A->m,b0),mul(B->m,a)),mul(C->m,g))
        v3 col=MX(c),em=MX(e),L=add(add(mul(add(LD[I[0]],LI[I[0]]),b0),mul(add(LD[I[1]],LI[I[1]]),a)),mul(add(LD[I[2]],LI[I[2]]),g));int m=W.m[q]&7;v3 al=m==2?mul(col,.35f):had(col,texA(p));v3 n=nrm(MX(n));float hd=fmaxf(0,-dot(n,d))/(1+T*T*.006f)*ss(.80f,.97f,dot(d,z))*1.2f;r=add(had(al,add(L,V(hd,hd,hd))),em);r=mix3(r,FOGC,clampf((T-FOGN)/(FOGF-FOGN),0,1));}c=add(c,aces(mul(r,EXP*3.4f)));}
    for(int q=0;q<3;q++)O[(j*w+i)*3+q]=(unsigned char)(clampf((&c.x)[q]*.5f,0,1)*255);}
  FILE*F=fopen(f,"wb");fprintf(F,"P6\n%d %d\n255\n",w,h);fwrite(O,1,w*h*3,F);fclose(F);free(O);}
// ================= 書き出し（pack.mjs が縮めて、ゲームの読む形にする）
static int N0; // 置いた物の、三角形の始まり
// 卵：場所、向き、大きさ、色、形の番号、上と下から当たる光。形そのもの（6 つ）も書く
static void eggOut(FILE*F){ico*G=icoG(2);for(int i=0;i<NEG;i++){const egi*e=EG+i;v3 u=E0,d=E0,D=E0;float a=0,b=0,w=0;for(int j=e->v0;j<e->v0+e->nv;j++){v3 l=add(LD[j],LI[j]);float t=.5f+.5f*W.v[j].n.y;t*=t;u=mad(u,l,t);a+=t;t=.5f-.5f*W.v[j].n.y;t*=t;d=mad(d,l,t);b+=t;D=add(D,DD[j]);w+=DW[j];}u=mul(u,1/fmaxf(a,1e-4f));d=mul(d,1/fmaxf(b,1e-4f));D=mul(D,1/fmaxf(w,1e-5f));
    float t[24]={e->p.x,e->p.y,e->p.z,e->q.x,e->q.y,e->q.z,e->q.w,e->r,e->c.x,e->c.y,e->c.z,e->em,e->k,e->v0,e->i0/3,u.x,u.y,u.z,d.x,d.y,d.z,D.x,D.y,D.z};fwrite(t,4,24,F);}
  int g[2]={EGV,G->nv};fwrite(g,4,2,F);for(int k=0;k<EGV;k++)for(int i=0;i<G->nv;i++){v3 p=eggV(G->v[i],k);fwrite(&p,4,3,F);}for(int L=1;L<3;L++){ico*g=icoG(L);fwrite(&g->ni,4,1,F);fwrite(g->i,4,g->ni,F);}}
// 道の点（2m ごと）の、左右の歩けるはしまでの長さと、天井までの高さ
static void wayOut(FILE*F){for(int l=0;l<NLN;l++)for(int i=LN[l].a;i<=LN[l].b;i+=4){smp q=FS[i];float o[3];for(int s=0;s<2;s++){float t=0;for(;t<60;t+=.5f){float x=q.x+(s?1:-1)*q.tz*t,z=q.z-(s?1:-1)*q.tx*t;int a=(x-wx0)*2,b=(z-wz0)*2;if(a<0||b<0||a>=ww||b>=wh||WG[(size_t)b*ww+a]<=0)break;}o[s]=t;}float t=80;int h=bvhHit(&BV,V(q.x,floH(q.x,q.z)+2.5f,q.z),V(0,1,0),&t,0,0,0);o[2]=t+2.5f;(void)h;fwrite(o,4,3,F);}}
static void fallLit(void){for(int f=0;f<NFALL;f++){float*t=FALL[f];v3 L=E0;for(int k=0;k<5;k++){v3 o=V(t[0]+sinf(t[5])*(1.2f+t[6]*k/4),mixf(t[2]-1,t[3]+1.5f,k/4.f),t[1]+cosf(t[5])*(1.2f+t[6]*k/4));for(int j=0;j<NL;j++){v3 d=sub(LT[j].p,o);float d2=dot(d,d),l=sqrtf(d2),e=LT[j].I/(d2+LT[j].r*LT[j].r*.6f+.2f),T=l-LT[j].r;if(e<.01f)continue;if(T>.1f&&bvhHit(&BV,o,mul(d,1/l),&T,0,0,1)>=0)continue;L=mad(L,LT[j].c,e*.2f);}}t[7]=fminf(L.x,2);t[8]=fminf(L.y,2);t[9]=fminf(L.z,2);}}
// しずくの落ちる所：石の先から、下の床か水面まで。道の近くだけを、ばらばらに 170 か所まで（同じ所に集まらないように、1.3m は離す）
static void dripOut(FILE*F){static float O[170][4];int n=0;rng R={777};for(int i=NDP-1;i>0;i--){int j=rnu(&R)%(i+1);float t[4];memcpy(t,DRP[i],16);memcpy(DRP[i],DRP[j],16);memcpy(DRP[j],t,16);}
  for(int i=0;i<NDP&&n<170;i++){float*d=DRP[i],t=60;nea e=nearP(d[0],d[2]);if(fabsf(e.o)>15)continue;int ok=1;for(int k=0;k<n&&ok;k++)ok=hypotf(O[k][0]-d[0],O[k][2]-d[2])>1.3f;if(!ok||!bvhHit(&BV,V(d[0],d[1]-.06f,d[2]),V(0,-1,0),&t,0,0,0)||t<2.5f)continue;d[3]=d[1]-.06f-t;
    for(int q=N0;q<W.ni/3;q++){if((W.m[q]&7)!=6)continue;v3 a=W.v[W.i[q*3]].p,b=W.v[W.i[q*3+1]].p,c=W.v[W.i[q*3+2]].p;float u=(b.x-a.x)*(d[2]-a.z)-(b.z-a.z)*(d[0]-a.x),v=(c.x-b.x)*(d[2]-b.z)-(c.z-b.z)*(d[0]-b.x),w=(a.x-c.x)*(d[2]-c.z)-(a.z-c.z)*(d[0]-c.x);if((u>0)==(v>0)&&(v>0)==(w>0)){float s=u+v+w,y=(a.y*v+b.y*w+c.y*u)/s;if(y<d[1]&&y>d[3])d[3]=y;}}
    memcpy(O[n++],d,16);}
  fwrite(&n,4,1,F);fwrite(O,16,n,F);fprintf(stderr,"しずく %d（石の先 %d）\n",n,NDP);}
static void dump(const char*f){fallLit();{int k=0;for(int i=0;i<NL;i++)if(!LT[i].fl)LT[k++]=LT[i];NL=k;}FILE*F=fopen(f,"wb");int n=W.nv,m=W.ni/3,h[8]={0x43415632,n,m,NF,NL,N0,NEG,NSUN};fwrite(h,4,8,F);float*b=malloc(sizeof(float)*19*n);
  for(int i=0;i<n;i++){const vtx*q=W.v+i;float*o=b+i*19;v3 L=add(LD[i],LI[i]),D=mul(DD[i],1/fmaxf(DW[i],1e-5f));if(q->a==3)D=V(fminf(1,q->sw/SWM),0,0);nea e=nearP(q->p.x,q->p.z);float t[19]={q->p.x,q->p.y,q->p.z,q->n.x,q->n.y,q->n.z,q->c.x,q->c.y,q->c.z,q->k[0],q->k[1],q->k[2],q->k[3],L.x,L.y,L.z,D.x,D.y,D.z};memcpy(o,t,sizeof t);}
  fwrite(b,4,19*(size_t)n,F);float*s=malloc(4*n);
  #pragma omp parallel for
  for(int i=0;i<n;i++)s[i]=nearP(W.v[i].p.x,W.v[i].p.z).u;
  fwrite(s,4,n,F);fwrite(W.i,4,m*3,F);fwrite(W.m,1,m,F);while(ftell(F)&3)fputc(0,F);
  for(int i=0;i<NF;i++){const smp*q=FS+i;float t[8]={q->x,q->y,q->z,q->s,q->tx,q->tz,q->u,q->l};fwrite(t,4,8,F);}fwrite(&NLN,4,1,F);for(int l=0;l<NLN;l++){const lan*q=LN+l;float t[10]={q->a,q->b,q->u0,q->L,q->s0,q->s1,q->j0,q->j1,CH0[l],CH0[l+1]};fwrite(t,4,10,F);}for(int i=0;i<NL;i++){float t[8]={LT[i].p.x,LT[i].p.y,LT[i].p.z,LT[i].c.x,LT[i].c.y,LT[i].c.z,LT[i].I,LT[i].r};fwrite(t,4,8,F);}
  fwrite(CPS,4,64,F);
  // 床の高さ（.5m ごと）
  fwrite(&NFALL,4,1,F);fwrite(FALL,4,10*NFALL,F);fwrite(SUN,sizeof(sunT),NSUN,F);
  int g[2]={hx,hz};float g0[2]={hx0,hz0};fwrite(g,4,2,F);fwrite(g0,4,2,F);fwrite(HV,4,(size_t)hx*hz,F);
  int g2[2]={ww,wh};float g3[2]={wx0,wz0};fwrite(g2,4,2,F);fwrite(g3,4,2,F);fwrite(WG,1,(size_t)ww*wh,F);while(ftell(F)&3)fputc(0,F);fwrite(WE,1,(size_t)ww*wh,F);while(ftell(F)&3)fputc(0,F);{int g6[2]={dw,dh};fwrite(g6,4,2,F);fwrite(DM,1,(size_t)dw*dh,F);while(ftell(F)&3)fputc(0,F);}
  int g4[4]={gbx,gby,gbz,gbn};float g5[4]={gx0,gy0b,gz0,GV};fwrite(g4,4,4,F);fwrite(g5,4,4,F);fwrite(BI,2,gbx*gby*gbz,F);while(ftell(F)&3)fputc(0,F);fwrite(BT,1,(size_t)729*gbn,F);while(ftell(F)&3)fputc(0,F);eggOut(F);wayOut(F);fwrite(&NWM,4,1,F);fwrite(WM,4,4*NWM,F);fwrite(&VNC,4,1,F);for(int c=0;c<VNC;c++)fwrite(VIS[c],1,VNC,F);while(ftell(F)&3)fputc(0,F);{int g7[2]={vgw,vgh};float g8[3]={vgx,vgz,VGS};fwrite(g7,4,2,F);fwrite(g8,4,3,F);fwrite(VGO,1,vgw*vgh,F);while(ftell(F)&3)fputc(0,F);fwrite(VGB,1,(size_t)vgw*vgh*VNC,F);while(ftell(F)&3)fputc(0,F);}dripOut(F);fclose(F);free(b);free(s);}
static void sideMap(const char*f){int w=(int)PL,h=300,y0=-180;unsigned char*B=calloc(w*h,1);
  #pragma omp parallel for schedule(dynamic,4)
  for(int i=0;i<w;i++)for(int o=-90;o<=90;o+=3){v3 q=off(i+.5f,o,0);nea n=nearP(q.x,q.z);if(fabsf(n.u-i)>9)continue;for(int j=0;j<h;j++){float d=fieldN(V(q.x,y0+j,q.z),&n);if(d>0&&B[j*w+i]<250)B[j*w+i]+=4;}}
  FILE*F=fopen(f,"wb");fprintf(F,"P5\n%d %d\n255\n",w,h);fwrite(B,1,w*h,F);fclose(F);for(int i=0;i<w;i+=10)printf("%.1f ",atS(i).y);printf("\n");for(int i=0;i<40&&(i==0||CPS[i]>0);i++)printf("%.0f ",CPS[i]);printf("\n");}
int main(int c,char**a){int st=atoi(a[1]);VX=atof(a[2]);double t0=omp_get_wtime();
  #define T_(s) fprintf(stderr,"%-10s %.2fs  点 %d 三角 %d\n",s,omp_get_wtime()-t0,W.nv,W.ni/3)
  if(st==13)init13();else if(st==14)init14();else init15();fprintf(stderr,"道 %.0fm",PL);for(int l=1;l<NLN;l++)fprintf(stderr," + %.0f（%.0f→%.0f、%d→%d）",LN[l].L,LN[l].s0,LN[l].s1,LN[l].j0,LN[l].j1);fprintf(stderr,"\n");
  mesh();if(getenv("MAP")){sideMap(getenv("MAP"));return 0;}T_("形");paint();T_("色");bvhMake(&BV,&W);T_("索引");int n0=N0=W.ni/3;static bvh B0;if(getenv("FULL"))bvhMake(&B0,&W);DEC();{int bad=0;for(int i=0;i<W.nv;i++){for(int j=0;j<6;j++){uint32_t u;memcpy(&u,(float*)&W.v[i].p+j,4);if((u>>23&255)==255){if(bad++<5)fprintf(stderr,"こわれた点 %d の %d\n",i,j);((float*)&W.v[i].p)[j]=j==4;}}}if(bad)fprintf(stderr,"こわれた値 %d\n",bad);}fprintf(stderr,"置いた物 三角 %d  明かり %d\n",W.ni/3-n0,NL);bvhMake(&BV,&W);if(WAT)WAT();T_("飾り");
  int R=getenv("RAYS")?atoi(getenv("RAYS")):48,BN=getenv("BN")?atoi(getenv("BN")):3;if(getenv("SHQ"))SHQ=atoi(getenv("SHQ"));
  if(getenv("EXP"))EXP=atof(getenv("EXP"));int w=getenv("PW")?atoi(getenv("PW")):640,h=getenv("PH")?atoi(getenv("PH")):360;
  // 下見：名前:s,左右,高さ,見る先の s,左右,高さ[,画角]（CI=1 なら、s は道の点の番号。1000 × 分かれ道の番号 + 長さ、で分かれ道の中）　　FULL=1 なら、写っていない所も細かく計算する（書き出すとき）
  if(!getenv("FULL"))SEE=calloc(W.nv,1);
  for(int k=0;k<2;k++){if(k&&!getenv("NOL")){litC(BN,R);T_("明かり");}for(int i=4;i<c;i++){char n[64];float v[7]={0,0,2.2f,0,0,3,75};if(sscanf(a[i],"%63[^:]:%f,%f,%f,%f,%f,%f,%f",n,v,v+1,v+2,v+3,v+4,v+5,v+6)<4)continue;for(int e=0;e<4;e+=3){if(v[e]>=1000){int l=v[e]/1000;v[e]=LN[l].u0+fmodf(v[e],1000);}else if(getenv("CI"))v[e]=sC(v[e]);}v3 e=off(v[0],v[1],0),t=off(v[3],v[4],0);e.y=gy(e.x,e.z)+v[2];t.y=gy(t.x,t.z)+v[5];if(!k){if(SEE)see(e,t,v[6],w,h);continue;}char f[200];snprintf(f,200,"%s_%s.ppm",a[3],n);view(f,e,t,v[6],w,h);}}
  T_("下見");if(getenv("FULL")){walkMap(&B0);if(getenv("WHY"))return 0;decoMap(n0,W.ni/3);distMap();T_("当たり");chunks();visMap();seeMap();T_("見える所");dump(a[3]);T_("書き出し");}return 0;}
