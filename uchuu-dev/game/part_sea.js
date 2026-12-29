// ================= 海と川の波 =================
// 前の水は、丸いしみを重ねた 1 枚の絵が、ゆっくり横へずれるだけだった。風の向きにそろった波（いろいろな長さの波を 56 本重ねた絵。つなぎ目はない）を、大きさと向きを変えて 2 枚重ね、
// 別々の速さで動かす。遠くは波がならされる分だけ、面をざらざらにする（太陽の光の道が、細い線にならずに広がる）。岸壁のきわには泡の線が寄せる。
// 映り：スマホと PC はひとつ前のコマの画面（船、クレーン、岸壁。part_wet.js の wtKeep）、見つからない所は空。VR は空の色
const SEAU={w:{value:null},q:1e9};
// 港の海の上か（q は岸壁の x）。弾は地面の高さ 0 で止まるので、海の上では水面（-1.7）にしぶきを上げ、弾の跡、こげ跡、しみは残さない（宙に浮いて見えるため）
function seaAt(x){return MAPTYPE==='port'&&x>SEAU.q;}
function seaTex(){if(SEAU.w.value)return SEAU.w.value;const S=256,R=mulberry32(9091),X=new Float32Array(S*S),Z=new Float32Array(S*S),H=new Float32Array(S*S),TP=Math.PI*2,sn=new Float32Array(S*4),cs=new Float32Array(S*4),W=.5;
  for(let n=0;n<56;n++){const k=3.4+32*Math.pow((n+.5)/56,1.5),a=W+(R()+R()+R()-1.5)*(.75+k*.02),kx=Math.round(Math.cos(a)*k),kz=Math.round(Math.sin(a)*k),q=Math.hypot(kx,kz);if(q<2.5)continue;const A=Math.pow(q,-1.2),f=R()*TP;
    for(let i=0;i<S;i++){const u=TP*kx*i/S,v=TP*kz*i/S+f;sn[i]=Math.sin(u);cs[i]=Math.cos(u);sn[S+i]=Math.sin(v);cs[S+i]=Math.cos(v);}
    for(let j=0,o=0;j<S;j++){const sv=sn[S+j],cv=cs[S+j];for(let i=0;i<S;i++,o++){const s=sn[i]*cv+cs[i]*sv,c=cs[i]*cv-sn[i]*sv;H[o]+=A*s;X[o]+=A*kx*c;Z[o]+=A*kz*c;}}}
  let e=0,h=0;for(let o=0;o<S*S;o++){e+=X[o]*X[o]+Z[o]*Z[o];h+=H[o]*H[o];}e=.16/Math.sqrt(e/(S*S));h=.16/Math.sqrt(h/(S*S));
  const D=new Uint8Array(S*S*4),b=v=>clamp(Math.round(127.5+127.5*v),0,255);for(let o=0;o<S*S;o++){D[o*4]=b(X[o]*e*1.6);D[o*4+1]=b(Z[o]*e*1.6);D[o*4+2]=b(H[o]*h*2);D[o*4+3]=255;}
  const t=SEAU.w.value=new THREE.DataTexture(D,S,S,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=MOB?2:4;t.needsUpdate=true;return t;}
// 波の傾き（xz）と高さ。p＝場所、f＝流れの向きと速さ、k＝強さ
const SEAN=`uniform sampler2D sWv;
vec3 seaW(vec2 p,vec2 f,float T){vec3 a=texture2D(sWv,(p-f*T)/21.).xyz-.5,b=texture2D(sWv,(vec2(p.y,-p.x)-vec2(f.y,-f.x)*T*1.35)/6.7+vec2(.37,T*.013)).xyz-.5;return vec3(a.xy*1.25+vec2(-b.y,b.x)*.85,a.z+b.z*.4);}
`;
// 映り：折り返した先に見えていた物を、ひとつ前のコマの画面から探す
const SEAR=`
#ifndef VRLIT
 if(uWk.x>0.){vec3 wR=inverseTransformDirection(reflect(-geometry.viewDir,normal),viewMatrix);wR.y=max(abs(wR.y),.012);vec4 a=uWp*vec4(vWr,1.),b=uWp*vec4(wR,0.),q;float s=-1.,p=0.,t=1.6;
  for(int i=0;i<8;i++){q=a+b*t;if(max(abs(q.x),abs(q.y))>q.w)break;float d=q.w-textureLod(uWd,q.xy/q.w*.5+.5,0.).g;if(d>0.&&d<2.+t*.4){s=max(p,t-d/max(b.w,.05));break;}p=t;t*=1.9;}
  if(s>0.){q=a+b*s;vec2 u=q.xy/q.w*.5+.5;vec3 c=textureLod(uWt,u,0.).rgb*.5+textureLod(uWt,u+vec2(0.,.012),0.).rgb*.25+textureLod(uWt,u-vec2(0.,.009),0.).rgb*.25;
   radiance=mix(radiance,min(c,vec3(9.)),smoothstep(1.1,.9,max(abs(u.x*2.-1.),u.y*2.-1.)));}}
#endif`;
// 港の海。qx は岸壁の x
function seaFix(m,qx){SEAU.q=qx;m.normalMap=null;m.userData.vrPlain=false;WTU.r=1;const pk=m.customProgramCacheKey;seaTex();m.onBeforeCompile=sh=>{const U=sh.uniforms;U.sWv=SEAU.w;U.sT=NXG.t;U.uWt=WTU.t;U.uWd=WTU.d;U.uWp=WTU.pv;U.uWk=WTU.k;
    sh.vertexShader='varying vec3 vWr;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWr=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader='uniform vec4 sT;varying vec3 vWr;\n#ifndef VRLIT\nuniform sampler2D uWt,uWd;uniform mat4 uWp;uniform vec4 uWk;\n#endif\n'+SEAN+sh.fragmentShader.replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>'+SEAR).replace('#include <normal_fragment_maps>',`
 {float D=length(cameraPosition-vWr),gu=smoothstep(.40,.62,texture2D(sWv,vWr.xz/310.+sT.x*.0011).z);vec3 w=seaW(vWr.xz,vec2(.85,.45),sT.x);
  normal=normalize((viewMatrix*vec4(-w.x*(.55+.65*gu),1.,-w.y*(.55+.65*gu),0.)).xyz);roughnessFactor=mix(.06,.34,smoothstep(10.,420.,D));
  // 岸壁のきわの泡：寄せては返す線と、その外のちぎれた泡
  float q=vWr.x-${qx.toFixed(2)},r=w.z*1.6,e=max(.07,.42+.22*sin(sT.x*.9+vWr.z*.23)+.16*sin(sT.x*1.7-vWr.z*.61)+r*.5),f=(1.-smoothstep(e*.35,e,q))*.75+(1.-smoothstep(.0,.16,abs(q-e*2.1-.35+r)))*.42*smoothstep(-.05,.18,r+.12*sin(vWr.z*.37));
  f=clamp(f,0.,1.)*step(0.,q);diffuseColor.rgb=mix(diffuseColor.rgb*(1.+w.z*.8),vec3(.50,.56,.56),f);roughnessFactor=mix(roughnessFactor,.8,f);}`);};
  m.customProgramCacheKey=()=>'nxsea'+(pk?pk.call(m):'');m.needsUpdate=true;return m;}
seaFn=seaFix;
