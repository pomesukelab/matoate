// 地下ステージの焼き付け：計算の部品（ベクトル、ノイズ、道すじ、形をためる入れ物、光線と三角形の当たり）
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <math.h>
#include <omp.h>
typedef struct{float x,y,z;}v3;
typedef struct{float x,y;}v2;
static inline v3 V(float x,float y,float z){v3 a={x,y,z};return a;}
static inline v3 add(v3 a,v3 b){return V(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline v3 sub(v3 a,v3 b){return V(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline v3 mul(v3 a,float k){return V(a.x*k,a.y*k,a.z*k);}
static inline v3 mad(v3 a,v3 b,float k){return V(a.x+b.x*k,a.y+b.y*k,a.z+b.z*k);}
static inline v3 had(v3 a,v3 b){return V(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dot(v3 a,v3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline v3 crs(v3 a,v3 b){return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline float len(v3 a){return sqrtf(dot(a,a));}
static inline v3 nrm(v3 a){float l=len(a);return l>1e-12f?mul(a,1/l):V(0,1,0);}
static inline float lum(v3 c){return c.x*.3f+c.y*.55f+c.z*.15f;}
static inline float clampf(float v,float a,float b){return v<a?a:v>b?b:v;}
static inline float mixf(float a,float b,float t){return a+(b-a)*t;}
static inline v3 mix3(v3 a,v3 b,float t){return V(mixf(a.x,b.x,t),mixf(a.y,b.y,t),mixf(a.z,b.z,t));}
static inline float ss(float a,float b,float v){v=clampf((v-a)/(b-a),0,1);return v*v*(3-2*v);}
static inline float smin(float a,float b,float k){float h=clampf(.5f+.5f*(b-a)/k,0,1);return mixf(b,a,h)-k*h*(1-h);}
static inline float smax(float a,float b,float k){return -smin(-a,-b,k);}
#define PI 3.14159265f
// ---- 乱数（作るたびに同じ）
typedef struct{uint32_t s;}rng;
static inline uint32_t rnu(rng*r){uint32_t z=(r->s+=0x9e3779b9u);z=(z^(z>>16))*0x21f0aaadu;z=(z^(z>>15))*0x735a2d97u;return z^(z>>15);}
static inline float rnf(rng*r){return (rnu(r)>>8)*(1.f/16777216.f);}
static inline float rnr(rng*r,float a,float b){return a+(b-a)*rnf(r);}
// ---- ノイズ
static inline uint32_t hsh(int x,int y,int z){uint32_t h=(uint32_t)x*73856093u^(uint32_t)y*19349663u^(uint32_t)z*83492791u;h^=h>>13;h*=0x5bd1e995u;h^=h>>15;h*=0x2c1b3c6du;return h^(h>>12);}
static inline float grd(uint32_t h,float x,float y,float z){static const float G[16][3]={{1,1,0},{-1,1,0},{1,-1,0},{-1,-1,0},{1,0,1},{-1,0,1},{1,0,-1},{-1,0,-1},{0,1,1},{0,-1,1},{0,1,-1},{0,-1,-1},{1,1,0},{-1,1,0},{0,-1,1},{0,-1,-1}};const float*g=G[h&15];return g[0]*x+g[1]*y+g[2]*z;}
static float gn(float x,float y,float z){int X=(int)floorf(x),Y=(int)floorf(y),Z=(int)floorf(z);x-=X;y-=Y;z-=Z;float u=x*x*x*(x*(x*6-15)+10),v=y*y*y*(y*(y*6-15)+10),w=z*z*z*(z*(z*6-15)+10);
  #define G_(i,j,k) grd(hsh(X+i,Y+j,Z+k),x-i,y-j,z-k)
  float a=mixf(mixf(G_(0,0,0),G_(1,0,0),u),mixf(G_(0,1,0),G_(1,1,0),u),v),b=mixf(mixf(G_(0,0,1),G_(1,0,1),u),mixf(G_(0,1,1),G_(1,1,1),u),v);return mixf(a,b,w);} // -1〜1
static float fbm(float x,float y,float z,int o){float s=0,a=.5f,t=0;for(int i=0;i<o;i++){s+=gn(x,y,z)*a;t+=a;a*=.5f;x=x*2.03f+13.1f;y=y*2.03f+7.7f;z=z*2.03f+3.3f;}return s/t;}
// いちばん近い点までの距離（F1）と、その次（F2）。id は近い点の番号
static void wor(float x,float y,float z,float*f1,float*f2,uint32_t*id){int X=(int)floorf(x),Y=(int)floorf(y),Z=(int)floorf(z);float a=9,b=9;uint32_t q=0;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){uint32_t h=hsh(X+i,Y+j,Z+k);float dx=X+i+(h&1023)/1023.f-x,dy=Y+j+((h>>10)&1023)/1023.f-y,dz=Z+k+((h>>20)&1023)/1023.f-z,d=dx*dx+dy*dy+dz*dz;if(d<a){b=a;a=d;q=h;}else if(d<b)b=d;}*f1=sqrtf(a);*f2=sqrtf(b);if(id)*id=q;}
// ---- 道すじ：点を通るなめらかな線を .5m ごとに。道は何本でもよい（0 番がもとの道、1 番からが分かれ道）
typedef struct{float x,z,y;}cpt;
typedef struct{float s,w,h,c,m;}sta; // 道の断面：場所（もとの道は s、分かれ道は 0〜1）、幅の半分、天井の高さ、いちばん広い所の高さの割合、角ばり
static sta stAt(const sta*T,int n,float s){if(s<=T[0].s)return T[0];if(s>=T[n-1].s)return T[n-1];int i=0;while(T[i+1].s<s)i++;float t=(s-T[i].s)/(T[i+1].s-T[i].s);t=t*t*(3-2*t);sta r={s,mixf(T[i].w,T[i+1].w,t),mixf(T[i].h,T[i+1].h,t),mixf(T[i].c,T[i+1].c,t),mixf(T[i].m,T[i+1].m,t)};return r;}
// u：全部の道を通した場所の番号（もとの道では、始まりからの長さ。分かれ道は、その先の番号）。s：進みぐあい（分かれ道では、分かれ目の s から、合流する所の s までを割りふる）。l：道の番号
typedef struct{float x,y,z,s,tx,tz,u;int l;}smp;
typedef struct{int a,b;float u0,L,s0,s1,c0,c1,f0,f1;int j0,j1,nt;sta T[64];}lan; // a〜b は FS の番号。j0・j1 は、始まりと終わりがつながる道、c0・c1 はその場所の番号（u）。f0・f1 は、はしが広間の中にあって道からはなれているときの、見た目を混ぜる長さのゆとり
#define LNM 12
#define UG 100.f // 道と道の番号のすき間
static smp FS[20000];static int NF,NF0;static float PL;static lan LN[LNM];static int NLN;
static int laneMake(const cpt*C,int n){static v3 T[200000];int m=0;for(int i=0;i<n-1;i++){v3 p1=V(C[i].x,C[i].y,C[i].z),p2=V(C[i+1].x,C[i+1].y,C[i+1].z),p0=i?V(C[i-1].x,C[i-1].y,C[i-1].z):sub(mul(p1,2),p2),p3=i<n-2?V(C[i+2].x,C[i+2].y,C[i+2].z):sub(mul(p2,2),p1);
    float t0=0,t1=t0+sqrtf(len(sub(p1,p0))),t2=t1+sqrtf(len(sub(p2,p1))),t3=t2+sqrtf(len(sub(p3,p2)));
    for(int k=0;k<400;k++){float t=t1+(t2-t1)*k/400;v3 A1=mix3(p0,p1,(t-t0)/(t1-t0)),A2=mix3(p1,p2,(t-t1)/(t2-t1)),A3=mix3(p2,p3,(t-t2)/(t3-t2)),B1=mix3(A1,A2,(t-t0)/(t2-t0)),B2=mix3(A2,A3,(t-t1)/(t3-t1));T[m++]=mix3(B1,B2,(t-t1)/(t2-t1));}}
  T[m++]=V(C[n-1].x,C[n-1].y,C[n-1].z);float L=0;static float D[200000];D[0]=0;for(int i=1;i<m;i++)D[i]=L+=hypotf(T[i].x-T[i-1].x,T[i].z-T[i-1].z);
  int l=NLN++,N=(int)(L/.5f)+1,a=NF,j=0;lan*q=LN+l;smp*F=FS+a;q->a=a;q->b=a+N-1;q->L=L;q->u0=l?LN[l-1].u0+LN[l-1].L+UG:0;q->s0=0;q->s1=L;q->j0=q->j1=0;q->f0=q->f1=0;NF+=N;if(!l){PL=L;NF0=N;}
  for(int i=0;i<N;i++){float s=L*i/(N-1);while(j<m-2&&D[j+1]<s)j++;float t=clampf((s-D[j])/fmaxf(D[j+1]-D[j],1e-6f),0,1);v3 p=mix3(T[j],T[j+1],t);F[i]=(smp){p.x,p.y,p.z,s,0,0,q->u0+s,l};}
  for(int i=0;i<N;i++){int a=i>3?i-4:0,b=i<N-4?i+4:N-1;float x=F[b].x-F[a].x,z=F[b].z-F[a].z,l=hypotf(x,z);F[i].tx=x/l;F[i].tz=z/l;}return l;}
// 4m のます目ごとに、いちばん近いかもしれない道の区切り（8 点ずつ）を、道ごとに並べておく。いちばん近い道より LFAR 以上遠い道は入れない
#define GCS 4.f
#define LFAR 26.f
#define YMIX 60.f // 道が 2 本以上近い所で、高さと見た目を混ぜる強さ（大きいほど、ゆっくり移りかわる）
static int *GO,*GB;static int gcw,gch;static float gcx,gcz;
static void laneGrid(void){float xa=1e9,xb=-1e9,za=1e9,zb=-1e9;for(int i=0;i<NF;i++){xa=fminf(xa,FS[i].x);xb=fmaxf(xb,FS[i].x);za=fminf(za,FS[i].z);zb=fmaxf(zb,FS[i].z);}gcx=xa-130;gcz=za-130;gcw=(int)((xb-xa+260)/GCS)+1;gch=(int)((zb-za+260)/GCS)+1;
  int nb=0;for(int l=0;l<NLN;l++)nb+=(LN[l].b-LN[l].a)/8+1;float*C=malloc(12*nb);int*B0=malloc(4*(NLN+1));nb=0;for(int l=0;l<NLN;l++){B0[l]=nb;for(int a=LN[l].a;a<=LN[l].b;a+=8){int e=a+8>LN[l].b?LN[l].b:a+8;float x=(FS[a].x+FS[e].x)/2,z=(FS[a].z+FS[e].z)/2,r=0;for(int i=a;i<=e;i++)r=fmaxf(r,hypotf(FS[i].x-x,FS[i].z-z));C[nb*3]=x;C[nb*3+1]=z;C[nb*3+2]=r;nb++;}}B0[NLN]=nb;
  GO=malloc(4*(gcw*gch+1));int cap=1<<20,n=0;GB=malloc(4*cap);float*D=malloc(4*nb);const float cr=GCS*.70711f;for(int c=0;c<gcw*gch;c++){GO[c]=n;float x=gcx+(c%gcw+.5f)*GCS,z=gcz+(c/gcw+.5f)*GCS,up[LNM],lo[LNM],mu=1e9f;
    for(int l=0;l<NLN;l++){up[l]=lo[l]=1e9f;for(int k=B0[l];k<B0[l+1];k++){float d=D[k]=hypotf(C[k*3]-x,C[k*3+1]-z),r=cr+C[k*3+2];up[l]=fminf(up[l],d+r);lo[l]=fminf(lo[l],d-r);}mu=fminf(mu,up[l]);}
    for(int l=0;l<NLN;l++){if(lo[l]>mu+LFAR)continue;for(int k=B0[l];k<B0[l+1];k++)if(D[k]-cr-C[k*3+2]<=up[l]){if(n==cap)GB=realloc(GB,4*(cap*=2));GB[n++]=l<<16|(k-B0[l]);}}}
  GO[gcw*gch]=n;free(C);free(B0);free(D);}
// いちばん近い道の点。o は左右（左が正）、al は、はしより先へ出た長さ。q は、近くを通る、ほかの道
// lw[l]：この場所の見た目に、道 l の物をどれだけ使うか（足すと 1）。近い道を混ぜ、分かれ道のはしの近くは、つながる道の物を使う。wm = lw[0]（もとの道の分）、sm は、そのとき、もとの道のどこ（s）の見た目を使うか
typedef struct{int l,k;float d2;}nl1;
typedef struct{float s,u,o,al,y,x,z,tx,tz;int i,l;float sm,wm,lw[LNM];int nq;struct{int l;float u,o,al,y;}q[3];}nea;
static int nearL(float x,float z,nl1*R){int i=clampf((x-gcx)/GCS,0,gcw-1),j=clampf((z-gcz)/GCS,0,gch-1),c=j*gcw+i,n=0;for(int e=GO[c];e<GO[c+1];){int l=GB[e]>>16,k=0;float b=1e18f;for(;e<GO[c+1]&&GB[e]>>16==l;e++){int a=LN[l].a+(GB[e]&65535)*8,z1=a+7<LN[l].b?a+7:LN[l].b;for(int i=a;i<=z1;i++){float dx=FS[i].x-x,dz=FS[i].z-z,d=dx*dx+dz*dz;if(d<b){b=d;k=i;}}}
    int p=n++;for(;p>0&&R[p-1].d2>b+1e-3f;p--)R[p]=R[p-1];R[p]=(nl1){l,k,b};}return n;}
static void nearO(float x,float z,const nl1*r,float*u,float*o,float*al){const smp*p=FS+r->k;const lan*q=LN+r->l;float dx=x-p->x,dz=z-p->z,t=dx*p->tx+dz*p->tz;*o=dz*p->tx-dx*p->tz;*al=r->k==q->a&&t<0||r->k==q->b&&t>0?t:0;*u=p->u+(*al?0:clampf(t,-.3f,.3f));if(!*al)*o=(*o<0?-1:1)*sqrtf(r->d2);}
static float laneS(int l,float u){const lan*q=LN+l;return l?q->s0+(q->s1-q->s0)*clampf((u-q->u0)/q->L,0,1):u;}
static nea nearP(float x,float z){nl1 R[LNM];int n=nearL(x,z,R);nea r;const smp*p=FS+R[0].k;r.i=R[0].k;r.l=R[0].l;nearO(x,z,R,&r.u,&r.o,&r.al);r.s=laneS(r.l,r.u);r.y=p->y;r.x=p->x;r.z=p->z;r.tx=p->tx;r.tz=p->tz;
  r.nq=n-1>3?3:n-1;for(int i=0;i<r.nq;i++){r.q[i].l=R[i+1].l;r.q[i].y=FS[R[i+1].k].y;nearO(x,z,R+i+1,&r.q[i].u,&r.q[i].o,&r.q[i].al);}
  memset(r.lw,0,sizeof r.lw);if(n==1&&!r.l){r.lw[0]=r.wm=1;r.sm=r.s;return r;}float t=0,sm=0;for(int i=0;i<=r.nq;i++){float w=i?expf(-(R[i].d2-R[0].d2)/YMIX):1,u=i?r.q[i-1].u:r.u;if(w<1e-4f)break;t+=w;if(!R[i].l){r.lw[0]+=w;sm+=w*u;continue;}
    const lan*q=LN+R[i].l;float a=u-q->u0,e0=1-ss(8+q->f0,22+q->f0,a),e1=1-ss(8+q->f1,22+q->f1,q->L-a),k=e0+e1;if(k>1){e0/=k;e1/=k;}r.lw[R[i].l]+=w*(1-e0-e1);r.lw[q->j0]+=w*e0;r.lw[q->j1]+=w*e1;if(!q->j0)sm+=w*e0*q->s0;if(!q->j1)sm+=w*e1*q->s1;}
  for(int l=0;l<NLN;l++)r.lw[l]/=t;r.wm=r.lw[0];r.sm=r.wm>1e-4f?sm/t/r.wm:r.s;return r;}
static float laneD(const nea*n,int l){if(n->l==l)return hypotf(n->o,n->al);for(int i=0;i<n->nq;i++)if(n->q[i].l==l)return hypotf(n->q[i].o,n->q[i].al);return 1e9f;} // 道 l のまん中からの長さ（近くに無ければ 1e9）
static int laneQ(const nea*n,int l,float*u,float*o,float*y){if(n->l==l){*u=n->u;*o=n->o;*y=n->y;return 1;}for(int i=0;i<n->nq;i++)if(n->q[i].l==l){*u=n->q[i].u;*o=n->q[i].o;*y=n->q[i].y;return 1;}return 0;} // 道 l の中での場所：u 番号、o 左右、y 道の高さ
static int laneU(float u){int l=0;while(l<NLN-1&&u>LN[l+1].u0-UG/2)l++;return l;}
static smp atS(float u){const lan*q=LN+laneU(u);return FS[q->a+(int)clampf((u-q->u0)/q->L*(q->b-q->a),0,q->b-q->a)];}
static float bu(int l,float t){return LN[l].u0+LN[l].L*t;} // 分かれ道 l の、割合 t（0〜1）の所の番号
static v3 off(float s,float o,float y){smp p=atS(s);return V(p.x-p.tz*o,p.y+y,p.z+p.tx*o);}
// ---- 形をためる入れ物。C 色、K（巣・ぬれ・石灰・熱）、E 光る強さ、k 材質（0 岩 1 床 2 光る物 3 糸の膜 4 鉄）
typedef struct{v3 p,n,c,e;float k[4];float a,sw;}vtx; // sw はゆれ幅（m。材質 3 だけ。材質 4 は k[3]）
typedef struct{vtx*v;int nv,cv;int*i;unsigned char*m;int ni,ci;}msh; // m は三角形ごとの材質
static int mv(msh*M,v3 p,v3 n,v3 c,v3 e,float k0,float k1,float k2,float k3){if(M->nv==M->cv){M->cv=M->cv?M->cv*2:4096;M->v=realloc(M->v,M->cv*sizeof(vtx));}vtx*q=M->v+M->nv;q->p=p;q->n=n;q->c=c;q->e=e;q->k[0]=k0;q->k[1]=k1;q->k[2]=k2;q->k[3]=k3;q->a=1;q->sw=0;return M->nv++;}
#define SWM .4f // ゆれ幅のいちばん大きい値（part_cw.js の cwSw も同じ値）
static int NOHIT; // 64 のあいだに足した三角形には、体も弾も当てない（糸、つる、綱）
static void mt(msh*M,int a,int b,int c,int m){m|=NOHIT;if(M->ni+3>M->ci){M->ci=M->ci?M->ci*2:12288;M->i=realloc(M->i,M->ci*sizeof(int));M->m=realloc(M->m,M->ci/3+1);}M->m[M->ni/3]=m;M->i[M->ni++]=a;M->i[M->ni++]=b;M->i[M->ni++]=c;}
// ---- 光線と三角形
typedef struct{v3 a,e1,e2;}tri;
typedef struct{float b[6];int l,n;}nod; // n>0 なら葉
typedef struct{tri*t;int*id;int nt;nod*n;int nn;}bvh;
static v3*_C;
static void bbx(const bvh*B,int a,int e,float*b){b[0]=b[1]=b[2]=1e9;b[3]=b[4]=b[5]=-1e9;for(int i=a;i<e;i++){const tri*t=B->t+B->id[i];v3 q[3]={t->a,add(t->a,t->e1),add(t->a,t->e2)};for(int k=0;k<3;k++){b[0]=fminf(b[0],q[k].x);b[1]=fminf(b[1],q[k].y);b[2]=fminf(b[2],q[k].z);b[3]=fmaxf(b[3],q[k].x);b[4]=fmaxf(b[4],q[k].y);b[5]=fmaxf(b[5],q[k].z);}}}
static float are(const float*b){float x=b[3]-b[0],y=b[4]-b[1],z=b[5]-b[2];return x<0?0:x*y+y*z+z*x;}
static void bld(bvh*B,int k,int a,int e){nod*N=B->n+k;bbx(B,a,e,N->b);if(e-a<=4){N->l=a;N->n=e-a;return;}
  float cb[6]={1e9,1e9,1e9,-1e9,-1e9,-1e9};for(int i=a;i<e;i++){v3 c=_C[B->id[i]];cb[0]=fminf(cb[0],c.x);cb[1]=fminf(cb[1],c.y);cb[2]=fminf(cb[2],c.z);cb[3]=fmaxf(cb[3],c.x);cb[4]=fmaxf(cb[4],c.y);cb[5]=fmaxf(cb[5],c.z);}
  int ba=-1,bs=0;float bc=1e30f;enum{NB=16};for(int ax=0;ax<3;ax++){float lo=cb[ax],hi=cb[ax+3];if(hi-lo<1e-5f)continue;float bb[NB][6];int cn[NB]={0};for(int j=0;j<NB;j++){bb[j][0]=bb[j][1]=bb[j][2]=1e9;bb[j][3]=bb[j][4]=bb[j][5]=-1e9;}
    float kk=NB*.9999f/(hi-lo);for(int i=a;i<e;i++){int id=B->id[i];float c=((float*)&_C[id])[ax];int j=(int)((c-lo)*kk);cn[j]++;const tri*t=B->t+id;v3 q[3]={t->a,add(t->a,t->e1),add(t->a,t->e2)};for(int s=0;s<3;s++){float*b=bb[j];b[0]=fminf(b[0],q[s].x);b[1]=fminf(b[1],q[s].y);b[2]=fminf(b[2],q[s].z);b[3]=fmaxf(b[3],q[s].x);b[4]=fmaxf(b[4],q[s].y);b[5]=fmaxf(b[5],q[s].z);}}
    float L[6]={1e9,1e9,1e9,-1e9,-1e9,-1e9},la[NB];int lc[NB],c=0;for(int j=0;j<NB-1;j++){for(int s=0;s<3;s++){L[s]=fminf(L[s],bb[j][s]);L[s+3]=fmaxf(L[s+3],bb[j][s+3]);}c+=cn[j];la[j]=are(L);lc[j]=c;}
    float R[6]={1e9,1e9,1e9,-1e9,-1e9,-1e9};c=0;for(int j=NB-1;j>0;j--){for(int s=0;s<3;s++){R[s]=fminf(R[s],bb[j][s]);R[s+3]=fmaxf(R[s+3],bb[j][s+3]);}c+=cn[j];if(!c||!lc[j-1])continue;float w=la[j-1]*lc[j-1]+are(R)*c;if(w<bc){bc=w;ba=ax;bs=j;}}}
  int m;if(ba<0)m=(a+e)/2;else{float lo=cb[ba],kk=NB*.9999f/(cb[ba+3]-lo);int i=a,j=e-1;while(i<=j){if((int)((((float*)&_C[B->id[i]])[ba]-lo)*kk)<bs)i++;else{int t=B->id[i];B->id[i]=B->id[j];B->id[j]=t;j--;}}m=i;if(m==a||m==e)m=(a+e)/2;}
  int l;
  #pragma omp atomic capture
  {l=B->nn;B->nn+=2;}
  N->l=l;N->n=0;
  if(e-a>8000){
  #pragma omp task shared(B)
  bld(B,l,a,m);
  bld(B,l+1,m,e);}
  else{bld(B,l,a,m);bld(B,l+1,m,e);}}
static void bvhMake(bvh*B,const msh*M){int n=M->ni/3;B->nt=n;B->t=realloc(B->t,sizeof(tri)*n);B->id=realloc(B->id,sizeof(int)*n);B->n=realloc(B->n,sizeof(nod)*(2*n+2));_C=malloc(sizeof(v3)*n);
  for(int i=0;i<n;i++){v3 a=M->v[M->i[i*3]].p,b=M->v[M->i[i*3+1]].p,c=M->v[M->i[i*3+2]].p;B->t[i]=(tri){a,sub(b,a),sub(c,a)};B->id[i]=i;_C[i]=mul(add(add(a,b),c),1/3.f);}
  B->nn=1;
  #pragma omp parallel
  #pragma omp single
  bld(B,0,0,n);
  free(_C);tri*T=malloc(sizeof(tri)*n);for(int i=0;i<n;i++)T[i]=B->t[B->id[i]];free(B->t);B->t=T;}
// いちばん近い当たり。t は届く長さ（入れて、縮めて返す）。当たった三角形の番号か -1
static int bvhHit(const bvh*B,v3 o,v3 d,float*T,float*U,float*W,int any){int st[64],sp=0,k=0,hit=-1;float t=*T;v3 iv=V(1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z));
  #define BX(N) ({const float*b=(N)->b;float x0=(b[0]-o.x)*iv.x,x1=(b[3]-o.x)*iv.x,y0=(b[1]-o.y)*iv.y,y1=(b[4]-o.y)*iv.y,z0=(b[2]-o.z)*iv.z,z1=(b[5]-o.z)*iv.z;float a=fmaxf(fmaxf(fminf(x0,x1),fminf(y0,y1)),fmaxf(fminf(z0,z1),0)),e=fminf(fminf(fmaxf(x0,x1),fmaxf(y0,y1)),fminf(fmaxf(z0,z1),t));a<=e?a:1e30f;})
  for(;;){const nod*N=B->n+k;if(N->n>0){for(int i=N->l;i<N->l+N->n;i++){const tri*q=B->t+i;v3 p=crs(d,q->e2);float D=dot(q->e1,p);if(fabsf(D)<1e-12f)continue;float f=1/D;v3 s=sub(o,q->a);float u=dot(s,p)*f;if(u<0||u>1)continue;v3 r=crs(s,q->e1);float v=dot(d,r)*f;if(v<0||u+v>1)continue;float h=dot(q->e2,r)*f;if(h>1e-4f&&h<t){t=h;hit=B->id[i];if(U)*U=u;if(W)*W=v;if(any){*T=t;return hit;}}}
      if(!sp)break;k=st[--sp];continue;}
    int l=N->l;float a=BX(B->n+l),b=BX(B->n+l+1);if(a>1e29f&&b>1e29f){if(!sp)break;k=st[--sp];}else if(a>1e29f)k=l+1;else if(b>1e29f)k=l;else if(a<b){st[sp++]=l+1;k=l;}else{st[sp++]=l;k=l+1;}}
  *T=t;return hit;}
static inline void basis(v3 n,v3*a,v3*b){float s=n.z>=0?1:-1,k=-1/(s+n.z),c=n.x*n.y*k;*a=V(1+s*n.x*n.x*k,s*c,-s*n.x);*b=V(c,s+n.y*n.y*k,-n.y);}
