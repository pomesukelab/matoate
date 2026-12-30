// 作戦 14「卵の回廊」：大縦穴の底 → 水晶の谷 → 地底湖 → 糸の広間 → 卵の回廊
static const cpt P14[]={{0,-16,0},{2,18,0},{10,62,-4},{27,102,-10},{52,150,-16},{66,196,-22},{64,232,-27},{40,290,-33.9f},{-2,342,-33.3f},{-46,376,-42},{-80,415,-48},{-86,466,-54},{-80,500,-57.5f},{-42,650,-71}};
static const sta S14[]={{0,14,14,.2f,2},{1.2f,14,14,.2f,2},{2,8.5f,10.5f,.3f,2.1f},{2.6f,10,15,.3f,2},{3.2f,17,29,.34f,1.9f},{4,20,33,.36f,1.8f},{5,17,28,.34f,1.9f},{5.6f,8.5f,11,.3f,2.2f},{6.2f,9,11,.3f,2.2f},{8.3f,9,10,.3f,2.2f},{9,7.5f,9,.35f,2.1f},{9.6f,9,10,.3f,2},{11,8,10,.32f,2},{11.7f,8.5f,11,.3f,2},{12.1f,12.6f,19,.24f,1.75f},{13,12.6f,19.5f,.24f,1.75f}};
// 分かれ道：A 滝の水が流れる道（縦穴の底 → 滝の広間 → 地底湖の西の岸）、B 大きのこの森（湖 → 森 → 糸の広間）、C まゆの広間（糸の広間 → まゆ → 卵の回廊）
enum{A14=1,B14,C14};
static const cpt P14a[]={{-28,24,0},{-50,54,-4},{-66,92,-9.5f},{-68,134,-15},{-52,176,-20.5f},{-34,212,-25.5f},{-25,246,-30},{-18,276,-32.8f},{-14,306,-33.3f},{-4,335,-33.3f}},P14b[]={{20,317,-33.6f},{38,332,-33.5f},{52,350,-33.3f},{57,374,-36.6f},{44,398,-40.6f},{16,412,-43.8f},{-14,418,-46},{-42,419,-47.2f},{-60,418,-47.6f}},P14c[]={{-104,424,-48.6f},{-130,442,-51.5f},{-147,472,-55},{-146,508,-58.5f},{-128,540,-61.5f},{-100,566,-64},{-72,580,-65},{-60,581,-65}};
static const sta S14a[]={{0,10,13,.3f,2},{.10f,9,12,.3f,2.1f},{.20f,8.6f,11.5f,.3f,2.1f},{.32f,10,15,.3f,2},{.5f,9,12.5f,.3f,2.1f},{.62f,8.6f,11.5f,.3f,2.1f},{.78f,9.2f,12.5f,.3f,2.1f},{1,8,14,.3f,2}},S14b[]={{0,8,13,.3f,2},{.22f,8.4f,12,.3f,2.1f},{.45f,10,15,.3f,2},{.72f,8.6f,11,.3f,2.1f},{.88f,8.4f,11.5f,.3f,2.1f},{1,8.5f,13,.3f,2}},S14c[]={{0,8.5f,13,.3f,2},{.14f,8.4f,11.5f,.3f,2.1f},{.38f,10,15,.3f,2},{.62f,8.6f,11,.3f,2.1f},{.82f,8.4f,11,.3f,2.1f},{1,9.5f,14,.3f,2}};
static const float RK14[4][4]={{0},{2.0f,1.05f,.62f,.95f},{2.1f,.80f,.12f,.42f},{1.7f,.80f,.28f,.35f}}; // 分かれ道の岩の荒さ
#define WAX (-68.f) // 滝の広間
#define WAZ 116.f
#define SHX 42.f // きのこの森
#define SHZ 388.f
#define CCX (-150.f) // まゆの広間
#define CCZ 488.f
#define PBX 28.f // きのこの森の池
#define PBZ 385.f
static float FA3[2]={-95.5f,112}; // 滝の広間の大きい滝の、出てくる所（x, z）
static float PBY=-999,WPY=-999,WPX,WPZ; // 池の水面の高さ。滝つぼ（滝の広間）の水面の高さと場所（どちらも init14 で決める）
#define LKX 38.f
#define LKZ 291.f
#define LKY (-33.9f)
#define FA1X (-29.6f) // 滝 2 つの上の場所
#define FA1Z 1.2f
#define FA2X 25.8f
#define FA2Z (-6.1f)
static float lakeQ(float x,float z){float X=x-LKX,Z=z-LKZ,c=cosf(.5f),s=sinf(.5f),u=(X*c-Z*s)/57,v=(X*s+Z*c)/46;return sqrtf(u*u+v*v);}
static float air14(v3 p,const nea*n,float d){float x=p.x,y=p.y,z=p.z,s=n->sm;
  float th=clampf((s-sC(12))/6,0,1),cv=ss(sC(2.4f),sC(3),s)*(1-ss(sC(5.2f),sC(5.8f),s)),lk=ss(1.5f,.9f,lakeQ(x,z)),wb=ss(62,36,hypotf(x+80,z-418)),sf=0;
  if(z<95&&hypotf(x,z-12)<90){float X=x,Z=z-12,r=hypotf(X,Z),a=atan2f(Z,X),yy=y-88,g=ss(20,30,y)*(1-ss(80.5f,85,y)),R=mixf(45-8*ss(5,30,y),32.6f+3.7f*spir(a+PI,yy),g)+22*ss(82,88,y)*(1-ss(100,128,y)*.9f);sf=g;float e=R-r+(5.5f-4.6f*g)*fbm(cosf(a)*1.9f,y*.010f,sinf(a)*1.9f+4,3)+(1-g)*1.5f*(fabsf(gn(cosf(a)*5,y*.016f,sinf(a)*5))*2.6f-.6f);e=smin(e,128+6*gn(x*.05f,0,z*.05f)-y,9);e=fminf(e,y+5);d=smax(d,e,mixf(3.5f,.8f,g));}
  d=smax(d,hall(p,V(LKX,-33,LKZ),57,46,.5f,27,9,2.2f,2.5f),4);
  d=smax(d,hall(p,V(-80,-48,418),35,37,0,41,7,2,1.7f),3.5f);
  d=smax(d,hall(p,V(WAX,-12.4f,WAZ),28,32,.1f,34,7,2.1f,2.0f),4); // 滝の広間
  d=smax(d,hall(p,V(SHX,-39.5f,SHZ),31,26,.35f,27,7,2.1f,2.2f),4); // きのこの森
  d=smax(d,hall(p,V(CCX,-56.6f,CCZ),25,33,.05f,31,7,2.1f,1.9f),4); // まゆの広間
  {float X=x-WAX+26,Y=y-(WPY+24.8f),Z=z-FA3[1];if(X>-15&&X<8&&fabsf(Y)<8&&fabsf(Z)<10){float r=hypotf(Z*.62f,(Y+.06f*X)*1.05f)/1.0f,e=2.45f+.5f*gn(X*.35f,4,2)-r;d=smax(d,fminf(e,fminf(X+13,8-X)),.8f);}} // 広間の西の壁の高い所の、大きい滝が出てくる穴
  float A[4]={mixf(1.7f,3.6f,fmaxf(cv,fmaxf(lk,wb))),mixf(.75f,1.35f,fmaxf(cv,wb))*(1-.45f*th),.55f*(1-th)*(1-.6f*lk),mixf(1.05f,.28f,fmaxf(th,sf))};lmix(n,RK14,A);
  d+=rockN(p,A[0],A[1],A[2])*(1-.75f*sf);
  if(fabsf(d)<5)d+=blk(p,mixf(6.2f,8.5f,fmaxf(lk,cv)),.5f,.3f)*A[3];
  if(th>0&&n->wm>0){float q=(s-sC(12)-4)/7.6f,f=fabsf(frc(q)-.5f)*7.6f;if(q>0&&s<PL-6)d-=n->wm*th*(1.3f*expf(-f*f*.85f)+.35f*sinf(n->o*.9f+y*.7f)*expf(-f*f*.3f))*ss(-1,2.5f,p.y-n->y);} // 骨のような柱：7.6m ごと
  return d;}
static float flo14(float x,float z,const nea*n,float y){float h=y+bumpF(x,z)*.75f;
  float r=hypotf(x+13.5f,z-39);h+=6.0f*ss(16.5f,2,r)*(1+.4f*fbm(x*.13f,1,z*.13f,2)); // 縦穴の底の、崩れた石の山（左が滝の道、右が水晶の谷）
  {float w=1+.25f*gn(x*.16f,3,z*.16f),a=hypotf(x-FA1X-4.4f,z-FA1Z-1.6f)*w,b=hypotf(x-FA2X+3.4f,z-FA2Z-2.4f)*w;if(a<11)h=mixf(h,-1.55f,ss(9,5,a));if(b<9)h=mixf(h,-1.4f,ss(7,3.6f,b));} // 滝つぼ
  float q=lakeQ(x,z),L=ss(1.02f,.80f,q);if(L>0){float w=4.6f+1.8f*gn(n->u*.055f,9,2),dp=ss(w,w+7,fabsf(n->o)),is=0;static const float I[7][3]={{66,281,8},{58,302,6},{17,300,7},{12,277,9},{39,318,7},{33,260,6},{74,300,6}};for(int i=0;i<7;i++){float d=hypotf(x-I[i][0],z-I[i][1])/I[i][2];is=fmaxf(is,ss(1.15f,.35f,d));}h+=L*(-4.8f*dp*(1-is*1.12f));}
  {float yw,t,o=strO(x,z,&yw,&t);if(fabsf(o)<16&&t>-9){float po=ss(17,7,hypotf(x-WPX,z-WPZ)),w=2.1f+.6f*gn(t*.13f,3,1)+.35f*gn(t*.41f,3,5)+8.2f*po,u=fabsf(o)/w,fo=ss(6.0f,2.6f,fabsf(n->o))*(1-po),k=ss(-7,-1,t)*ss(SM.L+3,SM.L-6,t);h=mixf(h,smax(h,yw+.30f,.35f),k*ss(2.1f,1.5f,u)*ss(.75f,1.05f,u)); // 岸：水がこぼれないように、少しもり上げる
      float e=u<1?yw-mixf(1.0f,.26f,fo)*(1-u*u)*mixf(1,.92f,po)+.10f*gn(x*.6f,3,z*.6f)*(1-u*u)-.04f:yw+(u-1)*w*.42f;h=mixf(h,smin(h,e,.4f),k);}} // 滝の道の沢
  {float r=hypotf((x-PBX)*.9f,z-PBZ)*(1+.22f*gn(x*.15f,3,z*.15f)+.08f*gn(x*.5f,3,z*.5f));if(r<13){h=mixf(h,smax(h,PBY+.35f,.4f),ss(12.5f,10,r)*ss(6.6f,8.6f,r));h=mixf(h,PBY-1.15f*(1-r*r/64),ss(8.6f,7.4f,r));}} // きのこの森の池
  if(n->lw[B14]>0)h+=n->lw[B14]*ss(4.2f,9,fabsf(n->o))*ss(10,14,hypotf(x-PBX,z-PBZ))*(.95f*fbm(x*.085f+3,1,z*.085f,2)+.45f); // 森の小さなもり上がり
  return h;}
static void mat14(v3 p,v3 n,const nea*q,v3*c,float*k,int*f){float s=q->sm,wm=q->wm,cv=wm*ss(sC(2.3f),sC(3),s)*(1-ss(sC(5.3f),sC(6.1f),s)),lk=ss(1.35f,.95f,lakeQ(p.x,p.z)),wb=wm*ss(sC(8.8f),sC(9.8f),s)*(1-ss(sC(11),sC(11.8f),s)),co=wm*ss(sC(11.2f),sC(12.1f),s),st=1-ss(40,75,hypotf(p.x,p.z-12)),la=q->lw[A14],lb=q->lw[B14],lc=q->lw[C14],v=.88f+.26f*(.5f+.5f*gn(p.x*.11f,p.y*.13f,p.z*.11f));
  v3 a=V(.94f,.96f,1.0f);a=mix3(a,V(.74f,.80f,1.02f),cv);a=mix3(a,V(1.06f,1.04f,.96f),lk);a=mix3(a,V(1.0f,.95f,.88f),wb);a=mix3(a,V(1.02f,.93f,.86f),co);a=mix3(a,V(.86f,.94f,.95f),la);a=mix3(a,V(.98f,1.0f,.90f),lb);a=mix3(a,V(1.0f,.95f,.88f),lc);*c=mul(a,v);
  float nb=fbm(p.x*.055f+20,p.y*.055f,p.z*.055f,3),ms=ss(-.30f,.35f,gn(p.x*.075f,p.y*.06f,p.z*.075f+3)+.25f*gn(p.x*.27f,p.y*.2f,p.z*.27f)),yy=p.y-q->y;k[0]=co*(.95f+.9f*nb)+wb*(.05f+1.3f*nb)+st*ss(.05f,.45f,nb+.35f*ss(-4,30,p.x))*1.25f*ss(34,8,p.y)*(1-la)+lc*(.16f+1.35f*nb);k[1]=.18f+.30f*cv+.25f*st+lk*(.40f+.5f*ss(LKY+1.4f,LKY-.1f,p.y))+.15f*co+.46f*la+.20f*lb;k[2]=lk*.32f+.10f*la;k[3]=(la*(.35f+.50f*ms)*ss(30,8,yy)+lb*(.40f+.55f*ms))*(1-.6f*lk);
  if(*f){float e=fabsf(q->o);k[2]=.55f*ss(4,11,e)+.4f*gn(p.x*.13f+4,1,p.z*.13f);k[3]=.30f*lk;if(st>0)k[1]=fmaxf(k[1],.95f*ss(14,9,fminf(hypotf(p.x-FA1X-4,p.z-FA1Z-1.6f),hypotf(p.x-FA2X+3,p.z-FA2Z-2)+3)));if(wb+lc>0)*c=mix3(*c,V(1.75f,1.70f,1.60f),(wb+lc)*.8f*ss(-.05f,.35f,gn(p.x*.15f+7,2,p.z*.15f)));
    if(la+lb>0){*c=mix3(*c,had(*c,V(.60f,.82f,.44f)),fminf(1,la+lb)*(.35f+.60f*ms)*mixf(ss(2.0f,6.5f,e),1,.45f*lb));k[0]-=.5f*(la+lb);float yw,t,o=fabsf(strO(p.x,p.z,&yw,&t));if(o<12)k[1]=mixf(k[1],1.0f,la*ss(7.5f,3.0f,o)*.8f);k[1]=mixf(k[1],.95f,ss(15,8.5f,hypotf(p.x-PBX,p.z-PBZ))*lb);}}}
static v3 HGP[140][2];static int NHG; // まゆを下げる糸の、上と下
static void bra14A(rng*R);static void bra14B(rng*R);static void bra14C(rng*R);static void wat14b(rng*R); // b14.h
static void deco14(void){rng R={1401};float sh=sC(1.6f),s2=sC(2),s3=sC(3),s5=sC(5.3f),s6=sC(6),s7=sC(7),s8=sC(8),s9=sC(9.3f),s10=sC(10),s11=sC(11),s12=sC(12);(void)s7;(void)s10;cnt("岩");
  // ---- 大縦穴の底：がれきの山、前進基地、垂れた綱、卵
  pile(-13.5f,40,14,80,3.2f,&R);pile(33,16,9,24,1.6f,&R);stones(4,s2,60,&R);ups(6,sh,12,1.1f,.80f,&R);
  static const float LP[3][2]={{4,36},{-6,50},{17,42}};for(int i=0;i<3;i++){float x=LP[i][0],z=LP[i][1];lampP(x,z,V(6-x,0,62-z),46);}
  {v3 g=V(.15f,.17f,.095f),wd=V(.22f,.16f,.09f);tent(-13.5f,-10,-PI/2-.12f,3.8f,5.6f,3.0f,g,26);tent(-16.5f,-2.2f,-PI/2+.25f,3.6f,5.0f,2.9f,g,24);desk(-8.4f,-4.6f,-PI/2+.2f,3);towerL(-8.5f,-14.5f,.14f,5.8f,230,V(1,.93f,.80f));towerL(10.5f,-13.5f,-.22f,5.8f,230,V(1,.93f,.80f));genr(14.2f,-13,1.2f);mast(15.5f,-5.5f,12.5f);
    frm f=frY(10.6f,-6.2f,.2f);crate(&f,0,0,0,0,1.3f,g);crate(&f,1.75f,0,.1f,.1f,1.25f,g);crate(&f,.9f,.93f,.05f,.2f,1.1f,wd);crate(&f,.2f,0,1.5f,-.25f,1.0f,wd);crate(&f,2.1f,0,1.45f,.4f,.9f,g);for(int i=0;i<5;i++)drum(13.4f+.72f*(i%3)+.3f*(i/3),1.0f+.75f*(i/3),i&1?V(.05f,.12f,.06f):V(.33f,.06f,.03f));
    sandb(-6.4f,14.5f,.10f,5.4f,3,.10f,&R);sandb(8.6f,15.6f,-.12f,5.4f,3,.10f,&R);sandb(-11.5f,9.5f,-.9f,3.6f,2,.0f,&R);frm h=frY(-9.2f,3.8f,.5f);crate(&h,0,0,0,0,1.0f,wd);crate(&h,1.2f,0,.1f,.3f,.8f,g);}
  towerL(-12.5f,11.5f,.20f,5.4f,210,V(1,.93f,.80f));towerL(14,12.5f,-.30f,5.4f,170,V(1,.93f,.80f));{v3 g=V(.15f,.17f,.095f),wd=V(.22f,.16f,.09f);frm f=frY(10.4f,8.6f,-.4f);crate(&f,0,0,0,0,1.2f,g);crate(&f,1.6f,0,.2f,.2f,1.2f,g);crate(&f,.8f,.86f,.1f,-.1f,1.0f,wd);for(int i=0;i<4;i++)drum(-9.8f-.70f*(i%2)-.3f*(i/2),9.2f+.72f*(i/2),i&1?V(.05f,.12f,.06f):V(.33f,.06f,.03f));}
  for(int i=0;i<6;i++){float t=(i+.5f)/6;smp q=atS(mixf(34,sh-6,t));float e=i&1?3.4f:-3.4f;flare(q.x+q.tz*e,q.z-q.tx*e,&R);} // 横穴への目じるしの発炎筒
  {v3 q=V(3.4f,gy(3.4f,-15)+.35f,-15);frm g=frA(q,.1f,0,0);v3 c=V(.50f,.36f,.05f);bxF(&g,0,0,0,1.1f,.07f,.9f,V(.2f,.2f,.2f),E0,K4,4);for(int i=0;i<4;i++){v3 p=at(&g,i&1?1.05f:-1.05f,0,i&2?.85f:-.85f);rail3(p,V(p.x,p.y+2.2f,p.z),.035f,c);rail3(V(p.x,p.y+2.2f,p.z),V(q.x,p.y+3.4f,q.z),.03f,c);}for(int i=0;i<3;i++){rail3(at(&g,i==0?-1.05f:1.05f,1.1f,i==2?-.85f:.85f),at(&g,i==1?1.05f:-1.05f,1.1f,i==0?.85f:-.85f),.028f,c);}}
  for(int i=0;i<18;i++){float a=i*.349f+.2f*rnf(&R),r=39+6*rnf(&R),x=cosf(a)*r,z=12+sinf(a)*r;v3 p=V(x,89.6f,z);light(p,V(1,.74f,.44f),30,.3f);frm f=frA(p,0,0,0);lampF(&f,0,0,0,.25f,.25f,.25f,V(1,.8f,.5f),8);} // ふちの灯り（13 番の終わりの所）
  for(int k=0;k<6;k++)for(int j=0;j<7;j++){float a=(j+.5f)*2*PI/7,y=88+spirY(a,k);if(y>80||y<27)continue;float x=-cosf(a)*33.6f,z=12-sinf(a)*33.6f;frm f=frA(V(x,y+1.9f,z),0,0,0);lampF(&f,0,0,0,.15f,.17f,.15f,V(1,.80f,.50f),8);lightF(V(x+cosf(a)*.7f,y+2.0f,z+sinf(a)*.7f),V(1,.72f,.42f),17,.2f);} // らせんの段の灯り
  light(V(0,40,12),V(.44f,.66f,1),1050,16);light(V(0,74,12),V(.50f,.66f,1),1200,14);light(V(0,107,12),V(.40f,.66f,1),3000,14);light(V(0,14,14),V(.55f,.72f,1),70,12);sun(V(-20,87,-8),V(.36f,-1,.30f),V(.82f,.92f,1),3.4f,1.9f,88,.75f);sun(V(24,87,34),V(-.33f,-1,-.02f),V(.82f,.92f,1),3.0f,1.6f,88,.65f);
  for(int i=0;i<16;i++){float a=-.75f+i*.14f+.1f*rnf(&R),r=33+6*rnf(&R),x=cosf(a)*r,z=12+sinf(a)*r;if(field(V(x,gy(x,z)+1,z))<.5f||hypotf(x-FA2X,z-FA2Z)<8)continue;eggs(x,z,3+rnu(&R)%5,2.8f,.85f,i&1?46:0,&R);}
  for(int i=0;i<34;i++){float a=rnr(&R,-1.1f,1.8f);v3 p,m,q,b;v3 o=V(0,rnr(&R,3,15),12);if(!hitW(o,V(cosf(a),rnr(&R,-.1f,.5f),sinf(a)),90,&p,&m))continue;if(!hitW(mad(p,m,.3f),nrm(V(m.x*.5f+rnr(&R,-.7f,.7f),-1,m.z*.5f+rnr(&R,-.7f,.7f))),40,&q,&b))continue;strand(&W,p,q,.04f+.10f*rnf(&R)*rnf(&R),.10f,V(1.0f,.80f,.66f),KB,11,6);}cnt("縦穴の底");
  // ---- 水晶の谷：頭の上で交差する長い水晶と、壁ぎわのむれ
  static const v3 CC[4]={{.05f,.36f,.80f},{.06f,.50f,.78f},{.30f,.13f,.78f},{.05f,.58f,.52f}};
  stones(s2,s5,80,&R);hangs(s2,s5,22,1.3f,&R);ups(s2,s5,14,1.1f,.8f,&R);
  for(int i=0,n=0;i<900&&n<40;i++){float s=rnr(&R,s3-16,s5+4),a=rnr(&R,-.02f,1.02f)*PI;v3 p,m;if(!wallAt(s,a,3.5f,&p,&m))continue;v3 c=off(s+rnr(&R,-13,13),rnr(&R,-6,6),rnr(&R,6,16)),d=nrm(add(nrm(sub(c,p)),mul(m,.35f)));float L=7+16*powf(rnf(&R),1.2f);v3 q2,m2;int thr=hitW(mad(p,d,.6f),d,L+3,&q2,&m2);if(thr)L=len(sub(q2,p))+1.4f;float r=(.26f+.024f*L)*(.7f+.6f*rnf(&R));int bad=0;for(float t=0;t<=L;t+=.7f){v3 g=mad(p,d,t);nea e=nearP(g.x,g.z);if(fabsf(e.o)<6.2f&&g.y-gy(g.x,g.z)<5.6f+r)bad=1;}if(bad||L<5)continue;v3 cc=CC[rnf(&R)<.62f?rnu(&R)%2:rnf(&R)<.7f?2:3];nea e=nearP(p.x,p.z);if(fabsf(e.o)>8||p.y-gy(p.x,p.z)>8)burst(p,d,L,r,cc,.62f,&R);else cryst(&W,mad(p,d,-.8f),d,L,r,cc,.62f,&R,0);if(n%2==0)light(mad(p,d,L*.55f),mul(cc,1.25f),24+5*L*.6f,1.4f);n++;}
  for(int i=0;i<52;i++){float s=rnr(&R,s2-14,s5+16),a=rnf(&R)<.5f?0:PI;v3 p,m;if(rnf(&R)<.3f){a=rnr(&R,.12f,.88f)*PI;if(!wallAt(s,a,3,&p,&m))continue;}else{if(!wallAt(s,a,1.3f,&p,&m))continue;p=mad(p,V(m.x,0,m.z),.7f);p.y=gy(p.x,p.z)-.2f;m=nrm(V(m.x*.6f,1,m.z*.6f));}float h=.8f+3.2f*powf(rnf(&R),2);v3 cc=CC[rnf(&R)<.6f?0:rnu(&R)%4];burst(p,m,h,.10f+.055f*h,cc,.9f,&R);light(add(mad(p,m,h*.65f),V(0,.3f,0)),cc,14+12*h,h*.35f);}cnt("水晶");
  // ---- 地底湖：島の大きなきのこ、つらら石、天井いっぱいの光る虫（星のように見える）
  stones(s6,s8,60,&R);hangs(s6+12,s8-6,95,1.25f,&R);ups(s6+14,s8-14,26,1.1f,.25f,&R);
  static const float I2[7][4]={{66,281,6,7.5f},{58,302,3.6f,5.5f},{17,300,4.2f,6.5f},{12,277,5.5f,8.5f},{39,318,4.4f,6},{33,260,3.4f,5},{74,300,3.6f,5}};for(int i=0;i<7;i++){v3 c=i&1?V(.24f,.62f,1.0f):V(.20f,1.0f,.72f);shrooms(I2[i][0],I2[i][1],3+rnu(&R)%3,I2[i][2]*.55f,I2[i][3],c,30+8*I2[i][3],&R);shrooms(I2[i][0],I2[i][1],10,I2[i][2]*.95f,1.1f,c,0,&R);}
  for(int i=0;i<28;i++){float s=rnr(&R,s6-4,s8+4),a=rnf(&R)<.5f?0:PI;v3 p,m;if(!wallAt(s,a,1.4f,&p,&m))continue;p=mad(p,m,1);nea e=nearP(p.x,p.z);if(fabsf(e.o)<4.2f)continue;shrooms(p.x,p.z,5,1.5f,.8f+1.1f*rnf(&R),i%3?V(.20f,1.0f,.70f):V(.24f,.60f,1.0f),i%2?13:0,&R);}
  for(int i=0;i<2600;i++){float a=rnf(&R)*6.28f,r=sqrtf(rnf(&R));v3 o=V(LKX+cosf(a)*r*50,LKY+6,LKZ+sinf(a)*r*42),p,m;if(!hitW(o,nrm(V(rnr(&R,-.5f,.5f),1,rnr(&R,-.5f,.5f))),60,&p,&m)||m.y>-.1f)continue;float cl=gn(p.x*.09f,p.y*.09f,p.z*.09f+3);if(cl<-.12f+rnf(&R)*.25f)continue;float z=.035f+.05f*rnf(&R);worm(mad(p,m,.05f+.5f*rnf(&R)*rnf(&R)),z);}
  light(V(LKX-14,LKY+17,LKZ+6),V(.34f,.60f,1),60,13);light(V(LKX+18,LKY+17,LKZ-6),V(.34f,.60f,1),60,13);cnt("湖");
  // ---- 糸の広間：壁から壁へ張った糸、天井から下がるまゆ（幕は wat14 で）
  stones(s9-10,s11,44,&R);hangs(s9,s11,20,1.2f,&R);v3 wc=V(.64f,.63f,.58f);
  for(int i=0;i<30;i++){float a=rnf(&R)*6.28f,r=6+23*rnf(&R),x=-80+cosf(a)*r,z=418+sinf(a)*r;v3 p,m;if(!upAt(x,z,&p,&m))continue;nea ne=nearP(x,z);float g=p.y-gy(x,z),l=2.1f+1.5f*rnf(&R),hh=clampf(rnr(&R,l+.8f+(fabsf(ne.o)<5?3.4f:0),15),0,g-3);v3 e=V(x,gy(x,z)+hh,z);if(NHG<60){HGP[NHG][0]=p;HGP[NHG++][1]=e;COA=p.y;}cocoon(V(x,e.y-l*.46f,z),V(rnr(&R,-.08f,.08f),1,rnr(&R,-.08f,.08f)),l,l*.21f,mul(wc,.80f+.25f*rnf(&R)),&R);}
  for(int i=0;i<16;i++){float a=rnf(&R)*6.28f,r=17+13*rnf(&R),x=-80+cosf(a)*r,z=418+sinf(a)*r;nea ne=nearP(x,z);if(fabsf(ne.o)<5||!inAir(x,z,.8f))continue;float l=2.0f+1.0f*rnf(&R),w=rnf(&R)*6.28f;cocoon(V(x,gy(x,z)+l*.17f,z),V(cosf(w),.12f,sinf(w)),l,l*.22f,mul(wc,.75f+.25f*rnf(&R)),&R);}
  light(V(-78,gy(-80,418)+32,422),V(.62f,.82f,1.0f),1150,7);light(V(-98,gy(-98,430)+10,430),V(.60f,.80f,1.0f),90,3);light(V(-60,gy(-60,402)+10,402),V(.60f,.80f,1.0f),90,3);light(V(-85,gy(-85,452)+5,452),V(1,.50f,.20f),46,2);for(float s=s8-10;s<s9;s+=20)light(off(s,0,5.5f),V(.55f,.90f,.74f),14,2);for(float s=s2-16;s<s2+20;s+=18)light(off(s,0,6),V(.50f,.72f,1),18,2);for(int i=0;i<9;i++){float a=i*.7f+rnf(&R),r=24+7*rnf(&R),x=-80+cosf(a)*r,z=418+sinf(a)*r;nea ne=nearP(x,z);if(fabsf(ne.o)>5&&field(V(x,gy(x,z)+1,z))>.6f)eggs(x,z,4,2.4f,.8f,i%2?36:22,&R);}cnt("糸の広間");
  // ---- 卵の回廊：柱と柱の間に、両側の卵。奥に、とじた門
  for(float s=s12+4;s<PL-14;s+=7.6f)for(int e=-1;e<2;e+=2){v3 p,m;if(!wallAt(s,e>0?PI:0,1.2f,&p,&m))continue;p=mad(p,V(m.x,0,m.z),1.9f);eggs(p.x,p.z,5,1.8f,1.0f,30,&R);v3 h,q;for(int j=0;j<3;j++){float a=(e>0?PI-1:1)*(.24f+.17f*j);if(wallAt(s+rnr(&R,-1.6f,1.6f),a<0?PI+a:a,2.2f,&h,&q)){float v=.8f+.4f*rnf(&R),r=.62f+.35f*rnf(&R);egg(&W,mad(h,q,r*.5f),q,r,V(1.25f*v,.42f*v,.08f*v),.34f,&R);}}}
  for(int i=0;i<80;i++){float s=rnr(&R,s11,PL-10),a=rnr(&R,.22f,.78f)*PI;v3 p,m,q,b;if(!wallAt(s,a,2.5f,&p,&m)||!wallAt(s+rnr(&R,-7,7),PI-a+rnr(&R,-.4f,.4f),2.5f,&q,&b))continue;v3 md=mix3(p,q,.5f);if(md.y-gy(md.x,md.z)<6.5f)continue;strand(&W,p,q,.05f+.17f*rnf(&R)*rnf(&R),.05f,V(1,.76f,.62f),KB,9,6);}
  int u=0;for(float s=s11;s<PL-12;s+=22,u++)light(off(s,0,12),u&1?V(.46f,.62f,1):V(1,.62f,.40f),u&1?26:30,5);gate(PL-3.4f,0,1,&R);light(off(PL-8.5f,0,6),V(1,.44f,.13f),190,3);light(off(PL-5,3,1.5f),V(1,.44f,.13f),30,1);cnt("回廊");{rng Q={1411};bra14A(&Q);Q.s=1412;bra14B(&Q);Q.s=1413;bra14C(&Q);}}
static float lv14(float x,float z,float*fx,float*fz){*fx=.12f;*fz=.05f;return lakeQ(x,z)<1.3f&&z<345?LKY:-999;}
static float lv14b(float x,float z,float*fx,float*fz){float a=hypotf(x-FA1X-4.4f,z-FA1Z-1.6f),b=hypotf(x-FA2X+3.4f,z-FA2Z-2.4f);float dx=a<b?x-FA1X-4.4f:x-FA2X+3.4f,dz=a<b?z-FA1Z-1.6f:z-FA2Z-2.4f,l=hypotf(dx,dz)+1;*fx=dx/l*.6f;*fz=dz/l*.6f;return a<11||b<9?-.42f:-999;}
static float lv14s(float x,float z,float*fx,float*fz){float y,t,o=strO(x,z,&y,&t);*fx=*fz=0;if(fabsf(o)>13||t<0||t>SM.L-1.5f)return -999;float e=.8f,a,b,t1=t,t2=t;strO(x+e,z,&a,&t1);strO(x,z+e,&b,&t2);float gx=t1-t,gz=t2-t,l=hypotf(gx,gz),sp=ss(16,8,hypotf(x-WPX,z-WPZ));if(l>.01f&&l<4){*fx=gx/l*mixf(1.0f,.25f,sp);*fz=gz/l*mixf(1.0f,.25f,sp);}return y;} // 滝の道の沢
static float lv14p(float x,float z,float*fx,float*fz){*fx=.04f;*fz=-.03f;return hypotf(x-PBX,z-PBZ)<12?PBY:-999;} // きのこの森の池
static float wlv14(float x,float z){float a,b;return fmaxf(fmaxf(lv14(x,z,&a,&b),lv14b(x,z,&a,&b)),fmaxf(lv14s(x,z,&a,&b),lv14p(x,z,&a,&b)));}
static void wat14(void){rng R={1444};{rng Q={1445};wat14b(&Q);}water(LKX-66,LKZ-62,LKX+66,LKZ+62,1.8f,lv14);water(-42,-16,36,18,.9f,lv14b);water(SM.x0,SM.z0,SM.x0+SM.w,SM.z0+SM.h,.8f,lv14s);water(PBX-13,PBZ-13,PBX+13,PBZ+13,.9f,lv14p);fall(FA1X,FA1Z,82,-.5f,5.5f,1.224f,4.6f);fall(FA2X,FA2Z,84,-.5f,3.6f,-.96f,4);
  // 縦穴：上から下がる綱
  for(int i=0;i<5;i++){float x=-3+1.7f*i,z=-12.5f+(i&1);v3 P[12];float Q[12];for(int j=0;j<12;j++){float t=j/11.f;P[j]=V(x+(i-2)*1.4f*t,gy(x,z)+.05f+88*t,z-15*t*t);Q[j]=.030f;}thrP(P,Q,12,V(.42f,.36f,.26f),&R);}{v3 q=V(3.4f,gy(3.4f,-15)+3.7f,-15);thr(q,V(4.5f,88,-27),.030f,0,V(.42f,.36f,.26f),&R);}
  // 糸の広間：6 つの結び目から四方へ張った糸と大きな幕、壁の穴のじょうごの巣、垂れ幕、まゆ
  v3 wc=V(.86f,.88f,.90f);static const float HB[6][4]={{-79,421,20,10},{-97,431,13,9},{-61,405,14,9},{-95,400,22,8.5f},{-64,436,24,9},{-84,446,15,7}};
  for(int h=0;h<6;h++){v3 o=V(HB[h][0],gy(HB[h][0],HB[h][1])+HB[h][2],HB[h][1]);if(field(o)<1)continue;float w=h*1.1f+.3f;v3 X=V(cosf(w),.12f,sinf(w)),Y=V(-.25f*cosf(w),1,-.25f*sinf(w)),Z;X=nrm(X);Y=nrm(mad(Y,X,-dot(X,Y)));Z=crs(X,Y);webS(o,X,Y,HB[h][3],.95f,wc,&R);for(int i=0;i<16;i++){float a=i*2*PI/16+rnr(&R,-.16f,.16f);v3 d=nrm(add(add(mul(X,cosf(a)),mul(Y,sinf(a))),mul(Z,rnr(&R,-.45f,.45f)))),p,m;if(!hitW(o,d,60,&p,&m))continue;v3 q=mix3(o,p,.62f);nea e=nearP(q.x,q.z);if(fabsf(e.o)<6&&q.y-gy(q.x,q.z)<5)continue;thr(o,p,.007f+.016f*rnf(&R)*rnf(&R),.012f+.04f*rnf(&R),wc,&R);}}
  for(int i=0,n=0;i<900&&n<84;i++){v3 o=V(-80+rnr(&R,-18,18),gy(-80,418)+rnr(&R,4,32),418+rnr(&R,-19,19)),p,m,q,b;float a=rnf(&R)*6.28f;v3 d=nrm(V(cosf(a),rnr(&R,-.4f,.9f),sinf(a))),e=nrm(V(cosf(a+PI+rnr(&R,-1.1f,1.1f)),rnr(&R,-.4f,.9f),sinf(a+PI+rnr(&R,-1.1f,1.1f))));if(!hitW(o,d,70,&p,&m)||!hitW(o,e,70,&q,&b))continue;v3 md=mix3(p,q,.5f);if(md.y-gy(md.x,md.z)<5.5f)continue;thr(p,q,n%12==0?.045f+.03f*rnf(&R):.006f+.016f*powf(rnf(&R),2.f),.02f+.10f*rnf(&R)*rnf(&R),wc,&R);n++;}
  for(int i=0,n=0;i<200&&n<6;i++){float a=rnf(&R)*6.28f;v3 o=V(-80,gy(-80,418)+rnr(&R,3.5f,11),418),p,m;if(!hitW(o,V(cosf(a),0,sinf(a)),60,&p,&m))continue;nea e=nearP(p.x,p.z);if(fabsf(e.o)<9)continue;m.y*=.4f;m=nrm(m);funnel(mad(p,m,-.5f),m,rnr(&R,3,4.6f),1,wc,&R);v3 X,Y;basis(m,&X,&Y);NOHIT=64;{int c=mv(&W,mad(p,m,.45f),m,V(.004f,.004f,.004f),E0,.95f,0,0,0);for(int k=0;k<=10;k++){float b=k*2*PI/10;mv(&W,mad(add(add(p,mul(X,cosf(b)*1.1f)),mul(Y,sinf(b)*1.1f)),m,.35f),m,V(.004f,.004f,.004f),E0,.95f,0,0,0);if(k)mt(&W,c,c+k,c+k+1,4);}}NOHIT=0;n++;}
  for(int i=0,n=0;i<400&&n<15;i++){float a=rnf(&R)*6.28f,r=rnr(&R,12,31),x=-80+cosf(a)*r,z=418+sinf(a)*r;v3 p,m;if(field(V(x,gy(x,z)+2,z))<1||!upAt(x,z,&p,&m))continue;nea e=nearP(x,z);float g=p.y-gy(x,z),h=rnr(&R,7,17);if(g<12)continue;if(fabsf(e.o)<8)h=fminf(h,g-7);if(h<5)continue;drape(p,V(cosf(a+PI/2),0,sinf(a+PI/2)),rnr(&R,7,13),fminf(h,g-1),rnr(&R,.6f,1),wc,&R);n++;}
  for(int i=0,n=0;i<900&&n<16;i++){float a=rnf(&R)*6.28f,r=34*sqrtf(rnf(&R)),x=-80+cosf(a)*r,z=418+sinf(a)*r,R0=rnr(&R,3.5f,8),y=gy(x,z)+rnr(&R,3,30);nea e=nearP(x,z);v3 o=V(x,y,z);if(field(o)<1.2f||(fabsf(e.o)<9&&y-gy(x,z)<R0*.7f+4.5f))continue;float w=a+PI/2+rnr(&R,-.7f,.7f);v3 X=V(cosf(w),0,sinf(w)),Y=nrm(V(cosf(a)*rnr(&R,-.7f,.3f),1,sinf(a)*rnr(&R,-.7f,.3f)));X=nrm(mad(X,Y,-dot(X,Y)));if(webS(o,X,Y,R0,rnr(&R,.55f,1),wc,&R))n++;}
  for(int i=0;i<NHG;i++){int a=W.nv;thr(HGP[i][0],HGP[i][1],.022f,0,wc,&R);for(int j=a;j<W.nv;j++)W.v[j].sw=PEN(HGP[i][0].y,W.v[j].p.y);}coWrap(V(.95f,.95f,.92f),&R);
  for(int i=0,n=0;i<200&&n<8;i++){float s=rnr(&R,sC(8.4f),sC(11.7f));smp q=atS(s);int e=i&1?1:-1;v3 o=add(off(s,e*rnr(&R,3.5f,6),0),V(0,0,0));o.y=gy(o.x,o.z)+rnr(&R,5,8);if(field(o)<.8f)continue;if(webS(o,V(q.tz,0,-q.tx),V(0,1,0),rnr(&R,2.6f,4),rnr(&R,.5f,1),wc,&R))n++;}
  // 卵の回廊：天井から垂れる、ねばった糸
  for(int i=0;i<90;i++){float s=rnr(&R,sC(11.4f),PL-6),a=rnr(&R,.25f,.75f)*PI;v3 p,m;if(!wallAt(s,a,2.5f,&p,&m)||m.y>-.2f)continue;float g=p.y-gy(p.x,p.z),l=fminf(.8f+3.4f*powf(rnf(&R),2),g-3.2f);if(l<.4f)continue;v3 e=V(p.x+rnr(&R,-.1f,.1f),p.y-l,p.z);thr(add(p,V(0,.15f,0)),e,.020f,0,V(1.0f,.50f,.18f),&R);}}
// 沢：道の始まりからの長さ、道のまん中からの左右（左が正）、道からの高さ。滝つぼ（97〜117m）は平ら
static const float ST14[][3]={{27,6.6f,-.85f},{44,6.4f,-.85f},{62,6.0f,-.85f},{78,8.5f,-.9f},{90,13.5f,-1.0f},{101,18.0f,-1.1f},{113,18.0f,0},{124,14.0f,-1.0f},{136,7.6f,-.95f},{147,1.0f,-.8f},{157,-4.6f,-.85f},{175,-6.2f,-.85f},{200,-6.0f,-.85f},{226,-6.4f,-.85f},{248,-6.4f,-.85f},{264,-9.5f,-.9f},{276,-15,-1}};
static void str14(void){cpt C[24];int n=0;C[n++]=(cpt){-25.2f,3.2f,-.42f};C[n++]=(cpt){-32.5f,11,-.50f};C[n++]=(cpt){-39.5f,20.5f,-1.1f};int m=sizeof ST14/sizeof*ST14;for(int i=0;i<m;i++){float u=LN[A14].u0+ST14[i][0];v3 p=off(u,ST14[i][1],0);C[n]=(cpt){p.x,p.z,atS(u).y+ST14[i][2]};if(i==6){C[n].y=C[n-1].y-.02f;}n++;}for(int i=1;i<n;i++)C[i].y=fminf(C[i].y,C[i-1].y-.02f);C[n-1].y=LKY-.02f;C[n-2].y=fmaxf(C[n-2].y,LKY+.05f);{int k=3+5;WPX=(C[k].x+C[k+1].x)/2;WPZ=(C[k].z+C[k+1].z)/2;WPY=C[k].y;}strMake(C,n);}
static void init14(void){WLV=wlv14;WAT=wat14;stage(P14,sizeof P14/sizeof*P14,S14,sizeof S14/sizeof*S14);branch(P14a,sizeof P14a/sizeof*P14a,S14a,sizeof S14a/sizeof*S14a);branch(P14b,sizeof P14b/sizeof*P14b,S14b,sizeof S14b/sizeof*S14b);branch(P14c,sizeof P14c/sizeof*P14c,S14c,sizeof S14c/sizeof*S14c);laneGrid();str14();PBY=pathY(PBX,PBZ)-.75f;AIR=air14;FLO=flo14;MAT=mat14;DEC=deco14;BB[0]=66;BB[1]=62;BB[2]=-14;BB[3]=136;}
