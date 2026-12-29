// 燃えている炎の立体の流れを計算し、正面から見た火の強さの絵を書き出す（自作。爆発は boom.c）
// 使い方: gcc -O3 -march=native -fopenmp -ffast-math flame.c -o /tmp/flame -lm && /tmp/flame 種類(0=燃えつづける 1=飛んでいく火のかたまり) 乱数 コマ数 元の太さ 燃えつきる速さ 上がる強さ 乱れ 出力
//   出力は 1 コマ 128×192 の float。並べて 1 枚にするのは pack_f.py（ゲームに入れた絵の作り方も、そちらに書いてある）
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
enum{X=88,Y=176,Z=88,RW=128,RH=192};static const long NN=(long)X*Y*Z,XY=(long)X*Y;
#define I(i,j,k) ((long)(i)+(long)X*(j)+XY*(k))
#define FOR3(a) _Pragma("omp parallel for schedule(static)") for(int k=a;k<Z-(a);k++)for(int j=a;j<Y-(a);j++)for(int i=a;i<X-(a);i++)
static float*al(){return calloc(NN,4);}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float sst(float a,float b,float x){float t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static inline float smp(const float*f,float x,float y,float z){x=cl(x,0,X-1.001f);y=cl(y,0,Y-1.001f);z=cl(z,0,Z-1.001f);int i=x,j=y,k=z;float a=x-i,b=y-j,c=z-k;const float*q=f+I(i,j,k);
  float v0=(q[0]*(1-a)+q[1]*a)*(1-b)+(q[X]*(1-a)+q[X+1]*a)*b,v1=(q[XY]*(1-a)+q[XY+1]*a)*(1-b)+(q[XY+X]*(1-a)+q[XY+X+1]*a)*b;return v0*(1-c)+v1*c;}
static unsigned P[512];static void seed(unsigned s){unsigned a[256];for(int i=0;i<256;i++)a[i]=i;for(int i=255;i>0;i--){s=s*1664525u+1013904223u;int j=(s>>8)%(i+1);unsigned t=a[i];a[i]=a[j];a[j]=t;}for(int i=0;i<512;i++)P[i]=a[i&255];}
static inline float h3(int x,int y,int z){return P[(P[(P[x&255]+y)&255]+z)&255]/127.5f-1;}
static float ns(float x,float y,float z){int i=floorf(x),j=floorf(y),k=floorf(z);float a=x-i,b=y-j,c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
  float r=0;for(int d=0;d<8;d++){int di=d&1,dj=d>>1&1,dk=d>>2;r+=h3(i+di,j+dj,k+dk)*(di?a:1-a)*(dj?b:1-b)*(dk?c:1-c);}return r;}
static float *u,*v,*w,*u2,*v2,*w2,*T,*T2,*p,*dv,*cx,*cy,*cz,*cm,*tA,*tB;
static void adv(float*o,const float*f,float dt,int mc){
  FOR3(0){long q=I(i,j,k);float x=i-.5f*dt*u[q],y=j-.5f*dt*v[q],z=k-.5f*dt*w[q];float a=smp(u,x,y,z),b=smp(v,x,y,z),c=smp(w,x,y,z);o[q]=smp(f,i-dt*a,j-dt*b,k-dt*c);}
  if(!mc)return;
  FOR3(0){long q=I(i,j,k);tA[q]=smp(o,i+dt*u[q],j+dt*v[q],k+dt*w[q]);}
  FOR3(0){long q=I(i,j,k);float x=cl(i-dt*u[q],0,X-1.001f),y=cl(j-dt*v[q],0,Y-1.001f),z=cl(k-dt*w[q],0,Z-1.001f);long b=I((int)x,(int)y,(int)z);float mn=1e9,mx=-1e9;for(int d=0;d<8;d++){float g=f[b+(d&1)+(d>>1&1)*(long)X+(d>>2)*XY];if(g<mn)mn=g;if(g>mx)mx=g;}
    tB[q]=cl(o[q]+.5f*(f[q]-tA[q]),mn,mx);}
  memcpy(o,tB,NN*4);}
int main(int c,char**a){int kind=atoi(a[1]),sd=atoi(a[2]),NF=atoi(a[3]),SUB=4,WARM=kind?0:64;float r0=atof(a[4]),burn=atof(a[5]),bu=atof(a[6]),tn=atof(a[7]);seed(sd);
  float**L[]={&u,&v,&w,&u2,&v2,&w2,&T,&T2,&p,&dv,&cx,&cy,&cz,&cm,&tA,&tB};for(int i=0;i<16;i++)*L[i]=al();
  FILE*f=fopen(a[8],"wb");double t0=omp_get_wtime();float dt=1.f/SUB;const float X0=X*.5f,Y0=5,Z0=Z*.5f;
  if(kind)FOR3(0){float x=i-X0,y=j-54,z=k-Z0,r=sqrtf(x*x+y*y*.8f+z*z),l=r+1e-3f,n=ns(x/l*1.8f+3,y/l*1.8f+9,z/l*1.8f+5)*.6f+ns(x/l*4+13,y/l*4,z/l*4+1)*.4f,e=1-sst(r0*(.62f+.5f*n),r0*(1+.5f*n),r);long q=I(i,j,k);T[q]=e;float sp=(3.4f+3.6f*n)*sst(r0*2,r0*.7f,r)*fminf(1,r/r0*1.4f);u[q]=x/l*sp;v[q]=y/l*sp+1.2f*e;w[q]=z/l*sp;}
  for(int fr=-WARM;fr<NF;fr++){
    for(int ss=0;ss<SUB;ss++){float t=fr+ss*dt;
      // 火元：形と強さが、ゆっくり変わりつづける
      if(!kind)FOR3(0){if(j>Y0+6)continue;long q=I(i,j,k);float x=i-X0,y=(j-Y0)*2.6f,z=k-Z0,an=.055f,n=ns(i*an+3,t*.10f+j*an,k*an+9)*.55f+ns(i*an*2.3f+13,t*.21f,k*an*2.3f+1)*.45f,r=sqrtf(x*x+z*z+y*y),s=sst(r0*(1.05f+1.1f*n),r0*(.45f+1.0f*n),r);if(s>0){if(T[q]<s)T[q]=s;v[q]+=(1.6f+1.5f*n-v[q])*s*.35f*dt*SUB*.5f;}}
      FOR3(1){long q=I(i,j,k);float A=.5f*(w[q+X]-w[q-X]-v[q+XY]+v[q-XY]),B=.5f*(u[q+XY]-u[q-XY]-w[q+1]+w[q-1]),C=.5f*(v[q+1]-v[q-1]-u[q+X]+u[q-X]);cx[q]=A;cy[q]=B;cz[q]=C;cm[q]=sqrtf(A*A+B*B+C*C);}
      FOR3(2){long q=I(i,j,k);float gx=cm[q+1]-cm[q-1],gy=cm[q+X]-cm[q-X],gz=cm[q+XY]-cm[q-XY],l=1/sqrtf(gx*gx+gy*gy+gz*gz+1e-8f);gx*=l;gy*=l;gz*=l;float d=fminf(1,T[q]*3+.12f),ep=.62f;
        u[q]+=dt*ep*d*(gy*cz[q]-gz*cy[q]);v[q]+=dt*(ep*d*(gz*cx[q]-gx*cz[q])+bu*T[q]*(1.2f-.35f*T[q]));w[q]+=dt*ep*d*(gx*cy[q]-gy*cx[q]);
        if(T[q]>.02f){float A=.09f,B=t*.16f;u[q]+=dt*tn*ns(i*A+B,j*A-B*2.2f,k*A+7);w[q]+=dt*tn*ns(i*A+5,j*A+17-B*2.2f,k*A+B);A=.21f;u[q]+=dt*tn*.7f*ns(i*A+B+40,j*A-B*4,k*A+17);w[q]+=dt*tn*.7f*ns(i*A+15,j*A+27-B*4,k*A+B);}}
      FOR3(1){long q=I(i,j,k);dv[q]=.5f*(u[q+1]-u[q-1]+v[q+X]-v[q-X]+w[q+XY]-w[q-XY])-(kind?.55f*expf(-t/4):.05f)*T[q];}
      float om=1.86f;for(int it=0;it<36;it++)for(int rb=0;rb<2;rb++){
        #pragma omp parallel for schedule(static)
        for(int k=1;k<Z-1;k++)for(int j=1;j<Y-1;j++){long q=I(1+((j+k+rb)&1),j,k),e=I(X-1,j,k);for(;q<e;q+=2){float r=(p[q+1]+p[q-1]+p[q+X]+p[q-X]+p[q+XY]+p[q-XY]-dv[q])*(1/6.f)-p[q];p[q]+=om*r;}}}
      FOR3(1){long q=I(i,j,k);u[q]-=.5f*(p[q+1]-p[q-1]);v[q]-=.5f*(p[q+X]-p[q-X]);w[q]-=.5f*(p[q+XY]-p[q-XY]);}
      adv(u2,u,dt,0);adv(v2,v,dt,0);adv(w2,w,dt,0);adv(T2,T,dt,1);float*q_;
      #define SW(A,B) q_=A;A=B;B=q_;
      SW(u,u2)SW(v,v2)SW(w,w2)SW(T,T2)
      float vd=expf(-dt*.035f);
      // 燃えつきる：外の空気に触れる所ほど早い
      FOR3(0){long q=I(i,j,k);u[q]*=vd;v[q]*=vd;w[q]*=vd;float o=0;if(i>2&&j>2&&k>2&&i<X-3&&j<Y-3&&k<Z-3)o=cl(1.1f-(T2[q-2]+T2[q+2]+T2[q-2*XY]+T2[q+2*XY])*.25f,0,1);float g=T[q]-dt*burn*(.35f+1.9f*o);int e=i<k?i:k,e2=(X-1-i<Z-1-k?X-1-i:Z-1-k);e=e<e2?e:e2;int e3=Y-1-j;if(e<6)g*=e/6.f;if(e3<20)g*=1-.25f*(1-e3/20.f);T[q]=g<0?0:g;}
    }
    if(fr<0)continue;
    // 正面から見た火の強さ：燃えている面（燃え方が半ばの所）を明るく、中は少し暗く
    float*O=calloc(RW*RH,4);
    #pragma omp parallel for schedule(dynamic,8)
    for(int y=0;y<RH;y++)for(int x=0;x<RW;x++){float gx=(x+.5f)/RW*X-.5f,gy=(1-(y+.5f)/RH)*132-.5f,s=0;for(float z=1;z<Z-1;z+=.5f){float q=smp(T,gx,gy,z);if(q<.01f)continue;float b=(q-.36f)/.20f;s+=.5f*(expf(-b*b)+.16f*q)*sst(0,.10f,q);}O[y*RW+x]=s;}
    fwrite(O,4,RW*RH,f);free(O);if(fr%8==0){float m=0,mv=0;int top=0;for(long q=0;q<NN;q++){if(T[q]>.05f){int j=q/X%Y;if(j>top)top=j;}if(v[q]>mv)mv=v[q];if(T[q]>m)m=T[q];}fprintf(stderr,"%d %.0fs T%.2f v%.2f 高さ%d\n",fr,omp_get_wtime()-t0,m,mv,top);}
  }
  fclose(f);return 0;}
