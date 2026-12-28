// ---- 窓：板 1 枚のまま、画素ごとに視線をたどって、壁の厚み・窓枠・カーテン・奥の部屋を描く。両目で少しずつ違って見えるので、本当に奥行きがある
const WN={u:{wRm:{value:null},wSh:{value:null}}};
function wnTex(u,k){const t=new THREE.Texture();t.encoding=THREE.LinearEncoding;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.flipY=false;WN.u[k].value=t;const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');x.fillStyle=k==='wSh'?'rgba(0,0,0,0)':'#777';x.fillRect(0,0,4,4);t.image=c;t.needsUpdate=true;
  fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(i=>{t.dispose();t.image=i;t.needsUpdate=true;WN[k]=true;}).catch(()=>{});}
function wnLoad(){if(WN.u.wRm.value)return;wnTex('fp/x/rooms.jpg','wRm');wnTex('fp/x/shops.webp','wSh');}
// 壁の平均の色（窓の内側の、壁の厚みの面に使う）
function wnWall(m){if(!m)return [.4,.39,.37];if(m.userData.wAv)return m.userData.wAv;let r=[1,1,1];const im=m.map&&m.map.image;if(im&&im.width){const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,8,8);const d=x.getImageData(0,0,8,8).data;r=[0,0,0];for(let i=0;i<256;i+=4)for(let k=0;k<3;k++)r[k]+=_l1(d[i+k]/255)/64;}
  const k=_wc.copy(m.color||_wc.set(1,1,1)).convertSRGBToLinear();return m.userData.wAv=[r[0]*k.r,r[1]*k.g,r[2]*k.b];}
function wnAttr(g,E){const A=g.attributes,P=A.position.array,U=A.uv.array,N=A.normal.array,C=A.color.array,I=g.index.array,S=new Int16Array(P.length/3*4);
  for(const p of E)for(const [o,n,wm,sm,op] of p.wn){const w=wnWall(wm),sh=sm?shopMats.indexOf(sm)+(op?32:0):-1,a=Math.max(p.v0,o)-p.v0+p.base,b=Math.min(p.v0+p.vn,o+n)-p.v0+p.base;for(let v=a;v<b;v++){for(let k=0;k<3;k++)C[v*4+k]=Math.min(255,Math.sqrt(vwLin(C[v*4+k]/255)*w[k]*.5)*255+.5);S[v*4+3]=sh;}}
  for(let i=0;i<I.length;i+=3){let w=0,h=0,n=0;for(let k=0;k<3;k++){const a=I[i+k],b=I[i+(k+1)%3],du=U[b*2]-U[a*2],dv=U[b*2+1]-U[a*2+1],x=P[b*3]-P[a*3],y=P[b*3+1]-P[a*3+1],z=P[b*3+2]-P[a*3+2],l=Math.sqrt(x*x+y*y+z*z);n=Math.max(n,U[a*2]);
      if(Math.abs(dv)<1e-4&&Math.abs(du)>1e-4)w=l/Math.abs(du)*((x*N[a*4+2]-z*N[a*4])*du<0?-1:1);else if(Math.abs(du)<1e-4&&Math.abs(dv)>1e-4)h=l/Math.abs(dv);}
    for(let k=0;k<3;k++){const v=I[i+k]*4;S[v]=clamp(Math.round(w*1000),-32000,32000);S[v+1]=clamp(Math.round(h*1000),0,32000);S[v+2]=Math.round(n);}}
  g.deleteAttribute('color');g.setAttribute('vc',new THREE.BufferAttribute(C,4,true));g.setAttribute('gsz',new THREE.BufferAttribute(S,4));}
// 同じ形をたくさん並べる家：窓の大きさと壁の色を、形のほうへ持たせておく
const WNM=new Map();
function wnMats(g,mat){const RG=REALB.mats.glassMat;if(!Array.isArray(mat)||!mat.includes(RG)||!g.attributes.aux||!g.attributes.uv)return mat;const A=g.attributes;
  if(!A.gsz){const nv=A.position.count,P=A.position.array,U=A.uv.array,ud=vwDiv(A.uv),us=A.uv.itemSize,N=A.normal.array,ns=A.normal.itemSize,S=new Int16Array(nv*4),C=new Uint8Array(nv*4).fill(255),w=wnWall(mat[0]),c=w.map(v=>Math.min(255,Math.sqrt(v*.5)*255+.5)),I=g.index&&g.index.array;for(let i=0;i<nv;i++){C[i*4]=c[0];C[i*4+1]=c[1];C[i*4+2]=c[2];S[i*4+3]=-1;}
    for(const q of g.groups){if(mat[q.materialIndex]!==RG)continue;const sh=mat[6]?shopMats.indexOf(mat[6]):-1;for(let i=q.start;i<q.start+q.count;i+=3){let W=0,H=0,n=0;const T=[0,1,2].map(k=>I?I[i+k]:i+k);for(let k=0;k<3;k++){const a=T[k],b=T[(k+1)%3],du=(U[b*us]-U[a*us])/ud,dv=(U[b*us+1]-U[a*us+1])/ud,x=P[b*3]-P[a*3],y=P[b*3+1]-P[a*3+1],z=P[b*3+2]-P[a*3+2],l=Math.sqrt(x*x+y*y+z*z);n=Math.max(n,U[a*us]/ud);
          if(Math.abs(dv)<1e-4&&Math.abs(du)>1e-4)W=l/Math.abs(du)*((x*N[a*ns+2]-z*N[a*ns])*du<0?-1:1);else if(Math.abs(du)<1e-4&&Math.abs(dv)>1e-4)H=l/Math.abs(dv);}for(const v of T){S[v*4]=clamp(Math.round(W*1000),-32000,32000);S[v*4+1]=clamp(Math.round(H*1000),0,32000);S[v*4+2]=Math.round(n);S[v*4+3]=sh;}}}
    g.setAttribute('gsz',new THREE.BufferAttribute(S,4));g.setAttribute('vc',new THREE.BufferAttribute(C,4,true));}
  let m=WNM.get(mat);if(!m)WNM.set(mat,m=mat.map(q=>q===RG?VGM:q));return m;}
VLU.wFar=70;
const VGM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,envMapIntensity:1.25});VGM.defines=Object.assign({},VGM.defines,{VRSN:'wNg',VRSX:'wSx'});
VGM.onBeforeCompile=sh=>{if(!renderer.vrLit)return;sh.uniforms.wRm=WN.u.wRm;sh.uniforms.wSh=WN.u.wSh;
  sh.vertexShader='attribute vec4 aux;attribute vec4 gsz;attribute vec4 vc;varying vec4 vAux;varying vec4 vGS;varying vec3 vWN;varying vec3 vVC;varying vec2 vGU;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAux=aux;vAux.xy=(floor(aux.xy*256.)+.5)/256.;vGS=gsz;vGU=uv;vVC=vc.rgb;vWN=normal;\n#ifdef USE_INSTANCING\n vWN=mat3(instanceMatrix)*normal;\n#endif\n#ifdef USE_INSTANCING_COLOR\n vVC*=sqrt(max(instanceColor.rgb,0.));\n#endif\n');
  sh.fragmentShader=`uniform sampler2D wRm,wSh;uniform float vrEm,wFar;varying vec4 vAux;varying vec4 vGS;varying vec3 vWN;varying vec3 vVC;varying vec2 vGU;
float wH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 wNg,wT,wNn,wd,wI=vec3(0.);vec2 wS,wO,wA;float wty,wrd,wM=0.,wSx=1.,wRo=1.,wPx,wGi=0.,wBh,wF=0.;
`+sh.fragmentShader
  .replace('#include <map_fragment>',`
 wNg=normalize(vWN);wT=vec3(wNg.z,0.,-wNg.x)*(vGS.x<0.?-1.:1.);{vec3 V=normalize(vVR-cameraPosition);wd=vec3(dot(V,wT),V.y,max(-dot(V,wNg),.04));}wNn=wNg;
 vec2 wc=floor(abs(vGS.xy)+.5)*.001;float nC=floor(vGS.z+.5);wS=vec2(wc.x*nC,wc.y);vec2 wX=vGU*wc;wA=(floor(vAux.xy*256.)+.5)/256.;wty=vAux.z;wBh=wH(floor(vVC.xy*255.+.5)*.0137+.31);
 vec3 wal=vVC*vVC*2.,al;wPx=max(.0015,length(fwidth(wX))*.75);
 if(vAux.w>.9&&vAux.w<.93){al=vec3(.36,.42,.41);wRo=.12;}
 else{
  bool shp=vAux.w>.93;wrd=shp?.02:wty<.5?.17:wty<1.5?.20:.05;wO=wX+wd.xy*(wrd/wd.z);vec3 sl=vec3(dot(vrSun,wT),vrSun.y,max(dot(vrSun,wNg),.03));
  vec2 ex=max(-wO,wO-wS);
  if(max(ex.x,ex.y)>0.){vec2 dv=vec2(abs(wd.x)<1e-4?1e-4:wd.x,abs(wd.y)<1e-4?1e-4:wd.y),tt=(step(vec2(0.),dv)*wS-wX)/dv;float th=min(tt.x,tt.y),z=th*wd.z;bool ve=tt.y<tt.x;
   wNn=ve?vec3(0.,wd.y>0.?-1.:1.,0.):wT*(wd.x>0.?-1.:1.);al=mix(wal,vec3(dot(wal,vec3(.333)))+.06,.45)*(1.5-.4*z/wrd);vec2 e=wX+wd.xy*th+sl.xy*(z/sl.z);vec2 q=min(e,wS-e);wSx=smoothstep(-.02,.02,min(q.x,q.y))*step(.031,sl.z);wRo=.9;}
  else{
   vec2 q=min(wO,wS-wO),e=wO+sl.xy*(wrd/sl.z),es=min(e,wS-e);wSx=smoothstep(-.015,.015,min(es.x,es.y));
   float fw=wty<.5?.052:wty<1.5?.045:.035,b=min(q.x,q.y),m;
   if(wty<.5){if(nC>1.5||wS.x>1.05)b=min(b,abs(wO.x-wS.x*.5)+.022);}else{m=abs(fract(wO.x/wc.x+.5)-.5)*wc.x;b=min(b,m+.018);}
   float nm=0.;if(shp){float n=max(1.,floor(wS.x/2.1+.5)),w=wS.x/n;m=abs(fract(wO.x/w+.5)-.5)*w;b=min(b,min(m+.022,abs(wO.y-2.25)+.03));}
   wF=clamp((fw-b)/wPx+.5,0.,1.)*min(1.,fw*2.2/wPx);
   vec3 fc=wty>1.5?vec3(.30,.31,.33):shp||wBh<.45?vec3(.44,.45,.46):wBh<.75?vec3(.060,.054,.050):vec3(.70,.70,.68);
   if(wty>1.5){float sp=smoothstep(-wPx,wPx,wO.y-wS.y+.62);al=vec3(.035,.045,.055)*(.8+.5*wBh);wF=max(wF,0.);wM=1.-sp;}else{al=vec3(.004);wM=1.;}
   al=mix(al,fc,wF);wM*=1.-wF;wRo=mix(.07,.38,wF);
   // ガラスは 1 枚ごとに、ごくわずかに傾いている（映り込みが少しずつずれる）
   vec2 pi=floor(vec2(wO.x/(wty<.5?max(.6,wS.x*.5):wc.x),0.))+wA*37.;vec2 tl=vec2(wH(pi+1.7),wH(pi+9.1))-.5;wNn=normalize(wNg+(wT*tl.x+vec3(0.,tl.y,0.))*.028*(1.-wF));
   if(shp&&vGS.w<31.5&&wH(vec2(wS.x*3.1,floor(vGS.w+.5)*1.7+wS.y))<.12){float s=fract(wO.y/.085);al=vec3(.40,.41,.40)*(.72+.28*smoothstep(0.,.35,s)*smoothstep(1.,.8,s));wM=0.;wF=0.;wRo=.45;wNn=wNg;}
   // カーテンとブラインド
   if(!shp){vec2 g=wX+wd.xy*((wrd+.10)/wd.z);float cv=0.,h1,h2,ao=1.;vec3 cc=vec3(.6);float ap=wPx+.002;
    if(wty<.5){float r=wH(wA*7.1+2.3);h1=wH(wA*3.7+.4);h2=wH(wA*5.9+1.1);
     if(r<.36){float a=min(g.x,wS.x-g.x)-wS.x*(.13+.17*h1);cv=clamp(.5-a/ap,0.,1.);cc=h2<.4?vec3(.62,.57,.47):h2<.6?vec3(.34,.42,.50):h2<.8?vec3(.52,.36,.30):vec3(.42,.47,.36);ao=.80+.20*sin(g.x*62.+sin(g.y*2.)*.6);}
     else if(r<.48){cv=.86;cc=vec3(.74,.73,.70);ao=.88+.12*sin(g.x*41.);}
     else if(r<.62){float y=wS.y*(.2+.6*h1);cv=smoothstep(-ap,ap,g.y-y);cc=vec3(.66,.64,.58);float s=fract(g.y/.05);ao=mix(.62+.5*s,.87,clamp(wPx*30.,0.,1.));}}
    else{wGi=floor(g.x/(wc.x*4.));vec2 k=vec2(wGi*.37,wGi*.11)+wA;float r=wH(k*3.3+.7);h1=wH(k*5.1+.2);if(r<.62){float y=wS.y*(.12+.8*h1);cv=smoothstep(-ap,ap,g.y-y);cc=vec3(.62,.63,.62);float s=fract(g.y/.04);ao=mix(.66+.42*s,.87,clamp(wPx*36.,0.,1.));}}
    al+=cc*(ao*.40*cv*wM);wI=cc*(cv*wM);wM*=1.-cv;}
  }}
 diffuseColor.rgb=al;`)
  .replace('#include <color_fragment>','').replace('#include <roughnessmap_fragment>','float roughnessFactor=wRo;').replace('#include <normal_fragment_maps>','normal=(viewMatrix*vec4(wNn,0.)).xyz;')
  .replace('#include <lights_fragment_begin>',`#include <lights_fragment_begin>
#ifdef VRLIT
 float wLv=0.;vec3 wEx=(vrSkyC*.62+vrGndC*.42)*vrO+vrSunC*(vrSh*max(dot(wNg,vrSun),0.)*.22);
 if(wM>.004&&vAux.w<.93){
  vec3 lo,hi;vec2 k=wA;bool of=wty>.5;float w1=wH(wA*2.9+.3);
  if(!of){bool dr=vGS.z>1.5;hi.z=2.7+2.*wH(wA*5.3);lo.x=-.4-.9*w1;hi.x=wS.x+1.3-.9*w1;lo.y=dr?0.:-.9;hi.y=wS.y+(dr?.35:.42);lo.z=-1.;}
  else{float q=wc.x*4.;wGi=floor(wO.x/q);lo.x=wGi*q;hi.x=lo.x+q;k=vec2(wGi*.37,wGi*.11)+wA;hi.z=4.6+3.*wH(k*1.9);lo.y=wty<1.5?-1.:0.;hi.y=wS.y+(wty<1.5?.45:-.64);lo.z=-1.;}
  float r1=wH(k*4.7+.9),r2=wH(k*8.3+.5);vec3 o=vec3(wO,0.),D=mix(vec3(-1.),vec3(1.),step(0.,wd))*max(abs(wd),vec3(1e-4)),tt=(mix(lo,hi,step(0.,wd))-o)/D;float t=min(min(tt.x,tt.y),tt.z);vec3 p=o+D*t,c;
  bool on=vrEm>0.?r1<.42:of&&r1<.6;float lq=of?wH(wA*5.3+.17):r2; // 明かりの色は、事務所は階ごと、住まいは部屋ごとに変える
  vec3 lc=vrEm>0.?(of?(lq<.5?vec3(1.16,1.10,.96):lq<.78?vec3(.90,1.05,1.16):vec3(1.32,1.02,.70)):(lq<.60?vec3(1.55,.98,.50):lq<.85?vec3(1.34,1.16,.88):vec3(.88,1.04,1.18)))*(vrEm*1.2*(.45+.8*wH(k*6.1+.2))):vec3(.15,.15,.145);float lp=0.,nl=.5;vec3 sl=vec3(dot(vrSun,wT),vrSun.y,dot(vrSun,wNg));
  if(vrD>wFar){vec3 r=wEx*(of?.15:.13);if(on)r+=lc*(of?.52:.42);wI*=vrEm>0.&&on?lc*.42:vec3(0.);wI+=r*wM;}else{
  vec3 wl=of?mix(vec3(.60,.60,.57),vec3(.50,.53,.55),r2):mix(vec3(.62,.56,.46),vec3(.58,.58,.56),r2);
  if(t==tt.z){vec2 u=(p.xy-lo.xy)/(hi.xy-lo.xy);float n=of?floor(r2*8.):8.+floor(r2*8.);vec2 a=vec2(mod(n,4.),floor(n*.25));c=textureLod(wRm,(a+vec2(clamp(u.x,.01,.99),clamp(1.-u.y,.02,.98)))*.25,clamp(log2(wPx*(1.+t/vrD)*95.)-.2,0.,6.)).rgb;c*=c;nl=max(sl.z,0.);}
  else if(t==tt.y){if(wd.y>0.){vec2 g=of?vec2(fract(p.x/2.4),fract(p.z/1.9+.2)):vec2(p.x-(lo.x+hi.x)*.5,p.z-hi.z*.5);float f=wPx*1.5;
     if(of){vec2 a=abs(g-.5)*vec2(2.4,1.9);lp=clamp((.60-a.x)/f+.5,0.,1.)*clamp((.15-a.y)/f+.5,0.,1.);vec2 j=abs(fract(p.xz/.6)-.5)*.6;c=vec3(.66)*(1.-.22*clamp((.012-(.3-max(j.x,j.y)))/f+.5,0.,1.)*clamp(1.5-f*60.,0.,1.));}else{lp=clamp((.24-length(g))/f+.5,0.,1.);c=vec3(.68,.67,.64);}nl=0.;}
    else{c=of?vec3(.17,.18,.19)*(.9+.2*wH(floor(p.xz*2.))):mix(vec3(.30,.19,.11),vec3(.36,.28,.19),r1)*(.86+.28*wH(vec2(floor(p.x*9.),floor(p.z*.8+wH(vec2(floor(p.x*9.),3.))))));nl=max(sl.y,0.);}}
  else{c=wl*.9;nl=max(-sl.x*sign(wd.x),0.);}
  float L=1./(1.+.42*p.z+.22*p.z*p.z),cr=min(min(p.y-lo.y,hi.y-p.y),min(min(p.x-lo.x,hi.x-p.x),hi.z-p.z+.3));c*=.72+.28*smoothstep(0.,.5,cr);
  wI*=vrEm>0.&&on?lc*.42:vec3(0.);
  vec3 r=c*(wEx*(L+.05));if(on)r+=c*lc*.75+lc*(lp*(vrEm>0.?2.4:3.6));else r+=vec3(.05)*lp*wEx;
  if(sl.z>.03&&vrSh>0.&&nl>0.){vec2 e=p.xy+sl.xy*((p.z+wrd)/sl.z),q=min(e,wS-e);r+=c*vrSunC*(vrSh*nl*.62*smoothstep(-.02,.03,min(q.x,q.y)));}
  float fr=1.-vrNV;fr*=fr*fr*fr*fr;wI+=r*(wM*(1.-fr)*.86);}}
 else wI*=0.;
 if(vAux.w>.93&&wM>.004){float kd=mod(max(floor(vGS.w+.5),0.),32.);bool dk=kd==2.||kd==3.||kd==7.;vec3 lo=vec3(-.15,-.3,-1.),hi=vec3(wS.x+.15,3.1,5.),o=vec3(wO,0.),D=mix(vec3(-1.),vec3(1.),step(0.,wd))*max(abs(wd),vec3(1e-4)),tt=(mix(lo,hi,step(0.,wd))-o)/D;float t=min(min(tt.x,tt.y),tt.z);vec3 p=o+D*t,c;float g=vrEm>0.?0.:1.;
  #define WST(X,Y,Z,C) textureLod(wSh,vec2((C+clamp((X),.012,.988))*.3330078,(kd+clamp(1.-(Y),.015,.985))*.125),clamp(log2(wPx*(1.+(Z)/vrD)*85.)-.3,0.,5.))
  vec2 us=1./vec2(wS.x+.3,3.4);float lp=0.;
  if(t==tt.z){c=WST((p.x+.15)*us.x,(p.y+.3)*us.y,t,0.).rgb;c*=c;}
  else if(t==tt.y){if(wd.y>0.){c=dk?vec3(.10,.065,.04):vec3(.42);float f=wPx*2.;if(dk){vec2 q=vec2(fract(p.x/1.6)-.5,fract(p.z/1.5)-.5)*1.55;lp=clamp((.09-length(q))/f+.5,0.,1.);}else{vec2 q=vec2(abs(fract(p.x/2.)-.5)*2.,abs(fract(p.z/1.6+.1)-.5)*1.6);lp=clamp((.86-q.x)/f+.5,0.,1.)*clamp((.10-q.y)/f+.5,0.,1.);}}
   else{vec2 q=abs(fract(p.xz/.5)-.5);c=(dk?kd==7.?vec3(.13,.075,.04):vec3(.07,.06,.055):kd==6.?vec3(.26,.20,.14):vec3(.40,.40,.385))*(.88+.12*wH(floor(p.xz/.5)))*(1.-.25*smoothstep(.485,.5,max(q.x,q.y)))*(.55+.45*smoothstep(.0,.7,abs(p.z-2.6)))*(.6+.4*smoothstep(0.,.8,5.-p.z));}}
  else{c=WST(.06+p.z*.09,(p.y+.3)*us.y,t,0.).rgb;c*=c*.8;}
  c*=vec3(.62)+wEx*(.10*g);
  float z=2.55/D.z;vec3 q=o+D*z;if(z<t){vec4 m=WST((q.x+.15)*us.x,(q.y+.3)*us.y,z,1.);m.a=clamp((m.a-.5)*1.6+.5,0.,1.);c=mix(c,m.rgb*m.rgb*(vec3(.66)+wEx*(.26*g)),m.a);}
  z=.5/D.z;q=o+D*z;if(z<t){vec4 m=WST((q.x+.15)*us.x,(q.y+.3)*us.y,z,2.);m.a=clamp((m.a-.5)*1.6+.5,0.,1.);c=mix(c,m.rgb*m.rgb*(vec3(.50)+wEx*(.70*g)+vrSunC*(vrSh*max(dot(wNg,vrSun),0.)*.35)),m.a);lp*=1.-m.a;}
  c=(c*1.9+vec3(1.,.96,.88)*lp*1.5)*(vrEm>0.?vrEm*2.6*vec3(1.08,1.,.88):vec3(1.));
  float fr=1.-vrNV;fr*=fr*fr*fr*fr;wI+=c*(wM*(1.-fr)*.86);}
 reflectedLight.directDiffuse+=wI;
#endif
`);};
VGM.customProgramCacheKey=()=>renderer.vrLit?'vgm1':'vgm0';
// 街路樹の根元：石の枠と土（まとめた形に入れるので、描く回数は増えない）
let PIT=null;
function vwPits(cellOf,put){if(!PIT){const B=(w,h,d,x,y,z)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);return g;},s=.62,t=.11,h=.115,e=[B(s*2,h,t,0,h/2,s-t/2),B(s*2,h,t,0,h/2,-s+t/2),B(t,h,s*2-t*2,s-t/2,h/2,0),B(t,h,s*2-t*2,-s+t/2,h/2,0)],m=new THREE.MeshStandardMaterial({roughness:.95});
    const so=new THREE.PlaneGeometry(s*2-t,s*2-t,4,4);so.rotateX(-Math.PI/2);const P=so.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),r=Math.hypot(x,z);P.setY(i,.075+.055*Math.max(0,1-r*1.6));}so.computeVertexNormals();
    const K=(w,c)=>({k:'W',minor:false,m,L:0,ro:242,me:0,w,col:c,rep:null,two:false});PIT={e,so,ke:K(1,[.34,.33,.31]),ks:K(3,[.115,.078,.050])};}
  for(const n in BK)for(const it of BK[n].items){if(!it.st||!it.alive)continue;const mw=new M4().makeTranslation(it.x,it.gy||0,it.z),c=cellOf(it.x,it.z,64,'N');for(const g of PIT.e)put(c,{g,s:0,n:g.index.count,mw,K:PIT.ke,rec:[]});put(c,{g:PIT.so,s:0,n:PIT.so.index.count,mw,K:PIT.ks,rec:[]});}}
