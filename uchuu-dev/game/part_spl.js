// ================= 敵に当たったときのしぶき =================
// 虫：体液の筋が飛び出し、伸びてちぎれ、しずくになって落ちる。まわりに短い霧、殻のかけら。ロボットとドローン：細い火花、黒い煙、塗装のかけら。
// 1 回の当たりを、板 76 枚の形 1 つで描く。粒ごとの動きは計算式（頂点）が決めるので、CPU は、場所・向き・色を 1 回渡すだけ。描画は全部で 1 回
// 明るさは、まわりの景色と同じ太陽・空・ヘッドランプの光で決める（自分では光らない。火花だけは光る）。見た目だけで、当たりと威力は変えない
const SBQ=[48,12,16],SBN=MOB?80:110,STN=MOB?56:110,SB={m:null,a:null,b:null,e:null,n:0,T:0,up:0,w:3,s:77,vt:-1,vx:0,vy:0,vz:0,vv:1};
const sbR=()=>(SB.s=SB.s*16807%2147483647)/2147483647; // 見た目だけの乱数
// f：体液の色、c：殻の色（光が当たる前の、もとの色）
const SBC={ant:{f:[.225,.122,.018],c:[.105,.030,.018]},acid:{f:[.135,.135,.017],c:[.17,.16,.10]},spider:{f:[.030,.082,.105],c:[.22,.15,.09]},wasp:{f:[.165,.158,.022],c:[.24,.16,.03]},beetle:{f:[.112,.082,.019],c:[.035,.045,.05]},queen:{f:[.175,.046,.007],c:[.12,.04,.02]},mech:{f:[1,.55,.2],c:[.13,.14,.15]}};
// たおした瞬間のしぶき（明るめ）と、地面に残るしみ（しみは暗く写るので、もっと明るい色から始める）
const SBK={},SBG={};for(const k in SBC){const q=k==='spider'?1.7:1.12;SBK[k]={f:SBC[k].f.map(v=>v*q),c:SBC[k].c};SBG[k]={f:SBC[k].f.map(v=>v*q*1.7),c:SBC[k].c};}
// 粒ごと（aR：乱数 4 つ、aK：種類 0 筋としずく・1 霧・2 かけら と、使う順番）
// 当たりごと（iP：場所と大きさ m、iD：飛び出す向きと時刻、iC：体液の色と乱数、iE：地面の高さ・日なたか・粒の割合・消えるまでの秒、iS：殻の色と種類）
// 種類：0 体液、1 機械（火花、黒い煙、塗装のかけら）、2 飛んでいく脚から落ちる糸（iD は速さ m/s）、3 かたい殻ではね返った（火花と殻のかけら）、4 たおした瞬間（太い筋としずくが、上と横へ飛び出し、弧をえがいて地面へ落ちる）
const SB_VS=`attribute vec4 aR,iP,iD,iC,iE,iS;attribute vec2 aK;uniform float uT,uM;uniform vec4 uLp,uLd;uniform vec3 uLc;varying vec4 vP,vQ;varying vec3 vC,vS,vU,vH;
#include <fog_pars_vertex>
${FAR_LIT}
void main(){vec4 mvPosition=vec4(0.,0.,1.,1.);vP=vQ=vec4(0.);vC=vH=vec3(0.);vS=mat3(viewMatrix)*fSun;vU=viewMatrix[1].xyz;
 float t=uT-iD.w,life=iE.w,fy=iE.x,kn=iS.w;bool leg=kn>1.5&&kn<2.5,kill=kn>3.5,spark=kn>.5&&!leg&&!kill;
 // 遠くでは、粒を減らして 1 つずつを太くする（細かい粒が重なって、ざらざらに見えないように）
 float px=uM/projectionMatrix[1][1],fa=smoothstep(.018,.055,-px*(viewMatrix*vec4(iP.xyz,1.)).z/max(iP.w,.1));
 if(t>0.&&t<life&&aK.y<iE.z*(1.-.55*fa)&&!(leg&&aK.x>.5)&&!(kn>2.5&&!kill&&aK.x>.5&&aK.x<1.5)){
  vec4 r=fract(aR+iC.w*vec4(.731,.419,.573,.287));vec2 q=position.xy;float S=iP.w,Z=min(S,.7+.3*S)*mix(.55,1.,smoothstep(2.,9.,-(viewMatrix*vec4(iP.xyz,1.)).z)),Y=min(S,.55+.45*S),al=1.,w,W;
  // 飛び出す向き：円すいの中。ところどころに固まらせる
  float ph=r.x*6.2832,th=aK.x<.5?mix(.05,1.25,pow(r.y,.75)):aK.x<1.5?r.y*.9:mix(.2,1.5,r.y);ph+=.55*sin(ph*2.+iC.w*19.)+.3*sin(ph*3.+iC.w*41.);
  vec3 A=normalize(iD.xyz),X=normalize(abs(A.y)<.9?vec3(-A.z,0.,A.x):vec3(0.,A.z,-A.y)),d=A*cos(th)+(X*cos(ph)+cross(A,X)*sin(ph))*sin(th),p,b,G=vec3(0.,4.9,0.);
  // ヘッドランプの光が、ここに届く量
  vec3 hd=iP.xyz-uLp.xyz;float hl=length(hd);if(uLd.w>0.)vH=uLc*smoothstep(uLd.w-.10,uLd.w+.06,dot(hd/max(hl,.01),uLd.xyz))*clamp(1.-hl/uLp.w,0.,1.)*(kill?.42:1.); // 夜に、大きなしぶきが花火のように光らないように
  if(aK.x<.5){ // 筋：頭 p と、しっぽ b
   float lf=life*(.45+.55*fract(r.x*7.7+r.y)),brk=smoothstep(.04+.02*S,.08+.03*S+.18*fract(r.y*3.1+.2),t);bool on=t<lf;
   if(spark){float v=S*mix(6.,20.,r.z),s=max(0.,t-.022);p=d*(v*(1.-exp(-2.2*t))/2.2+S*.04)-G*1.2*t*t;b=d*(v*(1.-exp(-2.2*s))/2.2+S*.04)-G*1.2*s*s;w=S*mix(.003,.007,r.w);al=1.-t/lf;al*=.45+.75*r.x;}
   else if(leg){float t0=aK.y*.62,a=t-t0,s=max(0.,a-.03);on=a>0.&&a<.45;vec3 v=iD.xyz*.62+(r.xyz-.5)*2.6,o=iD.xyz*t0-G*t0*t0;v.y-=9.8*t0*.62;p=o+v*a-G*a*a;b=o+v*s*.8-G*s*s;w=Z*mix(.02,.07,r.w*r.w)*(1.-smoothstep(.3,.45,a));brk=smoothstep(.03,.16,a);}
   else if(kill){float k=mix(2.,.6,r.w),v=Y*mix(3.5,12.5,r.z)*(1.-.3*r.y),s=max(0.,t-mix(.05,.15,fract(r.w*5.3)));p=d*(v*(1.-exp(-k*t))/k+Y*.05)-G*2.*t*t;b=d*(v*(1.-exp(-k*s))/k+Y*.05)-G*2.*s*s;w=Z*mix(.032,.135,r.w*r.w*(1.-.45*r.z))*(1.+.7*smoothstep(11.,24.,-(viewMatrix*vec4(iP.xyz,1.)).z))*(1.-smoothstep(.8,1.,t/lf));}
   else{float k=mix(2.6,8.,r.w),e=Y*mix(3.2,12.5,r.z*r.z)*(1.-.4*r.y)*(1.-exp(-k*t))/k;p=d*(e+Y*.04)-G*t*t;b=d*(e*mix(.42,.86,fract(r.w*5.3))+Y*.03)-G*t*t;w=Z*mix(.018,.092,r.w*r.w*(1.-.55*r.z))*(1.-smoothstep(.72,1.,t/lf));}
   if(on){p+=iP.xyz;b+=iP.xyz;if(p.y<fy+.01){p.y=fy+.01;al*=.35;}b.y=max(b.y,fy+.01);
    vec3 h=(viewMatrix*vec4(p,1.)).xyz,o=(viewMatrix*vec4(b,1.)).xyz;
    if(h.z<-.35&&o.z<-.35){W=max(w,-px*h.z*(spark?.72:1.+.7*fa));al*=mix(1.,w/W,.5)*smoothstep(.5,1.7,-h.z);vec2 f=h.xy-o.xy;float L=length(f);f=L>1e-4?f/L:vec2(0.,1.);
     vec3 c=q.x>0.?h:o;c.xy+=f*(q.x*W)+vec2(-f.y,f.x)*(q.y*W);mvPosition.xyz=c;
     vP=vec4(q.x>0.?L/W+1.:-1.,q.y,L/W,iE.y);vQ=vec4(spark?3.:-clamp(floor(L/W/3.2),1.,6.),brk,al,floor((r.x+r.w)*400.)+(kill?1000.:0.));vC=iC.rgb*(.8+.4*r.z);}}
  }else if(aK.x<1.5&&spark&&aK.y<.09){ // 機械：当たった瞬間の小さな火
   vec3 c=(viewMatrix*vec4(iP.xyz+A*.05*S,1.)).xyz;w=max(S*.13,-px*1.6*c.z)*(.55+t*14.);if(t<.055&&c.z<-.35){c.xy+=mat2(cos(ph),sin(ph),-sin(ph),cos(ph))*q*w;c.z+=.15*S;mvPosition.xyz=c;vP=vec4(q,0.,0.);vQ=vec4(4.,0.,1.-t/.07,0.);}
  }else if(aK.x<1.5){ // 霧と、細かいしずくの集まり（機械では黒い煙）
   float u=t/(life*(spark?1.:.42+.35*r.w)),sk=spark?0.:step(.55,fract(r.y*7.3));
   if(u<1.){p=iP.xyz+d*Y*mix(2.,8.5,r.z)*(1.-exp(-9.*t))/9.;p.y+=(spark?1.5:-1.1)*t*t;w=S*mix(.10,.19,r.w)*(.25+(3.-.8*sk)*sqrt(u));vec3 c=(viewMatrix*vec4(p,1.)).xyz;
    if(c.z<-.35){c.xy+=mat2(cos(ph),sin(ph),-sin(ph),cos(ph))*q*w;mvPosition.xyz=c;vP=vec4(q,sk,iE.y);vC=spark?vec3(.055):iC.rgb+.02;
     vQ=vec4(1.,u,(sk>.5?.9:spark?.34:(kill?.34:.09+.07*fa)*smoothstep(.01,.07,t))*(1.-u)*(1.-u*(1.-sk))*smoothstep(.8,2.6,-c.z),r.x*9.);}}
  }else{ // 殻や塗装のかけら：回りながら飛び、地面に落ちたら寝る
   p=iP.xyz+d*Y*mix(2.5,8.5,r.z)*(1.-exp(-.9*t))/.9+vec3(0.,Y*1.6*t,0.)-G*t*t;float fl=step(p.y,fy+.03),z=-(viewMatrix*vec4(p,1.)).z;p.y=max(p.y,fy+.03);
   vec3 a=normalize(r.xyz-.499);b=normalize(cross(a,vec3(.31,.9,.2)));float an=r.w*6.28+t*mix(6.,26.,r.x)*(1.-fl);X=b*cos(an)+cross(a,b)*sin(an);a=mix(a,vec3(a.x,.05,a.z),fl);
   if(z>.35){w=Z*mix(.025,.080,r.y*r.w);W=max(w,px*.8*z);al=mix(1.,w/W,.8)*(1.-smoothstep(.8,1.,t/life))*smoothstep(.5,1.5,z);
    mvPosition=viewMatrix*vec4(p+(X*q.x+a*q.y*.62)*W,1.);vec3 n=normalize(cross(X,a));vP=vec4(q,r.xy);vQ=vec4(2.,0.,al,0.);
    vC=mix(iS.rgb,iC.rgb,spark?0.:step(.7,r.z)*.3)*(mix(F_GD,F_SK,n.y*.5+.5)+F_SC*iE.y*abs(dot(n,fSun))+vH*.7);}
  }
 }
 gl_Position=mvPosition.z<0.?projectionMatrix*mvPosition:vec4(2.,2.,2.,1.);
#include <fog_vertex>
}`,SB_FS=`${FAR_LIT}varying vec4 vP,vQ;varying vec3 vC,vS,vU,vH;
#include <fog_pars_fragment>
vec3 sm(vec3 a,vec3 b){float h=clamp(.5+1.25*(b.x-a.x),0.,1.);return vec3(mix(b.x,a.x,h)-.4*h*(1.-h),mix(b.yz,a.yz,h));} // 2 つの形をなめらかにつなぐ（x：ふちからの距離、yz：その向き）
void main(){float al=vQ.z,ad=1.;vec3 c;
 if(vQ.x<.5){ // 頭のしずく、うしろへ細くなる糸、糸がちぎれてできる粒を、なめらかにつなぐ
  float x=vP.x,y=vP.y,R=vP.z,b=vQ.y,n=floor(.5-vQ.x),w=floor(vQ.w+.5),g=max(R,.01)/n,i=clamp(floor(x/g),0.,n-1.),h=fract(sin((i+1.3)*12.9+w*.37)*43758.5),k=fract(h*57.3);
  vec2 v=vec2(x-R,y),m=vec2((x-(i+.3+.4*k)*g)/(1.+.5*k),y),f=normalize(vec2(dFdx(x),dFdy(x))+1e-7);float l=length(v),j=length(m);
  float kl=step(999.,w),o=w*2.4,u=.45+.4*fract(w*.13);v+=kl*.20*sin(v.yx*vec2(3.3,2.7)+vec2(w,w*1.7));l=length(v);vec2 v2=v-vec2(cos(o),sin(o))*(.95-u);float l2=length(v2);
  vec3 D=sm(sm(vec3(l-u,v/max(l,1e-3)),vec3(l2-u*.72,v2/max(l2,1e-3))),sm(vec3(j-(.12+.62*h*h)*smoothstep(0.,.6,b),m/max(j,1e-3)),vec3(max(abs(y)-(.20+.30*clamp(x/max(R,.1),0.,1.))*(1.-1.6*b),max(-x,x-R)),0.,sign(y))));float d=D.x,a=max(length(vec2(dFdx(y),dFdy(y))),.02);
  al*=clamp(.5-d/a,0.,1.);if(al<.01)discard;
  // 丸みを、ふちからの距離で決める。小さくて画素に足りない粒は、平らに近づける。体液は半分すけているので、光の来る側の反対のふちが明るく、まん中は濃い
  float e=clamp(-d/.75,0.,1.),z=sqrt(e*(2.-e)),sf=clamp(.9/a-.4,0.,1.);vec2 q=f*D.y+vec2(-f.y,f.x)*D.z;vec3 N=normalize(vec3(q*(1.-e)*sf,max(z,1.-sf))),su=F_SC*vP.w;
  float th=mix(.55,z,sf),nl=dot(N,vS),tr=clamp(.5-.5*dot(N.xy,vS.xy)/max(length(vS.xy),.2),0.,1.);vec3 bd=vC*mix(vec3(1.25),vec3(.6)+vC,th);
  c=bd*(mix(F_GD,F_SK,dot(N,vU)*.5+.5)+su*(clamp(nl*.6+.3,0.,1.)*.75+mix(.35,(.95-.5*kl)*tr*tr*tr,sf)*(1.-.4*th))+vH*(.16+.34*N.z));
  c=mix(c,F_SK*.8,(.02+.26*pow(1.-N.z,4.))*sf)+(su*pow(max(dot(N,normalize(vS+vec3(0.,0.,1.))),0.),60.)*.45+vH*pow(N.z,30.)*.035)*sf;al*=mix(.97,.80,(1.-th)*sf);
 }else if(vQ.x<1.5){float r=dot(vP.xy,vP.xy);if(r>1.)discard;
  if(vP.z>.5){vec2 p=vP.xy*5.2+vQ.w*7.,f=floor(p);vec3 h=fract(sin(vec3(dot(f,vec2(12.98,78.23)),dot(f,vec2(39.35,11.13)),dot(f,vec2(73.16,52.24))))*43758.5);vec2 g=p-f-.25-.5*h.xy;float w=(.025+.15*h.z*h.z*h.z)*(1.-.5*vQ.y),d=length(g)-w,a=max(fwidth(p.x)+fwidth(p.y),.02)*.7;al*=clamp(.5-d/a,0.,1.)*step(r*1.1,h.y*.9+.1);}
  else{float n=sin(vP.x*4.3+vQ.w)*sin(vP.y*5.1-vQ.w*1.7)+.55*sin(vP.x*9.1-vQ.w*2.3)*sin(vP.y*8.3+vQ.w);al*=(1.-r)*(1.-r)*clamp(.62+.55*n-vQ.y*.35,0.,1.);}
  if(al<.004)discard;c=vC*(mix(F_GD,F_SK,.7)+F_SC*vP.w*.5+vH*.35);
 }else if(vQ.x<2.5){vec2 p=vP.xy;float d=max(max(p.x*.8+p.y*(.35+vP.z*.5),-p.x*(.5+.5*vP.w)+p.y*.75),-p.y*.95-p.x*.25)-.62;al*=clamp(.5-d/max(fwidth(d),.02),0.,1.);if(al<.02)discard;c=vC;
 }else if(vQ.x>3.5){vec2 q=abs(vP.xy);float r=dot(q,q);al*=max(0.,1.-r)*(.35*exp(-r*7.)+exp(-q.x*q.y*60.-r*2.6)*.75);if(al<.01)discard;c=vec3(1.,.66,.30)*2.3;ad=.35;
 }else{float x=clamp(vP.x/max(vP.z,.01),0.,1.),u=al;al*=(1.-vP.y*vP.y)*mix(.06,1.,x*x);c=mix(vec3(1.,.17,.02),vec3(1.,.62,.26),clamp(u*1.1+x*.5-.55,0.,1.))*2.1;ad=.35;}
 gl_FragColor=vec4(c,1.);
#include <fog_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*al,al*ad);
}`;
// ---- 地面と壁に残るしみ。絵は液の厚み（fp/x/stain.webp、asset/fx/stain.py）。厚いほど濃く、ぬれている間は空と太陽が少し映り、乾くとつやが消えて、うすい所からなくなる
// iA：まん中と 1 辺 m、iB：絵の右の向きと時刻、iN：面の向きと絵の番号（0〜3 散ったしみ、4・5 水たまり、6・7 壁）、iC：色と日なたか、iL：消えるまでの秒・広がる秒・手前へ寄せる m（でこぼこの地面で、うまらないように）・しみこむ割合（土と草 1、岩 .5、道 0）
const ST_VS=`attribute vec4 iA,iB,iN,iC,iL;uniform float uT;uniform vec4 uLp,uLd;uniform vec3 uLc;varying vec4 vK;varying vec3 vT;varying vec2 vL;varying vec3 vC,vW,vU,vN,vH;
#include <fog_pars_vertex>
${FAR_LIT}
void main(){float t=uT-iB.w,a=t/iL.x;vec4 mvPosition=vec4(0.,0.,1.,1.);vK=vec4(0.);vT=vec3(0.);vL=vec2(0.);vC=iC.rgb;vU=iB.xyz;vN=iN.xyz;vW=vH=vec3(0.);
 if(t>0.&&a<1.){vec2 q=position.xy;vW=iA.xyz+(vU*q.x+cross(vN,vU)*q.y)*iA.w*.5;mvPosition=viewMatrix*vec4(vW,1.);mvPosition.xyz*=1.-iL.z/max(length(mvPosition.xyz),1.);float g=clamp(t/iL.y,0.,1.),k=iN.w;vK=vec4(a,1.-(1.-g)*(1.-g),iC.w*(1.-smoothstep(70.,95.,-mvPosition.z)),k);
  vL=q;vT=vec3(vec2(mod(k,4.)+q.x*.5+.5,floor(k/4.+.01)+.5-q.y*.5)*vec2(.25,.5),iL.w);
  vec3 hd=iA.xyz-uLp.xyz;float hl=length(hd);if(uLd.w>0.)vH=uLc*smoothstep(uLd.w-.10,uLd.w+.06,dot(hd/max(hl,.01),uLd.xyz))*clamp(1.-hl/uLp.w,0.,1.);if(-mvPosition.z>95.)mvPosition.z=1.;}
 gl_Position=mvPosition.z<0.?projectionMatrix*mvPosition:vec4(2.,2.,2.,1.);
#include <fog_vertex>
}`,ST_FS=`${FAR_LIT}uniform sampler2D uS;uniform vec4 uLp;varying vec4 vK;varying vec3 vT;varying vec2 vL;varying vec3 vC,vW,vU,vN,vH;
float h2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float vn(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
#include <fog_pars_fragment>
void main(){vec2 e=vec2(1.5/1024.,0.);float h=texture2D(uS,vT.xy).r,x=texture2D(uS,vT.xy+e.xy).r-h,y=texture2D(uS,vT.xy+e.yx).r-h,so=vT.z,w1=vK.w>5.5?.5:vn(vW.xz*6.),w2=vK.w>5.5?.5:vn(vW.xz*23.);
 // 水たまりは、厚い所から広がる。壁の筋は、上から下へのびる。終わりは、うすい所から乾いて消える
 float dry=smoothstep(.35,.85,vK.x),lo=smoothstep(.82,1.,vK.x)*.95;if(vK.w>5.5)h*=smoothstep(0.,.10,vL.y*.5+.5-(1.-vK.y)*.72);else if(vK.w>3.5)lo=max(lo,(1.-vK.y)*.9);
 h=(h-lo)/(1.-lo);h*=1.+(w1*.6+w2*.4-.5)*mix(.5,1.6,so);float a=smoothstep(.03,mix(.12,.5,so),h)*(.38+.50*smoothstep(.1,.7,h))*(1.-.25*dry)*mix(1.,.35+.9*w2,so);if(a<.012)discard;
 vec3 N=normalize(vN-(vU*x-cross(vN,vU)*y)*3.2*(1.-dry*.7)),V=normalize(cameraPosition-vW),R=reflect(-V,N),L=normalize(uLp.xyz-vW);float wet=(1.-.92*dry)*smoothstep(.05,.3,h)*(1.-.92*so),nv=clamp(dot(N,V),0.,1.);
 vec3 c=vC*mix(1.05,.55,smoothstep(.1,.8,h))*mix(1.,.62,dry)*mix(1.,.62,so)*(mix(F_GD,F_SK,N.y*.5+.5)+F_SC*vK.z*max(dot(N,fSun),0.)+vH*max(dot(N,L),0.));
 vec3 g=(mix(fHor*.9,F_SK,clamp(R.y*1.4,0.,1.))*mix(.45,1.,vK.z)*(.02+.26*pow(1.-nv,4.))+F_SC*vK.z*pow(max(dot(N,normalize(V+fSun)),0.),180.)*.6)*wet;
 gl_FragColor=vec4(c+g/max(a,.2),1.);
#include <fog_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*a,a);
}`;
function sbInit(){const n=SBQ[0]+SBQ[1]+SBQ[2],P=[],K=[],R=[],I=[],g=new THREE.InstancedBufferGeometry(),F=(k,a,s)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));let j=0;
  SBQ.forEach((m,k)=>{for(let i=0;i<m;i++,j++){const r=[sbR(),(i+sbR())/m,sbR(),sbR()],o=(i*7%m+.5)/m;for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(x,y,0);K.push(k,o);R.push(...r);}I.push(j*4,j*4+1,j*4+2,j*4,j*4+2,j*4+3);}});
  F('position',P,3);F('aK',K,2);F('aR',R,4);g.setIndex(I);const b=SB.b=new THREE.InstancedInterleavedBuffer(SB.a=new Float32Array(SBN*20),20,1);b.setUsage(THREE.DynamicDrawUsage);
  ['iP','iD','iC','iE','iS'].forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(b,4,i*4)));g.instanceCount=0;g.userData.keep=true;SB.e=new Float32Array(SBN);
  const m=SB.m=new THREE.Mesh(g,farMat(SB_VS,SB_FS,{u:{uT:{value:0},uM:{value:.0056},uLp:{value:new THREE.Vector4(0,0,0,1)},uLd:{value:new THREE.Vector4()},uLc:{value:new V3()}},p:{transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}}));
  m.frustumCulled=false;m.visible=false;m.renderOrder=5;m.matrixAutoUpdate=false;m.name='splash';scene.add(m);
  const q=new THREE.InstancedBufferGeometry(),c=SB.sb=new THREE.InstancedInterleavedBuffer(SB.sa=new Float32Array(STN*20),20,1),x=SB.tx=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat);c.setUsage(THREE.DynamicDrawUsage);q.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));q.setIndex([0,1,2,0,2,3]);
  ['iA','iB','iN','iC','iL'].forEach((k,i)=>q.setAttribute(k,new THREE.InterleavedBufferAttribute(c,4,i*4)));q.instanceCount=0;q.userData.keep=true;SB.se=new Float32Array(STN);x.needsUpdate=true;
  const U=m.material.uniforms,w=SB.sm=new THREE.Mesh(q,farMat(ST_VS,ST_FS,{u:{uT:U.uT,uLp:U.uLp,uLd:U.uLd,uLc:U.uLc,uS:{value:x}},p:{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}}));
  w.frustumCulled=false;w.visible=false;w.renderOrder=2;w.matrixAutoUpdate=false;w.name='stain';scene.add(w);
  fetch('fp/x/stain.webp').then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(i=>{const t=new THREE.Texture(i);t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;txFree(t,1);w.material.uniforms.uS.value=t;x.dispose();}).catch(()=>{});}
// しぶきを 1 つ出す。(ax,ay,az)：飛び出す向き、S：大きさ m、c：色（SBC の 1 つ）、am：粒の割合、life：秒、k：種類、dl：出るまでの秒
function sbAdd(x,y,z,ax,ay,az,S,c,am,life,k,dl){if(!SB.m)return;const e=SB.e,T=SB.T,q=k===2;let i=0,w=1e9;for(let j=0;j<SBN;j++){if(e[j]<=T){i=j;break;}if(e[j]<w){w=e[j];i=j;}}
  const l=q?1:Math.hypot(ax,ay,az)||1,a=SB.a,o=i*20;a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=S;a[o+4]=ax/l;a[o+5]=ay/l;a[o+6]=az/l;a[o+7]=T+(dl||0);a[o+8]=c.f[0];a[o+9]=c.f[1];a[o+10]=c.f[2];a[o+11]=sbR();
  a[o+12]=floorAt(x,z);a[o+13]=sbSun(x,y,z);a[o+14]=am;a[o+15]=life;a[o+16]=c.c[0];a[o+17]=c.c[1];a[o+18]=c.c[2];a[o+19]=k||0;e[i]=T+(dl||0)+life;SB.up=1;}
// しみを 1 つ付ける。(ux,uy,uz)：絵の右の向き、n：面の向き、z：1 辺 m、k：絵の番号、dl：付くまでの秒、gr：広がる秒、life：残る秒
function stAdd(x,y,z,ux,uy,uz,n,w,k,c,dl,gr,life,pull){if(!SB.sm)return;const e=SB.se,T=SB.T;let i=0,q=1e9;for(let j=0;j<STN;j++){if(e[j]<=T){i=j;break;}if(e[j]<q){q=e[j];i=j;}}
  const a=SB.sa,o=i*20;a[o]=x+n.x*.06;a[o+1]=y+n.y*.06;a[o+2]=z+n.z*.06;a[o+3]=w;a[o+4]=ux;a[o+5]=uy;a[o+6]=uz;a[o+7]=T+dl;a[o+8]=n.x;a[o+9]=n.y;a[o+10]=n.z;a[o+11]=k;const g=(c.f[0]+c.f[1]+c.f[2])*.03;a[o+12]=c.f[0]*.36+g;a[o+13]=c.f[1]*.34+g;a[o+14]=c.f[2]*.3+g;a[o+15]=sbSun(x+n.x,y+n.y*.5+.1,z+n.z);a[o+16]=life;a[o+17]=Math.max(gr,.01);a[o+18]=pull||0;a[o+19]=pull?CAVE?.5:1:0;e[i]=T+dl+life;SB.sup=1;}
// 地面のしみ。坂では、面の向きを合わせる
const _stn=new V3(),_stu=new V3();
function stFloor(x,z,dx,dz,w,k,c,dl,gr,life){if(seaAt(x))return;const y=floorAt(x,z),n=_stn.set(0,1,0);let pu=0;if((CAVE||TERR.on)&&y<=groundY(x,z)+.01){w=Math.min(w,5);pu=.45;const h=w*.3;n.set(groundY(x-h,z)-groundY(x+h,z),2*h,groundY(x,z-h)-groundY(x,z+h)).normalize();if(n.y<.6)return;}
  const l=Math.hypot(dx,dz);if(l>.01)_stu.set(dx/l,0,dz/l);else{const a=sbR()*6.283;_stu.set(Math.cos(a),0,Math.sin(a));}_stu.addScaledVector(n,-_stu.dot(n)).normalize();stAdd(x,y,z,_stu.x,_stu.y,_stu.z,n,w,k,c,dl,gr,life,pu);}
// 日なたか（建物のかげなら 0）。続けて同じ所に当たるので、近くの答えは使い回す
const _sbo=new V3(),_sbd=new V3();
function sbSun(x,y,z){if(CAVE){const L=SB.lm;return L?Math.pow(clamp(1-Math.hypot(x-L.position.x,y-L.position.y,z-L.position.z)/30.5,0,1),1.7):0;}if(SB.T-SB.vt<.4&&Math.abs(x-SB.vx)+Math.abs(y-SB.vy)+Math.abs(z-SB.vz)<2.5)return SB.vv;
  _sbo.set(x,y,z);_sbd.copy(SUN_OFF).normalize();let v=1;for(const b of buildings)if(b.state===0&&rayBox(_sbo,_sbd,b)>0){v=0;break;}SB.vt=SB.T;SB.vx=x;SB.vy=y;SB.vz=z;return SB.vv=v;}
// 地下では、空と太陽のかわりに、まわりの弱い光と、いちばん明るい作業灯の光を使う（part_far.js の光は、外でしか更新されない）
function sbCave(){const U=FU,h=hemi.intensity,a=hemi.color,b=hemi.groundColor;let L=null;for(const f of UG.F)if(f.L.intensity>(L?L.intensity:.02))L=f.L;SB.lm=L;U.fSky.value.set(a.r*h,a.g*h,a.b*h).multiplyScalar(1.7);U.fGnd.value.set(b.r*h,b.g*h,b.b*h).multiplyScalar(1.7);U.fHor.value.copy(U.fSky.value);
  if(L){U.fSunC.value.set(L.color.r,L.color.g,L.color.b).multiplyScalar(L.intensity);U.fSun.value.copy(L.position).sub(camera.position).normalize();}else U.fSunC.value.set(0,0,0);}
function sbClear(){if(SB.e){SB.e.fill(0);SB.se.fill(0);SB.sm.visible=false;}SB.T=0;SB.vt=-1;SB.w=3;if(SB.m)SB.m.visible=false;}
// 毎コマ：時計を進め、残っている分だけ描く
function sbDraw(dt){if(!SB.m)sbInit();const m=SB.m,U=m.material.uniforms,T=SB.T+=dt;let n=0;for(let i=0;i<SBN;i++)if(SB.e[i]>T)n=i+1;
  let q=0;for(let i=0;i<STN;i++)if(SB.se[i]>T)q=i+1;if(SB.w>0||VR.warm>0){if(SB.w>0)SB.w--;if(!n){n=1;SB.a.fill(0,0,20);SB.up=1;}if(!q){q=1;SB.sa.fill(0,0,20);SB.sup=1;}}SB.sm.visible=q>0;SB.sm.geometry.instanceCount=q;if(SB.sup){SB.sup=0;SB.sb.needsUpdate=true;} // はじめに 1 回、見えない形で描いて、計算式を先に作る
  m.visible=n>0;if(!n&&!q)return;if(CAVE)sbCave();m.geometry.instanceCount=n;U.uT.value=T;U.uM.value=VR.on?.0018:.0056;
  if(headlamp.intensity>0){const l=headlamp,d=U.uLd.value;U.uLp.value.set(l.position.x,l.position.y,l.position.z,l.distance||60);_sbd.copy(l.target.position).sub(l.position).normalize();d.set(_sbd.x,_sbd.y,_sbd.z,Math.cos(l.angle));U.uLc.value.set(l.color.r,l.color.g,l.color.b).multiplyScalar(l.intensity);}else U.uLd.value.w=0;
  if(SB.up){SB.up=0;SB.b.needsUpdate=true;}}
// 近くに、もうしみがあるか（同じ所に重ねすぎない）
function stFull(x,y,z,d,m){let k=0;const a=SB.sa,T=SB.T;for(let j=0;j<STN;j++)if(SB.se[j]>T){const o=j*20;if(Math.abs(a[o]-x)<d&&Math.abs(a[o+2]-z)<d&&Math.abs(a[o+1]-y)<d&&++k>=m)return true;}return false;}
// 当たった所の下の地面に、落ちたしずく
function stDrop(p,dx,dz,w,c,q){const l=.3+1.6*sbR(),x=p.x+dx*l,z=p.z+dz*l,y=floorAt(x,z);if(y>p.y+.5||stFull(x,y,z,w*.4,2))return;const s=sbR()<.45;stFloor(x,z,s?dx:0,s?dz:0,w,s?2+(sbR()*2|0):sbR()*2|0,c,Math.min(1.2,Math.sqrt(Math.max(0,p.y-y)/4.9)),.05,q+8*sbR());}
// 弾が抜けた先の壁や地面に、飛び散ったしみ。壁では下へたれる
const _stw=new V3(),_stp=new V3();
function stWall(e,p,dir,w,c){if(!SB.sm)return;const d=_stw.copy(dir);d.y-=.35;d.normalize();const h=rayWorld(p,d,.2,9,new Set([e]));if(h.kind!=='bld'&&h.kind!=='ground')return;const q=_stp.copy(p).addScaledVector(d,h.t),dl=h.t/16;
  if(h.kind==='ground'||!hitNormal(h,q,_dn)||_dn.y>.5){if(!stFull(q.x,q.y,q.z,w*.4,2))stFloor(q.x,q.z,d.x,d.z,w,2+(sbR()*2|0),c,dl,.05,28+8*sbR());return;}
  const b=h.obj,X=Math.abs(_dn.x)>.5,a0=X?b.minZ:b.minX,a1=X?b.maxZ:b.maxX;if(_dn.y<-.5||stFull(q.x,q.y,q.z,w*.4,2))return;w=Math.min(w,a1-a0);if(w<.8)return;const k=X?'z':'x';q[k]=clamp(q[k],a0+w/2,a1-w/2);q.y=Math.min(q.y,b.top-.25*w)-.26*w;
  stAdd(q.x,q.y,q.z,_dn.z,0,-_dn.x,_dn,w,6+(sbR()*2|0),c,dl,2.5+2*sbR(),30+8*sbR());}
// たおれた虫の下に、ゆっくり広がる水たまり（止まってから 1 回だけ。updateEnemies から）
function stRest(e){const v=e.body.velocity;if(e.dT0-e.deathT<4&&v.x*v.x+v.y*v.y+v.z*v.z>2)return;e.stn=1;if(e.def.mech||!SB.sm)return;const x=e.cp.x,z=e.cp.z;if(e.cp.y-floorAt(x,z)>3*e.s)return;stFloor(x+(sbR()-.5)*e.s,z+(sbR()-.5)*e.s,0,0,Math.min(12,(2.2+.8*sbR())*e.s),4+(sbR()*2|0),SBK[e.type]||SBK.ant,0,5+3*sbR(),38+10*sbR());}
// 敵に当たったとき。n：量（散弾の 1 粒 5、小銃 14、車両の機銃 24、狙撃銃 30、脚がとれたとき 10、たおしたとき 40、女王 90）。近くでは画面をふさがないように小さく、遠くでは当たったのが分かるように少し大きくする
const _sbn=new V3();
function bleed(e,p,dir,n,big){if(!big&&e.type==='robot'&&MCH.ok){mchHit(e,p,dir,n);return;}const M=e.def&&e.def.mech,c=SBC[M?'mech':e.type]||SBC.ant,s=e.s||1.6,d=Math.hypot(p.x-P.pos.x,p.z-P.pos.z),S=Math.min(5,.38*Math.sqrt(n)*(big?1.1:1)*(.7+.3*s)*clamp(d/7,.45,1)*(1+clamp((d-18)/60,0,.6))),am=d>70?.5:1;
  if(big&&!M){const q=Math.hypot(dir.x,dir.z)||1,X=dir.x/q,Z=dir.z/q,Q=e.type==='queen',K=Math.min(Q?12:7,.42*Math.sqrt(n)*(.65+.42*s)*clamp(d/8,.5,1)*(1+clamp((d-18)/50,0,.8)));
    // たおした瞬間：弾が入った側、左右、上、抜けた側から、上と外へ。撃った人から見て、体の手前とまわりに広がる
    const L=Math.min(enemySpheres(e,sphBuf),enSph(e).length);let f=-1.2*s,g=1.2*s,fx=p.x+X*f,fy=p.y+.6*s,fz=p.z+Z*f,gx=p.x+X*g,gy=fy,gz=p.z+Z*g;f=1e9;g=-1e9;
    for(let i=0;i<L;i++){const o=sphBuf[i].c,r=sphBuf[i].r,u=(o.x-p.x)*X+(o.z-p.z)*Z;if(u-r<f){f=u-r;fx=o.x-X*r*.9;fy=o.y+r*.2;fz=o.z-Z*r*.9;}if(u+r>g){g=u+r;gx=o.x+X*r*.9;gy=o.y+r*.2;gz=o.z+Z*r*.9;}}
    for(let k=0;k<5;k++){const a=k===0,b=k===3,v=k===1?-1:k===2?1:(sbR()-.5)*.6,up=k===4?2.6:.8+.5*sbR(),R=(k===4?0:.8)*s;
      sbAdd(a?fx:b?gx:p.x-Z*v*R,a?fy:b?gy:p.y+(.6+.4*sbR()+(k===4?.5:0))*s,a?fz:b?gz:p.z+X*v*R,-Z*v+X*(a?-.45:b?.8:-.15),up,X*v+Z*(a?-.45:b?.8:-.15),K*(.75+.3*sbR()),SBK[e.type]||SBK.ant,am,(Q?1.5:.95)+.35*sbR(),4);}
    if(Q)for(let k=0;k<6;k++){const a=sbR()*6.283,l=(k%3-1)*2.1*s,u=Math.sin(e.yaw)*l,v=Math.cos(e.yaw)*l;sbAdd(p.x+u+Math.cos(a)*s,p.y+(.4+.7*sbR())*s,p.z+v+Math.sin(a)*s,Math.cos(a),.9,Math.sin(a),K*(.6+.35*sbR()),SBK.queen,am,1.6,4,.3+k*.26);} // 女王は、倒れるあいだ、何度も噴き出す

    if(d<90){const a0=sbR()*6.283;const n=MOB?3:4;for(let i=0;i<n;i++){const a=a0+i*6.283/n+(sbR()-.5)*.9,X=Math.sin(a),Z=Math.cos(a),l=(1.2+1.7*sbR())*s,x=p.x+X*l,z=p.z+Z*l,y=floorAt(x,z),w=Math.min(9,(1.9+1.5*sbR())*s);if(y<p.y+.5&&atRough(x,z)<y+.15&&!stFull(x,y,z,w*.4,2))stFloor(x,z,X,Z,w,2+(sbR()*2|0),SBG[e.type]||SBG.ant,.45+.3*sbR(),.05,30+8*sbR());}} // まわりの地面に、外へのびるしみ
    return;}
  _sbn.set(p.x-e.pos.x,p.y-e.pos.y-1.1*s,p.z-e.pos.z).normalize();sbAdd(p.x,p.y,p.z,-dir.x*.55+_sbn.x*.6,-dir.y*.55+_sbn.y*.6+.35,-dir.z*.55+_sbn.z*.6,S,c,M?am*.6:am,M?.32:.42+.12*sbR(),M?1:0);
  if(!M&&d<80){if(sbR()<(n>=10?.2:.06))stDrop(p,_sbn.x-dir.x*.5,_sbn.z-dir.z*.5,Math.min(4,(1.1+.8*sbR())*(.6+.3*s)),c,22);if(n>4&&sbR()<(n>=10?.3:.12))stWall(e,p,dir,Math.min(4.5,(1.6+1.2*sbR())*(.6+.3*s)*(n>20?1.4:1)),c);}}
// 倒れた体が地面に落ちた瞬間：下から横へ少しはねる
function sbLand(e,p,g){const s=e.s,d=Math.hypot(p.x-P.pos.x,p.z-P.pos.z),a=sbR()*6.283;sbAdd(p.x+Math.cos(a)*s*.6,g+.25*s,p.z+Math.sin(a)*s*.6,Math.cos(a)*.5,.8,Math.sin(a)*.5,Math.min(4,(.55+.5*s)*(1+clamp((d-18)/50,0,.8))),SBK[e.type]||SBK.ant,.7,.7,4);}
// 貫いて、うしろ側へ抜けたしぶき
function sbExit(e,p,dir,n){if(e.def.mech)return;const s=e.s,c=_sbn.set(e.pos.x-p.x,e.pos.y+1.1*s-p.y,e.pos.z-p.z),b=c.dot(dir),R=1.05*s,h=R*R-(c.lengthSq()-b*b);if(h<=0)return;const t=b+Math.sqrt(h);if(t<.5)return;
  sbAdd(p.x+dir.x*t,p.y+dir.y*t,p.z+dir.z*t,dir.x,dir.y+.2,dir.z,Math.min(5,.38*Math.sqrt(n)*(.7+.3*s)),SBC[e.type]||SBC.ant,1,.5,0);}
// かたい殻ではね返ったとき
function sbRic(e,p,dir,S){_sbn.set(p.x-e.pos.x,p.y-e.pos.y-1.1*e.s,p.z-e.pos.z).normalize();sbAdd(p.x,p.y,p.z,-dir.x*.4+_sbn.x*.7,-dir.y*.4+_sbn.y*.7+.2,-dir.z*.4+_sbn.z*.7,S,SBC[e.type]||SBC.beetle,.4,.34,3);}
// 爆発で傷ついたとき（たおれなかった敵）：爆発にいちばん近い所から。1 コマに 5 体まで
const _sbp=new V3(),_sbq=new V3();
function sbBlast(e,p,f){if(SB.bt!==SB.T){SB.bt=SB.T;SB.bn=0;}if(++SB.bn>5)return;const n=enemySpheres(e,sphBuf);let w=1e9,k=-1;for(let i=0;i<n;i++){const d=p.distanceTo(sphBuf[i].c)-sphBuf[i].r;if(d<w){w=d;k=i;}}if(k<0)return;
  const c=sphBuf[k];_sbq.copy(c.c).sub(p);if(_sbq.lengthSq()<1e-3)_sbq.set(0,-1,0);_sbq.normalize();bleed(e,_sbp.copy(c.c).addScaledVector(_sbq,-c.r),_sbq,12+14*f,false);}
