// 作戦 13「地底への入口」：大穴の底 → 鉄の支えの坑道 → 柱の広間 → 石灰の棚田 → 裂け目 → 地下の川 → 大縦穴のふち
static const cpt P13[]={{0,-15,0},{0,20,0},{-4,52,-3},{-10,92,-8},{-4,128,-12},{8,165,-16},{34,208,-21},{66,240,-26},{95,285,-33},{100,338,-44},{78,380,-48},{30,416,-54},{-22,440,-59.5f},{-72,472,-61.6f},{-96,520,-62.4f},{-88,566,-70},{-72,606,-78},{-73,641,-80},{-69.5f,676,-80},{-57,706,-80},{-31,717.5f,-80}};
static const sta S13[]={{0,10,9,.25f,2.2f},{1.4f,10,9,.25f,2.2f},{2,10,11,.25f,2.1f},{2.5f,7.6f,8.2f,.28f,2.5f},{4,7.8f,8.6f,.28f,2.5f},{4.5f,10,10,.25f,2.2f},{5.7f,9,10,.3f,2.1f},{7.3f,8.5f,9.5f,.3f,2.1f},{8,12,14,.3f,2},{9,8.5f,10,.3f,2},{9.5f,7,15,.36f,2},{10,6.6f,34,.42f,2.2f},{12,6.8f,36,.42f,2.2f},{12.5f,8.5f,12,.3f,2},{13.6f,9,10,.3f,2.1f},{15.5f,8.5f,10,.3f,2.1f},{16.2f,10,13,.3f,2},{20,10,13,.3f,2}};
// 分かれ道：A 工事のトンネル（大穴 → 立て穴 → 柱の広間）、B 裂け目を見下ろす棚（棚田 → 川の広間）、C 川ぞいの道（川の広間 → 滝の広間 → 大縦穴のふち）
enum{A13=1,B13,C13};
static const cpt P13a[]={{12,8,0},{36,12,-1.2f},{61,32,-4.4f},{70.5f,53,-8.2f},{73,70,-8.5f},{72,88,-8.8f},{66,110,-11.6f},{48,136,-14},{28,152,-15.2f}},P13b[]={{93,298,-35.2f},{76,314,-37},{61,335,-39},{52,361,-41},{40,386,-43},{20,403,-45},{-4,416,-47.5f},{-30,427,-50.8f},{-52,438,-56},{-66,453,-60.6f}},P13c[]={{-40,478,-61},{-6,488,-63},{24,514,-66.5f},{36,534,-70},{39,552,-70.8f},{36,572,-71.8f},{29,597,-75.4f},{8,630,-79.5f}};
static const sta S13a[]={{0,8,11.8f,.36f,2},{.09f,7.2f,11.4f,.3684f,2},{.92f,7.2f,11.4f,.3684f,2},{1,8.4f,12.5f,.34f,2}},S13b[]={{0,7,12,.3f,2.1f},{.10f,8,11,.3f,2.1f},{.32f,8.2f,10,.3f,2.2f},{.42f,10,11.5f,.3f,2.1f},{.74f,10,11.5f,.3f,2.1f},{.88f,8.6f,11,.3f,2.1f},{1,10,14,.3f,2}},S13c[]={{0,9,13,.3f,2},{.16f,8.4f,10.5f,.3f,2.1f},{.32f,9,12,.3f,2.1f},{.55f,11,14,.3f,2},{.70f,11.5f,11,.3f,2.1f},{.88f,11.5f,11.5f,.3f,2.1f},{1,11,14,.3f,2}};
static const float RK13[4][4]={{0},{0,0,0,0},{1.1f,.65f,.55f,.80f},{1.4f,.75f,.35f,.80f}}; // 分かれ道の岩の荒さ：[大きなうねり, 出っぱり, 地層の段, 割れたかたまり]
static const cpt ST13[]={{-24.7f,509,-63.3f},{-12,517,-63.6f},{2,527,-65.0f},{10.5f,533,-65.6f},{14.5f,536.5f,-71.2f},{20,546,-71.3f},{25,560,-71.6f},{25,576,-73.3f},{20,593,-76},{12,610,-78.2f},{7,624,-79.6f},{13,640,-80.0f},{18,656,-80.2f},{16,674,-80.35f},{11,684,-80.42f},{3.5f,689.4f,-80.5f}}; // 川の続き：滝の広間へ落ちて、道にそって流れ、大縦穴へ落ちる
#define TSX 73.f // 工事の立て穴
#define TSZ 70.f
#define TSR 17.f
#define TSY (-8.5f)
#define TST 33.f // 立て穴の、ふたの高さ
#define RVY (-63.3f)
#define SX13 (-28.f)
#define SZ13 676.f
#define THH .74f // 棚田 1 段の高さ
static float PLR[22][4];static int NPL; // 柱の広間の柱：x, z, 太さ
static float plan(float x,float z,float cx,float cz,float a,float b,float yaw){float X=x-cx,Z=z-cz,c=cosf(yaw),s=sinf(yaw),u=(X*c-Z*s)/a,v=(X*s+Z*c)/b;return sqrtf(u*u+v*v);}
static float rivO(float x,float z,float*al){float cx=-72,cz=472,a=.62f,X=x-cx,Z=z-cz;*al=X*cosf(a)+Z*sinf(a);return -X*sinf(a)+Z*cosf(a)+3.0f*sinf(*al*.07f+1);} // 川のまん中からの長さ。al は流れにそった長さ
// 大縦穴のらせんの段：a 角度、yy ふちからの深さ（負）。返す値は、壁を奥へけずる深さ（0〜1）。1 周で 13m 下がる
#define SPP 13.f
static float spir(float a,float yy){float u=(yy+SPP*a/(2*PI))/SPP,f=u-floorf(u);return ss(.985f,1.0f,f)+(1-ss(.985f,1.f,f))*(ss(0,.03f,f)*(1-ss(.36f,.95f,f)));}
static float spirY(float a,int k){return -SPP*(k+a/(2*PI));} // 段の床の深さ（a は 0〜2π）
static float air13(v3 p,const nea*n,float d){float x=p.x,y=p.y,z=p.z,s=n->sm;
  if(z<60){float X=x,Z=z-5,r=hypotf(X,Z),a=atan2f(Z,X),R=25+3*ss(14,40,y);R+=5.f*fbm(cosf(a)*1.6f+3,y*.012f,sinf(a)*1.6f,3)+1.3f*(fabsf(gn(cosf(a)*5,y*.02f,sinf(a)*5+9))*2.6f-.6f);float e=smin(R-r,64-y,1);e=fminf(e,y+4);d=smax(d,e,3);}
  d=smax(d,hall(p,V(4,-15.5f,166),43,40,.2f,14.5f,6,2.3f,2.8f),4);
  d=smax(d,hall(p,V(92,-34,288),41,47,.15f,27,14,2.1f,2.2f),4);
  d=smax(d,hall(p,V(-72,-61,474),45,38,-.5f,25,9,2.1f,2.2f),4);
  {float X=x-SX13,Z=z-SZ13,r=hypotf(X,Z),a=atan2f(Z,X),yy=y+80;if(r<100&&yy>-100){float R=yy>0?57-10*ss(8,40,yy):mixf(36,32.6f+3.7f*spir(a+PI,yy),ss(-2.5f,-7,yy));R+=(yy>0?5.0f:.9f)*fbm(cosf(a)*1.9f,yy*.014f,sinf(a)*1.9f+4,3);float e=smin(R-r,44+5*gn(x*.05f,0,z*.05f)-yy,9);e=fminf(e,yy+92);d=smax(d,e,yy>-6?3:.8f);}}
  {float al,o=rivO(x,z,&al);if(al>0&&al<80&&fabsf(o)<20&&y<-40){float e=6.4f-hypotf(o*.85f,(y+61.5f)*1.15f);d=smax(d,fminf(e,78-al),2);}}
  {float r=hypotf(x-TSX,z-TSZ);if(r<TSR+20)d=smax(d,fminf(TSR-r,TST-y),.5f);} // 工事の立て穴
  if(n->l==C13)d=smax(d,hall(p,V(38,-70.8f,550),25,27,.1f,21,6,2.1f,2.2f),4); // 滝の広間
  {v3 e=V(-.944f,0,.330f),q=V(x-17,y+57.4f,z-550);float t=dot(q,e);if(t>-6&&t<16&&fabsf(q.y)<8){float r=len(V(q.x-e.x*t,(q.y+.05f*t)*1.15f,q.z-e.z*t));d=smax(d,fminf(2.3f+.5f*gn(t*.4f,1,2)-r,11-t),.7f);}} // 広間の壁の高い所の、水が出てくる穴
  {float yw,t,o=strO(x,z,&yw,&t);if(o<30&&fabsf(o)<9&&t>-4&&z<600){float e=5.4f-hypotf(o*.95f,(y-yw-1.6f)*1.05f);d=smax(d,fminf(e,t+4),2);}} // 川の続きが通る穴
  float cr=n->wm*ss(sC(9.6f),sC(10.2f),s)*(1-ss(sC(12),sC(12.4f),s)),tn=n->wm*ss(sC(2.1f),sC(2.5f),s)*(1-ss(sC(4),sC(4.4f),s)),hl=fmaxf(ss(1.25f,.85f,plan(x,z,4,166,43,40,.2f)),ss(1.25f,.85f,plan(x,z,92,288,41,47,.15f))),pt=y<-84&&hypotf(x-SX13,z-SZ13)<44?1:0;
  float A[4]={mixf(mixf(1.6f,2.6f,hl),.7f,tn),mixf(mixf(.8f,1.0f,cr),.35f,tn),mixf(.35f,1.15f,cr)*(1-tn),mixf(mixf(.95f,1.35f,cr),.30f,fmaxf(tn,pt))};lmix(n,RK13,A);
  if(A[0]+A[1]>0)d+=rockN(p,A[0],A[1],A[2])*(1-.7f*pt);
  if(fabsf(d)<5&&A[3]>0)d+=blk(p,mixf(6.2f,8.0f,hl),.7f,.35f)*A[3];
  if(cr>0){float u=n->o*.55f+n->u;d+=cr*.75f*(fabsf(gn(u*.42f,y*.018f,3+(n->o>0)*7))*2.4f-.6f)*ss(1,6,y-n->y);} // 裂け目：水にけずられた縦のみぞ
  if(tn>0)d+=tn*.20f*(fabsf(frc(s/1.9f)-.5f)*4-1)*ss(-1,1.5f,y-n->y); // 掘ったあとの輪
  {float u,o,h;if(laneQ(n,A13,&u,&o,&h)){u-=LN[A13].u0;float e=fminf(u-11.4f,181.5f-u);if(e>-2)d=fmaxf(d,fminf(7.65f-hypotf(o,y-h-4.2f),e));}} // 工事のトンネル：壁の輪の外側を、丸くあける
  float t=clampf((y+16)/14.5f,0,1);for(int i=0;i<NPL;i++){float r=hypotf(x-PLR[i][0]-1.2f*sinf(y*.22f+i),z-PLR[i][1]-1.2f*cosf(y*.19f+i*2));if(r<14)d=smin(d,r-PLR[i][2]*(.80f+1.5f*powf(fabsf(2*t-1),3.2f))-.35f*fbm(x*.4f,y*.16f,z*.4f+i,2),1.6f);}
  return d;}
// 棚田のもとの斜面：道の両わきが 1.5m 高く、壁へ向かって上がる
static float terB(float x,float z,const nea*n,float y){float o=fabsf(n->o),k=ss(4.8f,9.5f,o),e=fmaxf(0,o-7);return y+.40f*ss(4.7f,6.6f,o)+.052f*e+.0015f*e*e+k*(1.05f*fbm(x*.046f,2,z*.046f,3)+.40f*gn(x*.15f,5,z*.15f)+.09f*gn(x*.43f,7,z*.43f));}
static float TGO=4.7f; // 道から、ここまでは段を作らない。水と池の底は、道の土手の中まで広げる（ふちが、ます目のぎざぎざに見えないように）
static float TG13(float x,float z){if(plan(x,z,92,288,41,47,.15f)>1.14f)return TNO;nea n=nearP(x,z);if(fabsf(n.o)<TGO)return TNO;return terB(x,z,&n,pathY(x,z))/THH;}
static int noe13(float x,float z){if(plan(x,z,92,288,41,47,.15f)>1.14f)return 0;nea n=nearP(x,z);return fabsf(n.o)>5.4f;}
static float flo13(float x,float z,const nea*n,float y){float tb=n->lw[A13],b=bumpF(x,z)*.7f*(1-tb),h=y+b,o=fabsf(n->o);
  {float r=hypotf(x-TSX,z-TSZ);if(r<TSR+3)h=mixf(h,TSY,ss(TSR+2,TSR-2,r)*ss(2.5f,.8f,fabsf(h-TSY)));}
  {float r=hypotf(x-14,z-14);h+=4.2f*ss(15,2,r)*(1+.4f*fbm(x*.13f,1,z*.13f,2));}
  {float q=ss(1.18f,1.02f,plan(x,z,92,288,41,47,.15f));if(q>0){float t=fmaxf(terB(x,z,n,y)-THH-.36f,y-.60f);h=mixf(h,mixf(y+b*.45f,t,ss(4.3f,5.5f,o)),q);}}
  {float al,q=rivO(x,z,&al),w=q>0?5.8f+1.6f*gn(al*.055f,1,3)+.8f*gn(al*.21f,4,3):5.8f+1.6f*gn(al*.05f,1,9)+.8f*gn(al*.19f,4,9),t=fabsf(q)/w,k=ss(78,62,fabsf(al));if(k>0&&t<3.2f){float fo=ss(11,7,o),e=t<1?RVY-mixf(2.6f,.44f,fo)*(1-t*t)+.26f*gn(x*.45f,3,z*.45f)*(1-t*t):RVY+(t-1)*w*(.17f+.10f*gn(al*.09f,8,q>0?3:0));h=mixf(h,smin(h,e,.8f),k);}}
  {float yw,t,q=strO(x,z,&yw,&t);if(fabsf(q)<12){float w=2.5f+.6f*gn(t*.13f,3,1)+.35f*gn(t*.41f,3,5)+7.5f*ss(17,5,hypotf(x-20,z-551)),k=ss(-3,2,t)*ss(SM.L+2,SM.L-3,t),u=fabsf(q)/w,fo=ss(6.5f,2.8f,o)*(1-ss(14,9,hypotf(x-20,z-551))),e=u<1?yw-mixf(.95f,.30f,fmaxf(fo,ss(SM.L-60,SM.L-46,t)))*(1-u*u)+.10f*gn(x*.6f,3,z*.6f)*(1-u*u)-.05f:yw+(u-1)*w*.30f;h=mixf(h,smin(h,e,.5f),k);}} // 川の続き。道が横切る所と、ふちの広場では、浅い
  {float r=hypotf(x-SX13,z-SZ13)+2.0f*fbm(x*.09f,4,z*.09f,2);h+=.55f*ss(40.5f,38,r)*ss(35.5f,37,r);h=mixf(h,-172+4*bumpF(x,z),ss(37.3f,35.2f,r));}
  return h;}
static void mat13(v3 p,v3 n,const nea*q,v3*c,float*k,int*f){float li=ss(1.3f,.9f,plan(p.x,p.z,92,288,41,47,.15f)),pl=ss(1.3f,.9f,plan(p.x,p.z,4,166,43,40,.2f)),rv=ss(1.3f,.9f,plan(p.x,p.z,-72,474,45,38,-.5f)),en=ss(46,24,p.z),sh=ss(95,60,hypotf(p.x-SX13,p.z-SZ13)),v=.88f+.26f*(.5f+.5f*gn(p.x*.11f,p.y*.13f,p.z*.11f));
  v3 a=V(1.04f,.97f,.87f);static const v3 LC[4]={{0},{.82f,.82f,.80f},{1.02f,.95f,.86f},{.88f,.94f,.97f}};float ez=q->lw[C13];a=lcol(q,LC,a);a=mix3(a,V(.98f,.98f,.90f),en);a=mix3(a,V(1.08f,.98f,.82f),pl);a=mix3(a,V(1.26f,1.18f,1.0f),li);a=mix3(a,V(.92f,.95f,.96f),rv);a=mix3(a,V(.88f,.93f,1.0f),sh);*c=mul(a,v);
  k[0]=-.4f;k[1]=.16f+.35f*li+.45f*rv+.15f*sh+.40f*ez;k[2]=li*.95f+.30f*pl;k[3]=en*(.30f+.60f*ss(-.25f,.45f,gn(p.x*.07f,p.y*.05f,p.z*.07f+3))+.35f*ss(9,0,p.y));if(p.y>52&&p.z<60)k[0]=-9;if(*f){float o=fabsf(q->o);k[2]=.45f*ss(4,11,o)+.4f*gn(p.x*.13f+4,1,p.z*.13f);k[3]=fminf(.49f,.49f*li+.12f*pl);*c=mix3(*c,had(*c,V(.62f,.80f,.42f)),en*.75f*ss(5,14,o)*ss(-.2f,.4f,gn(p.x*.16f,5,p.z*.16f)));if(li>0)k[1]=mixf(k[1],.62f+.3f*gn(p.x*.1f,2,p.z*.1f),li*ss(6,3,o));
    float al,r=fabsf(rivO(p.x,p.z,&al));if(rv>0)k[2]=mixf(k[2],.95f,rv*ss(13,8,r));}}
// 内側の面と、両わきの面だけの板（坑道の矢板）
static void plank(v3 a,v3 b,v3 up,float w,float h,v3 c){v3 d=sub(b,a),x=mul(nrm(crs(up,d)),w/2),u=mul(up,h);quadM(&W,sub(a,x),add(a,x),add(b,x),sub(b,x),c,E0,K4,4,0);{v3 n=crs(mul(x,2),d);if(dot(n,up)>0){int o=W.nv-4;for(int i=0;i<4;i++)W.v[o+i].n=mul(W.v[o+i].n,-1);int t=W.ni-6;int q=W.i[t+1];W.i[t+1]=W.i[t+2];W.i[t+2]=q;q=W.i[t+4];W.i[t+4]=W.i[t+5];W.i[t+5]=q;}}quadM(&W,add(a,x),add(add(a,x),u),add(add(b,x),u),add(b,x),mul(c,.7f),E0,K4,4,1);}
// 鉄の支えの坑道：支え、矢板、送風管、電線、つり下げた灯り、線路とトロッコ
static void mine(float s0,float s1,rng*R){static const float KI[4]={.55f,.75f,.35f,0},KD[4]={.70f,.45f,0,0};(void)KD;archs(s0,s1,4.4f);
  for(int i=0;i<NAR;i++){v3 c=mul(V(.30f,.26f,.23f),.85f+.3f*rnf(R));archM(i,c);}
  for(int i=0;i<NAR-1;i++){smp q=atS((ARS[i]+ARS[i+1])/2);int k=0;while(k<34){int run=2+rnu(R)%7,gap=rnu(R)%4;for(int j=0;j<run&&k<34;j++,k++){float a=PI*(.05f+.90f*k/33.f);if((a<.55f||a>PI-.55f)&&rnf(R)<.6f)continue;v3 up=V(q.tz*cosf(a),sinf(a),-q.tx*cosf(a));v3 A=arcP(i,a,-.03f+.05f*rnf(R)),B=arcP(i+1,a+rnr(R,-.012f,.012f),-.03f+.05f*rnf(R));plank(A,B,up,.46f,.06f,mul(mix3(V(.21f,.150f,.095f),V(.115f,.098f,.080f),rnf(R)),.7f+.55f*rnf(R)));}k+=gap;}}
  // 送風管：左の肩。支えごとに輪でつる
  {v3 P[80];float Q[80];int n=0;for(int i=0;i<NAR;i++){v3 a=arcP(i,PI*.735f,.72f);if(i){v3 b=mul(add(P[n-1],a),.5f);b.y-=.16f;P[n]=b;Q[n++]=.375f;}P[n]=a;Q[n++]=.40f;cyl(&W,mad(a,V(atS(ARS[i]).tx,0,atS(ARS[i]).tz),-.06f),mad(a,V(atS(ARS[i]).tx,0,atS(ARS[i]).tz),.06f),.435f,10,V(.08f,.08f,.08f),E0,K4,4,0);}static const float kd[4]={.62f,.35f,0,0};tube(&W,P,Q,n,10,0,0,V(.60f,.44f,.055f),E0,kd,4,2);}
  // 電線 3 本：右の肩
  NOHIT=64;for(int e=0;e<3;e++){v3 P[4*80];float Q[4*80];int n=0;for(int i=0;i<NAR;i++){v3 a=arcP(i,PI*(.205f+.022f*e),.10f);if(i){v3 o=P[n-1];for(int j=1;j<4;j++){float t=j/4.f;v3 b=mix3(o,a,t);b.y-=(.22f+.10f*e)*4*t*(1-t);P[n]=b;Q[n++]=.028f;}}P[n]=a;Q[n++]=.028f;}tube(&W,P,Q,n,3,0,0,e==1?V(.22f,.03f,.02f):V(.035f,.035f,.038f),E0,K4,4,0);}NOHIT=0;
  for(int i=1;i<NAR;i+=2){float a=PI*(.5f+((i>>1)&1?.10f:-.10f));lampH(arcP(i,a,.26f),.75f,26);}
  rails(s0-7,s1+12,4.1f);cart(s0+15,4.1f,1,R);cart(s0+17.6f,4.1f,1,R);cart(s0+47,4.1f,0,R);
  for(int i=0;i<3;i++){float s=s0+8+i*24;v3 p=off(s,-5.6f,0);smp q=atS(s);float yaw=atan2f(q.tx,q.tz);for(int j=0;j<7;j++){v3 a=off(s-1.9f,-5.9f+.34f*(j%4)+.17f*(j/4),0),b=off(s+1.9f,-5.9f+.34f*(j%4)+.17f*(j/4),0);a.y=gy(a.x,a.z)+.16f+.27f*(j/4);b.y=gy(b.x,b.z)+.16f+.27f*(j/4);if(i==1)continue;cyl(&W,a,b,.15f,7,mul(V(.24f,.17f,.10f),.8f+.4f*rnf(R)),E0,K4,4,3);}if(i==1){drum(p.x,p.z,V(.06f,.16f,.30f));drum(p.x+.75f,p.z+.35f,V(.34f,.05f,.03f));drum(p.x+.15f,p.z+.9f,V(.06f,.16f,.30f));frm f=frY(off(s+3.4f,-5.7f,0).x,off(s+3.4f,-5.7f,0).z,yaw);crate(&f,0,0,0,.2f,1.1f,V(.15f,.17f,.09f));crate(&f,.05f,.80f,0,-.15f,.9f,V(.22f,.16f,.09f));}}}
static void bra13A(rng*R);static void bra13B(rng*R);static void bra13C(rng*R);
static void deco13(void){rng R={1301};float s2=sC(2),s4=sC(4.4f),s5=sC(5),s6=sC(6),s7=sC(7.2f),s8=sC(8),s9=sC(9),s10=sC(9.8f),s12=sC(12.2f),s13=sC(13),s14=sC(14),s16=sC(16);(void)s5;(void)s8;
  // 空の色の天井は、光る面にする
  for(int i=0;i<W.nv;i++)if(W.v[i].k[0]<-5){v3 p=W.v[i].p;float cl=ss(-.12f,.42f,fbm(p.x*.045f+2,1,p.z*.045f,4));v3 c=mix3(V(.34f,.58f,1.0f),V(1.02f,1.0f,.98f),cl);W.v[i].e=V(1.5f,1.9f,2.4f);W.v[i].a=2;W.v[i].c=c;W.v[i].k[0]=.95f;W.v[i].k[1]=0;W.v[i].k[2]=0;W.v[i].k[3]=0;}for(int i=0;i<W.ni;i+=3)if(W.v[W.i[i]].a>1.5f&&W.v[W.i[i+1]].a>1.5f&&W.v[W.i[i+2]].a>1.5f)W.m[i/3]=2;
  light(V(5,50,2),V(.80f,.93f,1.08f),1150,8);sun(V(-9,60,-16),V(.42f,-1,.50f),V(1,.88f,.66f),9.0f,4.6f,64,1.9f);
  pile(14,14,14,80,3.0f,&R);pile(-16,-4,7,26,1.8f,&R);stones(2,s2,50,&R);
  cnt("山");for(int i=0;i<26;i++){float a=(i+rnf(&R))*6.28f/26;v3 p,m;if(!hitW(V(0,rnr(&R,17,46),5),V(cosf(a),0,sinf(a)),60,&p,&m))continue;m.y=0;vineB(mad(p,nrm(m),.05f),nrm(m),2+rnu(&R)%4,6+15*rnf(&R),1.25f,&R);}
  cnt("つる");for(int i=0;i<17;i++){float a=(i+.7f*rnf(&R))*6.28f/17;v3 p,m;if(!hitW(V(0,rnr(&R,48.5f,51.5f),5),V(cosf(a),0,sinf(a)),60,&p,&m))continue;m.y=0;m=nrm(m);treeS(mad(p,m,-.6f),nrm(V(m.x*.7f,.75f,m.z*.7f)),rnr(&R,4.5f,9.5f),50,&R);}
  cnt("木");for(int i=0;i<60;i++){float a=rnf(&R)*6.28f,r=8+15*sqrtf(rnf(&R)),x=cosf(a)*r,z=5+sinf(a)*r;if(fabsf(x)<3.4f||z>30)continue;fern(x,z,.45f+.75f*rnf(&R),7,&R);}
  cnt("しだ");logT(V(-19,gy(-19,16)+2.3f,16),V(-7.0f,gy(-7,7)+.45f,7),.62f,&R);
  for(int i=0;i<4;i++){float x=-3.2f+2.1f*i,z=-13.5f+.8f*(i&1);v3 a=V(x-1.5f,60,z-2),b=V(x,gy(x,z)+.05f,z);NOHIT=64;rail3(a,b,.028f,V(.16f,.15f,.11f));NOHIT=0;}
  {frm f=frY(-7.5f,-7,.5f);crate(&f,0,0,0,0,1.25f,V(.13f,.15f,.08f));crate(&f,1.7f,0,.2f,.3f,1.0f,V(.13f,.15f,.08f));crate(&f,.2f,.9f,0,.25f,.95f,V(.20f,.15f,.085f));drum(-9.6f,-5.0f,V(.05f,.12f,.06f));drum(-10.3f,-5.5f,V(.05f,.12f,.06f));}
  cnt("荷物");mine(s2+3,s4+1,&R);cnt("坑道");lampP(-6.2f,46.5f,V(.4f,0,1),20);
  // 柱の広間の灯り
  stones(s4,s6,130,&R);hangs(s4+4,s6-8,64,.8f,&R);ups(s4+8,s6-10,30,.9f,.35f,&R);
  static const float LQ[6][2]={{-16,146},{24,150},{-20,180},{26,186},{2,196},{-4,136}};for(int i=0;i<6;i++)lampP(LQ[i][0],LQ[i][1],V(4-LQ[i][0],0,166-LQ[i][1]),i<3?55:30);light(V(4,-6,166),V(1,.80f,.60f),30,12);
  cnt("柱の広間");for(int i=0;i<16;i++){float a=rnf(&R)*6.28f,r=36*sqrtf(rnf(&R));v3 p,m;if(!upAt(4+cosf(a)*r,166+sinf(a)*r,&p,&m)||p.y<gy(p.x,p.z)+7)continue;float k[4];v3 t=tintAt(p,k);k[1]=.6f;k[2]=1;straws(p,9,2.2f,2.6f,mul(t,1.2f),k,&R);}
  // 棚田：段のふち、池の底。大きな石筍と、上から下がる幕と細い管
  cnt("ストロー");{static const float kd[4]={-.4f,.42f,1,0},kf[4]={-.4f,.30f,.1f,.5f};TG=TG13;terG(46,236,140,340,.55f);dams(THH,V(1.36f,1.27f,1.08f),kd);free(TGR.G);TGO=3.6f;terG(46,236,140,340,.55f);pools(THH,-.34f,V(1.25f,1.18f,1.02f),kf,1);}
  cnt("棚田");for(int i=0;i<19;i++){float a=rnf(&R)*6.28f,r=.45f+.5f*rnf(&R),x=92+cosf(a)*41*r,z=288+sinf(a)*47*r;nea e=nearP(x,z);if(fabsf(e.o)<9||!inAir(x,z,1.5f))continue;float k[4]={0,.6f,1,0},h=5+8*rnf(&R);v3 t=tintAt(V(x,gy(x,z),z),k);k[1]=.55f;k[2]=1;spike(&W,V(x,gy(x,z)-.6f,z),h,1.1f+.10f*h,1,mul(t,1.08f),k,&R);}
  hangs(s7+8,s9-4,110,1.5f,&R);
  cnt("石筍");for(int i=0;i<34;i++){float s=rnr(&R,s7+8,s9-6),a=PI*rnr(&R,.22f,.78f);v3 p,m;if(!wallAt(s,a,2.5f,&p,&m)||m.y>-.25f)continue;float g=p.y-gy(p.x,p.z),k[4],w=rnf(&R)*6.28f;if(g<9)continue;v3 t=mul(tintAt(p,k),1.15f);k[1]=.5f;k[2]=1;if(i<20)curt(V(p.x,p.y+.7f,p.z),V(cosf(w),0,sinf(w)),2.4f+4.4f*rnf(&R),fminf(1.8f+3.6f*rnf(&R),g-6),t,k,&R);else straws(p,14,2.6f,3.2f,t,k,&R);}
  cnt("幕");static const float LB[9][2]={{76,262},{112,268},{68,292},{120,296},{82,320},{112,322},{98,248},{62,275},{128,282}};for(int i=0;i<9;i++){float x=LB[i][0],z=LB[i][1];nea e=nearP(x,z);light(V(x,terB(x,z,&e,pathY(x,z))+1.0f,z),V(.20f,.78f,1.0f),20,2);}
  light(V(94,-14,286),V(1,.88f,.70f),150,12);{static const float lo[5][2]={{7.35f,-3.7f},{7.75f,3.9f},{8.1f,-3.9f},{8.5f,3.9f},{8.85f,-3.8f}};for(int i=0;i<5;i++){smp q=atS(sC(lo[i][0]));v3 p=off(sC(lo[i][0]),lo[i][1],0);lampP(p.x,p.z,V(q.tx-q.tz*(lo[i][1]>0?.6f:-.6f),0,q.tz+q.tx*(lo[i][1]>0?.6f:-.6f)),38);}}
  // 裂け目：はさまった大岩、発炎筒、上からのうすい光
  stones(s10,s12,60,&R);for(int i=0;i<6;i++){float s=mixf(s10+9,s12-9,i/5.f)+rnr(&R,-4,4);smp q=atS(s);v3 o=V(q.x,gy(q.x,q.z)+11+13*rnf(&R),q.z),a,b,m;{nea e=nearP(q.x,q.z);float d=1e9f;for(float w=0;w<LN[B13].L;w+=3){smp g=atS(UL(B13,w));d=fminf(d,hypotf(g.x-q.x,g.z-q.z));}if(d<30)o.y=gy(q.x,q.z)+25+9*rnf(&R);(void)e;}if(!hitW(o,V(q.tz,0,-q.tx),30,&a,&m)||!hitW(o,V(-q.tz,0,q.tx),30,&b,&m))continue;v3 c=mul(add(a,b),.5f);float w=len(sub(a,b))/2,k[4];v3 t=mul(tintAt(c,k),1.05f);k[1]=.3f;rock(&W,c,qmu(qax(V(0,1,0),atan2f(q.tz,-q.tx)*-1+rnr(&R,-.3f,.3f)),qax(V(0,0,1),rnr(&R,-.35f,.35f))),V(w*1.22f,w*rnr(&R,.55f,.85f),w*rnr(&R,.65f,1.0f)),rnu(&R)&1023,3,t,k);}
  for(float s=s10;s<s12;s+=24){light(off(s,0,30),V(.56f,.72f,1),190,5);flare(off(s+8,2.7f,0).x,off(s+8,2.7f,0).z,&R);}
  for(int i=0;i<4;i++){v3 p=off(mixf(s10,s12,.14f+.24f*i),i&1?-1.0f:1.6f,0);p.y=gy(p.x,p.z)+40;sun(p,V(.10f,-1,.06f),V(.62f,.80f,1),6.5f,2.0f,44,.7f);}
  // 地下の川：仮の橋、岩、きのこ、奥の滝
  cnt("裂け目");float sb=s12;{float b=1e9;for(float s=s12;s<s14;s+=.5f){smp q=atS(s);float al,o=fabsf(rivO(q.x,q.z,&al));if(o<b){b=o;sb=s;}}}bridge(sb,9.0f,2.1f,&R);
  cnt("橋");stones(s12,s14,60,&R);for(int i=0;i<46;i++){float al=rnr(&R,-40,40),q=rnr(&R,-1,1)*8.5f,ca=cosf(.62f),sa=sinf(.62f),o=q-3.0f*sinf(al*.07f+1),x=-72+al*ca-o*sa,z=472+al*sa+o*ca;nea e=nearP(x,z);if(fabsf(e.o)<3.6f||field(V(x,RVY+1.2f,z))<.5f)continue;float r=.35f+1.7f*powf(rnf(&R),2.2f),k[4]={-.4f,.62f,0,0};v3 c=V(.72f,.74f,.74f);rock(&W,V(x,fminf(gy(x,z)+r*.25f,RVY+r*.2f),z),qmu(qax(V(1,0,0),rnr(&R,-.4f,.4f)),qax(V(0,1,0),rnf(&R)*6)),V(r*1.2f,r*.8f,r),rnu(&R)&1023,r>1.1f?3:2,c,k);}
  hangs(s13-26,s13+26,60,1.3f,&R);ups(s13-26,s13+26,16,1,.6f,&R);light(V(-72,-42,474),V(.46f,.76f,1),380,12);light(V(-96,-53,456),V(.46f,.80f,1),150,5);light(V(-46,-52,488),V(.40f,.76f,1),110,6);lampP(-52,462,V(-1,0,.4f),46);lampP(-84,492,V(.6f,0,-1),46);{smp q=atS(sb);v3 a=off(sb-10.2f,4.3f,0),b=off(sb+10.2f,-4.3f,0);lampP(a.x,a.z,V(q.tx,0,q.tz),30);lampP(b.x,b.z,V(-q.tx,0,-q.tz),30);}
  for(int i=0;i<14;i++){float s=rnr(&R,s12,s14+20),a=i&1?0:PI;v3 p,m;if(!wallAt(s,a,1.4f,&p,&m))continue;p=mad(p,m,1);shrooms(p.x,p.z,5,1.5f,.8f+rnf(&R),V(.16f,1.0f,.60f),20,&R);}
  // 大縦穴のふち：らせんの段の灯り、つり下げやぐら、小さな天幕、さく
  cnt("川");stones(s14,PL,80,&R);for(float s=s14+10;s<s16;s+=22){light(off(s,0,6),V(1,.76f,.50f),12,3);}
  for(int i=0;i<9;i++){float a=1.75f+i*.42f,x=SX13+cosf(a)*49.5f,z=SZ13+sinf(a)*49.5f;nea e=nearP(x,z);if(!inAir(x,z,1)||hypotf(e.x-x,e.z-z)<3)continue;lampP(x,z,V(SX13-x,0,SZ13-z),44);}
  cnt("ふち");for(int k=0;k<7;k++)for(int j=0;j<7;j++){float a=(j+.5f)*2*PI/7,y=spirY(a,k)-80;if(y>-87||y<-168)continue;float x=SX13-cosf(a)*33.6f,z=SZ13-sinf(a)*33.6f;frm f=frA(V(x,y+1.9f,z),0,0,0);lampF(&f,0,0,0,.14f,.16f,.14f,V(1,.80f,.50f),8);NOHIT=64;rail3(V(x,y-.2f,z),V(x,y+1.8f,z),.03f,V(.35f,.27f,.06f));NOHIT=0;lightF(V(x+cosf(a)*.7f,y+2.0f,z+sinf(a)*.7f),V(1,.72f,.42f),15,.2f);}
  cnt("段の灯り");{float a=3.86f,x=SX13+cosf(a)*41.5f,z=SZ13+sinf(a)*41.5f;derrick(x,z,atan2f(-cosf(a),-sinf(a)),8.5f,84);a=3.42f;towerL(SX13+cosf(a)*53.5f,SZ13+sinf(a)*53.5f,atan2f(-cosf(a),-sinf(a)),6.2f,190,V(.90f,.95f,1));a=2.25f;tent(SX13+cosf(a)*55,SZ13+sinf(a)*55,atan2f(-cosf(a),-sinf(a))+PI,3.6f,5.2f,2.9f,V(.15f,.17f,.095f),20);a=2.42f;genr(SX13+cosf(a)*54.5f,SZ13+sinf(a)*54.5f,.8f);for(int i=0;i<5;i++){a=1.62f+.34f*i;float q=37.5f;fence(SX13+cosf(a)*q,SZ13+sinf(a)*q,atan2f(cosf(a),sinf(a)),2);}}
  cnt("やぐら");light(V(SX13,-160,SZ13),V(.24f,.66f,1),5200,10);light(V(SX13+6,-128,SZ13-4),V(.24f,.60f,1),420,14);light(V(SX13,-52,SZ13),V(.42f,.62f,1),260,16);for(int i=0;i<26;i++){float a=rnf(&R)*6.28f,r=30*sqrtf(rnf(&R)),x=SX13+cosf(a)*r,z=SZ13+sinf(a)*r;eggs(x,z,2,1,1.1f,0,&R);}
  {rng Q={1310};v3 bw=V(1,.78f,.50f);bulbS(sC(5.3f),sC(7.0f)+6,1,3.3f,8.5f,34,bw,&Q);bulbS(sC(9.05f),sC(10.1f),-1,3.4f,8.5f,34,bw,&Q);bulbS(sC(10.2f),sC(12.0f),1,3.8f,11,30,bw,&Q);bulbS(sC(14.3f),sC(16.1f),-1,3.4f,8.5f,34,bw,&Q);cnt("電球の列");}
  {rng Q={1311};bra13A(&Q);Q.s=1312;bra13B(&Q);Q.s=1313;bra13C(&Q);}}
static float lv13(float x,float z,float*fx,float*fz){float al,o=rivO(x,z,&al);*fx=cosf(.62f)*(1-.5f*ss(4,9,fabsf(o)));*fz=sinf(.62f)*(1-.5f*ss(4,9,fabsf(o)));return fabsf(o)<11&&al<78&&al>-56?RVY:-999;}
static float lv13s(float x,float z,float*fx,float*fz){float y,t,o=strO(x,z,&y,&t),y2,t2;if(fabsf(o)>8.5f||t<4||t>SM.L-1)return -999;strO(x+.7f,z,&y2,&t2);*fx=clampf((t2-t)/.7f,-1,1)*.8f;strO(x,z+.7f,&y2,&t2);*fz=clampf((t2-t)/.7f,-1,1)*.8f;return y;}
static float wlv13(float x,float z){float a,b;return fmaxf(lv13(x,z,&a,&b),lv13s(x,z,&a,&b));}
static void wat13(void){static const float kw[4]={.5f,.5f,.075f,.85f};water(-160,395,20,550,1.1f,lv13);water(-24,505,48,694,.8f,lv13s);pools(THH,-.055f,V(1,1,1),kw,6);
  fall(13.4f,535.4f,-65.7f,-71.25f,4.6f,.80f,2.2f);{v3 q,m,e=nrm(V(-1,0,.35f)),o=V(24,-60.1f,547.6f);if(hitW(o,e,40,&q,&m)){fall(q.x+e.x*.5f,q.z+e.z*.5f,-58.9f,-71.25f,3.2f,atan2f(-e.x,-e.z),2.4f);fprintf(stderr,"細い滝 %.1f %.1f\n",q.x,q.z);}} // 滝の広間
  {v3 q,m,o=V(-72,RVY+9.5f,472),e=V(-cosf(.62f),0,-sinf(.62f));o=mad(o,e,20);if(hitW(o,e,60,&q,&m))fall(q.x+e.x*.8f,q.z+e.z*.8f,RVY+10.5f,RVY,6.5f,.951f,3.2f);}
  fall(SX13+31.5f,SZ13+13.4f,-79.5f,-172,8,-1.97f,9);fall(SX13+11.9f,SZ13+29.5f,-94,-172,3.4f,-2.76f,5);fall(SX13+30.6f,SZ13-9.3f,-111,-172,3.0f,-1.28f,5);}
#define BRN(m,k) branch(P##m##k,sizeof P##m##k/sizeof*P##m##k,S##m##k,sizeof S##m##k/sizeof*S##m##k)
// 工事のトンネルの、コンクリートの輪の裏（岩とのすきま）へは入れない。輪は半径 7.05m、まん中の高さ 4.2m（b13.h の TR・TC）。1m の高さで、道から 6.25m
static int now13(float x,float z){nea n=nearP(x,z);if(laneU(n.u)!=A13)return 0;float u=n.u-LN[A13].u0;return fabsf(n.o)>6.25f&&((u>12.4f&&u<81.2f)||(u>113&&u<139)||(u>146.4f&&u<170));}
static void init13(void){WLV=wlv13;WAT=wat13;NOE=noe13;NOW=now13;stage(P13,sizeof P13/sizeof*P13,S13,sizeof S13/sizeof*S13);BRN(13,a);BRN(13,b);BRN(13,c);CLF[NCF].hi=B13;CLF[NCF].lo=0;CLF[NCF++].w=7.6f;laneGrid();strMake(ST13,sizeof ST13/sizeof*ST13);
  rng R={77};for(int i=0;i<4000&&NPL<19;i++){float a=rnf(&R)*6.28f,r=sqrtf(rnf(&R)),x=4+cosf(a)*38*r,z=166+sinf(a)*35*r;nea e=nearP(x,z);if(fabsf(e.o)<7.5f)continue;int ok=1;for(int j=0;j<NPL;j++)if(hypotf(PLR[j][0]-x,PLR[j][1]-z)<9.5f)ok=0;if(!ok)continue;PLR[NPL][0]=x;PLR[NPL][1]=z;PLR[NPL++][2]=1.1f+1.7f*rnf(&R);}
  AIR=air13;FLO=flo13;MAT=mat13;DEC=deco13;BB[0]=70;BB[1]=62;BB[2]=-100;BB[3]=66;}
