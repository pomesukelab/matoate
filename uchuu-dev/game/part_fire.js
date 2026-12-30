// ================= 大きな炎（火炎系の武器） =================
// 「火炎系の武器も炎が小さいです。地面など非常に大きな炎に包まれるようにしてください。」と言われて作った。火炎放射器、インフェルノ、ドラゴン、衛星レーザーと、燃えている敵が使う
// 流れの計算で作った、すすの混じった大きな炎の絵（自作。asset/fx/kaen.c → pack_k.py → uchuu/fp/x/kaen.webp）を、目のほうを向く板に貼り、まとめて 1 回で描く。小さい炎（燃える車など）は part_flame.js
// 種類 k：0＝その場で燃え続ける炎（同じ板を燃やし続けるので、粒を出し続けるより、ずっと軽い）、1＝飛んでいく火の雲（広がって、ちぎれて消える）
// 傷：火炎放射器の直撃（flameShot）、火の海（zoneStep）、ドラゴン（armHit）は前からの計算。火炎放射器で燃えた地面は、ここの fgHot が敵を焼く（12/30 に「燃える広さも広げる」と決まった。インフェルノの火の海も、半径 6m → 10m）
const FG={t:0,ok:false,max:84,list:[],ord:[],m:null,A:null,B:null,C:null,w:0,on:[null,null],gt:[0,0],lp:new V3(),li:0,st:0,ht:0,hot:[],oc:new Float32Array(512),ar:0};
const fgUses=w=>!!w&&(w.kind==='flame'||w.ex==='np'||w.ex==='db'||w.sup==='el');
// 描くときに絵を読む回数を 1 回ですませるため、同じ所にとなりのコマも入れた絵を、はじめに 1 回だけ GPU で作る（赤緑＝このコマ、青と濃さ＝次のコマ。地面の炎は、1 コマで上へ流れる分だけずらしておく）
function fgBake(src){const rt=new THREE.WebGLRenderTarget(2048,2048,{depthBuffer:false,stencilBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapNearestFilter}),sc=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{t:{value:src}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D t;varying vec2 v;void main(){vec2 c=floor(v*8.),p=v*8.-c;float f=c.y*8.+c.x,k=step(31.5,f),h=k>.5?min(f+1.,59.):mod(f+1.,32.);p.y=clamp(p.y-(1.-k)*.026*clamp(2.14-2.326*p.y,0.,1.),.002,.998);gl_FragColor=vec4(texture2D(t,v).rg,texture2D(t,(vec2(mod(h,8.),floor(h*.125+.001))+p)*.125).rg);}`,depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending}));q.frustumCulled=false;sc.add(q);
  const R=renderer,x=R.xr.enabled,L=R.vrLit,o=R.getRenderTarget();R.vrLit=false;R.xr.enabled=false;R.setRenderTarget(rt);R.render(sc,new THREE.OrthographicCamera(-1,1,1,-1,0,1));R.setRenderTarget(o);R.xr.enabled=x;R.vrLit=L;q.geometry.dispose();q.material.dispose();return rt.texture;}
function fgLoad(){if(FG.t)return;FG.t=1;armSnd();(async()=>{const q=await fetch('fp/x/kaen.webp');if(!q.ok)throw 0;const im=await createImageBitmap(await q.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),gl=renderer.getContext();
  // 赤と緑だけを使うので、2 成分の絵として送る。送れない端末では、ふつうの絵にする。送ったあと、fgBake で、となりのコマも入れた絵に作りかえる
  const mk=rg=>{const t=new THREE.Texture(im);if(rg){t.format=THREE.RGFormat;t.internalFormat='RG8';}t.flipY=false;t.unpackAlignment=1;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;while(gl.getError());renderer.initTexture(t);return t;};
  let t=mk(true);if(gl.getError()){t.dispose();t=mk(false);}{const b=fgBake(t);t.dispose();im.close();t=b;}
  const g=new THREE.InstancedBufferGeometry(),n=FG.max;g.setAttribute('position',new THREE.Float32BufferAttribute([-.475,.13,0,-.38,.01,0,.38,.01,0,.475,.13,0,.475,.70,0,.27,.95,0,-.27,.95,0,-.475,.70,0],3));g.setIndex([0,1,2,0,2,3,0,3,4,0,4,7,7,4,5,7,5,6]); // 絵のない角は、はじめから描かない
  for(const k of ['A','B','C']){const a=FG[k]=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('i'+k,a);}g.instanceCount=0;g.userData.keep=true;
  const m=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog,REALFOGU]),{xa:{value:t},xG:{value:1},xH:{value:new V3()},xD:{value:null},xS:{value:new V3()},fxA:{value:REALU.fxA},fxS:{value:REALU.fxS}}),transparent:true,depthWrite:false,fog:true,
    // vU＝絵の中の場所と、絵のます　vB＝燃えつきた分の割りもどし、次のコマの割合、燃えつきた分、目からの奥行き（その場の炎は負）　vC＝濃さ、すすの濃さ、1／厚み、下のふちのぼかし（ふちで 0、ぼかす高さで 1）
    // iA＝場所（0 は地面、1 はまん中）と大きさ m（負なら左右を裏返す）　iB＝傾き、コマ、燃えつきた割合、種類（その場の炎は負、火の雲は正。大きさから 1 を引いた値は、下から描かない割合）　iC＝濃さ、すすの濃さ、炎の厚み m、足もとをぼかす高さ（火の雲は、地面の高さ。奥行きの絵がない VR では、地面に近いほど、うすくする）
    // 炎には厚みがあるとみなして、板をその分だけ手前に置く。スマホと PC は、ひとつ前のコマの奥行き（すき間の影の絵）を読み、地面・壁・敵の体に近い所をぼかす（板がまっすぐ切れて見えない）。VR は奥行きの絵がないので、手前に置くだけ
    vertexShader:`attribute vec4 iA,iB,iC;uniform vec3 xH,xS;varying vec4 vU,vB,vC;
#ifdef VRLIT
#include <fog_pars_vertex>
#else
uniform vec3 realSunDir;uniform vec4 realFogA,realFogB,realFogC;uniform float fogNear,fogFar;varying vec4 vF;
#endif
void main(){vec3 F=xH-iA.xyz;float D=max(length(F),.001),S=abs(iA.w),k=step(0.,iB.w),c=cos(iB.x),s=sin(iB.x);F/=D;vec3 X=normalize(vec3(F.z+.00001,0.,-F.x)),Y=normalize(mix(mix(cross(F,X),vec3(0.,1.,0.),.8),cross(F,X),k));
 vec2 u=mix(position.xy,vec2(position.x+.005,position.y+.04),k);float b=abs(iB.w)-1.;u.y=max(u.y,b);vec2 q=vec2(u.x,u.y-mix(.0625,.47,k));vec3 P=iA.xyz+((X*c+Y*s)*q.x+(Y*c-X*s)*q.y)*S;float f=floor(iB.y),h=min(iC.z*mix(mix(1.,.3,smoothstep(0.,.5,u.y)),1.,xS.z),D*.6);vU=vec4(u.x*sign(iA.w)+.5,1.-u.y,mod(f,8.),floor(f*.125+.001));vB=vec4(1./(1.-iB.z*.62),iB.y-f,iB.z*.62,0.);vC=vec4(iC.xy,1./max(h,.01),k>.5?xS.z>.5?1.:(P.y-iC.w)/(S*.11):(u.y-b)/(max(max(iC.w,(1.-xS.z)*.075),step(.001,b)*.14)+.001));
 vec4 mvPosition=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*mvPosition;float d=-mvPosition.z,e=max(d-h,d*.4);if(d>.02)gl_Position.z=(projectionMatrix[3][2]/e-projectionMatrix[2][2])*gl_Position.w;vB.w=d*(k*2.-1.);vC.x*=clamp((d-.35)*.9,0.,1.); // 手前に置いた角が、目より後ろへ行かないようにする（板が、まっすぐ切れて見えていた）。目のすぐ前の角は、うすくする
#ifdef VRLIT
#include <fog_vertex>
#else
 // かすみ（スマホと PC）は、板の角で計算する。式は fog_fragment と同じ
 {vec3 V=P-cameraPosition;float d=length(V),b=max(realFogA.y,1e-4),y=clamp(V.y*b,-30.,30.),K=abs(y)>1e-3?(1.-exp(-y))/y:1.,O=realFogA.x*exp(-clamp((cameraPosition.y-realFogA.z)*b,-30.,30.))*K*max(d-realFogA.w,0.);
  vF=vec4(realFogB.rgb+realFogC.rgb*pow(max(dot(V/max(d,1e-3),realSunDir),0.),7.),1.-(1.-smoothstep(fogNear,fogFar,d)*realFogB.w)*exp(-O));}
#endif
}`,
    fragmentShader:`uniform sampler2D xa;uniform highp sampler2D xD;uniform vec3 fxA,fxS,xS;uniform float xG;varying vec4 vU,vB,vC;
#ifdef VRLIT
#include <fog_pars_fragment>
#else
varying vec4 vF;
#endif
void main(){
 // となりのコマへ、なめらかに移る。炎は上へ流れるので、流れる分だけずらして重ねる（二重に見えない）。2 コマ分が 1 枚に入っている（fgBake）
 vec4 w=texture2D(xa,(vU.zw+vec2(vU.x,vU.y+(vB.w>0.?0.:.026*vB.y*clamp(2.14-2.326*vU.y,0.,1.))))*.125);vec2 q=mix(w.rg,w.ba,vB.y);
 float a=q.r,e=max(q.g-vB.z*a,0.)*vB.x,l=min(a,e*1.7),t=e/(a+.004);a=(l+(a-l)*vC.y)*vC.x*min(vC.w,1.);if(a<.01)discard;
 if(xS.z>.5){float y=texelFetch(xD,ivec2(gl_FragCoord.xy*xS.xy),0).g,z=(y-abs(vB.w))*vC.z+1.;if(y>0.&&z>-.35)a*=clamp(z,0.,1.);} // 空は 0。板よりずっと手前の値は、動いた物（見まわしたときの柱や敵）の残りなので使わない
 vec3 c=mix(vec3(.50,.066,.007),vec3(1.75,.46,.062),clamp(t*2.5-.5,0.,1.));c=mix(c,vec3(2.35,1.12,.27),clamp(t*2.38-1.38,0.,1.))*clamp(t*3.6-.07,0.,1.)*xG;
 c+=(fxA*.050+fxS*.022)*(1.-.6*t);gl_FragColor=vec4(c,a);
#ifdef VRLIT
#include <fog_fragment>
#else
 gl_FragColor.rgb=mix(c,vF.rgb,vF.a);
#endif
}`}),o=FG.m=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=4.1;o.visible=false;o.name='fire';scene.add(o);FG.w=3;FG.ok=true;FG.t=2;})().catch(e=>{FG.t=3;console.warn('大きな炎',e);});}
function fgPut(o){const L=FG.list;if(L.length>=FG.max-2){let w=0,v=1e9;for(let i=0;i<L.length;i++){const q=L[i],k=q.k?(1-q.age/q.life)*2:q.t;if(k<v){v=k;w=i;}}L.splice(w,1);} // いっぱいのときは、いちばん早く消える物から
  o.fl=Math.random()<.5?-1:1;o.f=Math.random()*32;o.roll=o.roll||0;o.so=o.so===undefined?1:o.so;o.age=0;L.push(o);return o;}
// その場で燃える炎。S：炎の絵の大きさ m（火の高さは、およそ .75 倍）、T：秒。すぐ近くで燃えていれば、その炎を大きく、長くする（数は増やさない）
function fgGround(x,y,z,S,T,o){o=o||{};if(!o.new)for(const f of FG.list)if(!f.k&&!f.e&&f.zn===o.zn){const dx=f.x-x,dz=f.z-z,r=.27*f.S;if(dx*dx+dz*dz<r*r&&Math.abs(f.y-y)<3){f.t=Math.max(f.t,T);f.S=Math.min(f.S+.5,Math.max(f.S,S*1.25));return f;}}
  return fgPut(Object.assign({k:0,x,y,z,S,s:S*(o.s0||.18),t:T,o:Math.min(1.3,T*.5),g:5.5,dl:0,roll:flR(-.05,.05)},o));}
const _fgm=new V3(),fgFloor=(x,z,y)=>{const f=floorAt(x,z);return f>y+2?null:Math.max(f,atRough(x,z));}; // その場所の地面の高さ。y より 2m 以上高いとき（建物の中）は null
// 焼けた跡：ふちのぼけた黒いすす（爆発のこげ跡 splat の、もう 1 つの絵）
function fgScorch(x,y,z,w,T){splat.k=1;splat(x,y,z,w,[.055,.05,.046],T);splat.k=0;}
// ---- 火炎放射器の 1 発ごと（自分 k=0、相方 k=1）。hd：武器の威力（自分の弾だけ。燃えた地面が敵を焼く強さになる）。口から太い筋、その先に大きな火の雲。通り道の下の地面と、当たった所は、しばらく燃え続ける
function fgJet(m,d,k,R,hd){R=R||24;const h=rayWorld(_fgm.copy(m),d,.2,R+1.5),hard=h.kind&&h.kind!=='enemy'&&h.kind!=='corpse',L=hard?h.t:R;
  {const j=FL.jet[k]=FL.jet[k]||{};j.x=m.x;j.y=m.y;j.z=m.z;j.t=.09;j.cd=0;j.L=Math.min(L,6);let a=Math.atan2(d.x,d.z);if(a<0)a+=6.2831853;j.d=Math.floor(a*651.8986)%4096+clamp(Math.asin(clamp(d.y,-1,1))/Math.PI+.5,.001,.998);}
  {const j=FG.on[k]=FG.on[k]||{m:new V3(),d:new V3(),e:.9,c:.9,t:0};j.m.copy(m);j.d.copy(d);j.t=.08;j.L=L;j.v=R/24;j.w=hard&&h.kind!=='ground'&&d.y>-.35;}
  if((FG.gt[k]-=.05)>0)return;FG.gt[k]=flR(.06,.13);const u=hard&&Math.random()<.62?L:L*flR(.42,1),x=m.x+d.x*u+flR(-1.5,1.5),z=m.z+d.z*u+flR(-1.5,1.5),y=m.y+d.y*u;
  if(hard&&u===L&&h.kind!=='ground'&&y-floorAt(m.x+d.x*(L-1),m.z+d.z*(L-1))>3.2){const f=fgGround(m.x+d.x*(L-1.1)+flR(-1,1),y-1.6+flR(-1,.6),m.z+d.z*(L-1.1)+flR(-1,1),flR(6,9),flR(1.5,2.3));f.hd=Math.max(f.hd||0,hd||0);return;} // 高い壁
  const g=fgFloor(x,z,y);if(g===null||y-g>5+u*.12)return;const n=FG.list.length,S=flR(7,10.5)*(u<9?.68:1),T=flR(2.9,4.1),f=fgGround(x,g,z,S,T);f.hd=Math.max(f.hd||0,hd||0);if(FG.list.length>n)fgScorch(x,g,z,S*.95,T+11);}
// 噴いている間、毎コマ：口もとから細い筋（1 秒に 42 個。粒の大きさより短い間隔なので、つながって見える）と、先まで飛ぶ大きな火の雲（1 秒に 10 個）。コマの途中で出た分は、その分だけ先へ進めておく
function fgStream(dt){for(const j of FG.on){if(!j||j.t<=0)continue;const T=Math.min(dt,j.t),m=j.m,d=j.d;j.t-=dt;
  const put=(a,u,v,w,o)=>{const x=u+v*a,f=fgPut(Object.assign({k:1,x:m.x+d.x*x,y:m.y+d.y*x,z:m.z+d.z*x,vx:d.x*v+flR(-w,w),vy:d.y*v+flR(-w*.4,w*.8),vz:d.z*v+flR(-w,w),roll:flR(-3,3),wall:j.w},o));f.L-=x;f.age=a;};
  j.e+=T*42;while(j.e>=1){j.e--;put(j.e/42,.3,flR(31,35),1,{drag:.8,rise:2.4,s0:.34,s1:flR(3.4,4.4),life:flR(.27,.33),L:Math.max(.6,j.L-.6),so:.35,cx:15});}
  j.c+=T*10;while(j.c>=1){j.c--;put(j.c/10,.9,flR(33,41)*j.v,1.3,{drag:1.15,rise:3.4,s0:.8,s1:flR(11.5,15),life:flR(.9,1.1),L:Math.max(1,j.L-.7),so:.55});}}}
// 自分の火炎放射器で燃えた地面：入った敵を、.25 秒ごとに焼く（出てからも 1.3 秒は燃える）。炎が重なっていても、1 つ分だけ。強さは、直撃しつづけたときの約 4 分の 1。撃った側だけが計算し、二人プレイでは前からの傷の知らせで伝わる
const _fgd=new V3();
function fgHot(dt){if((FG.ht-=dt)>0)return;FG.ht=.25;const H=FG.hot;H.length=0;for(const f of FG.list)if(f.hd>0&&!(f.dl>0))H.push(f);if(!H.length)return;
  for(const e of enemies){if(e.dead||e.hidden)continue;let b=null;for(const f of H){const dx=e.pos.x-f.x,dz=e.pos.z-f.z,r=f.s*.36+e.r*.45;if(dx*dx+dz*dz<r*r&&Math.abs(e.pos.y-f.y)<4&&(!b||f.hd>b.hd))b=f;}
    if(b){_fgd.set(e.pos.x-b.x,0,e.pos.z-b.z);if(_fgd.lengthSq()<.01)_fgd.set(0,0,1);hurtEnemy(e,b.hd*.55,_fgd.normalize(),.5);armBurn(e,b.hd*2.5,1.3);}}}
// ---- 火の海（インフェルノ）。まん中ほど高く、外へ広がりながら燃え上がる。R：燃える半径（炎の大きさは、半径ほどには大きくしない）
function fgSea(x,y,z,R,T){const put=(r,a,S,dl)=>{const c=Math.cos(a)*R,q=Math.sin(a)*R,px=x+c*r,pz=z+q*r,g=fgFloor(px,pz,y+.5);if(g===null||r>.6&&fgFloor(x+c*r*.5,z+q*r*.5,y+.5)===null)return;fgGround(px,g,pz,S*Q,Math.max(.5,T-flR(0,.7)),{new:1,zn:1,dl,g:flR(3.6,5.4)});},o=flR(0,6.28),Q=R>6?6+(R-6)*.45:R;
  put(0,0,2.8,0);for(let i=0;i<6;i++)put(.47,o+i*1.0472+flR(-.2,.2),flR(1.95,2.4),.08);for(let i=0;i<10;i++)put(.92,o+i*.62832+flR(-.16,.16),flR(1.3,1.7),.2);}
// 落ちた瞬間の、巻き上がる火の玉と、地面を走る火
function fgNapalm(p,R){const gy=floorAt(p.x,p.z);
  for(let i=0;i<4;i++)fgPut({k:1,x:p.x+flR(-.25,.25)*R,y:p.y+R*(.25+i*.2),z:p.z+flR(-.25,.25)*R,vx:flR(-2,2),vy:R*flR(1.1,1.9),vz:flR(-2,2),drag:1.6,rise:5,s0:R*.7,s1:R*flR(1.9,2.5),life:flR(1.1,1.6),roll:flR(-3,3),dl:i*.06});
  const o=flR(0,6.28);for(let i=0;i<9;i++){const a=o+i*.698+flR(-.2,.2),v=R*flR(1.7,2.5);fgPut({k:1,x:p.x+Math.cos(a)*R*.2,y:gy+R*.24,z:p.z+Math.sin(a)*R*.2,vx:Math.cos(a)*v,vy:flR(.5,2),vz:Math.sin(a)*v,drag:2.3,rise:3,s0:R*.45,s1:R*flR(1.05,1.4),life:flR(.75,1.1),roll:flR(-.6,.6),so:.8});}}
// ---- 燃えている敵。体ごと炎に包まれ、敵といっしょに動く
function fgBurn(e){if(e.fgP&&e.fgP.t>0&&e.fgP.e===e){e.fgP.t=Math.max(e.fgP.t,.45);return true;}let n=0;for(const f of FG.list)if(f.e)n++;if(n>=(VR.on?12:16))return false;
  const N=enemySpheres(e,sphBuf);let x=0,y=1e9,z=0,r=0,w=0;for(let i=0,M=Math.min(N,enSph(e).length);i<M;i++){const c=sphBuf[i].c,q=sphBuf[i].r;x+=c.x*q;z+=c.z*q;w+=q;y=Math.min(y,c.y-q*.7);r=Math.max(r,q);}
  const up=e.def.fly||e.onGround===false;e.fgP=fgGround(x/w,up?y:e.pos.y,z/w,clamp(r*4.4,4,26),.7,{new:1,e,s0:.45,g:4,ex:e.pos.x,ey:e.pos.y,ez:e.pos.z,w:up?.4:0,so:.6});return true;}
// ---- ドラゴン（燃える散弾）：銃口から短く太い炎、当たった所は少しの間燃える
function fgDragon(m,d){const j=FL.jet[0]=FL.jet[0]||{};j.x=m.x;j.y=m.y;j.z=m.z;j.t=.12;j.cd=0;j.L=7.5;let a=Math.atan2(d.x,d.z);if(a<0)a+=6.2831853;j.d=Math.floor(a*651.8986)%4096+clamp(Math.asin(clamp(d.y,-1,1))/Math.PI+.5,.001,.998);
  for(let i=0;i<4;i++){const s=flR(16,40);fgPut({k:1,x:m.x+d.x*.9,y:m.y+d.y*.9,z:m.z+d.z*.9,vx:d.x*s+flR(-2,2),vy:d.y*s+flR(-.6,1.6),vz:d.z*s+flR(-2,2),drag:2.6,rise:4,s0:.6,s1:flR(3.6,5.6),life:flR(.42,.66),roll:flR(-3,3),so:.45});}}
// スマホと PC：描く直前に、ひとつ前のコマの奥行き（すき間の影の絵 d の緑）を渡す。S：これから描く画面
function fgDepth(d,S){if(!FG.m||!FG.m.visible)return;const U=FG.m.material.uniforms;U.xD.value=d.texture;U.xS.value.set(d.width/S.width,d.height/S.height,1);}
function fgClear(){FG.list.length=0;FG.on[0]=FG.on[1]=null;FG.w=3;if(FG.m){FG.m.visible=false;FG.m.geometry.instanceCount=0;}}
// 炎のまわり：明かり（昼はほとんど見えない。夜と地下だけ、まわりの道と壁を照らす）、立ちのぼる黒い煙、舞い上がる火の粉、燃える音。w：燃えている広さ、f：いちばん目立つ炎
function fgAround(dt,w,f){const g=FG;g.li+=((f?Math.min(1,w/260):0)-g.li)*Math.min(1,dt*6);if(!f)return;const q=1-Math.exp(-dt*7),x=f.x,y=f.y+f.q*.35,z=f.z;if(g.lp.distanceToSquared(f)>900)g.lp.set(x,y,z);else{g.lp.x+=(x-g.lp.x)*q;g.lp.y+=(y-g.lp.y)*q;g.lp.z+=(z-g.lp.z)*q;}
  const k=g.li*(.35+2.3*REALU.night.x)*(.88+.12*Math.sin(G.time*13.7)*Math.sin(G.time*7.9));if(flashLight.intensity<k){flashLight.position.copy(g.lp);flashLight.intensity=k;}
  aLoop('fire','fireL',.8*g.li*Math.min(1,f.a),1,g.lp,24);
  if((g.st-=dt)>0)return;g.st=flR(.85,1.2);const L=g.list,c=L[Math.random()*L.length|0];if(!c||c.k||c.dl>0||c.D>150)return;
  for(let i=0;i<3;i++)sparks.emit(c.x+flR(-.3,.3)*c.q,c.y+c.q*flR(.2,.5),c.z+flR(-.3,.3)*c.q,flR(-2.5,2.5),flR(8,15),flR(-2.5,2.5),flR(.6,1.1),1,.5,.16);
  if(!xfOn()||c.e||c.q<5||XF.list.length>50)return;const b=flR(.03,.05);xfAdd({k:1,f0:.04,x:c.x,y:c.y+c.q*.74,z:c.z,vx:flR(-.5,.5),vy:flR(3.4,5),vz:flR(-.5,.5),drag:.3,rise:.3,s0:c.q*flR(.5,.65),s1:c.q*flR(.95,1.3),life:flR(2.4,3.4),al:VR.on?.6:.46,roll:flR(-3,3),spin:flR(-.2,.2),r:b,g:b*.95,b:b*.9,gy:-1e4});}
// 手前の炎で隠れる炎は描かない。画面を 32×16 のますに分け、近い炎から順に「うしろが、どれだけ透けて見えるか」（oc。1＝全部、0＝見えない）を減らしていく。ほとんど見えない炎は描かず（急に消えないよう .06 秒かけて消す）、下のほうだけ見えない、その場の炎は、見える高さから上だけを描く
// 描く広さの合計（画面何枚分か）が増えるほど、見えにくい炎から先にやめる。炎のすぐ近くや、炎がたくさん重なる所でも、重くならない。O は遠い順に並べて返す
// 炎の絵の濃さのおよその形：FGO＝その場の炎（下の段から 8 段、外からまん中へ 4 つ）、FGR＝火の雲（まん中から外へ 8 つ。広がるほど、うすくなる）
const FGO=[.02,.39,.72,.76,.08,.64,.91,.94,.1,.67,.91,.95,.14,.72,.92,.98,.14,.62,.84,.93,.14,.47,.66,.76,.03,.22,.33,.36,0,.01,.03,.03],FGR=[[.97,.98,.96,.74,.31,.09,.02,0],[.89,.87,.86,.76,.54,.29,.13,.02],[.72,.67,.61,.57,.48,.29,.15,.04],[.44,.38,.33,.33,.28,.2,.1,.02]];
function fgHide(O,dt){const E=camera.matrixWorld.elements,M=camera.projectionMatrix.elements,kx=VR.on?.62:M[0],ky=VR.on?.62:M[5],C=FG.oc,cap=2.2;C.fill(1);O.sort((a,b)=>b.D-a.D);let w=0,S=0;
  for(let i=O.length-1;i>=0;i--){const f=O[i],X=f.x-E[12],Y=f.y+(f.k?0:f.q*.4375)-E[13],Z=f.z-E[14],z=-(X*E[8]+Y*E[9]+Z*E[10]);let s=1;f.u=0;if(f.h===undefined)f.h=1;
    if(z>f.q*.3){const a=16*kx/z,b=8*ky/z,px=(X*E[0]+Y*E[1]+Z*E[2])*a+16,py=(X*E[4]+Y*E[5]+Z*E[6])*b+8,R=f.q*.5,rx=R*a,ry=R*b;
      if(px-rx>32.5||px+rx<-.5||py-ry>16.25||py+ry<-.25){f.o2=0;continue;} // 画面の外
      const x0=Math.max(0,px-rx|0),x1=Math.min(31,px+rx|0),y0=Math.max(0,py-ry|0),y1=Math.min(15,py+ry|0),T=f.k?FGR[f.c<38?0:f.c<44?1:f.c<50?2:3]:FGO,m=f.n*(1-.5*f.b);let V=0,A=0,u=0,g=!f.k;
      const at=(c,v)=>{const nx=Math.abs(c+.5-px)/rx,ny=(v+.5-py)/ry;return f.k?T[Math.min(7,Math.sqrt(nx*nx+ny*ny)*8|0)]:nx>1||ny<-1||ny>1?0:T[Math.min(7,(ny+1)*4|0)*4+Math.min(3,(1-nx)*4|0)];};
      for(let v=y0;v<=y1;v++){let e=0,t=0;for(let c=x0;c<=x1;c++){const p=at(c,v);t+=p;e+=p*C[v*32+c];}if(g){if(e>t*.14)g=false;else{u=v+1;continue;}}V+=e;A+=x1-x0+1;} // V／A＝描く所の、見える濃さの平均
      if(!A||A>1&&V*m<A*(S>1.9?.3:S>1.4?.2:S>1||f.k?.1:.03)*(f.h<.5?1.4:1))s=0;else if(u){const c=(u-py+ry)/(2*ry)-.14;f.u=c>.05?Math.min(c,.7):0;} // 下から u の段までは、見えない。ふちは、その下でぼかす（.14）
      f.o2=(Math.min(px+rx,32)-Math.max(px-rx,0))*(Math.min(py+ry,16)-Math.max(py-ry+2*ry*f.u,0))/512;
      if(s&&S<=cap&&m>.05)for(let v=Math.max(y0,u);v<=y1;v++)for(let c=x0;c<=x1;c++)C[v*32+c]*=1-at(c,v)*m;}
    else f.o2=z<-f.q*.5?0:.6;
    if(s&&f.o2>0){if(S>cap*(f.h<.5?.85:1))s=0;else S+=f.o2;}
    f.h=clamp(f.h+(s?dt*10:-dt*16),0,1);}
  for(let i=0;i<O.length;i++){const f=O[i];if(f.o2>0&&f.h>.03){f.n*=f.h;O[w++]=f;}}O.length=w;FG.ar=S;}
function fgUpdate(dt){if(!FG.t){if(G.state==='playing'&&(NET.on||W.st.some(fgUses)))fgLoad();return;}if(!FG.ok)return;
  fgStream(dt);fgHot(dt);const L=FG.list,m=FG.m,O=FG.ord,U=m.material.uniforms,H=U.xH.value;if(!L.length&&!(FG.w>0||VR.warm>0)){m.visible=false;return;}H.copy(camera.position);O.length=0;U.xS.value.set(0,0,0);
  U.xG.value=1/Math.max(.6,Math.pow((VR.on?VLU.vrEx.y/.9:REALX.grade.ex/.6),.7));let gw=0,gb=0,gf=null;
  for(let i=L.length-1;i>=0;i--){const f=L[i];if(f.dl>0){f.dl-=dt;continue;}f.age+=dt;
    if(f.k){const t=f.age/f.life;if(t>=1){L.splice(i,1);continue;}const q=Math.exp(-f.drag*dt);f.vx*=q;f.vz*=q;f.vy=f.vy*q+f.rise*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;
      if(f.L!==undefined&&(f.L-=Math.hypot(f.vx,f.vy,f.vz)*dt)<0){f.L=1e9;f.drag=2.4;if(f.wall){f.vx=flR(-5,5);f.vz=flR(-5,5);f.vy=flR(1,6);}else{f.vx=f.vx*.34+flR(-3,3);f.vz=f.vz*.34+flR(-3,3);f.vy=flR(2,4.5);}} // 壁では横と上へ、地面では前へ広がる
      f.q=f.s0+(f.s1-f.s0)*Math.pow(t,.82);f.c=32+(f.cx||27)*Math.pow(t,.86);f.b=0;f.a=clamp((1-t)/.18,0,1);f.d=f.q*.3;if(f.q>1.5&&!(f.gt>f.age)){f.gt=f.age+.12;const y=floorAt(f.x,f.z);f.gy=y>f.y+2?-1e4:y;}}
    else{if((f.t-=dt)<=0){if(f.e&&f.e.fgP===f)f.e.fgP=null;L.splice(i,1);continue;}
      if(f.e){const p=f.e.pos;f.x+=p.x-f.ex;f.y+=p.y-f.ey;f.z+=p.z-f.ez;f.ex=p.x;f.ey=p.y;f.ez=p.z;if(f.e.dead&&f.t>.5)f.t=.5;}
      f.s+=(f.S-f.s)*(1-Math.exp(-f.g*dt));const o=clamp(f.t/f.o,0,1);f.q=f.s*(.62+.38*o);f.f=(f.f+dt*clamp(48/Math.sqrt(f.q),12,30))%32;f.c=f.f;f.b=(1-o)*.85;f.a=clamp(o*2.2,0,1);f.d=f.b0||f.q*.26;}
    f.D=Math.hypot(f.x-H.x,f.y+(f.k?0:f.q*.3)-H.y,f.z-H.z);f.n=clamp(f.e?(f.D/f.q-.2)/.42:(f.D/f.q-.16)/.3,0,1)*f.a;if(f.n>.01)O.push(f);
    if(!f.k){const w=f.q*f.q*f.a,q=w/(f.D+12);gw+=w;if(q>gb){gb=q;gf=f;}}}
  fgAround(dt,gw,gf);
  fgHide(O,dt);const A=FG.A.array,B=FG.B.array,C=FG.C.array;let n=0; // 遠い炎から先に
  for(const f of O){const o=n++*4;A[o]=f.x;A[o+1]=f.y;A[o+2]=f.z;A[o+3]=f.q*f.fl;B[o]=f.roll;B[o+1]=f.c;B[o+2]=f.b;B[o+3]=(f.k?1:-1)*(1+f.u);C[o]=f.n;C[o+1]=f.so;C[o+2]=f.d;C[o+3]=f.k?f.gy===undefined?-1e4:f.gy:f.w||0;}
  if(!n&&(FG.w>0||VR.warm>0)){if(FG.w>0)FG.w--;A.set([0,-999,0,1]);B.set([0,0,0,1]);C.set([1,1,0,0]);n=1;} // はじめに 1 回、見えない所で描いて、計算式を先に作る
  m.geometry.instanceCount=n;m.visible=n>0;if(n)for(const k of ['A','B','C']){FG[k].updateRange.count=n*4;FG[k].needsUpdate=true;}}
