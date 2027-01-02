// ================= 手に持つ銃と腕：専用の描き方 =================
// 色・凹凸・粗さは焼き付けた絵から読み、太陽、空と地面の明かり、まわりの景色の映り込み、銃と腕どうしの影で描く
const FPU={tE:{value:null},uSun:{value:new THREE.Color(1,1,1)},uSunDir:{value:new THREE.Vector3(.4,.8,.3)},uSky:{value:new THREE.Color(.5,.6,.7)},uGnd:{value:new THREE.Color(.3,.25,.2)},uFl:{value:new THREE.Color(0,0,0)},uFlP:{value:new THREE.Vector3()},uExp:{value:1},uEnv:{value:1},tS:{value:null},uSM:{value:new THREE.Matrix4()},uDepth:{value:0},uSh:{value:1}};
const FP_VS=`attribute vec4 tg;varying vec2 vU;varying vec3 vP,vN,vT;varying float vH;varying vec4 vS;uniform mat4 uSM;
#ifdef PARTS
attribute float pt;uniform mat4 uPart[7];
#endif
#include <common>
#include <skinning_pars_vertex>
void main(){vU=uv;vH=tg.w;vec3 transformed=position,objectNormal=normal,ot=tg.xyz;
#ifdef PARTS
int k=int(pt+.5);mat4 pm=k==0?uPart[0]:k==1?uPart[1]:k==2?uPart[2]:k==3?uPart[3]:k==4?uPart[4]:k==5?uPart[5]:uPart[6];transformed=(pm*vec4(transformed,1.)).xyz;mat3 p3=mat3(pm);objectNormal=p3*objectNormal;ot=p3*ot;
#endif
#include <skinbase_vertex>
#ifdef USE_SKINNING
mat4 skM=mat4(0.);skM+=skinWeight.x*boneMatX;skM+=skinWeight.y*boneMatY;skM+=skinWeight.z*boneMatZ;skM+=skinWeight.w*boneMatW;skM=bindMatrixInverse*skM*bindMatrix;objectNormal=(skM*vec4(objectNormal,0.)).xyz;ot=(skM*vec4(ot,0.)).xyz;
#endif
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vP=w.xyz;mat3 m3=mat3(modelMatrix);vN=m3*objectNormal;vT=m3*ot;vH*=sign(dot(cross(m3[0],m3[1]),m3[2]));vS=uSM*w;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FP_FS=THREE.ShaderChunk.vr_pars+`uniform highp sampler2DShadow vrTS;uniform mat4 vrShM;uniform vec4 vrShK;uniform sampler2D tC,tN,tM,tS;uniform samplerCube tE;uniform vec3 uSun,uSunDir,uSky,uGnd,uFl,uFlP,uTint;uniform float uExp,uEnv,uDepth,uSh,uEmi;varying vec2 vU;varying vec3 vP,vN,vT;varying float vH;varying vec4 vS;
#include <packing>
float sh1(vec2 u,float z){return step(z,unpackRGBAToDepth(texture2D(tS,u)));}
float shad(){vec3 s=vS.xyz/vS.w*.5+.5;if(s.x<.01||s.y<.01||s.x>.99||s.y>.99||s.z>.999)return 1.;const float e=1./1024.;float z=s.z-.0035;vec2 f=fract(s.xy*1024.-.5),b=(floor(s.xy*1024.-.5)+.5)*e;
 float a0=sh1(b+vec2(0.,0.),z),a1=sh1(b+vec2(e,0.),z),a2=sh1(b+vec2(0.,e),z),a3=sh1(b+vec2(e,e),z);float p=mix(mix(a0,a1,f.x),mix(a2,a3,f.x),f.y);
 float q=sh1(b+vec2(-1.6*e,.6*e),z)+sh1(b+vec2(2.4*e,.8*e),z)+sh1(b+vec2(.4*e,-1.7*e),z)+sh1(b+vec2(.7*e,2.5*e),z);return p*.5+q*.125;}
vec3 lin(vec3 c){return c*(c*(c*.305306011+.682171111)+.012522878);}
void main(){if(uDepth<.5){float cd=distance(cameraPosition,vP);if(cd<.075){vec2 gp=mod(gl_FragCoord.xy,4.);float di=mod(gp.x*5.+gp.y*7.+floor(gp.x*.5)*3.,16.)/16.+.03;if(di>(cd-.052)/.023)discard;}}if(uDepth>.5){gl_FragColor=packDepthToRGBA(gl_FragCoord.z);return;}
 vec3 c=lin(texture2D(tC,vU).rgb)*uTint,q=texture2D(tN,vU).rgb,m=texture2D(tM,vU).rgb;vec3 n=normalize(vN),t=normalize(vT-n*dot(vT,n)),b=cross(n,t)*vH;vec2 xy=q.xy*2.-1.00392;vec3 N=normalize(t*xy.x+b*xy.y+n*sqrt(max(.04,1.-dot(xy,xy))));
 vec3 V=normalize(cameraPosition-vP);float nv=max(dot(N,V),.03);vec3 dN=fwidth(n);float r=clamp(sqrt(q.z*q.z+min(dot(dN,dN)*.35,.12)),.08,1.),a=r*r,me=m.g,ao=m.r;vec3 f0=mix(vec3(.04),c,me),df=c*(1.-me);
 vec3 col=vec3(0.);float nl=dot(N,uSunDir);if(nl>0.){vec3 H=normalize(uSunDir+V);float nh=max(dot(N,H),0.),lh=max(dot(uSunDir,H),0.),a2=a*a,d=nh*nh*(a2-1.)+1.,D=a2/(d*d),k=a*.5,G=.25/((nl*(1.-k)+k)*(nv*(1.-k)+k));vec3 F=f0+(1.-f0)*pow(1.-lh,5.);float s=uSh*smoothstep(0.,.12,dot(n,uSunDir));if(s>.01){vec3 wc=(vrShM*vec4(vP+uSunDir*.12,1.)).xyz;s*=texture(vrTS,wc);if(s>.01)s*=shad();}col+=(df+min(D*G,24.)*F)*uSun*(nl*s);}
 col+=df*mix(uGnd,uSky,N.y*.5+.5)*ao;
 vec3 R=reflect(-V,N);float hz=clamp(1.+dot(R,n)*1.4,0.,1.);vec3 e=textureLod(tE,R,r*6.6).rgb;e*=e*8.;vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04),z=r*c0+c1;float a4=min(z.x*z.x,exp2(-9.28*nv))*z.x+z.y;vec2 AB=vec2(-1.04,1.04)*a4+z.zw;float so=clamp(pow(nv+ao,2.*r+.4)-1.+ao,0.,1.);col+=e*uEnv*(f0*AB.x+AB.y)*so*hz;
 if(uFl.r>.001){vec3 l=uFlP-vP;float d2=dot(l,l);l*=inversesqrt(d2);float w=max(dot(N,l),0.);vec3 H=normalize(l+V);float nh=max(dot(N,H),0.),d=nh*nh*(a*a-1.)+1.;col+=(df+min(a*a/(d*d)*.25/(a+.1),8.)*f0)*uFl*(w/(d2+.04));}
 col+=c*m.b*uEmi;gl_FragColor=vec4(vrOut(col),1.);}`;
function fpMat(tex,skin){const d={};if(!skin)d.PARTS=1;const m=new THREE.ShaderMaterial({defines:d,skinning:!!skin,uniforms:Object.assign({tC:{value:tex.c},tN:{value:tex.n},tM:{value:tex.m},uTint:{value:new THREE.Color(1,1,1)},uEmi:{value:2.2}},FPU),vertexShader:FP_VS,fragmentShader:FP_FS,toneMapped:false,extensions:{derivatives:true}});if(!skin)m.uniforms.uPart={value:Array.from({length:7},()=>new THREE.Matrix4())};return m;}
// 送ったら、読んだ絵を返す（txFree、patch_mem.py）。面の向き（_n）・つや（_m）・細かな模様（_d）はすぐ。色（_c）は、sRGB に直されてから。f は、色も直さずに使う物（銃と手）
function fpTex(u,an,f){return new Promise((ok,ng)=>new THREE.TextureLoader().load(u,t=>{t.flipY=false;t.anisotropy=an||4;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;ok(txFree(t,f||/[nmd]\.jpg/.test(u)?1:0));},undefined,ng));}
function fpGeo(buf){const dv=new DataView(buf),n=dv.getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));let o=4+n;const g=new THREE.BufferGeometry(),v=h.v,P=new Int16Array(buf,o,v*4);o+=v*8;const N=new Int8Array(buf,o,v*4);o+=v*4;const T=new Int8Array(buf,o,v*4);o+=v*4;const U=new Uint16Array(buf,o,v*2);o+=v*4;
 const p=new Float32Array(v*3),q=new Uint8Array(v);for(let i=0;i<v;i++){for(let k=0;k<3;k++)p[i*3+k]=P[i*4+k]/32767*h.s+h.c[k];q[i]=P[i*4+3];}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));const ni=new THREE.InterleavedBuffer(N,4),ti=new THREE.BufferAttribute(T,4,true);g.setAttribute('normal',new THREE.InterleavedBufferAttribute(ni,3,0,true));g.setAttribute('tg',ti);g.setAttribute('uv',new THREE.BufferAttribute(U,2,true));
 if(h.bones){const B=new Uint8Array(buf,o,v*4);o+=v*4;const W=new Uint8Array(buf,o,v*4);o+=v*4;g.setAttribute('skinIndex',new THREE.BufferAttribute(B,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4,true));}else g.setAttribute('pt',new THREE.BufferAttribute(q,1));
 g.setIndex(new THREE.BufferAttribute(h.i32?new Uint32Array(buf,o,h.i):new Uint16Array(buf,o,h.i),1));g.computeBoundingSphere();return {g,h};}
async function fpLoad(base,k,skin){const [b,c,n,m]=await Promise.all([fetch(base+k+'.bin').then(r=>{if(!r.ok)throw new Error(k);return r.arrayBuffer();}),fpTex(base+k+'_c.jpg',4,1),fpTex(base+k+'_n.jpg'),fpTex(base+k+'_m.jpg')]);const {g,h}=fpGeo(b);return {g,h,mat:fpMat({c,n,m},skin)};}
// ---- 腕：骨組み、指の形、ひじの位置合わせ
const FXQ=[new THREE.Quaternion(),new THREE.Quaternion(),new THREE.Quaternion()],FXV=Array.from({length:10},()=>new THREE.Vector3()),FXM=[new THREE.Matrix4(),new THREE.Matrix4()];
// 指の曲げ（度）：[親指3, 人さし指4, 中指4, 薬指4, 小指4]。各指は [手のひらの骨, つけ根, 第2, 第1]。sp＝指の開き、tr＝親指の向き
const FPOSE={
 rest:{f:[[0,4,6],[0,8,10,6],[0,12,14,8],[0,16,18,10],[0,20,20,12]],sp:[0,0,0,0],tr:[0,0,0]},
 fist:{f:[[8,18,30],[4,62,78,42],[4,66,80,44],[5,68,80,44],[8,68,76,42]],sp:[0,0,0,0],tr:[0,-14,0]},
 point:{f:[[8,16,24],[0,2,2,2],[4,64,80,44],[5,66,80,44],[8,68,76,42]],sp:[0,0,0,0],tr:[0,-10,0]},
 grip:{f:[[2,8,14],[0,16,30,14],[4,50,62,30],[5,54,60,28],[8,56,56,26]],sp:[4,0,-1,-2],tr:[0,-6,0]},
 trig:{f:[[2,8,14],[0,22,46,24],[4,50,62,30],[5,54,60,28],[8,56,56,26]],sp:[4,0,-1,-2],tr:[0,-6,0]},
 cup:{f:[[0,2,4],[2,26,34,16],[2,30,36,18],[2,32,36,18],[4,34,34,18]],sp:[2,0,-1,-3],tr:[0,10,0]},
 ball:{f:[[2,6,14],[0,30,40,24],[2,34,42,26],[2,36,42,26],[4,38,38,24]],sp:[5,1,-2,-6],tr:[0,0,0]},
 spade:{f:[[25,15,15],[3,48,66,10],[4,66,38,56],[5,63,52,32],[8,60,70,10]],sp:[1,0,0,-1],tr:[0,10,0]},
 press:{f:[[30,15,10],[3,48,66,10],[4,66,38,56],[5,63,52,32],[8,60,70,10]],sp:[1,0,0,-1],tr:[0,20,0]},
 hook:{f:[[0,6,10],[0,28,70,48],[0,30,72,50],[0,32,70,48],[0,34,66,44]],sp:[2,0,0,-2],tr:[0,6,0]}};
class FPArm{
 constructor(a,mat,side){const B=a.h.bones,b=this.b=B.map(q=>{const o=new THREE.Bone();o.name=q.n;return o;});this.h=a.h;this.side=side;B.forEach((q,i)=>{const p=q.p<0?[0,0,0]:B[q.p].x;b[i].position.set(q.x[0]-p[0],q.x[1]-p[1],q.x[2]-p[2]);if(q.p>=0)b[q.p].add(b[i]);});
  const m=this.m=new THREE.SkinnedMesh(a.g,mat);m.add(b[0]);m.bind(new THREE.Skeleton(b,B.map(q=>new THREE.Matrix4().makeTranslation(-q.x[0],-q.x[1],-q.x[2]))),new THREE.Matrix4());m.frustumCulled=false;this.g=new THREE.Group();this.g.add(m);this.g.scale.x=side; // side=-1 は左手（鏡写し）
  this.ax=B.map(q=>new THREE.Vector3(...q.a));this.cur=new Float32Array(23);this.to=new Float32Array(23);this.pole=new THREE.Vector3(0,1,0);this.pose('rest',null,0,1);}
 enc(p,o){let k=0;for(const f of p.f)for(const v of f)o[k++]=v;for(const v of p.sp)o[k++]=v;return o;} // 3+4*4+4=23
 pose(a,b,t,s){const A=FPOSE[a];this.enc(A,this.to);if(b&&t>0){const q=this.enc(FPOSE[b],new Float32Array(23));for(let i=0;i<23;i++)this.to[i]+=(q[i]-this.to[i])*t;}this.tr=A.tr;const c=this.cur,k=Math.PI/180;for(let i=0;i<23;i++)c[i]+=(this.to[i]-c[i])*s;
  const S=(i,d,sp)=>{const q=this.b[i].quaternion;q.setFromAxisAngle(this.ax[i],d*k);if(sp){FXQ[0].setFromAxisAngle(FXV[9].set(1,0,0),sp*k);q.premultiply(FXQ[0]);}};
  if(!this.tq)this.tq=new THREE.Vector3();this.tq.x+=(A.tr[0]-this.tq.x)*s;this.tq.y+=(A.tr[1]-this.tq.y)*s;S(1,c[0]);FXQ[0].setFromAxisAngle(FXV[9].set(0,1,0),this.tq.y*k);this.b[1].quaternion.premultiply(FXQ[0]);S(2,c[1]);S(3,c[2]);for(let f=0;f<4;f++){const j=4+f*4,o=3+f*4;S(j,c[o]);S(j+1,c[o+1],c[19+f]);S(j+2,c[o+2]);S(j+3,c[o+3]);}}
 // 肩の位置（世界）に合わせて、ひじの場所を決める
 ik(sh,pole){const g=this.g,M=FXM[0].copy(this.m.matrixWorld).invert(),S=FXV[0].copy(sh).applyMatrix4(M),L=this.h.LF,U=this.h.LU+.03;let d=S.length();const mx=L+U-.004,mn=.16;if(d>mx){S.multiplyScalar(mx/d);d=mx;}else if(d<mn){S.multiplyScalar(mn/Math.max(d,1e-4));d=mn;}
  const n=FXV[1].copy(S).divideScalar(d),a=(L*L-U*U+d*d)/(2*d),r=Math.sqrt(Math.max(0,L*L-a*a));const po=FXV[2].copy(pole).transformDirection(M);po.addScaledVector(n,-po.dot(n)).normalize();const st=FXV[3].set(0,0,-1);st.addScaledVector(n,-st.dot(n));po.multiplyScalar(.55).add(st);if(po.lengthSq()<1e-5)po.copy(pole);po.addScaledVector(n,-po.dot(n)).normalize();
  const E=FXV[4].copy(n).multiplyScalar(a).addScaledVector(po,r),f=FXV[5].copy(E).normalize(),u=FXV[6].copy(S).sub(E).normalize();
  this.b[20].quaternion.setFromUnitVectors(FXV[7].set(0,0,-1),f);const Zv=FXV[7].copy(f).negate(),Y=FXV[8].copy(u).addScaledVector(f,-u.dot(f)),yl=Y.length();if(yl<.12)Y.addScaledVector(FXV[9].copy(po).negate(),.12);Y.normalize();const X=FXV[9].crossVectors(Y,Zv).normalize();Y.crossVectors(Zv,X);
  const bk=this.b;bk[23].position.copy(E);bk[23].quaternion.setFromRotationMatrix(FXM[1].makeBasis(X,Y,Zv));bk[21].quaternion.copy(bk[20].quaternion).slerp(bk[23].quaternion,1/3);bk[22].quaternion.copy(bk[20].quaternion).slerp(bk[23].quaternion,2/3);bk[24].quaternion.setFromAxisAngle(FXV[2].set(1,0,0),Math.atan2(u.dot(Y),u.dot(f))-this.h.bend);}
}
// 右手を、銃の握りに合わせて置く（銃の座標）
function fpGripHand(g,o){const th=o&&o.th!=null?o.th:.36,c=Math.cos(th),s=Math.sin(th),h=o&&o.h||[.0300,.0000,.0660],p=o&&o.p||[0,.0090,-.0155],y=h[1]*c-h[2]*s,z=h[1]*s+h[2]*c;g.position.set(p[0]-h[0],p[1]-y,p[2]-z);g.rotation.set(th,0,0);}

// 左手：銃を下から支える（cup）、縦の握りをつかむ（vfg）。z は支える場所
function fpSupHand(g,sup,z){const e=FXM[1],a=FXV[0],b=FXV[1],c=FXV[2];
  if(sup.t==='vfg'){const th=.10,y=.0;g.rotation.set(th,0,0);const cc=Math.cos(th),ss=Math.sin(th),h=[.0290,.004,.0640];g.position.set(h[0],sup.y+.012-(h[1]*cc-h[2]*ss),z-(h[1]*ss+h[2]*cc));return;}
  const tilt=.32,fw=.86;c.set(-Math.cos(fw)*Math.cos(tilt),Math.cos(fw)*Math.sin(tilt)*.55,Math.sin(fw)).normalize();a.set(Math.sin(tilt)*.9,-Math.cos(tilt),0);a.addScaledVector(c,-a.dot(c)).normalize();b.crossVectors(c,a);e.makeBasis(a,b,c);g.quaternion.setFromRotationMatrix(e); // a=手の甲の向き b=親指 c=指先
  const q=FXV[3].set(-.0145,-.004,.0560).applyQuaternion(g.quaternion);g.position.set(.0060-q.x,sup.y-q.y,z-q.z);}
