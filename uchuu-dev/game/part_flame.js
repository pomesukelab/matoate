// ================= 炎（火炎放射、燃えている敵、燃える床、火の散弾） =================
// 流れの計算で作った炎の絵（自作。asset/fx/flame.c → uchuu/fp/x/flame.webp）を板に貼り、まとめて 1 回で描く。
// 前は、橙色の丸い点（FIRE）が重なって、大きな玉に見えていた。絵を読めないときだけ、前の点を使う。
// 種類 k：0＝幅の広い炎、1＝細い炎（どちらも根もとが下で、燃えつづける）、2＝飛んでいく火のかたまり（燃えて、ちぎれて、消える）、3＝火炎放射器の口からの筋。cd を付けると、同じ動きの白い冷気（ブリザード）
const FL={t:0,ok:false,max:140,list:[],m:null,A:null,B:null,w:0,jet:[null,null]};
function flLoad(){if(FL.t)return;FL.t=1;(async()=>{const q=await fetch('fp/x/flame.webp');if(!q.ok)throw 0;const t=new THREE.Texture(await createImageBitmap(await q.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'}));t.flipY=false;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;txFree(t,1);
  const g=new THREE.InstancedBufferGeometry(),n=FL.max;g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setIndex([0,1,2,0,2,3]);for(const k of ['A','B']){const a=FL[k]=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('i'+k,a);}g.instanceCount=0;g.userData.keep=true;
  const m=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog,REALFOGU]),{xa:{value:t},xG:{value:2},xH:{value:new V3()},fxA:{value:REALU.fxA},fxS:{value:REALU.fxS}}),transparent:true,depthWrite:false,fog:true,
    // iA＝場所と高さ（負なら左右を裏返す）　iB＝傾き（種類 3 は、向きを 1 つの数に詰めた物）、コマ、燃えつきた割合、種類（冷気は 4 を足す）
    vertexShader:`attribute vec4 iA,iB;uniform vec3 xH;varying vec2 vU,vB;varying vec3 vK;varying float vD;
#include <fog_pars_vertex>
void main(){vec3 F=xH-iA.xyz;F/=max(length(F),.001);vec3 X=normalize(vec3(F.z+.00001,0.,-F.x)),Y=cross(F,X);vD=step(3.5,iB.w);float k=iB.w-4.*vD,S=abs(iA.w),j=step(2.5,k),p=step(1.5,k)-j,c=cos(iB.x),s=sin(iB.x);vK=vec3(1.-step(.5,k)+j,step(.5,k)-p-j,p);Y=normalize(mix(mix(Y,vec3(0.,1.,0.),.8),Y,p));
 float l=sign(iA.w),x=mix(position.x*.86-.03*l,position.x,p),y=mix(position.y*.74+.02,position.y*.85+.08,p); // 絵のない所は、はじめから描かない
 vec3 P=iA.xyz+((X*c+Y*s)*x*.6667+(Y*c-X*s)*(y-mix(.06,.42,p)))*S;vU=vec2(x*l+.5,1.-y);vB=iB.yz;
 if(j>.5){float a=floor(iB.x)*.00153398,b=(fract(iB.x)-.5)*3.1415927;vec3 D=vec3(sin(a)*cos(b),sin(b),cos(a)*cos(b));P=iA.xyz+D*(position.y*S)+normalize(cross(D,F)+vec3(0.,.0001,0.))*position.x*min(S*.3,3.4)*mix(.16,1.,position.y);vU=vec2(position.x+.5,mix(.36,1.,position.y));}
 vec4 mvPosition=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
    fragmentShader:`uniform sampler2D xa;uniform vec3 fxA,fxS;uniform float xG;varying vec2 vU,vB;varying vec3 vK;varying float vD;
#include <fog_pars_fragment>
void main(){float f=floor(vB.x),e=dot(texture2D(xa,(vec2(mod(f,8.),floor(f*.125+.001))+clamp(vU,.008,.992))*vec2(.125,.25)).rgb,vK);
 e=clamp((e-vB.y)/(1.-vB.y*.7),0.,1.);float a=min(e*1.55,.94);if(a<.012)discard;
 vec3 c=mix(mix(vec3(1.,.17,.012),vec3(1.,.50,.12),e),vec3(1.,.70,.30),smoothstep(.72,1.,e));c*=pow(e,1.35)*xG/a;if(vD>.5){a=min(e*.62,.42)*(1.+.6*vK.x);c=mix(vec3(.46,.64,.88),vec3(.90,.96,1.),e)*(fxA*(.75+.35*e)+fxS*(.16+.40*e*e));}gl_FragColor=vec4(c,a);
#include <fog_fragment>
}`}),o=FL.m=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=4.05;o.visible=false;o.name='flame';scene.add(o);FL.w=3;FL.ok=true;})().catch(()=>{FL.t=2;});}
const flR=(a,b)=>a+Math.random()*(b-a);
function flAdd(o){const L=FL.list;if(L.length>=FL.max-1)L.shift();o.age=0;o.fl=Math.random()<.5?-1:1;o.f0=Math.random()*32;o.roll=o.roll||0;o.drag=o.drag||0;o.rise=o.rise||0;if(o.e){o.ex=o.e.pos.x;o.ey=o.e.pos.y;o.ez=o.e.pos.z;}L.push(o);return o;}
// 前の点の火（addFX の FIRE）を置き換える。速く飛ぶ物は火のかたまり、ほかは立ちのぼる炎
function flFrom(x,y,z,vx,vy,vz,s0,s1,life){if(vx*vx+vy*vy+vz*vz>90)flAdd({k:2,x,y,z,vx,vy,vz,drag:3.2,rise:4,s0:s0*1.8,s1:s1*1.8,life:life*1.1,roll:flR(-3,3)});
  else flAdd({k:Math.random()<.5?0:1,x,y:y-s0*.3,z,vx:vx*.5,vy:vy*.12,vz:vz*.5,drag:2,s0:s0*1.5,s1:s1*1.55,life:life*1.7,roll:flR(-.14,.14)});}
// 火炎放射の 1 発ごと。火のかたまりを、壁か地面まで飛ばす
const _flh=new V3();
function flJet(m,d,k,cd){const h=rayWorld(_flh.copy(m),d,.2,30),L=h.kind==='enemy'?30:h.t;{const j=FL.jet[k]=FL.jet[k]||{};j.x=m.x;j.y=m.y;j.z=m.z;j.t=.09;j.cd=cd;j.L=Math.min(L,cd?7:8.5);let a=Math.atan2(d.x,d.z);if(a<0)a+=6.2831853;j.d=Math.floor(a*651.8986)%4096+clamp(Math.asin(clamp(d.y,-1,1))/Math.PI+.5,.001,.998);}
  if(cd){const s=flR(27,36);flAdd({k:2,cd,x:m.x+d.x*.5,y:m.y+d.y*.5,z:m.z+d.z*.5,vx:d.x*s+flR(-1.6,1.6),vy:d.y*s+flR(-1,.9),vz:d.z*s+flR(-1.6,1.6),drag:1.25,rise:-1.6,s0:.35,s1:flR(3.6,5.6),life:flR(.6,.95),roll:flR(-3,3),L:Math.max(1,L-.7)});}
  else{const s=flR(32,43);
  flAdd({k:2,x:m.x+d.x*.5,y:m.y+d.y*.5,z:m.z+d.z*.5,vx:d.x*s+flR(-1.1,1.1),vy:d.y*s+flR(-.8,1.3),vz:d.z*s+flR(-1.1,1.1),drag:1.15,rise:3,s0:.34,s1:flR(4,5.8),life:flR(.58,.86),roll:flR(-3,3),L:Math.max(1,L-.9)});}}
// 燃えている敵。胴体のあちこちから炎が立ち、敵といっしょに動く（脚の球は使わない。体から離れて見えるため）
function flBurn(e,dt){if((e.flT=(e.flT||0)-dt)>0)return;const n=FL.list.length;e.flT=flR(.10,.18)*(n>80?3:n>45?1.8:1);enemySpheres(e,sphBuf);const q=sphBuf[Math.random()*enSph(e).length|0],r=q.r,a=flR(0,6.283),u=r*flR(0,.42);
  flAdd({k:Math.random()<.5?0:1,x:q.c.x+Math.cos(a)*u,y:q.c.y+r*flR(-.05,.4),z:q.c.z+Math.sin(a)*u,vx:0,vy:0,vz:0,s0:r*flR(.8,1.2),s1:Math.min(5,r*flR(2.1,3.3)),life:flR(.75,1.25),roll:flR(-.2,.2),e});}
// こわれて燃える車と車両：車体から立つ炎と、上へのびて広がる黒い煙。前は、丸い点の火花を炎に見せていた。R：大きさ m、k：火の強さ（0 で煙だけ）
function flWreck(o,x,y,z,dt,R,k){const d=Math.hypot(x-camera.position.x,z-camera.position.z),far=d>90?2:1;if(d>220)return;
  if(k>.05&&(o.wfT=(o.wfT||0)-dt)<=0){const n=FL.list.length;o.wfT=flR(.11,.19)*far*(n>80?3:n>45?1.8:1);const a=flR(0,6.283),u=R*flR(0,.55);flAdd({k:Math.random()<.6?0:1,x:x+Math.cos(a)*u,y:y-R*.2,z:z+Math.sin(a)*u,vx:0,vy:.2,vz:0,s0:R*.8*k,s1:R*flR(1.3,2.3)*(.45+.55*k),life:flR(.8,1.3),roll:flR(-.16,.16)});}
  if((o.wsT=(o.wsT||0)-dt)<=0){const n=XF.list.length;o.wsT=flR(.19,.27)*far*(n>70?2.2:n>40?1.4:1);const c=flR(.028,.05)*(k>.05?1:1.8);xfAdd({k:1,f0:.04,x:x+flR(-.35,.35)*R,y:y+R*(.32*k-.05),z:z+flR(-.35,.35)*R,vx:flR(-.3,.3),vy:flR(2.2,3.2),vz:flR(-.3,.3),drag:.3,rise:.3,s0:R*flR(.8,1.1),s1:R*flR(2.6,3.6),life:flR(3,4.4),al:VR.on?.7:.6,roll:flR(-3,3),spin:flR(-.25,.25),r:c,g:c*.96,b:c*.93,gy:-1e4});}}
function flUpdate(dt){if(!FL.t)flLoad();if(!FL.ok)return;const L=FL.list,m=FL.m,U=m.material.uniforms,H=U.xH.value,A=FL.A.array,B=FL.B.array;if(!L.length&&!FL.jet[0]&&!FL.jet[1]&&!(FL.w>0||VR.warm>0)){m.visible=false;return;}H.copy(camera.position);
  U.xG.value=(VR.on?2.4:2.3)/Math.max(.6,Math.pow((VR.on?VLU.vrEx.y/.9:REALX.grade.ex/.6),.7));let n=0;
  for(let i=L.length-1;i>=0;i--){const f=L[i];f.age+=dt;const t=f.age/f.life;if(t>=1){L.splice(i,1);continue;}
    if(f.e){const p=f.e.pos;f.x+=p.x-f.ex;f.y+=p.y-f.ey;f.z+=p.z-f.ez;f.ex=p.x;f.ey=p.y;f.ez=p.z;}else{const q=Math.exp(-f.drag*dt);f.vx*=q;f.vz*=q;f.vy=f.vy*q+f.rise*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;if(f.L!==undefined&&(f.L-=Math.hypot(f.vx,f.vy,f.vz)*dt)<0){f.L=1e9;f.vx*=-.04;f.vy=flR(1,3);f.vz*=-.04;if(f.cd){f.vx+=flR(-4,4);f.vy*=.3;f.vz+=flR(-4,4);f.life=Math.min(f.life,f.age+flR(.25,.45));}}}
    const s=f.s0+(f.s1-f.s0)*(f.k===2?1-(1-t)*(1-t):Math.min(1,t*2.4)),d=Math.hypot(f.x-H.x,f.y-H.y,f.z-H.z),near=clamp((d-s*.18)/(s*.4),0,1);if(near<=0)continue;const o=n*4;
    A[o]=f.x;A[o+1]=f.y;A[o+2]=f.z;A[o+3]=s*f.fl;B[o]=f.roll;B[o+1]=f.k===2?1+23*Math.pow(t,.85):(f.f0+f.age*25)%32;B[o+2]=Math.max(1-near,f.k===2?clamp((t-.8)/.2,0,1)*.6:Math.max((1-t/.16)*.7,clamp((t-.5)/.5,0,1)*.96));B[o+3]=f.k+(f.cd?4:0);n++;}
  for(let k=0;k<2;k++){const j=FL.jet[k];if(!j)continue;if((j.t-=dt)<=0){FL.jet[k]=null;continue;}const o=n*4;FL.jf=((FL.jf||0)+dt*36)%32;A[o]=j.x;A[o+1]=j.y;A[o+2]=j.z;A[o+3]=j.L*(Math.random()<.5?-1:1);B[o]=j.d;B[o+1]=31.9-FL.jf;B[o+2]=flR(.02,.16);B[o+3]=j.cd?7:3;n++;}
  if(!n&&(FL.w>0||VR.warm>0)){if(FL.w>0)FL.w--;A.set([0,-999,0,1]);B.set([0,0,1,0]);n=1;} // はじめに 1 回、見えない形で描いて、計算式を先に作る
  m.geometry.instanceCount=n;m.visible=n>0;if(n)for(const k of ['A','B']){FL[k].updateRange.count=n*4;FL[k].needsUpdate=true;}}
function flClear(){FL.list.length=0;FL.w=3;FL.jet[0]=FL.jet[1]=null;if(FL.m){FL.m.visible=false;FL.m.geometry.instanceCount=0;}}
