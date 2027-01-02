// 声の道具（C）：DTW（2 つの声の時間合わせ）
#include <stdlib.h>
#include <math.h>
#include <string.h>
// D[n*m]：コマどうしのちがい。まっすぐ進む道を好み、たて・よこに進むと pen を足す。返り値は道の長さ
int dtw(const float*D,int n,int m,float pen,int*pi,int*pj){
  float*T=malloc(sizeof(float)*(size_t)(n+1)*(m+1));unsigned char*B=malloc((size_t)(n+1)*(m+1));
  for(size_t i=0;i<(size_t)(n+1)*(m+1);i++)T[i]=1e18f;T[0]=0;int W=m+1;
  for(int i=1;i<=n;i++)for(int j=1;j<=m;j++){float a=T[(i-1)*W+j-1],b=T[(i-1)*W+j]+pen,c=T[i*W+j-1]+pen;int q=0;if(b<a){a=b;q=1;}if(c<a){a=c;q=2;}T[i*W+j]=a+D[(i-1)*m+j-1];B[i*W+j]=q;}
  int i=n,j=m,k=0;while(i>0&&j>0){pi[k]=i-1;pj[k]=j-1;k++;int q=B[i*W+j];if(q==0){i--;j--;}else if(q==1)i--;else j--;}
  free(T);free(B);return k;}
