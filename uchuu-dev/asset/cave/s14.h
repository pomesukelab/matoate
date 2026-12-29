// 作戦 14「卵の回廊」：大縦穴の底 → 水晶の谷 → 地底湖 → 糸の広間 → 卵の回廊
static const cpt P14[]={{0,-16,0},{2,18,0},{10,62,-4},{27,102,-10},{52,150,-16},{66,196,-22},{64,232,-27},{40,290,-33},{-2,342,-36},{-46,376,-42},{-80,415,-48},{-86,466,-54},{-80,500,-57.5f},{-42,650,-71}};
static const sta S14[]={{0,14,14,.2f,2},{1.2f,14,14,.2f,2},{2,8.5f,10.5f,.3f,2.1f},{2.6f,10,15,.3f,2},{3.2f,17,29,.34f,1.9f},{4,20,33,.36f,1.8f},{5,17,28,.34f,1.9f},{5.6f,8.5f,11,.3f,2.2f},{6.2f,9,11,.3f,2.2f},{8.3f,9,10,.3f,2.2f},{9,7.5f,9,.35f,2.1f},{9.6f,9,10,.3f,2},{11,8,10,.32f,2},{11.7f,8.5f,11,.3f,2},{12.1f,12.6f,19,.24f,1.75f},{13,12.6f,19.5f,.24f,1.75f}};
#define LKX 38.f
#define LKZ 291.f
static float lakeQ(float x,float z){float X=x-LKX,Z=z-LKZ,c=cosf(.5f),s=sinf(.5f),u=(X*c-Z*s)/57,v=(X*s+Z*c)/46;return sqrtf(u*u+v*v);}
static float air14(v3 p,const nea*n,float d){float x=p.x,y=p.y,z=p.z;
  float th=clampf((n->s-sC(12))/6,0,1),cv=ss(sC(2.4f),sC(3),n->s)*(1-ss(sC(5.2f),sC(5.8f),n->s)),lk=ss(1.5f,.9f,lakeQ(x,z)),wb=ss(62,36,hypotf(x+80,z-418));
  if(z<95&&hypotf(x,z-12)<90){float X=x,Z=z-12,r=hypotf(X,Z),a=atan2f(Z,X),R=45-8*ss(5,38,y)-2*ss(38,76,y)+22*ss(80,87,y)*(1-ss(100,128,y)*.9f);float e=R-r+5.5f*fbm(cosf(a)*1.9f,y*.010f,sinf(a)*1.9f+4,3)+1.5f*(fabsf(gn(cosf(a)*5,y*.016f,sinf(a)*5))*2.6f-.6f);e=smin(e,128+6*gn(x*.05f,0,z*.05f)-y,9);e=fminf(e,y+5);d=smax(d,e,3.5f);}
  d=smax(d,hall(p,V(LKX,-33,LKZ),57,46,.5f,27,9,2.2f,2.5f),4);
  d=smax(d,hall(p,V(-80,-48,418),35,37,0,41,7,2,1.7f),3.5f);
  d+=rockN(p,mixf(1.7f,3.6f,fmaxf(cv,fmaxf(lk,wb))),mixf(.75f,1.35f,fmaxf(cv,wb))*(1-.45f*th),.55f*(1-th)*(1-.6f*lk));
  if(th>0){float q=(n->s-sC(12)-4)/7.6f,f=fabsf(frc(q)-.5f)*7.6f;if(q>0&&n->s<PL-6)d-=th*1.25f*expf(-f*f*.85f)*ss(-1,2.5f,p.y-n->y);} // 骨のような柱：7.6m ごと
  if(n->al>0)d-=0;return d;}
static float flo14(float x,float z,const nea*n,float y){float h=y+bumpF(x,z)*.75f;
  float r=hypotf(x+20,z-34);h+=6.5f*ss(19,2,r)*(1+.4f*fbm(x*.13f,1,z*.13f,2)); // 縦穴の底の、崩れた石の山
  float q=lakeQ(x,z),L=ss(1.02f,.80f,q);if(L>0){float w=4.6f+1.8f*gn(n->s*.055f,9,2),dp=ss(w,w+7,fabsf(n->o)),is=0;static const float I[7][3]={{66,281,8},{58,300,6},{18,300,7},{12,277,9},{39,316,7},{52,262,6},{74,300,6}};for(int i=0;i<7;i++){float d=hypotf(x-I[i][0],z-I[i][1])/I[i][2];is=fmaxf(is,ss(1.15f,.35f,d));}h+=L*(-4.8f*dp*(1-is*1.12f));}
  return h;}
#define LKY (-33.9f)
static void mat14(v3 p,v3 n,const nea*q,v3*c,float*k,int*f){float s=q->s,cv=ss(sC(2.3f),sC(3),s)*(1-ss(sC(5.3f),sC(6.1f),s)),lk=ss(1.35f,.95f,lakeQ(p.x,p.z)),wb=ss(sC(8.8f),sC(9.8f),s)*(1-ss(sC(11),sC(11.8f),s)),co=ss(sC(11.2f),sC(12.1f),s),st=1-ss(40,75,hypotf(p.x,p.z-12)),v=.88f+.26f*(.5f+.5f*gn(p.x*.11f,p.y*.13f,p.z*.11f));
  v3 a=V(.90f,.93f,.98f);a=mix3(a,V(.70f,.76f,1.02f),cv);a=mix3(a,V(1.10f,1.06f,.94f),lk);a=mix3(a,V(.94f,.88f,.80f),wb);a=mix3(a,V(1.02f,.66f,.52f),co);*c=mul(a,v);
  float nb=fbm(p.x*.055f+20,p.y*.055f,p.z*.055f,3);k[0]=co*(.95f+.9f*nb)+wb*(.10f+1.3f*nb)+st*ss(.05f,.45f,nb+.35f*ss(-4,30,p.x))*1.2f*ss(34,8,p.y);k[1]=.18f+.32f*cv+.25f*st+lk*(.40f+.5f*ss(LKY+1.4f,LKY-.1f,p.y))+.2f*co;k[2]=lk*.32f;k[3]=0;if(*f){float e=fabsf(q->o);k[2]=.55f*ss(4,11,e)+.4f*gn(p.x*.13f+4,1,p.z*.13f);k[3]=.30f*lk;}}
static void deco14(void){rng R={1401};float sh=sC(1.6f),s2=sC(2),s3=sC(3),s5=sC(5.3f),s6=sC(6),s7=sC(7),s8=sC(8),s9=sC(9.3f),s10=sC(10),s11=sC(11),s12=sC(12);
  // ---- 大縦穴の底：がれきの山、前進基地の灯り、垂れた綱、卵
  pile(-20,34,17,90,3.4f,&R);pile(26,-8,9,24,1.6f,&R);pile(-30,-6,8,22,1.8f,&R);stones(4,s2,60,&R);ups(6,sh,14,1.1f,.75f,&R);
  static const float LP[7][3]={{-11,-6,1},{12,-4,1},{-14,12,1},{15,14,1},{4,34,1},{-6,48,1},{17,40,1}};for(int i=0;i<7;i++){float x=LP[i][0],z=LP[i][1];lampP(x,z,V(2-x,0,14-z),i<4?85:60);}
  float kc[4]={0,0,0,0};for(int i=0;i<4;i++){float x=-3+2*i,z=-11.5f+(i&1);v3 P[14];float Q[14];for(int j=0;j<14;j++){float t=j/13.f;P[j]=V(x+(i-1.5f)*1.6f*t,gy(x,z)+2.6f+88*t,z-26*t*t);Q[j]=.045f;}tube(&W,P,Q,14,5,0,0,V(.06f,.06f,.06f),E0,kc,4,0);}
  for(int i=0;i<18;i++){float a=i*.349f+.2f*rnf(&R),r=39+6*rnf(&R),x=cosf(a)*r,z=12+sinf(a)*r;if(!i||fabsf(x)>12||z<30){v3 p=V(x,87.6f,z);light(p,V(1,.74f,.44f),30,.3f);float g[4]={7,0,0,0};boxM(&W,p,V(.25f,0,0),V(0,.25f,0),V(0,0,.25f),V(1,.8f,.5f),V(9,7,4),g,2);}} // ふちの灯り（13 番の終わりの所）
  light(V(0,40,12),V(.44f,.66f,1),1500,16);light(V(0,74,12),V(.50f,.66f,1),1500,14);light(V(0,14,12),V(.60f,.74f,1),110,12);
  for(int i=0;i<16;i++){float a=-1.3f+i*.17f+.1f*rnf(&R),r=33+6*rnf(&R),x=cosf(a)*r,z=12+sinf(a)*r;if(field(V(x,gy(x,z)+1,z))<.5f)continue;eggs(x,z,3+rnu(&R)%5,2.8f,.85f,i&1?46:0,&R);}
  for(int i=0;i<40;i++){float a=rnr(&R,-1.7f,1.8f);v3 p,m,q,b;v3 o=V(0,rnr(&R,3,15),12);if(!hitW(o,V(cosf(a),rnr(&R,-.1f,.5f),sinf(a)),90,&p,&m))continue;if(!hitW(mad(p,m,.3f),nrm(V(m.x*.5f+rnr(&R,-.7f,.7f),-1,m.z*.5f+rnr(&R,-.7f,.7f))),40,&q,&b))continue;strand(&W,p,q,.05f+.12f*rnf(&R)*rnf(&R),.10f,V(1.0f,.70f,.55f),KB,11,6);}
  // ---- 水晶の谷：頭の上で交差する大きな水晶と、壁ぎわのむれ
  static const v3 CC[4]={{.05f,.36f,.80f},{.07f,.52f,.80f},{.34f,.14f,.80f},{.05f,.62f,.56f}};
  stones(s2,s5,90,&R);hangs(s2,s5,26,1.3f,&R);ups(s2,s5,18,1.1f,.8f,&R);
  for(int i=0,n=0;i<900&&n<64;i++){float s=rnr(&R,s3-16,s5+4),a=rnr(&R,-.02f,1.02f)*PI;v3 p,m;if(!wallAt(s,a,3.5f,&p,&m))continue;v3 c=off(s+rnr(&R,-13,13),rnr(&R,-6,6),rnr(&R,6,16)),d=nrm(add(nrm(sub(c,p)),mul(m,.35f)));float L=7+17*powf(rnf(&R),1.2f),T=L;v3 q2,m2;int thr=hitW(mad(p,d,.6f),d,L+3,&q2,&m2);if(thr)L=len(sub(q2,p))+1.4f;float r=(.42f+.034f*L)*(.7f+.6f*rnf(&R));int bad=0;for(float t=0;t<=L;t+=.7f){v3 g=mad(p,d,t);nea e=nearP(g.x,g.z);if(fabsf(e.o)<6.2f&&g.y-gy(g.x,g.z)<5.4f+r)bad=1;}if(bad||L<5)continue;v3 cc=CC[rnf(&R)<.62f?rnu(&R)%2:rnf(&R)<.7f?2:3];cryst(&W,mad(p,d,-.8f),d,L+(thr?.4f:0),r,cc,.62f,&R,0);if(n%2==0)light(mad(p,d,L*.55f),mul(cc,1.25f),26+6*L*.6f,1.4f);n++;}
  for(int i=0;i<46;i++){float s=rnr(&R,s2-14,s5+16),a=rnf(&R)<.5f?0:PI,o;v3 p,m;if(rnf(&R)<.3f){a=rnr(&R,.12f,.88f)*PI;if(!wallAt(s,a,3,&p,&m))continue;}else{if(!wallAt(s,a,1.3f,&p,&m))continue;p=mad(p,V(m.x,0,m.z),.7f);p.y=gy(p.x,p.z)-.2f;m=nrm(V(m.x*.6f,1,m.z*.6f));}float h=.9f+3.6f*powf(rnf(&R),2);crysts(p,m,h,5+rnu(&R)%6,CC[rnf(&R)<.6f?0:rnu(&R)%4],16+14*h,&R);(void)o;}
  // ---- 地底湖：島の大きなきのこ、つらら石、天井いっぱいの光る虫（星のように見える）
  stones(s6,s8,60,&R);hangs(s6+12,s8-6,95,1.25f,&R);ups(s6+14,s8-14,26,1.1f,.25f,&R);
  static const float I2[7][4]={{66,281,7,7.5f},{58,300,4,5.5f},{18,300,4.5f,6.5f},{12,277,6,8.5f},{39,316,5,6},{52,262,4,5},{74,300,4,5}};for(int i=0;i<7;i++){v3 c=i&1?V(.22f,.80f,1.0f):V(.16f,1.0f,.66f);shrooms(I2[i][0],I2[i][1],3+rnu(&R)%3,I2[i][2]*.55f,I2[i][3],c,120+16*I2[i][3],&R);shrooms(I2[i][0],I2[i][1],9,I2[i][2]*.95f,1.0f,c,0,&R);}
  for(int i=0;i<26;i++){float s=rnr(&R,s6-4,s8+4),a=rnf(&R)<.5f?0:PI;v3 p,m;if(!wallAt(s,a,1.4f,&p,&m))continue;p=mad(p,m,1);shrooms(p.x,p.z,5,1.6f,.8f+1.1f*rnf(&R),i%3?V(.16f,1.0f,.60f):V(.24f,.62f,1.0f),i%2?22:0,&R);}
  for(int i=0;i<2600;i++){float a=rnf(&R)*6.28f,r=sqrtf(rnf(&R));v3 o=V(LKX+cosf(a)*r*50,LKY+6,LKZ+sinf(a)*r*42),p,m;if(!hitW(o,nrm(V(rnr(&R,-.5f,.5f),1,rnr(&R,-.5f,.5f))),60,&p,&m)||m.y>-.1f)continue;float cl=gn(p.x*.09f,p.y*.09f,p.z*.09f+3);if(cl<-.12f+rnf(&R)*.25f)continue;float z=.035f+.05f*rnf(&R),g[4]={5,0,0,0};p=mad(p,m,.05f+.5f*rnf(&R)*rnf(&R));boxM(&W,p,V(z,0,0),V(0,z,0),V(0,0,z),V(.35f,.95f,1.0f),V(1.2f,3.8f,4.4f),g,2);}
  light(V(LKX-14,LKY+17,LKZ+6),V(.36f,.86f,1),330,13);light(V(LKX+18,LKY+17,LKZ-6),V(.36f,.86f,1),330,13);
  // ---- 糸の広間：壁から壁へ張った糸の幕と、まゆ
  stones(s9-10,s11,50,&R);hangs(s9,s11,20,1.2f,&R);v3 wc=V(1.25f,1.22f,1.12f);float kw[4]={-1,.3f,0,0};
  for(int i=0,n=0;i<700&&n<150;i++){v3 o=V(-80+rnr(&R,-14,14),gy(-80,418)+rnr(&R,5,30),418+rnr(&R,-15,15)),p,m,q,b;float a=rnf(&R)*6.28f;v3 d=nrm(V(cosf(a),rnr(&R,-.5f,.9f),sinf(a))),e=nrm(V(cosf(a+PI+rnr(&R,-.9f,.9f)),rnr(&R,-.4f,.9f),sinf(a+PI+rnr(&R,-.9f,.9f))));if(!hitW(o,d,70,&p,&m)||!hitW(o,e,70,&q,&b))continue;v3 md=mix3(p,q,.5f);if(md.y-gy(md.x,md.z)<6)continue;strand(&W,p,q,.05f+.13f*rnf(&R)*rnf(&R),.04f+.05f*rnf(&R),wc,kw,12,5);n++;}
  for(int i=0;i<26;i++){float a=rnf(&R)*6.28f,r=8+20*rnf(&R),x=-80+cosf(a)*r,z=418+sinf(a)*r;v3 p,m;if(!upAt(x,z,&p,&m))continue;float g=p.y-gy(x,z),hh=clampf(rnr(&R,5.2f,14),4.6f,g-3);v3 e=V(x,gy(x,z)+hh,z);strand(&W,p,e,.10f,0,wc,kw,6,5);int v0=W.nv;egg(&W,V(x,e.y-1.2f,z),V(0,-1,0),.95f+.3f*rnf(&R),V(1,.98f,.9f),0,&R);for(int j=v0;j<W.nv;j++){W.v[j].k[0]=-1;W.v[j].k[1]=.35f;W.v[j].c=mul(wc,.8f+.3f*rnf(&R));W.v[j].e=E0;}for(int j=W.ni-1;j>=0&&W.i[j]>=v0;j--)if(j%3==0)W.m[j/3]=0;}
  light(V(-80,gy(-80,418)+24,418),V(.78f,.88f,.80f),900,12);for(float s=s8-10;s<s9;s+=20)light(off(s,0,5.5f),V(.55f,.90f,.74f),16,2);for(float s=s2-16;s<s2+20;s+=18)light(off(s,0,6),V(.50f,.72f,1),18,2);for(int i=0;i<9;i++){float a=i*.7f+rnf(&R),r=24+7*rnf(&R),x=-80+cosf(a)*r,z=418+sinf(a)*r;if(field(V(x,gy(x,z)+1,z))>.6f)eggs(x,z,4,2.4f,.8f,i%2?40:26,&R);}
  // ---- 卵の回廊：柱と柱の間に、両側の卵。奥に門
  for(float s=s12+4;s<PL-7;s+=7.6f)for(int e=-1;e<2;e+=2){v3 p,m;if(!wallAt(s+3.8f*0,e>0?PI:0,1.2f,&p,&m))continue;p=mad(p,V(m.x,0,m.z),1.9f);eggs(p.x,p.z,5,1.8f,1.0f,52,&R);v3 h,q;for(int j=0;j<3;j++){float a=(e>0?PI-1:1)*(.24f+.17f*j);if(wallAt(s+rnr(&R,-1.6f,1.6f),a<0?PI+a:a,2.2f,&h,&q)){float v=.8f+.4f*rnf(&R),r=.62f+.35f*rnf(&R);egg(&W,mad(h,q,r*.5f),q,r,V(1.25f*v,.42f*v,.08f*v),.34f,&R);}}}
  for(int i=0;i<90;i++){float s=rnr(&R,s11,PL-4),a=rnr(&R,.22f,.78f)*PI;v3 p,m,q,b;if(!wallAt(s,a,2.5f,&p,&m)||!wallAt(s+rnr(&R,-7,7),PI-a+rnr(&R,-.4f,.4f),2.5f,&q,&b))continue;v3 md=mix3(p,q,.5f);if(md.y-gy(md.x,md.z)<6.5f)continue;strand(&W,p,q,.10f+.2f*rnf(&R),.05f,V(1,.66f,.52f),KB,9,6);}
  for(float s=s11;s<PL;s+=30)light(off(s,0,11),V(1,.46f,.28f),70,6);light(off(PL-9,0,8),V(1,.30f,.12f),420,5);}
static float lv14(float x,float z,float*fx,float*fz){*fx=.12f;*fz=.05f;return lakeQ(x,z)<1.3f?LKY:-999;}
static void wat14(void){water(LKX-66,LKZ-62,LKX+66,LKZ+62,2.2f,lv14);fall(-37.5f,-1,84,-1.5f,5.5f,1.25f,5);fall(33,-14,86,-1.5f,3.2f,-.95f,4);}
static void init14(void){WAT=wat14;stage(P14,sizeof P14/sizeof*P14,S14,sizeof S14/sizeof*S14);AIR=air14;FLO=flo14;MAT=mat14;DEC=deco14;BB[0]=66;BB[1]=62;BB[2]=-14;BB[3]=136;}
