// 焼き付け用の計算：UV の塗りつぶし、縁までの距離、ノイズ
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
typedef float f;
// 三角形を UV 空間で塗る。tri: 三角番号(-1=空), bc: 重心座標
void raster(int W,int H,int n,const f*uv,int32_t*tri,f*bc){
  for(int i=0;i<W*H;i++)tri[i]=-1;
  for(int t=0;t<n;t++){const f*p=uv+t*6;f x0=p[0]*W-.5f,y0=p[1]*H-.5f,x1=p[2]*W-.5f,y1=p[3]*H-.5f,x2=p[4]*W-.5f,y2=p[5]*H-.5f;
    f d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(fabsf(d)<1e-9f)continue;f id=1/d;
    int ax=(int)floorf(fminf(x0,fminf(x1,x2))),bx=(int)ceilf(fmaxf(x0,fmaxf(x1,x2))),ay=(int)floorf(fminf(y0,fminf(y1,y2))),by=(int)ceilf(fmaxf(y0,fmaxf(y1,y2)));
    if(ax<0)ax=0;if(ay<0)ay=0;if(bx>=W)bx=W-1;if(by>=H)by=H-1;
    for(int y=ay;y<=by;y++)for(int x=ax;x<=bx;x++){f w1=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))*id,w2=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))*id,w0=1-w1-w2;
      const f e=-.0001f;int in=w0>=e&&w1>=e&&w2>=e;int k=y*W+x;
      if(in){tri[k]=t;bc[k*2]=w1;bc[k*2+1]=w2;}
    }}
}
static inline uint32_t hh(int x,int y,int z,uint32_t s){uint32_t h=s+(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)z*2147483647u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2246822519u;return h^(h>>13);}
static inline f h01(int x,int y,int z,uint32_t s){return (hh(x,y,z,s)&0xffffff)/16777215.f;}
static inline f sm(f t){return t*t*t*(t*(t*6-15)+10);}
static f vn(f x,f y,f z,uint32_t s){int i=(int)floorf(x),j=(int)floorf(y),k=(int)floorf(z);f u=sm(x-i),v=sm(y-j),w=sm(z-k);f r=0;for(int a=0;a<2;a++)for(int b=0;b<2;b++)for(int c=0;c<2;c++)r+=h01(i+a,j+b,k+c,s)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);return r;}
// fbm：P は m。fx,fy,fz は 1m あたりの細かさ
void fbm(int n,const f*P,f fx,f fy,f fz,int oct,uint32_t seed,f*out){
  #pragma omp parallel for schedule(static,4096)
  for(int i=0;i<n;i++){f a=.5f,r=0,q=0,x=P[i*3]*fx,y=P[i*3+1]*fy,z=P[i*3+2]*fz;for(int o=0;o<oct;o++){r+=a*vn(x+o*17.3f,y+o*9.1f,z+o*5.7f,seed+o);q+=a;a*=.5f;x*=2.03f;y*=2.03f;z*=2.03f;}out[i]=r/q;}}
// 粒（セルの中心までの距離と乱数）
void worley(int n,const f*P,f fr,uint32_t seed,f*d1,f*id){
  #pragma omp parallel for schedule(static,4096)
  for(int i=0;i<n;i++){f x=P[i*3]*fr,y=P[i*3+1]*fr,z=P[i*3+2]*fr;int a=(int)floorf(x),b=(int)floorf(y),c=(int)floorf(z);f m=9,q=0;for(int u=-1;u<2;u++)for(int v=-1;v<2;v++)for(int w=-1;w<2;w++){int p=a+u,r=b+v,s=c+w;f dx=p+h01(p,r,s,seed)-x,dy=r+h01(p,r,s,seed+1)-y,dz=s+h01(p,r,s,seed+2)-z,e=dx*dx+dy*dy+dz*dz;if(e<m){m=e;q=h01(p,r,s,seed+3);}}d1[i]=sqrtf(m);id[i]=q;}}
// いちばん近い「外向きの縁」までの距離（同じ部品の中だけ）。R より遠ければ R
typedef struct{int key,seg;}KS;static int cmp(const void*a,const void*b){int x=((KS*)a)->key,y=((KS*)b)->key;return x<y?-1:x>y;}
void edgedist(int n,const f*P,const int32_t*piece,int m,const f*E,const int32_t*ep,f R,f*out){
  const int HB=1<<20;f c=1/R;int cap=1<<16,nk=0;KS*K=malloc(cap*sizeof(KS));
  #define KEY(p,x,y,z) (int)(hh(x,y,z,(uint32_t)(p)*2654435761u)&(HB-1))
  for(int s=0;s<m;s++){const f*e=E+s*6;f L=sqrtf((e[3]-e[0])*(e[3]-e[0])+(e[4]-e[1])*(e[4]-e[1])+(e[5]-e[2])*(e[5]-e[2]));int k=(int)(L*c*2)+1,lx=1<<30,ly=0,lz=0;for(int i=0;i<=k;i++){f t=(f)i/k;int x=(int)floorf((e[0]+(e[3]-e[0])*t)*c),y=(int)floorf((e[1]+(e[4]-e[1])*t)*c),z=(int)floorf((e[2]+(e[5]-e[2])*t)*c);if(x==lx&&y==ly&&z==lz)continue;lx=x;ly=y;lz=z;if(nk==cap){cap*=2;K=realloc(K,cap*sizeof(KS));}K[nk].key=KEY(ep[s],x,y,z);K[nk++].seg=s;}}
  qsort(K,nk,sizeof(KS),cmp);int*st=malloc((HB+1)*sizeof(int));{int j=0;for(int h=0;h<=HB;h++){while(j<nk&&K[j].key<h)j++;st[h]=j;}}
  #pragma omp parallel for schedule(static,4096)
  for(int i=0;i<n;i++){const f*p=P+i*3;int x=(int)floorf(p[0]*c),y=(int)floorf(p[1]*c),z=(int)floorf(p[2]*c);f b=R*R;for(int u=-1;u<2;u++)for(int v=-1;v<2;v++)for(int w=-1;w<2;w++){int h=KEY(piece[i],x+u,y+v,z+w);for(int j=st[h];j<st[h+1];j++){int s=K[j].seg;if(ep[s]!=piece[i])continue;const f*e=E+s*6;f dx=e[3]-e[0],dy=e[4]-e[1],dz=e[5]-e[2],q=dx*dx+dy*dy+dz*dz,t=q>0?((p[0]-e[0])*dx+(p[1]-e[1])*dy+(p[2]-e[2])*dz)/q:0;t=t<0?0:t>1?1:t;f a=e[0]+dx*t-p[0],g=e[1]+dy*t-p[1],k=e[2]+dz*t-p[2],r=a*a+g*g+k*k;if(r<b)b=r;}}out[i]=sqrtf(b);}
  free(K);free(st);}
// 絵の外側へ色を広げる（継ぎ目が出ないように）
void dilate(int W,int H,int C,f*img,uint8_t*mask,int it){
  uint8_t*m2=malloc(W*H);for(int q=0;q<it;q++){memcpy(m2,mask,W*H);int ch=0;for(int y=0;y<H;y++)for(int x=0;x<W;x++){int k=y*W+x;if(mask[k])continue;f s[8]={0};int c=0;for(int v=-1;v<2;v++)for(int u=-1;u<2;u++){int a=x+u,b=y+v;if(a<0||b<0||a>=W||b>=H)continue;int j=b*W+a;if(mask[j]){c++;for(int i=0;i<C;i++)s[i]+=img[j*C+i];}}if(c){for(int i=0;i<C;i++)img[k*C+i]=s[i]/c;m2[k]=1;ch=1;}}memcpy(mask,m2,W*H);if(!ch)break;}free(m2);}
