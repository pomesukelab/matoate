// 地下ステージの焼き付け：当たり判定の表。歩ける所の地図（人と敵）、見えている床の高さ、置いた物の高さの地図（人）、岩までの距離の箱（弾とカメラ。1.5m ごと）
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
static signed char*WG,*WE;static int ww,wh;static float wx0,wz0;static unsigned char*WC; // WG 人の歩ける所、WE 敵の歩ける所（置いた大きな物をよける）。はしまでの長さ、10cm きざみ
#define WR 4
static signed char*wOut(const unsigned char*C,int w,int h){float*I=edt(C,0,w,h),*O=edt(C,1,w,h);signed char*G=malloc((size_t)ww*wh);for(int j=0;j<wh;j++)for(int i=0;i<ww;i++){size_t o=(size_t)j*2*w+i*2;float d=C[o]?(I[o]-.5f)/WR:-(O[o]-.5f)/WR;G[(size_t)j*ww+i]=(signed char)clampf(roundf(d*10),-127,127);}free(I);free(O);return G;}
// 道から続いている所だけを残す（B が 1 の所を歩く）
static unsigned char*reach(const unsigned char*B,int w,int h,float cell){unsigned char*C=calloc((size_t)w*h,1);int*Q=malloc(4*(size_t)w*h),qa=0,qb=0;for(int k=0;k<NF;k+=4){int i=(FS[k].x-hx0)/cell,j=(FS[k].z-hz0)/cell;size_t o=(size_t)j*w+i;if(B[o]&&!C[o]){C[o]=1;Q[qb++]=o;}}
  while(qa<qb){int o=Q[qa++],i=o%w,j=o/w;static const int d[4][2]={{1,0},{-1,0},{0,1},{0,-1}};for(int k=0;k<4;k++){int a=i+d[k][0],b=j+d[k][1];if(a<0||b<0||a>=w||b>=h)continue;int q=b*w+a;if(B[q]&&!C[q]){C[q]=1;Q[qb++]=q;}}}
  free(Q);return C;}
// 幅が r の 2 倍（ます目の数）より細い所を取りのぞく：はしから r より内側だけを残し、道から続く分を、また r だけ広げる（細いすきまに入って、出られなくならないように）
static unsigned char*opn(unsigned char*C,int w,int h,float r,float cell){float*I=edt(C,0,w,h);unsigned char*K=malloc((size_t)w*h);for(size_t i=0;i<(size_t)w*h;i++)K[i]=C[i]&&I[i]>=r;unsigned char*R=reach(K,w,h,cell);float*O=edt(R,1,w,h);for(size_t i=0;i<(size_t)w*h;i++)C[i]=C[i]&&O[i]<=r;free(I);free(K);free(R);free(O);return C;}
static float flr(float x,float z){float y;return deckY(x,z,&y)?y:floH(x,z);} // 仮の橋の上は、橋の床
static void walkMap(void){int r=WR,w=(hx-1)/2*r+1,h=(hz-1)/2*r+1;unsigned char*B=calloc((size_t)w*h,1);
  #pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<h;j++)for(int i=0;i<w;i++){float x=hx0+(float)i/r,z=hz0+(float)j/r;nea n=nearP(x,z);if(hypotf(x-n.x,z-n.z)>BB[0]+20)continue;float f=flr(x,z);if(f<pathY(x,z)-WALKD)continue;float gx=flr(x+.35f,z)-flr(x-.35f,z),gz=flr(x,z+.35f)-flr(x,z-.35f);if(hypotf(gx,gz)>.95f)continue;static const float H[5]={.5f,.9f,1.4f,2.0f,2.7f};int ok=1;for(int k=0;k<5&&ok;k++)if(fieldN(V(x,f+H[k],z),&n)<.06f)ok=0;B[(size_t)j*w+i]=ok;}
  WC=opn(reach(B,w,h,1.f/r),w,h,.65f*r,1.f/r);ww=(w-1)/2+1;wh=(h-1)/2+1;wx0=hx0;wz0=hz0;WG=wOut(WC,w,h);int t=0;for(size_t i=0;i<(size_t)w*h;i++)t+=WC[i];fprintf(stderr,"歩ける所 %.0f m2\n",t/(float)(r*r));free(B);}
// 見えている床の高さ：壁ぎわは、床が壁へなめらかに上がるので、できた形へ上から線を落として測る（足が埋まらないように）
static float*HV;static void seenFloor(const bvh*B,int n0){HV=malloc(4*(size_t)hx*hz);memcpy(HV,HG,4*(size_t)hx*hz);
  #pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<hz;j++)for(int i=0;i<hx;i++){float x=hx0+i*.5f,z=hz0+j*.5f,f=HG[j*hx+i];int a=clampf(i,0,ww-1),b=clampf(j,0,wh-1);{float y;if(deckY(x,z,&y)){HV[j*hx+i]=y;continue;}}if(WG[(size_t)b*ww+a]<-25)continue;v3 o=V(x,f+1.3f,z);if(field(o)<.02f)continue;float t=3,u,v;int h=bvhHit(B,o,V(0,-1,0),&t,&u,&v,0);if(h>=0)HV[j*hx+i]=clampf(o.y-t,f-.35f,f+.9f);}(void)n0;}
// 置いた物の高さの地図（人が乗る、ぶつかる）。.15m ごと、1 の高さは 1.25cm、地面から。地面から続いている部分だけで、すきまが 1.6m より広い所は下を通れる
#define DMS .15f
static unsigned char*DM;static int dw,dh;
static float hvA(float x,float z){float u=(x-hx0)*2,v=(z-hz0)*2;int i=clampf(u,0,hx-2),j=clampf(v,0,hz-2);u=clampf(u-i,0,1);v=clampf(v-j,0,1);const float*p=HV+j*hx+i;return mixf(mixf(p[0],p[1],u),mixf(p[hx],p[hx+1],u),v);}
static void decoMap(int t0,int t1){dw=(int)((ww-1)*.5f/DMS);dh=(int)((wh-1)*.5f/DMS);size_t C=(size_t)dw*dh;uint32_t*M=calloc(C,4);DM=calloc(C,1);const float st=DMS*.6f;
  for(int t=t0;t<t1;t++){if(W.m[t]&64||(W.m[t]&7)==6)continue;v3 a=W.v[W.i[t*3]].p,b=W.v[W.i[t*3+1]].p,c=W.v[W.i[t*3+2]].p;float cx=(a.x+b.x+c.x)/3,cz=(a.z+b.z+c.z)/3;int wi=clampf((cx-wx0)*2,0,ww-1),wj=clampf((cz-wz0)*2,0,wh-1);if(WG[(size_t)wj*ww+wi]<-35)continue;if(fminf(a.y,fminf(b.y,c.y))>floH(cx,cz)+4.5f)continue;
    float L=fmaxf(len(sub(b,a)),fmaxf(len(sub(c,a)),len(sub(c,b))));int n=(int)(L/st)+1;for(int i=0;i<=n;i++)for(int j=0;j<=n-i;j++){v3 p=add(a,add(mul(sub(b,a),(float)i/n),mul(sub(c,a),(float)j/n)));int u=(p.x-wx0)/DMS,v=(p.z-wz0)/DMS;if(u<0||v<0||u>=dw||v>=dh)continue;float y=p.y-hvA(p.x,p.z);if(y<0||y>=3.1f)continue;M[(size_t)v*dw+u]|=1u<<(int)(y*10);}}
  unsigned char*S=calloc(C,1);float*F=calloc(C,4);
  #pragma omp parallel for
  for(size_t q=0;q<C;q++){uint32_t m=M[q];if(!m)continue;float t=0;for(int e=0;e<31;e++)if(m>>e&1){float y=e*.1f+.06f;if(e*.1f-t<1.6f)t=y;else break;}F[q]=t<.09f?0:t;}
  #pragma omp parallel for schedule(dynamic,16)
  for(int j=0;j<dh;j++)for(int i=0;i<dw;i++){int a=clampf((i+.5f)*DMS*2,0,ww-1),b=clampf((j+.5f)*DMS*2,0,wh-1);S[(size_t)j*dw+i]=WG[(size_t)b*ww+a]>-6&&F[(size_t)j*dw+i]<1.f;}
  unsigned char*R=reach(S,dw,dh,DMS);long nz=0;for(int j=0;j<dh;j++)for(int i=0;i<dw;i++){size_t q=(size_t)j*dw+i;int a=clampf((i+.5f)*DMS*2,0,ww-1),b=clampf((j+.5f)*DMS*2,0,wh-1);int in=WG[(size_t)b*ww+a]>0;float f=F[q];if(in&&!R[q])f=fmaxf(f,3.05f);DM[q]=(unsigned char)clampf(f/.0125f+.5f,0,250);nz+=DM[q]>0;}
  // 敵がよける物：1.2m より高く、広さが .5m2 より大きいかたまり
  int w=(ww-1)*2+1,h=(wh-1)*2+1;unsigned char*E=malloc((size_t)w*h);memcpy(E,WC,(size_t)w*h);int*Q=malloc(4*C);unsigned char*D=calloc(C,1);for(size_t q0=0;q0<C;q0++){if(D[q0]||DM[q0]<96)continue;int qa=0,qb=0;Q[qb++]=q0;D[q0]=1;while(qa<qb){int o=Q[qa++],i=o%dw,j=o/dw;for(int v=-1;v<2;v++)for(int u=-1;u<2;u++){int a=i+u,b=j+v;if(a<0||b<0||a>=dw||b>=dh)continue;size_t q=(size_t)b*dw+a;if(!D[q]&&DM[q]>=96){D[q]=1;Q[qb++]=q;}}}
    if(qb*DMS*DMS<.5f)continue;for(int k=0;k<qb;k++){float x=(Q[k]%dw+.5f)*DMS,z=(Q[k]/dw+.5f)*DMS;int i=x*WR+.5f,j=z*WR+.5f;if(i>=0&&j>=0&&i<w&&j<h)E[(size_t)j*w+i]=0;}}
  if(NOE)for(int j=0;j<h;j++)for(int i=0;i<w;i++)if(E[(size_t)j*w+i]&&NOE(hx0+(float)i/WR,hz0+(float)j/WR))E[(size_t)j*w+i]=0;
  for(int k=0;k<NF;k++)for(int v=-3;v<=3;v++)for(int u=-3;u<=3;u++){int i=(FS[k].x-hx0)*WR+u,j=(FS[k].z-hz0)*WR+v;if(i>=0&&j>=0&&i<w&&j<h&&WC[(size_t)j*w+i])E[(size_t)j*w+i]=1;}
  unsigned char*E2=opn(reach(E,w,h,1.f/WR),w,h,.7f*WR,1.f/WR);WE=wOut(E2,w,h);long a=0,b=0;for(size_t i=0;i<(size_t)w*h;i++){a+=WC[i];b+=E2[i];}fprintf(stderr,"置いた物 %.0f m2　敵の歩ける所 %.0f / %.0f m2\n",nz*DMS*DMS,b/(float)(WR*WR),a/(float)(WR*WR));free(M);free(S);free(F);free(R);free(E);free(E2);free(Q);free(D);}
// 岩までの距離：8×8×8 の箱（はしの点は、となりと同じ値を持つ）
static short*BI;static signed char*BT;static int gbx,gby,gbz,gbn;static float gx0,gy0b,gz0;
#define GV 1.5f
static void distMap(void){gx0=x0;gy0b=gy0;gz0=z0;gbx=(int)((nx-1)*VX/(8*GV))+1;gby=(int)((ny-1)*VX/(8*GV))+1;gbz=(int)((nz-1)*VX/(8*GV))+1;int nb=gbx*gby*gbz;BI=malloc(2*nb);BT=malloc((size_t)729*nb);int cnt=0;
  signed char*T=malloc((size_t)729*nb);unsigned char*S=malloc(nb);
  #pragma omp parallel for schedule(dynamic,4)
  for(int b=0;b<nb;b++){int bi=b%gbx,bj=b/gbx%gby,bk=b/gbx/gby;int s=0;{int u=0;for(int e=0;e<27;e++){float d=field(V(gx0+(bi*8+e%3*4)*GV,gy0b+(bj*8+e/3%3*4)*GV,gz0+(bk*8+e/9*4)*GV));u|=fabsf(d)<8?4:d>0?1:2;if(u!=1&&u!=2)break;}if(u==1||u==2){S[b]=u;continue;}} // 岩の面から遠い箱は、27 か所だけで決める
    for(int k=0;k<9;k++)for(int i=0;i<9;i++){float x=gx0+(bi*8+i)*GV,z=gz0+(bk*8+k)*GV;nea n=nearP(x,z);for(int j=0;j<9;j++){v3 p=V(x,gy0b+(bj*8+j)*GV,z);float d=fieldN(p,&n);if(fabsf(d)<9){float e=.3f,g=len(V(field(V(x+e,p.y,z))-field(V(x-e,p.y,z)),fieldN(V(x,p.y+e,z),&n)-fieldN(V(x,p.y-e,z),&n),field(V(x,p.y,z+e))-field(V(x,p.y,z-e))))/(2*e);d/=clampf(g,.6f,3);}int q=(int)clampf(roundf(d*20),-127,127);T[(size_t)729*b+i+9*(j+9*k)]=q;if(q>-127)s|=1;if(q<127)s|=2;}}S[b]=s;}
  for(int b=0;b<nb;b++){if(S[b]==2)BI[b]=-1;else if(S[b]==1)BI[b]=-2;else{BI[b]=cnt;memcpy(BT+(size_t)729*cnt++,T+(size_t)729*b,729);}}gbn=cnt;free(T);free(S);fprintf(stderr,"距離の箱 %d / %d\n",cnt,nb);}
// ---- 見える区画：人が立てる所（目の高さと、後ろから見るカメラの高さ）から、四方八方へ線を飛ばし、どの区画の岩まで見えるかを区画ごとに調べる。
// ゲームは、いまの区画から見える所（VLO〜VHI）だけを描く。区画の分け方は pack.mjs と同じ（およそ 40m ごと）
static int VLO[64],VHI[64],VNC;
static void visMap(void){VNC=(int)lroundf(PL/(getenv("CL")?atof(getenv("CL")):20));if(VNC<1)VNC=1;if(VNC>64)VNC=64;static int M[64][64];memset(M,0,sizeof M);int n=0,st=6;long rays=0;
  #pragma omp parallel for schedule(dynamic,4) reduction(+:n,rays)
  for(int j=0;j<wh;j+=st)for(int i=0;i<ww;i+=st){if(WG[(size_t)j*ww+i]<=2)continue;float x=wx0+i*.5f,z=wz0+j*.5f,y=gy(x,z);nea q=nearP(x,z);int c=(int)(q.s/PL*VNC);if(c>=VNC)c=VNC-1;rng R={(uint32_t)(j*7919+i+1)};static const float H[4]={1.5f,3.6f,6.5f,11.f};
    for(int h=0;h<4;h++){v3 o=V(x,y+H[h],z);if(h&&field(o)<.35f)break;int N=h<2?520:260;n++;for(int k=0;k<N;k++){float u=rnr(&R,-1,1),a=rnf(&R)*6.2831853f,r=sqrtf(fmaxf(0,1-u*u));v3 d=V(r*cosf(a),u*.8f,r*sinf(a));d=nrm(d);float T=400,U,W_;int t=bvhHit(&BV,o,d,&T,&U,&W_,0);rays++;if(t<0)continue;v3 p=mad(o,d,T);float e=nearP(p.x,p.z).s;for(int g=-1;g<2;g++){int m=(int)((e+g*4)/PL*VNC);if(m>=0&&m<VNC){
      #pragma omp atomic
      M[c][m]++;}}}}}
  double all=0;for(int c=0;c<VNC;c++){int a=c,b=c;for(int m=0;m<VNC;m++)if(M[c][m]){if(m<a)a=m;if(m>b)b=m;}VLO[c]=a;VHI[c]=b;}
  {int a[64],b[64];memcpy(a,VLO,sizeof a);memcpy(b,VHI,sizeof b);for(int c=0;c<VNC;c++){for(int d=-1;d<2;d+=2)if(c+d>=0&&c+d<VNC){if(a[c+d]<VLO[c])VLO[c]=a[c+d];if(b[c+d]>VHI[c])VHI[c]=b[c+d];}all+=VHI[c]-VLO[c]+1;}} // となりの区画から見える所も足す（調べた線のすき間の分のゆとり）
  fprintf(stderr,"見える区画 平均 %.1f / %d（立つ所 %d、線 %ld 本）",all/VNC,VNC,n,rays);for(int c=0;c<VNC;c++)fprintf(stderr," %d-%d",VLO[c],VHI[c]);fprintf(stderr,"\n");if(getenv("VISM"))for(int c=0;c<VNC;c++){long t=0;for(int m=0;m<VNC;m++)t+=M[c][m];for(int m=0;m<VNC;m++)fprintf(stderr,"%7.0f",1e6*M[c][m]/fmax(1,t));fprintf(stderr,"\n");}}
