// 地下ステージの焼き付け：置く物の形（岩、鍾乳石、水晶、きのこ、卵、糸、骨のような柱、鉄の支え、電線）
static v3 COL(float r,float g,float b){return V(r,g,b);}
static const v3 E0={0,0,0};
static void calcN(msh*M,int v0,int i0){for(int i=v0;i<M->nv;i++)M->v[i].n=V(0,0,0);for(int i=i0;i<M->ni;i+=3){int a=M->i[i],b=M->i[i+1],c=M->i[i+2];if(a<v0||b<v0||c<v0)continue;v3 n=crs(sub(M->v[b].p,M->v[a].p),sub(M->v[c].p,M->v[a].p));M->v[a].n=add(M->v[a].n,n);M->v[b].n=add(M->v[b].n,n);M->v[c].n=add(M->v[c].n,n);}for(int i=v0;i<M->nv;i++)M->v[i].n=nrm(M->v[i].n);}
typedef struct{float x,y,z,w;}qt;
static qt qax(v3 a,float w){float s=sinf(w/2);return (qt){a.x*s,a.y*s,a.z*s,cosf(w/2)};}
static qt qmu(qt a,qt b){return (qt){a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x,a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w,a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z};}
static v3 qro(qt q,v3 v){v3 u=V(q.x,q.y,q.z),t=mul(crs(u,v),2);return add(add(v,mul(t,q.w)),crs(u,t));}
static qt qto(v3 a,v3 b){v3 c=crs(a,b);float d=dot(a,b);if(d<-.9999f)return qax(fabsf(a.y)<.9f?nrm(crs(a,V(0,1,0))):V(1,0,0),PI);float s=sqrtf((1+d)*2);return (qt){c.x/s,c.y/s,c.z/s,s/2};}
// ---- 球を細かく割った形（もとになる形は使い回す）
typedef struct{int nv,ni;v3*v;int*i;}ico;static ico ICO[5];
static ico*icoG(int L){ico*G=ICO+L;if(G->nv)return G;static const float t=1.618034f;static const float b[12][3]={{-1,t,0},{1,t,0},{-1,-t,0},{1,-t,0},{0,-1,t},{0,1,t},{0,-1,-t},{0,1,-t},{t,0,-1},{t,0,1},{-t,0,-1},{-t,0,1}};static const int f[60]={0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1};
  int cap=20*(1<<(2*L))*3;G->v=malloc(sizeof(v3)*cap);G->i=malloc(sizeof(int)*cap);int*T=malloc(sizeof(int)*cap);G->nv=12;for(int i=0;i<12;i++)G->v[i]=nrm(V(b[i][0],b[i][1],b[i][2]));memcpy(G->i,f,sizeof f);G->ni=60;
  for(int l=0;l<L;l++){int n=G->ni,m=0;memcpy(T,G->i,n*sizeof(int));static uint64_t*K;static int*KV;int kc=1<<18;if(!K){K=malloc(8*kc);KV=malloc(4*kc);}memset(K,255,8*kc);
    for(int i=0;i<n;i+=3){int q[3];for(int e=0;e<3;e++){int a=T[i+e],c=T[i+(e+1)%3];if(a>c){int z=a;a=c;c=z;}uint64_t k=(uint64_t)a<<32|c;uint32_t h=(uint32_t)(k*0x9E3779B97F4A7C15ull>>46);while(K[h]!=~0ull&&K[h]!=k)h=(h+1)&(kc-1);if(K[h]!=k){K[h]=k;KV[h]=G->nv;G->v[G->nv++]=nrm(add(G->v[a],G->v[c]));}q[e]=KV[h];}
      int*O=G->i;O[m++]=T[i];O[m++]=q[0];O[m++]=q[2];O[m++]=q[0];O[m++]=T[i+1];O[m++]=q[1];O[m++]=q[2];O[m++]=q[1];O[m++]=T[i+2];O[m++]=q[0];O[m++]=q[1];O[m++]=q[2];}
    G->ni=m;}
  free(T);return G;}
// ---- 角ばった岩
static void rock(msh*M,v3 p,qt q,v3 s,int seed,int L,v3 c,const float*k){ico*G=icoG(L);rng r={seed*7919u+31};int v0=M->nv,i0=M->ni;float pl[14][4];int np=9+(int)(rnf(&r)*4);float o=rnf(&r)*60;for(int i=0;i<np;i++){float a=i*2.4f+rnf(&r),y=(rnf(&r)-.3f)*1.6f;pl[i][0]=cosf(a)*cosf(y);pl[i][1]=sinf(y);pl[i][2]=sinf(a)*cosf(y);pl[i][3]=.56f+rnf(&r)*.22f;}
  for(int i=0;i<G->nv;i++){v3 a=G->v[i];float f=1+.30f*fbm(a.x*1.1f+o,a.y*1.1f,a.z*1.1f+o,3);a=mul(a,f);for(int j=0;j<np;j++){float t=a.x*pl[j][0]+a.y*pl[j][1]+a.z*pl[j][2];if(t>pl[j][3]){float e=(t-pl[j][3])*.94f;a.x-=pl[j][0]*e;a.y-=pl[j][1]*e;a.z-=pl[j][2]*e;}}float d=.06f*fbm(a.x*3.3f+o,a.y*3.3f+5,a.z*3.3f,2);a=mul(a,1+d);if(a.y<-.42f)a.y=-.42f+(a.y+.42f)*.2f;
    v3 w=qro(q,V(a.x*s.x,a.y*s.y,a.z*s.z));mv(M,add(p,w),V(0,1,0),c,E0,k[0],k[1],k[2],k[3]);}
  for(int i=0;i<G->ni;i+=3)mt(M,v0+G->i[i],v0+G->i[i+1],v0+G->i[i+2],0);calcN(M,v0,i0);}
// ---- 線に沿った管。太さは点ごと。cap で両はしを閉じる。nz はでこぼこ
static void tube(msh*M,const v3*P,const float*R,int n,int m,float nz,float nf,v3 c,v3 e,const float*k,int mat,int cap){int v0=M->nv,i0=M->ni;v3 T0=nrm(sub(P[1],P[0])),X,Y;basis(T0,&X,&Y);
  for(int i=0;i<n;i++){v3 T=nrm(sub(P[i<n-1?i+1:i],P[i?i-1:0]));X=nrm(mad(X,T,-dot(X,T)));Y=crs(T,X);for(int j=0;j<m;j++){float a=j*2*PI/m;v3 d=add(mul(X,cosf(a)),mul(Y,sinf(a))),q=mad(P[i],d,R[i]);float g=nz?1+nz*fbm(q.x*nf,q.y*nf*.6f,q.z*nf,2):1;mv(M,mad(P[i],d,R[i]*g),d,c,e,k[0],k[1],k[2],k[3]);}}
  for(int i=0;i<n-1;i++)for(int j=0;j<m;j++){int a=v0+i*m+j,b=v0+i*m+(j+1)%m;mt(M,a,b,a+m,mat);mt(M,b,b+m,a+m,mat);}
  if(cap&1){int o=mv(M,P[0],V(0,1,0),c,e,k[0],k[1],k[2],k[3]);for(int j=0;j<m;j++)mt(M,o,v0+(j+1)%m,v0+j,mat);}if(cap&2){int o=mv(M,P[n-1],V(0,1,0),c,e,k[0],k[1],k[2],k[3]);int b=v0+(n-1)*m;for(int j=0;j<m;j++)mt(M,o,b+j,b+(j+1)%m,mat);}
  calcN(M,v0,i0);}
// ---- 鍾乳石（s=-1 で下がる）と石筍（s=1）。段とくびれ、少しの曲がり
static float DRP[4000][4];static int NDP; // しずくの落ちる所 [x, 上の y, z, 下の y（書き出すときに決める）]
static void spike(msh*M,v3 p,float h,float r,int s,v3 c,const float*k,rng*R){int m=h>5?13:h>2?10:h>1?7:5,n=r>.9f?12:r>.4f?9:r>.16f?7:5;v3 P[20];float Q[20];float w=(rnf(R)-.5f)*h*.12f,w2=(rnf(R)-.5f)*h*.12f,f=rnf(R)*9;for(int i=0;i<=m;i++){float t=fminf(1,(float)i/m),e=(s<0?powf(fmaxf(0,1-t),1.35f)*.95f+.035f:powf(fmaxf(0,1-t),.95f)*.90f+.10f*(t<.97f));float b=1+.17f*sinf(t*h*2.1f+f)+.09f*sinf(t*h*4.7f+f*2)+.55f*(1-ss(0,.12f,t));P[i]=V(p.x+w*t*t,p.y+s*h*t,p.z+w2*t*t);Q[i]=r*e*b;}
  tube(M,P,Q,m+1,n,.35f,.9f/(.25f+r),c,E0,k,0,2);if(s<0&&h>.8f&&NDP<4000){DRP[NDP][0]=P[m].x;DRP[NDP][1]=P[m].y-.03f;DRP[NDP++][2]=P[m].z;}}
// 床から天井までの柱
static void column(msh*M,v3 a,v3 b,float r,v3 c,const float*k,rng*R){int m=17;v3 P[20];float Q[20];float f=rnf(R)*9,h=len(sub(b,a)),w=(rnf(R)-.5f)*1.6f*r,w2=(rnf(R)-.5f)*1.6f*r;for(int i=0;i<=m;i++){float t=fminf(1,(float)i/m),u=fabsf(2*t-1);P[i]=mix3(a,b,t);P[i].x+=w*sinf(t*PI);P[i].z+=w2*sinf(t*PI);Q[i]=r*(.46f+.75f*powf(u,2.6f)+.10f*sinf(t*h*1.3f+f)+.06f*sinf(t*h*3.1f+f*2));}tube(M,P,Q,m+1,r>1.2f?16:11,.38f,.55f/(.3f+r*.5f),c,E0,k,0,0);}
// ---- 水晶：六角の柱。先はとがり、面ごとに明るさが違う。both で両はしがとがる
static void cryst(msh*M,v3 p,v3 d,float h,float r,v3 c,float em,rng*R,int both){qt q=qmu(qto(V(0,1,0),nrm(d)),qax(V(0,1,0),rnf(R)*6));float ra[6],sh=.70f+.16f*rnf(R),tx=(rnf(R)-.5f)*r*.8f,tz=(rnf(R)-.5f)*r*.8f;for(int j=0;j<6;j++)ra[j]=.76f+.46f*rnf(R);if(h>r*14)sh=1-(1-sh)*r*9/h;float y0=both?.0f:-.16f;
  #define PT(j,t) V(cosf((j)*PI/3)*r*ra[(j)%6]*((t)?.88f:1),((t)?sh:both?1-sh:y0)*h,sinf((j)*PI/3)*r*ra[(j)%6]*((t)?.88f:1))
  for(int j=0;j<6;j++){v3 a=PT(j,0),b=PT(j+1,0),e=PT(j,1),f=PT(j+1,1),t=V(tx,h,tz),n=qro(q,nrm(crs(sub(e,a),sub(b,a))));float v=.70f+.55f*rnf(R);int m=h>6?4:1;
    #define CP(P_,N_,K_,V_) mv(M,add(p,qro(q,P_)),N_,mul(c,V_),mul(c,em*(K_)*(V_)),K_,1.15f,1,0)
    for(int i=0;i<=m;i++){float u=(float)i/m,g=.07f+.55f*u*u,z=v*(.34f+.72f*u);int o=CP(mix3(a,e,u),n,g,z);CP(mix3(b,f,u),n,g,z);if(i){mt(M,o-2,o,o-1,2);mt(M,o-1,o,o+1,2);}}
    v3 n2=qro(q,nrm(crs(sub(t,e),sub(f,e))));int o=CP(e,n2,.66f,v*1.12f);CP(f,n2,.66f,v*1.12f);CP(t,n2,1.15f,1.3f);mt(M,o,o+2,o+1,2);
    if(both){v3 t0=V(-tx,0,-tz);n2=qro(q,nrm(crs(sub(b,a),sub(t0,a))));o=CP(a,n2,.45f,v);CP(b,n2,.45f,v);CP(t0,n2,.95f,1.2f);mt(M,o,o+1,o+2,2);}}}
// 足もとの小さなきのこ：形を少なくした物（62cm より低い物はこちら）
static void shroomT(msh*M,v3 p,float h,float w,v3 c,float em,rng*R){enum{n=6};int v0=M->nv,i0=M->ni,ty=rnu(R)%3;float r=h*w*1.05f,lx=(rnf(R)-.5f)*h*.4f,lz=(rnf(R)-.5f)*h*.4f,f=rnf(R)*6,sh=.88f*h;v3 iv=add(mul(c,.30f),V(.42f,.42f,.37f));static const float pf[3][4][3]={{{1.0f,-.07f,1.0f},{.93f,.18f,.42f},{.52f,.43f,.28f},{0,.52f,.24f}},{{1.0f,.02f,1.0f},{.94f,.12f,.42f},{.52f,.20f,.28f},{0,.22f,.24f}},{{.86f,-.34f,1.0f},{.74f,.02f,.42f},{.42f,.45f,.28f},{0,.74f,.24f}}};
  #define ST_(a_,R_,Y_,t_,nx_,ny_,C_,E_,K_) mv(M,V(p.x+lx*(t_)+cosf(a_)*(R_),p.y-.06f+(Y_),p.z+lz*(t_)+sinf(a_)*(R_)),V(cosf(a_)*(nx_),ny_,sinf(a_)*(nx_)),C_,mul(c,em*(E_)),K_,.35f,0,0)
  for(int i=0;i<2;i++)for(int j=0;j<4;j++){float a=f+j*PI/2;ST_(a,h*(i?.036f:.070f),sh*i,i,1,0,mul(iv,.5f+.5f*i),.05f+.2f*i,.03f+.2f*i);}for(int j=0;j<4;j++){int a=v0+j,b=v0+(j+1)%4;mt(M,a,b,a+4,2);mt(M,b,b+4,a+4,2);}
  int u=ST_(0,0,sh+r*.03f,1,0,-1,c,.95f,.62f),q=M->nv;for(int i=0;i<3;i++)for(int j=0;j<n;j++){float a=f+j*2*PI/n,b=1+.10f*sinf(a*2+f);const float*z=pf[ty][i];ST_(a,r*z[0]*b,sh+r*z[1],1,1-z[0]*.6f,z[0]*.6f,i?mul(c,.85f):c,z[2],z[2]*.62f);}int o=ST_(0,0,sh+r*pf[ty][3][1],1,0,1,mul(c,.85f),.24f,.16f);
  for(int j=0;j<n;j++){int a=q+j,b=q+(j+1)%n;mt(M,u,a,b,2);for(int i=0;i<2;i++){mt(M,a+i*n,b+i*n,a+i*n+n,2);mt(M,b+i*n,b+i*n+n,a+i*n+n,2);}mt(M,a+2*n,b+2*n,o,2);}calcN(M,v0,i0);}
// ---- 光るきのこ：根もとがふくらんだ柄、つば、ひだのあるかさの裏、まだらの表。かさの形は 3 とおり
static void shroom(msh*M,v3 p,float h,float w,v3 c,float em,rng*R){if(h<.62f){shroomT(M,p,h,w,c,em,R);return;}int big=h>2.4f,n=big?18:h>1.1f?10:7,m=big?6:3,ty=rnu(R)%3,v0=M->nv,i0=M->ni,row=0;float r=h*w,lx=(rnf(R)-.5f)*h*.32f,lz=(rnf(R)-.5f)*h*.32f,f=rnf(R)*9,sh=.88f*h;v3 iv=add(mul(c,.30f),V(.42f,.42f,.37f));
  #define SV(a_,R_,Y_,t_,nx_,ny_,C_,E_,K_,F_) mv(M,V(p.x+lx*(t_)*(t_)+cosf(a_)*(R_),p.y-.12f+(Y_),p.z+lz*(t_)*(t_)+sinf(a_)*(R_)),V(cosf(a_)*(nx_),ny_,sinf(a_)*(nx_)),C_,mul(c,em*(E_)),K_,F_,0,0)
  for(int i=0;i<=m;i++,row++){float t=(float)i/m,q=h*(.030f+.050f*powf(fmaxf(1e-4f,1-t),2.6f)+.012f*t*t);for(int j=0;j<n;j++){float a=j*2*PI/n;SV(a,q*(1+.12f*sinf(a*3+f+t*4)),sh*t,t,1,0,mul(iv,.45f+.55f*t),.05f+.20f*t*t,.02f+.20f*t*t*t,0);}}
  static const float pf[3][7][4]={{{.30f,-.03f,.95f,-1},{.90f,-.10f,.72f,-.9f},{1.0f,-.05f,1.05f,0},{.95f,.14f,.42f,.5f},{.72f,.34f,.30f,.8f},{.36f,.47f,.26f,1},{0,.51f,.24f,1}},{{.30f,.03f,.95f,-1},{.92f,.02f,.72f,-1},{1.0f,.02f,1.05f,0},{.97f,.09f,.42f,.7f},{.70f,.17f,.30f,.95f},{.34f,.21f,.26f,1},{0,.20f,.24f,1}},{{.24f,.02f,.95f,-1},{.78f,-.30f,.75f,-.8f},{.86f,-.34f,1.05f,0},{.80f,-.10f,.42f,.3f},{.56f,.28f,.30f,.6f},{.28f,.56f,.26f,.8f},{0,.74f,.24f,1}}};
  for(int i=0;i<7;i++,row++)for(int j=0;j<n;j++){float a=j*2*PI/n,b=1+.09f*sinf(a*3+f)+.05f*sinf(a*5+f*2),g=i<2?(j&1?.45f:1.25f):1,sp=i>3&&gn(cosf(a)*3.1f+f,i*1.7f,sinf(a)*3.1f)>.10f?1.9f:1;const float*q=pf[ty][i];SV(a,r*q[0]*b,sh+r*q[1]*(1+.12f*sinf(a*2+f)),1,q[3]<0?.3f:1-q[3]*.7f,q[3],i>2?mul(mix3(c,V(.5f,.5f,.5f),.12f),sp*.85f):c,q[2]*g*sp*.9f,q[2]*g*sp*.62f,i==2?.9f:.35f);}
  for(int i=0;i<row-1;i++)for(int j=0;j<n;j++){int a=v0+i*n+j,b=v0+i*n+(j+1)%n;mt(M,a,b,a+n,2);mt(M,b,b+n,a+n,2);}calcN(M,v0,i0);}
// ---- 卵：でこぼこの楕円。K の 2 つ目が負なら、内側から光る膜
#define EGV 6
typedef struct{int v0,nv,i0,ni,k;v3 p,c;qt q;float r,em;}egi;static egi EG[4000];static int NEG;
static v3 eggV(v3 a,int k){float f=k*6.7f+1.3f,g=1+.15f*fbm(a.x*1.5f+f,a.y*1.5f,a.z*1.5f,2),t=ss(-.95f,.55f,a.y),w=(.62f+.38f*t)*(a.y>.55f?1-.30f*(a.y-.55f):1);return V(a.x*w*g,a.y*g*1.36f,a.z*w*g);}
static void egg(msh*M,v3 p,v3 up,float r,v3 c,float em,rng*R){ico*G=icoG(2);qt q=qmu(qto(V(0,1,0),nrm(up)),qax(V(0,1,0),rnf(R)*6));int v0=M->nv,i0=M->ni,kd=(int)(rnf(R)*EGV)%EGV;for(int i=0;i<G->nv;i++){v3 a=G->v[i],s=mul(eggV(a,kd),r);float v=1-.45f*ss(.1f,1,a.y);mv(M,add(p,qro(q,s)),V(0,1,0),mul(c,v),mul(c,em*v),.95f,-1,0,0);}
  for(int i=0;i<G->ni;i+=3)mt(M,v0+G->i[i],v0+G->i[i+1],v0+G->i[i+2],2);calcN(M,v0,i0);EG[NEG++]=(egi){v0,G->nv,i0,G->ni,kd,p,c,q,r,em};}
// ---- 糸：両はしが広がった、たるんだ太い糸
static void strand(msh*M,v3 a,v3 b,float r,float sag,v3 c,const float*k,int m,int n){v3 P[24];float Q[24];float L=len(sub(b,a));for(int i=0;i<=m;i++){float t=(float)i/m;P[i]=mix3(a,b,t);P[i].y-=L*sag*4*t*(1-t);Q[i]=r*(.30f+1.7f*powf(fabsf(2*t-1),3.2f));}NOHIT=64;tube(M,P,Q,m+1,n,.12f,2.f,c,E0,k,0,0);NOHIT=0;}
// ---- 四角い箱（鉄の支え、灯り）。o まん中、x・y・z は半分の長さの向き
static void boxM(msh*M,v3 o,v3 x,v3 y,v3 z,v3 c,v3 e,const float*k,int mat){v3 A[6]={x,mul(x,-1),y,mul(y,-1),z,mul(z,-1)};for(int f=0;f<6;f++){v3 n=A[f],u=A[(f/2*2+2)%6],w=crs(nrm(n),nrm(u));w=mul(w,len(A[(f/2*2+4)%6]));v3 q=add(o,n),N=nrm(n);int a=mv(M,sub(sub(q,u),w),N,c,e,k[0],k[1],k[2],k[3]);mv(M,sub(add(q,u),w),N,c,e,k[0],k[1],k[2],k[3]);mv(M,add(add(q,u),w),N,c,e,k[0],k[1],k[2],k[3]);mv(M,add(sub(q,u),w),N,c,e,k[0],k[1],k[2],k[3]);mt(M,a,a+1,a+2,mat);mt(M,a,a+2,a+3,mat);}}
static void beam(msh*M,v3 a,v3 b,float w,float h,v3 c,const float*k,int mat){v3 d=sub(b,a),z=mul(d,.5f),n=nrm(d),u=fabsf(n.y)>.95f?V(1,0,0):V(0,1,0),x=mul(nrm(crs(u,n)),w/2),y=mul(nrm(crs(n,x)),h/2);boxM(M,add(a,z),x,y,z,c,E0,k,mat);}
// ---- 六角の柱（柱状の岩）。上の面は少しかたむく
static void hexc(msh*M,v3 p,float h,float r,v3 c,const float*k,rng*R){float a0=rnf(R)*.25f,tx=(rnf(R)-.5f)*.22f,tz=(rnf(R)-.5f)*.22f;v3 T[6],B[6];for(int j=0;j<6;j++){float a=a0+j*PI/3,q=r*(.93f+.12f*rnf(R)),x=cosf(a)*q,z=sinf(a)*q;B[j]=V(p.x+x,p.y,p.z+z);T[j]=V(p.x+x*.985f,p.y+h+x*tx+z*tz,p.z+z*.985f);}
  for(int j=0;j<6;j++){int e=(j+1)%6;v3 n=nrm(crs(sub(T[j],B[j]),sub(B[e],B[j])));float v=.82f+.36f*rnf(R);v3 q=mul(c,v);int m=h>5?3:1;for(int i=0;i<=m;i++){float t=(float)i/m;int o=mv(M,mix3(B[j],T[j],t),n,q,E0,k[0],k[1],k[2],k[3]);mv(M,mix3(B[e],T[e],t),n,q,E0,k[0],k[1],k[2],k[3]);if(i){mt(M,o-2,o,o-1,0);mt(M,o-1,o,o+1,0);}}}
  v3 n=nrm(V(-tx,1,-tz)),q=mul(c,1.08f);int o=mv(M,V(p.x,p.y+h,p.z),n,q,E0,k[0],k[1],k[2],k[3]);for(int j=0;j<6;j++)mv(M,T[j],n,q,E0,k[0],k[1],k[2],k[3]);for(int j=0;j<6;j++)mt(M,o,o+1+(j+1)%6,o+1+j,0);}
