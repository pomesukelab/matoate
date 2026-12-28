// ================= 敵に当たったときのしぶき =================
// 虫：体液の筋が飛び出し、伸びてちぎれ、しずくになって落ちる。まわりに短い霧、殻のかけら。ロボットとドローン：細い火花、黒い煙、塗装のかけら。
// 1 回の当たりを、板 72 枚の形 1 つで描く。粒ごとの動きは計算式（頂点）が決めるので、CPU は、場所・向き・色を 1 回渡すだけ。描画は全部で 1 回
// 明るさは、まわりの景色と同じ太陽・空・ヘッドランプの光で決める（自分では光らない。火花だけは光る）。見た目だけで、当たりと威力は変えない
const SPQ=[44,10,18],SPN=MOB?80:110,SPL={m:null,a:null,b:null,e:null,n:0,T:0,up:0,w:3,s:77,vt:-1,vx:0,vy:0,vz:0,vv:1};
const spR=()=>(SPL.s=SPL.s*16807%2147483647)/2147483647; // 見た目だけの乱数
// f：体液の色、c：殻の色（光が当たる前の、もとの色）
const SPC={ant:{f:[.31,.155,.018],c:[.105,.030,.018]},acid:{f:[.135,.135,.017],c:[.17,.16,.10]},spider:{f:[.030,.082,.105],c:[.22,.15,.09]},wasp:{f:[.165,.158,.022],c:[.24,.16,.03]},beetle:{f:[.112,.082,.019],c:[.035,.045,.05]},queen:{f:[.175,.046,.007],c:[.12,.04,.02]},mech:{f:[1,.55,.2],c:[.13,.14,.15]}};
// 粒ごと（aR：乱数 4 つ、aK：種類 0 筋としずく・1 霧・2 かけら と、使う順番）
// 当たりごと（iP：場所と大きさ m、iD：飛び出す向きと時刻、iC：体液の色と乱数、iE：地面の高さ・日なたか・粒の割合・消えるまでの秒、iS：殻の色と、機械か）
const SPL_VS=`attribute vec4 aR,iP,iD,iC,iE,iS;attribute vec2 aK;uniform float uT,uM;uniform vec4 uLp,uLd;uniform vec3 uLc;varying vec4 vP,vQ;varying vec3 vC,vS,vU,vH;
#include <fog_pars_vertex>
${FAR_LIT}
void main(){float t=uT-iD.w,kn=iS.w;vec4 mvPosition=vec4(0.,0.,1.,1.);vP=vQ=vec4(0.);vC=vH=vec3(0.);vS=mat3(viewMatrix)*fSun;vU=viewMatrix[1].xyz;
 if(t>0.&&t<iE.w&&aK.y<iE.z){
  vec4 r=fract(aR+iC.w*vec4(.731,.419,.573,.287));float S=iP.w,px=uM/projectionMatrix[1][1],ph=r.x*6.2832,al=1.,w,W;ph+=.55*sin(ph*2.+iC.w*19.)+.3*sin(ph*3.+iC.w*41.);vec2 q=position.xy;
  float th=aK.x<.5?mix(.05,1.25,pow(r.y,.75)):aK.x<1.5?r.y*.9:mix(.2,1.5,r.y);
  vec3 A=iD.xyz,X=normalize(abs(A.y)<.9?vec3(-A.z,0.,A.x):vec3(0.,A.z,-A.y)),d=A*cos(th)+(X*cos(ph)+cross(A,X)*sin(ph))*sin(th),p,c;
  // ヘッドランプの光が、ここに届く量
  vec3 hd=iP.xyz-uLp.xyz;float hl=length(hd);if(uLd.w>0.)vH=uLc*smoothstep(uLd.w-.10,uLd.w+.06,dot(hd/max(hl,.01),uLd.xyz))*clamp(1.-hl/uLp.w,0.,1.);
  if(aK.x<.5){ // 体液の筋としずく（機械では火花）
   float lf=iE.w*(.45+.55*fract(r.x*7.7+r.y));if(t<lf){vec3 b;
    if(kn>.5){float v=S*mix(6.,20.,r.z),s=max(0.,t-.022);p=d*(v*(1.-exp(-2.2*t))/2.2+S*.04)-vec3(0.,6.*t*t,0.);b=d*(v*(1.-exp(-2.2*s))/2.2+S*.04)-vec3(0.,6.*s*s,0.);w=S*.012;al=1.-t/lf;}
    else{float k=mix(2.2,8.,r.w),e=S*mix(3.2,12.5,r.z*r.z)*(1.-.4*r.y)*(1.-exp(-k*t))/k;vec3 g=vec3(0.,4.9*t*t,0.);p=d*(e+S*.04)-g;b=d*(e*mix(.35,.8,fract(r.w*5.3))+S*.03)-g;w=S*mix(.020,.090,r.w*r.w*(1.-.5*r.z))*(1.-smoothstep(.72,1.,t/lf));}
    p+=iP.xyz;b+=iP.xyz;float fy=iE.x+.01;if(p.y<fy){p.y=fy;al*=.35;}b.y=max(b.y,fy);
    vec3 h=(viewMatrix*vec4(p,1.)).xyz,o=(viewMatrix*vec4(b,1.)).xyz;
    if(h.z<-.35&&o.z<-.35){W=max(w,-px*h.z);al*=mix(1.,w/W,.8)*smoothstep(.5,1.7,-h.z);vec2 f=h.xy-o.xy;float L=length(f);f=L>1e-4?f/L:vec2(0.,1.);
     c=q.x>0.?h:o;c.xy+=f*(q.x*W)+vec2(-f.y,f.x)*(q.y*W);mvPosition.xyz=c;
     vP=vec4(q.x>0.?L/W+1.:-1.,q.y,L/W,iE.y);vQ=vec4(kn>.5?3.:-clamp(floor(L/W/3.2),1.,6.),smoothstep(.05,.05+.16*fract(r.y*3.1+.2),t),al,floor((r.x+r.w)*400.));vC=iC.rgb*(.8+.4*r.z);}}
  }else if(aK.x<1.5){ // 霧（機械では黒い煙）
   float u=t/(iE.w*(kn>.5?1.:.42+.35*r.w));if(u<1.){p=iP.xyz+d*S*mix(2.,8.5,r.z)*(1.-exp(-9.*t))/9.+vec3(0.,(kn>.5?1.5:-1.1)*t*t,0.);w=S*mix(.10,.19,r.w)*(1.+2.8*sqrt(u));
    c=(viewMatrix*vec4(p,1.)).xyz;if(c.z<-.35){c.xy+=mat2(cos(ph),sin(ph),-sin(ph),cos(ph))*q*w;mvPosition.xyz=c;float sk=kn>.5?0.:step(.5,fract(r.y*7.3));vP=vec4(q,sk,iE.y);vQ=vec4(1.,u,(sk>.5?.9:mix(.09*smoothstep(.01,.07,t),.34,kn))*(1.-u)*(1.-u*(1.-sk))*smoothstep(.8,2.6,-c.z),r.x*9.);vC=kn>.5?vec3(.055):iC.rgb+.02;}}
  }else{ // 殻や塗装のかけら
   p=iP.xyz+d*S*mix(2.5,8.5,r.z)*(1.-exp(-.9*t))/.9+vec3(0.,S*1.6*t-4.9*t*t,0.);float fl=step(p.y,iE.x+.03);p.y=max(p.y,iE.x+.03);
   vec3 a=normalize(r.xyz-.499),b=normalize(cross(a,vec3(.31,.9,.2)));float an=r.w*6.28+t*mix(6.,26.,r.x)*(1.-fl);X=b*cos(an)+cross(a,b)*sin(an);a=mix(a,vec3(a.x,.05,a.z),fl);
   w=S*mix(.022,.068,r.y*r.w);float z=-(viewMatrix*vec4(p,1.)).z;if(z>.35){W=max(w,px*.8*z);al=mix(1.,w/W,.8)*(1.-smoothstep(.8,1.,t/iE.w))*smoothstep(.5,1.5,z);
    mvPosition=viewMatrix*vec4(p+(X*q.x+a*q.y*.62)*W,1.);vec3 n=normalize(cross(X,a));vP=vec4(q,r.xy);vQ=vec4(2.,0.,al,0.);
    vC=mix(iS.rgb,iC.rgb,kn>.5?0.:step(.78,r.z)*.7)*(mix(F_GD,F_SK,n.y*.5+.5)+F_SC*iE.y*abs(dot(n,fSun))+vH*.7);}
  }
 }
 gl_Position=mvPosition.z<0.?projectionMatrix*mvPosition:vec4(2.,2.,2.,1.);
#include <fog_vertex>
}`,SPL_FS=`${FAR_LIT}varying vec4 vP,vQ;varying vec3 vC,vS,vU,vH;
#include <fog_pars_fragment>
vec3 sm(vec3 a,vec3 b){float h=clamp(.5+1.25*(b.x-a.x),0.,1.);return vec3(mix(b.x,a.x,h)-.4*h*(1.-h),mix(b.yz,a.yz,h));} // 2 つの形をなめらかにつなぐ（x：ふちからの距離、yz：その向き）
void main(){float al=vQ.z,ad=1.;vec3 c;
 if(vQ.x<.5){ // 頭のしずく、うしろへ細くなる糸、糸がちぎれてできる粒を、なめらかにつなぐ
  float x=vP.x,y=vP.y,R=vP.z,b=vQ.y,n=floor(.5-vQ.x),w=floor(vQ.w+.5),g=max(R,.01)/n,i=clamp(floor(x/g),0.,n-1.),h=fract(sin((i+1.3)*12.9+w*.37)*43758.5),k=fract(h*57.3);
  vec2 v=vec2(x-R,y),m=vec2((x-(i+.3+.4*k)*g)/(1.+.5*k),y),f=normalize(vec2(dFdx(x),dFdy(x))+1e-7);float l=length(v),j=length(m);
  vec3 D=sm(vec3(l-.6-.32*fract(w*.13),v/max(l,1e-3)),sm(vec3(j-(.12+.62*h*h)*smoothstep(0.,.6,b),m/max(j,1e-3)),vec3(max(abs(y)-(.20+.30*clamp(x/max(R,.1),0.,1.))*(1.-1.6*b),max(-x,x-R)),0.,sign(y))));float d=D.x,a=max(length(vec2(dFdx(y),dFdy(y))),.02);
  al*=clamp(.5-d/a,0.,1.);if(al<.01)discard;
  // 丸みを、ふちからの距離で決める。小さくて画素に足りない粒は、平らに近づける。体液は半分すけているので、光の来る側の反対のふちが明るく、まん中は濃い
  float e=clamp(-d/.75,0.,1.),z=sqrt(e*(2.-e)),sf=clamp(.9/a-.4,0.,1.);vec2 q=f*D.y+vec2(-f.y,f.x)*D.z;vec3 N=normalize(vec3(q*(1.-e)*sf,max(z,1.-sf))),su=F_SC*vP.w;
  float th=mix(.55,z,sf),nl=dot(N,vS),tr=clamp(.5-.5*dot(N.xy,vS.xy)/max(length(vS.xy),.2),0.,1.);vec3 bd=vC*mix(vec3(1.35),vec3(.5)+vC,th);
  c=bd*(mix(F_GD,F_SK,dot(N,vU)*.5+.5)+su*(clamp(nl*.6+.3,0.,1.)*.75+mix(.35,.95*tr*tr*tr,sf)*(1.-.4*th))+vH*(.35+.65*N.z));
  c=mix(c,F_SK*.8,(.02+.26*pow(1.-N.z,4.))*sf)+(su*pow(max(dot(N,normalize(vS+vec3(0.,0.,1.))),0.),60.)*.45+vH*pow(N.z,30.)*.18)*sf;al*=mix(.97,.80,(1.-th)*sf);
 }else if(vQ.x<1.5){float r=dot(vP.xy,vP.xy);if(r>1.)discard;float k=1.;
  if(vP.z>.5){vec2 p=vP.xy*4.2+vQ.w*7.,f=floor(p);vec3 h=fract(sin(vec3(dot(f,vec2(12.98,78.23)),dot(f,vec2(39.35,11.13)),dot(f,vec2(73.16,52.24))))*43758.5);vec2 g=p-f-.25-.5*h.xy;float w=(.05+.17*h.z*h.z)*(1.-.5*vQ.y),d=length(g)-w,a=max(fwidth(p.x)+fwidth(p.y),.02)*.7;al*=clamp(.5-d/a,0.,1.)*step(r,h.z*.6+.4);k=1.;}
  else{float n=sin(vP.x*4.3+vQ.w)*sin(vP.y*5.1-vQ.w*1.7)+.55*sin(vP.x*9.1-vQ.w*2.3)*sin(vP.y*8.3+vQ.w);al*=(1.-r)*(1.-r)*clamp(.62+.55*n-vQ.y*.35,0.,1.);}
  if(al<.004)discard;c=vC*(mix(F_GD,F_SK,.7)+F_SC*vP.w*.5+vH*.7);
 }else if(vQ.x<2.5){vec2 p=vP.xy;float d=max(max(p.x*.8+p.y*(.35+vP.z*.5),-p.x*(.5+.5*vP.w)+p.y*.75),-p.y*.95-p.x*.25)-.62;al*=clamp(.5-d/max(fwidth(d),.02),0.,1.);if(al<.02)discard;c=vC;
 }else{float x=clamp(vP.x/max(vP.z,.01),0.,1.);al*=(1.-vP.y*vP.y)*mix(.15,1.,x*x);c=mix(vec3(1.,.22,.03),vec3(1.,.72,.36),al)*2.6;ad=.25;}
 gl_FragColor=vec4(c,1.);
#include <fog_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*al,al*ad);
}`;
function spInit(){const n=SPQ[0]+SPQ[1]+SPQ[2],P=[],K=[],R=[],I=[],g=new THREE.InstancedBufferGeometry(),F=(k,a,s)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));let j=0;
  SPQ.forEach((m,k)=>{for(let i=0;i<m;i++,j++){const r=[spR(),(i+spR())/m,spR(),spR()],o=(i*7%m+.5)/m;for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(x,y,0);K.push(k,o);R.push(...r);}I.push(j*4,j*4+1,j*4+2,j*4,j*4+2,j*4+3);}});
  F('position',P,3);F('aK',K,2);F('aR',R,4);g.setIndex(I);const b=SPL.b=new THREE.InstancedInterleavedBuffer(SPL.a=new Float32Array(SPN*20),20,1);b.setUsage(THREE.DynamicDrawUsage);
  ['iP','iD','iC','iE','iS'].forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(b,4,i*4)));g.instanceCount=0;g.userData.keep=true;SPL.e=new Float32Array(SPN);
  const m=SPL.m=new THREE.Mesh(g,farMat(SPL_VS,SPL_FS,{u:{uT:{value:0},uM:{value:.005},uLp:{value:new THREE.Vector4(0,0,0,1)},uLd:{value:new THREE.Vector4()},uLc:{value:new V3()}},p:{transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}}));
  m.frustumCulled=false;m.visible=false;m.renderOrder=5;m.matrixAutoUpdate=false;m.name='splash';scene.add(m);}
// しぶきを 1 つ出す。(ax,ay,az)：飛び出す向き、S：大きさ m、c：色（SPC の 1 つ）、am：粒の割合、life：秒、k：1 で機械
function spAdd(x,y,z,ax,ay,az,S,c,am,life,k){if(!SPL.m)return;const e=SPL.e,T=SPL.T;let i=0,w=1e9;for(let j=0;j<SPN;j++){if(e[j]<=T){i=j;break;}if(e[j]<w){w=e[j];i=j;}}
  const l=Math.hypot(ax,ay,az)||1,a=SPL.a,o=i*20;a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=S;a[o+4]=ax/l;a[o+5]=ay/l;a[o+6]=az/l;a[o+7]=T;a[o+8]=c.f[0];a[o+9]=c.f[1];a[o+10]=c.f[2];a[o+11]=spR();
  a[o+12]=floorAt(x,z);a[o+13]=spSun(x,y,z);a[o+14]=am;a[o+15]=life;a[o+16]=c.c[0];a[o+17]=c.c[1];a[o+18]=c.c[2];a[o+19]=k||0;e[i]=T+life;SPL.up=1;}
// 日なたか（建物のかげなら 0）。続けて同じ所に当たるので、近くの答えは使い回す
const _spo=new V3(),_spd=new V3();
function spSun(x,y,z){if(CAVE)return 0;if(SPL.T-SPL.vt<.4&&Math.abs(x-SPL.vx)+Math.abs(y-SPL.vy)+Math.abs(z-SPL.vz)<2.5)return SPL.vv;
  _spo.set(x,y,z);_spd.copy(SUN_OFF).normalize();let v=1;for(const b of buildings)if(b.state===0&&rayBox(_spo,_spd,b)>0){v=0;break;}SPL.vt=SPL.T;SPL.vx=x;SPL.vy=y;SPL.vz=z;return SPL.vv=v;}
function spClear(){if(SPL.e)SPL.e.fill(0);SPL.T=0;SPL.vt=-1;SPL.w=3;if(SPL.m)SPL.m.visible=false;}
// 毎コマ：時計を進め、残っている分だけ描く
function spDraw(dt){if(!SPL.m)spInit();const m=SPL.m,U=m.material.uniforms,T=SPL.T+=dt;let n=0;for(let i=0;i<SPN;i++)if(SPL.e[i]>T)n=i+1;
  if(!n&&(SPL.w>0||VR.warm>0)){if(SPL.w>0)SPL.w--;n=1;SPL.a.fill(0,0,20);SPL.up=1;} // はじめに 1 回、見えない形で描いて、計算式を先に作る
  m.visible=n>0;if(!n)return;m.geometry.instanceCount=n;U.uT.value=T;U.uM.value=VR.on?.0018:.005;
  if(headlamp.intensity>0){const l=headlamp,d=U.uLd.value;U.uLp.value.set(l.position.x,l.position.y,l.position.z,l.distance||60);_spd.copy(l.target.position).sub(l.position).normalize();d.set(_spd.x,_spd.y,_spd.z,Math.cos(l.angle));U.uLc.value.set(l.color.r,l.color.g,l.color.b).multiplyScalar(l.intensity);}else U.uLd.value.w=0;
  if(SPL.up){SPL.up=0;SPL.b.needsUpdate=true;}}
// 敵に当たったとき。n：量（散弾の 1 粒 5、小銃 14、狙撃銃 30、脚がとれたとき 10、たおしたとき 40、女王 90）。近くで撃ったときは、画面をふさがないように小さくする
const _spn=new V3();
function bleed(e,p,dir,n,big){const M=e.def&&e.def.mech,c=SPC[M?'mech':e.type]||SPC.ant,s=e.s||1.6,d=Math.hypot(p.x-P.pos.x,p.z-P.pos.z),S=Math.min(4.5,.3*Math.sqrt(n)*(big?1.3:1)*(.7+.3*s)*clamp(d/7,.45,1)),am=d>70?.5:1;
  if(big&&!M){for(let k=-1;k<2;k+=2){const q=.75*s,x=p.x+dir.x*q*k,y=p.y+(k>0?.35:0)*s,z=p.z+dir.z*q*k;spAdd(x,y,z,dir.x*k,.9,dir.z*k,S,c,am,.75+.1*spR(),0);}return;}
  _spn.set(p.x-e.pos.x,p.y-e.pos.y-1.1*s,p.z-e.pos.z).normalize();spAdd(p.x,p.y,p.z,-dir.x*.55+_spn.x*.6,-dir.y*.55+_spn.y*.6+.35,-dir.z*.55+_spn.z*.6,S,c,am,M?.32:.42+.12*spR(),M?1:0);}
// 貫いて、うしろ側へ抜けたしぶき
function spExit(e,p,dir,n){if(e.def.mech)return;const s=e.s,c=_spn.set(e.pos.x-p.x,e.pos.y+1.1*s-p.y,e.pos.z-p.z),b=c.dot(dir),R=1.05*s,h=R*R-(c.lengthSq()-b*b);if(h<=0)return;const t=b+Math.sqrt(h);if(t<.5)return;
  spAdd(p.x+dir.x*t,p.y+dir.y*t,p.z+dir.z*t,dir.x,dir.y+.2,dir.z,Math.min(4.5,.3*Math.sqrt(n)*(.7+.3*s)),SPC[e.type]||SPC.ant,1,.5,0);}
