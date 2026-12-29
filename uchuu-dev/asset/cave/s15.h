// 作戦 15「女王の間」：門の奥 → 熱い裂け目 → 奈落の橋 → 孵化場 → 運びこまれた街 → 女王の間
static const cpt P15[]={{0,-14,0},{0,18,-4},{8,52,-13},{27,90,-25},{22,128,-36},{15,150,-42},{10,205,-46},{2,262,-49},{-14,296,-54},{-40,332,-58},{-84,372,-64},{-126,408,-70},{-134,452,-76},{-100,498,-83},{-40,552,-88},{6,592,-88}};
// 広間の床の高さ：橋、孵化場、街、女王の間
#define YB (-46.f)
#define YH (-58.f)
#define YT (-70.f)
#define YQ (-88.f)
static const sta S15[]={{0,11.5f,17,.24f,1.75f},{1.2f,11.5f,17,.24f,1.75f},{1.8f,8,12,.3f,2},{2.2f,6.8f,24,.40f,2.1f},{4,7,28,.42f,2.1f},{4.5f,8,13,.32f,2},{5,9,13,.3f,2},{7,9,13,.3f,2},{7.5f,8,10,.3f,2.1f},{8.4f,8,10,.3f,2.1f},{9.5f,8.5f,10.5f,.3f,2},{10.3f,8,10,.3f,2.1f},{11.6f,8.5f,10.5f,.3f,2},{12.4f,8,10,.3f,2.1f},{13.3f,9.5f,13,.3f,2},{15,10,14,.3f,2}};
#define PITX 34.f
#define PITZ 604.f
static float brg(float x,float z){return plan(x,z,10,205,60,59,0);}
static float air15(v3 p,const nea*n,float d){float x=p.x,y=p.y,z=p.z,s=n->s;float gt=1-ss(sC(1.2f),sC(1.7f),s),ck=ss(sC(1.9f),sC(2.3f),s)*(1-ss(sC(4),sC(4.4f),s));
  {float X=x-10,Z=z-205,r=hypotf(X,Z);if(r<110){float a=atan2f(Z,X),yy=y-YB,R=59+3*ss(-20,-90,yy)+4.0f*fbm(cosf(a)*1.9f+2,y*.013f,sinf(a)*1.9f,3)+2.0f*(fabsf(gn(cosf(a)*4.5f,y*.018f,sinf(a)*4.5f))*2.6f-.6f);float e=smin(R-r,37+6*gn(x*.05f,2,z*.05f)-yy,12);e=fminf(e,yy+112);d=smax(d,e,2.5f);}}
  d=smax(d,hall(p,V(-40,YH,332),35,35,0,60,9,2,1.8f),3.5f);
  d=smax(d,hall(p,V(-126,YT,408),41,36,.5f,25,8,2.2f,2.4f),4);
  d=smax(d,hall(p,V(-14,YQ,574),75,70,.35f,62,10,2.1f,2.1f),4);
  {float r=hypotf(x-PITX,z-PITZ)+1.6f*fbm(x*.09f,y*.03f,z*.09f,2);d=smax(d,fminf(13-r,YQ+8-y),1);} // さらに下への穴
  float big=fmaxf(ss(1.3f,.9f,plan(x,z,-14,574,75,70,.35f)),ss(1.3f,.9f,brg(x,z)));
  d+=rockN(p,mixf(1.3f,2.8f,big),mixf(.75f,1.25f,big)*(1-.5f*gt),mixf(.55f,.20f,ck)*(1-gt));
  if(ck>0){float f1,f2;uint32_t id;wor(x*.30f,.5f,z*.30f,&f1,&f2,&id);d+=ck*((id>>7&255)/255.f*3.0f-1.3f)*ss(-1,2,y-n->y);} // 柱状の岩：六角の区切りごとに、出たり引っこんだり
  if(gt>0){float q=(s-2)/7.6f,f=fabsf(frc(q)-.5f)*7.6f;d-=gt*1.25f*expf(-f*f*.85f)*ss(-1,2.5f,y-n->y);}
  return d;}
static float car15(v3 p,const nea*n,float d){if(brg(p.x,p.z)<1.02f&&n->s>sC(4.8f)&&n->s<sC(7.2f)){float u=(n->s-sC(6))/(.5f*(sC(7)-sC(5))),o=fabsf(n->o),t=2.6f+13*powf(fabsf(u),2.6f)+.9f*fbm(p.x*.12f,p.y*.12f,p.z*.12f,2)-.03f*o*o*.6f;float X=hypotf(p.x-10,p.z-205);float e=fminf(n->y-t-p.y,57-X);e=fminf(e,p.y-YB+110);d=smax(d,e,1.5f);}return d;} // 橋の下
static float flo15(float x,float z,const nea*n,float y){float h=y+bumpF(x,z)*.7f,o=fabsf(n->o);
  {float q=brg(x,z);if(q<1.2f&&n->s>sC(4.7f)&&n->s<sC(7.3f)){float w=6.3f+1.1f*fbm(x*.10f,6,z*.10f,2);h=y+.35f*bumpF(x,z)+.5f*ss(w-1.4f,w-.5f,o);h=mixf(h,YB-110+5*bumpF(x,z),ss(w,w+1.5f,o)*ss(1.05f,.96f,q));}}
  {float r=hypotf(x+52,z-612);h+=15*ss(27,3,r)*(1+.25f*fbm(x*.1f,1,z*.1f,2));} // 卵の山
  {float r=hypotf(x-PITX,z-PITZ)+1.6f*fbm(x*.09f,h*.03f,z*.09f,2);h+=1.0f*ss(18,14.5f,r);h=mixf(h,YQ-86,ss(13.4f,11.6f,r));}
  {float q=ss(1.05f,.7f,plan(x,z,-126,408,41,36,.5f));h+=q*1.1f*fbm(x*.09f,2,z*.09f,2);}
  return h;}
static void mat15(v3 p,v3 n,const nea*q,v3*c,float*k,int*f){float s=q->s,gt=1-ss(sC(1.3f),sC(2.1f),s),ck=ss(sC(1.7f),sC(2.2f),s)*(1-ss(sC(4.2f),sC(4.8f),s)),br=ss(1.25f,.95f,brg(p.x,p.z)),ha=ss(sC(7.8f),sC(8.6f),s)*(1-ss(sC(9.8f),sC(10.4f),s)),tw=ss(1.3f,.9f,plan(p.x,p.z,-126,408,41,36,.5f)),qu=ss(sC(12.4f),sC(13.4f),s),v=.88f+.26f*(.5f+.5f*gn(p.x*.11f,p.y*.13f,p.z*.11f));
  v3 a=V(1.0f,.70f,.58f);a=mix3(a,V(.62f,.58f,.60f),ck);a=mix3(a,V(.66f,.58f,.56f),br);a=mix3(a,V(1.0f,.62f,.48f),ha);a=mix3(a,V(.92f,.80f,.70f),tw);a=mix3(a,V(.92f,.62f,.52f),qu);*c=mul(a,v);
  float nb=fbm(p.x*.055f+20,p.y*.055f,p.z*.055f,3);k[0]=gt*(.95f+.9f*nb)+ha*(.75f+1.2f*nb)+tw*(.15f+1.3f*nb)+qu*(.45f+1.4f*nb);k[1]=.16f+.16f*gt+.2f*ha+.22f*qu;k[2]=0;k[3]=ck*ss(14,2,p.y-q->y)*.9f+br*ss(-6,-66,p.y-YB);if(*f){float h=k[3];k[2]=.5f*ss(4,11,fabsf(q->o))+.4f*gn(p.x*.13f+4,1,p.z*.13f);k[3]=h>.02f?.5f+.5f*fminf(h,1)*ss(2.5f,6,fabsf(q->o)):0;}}
static void carB(v3 p,float yaw,float tilt,float roll,int kind,rng*R){static const float D[4][3]={{.86f,.62f,2.2f},{.84f,.85f,2.1f},{1.22f,1.35f,5.2f},{.74f,.8f,1.65f}};static const v3 PC[7]={{.62f,.62f,.60f},{.36f,.05f,.05f},{.08f,.14f,.30f},{.10f,.10f,.11f},{.50f,.48f,.42f},{.12f,.24f,.18f},{.55f,.42f,.12f}};qt q=qmu(qax(V(0,1,0),yaw),qmu(qax(V(1,0,0),tilt),qax(V(0,0,1),roll)));float w=D[kind][0],h=D[kind][1],l=D[kind][2],k[4]={0,0,0,0};v3 X=qro(q,V(1,0,0)),Y=qro(q,V(0,1,0)),Z=qro(q,V(0,0,1)),c=PC[rnu(R)%7],g=V(.03f,.035f,.04f);
  #define AT_(a,b,d) add(p,add(add(mul(X,a),mul(Y,b)),mul(Z,d)))
  if(kind==2){boxM(&W,AT_(0,h*1.05f,0),mul(X,w),mul(Y,h),mul(Z,l),c,E0,k,4);boxM(&W,AT_(0,h*1.4f,0),mul(X,w*1.01f),mul(Y,h*.32f),mul(Z,l*.93f),g,E0,k,4);}else{boxM(&W,AT_(0,h*.75f,0),mul(X,w),mul(Y,h*.45f),mul(Z,l),c,E0,k,4);boxM(&W,AT_(0,h*1.55f,-.1f*l),mul(X,w*.86f),mul(Y,h*.42f),mul(Z,l*.52f),g,E0,k,4);boxM(&W,AT_(0,h*2.0f,-.1f*l),mul(X,w*.82f),mul(Y,h*.05f),mul(Z,l*.46f),c,E0,k,4);}
  for(int i=0;i<4;i++)boxM(&W,AT_((i&1?1:-1)*w*.92f,h*.32f,(i&2?.62f:-.62f)*l),mul(X,.1f),mul(Y,.32f),mul(Z,.32f),V(.02f,.02f,.02f),E0,k,4);}
static void deco15(void){rng R={1501};float s1=sC(1.5f),s2=sC(1.9f),s4=sC(4.3f),s5=sC(5),s7=sC(7),s8=sC(8.2f),s9=sC(9),s10=sC(10),s11=sC(11),s12=sC(12),s13=sC(13);
  // 門の奥：14 番の回廊の続き
  for(float s=3;s<s1;s+=7.6f)for(int e=-1;e<2;e+=2){v3 p,m;if(!wallAt(s,e>0?PI:0,1.2f,&p,&m))continue;p=mad(p,V(m.x,0,m.z),1.9f);eggs(p.x,p.z,4,1.6f,1.0f,8,&R);}light(off(12,0,9),V(1,.42f,.24f),10,5);
  // 熱い裂け目：柱状の岩、光るひび
  for(int i=0;i<340;i++){float s=rnr(&R,s2,s4+4),a=i&1?0:PI;v3 p,m;if(!wallAt(s,a,1.6f,&p,&m))continue;float o=rnf(&R)*2.8f,r=.55f+.22f*rnf(&R);p=mad(p,V(m.x,0,m.z),o-.4f);nea e=nearP(p.x,p.z);if(fabsf(e.o)<3.4f)continue;float h=(1-o/3.4f)*(2.2f+5.5f*powf(rnf(&R),1.5f))+.4f,k[4];v3 b=V(p.x,gy(p.x,p.z)-.8f,p.z);v3 c=tintAt(b,k);k[3]=0;hexc(&W,b,h+.8f,r,c,k,&R);}
  for(float s=s2+4,i=0;s<s4;s+=8,i++){float o=((int)i&1?-1:1)*(5.4f);light(off(s,o,.7f),V(1,.30f,.07f),30,.5f);if((int)i%3==0)light(off(s,0,15),V(.66f,.62f,.78f),60,6);}stones(s2,s4,40,&R);hangs(s4,s5,20,1,&R);
  // 奈落の橋：下から赤い光
  light(V(10,YB-94,205),V(1,.26f,.07f),32000,16);light(V(34,YB-50,186),V(1,.30f,.08f),5000,12);light(V(-18,YB-50,226),V(1,.30f,.08f),5000,12);light(V(10,YB+26,186),V(.62f,.60f,.82f),420,12);light(V(6,YB+26,226),V(.62f,.60f,.82f),420,12);stones(s5-6,s5+4,16,&R);
  for(int i=0;i<60;i++){float a=rnf(&R)*6.28f,r=56*sqrtf(rnf(&R)),x=10+cosf(a)*r,z=205+sinf(a)*r;v3 p,m;if(!hitW(V(x,YB+10,z),V(0,1,0),80,&p,&m))continue;nea e=nearP(x,z);float g=p.y-e.y,h=fminf(3+15*powf(rnf(&R),2),fabsf(e.o)<9?g-8:60);if(h<2)continue;float k[4];v3 c=tintAt(p,k);k[3]=0;spike(&W,V(p.x,p.y+.8f,p.z),h,h*(.10f+.05f*rnf(&R)),-1,mul(c,1.05f),k,&R);}
  for(float s=s5+10;s<s7;s+=26)flare(off(s,3.4f,0).x,off(s,3.4f,0).z,&R);
  // 孵化場：壁一面の卵
  for(int i=0,n=0;i<1500&&n<520;i++){float a=rnf(&R)*6.28f,y=YH+1+52*powf(rnf(&R),1.25f);v3 p,m;if(!hitW(V(-40,y,332),V(cosf(a),rnr(&R,-.1f,.25f),sinf(a)),60,&p,&m))continue;nea e=nearP(p.x,p.z);if(p.y-gy(p.x,p.z)<7&&fabsf(e.o)<8)continue;if(gn(p.x*.10f,p.y*.10f,p.z*.10f)<-.16f)continue;float r=.55f+.75f*rnf(&R)*rnf(&R)+.2f*rnf(&R),v=.8f+.4f*rnf(&R);egg(&W,mad(p,m,r*.55f),m,r,V(1.25f*v,(.36f+.12f*rnf(&R))*v,.07f*v),.36f,&R);if(n%7==0)light(mad(p,m,r*2.4f),V(1,.36f,.10f),10,1.2f);n++;}
  for(int i=0;i<13;i++){float a=i*.483f,r=22+7*rnf(&R),x=-40+cosf(a)*r,z=332+sinf(a)*r;nea e=nearP(x,z);if(fabsf(e.o)<7.5f)continue;eggs(x,z,6,2.8f,1.1f,15,&R);}
  for(int i=0,n=0;i<400&&n<70;i++){v3 o=V(-40+rnr(&R,-12,12),YH+rnr(&R,10,46),332+rnr(&R,-12,12)),p,m,q,b;float a=rnf(&R)*6.28f;if(!hitW(o,nrm(V(cosf(a),rnr(&R,-.3f,.8f),sinf(a))),60,&p,&m)||!hitW(o,nrm(V(-cosf(a+rnr(&R,-.8f,.8f)),rnr(&R,-.3f,.8f),-sinf(a))),60,&q,&b))continue;v3 md=mix3(p,q,.5f);if(md.y-gy(md.x,md.z)<7)continue;strand(&W,p,q,.04f+.07f*rnf(&R)*rnf(&R),.07f,V(1,.62f,.48f),KB,11,5);n++;}
  // 運びこまれた街：車、バス、電柱、看板が、巣の材料になっている
  for(int i=0;i<34;i++){float a=rnf(&R)*6.28f,r=.55f+.42f*rnf(&R),x=-126+cosf(a+.5f)*41*r,z=408+sinf(a+.5f)*36*r;nea e=nearP(x,z);if(fabsf(e.o)<7||!inAir(x,z,.6f))continue;float y=gy(x,z);int kd=i<3?2:i%5==0?3:i&1;carB(V(x,y-.25f+(r>.85f?1.6f*rnf(&R):0),z),rnf(&R)*6.28f,(rnf(&R)-.5f)*(r>.8f?1.3f:.3f),(rnf(&R)-.5f)*(r>.8f?1.6f:.25f),kd,&R);}
  {float k[4]={0,0,0,0};v3 cc=V(.34f,.33f,.31f);for(int i=0;i<9;i++){float a=i*.7f+.3f,r=26+6*rnf(&R),x=-126+cosf(a)*r,z=408+sinf(a)*r*.9f;nea e=nearP(x,z);if(fabsf(e.o)<7)continue;v3 b=V(x,gy(x,z)-.6f,z),t=add(b,V(rnr(&R,-5,5),9.5f,rnr(&R,-5,5)));tube(&W,(v3[]){b,mix3(b,t,.5f),t},(float[]){.19f,.16f,.13f},3,8,0,0,cc,E0,k,4,2);v3 d=nrm(V(rnf(&R)-.5f,.1f,rnf(&R)-.5f));beam(&W,mad(mix3(b,t,.92f),d,-1),mad(mix3(b,t,.92f),d,1),.1f,.12f,V(.2f,.21f,.2f),k,4);}}
  stones(s10+4,s12-10,60,&R);pile(-150,426,10,30,2.2f,&R);pile(-104,388,8,24,2,&R);for(int i=0;i<8;i++){float a=i*.8f,r=27,x=-126+cosf(a)*r,z=408+sinf(a)*r;nea e=nearP(x,z);if(fabsf(e.o)<8)continue;eggs(x,z,4,2.0f,.9f,20,&R);}light(V(-126,YT+20,408),V(.86f,.80f,.64f),1300,10);light(V(-146,YT+14,420),V(1,.62f,.34f),320,6);light(V(-106,YT+14,396),V(1,.62f,.34f),320,6);
  for(int i=0,n=0;i<300&&n<46;i++){v3 o=V(-126+rnr(&R,-20,20),YT+rnr(&R,8,16),408+rnr(&R,-18,18)),p,m,q,b;float a=rnf(&R)*6.28f;if(!hitW(o,nrm(V(cosf(a),rnr(&R,.1f,.9f),sinf(a))),60,&p,&m)||!hitW(o,nrm(V(-cosf(a),rnr(&R,-.6f,.4f),-sinf(a))),60,&q,&b))continue;v3 md=mix3(p,q,.5f);if(md.y-gy(md.x,md.z)<5)continue;strand(&W,p,q,.04f+.07f*rnf(&R)*rnf(&R),.08f,V(1,.70f,.56f),KB,11,5);n++;}
  // 女王の間：卵の山、骨のような柱、奥の黒い壁と、さらに下への穴
  for(int i=0;i<150;i++){float a=rnf(&R)*6.28f,r=25*sqrtf(rnf(&R)),x=-52+cosf(a)*r,z=612+sinf(a)*r,q=1.0f+1.1f*rnf(&R)*rnf(&R)+.5f*(1-r/25),v=.8f+.4f*rnf(&R);v3 n=nrm(V((x+52)*.03f,1,(z-612)*.03f));egg(&W,V(x,gy(x,z)+q*.85f,z),n,q,V(1.25f*v,.40f*v,.08f*v),.36f,&R);if(i%10==0)light(V(x,gy(x,z)+q*2.6f,z),V(1,.36f,.10f),34,2);}
  for(int i=0;i<40;i++){float a=rnf(&R)*6.28f,r=rnr(&R,46,64),x=-14+cosf(a)*r,z=574+sinf(a)*r*.93f;nea e=nearP(x,z);if(fabsf(e.o)<9||hypotf(x-PITX,z-PITZ)<20||field(V(x,gy(x,z)+1,z))<.5f)continue;eggs(x,z,3+rnu(&R)%5,2.6f,1.1f,i&1?34:0,&R);}
  for(int i=0,n=0;i<700&&n<90;i++){v3 o=V(-14+rnr(&R,-30,30),YQ+rnr(&R,12,42),574+rnr(&R,-28,28)),p,m,q,b;float a=rnf(&R)*6.28f;if(!hitW(o,nrm(V(cosf(a),rnr(&R,-.1f,.9f),sinf(a))),120,&p,&m)||!hitW(o,nrm(V(-cosf(a+rnr(&R,-1,1)),rnr(&R,-.5f,.5f),-sinf(a))),120,&q,&b))continue;v3 md=mix3(p,q,.5f);if(md.y-gy(md.x,md.z)<9)continue;strand(&W,p,q,.06f+.15f*rnf(&R)*rnf(&R),.06f,V(1,.62f,.50f),KB,13,6);n++;}
  hangs(s13+30,PL-8,70,2.2f,&R);stones(s13,PL,90,&R);light(V(-14,YQ+48,570),V(.92f,.56f,.44f),5200,16);light(V(-50,YQ+26,596),V(1,.46f,.22f),1500,10);light(V(24,YQ+30,545),V(1,.50f,.28f),1500,12);light(V(PITX,YQ-22,PITZ),V(.24f,.80f,.86f),5200,8);light(V(PITX,YQ+16,PITZ),V(.24f,.78f,.86f),900,6);
  for(float s=s10;s<s13;s+=34)light(off(s,0,5),V(1,.50f,.28f),9,2);}
static void init15(void){stage(P15,sizeof P15/sizeof*P15,S15,sizeof S15/sizeof*S15);AIR=air15;FLO=flo15;MAT=mat15;DEC=deco15;CAR=car15;BB[0]=92;BB[1]=86;BB[2]=-100;BB[3]=66;}
