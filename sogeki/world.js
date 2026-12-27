// 射撃場：地形、空、草木、土のう、塔、旗、的。向きは -z が的の側。長さはメートル
import * as T from './three.min.js';
const {sin,cos,exp,floor,abs,min,max,PI,hypot,sqrt}=Math;
export const EYE=new T.Vector3(0,5.94,.2);             // 撃つ人の目のあたり
export const BENCH=5.6, GND=4.85;                      // 射撃台の天板、足もとの地面
export const LANE={100:-5,200:9,300:-13,400:17,500:-20,600:22,700:-17,800:5};   // 距離ごとの的の列（横の位置）
export const TEX={}; let aniso=4;
export async function loadTex(renderer){
  aniso=min(8,renderer.capabilities.getMaxAnisotropy());
  const L=new T.TextureLoader(), f=['ground_c.jpg','ground_n.jpg','wood_c.jpg','wood_n.jpg','cloth_c.jpg','cloth_n.jpg','grit_n.jpg','bush.webp','grass.webp','bush2.webp','grass2.webp','rock_c.jpg','rock_n.jpg','paint_w.jpg','paint_g.jpg','sky_clear.jpg','sky_dusk.jpg'];
  await Promise.all(f.map(async n=>{const t=await L.loadAsync('./tex/'+n);t.wrapS=t.wrapT=/webp/.test(n)?T.ClampToEdgeWrapping:T.RepeatWrapping;
    t.anisotropy=aniso;if(/_c\.|webp|paint/.test(n))t.colorSpace=T.SRGBColorSpace;if(/sky/.test(n)){t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.anisotropy=1;}TEX[n.split('.')[0]]=t;}));
}
let LT=false,seed=11; export const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const hs=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;};
const vn=(x,y)=>{const i=floor(x),j=floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return (hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v;};
const fbm=(x,y,o)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x,y);const t=x*1.62+y*1.18;y=y*1.62-x*1.18+9.7;x=t+3.1;a*=.5;}return s;};
const ridge=(x,y,o)=>{let s=0,a=.5,w=1;for(let i=0;i<o;i++){let n=1-abs(vn(x,y)*2-1);n*=n*w;w=min(1,n*1.6);s+=a*n;const t=x*1.6+y*1.2;y=y*1.6-x*1.2+5.3;x=t+1.7;a*=.5;}return s;};
const ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
const rise=d=>d<100?0:27*Math.pow((d-100)/700,1.75);     // 奥ほど高い。遠い的が上に並んで見える
export function H(x,z){                                 // 地面の高さ
  const d=-z, r=hypot(x,z);
  let h=rise(min(max(d,0),1000))+(d>1000?0:0);
  h+=(fbm(x*.035+40,z*.035,3)-.45)*ss(12,60,r)*1.1+(fbm(x*.008,z*.008,2)-.4)*ss(90,300,r)*5*ss(20,90,abs(x)*1.4);
  h=h*(1-ss(35,10,d))+GND*ss(35,10,d);
  if(d>0&&d<900)for(const k in LANE){const e=d-k-7,u=abs(x-LANE[k]);if(abs(e)<9&&u<16)h+=2.5*exp(-e*e/7)*ss(12.5,7.5,u)*(.85+.3*vn(x*.7,z*.7));}   // 的のうしろの土手
  const side=max(0,abs(x)-(55+max(0,d)*.12));
  h+=ss(0,260,side)*(16+34*fbm(x*.006+3,z*.006,4));
  if(r>820){const m=ss(820,3600,r);h+=m*(120+620*ridge(x*.00052+1.3,z*.00052+4.2,6)*(.55+.45*ss(-.2,.9,-z/r)))+ss(820,1500,r)*60*fbm(x*.004,z*.004,5);}
  return h;
}
const roadX=z=>-1+7*sin(z*.0085)+3*sin(z*.021);

function terrain(){
  const R=[.4];while(R[R.length-1]<900){const r=R[R.length-1];R.push(r+min(3.4,max(.7,r*.022)));}
  while(R[R.length-1]<7000)R.push(R[R.length-1]*1.021);
  const A=[];for(let i=0;i<=96;i++)A.push(-.26+.52*i/96);{const n=100,a=.26,b=2*PI-.26;for(let i=1;i<=n;i++)A.push(a+(b-a)*i/n);}
  const nr=R.length,na=A.length,P=new Float32Array(nr*na*3),C=new Float32Array(nr*na*3);let p=0;
  for(let i=0;i<nr;i++)for(let j=0;j<na;j++,p+=3){const x=R[i]*sin(A[j]),z=-R[i]*cos(A[j]);P[p]=x;P[p+1]=H(x,z);P[p+2]=z;}
  const ix=[];for(let i=0;i<nr-1;i++)for(let j=0;j<na-1;j++){const a=i*na+j,b=a+na;ix.push(a,a+1,b,a+1,b+1,b);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();
  const N=g.attributes.normal.array;
  for(let i=0;i<nr;i++){const a=i*na*3,b=(i*na+na-1)*3;for(let k=0;k<3;k++)N[a+k]=N[b+k]=(N[a+k]+N[b+k])/2;}   // 角度の継ぎ目
  for(p=0;p<P.length;p+=3){const x=P[p],y=P[p+1],z=P[p+2],s=1-N[p+1],r=hypot(x,z),m=fbm(x*.02,z*.02,3),q=fbm(x*.0035+7,z*.0035,3);
    let c=[.92+.3*(m-.45),.9+.3*(m-.45),.88+.26*(m-.45)];
    const gr=ss(.42,.62,q)*.35;c=[c[0]*(1-gr*.42),c[1]*(1-gr*.2),c[2]*(1-gr*.42)];                // 乾いた草の地面
    const rk=ss(.1,.34,s)*ss(300,1200,r);c=[c[0]*(1-rk*.5),c[1]*(1-rk*.53),c[2]*(1-rk*.48)];       // 岩の斜面
    C[p]=c[0];C[p+1]=c[1];C[p+2]=c[2];}
  g.setAttribute('color',new T.BufferAttribute(C,3));
  // 地面の絵：近くは真上から貼る。遠くは「目から見た角度」で貼り、距離が倍になるごとに絵を取り替える（斜めに見ても絵が伸びない）
  const mk=far=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.97,map:TEX.ground_c,normalMap:TEX.ground_n,envMapIntensity:.75});m.customProgramCacheKey=()=>'ground'+far;
   m.onBeforeCompile=s=>{if(far){s.uniforms.rkC={value:TEX.rock_c};s.uniforms.rkN={value:TEX.rock_n};}
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float lit;varying float vL;varying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vL=lit;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying float vL;uniform sampler2D rkC,rkN;')
    .replace('#include <map_fragment>',`
      vec2 g0=vW.xz; vec3 ep=vW-vec3(${EYE.x.toFixed(2)},${EYE.y.toFixed(2)},${EYE.z.toFixed(2)}); float gd=length(ep.xz);
      vec2 an=vec2(atan(ep.x,-ep.z)/6.2831853,ep.y/gd/(6.2831853*.62)); float lv=log2(max(gd,12.)/24.), li=floor(lv), lf=smoothstep(.1,.9,lv-li);
      vec2 f0=an*exp2(li)*30.+li*.37, f1=an*exp2(li+1.)*30.+(li+1.)*.37;
      vec2 u1=g0*.42,u2=mat2(.8,.6,-.6,.8)*g0*.071,u3=mat2(.6,-.8,.8,.6)*g0*.0093;
      const vec3 av=vec3(.40,.28,.165); float nw=smoothstep(34.,12.,gd);
      vec3 a3=texture2D(map,u3).rgb/av, fa=mix(texture2D(map,f0).rgb,texture2D(map,f1).rgb,lf);
      vec3 al,a2=vec3(.28);
      ${far?`float rw=smoothstep(900.,1700.,gd);vec2 r0=an*vec2(20.,20.),r1=an*vec2(57.,57.)+.3;vec3 rc=texture2D(rkC,r0).rgb*(.6+.4*texture2D(rkC,r1).rgb/vec3(.26,.18,.12));al=mix(fa*mix(vec3(1.),a3,.5),rc*mix(vec3(1.),a3,.35),rw);`
       :`a2=texture2D(map,u2).rgb;vec3 a1=texture2D(map,u1).rgb;al=mix(fa*mix(vec3(1.),a2/av,.3*smoothstep(160.,30.,gd)),a1*mix(vec3(1.),a2/av,.55),nw)*mix(vec3(1.),a3,.6);
      float rx=g0.x-(-1.+7.*sin(g0.y*.0085)+3.*sin(g0.y*.021)),nz=fa.g*1.6-.45,rd=smoothstep(3.1,1.9,abs(rx)+nz*.8)*step(g0.y,-28.),rt=smoothstep(.55,.15,abs(abs(rx)-.95)+nz*.12)*rd;
      al=mix(al,al*1.1+vec3(.05,.041,.031),rd*.55);al=mix(al,al*.72,rt*.6);`}
      diffuseColor.rgb*=al*mix(vec3(.30,.33,.40),vec3(1.),vL);`)
    .replace('#include <normal_fragment_maps>',`
      { vec2 d=(texture2D(normalMap,f0).xy*2.-1.)*(1.-lf)+(texture2D(normalMap,f1).xy*2.-1.)*lf; vec3 rt3=normalize(vec3(-ep.z,0.,ep.x)); vec3 wn=inverseTransformDirection(normal,viewMatrix);
        ${far?`vec2 q=(texture2D(rkN,r0).xy*2.-1.)*.85+(texture2D(rkN,r1).xy*2.-1.)*.5;d=mix(d*.8,q,rw);wn+=rt3*d.x+vec3(0.,d.y,0.);`
        :`vec2 t1=texture2D(normalMap,u1).xy*2.-1.;wn+=mix((rt3*d.x+vec3(0.,d.y,0.))*1.15,vec3(t1.x,0.,-t1.y),nw);`}
        normal=normalize((viewMatrix*vec4(normalize(wn),0.)).xyz);}`);};return m;};
  const mts=[mk(0),mk(1)],lit=new T.BufferAttribute(new Float32Array(nr*na).fill(1),1);g.setAttribute('lit',lit);
  // 山の影：太陽の方へたどって、さえぎる山があるか
  const hAt=(x,z)=>{const r=hypot(x,z);if(r>=6900)return -1e3;let a=Math.atan2(x,-z);if(a<-.26)a+=2*PI;const j=a<=.26?(a+.26)/.52*96:96+(a-.26)/(2*PI-.52)*100;let lo=0,hi=nr-1;while(hi-lo>1){const m=lo+hi>>1;R[m]<=r?lo=m:hi=m;}
    const u=(r-R[lo])/(R[hi]-R[lo]),J=min(na-2,j|0),v=j-J,q=(i,j)=>P[(i*na+j)*3+1];return (q(lo,J)*(1-v)+q(lo,J+1)*v)*(1-u)+(q(hi,J)*(1-v)+q(hi,J+1)*v)*u;};
  const setLit=d=>{const L=lit.array;for(let i=0;i<nr;i++)for(let j=0;j<na;j++){const k=i*na+j;if(R[i]<150){L[k]=1;continue;}const x=P[k*3],y=P[k*3+1],z=P[k*3+2];let s=1,t=R[i]<900?12:R[i]*.022;for(let n=0;n<13;n++){const c=y+d.y*t-hAt(x+d.x*t,z+d.z*t);s=min(s,.5+c/(t*.06+1.5));if(s<=0)break;t*=1.38;}L[k]=max(0,min(1,s));}lit.needsUpdate=true;};
  // 角度と距離で切り分け、見えない所を描かない
  const G=new T.Group(),ca=[0,48,96,121,146,171,na-1],cr=[0];for(const lim of [60,300,900,7000]){let i=R.findIndex(r=>r>=lim);cr.push(i<0?nr-1:i);}
  for(let a=0;a<ca.length-1;a++)for(let r=0;r<cr.length-1;r++){const id=[];for(let i=cr[r];i<cr[r+1];i++)for(let j=ca[a];j<ca[a+1];j++){const q=i*na+j,b=q+na;id.push(q,q+1,b,q+1,b+1,b);}
    const s=new T.BufferGeometry();for(const k in g.attributes)s.setAttribute(k,g.attributes[k]);s.setIndex(id);
    const bb=new T.Box3(),v=new T.Vector3();for(const i of id)bb.expandByPoint(v.fromArray(P,i*3));s.boundingSphere=bb.getBoundingSphere(new T.Sphere());s.boundingBox=bb;
    const m=new T.Mesh(s,mts[r>=3?1:0]);m.receiveShadow=r===0;m.renderOrder=5+r;m.matrixAutoUpdate=false;G.add(m);}
  G.setLit=setLit;return G;
}

export const SKY={day:{sun:[.62,.62,.5],col:0xfff0dc,I:3.3,hem:1.0,top:[.10,.24,.56],hor:[.60,.68,.76],glow:[1,.9,.72],fog:0xb9c4cf,cl:1,exp:.84,map:'sky_clear',rot:.5},
  eve:{sun:[.86,.2,.32],col:0xffb877,I:3.3,hem:.8,top:[.13,.2,.42],hor:[.86,.60,.42],glow:[1,.62,.3],fog:0xc9a48a,cl:1,exp:.86,map:'sky_dusk',rot:-2.06}};
function sky(){
  const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{cl:{value:null},rot:{value:0},sc:{value:new T.Color()},sun:{value:new T.Vector3()},top:{value:new T.Color()},hor:{value:new T.Color()},glow:{value:new T.Color()},k:{value:1},fog:{value:new T.Color()}},
   vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
   fragmentShader:`uniform sampler2D cl;uniform vec3 sun,top,hor,glow,fog;uniform float k,rot;uniform vec3 sc;varying vec3 d;
   void main(){vec3 n=normalize(d);float y=max(n.y,0.),s=max(dot(n,sun),0.);
    vec3 c=mix(hor,top,1.-exp(-y*3.4));c=mix(fog,c,smoothstep(-.01,.12,n.y));
    c+=glow*(pow(s,9.)*.22+pow(s,90.)*.4);
    float t=pow(asin(clamp(n.y,0.,1.))/1.5707963,.6666667);vec4 q=texture2D(cl,vec2(fract(atan(n.x,n.z)/6.2831853+.5+rot),t));   // 立体の雲（計算で作った絵）。r＝日の当たり、g＝空の明るさ、b＝濃さ
    float al=q.b*k*smoothstep(.0,.05,n.y);vec3 cc=sc*(q.r*q.r*1.7)+mix(hor,vec3(.8,.86,.95),.5)*(q.g*.8);c=mix(c,mix(cc,fog,exp(-y*9.)*.75),al);
    c+=glow*smoothstep(.99955,.9998,s)*30.;
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
  const s=new T.Mesh(new T.SphereGeometry(1,48,24),m);s.frustumCulled=false;s.renderOrder=20;s.scale.setScalar(50);return s;
}
// 形をまとめて 1 回で描く道具
export function merge(list){let nv=0,ni=0;list=list.map(g=>{g=g.index?g:Object.assign(g,{index:null});if(!g.index){const n=g.attributes.position.count,a=new Uint32Array(n);for(let i=0;i<n;i++)a[i]=i;g.setIndex(new T.BufferAttribute(a,1));}nv+=g.attributes.position.count;ni+=g.index.count;return g;});
  const o=new T.BufferGeometry(),I=new Uint32Array(ni);for(const [k,s] of [['position',3],['normal',3],['uv',2]]){const a=new Float32Array(nv*s);let p=0;for(const g of list){a.set(g.attributes[k].array.subarray(0,g.attributes.position.count*s),p);p+=g.attributes.position.count*s;}o.setAttribute(k,new T.BufferAttribute(a,s));}
  let p=0,b=0;for(const g of list){const x=g.index;for(let i=0;i<x.count;i++)I[p++]=x.getX(i)+b;b+=g.attributes.position.count;}o.setIndex(new T.BufferAttribute(I,1));return o;}
const M4=new T.Matrix4();
export const at=(g,x,y,z,rx=0,ry=0,rz=0,s=1)=>g.applyMatrix4(M4.compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(s,s,s)));
export function box(w,h,d,k=1){const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,S=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const [a,b]=S[i>>2];u.setXY(i,u.getX(i)*a*k,u.getY(i)*b*k);}return g;}
function bag(){const g=new T.SphereGeometry(1,LT?10:14,LT?6:8),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const q=v=>Math.sign(v)*Math.pow(abs(v),.55);x=q(x);z=q(z);y=Math.sign(y)*Math.pow(abs(y),.7);
  const pin=1-.35*Math.pow(abs(x),6);p.setXYZ(i,x*.27*(1+.02*sin(z*9+y*4)),y*.075*pin*(1+.12*sin(x*7+z*5)),z*.15*pin);}g.computeVertexNormals();const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*7,u.getY(i)*3);return g;}
const std=(o)=>new T.MeshStandardMaterial(o);
export function canvasTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;return t;}

export function buildWorld(scene,lite){LT=lite;
  const W={};W.sky=sky();scene.add(W.sky);const land=terrain();scene.add(land);
  const wood=std({map:TEX.wood_c,normalMap:TEX.wood_n,roughness:.85}),cloth=std({map:TEX.cloth_c,normalMap:TEX.cloth_n,roughness:.95}),
    steel=std({color:0x5d6058,metalness:.6,roughness:.55,normalMap:TEX.grit_n}),olive=std({color:0x4b513a,roughness:.7,normalMap:TEX.grit_n,normalScale:new T.Vector2(.35,.35)}),conc=std({color:0x8f8674,roughness:.95,normalMap:TEX.grit_n,normalScale:new T.Vector2(.7,.7)});
  W.mat={wood,cloth,steel,olive};
  const add=(gs,m,sh=true)=>{const o=new T.Mesh(merge(gs),m);o.castShadow=o.receiveShadow=sh;o.matrixAutoUpdate=false;scene.add(o);return o;};
  // 射撃台と土のう
  {const w=[],c=[],b=[],st=[];
   for(const X of [-5.2,-2.6,0,2.6,5.2]){for(let i=0;i<6;i++)w.push(at(box(1.35,.045,.142,2),X,BENCH-.022,-.72+i*.148+.03,0,0,0));
     for(const sx of[-1,1])for(const z of[-.6,.05])w.push(at(box(.09,BENCH-GND,.09,2),X+sx*.55,(BENCH+GND)/2-.03,z));w.push(at(box(1.1,.1,.05,2),X,BENCH-.1,-.6),at(box(1.1,.1,.05,2),X,BENCH-.1,.05));
     if(X)st.push(at(box(.4,.05,.4,2),X,GND+.5,.62)),[-1,1].forEach(a=>[-1,1].forEach(e=>st.push(at(box(.04,.5,.04,2),X+a*.15,GND+.25,.62+e*.15))));}
   c.push(at(box(14.5,.12,3.2,.5),0,GND-.02,.1));
   const P=bag();const put=(x,y,z,r=0)=>b.push(at(P.clone(),x,y,z,(rnd()-.5)*.08,r+(rnd()-.5)*.16,(rnd()-.5)*.06,.95+rnd()*.1));
   for(let l=0;l<4;l++)for(let i=0;i<28;i++){const x=-7.2+i*.53+(l%2)*.26;if(abs(x)<7.4)put(x,GND+.09+l*.128,-1.75+(rnd()-.5)*.04);}
   put(-.34,BENCH+.075,-.5,.5);put(.42,BENCH+.075,-.46,-.4);
   add(w,wood);add(st,wood);add(c,conc);add(b,cloth);
   // 弾の箱、観測用の望遠鏡
   const k=[at(box(.28,.17,.15,2),.44,BENCH+.085,.02,0,.3),at(box(.29,.02,.16,2),.44,BENCH+.18,.02,0,.3)];add(k,olive);
   const lathe=(pr)=>{const g=new T.LatheGeometry(pr.map(p=>new T.Vector2(p[1],p[0])),20);g.rotateX(-PI/2);return g;};
   const sc=[at(lathe([[-.02,0],[-.02,.02],[.05,.022],[.07,.03],[.2,.034],[.3,.042],[.33,.042],[.33,.036],[.31,0]]),2.25,BENCH+.33,-.2,.02,-.1)];for(const a of[0,2.1,4.2])sc.push(at(new T.CylinderGeometry(.006,.006,.33,6),2.25+sin(a)*.06,BENCH+.16,-.3+cos(a)*.06,cos(a)*-.37,0,sin(a)*.37));add(sc,olive);}
  // 管制塔、小屋、コンテナ、柵、電柱
  {const w=[],s=[],d=[];const tx=-34,tz=-58,ty=H(tx,tz);for(const a of[-1,1])for(const b of[-1,1])w.push(at(box(.2,7,.2,1),tx+a*1.5,ty+3.4,tz+b*1.5));
   for(let i=0;i<3;i++)for(const a of[-1,1]){w.push(at(box(3.9,.1,.06,1),tx,ty+1.2+i*2,tz+a*1.5,0,0,(i%2?1:-1)*.5));w.push(at(box(.06,.1,3.9,1),tx+a*1.5,ty+1.2+i*2,tz,(i%2?1:-1)*.5));}
   w.push(at(box(4,.12,4,1),tx,ty+6.9,tz));for(const a of[-1,1]){w.push(at(box(4,1,.06,1),tx,ty+7.45,tz+a*1.95),at(box(.06,1,4,1),tx+a*1.95,ty+7.45,tz));for(const b of[-1,1])w.push(at(box(.12,2.4,.12,1),tx+a*1.8,ty+8.1,tz+b*1.8));}
   s.push(at(box(4.7,.08,4.7,1),tx,ty+9.35,tz,.06));for(let i=0;i<14;i++)w.push(at(box(.5,.04,.05,1),tx+2.05,ty+.5*i+.3,tz+.4));
   const con=(x,z,r,L=6)=>{const y=H(x,z)-.1,g=[box(2.44,2.59,L,1)];for(let i=0;i<L/.28;i++)for(const a of[-1,1])g.push(at(box(.05,2.3,.13,1),a*1.23,0,-L/2+.2+i*.28));for(const a of[-1,1])for(const b of[-1,1])g.push(at(box(.14,2.66,.14,1),a*1.2,0,b*(L/2-.05)));g.forEach(q=>d.push(at(q,x,y+1.3,z,0,r)));};
   con(-44,-52,.3);con(31,-96,1.3);con(34,-101,1.22);con(46,-330,.4,12);con(43,-338,1.1);con(-52,-420,.9);con(-9,14,1.57,6);
   for(let i=0;i<16;i++){const z=40-i*62,x=62+max(0,-z)*.12+6,y=H(x,z);w.push(at(new T.CylinderGeometry(.13,.17,9,7),x,y+4.3,z),at(box(1.9,.1,.1,1),x,y+8.2,z));}
   for(let i=0;i<42;i++)for(const a of[-1,1]){const x=a*(9+i*1.1),z=-2.5-i*2.2;s.push(at(box(.05,1.3,.05,1),x,H(x,z)+.6,z));}
   add(w,wood,false);add(s,steel,false);const cm=std({color:0x6b6a4e,roughness:.75,normalMap:TEX.grit_n});add(d,cm,false);}
  // 岩、低木、草
  {const q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),sc=new T.Vector3(),m=new T.Matrix4(),col=new T.Color();
   const ok=(x,z,s)=>{const d=-z;if(d<6)return hypot(x,z)>11;for(const k in LANE){const t=LANE[k]*d/k,n=abs(x-t);if(d<+k+12&&n<11&&d>k-2)return false;if(d<+k&&d>k*.72&&n<9+s)return false;}if(abs(x-roadX(z))<2.8+s)return false;return true;};
   const spot=(s,near)=>{for(;;){const f=rnd(),d=near?6+f*f*90:20+sqrt(f)*980,a=near?(rnd()-.5)*2.4:(rnd()-.5)*(rnd()<.5?.16:rnd()<.6?.6:1.9),x=d*sin(a),z=-d*cos(a);if(ok(x,z,s)&&fbm(x*.03+5,z*.03,2)>(near?.12:.2)+.2*rnd())return[x,z];}};
   const sow=(g,mt,n,f,near)=>{const cells={},fc=near?null:card(1);for(let i=0;i<n;i++){const[s,hh]=f(),[x,z]=spot(s,near);const key=-z<70?'a':-z<260?'b'+(x>0):'c'+(x>0);(cells[key]??=[]).push([x,z,s,hh]);if(s>.45&&-z>8)SH.push([x,z,s]);}
     for(const k in cells){const L=cells[k],flat=fc&&k[0]!=='a'&&!g.userData.solid,I=new T.InstancedMesh(flat?fc:g,mt,L.length);L.forEach(([x,z,s,hh],i)=>{e.set(0,flat?Math.atan2(EYE.x-x,EYE.z-z)+(rnd()-.5)*.5:rnd()*7,0);m.compose(v.set(x,H(x,z)-s*.05,z),q.setFromEuler(e),sc.set(rnd()<.5&&!g.userData.solid?-s:s,s*hh,s));I.setMatrixAt(i,m);const b=.72+rnd()*.5;I.setColorAt(i,col.setRGB(b*(1+.15*rnd()),b,b*(.85+.2*rnd())));});I.computeBoundingSphere();I.matrixAutoUpdate=false;scene.add(I);}};
   const shT=canvasTex(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.5,'rgba(0,0,0,.36)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64);}),SH=[];
   const card=(n)=>{const L=[];for(let i=0;i<n;i++){const g=new T.PlaneGeometry(1.25,1,1,1);at(g,0,.5,0,0,n>1?i*PI/n+.3:0);const N=g.attributes.normal,P=g.attributes.position;for(let j=0;j<P.count;j++){v.set(P.getX(j)*.9,.55+P.getY(j)*.5,P.getZ(j)*.9).normalize();N.setXYZ(j,v.x,v.y,v.z);}L.push(g);}return merge(L);};
   const leaf=t=>{const o=std({color:new T.Color(1.45,1.42,1.3),map:t,alphaTest:.42,side:T.DoubleSide,roughness:1,envMapIntensity:.8});o.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <alphatest_fragment>','diffuseColor.a*=1.+.25*max(0.,log2(max(length(dFdx(vMapUv*512.)),length(dFdy(vMapUv*512.)))));\n#include <alphatest_fragment>');};return o;};   // 遠くで葉が消えないように濃くする
   const lb=leaf(TEX.bush),lb2=leaf(TEX.bush2),lg=leaf(TEX.grass),lg2=leaf(TEX.grass2);
   sow(card(3),lb2,lite?1500:2200,()=>[.45+rnd()*rnd()*1.5,.8+rnd()*.35]);
   sow(card(3),lb,lite?1500:2200,()=>[.55+rnd()*rnd()*1.7,.8+rnd()*.35]);
   sow(card(2),lg2,lite?6500:9000,()=>[.25+rnd()*.5,.7+rnd()*.5]);
   sow(card(2),lg,lite?6500:9000,()=>[.35+rnd()*.6,.8+rnd()*.5]);
   sow(card(2),lg,lite?500:800,()=>[.25+rnd()*.35,.9+rnd()*.5],true);sow(card(2),lg2,lite?500:800,()=>[.25+rnd()*.35,.9+rnd()*.5],true);
   const rg=new T.IcosahedronGeometry(1,1),P=rg.attributes.position;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const a=.72+.5*vn(v.x*1.9+9,v.y*1.9+v.z*2.3+9);v.multiplyScalar(a);v.y*=.68;P.setXYZ(i,v.x,v.y,v.z);}rg.computeVertexNormals();rg.userData.solid=1;
   W.shade=()=>{const g=new T.PlaneGeometry(1.9,1.5);g.rotateX(-PI/2);const I=new T.InstancedMesh(g,new T.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),SH.length),up=new T.Vector3(0,1,0),n=new T.Vector3();SH.forEach(([x,z,s],i)=>{n.set(H(x-.5,z)-H(x+.5,z),1,H(x,z-.5)-H(x,z+.5)).normalize();const X=x-s*.35,Z=z-s*.25;m.compose(v.set(X,H(X,Z)+.03,Z),q.setFromUnitVectors(up,n),sc.set(s,s,s));I.setMatrixAt(i,m);});I.frustumCulled=false;scene.add(I);};
   sow(rg,std({map:TEX.ground_c,normalMap:TEX.ground_n,color:0xc9bfb2,roughness:.95}),lite?500:800,()=>[.12+Math.pow(rnd(),5)*1.9,.8+rnd()*.5]);W.shade();}
  // 番号板
  for(const k in LANE){const x=LANE[k]-8.2,z=-k+.5,y=H(x,z),s=1+k/500;const t=canvasTex(256,192,(c,w,h)=>{c.fillStyle='#e9e4d6';c.fillRect(0,0,w,h);c.strokeStyle='#22241d';c.lineWidth=12;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#1c1e18';c.font='900 150px "Arial Narrow",Impact,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(k/100,w/2,h/2+10);});
    const b=new T.Mesh(new T.PlaneGeometry(1.2*s,.9*s),std({map:t,roughness:.8}));b.position.set(x,y+1.5*s,z);b.rotation.y=Math.atan2(-x,k*1);scene.add(b);add([at(box(.09,2*s,.09),x-.4*s,y+s*.95,z-.07),at(box(.09,2*s,.09),x+.4*s,y+s*.95,z-.07)],wood,false);}
  // 風を見る旗
  W.flags=[];{const pole=[],fm=std({color:0xc8301c,roughness:.8,side:T.DoubleSide});fm.onBeforeCompile=s=>{s.uniforms.wt=W.wt;s.uniforms.wv=W.wv;s.vertexShader='uniform float wt,wv;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      float a=abs(wv),x0=position.x,ang=mix(1.42,.06,smoothstep(.1,4.6,a));float ph=wt*(3.+a*1.7)+instanceMatrix[3].z*.7;float fl=sin(x0*5.-ph)*.13*x0*(.25+a*.24);
      vec3 transformed=vec3((wv<0.?-1.:1.)*x0*cos(ang),position.y-x0*sin(ang)+fl*.35,fl+sin(x0*9.-ph*1.7)*.03*a*.4);`);};
   const g=new T.PlaneGeometry(1.7,.85,18,5);g.translate(.85,0,0);W.wt={value:0};W.wv={value:0};const F=[[-11,-46,1],[15,-140,1.2],[-22,-248,1.4],[26,-350,1.6],[-29,-455,1.8],[33,-560,2.1],[-27,-650,2.3],[15,-760,2.6]];
   const I=new T.InstancedMesh(g,fm,F.length),m=new T.Matrix4();F.forEach(([x,z,s],i)=>{const y=H(x,z);pole.push(at(new T.CylinderGeometry(.03*s,.045*s,5*s,6),x,y+2.5*s,z));m.makeScale(s,s,s).setPosition(x,y+4.5*s,z);I.setMatrixAt(i,m);});I.frustumCulled=false;scene.add(I);add(pole,steel,false);}
  // 光
  W.sun=new T.DirectionalLight(0xffffff,3);W.sun.castShadow=true;W.sun.shadow.mapSize.set(lite?1024:2048,lite?1024:2048);Object.assign(W.sun.shadow.camera,{left:-4.5,right:4.5,top:3.5,bottom:-3.5,near:1,far:40});W.sun.shadow.bias=-.0006;W.sun.shadow.normalBias=.012;W.sun.target.position.set(0,BENCH,-.4);
  scene.add(W.sun,W.sun.target);
  W.setSky=(name,renderer)=>{const s=SKY[name],u=W.sky.material.uniforms,d=new T.Vector3(...s.sun).normalize();u.sun.value.copy(d);u.top.value.setRGB(...s.top);u.hor.value.setRGB(...s.hor);u.glow.value.setRGB(...s.glow);u.k.value=s.cl;u.cl.value=TEX[s.map];u.rot.value=(s.rot-Math.atan2(d.x,d.z))/(2*PI);u.sc.value.set(s.col);land.setLit(d);u.fog.value.set(s.fog);
    W.sun.color.set(s.col);W.sun.intensity=s.I;W.sun.position.copy(W.sun.target.position).addScaledVector(d,20);scene.fog=new T.FogExp2(s.fog,.0003);renderer.toneMappingExposure=s.exp;W.sunDir=d;
    const pm=new T.PMREMGenerator(renderer),es=new T.Scene(),sk=new T.Mesh(W.sky.geometry,W.sky.material.clone());sk.material.toneMapped=false;sk.scale.setScalar(50);sk.material.uniforms.glow.value.multiplyScalar(.6);const gd=new T.Mesh(new T.CircleGeometry(40,24),new T.MeshBasicMaterial({color:name==='eve'?0x8a6448:0xa08560}));gd.rotation.x=-PI/2;gd.position.y=-1.5;es.add(sk,gd);
    W.env?.dispose();const xr=renderer.xr.enabled;renderer.xr.enabled=false;W.env=pm.fromScene(es,0,.1,100);renderer.xr.enabled=xr;pm.dispose();scene.environment=W.env.texture;scene.environmentIntensity=s.hem;};
  return W;
}

// ---- 的 ----
function sil(w,h){const s=new T.Shape(),a=w/2,n=w*.17,k=h*.72;s.moveTo(-a,0);s.lineTo(a,0);s.lineTo(a,k-.05);s.quadraticCurveTo(a,k,a-.07,k+.02);s.lineTo(n,k+.05);s.lineTo(n,h-.08);s.quadraticCurveTo(n,h,0,h);s.quadraticCurveTo(-n,h,-n,h-.08);s.lineTo(-n,k+.05);s.lineTo(-a+.07,k+.02);s.quadraticCurveTo(-a,k,-a,k-.05);return s;}
export function buildTargets(scene,W){
  const L=[],tilt=(o,x,z)=>o.rotation.y=Math.atan2(-x,-z);
  const splG=new T.CircleGeometry(1,12),splM=new T.MeshStandardMaterial({color:0x4d4f50,metalness:.7,roughness:.45,polygonOffset:true,polygonOffsetFactor:-2});
  const base=(o)=>{L.push(o);o.marks=[];o.mark=(x,y)=>{const m=new T.Mesh(splG,o.kind==='paper'?new T.MeshBasicMaterial({color:0x0b0b0b}):splM);m.scale.setScalar(o.kind==='paper'?.011:.035+.012*o.d/200);m.position.set(x,y,o.th+.004);o.face.add(m);o.marks.push(m);if(o.marks.length>14)o.face.remove(o.marks.shift());};o.clean=()=>{o.marks.forEach(m=>o.face.remove(m));o.marks=[];};return o;};
  // 紙の的（100 m）
  {const d=100,x=LANE[d],z=-d,y=H(x,z),g=new T.Group();g.position.set(x,y,z);tilt(g,x,z);scene.add(g);
   const t=canvasTex(1024,1024,(c,w)=>{c.fillStyle='#ece6d4';c.fillRect(0,0,w,w);for(let r=10;r>0;r--){c.beginPath();c.arc(w/2,w/2,r*w*.045,0,7);c.fillStyle=r<=4?'#16171a':'#ece6d4';c.fill();c.lineWidth=2.5;c.strokeStyle=r<=4?'#d8d2c0':'#26282c';c.stroke();if(r>1&&r<10){c.fillStyle=r<=4?'#d8d2c0':'#26282c';c.font='700 24px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(11-r,w/2+(r-.5)*w*.045,w/2);c.fillText(11-r,w/2-(r-.5)*w*.045,w/2);}}});
   const face=new T.Group();face.position.y=1.5;g.add(face);const p=new T.Mesh(new T.PlaneGeometry(1.2,1.2),new T.MeshStandardMaterial({map:t,roughness:.9}));p.position.z=.012;face.add(p);
   g.add(new T.Mesh(merge([at(box(1.34,1.34,.02,1),0,1.5,0),at(box(.09,2.3,.09,1),-.6,1.05,-.05),at(box(.09,2.3,.09,1),.6,1.05,-.05)]),W.mat.wood));
   base({kind:'paper',d,g,face,th:.012,w:1.2,h:1.2,cy:0,up:1,test:(x,y)=>{const r=hypot(x,y);if(abs(x)>.6||abs(y)>.6)return null;return{v:max(0,10-floor(r/.054)),r};}});}
  // 吊った鉄板
  const white=new T.MeshStandardMaterial({map:TEX.paint_w,roughness:.62,normalMap:TEX.grit_n}),uvf=(g,w,h)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/w+.5,u.getY(i)/h);return g;},org=new T.MeshStandardMaterial({color:0xd86a1e,roughness:.6,normalMap:TEX.grit_n});
  for(const d of[200,300,400,500,600,700,800]){const x=LANE[d]-3.4,z=-d,y=H(x,z),s=1+(d-200)/1100,g=new T.Group();g.position.set(x,y,z);tilt(g,x,z);scene.add(g);
   const w=.62*s,h=1.12*s,top=2.15*s;g.add(new T.Mesh(merge([at(box(w+1,.09,.09),0,top,0),...[-1,1].flatMap(a=>[at(box(.08,top*1.05,.08),a*(w/2+.42),top/2,.32,-.29),at(box(.08,top*1.05,.08),a*(w/2+.42),top/2,-.32,.29)])]),W.mat.steel));
   const face=new T.Group();face.position.y=top;g.add(face);const eg=uvf(new T.ExtrudeGeometry(sil(w,h),{depth:.03,bevelEnabled:false}),w,h);const m=new T.Mesh(eg,white);m.position.y=-h-.22;face.add(m);const hd=new T.Mesh(new T.CircleGeometry(w*.135,20),org);hd.position.set(0,-.22-h*.14,.033);face.add(hd);
   const ch=new T.Mesh(merge([-1,1].map(a=>at(box(.02,h*.29+.23,.02),a*w*.36,-(h*.29+.23)/2,0))),W.mat.steel);face.add(ch);
   base({kind:'steel',d,g,face,th:.034,w,h,cy:-h/2-.22,up:1,sw:0,sv:0,test:(X,Y)=>{const u=Y+h+.22;if(u<0||u>h)return null;const hw=u<h*.74?w/2:w*.17;return abs(X)<hw?{v:u>h*.74?2:1}:null;}});}
  // 起き上がる的、横に動く的
  const grn=new T.MeshStandardMaterial({map:TEX.paint_g,roughness:.75,normalMap:TEX.grit_n}),wht=new T.MeshStandardMaterial({color:0xddd8c8,roughness:.8});
  const pop=(d,x,kind)=>{const z=-d+1.2,s=1+(d-100)/1000,y=H(x,z),g=new T.Group();g.position.set(x,y,z);tilt(g,x,z);scene.add(g);const w=.52*s,h=1.02*s,face=new T.Group();face.position.y=.12;g.add(face);
   const m=new T.Mesh(uvf(new T.ExtrudeGeometry(sil(w,h),{depth:.03,bevelEnabled:false}),w,h),grn);face.add(m);const c=new T.Mesh(new T.PlaneGeometry(w*.42,h*.3),wht);c.position.set(0,h*.46,.033);face.add(c);
   if(kind==='pop')g.add(new T.Mesh(merge([at(box(w+.9,.34,.3,.5),0,.12,.42)]),W.mat.wood));else g.add(new T.Mesh(merge([at(box(w*.9,.14,.5),0,.07,0)]),W.mat.steel));
   return base({kind,d,g,face,th:.034,w,h,cy:h/2,up:0,want:0,x0:x,sp:0,test:(X,Y)=>{if(Y<0||Y>h)return null;const hw=Y<h*.74?w/2:w*.17;return abs(X)<hw?{v:Y>h*.74?2:1}:null;}});};
  for(const d of[100,200,300,400,500,600,700,800])pop(d,LANE[d]+(d===100?4.2:3.2),'pop');
  for(const d of[200,300]){const c=d===200?-9:9,m=pop(d,c,'move');m.c=c;m.dr=1;m.span=d===200?6:9;const y=[];for(let i=-m.span-1;i<m.span+1;i+=1)y.push(at(box(1.02,.05,.07),c+i+.5,H(c+i+.5,-d+1.2)+.02,-d+1.2+.2),at(box(1.02,.05,.07),c+i+.5,H(c+i+.5,-d+1.2)+.02,-d+1.2-.2));const r=new T.Mesh(merge(y),W.mat.steel);scene.add(r);}
  return L;
}
