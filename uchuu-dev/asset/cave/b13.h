// 作戦 13 の分かれ道に置く物と明かり：A 工事のトンネル、B 裂け目を見下ろす棚、C 川ぞいの道
// ---- 分かれ目の印：2 枚の矢の板。上は奥へ進むもとの道（緑）、下は分かれ道（黄）。道が二つに分かれる、間に立つ
static void arrB(const frm*f,float y,int d,v3 c){float k[4]={3.4f,0,0,0};bxF(f,0,y,0,.96f,.29f,.022f,V(.030f,.036f,.040f),E0,K0,4);for(int s=-1;s<2;s+=2)bxF(f,0,y+.27f*s,-.020f,.96f,.020f,.012f,mul(c,.55f),E0,K0,4);for(int i=0;i<3;i++){float x=(i-1)*.56f*d;for(int s=-1;s<2;s+=2)quadM(&W,at(f,x-.14f*d-.085f,y+.21f*s,-.032f),at(f,x-.14f*d+.085f,y+.21f*s,-.032f),at(f,x+.14f*d+.085f,y,-.032f),at(f,x+.14f*d-.085f,y,-.032f),c,mul(c,2.6f),k,2,1);}}
static void signF(float X,float Z,float yaw,int s,rng*R){frm f=frY(X,Z,yaw);for(int i=-1;i<2;i+=2)rail3(at(&f,i*.72f,-.15f,.04f),at(&f,i*.72f,2.95f,.04f),.034f,V(.32f,.32f,.30f));arrB(&f,2.62f,-s,STG);arrB(&f,1.92f,s,STY);light(at(&f,-s*.7f,2.6f,-1.0f),STG,11,.3f);light(at(&f,s*.7f,1.7f,-1.0f),STY,11,.3f);(void)R;} // s=1 なら、分かれ道は右
static void forkS(int l,float m,rng*R){const lan*q=LN+l;float t=8;for(;t<60;t+=1){smp b=atS(q->u0+t);float d=1e9f;for(float v=q->c0-10;v<q->c0+70;v+=1){smp a=atS(v);if(a.l!=q->j0)continue;d=fminf(d,hypotf(a.x-b.x,a.z-b.z));}if(d>m)break;}
  smp b=atS(q->u0+t),a;float d=1e9f;for(float v=q->c0-10;v<q->c0+70;v+=.5f){smp e=atS(v);if(e.l!=q->j0)continue;float w=hypotf(e.x-b.x,e.z-b.z);if(w<d){d=w;a=e;}}
  float X=(a.x+b.x)/2,Z=(a.z+b.z)/2;v3 T=nrm(V(a.tx+b.tx,0,a.tz+b.tz));int s=(b.x-a.x)*T.z-(b.z-a.z)*T.x>0?1:-1; // s=1：分かれ道は、来る人から見て右
  signF(X,Z,atan2f(T.x,T.z),s,R);
  for(int i=0;i<2;i++){v3 p=off(q->u0+t+6+9*i,(i&1?-1:1)*2.4f,0);stick(p.x,p.z,STY,3.2f,R);}}
// ---- A 工事のトンネル。作りかけの地下鉄：コンクリートの輪の壁、発進の立て穴、穴を掘る機械
#define TR 7.05f // 輪の内側の半径と、まん中の高さ
#define TC 4.2f
// 立て穴の壁：コンクリートの板と、鉄の輪。トンネルの口（まん中から TR の円）はあける
static void shaftW(rng*R){enum{A=60,B=17};static const float Y0[B+1]={-.3f,1.5f,3,4.5f,6,7.5f,9,10.5f,12,14,17,20,23,26,29,32,35,41.3f};const float r=TSR-.28f;v3 c0=V(.43f,.425f,.40f);
  #define SHP(i_,j_) V(TSX+cosf((i_)*2*PI/A)*r,TSY+Y0[j_],TSZ+sinf((i_)*2*PI/A)*r)
  for(int j=0;j<B;j++)for(int i=0;i<A;i++){v3 a=SHP(i,j),b=SHP(i+1,j),c=SHP(i+1,j+1),d=SHP(i,j+1),m=mul(add(a,c),.5f);if(hypotf(m.x-TSX,m.y-TSY-TC)<TR+.25f)continue;v3 q[4]={a,b,c,d};int o=W.nv;for(int k=0;k<4;k++){v3 p=q[k];float st=ss(.10f,.55f,gn(p.x*.8f,p.y*.05f,p.z*.8f)),v=(.92f+.16f*gn(p.x*.25f,p.y*.25f,p.z*.25f))*(1-.45f*st*ss(41,24,p.y-TSY));mv(&W,p,nrm(V(TSX-p.x,0,TSZ-p.z)),mul(c0,v*((i/3+j)&1?.96f:1.02f)),E0,KCN[0],KCN[1],0,0);}mt(&W,o,o+2,o+1,4);mt(&W,o,o+3,o+2,4);}
  for(int j=0;j<6;j++){enum{M=40};float y=TSY+(j?12.8f+5.4f*(j-1):12.0f);v3 P[M+1],X[M+1],Y[M+1];for(int i=0;i<=M;i++){float a=i*2*PI/M;P[i]=V(TSX+cosf(a)*r,y,TSZ+sinf(a)*r);X[i]=V(0,1,0);Y[i]=V(-cosf(a),0,-sinf(a));}static const float o[3][4]={{-.24f,0,-.24f,.42f},{-.24f,.42f,.24f,.42f},{.24f,.42f,.24f,0}};if(j)ext(&W,P,X,Y,M+1,o,3,mul(V(.30f,.20f,.13f),.85f+.3f*rnf(R)),K4,4);}
  // トンネルの口のふち
  for(int e=-1;e<2;e+=2){enum{M=22};v3 P[M+1],X[M+1],Y[M+1];for(int i=0;i<=M;i++){float a=mixf(SGA,PI-SGA,(float)i/M),x=-cosf(a)*TR,y=TC+sinf(a)*TR;P[i]=V(TSX+x,TSY+y,TSZ+e*(sqrtf(fmaxf(0,r*r-x*x))-.30f));X[i]=V(0,0,-e);Y[i]=V(cosf(a),-sinf(a),0);}static const float o[4][4]={{-.9f,0,.9f,0},{.9f,0,.9f,-.85f},{.9f,-.85f,-.9f,-.85f},{-.9f,-.85f,-.9f,0}};ext(&W,P,X,Y,M+1,o,4,V(.48f,.475f,.45f),KCN,4);}}
// 足場の階段：立て穴の壁ぞいに、上まで続く。下の 1 段は、くずれている
static void stairT(float x,float z,float yaw,float y0,float y1,rng*R){frm f=frA(V(x,y0,z),yaw,0,0);v3 st=V(.40f,.41f,.40f),ye=V(.50f,.36f,.05f);const float a=2.2f,b=1.1f,fh=2.7f;int n=(int)((y1-y0)/fh);for(int i=0;i<4;i++){float s=i&1?1:-1,u=i&2?1:-1;rail3(at(&f,s*a,-.1f,u*b),at(&f,s*a,n*fh+1,u*b),.045f,st);}
  for(int k=0;k<n;k++){float y=k*fh;int e=k&1?1:-1;if(k){for(int u=-1;u<2;u+=2){rail3(at(&f,-a,y,u*b),at(&f,a,y,u*b),.035f,st);rail3(at(&f,-a,y+1.05f,u*b),at(&f,a,y+1.05f,u*b),.028f,ye);}for(int s=-1;s<2;s+=2)rail3(at(&f,s*a,y+1.05f,-b),at(&f,s*a,y+1.05f,b),.028f,ye);bxF(&f,-e*(a-.45f),y,0,.45f,.03f,b,mul(st,.75f),E0,K4,4);}
    if(k<2)continue;float x0=-e*(a-.9f),x1=e*(a-.9f);for(int u=-1;u<2;u+=2)beam(&W,at(&f,x0,y,-.5f*e+u*.36f),at(&f,x1,y+fh,-.5f*e+u*.36f),.05f,.16f,ye,K4,4);for(int i=1;i<9;i++)bxF(&f,mixf(x0,x1,i/9.f),y+fh*i/9,-.5f*e,.13f,.018f,.36f,mul(st,.8f),E0,K4,4);if(k%2==0){v3 d=at(&f,-a,y,-b);rail3(d,at(&f,a,y+fh,-b),.022f,st);}}
  // 落ちた段
  frm g=frA(at(&f,.6f,.35f,1.9f),yaw+.4f,.12f,.30f);for(int u=-1;u<2;u+=2)bxF(&g,0,0,u*.36f,1.9f,.08f,.03f,ye,E0,K4,4);for(int i=0;i<8;i++)bxF(&g,-1.7f+.48f*i,.02f,0,.13f,.018f,.36f,mul(st,.8f),E0,K4,4);(void)R;}
// 波板の箱：コンテナ、資材置き場。lit は窓の灯り（事務所）
static void contB(float x,float z,float yaw,float dy,v3 c,int lit,rng*R){frm f=frA(V(x,gy(x,z)+dy,z),yaw,0,0);const float a=1.22f,b=3.0f,h=2.55f;for(int s=-1;s<2;s+=2){v3 P[2]={at(&f,s*a,.1f,0),at(&f,s*a,h-.06f,0)},X[2],Y[2];for(int i=0;i<2;i++){X[i]=mul(f.z,-s);Y[i]=mul(f.x,s);}float o[60][4];int n=0;for(int i=0;i<15;i++){float q=-b+.4f*i,w[5]={0,.06f,.20f,.26f,.40f},v[5]={0,-.05f,-.05f,0,0};for(int j=0;j<4;j++){o[n][0]=q+w[j+1];o[n][1]=v[j+1];o[n][2]=q+w[j];o[n++][3]=v[j];}}ext(&W,P,X,Y,2,o,n,c,K4,4);for(int e=0;e<2;e++)bxF(&f,s*a,e?h-.06f:.08f,0,.06f,.08f,b,mul(c,.75f),E0,K4,4);}
  bxF(&f,0,h-.02f,0,a,.04f,b,mul(c,.85f),E0,K4,4);bxF(&f,0,.10f,0,a,.06f,b,mul(c,.5f),E0,K4,4);bxF(&f,0,h/2,b-.03f,a,h/2,.03f,mul(c,.9f),E0,K4,4);for(int s=-1;s<2;s+=2)bxF(&f,s*a*.5f,h/2,-b,a*.48f,h/2-.1f,.03f,mul(c,.95f),E0,K4,4);for(int i=0;i<4;i++)rail3(at(&f,-.85f+.57f*i,.2f,-b-.06f),at(&f,-.85f+.57f*i,h-.15f,-b-.06f),.025f,V(.34f,.34f,.33f));
  if(lit){for(int i=0;i<2;i++)lampF(&f,a+.03f,1.55f,-1.4f+2.6f*i,.012f,.42f,.68f,V(1,.86f,.60f),1.6f);bxF(&f,a+.03f,1.02f,.0f-.05f,.02f,1.0f,.42f,V(.46f,.46f,.44f),E0,K0,4);light(at(&f,a+1.5f,1.6f,0),V(1,.84f,.58f),24,.6f);}(void)R;}
// 工事の印：黄色と黒のしまの板
static void strB(const frm*f,float x,float y,float z,float w,float h){int n=(int)(w*2/.34f);for(int i=0;i<n;i++)bxF(f,x-w+(i+.5f)*w*2/n,y,z,w/n,h,.02f,i&1?V(.03f,.03f,.03f):V(.62f,.44f,.03f),E0,K0,4);}
static void cone(float x,float z,float ti,rng*R){float a=rnf(R)*6.28f;frm f=frA(V(x,gy(x,z)+(ti>.5f?.16f:.03f),z),a,ti,0);bxF(&f,0,0,0,.19f,.02f,.19f,V(.05f,.05f,.05f),E0,K0,4);v3 P[3]={at(&f,0,.02f,0),at(&f,0,.36f,0),at(&f,0,.70f,0)};float Q[3]={.155f,.095f,.030f};tube(&W,P,Q,3,8,0,0,V(.72f,.13f,.02f),E0,K0,4,2);cyl(&W,at(&f,0,.34f,0),at(&f,0,.47f,0),.118f,8,V(.80f,.80f,.76f),E0,K0,4,0);}
static void bra13A(rng*R){float U0=UL(A13,0),Ue=UL(A13,LN[A13].L);
  // 壁の輪：入口 → 立て穴、立て穴 → くずれた所 → 柱の広間
  segT(U0+13,U0+80.6f,TR,TC,.05f,R);segT(U0+113.6f,U0+138.5f,TR,TC,.07f,R);segT(U0+147,U0+169.5f,TR,TC,.10f,R);cnt("輪の壁");
  // 入口の門：コンクリートのふち、しまの板
  for(int e=0;e<2;e++){float u=e?U0+170.4f:U0+12.6f;enum{M=22};v3 P[M+1],X[M+1],Y[M+1];smp q=atS(u);for(int i=0;i<=M;i++){float a=mixf(SGA,PI-SGA,(float)i/M);P[i]=sgP(u,a,TR,TC);X[i]=V(q.tx,0,q.tz);Y[i]=nrm(sub(sgP(u,a,TR-1,TC),P[i]));}static const float o[4][4]={{-.7f,0,.7f,0},{.7f,0,.7f,-1.1f},{.7f,-1.1f,-.7f,-1.1f},{-.7f,-1.1f,-.7f,0}};ext(&W,P,X,Y,M+1,o,4,V(.47f,.465f,.44f),KCN,4);if(!e){frm f=frA(sgP(u-.75f,PI/2,TR+.55f,TC),atan2f(q.tx,q.tz),0,0);strB(&f,0,0,-.05f,2.6f,.24f);for(int s=-1;s<2;s+=2){lampF(&f,s*3.1f,0,-.10f,.16f,.16f,.06f,V(1,.45f,.10f),6);light(at(&f,s*3.1f,-.3f,-1.0f),V(1,.50f,.14f),12,.2f);}}}
  rails(U0+8,U0+168,2.35f);rails(U0+20,U0+112,-2.35f);
  // 天井の送風管（黄色）、左の壁の電線の棚、右の壁の水の管
  static const float DU[3][2]={{15,79},{115,137},{148,168}};for(int k=0;k<3;k++){float a=U0+DU[k][0],b=U0+DU[k][1];sgPipe(a,b,3,1.98f,TR-.95f,TC,.62f,11,.10f,V(.60f,.42f,.05f),1);for(float u=a+1.5f;u<b;u+=6){v3 p=sgP(u,1.98f,TR-.33f,TC),q=sgP(u,1.98f,TR,TC);rail3(p,q,.03f,V(.2f,.2f,.2f));smp t=atS(u);v3 o=sgP(u,1.98f,TR-.95f,TC);cyl(&W,mad(o,V(t.tx,0,t.tz),-.05f),mad(o,V(t.tx,0,t.tz),.05f),.66f,11,V(.10f,.10f,.10f),E0,K4,4,0);}
    for(int i=0;i<4;i++)sgPipe(a,b,2.4f,PI-.16f-.055f*i,TR-.30f-.05f*(i&1),TC,.045f+.02f*(i==1),5,.05f,i==2?V(.36f,.06f,.03f):i==1?V(.04f,.09f,.16f):V(.035f,.035f,.04f),0);for(float u=a;u<b;u+=4.8f)sgRack(u,PI-.10f,PI-.38f,TR,TC);
    sgPipe(a,b,4,.10f,TR-.34f,TC,.16f,8,0,V(.07f,.20f,.32f),1);sgPipe(a,b,4,.20f,TR-.30f,TC,.10f,7,0,V(.42f,.43f,.42f),1);for(float u=a+2;u<b;u+=8){v3 p=sgP(u,.14f,TR,TC),q=sgP(u,.14f,TR-.52f,TC);beam(&W,p,q,.07f,.30f,V(.20f,.20f,.19f),K4,4);}}
  // 細長い灯り：9m ごと。いくつかは切れている
  {int n=0;for(float u=U0+17;u<U0+168;u+=8.6f,n++){float m=u-U0;if((m>80&&m<114)||(m>138&&m<147))continue;int off_=n==2||n==6||n==13;FLK=n==4||n==11||n==16?.13f+.05f*n:0;sgLamp(u,n&1?1.16f:1.02f,TR,TC,off_?0:34);FLK=0;}}cnt("管と灯り");
  // 機関車と台車、くずれた所の土砂と、鉄の支え
  locoB(U0+58,2.35f,22);{v3 g=V(.15f,.17f,.095f),wd=V(.22f,.16f,.09f);frm f=frY(off(U0+36,-4.3f,0).x,off(U0+36,-4.3f,0).z,.7f);crate(&f,0,0,0,0,1.1f,wd);crate(&f,1.25f,0,.1f,.2f,.95f,g);crate(&f,.4f,.80f,0,-.15f,.8f,wd);v3 p=off(U0+41,-4.6f,0);drum(p.x,p.z,V(.06f,.16f,.30f));p=off(U0+42,-4.3f,0);drum(p.x,p.z,V(.34f,.05f,.03f));}
  {v3 p=off(U0+142,3.6f,0);pile(p.x,p.z,5.5f,46,1.5f,R);p=off(U0+143,-4.4f,0);pile(p.x,p.z,4.2f,26,1.1f,R);p=off(U0+30,4.9f,0);pile(p.x,p.z,2.6f,14,.7f,R);p=off(U0+124,-4.8f,0);pile(p.x,p.z,2.8f,14,.8f,R);archs(U0+139.6f,U0+146.8f,1.7f);for(int i=0;i<NAR;i++)archM(i,mul(V(.34f,.27f,.20f),.85f+.3f*rnf(R)));for(int i=0;i<NAR-1;i++)for(int k=0;k<9;k++){float a=PI*(.18f+.64f*k/8.f);if(rnf(R)<.3f)continue;smp q=atS((ARS[i]+ARS[i+1])/2);v3 up=V(q.tz*cosf(a),sinf(a),-q.tx*cosf(a));plank(arcP(i,a,-.02f),arcP(i+1,a,-.02f),up,.5f,.06f,mul(V(.21f,.15f,.095f),.7f+.5f*rnf(R)));}light(off(U0+143,0,5.2f),V(1,.74f,.44f),20,.6f);}
  // ---- 立て穴
  shaftW(R);stairT(TSX+13.2f,TSZ+2.0f,PI/2,TSY,TSY+36,R);cnt("立て穴");
  {v3 st=V(.26f,.19f,.13f);const float y=TSY+40.6f;for(int i=-3;i<4;i++){float x=i*4.6f,h=sqrtf(fmaxf(0,TSR*TSR-x*x));if(i==0||i==-1){bxF(&(frm){V(TSX+x,y,TSZ),V(1,0,0),V(0,1,0),V(0,0,1)},0,0,-(h+4.2f)/2,.16f,.42f,(h-4.2f)/2,st,E0,K4,4);bxF(&(frm){V(TSX+x,y,TSZ),V(1,0,0),V(0,1,0),V(0,0,1)},0,0,(h+4.2f)/2,.16f,.42f,(h-4.2f)/2,st,E0,K4,4);}else bxF(&(frm){V(TSX+x,y,TSZ),V(1,0,0),V(0,1,0),V(0,0,1)},0,0,0,.16f,.42f,h,st,E0,K4,4);}
    // ふたの穴：外の光。4 枚の板でふちどる
    v3 c=V(TSX-2.3f,y+.4f,TSZ);float g[4]={.95f,0,0,0};frm f={c,V(1,0,0),V(0,1,0),V(0,0,1)};quadM(&W,at(&f,-4.4f,0,-4.0f),at(&f,4.4f,0,-4.0f),at(&f,4.4f,0,4.0f),at(&f,-4.4f,0,4.0f),V(.80f,.92f,1.0f),V(1.5f,1.8f,2.2f),g,2,0);{int o=W.nv-4;for(int i=0;i<4;i++)W.v[o+i].a=2;}
    for(int s=-1;s<2;s+=2){bxF(&f,0,-.55f,s*4.2f,4.8f,.55f,.18f,st,E0,K4,4);bxF(&f,s*4.6f,-.55f,0,.18f,.55f,4.4f,st,E0,K4,4);}
    sun(V(c.x,c.y-.2f,c.z),V(.10f,-1,.06f),V(.86f,.93f,1.0f),4.0f,4.6f,44,1.35f);light(V(c.x,y-3.5f,c.z),V(.74f,.88f,1.08f),760,4.5f);light(V(TSX,TSY+20,TSZ),V(.70f,.84f,1.0f),120,9);
    // つり下げた輪の部品：上から 3 本の綱
    frm h=frA(V(TSX-3.2f,TSY+15.5f,TSZ+1.5f),.5f,.05f,.04f);segP(&h,0);NOHIT=64;v3 k=V(TSX-3.2f,TSY+18.6f,TSZ+1.5f);for(int i=0;i<4;i++)rail3(at(&h,i&1?1.2f:-1.2f,.55f,i&2?.5f:-.5f),k,.02f,V(.12f,.12f,.12f));bxF(&(frm){k,V(1,0,0),V(0,1,0),V(0,0,1)},0,.25f,0,.16f,.28f,.10f,V(.55f,.38f,.05f),E0,K4,4);for(int i=-1;i<2;i+=2)rail3(V(k.x+.08f*i,k.y+.4f,k.z),V(k.x+.08f*i,y,k.z),.022f,V(.12f,.12f,.12f));NOHIT=0;}
  // 立て穴の床：輪の部品の山、箱、事務所、投光器
  {static const float SG[5][4]={{-10.5f,-7.0f,.35f,4},{-11.8f,-2.6f,.20f,3},{-10.2f,7.6f,-.5f,4},{9.6f,-8.6f,1.1f,3},{-7.4f,11.2f,-.9f,2}};for(int i=0;i<5;i++){frm f=frY(TSX+SG[i][0],TSZ+SG[i][1],SG[i][2]);for(int s=-1;s<2;s+=2)bxF(&f,s*.8f,.08f,0,.09f,.09f,.75f,WDC(R),E0,KWD,4);for(int j=0;j<(int)SG[i][3];j++){frm g=frA(f.o,SG[i][2]+rnr(R,-.03f,.03f),0,0);segP(&g,.16f+.50f*j);}}
    contB(TSX+10.6f,TSZ+9.4f,-2.45f,0,V(.44f,.45f,.44f),1,R);contB(TSX-13.0f,TSZ+2.6f,.05f,0,V(.06f,.16f,.28f),0,R);
    towerL(TSX-6.4f,TSZ-12.4f,.42f,6.4f,150,V(1,.95f,.86f));towerL(TSX+6.8f,TSZ+13.2f,PI+.45f,5.8f,120,V(1,.95f,.86f));genr(TSX+12.6f,TSZ-4.4f,-1.3f);desk(TSX+5.4f,TSZ-11.8f,.35f,2);
    for(int i=0;i<4;i++)drum(TSX+12.2f+.66f*(i&1),TSZ-7.4f+.68f*(i>>1),i&1?V(.06f,.16f,.30f):V(.34f,.05f,.03f));for(int i=0;i<7;i++){v3 a=V(TSX+7.2f+.34f*(i%4)+.17f*(i/4),0,TSZ+4.6f),b=V(a.x+1.4f,0,a.z-4.8f);a.y=gy(a.x,a.z)+.17f+.29f*(i/4);b.y=gy(b.x,b.z)+.17f+.29f*(i/4);cyl(&W,a,b,.16f,8,mul(V(.30f,.26f,.22f),.85f+.3f*rnf(R)),E0,K4,4,3);}
    for(int i=0;i<9;i++){float a=rnf(R)*6.28f,r=rnr(R,5,14);cone(TSX+cosf(a)*r,TSZ+sinf(a)*r,rnf(R)<.35f?1.5f:0,R);}fence(TSX+5.6f,TSZ-6.0f,.9f,2);fence(TSX-6.0f,TSZ+6.4f,-.6f,2);
    stones(U0+82,U0+112,30,R);}
  // ---- 柱の広間への出口：掘る機械の胴と、落ちた円い刃
  shieldS(U0+171,U0+180.5f,TR-.05f,TC,R);{smp q=atS(U0+176);for(int s=-1;s<2;s+=2)light(off(U0+176,s*3.4f,6.0f),V(1,.52f,.18f),16,.4f);(void)q;}
  {float x=45.5f,z=160,yw=-1.75f;cutter(V(x,gy(x,z)+5.6f,z),yw,-.42f,.25f,6.4f,R);lampP(x-7.5f,z-4.6f,V(1,0,.55f),60);}
  // 道しるべと、入口のまわり
  forkS(A13,8.5f,R);{v3 p=off(U0+7,4.7f,0);lampP(p.x,p.z,V(1,0,.35f),46);p=off(U0+9,-5.2f,0);fence(p.x,p.z,1.2f,1);cone(p.x-1.4f,p.z+1.0f,0,R);cone(p.x-2.2f,p.z+.2f,1.5f,R);}
  for(int i=0;i<6;i++){float u=U0+rnr(R,20,165);v3 p=off(u,rnr(R,-4.8f,4.8f),0);if(fabsf(u-U0-97)>18)cone(p.x,p.z,rnf(R)<.5f?1.5f:0,R);}(void)Ue;cnt("工事の物");}
// ---- B 裂け目を見下ろす棚。むかしの坑道のあと：木の支え、鉱石を下ろした腕木、山の神のほこら
// 支え 1 組：まん中の広い間（左右 hi）と、わきの低い間。上の横木は 3 本
static v3 MSP[60][8];static int NMS;
static void mineS(float u,float hi,float hh,rng*R){if(NMS>=60)return;smp q=atS(u);float g=gy(q.x,q.z);v3 S=V(-q.tz,0,q.tx);float w[2],h=hh;for(int e=0;e<2;e++){float b=8.4f;for(int k=0;k<3;k++){v3 p,n;if(hitW(V(q.x,g+.8f+1.1f*k,q.z),mul(S,e?-1:1),14,&p,&n))b=fminf(b,hypotf(p.x-q.x,p.z-q.z)-.25f);}w[e]=b;}
  for(int k=-2;k<=2;k++){v3 a=off(u,k*.5f*hi,0),p,n;if(hitW(V(a.x,g+1.5f,a.z),V(0,1,0),20,&p,&n))h=fminf(h,p.y-g-.35f);}h=fmaxf(h,3.2f);v3*T=MSP[NMS++];
  for(int e=0;e<2;e++){float s=e?-1:1;v3 b=off(u+rnr(R,-.1f,.1f),s*hi,0),t=off(u,s*(hi-.12f),0);b.y=gy(b.x,b.z)-.1f;t.y=g+h;T[e]=b;T[2+e]=t;logR(b,t,.17f+.03f*rnf(R),WDC(R),R);
    T[4+e]=T[6+e]=t;if(w[e]>hi+1.5f){float o=w[e],ho=h-.35f;v3 a=off(u,s*(o-.3f),0),p,n;if(hitW(V(a.x,gy(a.x,a.z)+1.2f,a.z),V(0,1,0),20,&p,&n))ho=fminf(ho,p.y-g-.32f);if(ho>2.0f){v3 c=off(u+rnr(R,-.1f,.1f),s*o,0),d=off(u,s*(o-.16f),0);c.y=gy(c.x,c.z)-.1f;d.y=g+ho;logR(c,d,.145f,WDC(R),R);v3 j=off(u,s*hi,0);j.y=g+fminf(h-.28f,ho+.10f);logR(V(d.x,d.y+.12f,d.z),j,.135f,WDC(R),R);T[4+e]=d;T[6+e]=j;}}}
  v3 d=nrm(sub(T[3],T[2]));logR(mad(add(T[2],V(0,.15f,0)),d,-.5f),mad(add(T[3],V(0,.15f,0)),d,.5f),.19f,WDC(R),R);
  for(int e=0;e<2;e++)logR(mix3(T[e],T[2+e],.70f),mad(add(T[2+e],V(0,.05f,0)),d,e?-1.0f:1.0f),.075f,WDC(R),R);}
static void mineR(float u0,float u1,float st,float hi,float hh,float brk,rng*R){int a=NMS;for(float u=u0;u<u1;u+=st*rnr(R,.93f,1.08f))mineS(u,hi,hh,R);for(int i=a;i<NMS-1;i++){v3*A=MSP[i],*B=MSP[i+1];if(rnf(R)<brk)continue;for(int k=0;k<11;k++){if(rnf(R)<.20f)continue;float t=(k+.5f)/11+rnr(R,-.03f,.03f);v3 p=mix3(A[2],A[3],t),q=mix3(B[2],B[3],t+rnr(R,-.04f,.04f));p.y+=.36f;q.y+=.36f;v3 d=nrm(sub(q,p));if(k&1)logR(mad(p,d,-.25f),mad(q,d,.25f),.07f+.02f*rnf(R),WDC(R),R);else board(mad(p,d,-.2f),mad(q,d,.2f),V(0,1,0),.28f,.045f,WDC(R));}
    for(int e=0;e<2;e++){if(len(sub(A[4+e],A[6+e]))<.5f||len(sub(B[4+e],B[6+e]))<.5f)continue;for(int k=0;k<5;k++){if(rnf(R)<.35f)continue;float t=(k+.5f)/5;v3 p=mix3(A[4+e],A[6+e],t),q=mix3(B[4+e],B[6+e],t);p.y+=.27f;q.y+=.27f;v3 d=nrm(sub(q,p));board(mad(p,d,-.2f),mad(q,d,.2f),V(0,1,0),.28f,.045f,WDC(R));}}}}
// がけのふち：道のまん中から、がけが落ちる所までの長さ
static float edgeO(float u,int s,float lim){smp q=atS(u);float g=gy(q.x,q.z);for(float o=2.5f;o<lim;o+=.2f){v3 p=off(u,s*o,0);if(gy(p.x,p.z)<g-1.3f)return o;}return lim;}
// がけの外へ腕を出した、鉱石を下ろすつり具
static void jibW(float u,int s,rng*R){float e=edgeO(u,s,11);v3 a=off(u,s*(e-1.5f),0),o=off(u,s*(e+3.2f),0);a.y=gy(a.x,a.z);v3 t=V(a.x,a.y+4.3f,a.z),tip=V(o.x,a.y+4.9f,o.z);smp q=atS(u);v3 T=V(q.tx,0,q.tz);logR(V(a.x,a.y-.2f,a.z),t,.17f,WDC(R),R);logR(add(a,V(0,1.1f,0)),tip,.14f,WDC(R),R);logR(t,tip,.05f,V(.14f,.09f,.06f),R);for(int i=-1;i<2;i+=2)logR(mad(mad(a,T,i*1.9f),nrm(sub(a,o)),1.0f),mad(t,V(0,1,0),-.4f),.10f,WDC(R),R);
  float y0=gy(o.x,o.z),yb=mixf(y0,a.y,.45f);NOHIT=64;rail3(V(tip.x,tip.y-.1f,tip.z),V(tip.x,yb+1.0f,tip.z),.02f,V(.30f,.25f,.17f));NOHIT=0;frm f=frA(V(tip.x,yb,tip.z),atan2f(T.x,T.z)+.3f,.05f,.06f);cyl(&W,at(&f,0,0,0),at(&f,0,.62f,0),.40f,11,WDC(R),E0,KWD,4,1);cyl(&W,at(&f,0,.62f,0),at(&f,0,.04f,0),.36f,11,mul(WDC(R),.6f),E0,KWD,4,0);for(int i=0;i<2;i++)cyl(&W,at(&f,0,.12f+.36f*i,0),at(&f,0,.18f+.36f*i,0),.415f,11,V(.115f,.075f,.050f),E0,K0,4,0);NOHIT=64;for(int i=-1;i<2;i+=2)rail3(at(&f,i*.38f,.6f,0),V(tip.x,yb+1.05f,tip.z),.015f,V(.115f,.075f,.050f));NOHIT=0;for(int i=0;i<5;i++){float k[4]={0,.3f,0,0};rock(&W,at(&f,rnr(R,-.2f,.2f),.58f,rnr(R,-.2f,.2f)),qax(V(0,1,0),rnf(R)*6),V(.20f,.16f,.20f),rnu(R)&1023,1,i&1?V(.80f,.74f,.66f):V(.42f,.86f,.68f),k);}
  v3 dr=off(u,s*(e-4.2f),0);frm g=frY(dr.x,dr.z,atan2f(T.x,T.z));cyl(&W,at(&g,0,.8f,-.6f),at(&g,0,.8f,.6f),.28f,11,V(.30f,.25f,.17f),E0,KWD,4,3);for(int i=-1;i<2;i+=2){cyl(&W,at(&g,0,.8f,i*.62f),at(&g,0,.8f,i*.70f),.46f,12,V(.13f,.085f,.055f),E0,K0,4,3);logR(at(&g,-.5f,-.1f,i*.82f),at(&g,0,.95f,i*.82f),.08f,WDC(R),R);logR(at(&g,.5f,-.1f,i*.82f),at(&g,0,.95f,i*.82f),.08f,WDC(R),R);}NOHIT=64;rail3(at(&g,0,1.06f,0),t,.02f,V(.30f,.25f,.17f));NOHIT=0;}
// 杭に下げた灯り
static void lantP(float u,float o,float I,rng*R){v3 p=off(u,o,0);float y=gy(p.x,p.z);smp q=atS(u);v3 S=mul(V(-q.tz,0,q.tx),o>0?-1:1);v3 a=V(p.x,y+2.35f,p.z);logR(V(p.x,y-.2f,p.z),a,.075f,WDC(R),R);logR(mad(a,V(0,1,0),-.15f),add(mad(a,S,.62f),V(0,.02f,0)),.045f,WDC(R),R);lantern(add(mad(a,S,.52f),V(0,.0f,0)),.42f,I);}
static void bra13B(rng*R){float U0=UL(B13,0),L=LN[B13].L;int S=-1;
  rails(U0+16,U0+92,1.75f);mineR(U0+20,U0+86,4.6f,3.3f,4.7f,.05f,R);cnt("木の支え");for(int i=0;i<NMS;i+=2){v3*T=MSP[i];lantern(add(mix3(T[2],T[3],i&2?.30f:.68f),V(0,-.02f,0)),.60f,24);}
  cartW(U0+34,1.75f,.12f,0,0,1,R);cartW(U0+36.4f,1.75f,.12f,0,0,1,R);cartW(U0+61,2.5f,.42f,.5f,1.35f,0,R);cartW(U0+90.5f,1.75f,.12f,.04f,0,1,R);
  {v3 p,n;for(int i=0;i<3;i++){float u=U0+27+24*i;if(!wallAt(u,i&1?PI:0,1.4f,&p,&n))continue;v3 q=mad(p,V(n.x,0,n.z),1.35f);bin(q.x,q.z,atan2f(n.x,n.z),R);}}
  {v3 a=off(U0+46,-6.4f,0);crib(a.x,a.z,.4f,.95f,3.4f,R);a=off(U0+72,6.3f,0);crib(a.x,a.z,.2f,.95f,3.0f,R);}cnt("坑道の物");
  // がけのふち：綱、灯り、つり具、はしご
  {v3 P[40];int n=0;for(float u=U0+99;u<U0+175;u+=3.0f){float m=u-U0;if(fabsf(m-107)<3.4f||fabsf(m-133)<4.0f||fabsf(m-150)<1.6f||fabsf(m-161)<4.0f){if(n>1)ropeF(P,n,R);n=0;continue;}P[n++]=off(u,S*(edgeO(u,S,11)-.75f),0);}if(n>1)ropeF(P,n,R);}
  jibW(U0+107,S,R);{float u=U0+150,e=edgeO(u,S,11);v3 t=off(u,S*(e-.2f),0),b=off(u,S*(e+2.6f),0);smp q=atS(u);t.y=gy(t.x,t.z)+1.0f;b.y=gy(b.x,b.z)-.1f;ladder(b,t,V(q.tx,0,q.tz),R);}
  for(int i=0;i<8;i++){float u=U0+98+10.2f*i;v3 p,n;float o=5.6f;if(hitW(V(off(u,0,0).x,gy(off(u,0,0).x,off(u,0,0).z)+1.2f,off(u,0,0).z),V(-atS(u).tz,0,atS(u).tx),20,&p,&n))o=fminf(o,hypotf(p.x-off(u,0,0).x,p.z-off(u,0,0).z)-1.0f);lantP(u,o,26,R);}
  // 見下ろす土のうの陣と、下を照らす投光器
  for(int i=0;i<2;i++){float u=U0+(i?161:133),e=edgeO(u,S,11);v3 p=off(u,S*(e-1.5f),0);smp q=atS(u);v3 O=V(q.tz,0,-q.tx);float yw=atan2f(O.x,O.z);sandb(p.x,p.z,yw,5.2f,3,-.02f,R);v3 c=off(u+3.6f,S*(e-3.4f),0);frm f=frY(c.x,c.z,yw+.3f);crate(&f,0,0,0,0,1.0f,V(.15f,.17f,.095f));crate(&f,.1f,.72f,0,.3f,.7f,V(.22f,.16f,.09f));v3 l=off(u-3.4f,S*(e-1.4f),0);lampP(l.x,l.z,add(O,V(-.25f*q.tx,0,-.25f*q.tz)),70);}cnt("ふちの物");
  // 山の神のほこら
  {v3 p,n;float u=U0+119;if(wallAt(u,PI,1.2f,&p,&n)){v3 q=mad(p,V(n.x,0,n.z),1.15f);hokora(q.x,q.z,atan2f(n.x,n.z),R);}}
  // 川の広間へ下りる道：こわれた支えと、折れた木
  mineR(U0+182,U0+212,5.4f,3.4f,4.8f,.45f,R);for(int i=0;i<7;i++){float u=U0+rnr(R,180,216),o=(i&1?1:-1)*rnr(R,3.6f,6.4f);v3 a=off(u,o,0),b=off(u+rnr(R,1.6f,3.2f),o+rnr(R,-1.6f,1.6f),0);a.y=gy(a.x,a.z)+.12f;b.y=gy(b.x,b.z)+(i%3==0?1.3f:.14f);logR(a,b,.16f,WDC(R),R);}for(int i=0;i<3;i++){v3 p=off(U0+186+12*i,(i&1?-4.6f:4.6f),0);lantP(U0+186+12*i,i&1?-4.8f:4.8f,24,R);}
  stones(U0+14,U0+L-10,70,R);hangs(U0+92,U0+180,20,.8f,R);forkS(B13,8.5f,R);cnt("ほこらほか");}
// ---- C 川ぞいの道：滝の広間。調査班のゴムボートと灯り、きのこ、上から下がる石
static void boatR(float x,float z,float yaw,rng*R){frm f=frY(x,z,yaw);v3 c=V(.60f,.17f,.035f),d=V(.07f,.07f,.075f);enum{N=20};v3 P[N];float Q[N];for(int i=0;i<N;i++){float t=i/(N-1.f)*2-1,s=t<0?-1:1,q=fabsf(t),bow=ss(.62f,0,q);P[i]=at(&f,s*.78f*powf(fminf(1,q/.42f),.62f),.30f+.26f*bow*bow,1.75f-q*3.5f);Q[i]=.24f*(1-.25f*ss(.90f,1,q));}tube(&W,P,Q,N,9,0,0,c,E0,K0,4,3);{v3 a=at(&f,-.75f,.30f,-1.45f),b=at(&f,.75f,.30f,-1.45f);cyl(&W,a,b,.20f,9,c,E0,K0,4,3);a=at(&f,-.70f,.40f,.10f);b=at(&f,.70f,.40f,.10f);cyl(&W,a,b,.15f,8,d,E0,K0,4,3);}
  bxF(&f,0,.16f,-.1f,.62f,.03f,1.35f,d,E0,K0,4);for(int i=0;i<2;i++){v3 a=at(&f,i?.95f:-.45f,.62f,i?-1.0f:-.9f),b=at(&f,i?1.15f:.35f,.58f,i?.9f:1.0f);rail3(a,b,.022f,V(.42f,.43f,.42f));v3 e=nrm(sub(b,a));frm g=frA(mad(b,e,.18f),atan2f(e.x,e.z),0,0);bxF(&g,0,0,0,.10f,.015f,.22f,V(.50f,.36f,.05f),E0,K0,4);}for(int i=0;i<3;i++)bxF(&f,-.28f+.28f*i,.32f,-.75f+.1f*(i&1),.12f,.14f,.20f,i==1?V(.48f,.35f,.05f):V(.12f,.15f,.09f),E0,K0,4);(void)R;}
static void bra13C(rng*R){float U0=UL(C13,0),L=LN[C13].L;v3 gr=V(.16f,1.0f,.60f),bl=V(.36f,.74f,1.0f);
  stones(U0+10,U0+L-8,70,R);hangs(U0+14,U0+58,34,1.0f,R);hangs(U0+126,U0+190,34,.9f,R);ups(U0+20,U0+190,22,.8f,.55f,R);
  // 入口からの下り：足もとの灯り
  for(int i=0;i<4;i++){float u=U0+16+13*i;v3 p=off(u,i&1?4.4f:-4.4f,0);smp q=atS(u);lampP(p.x,p.z,V(q.tx-(i&1?-q.tz:q.tz)*.5f,0,q.tz-(i&1?q.tx:-q.tx)*.5f),34);}
  // 滝の広間
  {float yf=-71.2f;light(V(20,yf+15,549),bl,330,9);light(V(17.5f,yf+3.5f,540.5f),V(.62f,.86f,1.0f),70,2.2f);light(V(46,yf+13,560),V(.50f,.78f,1.0f),320,8);light(V(34,yf+19,538),V(.42f,.72f,1.0f),200,8);light(V(13.5f,-56.6f,551.2f),V(.55f,.86f,1.0f),60,.5f);
    for(int i=0;i<118;i++){float a=rnf(R)*6.28f,r=sqrtf(rnf(R));v3 p,m;float x=38+cosf(a)*r*24,z=550+sinf(a)*r*26;if(!upAt(x,z,&p,&m)||m.y>-.3f)continue;float g=p.y-gy(p.x,p.z),k[4];if(g<8)continue;v3 t=mul(tintAt(p,k),1.1f);k[1]=.7f;if(i<26)spike(&W,V(p.x,p.y+.5f,p.z),fminf(g-5,2.2f+7.5f*powf(rnf(R),1.8f)),.24f+.45f*rnf(R),-1,t,k,R);else if(i<50){float w=rnf(R)*6.28f;k[1]=.5f;k[2]=1;curt(V(p.x,p.y+.7f,p.z),V(cosf(w),0,sinf(w)),2.0f+3.6f*rnf(R),fminf(1.6f+3.2f*rnf(R),g-6),t,k,R);}else{k[1]=.6f;k[2]=1;straws(p,5,1.8f,2.8f,t,k,R);}}
    // 水ぎわの岩
    for(int i=0;i<40;i++){float a=rnf(R)*6.28f,r=rnr(R,6.4f,10.5f),x=20+cosf(a)*r,z=549+sinf(a)*r;nea e=nearP(x,z);if(fabsf(e.o)<4.4f||hypotf(x-15,z-537)<2.6f)continue;float s=.35f+1.5f*powf(rnf(R),2.0f),k[4]={-.4f,.66f,0,0};rock(&W,V(x,gy(x,z)+s*.2f,z),qmu(qax(V(1,0,0),rnr(R,-.4f,.4f)),qax(V(0,1,0),rnf(R)*6)),V(s*1.2f,s*.85f,s),rnu(R)&1023,s>1.1f?3:2,V(.70f,.74f,.74f),k);}cnt("滝の広間");
    // 調査班の荷物
    boatR(28.6f,545.5f,-.9f,R);{frm f=frY(45.0f,541.5f,.4f);v3 g=V(.15f,.17f,.095f);crate(&f,0,0,0,0,1.1f,g);crate(&f,1.3f,0,.15f,.25f,1.0f,V(.22f,.16f,.09f));crate(&f,.15f,.80f,0,-.2f,.85f,g);}tent(47.0f,548.0f,-1.75f,3.2f,4.2f,2.6f,V(.17f,.18f,.10f),22);lampP(43.0f,536.5f,V(-.9f,0,.5f),60);lampP(47.5f,562.5f,V(-1,0,-.35f),55);drum(48.6f,543.2f,V(.05f,.12f,.06f));desk(43.8f,553.6f,-1.6f,1);cnt("調査班");}
  // きのこ：水ぎわと、壁の足もと
  static const float MP[12][3]={{12.5f,549,1.7f},{15.0f,558,2.1f},{22.5f,562.5f,1.5f},{26.5f,539.0f,1.2f},{10.5f,544,1.3f},{19,572,1.6f},{18.5f,586,1.4f},{31.5f,581,1.1f},{13,603,1.8f},{22,606,1.2f},{2,626,1.6f},{19,634,1.4f}};for(int i=0;i<12;i++)if(inAir(MP[i][0],MP[i][1],.8f))shrooms(MP[i][0],MP[i][1],7,1.8f,MP[i][2],i%4==1?V(.30f,.62f,1.0f):gr,15,R);
  for(int i=0;i<16;i++){float u=U0+rnr(R,24,196),a=i&1?0:PI;v3 p,m;if(!wallAt(u,a,1.4f,&p,&m))continue;p=mad(p,m,1);nea e=nearP(p.x,p.z);if(WLV&&WLV(p.x,p.z)>gy(p.x,p.z))continue;(void)e;shrooms(p.x,p.z,5,1.3f,.7f+.8f*rnf(R),i%3==1?V(.30f,.62f,1.0f):gr,7,R);}cnt("きのこ");
  for(int i=0;i<5;i++){float u=U0+134+13*i;light(off(u,3.0f,3.4f),bl,20,1.4f);}forkS(C13,8.5f,R);}
