// 弾が壁や地面に当たって噴き出す、粉と土の立体の流れを計算し、横と正面から見た絵を書き出す（自作。炎は flame.c、爆発は boom.c）
// 使い方: gcc -O3 -march=native -fopenmp -ffast-math jet.c -o /tmp/jet -lm && /tmp/jet 乱数 筋の数 開き(度) 速さ 落ちる強さ 出力
//   出力は 8 コマ × 横・正面 の 2 向き、1 コマ 96×96 × 3 の float（すけ具合、左右の傾き、上下の傾き）。並べて 1 枚にするのは pack_j.py
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
enum{X=88,Y=96,Z=88,R=96,NF=8};static const long NN=(long)X*Y*Z,XY=(long)X*Y;
#define I(i,j,k) ((long)(i)+(long)X*(j)+XY*(k))
#define FOR3(a) _Pragma("omp parallel for schedule(static)") for(int k=a;k<Z-(a);k++)for(int j=a;j<Y-(a);j++)for(int i=a;i<X-(a);i++)
static float*al(){return calloc(NN,4);}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float sst(float a,float b,float x){float t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static inline float smp(const float*f,float x,float y,float z){x=cl(x,0,X-1.001f);y=cl(y,0,Y-1.001f);z=cl(z,0,Z-1.001f);int i=x,j=y,k=z;float a=x-i,b=y-j,c=z-k;const float*q=f+I(i,j,k);
  float v0=(q[0]*(1-a)+q[1]*a)*(1-b)+(q[X]*(1-a)+q[X+1]*a)*b,v1=(q[XY]*(1-a)+q[XY+1]*a)*(1-b)+(q[XY+X]*(1-a)+q[XY+X+1]*a)*b;return v0*(1-c)+v1*c;}
static unsigned S;static float rnd(){S=S*1664525u+1013904223u;return (S>>8)/16777216.f;}
static float *u,*v,*w,*u2,*v2,*w2,*T,*T2,*p,*dv,*cx,*cy,*cz,*cm,*tA,*tB;
static void adv(float*o,const float*f,float dt,int mc){
  FOR3(0){long q=I(i,j,k);float x=i-.5f*dt*u[q],y=j-.5f*dt*v[q],z=k-.5f*dt*w[q];float a=smp(u,x,y,z),b=smp(v,x,y,z),c=smp(w,x,y,z);o[q]=smp(f,i-dt*a,j-dt*b,k-dt*c);}
  if(!mc)return;
  FOR3(0){long q=I(i,j,k);tA[q]=smp(o,i+dt*u[q],j+dt*v[q],k+dt*w[q]);}
  FOR3(0){long q=I(i,j,k);float x=cl(i-dt*u[q],0,X-1.001f),y=cl(j-dt*v[q],0,Y-1.001f),z=cl(k-dt*w[q],0,Z-1.001f);long b=I((int)x,(int)y,(int)z);float mn=1e9,mx=-1e9;for(int d=0;d<8;d++){float g=f[b+(d&1)+(d>>1&1)*(long)X+(d>>2)*XY];if(g<mn)mn=g;if(g>mx)mx=g;}
    tB[q]=cl(o[q]+.5f*(f[q]-tA[q]),mn,mx);}
  memcpy(o,tB,NN*4);}
int main(int c,char**a){S=atoi(a[1])*7919+17;int NJ=atoi(a[2]);float cone=atof(a[3])*.01745f,sp=atof(a[4]),gr=atof(a[5]);
  float**L[]={&u,&v,&w,&u2,&v2,&w2,&T,&T2,&p,&dv,&cx,&cy,&cz,&cm,&tA,&tB};for(int i=0;i<16;i++)*L[i]=al();FILE*f=fopen(a[6],"wb");
  // 噴き出す筋：小石のかたまりが、粉を引きながら飛ぶ。まん中ほど速い。太さと量はばらばら
  float J[96][8];for(int n=0;n<NJ;n++){float ph=rnd()*6.283f,th=cone*powf(rnd(),.75f);J[n][0]=sinf(th)*cosf(ph);J[n][1]=cosf(th);J[n][2]=sinf(th)*sinf(ph);J[n][3]=sp*(.30f+.95f*rnd()*rnd()+.25f*rnd())*(1.05f-.40f*th/cone);J[n][4]=1.3f+2.2f*rnd()*rnd();J[n][5]=.35f+.75f*rnd();J[n][6]=.16f+.20f*rnd();J[n][7]=5+9*rnd();}
  static const float FT[NF]={1.2f,2.6f,4.6f,7.6f,12,18.5f,28,42};float t=0,dt;int fr=0;
  while(fr<NF){dt=t<6?.2f:t<14?.4f:.7f;if(t+dt>FT[fr])dt=FT[fr]-t+1e-4f;
    for(int n=0;n<NJ;n++){float*g=J[n];if(t>g[7])continue;float k_=g[6],h0=g[3]*(1-expf(-k_*t))/k_,h1=g[3]*(1-expf(-k_*(t+dt)))/k_,vv=g[3]*expf(-k_*t),fa=1-t/g[7],sg=gr*t*t*.5f; // 先の場所と速さ
      float bx=X*.5f+g[0]*h0,by=1.5f+g[1]*h0-sg,bz=Z*.5f+g[2]*h0,ex=g[0]*(h1-h0),ey=g[1]*(h1-h0),ez=g[2]*(h1-h0),L2=ex*ex+ey*ey+ez*ez+1e-6f,rr=g[4]*(.80f+h0*.012f)*(.45f+.55f*fa),m=g[5]*(.12f+.88f*fa);if(by<0)continue;int ra=(int)(rr*2.2f+sqrtf(L2)+2);
      for(int k=(int)fmaxf(1,bz-ra);k<fminf(Z-1,bz+ra);k++)for(int j=(int)fmaxf(1,by-ra);j<fminf(Y-1,by+ra);j++)for(int i=(int)fmaxf(1,bx-ra);i<fminf(X-1,bx+ra);i++){float x=i-bx,y=j-by,z=k-bz,s_=cl((x*ex+y*ey+z*ez)/L2,0,1);x-=ex*s_;y-=ey*s_;z-=ez*s_;float d=(x*x+y*y+z*z)/(rr*rr);if(d>4)continue;float e=expf(-d*1.4f);long q=I(i,j,k);if(T[q]<m*e)T[q]=m*e;e*=cl(dt*3,0,1)*.8f;u[q]+=(g[0]*vv-u[q])*e;v[q]+=(g[1]*vv-v[q])*e;w[q]+=(g[2]*vv-w[q])*e;}}
    FOR3(1){long q=I(i,j,k);float A=.5f*(w[q+X]-w[q-X]-v[q+XY]+v[q-XY]),B=.5f*(u[q+XY]-u[q-XY]-w[q+1]+w[q-1]),C=.5f*(v[q+1]-v[q-1]-u[q+X]+u[q-X]);cx[q]=A;cy[q]=B;cz[q]=C;cm[q]=sqrtf(A*A+B*B+C*C);}
    FOR3(2){long q=I(i,j,k);float gx=cm[q+1]-cm[q-1],gy=cm[q+X]-cm[q-X],gz=cm[q+XY]-cm[q-XY],l=1/sqrtf(gx*gx+gy*gy+gz*gz+1e-8f);gx*=l;gy*=l;gz*=l;float ep=.55f*fminf(1,T[q]*4+.1f);
      u[q]+=dt*ep*(gy*cz[q]-gz*cy[q]);v[q]+=dt*(ep*(gz*cx[q]-gx*cz[q])-gr*.5f*fminf(T[q]*3,1));w[q]+=dt*ep*(gx*cy[q]-gy*cx[q]);}
    for(int k=0;k<Z;k++)for(int i=0;i<X;i++){v[I(i,0,k)]=0;v[I(i,1,k)]*=.5f;}
    FOR3(1){long q=I(i,j,k);dv[q]=.5f*(u[q+1]-u[q-1]+v[q+X]-v[q-X]+w[q+XY]-w[q-XY]);}
    float om=1.85f;for(int it=0;it<32;it++){for(int rb=0;rb<2;rb++){
      #pragma omp parallel for schedule(static)
      for(int k=1;k<Z-1;k++)for(int j=1;j<Y-1;j++){long q=I(1+((j+k+rb)&1),j,k),e=I(X-1,j,k);for(;q<e;q+=2){float r=(p[q+1]+p[q-1]+p[q+X]+p[q-X]+p[q+XY]+p[q-XY]-dv[q])*(1/6.f)-p[q];p[q]+=om*r;}}}
      for(int k=0;k<Z;k++)for(int i=0;i<X;i++)p[I(i,0,k)]=p[I(i,1,k)];}
    FOR3(1){long q=I(i,j,k);u[q]-=.5f*(p[q+1]-p[q-1]);v[q]-=.5f*(p[q+X]-p[q-X]);w[q]-=.5f*(p[q+XY]-p[q-XY]);}
    adv(u2,u,dt,0);adv(v2,v,dt,0);adv(w2,w,dt,0);adv(T2,T,dt,1);float*q_;
    #define SW(A,B) q_=A;A=B;B=q_;
    SW(u,u2)SW(v,v2)SW(w,w2)SW(T,T2)
    float vd=expf(-dt*.045f);FOR3(0){long q=I(i,j,k);u[q]*=vd;v[q]*=vd;w[q]*=vd;}
    t+=dt;if(t<FT[fr])continue;fr++;
    // 横（光線は Z の向き）と、正面（光線は壁の向き）。すけ具合と、見えている面の傾き（まわりより薄いほうへ向く）
    for(int vw=0;vw<2;vw++){float*O=calloc(R*R*3,4);
      #pragma omp parallel for schedule(dynamic,8)
      for(int y=0;y<R;y++)for(int x=0;x<R;x++){float s=0,nx=0,ny=0,tr=1;int D=vw?Y:Z;for(float d=D-1.5f;d>1;d-=.5f){float px,py,pz;if(vw){px=(x+.5f)/R*X-.5f;pz=(1-(y+.5f)/R)*Z-.5f;py=d;}else{px=(x+.5f)/R*X-.5f;py=(1-(y+.5f)/R)*Y-.5f;pz=d;}
          float q=smp(T,px,py,pz);if(q<.004f)continue;float h=2.2f,gx=smp(T,px-h,py,pz)-smp(T,px+h,py,pz),gy=vw?smp(T,px,py,pz-h)-smp(T,px,py,pz+h):smp(T,px,py-h,pz)-smp(T,px,py+h,pz),e=1-expf(-q*.55f);s+=q*.5f;float l=1/(fabsf(gx)+fabsf(gy)+.25f*q+.02f);nx+=gx*l*e*tr;ny+=gy*l*e*tr;tr*=1-e;}
        float A=1-tr;O[(y*R+x)*3]=s;O[(y*R+x)*3+1]=A>1e-4f?nx/A:0;O[(y*R+x)*3+2]=A>1e-4f?ny/A:0;}
      fwrite(O,4,R*R*3,f);free(O);}
    float m=0,mv=0,sm=0;int top=0;for(long q=0;q<NN;q++){sm+=T[q];if(T[q]>.03f){int j=q/X%Y;if(j>top)top=j;}if(v[q]>mv)mv=v[q];if(T[q]>m)m=T[q];}fprintf(stderr,"%d t%.1f T%.2f v%.2f 高さ%d 量%.0f\n",fr,t,m,mv,top,sm);
  }
  fclose(f);return 0;}
