// ================= 雨の日の、ぬれた道 =================
// 雨の地図でだけ、地面と道の材質に付ける（晴れや曇りでは、前と同じ計算式のまま）。舗装は水で黒くなり、浅い角度で見るほど、向こうの建物・看板・街灯・空が映る。
// 映る物：スマホと PC は、ひとつ前のコマの画面（光のにじみを作るときに縮めた絵）と、その奥行き（すき間の影を作るときの絵）を使い、地面で折り返した先に何があるかを 2 回たどる。新しい絵を描く回数は増えない。
// VR は画面の絵がないので、街で撮った映りの絵（vrEnv）を使う
const WTU={t:{value:null},d:{value:null},pv:{value:new THREE.Matrix4()},c:{value:new THREE.Vector3()},k:{value:new THREE.Vector4()},n:{value:null}},WETG=new WeakSet(),WETS=new Set();
// くり返せるむらの絵（128 四方）。R 水たまりの形、GBA 粒ごとにばらばらの値
function wtNoise(){if(WTU.n.value)return;const S=128,R=mulberry32(771),d=new Uint8Array(S*S*4),L=[[4,.44],[9,.29],[20,.17],[47,.1]].map(([n,w])=>{const a=Array.from({length:n*n},R),q=(i,j)=>a[(j%n)*n+i%n];return (x,y)=>{x*=n/S;y*=n/S;const i=x|0,j=y|0,f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return w*((q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v);};});
  for(let y=0,o=0;y<S;y++)for(let x=0;x<S;x++){let s=0;for(const f of L)s+=f(x,y);d[o++]=s*255;d[o++]=R()*256;d[o++]=R()*256;d[o++]=R()*256;}
  const t=WTU.n.value=new THREE.DataTexture(d,S,S,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;}
const WTF=`#define VRWET
#undef USE_ENVMAP
uniform sampler2D uWn;uniform vec4 uWk;
#ifdef VRLIT
#define WPOS vVR
#define WTGR 1.7
#else
uniform sampler2D uWt,uWd;uniform mat4 uWp;uniform vec3 uWc;varying vec3 vWw;
#define WPOS vWw
#define WTGR 2.3
#endif
// 雨粒の輪：ます目ごとに 1 つ、広がって消える
vec2 wtRing(vec2 p,float t){vec2 i=floor(p),f=p-i-.5;float h=textureLod(uWn,(i+.5)*.0078125,0.).a,a=fract(t+h),c=floor(t+h);vec2 q=f-(textureLod(uWn,(i+vec2(c*7.,c*3.)+.5)*.0078125,0.).gb-.5)*.52;float r=length(q),e=r-a*.24;return q/max(r,.02)*(sin(e*95.)*exp(-e*e*900.)*(1.-a));}
`;
const WTM=`
 float wG=1.-smoothstep(.0,.03,diffuseColor.g*1.02-max(diffuseColor.r,diffuseColor.b)),wP;
 {vec2 q=WPOS.xz;float n=texture2D(uWn,q*.0217).r*.66+texture2D(uWn,q*.093+.37).r*.34,g=WTGUT;wP=smoothstep(.522,.556,n+g*.07)*wG;}
 diffuseColor.rgb*=mix(1.,mix(.56,.36,wP),wG);`;
const WTE=`{
#ifdef VRLIT
 vec3 wV=vrV;float wD=vrD;
#else
 vec3 wV=cameraPosition-WPOS;float wD=length(wV);wV/=wD;
#endif
 vec3 wr=texture2D(uWn,WPOS.xz*WTGR).gba-.5,wN=vec3(0.,1.,0.);wN.xz+=wr.xy*mix(.11,.012,wP);
 if(wP>.02&&wD<16.){vec2 g=(texture2D(uWn,WPOS.xz*.8+uWk.zw).gb-.5)*.1+wtRing(WPOS.xz*2.3,uWk.y);
#ifndef VRLIT
  g+=wtRing(WPOS.zx*3.1+7.3,uWk.y*1.17);
#endif
  wN.xz+=g*((1.-wD/16.)*.30*wP);}
 wN=normalize(wN);float wF=1.-clamp(dot(wV,wN),0.,1.);wF*=wF*wF*wF*wF;wF=(.02+.98*wF)*mix(.52+wr.z*.3,1.,wP)*wG;
 if(wF>.012){vec3 wR=reflect(-wV,wN),wC;
#ifdef VRLIT
 wC=vrEnv(wR,mix(.36,.12,wP))*mix(vrO,1.,.5);
#else
 wC=uWc;if(uWk.x>0.){vec4 a=uWp*vec4(WPOS,1.),b=uWp*vec4(wR,0.),q;
  // 向こうの建物までの道のりは、街の升目（56m ごとに 20m の通り）から出す。手前の車・人・木は、奥行きの絵を 4 回たどって探す
  vec2 l=mod(WPOS.xz+282.,56.)-2.,e=mix(l+2.,22.-l,step(0.,wR.xz))/max(abs(wR.xz),vec2(.02))*step(l,vec2(22.));float s=clamp(max(e.x,e.y),6.,160.),p=0.,t=1.3;
  for(int i=0;i<4;i++){q=a+b*t;if(t>s||max(abs(q.x),abs(q.y))>q.w)break;float d=q.w-textureLod(uWd,q.xy/q.w*.5+.5,0.).g;if(d>0.&&d<1.+t*.5){s=max(p,t-d/max(b.w,.05));break;}p=t;t*=2.3;}
  q=a+b*s;vec2 u=q.xy/q.w*.5+.5;float h=mix(.05,.006,wP);vec3 c=textureLod(uWt,u,0.).rgb*.4+textureLod(uWt,u+vec2(0.,h),0.).rgb*.32+textureLod(uWt,u-vec2(0.,h*.7),0.).rgb*.28;
  wC=mix(wC,min(c,vec3(9.)),smoothstep(1.3,.96,max(abs(u.x*2.-1.),u.y*2.-1.)));}
#endif
 outgoingLight=mix(outgoingLight,wC,wF);}}
 gl_FragColor = vec4( outgoingLight, diffuseColor.a );`;
// ぬれる材質にする。雨でないときは、元の計算式に戻る（WETU.value を見て、計算式の名前を変える）
function wetify(m){if(!m||!m.isMeshStandardMaterial)return;
  if(!WETG.has(m)){WETG.add(m);const prev=m.onBeforeCompile,pk=m.customProgramCacheKey.bind(m),art=ART_M&&m.map&&m.map.image===ART_M.map.image,int=m===INT_M||m===INT_B||(rdFn&&m===RDM);if(m.userData.vrPlain===undefined)m.userData.vrPlain=prev===THREE.Material.prototype.onBeforeCompile;
    // 縁石のきわ：水がたまる
    const G=int?'0.':art?'smoothstep(1.1,.1,min(abs(vUv.x-.105),abs(vUv.x-.895))*20.)':'smoothstep(1.,.1,min(min(abs(abs(mod(q.x+280.,56.)-10.)-3.3),abs(abs(mod(q.y+280.,56.)-10.)-3.3)),1.))';
    m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);if(!(WETU.value>0))return;const U=sh.uniforms;U.uWn=WTU.n;U.uWk=WTU.k;U.uWt=WTU.t;U.uWd=WTU.d;U.uWp=WTU.pv;U.uWc=WTU.c;
      sh.vertexShader='#ifndef VRLIT\nvarying vec3 vWw;\n#endif\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n#ifndef VRLIT\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvWw=(modelMatrix*q).xyz;}\n#endif');
      sh.fragmentShader=WTF+sh.fragmentShader.replace('#include <roughnessmap_fragment>',WTM.replace('WTGUT',G)+'\n#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.8,wG);').replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',WTE);};
    m.customProgramCacheKey=()=>(WETU.value>0?(int?'wet0|':art?'wet1|':'wet2|'):'')+pk();}
  if(WETU.value>0&&!WETS.has(m)){WETS.add(m);m.needsUpdate=true;}}
// 天気が決まったとき
function wtSet(on){if(!on){if(WETU.value>0){WETU.value=0;for(const m of WETS)m.needsUpdate=true;WETS.clear();}WTU.k.value.x=0;WTU.t.value=WTU.d.value=null;WTU.r=MAPTYPE==='gorge'||MAPTYPE==='port'?1:0;return;}
  WETU.value=1;wtNoise();if(groundMesh)wetify(groundMesh.material);const im=ART_M&&ART_M.map&&ART_M.map.image;if(rdFn)wetify(RDM);
  worldGroup.traverse(o=>{const m=o.material;if(o.isMesh&&m&&!Array.isArray(m)&&(m===ART_M||m===INT_M||m===INT_B||GDW.has(m)||(im&&m.map&&m.map.image===im)))wetify(m);});}
// 雨粒の輪と水面のふるえの時計（毎コマ）
function wtTick(){const K=WTU.k.value,t=performance.now()/1000,j=Math.floor(t*14);K.y=t*1.7%512;K.z=(j*.37)%1;K.w=(j*.61)%1;}
// 1 コマ描き終わったあと：この画面と奥行きを、次のコマの映りに使う
function wtKeep(t,d){const K=WTU.k.value;K.x=1;WTU.t.value=t;WTU.d.value=d;WTU.pv.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);const A=REALU.fxA;WTU.c.value.set(A.x,A.y,A.z);}
