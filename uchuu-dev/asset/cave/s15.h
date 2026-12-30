// 作戦 15「女王の間」：門の奥 → 溶岩の裂け目 → 奈落の橋 → 孵化場 → 運びこまれた街 → 女王の間
static const cpt P15[]={{0,-14,0},{0,18,-4},{8,52,-13},{27,90,-25},{22,128,-36},{15,150,-42},{10,205,-46},{2,262,-49},{-14,296,-54},{-40,332,-58},{-84,372,-64},{-126,408,-70},{-134,452,-76},{-100,498,-83},{-40,552,-88},{6,592,-88}};
// 広間の床の高さ：橋、孵化場、街、女王の間
#define YB (-46.f)
#define YH (-58.f)
#define YT (-70.f)
#define YQ (-88.f)
static const sta S15[]={{0,11.5f,17,.24f,1.75f},{1.2f,11.5f,17,.24f,1.75f},{1.8f,8,12,.3f,2},{2.3f,10.6f,25,.40f,2.1f},{3.9f,10.8f,29,.42f,2.1f},{4.5f,8,13,.32f,2},{5,9,13,.3f,2},{7,9,13,.3f,2},{7.5f,8,10,.3f,2.1f},{8.4f,8,10,.3f,2.1f},{9.5f,8.5f,10.5f,.3f,2},{10.3f,8,10,.3f,2.1f},{11.6f,8.5f,10.5f,.3f,2},{12.4f,8,10,.3f,2.1f},{13.3f,9.5f,13,.3f,2},{15,10,14,.3f,2}};
// 分かれ道：A 冷えた溶岩の洞くつ（溶岩の裂け目 → 奈落の西の壁の棚 → 橋の先）、B 女王の間を見下ろす道（孵化場 → みつつぼの間 → 女王の間の東の壁の棚）、C のみこまれた駅（運びこまれた街 → 駅 → 女王の間への道）
enum{A15=1,B15,C15};
static const cpt P15a[]={{1,30,-7},{-22,42,-11},{-46,72,-19.5f},{-61,112,-30},{-65,148,-39},{-59,178,-44},{-52,205,-45.6f},{-45,231,-46.8f},{-29,255,-48.4f},{-6,276,-50.6f}},P15b[]={{-36,358,-58.6f},{-23,392,-62.5f},{-2,424,-66.5f},{8,460,-70.5f},{2,492,-74.5f},{4,512,-76.5f},{26,522,-78.5f},{48,542,-83},{58,568,-87},{58,584,-88}},P15c[]={{-146,424,-71.2f},{-172,438,-74.4f},{-188,462,-77},{-190,490,-77.2f},{-186,518,-77.6f},{-168,544,-81},{-138,556,-84.2f},{-108,548,-86},{-84,528,-86.2f},{-74,520,-85.8f}};
static const sta S15a[]={{0,9,13,.3f,2},{.10f,8.4f,11.5f,.3f,2.1f},{.24f,8.8f,12,.3f,2.1f},{.36f,10,15,.3f,2},{.50f,8.8f,11.5f,.3f,2.1f},{.58f,9.5f,12,.3f,2.1f},{.84f,9.5f,12.5f,.3f,2.1f},{.92f,8.6f,11,.3f,2.1f},{1,9,13,.3f,2}},S15b[]={{0,8.5f,13,.3f,2},{.14f,8.4f,11.5f,.3f,2.1f},{.36f,10,14,.3f,2},{.48f,8.6f,11,.3f,2.1f},{.58f,8.8f,12,.3f,2.1f},{1,9,14,.3f,2}},S15c[]={{0,8.5f,13,.3f,2},{.14f,8.4f,11,.3f,2.1f},{.24f,8.8f,10,.3f,2.2f},{.52f,8.8f,10,.3f,2.2f},{.64f,8.6f,11,.3f,2.1f},{.86f,8.6f,11.5f,.3f,2.1f},{1,9,13,.3f,2}};
static const float RK15[4][4]={{0},{1.7f,.95f,.10f,0},{1.7f,.85f,.20f,0},{1.6f,.90f,.40f,0}}; // 分かれ道の岩の荒さ
#define CLX (-62.f) // 冷えた溶岩の広間
#define CLZ 120.f
#define HPX 3.f // みつつぼの間
#define HPZ 446.f
#define STX (-189.5f) // 駅
#define STZ 490.f
#define STY (-77.3f)
#define PITX 34.f
#define PITZ 604.f
static float brg(float x,float z){return plan(x,z,10,205,60,59,0);}
static float lavW(float s){return 4.7f+.9f*gn(s*.10f,4,2);} // 裂け目の道の、はしまでの幅。その外は溶岩
// 奈落の橋のまわりに、溶岩の湖から立つ六角柱の岩の塔：橋のまん中からの場所、太さ、上の高さ
static const float TWR[7][4]={{-29,-24,5.2f,5},{31,-14,6.0f,-7},{-24,24,4.6f,15},{27,27,5.4f,-3},{-44,2,6.4f,22},{46,12,5.6f,11},{-14,46,4.2f,-12}};
static float twr15(float x,float y,float z){float X=x-10,Z=z-205,yy=y-YB,e=99;for(int i=0;i<7;i++){float t=hypotf(X-TWR[i][0],Z-TWR[i][1])-TWR[i][2]-.030f*fmaxf(0,TWR[i][3]-yy)-1.0f*fbm(x*.10f,y*.03f,z*.10f,2);if(t<9){float f1,f2;uint32_t id;wor(x*.36f,.5f,z*.36f,&f1,&f2,&id);float c=(id>>7&255)/255.f;t+=c*2.2f-.9f;e=fminf(e,fmaxf(t,yy-TWR[i][3]+c*7));}}return e;}
static float air15(v3 p,const nea*n,float d){float x=p.x,y=p.y,z=p.z,s=n->sm;float gt=1-ss(sC(1.2f),sC(1.7f),s),ck=ss(sC(1.9f),sC(2.3f),s)*(1-ss(sC(4),sC(4.4f),s));
  {float X=x-10,Z=z-205,r=hypotf(X,Z);if(r<110){float a=atan2f(Z,X),yy=y-YB,R=59+3*ss(-15,-60,yy)+4.0f*fbm(cosf(a)*1.9f+2,y*.013f,sinf(a)*1.9f,3)+2.0f*(fabsf(gn(cosf(a)*4.5f,y*.018f,sinf(a)*4.5f))*2.6f-.6f);float e=smin(R-r,37+6*gn(x*.05f,2,z*.05f)-yy,12);e=fminf(e,yy+70);
    e=fminf(e,twr15(x,y,z));
    {float f1,f2;uint32_t id;wor(x*.21f,.5f,z*.21f,&f1,&f2,&id);e+=((id>>7&255)/255.f*4.2f-2.1f)*ss(30,8,yy)*ss(9,3,R-r);}
    d=smax(d,e,2.5f);}}
  d=smax(d,hall(p,V(-40,YH,332),35,35,0,60,9,2,1.8f),3.5f);
  d=smax(d,hall(p,V(-126,YT,408),41,36,.5f,25,8,2.2f,2.4f),4);
  d=smax(d,hall(p,V(-14,YQ,574),75,70,.35f,62,10,2.1f,2.1f),4);
  {float r=hypotf(x-PITX,z-PITZ)+1.6f*fbm(x*.09f,y*.03f,z*.09f,2);d=smax(d,fminf(13-r,YQ+8-y),1);} // さらに下への穴
  d=smax(d,hall(p,V(CLX,-32.5f,CLZ),24,30,.12f,27,8,2.1f,2.1f),4);
  d=smax(d,hall(p,V(HPX,-69,HPZ),22,24,0,25,7,2.1f,2.0f),3.5f);
  float st=0;if(fabsf(x-STX)<40&&fabsf(z-STZ)<60){float c=cosf(-.02f),e=sinf(-.02f),X=x-STX,Z=z-STZ,u=fabsf(X*c-Z*e),v=fabsf(X*e+Z*c),a=14.2f-u,b=38-v,g=STY+6.2f+4.6f*sqrtf(fmaxf(0,1-u*u/(14.6f*14.6f)))-y,m=fminf(fminf(a,b),g);st=ss(-2.5f,1,m);d=smax(d,fminf(m,y-STY+4),1.2f);} // 駅：コンクリートの丸い天井
  float big=fmaxf(ss(1.3f,.9f,plan(x,z,-14,574,75,70,.35f)),ss(1.3f,.9f,brg(x,z)));
  float A[4]={mixf(1.3f,2.8f,big),mixf(.75f,1.25f,big)*(1-.5f*gt),mixf(.55f,.20f,ck)*(1-gt),0};lmix(n,RK15,A);gt*=n->wm;ck*=n->wm;
  ck=fmaxf(ck,n->lw[A15]*ss(1.45f,1.05f,plan(x,z,CLX,CLZ,24,30,.12f))); // 冷えた溶岩の広間も、柱状の岩
  d+=rockN(p,A[0],A[1],A[2])*(1-st*.96f);
  if(ck>0){float f1,f2;uint32_t id;wor(x*.30f,.5f,z*.30f,&f1,&f2,&id);d+=ck*((id>>7&255)/255.f*3.0f-1.3f)*ss(-1,2,y-n->y);} // 柱状の岩：六角の区切りごとに、出たり引っこんだり
  if(gt>0){float q=(s-2)/7.6f,f=fabsf(frc(q)-.5f)*7.6f;d-=gt*1.25f*expf(-f*f*.85f)*ss(-1,2.5f,y-n->y);}
  return d;}
static float car15(v3 p,const nea*n,float d){if(!n->l&&brg(p.x,p.z)<1.02f&&n->s>sC(4.8f)&&n->s<sC(7.2f)){float u=(n->s-sC(6))/(.5f*(sC(7)-sC(5))),o=fabsf(n->o),t=2.6f+13*powf(fabsf(u),2.6f)+.9f*fbm(p.x*.12f,p.y*.12f,p.z*.12f,2)-.03f*o*o*.6f;float X=hypotf(p.x-10,p.z-205);float e=fminf(n->y-t-p.y,57-X);e=fminf(fminf(e,p.y-YB+68),twr15(p.x,p.y,p.z));d=smax(d,e,1.5f);}return d;} // 橋の下
static float flo15(float x,float z,const nea*n,float y){float h=y+bumpF(x,z)*.7f,o=fabsf(n->o);
  {float q=brg(x,z);if(q<1.2f&&(n->l?n->l==A15:n->s>sC(4.7f)&&n->s<sC(7.3f))){float w=(n->l?6.6f:5.3f)+1.1f*fbm(x*.10f,6,z*.10f,2),e=n->l?ss(1.12f,1.0f,q):1;h=mixf(h,y+.35f*bumpF(x,z)+.5f*ss(w-1.4f,w-.5f,o),e);h=mixf(h,YB-68+3*bumpF(x,z),ss(w,w+1.5f,o)*ss(1.05f,.96f,q));}} // 橋と、西の壁の棚：はしから先は、溶岩の湖まで落ちる
  {float q=plan(x,z,-14,574,75,70,.35f),b=laneD(n,B15);if(q<1.02f&&b<1e8f){float w=5.6f+.9f*gn(x*.13f,6,z*.13f)+.4f*gn(x*.4f,6,z*.4f),k=ss(w,w+1.3f,b);h=mixf(h+.35f*ss(w-1.6f,w-.6f,b)*(1-k),YQ+bumpF(x,z)*.7f,k*ss(1.02f,.95f,q));}} // 女王の間へ張り出した棚
  if(fabsf(x-STX)<40&&fabsf(z-STZ)<60){float c=cosf(-.02f),e=sinf(-.02f),X=x-STX,Z=z-STZ,u=fabsf(X*c-Z*e),v=fabsf(X*e+Z*c);h=mixf(h,STY+.10f*bumpF(x,z),ss(17,14.5f,u)*ss(43,36.5f,v));} // 駅の床
  if(n->lw[A15]>0){float q=plan(x,z,CLX,CLZ,24,30,.12f),f1,f2;uint32_t id;if(q<1.4f){wor(x*.40f,.5f,z*.40f,&f1,&f2,&id);h+=n->lw[A15]*ss(1.35f,1.05f,q)*ss(4.6f,8.5f,o)*(((id>>9&255)/255.f)*.42f+2.4f*ss(.62f,1.05f,q));}} // 六角の岩の段：広間のふちへ上がる
  {float ck=n->l?0:ss(sC(2.05f),sC(2.3f),n->s)*(1-ss(sC(4),sC(4.25f),n->s));if(ck>0){float w=lavW(n->s);h-=ck*(3.6f*ss(w,w+.8f,o)-.25f*ss(w-1.1f,w-.3f,o));}}
  {float r=hypotf(x+52,z-612);h+=15*ss(27,3,r)*(1+.25f*fbm(x*.1f,1,z*.1f,2));} // 卵の山
  {float r=hypotf(x-PITX,z-PITZ)+1.6f*fbm(x*.09f,h*.03f,z*.09f,2);h+=1.0f*ss(18,14.5f,r);h=mixf(h,YQ-86,ss(13.4f,11.6f,r));}
  {float q=ss(1.05f,.7f,plan(x,z,-126,408,41,36,.5f));h+=q*1.1f*fbm(x*.09f,2,z*.09f,2);}
  return h;}
static float stn15(v3 p,float*u,float*v){float c=cosf(-.02f),e=sinf(-.02f),X=p.x-STX,Z=p.z-STZ;*u=X*c-Z*e;*v=X*e+Z*c;return fabsf(*u)<16.5f&&fabsf(*v)<39.5f?ss(39.5f,37.4f,fabsf(*v)):0;} // 駅の中か。u 左右、v 奥
static void mat15(v3 p,v3 n,const nea*q,v3*c,float*k,int*f){float s=q->sm,wm=q->wm,gt=wm*(1-ss(sC(1.3f),sC(2.1f),s)),ck=wm*ss(sC(1.7f),sC(2.2f),s)*(1-ss(sC(4.2f),sC(4.8f),s)),br=ss(1.25f,.95f,brg(p.x,p.z)),ha=wm*ss(sC(7.8f),sC(8.6f),s)*(1-ss(sC(9.8f),sC(10.4f),s)),tw=ss(1.3f,.9f,plan(p.x,p.z,-126,408,41,36,.5f)),qu=fmaxf(wm*ss(sC(12.4f),sC(13.4f),s),ss(1.12f,.92f,plan(p.x,p.z,-14,574,75,70,.35f))),la=q->lw[A15],lb=q->lw[B15],lc=q->lw[C15],v=.88f+.26f*(.5f+.5f*gn(p.x*.11f,p.y*.13f,p.z*.11f));
  v3 a=V(.92f,.72f,.74f);static const v3 LC[4]={{0},{.60f,.57f,.60f},{.98f,.74f,.60f},{.84f,.84f,.86f}};a=lcol(q,LC,a);a=mix3(a,V(.62f,.58f,.60f),ck);a=mix3(a,V(.66f,.58f,.56f),br);a=mix3(a,V(.80f,.70f,.80f),ha);a=mix3(a,V(.92f,.92f,.96f),tw);a=mix3(a,V(.76f,.60f,.62f),qu);*c=mul(a,v);
  float nb=fbm(p.x*.055f+20,p.y*.055f,p.z*.055f,3),hp=ss(1.35f,1.0f,plan(p.x,p.z,HPX,HPZ,22,24,0)),cl=ss(1.5f,1.0f,plan(p.x,p.z,CLX,CLZ,24,30,.12f)),lq=1-qu;k[0]=gt*(.95f+.9f*nb)+ha*(.75f+1.2f*nb)+tw*(.15f+1.3f*nb)+qu*(.34f+1.7f*nb)+lb*lq*(.26f+1.1f*nb+.10f*hp)+lc*lq*(-.10f+1.0f*nb);k[1]=.16f+.16f*gt+.2f*ha+.22f*qu+.12f*lb+.24f*lc;k[2]=0;k[3]=ck*ss(3.2f,-1.0f,p.y-q->y)*.9f+br*ss(-32,-60,p.y-YB)+la*cl*(ss(3.0f,-.8f,p.y-q->y)*.42f+.34f*ss(.18f,.45f,gn(p.x*.10f,p.y*.07f,p.z*.10f+5)));if(*f){float h=k[3];k[2]=.5f*ss(4,11,fabsf(q->o))+.4f*gn(p.x*.13f+4,1,p.z*.13f);k[3]=h>.02f?.5f+.5f*fminf(h,1)*ss(2.8f,4.6f,fabsf(q->o)):0;}
  {float u,w,g=stn15(p,&u,&w);if(g>0){float h=p.y-STY,dr=ss(.05f,.5f,gn(u*.5f,h*.05f,w*.5f)+.25f*gn(u*1.7f,h*.1f,w*1.7f));v3 t=*f?V(.62f,.60f,.57f):h<3.4f?V(1.35f,1.36f,1.30f):V(.98f,.97f,.92f);t=mul(t,(1-.34f*dr*ss(8,1,h))*(.90f+.12f*gn(u*.2f,h*.2f,w*.2f)));*c=mix3(*c,t,g);for(int i=0;i<4;i++)k[i]=mixf(k[i],i==0?-1.2f+1.1f*ss(.15f,.5f,nb):i==1?.20f+.35f*dr:i==2?(*f?.05f:.55f):0,g);}}} // 駅は、よごれたコンクリート
// ---- 溶岩：裂け目の両わきの川と、橋の下の湖
static float lv15(float x,float z,float*fx,float*fz){nea n=nearP(x,z);if(n.l||n.s<sC(2.05f)||n.s>sC(4.3f)||hypotf(x-n.x,z-n.z)>15)return -999;smp q=atS(n.s);*fx=q.tx*.5f;*fz=q.tz*.5f;return pathY(x,z)-.42f;}
static float lv15b(float x,float z,float*fx,float*fz){float X=x-10,Z=z-205;*fx=-Z*.006f+.12f*gn(x*.03f,1,z*.03f);*fz=X*.006f+.12f*gn(x*.03f,7,z*.03f);return hypotf(X,Z)<64?YB-64:-999;}
static float wlv15(float x,float z){float a,b;return fmaxf(lv15(x,z,&a,&b),lv15b(x,z,&a,&b))+.95f;} // 溶岩へは入れない（.1m より深い所）
// 壁を流れ落ちる溶岩。a 向き、y1 出口の高さ、w 幅
static void lavaF(float a,float y1,float w,rng*R){enum{N=26,M=6};float D[N+1][M+1],E[N+1][M+1];(void)R;NOHIT=64;int v0=W.nv;float f=rnf(R)*9;
  #define LFB(j_,i_) (a+((float)(i_)/M-.5f)*w/56*(.55f+.9f*(float)(j_)/N)+.03f*sinf((float)(j_)/N*7+f))
  for(int j=0;j<=N;j++)for(int i=0;i<=M;i++){float b=LFB(j,i),y=mixf(y1,YB-65,(float)j/N);v3 d=V(cosf(b),0,sinf(b)),p,m;D[j][i]=hitW(V(10+d.x*30,y,205+d.z*30),d,45,&p,&m)?hypotf(p.x-10,p.z-205):62;}
  for(int j=0;j<=N;j++)for(int i=0;i<=M;i++){float q=99;for(int v=-1;v<2;v++)for(int u=-1;u<2;u++)if(j+v>=0&&j+v<=N&&i+u>=0&&i+u<=M)q=fminf(q,D[j+v][i+u]);E[j][i]=q;}
  for(int j=0;j<=N;j++)for(int i=0;i<=M;i++){float b=LFB(j,i),y=mixf(y1,YB-65,(float)j/N),e=fabsf((float)i/M*2-1),q=(E[j][i]*2+E[j?j-1:0][i]+E[j<N?j+1:N][i])*.25f;q+=j==0?1.2f:.5f*e*e*e-.15f-.7f*(1-e*e);v3 d=V(cosf(b),0,sinf(b));mv(&W,V(10+d.x*q,y,205+d.z*q),mul(d,-1),V(1,1,1),V(3.0f,.74f,.14f),.5f,.5f,1-.5f*e*e,.45f);W.v[W.nv-1].a=2;}
  for(int j=0;j<N;j++)for(int i=0;i<M;i++){int p=v0+j*(M+1)+i,q=p+M+1;mt(&W,p,q,p+1,5);mt(&W,p+1,q,q+1,5);}NOHIT=0;}
static int clrS(v3 a,v3 b,float h){for(int i=0;i<=24;i++){v3 p=mix3(a,b,i/24.f);nea e=nearP(p.x,p.z);if(fabsf(e.o)<6.2f&&p.y<e.y+h&&p.y>e.y-1.5f)return 0;}return 1;} // 糸が、道の低い所を横切らないか
static int rib15(v3 p){nea e=nearP(p.x,p.z);return e.l==B15&&e.o<9.5f&&e.o>-14&&p.y<e.y+10&&LN[B15].L>0;}
static void bra15A(rng*R);static void bra15B(rng*R);static void bra15C(rng*R);static void wat15b(rng*R); // 分かれ道の物（b15.h）
static void deco15(void){rng R={1501};float s1=sC(1.5f),s2=sC(1.9f),s4=sC(4.3f),s5=sC(5),s7=sC(7),s8=sC(8.2f),s9=sC(9),s10=sC(10),s11=sC(11),s12=sC(12),s13=sC(13);const v3 VI=V(.62f,.16f,.95f),AM=V(1.25f,.48f,.11f);
  // ---- 溶岩を先に置く
  WMAT=5;NOHIT=64;water(-12,36,48,152,1.3f,lv15);LVS=1;water(-56,140,76,270,3.2f,lv15b);LVS=0;NOHIT=0;WMAT=6;{static const float F[5][3]={{2.06f,21,14},{1.22f,13,11},{4.27f,14,12},{5.33f,5,9},{3.42f,1,8}};for(int i=0;i<5;i++){lavaF(F[i][0],YB+F[i][1],F[i][2],&R);v3 d=V(cosf(F[i][0]),0,sinf(F[i][0]));for(int j=0;j<4;j++){float y=YB+F[i][1]-6-j*17;v3 p,m;if(hitW(V(10,y,205),d,90,&p,&m))lightF(mad(p,d,-5.5f),V(1,.34f,.08f),420,3);}}}cnt("溶岩");
  // ---- 門の奥：開いた門（14 番の回廊の終わり）、紫の膜と卵
  gate(3.6f,.85f,-1,&R);for(float s=6;s<s1;s+=7.6f)for(int e=-1;e<2;e+=2){v3 p,m;if(!wallAt(s,e>0?PI:0,1.2f,&p,&m))continue;v3 q=mad(p,V(m.x,0,m.z),1.9f);eggs(q.x,q.z,4,1.6f,1.0f,14,&R);if(wallAt(s+3.8f,e>0?PI-.42f:.42f,2.0f,&p,&m)){dome(p,m,2.5f,2.0f,.75f,VI,.55f,&R);light(mad(p,m,2.2f),V(.66f,.24f,1),26,1.2f);}}
  light(off(14,0,10),V(.80f,.52f,1),30,5);for(int i=0;i<26;i++){float s=rnr(&R,2,s1+6),a=rnr(&R,.22f,.78f)*PI;v3 p,m,q,b;if(!wallAt(s,a,2.5f,&p,&m)||!wallAt(s+rnr(&R,-7,7),PI-a+rnr(&R,-.4f,.4f),2.5f,&q,&b))continue;v3 md=mix3(p,q,.5f);if(md.y-gy(md.x,md.z)<7)continue;strand(&W,p,q,.05f+.17f*rnf(&R)*rnf(&R),.05f,V(.8f,.62f,.60f),KB,9,6);}cnt("門の奥");
  // ---- 溶岩の裂け目：両わきに柱状の岩、足もとの岩、上からの冷たい光
  for(int i=0;i<330;i++){float s=rnr(&R,s2,s4+4),a=i&1?0:PI;v3 p,m;if(!wallAt(s,a,1.6f,&p,&m))continue;float o=rnf(&R)*2.2f,r=.55f+.24f*rnf(&R);p=mad(p,V(m.x,0,m.z),o-.4f);nea e=nearP(p.x,p.z);if(fabsf(e.o)<5.2f)continue;float h=(1-o/2.9f)*(2.6f+6.5f*powf(rnf(&R),1.5f))+.5f,k[4];v3 b=V(p.x,e.y-3.6f,p.z);v3 c=tintAt(V(p.x,e.y+5,p.z),k);k[3]=0;hexc(&W,b,h+3.0f,r,c,k,&R);}
  for(float s=s2+6,i=0;s<s4;s+=15,i++)light(off(s,0,17),V(.52f,.58f,.88f),90,6);for(float s=s2+9;s<s4-2;s+=9)for(int e=-1;e<2;e+=2)lightF(off(s,e*7.6f,1.0f),V(1,.30f,.065f),30,1.8f);for(float s=s2+14;s<s4-2;s+=20)light(off(s,0,2.6f),V(1,.36f,.10f),9,3);for(int i=0;i<30;i++){float s=rnr(&R,s2+4,s4),e=rnf(&R)<.5f?-1:1,o=lavW(s)-rnr(&R,.2f,.9f);v3 q=off(s,e*o,0);float z=.25f+.40f*rnf(&R),k[4];v3 p=V(q.x,gy(q.x,q.z)+z*.1f,q.z),c=tintAt(p,k);k[3]=0;rock(&W,p,qax(V(0,1,0),rnf(&R)*6),V(z*1.2f,z,z),rnu(&R)&1023,1,c,k);}hangs(s2,s4,26,1.5f,&R);hangs(s4,s5,20,1,&R);cnt("裂け目");
  // ---- 奈落の橋：下の溶岩の湖から赤い光。上は暗い青。橋のわきに、先に来た隊の投光器と発炎筒
  light(V(10,YB-50,205),V(1,.29f,.07f),4200,16);light(V(10,YB+26,186),V(.34f,.47f,1),1700,12);light(V(6,YB+26,226),V(.34f,.47f,1),1700,12);stones(s5-6,s5+4,16,&R);
  for(int i=0;i<64;i++){float a=rnf(&R)*6.28f,r=56*sqrtf(rnf(&R)),x=10+cosf(a)*r,z=205+sinf(a)*r;v3 p,m;if(!hitW(V(x,YB+10,z),V(0,1,0),80,&p,&m))continue;nea e=nearP(x,z);float g=p.y-e.y,h=fminf(3+17*powf(rnf(&R),2),fabsf(e.o)<9?g-8:60);if(h<2)continue;float k[4];v3 c=tintAt(p,k);k[3]=0;spike(&W,V(p.x,p.y+.8f,p.z),h,h*(.10f+.05f*rnf(&R)),-1,mul(c,1.05f),k,&R);}
  for(float s=s5+10;s<s7;s+=22)flare(off(s,3.4f,0).x,off(s,3.4f,0).z,&R);{v3 q=off(s5+3,4.4f,0);smp t=atS(s5+3);lampP(q.x,q.z,V(t.tx,0,t.tz),70);frm f=frY(off(s5-2,-4.8f,0).x,off(s5-2,-4.8f,0).z,.3f);v3 g=V(.15f,.17f,.095f),wd=V(.22f,.16f,.09f);crate(&f,0,0,0,0,1.1f,g);crate(&f,1.3f,0,.2f,.5f,.9f,wd);q=off(s7-2,-4.4f,0);t=atS(s7-2);lampP(q.x,q.z,V(-t.tx,0,-t.tz),50);}cnt("橋");
  // ---- 孵化場：暗い青紫の中で、壁一面の卵が光る
  for(int i=0,n=0;i<1500&&n<540;i++){float a=rnf(&R)*6.28f,y=YH+1+52*powf(rnf(&R),1.25f);v3 p,m;if(!hitW(V(-40,y,332),V(cosf(a),rnr(&R,-.1f,.25f),sinf(a)),60,&p,&m))continue;nea e=nearP(p.x,p.z);if(p.y-gy(p.x,p.z)<7&&fabsf(e.o)<8)continue;if(gn(p.x*.10f,p.y*.10f,p.z*.10f)<-.12f)continue;float r=.55f+.75f*rnf(&R)*rnf(&R)+.2f*rnf(&R),v=.8f+.4f*rnf(&R);egg(&W,mad(p,m,r*.55f),m,r,V(1.25f*v,(.36f+.12f*rnf(&R))*v,.07f*v),.36f,&R);if(n%7==0)light(mad(p,m,r*2.4f),V(1,.36f,.10f),12,1.2f);n++;}
  for(int i=0;i<13;i++){float a=i*.483f,r=22+7*rnf(&R),x=-40+cosf(a)*r,z=332+sinf(a)*r;nea e=nearP(x,z);if(fabsf(e.o)<7.5f)continue;if(i%3==1)pillarN(x,z,2.1f,V(.8f,.60f,.62f),&R);else eggs(x,z,6,2.8f,1.1f,18,&R);}
  light(V(-40,YH+34,332),V(.40f,.44f,1),760,12);light(V(-40,YH+12,332),V(.40f,.44f,1),60,8);
  for(int i=0,n=0;i<400&&n<56;i++){v3 o=V(-40+rnr(&R,-12,12),YH+rnr(&R,10,46),332+rnr(&R,-12,12)),p,m,q,b;float a=rnf(&R)*6.28f;if(!hitW(o,nrm(V(cosf(a),rnr(&R,-.3f,.8f),sinf(a))),60,&p,&m)||!hitW(o,nrm(V(-cosf(a+rnr(&R,-.8f,.8f)),rnr(&R,-.3f,.8f),-sinf(a))),60,&q,&b))continue;v3 md=mix3(p,q,.5f);if(md.y-gy(md.x,md.z)<7)continue;strand(&W,p,q,.05f+.12f*rnf(&R)*rnf(&R),.07f,V(.8f,.60f,.62f),KB,11,5);n++;}cnt("孵化場");
  // ---- 運びこまれた街：はがれた大通り、車、バス、電車、灯ったままの街灯と信号と自動販売機、壁に刺さったビル
  {for(float s=s10+8,i=0;s<s12-8;s+=6.3f,i++){smp q=atS(s);float o=1.1f*sinf(i*1.7f),dy=rnr(&R,-.12f,.04f);v3 p=off(s,o,0);(void)dy;road(p.x,p.z,atan2f(q.tx,q.tz)+rnr(&R,-.14f,.14f),rnr(&R,3.2f,3.9f),3.5f,1,&R);}
   #define TWP(s_,o_) v3 q_=off(s_,o_,0);smp t_=atS(s_);float yw=atan2f(t_.tx,t_.tz)
   static const float C[17][8]={{12,-7.6f,0,.15f,0,.05f,0,.5f},{19,-8.4f,3,.35f,.05f,-.1f,2,.8f},{24,7.8f,6,-.2f,-.04f,.08f,5,.6f},{33,-7.4f,2,1.3f,0,.10f,1,.7f},{38,8.2f,4,2.9f,.06f,0,3,.6f},{45,-9.5f,7,.6f,-.08f,.12f,6,.9f},{50,7.6f,0,.3f,0,-.06f,4,.5f},{56,10.5f,2,2.0f,.25f,.35f,2,.9f},{61,-8,3,-.4f,.05f,.05f,0,.7f},{67,8.4f,6,.1f,0,.06f,1,.6f},{72,-8.2f,4,1.0f,-.1f,.12f,5,.8f},{29,-15,1,.7f,.5f,.3f,3,1},{42,17,1,2.2f,-.4f,.6f,0,1},{53,-17,5,.2f,.6f,-.4f,6,1},{64,19,1,1.1f,.3f,1.5f,4,1},{36,20,5,2.6f,-.55f,.2f,2,1},{58,-20,1,.9f,.2f,2.6f,1,1}};
   for(int i=0;i<17;i++){TWP(s10+C[i][0],C[i][1]);if(!inAir(q_.x,q_.z,.8f))continue;carP((int)C[i][2],q_.x,q_.z,-.12f+(fabsf(C[i][1])>14?.35f:0),yw+C[i][3],C[i][4],C[i][5],(int)C[i][6],C[i][7],&R);}
   {TWP(s10+47,-15.5f);carP(9,q_.x,q_.z,.5f,yw+.9f,-.20f,.22f,7,.9f,&R);}
   static const float L[8][4]={{10,6.2f,1,0},{22,-6.4f,1,.10f},{31,6.3f,0,.5f},{40,-6.3f,1,-.12f},{49,6.2f,1,.08f},{58,-6.2f,0,.35f},{66,6.4f,1,-.10f},{75,-6.3f,1,.15f}};for(int i=0;i<8;i++){TWP(s10+L[i][0],L[i][1]);slamp(q_.x,q_.z,yw+(L[i][1]>0?-PI/2:PI/2),L[i][3],.06f,5.6f,L[i][2]>0?46:0,i&1?V(.72f,.86f,1):V(.86f,.94f,1));}
   {TWP(s10+27,5.8f);signal(q_.x,q_.z,yw+PI,.06f,.10f,2);}{TWP(s10+55,-5.8f);signal(q_.x,q_.z,yw,-.05f,-.14f,0);}
   {TWP(s10+15,-7.2f);vend(q_.x,q_.z,yw+PI/2,.03f,.05f,0,16);vend(q_.x+t_.tx*1.15f,q_.z+t_.tz*1.15f,yw+PI/2+.06f,-.02f,.02f,1,0);}{TWP(s10+63,7.2f);vend(q_.x,q_.z,yw-PI/2,.05f,-.08f,2,16);}
   {TWP(s10+36,6.6f);grail(q_.x,q_.z,yw,.05f,3,&R);}{TWP(s10+70,-6.8f);grail(q_.x,q_.z,yw+.1f,-.05f,3,&R);}
   // ビル：広間のふちに、かたむいて刺さる。電車は、奥の壁の高い所から突き出す
   {TWP(s10+20,23);bldg(V(q_.x,gy(q_.x,q_.z)-3.5f,q_.z),yw+.35f,.10f,.20f,4,5,3,V(.44f,.42f,.38f),1,.26f,&R);}{TWP(s10+52,26);bldg(V(q_.x,gy(q_.x,q_.z)-5,q_.z),yw-.25f,-.16f,.30f,3,6,3,V(.36f,.38f,.42f),0,.30f,&R);}{TWP(s10+34,-25);bldg(V(q_.x,gy(q_.x,q_.z)-4,q_.z),yw+.5f,.06f,-.24f,4,5,3,V(.46f,.40f,.34f),1,.24f,&R);}
   {TWP(s10+62,-24);train(V(q_.x,YT+9.5f,q_.z),yw+.95f,.42f,.10f,18,V(.05f,.30f,.16f),.55f,&R);}}
  stones(s10+4,s12-10,54,&R);pile(-150,426,10,30,2.2f,&R);pile(-104,388,6,18,1.6f,&R);for(int i=0;i<10;i++){float a=i*.63f,r=28,x=-126+cosf(a)*r,z=408+sinf(a)*r;nea e=nearP(x,z);if(fabsf(e.o)<10||field(V(x,gy(x,z)+1,z))<.6f)continue;eggs(x,z,4,2.0f,.9f,24,&R);}
  light(V(-126,YT+19,408),V(.46f,.58f,.92f),420,10);light(V(-146,YT+14,420),V(.50f,.60f,.92f),120,6);light(V(-106,YT+14,396),V(.50f,.60f,.92f),120,6);
  for(int i=0,n=0;i<300&&n<32;i++){v3 o=V(-126+rnr(&R,-20,20),YT+rnr(&R,8,16),408+rnr(&R,-18,18)),p,m,q,b;float a=rnf(&R)*6.28f;if(!hitW(o,nrm(V(cosf(a),rnr(&R,.1f,.9f),sinf(a))),60,&p,&m)||!hitW(o,nrm(V(-cosf(a),rnr(&R,-.6f,.4f),-sinf(a))),60,&q,&b))continue;v3 md=mix3(p,q,.5f);if(md.y-gy(md.x,md.z)<6)continue;strand(&W,p,q,.06f+.14f*rnf(&R)*rnf(&R),.08f,V(.9f,.64f,.54f),KB,11,5);n++;}cnt("街");
  // ---- 女王の間：あばらの天井、巣の柱、脈打つ膜、卵の山、つめに囲まれた穴（下から青い光）
  {const float cy=cosf(.35f),sy=sinf(.35f);RIBF=rib15;RIBL=0;for(int i=0;i<8;i++){float t=(i-3.5f)*15.5f;ribN(V(-14+sy*t,YQ+10,574+cy*t),V(cy,0,-sy),2.0f,V(.86f,.66f,.60f),&R);}RIBF=0;}
  static const float PL_[9][3]={{-62,556,3.2f},{-38,534,2.6f},{22,536,3.0f},{42,562,3.4f},{-74,588,3.0f},{-20,630,3.4f},{8,634,2.6f},{58,584,2.8f},{-2,560,2.2f}};for(int i=0;i<9;i++){nea e=nearP(PL_[i][0],PL_[i][1]);if(fabsf(e.o)<8.5f&&e.s<PL-4)continue;if(field(V(PL_[i][0],gy(PL_[i][0],PL_[i][1])+3,PL_[i][1]))<2)continue;pillarN(PL_[i][0],PL_[i][1],PL_[i][2],V(.86f,.64f,.60f),&R);}
  for(int i=0,n=0;i<300&&n<17;i++){float a=rnf(&R)*6.28f;v3 o=V(-14,YQ+rnr(&R,7,34),574),p,m;if(!hitW(o,V(cosf(a),0,sinf(a)),140,&p,&m)||fabsf(m.y)>.55f)continue;nea e=nearP(p.x,p.z);if(fabsf(e.o)<12&&p.y-gy(p.x,p.z)<12)continue;int vi=n%3!=2;float r=rnr(&R,3.4f,6.4f);dome(p,m,r,r*rnr(&R,.75f,1.15f),1.5f,vi?VI:AM,.55f,&R);light(mad(p,m,4.5f),vi?V(.62f,.20f,1):V(1,.42f,.12f),vi?120:130,2.6f);n++;}
  for(int i=0;i<15;i++){float a=i*2*PI/15+rnr(&R,-.08f,.08f),h=rnr(&R,4.5f,8.5f);enum{N=8};v3 P[N];float Q[N],k[4]={1.5f,.45f,0,0};for(int j=0;j<N;j++){float t=j/(N-1.f),r=17.2f-1.2f*sinf(t*PI)*-1-4.6f*t*t;float x=PITX+cosf(a)*r,z=PITZ+sinf(a)*r;P[j]=V(x,YQ-1.2f+h*t*1.15f,z);Q[j]=mixf(1.05f,.09f,powf(fmaxf(1e-3f,t),.8f));}tube(&W,P,Q,N,8,.16f,.9f,V(.80f,.62f,.56f),E0,k,0,2);}
  for(int i=0;i<150;i++){float a=rnf(&R)*6.28f,r=25*sqrtf(rnf(&R)),x=-52+cosf(a)*r,z=612+sinf(a)*r,q=1.0f+1.1f*rnf(&R)*rnf(&R)+.5f*(1-r/25),v=.8f+.4f*rnf(&R);v3 n=nrm(V((x+52)*.03f,1,(z-612)*.03f));egg(&W,V(x,gy(x,z)+q*.85f,z),n,q,V(1.25f*v,.40f*v,.08f*v),.36f,&R);if(i%10==0)light(V(x,gy(x,z)+q*2.6f,z),V(1,.36f,.10f),34,2);}
  for(int i=0;i<40;i++){float a=rnf(&R)*6.28f,r=rnr(&R,46,64),x=-14+cosf(a)*r,z=574+sinf(a)*r*.93f;nea e=nearP(x,z);if(fabsf(e.o)<9||hypotf(x-PITX,z-PITZ)<20||field(V(x,gy(x,z)+1,z))<.5f)continue;eggs(x,z,3+rnu(&R)%5,2.6f,1.1f,i&1?34:0,&R);}
  for(int i=0,n=0;i<700&&n<80;i++){v3 o=V(-14+rnr(&R,-30,30),YQ+rnr(&R,12,42),574+rnr(&R,-28,28)),p,m,q,b;float a=rnf(&R)*6.28f;if(!hitW(o,nrm(V(cosf(a),rnr(&R,-.1f,.9f),sinf(a))),120,&p,&m)||!hitW(o,nrm(V(-cosf(a+rnr(&R,-1,1)),rnr(&R,-.5f,.5f),-sinf(a))),120,&q,&b))continue;v3 md=mix3(p,q,.5f);if(md.y-gy(md.x,md.z)<9||!clrS(p,q,3.6f))continue;strand(&W,p,q,.07f+.20f*rnf(&R)*rnf(&R),.06f,V(.86f,.60f,.56f),KB,13,6);n++;}
  hangs(s13+30,PL-8,50,2.2f,&R);stones(s13,PL,80,&R);light(V(-14,YQ+48,570),V(.58f,.42f,.74f),2300,16);light(V(-54,YQ+22,600),V(1,.44f,.18f),1500,9);light(V(24,YQ+30,540),V(.52f,.34f,.95f),1300,12);light(V(PITX,YQ-22,PITZ),V(.24f,.80f,.86f),6500,8);light(V(PITX,YQ+15,PITZ),V(.22f,.80f,.88f),2000,6);sun(V(PITX,YQ-70,PITZ),V(0,1,0),V(.26f,.86f,1),10.5f,1.5f,125,.62f);
  for(float s=s7+8,i=0;s<s9+6;s+=16,i++)light(off(s,0,5.5f),(int)i&1?V(.52f,.50f,1):V(1,.50f,.24f),26,2);for(float s=s12,i=0;s<s13;s+=16,i++)light(off(s,0,5.5f),(int)i&1?V(.70f,.36f,1):V(1,.50f,.26f),30,2);for(float s=s9+16;s<s10+4;s+=18)light(off(s,0,5.5f),V(.56f,.60f,.95f),24,2);light(off(s13+6,0,5.5f),V(.70f,.44f,1),46,2);light(off(s13+22,0,6.5f),V(1,.52f,.30f),52,2);(void)s11;cnt("女王の間");{rng A={1511},B={1512},C={1513};bra15A(&A);bra15B(&B);bra15C(&C);}}
static void wat15(void){rng R={1555};{rng Q={1545};wat15b(&Q);}for(int i=0;i<150;i++){int q=i<40;float s=q?rnr(&R,2,sC(1.7f)):rnr(&R,sC(12),PL-6),a=rnr(&R,.22f,.78f)*PI;v3 p,m;if(!wallAt(s,a,2.5f,&p,&m)||m.y>-.2f)continue;float g=p.y-gy(p.x,p.z),l=fminf(.8f+(q?3.2f:7.5f)*powf(rnf(&R),2),g-3.4f);if(l<.4f)continue;thr(add(p,V(0,.15f,0)),V(p.x+rnr(&R,-.1f,.1f),p.y-l,p.z),.022f,0,q?V(.62f,.30f,.75f):V(1.0f,.46f,.20f),&R);}}
static float lowy15(float x,float z,float y){return plan(x,z,-14,574,75,70,.35f)<1.03f?fminf(y,YQ):y;}
static void init15(void){LOWY=lowy15;WLV=wlv15;stage(P15,sizeof P15/sizeof*P15,S15,sizeof S15/sizeof*S15);branch(P15a,sizeof P15a/sizeof*P15a,S15a,sizeof S15a/sizeof*S15a);branch(P15b,sizeof P15b/sizeof*P15b,S15b,sizeof S15b/sizeof*S15b);branch(P15c,sizeof P15c/sizeof*P15c,S15c,sizeof S15c/sizeof*S15c);laneGrid();AIR=air15;FLO=flo15;MAT=mat15;DEC=deco15;CAR=car15;WAT=wat15;BB[0]=92;BB[1]=86;BB[2]=-100;BB[3]=66;}
