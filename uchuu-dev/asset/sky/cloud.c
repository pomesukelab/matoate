// 空の雲を立体のまま計算し、上半分の空の絵にする。R=日の当たり G=空の明るさの当たり B=濃さ
// gcc -O3 -march=native -ffast-math -fopenmp cloud.c -lm -o cloud
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <stdint.h>
#include <string.h>
#define NB 128
#define ND 64
static float *B_,*D_;typedef struct{float x,y,z;}v3;
static inline uint32_t hs(int x,int y,int z,uint32_t s){uint32_t h=x*374761393u+y*668265263u+z*2147483647u*0u+z*1274126177u+s*961748927u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2246822519u;return h^(h>>13);}
static inline float hf(int x,int y,int z,uint32_t s){return hs(x,y,z,s)*(1.f/4294967296.f);}
static inline int md(int a,int p){a%=p;return a<0?a+p:a;}
static float grad(uint32_t h,float x,float y,float z){h&=15;float u=h<8?x:y,v=h<4?y:(h==12||h==14)?x:z;return ((h&1)?-u:u)+((h&2)?-v:v);}
static float perlin(float x,float y,float z,int p,uint32_t s){int i=floorf(x),j=floorf(y),k=floorf(z);float fx=x-i,fy=y-j,fz=z-k;
#define FD(t) (t*t*t*(t*(t*6-15)+10))
 float u=FD(fx),v=FD(fy),w=FD(fz),r=0;for(int a=0;a<2;a++)for(int b=0;b<2;b++)for(int c=0;c<2;c++)r+=(a?u:1-u)*(b?v:1-v)*(c?w:1-w)*grad(hs(md(i+a,p),md(j+b,p),md(k+c,p),s),fx-a,fy-b,fz-c);return r;}
static float worley(float x,float y,float z,int p,uint32_t s){int i=floorf(x),j=floorf(y),k=floorf(z);float m=9;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){int I=md(i+a,p),J=md(j+b,p),K=md(k+c,p);float dx=i+a+hf(I,J,K,s)-x,dy=j+b+hf(I,J,K,s+1)-y,dz=k+c+hf(I,J,K,s+2)-z,d=dx*dx+dy*dy+dz*dz;if(d<m)m=d;}m=sqrtf(m);return m>1?0:1-m;}
static float pf(float x,float y,float z,int f,int o,uint32_t s){float a=1,t=0,r=0;for(int i=0;i<o;i++){r+=a*perlin(x*f,y*f,z*f,f,s+i);t+=a;a*=.5f;f*=2;}return r/t;}
static inline float rm(float v,float a,float b,float c,float d){return c+(v-a)/(b-a)*(d-c);}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float ss(float a,float b,float x){float t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static inline float tri(const float*T,int n,float x,float y,float z){x=(x-floorf(x))*n;y=(y-floorf(y))*n;z=(z-floorf(z))*n;int i=(int)x%n,j=(int)y%n,k=(int)z%n,i1=(i+1)%n,j1=(j+1)%n,k1=(k+1)%n;float u=x-(int)x,v=y-(int)y,w=z-(int)z;
 #define G(a,b,c) T[((c)*n+(b))*n+(a)]
 float a=G(i,j,k)*(1-u)+G(i1,j,k)*u,b=G(i,j1,k)*(1-u)+G(i1,j1,k)*u,c=G(i,j,k1)*(1-u)+G(i1,j,k1)*u,d=G(i,j1,k1)*(1-u)+G(i1,j1,k1)*u;a=a*(1-v)+b*v;c=c*(1-v)+d*v;return a*(1-w)+c*w;}
// 設定
static float cov,H0,H1,SIG,WS,BS,ERO,CIR,GAM;static int kind,seed0;static v3 sun;
static float map2(float x,float z){float a=1,t=0,r=0,f=1/WS;for(int i=0;i<5;i++){r+=a*perlin(x*f+7.3f*i,3.7f+i,z*f+1.9f*i,1<<20,40+i+seed0);t+=a;a*=.52f;f*=2.03f;}return r/t;}
static inline float dens(float x,float y,float z,float cm,float h,int det){if(h<0||h>1)return 0;float g;
 if(kind==0)g=ss(0,.09f,h)*ss(1.f,.25f+.55f*cm,h);else g=ss(0,.16f,h)*ss(1.f,.55f,h);
 float b=tri(B_,NB,x/BS,y/BS*1.05f,z/BS);float d=b*g;d=(d-(1-cm))/(cm+1e-3f);if(d<=0)return 0;d*=cm>.0f?1:0;
 if(det){float e=tri(D_,ND,x/(BS*.155f),y/(BS*.155f),z/(BS*.155f));e=e*.72f+.28f*tri(D_,ND,x/(BS*.047f)+.3f,y/(BS*.047f),z/(BS*.047f)+.7f);float hh=cl(h*4,0,1);e=e*(1-hh)+(1-e)*hh;d=(d-e*ERO)/(1-e*ERO);}
 return d<=0?0:d>1?1:d;}
static inline float hg(float c,float g){float k=1+g*g-2*g*c;return (1-g*g)/(k*sqrtf(k));}
int main(int c,char**v){int W=atoi(v[1]),H=atoi(v[2]);kind=atoi(v[3]);cov=atof(v[4]);H0=atof(v[5]);H1=atof(v[6]);SIG=atof(v[7]);WS=atof(v[8]);BS=atof(v[9]);ERO=atof(v[10]);CIR=atof(v[11]);sun.x=atof(v[12]);sun.y=atof(v[13]);sun.z=atof(v[14]);seed0=atoi(v[15]);const char*out=v[16];int SSN=c>17?atoi(v[17]):1;float REF=c>18?atof(v[18]):30;
 B_=malloc(4*NB*NB*NB);D_=malloc(4*ND*ND*ND);
 // もとの模様は、いつも同じなので、1 回目だけ計算して noise.bin に残す
 FILE*nf=fopen("noise.bin","rb");int have=nf&&fread(B_,4,NB*NB*NB,nf)==NB*NB*NB&&fread(D_,4,ND*ND*ND,nf)==ND*ND*ND;if(nf)fclose(nf);
 if(!have){
 #pragma omp parallel for schedule(dynamic)
 for(int k=0;k<NB;k++)for(int j=0;j<NB;j++)for(int i=0;i<NB;i++){float x=(i+.5f)/NB,y=(j+.5f)/NB,z=(k+.5f)/NB,p=pf(x,y,z,4,5,1)*.5f+.5f,w=worley(x*4,y*4,z*4,4,11)*.625f+worley(x*8,y*8,z*8,8,21)*.25f+worley(x*16,y*16,z*16,16,31)*.125f,w2=worley(x*8,y*8,z*8,8,51)*.625f+worley(x*16,y*16,z*16,16,61)*.25f+worley(x*32,y*32,z*32,32,71)*.125f;
  float pw=rm(cl(p*1.25f-.12f,0,1),0,1,w,1);float b=rm(pw,-(1-w2)*1.f,1,0,1);b=rm(pw,(1-w2)*.42f-.42f+.10f,1,0,1);B_[(k*NB+j)*NB+i]=cl(b,0,1);}
 #pragma omp parallel for schedule(dynamic)
 for(int k=0;k<ND;k++)for(int j=0;j<ND;j++)for(int i=0;i<ND;i++){float x=(i+.5f)/ND,y=(j+.5f)/ND,z=(k+.5f)/ND;D_[(k*ND+j)*ND+i]=worley(x*3,y*3,z*3,3,81)*.625f+worley(x*6,y*6,z*6,6,91)*.25f+worley(x*12,y*12,z*12,12,101)*.125f;}
 nf=fopen("noise.bin","wb");if(nf){fwrite(B_,4,NB*NB*NB,nf);fwrite(D_,4,ND*ND*ND,nf);fclose(nf);}}
 {float m=0,mx=0;for(int i=0;i<NB*NB*NB;i++){m+=B_[i];if(B_[i]>mx)mx=B_[i];}fprintf(stderr,"base mean %.3f max %.3f\n",m/(NB*NB*NB),mx);}
 float*IM=calloc(W*H*3,4);const float R=6371;double ta=0;
 #pragma omp parallel for schedule(dynamic,4) reduction(+:ta)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){float o0=0,o1=0,oa=0;for(int sj=0;sj<SSN;sj++)for(int si=0;si<SSN;si++){float th=((x+(si+.5f)/SSN)/W-.5f)*6.2831853f,t_=1-(y+(sj+.5f)/SSN)/H,ph=1.5707963f*powf(t_,1.5f);v3 d={sinf(th)*cosf(ph),sinf(ph),cosf(th)*cosf(ph)};
  float A0=R+H0,A1=R+H1,b=R*d.y,q0=sqrtf(b*b+A0*A0-R*R)-b,q1=sqrtf(b*b+A1*A1-R*R)-b;float T=1,S0=0,S1=0,cs=d.x*sun.x+d.y*sun.y+d.z*sun.z;
  if(q0<REF*3.2f){float tt=q0;q1=fminf(q1,REF*3.4f);float ph_[3];for(int i=0;i<3;i++){float k=powf(.5f,i);ph_[i]=.72f*hg(cs,.62f*k)+.28f*hg(cs,-.18f*k);}
   float base=(H1-H0)/46.f;tt+=base*hf(x*SSN+si,y*SSN+sj,5,9)*.9f;int em=0;while(tt<q1&&T>.012f){float st=base*(1+tt*.045f);v3 p={d.x*tt,d.y*tt,d.z*tt};float alt=sqrtf(p.x*p.x+(p.y+R)*(p.y+R)+p.z*p.z)-R,h=(alt-H0)/(H1-H0);
     float m=map2(p.x,p.z),cm=cl(ss(.5f-cov*.62f-.13f,.5f-cov*.62f+.20f,m*.95f+.5f*.5f)*1.0f,0,1);cm=cl(cm*(.35f+.75f*cov+.25f),0,1);if(cm<.02f){tt+=st*2.2f;continue;}
     float dn=dens(p.x,alt,p.z,cm,h,1);if(dn<=.002f){tt+=st*(em>2?1.5f:1);em++;continue;}em=0;
     float tau=0,ls=base*.9f,lt=ls*.5f;for(int i=0;i<7;i++){float X=p.x+sun.x*lt,Y=alt+sun.y*lt,Z=p.z+sun.z*lt,hh=(Y-H0)/(H1-H0);if(hh>1||hh<0)break;tau+=dens(X,Y,Z,cm,hh,i<3)*ls;ls*=1.55f;lt+=ls*.82f;}tau*=SIG;
     float up=0;for(int i=0;i<3;i++){float Y=alt+base*(1.2f+i*2.6f),hh=(Y-H0)/(H1-H0);if(hh>1)break;up+=dens(p.x,Y,p.z,cm,hh,0)*base*2.4f;}up*=SIG;
     float L=0,a=1,bb=1;for(int i=0;i<3;i++){L+=a*ph_[i]*expf(-tau*bb);a*=.62f;bb*=.30f;}L*=.88f*(1-.55f*expf(-dn*SIG*base*6));float am=(.30f+.70f*cl(h*1.15f,0,1))*(.42f+.58f*expf(-up*.35f));
     float e=expf(-dn*SIG*st),k=T*(1-e);S0+=k*L;S1+=k*am;T*=e;tt+=st;}}
  float A=1-T,fd=expf(-powf(q0/REF,1.6f));
  if(CIR>0&&d.y>.02f){float A2=R+8.5f,q=sqrtf(b*b+A2*A2-R*R)-b,X=d.x*q,Z=d.z*q,u=X*.82f+Z*.57f,w=-X*.57f+Z*.82f;float n=0,a=1,t=0,f=1;float wx=perlin(u*.05f,1.5f,w*.05f,1<<20,300)*4,wz=perlin(u*.05f,9.5f,w*.05f,1<<20,301)*4;for(int i=0;i<6;i++){n+=a*perlin((u+wx)*.045f*f,7.7f+i,(w+wz)*.17f*f,1<<20,310+i);t+=a;a*=.56f;f*=2.1f;}n/=t;float m=perlin(X*.028f+3,2.2f,Z*.028f,1<<20,320)*.5f+.5f;float ci=CIR*ss(-.02f,.42f,n+.35f*(m-.5f))*ss(.30f,.62f,m)*expf(-powf(q/90,2));
   float Lc=.62f+.25f*hg(cs,.6f);S0+=(1-A)*ci*Lc;S1+=(1-A)*ci*.9f;A=A+(1-A)*ci;}
  S0*=fd;S1*=fd;A*=fd;o0+=S0;o1+=S1;oa+=A;}
  float n=SSN*SSN;o0/=n;o1/=n;oa/=n;IM[(y*W+x)*3]=o0;IM[(y*W+x)*3+1]=o1;IM[(y*W+x)*3+2]=oa;ta+=oa;}
 FILE*f=fopen(out,"wb");fwrite(IM,4,(size_t)W*H*3,f);fclose(f);fprintf(stderr,"平均の濃さ %.3f\n",ta/(W*H));return 0;}
