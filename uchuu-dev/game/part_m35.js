// ================= 作戦 35「白い線」 =================
// 初夏の夜、街の外の水田。虫が、撃たれてもこちらを見ないで、街を囲む大きな円の溝を掘っている。溝の外側には、掘り上げた土の山が続く。山を爆発でくずすと、土がすべり落ちて、溝が埋まる
// 地形は、この作戦だけの物（m35Y）：半径 3km の円の一部なので、線はほんの少しだけ曲がる。田んぼ、あぜ、農道、用水の土手（始まりの場所）。北が外側、南が街
const M35L=[];/*M35L*/
// 溝：Z まん中の線の z（x=0）、K 曲がり、W 口の半分の幅、B 底の半分の幅、D 深さ、MH 土の山の高さ。埋まり具合の列：X0 始まり、DX 幅、N 数。NS 所の数（1 所は 24m）。PU・PW 田んぼ 1 枚の幅と長さ、U0 あぜの並びのずれ、RD 道になるあぜの番号、HX 半分に切られた家の x
const M35C={Z:-30,K:1/6000,W:4.5,B:2.6,D:2.7,MH:3.3,X0:-144,DX:2,N:144,NS:12,PU:27,PW:54,U0:-8.05,RD:2,HX:-48,TE:400,SP:125,OK:4,CH:4,DG:[.5,.75,1,1.15,1.3],NU:[.7,.85,1,1.12,1.25],BX:[7.5,-76,82]}; // TE 夜明けまでの秒、SP 走る光の速さ、OK 作戦成功の数、CH 持てる爆薬、DG 掘り返す速さ、NU おそって来る虫の数（難しさごと）、BX 爆薬の箱の x（土手の上）
const M35B={up:0,fr:0,F:new Float32Array(144),T:new Float32Array(144),pu:[],cb:[]}; // F：いま見えている埋まり具合、T：その行き先
function m35Is(){const m=MISSIONS[stageIdx];return !!(m&&m.sk===35);}
const m35Z=x=>M35C.Z+x*x*M35C.K,M35R=[Math.cos(.39),Math.sin(.39)];
const m35E=x=>37+7*Math.sin(x/120+.4); // 用水の土手のまん中の z
// ---- 田んぼの外の地面。k が真なら、あぜを入れない（粗い地面の形を作るとき）
function m35T(x,z,k){const C=M35C,e=z-m35E(x),ea=Math.abs(e),u=x*M35R[0]+z*M35R[1],w=-x*M35R[1]+z*M35R[0],du=u-C.U0-C.PU*C.RD,ad=Math.abs(du);let y=-.16;
  if(e>9)y=-.16+.54*tstep_(9,15,e)+(e>20?.5*(NAT.fbm(x/40+3,5,z/40,2)-.5):0);
  else if(!k&&z>-176){let d=Math.abs(u-C.U0-C.PU*Math.round((u-C.U0)/C.PU));let h=d<.38?.32:d<.86?.32-.48*(d-.38)/.48:-.16;if(h>y)y=h;const n=Math.round(w/C.PW);d=Math.abs(w-C.PW*n);if(n&1)h=d<1.75?.44:d<2.5?.44-.60*(d-1.75)/.75:-.16;else h=d<.38?.32:d<.86?.32-.48*(d-.38)/.48:-.16;if(h>y)y=h;}
  if(ea<9.6){const t=ea<3?3.4:ea<9?3.4*(9-ea)/6:0;if(t>y)y=t;}
  if(ad<4.6){const r=Math.max(.50,ea<3?3.4:3.4*(1-tstep_(3,30,ea))),t=ad<2.7?r:r-(r+.16)*(ad-2.7)/1.9;if(t>y)y=t;} // 舗装した道。土手を越える所は、ゆるい坂
  const q=-z-162;if(q>-14){const n=q+22*(NAT.fbm(x/70+1.3,2,z/70,2)-.5)*2;if(n>0)y+=(9*tstep_(0,80,n)*(.55+.9*NAT.fbm(x/60,7,z/60,3))+.5*tstep_(0,6,n))*(1-.8*tstep_(150,195,q));}
  return y;}
// ---- 溝と土の山。v 線から外（北）への m
function m35Fx(x){const C=M35C,F=M35B.F,q=(x-C.X0)/C.DX-.5,i=Math.floor(q),t=q-i,a=i>=0&&i<C.N?F[i]:0,b=i>=-1&&i+1<C.N?F[i+1]:0;return a+(b-a)*t;}
const m35Dp=a=>a<=2.6?-2.7:a<4.5?-2.7*(4.5-a)/1.9:0; // 樹脂の面
const m35Hl=x=>Math.abs(x-M35C.HX)<5.9?0:Math.min(1,(Math.abs(x-M35C.HX)-5.9)/2.2); // 家の残っている所には、土の山がない
function m35P(x,v,f){const a=Math.abs(v);if(a<4.5){const d=m35Dp(a);if(f<.004)return d;const h=(-5.2+Math.sqrt(27.04+53.98*Math.min(1,f)))/1.408,s=-2.7+h+v/4.5*1.35*(1-f)*Math.min(1,f*6)+.09*Math.sin(x*1.9+v*1.3)*Math.sin(v*2.1-x*.7)*Math.min(1,f*4);return s>d?Math.min(s,.16+.05*Math.sin(x*2.3+v)):d;}
  if(v<0)return v>-5.3?.20*Math.min(1,(v+5.3)/.3,(-4.5-v)/.12+.4):0;
  if(v<5.0)return .14;if(v>16.6)return 0;const s=v<9.2?(v-5)/4.2:(16.6-v)/7.4,q=Math.min(1,s);return (q*(.62+.38*q*(2-q)))*(3.0+.42*Math.sin(x*.21+1)+.28*Math.sin(x*.57+2)+.16*Math.sin(x*1.27+v*.6))*(1-.88*f)*m35Hl(x)+.05*Math.sin(x*3.1+v*2.3);}
function m35Y(x,z){const v=m35Z(x)-z;if(v>-5.3&&v<16.6)return m35P(x,v,x>-145&&x<145?m35Fx(x):0);return m35T(x,z);}
// 草の生える所：k が真なら下草（笹、しだ）、偽なら足もとの草。田んぼの中は、あぜの上だけ
function m35Kusa(x,z,k){if(z<-166)return true;const e=z-m35E(x);if(e>14)return true;if(k)return false;if(e>-9.4)return Math.abs(e)>2.2;const v=m35Z(x)-z;return (v<-6||v>17)&&m35T(x,z)>.2;}
const m35G=(x,z)=>{const v=m35Z(x)-z;return v>-3.4&&v<14?-5:m35T(x,z,1);}; // 粗い地面：溝の所は沈めて、細かい形（m35Mizo）にゆずる
// 地面の絵の地図（赤 道、緑 草、青 暗さ、透明度 枯れ具合）。田んぼの所は全部草（水の下で見えない。あぜが同じ材質で草になる）
function m35Splat(D,N,S,k){const C=M35C;for(let j=0;j<N;j++){const z=(j+.5)/k-S;for(let i=0;i<N;i++){const x=(i+.5)/k-S,o=(j*N+i)*4,e=z-m35E(x),n=NAT.n3(x*.13,3,z*.13);if(z<-168)continue;
    D[o]=0;D[o+1]=e>12?110+110*n:225;D[o+2]=0;D[o+3]=70+90*n;
    if(Math.abs(e)<1.9)D[o]=Math.max(D[o],210);if(e<-9){const w=-x*M35R[1]+z*M35R[0],q=Math.round(w/C.PW);if(q&1&&Math.abs(w-C.PW*q)<1.3)D[o]=190;}else if(e>16&&n>.62)D[o]=150;}}}
// ---- 光。線の上を走る光（Q：x の場所と強さを 2 つ、D：向き）と、樹脂の、ずっと続くかすかな光 B。土の山、水、もやが、同じ式を読む
const M35U={uQ:{value:new THREE.Vector4(-900,0,900,0)},uB:{value:.060},uTm:{value:0},uZe:{value:new THREE.Vector3()},uHo:{value:new THREE.Vector3()}};
const M35N=`uniform vec4 uQ;uniform float uB,uTm;uniform vec3 uZe,uHo;
float m35H(float d){return d>0.?exp(-d*.16):exp(d*.022);}
float m35Gb(float x){return uB*(.86+.14*sin(x*.071-uTm*.9)+.08*sin(x*.23+uTm*.5));}
float m35Gp(float x){return uQ.y*m35H(x-uQ.x)+uQ.w*m35H(uQ.z-x);}
float m35Gl(float x){return m35Gb(x)+m35Gp(x)*2.4;}
// 水面の点 p から、映りの向き R に見える、線の上のもや
vec3 m35Rf(vec3 p,vec3 R){float v=${M35C.Z}.+p.x*p.x*${M35C.K.toFixed(8)}-p.z,t=abs(v)/max(R.z*sign(v),1e-3),X=p.x+R.x*t,g=m35Gp(X);return vec3(.50,.84,1.)*(m35Gb(X)*.9+g*1.5)*exp(-max(R.y,0.)*t*(1.1-.75*min(g,1.))-t*.004);}
vec3 m35Sk(vec3 R){return mix(uHo,uZe,1.-exp(-max(R.y,0.)*3.4));}
`;
// 溝の面：白い樹脂（光る）と、土。高さ vK は、樹脂の面から上の土の厚さ
function m35Mat(){return m35Mat.m||(m35Mat.m=(()=>{const im=(u,c)=>{const t=ptImg('fp/nu/'+u,c);t.encoding=THREE.LinearEncoding;return t;},U={tS:{value:im('tuti.webp','#4a3f34')},tN:{value:im('tutin.webp','#8080a0')},tW:{value:im('siro.webp','#808080')},uL:{value:new THREE.Vector2(M35C.Z,M35C.K)}},m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.94,metalness:0,envMapIntensity:.6});m.userData.vrPlain=false;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,M35U);sh.vertexShader='attribute vec2 aK;varying vec2 vK;varying vec3 vWg,vNg;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWg=(modelMatrix*vec4(transformed,1.)).xyz;vK=aK;vNg=normal;');
    sh.fragmentShader='uniform sampler2D tS,tN,tW;uniform vec2 uL;varying vec2 vK;varying vec3 vWg,vNg;vec3 mN=vec3(0.),mE=vec3(0.);float mR=.94;\n'+M35N+sh.fragmentShader.replace('#include <map_fragment>',`
 {float v=uL.x+vWg.x*vWg.x*uL.y-vWg.z;vec2 u=vec2(vWg.x,vK.y)/4.;vec3 an=texture2D(tN,u).rgb,a=texture2D(tS,u).rgb,a2=texture2D(tS,u*.31+.37).rgb;a*=a;a2*=a2;
  float s=smoothstep(.0,.09,vK.x-.045+(an.b-.5)*.10),G=m35Gl(vWg.x);vec3 n=normalize(vNg);
  vec3 so=a*(.55+a2.g*6.2)*(.55+.9*an.b);so*=mix(1.,.62,smoothstep(1.2,.0,vWg.y)*step(4.5,abs(v)));
  vec3 w=texture2D(tW,vec2(vWg.x,vK.y*1.1)/3.).rgb,w2=texture2D(tW,vec2(vWg.x*.23+.4,vK.y*.31)).rgb;float th=w.b*.7+w2.b*.3;vec3 re=mix(vec3(.10,.112,.118),vec3(.26,.285,.29),th);
#ifdef VRLIT
  re*=.62;
#endif

  // 樹脂の光：厚い所ほど強く、土の方へは、底からの明かりとして届く
  vec3 L=vec3(.62,.92,1.);vec2 q=vec2(v,vWg.y+1.5);float d=length(q);mE=L*G*mix((.22+1.25*th*th)*(1.-.35*smoothstep(-.9,.1,vWg.y)),0.,s)+so*L*G*s*(7.5/(1.+d*d*.16))*clamp(.25+.75*dot(n,normalize(vec3(0.,-vWg.y-1.2,v))),0.,1.);
  vec2 t=mix((w.rg-.5)*1.1,(an.rg-.5)*1.5,s);mN=vec3(t.x,0.,0.)+normalize(vec3(0.,-n.z,-n.y)+vec3(0.,0.,1e-4))*t.y*-1.;mR=mix(.34+.3*(1.-th),.95,s);diffuseColor.rgb=mix(re,so,s);}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mR;').replace('#include <normal_fragment_maps>','normal=normalize(normal+(viewMatrix*vec4(mN,0.)).xyz);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=mE;');};
  m.customProgramCacheKey=()=>'m35a';return m;})());}
const M35V=[-7.2,-5.3,-5.0,-4.62,-4.5,-3.87,-3.23,-2.6,-1.3,0,1.3,2.6,3.23,3.87,4.5,5.0,5.9,6.9,8,9.2,10.5,12,13.6,15.2,16.6,18];
const M35X=(()=>{const L=[];for(let x=-648;x<-168;x+=8)L.push(x);for(let i=0;i<=224;i++)L.push(-168+i*1.5);for(let x=176;x<=648;x+=8)L.push(x);return L;})();
// 列 a から b までの形を作り直す
function m35Lay(a,b){const B=M35B,V=M35V,X=M35X,n=V.length,g=B.g.geometry,p=g.attributes.position,N=g.attributes.normal,K=g.attributes.aK;a=Math.max(0,a);b=Math.min(X.length-1,b);if(b<a)return;
  for(let i=a;i<=b;i++){const x=X[i],zl=m35Z(x),f=x>-145&&x<145?m35Fx(x):0,fa=Math.abs(x)<146?m35Fx(x-.4):0,fb=Math.abs(x)<146?m35Fx(x+.4):0;let s=0,y0=0;
    for(let j=0;j<n;j++){const v=V[j],o=i*n+j,e=j===0||j===n-1,y=e?-.42:m35P(x,v,f);p.setXYZ(o,x,y,zl-v);const d=.18,ya=e?y:m35P(x,v-d,f),yb=e?y:m35P(x,v+d,f),xa=e?y:m35P(x-.4,v,fa),xb=e?y:m35P(x+.4,v,fb),nz=(yb-ya)/(2*d),nx=-(xb-xa)/.8,l=Math.hypot(nx,1,nz);N.setXYZ(o,nx/l,1/l,nz/l);
      if(j)s+=Math.hypot(v-V[j-1],y-y0);y0=y;const av=Math.abs(v);K.setXY(o,av<4.5?y-m35Dp(av):v<0?(v>-5.35?0:.4):v<5.05?0:Math.max(.05,y+.1),s);}}
  for(const A of [p,N,K]){A.updateRange.offset=a*n*A.itemSize;A.updateRange.count=(b-a+1)*n*A.itemSize;A.needsUpdate=true;}}
function m35Mizo(){const B=M35B,n=M35V.length,c=M35X.length,g=new THREE.BufferGeometry(),I=[];for(const [k,s] of [['position',3],['normal',3],['aK',2]]){const a=new THREE.BufferAttribute(new Float32Array(n*c*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);}
  for(let i=0;i+1<c;i++)for(let j=0;j+1<n;j++){const o=i*n+j;I.push(o,o+n,o+1,o+1,o+n,o+n+1);}g.setIndex(I);const m=B.g=shade(new THREE.Mesh(g,m35Mat()),false,true);m.frustumCulled=false;m.userData.ko=m.userData.cw=1;m.name='mizo35';worldGroup.add(m);m35Lay(0,c-1);g.boundingSphere=new THREE.Sphere(new V3(),700);}
// ---- 光のもや：線の上の、低い光の帯。どこから見ても、こちらを向く
function m35Moya(){const B=M35B,P=[],S=[],I=[],X=[];for(let x=-648;x<648.1;x+=6)X.push(x);X.forEach((x,i)=>{for(const s of [-1,1]){P.push(x,-.1,m35Z(x));S.push(s);}if(i){const o=i*2;I.push(o-2,o,o-1,o-1,o,o+1);}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('s',new THREE.Float32BufferAttribute(S,1));const a=B.ma=new THREE.BufferAttribute(new Float32Array(S.length).fill(1),1);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('a',a);g.setIndex(I);
  const m=B.mo=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:Object.assign({uk:{value:VR.on?.5:1}},M35U),vertexShader:M35N+'attribute float s,a;varying vec3 q;varying vec2 k;void main(){vec3 d=normalize(cameraPosition-position),t=normalize(vec3(1.,0.,position.x/3000.)),u=normalize(cross(t,d));if(u.y<0.)u=-u;float l=length(cameraPosition-position),w=2.1+l*.004+4.2*m35Gp(position.x);q=position;k=vec2(s,a);gl_Position=projectionMatrix*viewMatrix*vec4(position+u*s*w+vec3(0.,.25,0.),1.);}',
   fragmentShader:M35N+`uniform float uk;varying vec3 q;varying vec2 k;void main(){float e=1.-abs(k.x),l=length(cameraPosition-q);vec3 c=vec3(.50,.84,1.)*k.y*(m35Gb(q.x)*(e*e*.55+pow(e,7.)*.40)+m35Gp(q.x)*(e*e*.42+pow(e,5.)*.9))*smoothstep(2.,16.,l)*exp(-l*.0011)*uk;gl_FragColor=vec4(c,1.);}`}));m.frustumCulled=false;m.renderOrder=3;m.name='moya35';m.raycast=()=>{};m.userData.ko=1;worldGroup.add(m);}
// ---- 作戦の終わり：30m 内側（街の側）に、細い線が、西から東へ引かれていく
function m35Sen2(t){const B=M35B,w=VR.warm>0;if(!B.s2){if(t<=0&&!w)return;const P=[],S=[],I=[];for(let x=-620,i=0;x<=620;x+=10,i++){for(const s of [-1,1]){P.push(x,.52,m35Z(x)+30);S.push(s);}if(i){const o=i*2;I.push(o-2,o,o-1,o-1,o,o+1);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('s',new THREE.Float32BufferAttribute(S,1));g.setIndex(I);
   const m=B.s2=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{X:{value:-900}},vertexShader:'uniform float X;attribute float s;varying vec3 q;varying float k;void main(){vec3 d=normalize(cameraPosition-position),t=normalize(vec3(1.,0.,position.x/3000.)),u=normalize(cross(t,d));if(u.y<0.)u=-u;float l=length(cameraPosition-position),h=exp(-max(X-position.x,0.)*.05);q=position;k=s;gl_Position=projectionMatrix*viewMatrix*vec4(position+u*s*(.30+l*.0032)*(1.+2.2*h),1.);}',
    fragmentShader:`uniform float X;varying vec3 q;varying float k;void main(){float d=X-q.x;if(d<0.)discard;float e=1.-abs(k),h=exp(-d*.05);vec3 c=vec3(.62,.90,1.)*(pow(e,3.)*.55+e*e*.14)*(.55+2.6*h)*exp(-length(cameraPosition-q)*.0012);
#ifdef VRLIT
 c=pow(max(c,0.),vec3(.4545))*.8;
#endif
 gl_FragColor=vec4(c,1.);}`}));m.frustumCulled=false;m.renderOrder=3.1;m.name='sen35';m.raycast=()=>{};scene.add(m);}
  B.s2.visible=t>0||w;const X=-620+Math.max(0,t)*205;B.s2.material.uniforms.X.value=w?900:X;if(t>0&&X<700&&SFX.buf['a_nu_hikaL'])aLoop('m35s','nu_hikaL',.45,1.5,_m31p.set(clamp(X,-600,600),1,m35Z(clamp(X,-600,600))+30),40);}
// ---- あぜと、舗装した道
function m35Aze(){const C=M35C,G={P:[],N:[],I:[]},out=[],E=MAP+56,at=(u,w)=>[u*M35R[0]-w*M35R[1],u*M35R[1]+w*M35R[0]];
  // u（または w）が決まった線に沿って、4m ずつ、断面を並べる
  const line=(ax,c,hw,h)=>{const S=[[-hw-.5,-.2],[-hw,h],[hw,h],[hw+.5,-.2]];let pv=null;for(let t=-460;t<=460;t+=4){const [x,z]=ax?at(c,t):at(t,c),v=m35Z(x)-z,ok=Math.abs(x)<E&&z>-176&&z<m35E(x)-7.5&&(v<-6.2||v>15.5);if(!ok){pv=null;continue;}const o=G.P.length/3;for(const [d,y] of S){const [X,Z]=ax?at(c+d,t):at(t,c+d);G.P.push(X,y+(y>0?.05*Math.sin(t*.9+c)+.03*Math.sin(t*2.3):0),Z);const k=d<-hw?-1:d>hw?1:0;const q=at(ax?k*.6:0,ax?0:k*.6);G.N.push(q[0],.8,q[1]);}
      if(pv!=null)for(let k=0;k<3;k++){const a=pv+k,b=o+k;if(ax)G.I.push(a,b,a+1,a+1,b,b+1);else G.I.push(a,a+1,b,a+1,b+1,b);}pv=o;}};
  for(let i=-18;i<=18;i++)if(i!==C.RD)line(1,C.U0+C.PU*i,.38,.32);for(let i=-9;i<=9;i++)line(0,C.PW*i,i&1?1.75:.38,i&1?.44:.32);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(G.N,3));g.setIndex(G.I);const m=shade(new THREE.Mesh(g,groundMesh.material),false,true);m.frustumCulled=false;m.name='aze35';worldGroup.add(m);}
// ---- 水面。溝と土手の所をあけた、平らな板 2 枚
function m35Mizu(){const P=[],I=[],E=MAP+56,N=60;for(const s of [0,1]){const o=P.length/3;for(let i=0;i<=N;i++){const x=-E+2*E*i/N;P.push(x,0,s?-E:m35Z(x)+5.0);P.push(x,0,s?m35Z(x)-16.3:m35E(x)-7.2);if(i){const a=o+i*2;I.push(a-2,a-1,a,a,a-1,a+1);}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);
  const m=waterMat(0x0d1412);m.transparent=false;m.opacity=1;m.normalMap=null;m.roughness=.06;m.envMapIntensity=1;m.defines=Object.assign({},m.defines,{VRRIV:''});m.side=THREE.DoubleSide;WTU.r=1;const pk=m.customProgramCacheKey;
  m.onBeforeCompile=sh=>{const U=sh.uniforms;U.nTm=NXG.t;U.uWt=WTU.t;U.uWd=WTU.d;U.uWp=WTU.pv;U.uWk=WTU.k;U.uLz={value:new THREE.Vector3(M35C.Z,M35C.K,VR.on?15:MOB?22:30)};Object.assign(U,M35U);seaTex();U.sWv=SEAU.w;sh.vertexShader='varying vec3 vWr;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWr=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader='uniform vec4 nTm;uniform vec3 uLz;varying vec3 vWr;float mCv=0.;\n'+SEAN+M35N+'#ifndef VRLIT\nuniform sampler2D uWt,uWd;uniform mat4 uWp;uniform vec4 uWk;\n#endif\n'+sh.fragmentShader.replace('#include <map_fragment>',`
 // 植えたばかりの稲：上から見れば点の列、低い角度で見れば緑のうすい膜
 {vec2 p=vec2(vWr.x*${M35R[0].toFixed(5)}+vWr.z*${M35R[1].toFixed(5)}-(${M35C.U0}),-vWr.x*${M35R[1].toFixed(5)}+vWr.z*${M35R[0].toFixed(5)}),c=floor(p/vec2(${M35C.PU}.,${M35C.PW}.)),f=p-c*vec2(${M35C.PU}.,${M35C.PW}.);float h=fract(c.x*.618+c.y*.7548+.11),gr=smoothstep(.22,.36,h)*(.6+.55*fract(h*7.3+c.y*.5698)),D=length(cameraPosition-vWr),nv=abs(cameraPosition.y-vWr.y)/max(D,.1);
  vec2 e=min(f,vec2(${M35C.PU}.,${M35C.PW}.)-f);gr*=smoothstep(1.,1.5,min(e.x,e.y));vec2 g=abs(fract(p/vec2(.30,.18))-.5)*vec2(.30,.18),w=fwidth(p)*.7;float dt=(1.-smoothstep(.035-w.x,.045+w.x,g.x))*(1.-smoothstep(.03-w.y,.05+w.y,g.y)),far=smoothstep(.05,.14,max(w.x,w.y)),vd=uLz.x+vWr.x*vWr.x*uLz.y-vWr.z;dt=mix(dt,.16,far)*smoothstep(uLz.z*.62,uLz.z*.95,D)*step(.3,gr);gr*=max(far,smoothstep(-7.,-7.8,vd)+smoothstep(18.,19.,vd));
  mCv=gr*mix(dt*.9,1.-exp(-.030/max(nv,.015)),smoothstep(10.,26.,D));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.135,.040),mCv);}`).replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n#ifndef VRLIT\nradiance+=m35Sk(inverseTransformDirection(reflect(-geometry.viewDir,normal),viewMatrix));\n#endif\n'+NXRV+`
#ifndef VRLIT
radiance=radiance*1.3+m35Rf(vWr,inverseTransformDirection(reflect(-geometry.viewDir,normal),viewMatrix));radiance*=1.-mCv*.80;
#endif`).replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifndef VRLIT\nmaterial.specularColor=vec3(.42);\n#endif').replace('#include <lights_fragment_begin>',`#include <lights_fragment_begin>
#ifdef VRLIT
 {vec3 R=reflect(-vrV,vrN);vrS+=m35Rf(vVR,R)*(.14+.86*pow(1.-vrNV,4.))+m35Sk(R)*1.5*(.24+.76*pow(1.-vrNV,3.));reflectedLight.directSpecular=vrS;reflectedLight.directSpecular*=1.-mCv*.92;}
#endif`).replace('#include <normal_fragment_maps>','{vec3 w=seaW(vWr.xz*1.9,vec2(.16,.10),nTm.x);float D=length(cameraPosition-vWr);normal=normalize((viewMatrix*vec4(-w.x*.13,1.,-w.y*.13,0.)).xyz);roughnessFactor=mix(.06,.15,smoothstep(20.,260.,D));}');};m.customProgramCacheKey=()=>'m35w'+(pk?pk.call(m):'');m.needsUpdate=true;
  const q=M35B.wt=shade(new THREE.Mesh(g,m),false,true);q.frustumCulled=false;q.name='mizu35';q.userData.ko=1;worldGroup.add(q);}
// ---- 稲：カメラのまわりだけ、本物の形で並べる。1.8m のますに、列の札 6 枚と、横の札 5 枚。どの田に植わっているかは、水の面の式と同じ（m35Ta）
const m35Ta=(a,b)=>{const f=v=>v-Math.floor(v),h=f(a*.618+b*.7548+.11),k=clamp((h-.22)/.14,0,1);return k*k*(3-2*k)*(.6+.55*f(h*7.3+b*.5698));};
function m35Ine(){const B=M35B,P=[],N=[],U=[],I=[],q=(x0,z0,x1,z1,r)=>{const o=P.length/3,v0=1-(r+1)/4,v1=1-r/4;P.push(x0,-.015,z0,x1,-.015,z1,x1,.285,z1,x0,.285,z0);for(let i=0;i<4;i++)N.push(0,1,0);U.push(0,v0+.004,1,v0+.004,1,v1-.004,0,v1-.004);I.push(o,o+1,o+2,o,o+2,o+3);};
  for(let i=0;i<6;i++)q(-.75+i*.3,-.9,-.75+i*.3,.9,i&1);for(let i=0;i<5;i++)q(-.9,-.72+i*.36,.9,-.72+i*.36,2+(i&1));
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
  const t=ptImg('fp/nu/ine.webp','#00000000'),m=new THREE.MeshStandardMaterial({map:t,alphaTest:.25,side:THREE.DoubleSide,color:new THREE.Color(1.15,1.75,.95),roughness:.75,metalness:0,envMapIntensity:.5});t.wrapS=THREE.ClampToEdgeWrapping;
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);geometryNormal=normal;');};m.customProgramCacheKey=()=>'ine35';
  const n=B.iN=VR.on?170:MOB?260:520,im=B.in=new THREE.InstancedMesh(g,m,n);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;im.receiveShadow=true;im.castShadow=false;im.count=0;im.userData.vrOwn=true;im.userData.ko=1;im.name='ine35';worldGroup.add(im);B.ix=1e9;}
function m35InePut(){const B=M35B,C=M35C,im=B.in;if(!im)return;const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;_vd.set(0,0,-1).applyQuaternion(camera.quaternion);const yaw=Math.atan2(_vd.x,_vd.z),st=Math.abs(_vd.y)>.7,R=(VR.on?15:MOB?22:30)-Math.max(0,cy-3)*.7;
  if(R<4||cz>m35E(cx)+8){im.count=0;im.visible=false;B.ix=1e9;return;}if(Math.hypot(cx-B.ix,cz-B.iz)<1.2&&Math.abs(wrapPi(yaw-B.iw))<.12&&Math.abs(cy-B.iy)<1)return;B.ix=cx;B.iy=cy;B.iz=cz;B.iw=yaw;
  const [c,s]=M35R,u=cx*c+cz*s-C.U0,w=-cx*s+cz*c,T=1.8,A=im.instanceMatrix.array,fx=Math.sin(yaw),fz=Math.cos(yaw),ha=VR.on?1.1:Math.min(1.5,Math.atan(Math.tan(camera.fov*.00873)*camera.aspect)+.2),cw=st?-2:Math.cos(ha),fl=VTF.n,L=[];
  for(let i=Math.floor((u-R)/T);i<=(u+R)/T;i++){const a=Math.floor((i+.5)*T/C.PU),p=(i+.5)*T-a*C.PU;if(p<1.6||p>C.PU-1.6)continue;for(let j=Math.floor((w-R)/T);j<=(w+R)/T;j++){const b=Math.floor((j+.5)*T/C.PW),q=(j+.5)*T-b*C.PW;if(q<2.6||q>C.PW-2.6||m35Ta(a,b)<.3)continue;
    const U=(i+.5)*T+C.U0,W=(j+.5)*T,x=U*c-W*s,z=U*s+W*c,dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);if(d>R||d>3&&dx*fx+dz*fz<d*cw-1.6)continue;const v=m35Z(x)-z;if(v>-7.4&&v<18.2||z>m35E(x)-10.4||z<-172||Math.abs(u-C.PU*C.RD-(x-cx)*c-(z-cz)*s)<0)continue;L.push([d,x,z,i*7+j*13]);}}
  if(L.length>B.iN)L.sort((a,b)=>a[0]-b[0]);const n=Math.min(L.length,B.iN);for(let k=0;k<n;k++){const [d,x,z,h]=L[k],o=k*16,f=(h&1?-1:1),y=(fl&&vtFlat(x,z)?.25:1)*(d>R-4?Math.max(.05,(R-d)/4):1)*(.9+.2*((h*.37)%1+1)%1);A[o]=c*f;A[o+1]=0;A[o+2]=s*f;A[o+3]=0;A[o+4]=0;A[o+5]=y;A[o+6]=0;A[o+7]=0;A[o+8]=-s*f;A[o+9]=0;A[o+10]=c*f;A[o+11]=0;A[o+12]=x;A[o+13]=0;A[o+14]=z;A[o+15]=1;}
  im.count=n;im.visible=n>0;im.instanceMatrix.updateRange.count=n*16;im.instanceMatrix.needsUpdate=true;}
// ---- 街の外の景色：北は山、南は灯りの消えた街、まわりは田んぼ
function m35Far(){const T=[],o={q0:MAP+52,r1:2300,rock:.5,top:200,tint:[.20,.33,.13],h:(x,z,q,r)=>{const n=fsm(-.05,.75,-z/r),f=fsm(520,1500,r);return fsm(0,90,q)*n*(16+150*fridge(x,z,420,1.7)*fsm(40,620,q)+46*NAT.fbm(x/190+5,0,z/190,4))+f*(1-n)*120*fridge(x,z,520,4.2)-1.2;}};
  const C=M35C,at=(u,w)=>[u*M35R[0]-w*M35R[1],u*M35R[1]+w*M35R[0]];for(let i=-34;i<34;i++)for(let j=-18;j<18;j++){const u=C.U0+C.PU*(i+.5),w=C.PW*(j+.5),[x,z]=at(u,w),q=Math.max(Math.abs(x),Math.abs(z)),r=Math.hypot(x,z);if(q<MAP+66||r>880||z>m35E(x)+40||Math.abs(m35Z(x)-z)<34||z<0&&-z/r>.3&&q>MAP+60)continue;const b=fsec(x,z),p=(a,c)=>{const e=at(u+a*(C.PU/2-.9),w+c*(C.PW/2-.9));return [e[0],.02,e[1]];};b.quad(p(-1,1),p(1,1),p(1,-1),p(-1,-1),[.15,.20,.17],9);}
  // 街：手前は家と畑、奥はビル
  for(let i=-22;i<=22;i++)for(let j=0;j<20;j++){const x=i*38+fr(-4,4),z=MAP+84+j*38+fr(-4,4),b=fsec(x,z),g=FR(),d=j/20;if(g<.30+.5*d)farHouses(b,x,z,.5+.4*d,T);else if(g<.62)farField(b,x,z);else if(g<.68)farVinyl(b,x,z);else if(g<.80)for(let k=0;k<7;k++)T.push([x+fr(-15,15),0,z+fr(-15,15),fr(.6,1.05),FR()*8|0]);else if(d>.45)farTower(b,x,z,fr(18,28),fr(16,26),fr(12,20+40*d),fFace(x,z),true);}
  for(let k=0;k<90;k++){const a=fr(-1,1),x=a*900*FR(),z=fr(1150,2000);farTower(fsec(x,z),x,z,fr(26,54),fr(26,54),fr(40,60+150*Math.pow(1-Math.abs(a),2)),fFace(x,z),true);}
  const N=HQN?1900:950;for(let i=0;i<N;i++){const x=fr(-1,1)*(MAP+330),z=-(MAP+56)-Math.pow(FR(),1.4)*300;T.push([x,farHillY(o,x,z)-.3,z,fr(.85,1.5),FR()<.68?FR()*3|0:3+(FR()*5|0)]);}
  farHillMesh(o);farTrees(T);farGround('field',MAP+54,3300,-.25);
  const L=[];for(let k=-6;k<=6;k++){const x=k*175+40,z=-430-26*Math.abs(k)*.6;L.push([x,Math.max(0,farHillY(o,x,z)),z]);}farLine(L,50);}
// ---- まっすぐに切られた農家（溝の北のふち。x＝HX）：下屋のある入母屋の家（part_house.js の 3 番）を、溝の線で切って、中の部屋を見せる
function m35Kiru(g,zc){const A=g.attributes,N=Object.keys(A),I=g.index.array,out={},ng=new THREE.BufferGeometry(),ix=[],pz=N.indexOf('position');let nv=0;for(const k of N)out[k]=[];
  const get=i=>N.map(k=>{const a=A[k],s=a.itemSize;return Array.from(a.array.subarray(i*s,i*s+s));}),mix=(p,q,t)=>p.map((a,j)=>a.map((v,l)=>v+(q[j][l]-v)*t));
  for(const G_ of g.groups){const s0=ix.length;for(let t=G_.start;t<G_.start+G_.count;t+=3){const P_=[get(I[t]),get(I[t+1]),get(I[t+2])],R=[];for(let i=0;i<3;i++){const a=P_[i],b=P_[(i+1)%3],p=zc-a[pz][2],q=zc-b[pz][2];if(p>=-1e-5)R.push(a);if(p>1e-5&&q<-1e-5||p<-1e-5&&q>1e-5)R.push(mix(a,b,p/(p-q)));}
      if(R.length<3)continue;for(const v of R)N.forEach((k,j)=>out[k].push(...v[j]));for(let i=1;i+1<R.length;i++)ix.push(nv,nv+i,nv+i+1);nv+=R.length;}ng.addGroup(s0,ix.length-s0,G_.materialIndex);}
  for(const k of N)ng.setAttribute(k,new THREE.BufferAttribute(new Float32Array(out[k]),A[k].itemSize));ng.setIndex(new THREE.BufferAttribute(new Uint16Array(ix),1));return ng;}
function m35Ie(){const C=M35C,key='hs35',zc=.3,[w,d,h,rh]=HV[1],D=d/2+zc,Zc=m35Z(C.HX)-4.62;
  if(!IB[key]){const H=hsNew(5093);HSD[3](H);const b=(x0,y0,z0,x1,y1,z1,c,m)=>H.box(x0,y0,z0,x1,y1,z1,hsC(c),m==null?63:m),W='#cfc6b2',WD='#8a6a48',DK='#4a3a2c',TA='#a9a86c',SH='#e6e2d4',z=zc;
    // 床、天井、壁の切り口
    b(-5.2,.28,-4.2,5.2,.50,z,'#8c7a62');b(-5.2,2.50,-4.2,-3.95,2.58,z,WD);b(3.95,2.50,-4.2,5.2,2.58,z,WD);b(-3.95,2.62,-3.0,3.95,3.02,z,'#9a8468');b(-3.95,5.62,-3.0,3.95,5.72,z,WD);b(-5.2,2.5,-4.2,5.2,2.56,-3.0,WD);
    for(const s of [-1,1]){b(Math.min(s*5.25,s*5.10),.35,-4.2,Math.max(s*5.25,s*5.10),2.6,z,W);b(Math.min(s*3.95,s*3.81),3.0,-3.0,Math.max(s*3.95,s*3.81),5.9,z,W);}
    for(const [x,y0,y1] of [[-1.66,.5,2.6],[2.94,.5,2.6],[-.26,3.02,5.64]])b(x,y0,-4.1,x+.12,y1,z,W);
    b(-5.1,.5,-4.14,5.1,2.5,-4.06,W,16);b(-3.81,3.02,-3.0,3.81,5.62,-2.92,'#d8d0bd',16);
    // 台所：流し台、つり戸棚、冷蔵庫、食卓（まん中で切れている）
    b(-4.95,.5,-4.05,-2.72,1.33,-3.45,'#b6b9b8');b(-4.95,1.33,-4.05,-2.72,1.37,-3.42,'#8d9294');b(-4.95,1.95,-4.05,-2.72,2.44,-3.72,'#c7b08a');b(-2.55,.5,-4.0,-1.85,2.18,-3.34,'#e4e4e0');b(-2.56,1.55,-3.34,-1.84,1.58,-3.32,'#8d9294');
    b(-4.5,1.14,-1.15,-2.55,1.20,z,'#a47c4e');for(const x of [-4.42,-2.70])b(x,.5,-1.08,x+.07,1.14,-1.01,DK);b(-3.95,.5,-1.75,-3.50,.93,-1.30,WD);b(-3.95,.93,-1.78,-3.50,1.42,-1.72,WD);b(-4.1,1.20,-.45,-3.82,1.225,-.17,'#f0eee8');b(-3.3,1.20,-.62,-3.20,1.30,-.52,'#5f7fa0');b(-3.74,2.18,-.72,-3.34,2.26,-.32,'#f0eee8');
    // 和室：畳、障子、掛け軸、座卓、座布団、テレビ、電気のかさ
    b(-1.54,.50,-4.06,2.94,.555,z,TA);for(let x=-1.54;x<2.9;x+=.9)b(x,.556,-4.0,x+.05,.562,z,'#3e4a34',4);b(-1.2,.56,-4.05,.36,2.30,-4.02,SH,16);for(let i=0;i<=4;i++)b(-1.22+i*.39,.56,-4.02,-1.19+i*.39,2.32,-3.99,WD,55);for(let i=0;i<=5;i++)b(-1.22,.56+i*.345,-4.02,.37,.585+i*.345,-3.99,WD,55);
    b(.95,.95,-4.05,1.42,2.15,-4.02,'#d9cfae',16);b(1.06,1.25,-4.02,1.31,1.95,-4.015,'#6d6a60',16);b(-.45,.88,-1.5,1.35,.94,z,'#6d4630');for(const x of [-.40,1.22])b(x,.56,-1.44,x+.08,.88,-1.36,DK);for(const [x,q] of [[-.2,-2.15],[.72,-2.1]])b(x,.56,q,x+.56,.62,q+.55,'#7d4a58');b(.2,.94,-.9,.32,1.03,-.78,'#3f5f52');b(.62,.94,-.35,.94,.96,-.05,'#e8e6de');
    b(1.95,.56,-3.9,2.86,.98,-3.3,DK);b(2.0,.98,-3.66,2.82,1.50,-3.58,'#16181a');b(.18,2.06,-1.0,.72,2.15,-.46,'#efece2');b(.44,2.15,-.74,.46,2.6,-.72,DK);
    // 風呂場：タイル、切れた湯船
    b(3.06,.5,-4.06,5.1,2.5,-4.0,'#9fb9c0',16);b(3.06,.5,-4.06,3.09,2.5,z,'#9fb9c0',1);b(3.06,.50,-4.06,5.1,.52,z,'#8ea6ac',4);b(3.35,.52,-2.7,5.08,.64,z,'#dfe6e6');b(3.35,.64,-2.7,3.46,1.12,z,'#dfe6e6');b(4.97,.64,-2.7,5.08,1.12,z,'#dfe6e6');b(3.35,.64,-2.7,5.08,1.12,-2.6,'#dfe6e6');
    // 2 階の左：学習机、切れたベッド、地図
    b(-3.75,3.02,-2.85,-2.45,3.74,-2.2,'#b98f5c');b(-3.75,3.74,-2.9,-2.45,4.55,-2.62,'#b98f5c');b(-3.68,3.86,-2.62,-2.52,4.10,-2.55,'#6f86a0');b(-3.68,4.20,-2.62,-2.9,4.44,-2.55,'#b7705f');b(-3.35,3.02,-1.9,-2.9,3.48,-1.45,'#4a6a8a');b(-1.75,3.02,-2.6,-.42,3.40,z,'#d8d2c2');b(-1.77,3.40,-1.75,-.40,3.53,z,'#6d8fb5');b(-1.6,3.40,-2.5,-.56,3.50,-1.95,'#eeece4');b(-2.1,4.1,-2.92,-1.1,4.9,-2.90,'#8fb0a0',16);
    // 2 階の右：敷いたままのふとん、たんす
    b(-.14,3.02,-2.9,3.81,3.05,z,TA,4);b(2.35,3.05,-2.88,3.70,4.75,-2.32,'#70492f');for(let i=1;i<5;i++)b(2.38,3.05+i*.33,-2.32,3.67,3.07+i*.33,-2.30,DK,16);b(.2,3.05,-2.1,1.25,3.16,z,'#eeece4');b(.18,3.16,-1.5,1.27,3.25,z,'#a8596a');b(1.5,3.05,-2.1,2.2,3.15,z,'#eeece4');b(1.48,3.15,-1.45,2.22,3.23,z,'#7f9a6a');
    // 屋根うら：はりと束
    b(-3.9,5.98,z-.16,3.9,6.16,z,WD);for(const x of [-2.5,-.8,.9,2.6])b(x,6.16,z-.14,x+.12,6.9,z,WD);b(-3.4,6.55,z-.13,3.4,6.66,z-.02,WD);
    const g=m35Kiru(H.done(h),zc);g.translate(0,0,d/2-D/2);g.computeBoundingSphere();g.userData.keep=true;g.userData.vr={d0:60,d1:110};ibDef(key,g,[hsMat(),REALB.mats.glassMat]);}
  const b=instBuilding(C.HX,Zc-D/2,w,D,h,0,[{key,m:HSI,c:svIron()?new THREE.Color(.52,.52,.51):new THREE.Color(.97,.96,.93)}],{top:h+rh*.55,hp:150+h*10,col:new THREE.Color(.62,.58,.52),ao:1.5});b.ie35=1;}
// 電柱と電線：舗装した道の東側に 32m ごと。溝の所の 1 本は無くなっていて、電線が両側から垂れている
function m35Den(){const C=M35C,P_=[],u=C.U0+C.PU*C.RD+4.4,L=[],V=[];for(let w=-330;w<330;w+=32){const x=u*M35R[0]-w*M35R[1],z=u*M35R[1]+w*M35R[0];if(Math.abs(x)>MAP+40||z<-MAP-10||z>MAP+20)continue;const v=m35Z(x)-z,cut=v>-9&&v<21;L.push([x,z,cut]);if(!cut&&Math.abs(x)<MAP-4&&Math.abs(z)<MAP-4)bk('pole',x,z,Math.atan2(M35R[0],M35R[1]),1,svIron()?new THREE.Color(.30,.30,.30):undefined);} // Quest の頭の灯りは、立っている白い物を遠くまで明るくするので、電柱と家は暗い色にする
  const seg=(a,b)=>{const d=new V3().subVectors(b,a),l=d.length();if(l<.02)return;const g=new THREE.BoxGeometry(.035,.035,l);g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new V3(0,0,1),d.normalize()),new V3(1,1,1)));V.push(part(g,[0,0,0],null,[.045,.045,.05]));};
  for(let i=0;i+1<L.length;i++){const [x0,z0,c0]=L[i],[x1,z1,c1]=L[i+1];if(c0&&c1)continue;for(const [o,y] of [[-.55,8.55],[.55,8.55],[.0,6.9]]){const ax=x0+o*M35R[0],az=z0+o*M35R[1],bx=x1+o*M35R[0],bz=z1+o*M35R[1];if(!c0&&!c1){let p=null;for(let k=0;k<=8;k++){const t=k/8,q=new V3(ax+(bx-ax)*t,y-1.1*4*t*(1-t)+groundY(ax,az)*(1-t)+groundY(bx,bz)*t,az+(bz-az)*t);if(p)seg(p,q);p=q;}}
      else{const fx=c0?bx:ax,fz=c0?bz:az,tx=c0?ax:bx,tz=c0?az:bz,l=Math.hypot(tx-fx,tz-fz);let p=null;for(let k=0;k<=9;k++){const t=k/9,r=Math.min(t*7.4+o*1.4*t,12)/l,X=fx+(tx-fx)*r+o*t*.8,Z_=fz+(tz-fz)*r,g0=groundY(X,Z_)+.05,q=new V3(X,Math.max(g0,groundY(fx,fz)+y-(y+.2)*Math.pow(t,.62)),Z_);if(p)seg(p,q);p=q;}}}}
  if(V.length){const m=shade(new THREE.Mesh(merge(V),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8})),false,false);m.name='den35';m.userData.ko=1;worldGroup.add(m);}}
// 土手の南の農家：灯りの消えた 4 軒
function m35Noka(){for(const [x,z,v,y,k] of [[-92,80,1,Math.PI,0],[-58,104,0,Math.PI,1],[64,86,1,Math.PI,1],[118,98,2,Math.PI,0]]){const t=rand(.88,1.0)*(svIron()?.55:1);addHouse(x,z,v,y,k,new THREE.Color(t,t*.98,t*.94));}}
// ---- 組み立て（genForest の代わり）
function m35Gen(){const B=M35B;B.F.fill(0);B.T.fill(0);terrOn('forest');setGround('forest');terrPhys();TERR.f=m35Y;nrSlope();m35Hf0();NG.s=1.65;Object.assign(BOUNDS,{x0:-176,x1:176,z0:-170,z1:150});
  rs(3501);const sd=()=>rand(0,6.28);for(let i=0;i<(HQ?300:170);i++){const x=rand(-MAP,MAP),z=rand(-MAP,-184);const v=rand(.78,1.12);bk(RND$()<.55?'conifer':'broad',x,z,sd(),rand(.8,1.45),new THREE.Color(v,v,v));}
  for(let i=0;i<60;i++){const x=rand(-MAP+6,MAP-6),z=rand(66,MAP-6),v=rand(.78,1.1);bk(RND$()<.4?'conifer':'broad',x,z,sd(),rand(.6,1.05),new THREE.Color(v,v,v));}
  m35Ie();m35Noka();m35Den();m35Mizo();m35Aze();m35Mizu();m35Moya();m35Ine();M35B.up=1;}
// ---- 死がいと かけらの乗る面：粗い面（4m ごと）は溝の所が沈めてあるので、溝と山だけ、細かい面を足す
function m35Hf0(){if(!PHYS)return;const B=M35B,es=1.5,X=-162,Z=-15,nx=217,nz=25,D=[];for(let i=0;i<nx;i++){const r=[];for(let j=0;j<nz;j++)r.push(m35Y(X+i*es,Z-j*es)+12);D.push(r);}const h=new CANNON.Heightfield(D,{elementSize:es}),b=new CANNON.Body({mass:0});b.addShape(h);b.quaternion.setFromAxisAngle(new CANNON.Vec3(1,0,0),-Math.PI/2);b.position.set(X,-12,Z);PHYS.addBody(b);worldBodies.push(b);B.hf={h,b,es,X,Z,nx,nz};}
function m35HfUp(x0,x1){const q=M35B.hf;if(!q)return;for(let i=Math.max(0,Math.floor((x0-q.X)/q.es)-1);i<=Math.min(q.nx-1,Math.ceil((x1-q.X)/q.es)+1);i++)for(let j=0;j<q.nz;j++)q.h.setHeightValueAtIndex(i,j,m35Y(q.X+i*q.es,q.Z-j*q.es)+12);q.b.aabbNeedsUpdate=true;}
// ---- 土がすべり落ちる：F を T へ近づけて、変わった所だけ形を作り直す
const m35Ix=x=>Math.floor((x-M35C.X0)/M35C.DX),m35Cx=i=>M35C.X0+(i+.5)*M35C.DX;
function m35Nagare(dt,now){const B=M35B,C=M35C,F=B.F,T=B.T;let a=1e9,b=-1,w=0;for(let i=0;i<C.N;i++){const d=T[i]-F[i];if(!d)continue;if(Math.abs(d)<.003||now)F[i]=T[i];else F[i]+=d>0?Math.min(d,dt*Math.max(.25,d*2.4)):Math.max(d,-dt*.5);if(i<a)a=i;if(i>b)b=i;
    if(d>.03&&!now&&Math.random()<dt*9*Math.min(1,d*3)){const x=m35Cx(i)+rand(-1,1),z=m35Z(x);if(Math.hypot(camera.position.x-x,camera.position.z-z)<90)duAdd(x,rand(-.6,1.2),z-rand(-1,5),0,.8,1,rand(1.6,3.2),DUC.soil,.8);}}
  if(b>=a){if(B.ma){const A=B.ma,n=A.count/2;for(let i=Math.max(0,Math.floor((C.X0+a*2+648)/6)-1);i<=Math.min(n-1,Math.ceil((C.X0+b*2+650)/6)+1);i++){const x=-648+i*6,k=x<C.X0||x>-C.X0?1:1-Math.min(1,m35Fx(x)*1.15);A.setX(i*2,k);A.setX(i*2+1,k);}A.needsUpdate=true;}const q=x=>Math.round(60+(x+168)/1.5),x0=C.X0+a*2-2,x1=C.X0+b*2+4;m35Lay(q(x0)-1,q(x1)+1);B.h0=Math.min(B.h0??1e9,x0);B.h1=Math.max(B.h1??-1e9,x1);}
  if(B.h1>-1e8&&B.h0<1e8&&(B.ht=(B.ht||0)-dt)<=0){B.ht=.34;m35HfUp(B.h0,B.h1);B.h0=1e9;B.h1=-1e9;}}
const m35Sum=s=>{let a=0,n=0;for(let i=s*12;i<s*12+12;i++){if(Math.abs(m35Cx(i)-M35C.HX)<5.9)continue;a+=M35B.T[i];n++;}return a/n;};
// 土の前に立つ甲虫が、爆発を受け止める
const m35Tate=x=>{for(const e of enemies)if(e.b35===2&&!e.dead&&Math.abs(e.pos.x-x)<7)return .16;return 1;};
// x のまわり r の土を、a だけ落とす（部屋を作った側だけ）
function m35Fill(x,a,r){const C=M35C,B=M35B,T=B.T,v=SK.v;if(NET.guest||SK.ph>3||SK.end||!B.up)return 0;let m=0;const A=Math.max(0,m35Ix(x-r)),Z=Math.min(C.N-1,m35Ix(x+r));for(let i=A;i<=Z;i++){if(v.c>>(i/12|0)&1)continue;const X=m35Cx(i),d=Math.abs(X-x)/r;if(d>=1)continue;const g=Math.min(1-T[i],a*(1-d*d)*m35Tate(X));if(g<=.0005)continue;T[i]+=g;if(g>m)m=g;}
  if(m>.0005){B.dt=1;if(m>.04)v.hi=(v.hi||0)+1;for(let s=A/12|0;s<=(Z/12|0);s++)if(!(v.c>>s&1)&&m35Sum(s)>=.9)m35Close(s);}
  if(m>.1)for(const e of enemies){if(e.dead||e.gone26||e.def.fly||e.type==='beetle'||Math.abs(e.pos.x-x)>r)continue;const w=m35Z(e.pos.x)-e.pos.z;if(Math.abs(w)<4&&m35At(e.pos.x)>.34)hurtEnemy(e,e.maxhp*(.35+1.4*m),_v2.set(rand(-.3,.3),0,1).normalize(),3,true);}return m;}
const m35At=x=>{const i=m35Ix(x);return i<0||i>=M35C.N?0:M35B.T[i];};
function m35Close(s){const v=SK.v,B=M35B;v.c|=1<<s;v.n++;v.cs=s;v.ct=v.tl;for(let i=s*12;i<s*12+12;i++)B.T[i]=1;if(NET.host)hostEv('sk','n',s,v.c,v.n);m35Mark(s);}
function m35Mark(s){const x=M35C.X0+24*(s+.5),z=m35Z(x),v=SK.v;toastSafe('溝を埋めた　'+v.n+' か所'+(v.n===M35C.OK?'（光が止まる数）':''));if(SFX.buf.a_nu_dosa)playAt('a_nu_dosa',new V3(x,1,z),{gain:1,ref:40});for(let k=0;k<(nfxLow()?8:16);k++)duAdd(x+rand(-12,12),.6,z+rand(-5,4),0,1,.3,rand(2.4,4.4),DUC.soil,.85);M35B.mk={s,t:0};}
// 掘り返す
function m35Dig(i,a){const B=M35B,T=B.T,v=SK.v;for(let k=-1;k<2;k++){const j=i+k;if(j<0||j>=M35C.N||T[j]<=0||v.c>>(j/12|0)&1)continue;T[j]=Math.max(0,T[j]-a*(k?.7:1));B.dt=1;}}
// ---- 走る光。d＝1 なら西から東へ、-1 なら東から西へ。埋めた所をこえるたびに弱くなり、4 つで消える
function m35Hikari(d,net){const B=M35B;B.pu=(d?[d]:[1,-1]).map(d=>({x:-720*d,d,k:1,a:1,c:0,n:0}));if(NET.host&&!net)hostEv('sk','p',d);}
function m35Puls(dt){const B=M35B,C=M35C,U=M35U.uQ.value,v=SK.v;U.y=U.w=0;if(B.fl){B.fl=0;flashLight.color.setHex(0xff9448);}for(let i=B.pu.length-1;i>=0;i--){const q=B.pu[i];if(q.k>0)q.x+=q.d*C.SP*dt;for(let s=0;s<C.NS;s++){if(q.c>>s&1||(q.x-C.X0-24*(s+.5))*q.d<0)continue;q.c|=1<<s;if(v.c>>s&1){q.n++;q.k=Math.max(0,1-q.n/C.OK);const x=C.X0+24*(s+.5);if(SFX.buf.a_nu_chi)playAt('a_nu_chi',new V3(x,0,m35Z(x)),{gain:.7,ref:40,rate:1-.1*q.n});if(q.k<=0)B.kie=G.time;}}
    q.a+=(q.k-q.a)*Math.min(1,dt*(q.k>0?9:5));if(Math.abs(q.x)>1100||q.k<=0&&q.a<.01){B.pu.splice(i,1);continue;}if(q.d>0){U.x=q.x;U.y=q.a;}else{U.z=q.x;U.w=q.a;}
    const z=m35Z(q.x),c=camera.position,k=q.a*3.6*clamp(1.5-Math.hypot(c.x-q.x,c.z-z)/130,0,1);if(k>.05&&flashLight.intensity<k){flashLight.position.set(q.x-q.d*4,2.2,z+1);flashLight.color.setRGB(.55,.86,1);flashLight.intensity=k;B.fl=1;}}}
// ---- 虫。e.m35：0 掘る所へ行く、1 掘る、2 土を運び上げる、3 北へ帰る、4 止まってこちらを見る、5 番の甲虫。e.i35 掘る列、e.s35 向き（1 北の壁、-1 南の壁、0 底）
const _m35=[0,null,0,0];
const m35Chika=(x,z)=>{let b=P.pos,m=1e9;for(const t of m32Men()){const d=Math.hypot(t.pos.x-x,t.pos.z-z);if(d<m){m=d;b=t.pos;}}return b;}; // いちばん近い人
function m35Set(e,st,i,s){e.run=m35Run;e.aggro=!!SK.v.sh;e.alertT=0;e.m35=st;if(i!=null){e.i35=i;e.s35=s||0;}e.t35=rand(.2,1.6);e.w35=0;e.k35=0;e.bt=rand(.1,1);e.bwind=e.wind=0;e.u35=0;e.x35=e.pos.x;e.z35=e.pos.z;e.n35=0;e.c35=0;if(!e.rs)e.rs=rand(.9,1.1);return e;}
function m35Slot(e){const B=M35B,C=M35C,v=SK.v,T=B.T;let b=-1,w=-9;const nr=e.m35===1||e.m35===2,i0=m35Ix(e.pos.x);for(let k=0;k<9;k++){const i=nr&&k<6?clamp(i0+Math.round((RND$()-.5)*16),0,C.N-1):RND$()*C.N|0;if(v.c>>(i/12|0)&1)continue;let q=RND$()*.5+Math.min(1,T[i]*2.4)*1.3-Math.abs(m35Cx(i)-e.pos.x)*(nr?.03:.004)-.55*(B.oc[i]||0);if(Math.abs(m35Cx(i)-C.HX)<6.5)q-=1;if(q>w){w=q;b=i;}}
  if(b<0)return false;e.i35=b;e.s35=e.type==='acid'?(RND$()<.7?-1:1):RND$()<.62?1:RND$()<.5?0:-1;for(let k=-1;k<2;k++)B.oc[b+k]=(B.oc[b+k]||0)+1;return true;}
function m35Run(e,dt){const o=_m35,C=M35C,B=M35B,x=e.pos.x,z=e.pos.z,Zx=m35Z(x),w=Zx-z;o[0]=0;o[1]=null;o[2]=o[3]=0;if(e.w35>0){e.w35-=dt;e.bwind=e.wind=0;return o;}
  const go=(tx,tz,k)=>{let dx=tx-x,dz=tz-z;if(Math.abs(dx)>7&&Math.abs(w)<3.6&&Math.abs(m35Z(tx)-tz)<3.6)dz=m35Z(x+Math.sign(dx)*7)-(m35Z(tx)-tz)-z,dx=Math.sign(dx)*7;const d=Math.hypot(dx,dz)||1;o[0]=e.spd*k*e.rs;o[2]=dx/d;o[3]=dz/d;if((e.u35+=dt)>2.5){if(Math.hypot(x-e.x35,z-e.z35)<1.4&&++e.n35>2){e.n35=0;e.pos.y+=1.2;if(!m35Slot(e))e.m35=3;}e.u35=0;e.x35=x;e.z35=z;}return Math.hypot(tx-x,tz-z);};
  if(e.type==='beetle')return m35Ban(e,dt,go);
  if(e.m35===3){if(z<-158||Math.abs(x)>168){e.gone26=1;return o;}go(x+(e.hx35||0),z-20,1.25);return o;}
  if(e.m35===4){const p=m35Chika(x,z),dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz)||1;o[1]=Math.atan2(dx,dz);if(d<9+(e.nid%5)){o[0]=e.spd*.34;o[2]=-dx/d;o[3]=-dz/d;}return o;}
  for(const q of B.pu)if(q.a>.08&&Math.abs(q.x-x)<9){e.w35=rand(.7,1.4);return o;} // 光が通る間は、止まる
  if(SK.v.c>>(e.i35/12|0)&1){if(!m35Slot(e)){e.m35=SK.v.n>=C.NS?4:3;e.w35=rand(.2,1.6);return o;}e.m35=0;} // 全部埋まると、掘る所が無くなって、止まってこちらを見る
  const X=m35Cx(e.i35),sv=e.type==='acid'?1.2:1.5;
  if(e.m35===0){const far=w>18,d=go(X,m35Z(X)-e.s35*sv,far?1.15:.5);if(d<1.3){e.m35=1;e.t35=rand(7,15);e.k35=0;}return o;}
  if(e.m35===1){o[1]=e.s35>0?Math.PI:e.s35<0?0:(e.nid&1?1.571:-1.571);if(Math.hypot(X-x,m35Z(X)-e.s35*sv-z)>2.6){e.m35=0;return o;}const K=e.type==='acid';
    if(e.stag>.1){e.bwind=e.wind=0;}else if(K){if(e.wind>0){if((e.wind-=dt)<=0){e.lunge=.4;e.bt=rand(1.1,2.4);m35Nuri(e);m35Dig(e.i35,.010*C.DG[Math.min(4,diffIdx)]);}}else if((e.bt-=dt)<=0)e.wind=ACID_WIND;}
    else if(e.bwind>0){if((e.bwind-=dt)<=0){e.lunge=.7;e.bt=rand(.45,1.1);e.k35++;m35Kaki(e);m35Dig(e.i35,.021*C.DG[Math.min(4,diffIdx)]);}}else if((e.bt-=dt)<=0)e.bwind=BITE_WIND;
    if((e.t35-=dt)<=0){if(!K&&e.k35>2&&RND$()<.6){e.m35=2;e.c35=1;e.ox35=rand(-3,3);}else if(m35Slot(e))e.m35=0;else e.m35=3;e.t35=9;}return o;}
  if(e.m35===2){const tx=x+(e.ox35>0?.4:-.4),d=go(tx,m35Z(x)-9.6,.46);if(w>8.8||(e.t35-=dt)<0){e.c35=0;e.m35=0;if(Math.hypot(camera.position.x-x,camera.position.z-z)<50)duAdd(x,e.pos.y+.4,z-1.2,0,.8,-.4,rand(.8,1.3),DUC.soil,.8);if(!m35Slot(e))e.m35=3;}return o;}
  return o;}
// 番の甲虫：まだ埋まっていない所の、土の山の手前に立って、動かない。弱ると、向かってくる
function m35Ban(e,dt,go){const o=_m35;if(e.m35===3||e.m35===4){if(e.m35===3){if(e.pos.z<-158)e.gone26=1;else go(e.pos.x,e.pos.z-20,1.1);}return o;}const v=SK.v;if(v.c>>e.i35&1||e.i35<0){let L=[];for(let s=0;s<M35C.NS;s++)if(!(v.c>>s&1)&&!enemies.some(q=>q!==e&&!q.dead&&q.type==='beetle'&&q.run&&q.i35===s))L.push(s);if(!L.length){e.m35=3;e.b35=0;return o;}const p=m32Men();L.sort((a,b)=>m35Nk(a,p)-m35Nk(b,p));e.i35=L[Math.min(L.length-1,RND$()*2.2|0)];e.b35=1;e.bx=M35C.X0+24*(e.i35+.5)+rand(-3,3);}
  const tz=m35Z(e.bx)-6.1,d=go(e.bx,tz,1.05);if(d<1.5||e.b35===2&&d<4){o[0]=d>.7?1.2:0;o[1]=0;if(e.b35!==2){e.b35=2;cry(e,false,1);}}else if(e.b35===2&&d>5)e.b35=1;return o;}
const m35Nk=(s,p)=>{const x=M35C.X0+24*(s+.5);let m=1e9;for(const t of p)m=Math.min(m,Math.abs(t.pos.x-x));return m-60*Math.min(1,m35Sum(s));};
function m35Off(e){e.run=null;e.b35=0;e.bwind=e.wind=0;e.aggro=true;e.alertT=0;e.retgt=0;}
// 掘った所の土けむりと、ぬった樹脂のしぶき
function m35Kaki(e){const c=camera.position,d=Math.hypot(c.x-e.pos.x,c.z-e.pos.z);if(d>60)return;const k=e.s35,x=e.pos.x+(k?0:e.nid&1?2.2:-2.2),z=e.pos.z-k*2.2,y=e.pos.y+.5;if(Math.random()<.7)duAdd(x,y,z,0,.5,k||.1,rand(.5,1.0),m35At(x)>.05?DUC.soil:DUC.pave,.55);if(d<34&&SFX.buf.a_nu_hori&&Math.random()<.8)playAt('a_nu_hori',e.pos,{gain:.42,ref:9,rate:rand(.86,1.14)});}
function m35Nuri(e){const c=camera.position,d=Math.hypot(c.x-e.pos.x,c.z-e.pos.z);if(d>50)return;const k=e.s35;for(let i=0;i<3;i++)duAdd(e.pos.x+rand(-.9,.9),e.pos.y+rand(.5,1.3),e.pos.z-k*2.4,0,.3,k,rand(.5,.9),M35N3,.6);}
const M35N3={k:0,d:[.80,.86,.88],c:[.7,.75,.78],a:.7,z:.8,t:1};
// ---- 持ち手の爆薬。土の山か溝に置いて、4 秒後に爆発する
function m35Can(){const B=M35B;if(!B.up||SK.ph>3||P.downed||VEH.cur)return '';const w=m35Z(P.pos.x)-P.pos.z;if(Math.abs(P.pos.x)>M35C.N+4||w<-6||w>17)return 'far';if(P.pos.y>groundY(P.pos.x,P.pos.z)+1)return '';const i=m35Ix(P.pos.x);if(SK.v.c>>(clamp(i,0,143)/12|0)&1)return 'done';return B.ch>0?'ok':'none';}
function m35Oku(x,z,net){const B=M35B,y=groundY(x,z),C=Math.cos,g=B.cg||(B.cg=(()=>{const X=(w,h,d)=>new THREE.BoxGeometry(w,h,d),OL=[.16,.18,.10],q=merge([part(X(.44,.15,.30),[0,.085,0],null,OL),part(X(.46,.03,.05),[0,.15,.07],null,[.05,.05,.05]),part(X(.46,.03,.05),[0,.15,-.07],null,[.05,.05,.05]),part(X(.14,.07,.12),[0,.19,0],null,[.55,.42,.08]),part(X(.03,.03,.03),[.04,.235,0],null,[.9,.1,.05])]);return q;})()),m=shade(new THREE.Mesh(g,B.cm||(B.cm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7}))),true,true);m.position.set(x,y-.02,z);m.rotation.y=(x*7.3+z*3.1)%6.28;scene.add(m);const L={x,y:y+.34,z,s:.5,c:[1,.14,.07],a:1.5,on:1,k:1};SKG.L.push(L);SKG.d=1;B.cb.push({x,y,z,t:0,m,L,b:0});if(SFX.buf.a_nu_oku)playAt('a_nu_oku',new V3(x,y+.3,z),{gain:.5,ref:8,rate:1.5});if(NET.host&&!net)hostEv('sk','x',Math.round(x*10),Math.round(z*10));}
function m35Baku(dt){const B=M35B;for(let i=B.cb.length-1;i>=0;i--){const q=B.cb[i];q.t+=dt;const y=groundY(q.x,q.z);if(Math.abs(y-q.y)>.02){q.y=y;q.m.position.y=y-.02;q.L.y=y+.34;SKG.d=1;}const p=q.t<2.4?.5:q.t<3.4?.25:.125,n=Math.floor(q.t/p);if(n!==q.b){q.b=n;q.L.k=1;q.L.on=0;SKG.d=1;if(SFX.buf.a_nu_pi)playAt('a_nu_pi',new V3(q.x,y+.4,q.z),{gain:.5,ref:10});}if(q.t<4)continue;scene.remove(q.m);const j=SKG.L.indexOf(q.L);if(j>=0)SKG.L.splice(j,1);SKG.d=1;B.cb.splice(i,1);if(!NET.guest){const c=new V3(q.x,y+.6,q.z);m35Fill(q.x,.80,15);explode(c,8,150*(DF.self?1:1),'x35');}}}
// 爆薬の箱：土手の上に 3 つ。そばに立つと、持てるだけ持つ
function m35Hako(){const B=M35B,X=(w,h,d)=>new THREE.BoxGeometry(w,h,d),WO=[.30,.22,.12],DK=[.16,.115,.065],OL=[.16,.18,.10],YE=[.62,.47,.08],P_=[part(X(1.25,.62,.72),[0,.33,0],null,WO),part(X(1.29,.06,.76),[0,.05,0],null,DK),part(X(1.29,.06,.76),[0,.62,0],null,DK),part(X(.07,.60,.76),[-.5,.33,0],null,DK),part(X(.07,.60,.76),[.5,.33,0],null,DK),part(X(.52,.16,.02),[0,.36,.375],null,YE),part(X(.52,.16,.02),[0,.36,-.375],null,YE)];for(const [x,y,z,r] of [[-.34,.73,.05,.2],[.12,.73,-.12,-.3],[.36,.73,.16,.5]])P_.push(part(X(.42,.15,.28),[x,y,z],null,OL,[0,r,0]),part(X(.13,.06,.11),[x,y+.1,z],null,YE,[0,r,0]));
  const g=merge(P_),m=B.hm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8});B.hb=M35C.BX.map(x=>{const z=m35E(x)+1.5,o=shade(new THREE.Mesh(g,m),true,true);o.position.set(x,groundY(x,z)-.03,z);o.rotation.y=.25+x*.3;o.name='hako35';scene.add(o);SKG.L.push({x,y:groundY(x,z)+1.25,z,s:.55,c:[1,.62,.16],a:.9,on:1,k:1});return [x,z];});SKG.d=1;}
function m35Toru(){const B=M35B;if(B.ch>=M35C.CH||P.downed||VEH.cur)return;for(const [x,z] of B.hb||[])if(Math.hypot(P.pos.x-x,P.pos.z-z)<2.6){B.ch=M35C.CH;toastSafe('爆薬を '+B.ch+' 個 持った');if(SFX.buf.a_nu_oku)playAt('a_nu_oku',P.pos,{gain:.5,ref:8,rate:1.2});m35Btn();break;}}
function m35Btn(){const b=$('bSing'),B=M35B;if(!b)return;const on=B.up&&SK.D===SKD[35];if(!on){if(B.bt){B.bt=0;b.textContent='歌';b.setAttribute('aria-label','歌う');b.style.cssText='';}return;}const k=m35Can(),q=(k==='ok'?1:0)+'|'+B.ch;if(B.bt===q)return;B.bt=q;b.textContent='爆薬'+B.ch;b.setAttribute('aria-label','爆薬を置く');b.style.fontSize='14px';b.style.opacity=k==='ok'?'':'.42';b.style.background=k==='ok'?'rgba(255,150,40,.85)':'';b.style.color=k==='ok'?'#1a1206':'';}
// ---- 車両：埋まっていない溝には入れない（ふちで止まる）。土の山の上を走ると、土が押されて落ちる
const M35VP=new Map();
function m35Kuruma(dt){for(const V of VEH.list){const p=V.pos,o=M35VP.get(V)||{x:p.x,z:p.z,y:V.yaw,b:0},D=vkD(V),s=Math.sin(V.yaw),c=Math.cos(V.yaw),w=m35Z(p.x)-p.z;let bad=0;for(const a of [-1,0,1]){const X=p.x+s*a*D.hl*.92,Z=p.z+c*a*D.hl*.92,q=m35Z(X)-Z;if(Math.abs(q)<4.9&&(m35Fx(X)<.5||Math.abs(X)>144))bad=1;}
    const d=Math.hypot(p.x-o.x,p.z-o.z);if(bad&&!o.b&&d<4&&!V.dead){p.x=o.x;p.z=o.z;V.yaw=o.y;V.spd*=-.15;if(VEH.cur===V)P.pos.copy(p);placeVeh(V);bad=0;}else if(bad&&!V.dead){const k=w>0?-1:1;p.z+=k*dt*2.4;placeVeh(V);}
    if(!bad&&!V.dead&&w>4.2&&w<16&&d>.01&&d<4&&!NET.guest){m35Fill(p.x,Math.min(.06,d*(V.kind==='tank'?.16:.07)),3.4);V.spd*=1-Math.min(.5,dt*.7);}
    o.x=p.x;o.z=p.z;o.y=V.yaw;o.b=bad;M35VP.set(V,o);}}
// ---- レーダーの線：溝（埋めた所は切れる）
function m35Radar(c,toR,x,z,R){c.save();c.beginPath();c.arc(c.canvas.width/2,c.canvas.width/2,c.canvas.width/2-6,0,7);c.clip();c.lineWidth=5;c.strokeStyle='rgba(205,240,255,.85)';c.beginPath();let on=0;for(let X=Math.max(-300,Math.floor((x-R)/12)*12);X<=Math.min(300,x+R);X+=6){const i=m35Ix(X),f=i<0||i>=M35C.N?0:M35B.F[i],[a,b]=toR(X,m35Z(X));if(f>.5){on=0;continue;}if(on)c.lineTo(a,b);else c.moveTo(a,b);on=1;}c.stroke();c.restore();}
// 足もと：w 田んぼの水、r 樹脂、s 土、'' ほか
function m35Ji(x,z){const v=m35Z(x)-z;if(v>-5.2&&v<16.4)return Math.abs(v)<4.9&&m35Fx(x)<.06?'r':'s';if(z<-172||z>m35E(x)-7.4)return '';return m35T(x,z)<0?'w':'s';}
// ---- 虫がくわえた土のかたまり
const _m35m=new THREE.Matrix4(),_m35q=new THREE.Quaternion(),_m35v=new V3(),_m35s=new V3();
function m35Tuchi(){const B=M35B;if(!B.kl){const g=new THREE.IcosahedronGeometry(.5,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.82+.36*NAT.n3(x*3+9,y*3+2,z*3+5);p.setXYZ(i,x*k,y*k*.82,z*k);}g.computeVertexNormals();const t=ptImg('fp/nu/tuti.webp','#4a3f34');const im=B.kl=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({map:t,color:0xffffff,roughness:.95}),28);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;im.castShadow=true;im.receiveShadow=true;im.count=0;im.name='tuchi35';im.userData.vrOwn=true;scene.add(im);}
  const im=B.kl;let n=0;if(!NET.guest)for(const e of enemies){if(n>=28)break;if(e.dead||!e.c35||e.run!==m35Run)continue;bitePoint(e,null,_m35v);_m35q.setFromAxisAngle(_wy,e.nid%7);im.setMatrixAt(n++,_m35m.compose(_m35v,_m35q,_m35s.setScalar(.85+.3*(e.nid%5)/5)));}if(!n&&VR.warm>0){im.setMatrixAt(0,_m35m.makeScale(1e-4,1e-4,1e-4));n=1;}im.count=n;im.visible=n>0;if(n)im.instanceMatrix.needsUpdate=true;}
// ---- 作戦の範囲の外の線の上にも、はたらく虫の影を並べる（遠いので、ただの黒い形。当たりも傷もない）
function m35Tooi(dt){const B=M35B,N=nfxLow()?70:110;if(!B.tm){const g=merge([part(new THREE.SphereGeometry(.5,7,5),[0,.9,-1.25],null,[.05,.05,.06]),part(new THREE.SphereGeometry(.36,6,4),[0,.85,0],null,[.05,.05,.06]),part(new THREE.SphereGeometry(.34,6,4),[0,.95,.95],null,[.05,.05,.06]),...[-1,1].flatMap(s=>[-.5,0,.5].map(z=>part(new THREE.BoxGeometry(1.5,.07,.09),[s*.85,.55,z],null,[.05,.05,.06],[0,0,-s*.55])))]),im=B.tm=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5}),N);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;im.castShadow=im.receiveShadow=false;im.name='tooi35';im.userData.vrOwn=true;im.raycast=()=>{};scene.add(im);const R=mulberry32(3535);B.tp=[];for(let i=0;i<N;i++){const s=i&1?1:-1;B.tp.push({x:s*(158+440*Math.pow(R(),1.25)),v:R()<.5?-1.6+3.2*R():5.2+6*R(),d:R()<.5?1:-1,k:.7+.6*R(),w:0,t:R()*9,s:1.5+.35*R()});}}
  const im=B.tm,l=B.ty||0;if(SK.ph>3&&SK.t>13)B.ty=Math.min(1,l+dt*.12);for(let i=0;i<N;i++){const q=B.tp[i];if(q.w>0)q.w-=dt;else{for(const u of B.pu)if(u.a>.05&&Math.abs(u.x-q.x)<10)q.w=.7+.6*Math.random();if(SK.ph>3&&SK.t<13&&SK.t>3.5)q.w=.2;else{q.t+=dt;if((q.t%11)<7.5)q.x+=q.d*q.k*dt*2.2;if(Math.abs(q.x)<156){q.d=Math.sign(q.x);}if(Math.abs(q.x)>610)q.d=-Math.sign(q.x);}}
    const z=m35Z(q.x)-q.v-(B.ty||0)*120,a=Math.abs(q.v),y=a<4.5?m35Dp(a):m35P(q.x,q.v,0);_m35q.setFromAxisAngle(_wy,q.d>0?1.571:-1.571);im.setMatrixAt(i,_m35m.compose(_m35v.set(q.x,B.ty>0?0:y+.06*Math.sin(q.t*9),z),_m35q,_m35s.setScalar(q.s*(1-(B.ty||0)))));}
  im.count=N;im.visible=(B.ty||0)<1;im.instanceMatrix.needsUpdate=true;}
// ---- 夜明け。空の幕を、夜の空の上に重ねる（東の山の上から白む）
const m35W=()=>VR.warm>0||M35B.fr<4;
function m35Sora(dt){const B=M35B,S=SK,v=S.v;if(!B.L0)B.L0={h:hemi.intensity,s:sun.intensity,hc:hemi.color.clone(),hg:hemi.groundColor.clone(),sc:sun.color.clone(),f:[REALU.fogB.x,REALU.fogB.y,REALU.fogB.z]};const L=B.L0,T=S.ph>3?.42+.58*nuS(2,24,S.t):.42*nuS(M35C.TE-95,M35C.TE+10,v.tl);if(B.dw==null||B.dw<0)B.dw=T;else B.dw+=(T-B.dw)*Math.min(1,dt*.8);const k=B.dw,q=k*k;
  hemi.intensity=L.h*(1.25+1.65*q);hemi.color.copy(L.hc).lerp(_col.setRGB(.064,.066,.084),q*.9);hemi.groundColor.copy(L.hg).lerp(_col.setRGB(.030,.027,.027),q*.8);sun.intensity=L.s*(1-.85*k);REALU.fogB.x=L.f[0]*1.7+(.115-L.f[0]*1.7)*q;REALU.fogB.y=L.f[1]*1.7+(.125-L.f[1]*1.7)*q;REALU.fogB.z=L.f[2]*1.7+(.165-L.f[2]*1.7)*q;
  const w=m35W();if(!B.sky){if(k<.004&&!w)return;const g=new THREE.SphereGeometry(3000,36,14,0,Math.PI*2,0,Math.PI*.54),m=B.sky=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,fog:false,toneMapped:false,uniforms:{k:{value:0},t:{value:0}},vertexShader:'varying vec3 v;void main(){v=position/3000.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform float k,t;varying vec3 v;float h2(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x*7.3);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
 void main(){vec3 d=normalize(v);float y=max(d.y,0.),e=dot(normalize(d.xz+1e-5),vec2(.94,-.34))*.5+.5,e2=e*e*e,q=k*k;
 vec3 zen=mix(vec3(.010,.018,.042),vec3(.040,.072,.150),q),hz=mix(vec3(.016,.024,.050),mix(vec3(.085,.110,.180),vec3(.27,.215,.205),e2),k),c=mix(hz,zen,1.-exp(-y*(3.4+2.*(1.-k))));
 c+=(vec3(.60,.235,.085)*exp(-y*(12.+9.*(1.-k)))+vec3(.20,.135,.105)*exp(-y*5.)*.6)*e2*k*mix(.45,1.,k);
 vec2 p=d.xz/(d.y+.16);float n=ns(p*vec2(1.1,.42)+vec2(t*.004,0.))*.6+ns(p*vec2(2.9,1.1)+7.)*.28+ns(p*vec2(7.,2.6)+19.)*.12,cl=smoothstep(.50,.74,n)*smoothstep(.02,.12,d.y)*(1.-smoothstep(.5,.9,d.y));
 c=mix(c,mix(vec3(.014,.020,.038),mix(vec3(.055,.066,.105),vec3(.46,.195,.125),e2*exp(-y*3.4)),k),cl*.60);
 
#ifdef VRLIT
 c=pow(max(c*2.2,0.),vec3(.4545));
#endif
 float a=clamp(k*1.9-y*(1.-k)*2.6-(1.-e)*(1.-k)*1.1,0.,1.)*mix(.72,.94,k);gl_FragColor=vec4(c,a*smoothstep(-.10,.0,d.y));}`}));m.frustumCulled=false;m.renderOrder=-.5;m.name='asa35';m.raycast=()=>{};scene.add(m);}
  M35U.uZe.value.set(.040,.072,.150).multiplyScalar(q*.9);M35U.uHo.value.set(.165,.155,.190).multiplyScalar(k*k*.9);if(VR.on){const n=1-q;M35U.uZe.value.x+=.0045*n;M35U.uZe.value.y+=.0075*n;M35U.uZe.value.z+=.021*n;M35U.uHo.value.x+=.010*n;M35U.uHo.value.y+=.014*n;M35U.uHo.value.z+=.033*n;}B.sky.visible=k>.004||w;B.sky.material.uniforms.k.value=k;starPts.material.uniforms.fK.value=Math.pow(1-k,1.7);B.sky.material.uniforms.t.value=G.time;B.sky.position.set(camera.position.x,0,camera.position.z);m35Kiri(k);}
// 朝もや：田んぼの上の低いもやを 3 枚。明るくなるにつれて見えてくる
function m35Kiri(k){const B=M35B,w=m35W();if(!B.ki){if(k<.03&&!w)return;const P=[],I=[],A=[];[[.55,1],[1.15,.8],[1.9,.55]].forEach(([y,a],n)=>{const o=P.length/3;P.push(-620,y,-640,620,y,-640,620,y,34,-620,y,34);for(let i=0;i<4;i++)A.push(a,n);I.push(o,o+2,o+1,o,o+3,o+2);});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('a',new THREE.Float32BufferAttribute(A,2));g.setIndex(I);
   const m=B.ki=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,side:THREE.DoubleSide,uniforms:{k:{value:0},t:{value:0}},vertexShader:'attribute vec2 a;varying vec3 q;varying vec2 b;void main(){q=position;b=a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float k,t;varying vec3 q;varying vec2 b;float h2(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x*7.3);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
 void main(){vec3 E=cameraPosition-q;float D=length(E),g=abs(E.y)/D;vec2 p=q.xz*.012+vec2(t*.006,b.y*3.7);float n=ns(p)*.6+ns(p*2.7+5.)*.3+ns(p*7.1+t*.01)*.1,a=smoothstep(.34,.80,n)*b.x*k*smoothstep(5.,34.,D)*exp(-D*.0016)*(1.-smoothstep(.16,.62,g))*smoothstep(34.,18.,q.z)*.42;
 float e=dot(normalize(-E.xz),vec2(.94,-.34))*.5+.5;vec3 c=mix(vec3(.060,.074,.108),vec3(.25,.18,.15),e*e*e*k);
#ifdef VRLIT
 c=pow(max(c*1.6,0.),vec3(.4545));
#endif
 gl_FragColor=vec4(c,a);}`}));m.frustumCulled=false;m.renderOrder=4.4;m.name='moya35b';m.raycast=()=>{};scene.add(m);}
  B.ki.visible=k>.03||w;const u=B.ki.material.uniforms;u.k.value=Math.max(0,(k-.03)*1.03);u.t.value=G.time;}
function m35SoraOff(){const B=M35B,L=B.L0;if(L){B.L0=null;hemi.intensity=L.h;hemi.color.copy(L.hc);hemi.groundColor.copy(L.hg);sun.intensity=L.s;sun.color.copy(L.sc);[REALU.fogB.x,REALU.fogB.y,REALU.fogB.z]=L.f;}B.dw=-1;starPts.material.uniforms.fK.value=1;}
// ---- 作戦の流れ。SK.ph：0 こちらを見ない、1 一つめが埋まる（蜂）、2 三つ（番の甲虫）、3 掘り返しに来る大群、4 夜明け
const M35J={bigboom:1,down:1,revive:1,hurt:1,veh:1,save:1,low:1};
SKD[35]={L:M35L,gm:{},wave:[0,1,2,3,4],moon:1,calm:false,sgBtn:1,drop:.5,
 eye(n){_m32e.pos.set(P.pos.x+(n&1?14:-12),0,m35Z(P.pos.x));return _m32e;},
 cnt(){const v=SK.v;return ['埋めた所　夜明けまで '+m33Clock(M35C.TE-(v.tl||0)),(v.n||0)+'/12'];},
 st:()=>({n:0,c:0,tl:0,f:0,sh:0,hi:0,go:0,pt:46,re:3,wa:20,sp:30,be:3,gs:0,fin:0,cs:0,ct:0,lt:0,hs:0}),
 on(){const S=SK,B=M35B,C=M35C;S.v=this.st();Object.assign(M26,{on:true,D:this,ph:3,t:0,k:0,q:0,say:0,s0:0,ride:0,ev:[],heli:null,tr:[],je:0});Object.assign(B,{up:1,fr:0,ch:C.CH,pu:[],oc:{},ot:0,dt:0,tr:.5,mk:null,kie:-99,ty:0,tp:null,dw:-1,L0:null,bt:0,hb:null,gt:0});for(const q of B.cb)scene.remove(q.m);B.cb=[];M35VP.clear();B.F.fill(0);B.T.fill(0);SKG.L=[];
  P.pos.set(3,groundY(3,m35E(3)),m35E(3));P.vel.set(0,0,0);P.yaw=2.75;P.pitch=0;let k=0;for(const n of npcs){const x=(k&1?6.2:-.6)+(k>>1)*(k&1?2.1:-2.1);n.pos.set(x,0,m35E(x)+.9*(k&2?-1:1));n.pos.y=groundY(n.pos.x,n.pos.z);n.vel.set(0,0,0);n.yaw=P.yaw;k++;}
  for(const V of VEH.list){const x={scout:21,tank:29,apc:45,mlrs:-17}[V.kind||'tank']||29,z=m35E(x);V.pos.set(x,groundY(x,z),z);V.yaw=V.turYaw=x<0?1.52:-1.62;V.spd=0;placeVeh(V);}m35Hako();m35Btn();},
 off(){m26Off();const B=M35B;m35SoraOff();if(B.fl){B.fl=0;flashLight.color.setHex(0xff9448);flashLight.intensity=0;}for(const q of B.cb)scene.remove(q.m);B.cb=[];for(const k of ['sky','ki','tm','kl','s2'])if(B[k]){scene.remove(B[k]);B[k].geometry.dispose();B[k].material.dispose();B[k]=null;}for(const o of scene.children.filter(o=>o.name==='hako35'))scene.remove(o);B.hb=null;B.up=0;B.g=B.in=B.mo=B.wt=B.hf=null;B.pu=[];m35Btn();},
 go(ph,net){const S=SK,v=S.v,B=M35B;if(ph===2)skSay(3,{top:1});if(ph===3)skSay(10,{top:1});if(ph===4){skDrop();m35Hikari(0,1);if(!NET.guest)for(const e of enemies)if(!e.dead&&!e.gone26&&e.m35!==4){if(!e.run){e.run=m35Run;e.b35=0;e.rs=1;e.w35=0;e.s35=0;e.i35=0;e.u35=e.n35=0;e.x35=e.pos.x;e.z35=e.pos.z;}e.m35=0;}}},
 // 虫を出す。北の野原から溝へ
 kita(type,n,x){let al=0;for(const e of enemies)if(!e.dead)al++;n=Math.min(n,(MOB?62:82)-al);for(let i=0;i<n;i++){const e=spawnEnemy(type,x==null?rand(-135,135):clamp(x+rand(-26,26),-150,150),-150-rand(0,8));e.yaw=0;m35Set(e,0);if(type==='beetle'){e.i35=-1;e.b35=1;e.bx=e.pos.x;}else if(!m35Slot(e))e.m35=3;}},
 // おそって来る虫
 osou(type,n){const q=m32Men(),t=q[RND$()*q.length|0]||P;let al=0;for(const e of enemies)if(!e.dead)al++;n=Math.min(n,(MOB?66:88)-al);for(let i=0;i<n;i++){const v=clampB(new V3(t.pos.x+rand(-46,46),0,Math.min(t.pos.z-62,-88)+rand(-12,8)),5),e=spawnEnemy(type,v.x,v.z);e.aggro=true;}},
 waves(dt){const S=SK,v=S.v,B=M35B,C=M35C;if(!B.up)return;const f=(b,t,g)=>{if(!(v.f&b)&&t){v.f|=b;g();}},D=Math.min(4,diffIdx);if(S.ph<4)v.tl+=dt;
  if(!v.go){v.go=1;const n=skN(20),m=skN(3.5);for(let k=0;k<n+m;k++){const a=k>=n,i=a?Math.floor((k-n+.5)/m*C.N):Math.floor((k+.5)/n*C.N);if(Math.abs(m35Cx(i)-C.HX)<6.5)continue;const s=a?-1:k%3?1:-1,x=m35Cx(i),e=spawnEnemy(a?'acid':'ant',x,m35Z(x)-s*(a?1.2:1.5));m35Set(e,1,i,s);e.t35=rand(3,16);e.yaw=s>0?Math.PI:0;}}
  let run=0,hunt=0,gu=0;if((B.ot-=dt)<=0){B.ot=1;B.oc={};for(const e of enemies)if(!e.dead&&e.run===m35Run&&e.m35<2&&e.type!=='beetle')for(let k=-1;k<2;k++)B.oc[e.i35+k]=(B.oc[e.i35+k]||0)+1;}
  for(const e of enemies)if(!e.dead&&!e.gone26){if(e.run===m35Run){if(e.type==='beetle'){gu++;if(e.hp<e.maxhp*.42&&S.ph<4)m35Off(e);}else run++;if(S.ph<4&&v.sh&&!e.aggro)e.aggro=true;}else hunt++;}
  // 段階
  if(S.ph===0&&(v.n>=1||v.tl>95))skGo(1);if(S.ph===1&&(v.n>=3||v.tl>225))skGo(2);if(S.ph<3&&S.ph>0&&(v.tl>C.TE-112||S.ph===2&&S.t>20&&v.n>=9))skGo(3);if(S.ph<4&&(v.tl>=C.TE||v.n>=C.NS&&v.tl-v.ct>5))skGo(4);
  if(!v.sh&&S.T>17)v.sh=1;
  // 無線
  f(1,v.sh===1&&S.T>9&&(v.hs>2||S.T>21),()=>skSay(0));f(2,v.f&1&&skQuiet()&&S.T>24,()=>{skSay(1);skSay(2);if(v.n<2)skSay(4);});f(4,v.lt>.1&&v.f&2&&S.ph<4,()=>skSay(5));f(8,v.n>=1,()=>skSay(6,{top:1}));f(16,v.n>=C.OK&&G.time-B.kie<4,()=>skSay(7,{top:1}));
  f(32,S.T>58&&skQuiet()&&this.soba(5),()=>skSay(8));f(64,v.n<C.NS&&S.T>50&&skQuiet()&&this.asai(),()=>skSay(9));f(128,S.ph<4&&C.TE-v.tl<62&&skQuiet(),()=>skSay(11));f(256,v.n>=8&&skQuiet(),()=>skSay(17));f(262144,v.n>=6&&v.n<8&&skQuiet(),()=>skSay(19));f(512,v.n>=12,()=>skSay(18,{top:1}));
  f(1024,skQuiet()&&S.T>30&&Math.hypot(P.pos.x-C.HX,P.pos.z-m35Z(C.HX))<20,()=>skSay(20));f(2048,skQuiet()&&VEH.cur&&VEH.cur.kind==='tank'&&S.T>34,()=>skSay(21));
  // 走る光
  if(S.ph<4&&(v.pt-=dt)<=0&&C.TE-v.tl>14){v.pt=50;v.lt+=1;m35Hikari(1);}
  // 掘る虫は、減った分だけ、北からもどって来る。番の甲虫、おそって来る虫
  if(S.ph<4){const want=skN(S.ph>2?30:23);if((v.re-=dt)<=0){v.re=S.ph>2?1.3:2;if(run<want)this.kita(RND$()<.14?'acid':'ant',S.ph>2?3:run<want*.6?2:1);}
   if(S.ph>1&&(v.be-=dt)<=0){v.be=26;if(gu<Math.max(1,Math.round(skN(1.5)*C.NU[D])))this.kita('beetle',S.t<4?Math.max(1,Math.round(skN(1.5)*C.NU[D])):1,P.pos.x);}
   if(S.ph>0&&(v.wa-=dt)<=0){v.wa=(S.ph>2?24:34)*rand(.85,1.15);const c=Math.max(1,Math.round(skN(S.ph>2?6:S.ph>1?5:4)*C.NU[D]));if(hunt<c*1.6){const w=v.gs++%3;f(4096,w===0,()=>skSay(16,{top:1}));this.osou(w===1?'spider':'wasp',w===1?Math.max(1,c-1):c);}}}
  // 夜明け
  if(S.ph===4&&!v.fin){const ok=v.n>=C.OK;if(ok){if(S.t>3.2)f(8192,1,()=>{for(const e of enemies)if(!e.dead){e.m35=4;e.aggro=false;e.bwind=e.wind=0;e.tgt=P;}});f(16384,S.t>5.2,()=>skSay(13,{cut:1}));f(32768,S.t>6,()=>skSay(12));f(65536,S.t>13.5,()=>{for(const e of enemies)if(!e.dead){e.m35=3;e.hx35=rand(-9,9);}});f(131072,S.t>17,()=>skSay(14));if(S.t>23&&skQuiet()||S.t>34){v.fin=1;skClose();}}
   else{f(8192,S.t>6.5,()=>skSay(15,{cut:1}));if(S.t>15){v.fin=3;S.ev.push([1,()=>{if(SK.D===this&&G.state==='playing'&&!SK.end)endGame(false);}]);}}}
  if((B.tr-=dt)<=0){B.tr=.5;if(NET.host&&(B.dt||(B.tk=(B.tk||0)+1)%4===0)){B.dt=0;hostEv('sk','r',Math.round(v.tl*10),v.n,v.c,m35Str());}}},
 soba(R){for(const e of enemies)if(!e.dead&&e.run===m35Run&&e.m35<3&&Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z)<R)return true;return false;},
 asai(){for(let i=0;i<M35C.N;i++)if(!(SK.v.c>>(i/12|0)&1)&&M35B.T[i]>.12)return true;return false;},
 hit(e){const v=SK.v;v.hs=(v.hs||0)+1;v.sh=1;},
 boom(p,R){const w=m35Z(p.x)-p.z;if(w<-7||w>20||Math.abs(p.x)>160)return;const q=w>3.2&&w<15.5?1:w>-5&&w<=3.2?.5:.32,h=clamp(1.15-(p.y-groundY(p.x,p.z))/R,0,1);m35Fill(p.x,.46*q*h*Math.min(1.25,R/7),R*.9+2.6);},
 sing(){const B=M35B;if(G.state!=='playing'||!B.up)return;const n=performance.now();if(n-(B.ck||0)<400)return;B.ck=n;const k=m35Can();if(k!=='ok'){if(SK.ph<4)toastSafe(k==='none'?'爆薬が無い。土手の箱で補充する':k==='done'?'ここは、もう埋まっている':k==='far'?'爆薬は、溝の土の山に置く':'いまは置けない');return;}B.ch--;const x=P.pos.x+Math.sin(P.yaw)*.8,z=P.pos.z+Math.cos(P.yaw)*.8;toastSafe('爆薬を置いた。4 秒後に爆発する（残り '+B.ch+'）');if(NET.guest){guestEv('sk','x',Math.round(x*10),Math.round(z*10));}else m35Oku(x,z);m35Btn();},
 bgm(){const S=SK;if(S.ph===0||S.ph>3||S.v.fin)return 'silence';let n=0;for(const e of enemies)if(!e.dead&&!e.run)n++;return n>2?(S.ph===3?'crisis':'battle'):S.ph===3?'crisis':'silence';},
 chat:k=>!!M35J[k],
 frame(dt){const B=M35B,S=SK,v=S.v,on=G.state==='playing'||G.state==='win';if(!B.up)return;B.fr++;M35U.uTm.value=G.time%5000;m26SndLoad();m35SndLoad();m35InePut();if(dt>0&&on){if(NET.guest&&S.ph<4)v.tl+=dt;m35Nagare(dt);m35Puls(dt);m35Baku(dt);m35Kuruma(dt);if(B.fr%6===0){m35Toru();m35Btn();}m35Oto();}
  const dim=S.ph>3?(v.n>=M35C.OK?1-.75*nuS(8,16,S.t):1+1.5*nuS(5,8,S.t)):1-.35*Math.min(1,v.n/M35C.OK);M35U.uB.value+=(.060*dim-M35U.uB.value)*Math.min(1,dt*1.5);m35Tooi(on?dt:0);m35Tuchi();m35Sora(dt);m35Sen2(S.ph>3&&v.n>=M35C.OK?S.t-25.5:0);if(G.state==='playing'){m35Fuda(dt);this.mato();}else SKT.L=[];
  if(!B.gt&&S.T>40&&G.state==='playing'){B.gt=1;toastSafe(VR.on?'土の山の上で左スティックを押し込むと、爆薬を置く':MOB?'土の山の上で「爆薬」を押すと、置く':'土の山の上で G キー：爆薬を置く');}},
 // 目じるし：一つめが埋まるまでは、いちばん近い土の山
 mato(){const S=SK,v=S.v;if(v.n>0||S.T<26||S.ph>1){if(M26.goal)skGoal(null);return;}const x=clamp(Math.round((P.pos.x+132)/24),0,11)*24-132;skGoal(x,m35Z(x)-9,'土の山',4.6);},
 gev(k,a){if(k==='x'&&SK.ph<4)m35Oku(a[0]/10,a[1]/10);},
 ev(k,a){const v=SK.v,B=M35B;if(k==='r'){v.tl=a[0]/10;v.n=a[1]|0;v.c=a[2]|0;m35Yomu(a[3]);}else if(k==='n'){v.c=a[1]|0;v.n=a[2]|0;for(let i=a[0]*12;i<a[0]*12+12;i++)B.T[i]=1;m35Mark(a[0]|0);}else if(k==='p')m35Hikari(a[0]|0,1);else if(k==='x')m35Oku(a[0]/10,a[1]/10,1);else if(k==='m')toastSafe(String(a[0]).slice(0,90));},
 save(){const r=x=>Math.round(x*100)/100;return {F:m35Str(),ch:M35B.ch,cb:M35B.cb.map(q=>[r(q.x),r(q.z),r(q.t)]),ru:enemies.filter(e=>!e.dead).map(e=>e.run===m35Run?[e.m35,e.i35|0,e.s35|0,e.b35|0,r(e.bx||0)]:0)};},
 load(R,nt){const S=SK,B=M35B,d=this.st(),v=S.v=Object.assign(d,S.v&&typeof S.v==='object'?S.v:{});if(!B.up)return;v.go=1;B.T.fill(0);m35Yomu(R.F);for(let s=0;s<12;s++)if(v.c>>s&1)for(let i=s*12;i<s*12+12;i++)B.T[i]=1;m35Nagare(0,1);B.ht=0;B.pu=[];if(!nt&&Number.isFinite(R.ch))B.ch=clamp(R.ch|0,0,M35C.CH);for(const q of B.cb.splice(0)){scene.remove(q.m);const j=SKG.L.indexOf(q.L);if(j>=0)SKG.L.splice(j,1);}if(Array.isArray(R.cb))for(const q of R.cb.slice(0,12))if(Array.isArray(q)&&q.every(Number.isFinite)){m35Oku(q[0],q[1],1);B.cb[B.cb.length-1].t=clamp(q[2],0,3.5);}
  if(!NET.guest&&Array.isArray(R.ru)){const E=enemies.filter(e=>!e.dead);R.ru.forEach((q,i)=>{const e=E[i];if(!e||!Array.isArray(q))return;m35Set(e,clamp(q[0]|0,0,4),clamp(q[1]|0,-1,143),clamp(q[2]|0,-1,1));if(e.type==='beetle'){e.b35=q[3]?1:0;e.bx=+q[4]||e.pos.x;}if(e.m35===2)e.m35=0;});}
  if(v.fin===1&&!nt)S.ev.push([4,()=>{if(SK.D===this&&G.state==='playing'&&!SK.end)skClose();}]);if(v.fin===3)S.ev.push([2,()=>{if(SK.D===this&&G.state==='playing')endGame(false);}]);m35Btn();}};
const m35Str=()=>{let s='';const T=M35B.T;for(let i=0;i<144;i++){const q=Math.round(clamp(T[i],0,1)*60);s+=String.fromCharCode(48+q+(q>43?1:0));}return s;};
function m35Yomu(s){if(typeof s!=='string'||s.length!==144)return;const T=M35B.T;for(let i=0;i<144;i++){const c=s.charCodeAt(i)-48;T[i]=clamp((c>43?c-1:c)/60,0,1);}}
// 札：そばの、まだ固まっていない所の、埋まり具合
function m35Fuda(dt){const B=M35B,v=SK.v,L=[];if(SK.ph<4&&!SK.end){const Q=[];for(let s=0;s<12;s++){if(v.c>>s&1)continue;const a=m35Sum(s);if(a<.04)continue;const x=M35C.X0+24*(s+.5),d=Math.hypot(P.pos.x-x,P.pos.z-m35Z(x));if(d<110)Q.push([d,s,a,x]);}Q.sort((a,b)=>a[0]-b[0]);for(const [d,s,a,x] of Q.slice(0,4))L.push({x,y:5.2,z:m35Z(x)-5,t:'埋まり具合',v:Math.min(1,a/.9),hot:0,a:d>90?(110-d)/20:1});}
  const m=B.mk;if(m&&(m.t+=dt)<5){const x=M35C.X0+24*(m.s+.5);L.push({x,y:5.4,z:m35Z(x)-4,t:'埋まった',v:1,hot:0,a:Math.min(1,(5-m.t)/1.2)});}SKT.L=L;}
// ---- 音
const M35S={ld:0,ok:0};
function m35SndLoad(){if(M35S.ld||!AC)return;M35S.ld=1;nuSnd(()=>M35S.ld=0);fetch('fp/nu/snd35.bin').then(r=>{if(!r.ok)throw new Error('snd35');return r.arrayBuffer();}).then(b=>armUnpack(b,(k,q,L)=>{SFX.buf['a_'+k]=q;SFX.off['a_'+k]=0;if(L)ARM.lp[k]=L;})).catch(e=>{M35S.ld=0;console.warn('音35',e);});}
function m35Oto(){const B=M35B,S=SK,c=VR.on?camera.position:P.pos,x=clamp(c.x,-600,600),z=m35Z(x),d=Math.abs(c.z-z);if(S.ph<4||S.t<13)aLoop('m35h','nu_horiL',Math.min(.5,.42*(S.ph>3?Math.max(0,1-S.t/3):1))*(1/(1+d/40)),1,_m31p.set(x,-1,z),22);if(S.ph>3&&S.v.n>=M35C.OK&&S.t>18){const k=Math.min(1,(S.t-18)/9);aLoop('m35k','nu_kaeL',.34*k,1,_m31p.set(c.x+14,0,Math.min(c.z-16,m35E(c.x)-14)),30);}for(const q of B.pu)if(q.a>.03&&Math.abs(q.x-c.x)<420)aLoop('m35p'+(q.d>0?0:1),'nu_hikaL',.9*q.a,1,_m31p.set(q.x,0,m35Z(q.x)),46);}
