// 布の計算（XPBD、細かい時間きざみ）。Blender の布より速い（2 万点で 10〜20 秒）。wear.py から使う
// gcc -O3 -march=native -ffast-math -shared -fPIC cloth.c -o cloth.so -lm
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef float F;
#define C3(p,i) (p[(i)*3]),(p[(i)*3+1]),(p[(i)*3+2])
static inline F dot(const F*a,const F*b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
// 三角形の上の、いちばん近い点
static void ctri(const F*p,const F*a,const F*b,const F*c,F*o,F*w){F ab[3],ac[3],ap[3];for(int k=0;k<3;k++){ab[k]=b[k]-a[k];ac[k]=c[k]-a[k];ap[k]=p[k]-a[k];}
 F d1=dot(ab,ap),d2=dot(ac,ap);if(d1<=0&&d2<=0){w[0]=1;w[1]=w[2]=0;goto e;}F bp[3];for(int k=0;k<3;k++)bp[k]=p[k]-b[k];F d3=dot(ab,bp),d4=dot(ac,bp);if(d3>=0&&d4<=d3){w[1]=1;w[0]=w[2]=0;goto e;}
 F vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0){F v=d1/(d1-d3);w[0]=1-v;w[1]=v;w[2]=0;goto e;}F cp[3];for(int k=0;k<3;k++)cp[k]=p[k]-c[k];F d5=dot(ab,cp),d6=dot(ac,cp);if(d6>=0&&d5<=d6){w[2]=1;w[0]=w[1]=0;goto e;}
 F vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0){F v=d2/(d2-d6);w[0]=1-v;w[1]=0;w[2]=v;goto e;}F va=d3*d6-d5*d4;if(va<=0&&(d4-d3)>=0&&(d5-d6)>=0){F v=(d4-d3)/((d4-d3)+(d5-d6));w[0]=0;w[1]=1-v;w[2]=v;goto e;}
 F dn=1/(va+vb+vc);w[1]=vb*dn;w[2]=vc*dn;w[0]=1-w[1]-w[2];
 e:for(int k=0;k<3;k++)o[k]=w[0]*a[k]+w[1]*b[k]+w[2]*c[k];}
typedef struct{int n,*head,*next;F cs;int m;}G;
static unsigned hs(int x,int y,int z,int m){unsigned h=(unsigned)(x*92837111)^(unsigned)(y*689287499)^(unsigned)(z*283923481);return h%m;}
static void gbuild(G*g,const F*p,int n,F cs){g->n=n;g->cs=cs;g->m=n*2+1;g->head=malloc(sizeof(int)*g->m);g->next=malloc(sizeof(int)*n);for(int i=0;i<g->m;i++)g->head[i]=-1;for(int i=0;i<n;i++){unsigned h=hs((int)floorf(p[i*3]/cs),(int)floorf(p[i*3+1]/cs),(int)floorf(p[i*3+2]/cs),g->m);g->next[i]=g->head[h];g->head[h]=i;}}
static void gfree(G*g){free(g->head);free(g->next);}
/* n 点 x（入出力）、x0（最初の形：自分とのぶつかりを除く判定）、m 本の拘束 c（i,j）rest 長さ comp やわらかさ（引っぱり）、compc（押し）、K 枚の鍵の形（pinP：留める点の行き先 K*n*3、body：K*nb*3）、
   pin 0〜1、bt 体の三角形、th 体からの間（点ごと）、ft 鍵の時刻（0〜1）、T 秒、h きざみ、gset：最後に落ち着かせる秒 */
int cloth(int n,F*x,const F*x0,int m,const int*c,const F*rest,const F*comp,const F*compc,int K,const F*pinP,const F*pin,int nb,const F*body,int nt,const int*bt,const F*th,F T,F tset,F h,F grav,F damp,F mu,F selfr,F mass,const F*wind){
 F*v=calloc(n*3,sizeof(F)),*pv=malloc(n*3*sizeof(F)),*w=malloc(n*sizeof(F)),*bp=malloc(nb*3*sizeof(F)),*bq=malloc(nb*3*sizeof(F)),*bn=malloc(nb*3*sizeof(F)),*pt=malloc(n*3*sizeof(F));int*near=malloc(n*sizeof(int));
 for(int i=0;i<n;i++)w[i]=1/mass;
 int*rs=calloc(nb+1,sizeof(int)),*ri;for(int t=0;t<nt*3;t++)rs[bt[t]+1]++;for(int i=0;i<nb;i++)rs[i+1]+=rs[i];ri=malloc(rs[nb]*sizeof(int));{int*q=malloc(nb*sizeof(int));memcpy(q,rs,nb*sizeof(int));for(int t=0;t<nt;t++)for(int k=0;k<3;k++)ri[q[bt[t*3+k]]++]=t;free(q);}
 int steps=(int)((T+tset)/h);F ih=1/h;int bad=0;
 for(int s=0;s<steps;s++){F t=(s+1)*h/T;if(t>1)t=1;F f=t*(K-1);int k0=(int)f;if(k0>K-2)k0=K-2;if(k0<0)k0=0;F u=K>1?f-k0:0;const F*A=body+(size_t)k0*nb*3,*B=K>1?A+nb*3:A,*PA=pinP+(size_t)k0*n*3,*PB=K>1?PA+n*3:PA;
  memcpy(bq,s?bp:A,nb*3*sizeof(F));for(int i=0;i<nb*3;i++)bp[i]=A[i]+(B[i]-A[i])*u;for(int i=0;i<n*3;i++)pt[i]=PA[i]+(PB[i]-PA[i])*u;
  if(s%6==0){memset(bn,0,nb*3*sizeof(F));for(int q=0;q<nt;q++){const F*a=bp+bt[q*3]*3,*b=bp+bt[q*3+1]*3,*d=bp+bt[q*3+2]*3;F e[3]={b[0]-a[0],b[1]-a[1],b[2]-a[2]},g[3]={d[0]-a[0],d[1]-a[1],d[2]-a[2]},N[3]={e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]};for(int k=0;k<3;k++){F*o=bn+bt[q*3+k]*3;o[0]+=N[0];o[1]+=N[1];o[2]+=N[2];}}
   for(int i=0;i<nb;i++){F l=1/sqrtf(dot(bn+i*3,bn+i*3)+1e-20f);bn[i*3]*=l;bn[i*3+1]*=l;bn[i*3+2]*=l;}}
  if(s%12==0){G g;F cs=.05f;gbuild(&g,bp,nb,cs);for(int i=0;i<n;i++){F*p=x+i*3;int X=(int)floorf(p[0]/cs),Y=(int)floorf(p[1]/cs),Z=(int)floorf(p[2]/cs),bi=-1;F bd=1e9f;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int d=-1;d<2;d++)for(int j=g.head[hs(X+a,Y+b,Z+d,g.m)];j>=0;j=g.next[j]){F dx=p[0]-bp[j*3],dy=p[1]-bp[j*3+1],dz=p[2]-bp[j*3+2],D=dx*dx+dy*dy+dz*dz;if(D<bd){bd=D;bi=j;}}near[i]=bi;}gfree(&g);}
  F dm=1-damp*h;for(int i=0;i<n;i++){F*p=x+i*3,*q=v+i*3;q[1]-=grav*h;for(int k=0;k<3;k++){q[k]*=dm;pv[i*3+k]=p[k];p[k]+=q[k]*h;}}
  // 伸びと曲げ
  F ih2=ih*ih;for(int j=0;j<m;j++){int a=c[j*2],b=c[j*2+1];F*p=x+a*3,*q=x+b*3,d[3]={p[0]-q[0],p[1]-q[1],p[2]-q[2]},l=sqrtf(dot(d,d))+1e-12f,C=l-rest[j],al=(C>0?comp[j]:compc[j])*ih2;if(al>1e9f)continue;F g=-C/((w[a]+w[b]+al)*l);for(int k=0;k<3;k++){p[k]+=w[a]*g*d[k];q[k]-=w[b]*g*d[k];}}
  // 留める所
  for(int i=0;i<n;i++)if(pin[i]>0){F a=pin[i]>=.999f?1:pin[i]*.25f;for(int k=0;k<3;k++)x[i*3+k]+=(pt[i*3+k]-x[i*3+k])*a;}
  // 自分どうし
  if(selfr>0&&s%3==0&&t>.05f){G g;gbuild(&g,x,n,selfr);for(int i=0;i<n;i++){F*p=x+i*3;int X=(int)floorf(p[0]/selfr),Y=(int)floorf(p[1]/selfr),Z=(int)floorf(p[2]/selfr);for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int d=-1;d<2;d++)for(int j=g.head[hs(X+a,Y+b,Z+d,g.m)];j>=0;j=g.next[j]){if(j<=i)continue;F*q=x+j*3,e[3]={p[0]-q[0],p[1]-q[1],p[2]-q[2]},D=dot(e,e);if(D>=selfr*selfr||D<1e-14f)continue;const F*r=x0+i*3,*z=x0+j*3;F R=(r[0]-z[0])*(r[0]-z[0])+(r[1]-z[1])*(r[1]-z[1])+(r[2]-z[2])*(r[2]-z[2]),md=selfr;if(R<selfr*selfr*6.f){if(R<=D*4)continue;md=.5f*sqrtf(R);if(md>selfr)md=selfr;if(D>=md*md)continue;}
     F l=sqrtf(D),g2=.5f*(md-l)/l;for(int k=0;k<3;k++){p[k]+=e[k]*g2;q[k]-=e[k]*g2;}}}gfree(&g);}
  // 体
  for(int i=0;i<n;i++){int j=near[i];if(j<0||pin[i]>=.999f)continue;F*p=x+i*3,bd=1e9f,bc[3]={0},bw[3]={0};int bi=-1;for(int q=rs[j];q<rs[j+1];q++){int T_=ri[q];F o[3],W[3];ctri(p,bp+bt[T_*3]*3,bp+bt[T_*3+1]*3,bp+bt[T_*3+2]*3,o,W);F e[3]={p[0]-o[0],p[1]-o[1],p[2]-o[2]},D=dot(e,e);if(D<bd){bd=D;bi=T_;memcpy(bc,o,12);memcpy(bw,W,12);}}
   if(bi<0||bd>.0025f)continue;const int*tr=bt+bi*3;F N[3];for(int k=0;k<3;k++)N[k]=bw[0]*bn[tr[0]*3+k]+bw[1]*bn[tr[1]*3+k]+bw[2]*bn[tr[2]*3+k];F l=1/sqrtf(dot(N,N)+1e-20f);for(int k=0;k<3;k++)N[k]*=l;F e[3]={p[0]-bc[0],p[1]-bc[1],p[2]-bc[2]},d=dot(e,N);if(d>=th[i])continue;F pen=th[i]-d;if(pen>.004f)pen=.004f;for(int k=0;k<3;k++)p[k]+=N[k]*pen;
   F bm[3],tv[3];for(int k=0;k<3;k++)bm[k]=bw[0]*(bp[tr[0]*3+k]-bq[tr[0]*3+k])+bw[1]*(bp[tr[1]*3+k]-bq[tr[1]*3+k])+bw[2]*(bp[tr[2]*3+k]-bq[tr[2]*3+k]);for(int k=0;k<3;k++)tv[k]=p[k]-pv[i*3+k]-bm[k];F nn=dot(tv,N);for(int k=0;k<3;k++)tv[k]-=N[k]*nn;l=sqrtf(dot(tv,tv))+1e-12f;F r=mu*pen/l;if(r>1)r=1;for(int k=0;k<3;k++)p[k]-=tv[k]*r;}
  F vm=3.f;for(int i=0;i<n;i++){F*q=v+i*3;for(int k=0;k<3;k++)q[k]=(x[i*3+k]-pv[i*3+k])*ih;F l=sqrtf(dot(q,q));if(!(l<1e6f)){bad++;q[0]=q[1]=q[2]=0;memcpy(x+i*3,pv+i*3,12);}else if(l>vm)for(int k=0;k<3;k++)q[k]*=vm/l;}
 }
 free(v);free(pv);free(w);free(bp);free(bq);free(bn);free(pt);free(near);free(rs);free(ri);return bad;}
