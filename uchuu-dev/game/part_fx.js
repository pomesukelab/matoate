// ---- 爆発と煙。流れの計算で作ったコマの絵（自作）を板に貼り、太陽の向きに合わせて 6 方向の明るさを組み合わせる
// XF：VR 用（絵は 1 コマ 256px）。XP：スマホと PC 用（同じ絵を 192px に縮めた物。asset/fx/pack_p.py）。粒の一覧 XF.list と動かし方は同じ
const XF={t:0,ok:false,max:120,list:[],m:null,A:null,B:null,C:null,acc:0,wind:new V3(.7,0,.35),ord:[]},XP={t:0,ok:false,m:null,w:0,g:3.2},xfOn=()=>VR.on?XF.ok:XP.ok;
function xfLoad(){if(XF.t)return;XF.t=1;const L=async(u,fl)=>{const b=await (await fetch(u)).blob(),i=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none',imageOrientation:'flipY'}),t=new THREE.Texture(i);t.flipY=false;t.premultiplyAlpha=false;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;};
  Promise.all([L('fp/x/fx_a.webp'),L('fp/x/fx_b.jpg')]).then(([a,b])=>xfInit(a,b)).catch(()=>{XF.t=0;});}
function xfGeo(){if(XF.g)return XF.g;const g=XF.g=new THREE.InstancedBufferGeometry(),n=XF.max;g.setAttribute('position',new THREE.Float32BufferAttribute([1,1,0,1,1,1,-1,1,1,-1,1,0,-1,-1,0,-1,-1,1,1,-1,1,1,-1,0],3));g.setIndex([0,1,2,0,2,3,0,3,4,0,4,7,7,4,5,7,5,6]);
  for(const k of ['A','B','C']){const q=XF[k]=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);q.setUsage(THREE.DynamicDrawUsage);g.setAttribute('i'+k,q);}g.instanceCount=0;g.userData.keep=true;return g;}
const XF_VS=`attribute vec4 iA,iB,iC;uniform vec3 xH,fxSun;varying vec2 vU;varying vec4 vB;varying vec3 vT,vLl;varying float vG;
#ifdef VRLIT
#include <fog_pars_vertex>
#else
uniform vec3 realSunDir,fxA,fxS;uniform vec4 realFogA,realFogB,realFogC;uniform float fogNear,fogFar;varying vec4 vF,vC;varying float vD;
#endif
void main(){vec3 F=xH-iA.xyz;F/=max(length(F),.001);vec3 X=normalize(vec3(F.z+.00001,0.,-F.x)),Y=cross(F,X);float c=cos(iB.x),s=sin(iB.x);vec3 X2=X*c+Y*s,Y2=Y*c-X*s;float S=abs(iA.w),fl=sign(iA.w);
 // 絵のないふちは、はじめから描かない（四角の半分以上は、すけていて何も無い）。板は八角形で、コマごとに、その絵がちょうど入る大きさにする。E＝幅、上、下、ななめ（絵のまん中から）。絵を作り直したら asset/fx/fuchi.py で確かめる
 bool K=iB.y<36.;float n=K?iB.y:iB.y-36.;vec4 E=K?vec4(.428,.533,.486-.003*max(n-10.,0.),.672)-vec4(.228,.515,.13,.232)*exp(-n*vec4(.22,.072,.5,.33)):vec4(.441,.39,.466,.668)-vec4(.1,.145,.035,.1)*exp(-n*vec4(.9,.5,1.5,.75));
 float h=position.y>0.?E.y:E.z;vec2 u=(position.z>.5?vec2(min(E.x,E.w-h),h):vec2(E.x,min(h,E.w-E.x)))*position.xy;
 vec3 P=iA.xyz+(X2*u.x+Y2*(u.y+(K?.185:.1)))*S;vU=vec2(u.x*fl+.5,u.y+.5);vB=iB;vT=iC.rgb;vLl=vec3(dot(fxSun,X2)*fl,dot(fxSun,Y2),dot(fxSun,F));vG=(P.y-iC.a)/(S*.10+.05);
 vec4 mvPosition=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*mvPosition;
 // 火の玉と煙には厚み H があるとみなして、奥行きだけを手前に置く（横のビルの壁で、板がまっすぐ切れて見えていた）。VR は、離れた火の玉だけ
 float d=-mvPosition.z,H=K?min(S*.17,4.5):min(S*.12,2.);
#ifdef VRLIT
 H*=K?clamp((d-8.)/16.,0.,1.):0.;
#endif
 H=min(H,d*.6);if(d>.1)gl_Position.z=(projectionMatrix[3][2]/(d-H)-projectionMatrix[2][2])*d;
#ifdef VRLIT
#include <fog_vertex>
#else
 vD=1./max(H,.01);
 // スマホと PC：1 枚の中で変わらない物（絵のます 2 つ、光の向き）と、かすみ（式は fog_fragment と同じ）は、画素ごとではなく、板の角で計算する
 {float f=floor(iB.y),m=min(f+1.,K?35.:47.);vC=vec4(mod(f,8.),floor(f*.125+.001),mod(m,8.),floor(m*.125+.001));vB.y=iB.y-f;vB.x=d;vLl=normalize(vLl);
  if(iB.w>0.){vec3 p=vLl*vLl;vT*=fxS*(p.x*.64+p.y*(vLl.y>0.?.65:.23)+p.z*(vLl.z>0.?.95:.27))+fxA*.52;vLl=iC.rgb*fxA*.34;} // 火の板は、光の向きの絵を読まない。向きごとの明るさの平均をここで計算し、手前からの光（xb の青）だけで濃淡を付ける
  vec3 V=P-cameraPosition;d=length(V);float b=max(realFogA.y,1e-4),y=clamp(V.y*b,-30.,30.),k=abs(y)>1e-3?(1.-exp(-y))/y:1.,O=realFogA.x*exp(-clamp((cameraPosition.y-realFogA.z)*b,-30.,30.))*k*max(d-realFogA.w,0.);
  vF=vec4(realFogB.rgb+realFogC.rgb*pow(max(dot(V/max(d,1e-3),realSunDir),0.),7.),1.-(1.-smoothstep(fogNear,fogFar,d)*realFogB.w)*exp(-O));}
#endif
}`;
// スマホと PC 用。絵は 2 枚（すけ具合も色の成分に入れてある）：xa＝右・上・左からの光、xb＝火・すけ具合・手前からの光。向こう側からの光は、うすい所ほど明るいとみなす
function xpLoad(){if(XP.t||QUEST)return;XP.t=1;const L=async u=>{const q=await fetch(u);if(!q.ok)throw 0;const t=new THREE.Texture(await createImageBitmap(await q.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'}));t.flipY=false;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return txFree(t,1);};
  Promise.all([L('fp/x/fxp_a.webp'),L('fp/x/fxp_b.webp')]).then(([a,b])=>{const m=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog,REALFOGU]),{xa:{value:a},xb:{value:b},xG:{value:3},xD:{value:null},xS:{value:new THREE.Vector2()},xH:{value:new V3()},fxSun:{value:REALU.sunDir},fxA:{value:REALU.fxA},fxS:{value:REALU.fxS}}),transparent:true,depthWrite:false,fog:true,vertexShader:XF_VS,
    fragmentShader:`uniform sampler2D xa,xb;uniform highp sampler2D xD;uniform vec3 fxA,fxS;uniform vec2 xS;uniform float xG;varying vec2 vU;varying vec4 vB;varying vec3 vT,vLl;varying float vG,vD;varying vec4 vF,vC;
void main(){float b=vB.y;vec2 u=vec2(vU.x,1.-vU.y),K=vec2(.125,.1666667),p0=(vC.xy+u)*K,p1=(vC.zw+u)*K;
 vec3 q=mix(texture2D(xb,p0).rgb,texture2D(xb,p1).rgb,b);float al=clamp(q.g*1.04-.02,0.,1.)*vB.z*clamp(vG,0.,1.);if(al<.006)discard;
 // 壁・地面・物に近い所をぼかす。xD は、ひとつ前のコマの奥行き（すき間の影の絵の緑。目からの距離 m、空は 0）。板よりずっと手前の値は、動いた物の残りなので使わない
 float z=(texelFetch(xD,ivec2(gl_FragCoord.xy*xS),0).g-vB.x)*vD+1.;if(z>-.35){al*=clamp(z,0.,1.);if(al<.006)discard;}
 vec3 c;
 if(vB.w>0.){float e=q.r*q.r*vB.w,k=clamp(e*3.3,0.,1.),j=clamp((e-.3)*1.6,0.,1.);c=(vT*q.b+vLl)*(1.-.72*clamp(e*5.,0.,1.));c+=mix(mix(vec3(1.,.15,.01),vec3(1.,.36,.035),k),vec3(1.,.72,.32),j)*e*sqrt(sqrt(sqrt(e)))*xG;}
 else{vec3 a=mix(texture2D(xa,p0).rgb,texture2D(xa,p1).rgb,b),l=vLl,p=l*l;float s=p.x*(l.x>0.?a.r:a.b)+p.y*(l.y>0.?a.g:.2)+p.z*(l.z>0.?q.b:.5*(a.r+a.b)*(1.-.6*q.g));c=vT*(fxS*s*.95+fxA*(.34+.46*a.g+.2*q.b));}
 gl_FragColor=vec4(mix(c,vF.rgb,vF.a),al);
}`}),o=XP.m=new THREE.Mesh(xfGeo(),m);o.frustumCulled=false;o.renderOrder=4;o.visible=false;o.name='boom';scene.add(o);XP.ok=true;XP.w=3;xfDots();}).catch(()=>{XP.t=2;});}
function xfInit(a,b){
  const g=xfGeo();
  const m=new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,REALFOGU,{xa:{value:null},xb:{value:null},xG:{value:9}}]),transparent:true,depthWrite:false,fog:true,
    vertexShader:XF_VS,
    fragmentShader:`uniform sampler2D xa,xb;uniform vec3 fxA,fxS;uniform float xG;varying vec2 vU;varying vec4 vB;varying vec3 vT,vLl;varying float vG;
#include <fog_pars_fragment>
void main(){float f=floor(vB.y),b=vB.y-f,h=min(f+1.,vB.y<36.?35.:47.);vec2 u=clamp(vU,.006,.994),K=vec2(.125,.1666667),p0=(vec2(mod(f,8.),5.-floor(f*.125+.001))+u)*K,p1=(vec2(mod(h,8.),5.-floor(h*.125+.001))+u)*K;
 vec4 a=mix(texture2D(xa,p0),texture2D(xa,p1),b);float al=a.a*vB.z*clamp(vG,0.,1.);if(al<.004)discard;vec3 e=mix(texture2D(xb,p0).rgb,texture2D(xb,p1).rgb,b);
 vec3 l=normalize(vLl),p=max(l,0.),n=max(-l,0.);p*=p;n*=n;float s=p.x*a.r+n.x*a.g+p.y*a.b+n.y*e.g+p.z*e.r+n.z*e.g;
 vec3 c=vT*(fxS*s*.95+fxA*(.34+.46*a.b+.2*e.r));
 if(vB.w>0.){float q=e.b*e.b*vB.w,k=clamp(q*3.3,0.,1.),j=clamp((q-.3)*1.6,0.,1.);c*=1.-.72*clamp(q*5.,0.,1.);c+=mix(mix(vec3(1.,.15,.01),vec3(1.,.36,.035),k),vec3(1.,.76,.36),j)*pow(q,1.12)*xG;}
 gl_FragColor=vec4(c,al);
#include <fog_fragment>
}`});
  const U=m.uniforms;U.xa.value=a;U.xb.value=b;U.xH={value:new V3()};U.fxSun={value:REALU.sunDir};U.fxA={value:REALU.fxA};U.fxS={value:REALU.fxS};
  const o=XF.m=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=4;o.visible=false;scene.add(o);XF.ok=true;xfDots();}
function xfAdd(o){const L=XF.list;if(L.length>=XF.max-2){let w=0,v=-1;for(let i=0;i<L.length;i++){const q=L[i],k=(q.k?1:0)+Math.max(0,q.age)/q.life;if(k>v){v=k;w=i;}}L.splice(w,1);}
  o.age=-(o.delay||0);o.drag=o.drag||0;o.rise=o.rise||0;o.spin=o.spin||0;o.heat=o.heat||0;o.fl=RND$()<.5?1:-1;if(o.gy===undefined)o.gy=groundY(o.x,o.z);L.push(o);return o;}
function xpDepth(d,S){const m=XP.m;if(!m)return;const U=m.material.uniforms,k=!!d&&m.visible;U.xD.value=k?d.texture:null;U.xS.value.set(k?d.width/S.width:0,k?d.height/S.height:0);} // 奥行きの絵を渡す（場面を描く直前に渡し、描いたら外す）
const xfN=n=>Math.max(1,Math.round(n*clamp(VW.dq||1,.5,1.15)));
// スマホと PC（V=false）は、画面が小さくて的がかくれやすいので、煙と砂ぼこりを小さく、うすく、早く消す（描く画素も減る）
function xfBoom(p,R){const V=VR.on,gy=groundY(p.x,p.z),low=p.y-gy<R*.6,k=R/8,big=R>6.5,w=V?1:.74,l=V?1:.62;
  if(V)addFX(GLOW,p.x,p.y+.8,p.z,0,0,0,R*1.5,R*2.4,.16,'flash');else addFX(GLOW,p.x,p.y+.8,p.z,0,0,0,R*.7,R*1.3,.09,'flash');
  xfAdd({k:0,x:p.x,y:p.y+R*.12,z:p.z,vx:0,vy:R*.10,vz:0,drag:1,s0:R*(V?2.5:2.2),s1:R*(V?2.75:2.4),life:V?1.5:1.25,al:1,heat:1,roll:rand(-.3,.3),r:.10,g:.088,b:.08,gy});
  for(let i=0,n=xfN(big?3:1);i<n;i++){const a=i/n*6.28+rand(-.6,.6),d=R*rand(.35,.6);xfAdd({k:0,delay:rand(.03,.13),x:p.x+Math.cos(a)*d,y:p.y+R*rand(0,.35),z:p.z+Math.sin(a)*d,vx:Math.cos(a)*R*.4,vy:R*rand(.05,.35),vz:Math.sin(a)*R*.4,drag:2.4,s0:R*rand(1.2,1.6),s1:R*rand(1.6,2),life:rand(1.05,1.4)*(V?1:.9),al:1,heat:1,roll:rand(-.8,.8),r:.12,g:.11,b:.1,gy});}
  for(let i=0,n=xfN(big?V?5:4:2);i<n;i++){const c=rand(.085,.15);xfAdd({k:1,f0:.12,delay:rand(.3,.75),x:p.x+rand(-.5,.5)*R,y:p.y+R*rand(.35,.95),z:p.z+rand(-.5,.5)*R,vx:rand(-1,1),vy:rand(2.2,4.6)*k,vz:rand(-1,1),drag:.45,rise:.5,s0:R*rand(1.3,1.8)*(V?1:.85),s1:R*rand(2.4,3.3)*w,life:rand(3.2,5.4)*l,al:V?.8:.62,roll:rand(-3.1,3.1),spin:rand(-.12,.12),r:c*1.04,g:c,b:c*.96,gy:gy-9});}
  if(low){for(let i=0,n=xfN(big?V?6:5:3);i<n;i++){const a=i/n*6.28+rand(-.3,.3),v=rand(9,15)*k;xfAdd({k:1,f0:0,x:p.x+Math.cos(a)*R*.25,y:gy+R*.08,z:p.z+Math.sin(a)*R*.25,vx:Math.cos(a)*v,vy:rand(.4,1.4),vz:Math.sin(a)*v,drag:2.1,s0:R*.35,s1:R*rand(1.1,1.5)*(V?1:.85),life:rand(1.5,2.4)*(V?1:.7),al:V?.6:.46,roll:rand(-.6,.6),r:.30,g:.265,b:.21,gy});}
    splat(p.x,floorAt(p.x,p.z),p.z,R*rand(1.1,1.5),[.06,.05,.045],25);}}
// 建物が崩れるときの砂ぼこり
function xfFall(b,dt){const V=VR.on,cx=(b.minX+b.maxX)/2,cz=(b.minZ+b.maxZ)/2,S=clamp(Math.sqrt(b.w*b.d)*.5,4,V?11:9.5);
  const dust=(a,del,v,y,vy,k)=>{const c=rand(.27,.36);xfAdd({k:1,f0:.02,delay:del,x:cx+Math.cos(a)*b.w*.5,y,z:cz+Math.sin(a)*b.d*.5,vx:Math.cos(a)*v,vy,vz:Math.sin(a)*v,drag:.9,s0:S*.8*k,s1:S*k*(V?rand(2,2.7):rand(1.9,2.5)),life:(V?rand(4,6):rand(3.2,4.6))*(.5+.5*k),al:V?.82:.78,roll:rand(-3,3),spin:rand(-.1,.1),r:c,g:c*.92,b:c*.8,gy:0});};
  if(!b.xf){b.xf=1;b.xfT=0;for(let i=0,n=xfN(V?10:9);i<n;i++)dust(i/n*6.28+rand(-.2,.2),rand(.1,.7)+i%3*.4,rand(4,8),S*.25,rand(.6,2.2),1);} // 足もとから、順に吹き出す
  if(b.xf===1&&b.t>2.1){b.xf=2;const o=rand(0,6.28);for(let i=0,n=xfN(V?6:5);i<n;i++)dust(o+i/n*6.28,rand(0,.25),rand(7,11),S*.2,rand(.5,1.5),.95);} // 最後の階が落ちたときに、まわりへ広がる
  b.xfT+=dt;if(b.xfT>(V?.24:.3)&&b.t<2.4){b.xfT=0;dust(rand(0,6.28),0,rand(2,5),Math.max(1,b.h*rand(.1,.55)*(1-Math.pow(Math.min(1,b.t/2.6),2))),-rand(1,4),.7);}} // 落ちていく壁から
// 元の板の煙（addFX の SMOKE。大きい敵の着地、虫が出る所、空爆の土、衛星レーザーの煙など）も、同じ絵にする
const XFP={dust:[.22,.195,.155,.62,.2,.02],kick:[.30,.275,.235,.62,.2,.02],soot:[.075,.07,.066,.6,.9,.1]};
function xfPuff(x,y,z,vx,vy,vz,s0,s1,life,q){const v=rand(.85,1.15);xfAdd({k:1,f0:q[5],x,y,z,vx,vy,vz,drag:1.5,rise:q[4],s0:s0*1.15,s1:s1*1.1,life:life*1.15,al:q[3]*(VR.on?1.15:1),roll:rand(-3,3),spin:rand(-.3,.3),r:q[0]*v,g:q[1]*v,b:q[2]*v,gy:-1e4});}
// 元の点の煙（土けむり、車両のほこり、こわれた所の煙など）を置き換える：数を減らし、1 つを大きく
function xfDots(){let w=9;smoke.emit=function(...a){if(xfOn())xfSmoke(...a);else PSys.prototype.emit.apply(this,a);};smoke.update=function(dt){PSys.prototype.update.call(this,dt);this.pts.visible=!!this.active||w>0;if(w>0)w--;};}
function xfSmoke(x,y,z,vx,vy,vz,life,r,g,b){if(RND$()>(XF.list.length>70?.12:.24))return;const L=v=>Math.pow(Math.max(v,0),2.1)*.8,s=rand(.8,1.2);xfAdd({k:1,f0:.06,x,y,z,vx,vy:vy+.4,vz,drag:1.2,rise:.8,s0:1.3*s,s1:(VR.on?3.9:3.1)*s,life:life*1.5,al:VR.on?.62:.5,roll:rand(-3,3),spin:rand(-.3,.3),r:L(r),g:L(g),b:L(b),gy:-1e4});}
// 地下では、空と太陽のかわりに、まわりの弱い光と、近くのいちばん明るい作業灯で照らす（外の値のままだと、煙がまっ黒になる）
const XFC={A:{x:0,y:0,z:0},S:{x:0,y:0,z:0},D:{x:0,y:1,z:0}};
function xfCave(f){const A=XFC.A,S=XFC.S,D=XFC.D,h=hemi.intensity*3.2,a=hemi.color,b=hemi.groundColor;A.x=(a.r+b.r)*h;A.y=(a.g+b.g)*h;A.z=(a.b+b.b)*h;let L=null;for(const q of UG.F)if(q.L.intensity>(L?L.intensity:.02))L=q.L;S.x=S.y=S.z=0;D.x=D.z=0;D.y=1;const fl=flashLight.intensity*.03,c=flashLight.color;A.x+=c.r*fl;A.y+=c.g*fl;A.z+=c.b*fl; // 爆発の光そのものも、煙を中から照らす
  if(L){const p=L.position,x=p.x-f.x,y=p.y-f.y,z=p.z-f.z,d=Math.hypot(x,y,z)||1,k=L.intensity*Math.pow(clamp(1-d/30.5,0,1),1.7)*2;S.x=L.color.r*k;S.y=L.color.g*k;S.z=L.color.b*k;D.x=x/d;D.y=y/d;D.z=z/d;}}
function xfUpdate(dt){if(!VR.on&&!XP.t)xpLoad();if(!xfOn())return;const M=VR.on?XF.m:XP.m,N=VR.on?XP.m:XF.m,L=XF.list;if(N)N.visible=false;if(!L.length){M.visible=XP.w>0&&!VR.on;if(M.visible){XP.w--;XF.A.array.set([0,-999,0,1]);XF.B.array.set([0,0,0,0]);XF.A.needsUpdate=XF.B.needsUpdate=true;XF.g.instanceCount=1;}return;} // はじめに 1 回、見えない形で描いて、計算式を先に作る
  if(XF.ts!==undefined)dt*=XF.ts;const U=M.material.uniforms,H=U.xH.value;H.copy(camera.position);if(CAVE)xfCave(L[0]);U.fxA.value=CAVE?XFC.A:REALU.fxA;U.fxS.value=CAVE?XFC.S:REALU.fxS;U.fxSun.value=CAVE?XFC.D:REALU.sunDir;U.xG.value=VR.on?9/Math.max(.6,Math.pow(VLU.vrEx.y/.9,.7)):XP.g/Math.max(.6,Math.pow(REALX.grade.ex/.6,.7));
  for(let i=L.length-1;i>=0;i--){const f=L[i];if(f.age>=0&&!f.sn)f.sn=1;else f.age+=dt;if(f.age>=f.life){L.splice(i,1);continue;}if(f.age<0)continue;const dr=Math.exp(-f.drag*dt);f.vx*=dr;f.vz*=dr;f.vy=f.vy*dr+f.rise*dt;const w=f.k?Math.min(1,f.age*.5):0;f.x+=(f.vx+XF.wind.x*w)*dt;f.y+=f.vy*dt;f.z+=(f.vz+XF.wind.z*w)*dt;f.d=Math.hypot(f.x-H.x,f.y-H.y,f.z-H.z);}
  const O=XF.ord;O.length=0;for(const f of L)if(f.age>=0)O.push(f);O.sort((a,b)=>b.d-a.d);let n=0,cov=0;const A=XF.A.array,B=XF.B.array,C=XF.C.array;
  for(const f of O){const t=f.age/f.life,s=f.s0+(f.s1-f.s0)*(1-(1-t)*(1-t));let al,fr;
    if(f.k){const q=f.f0+(1-f.f0)*t;fr=36+11*q;al=f.al*Math.min(1,t/.07)*(1-clamp((t-.72)/.28,0,1));}else if(f.fr1){fr=f.fr0+(f.fr1-f.fr0)*t;al=f.al*(1-t*t*.6);}else{fr=35*Math.pow(t,VR.on?.82:1.02);al=f.al*(1-clamp((t-.6)/.4,0,1));}
    const r=s*.42;al*=clamp((f.d-r*(f.nf||.35))/(r*.85),0,1);if(al<.01)continue;f.cv=Math.min(1,Math.pow(s*.33/Math.max(f.d,.4),2));cov+=f.cv;const o=n*4;A[o]=f.x;A[o+1]=f.y;A[o+2]=f.z;A[o+3]=s*f.fl;B[o]=f.roll+f.spin*f.age;B[o+1]=fr;B[o+2]=al;B[o+3]=f.heat;C[o]=f.r;C[o+1]=f.g;C[o+2]=f.b;C[o+3]=f.gy;n++;}
  // 画面をおおう量の上限。超えたら、古い煙から早めに消す
  let ov=cov-4.6*Math.pow(VW.dq||1,2);XF.cov=cov;if(ov>0){const q=O.filter(f=>f.k&&f.cv>.05&&f.age/f.life<.7).sort((a,b)=>b.age/b.life-a.age/a.life);for(const f of q){f.life=Math.min(f.life,Math.max(f.age/.72,f.age+.2));ov-=f.cv;if(ov<=0)break;}}
  XF.g.instanceCount=n;M.visible=n>0;if(n)for(const k of ['A','B','C']){XF[k].updateRange.count=n*4;XF[k].needsUpdate=true;}}
function xfClear(){XF.list.length=0;XP.w=3;for(const o of [XF.m,XP.m])if(o)o.visible=false;if(XF.g)XF.g.instanceCount=0;}
