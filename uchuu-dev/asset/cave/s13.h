// 作戦 13「地底への入口」：大穴の底 → 鉄の支えの坑道 → 柱の広間 → 石灰の棚田 → 裂け目 → 地下の川 → 大縦穴のふち
static const cpt P13[]={{0,-15,0},{0,20,0},{-4,52,-3},{-10,92,-8},{-4,128,-12},{8,165,-16},{34,208,-21},{66,240,-26},{95,285,-33},{100,338,-44},{78,380,-48},{30,416,-53},{-22,440,-57},{-72,472,-62},{-96,520,-68},{-88,566,-74},{-70,606,-79},{-70,641,-80},{-77,676,-80},{-68,711,-80},{-30,724,-80}};
static const sta S13[]={{0,10,9,.25f,2.2f},{1.4f,10,9,.25f,2.2f},{2,10,11,.25f,2.1f},{2.5f,7.6f,8.2f,.28f,2.5f},{4,7.8f,8.6f,.28f,2.5f},{4.5f,10,10,.25f,2.2f},{5.7f,9,10,.3f,2.1f},{7.3f,8.5f,9.5f,.3f,2.1f},{8,12,14,.3f,2},{9,8.5f,10,.3f,2},{9.5f,7,15,.36f,2},{10,6.6f,34,.42f,2.2f},{12,6.8f,36,.42f,2.2f},{12.5f,8.5f,12,.3f,2},{13.6f,9,10,.3f,2.1f},{15.5f,8.5f,10,.3f,2.1f},{16.2f,10,13,.3f,2},{20,10,13,.3f,2}};
#define RVY (-63.3f)
#define SX13 (-28.f)
#define SZ13 676.f
static float PLR[22][4];static int NPL; // 柱の広間の柱：x, z, 太さ
static float plan(float x,float z,float cx,float cz,float a,float b,float yaw){float X=x-cx,Z=z-cz,c=cosf(yaw),s=sinf(yaw),u=(X*c-Z*s)/a,v=(X*s+Z*c)/b;return sqrtf(u*u+v*v);}
static float rivO(float x,float z,float*al){float cx=-72,cz=472,a=.62f,X=x-cx,Z=z-cz;*al=X*cosf(a)+Z*sinf(a);return -X*sinf(a)+Z*cosf(a)+3.0f*sinf(*al*.07f+1);} // 川のまん中からの長さ。al は流れにそった長さ
static float air13(v3 p,const nea*n,float d){float x=p.x,y=p.y,z=p.z,s=n->s;
  if(z<60){float X=x,Z=z-5,r=hypotf(X,Z),a=atan2f(Z,X),R=25+3*ss(14,40,y);R+=5.f*fbm(cosf(a)*1.6f+3,y*.012f,sinf(a)*1.6f,3)+1.3f*(fabsf(gn(cosf(a)*5,y*.02f,sinf(a)*5+9))*2.6f-.6f);float e=smin(R-r,64-y,1);e=fminf(e,y+4);d=smax(d,e,3);}
  d=smax(d,hall(p,V(4,-15.5f,166),43,40,.2f,14.5f,6,2.3f,2.8f),4);
  d=smax(d,hall(p,V(92,-34,288),41,47,.15f,27,14,2.1f,2.2f),4);
  d=smax(d,hall(p,V(-72,-62,474),45,38,-.5f,25,9,2.1f,2.2f),4);
  {float X=x-SX13,Z=z-SZ13,r=hypotf(X,Z),a=atan2f(Z,X),yy=y+80;if(r<100&&yy>-100){float R=yy>0?57-10*ss(8,40,yy):36+2*ss(-70,-30,yy)-0*yy;R+=(yy>0?5.0f:2.4f)*fbm(cosf(a)*1.9f,yy*.014f,sinf(a)*1.9f+4,3);float e=smin(R-r,44+5*gn(x*.05f,0,z*.05f)-yy,9);e=fminf(e,yy+92);d=smax(d,e,yy>-6?3:.8f);}}
  {float al,o=rivO(x,z,&al);if(fabsf(al)<80&&fabsf(o)<20&&y<-40){float e=6.2f-hypotf(o,(y+62)*1.15f);d=smax(d,fminf(e,78-fabsf(al)),2);}}
  float cr=ss(sC(9.6f),sC(10.2f),s)*(1-ss(sC(12),sC(12.4f),s)),tn=ss(sC(2.1f),sC(2.5f),s)*(1-ss(sC(4),sC(4.4f),s)),hl=fmaxf(ss(1.25f,.85f,plan(x,z,4,166,43,40,.2f)),ss(1.25f,.85f,plan(x,z,92,288,41,47,.15f)));
  d+=rockN(p,mixf(mixf(1.6f,2.6f,hl),.7f,tn),mixf(mixf(.8f,1.0f,cr),.35f,tn),mixf(.35f,1.15f,cr)*(1-tn));
  if(tn>0)d+=tn*.20f*(fabsf(frc(s/1.9f)-.5f)*4-1)*ss(-1,1.5f,y-n->y); // 掘ったあとの輪
  float t=clampf((y+16)/14.5f,0,1);for(int i=0;i<NPL;i++){float r=hypotf(x-PLR[i][0]-1.2f*sinf(y*.22f+i),z-PLR[i][1]-1.2f*cosf(y*.19f+i*2));if(r<14)d=smin(d,r-PLR[i][2]*(.80f+1.5f*powf(fabsf(2*t-1),3.2f))-.35f*fbm(x*.4f,y*.16f,z*.4f+i,2),1.6f);}
  return d;}
static float flo13(float x,float z,const nea*n,float y){float h=y+bumpF(x,z)*.7f,s=n->s;
  {float r=hypotf(x-14,z-14);h+=4.2f*ss(15,2,r)*(1+.4f*fbm(x*.13f,1,z*.13f,2));}
  // 棚田：段は 1.1m ごと。横へ行くほど高い
  {float q=ss(1.1f,.80f,plan(x,z,92,288,41,47,.15f));if(q>0){float g=y+.0035f*n->o*n->o+1.2f*fbm(x*.05f,2,z*.05f,3),f=g/1.15f,b=floorf(f),e=f-b;h=mixf(h,(b+ss(.72f,.98f,e))*1.15f+.10f,q*ss(3.5f,8,fabsf(n->o)));}}
  {float al,o=rivO(x,z,&al),q=ss(76,60,fabsf(al));if(q>0){float w=5.2f+1.3f*gn(al*.05f,4,1),br=ss(3.2f,4.8f,fabsf(n->o));h=mixf(h,RVY-2.3f+.8f*gn(x*.2f,3,z*.2f),q*ss(w+2.6f,w-1,fabsf(o))*br);}}
  {float r=hypotf(x-SX13,z-SZ13)+2.0f*fbm(x*.09f,4,z*.09f,2);h+=.55f*ss(40.5f,38,r)*ss(35.5f,37,r);h=mixf(h,-172+4*bumpF(x,z),ss(37.3f,35.2f,r));}
  return h;}
static void mat13(v3 p,v3 n,const nea*q,v3*c,float*k,int*f){float s=q->s,li=ss(1.3f,.9f,plan(p.x,p.z,92,288,41,47,.15f)),pl=ss(1.3f,.9f,plan(p.x,p.z,4,166,43,40,.2f)),rv=ss(1.3f,.9f,plan(p.x,p.z,-72,474,45,38,-.5f)),en=ss(60,20,p.z),sh=ss(95,60,hypotf(p.x-SX13,p.z-SZ13)),v=.88f+.26f*(.5f+.5f*gn(p.x*.11f,p.y*.13f,p.z*.11f));
  v3 a=V(1.04f,.97f,.87f);a=mix3(a,V(.98f,1.0f,.90f),en);a=mix3(a,V(1.08f,.98f,.82f),pl);a=mix3(a,V(1.22f,1.16f,1.0f),li);a=mix3(a,V(.92f,.95f,.96f),rv);a=mix3(a,V(.88f,.93f,1.0f),sh);*c=mul(a,v);
  k[0]=-.4f;k[1]=.16f+.35f*li+.45f*rv+.15f*sh;k[2]=li*.95f+.30f*pl;k[3]=0;if(p.y>52&&p.z<60)k[0]=-9;if(*f){k[2]=.45f*ss(4,11,fabsf(q->o))+.4f*gn(p.x*.13f+4,1,p.z*.13f);k[3]=.49f*li+.12f*pl;}}
static void deco13(void){rng R={1301};float s2=sC(2),s4=sC(4.4f),s5=sC(5),s6=sC(6),s7=sC(7.2f),s8=sC(8),s9=sC(9),s10=sC(9.8f),s12=sC(12.2f),s13=sC(13),s14=sC(14),s16=sC(16);
  // 空の色の天井は、光る面にする
  for(int i=0;i<W.nv;i++)if(W.v[i].k[0]<-5){W.v[i].e=V(1.5f,1.9f,2.4f);W.v[i].a=2;W.v[i].c=V(.62f,.80f,1.0f);W.v[i].k[0]=1.5f;W.v[i].k[1]=0;}for(int i=0;i<W.ni;i+=3)if(W.v[W.i[i]].a>1.5f&&W.v[W.i[i+1]].a>1.5f&&W.v[W.i[i+2]].a>1.5f)W.m[i/3]=2;
  light(V(5,50,2),V(.80f,.93f,1.08f),1700,8);pile(14,14,14,80,3.0f,&R);pile(-16,-4,7,26,1.8f,&R);stones(2,s2,50,&R);
  for(int i=0;i<70;i++){float a=rnf(&R)*6.28f;v3 p,m;if(!hitW(V(0,rnr(&R,18,40),5),V(cosf(a),0,sinf(a)),60,&p,&m))continue;float L=5+16*rnf(&R);float k[4]={0,.2f,0,0};v3 e=mad(p,V(m.x,0,m.z),.9f);e.y=fmaxf(p.y-L,gy(e.x,e.z)+2);v3 P[9];float Q[9];for(int j=0;j<9;j++){float t=j/8.f;P[j]=mix3(p,e,t);P[j].x+=.5f*sinf(t*9+i);P[j].z+=.5f*cosf(t*8+i*2);Q[j]=.16f*(1-.6f*t);}NOHIT=64;tube(&W,P,Q,9,4,0,0,V(.46f,.66f,.24f),E0,k,0,2);NOHIT=0;} // 垂れたつる
  stones(s4,s6,130,&R);hangs(s4+4,s6-8,60,.8f,&R);ups(s4+8,s6-10,30,.9f,.35f,&R);
  // 坑道と広間の灯り
  for(float s=s2+6,k=0;s<s4+4;s+=13,k++){smp q=atS(s);float o=((int)k&1?-1:1)*5.6f;v3 p=off(s,o,0);lampP(p.x,p.z,V(q.x-p.x+q.tx*4,0,q.z-p.z+q.tz*4),20);}
  static const float LQ[6][2]={{-16,146},{24,150},{-20,180},{26,186},{2,196},{-4,136}};for(int i=0;i<6;i++)lampP(LQ[i][0],LQ[i][1],V(4-LQ[i][0],0,166-LQ[i][1]),i<3?55:30);light(V(4,-6,166),V(1,.80f,.60f),30,12);
  // 棚田：大きな石筍と、上から下がる石、青い水の光
  for(int i=0;i<16;i++){float a=rnf(&R)*6.28f,r=.45f+.5f*rnf(&R),x=92+cosf(a)*41*r,z=288+sinf(a)*47*r;nea e=nearP(x,z);if(fabsf(e.o)<9||!inAir(x,z,1.5f))continue;float k[4]={0,.6f,1,0},h=5+7*rnf(&R);v3 t=tintAt(V(x,gy(x,z),z),k);k[1]=.6f;spike(&W,V(x,gy(x,z)-.6f,z),h,1.1f+.10f*h,1,t,k,&R);}
  hangs(s7+8,s9-4,120,1.5f,&R);ups(s7+6,s9-4,30,1.1f,.4f,&R);
  static const float LB[7][2]={{76,262},{112,268},{70,292},{118,296},{84,318},{110,320},{95,250}};for(int i=0;i<7;i++)light(V(LB[i][0],gy(LB[i][0],LB[i][1])+1.4f,LB[i][1]),V(.22f,.80f,1.0f),26,2);light(V(94,-14,286),V(1,.88f,.70f),230,12);lampP(88,258,V(.3f,0,1),42);lampP(104,300,V(-.4f,0,1),42);
  // 裂け目
  stones(s10,s12,60,&R);for(float s=s10;s<s12;s+=24){light(off(s,0,30),V(.56f,.72f,1),110,5);flare(off(s+8,2.5f,0).x,off(s+8,2.5f,0).z,&R);}
  // 地下の川
  stones(s12,s14,70,&R);hangs(s13-26,s13+26,60,1.3f,&R);ups(s13-26,s13+26,16,1,.6f,&R);light(V(-72,-42,474),V(.42f,.74f,1),420,12);light(V(-98,-50,458),V(.40f,.76f,1),120,6);light(V(-48,-50,486),V(.40f,.76f,1),120,6);lampP(-52,462,V(-1,0,.4f),46);lampP(-84,492,V(.6f,0,-1),46);for(int i=0;i<14;i++){float s=rnr(&R,s12,s14+20),a=i&1?0:PI;v3 p,m;if(!wallAt(s,a,1.4f,&p,&m))continue;p=mad(p,m,1);shrooms(p.x,p.z,5,1.5f,.8f+rnf(&R),V(.16f,1.0f,.60f),20,&R);}
  // 大縦穴のふち
  stones(s14,PL,80,&R);for(float s=s14+10;s<s16;s+=22){light(off(s,0,6),V(1,.76f,.50f),12,3);}
  for(int i=0;i<9;i++){float a=2.3f+i*.42f,x=SX13+cosf(a)*49,z=SZ13+sinf(a)*49;if(!inAir(x,z,1))continue;lampP(x,z,V(SX13-x,0,SZ13-z),44);}
  light(V(SX13,-160,SZ13),V(.24f,.66f,1),7000,10);light(V(SX13+6,-128,SZ13-4),V(.24f,.60f,1),700,14);light(V(SX13,-52,SZ13),V(.42f,.62f,1),420,16);for(int i=0;i<26;i++){float a=rnf(&R)*6.28f,r=30*sqrtf(rnf(&R)),x=SX13+cosf(a)*r,z=SZ13+sinf(a)*r;eggs(x,z,2,1,1.1f,0,&R);}}
static float lv13(float x,float z,float*fx,float*fz){float al,o=rivO(x,z,&al);*fx=cosf(.62f);*fz=sinf(.62f);return fabsf(o)<11&&fabsf(al)<78?RVY:-999;}
static void wat13(void){water(-160,395,20,550,1.8f,lv13);fall(SX13+41,SZ13+36,-66,-172,6,-2.4f,6);}
static void init13(void){WAT=wat13;stage(P13,sizeof P13/sizeof*P13,S13,sizeof S13/sizeof*S13);rng R={77};for(int i=0;i<4000&&NPL<19;i++){float a=rnf(&R)*6.28f,r=sqrtf(rnf(&R)),x=4+cosf(a)*38*r,z=166+sinf(a)*35*r;nea e=nearP(x,z);if(fabsf(e.o)<7.5f)continue;int ok=1;for(int j=0;j<NPL;j++)if(hypotf(PLR[j][0]-x,PLR[j][1]-z)<9.5f)ok=0;if(!ok)continue;PLR[NPL][0]=x;PLR[NPL][1]=z;PLR[NPL++][2]=1.1f+1.7f*rnf(&R);}
  AIR=air13;FLO=flo13;MAT=mat13;DEC=deco13;BB[0]=70;BB[1]=62;BB[2]=-100;BB[3]=66;}
