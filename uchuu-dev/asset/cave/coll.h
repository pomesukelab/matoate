// 地下ステージの焼き付け：当たり判定の表。歩ける所の地図（はしまでの長さ。.5m ごと）と、岩までの距離の箱（弾とカメラ。1.5m ごと）
static float WALKD=2.6f; // 道よりこれより低い床（穴の底、深い水）へは、歩いて入れない
static void edt1(const float*f,float*d,int n,int*v,float*z){int k=0;v[0]=0;z[0]=-1e20f;z[1]=1e20f;for(int q=1;q<n;q++){float s;for(;;){s=((f[q]+(float)q*q)-(f[v[k]]+(float)v[k]*v[k]))/(2.f*(q-v[k]));if(s<=z[k]&&k>0)k--;else break;}k++;v[k]=q;z[k]=s;z[k+1]=1e20f;}k=0;for(int q=0;q<n;q++){while(z[k+1]<q)k++;d[q]=(float)(q-v[k])*(q-v[k])+f[v[k]];}}
static float*edt(const unsigned char*B,int on,int w,int h){float*D=malloc(4*(size_t)w*h);for(size_t i=0;i<(size_t)w*h;i++)D[i]=B[i]==on?0:1e12f;
  #pragma omp parallel
  {int n=w>h?w:h;float*f=malloc(4*n),*d=malloc(4*n),*z=malloc(4*(n+1));int*v=malloc(4*n);
    #pragma omp for
    for(int i=0;i<w;i++){for(int j=0;j<h;j++)f[j]=D[(size_t)j*w+i];edt1(f,d,h,v,z);for(int j=0;j<h;j++)D[(size_t)j*w+i]=d[j];}
    #pragma omp for
    for(int j=0;j<h;j++){edt1(D+(size_t)j*w,d,w,v,z);for(int i=0;i<w;i++)D[(size_t)j*w+i]=sqrtf(d[i]);}
    free(f);free(d);free(z);free(v);}
  return D;}
static signed char*WG;static int ww,wh;static float wx0,wz0; // 歩ける所の地図（10cm きざみ）
static void walkMap(void){int r=4,w=(hx-1)/2*r+1,h=(hz-1)/2*r+1;unsigned char*B=calloc((size_t)w*h,1);
  #pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<h;j++)for(int i=0;i<w;i++){float x=hx0+(float)i/r,z=hz0+(float)j/r;nea n=nearP(x,z);if(hypotf(x-n.x,z-n.z)>BB[0]+20)continue;float f=floH(x,z);if(f<pathY(x,z)-WALKD)continue;float gx=floH(x+.35f,z)-floH(x-.35f,z),gz=floH(x,z+.35f)-floH(x,z-.35f);if(hypotf(gx,gz)>.95f)continue;static const float H[5]={.5f,.9f,1.4f,2.0f,2.7f};int ok=1;for(int k=0;k<5&&ok;k++)if(fieldN(V(x,f+H[k],z),&n)<.06f)ok=0;B[(size_t)j*w+i]=ok;}
  // 道から続いている所だけ
  unsigned char*C=calloc((size_t)w*h,1);int*Q=malloc(4*(size_t)w*h),qa=0,qb=0;for(int k=0;k<NF;k+=8){int i=(FS[k].x-hx0)*r,j=(FS[k].z-hz0)*r;size_t o=(size_t)j*w+i;if(B[o]&&!C[o]){C[o]=1;Q[qb++]=o;}}
  while(qa<qb){int o=Q[qa++],i=o%w,j=o/w;static const int d[4][2]={{1,0},{-1,0},{0,1},{0,-1}};for(int k=0;k<4;k++){int a=i+d[k][0],b=j+d[k][1];if(a<0||b<0||a>=w||b>=h)continue;int q=b*w+a;if(B[q]&&!C[q]){C[q]=1;Q[qb++]=q;}}}
  float*I=edt(C,0,w,h),*O=edt(C,1,w,h);ww=(w-1)/2+1;wh=(h-1)/2+1;wx0=hx0;wz0=hz0;WG=malloc((size_t)ww*wh);for(int j=0;j<wh;j++)for(int i=0;i<ww;i++){size_t o=(size_t)j*2*w+i*2;float d=C[o]?(I[o]-.5f)/r:-(O[o]-.5f)/r;WG[(size_t)j*ww+i]=(signed char)clampf(roundf(d*10),-127,127);}
  int t=0;for(size_t i=0;i<(size_t)w*h;i++)t+=C[i];fprintf(stderr,"歩ける所 %.0f m2\n",t/(float)(r*r));free(B);free(C);free(Q);free(I);free(O);}
// 岩までの距離：8×8×8 の箱（はしの点は、となりと同じ値を持つ）
static short*BI;static signed char*BT;static int gbx,gby,gbz,gbn;static float gx0,gy0b,gz0;
#define GV 1.5f
static void distMap(void){gx0=x0;gy0b=gy0;gz0=z0;gbx=(int)((nx-1)*VX/(8*GV))+1;gby=(int)((ny-1)*VX/(8*GV))+1;gbz=(int)((nz-1)*VX/(8*GV))+1;int nb=gbx*gby*gbz;BI=malloc(2*nb);BT=malloc((size_t)729*nb);int cnt=0;
  signed char*T=malloc((size_t)729*nb);unsigned char*S=malloc(nb);
  #pragma omp parallel for schedule(dynamic,4)
  for(int b=0;b<nb;b++){int bi=b%gbx,bj=b/gbx%gby,bk=b/gbx/gby;int s=0;{int u=0;for(int e=0;e<27;e++){float d=field(V(gx0+(bi*8+e%3*4)*GV,gy0b+(bj*8+e/3%3*4)*GV,gz0+(bk*8+e/9*4)*GV));u|=fabsf(d)<8?4:d>0?1:2;if(u!=1&&u!=2)break;}if(u==1||u==2){S[b]=u;continue;}} // 岩の面から遠い箱は、27 か所だけで決める
    for(int k=0;k<9;k++)for(int i=0;i<9;i++){float x=gx0+(bi*8+i)*GV,z=gz0+(bk*8+k)*GV;nea n=nearP(x,z);for(int j=0;j<9;j++){v3 p=V(x,gy0b+(bj*8+j)*GV,z);float d=fieldN(p,&n);if(fabsf(d)<9){float e=.3f,g=len(V(field(V(x+e,p.y,z))-field(V(x-e,p.y,z)),fieldN(V(x,p.y+e,z),&n)-fieldN(V(x,p.y-e,z),&n),field(V(x,p.y,z+e))-field(V(x,p.y,z-e))))/(2*e);d/=clampf(g,.6f,3);}int q=(int)clampf(roundf(d*20),-127,127);T[(size_t)729*b+i+9*(j+9*k)]=q;if(q>-127)s|=1;if(q<127)s|=2;}}S[b]=s;}
  for(int b=0;b<nb;b++){if(S[b]==2)BI[b]=-1;else if(S[b]==1)BI[b]=-2;else{BI[b]=cnt;memcpy(BT+(size_t)729*cnt++,T+(size_t)729*b,729);}}gbn=cnt;free(T);free(S);fprintf(stderr,"距離の箱 %d / %d\n",cnt,nb);}
