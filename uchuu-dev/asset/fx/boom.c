// 爆発と煙の立体の流れを計算し、6 方向から照らした明るさ・火の強さ・濃さの絵を書き出す（自作）
// 使い方: boom 種類(0=爆発 1=煙) 乱数 N コマ数 1コマの分割 絵の大きさ 出力
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
static int N;static long NN;
#define I(i,j,k) ((long)(i)+(long)N*((j)+(long)N*(k)))
#define FOR3(a) _Pragma("omp parallel for schedule(static)") for(int k=a;k<N-(a);k++)for(int j=a;j<N-(a);j++)for(int i=a;i<N-(a);i++)
static float*al(){return calloc(NN,4);}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float sst(float a,float b,float x){float t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static inline float smp(const float*f,float x,float y,float z){x=cl(x,0,N-1.001f);y=cl(y,0,N-1.001f);z=cl(z,0,N-1.001f);int i=x,j=y,k=z;float a=x-i,b=y-j,c=z-k;const float*q=f+I(i,j,k);long X=1,Y=N,Z=(long)N*N;
  float v0=(q[0]*(1-a)+q[X]*a)*(1-b)+(q[Y]*(1-a)+q[Y+X]*a)*b,v1=(q[Z]*(1-a)+q[Z+X]*a)*(1-b)+(q[Z+Y]*(1-a)+q[Z+Y+X]*a)*b;return v0*(1-c)+v1*c;}
// なめらかな乱数
static unsigned P[512];static void seed(unsigned s){unsigned a[256];for(int i=0;i<256;i++)a[i]=i;for(int i=255;i>0;i--){s=s*1664525u+1013904223u;int j=(s>>8)%(i+1);unsigned t=a[i];a[i]=a[j];a[j]=t;}for(int i=0;i<512;i++)P[i]=a[i&255];}
static inline float h3(int x,int y,int z){return P[(P[(P[x&255]+y)&255]+z)&255]/127.5f-1;}
static float ns(float x,float y,float z){int i=floorf(x),j=floorf(y),k=floorf(z);float a=x-i,b=y-j,c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
  float r=0;for(int d=0;d<8;d++){int di=d&1,dj=d>>1&1,dk=d>>2;r+=h3(i+di,j+dj,k+dk)*(di?a:1-a)*(dj?b:1-b)*(dk?c:1-c);}return r;}
static float fbm(float x,float y,float z,int o){float s=0,a=.5,t=0;for(int i=0;i<o;i++){s+=ns(x,y,z)*a;t+=a;a*=.55f;x*=2.03f;y*=2.03f;z*=2.03f;}return s/t;}
static float *u,*v,*w,*u2,*v2,*w2,*T,*D,*T2,*D2,*p,*dv,*S,*cx,*cy,*cz,*cm,*tA,*tB;
static void adv(float*o,const float*f,float dt,int mc){
  if(!mc){FOR3(0){long q=I(i,j,k);float x=i-.5f*dt*u[q],y=j-.5f*dt*v[q],z=k-.5f*dt*w[q];float a=smp(u,x,y,z),b=smp(v,x,y,z),c=smp(w,x,y,z);o[q]=smp(f,i-dt*a,j-dt*b,k-dt*c);}return;}
  FOR3(0){long q=I(i,j,k);o[q]=smp(f,i-dt*u[q],j-dt*v[q],k-dt*w[q]);}
  FOR3(0){long q=I(i,j,k);tA[q]=smp(o,i+dt*u[q],j+dt*v[q],k+dt*w[q]);}
  FOR3(0){long q=I(i,j,k);float x=cl(i-dt*u[q],0,N-1.001f),y=cl(j-dt*v[q],0,N-1.001f),z=cl(k-dt*w[q],0,N-1.001f);long b=I((int)x,(int)y,(int)z);float mn=1e9,mx=-1e9;for(int d=0;d<8;d++){float g=f[b+(d&1)+(d>>1&1)*(long)N+(d>>2)*(long)N*N];if(g<mn)mn=g;if(g>mx)mx=g;}
    tB[q]=cl(o[q]+.5f*(f[q]-tA[q]),mn,mx);}
  memcpy(o,tB,NN*4);}
int main(int c,char**a){int K2=atoi(a[1])==2,kind=K2?0:atoi(a[1]),sd=atoi(a[2]);N=atoi(a[3]);int NF=atoi(a[4]),SUB=atoi(a[5]),R=atoi(a[6]);NN=(long)N*N*N;seed(sd);
  float**L[]={&u,&v,&w,&u2,&v2,&w2,&T,&D,&T2,&D2,&p,&dv,&S,&cx,&cy,&cz,&cm,&tA,&tB};for(int i=0;i<19;i++)*L[i]=al();
  float s=N/128.f,X0=.5f*N,Y0=(kind?.42f:.315f)*N,r0=(kind?17:K2?13:11)*s;if(K2)Y0=.40f*N;
  FOR3(0){float x=i-X0,y=j-Y0,z=k-X0,r=sqrtf(x*x+y*y+z*z),l=r+1e-3f;long q=I(i,j,k);
    float n=fbm(x/l*1.7f+3,y/l*1.7f+9,z/l*1.7f+5,4),m=fbm(x*.11f/s,y*.11f/s,z*.11f/s,3),rr=r0*(1+.55f*n)+m*3*s,e=1-sst(rr*.72f,rr,r);
    D[q]=e;T[q]=kind?0:e*(.9f+.25f*m);float sp=(kind?1.1f:6.5f)*s*(.55f+.9f*fbm(x/l*3.1f+11,y/l*3.1f+2,z/l*3.1f+7,3)*1.4f+.4f)*sst(r0*1.9f,r0*.8f,r)*fminf(1,r/r0*1.5f);
    u[q]=x/l*sp;v[q]=y/l*sp+(kind?.5f*s:0);w[q]=z/l*sp;}
  FILE*f=fopen(a[7],"wb");double t0=omp_get_wtime();float dt=1.f/SUB;
  float*TR[6];for(int d=0;d<6;d++)TR[d]=al();
  for(int fr=0;fr<NF;fr++){
    for(int ss=0;ss<SUB;ss++){float t=fr+ss*dt;
      // 渦を保つ力・浮力・乱れ
      FOR3(1){long q=I(i,j,k);float X=.5f*(w[q+N]-w[q-N]-v[q+(long)N*N]+v[q-(long)N*N]),Y=.5f*(u[q+(long)N*N]-u[q-(long)N*N]-w[q+1]+w[q-1]),Z=.5f*(v[q+1]-v[q-1]-u[q+N]+u[q-N]);cx[q]=X;cy[q]=Y;cz[q]=Z;cm[q]=sqrtf(X*X+Y*Y+Z*Z);}
      float ep=(kind?.55f:.95f)*s,bu=(kind?.10f:K2?.10f:.26f)*s,tn=(kind?.10f*expf(-t/14):.80f*expf(-t/8))*s;
      FOR3(2){long q=I(i,j,k);float gx=cm[q+1]-cm[q-1],gy=cm[q+N]-cm[q-N],gz=cm[q+(long)N*N]-cm[q-(long)N*N],l=1/sqrtf(gx*gx+gy*gy+gz*gz+1e-8f);gx*=l;gy*=l;gz*=l;float d=fminf(1,D[q]*2);
        u[q]+=dt*ep*d*(gy*cz[q]-gz*cy[q]);v[q]+=dt*(ep*d*(gz*cx[q]-gx*cz[q])+bu*(kind?D[q]:T[q]*1.2f+D[q]*.12f));w[q]+=dt*ep*d*(gx*cy[q]-gy*cx[q]);
        if(d>.02f&&tn>.01f){float A=.085f/s,B=t*.21f;u[q]+=dt*tn*d*ns(i*A+B,j*A,k*A+7);v[q]+=dt*tn*d*ns(i*A+31,j*A-B,k*A+3);w[q]+=dt*tn*d*ns(i*A+5,j*A+17,k*A+B);A*=2.3f;float e2=tn*.7f;u[q]+=dt*e2*d*ns(i*A+B+40,j*A,k*A+17);v[q]+=dt*e2*d*ns(i*A+11,j*A-B,k*A+23);w[q]+=dt*e2*d*ns(i*A+15,j*A+27,k*A+B);}}
      // ふくらみ（燃えている間）と、発散を消す計算
      float ex=kind?.16f*expf(-t/6):K2?1.45f*expf(-t/3.0f):1.78f*expf(-t/2.7f);
      FOR3(1){long q=I(i,j,k);float g=.5f*(u[q+1]-u[q-1]+v[q+N]-v[q-N]+w[q+(long)N*N]-w[q-(long)N*N]);dv[q]=g-ex*sst(.05f,.5f,kind?D[q]:T[q]);}
      float om=1.86f;for(int it=0;it<44;it++)for(int rb=0;rb<2;rb++){
        #pragma omp parallel for schedule(static)
        for(int k=1;k<N-1;k++)for(int j=1;j<N-1;j++){long q=I(1+((j+k+rb)&1),j,k),e=I(N-1,j,k);for(;q<e;q+=2){float r=(p[q+1]+p[q-1]+p[q+N]+p[q-N]+p[q+(long)N*N]+p[q-(long)N*N]-dv[q])*(1/6.f)-p[q];p[q]+=om*r;}}}
      FOR3(1){long q=I(i,j,k);u[q]-=.5f*(p[q+1]-p[q-1]);v[q]-=.5f*(p[q+N]-p[q-N]);w[q]-=.5f*(p[q+(long)N*N]-p[q-(long)N*N]);}
      adv(u2,u,dt,0);adv(v2,v,dt,0);adv(w2,w,dt,0);adv(T2,T,dt,1);adv(D2,D,dt,1);float*q_;
      #define SW(A,B) q_=A;A=B;B=q_;
      SW(u,u2)SW(v,v2)SW(w,w2)SW(T,T2)SW(D,D2)
      float vd=expf(-dt*(kind?.045f:.05f)),dc=kind?.010f:.0065f;
      FOR3(0){long q=I(i,j,k);u[q]*=vd;v[q]*=vd;w[q]*=vd;float tt=T[q];{float o=1;if(i>3&&j>3&&k>3&&i<N-4&&j<N-4&&k<N-4)o=(D2[q-3]+D2[q+3]+D2[q-3*(long)N]+D2[q+3*(long)N]+D2[q-3*(long)N*N]+D2[q+3*(long)N*N])/6;o=cl(1.25f-o,0,1);tt-=dt*(.006f+.030f*tt*tt+.012f*tt+.115f*o*tt);}T[q]=tt<0?0:tt;float d=D[q];d-=dt*(dc*(.4f+d)+(K2?(t>NF*.3f?.022f:0):t>NF*.55f?.012f:0));D[q]=d<0?0:d;
        int e=i<j?i:j;e=e<k?e:k;int e2=N-1-(i>j?(i>k?i:k):(j>k?j:k));e=e<e2?e:e2;if(e<6){D[q]*=e/6.f;T[q]*=e/6.f;}}
    }
    // 6 方向の光の届き方（軸に沿って足し合わせるだけ）
    float kl=(kind?.10f:K2?.075f:.13f)/s;
    #define LT(x) (.62f*expf(-(x)*kl)+.38f*expf(-(x)*kl*.22f))
    #pragma omp parallel for
    for(int k=0;k<N;k++)for(int j=0;j<N;j++){float m=0;for(int i=N-1;i>=0;i--){long q=I(i,j,k);TR[0][q]=LT(m);m+=D[q];}m=0;for(int i=0;i<N;i++){long q=I(i,j,k);TR[1][q]=LT(m);m+=D[q];}}
    #pragma omp parallel for
    for(int k=0;k<N;k++)for(int i=0;i<N;i++){float m=0;for(int j=N-1;j>=0;j--){long q=I(i,j,k);TR[2][q]=LT(m);m+=D[q];}m=0;for(int j=0;j<N;j++){long q=I(i,j,k);TR[3][q]=LT(m);m+=D[q];}}
    #pragma omp parallel for
    for(int j=0;j<N;j++)for(int i=0;i<N;i++){float m=0;for(int k=N-1;k>=0;k--){long q=I(i,j,k);TR[4][q]=LT(m);m+=D[q];}m=0;for(int k=0;k<N;k++){long q=I(i,j,k);TR[5][q]=LT(m);m+=D[q];}}
    float*O=calloc((long)R*R*8,4);float kv=(kind?.20f:K2?.16f:.34f)/s;
    #pragma omp parallel for schedule(dynamic,8)
    for(int y=0;y<R;y++)for(int x=0;x<R;x++){float gx=(x+.5f)/R*N-.5f,gy=(1-(y+.5f)/R)*N-.5f,tr=1;float A[8]={0};
      for(float z=N-1.5f;z>.5f&&tr>.004f;z-=.75f){float d=smp(D,gx,gy,z);if(d<.004f)continue;d=sst(0,.55f,d)*(.35f+.65f*d);float e=1-expf(-d*kv*.75f),W=tr*e;for(int q=0;q<6;q++)A[q]+=W*smp(TR[q],gx,gy,z);float tt=smp(T,gx,gy,z);tt=sst(.10f,.95f,tt);A[6]+=W*tt*tt*(kind||K2?0:1);tr*=1-e;}
      A[7]=1-tr;float*o=O+((long)y*R+x)*8;for(int q=0;q<6;q++)o[q]=A[7]>1e-4f?A[q]/A[7]:0;o[6]=A[7]>1e-4f?A[6]/A[7]:0;o[7]=A[7];}
    fwrite(O,4,(long)R*R*8,f);free(O);if(fr%4==0){float m=0,mt=0;for(long q=0;q<NN;q++){if(D[q]>m)m=D[q];if(T[q]>mt)mt=T[q];}fprintf(stderr,"%d %.0fs D%.2f T%.2f\n",fr,omp_get_wtime()-t0,m,mt);}
  }
  fclose(f);return 0;}
