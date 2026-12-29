// 大きな炎（地面をなめる火の海、火炎放射の火の雲）の立体の流れを計算し、正面から見た「火の明るさ」と「すけ具合」の絵を書き出す（自作。小さい炎は flame.c、爆発は boom.c）
// 炎は、すすで向こうがほとんど見えない。見えている面が熱い所は黄色く、冷えた所は赤黒く、その上は黒いすすになる
// 使い方: gcc -O3 -march=native -fopenmp -ffast-math kaen.c -o /tmp/kaen -lm && /tmp/kaen 種類(0=地面の炎、くり返し 1=飛んでいく火の雲、1 回) 乱数 コマ数 出力 [名前=値 ...]
//   出力は 1 コマ R×R×2 の float（明るさ×すけ具合、すけ具合）。並べて 1 枚にするのは pack_k.py（ゲームに入れた絵の作り方も、そちらに書いてある）
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
static int X=192,Y=208,Z=96,R=256;static long NN,XY;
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
static float *u,*v,*w,*u2,*v2,*w2,*T,*T2,*S,*S2,*p,*dv,*cx,*cy,*cz,*cm,*tA,*tB;
static void adv(float*o,const float*f,float dt,int mc){
  FOR3(0){long q=I(i,j,k);float x=i-.5f*dt*u[q],y=j-.5f*dt*v[q],z=k-.5f*dt*w[q];float a=smp(u,x,y,z),b=smp(v,x,y,z),c=smp(w,x,y,z);o[q]=smp(f,i-dt*a,j-dt*b,k-dt*c);}
  if(!mc)return;
  FOR3(0){long q=I(i,j,k);tA[q]=smp(o,i+dt*u[q],j+dt*v[q],k+dt*w[q]);}
  FOR3(0){long q=I(i,j,k);float x=cl(i-dt*u[q],0,X-1.001f),y=cl(j-dt*v[q],0,Y-1.001f),z=cl(k-dt*w[q],0,Z-1.001f);long b=I((int)x,(int)y,(int)z);float mn=1e9,mx=-1e9;for(int d=0;d<8;d++){float g=f[b+(d&1)+(d>>1&1)*(long)X+(d>>2)*XY];if(g<mn)mn=g;if(g>mx)mx=g;}
    tB[q]=cl(o[q]+.5f*(f[q]-tA[q]),mn,mx);}
  memcpy(o,tB,NN*4);}
static int AC;static char**AV;static float arg(const char*n,float d){int L=strlen(n);for(int i=5;i<AC;i++)if(!strncmp(AV[i],n,L)&&AV[i][L]=='=')return atof(AV[i]+L+1);return d;}
int main(int c,char**a){AC=c;AV=a;int kind=atoi(a[1]),sd=atoi(a[2]),NF=atoi(a[3]);float g=arg("g",1);X=192*g;Y=(kind?192:208)*g;Z=(kind?160:104)*g;R=arg("R",256);NN=(long)X*Y*Z;XY=(long)X*Y;seed(sd);
  int SUB=arg("sub",4),WARM=kind?0:arg("warm",56);
  // r0：火元の半径　burn：燃えつきる速さ　bu：上がる強さ　tn：乱れ　ep：渦を保つ力　ex：ふくらみ　so：すすの量　sf：すすが消える速さ
  float r0=arg("r0",kind?30:62)*g,burn=arg("burn",kind?.030f:.034f),bu=arg("bu",kind?.16f:.42f)*g,tn=arg("tn",kind?1.1f:.55f)*g,ep=arg("ep",.6f)*g,ex=arg("ex",kind?.9f:.10f),so=arg("so",.05f),sf=arg("sf",.02f),kf=arg("kf",.10f)/g,ks=arg("ks",.10f)/g,fr0=arg("fr",.6f);
  float**L[]={&u,&v,&w,&u2,&v2,&w2,&T,&T2,&S,&S2,&p,&dv,&cx,&cy,&cz,&cm,&tA,&tB};for(int i=0;i<18;i++)*L[i]=al();
  FILE*f=fopen(a[4],"wb");double t0=omp_get_wtime();float dt=1.f/SUB;const float X0=X*.5f,Y0=4*g,Z0=Z*.5f;
  // 火の雲：はじめから、ちぎれかけた火の群れ。ふくらみながら渦を巻き、外から燃えつきて、ちぎれて消える
  if(kind){float cr=arg("cr",.55f),vi=arg("vi",5.5f)*g,vr=arg("vr",3.f)*g;FOR3(0){float x=(i-X0)/g,y=(j-Y*arg("cy",.44f))/g,z=(k-Z0)/g,r=sqrtf(x*x+y*y+z*z),l=r+1e-3f,n=ns(x/l*1.6f+3,y/l*1.6f+9,z/l*1.6f+5)*.6f+ns(x*.07f+13,y*.07f,z*.07f+1)*.5f+ns(x*.17f+3,y*.17f+5,z*.17f+1)*.3f,R0=r0/g,e=1-sst(R0*(.60f+.7f*n),R0*(1.0f+.7f*n),r),hl=ns(x*.095f+51,y*.095f+7,z*.095f+3)*.7f+ns(x*.23f+5,y*.23f+27,z*.23f+3)*.4f;e*=1-cr*sst(.0f,.45f,hl);long q=I(i,j,k);T[q]=e*1.02f;
    float B=sst(R0*2.2f,R0*.8f,r),A=.05f,C=.12f,sp=vr*fminf(1,r/R0*1.4f)*(1+.8f*n);u[q]=(vi*(ns(x*A+1,y*A+2,z*A+3)+.6f*ns(x*C+11,y*C+2,z*C+3))+x/l*sp)*B;v[q]=(vi*(ns(x*A+21,y*A+12,z*A+3)+.6f*ns(x*C+1,y*C+22,z*C+3))+y/l*sp)*B+1.0f*g*e;w[q]=(vi*(ns(x*A+41,y*A+2,z*A+33)+.6f*ns(x*C+1,y*C+42,z*C+13))+z/l*sp)*B;}}
  for(int fr=-WARM;fr<NF;fr++){
    for(int ss=0;ss<SUB;ss++){float t=fr+ss*dt;
      // 火元：いくつもの火の群れが、場所と強さを少しずつ変えながら燃える
      if(!kind)FOR3(0){if(j>Y0+12*g)continue;long q=I(i,j,k);float x=(i-X0)/g,y=fmaxf(0,(j-Y0)/g)*3.4f,z=(k-Z0)/g*1.35f,A=.048f,n=ns(i/g*A+3,t*.06f-j/g*.05f,k/g*A+9)*.62f+ns(i/g*A*2.6f+13,t*.13f-j/g*.11f,k/g*A*2.6f+1)*.42f+ns(i/g*.31f+3,t*.3f-j/g*.3f,k/g*.31f+1)*.22f-(j-Y0)/g*.035f,r=sqrtf(x*x+z*z+y*y)*g,s=sst(r0*1.06f,r0*.86f,r)*sst(-.32f,.14f,n);if(s>0){s*=1-.25f*sst(0,.5f,n)*(ns(i/g*.12f+7,t*.2f,k/g*.12f)*.5f+.5f);if(T[q]<s)T[q]+=(s-T[q])*.5f;v[q]+=((1.2f+1.6f*n)*g-v[q])*s*.2f*dt*2;S[q]*=1-s*.5f;}}
      FOR3(1){long q=I(i,j,k);float A=.5f*(w[q+X]-w[q-X]-v[q+XY]+v[q-XY]),B=.5f*(u[q+XY]-u[q-XY]-w[q+1]+w[q-1]),C=.5f*(v[q+1]-v[q-1]-u[q+X]+u[q-X]);cx[q]=A;cy[q]=B;cz[q]=C;cm[q]=sqrtf(A*A+B*B+C*C);}
      float tk=kind?tn*expf(-t/13)+.10f*g:tn,bk=kind?bu*(1-expf(-t/6)):bu;
      FOR3(2){long q=I(i,j,k);float gx=cm[q+1]-cm[q-1],gy=cm[q+X]-cm[q-X],gz=cm[q+XY]-cm[q-XY],l=1/sqrtf(gx*gx+gy*gy+gz*gz+1e-8f);gx*=l;gy*=l;gz*=l;float d=fminf(1,(T[q]+S[q])*3+.10f);
        u[q]+=dt*ep*d*(gy*cz[q]-gz*cy[q]);v[q]+=dt*(ep*d*(gz*cx[q]-gx*cz[q])+bk*(T[q]*(1.15f-.35f*T[q])+.10f*fminf(S[q],1)));w[q]+=dt*ep*d*(gx*cy[q]-gy*cx[q]);
        if(d>.14f){float A=.055f/g,B=t*.12f;u[q]+=dt*tk*ns(i*A+B,j*A-B*2.2f,k*A+7);v[q]+=dt*tk*.6f*ns(i*A+31,j*A-B*2.2f,k*A+3);w[q]+=dt*tk*ns(i*A+5,j*A+17-B*2.2f,k*A+B);A=.15f/g;u[q]+=dt*tk*.8f*ns(i*A+B+40,j*A-B*5,k*A+17);v[q]+=dt*tk*.5f*ns(i*A+11,j*A-B*5,k*A+23);w[q]+=dt*tk*.8f*ns(i*A+15,j*A+27-B*5,k*A+B);}}
      float ek=kind?ex*expf(-t/4.5f):ex;
      FOR3(1){long q=I(i,j,k);dv[q]=.5f*(u[q+1]-u[q-1]+v[q+X]-v[q-X]+w[q+XY]-w[q-XY])-ek*T[q];}
      float om=1.88f;for(int it=0;it<40;it++)for(int rb=0;rb<2;rb++){
        #pragma omp parallel for schedule(static)
        for(int k=1;k<Z-1;k++)for(int j=1;j<Y-1;j++){long q=I(1+((j+k+rb)&1),j,k),e=I(X-1,j,k);for(;q<e;q+=2){float r=(p[q+1]+p[q-1]+p[q+X]+p[q-X]+p[q+XY]+p[q-XY]-dv[q])*(1/6.f)-p[q];p[q]+=om*r;}}}
      FOR3(1){long q=I(i,j,k);u[q]-=.5f*(p[q+1]-p[q-1]);v[q]-=.5f*(p[q+X]-p[q-X]);w[q]-=.5f*(p[q+XY]-p[q-XY]);}
      if(!kind)FOR3(0){if(j<2)v[I(i,j,k)]=0;} // 地面
      adv(u2,u,dt,0);adv(v2,v,dt,0);adv(w2,w,dt,0);adv(T2,T,dt,1);adv(S2,S,dt,1);float*q_;
      #define SW(A,B) q_=A;A=B;B=q_;
      SW(u,u2)SW(v,v2)SW(w,w2)SW(T,T2)SW(S,S2)
      float vd=expf(-dt*(kind?.05f:.03f));
      // 燃えつきる：外の空気に触れる所ほど早い。冷えた分は、すすになる
      FOR3(0){long q=I(i,j,k);u[q]*=vd;v[q]*=vd;w[q]*=vd;float o=0;int D=3;if(i>=D&&j>=D&&k>=D&&i<X-D&&j<Y-D&&k<Z-D)o=cl(1.1f-(T2[q-D]+T2[q+D]+T2[q-D*XY]+T2[q+D*XY])*.25f,0,1);float d=dt*burn*(.30f+1.7f*o),h=T[q]-d;if(h<0)h=0;S[q]+=so*(T[q]-h)/burn*sst(.62f,.22f,T[q]);S[q]-=dt*sf*(.35f+S[q]);if(S[q]<0)S[q]=0;
        int e=i<k?i:k,e2=(X-1-i<Z-1-k?X-1-i:Z-1-k);e=e<e2?e:e2;int e3=Y-1-j;if(kind&&j<e3)e3=j;if(e<16*g){float b=e/(16*g);h*=.55f+.45f*b;S[q]*=.80f+.20f*b;if(e<4){h=0;S[q]=0;}}if(e3<24){h*=1-.3f*(1-e3/24.f);S[q]*=1-.3f*(1-e3/24.f);}T[q]=h;}
    }
    if(fr<0)continue;
    // 正面から見る：手前から順に、火の明るさとすけ具合を重ねる
    float*O=calloc((long)R*R*2,4);float pt=kind?0:arg("pitch",11)*.01745329f,cp=cosf(pt),sp=sinf(pt),yb=kind?0:arg("yb",12)*g; // 地面の炎は、立っている人の目の高さから、少し見下ろした形（足もとの手前のふちが丸く見える）。yb：絵の下の端から、火元のまん中まで
    #pragma omp parallel for schedule(dynamic,8)
    for(int y=0;y<R;y++)for(int x=0;x<R;x++){float gx=(x+.5f)/R*X-.5f,sy=(1-(y+.5f)/R)*X-.5f-yb,tr=1,E=0;
      for(float q0=-Z*.5f-20*g;q0<Z*.5f+40*g&&tr>.004f;q0+=.6f){float gy=kind?sy:Y0+sy*cp-q0*sp,gz=Z0-(kind?0:sy*sp)-q0*cp;if(gz>Z-2||gz<1)continue;if(!kind&&gy<Y0-1)break;if(gy>Y-2)continue;float q=smp(T,gx,gy,gz),s=smp(S,gx,gy,gz);if(q+s<.01f)continue;float h=sst(.02f,.30f,q),k=(kf*h*(.35f+q)+ks*s)*.6f,W=tr*(1-expf(-k)),e=sst(.10f,.95f,q);E+=W*powf(e,fr0)*(kf*h*(.35f+q))/(kf*h*(.35f+q)+ks*s+1e-6f);tr*=expf(-k);}
      O[(y*(long)R+x)*2]=E;O[(y*(long)R+x)*2+1]=1-tr;}
    fwrite(O,4,(long)R*R*2,f);free(O);if(fr%8==0){float m=0,mv=0,ms=0;int top=0;for(long q=0;q<NN;q++){if(T[q]>.05f){int j=q/X%Y;if(j>top)top=j;}if(v[q]>mv)mv=v[q];if(T[q]>m)m=T[q];if(S[q]>ms)ms=S[q];}fprintf(stderr,"%d %.0fs T%.2f S%.2f v%.2f 高さ%d/%d\n",fr,omp_get_wtime()-t0,m,ms,mv,top,Y);}
  }
  fclose(f);return 0;}
