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
static unsigned char*reach(const unsigned char*B,int w,int h,float cell){unsigned char*C=calloc((size_t)w*h,1);int*Q=malloc(4*(size_t)w*h),qa=0,qb=0;for(int k=0;k<NF0;k+=4){int i=(FS[k].x-hx0)/cell,j=(FS[k].z-hz0)/cell;size_t o=(size_t)j*w+i;if(B[o]&&!C[o]){C[o]=1;Q[qb++]=o;}}
  while(qa<qb){int o=Q[qa++],i=o%w,j=o/w;static const int d[4][2]={{1,0},{-1,0},{0,1},{0,-1}};for(int k=0;k<4;k++){int a=i+d[k][0],b=j+d[k][1];if(a<0||b<0||a>=w||b>=h)continue;int q=b*w+a;if(B[q]&&!C[q]){C[q]=1;Q[qb++]=q;}}}
  free(Q);return C;}
// 幅が r の 2 倍（ます目の数）より細い所を取りのぞく：はしから r より内側だけを残し、道から続く分を、また r だけ広げる（細いすきまに入って、出られなくならないように）
static unsigned char*opn(unsigned char*C,int w,int h,float r,float cell){float*I=edt(C,0,w,h);unsigned char*K=malloc((size_t)w*h);for(size_t i=0;i<(size_t)w*h;i++)K[i]=C[i]&&I[i]>=r;unsigned char*R=reach(K,w,h,cell);float*O=edt(R,1,w,h);for(size_t i=0;i<(size_t)w*h;i++)C[i]=C[i]&&O[i]<=r;free(I);free(K);free(R);free(O);return C;}
static float flr(float x,float z){float y;return deckY(x,z,&y)?y:floH(x,z);} // 仮の橋の上は、橋の床
static void walkMap(const bvh*B0){int r=WR,w=(hx-1)/2*r+1,h=(hz-1)/2*r+1;unsigned char*B=calloc((size_t)w*h,1);
  #pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<h;j++)for(int i=0;i<w;i++){float x=hx0+(float)i/r,z=hz0+(float)j/r;nea n=nearP(x,z);if(hypotf(x-n.x,z-n.z)>BB[0]+20)continue;float f=flr(x,z);{float y=pathY(x,z);if(LOWY)y=LOWY(x,z,y);if(f<y-WALKD)continue;}if(WLV&&WLV(x,z)-f>1.05f)continue;float gx=flr(x+.35f,z)-flr(x-.35f,z),gz=flr(x,z+.35f)-flr(x,z-.35f);if(hypotf(gx,gz)>.95f)continue;static const float H[5]={.5f,.9f,1.4f,2.0f,2.7f};int ok=1;for(int k=0;k<5&&ok;k++)if(fieldN(V(x,f+H[k],z),&n)<.06f)ok=0;
    // できた形（1.4m きざみなので、式の形とは .3m ほどずれる）でも確かめる：頭の高さで岩まで .25m、真上は 2.8m。カメラの元の点が岩に入らないように
    if(ok&&(fieldN(V(x,f+1.6f,z),&n)<1.1f||fieldN(V(x,f+2.6f,z),&n)<1.1f)){float t=1.5f,u,v;if(bvhHit(B0,V(x,f+1.3f,z),V(0,1,0),&t,&u,&v,1)>=0)ok=0;for(int k=0;k<16&&ok;k++){float a=(k&7)*.7853982f;t=.25f;if(bvhHit(B0,V(x,f+(k<8?1.6f:2.6f),z),V(cosf(a),0,sinf(a)),&t,&u,&v,1)>=0)ok=0;}}
    B[(size_t)j*w+i]=ok;}
  WC=opn(reach(B,w,h,1.f/r),w,h,.65f*r,1.f/r);ww=(w-1)/2+1;wh=(h-1)/2+1;wx0=hx0;wz0=hz0;WG=wOut(WC,w,h);int t=0;for(size_t i=0;i<(size_t)w*h;i++)t+=WC[i];fprintf(stderr,"歩ける所 %.0f m2",t/(float)(r*r));free(B);
  for(int l=0;l<NLN;l++){int a=0,b=0,w0=0;for(int i=LN[l].a;i<=LN[l].b;i++){int u=(FS[i].x-hx0)*r+.5f,v=(FS[i].z-hz0)*r+.5f;a++;if(WC[(size_t)v*w+u]){b++;w0=0;}else if(++w0==6){float x=FS[i].x,z=FS[i].z,f=flr(x,z);nea n=nearP(x,z);fprintf(stderr,"\n  道 %d の %.0fm（%.0f, %.0f）が通れない：床 %.1f 道 %.1f 水 %.1f 坂 %.2f %.2f 広さ",l,FS[i].u-LN[l].u0,x,z,f,FS[i].y,WLV?WLV(x,z):-999.f,flr(x+.35f,z)-flr(x-.35f,z),flr(x,z+.35f)-flr(x,z-.35f));for(int k=1;k<8;k++)fprintf(stderr," %.1f",fieldN(V(x,f+k*.5f,z),&n));}}fprintf(stderr,l?"、%d番 %.0f%%":"　道の通れる割合 %d番 %.0f%%",l,100.f*b/a);}fprintf(stderr,"\n");}
// 見えている床の高さ：壁ぎわは、床が壁へなめらかに上がるので、できた形へ上から線を落として測る（足が埋まらないように）
static float*HV;static void seenFloor(const bvh*B,int n0){HV=malloc(4*(size_t)hx*hz);memcpy(HV,HG,4*(size_t)hx*hz);
  #pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<hz;j++)for(int i=0;i<hx;i++){float x=hx0+i*.5f,z=hz0+j*.5f,f=HG[j*hx+i];int a=clampf(i,0,ww-1),b=clampf(j,0,wh-1);{float y;if(deckY(x,z,&y)){HV[j*hx+i]=y;continue;}}if(WG[(size_t)b*ww+a]<-25)continue;v3 o=V(x,f+1.3f,z);if(field(o)<.02f)continue;float t=3,u,v;int h=bvhHit(B,o,V(0,-1,0),&t,&u,&v,0);if(h>=0)HV[j*hx+i]=clampf(o.y-t,f-.35f,f+.9f);}(void)n0;}
// 置いた物の高さの地図（人が乗る、ぶつかる）。.15m ごと、1 の高さは 1.25cm、地面から。地面から続いている部分だけで、すきまが 1.6m より広い所は下を通れる
#define DMS .15f
static unsigned char*DM;static int dw,dh;
static float hvA(float x,float z){float u=(x-hx0)*2,v=(z-hz0)*2;int i=clampf(u,0,hx-2),j=clampf(v,0,hz-2);u=clampf(u-i,0,1);v=clampf(v-j,0,1);const float*p=HV+j*hx+i;return mixf(mixf(p[0],p[1],u),mixf(p[hx],p[hx+1],u),v);}
#define CWG(i,j) WG[(size_t)clampf(((j)+.5f)*DMS*2,0,wh-1)*ww+(int)clampf(((i)+.5f)*DMS*2,0,ww-1)]
#define CIN(q,i,j) (CWG(i,j)>-6)
// 半径 .3m の円で、広げてから縮める
static void dClose(float*F){static const int O[13][2]={{0,0},{1,0},{-1,0},{0,1},{0,-1},{1,1},{1,-1},{-1,1},{-1,-1},{2,0},{-2,0},{0,2},{0,-2}};float*A=malloc((size_t)dw*dh*4);
  #define DSC for(int k=0;k<13;k++){int a=i+O[k][0],b=j+O[k][1];if(a<0||b<0||a>=dw||b>=dh)continue;size_t p=(size_t)b*dw+a;
  #pragma omp parallel for
  for(int j=0;j<dh;j++)for(int i=0;i<dw;i++){float v=0;DSC v=fmaxf(v,F[p]);}A[(size_t)j*dw+i]=v;}
  #pragma omp parallel for
  for(int j=0;j<dh;j++)for(int i=0;i<dw;i++){float v=1e9f;DSC v=fminf(v,A[p]);}size_t q=(size_t)j*dw+i;if(v>F[q])F[q]=v;}free(A);}
// 道から行けて、もどっても来られる所だけを残し、ほかは入れないように 3m より高くする（中が空の柱、根と岩にかこまれた穴など）。
// ゲームの人の動き（part_atari.js）に合わせる：S = 足もとの高さ（まわり 1 ますのいちばん高い所）、A = 体（半径 .32m）が触れる高さ。A が S より .5m 高い所には立てない（押し出される）。
// 跳ぶと 1.97m 上がり、そのとき .5m の段に上がれる。行く方は 2.45m まで（多めに）、もどる方は 1.6m まで（少なめに）で数える
#define DR 6
static void dKeep(float*F){size_t C=(size_t)dw*dh;float*Y=malloc(C*4),*A=malloc(C*4),*S=malloc(C*4);int*L=calloc(C,4),*Q=malloc(4*C);
  #pragma omp parallel for schedule(dynamic,16)
  for(int j=0;j<dh;j++)for(int i=0;i<dw;i++){size_t q=(size_t)j*dw+i;Y[q]=A[q]=S[q]=1e9f;if(!CIN(q,i,j))continue;float s=0,a=0;for(int v=-2;v<=2;v++)for(int u=-2;u<=2;u++){int x=i+u,y=j+v;if(x<0||y<0||x>=dw||y>=dh)continue;float f=F[(size_t)y*dw+x];a=fmaxf(a,f);if(abs(u)<2&&abs(v)<2)s=fmaxf(s,f);}
    float h=hvA(wx0+(i+.5f)*DMS,wz0+(j+.5f)*DMS);A[q]=a+h;S[q]=s+h;if(s<3.f&&a<=s+.5f&&CWG(i,j)>=4)Y[q]=s+h;} // Y：立てる所の高さ。人のまん中は、歩ける所のふちから .5m より内がわにしか行けない（clampB）
  // つづいて歩ける所ごとに番号を付ける。1 = 道のある所
  int nl=1;static const int d[4][2]={{1,0},{-1,0},{0,1},{0,-1}};
  #define FLD(q0,l) {int qa=0,qb=0;Q[qb++]=q0;L[q0]=l;while(qa<qb){int o=Q[qa++],i=o%dw,j=o/dw;for(int k=0;k<4;k++){int a=i+d[k][0],b=j+d[k][1];if(a<0||b<0||a>=dw||b>=dh)continue;int q=b*dw+a;if(L[q]||Y[q]>1e8f||fabsf(Y[q]-Y[o])>.5f)continue;L[q]=l;Q[qb++]=q;}}}
  for(int k=0;k<NF;k+=4){int i=(FS[k].x-wx0)/DMS,j=(FS[k].z-wz0)/DMS;if(i<0||j<0||i>=dw||j>=dh)continue;int q=j*dw+i;if(!L[q]&&Y[q]<1e8f)FLD(q,1);}
  for(size_t q=0;q<C;q++)if(!L[q]&&Y[q]<1e8f){nl++;FLD(q,nl);}
  // ほかの所とのつながり。g[0]：a から b へ行ける（多めに）、g[1]：b から a へもどれる（少なめに）
  typedef struct{int a,b;}ed;ed*G[2]={0,0};size_t ng[2]={0,0},cg[2]={0,0};
  #define ADE(t,p,q) {if(!ng[t]||G[t][ng[t]-1].a!=(p)||G[t][ng[t]-1].b!=(q)){if(ng[t]==cg[t]){cg[t]=cg[t]*2+4096;G[t]=realloc(G[t],cg[t]*sizeof(ed));}G[t][ng[t]++]=(ed){p,q};}}
  for(size_t q=0;q<C;q++){if(L[q]<2)continue;int i=q%dw,j=q/dw;
    for(int v=-DR;v<=DR;v++)for(int u=-DR;u<=DR;u++){int x=i+u,y=j+v;if(x<0||y<0||x>=dw||y>=dh)continue;size_t o=(size_t)y*dw+x;if(!L[o]||L[o]==L[q])continue;if(Y[q]-Y[o]<2.45f)ADE(0,L[o],L[q]);}
    char V[2*DR+1][2*DR+1]={0};int R[(2*DR+1)*(2*DR+1)][2],a=0,b=0;R[b][0]=0;R[b++][1]=0;V[DR][DR]=1;while(a<b){int u=R[a][0],v=R[a++][1];size_t o=(size_t)(j+v)*dw+i+u;if(L[o]&&L[o]!=L[q]&&Y[o]-Y[q]<1.6f)ADE(1,L[o],L[q]);
      for(int k=0;k<4;k++){int x=u+d[k][0],y=v+d[k][1];if(x<-DR||y<-DR||x>DR||y>DR||V[y+DR][x+DR]||i+x<0||j+y<0||i+x>=dw||j+y>=dh)continue;V[y+DR][x+DR]=1;if(A[(size_t)(j+y)*dw+i+x]<Y[q]+2.1f){R[b][0]=x;R[b++][1]=y;}}}}
  unsigned char*K[2];for(int t=0;t<2;t++){K[t]=calloc(nl+1,1);K[t][1]=1;for(int c=1;c;){c=0;for(size_t e=0;e<ng[t];e++)if(K[t][G[t][e].a]&&!K[t][G[t][e].b])K[t][G[t][e].b]=c=1;}}
  // 立てない所（段のふち、岩の横、せまい穴の底）は、そこから残す所へ跳んで出られるときだけ、そのままの高さ
  long nr=0;unsigned char*Z=calloc(C,1);
  #pragma omp parallel for schedule(dynamic,16) reduction(+:nr)
  for(int j=0;j<dh;j++)for(int i=0;i<dw;i++){size_t q=(size_t)j*dw+i;if(CWG(i,j)<0||F[q]>=3.f)continue;int g=0;if(L[q])g=K[0][L[q]]&&K[1][L[q]];else{float y0=F[q]+hvA(wx0+(i+.5f)*DMS,wz0+(j+.5f)*DMS);char V[2*DR+1][2*DR+1]={0};int R[(2*DR+1)*(2*DR+1)][2],a=0,b=0;R[b][0]=0;R[b++][1]=0;V[DR][DR]=1;while(a<b&&!g){int u=R[a][0],v=R[a++][1],l=L[(size_t)(j+v)*dw+i+u];if(l&&K[0][l]&&K[1][l]&&Y[(size_t)(j+v)*dw+i+u]-y0<1.6f)g=1;
      for(int k=0;k<4;k++){int x=u+d[k][0],y=v+d[k][1];if(x<-DR||y<-DR||x>DR||y>DR||V[y+DR][x+DR]||i+x<0||j+y<0||i+x>=dw||j+y>=dh)continue;V[y+DR][x+DR]=1;if(S[(size_t)(j+y)*dw+i+x]<y0+2.f){R[b][0]=x;R[b++][1]=y;}}}}
    if(!g){Z[q]=1;nr++;}}
  for(size_t q=0;q<C;q++)if(Z[q])F[q]=fmaxf(F[q],3.05f);
  int n0=0,n1=0;for(int l=2;l<=nl;l++){n0+=!K[0][l];n1+=K[0][l]&&!K[1][l];}fprintf(stderr,"はなれた所 %d（行けない %d、もどれない %d）、ふさいだ所 %.0f m2\n",nl-1,n0,n1,nr*DMS*DMS);
  {float*M=calloc(nl+1,12);for(size_t q=0;q<C;q++)if(L[q]&&!(K[0][L[q]]&&K[1][L[q]])){float*m=M+L[q]*3;m[0]+=DMS*DMS;m[1]+=(q%dw)*DMS*DMS*DMS;m[2]+=(q/dw)*DMS*DMS*DMS;}for(int l=2;l<=nl;l++)if(M[l*3]>4)fprintf(stderr,"  広くふさいだ所 %.0f m2 (%.1f, %.1f)%s\n",M[l*3],wx0+M[l*3+1]/M[l*3],wz0+M[l*3+2]/M[l*3],K[0][l]?"":" 行けない");free(M);} // 4m2 より広ければ、置いた物が道をふさいでいないか確かめる
  for(int t=0;t<2;t++){free(K[t]);free(G[t]);}free(Y);free(A);free(S);free(L);free(Q);free(Z);}
static void decoMap(int t0,int t1){dw=(int)((ww-1)*.5f/DMS);dh=(int)((wh-1)*.5f/DMS);size_t C=(size_t)dw*dh;uint32_t*M=calloc(C,4);DM=calloc(C,1);const float st=DMS*.6f;
  for(int t=t0;t<t1;t++){if(W.m[t]&64||(W.m[t]&7)==6)continue;v3 a=W.v[W.i[t*3]].p,b=W.v[W.i[t*3+1]].p,c=W.v[W.i[t*3+2]].p;float cx=(a.x+b.x+c.x)/3,cz=(a.z+b.z+c.z)/3;int wi=clampf((cx-wx0)*2,0,ww-1),wj=clampf((cz-wz0)*2,0,wh-1);if(WG[(size_t)wj*ww+wi]<-35)continue;if(fminf(a.y,fminf(b.y,c.y))>floH(cx,cz)+4.5f)continue;
    float L=fmaxf(len(sub(b,a)),fmaxf(len(sub(c,a)),len(sub(c,b))));int n=(int)(L/st)+1;for(int i=0;i<=n;i++)for(int j=0;j<=n-i;j++){v3 p=add(a,add(mul(sub(b,a),(float)i/n),mul(sub(c,a),(float)j/n)));int u=(p.x-wx0)/DMS,v=(p.z-wz0)/DMS;if(u<0||v<0||u>=dw||v>=dh)continue;float y=p.y-hvA(p.x,p.z);if(y<0||y>=3.1f)continue;M[(size_t)v*dw+u]|=1u<<(int)(y*10);}}
  // F：足もとから 1.6m より広いすきまがあくまでに積まれた高さ。T：そのすきまの上の面（中が空の岩では、その天ぺん）
  unsigned char*S=calloc(C,1);float*F=calloc(C,4),*T=calloc(C,4);
  #pragma omp parallel for
  for(size_t q=0;q<C;q++){uint32_t m=M[q];if(!m)continue;float t=0;for(int e=0;e<31;e++)if(m>>e&1){float y=e*.1f+.06f;if(e*.1f-t<1.6f)t=y;else{T[q]=y;break;}}F[q]=t<.09f?0:t;}
  // 歩いて行けない低い所のうち、上に面のある所は、中が空の岩の中：天ぺんの高さにする
  #pragma omp parallel for schedule(dynamic,16)
  for(int j=0;j<dh;j++)for(int i=0;i<dw;i++){size_t q=(size_t)j*dw+i;S[q]=CIN(q,i,j)&&F[q]<1.f;}
  unsigned char*R=reach(S,dw,dh,DMS);for(size_t q=0;q<C;q++)if(S[q]&&!R[q]&&T[q]>0)F[q]=T[q];free(R);free(T);
  // 体の入らない細いすきま（幅 .6m より細い所）は、両わきの低いほうの高さまでうめる：飛ばされてはまると、出られなくなるため
  dClose(F);dKeep(F);dClose(F);long nz=0;for(size_t q=0;q<C;q++){DM[q]=(unsigned char)clampf(F[q]/.0125f+.5f,0,250);nz+=DM[q]>0;}

  // 置いた物（.55m より高い物は、よじ登れない）をよけて、始まりから、どの道もはしまで歩けるか。体は半径 .45m
  {unsigned char*H=calloc(C,1);int r=ceilf(.45f/DMS);for(int j=0;j<dh;j++)for(int i=0;i<dw;i++){size_t q=(size_t)j*dw+i;int wi=clampf(i*DMS*2,0,ww-1),wj=clampf(j*DMS*2,0,wh-1);H[q]=WG[(size_t)wj*ww+wi]>3;}
    for(int j=0;j<dh;j++)for(int i=0;i<dw;i++)if(DM[(size_t)j*dw+i]>44)for(int v=-r;v<=r;v++)for(int u=-r;u<=r;u++)if(u*u+v*v<=r*r&&i+u>=0&&j+v>=0&&i+u<dw&&j+v<dh)H[(size_t)(j+v)*dw+i+u]=0;
    unsigned char*G=calloc(C,1);{int*Q=malloc(4*C),qa=0,qb=0;for(int i=LN[0].a+4;i<LN[0].a+20&&!qb;i++){size_t q=(size_t)((FS[i].z-wz0)/DMS)*dw+(int)((FS[i].x-wx0)/DMS);if(H[q]){G[q]=1;Q[qb++]=q;}}while(qa<qb){int q=Q[qa++],i=q%dw,j=q/dw;static const int X[4]={1,-1,0,0},Y[4]={0,0,1,-1};for(int k=0;k<4;k++){int a=i+X[k],b=j+Y[k];if(a<0||b<0||a>=dw||b>=dh)continue;size_t o=(size_t)b*dw+a;if(H[o]&&!G[o]){G[o]=1;Q[qb++]=o;}}}free(Q);}
    for(int l=0;l<NLN;l++){int n=0,k=0;float la=-9;for(int i=LN[l].a;i<=LN[l].b;i++){int u=(FS[i].x-wx0)/DMS,v=(FS[i].z-wz0)/DMS,R=2.5f/DMS,f=0;for(int e=-R;e<=R&&!f;e++)for(int g=-R;g<=R;g++)if(u+e>=0&&v+g>=0&&u+e<dw&&v+g<dh&&G[(size_t)(v+g)*dw+u+e]){f=1;break;}n++;k+=f;float m=FS[i].u-LN[l].u0;if(!f&&m-la>4&&m<LN[l].L-6){fprintf(stderr,"物をよけて行けない所 道 %d の %.0fm（%.0f, %.0f）\n",l,m,FS[i].x,FS[i].z);la=m;}}fprintf(stderr,"物をよけて歩ける割合 道 %d %.1f%%\n",l,100.f*k/n);}free(H);free(G);}
  // 敵がよける物：1m より高く、広さが .5m2 より大きいかたまり
  int w=(ww-1)*2+1,h=(wh-1)*2+1;unsigned char*E=malloc((size_t)w*h);memcpy(E,WC,(size_t)w*h);int*Q=malloc(4*C);unsigned char*D=calloc(C,1);for(size_t q0=0;q0<C;q0++){if(D[q0]||DM[q0]<80)continue;int qa=0,qb=0;Q[qb++]=q0;D[q0]=1;while(qa<qb){int o=Q[qa++],i=o%dw,j=o/dw;for(int v=-1;v<2;v++)for(int u=-1;u<2;u++){int a=i+u,b=j+v;if(a<0||b<0||a>=dw||b>=dh)continue;size_t q=(size_t)b*dw+a;if(!D[q]&&DM[q]>=80){D[q]=1;Q[qb++]=q;}}}
    if(qb*DMS*DMS<.5f)continue;for(int k=0;k<qb;k++){float x=(Q[k]%dw+.5f)*DMS,z=(Q[k]/dw+.5f)*DMS;int i=x*WR+.5f,j=z*WR+.5f;if(i>=0&&j>=0&&i<w&&j<h)E[(size_t)j*w+i]=0;}}
  if(NOE)for(int j=0;j<h;j++)for(int i=0;i<w;i++)if(E[(size_t)j*w+i]&&NOE(hx0+(float)i/WR,hz0+(float)j/WR))E[(size_t)j*w+i]=0;
  for(int k=0;k<NF;k++)for(int v=-3;v<=3;v++)for(int u=-3;u<=3;u++){int i=(FS[k].x-hx0)*WR+u,j=(FS[k].z-hz0)*WR+v;if(i>=0&&j>=0&&i<w&&j<h&&WC[(size_t)j*w+i])E[(size_t)j*w+i]=1;}
  unsigned char*E2=opn(reach(E,w,h,1.f/WR),w,h,.7f*WR,1.f/WR);WE=wOut(E2,w,h);long a=0,b=0;for(size_t i=0;i<(size_t)w*h;i++){a+=WC[i];b+=E2[i];}fprintf(stderr,"置いた物 %.0f m2　敵の歩ける所 %.0f / %.0f m2\n",nz*DMS*DMS,b/(float)(WR*WR),a/(float)(WR*WR));free(M);free(S);free(F);free(E);free(E2);free(Q);free(D);}
// 岩までの距離：8×8×8 の箱（はしの点は、となりと同じ値を持つ）
static short*BI;static signed char*BT;static int gbx,gby,gbz,gbn;static float gx0,gy0b,gz0;
#define GV 1.5f
static void distMap(void){gx0=x0;gy0b=gy0;gz0=z0;gbx=(int)((nx-1)*VX/(8*GV))+1;gby=(int)((ny-1)*VX/(8*GV))+1;gbz=(int)((nz-1)*VX/(8*GV))+1;int nb=gbx*gby*gbz;BI=malloc(2*nb);BT=malloc((size_t)729*nb);int cnt=0;
  signed char*T=malloc((size_t)729*nb);unsigned char*S=malloc(nb);
  #pragma omp parallel for schedule(dynamic,4)
  for(int b=0;b<nb;b++){int bi=b%gbx,bj=b/gbx%gby,bk=b/gbx/gby;int s=0;{int u=0;for(int e=0;e<27;e++){float d=field(V(gx0+(bi*8+e%3*4)*GV,gy0b+(bj*8+e/3%3*4)*GV,gz0+(bk*8+e/9*4)*GV));u|=fabsf(d)<8?4:d>0?1:2;if(u!=1&&u!=2)break;}if(u==1||u==2){S[b]=u;continue;}} // 岩の面から遠い箱は、27 か所だけで決める
    for(int k=0;k<9;k++)for(int i=0;i<9;i++){float x=gx0+(bi*8+i)*GV,z=gz0+(bk*8+k)*GV;nea n=nearP(x,z);for(int j=0;j<9;j++){v3 p=V(x,gy0b+(bj*8+j)*GV,z);float d=fieldN(p,&n);if(fabsf(d)<9){float e=.3f,g=len(V(field(V(x+e,p.y,z))-field(V(x-e,p.y,z)),fieldN(V(x,p.y+e,z),&n)-fieldN(V(x,p.y-e,z),&n),field(V(x,p.y,z+e))-field(V(x,p.y,z-e))))/(2*e);d/=clampf(g,.6f,3);}int q=(int)clampf(roundf(d*20),-127,127);T[(size_t)729*b+i+9*(j+9*k)]=q;if(q>-127)s|=1;if(q<127)s|=2;}}S[b]=s;}
  for(int b=0;b<nb;b++){if(S[b]==2)BI[b]=-1;else if(S[b]==1)BI[b]=-2;else{BI[b]=cnt;memcpy(BT+(size_t)729*cnt++,T+(size_t)729*b,729);}}gbn=cnt;free(T);free(S);fprintf(stderr,"距離の箱 %d / %d\n",cnt,nb);}
// ---- 区画：道ごとに、およそ 20m ずつ（道 l の区画は CH0[l]〜CH0[l+1]-1）
static int CH0[LNM+1];static void chunks(void){float cl=getenv("CL")?atof(getenv("CL")):20;for(int l=0;l<NLN;l++){int n=lroundf(LN[l].L/cl);CH0[l+1]=CH0[l]+(n<1?1:n);}}
static int chunkU(float u){int l=laneU(u),n=CH0[l+1]-CH0[l];return CH0[l]+(int)clampf((u-LN[l].u0)/LN[l].L*n,0,n-1);}
// ---- 見える区画：人が立てる所（目の高さと、後ろから見るカメラの高さ）から、四方八方へ線を飛ばし、どの区画の岩まで見えるかを区画ごとに調べる。
// ゲームは、いまの区画から見える区画（VIS）だけを描く
#define VCM 160
static unsigned char VIS[VCM][VCM];static int VNC;
static void visMap(void){VNC=CH0[NLN];if(VNC>VCM){fprintf(stderr,"区画が多すぎます %d\n",VNC);exit(1);}static int M[VCM][VCM];memset(M,0,sizeof M);int n=0,st=6;long rays=0;
  #pragma omp parallel for schedule(dynamic,4) reduction(+:n,rays)
  for(int j=0;j<wh;j+=st)for(int i=0;i<ww;i+=st){if(WG[(size_t)j*ww+i]<=2)continue;float x=wx0+i*.5f,z=wz0+j*.5f,y=gy(x,z);int c=chunkU(nearP(x,z).u);rng R={(uint32_t)(j*7919+i+1)};static const float H[4]={1.5f,3.6f,6.5f,11.f};
    for(int h=0;h<4;h++){v3 o=V(x,y+H[h],z);if(h&&field(o)<.35f)break;int N=h<2?520:260;n++;for(int k=0;k<N;k++){float u=rnr(&R,-1,1),a=rnf(&R)*6.2831853f,r=sqrtf(fmaxf(0,1-u*u));v3 d=V(r*cosf(a),u*.8f,r*sinf(a));d=nrm(d);float T=400,U,W_;int t=bvhHit(&BV,o,d,&T,&U,&W_,0);rays++;if(t<0)continue;v3 p=mad(o,d,T);float e=nearP(p.x,p.z).u;int l=laneU(e);for(int g=-1;g<2;g++){float v=e+g*4;if(v<LN[l].u0||v>LN[l].u0+LN[l].L)continue;int m=chunkU(v);
      #pragma omp atomic
      M[c][m]++;}}}}
  // となりの区画から見える所も足す（調べた線のすき間の分のゆとり）。分かれ目では、つながる道の区画も、となり
  static unsigned char A[VCM][VCM];memset(A,0,sizeof A);
  #define ADJ(a_,b_) {int p=a_,q=b_;A[p][q]=A[q][p]=1;}
  for(int c=0;c<VNC;c++)A[c][c]=1;for(int l=0;l<NLN;l++){for(int c=CH0[l];c<CH0[l+1]-1;c++)ADJ(c,c+1)if(!l)continue;if(LN[l].j0>=0)ADJ(CH0[l],chunkU(LN[l].c0))if(LN[l].j1>=0)ADJ(CH0[l+1]-1,chunkU(LN[l].c1))}
  double all=0;for(int c=0;c<VNC;c++){memcpy(VIS[c],A[c],VNC);for(int d=0;d<VNC;d++)if(A[c][d])for(int m=0;m<VNC;m++)if(M[d][m])VIS[c][m]=1;for(int m=0;m<VNC;m++)all+=VIS[c][m];}
  fprintf(stderr,"見える区画 平均 %.1f / %d（立つ所 %d、線 %ld 本）\n",all/VNC,VNC,n,rays);}
