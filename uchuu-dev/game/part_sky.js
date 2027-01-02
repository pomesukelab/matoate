// ---- スマホと PC の空：雲を毎コマ計算する（1 画素で乱数 144 回）のをやめ、立体のまま計算しておいた雲の絵（VR と同じ物）を貼る
// 空の色は、天気が変わったときに小さな絵へ 1 回だけ描く。太陽と月の円は、絵だとぼやけるので式で足す
const PSK={key:'',name:'',rt:null,q:null,mat:null,old:skyMesh.material,on:{value:0},go:0,ck:{value:null},dr:{value:0},sunD:{value:new V3()},cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc:new THREE.Scene()};
const SKYPIC={clear:'clear',cloudy:'cloudy',overcast:'over',rain:'rain',dusk:'dusk',night:'night'};
// 雲の絵を 1 枚読む（R＝日の当たり、G＝空の明るさの当たり、B＝濃さ）
const skyLoad=k=>fetch('fp/x/sky_'+k+'.jpg').then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none'})).then(i=>{const t=new THREE.Texture(i);t.flipY=false;t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return txFree(t,1);});
function psMake(){const M=REALX.skyMat,U=M.uniforms;
  PSK.rt=new THREE.WebGLRenderTarget(512,256,{depthBuffer:false,type:THREE.HalfFloatType});PSK.rt.texture.wrapS=THREE.RepeatWrapping;PSK.rt.texture.generateMipmaps=false;
  const vs=M.vertexShader.replace('vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;','vDir=vec3(uv,0.);gl_Position=vec4(position.xy,0.,1.);');
  const fs=M.fragmentShader.replace('vec3 d=normalize(vDir);','float th=(vDir.x-.5)*6.2831853,vs=vDir.y*2.-1.,ph=sign(vs)*pow(abs(vs),1.5)*1.5707963;vec3 d=vec3(sin(th)*cos(ph),sin(ph),cos(th)*cos(ph));')
    .replace('if(envMode<.5)L0+=','if(envMode>9.)L0+=').replace('smoothstep(.9996,.99975,mc)*(envMode<.5?6.:.6)','0.').replace('if(y>0.){vec2 uv','if(y>0.){}\n else if(y>9.){vec2 uv');
  if(vs===M.vertexShader||!fs.includes('envMode>9.')||!fs.includes('y>9.')||!fs.includes(')*0.+vec3(.035'))console.warn('空の式を差し替えられませんでした');
  PSK.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,depthTest:false,depthWrite:false,toneMapped:false}));PSK.q.frustumCulled=false;PSK.sc.add(PSK.q);
  PSK.mat=new THREE.ShaderMaterial({uniforms:{t:{value:PSK.rt.texture},ck:PSK.ck,on:PSK.on,dr:PSK.dr,sunD:PSK.sunD,sunDir:U.sunDir,moonDir:U.moonDir,cSun:U.cSun,cAmb:U.cAmb,night:U.night,flash:U.flash},side:THREE.BackSide,depthWrite:false,fog:false,
    vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}',
    fragmentShader:`uniform sampler2D t,ck;uniform vec3 sunD,sunDir,moonDir,cSun,cAmb;uniform float on,dr,night,flash;varying vec3 vDir;
void main(){vec3 d=normalize(vDir);float e=asin(clamp(d.y,-1.,1.))*.63661977,p=pow(abs(e),.6666667),a=atan(d.x,d.z)*.15915494+.5;
 vec3 c=textureLod(t,vec2(a,.5+.5*sign(e)*p),0.).rgb;
 c=mix(c,sunD,smoothstep(.99994,.99996,dot(d,sunDir))*step(.001,sunD.x))+vec3(3.3,3.72,4.5)*(night*smoothstep(.9996,.99975,dot(d,moonDir)));
 if(d.y>0.){vec3 k=textureLod(ck,vec2(a+dr,1.-p),0.).rgb;
  vec3 q=cSun*(k.r*2.35)+mix(vec3(dot(cAmb,vec3(.3,.5,.2))),cAmb,.62)*(k.g*1.28);q=mix(q,vec3(.026,.032,.046)*k.r*1.7+vec3(.0040,.0052,.0084)*k.g,night);
  c=mix(c,q*(1.+flash*3.),k.b*on);}
 gl_FragColor=vec4(c,1.);
#include <encodings_fragment>
}`});}
function psBake(){const x=renderer.xr.enabled,L=renderer.vrLit,rt=renderer.getRenderTarget();renderer.vrLit=false;renderer.xr.enabled=false;renderer.setRenderTarget(PSK.rt);renderer.render(PSK.sc,PSK.cam);renderer.setRenderTarget(rt);renderer.xr.enabled=x;renderer.vrLit=L;}
// 天気が決まったときに呼ぶ
function psSky(name){PSK.name=name;if(VR.on||MAPTYPE==='underground'||!renderer.capabilities.isWebGL2)return;
  if(!PSK.mat)psMake();const R=REALX.sunD;PSK.sunD.value.set(R[0],R[1],R[2]);psBake();skyMesh.material=PSK.mat;
  const k=SKYPIC[name]||'clear';if(k===PSK.key)return;
  PSK.key=k;PSK.go=0;PSK.on.value=0;if(PSK.ck.value){PSK.ck.value.dispose();PSK.ck.value=null;}
  skyLoad(k).then(t=>{if(PSK.key!==k){t.dispose();return;}PSK.ck.value=t;PSK.go=performance.now();}).catch(()=>{if(PSK.key===k){PSK.key='';if(!VR.on)skyMesh.material=PSK.old;}});}
// 雲は、ごくゆっくり回す（10 分で 20 度。日の当たる向きが、ずれて見えない速さ）
skyMesh.onBeforeRender=()=>{PSK.dr.value=(time*.0001)%1;if(PSK.go&&PSK.on.value<1)PSK.on.value=Math.min(1,(performance.now()-PSK.go)/800);};
// 画面が作り直されたとき（iPhone でほかのアプリから戻ったときなど）は、空の色の絵も描き直す
renderer.domElement.addEventListener('webglcontextrestored',()=>setTimeout(()=>{if(PSK.mat&&!VR.on)psBake();},60));
psFn=psSky;psSky(WX);
