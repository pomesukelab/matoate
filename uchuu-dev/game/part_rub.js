// ================= がれき =================
// 前は、つぶした岩 1 個と箱 60 個ほどを並べた物で、1 軒につき 43 回も描いていた。今は 1 軒を 1 つの形にまとめる：
// くだけた物の低い山（絵を貼った、でこぼこの面）の上に、床の板・柱・外壁のかけら・かたまり・鉄筋を、場所から決まる種で並べる。家は かわら屋根と木、倉庫とコンテナは波板と鉄骨。まわりの地面には、ほこりを重ねる
// 絵は fp/x/rub.webp（asset/town/rubble.py）。512×512 が 9 枚。1 画素に、面の向き（赤・緑）、明るさ（青。平方根で持つ）、色あい（すけ具合の所。茶色〜青）を入れて、1 回読むだけですませる
const RUU={t:{value:null}},RUT=[2,1,3.2,1.4,1.6,3.2,1.6,1.8,1.8]; // 絵 1 枚の大きさ（m）
function ruTex(){const S=512,N=9,p=new Uint8Array(4*4*N*4);for(let i=0;i<p.length;i+=4){p[i]=p[i+1]=128;p[i+2]=140;p[i+3]=134;}
  const t=new THREE.DataTexture2DArray(p,4,4,N);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;RUU.t.value=t;
  fetch('fp/x/rub.webp').then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none'})).then(im=>{const o=new Uint8Array(S*S*4*N),c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true}),G=Float32Array.from({length:256},(_,i)=>i<11?i/255/12.92:Math.pow((i/255+.055)/1.055,2.4));let k=0;
    const go=()=>{x.drawImage(im,k%3*S,(k/3|0)*S,S,S,0,0,S,S);const a=x.getImageData(0,0,S,S).data;x.drawImage(im,k%3*S,(3+(k/3|0))*S,S,S,0,0,S,S);const n=x.getImageData(0,0,S,S).data,q=k*S*S*4;
      for(let i=0;i<a.length;i+=4){const r=G[a[i]],b=G[a[i+2]],l=(r+b)*.5+1e-5;o[q+i]=n[i];o[q+i+1]=n[i+1];o[q+i+2]=Math.sqrt(l)*255;o[q+i+3]=127.5+127.5*(r-b)*.5/l;}
      if(++k<N){setTimeout(go,0);return;}c.width=c.height=1;t.dispose();t.image={data:o,width:S,height:S,depth:N};t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=MOB?2:8;t.needsUpdate=true;t.onUpdate=()=>{t.onUpdate=null;if(MOB)t.image={data:null,width:S,height:S,depth:N};};};go();}).catch(()=>{});}
// k: 0 積もったがれき、1 飛び散るかけら（箱の大きさに合わせて絵を貼る）、2 地面のほこり（すける）
function ruMat(k){const m=new THREE.MeshStandardMaterial({roughness:.94,metalness:0,envMapIntensity:.55});if(k===2){m.transparent=true;m.depthWrite=false;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;}m.userData.vrPlain=false;
  m.onBeforeCompile=sh=>{if(!RUU.t.value)ruTex();sh.uniforms.ruT=RUU.t;
    sh.vertexShader='attribute vec2 rU;attribute vec4 rC;varying vec3 vRU,vRC;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(k===1?`{vec3 s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));float a=floor(rC.y*4.+.5),L=floor(rC.a*255.+.5);
#ifdef USE_INSTANCING_COLOR
{float q=floor(vColor.r*.25);vColor.r-=q*4.;if(q>.5)L=q;}
#endif

 vRU=vec3(rU*(a<.5?s.xz:a<1.5?s.zy:s.xy)*(L<.5?.5:L<1.5?1.:.6)+fract(s.xz*vec2(7.31,3.77)),L);vRC=vec3(rC.x*.5);}`:''+(k===2?'vRU=vec3(rU,floor(rC.g*255.+.5));vRC=rC.rba;':'vRU=vec3(rU,floor(rC.a*255.+.5));vRC=rC.rgb;')));
    sh.fragmentShader='uniform highp sampler2DArray ruT;varying vec3 vRU,vRC;vec4 rD;\n'+sh.fragmentShader.replace('#include <map_fragment>',k===2?`rD=texture(ruT,vRU);{float b=texture(ruT,vec3(vRU.yx*.31,2.),2.5).b,s=smoothstep(0.,.30,vRC.y*1.55-1.+(rD.b-.42)*1.6+(b-.46)*.9),d=smoothstep(.22,1.15,vRC.z+(b-.46)*.9)*.58,t=rD.a*2.-1.004;
 diffuseColor=vec4(mix(vec3(.205,.19,.165)*(.6+.8*b),vRC.x*(rD.b*rD.b*2.)*vec3(1.+t,1.-.7*t*t,1.-t),s),max(d,s));rD.rg=mix(vec2(.502),rD.rg,s);}`:
      'rD=texture(ruT,vRU);{float t=rD.a*2.-1.004;diffuseColor.rgb=vRC*(rD.b*rD.b*2.)*vec3(1.+t,1.-.7*t*t,1.-t);}')
      .replace('#include <normal_fragment_maps>',`{vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);vec2 s=dFdx(vRU.xy),q=dFdy(vRU.xy);float d=s.x*q.y-q.x*s.y<0.?-1.:1.;vec3 T=(a*q.y-b*s.y)*d,B=(b*s.x-a*q.x)*d;float k=max(dot(T,T),dot(B,B));k=k>0.?inversesqrt(k):0.;vec2 n=rD.rg*2.-1.004;normal=normalize(normal+(T*n.x+B*n.y)*(k*1.25));}`);};
  m.customProgramCacheKey=()=>'rub'+k;return m;}
const RUM=ruMat(0),RUI=ruMat(1),RUD=ruMat(2);
// ---- 部品。x,z が横、y が厚み。頂点ごとに、色 3 つ、絵の番号、染め方（0 そのまま、1 外壁の色、2 鉄板の色）
let RUQ=null;
function ruKit(seed){const R=mulberry32(seed),r=(a,b)=>a+R()*(b-a),P=[],N=[],U=[],C=[],I=[],ou=R()*3,ov=R()*3;
  const nor=p=>{let x=0,y=0,z=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];x+=(a[1]-b[1])*(a[2]+b[2]);y+=(a[2]-b[2])*(a[0]+b[0]);z+=(a[0]-b[0])*(a[1]+b[1]);}const m=Math.hypot(x,y,z)||1;return [x/m,y/m,z/m];};
  const vtx=(q,n,l,c,f,fl)=>{const T=fl?60:RUT[l];let u,v;if(Math.abs(n[1])>.7){u=q[0];v=q[2];}else{const h=Math.hypot(n[0],n[2]);u=(q[0]*n[2]-q[2]*n[0])/h;v=-q[1];}P.push(q[0],q[1],q[2]);N.push(n[0],n[1],n[2]);U.push(u/T+ou,v/T+ov);C.push(c[0],c[1],c[2],l,f||0);return P.length/3-1;};
  const face=(p,l,c,f,fl)=>{const n=nor(p),b=p.map(q=>vtx(q,n,l,c,f,fl));for(let i=2;i<b.length;i++)I.push(b[0],b[i-1],b[i]);};
  const fan=(o,g,l,c,f)=>{const n=nor(g),a=vtx(o,n,l,c,f),b=g.map(q=>vtx(q,n,l,c,f));for(let i=0;i<b.length;i++)I.push(a,b[i],b[(i+1)%b.length]);};
  // 丸い棒（三角の筒）。鉄筋、管
  const rod=(L,w,c,l)=>{const s=[];for(let i=0;i<L.length;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],d=new V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),x=new V3().crossVectors(d,Math.abs(d.y)>.8?new V3(1,0,0):new V3(0,1,0)).normalize(),y=new V3().crossVectors(x,d);s.push([0,1,2].map(k=>{const t=k*2.0944+.5,n=[x.x*Math.cos(t)+y.x*Math.sin(t),x.y*Math.cos(t)+y.y*Math.sin(t),x.z*Math.cos(t)+y.z*Math.sin(t)],e=P.length/3;P.push(L[i][0]+n[0]*w,L[i][1]+n[1]*w,L[i][2]+n[2]*w);N.push(...n);U.push(ou+t*.01,ov+i*.01);C.push(c[0],c[1],c[2],l||0,0);return e;}));}
    for(let i=0;i<s.length-1;i++)for(let k=0;k<3;k++){const a=s[i][k],b=s[i][(k+1)%3],e=s[i+1][k],f=s[i+1][(k+1)%3];I.push(a,f,b,a,e,f);}};
  const rust=()=>{const k=r(.7,1.2);return [.40*k,.21*k,.13*k];},bar=(o,d,L,w)=>{if(R()<.45){rod([o,[o[0]+d[0]*L,o[1]+d[1]*L,o[2]+d[2]*L]],w||.0125,rust());return;}const m=[o[0]+d[0]*L*.5,o[1]+d[1]*L*.5,o[2]+d[2]*L*.5],e=[m[0]+(d[0]+r(-.7,.7))*L*.5,m[1]+(d[1]+r(-.9,.5))*L*.5,m[2]+(d[2]+r(-.7,.7))*L*.5];rod([o,m,e],w||.0125,rust());};
  const box=(x0,y0,z0,x1,y1,z1,l,c,f,fl)=>{const a=[x0,y0,z1],b=[x1,y0,z1],d=[x1,y1,z1],e=[x0,y1,z1],a2=[x0,y0,z0],b2=[x1,y0,z0],d2=[x1,y1,z0],e2=[x0,y1,z0];for(const q of [[a,b,d,e],[b2,a2,e2,d2],[b,b2,d2,d],[a2,a,e,e2],[e,d,d2,e2],[a2,b2,b,a]])face(q,l,c,f,fl);};
  return {R,r,P,N,U,C,I,face,fan,rod,bar,box,rust,out:()=>({P:new Float32Array(P),N:new Float32Array(N),U:new Float32Array(U),C:new Float32Array(C),I:new Uint16Array(I),n:P.length/3})};}
function ruProto(){if(RUQ)return RUQ;const Q=RUQ={},def=(k,n,f)=>{Q[k]=[];for(let i=0;i<n;i++){const K=ruKit(k.length*911+k.charCodeAt(0)*31+k.charCodeAt(1)*7+i*101);f(K,i);Q[k].push(K.out());}},W=[1,1,1];
  // ちぎれた板：上の面 t、下の面 b、割れ口は砂利の見える面
  const plate=(K,a,b,th,t,f,bt,reb,n)=>{const {r,R}=K,g=[],h=[];n=n||6;for(let i=0;i<n;i++){const q=(i+r(-.28,.28))/n*6.2832,c=Math.cos(q),s=Math.sin(q),e=(.45+.55/Math.max(Math.abs(c),Math.abs(s)))*r(.84,1.04);g.push([c*e*a,s*e*b]);if(R()<.6)g.push(null);}
      for(let i=0;i<g.length;i++)if(!g[i]){const p=g[(i+g.length-1)%g.length],q=g[(i+1)%g.length]||g[0],k=r(.88,1.06);g[i]=[(p[0]+q[0])*.5*k,(p[1]+q[1])*.5*k];}
      const top=g.map(p=>[p[0],th/2+r(-.012,.012),-p[1]]),bot=g.map(p=>{const k=1+r(-.03,.10)*(th>.12?1:.2)/Math.max(.5,Math.hypot(p[0],p[1]));return [p[0]*k,-th/2,-p[1]*k];});K.fan([0,th/2,0],top,t,W,f);K.fan([0,-th/2,0],bot.slice().reverse(),bt,[.86,.86,.86],0);
      for(let i=0;i<top.length;i++){const j=(i+1)%top.length;K.face([bot[i],bot[j],top[j],top[i]],th>.1?1:t,[1.05,1.05,1.05],th>.1?0:f);}
      if(reb){const s=R()*top.length|0;for(let e=0;e<reb;e++){const i=(s+e*2)%top.length,j=(i+1)%top.length,A=top[i],B=top[j],L=Math.hypot(B[0]-A[0],B[2]-A[2]),m=Math.min(3,Math.floor(L/.30)),nx=-(B[2]-A[2])/L,nz=(B[0]-A[0])/L;for(let k=0;k<m;k++){const t=(k+.6)/(m+.2),y=k&1?-.04:.03;K.bar([A[0]+(B[0]-A[0])*t-nx*.05,y,A[2]+(B[2]-A[2])*t-nz*.05],[nx,r(-.25,.2),nz],r(.18,.62));}}}};
  def('slab',7,(K,i)=>{const s=[2.3,1.9,1.6,1.35,1.1,.9,.7][i];plate(K,s,s*K.r(.6,.95),i<4?.2:.16,0,0,0,i<5?2:1,i<3?7:6);});
  // 柱と はり：両はしが折れて、鉄筋が出ている
  const beam=(K,L,a,b,end,l)=>{const {r}=K,q=[[-a,-b],[a,-b],[a,b],[-a,b]],e=[-1,1].map(s=>q.map(p=>[s*L/2+r(-.14,.14),p[1],p[0]]));for(let k=0;k<4;k++){const j=(k+1)%4;K.face([e[1][k],e[1][j],e[0][j],e[0][k]],l||0,W,0);}
      [0,1].forEach(s=>{const g=e[s],o=[(s?1:-1)*(L/2+r(-.10,.16)),r(-.4,.4)*b,r(-.4,.4)*a];if(s)K.fan(o,g.slice().reverse(),1,W,0);else K.fan(o,g,1,W,0);if(s||end)for(const [u,v] of [[-.7,-.7],[.7,-.7],[.7,.7],[-.7,.7]])if(K.R()<.9)K.bar([(s?1:-1)*(L/2-.12),v*b,u*a],[s?1:-1,r(-.25,.25),r(-.25,.25)],r(.3,.95),.014);});};
  def('beam',5,(K,i)=>beam(K,[3.4,2.7,2.1,1.6,1.1][i],[.24,.28,.25,.3,.26][i],[.34,.28,.32,.3,.24][i],true));
  def('stump',3,(K,i)=>{beam(K,[1.9,1.35,.95][i],.3,.3,false);for(const A of [K.P,K.N])for(let k=0;k<A.length;k+=3){const x=A[k];A[k]=-A[k+1];A[k+1]=x;}}); // 立てる
  // 外壁：窓のある物、ない物。上の面が外がわ
  def('wall',4,(K,i)=>plate(K,[1.7,1.4,1.1,.8][i],[1.2,1.1,.8,.7][i],.15,3,1,0,i<2?1:0));
  def('wwin',3,(K,i)=>{const {r,R}=K,a=[1.6,1.3,1.45][i],b=[1.25,1.05,.95][i],hx=a*.52,hz=b*.55,y=.08,o=[];for(let k=0;k<4;k++){const s=[[-1,-1],[-1,1],[1,1],[1,-1]],p=s[k],q=s[(k+1)%4],br=R()<.6;o.push([p[0]*a*(br?r(.82,1.04):1),p[1]*b*(br?r(.82,1.04):1)],[(p[0]+q[0])*.5*a*(br?r(.86,1.05):1)+(p[0]+q[0]?0:r(-.2,.2)),(p[1]+q[1])*.5*b*(br?r(.86,1.05):1)+(p[1]+q[1]?0:r(-.2,.2))]);}
      const h=[[-hx,-hz],[-hx,hz],[hx,hz],[hx,-hz]],up=(p,s)=>[p[0],s*y,p[1]];for(let k=0;k<4;k++){const A=o[k*2],M=o[k*2+1],B=o[(k*2+2)%8],e=h[k],g=h[(k+1)%4];for(const [t,l,f] of [[1,3,1],[-1,0,0]])for(const T of [[A,M,e],[M,g,e],[M,B,g]])K.face((t>0?T:T.slice().reverse()).map(p=>up(p,t)),l,W,f);
        K.face([up(A,1),up(A,-1),up(M,-1),up(M,1)],1,W,0);K.face([up(M,1),up(M,-1),up(B,-1),up(B,1)],1,W,0);K.face([up(e,-1),up(e,1),up(g,1),up(g,-1)],0,W,1);}
      const al=i===1?[.30,.26,.22]:[2.0,2.05,2.1],w=.045;for(const [x0,z0,x1,z1] of [[-hx,-hz,hx,-hz+w],[-hx,hz-w,hx,hz],[-hx,-hz,-hx+w,hz],[hx-w,-hz,hx,hz],[-w/2,-hz,w/2,hz]])K.box(x0,-.03,z0,x1,.03,z1,0,al,0,true);const g=[.10,.14,.15];K.face([[-hx,0,hz],[-hx,0,-hz*.1],[-hx*.35,0,hz]].reverse(),0,g,0,true);K.face([[hx,0,-hz],[hx,0,hz*.4],[hx*.3,0,-hz]].reverse(),0,g,0,true);});
  // かたまり
  def('lump',7,(K,i)=>{const {r}=K,f=i<3?[r(.75,1),r(.5,.75),r(.7,1)]:[1,r(.6,.9),r(.7,1)],c=i<4?[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1],[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]].map(p=>p.map((v,k)=>(v*.6+r(-.26,.26))*f[k])):[[1,0,0],[0,0,1],[-1,0,0],[0,0,-1],[0,1,0],[0,-1,0]].map(p=>p.map((v,k)=>(v+r(-.3,.3))*.85*f[k]));
      const T=i<4?[[3,2,6],[3,6,7],[1,0,4],[1,4,5],[2,1,5],[2,5,6],[0,3,7],[0,7,4],[7,6,5],[7,5,4],[0,1,2],[0,2,3]]:[[1,0,4],[0,3,4],[3,2,4],[2,1,4],[0,1,5],[3,0,5],[2,3,5],[1,2,5]];T.forEach((t,k)=>K.face(t.map(v=>c[v]),i<4&&(k===8||k===9)&&i&1?0:1,[1.08,1.08,1.08],0));});
  // からまった鉄筋、管
  def('curl',4,(K,i)=>{const {r}=K;for(let k=0;k<(i<3?3:2);k++){let x=r(-.4,.4),y=.02,z=r(-.4,.4),a=r(0,6.28),e=r(.1,.6);const L=[[x,y,z]],s=r(.35,.6);for(let j=0;j<4;j++){x+=Math.cos(a)*Math.cos(e)*s;y+=Math.sin(e)*s;z+=Math.sin(a)*Math.cos(e)*s;a+=r(-.7,.7);e+=r(-.75,.25);L.push([x,Math.max(y,0),z]);y=Math.max(y,0);}if(i<3)K.rod(L,.0125,K.rust());else K.rod(L,.045,k?[1.5,1.5,1.45]:[.5,.52,.5]);}});
  // 曲がった波板（両面）
  def('sheet',4,(K,i)=>{const {r}=K,w=[.9,.75,.9,.6][i],h=[1.9,1.4,1.1,.9][i],nx=3,nz=5,p1=r(0,6),p2=r(0,6),am=r(.10,.26),V=[];for(let b=0;b<=nz;b++)for(let a=0;a<=nx;a++){const x=(a/nx*2-1)*w,z=(b/nz*2-1)*h;V.push([x+Math.sin(z*1.7+p2)*.10,Math.sin(z*1.5+p1+x*.7)*am+Math.sin(x*2.6+p2)*am*.6+(b===nz?r(.05,.35):0)+(a===nx&&b<2?r(0,.35):0),z]);}
      for(let b=0;b<nz;b++)for(let a=0;a<nx;a++){const o=b*(nx+1)+a,A=V[o],B=V[o+1],C_=V[o+nx+2],D=V[o+nx+1];for(const t of [[A,D,C_],[A,C_,B]]){K.face(t,6,W,2);K.face(t.slice().reverse(),6,[.7,.7,.7],2);}}});
  // 鉄骨（H の形。まん中で曲がる）
  def('hbm',3,(K,i)=>{const {r}=K,L=[5.2,4,2.8][i],bd=r(-.35,.35),by=r(0,.3),c=i&1?[.42,.21,.16]:[.62,.64,.66],w=.10,h=.15,q=(s,y,z)=>[s*L/2+0,y+(s?0:by),z+(s?0:bd)];for(const [y0,z0,y1,z1] of [[-h,-w,-h,w],[h,-w,h,w],[-h,0,h,0]])for(const [a,b] of [[-1,0],[0,1]]){const f=[q(a,y0,z0),q(b,y0,z0),q(b,y1,z1),q(a,y1,z1)];K.face(f,0,c,0,true);K.face(f.slice().reverse(),0,c,0,true);}});
  // 天井の板、石こうボード
  def('ceil',3,(K,i)=>plate(K,[.7,.5,.9][i],[.45,.45,.45][i],.014,7,0,7,0,5));
  // 角材と板
  def('wood',6,(K,i)=>{const {r}=K,L=[3.4,2.8,2.2,1.9,1.5,1.2][i],w=[.055,.06,.05,.10,.11,.09][i],t=[.055,.05,.05,.012,.013,.012][i],k=r(.75,1.15),s=()=>L/2*r(.93,1.0),e=[-1,1].map(d=>[[-t,-w],[t,-w],[t,w],[-t,w]].map(p=>[d*s(),p[0],p[1]]));for(let j=0;j<4;j++){const g=(j+1)%4;K.face([e[0][j],e[0][g],e[1][g],e[1][j]],4,[k,k,k],0);}K.face(e[0].slice().reverse(),4,[k*1.3,k*1.3,k*1.3],0);K.face(e[1],4,[k*1.3,k*1.3,k*1.3],0);
      for(let u=0;u<K.U.length;u+=2){const x=K.U[u];K.U[u]=K.U[u+1];K.U[u+1]=x;}}); // 木目を長い向きに
  // 落ちた屋根：かわらと、下の たる木
  def('roof',4,(K,i)=>{const a=[2.1,1.7,1.4,1.0][i],b=[1.6,1.4,1.1,.9][i];plate(K,a,b,.10,8,3,4,0,7);for(let k=0;k<(i<3?4:2);k++){const x=(k-1.5)*a*.42+K.r(-.1,.1),w=.04;K.box(x-w,-.17,-b*K.r(.8,1.35),x+w,-.06,b*K.r(.8,1.35),4,[.95,.95,.95],0);}});
  return Q;}
// ---- 1 軒ぶん
const ruKind=b=>b.insts?(b.obj?'ctr':'house'):b.ty==='shed'?'shed':'rc';
function ruBuild(b){const cx=(b.minX+b.maxX)/2,cz=(b.minZ+b.maxZ)/2,R=mulberry32((Math.round(cx*37)*7919^Math.round(cz*41)*104729)>>>0),r=(a,z)=>a+R()*(z-a),hw=b.w/2,hd=b.d/2,A=b.w*b.d,kd=ruKind(b),Q=ruProto(),L=[],mn=Math.min(hw,hd),big=!MOB;
  const hm=kd==='rc'?clamp(.45+b.h*.014,.55,1.25):kd==='house'?.55:kd==='shed'?.10:0,ex=kd==='rc'?1.5:1.1,p=[0,1,2,3,4,5,6].map(()=>R()*6.28);
  const H=(x,z)=>{const u=Math.abs(x)/(hw+ex),v=Math.abs(z)/(hd+ex),m=(1-Math.sqrt(Math.sqrt(u*u*u*u+v*v*v*v)))*(mn+ex)+.45*Math.sin(x*.9+z*.8+p[6]);if(m<=0)return -.10;const f=Math.min(1,m/(mn*.55+ex)),e=f*(2-f),n=Math.sin(x*.62+p[0]+Math.sin(z*.47+p[1])*1.2)+Math.sin(z*.71+p[2]+Math.sin(x*.53+p[3])*1.2);return hm*e*(.72+.20*n)+Math.min(1,m)*.13*(Math.sin(x*1.9+p[4]+z*.7)*Math.sin(z*2.1+p[5]-x*.6)+.35)-.06;};
  // 色：外壁は建物の色、鉄板はコンテナや倉庫の色
  const bc=b.col||{r:.6,g:.6,b:.6},wc=[bc.r,bc.g,bc.b].map(v=>clamp(v*1.15+.06,.2,1.6)),ct=[];if(kd==='ctr')for(const [q,i] of b.insts){const a=q&&(q.C||(q.instanceColor&&q.instanceColor.array));if(a)ct.push([0,1,2].map(k=>clamp(Math.pow(a[i*3+k],1.45)*1.35,.03,1.5)));}if(!ct.length)ct.push(kd==='shed'?[1.45,1.5,1.5]:[1.2,1.2,1.2],kd==='shed'?wc:[.9,.93,.95]);
  const rf=kd==='house'?[[1,1,1],[1.1,1.0,.95],[1.9,1.0,.62],[.95,1.1,1.35]][R()*4|0]:[1,1,1];
  const put=(k,x,y,z,yaw,nx,nz,th,s,g,mt)=>{const a=Q[k],q=a[g===undefined?R()*a.length|0:Math.min(a.length-1,g)];L.push([q,x,y,z,yaw,nx,nz,th,s||1,r(.86,1.14),mt||ct[R()*ct.length|0]]);};
  const tilt=t=>{const a=R()*6.283;return [Math.cos(a),Math.sin(a),r(0,t)];},on=e=>[(R()*2-1)*(hw*e),(R()*2-1)*(hd*e)],rim=o=>{const s=R()*4|0,a=R()*2-1;return s<2?[a*hw*.95,(s?1:-1)*(hd+o),0,s?1:-1]:[(s-2?1:-1)*(hw+o),a*hd*.95,s-2?1:-1,0];}; // 上の面を傾ける向き、中の場所、ふちの場所
  const scat=(k,n,e,dy,t,s0,s1,g)=>{for(let i=0;i<n;i++){const [x,z]=on(e),T=tilt(t);put(k,x,Math.max(0,H(x,z))+r(dy[0],dy[1]),z,R()*6.283,T[0],T[1],T[2],r(s0||1,s1||1),g);}};
  const lumps=(n,o)=>{for(let i=0;i<n;i++){const far=R()<.42,e=far?rim(r(.2,o*(.4+R()))):on(.98),s=far?r(.07,.30):r(.14,.55)*(R()<.2?1.4:1),T=tilt(1.2);put('lump',e[0],Math.max(0,H(e[0],e[1]))+s*r(.1,.45),e[1],R()*6.283,T[0],T[1],T[2],s,s<.2?4+(R()*3|0):R()*4|0);}};
  if(kd==='rc'){const N=(d,a,z)=>clamp(Math.round(A/d),a,big?z*1.5|0:z);
    // 重なって落ちた床（同じ傾きの板が 2〜3 枚）
    if(A>140&&b.h>11)for(let k=0,m=A>650?3:A>300?2:1;k<m;k++){const [x,z]=on(.5),o=Math.hypot(x,z)||1,nx=x/o,nz=z/o,th=r(.12,.34),yw=R()*6.283,n=R()<.6?3:2;for(let j=0;j<n;j++)put('slab',x+r(-.3,.3)-nx*th*j*.4,H(x,z)+.18+j*r(.36,.46),z+r(-.3,.3)-nz*th*j*.4,yw+r(-.12,.12),nx,nz,th+r(-.05,.05),1.15,j);for(let j=0;j<2;j++)put('stump',x+r(-1,1),H(x,z)+.1,z+r(-1,1),R()*6,nx,nz,th,.55,2);}
    {const g=A>600?1.35:A>300?1.15:1;scat('slab',N(24,6,18),.92,[-.02,.24],.55,.85*g,1.12*g);}for(let i=0,n=clamp(Math.round((b.w+b.d)/6),3,big?14:9);i<n;i++){const [x,z,nx,nz]=rim(r(-1.2,.7));put(R()<.45?'wwin':'wall',x,Math.max(0,H(x,z))+r(.10,.38),z,Math.atan2(nx,nz)+(R()<.5?Math.PI:0)+r(-.5,.5),nx,nz,r(.05,.75)*(R()<.2?-1:1));}
    scat('beam',N(55,3,9),.92,[.12,.46],.38);{const n=N(150,2,4),s=R()*4|0;for(let i=0;i<n;i++){const k=(s+i)%4,x=(k&1?1:-1)*(hw-.6)*(i>3?R():1),z=(k&2?1:-1)*(hd-.6)*(i>3?1:1),T=tilt(.16);put('stump',x,r(.55,.85),z,r(-.06,.06),T[0],T[1],T[2],1);}}
    lumps(N(7,16,46),3.4);scat('curl',N(75,2,7),.95,[.05,.3],.4);scat('ceil',N(60,2,7),.95,[.06,.2],.5);scat('sheet',N(170,1,3),.9,[.10,.3],.6,.8,1);
  }else if(kd==='house'){for(let i=0;i<(big?6:4);i++){const [x,z]=on(.62),o=Math.hypot(x,z)||1;put('roof',x,Math.max(0,H(x,z))+r(.16,.5),z,Math.atan2(x,z)+r(-.4,.4),x/o,z/o,r(.10,.5),r(.95,1.15),i<2?i:undefined);}
    scat('wood',big?26:15,1.0,[.04,.42],.42);for(let i=0;i<4;i++){const [x,z,nx,nz]=rim(r(-1,.6));put(i<2?'wwin':'wall',x,Math.max(0,H(x,z))+r(.06,.28),z,Math.atan2(nx,nz)+r(-.5,.5),nx,nz,r(.05,.6),r(.75,.95));}
    scat('ceil',5,1,[.08,.3],.5);scat('sheet',1,.9,[.1,.3],.5,.7,.9);scat('slab',2,.9,[-.05,.05],.3,.6,.8,4);lumps(big?22:14,2.2);scat('curl',1,.9,[.1,.2],.3,1,1,3);
  }else if(kd==='shed'){const N=(d,a,z)=>clamp(Math.round(A/d),a,big?z*1.5|0:z);scat('hbm',N(62,5,11),.78,[.25,1.1],.26,1,1.45);const yw=b.w>b.d?0:Math.PI/2;for(let i=0,n=N(21,12,26);i<n;i++){const [x,z]=on(.94),u=1-Math.max(Math.abs(x)/hw,Math.abs(z)/hd),T=tilt(.42);put('sheet',x,.10+u*r(.25,1.1)+r(0,.22),z,yw+r(-.45,.45),T[0],T[1],T[2],r(1.25,2.2));}for(let i=0;i<7;i++){const [x,z,nx,nz]=rim(r(-1,.8));put('sheet',x,r(.2,.7),z,Math.atan2(nx,nz)+r(-.4,.4),nx,nz,r(.3,1.25),r(1.2,1.8));}scat('slab',4,.9,[-.03,.06],.2,.6,.9,4);lumps(N(30,8,18),2.4);scat('curl',4,.95,[.05,.2],.3);
  }else{for(let i=0;i<6;i++){const [x,z]=on(.9),T=tilt(.8);put('sheet',x,r(.10,.55),z,Math.PI/2+r(-.5,.5),T[0],T[1],T[2],r(1,1.35),R()*3|0,ct[i%ct.length]);}scat('hbm',2,.6,[.15,.5],.2,.75,.95);scat('wood',3,.8,[.05,.3],.3);scat('curl',1,.8,[.05,.1],.3);}
  // まとめる
  const nx=hm?clamp(Math.round((b.w+ex*2)/(big?1.25:1.7)),6,big?22:14):0,nz=hm?clamp(Math.round((b.d+ex*2)/(big?1.25:1.7)),6,big?22:14):0,gv=hm?(nx+1)*(nz+1):0;let nv=gv,ni=nx*nz*6;for(const q of L){nv+=q[0].n;ni+=q[0].I.length;}
  const P=new Float32Array(nv*3),N_=new Int8Array(nv*4),U=new Float32Array(nv*2),C=new Uint8Array(nv*4),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let v=0,w=0;const lay=kd==='house'?5:kd==='shed'?0:2,T=RUT[lay],by=v=>v<0?0:v>=2?255:v*127.5;
  if(hm){for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const e=i>0&&j>0&&i<nx&&j<nz,x=(i/nx*2-1)*(hw+ex)+(e?r(-.4,.4):0),z=(j/nz*2-1)*(hd+ex)+(e?r(-.4,.4):0),y=H(x,z),gx=(H(x+.25,z)-y)*4,gz=(H(x,z+.25)-y)*4,m=1/Math.hypot(gx,1,gz),k=.52+.52*clamp((y+.05)/(hm*1.1+.1),0,1);P[v*3]=x;P[v*3+1]=y;P[v*3+2]=z;N_[v*4]=-gx*m*127;N_[v*4+1]=m*127;N_[v*4+2]=-gz*m*127;U[v*2]=x/T+p[0];U[v*2+1]=z/T+p[1];C[v*4]=C[v*4+1]=C[v*4+2]=by(k);C[v*4+3]=lay;v++;}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,d=a+nx+1;if(i+j&1)I.set([a,d,a+1,a+1,d,d+1],w);else I.set([a,d,d+1,a,d+1,a+1],w);w+=6;}}
  const tn=[[1,1,1],wc,null,rf],du=[1.12,1.05,.93];
  for(const [q,x,y,z,yaw,ax,az,th,s,kc,mt] of L){const c=Math.cos(yaw),n=Math.sin(yaw),ct_=Math.cos(th),st=Math.sin(th),kx=az,kz=-ax,o=1-ct_; // まず yaw、つぎに 上の面を (ax,az) の向きへ th だけ倒す
    const m00=ct_+kx*kx*o,m01=-kz*st,m02=kx*kz*o,m10=kz*st,m11=ct_,m12=-kx*st,m20=kx*kz*o,m21=kx*st,m22=ct_+kz*kz*o,h0=Math.max(0,H(x,z)),uo=R(),vo=R();tn[2]=mt;
    for(let i=0;i<q.n;i++){const i3=i*3,a=q.P[i3]*s,Y=q.P[i3+1]*s,e=q.P[i3+2]*s,X=a*c+e*n,Z=e*c-a*n,wy=m10*X+m11*Y+m12*Z+y,na=q.N[i3],nY=q.N[i3+1],ne=q.N[i3+2],nX=na*c+ne*n,nZ=ne*c-na*n,ny=m10*nX+m11*nY+m12*nZ,o3=(v+i)*3,o4=(v+i)*4,i5=i*5;
      P[o3]=m00*X+m01*Y+m02*Z+x;P[o3+1]=wy;P[o3+2]=m20*X+m21*Y+m22*Z+z;N_[o4]=(m00*nX+m01*nY+m02*nZ)*127;N_[o4+1]=ny*127;N_[o4+2]=(m20*nX+m21*nY+m22*nZ)*127;U[(v+i)*2]=q.U[i*2]*s+uo;U[(v+i)*2+1]=q.U[i*2+1]*s+vo;
      const t=tn[q.C[i5+4]|0],k=kc*clamp(.50+.72*(wy-h0),.42,1)*(.86+.14*ny),d=ny>.5?(ny-.5)*.55:0;for(let j=0;j<3;j++){const g=q.C[i5+j]*t[j];C[o4+j]=by((g+(du[j]-g)*d)*k);}C[o4+3]=kd==='house'&&(q.C[i5+3]===3||q.C[i5+3]===1)?0:q.C[i5+3];}
    for(let i=0;i<q.I.length;i++)I[w++]=q.I[i]+v;v+=q.n;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N_,4,true));g.setAttribute('rU',new THREE.BufferAttribute(U,2));g.setAttribute('rC',new THREE.BufferAttribute(C,4,true));g.setIndex(new THREE.BufferAttribute(I,1));g.boundingSphere=new THREE.Sphere(new V3(0,.8,0),Math.hypot(hw,hd)+4);
  // ほこり：建物のまわりへ、うすく広がる
  const M=big?40:28,rg=kd==='ctr'?[[-.8,.5,0],[1.1,.42,0],[2.6,.15,0],[5,0,0]]:[[-.8,1,1],[1.1,.92,.92],[kd==='rc'?4.6:2.6,.42,kd==='rc'?.36:.3],[kd==='rc'?8.5:5,0,0]],DT=RUT[lay],dp=[],dc=[],dU=[],di=[],dn=[];for(let i=0;i<M;i++){const a=i/M*6.2832,c=Math.cos(a),n=Math.sin(a),e=1/Math.pow(Math.pow(Math.abs(c)/hw,5)+Math.pow(Math.abs(n)/hd,5),.2),j=.8+.35*Math.sin(a*3+p[2])*Math.sin(a*5+p[3]);rg.forEach(([o,al,sc],k)=>{const d=e+(o>1.2?o*j:o);dp.push(c*d,.036,n*d);dn.push(0,127,0,0);dU.push(c*d/DT+p[0],n*d/DT+p[1]);dc.push(72,lay,sc*255,al*255);const u=i*4+k,q=((i+1)%M)*4+k;if(k<3)di.push(u,q,u+1,q,q+1,u+1);});}
  const f=new THREE.BufferGeometry();f.setAttribute('position',new THREE.Float32BufferAttribute(dp,3));f.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(dn),4,true));f.setAttribute('rU',new THREE.Float32BufferAttribute(dU,2));f.setAttribute('rC',new THREE.BufferAttribute(new Uint8Array(dc),4,true));f.setIndex(di);f.boundingSphere=new THREE.Sphere(new V3(),Math.hypot(hw,hd)+10);
  return [g,f,cx,cz];}
function rubbleMound(b){if(b.rubble)return;const [g,f,x,z]=ruBuild(b),m=shade(new THREE.Mesh(g,RUM),true,true),d=shade(new THREE.Mesh(f,RUD),false,true);m.position.set(x,0,z);d.position.set(x,0,z);d.renderOrder=1;m.scale.y=.02;worldGroup.add(m,d);b.rubble=m;b.dust=d;atRub(b,g.attributes.position.array,g.index.array,x,z);}
function ruGrow(b,p){const m=b.rubble;if(!m)return;const e=clamp((p-.25)/.75,0,1);m.scale.y=.02+.98*e*e*(3-2*e);if(b.rm)b.rm.k=m.scale.y;if(p>=1&&VR.on&&VW.live0&&!m.userData.ruS){m.userData.ruS=1;VW.live0.push(m);vlHurt(b.minX-4,b.maxX+4,b.minZ-4,b.maxZ+4,3);}}
function addRubble(b){rubbleMound(b);ruGrow(b,1);}
// スマホと PC：初めてこわした時に計算式を作ると、そのコマが止まる。街を作った終わりに、がれきと、折れた木・電柱・標識などを、見えない大きさで 3 コマだけ描いておく（VR は vwmExtra と vwmBreak）
let ruW=null,ruQ=null;
function ruWarm(){if(ruW){scene.remove(ruW);ruW=null;}if(VR.on)return;if(!ruQ){ruQ=new THREE.PlaneGeometry(1,1);ruQ.setAttribute('rU',new THREE.Float32BufferAttribute(new Float32Array(8),2));ruQ.setAttribute('rC',new THREE.BufferAttribute(new Uint8Array(16),4,true));}
  const g=ruW=new THREE.Group(),S=new Set(),add=(q,m)=>{const k=[].concat(m).map(a=>a.uuid).join();if(S.has(k))return;S.add(k);const a=shade(new THREE.Mesh(q,m),!m.transparent,true);a.frustumCulled=false;g.add(a);};g.scale.setScalar(1e-5);g.position.copy(SPAWN);
  if(buildings.some(b=>b.hp!==Infinity)){ruProto();add(ruQ,RUM);add(ruQ,RUD);for(const o of [debrisMesh,rebarMesh]){const a=shade(new THREE.InstancedMesh(o.geometry,o.material,1),true,true);a.setMatrixAt(0,new M4().makeScale(0,0,0));if(o===debrisMesh)a.setColorAt(0,new THREE.Color(1,1,1));a.frustumCulled=false;g.add(a);}}for(const n in BK){const d=BK[n];if(d.items.length&&d.ctr)add(d.ctr,d.mat);}const c=props.find(p=>p.kind==='car');if(c)add(c.mesh.geometry,burntMat);
  const l=g.children[g.children.length-1];let n=3;if(l)l.onAfterRender=()=>{if(--n<0)g.visible=false;};scene.add(g);}
// 飛び散るかけら：割れた床の板。1 辺 1m の箱に入る大きさ
function ruChunk(){const R=mulberry32(4711),r=(a,b)=>a+R()*(b-a),P=[],N=[],U=[],C=[],I=[],O=[[-.5,-.40],[-.06,-.5],[.44,-.36],[.5,.10],[.20,.27],[.06,.5],[-.40,.42]],n=O.length,T=O.map(([x,z])=>[x,.5-r(0,.24),-z]),B=O.map(([x,z])=>[clamp(x*r(.84,1.1)+r(-.05,.05),-.5,.5),-.5+r(0,.18),clamp(-z*r(.84,1.1)+r(-.05,.05),-.5,.5)]);
  const f=(p,l)=>{const a=new V3().subVectors(new V3(...p[1]),new V3(...p[0])),b=new V3().subVectors(new V3(...p[2]),new V3(...p[0])),m=a.cross(b).normalize(),x=Math.abs(m.y)>.7?0:Math.abs(m.x)>Math.abs(m.z)?1:2,o=P.length/3;for(const q of p){P.push(...q);N.push(m.x,m.y,m.z);U.push(...(x===0?[q[0],q[2]]:x===1?[q[2],-q[1]]:[q[0],-q[1]]));C.push(255,x*63.75,0,l);}for(let k=2;k<p.length;k++)I.push(o,o+k-1,o+k);};
  for(let i=0;i<n;i++){const j=(i+1)%n;f([[-.02,.5,.02],T[i],T[j]],0);f([[-.02,-.5,.02],B[j],B[i]],0);f([B[i],B[j],T[j],T[i]],1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('rU',new THREE.Float32BufferAttribute(U,2));g.setAttribute('rC',new THREE.BufferAttribute(new Uint8Array(C),4,true));g.setIndex(I);return g;}
function ruBars(){const K=ruKit(33);for(const x of [-6,0,5])K.rod([[x,-.5,K.r(-3,3)],[x+K.r(-1,1),.1,K.r(-3,3)],[x+K.r(-7,7),.5,K.r(-8,8)]].map(p=>[p[0]*.035,p[1],p[2]*.035]),.0125,[1,1,1]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(K.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(K.N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(K.U,2));g.setIndex(K.I);return g;}
// 建物の種類ごとに、飛び散る物を変える：ビルは床や壁のかけら、家は木・かわら・壁土、倉庫とコンテナは鉄板
const _rk=new THREE.Color();function spawnDebris(b){const kd=ruKind(b),n=clamp(Math.round(b.w*b.d*b.h/500),kd==='ctr'?8:12,HQ?44:24),cx=(b.minX+b.maxX)/2,cz=(b.minZ+b.maxZ)/2,H=Math.max(b.h,3);rubbleMound(b);let mc=null;if(kd==='ctr'){const [q,i]=b.insts[RND$()*b.insts.length|0]||[],a=q&&(q.C||(q.instanceColor&&q.instanceColor.array));if(a)mc=[0,1,2].map(k=>clamp(Math.pow(a[i*3+k],1.45)*1.35,.03,1.5));}
  for(let i=0;i<n;i++){const x=rand(b.minX+.5,b.maxX-.5),z=rand(b.minZ+.5,b.maxZ-.5),y=rand(H*.35,H*.95),u=RND$(),big=i<n*.4,k=big?1:1.4,V=[(x-cx)/b.w*rand(4,12)*k,rand(-1,big?6:8),(z-cz)/b.d*rand(4,12)*k];
    if(kd==='rc'){if(big)addDebris(x,y,z,rand(1.4,3.4),rand(.28,.75),rand(1.2,3.0),...V,b.col);else addDebris(x,y,z,rand(.4,1.4),rand(.2,.6),rand(.35,1.2),...V,b.col);}
    else if(kd==='house'){if(u<.46)addDebris(x,y,z,rand(1.1,2.9),rand(.05,.12),rand(.10,.26),...V,_rk.setRGB(1.1,1.05,1),4);else if(u<.72)addDebris(x,y,z,rand(.5,1.3),rand(.07,.13),rand(.4,1.0),...V,_rk.setRGB(1,1,1),8);else addDebris(x,y,z,rand(.25,.8),rand(.12,.34),rand(.2,.7),...V,b.col);}
    else if(u<(kd==='ctr'?.8:.62)){const s=kd==='ctr'?.75:1.15;if(mc)_rk.setRGB(...mc);else _rk.setRGB(1.35,1.4,1.42);addDebris(x,y,z,rand(.8,2.4)*s,rand(.05,.11),rand(.6,1.5)*s,...V,_rk,6);}
    else if(kd==='ctr')addDebris(x,y,z,rand(.8,1.6),rand(.05,.1),rand(.12,.3),...V,_rk.setRGB(1,.95,.85),4);else addDebris(x,y,z,rand(.3,1.0),rand(.15,.45),rand(.3,.9),...V,b.col);}}
