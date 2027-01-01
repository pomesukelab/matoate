#include <math.h>
#include <string.h>
// 点の画面の場所 (x,y,z 手前が大きい)、点の色、面 → 絵。裏向きの面は bk の色をまぜる
void ras(int n,const float*V,const float*C,int m,const int*T,int W,int H,float*I,float*Z,const float*bk,float bm){
  for(int t=0;t<m;t++){const int*q=T+t*3;const float*a=V+q[0]*3,*b=V+q[1]*3,*c=V+q[2]*3;float A=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(fabsf(A)<1e-9)continue;
    int x0=(int)floorf(fminf(a[0],fminf(b[0],c[0]))),x1=(int)ceilf(fmaxf(a[0],fmaxf(b[0],c[0]))),y0=(int)floorf(fminf(a[1],fminf(b[1],c[1]))),y1=(int)ceilf(fmaxf(a[1],fmaxf(b[1],c[1])));if(x0<0)x0=0;if(y0<0)y0=0;if(x1>W-1)x1=W-1;if(y1>H-1)y1=H-1;
    for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float px=x+.5f,py=y+.5f;float u=((b[0]-px)*(c[1]-py)-(b[1]-py)*(c[0]-px))/A,v=((c[0]-px)*(a[1]-py)-(c[1]-py)*(a[0]-px))/A,w=1-u-v;if(u<-1e-4||v<-1e-4||w<-1e-4)continue;float z=u*a[2]+v*b[2]+w*c[2];int k=y*W+x;if(z<=Z[k])continue;Z[k]=z;
      float f=A>0?bm:0;for(int i=0;i<3;i++)I[k*3+i]=(u*C[q[0]*3+i]+v*C[q[1]*3+i]+w*C[q[2]*3+i])*(1-f)+bk[i]*f;}}}
