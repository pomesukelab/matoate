// ================= 街をふさぐ、円の壁（part_m39.js） =================
// 東西の広い道 z＝-158 のまん中を、街の端から端まで、白い樹脂の壁がふさぐ。中を光が走る（光の式は part_m35.js の M35N・M35U）
// 形は、1.5m ごとの列に、断面の点 19 個。高さ kbH(x)、半分の厚さ kbW(x,u,s)（u は根もと 0〜てっぺん 1、s は面の向き。+1 が街の中の側）。KB.k は伸びぐあい（高さだけにかける。1 で、いちばん高い）
// 当たり：人・虫・車両は 12m ごとの箱、弾とカメラは見えている三角形（AtS）。高さが変わったら kbTop() で、箱と三角形の高さもそろえる
const KB={up:0,q:[],z:-158,x0:-282,x1:303,dx:1.5,k:1,kk:1,b:[],ms:[],pu:[],pt:4,hit:0,mt:null};
const KBN=(()=>{const R=mulberry32(158),a=[];for(let i=0;i<64;i++)a.push(R());return x=>{const q=x+6400,i=Math.floor(q),f=q-i,s=f*f*(3-2*f);return a[i&63]*(1-s)+a[i+1&63]*s;};})();
// zenIs(i) 作戦 i（無ければ、いまの作戦）が、この街を使うか。zenRs() いま、その作戦のために街を作り直しているところか（題字の画面のうしろの街には、壁を作らない）
function zenRs(){const D=SKRS;return !!D&&(D===SKD[39]||D===SKD[40]);}
function zenIs(i){const m=MISSIONS[i==null?stageIdx:i];return !!(m&&(m.sk===39||m.sk===40));}
const KBU=[0,.045,.13,.26,.42,.60,.77,.90,.972,1],KBP=[3.05,2.75,2.45,2.15,1.86,1.58,1.26,.90,.50,0];
// 太い筋（根）が 6m くらいごとに立つ。高さにも、厚さにも効く
function kbRib(x){const a=KBN(x*.17),b=KBN(x*.41+21);return a*a*(3-2*a)*.66+b*.34;}
function kbH(x){const a=(kbRib(x-1.4)+kbRib(x)*2+kbRib(x+1.4))/4;return 10.2+4.4*a*a+2.9*Math.pow(KBN(x*.071+9),2)+1.3*Math.pow(KBN(x*.63+5),2);}
function kbW(x,u,s){if(u>=1)return 0;let i=1;while(KBU[i]<u)i++;const t=(u-KBU[i-1])/(KBU[i]-KBU[i-1]),w=KBP[i-1]+(KBP[i]-KBP[i-1])*t,r=kbRib(x+s*23+u*5*(KBN(x*.09+s*3)-.5)),n=KBN(x*.55+s*11+u*3.1),k=.45+2.1*Math.min(1,u*3)*(1-.45*u);return Math.max(.14,w+(r-.42)*k+(n-.5)*.7*Math.min(1,.3+u));}
// 面のでっぱり（+）とくぼみ（-）。くぼみは暗く描く
function kbKubo(x,u,s){return kbRib(x+s*23+u*5*(KBN(x*.09+s*3)-.5))*.8+KBN(x*.55+s*11+u*3.1)*.2;}
const u_=j=>KBU[j<9?j:18-j];
// 列 x の、断面の点 j（0〜18。まん中の 9 がてっぺん）の場所
function kbPt(x,j,o){const s=j<9?1:-1,q=j<9?j:18-j,u=KBU[q],H=kbH(x);o[0]=x+(j===9?0:(KBN(x*.37+u*3.1+s*7)-.5)*.5);o[1]=u*H-(q===0?.25:0);o[2]=KB.z+s*kbW(x,u,s)+(KBN(x*.06+2)-.5)*.5*u;return o;}
// 列の並び X から、形を 1 つ作る。aK：壁にそった長さと、断面にそった長さ（絵を貼る場所）
function kbGeo(X){const n=19,P=[],N=[],K=[],I=[],a=[0,0,0],b=[0,0,0],c=[0,0,0],d=[0,0,0];X.forEach((x,i)=>{let L=0;for(let j=0;j<n;j++){kbPt(x,j,a);P.push(a[0],a[1],a[2]);kbPt(x-.5,j,b);kbPt(x+.5,j,c);const ux=c[0]-b[0],uy=c[1]-b[1],uz=c[2]-b[2];kbPt(x,Math.max(0,j-1),b);kbPt(x,Math.min(n-1,j+1),c);const vx=c[0]-b[0],vy=c[1]-b[1],vz=c[2]-b[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;N.push(nx/l,ny/l,nz/l);if(j){kbPt(x,j-1,d);L+=Math.hypot(a[1]-d[1],a[2]-d[2]);}K.push(x,L,kbKubo(x,u_(j),j<9?1:-1));}
    if(i)for(let j=0;j+1<n;j++){const o=i*n+j,p=o-n;I.push(p,o,p+1,p+1,o,o+1);}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);g.computeBoundingSphere();return g;}
// 樹脂の面：縦に流れて固まった筋と、その間の、うすい膜（kabe.webp：赤緑 でこぼこの向き、青 膜のうすさ。1 枚が 6.4m。作り方は asset/town/kabe.py）。中の光は、膜の所だけ透ける
function kbTx(){return kbTx.t||((kbTx.t=ptImg('fp/nu/kabe.webp','#808030')).encoding=THREE.LinearEncoding,kbTx.t);} // 壁と樹脂の塊が、同じ 1 枚を使う
function kbMat(){return kbMat.m||(kbMat.m=(()=>{const t=kbTx();const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5,metalness:0,envMapIntensity:.6});m.userData.vrPlain=false;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,M35U,{tW:{value:t}});sh.vertexShader='attribute vec3 aK;varying vec3 vK;varying vec3 vWg,vNg;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWg=(modelMatrix*vec4(transformed,1.)).xyz;vK=aK;vNg=normal;');
   sh.fragmentShader='uniform sampler2D tW;varying vec3 vK;varying vec3 vWg,vNg;vec3 mN=vec3(0.),mE=vec3(0.);float mR=.5;\n'+M35N+sh.fragmentShader.replace('#include <map_fragment>',`
 {vec2 u=vec2(vK.x,vK.y*.92)/6.4;vec3 w=texture2D(tW,u).rgb,w2=texture2D(tW,u*.27+.31).rgb;float h=clamp(vWg.y/15.,0.,1.),bl=texture2D(tW,u,4.5).b,kb=smoothstep(.12,.72,vK.z),th=w.b*(.45+.9*w2.b),G=m35Gl(vWg.x);
  float k=smoothstep(.0,.42,w.b);vec3 re=mix(vec3(.33,.345,.345),vec3(.085,.105,.118),k)*(.5+.5*smoothstep(0.,2.4,vWg.y))*mix(.34,1.12,kb);
#ifdef VRLIT
  re*=.62;
#endif
  mE=vec3(.47,.80,1.)*G*(.10+.62*bl+.65*th+1.5*th*th)*mix(1.15,.7,h)*mix(.42,1.1,kb);
  if(vK.z>1.2){float la=.5+.5*sin(vK.x*6.3+w.b*4.+vK.y*.9+w2.g*5.);re=mix(vec3(.24,.27,.275),vec3(.50,.545,.55),clamp(la*.55+w2.b*.6,0.,1.))*(.6+.4*smoothstep(0.,2.4,vWg.y));mE=vec3(.47,.80,1.)*(G*1.5+.05)*(.20+.9*la*bl+.6*th);k=.35;} // 割れ口：層になった、にごった樹脂。中の光が、じかに見える
  vec2 q=(w.rg-.5)*2.+(w2.rg-.5)*.7;vec3 n=normalize(vNg),b=normalize(cross(n,vec3(1.,0.,0.))+vec3(0.,1e-4,0.));mN=(vec3(1.,0.,0.)*q.x+b*-q.y)*.9;mR=mix(.58,.16,k);diffuseColor.rgb=re;}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mR;').replace('#include <normal_fragment_maps>','normal=normalize(normal+(viewMatrix*vec4(mN,0.)).xyz);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=mE;');};
  m.customProgramCacheKey=()=>'kb39b';return m;})());}
// 道の上の、壁が立つ所には、車や街灯を置かない（街を作る前）
function kbZone(){blocked.push([-300,310,KB.z-5.2,KB.z+5.2]);}
// 壁から、道の両側の建物へ伸びる、樹脂の筋。建物の面に、平たく広がってくっつく
function kbSuji(){const P=[],N=[],K=[],I=[],R=mulberry32(1581),r=(a,b)=>a+R()*(b-a),L=[];for(const b of buildings){if(b.state!==0||b.hp===Infinity||b.ko)continue;const w=b.maxX-b.minX,t=b.top!=null?b.top:b.h;if(w<5||t<7)continue;for(const s of [1,-1]){const z=s>0?b.minZ:b.maxZ,d=(z-KB.z)*s;if(d<9||d>20)continue;const n=Math.round(w/15+R()*.9);for(let i=0;i<n;i++){const q=[r(b.minX+1,b.maxX-1),r(4.6,Math.min(t-1.5,19)),z,s];if(!KB.q.some(o=>Math.abs(o.x-q[0])<26))L.push(q);}}}
  const sg=9,sd=5,A=new V3(),B=new V3(),C=new V3(),p=new V3(),q=new V3(),t=new V3(),u=new V3(),v=new V3();
  for(const [x,y,z,s] of L){const x0=clamp(x+r(-7,7),KB.x0+2,KB.x1-2),H=kbH(x0),uh=r(.55,.93);A.set(x0,uh*H,KB.z+s*kbW(x0,uh,s)*.7);B.set(x,y,z);C.copy(A).lerp(B,.5);C.y=Math.min(A.y,B.y)-r(-.3,2.2);const ra=r(.13,.34),o=P.length/3;let l=0;
    for(let i=0;i<=sg;i++){const k=i/sg,a=(1-k)*(1-k),b=2*k*(1-k),c=k*k;p.set(0,0,0).addScaledVector(A,a).addScaledVector(C,b).addScaledVector(B,c);if(i)l+=p.distanceTo(q);q.copy(p);t.set(0,0,0).addScaledVector(A,-2*(1-k)).addScaledVector(C,2-4*k).addScaledVector(B,2*k).normalize();u.set(-t.z,0,t.x).normalize();v.crossVectors(u,t);const e=Math.pow(Math.abs(2*k-1),3),w=ra*(.55+2.6*e+(i===sg?1.9:0));for(let j=0;j<sd;j++){const g=j/sd*6.2832,cs=Math.cos(g),sn=Math.sin(g);P.push(p.x+(u.x*cs+v.x*sn)*w,p.y+(u.y*cs+v.y*sn)*w,p.z+(u.z*cs+v.z*sn)*w);N.push(u.x*cs+v.x*sn,u.y*cs+v.y*sn,u.z*cs+v.z*sn);K.push(x0+g*ra*2,l,.7);}}
    for(let i=0;i<sg;i++)for(let j=0;j<sd;j++){const a=o+i*sd+j,b=o+i*sd+(j+1)%sd;I.push(a,b,a+sd,a+sd,b,b+sd);}}
  if(!I.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);g.computeBoundingSphere();const m=KB.sj=shade(new THREE.Mesh(g,kbMat()),false,true);m.userData.ko=m.userData.cw=1;m.name='suji';worldGroup.add(m);}
// 街を作り終えるところで呼ぶ：形、当たりの箱、弾が当たる三角形
function kbGen(){const B=KB,cut=MISSIONS[stageIdx].sk===40?M39C.Q.map(q=>q[0]):[];B.up=1;B.b=[];B.ms=[];B.pu=[];B.q=[];B.pt=3;B.k=B.kk=1;const put=(L,cast)=>{const m=shade(new THREE.Mesh(kbGeo(L),kbMat()),cast,true);m.userData.ko=m.userData.cw=1;m.name='kabe';worldGroup.add(m);B.ms.push(m);return m;};
  const mt=new THREE.MeshBasicMaterial();let p=B.x0;for(const q of [...cut,null]){const e=q==null?B.x1:q-KBR,X=[];for(let x=p;x<e-.01;x+=B.dx)X.push(x);X.push(e);for(let i=0;i+1<X.length;i+=65)put(X.slice(i,i+66),!MOB);p=q+KBR;
   for(let i=0;i+1<X.length;i+=8){const L=X.slice(i,i+9),a=L[0],b=L[L.length-1];let h=0;for(const x of L)h=Math.max(h,kbH(x));const o=solidBox((a+b)/2,B.z,b-a,5.7,h,mt,0);o.mesh.visible=false;o.kb=h;o.S0=atSoup('kabe'+(cut.length?40:39)+':'+a.toFixed(1),[[kbGeo(L)]]);o.shp=[new AtS(o.S0,0,0,0,0)];B.b.push(o);}
   if(q!=null)B.q.push(kbSite(q,mt));}
  for(const s of [-1,1]){const L=[];for(let k=0;k<=52;k++)L.push(s<0?B.x0-(52-k)*12:B.x1+k*12);put(L,false);}
  kbSuji();}
// 壁の伸びぐあい（0〜1）。見た目は毎コマ、当たりは 3% ごとにそろえる
function kbSet(k,now){const B=KB;if(!B.up)return;B.k=k;for(const m of B.ms)if(m.scale.y!==k){m.scale.y=k;m.matrixAutoUpdate=true;m.updateMatrix();}if(now||Math.abs(k-B.kk)>.03){B.kk=k;for(const b of B.b){b.top=b.h=b.kb*k;b.shp=[new AtS(b.S0,0,0,0,0,1,k,1)];}}}
// 壁の中を走る光。k：強さ、d：向き（1 東へ、-1 西へ）、x：始まり。だまっていても、ときどき走る
function kbHikari(d,k,x){KB.pu.push({d,k,x:x==null?-d*760:x,n:0});if(KB.pu.length>6)KB.pu.shift();}
function kbFrame(dt){const B=KB,U=M35U.uQ.value;if(!B.up)return;M35U.uTm.value=G.time%5000;if(dt>0&&(B.pt-=dt)<=0){B.pt=rand(7,12);kbHikari(Math.random()<.5?1:-1,rand(.35,.7));}
  for(let i=B.pu.length-1;i>=0;i--){const q=B.pu[i];q.x+=q.d*85*dt;if(Math.abs(q.x)>1000)B.pu.splice(i,1);}
  U.y=U.w=0;const c=(VR.on?camera.position:P.pos).x;for(const s of [1,-1]){let b=null,v=1e9;for(const q of B.pu)if(q.d===s){const e=Math.abs(q.x-c)/(.2+q.k);if(e<v){v=e;b=q;}}if(b){if(s>0){U.x=b.x;U.y=b.k;}else{U.z=b.x;U.w=b.k;}}}}
function kbOff(){const B=KB;if(!B.up)return;B.up=0;B.b=[];B.ms=[];B.q=[];if(B.kz){scene.remove(B.kz.m);B.kz.m.geometry.dispose();B.kz.m.material.dispose();B.kz.m.dispose();B.kz=null;}B.pu=[];B.sj=null;M35U.uQ.value.set(-900,0,900,0);M35U.uB.value=.060;}
// ---- 破る所（次の作戦だけ）。まわりの 13.5m は、列を .5m ごとに細かく作り、まん中で西と東に分けておく。KB.q の 1 つが 1 か所：x まん中、l 西への広さ、r 東への広さ（0 で、閉じている）
// 穴のふちより中の列は、全部ふちの断面に重ねる（つぶれて見えなくなる）。割れ口は、別の面 c でふさぐ。当たりの箱は 1.5m ごとで、穴の中の箱は、遠くへどけておく（数と順番は、いつも同じ）
const KBR=13.5;
// ふちの x：上へ行くほど少し広く、段ごとにでこぼこ。広さ w が 0 なら、まん中で、ぴったり合う
function kbFx(X,s,w,j){const q=j<9?j:18-j,u=KBU[q],a=Math.min(1.7,w*.55);return X+s*(w*(1+.12*u)+(KBN(q*1.37+s*17+(j>9?5:0)+w*.23)-.5)*a*(.35+.65*Math.min(1,u*3)));}
const _kb1=[0,0,0],_kb2=[0,0,0],_kb3=[0,0,0],_kb4=[0,0,0];
function kbNr(x,j,o){const a=_kb1,b=_kb2,n=19;kbPt(x-.5,j,a);kbPt(x+.5,j,b);const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2];kbPt(x,Math.max(0,j-1),a);kbPt(x,Math.min(n-1,j+1),b);const vx=b[0]-a[0],vy=b[1]-a[1],vz=b[2]-a[2];o[0]=uy*vz-uz*vy;o[1]=uz*vx-ux*vz;o[2]=ux*vy-uy*vx;const l=Math.hypot(o[0],o[1],o[2])||1;o[0]/=l;o[1]/=l;o[2]/=l;return o;}
function kbSite(x,mt){const B=KB,q={x,l:0,r:0,s:[],b:[],sl:-1,sr:-1};
  for(const s of [-1,1]){const X=[];for(let i=0;i<28;i++)X.push(s<0?x-KBR+i*.5:x+i*.5);const g=kbGeo(X),add=(g,c)=>{const m=shade(new THREE.Mesh(g,kbMat()),c,true);m.userData.ko=m.userData.cw=1;m.name='kabe';worldGroup.add(m);return m;},m=add(g,false),c=new THREE.BufferGeometry(),I=[];B.ms.push(m);
    for(let u=0;u<9;u++)for(let t=0;t<4;t++){const a=u*5+t,b=a+5;if(s<0)I.push(a,a+1,b,b,a+1,b+1);else I.push(a,b,a+1,a+1,b,b+1);}
    c.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(150),3));c.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(150),3));c.setAttribute('aK',new THREE.Float32BufferAttribute(new Float32Array(150),3));c.setIndex(I);c.boundingSphere=new THREE.Sphere(new V3(x,6,B.z),16);
    const cm=add(c,false);cm.visible=false;const A=g.attributes;q.s.push({s,X,m,cm,P:A.position.array.slice(),N:A.normal.array.slice(),K:A.aK.array.slice()});}
  for(let i=0;i<18;i++){const a=x-KBR+i*1.5,L=[a,a+.5,a+1,a+1.5];let h=0;for(const u of L)h=Math.max(h,kbH(u));const b=solidBox(a+.75,B.z,1.5,5.7,h,mt,0);b.mesh.visible=false;b.kb=h;b.S0=atSoup('kabe40:'+x+':'+i,[[kbGeo(L)]]);b.shp=b.sp0=[new AtS(b.S0,0,0,0,0)];b.k0=a;b.k1=a+1.5;b.kon=1;B.b.push(b);q.b.push(b);}
  return q;}
// 穴の広さ（西 l、東 r）を決める。形は 2cm、当たりは 5cm 動くごとに作り直す
const _kbE=new Float32Array(57),_kbM=new Float32Array(57),_kbK=new Float32Array(57);
function kbHole(q,l,r,now){q.l=l;q.r=r;if(now||Math.abs(l-q.sl)>.02||Math.abs(r-q.sr)>.02){q.sl=l;q.sr=r;kbHoleMk(q);}if(now||Math.abs(l-(q.al||0))>.05||Math.abs(r-(q.ar||0))>.05){q.al=l;q.ar=r;kbHoleAt(q);}}
function kbHoleMk(q){const a=_kb3,o=_kb4,E=_kbE,M=_kbM,F=_kbK;for(const S of q.s){const s=S.s,w=s<0?q.l:q.r,A=S.m.geometry.attributes,P=A.position.array,N=A.normal.array,K=A.aK.array,on=w>.015;P.set(S.P);N.set(S.N);K.set(S.K);
    if(on){let mx=-9,L=0;for(let j=0;j<19;j++){const x=kbFx(q.x,s,w,j),k=j*3;kbPt(x,j,a);E[k]=a[0];E[k+1]=a[1];E[k+2]=a[2];mx=Math.max(mx,s*(a[0]-q.x));kbNr(x,j,o);M[k]=o[0];M[k+1]=o[1];M[k+2]=o[2];if(j)L+=Math.hypot(E[k+1]-E[k-2],E[k+2]-E[k-1]);F[k]=x;F[k+1]=L;F[k+2]=Math.min(1,kbKubo(x,u_(j),j<9?1:-1)*.6+.45);}
      for(let i=0;i<28;i++)if(s*(S.X[i]-q.x)<mx+.3){P.set(E,i*57);N.set(M,i*57);K.set(F,i*57);}
      const C=S.cm.geometry.attributes,Q=C.position.array,T=C.aK.array,b=Math.min(1,w*.5);for(let u=0;u<10;u++)for(let t=0;t<5;t++){const i=(u*5+t)*3,f=u*3,g=(18-u)*3,k=t/4,d=(KBN(u*2.3+t*1.7+s*5+w*.31)-.5)*1.1*b*Math.sin(k*3.1416);Q[i]=E[f]+(E[g]-E[f])*k+d;Q[i+1]=E[f+1]+(E[g+1]-E[f+1])*k;Q[i+2]=E[f+2]+(E[g+2]-E[f+2])*k;T[i]=Q[i+2]*1.3+s*9;T[i+1]=Q[i+1];T[i+2]=1.35;}
      S.cm.geometry.computeVertexNormals();C.position.needsUpdate=C.aK.needsUpdate=C.normal.needsUpdate=true;}
    S.cm.visible=on||VR.warm>0;A.position.needsUpdate=A.normal.needsUpdate=A.aK.needsUpdate=true;}}
function kbHoleAt(q){const B=KB,a0=q.x-q.l,a1=q.x+q.r;for(const b of q.b){let x0=b.k0,x1=b.k1;if(q.l+q.r>.1&&Math.min(x1,a1)-Math.max(x0,a0)>.03){if(x0+x1<q.x*2)x1=Math.max(x0,a0);else x0=Math.min(x1,a1);}const on=x1-x0>.12?1:0;
    if(on){b.minX=x0;b.maxX=x1;b.minZ=B.z-2.85;b.maxZ=B.z+2.85;b.y0=0;b.top=b.kb;b.shp=x0===b.k0&&x1===b.k1?b.sp0:null;}else{b.minX=b.maxX=b.minZ=b.maxZ=9e4;b.y0=-99;b.top=-98;b.shp=null;}
    if(on!==b.kon){b.kon=on;if(PHYS){if(!on&&b.body){PHYS.remove(b.body);b.body=null;}else if(on&&!b.body){b.body=new CANNON.Body({mass:0});b.body.addShape(new CANNON.Box(CV((b.k1-b.k0)/2,b.kb/2,2.85)));b.body.position.set((b.k0+b.k1)/2,b.kb/2,B.z);PHYS.addBody(b.body);}}}}}
// 樹脂の塊（飛び散るかけらと、アリが運ぶ塊）の面：壁と同じ絵を、面の向きごとに貼る。にごった層と、暗い膜。wet：固まる前の、ぬれて光る塊（アリが運んでいる物。遠くからでも見分けられる）
function kbKtMat(wet){const K=wet?'w':'m';return kbKtMat[K]||(kbKtMat[K]=(()=>{const t=kbTx();const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.45,metalness:0,envMapIntensity:.7});m.userData.vrPlain=false;
  m.onBeforeCompile=sh=>{sh.uniforms.tW={value:t};sh.vertexShader='varying vec3 vO,vNo;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vNo=normal;');
   sh.fragmentShader='uniform sampler2D tW;varying vec3 vO,vNo;vec3 mE=vec3(0.);float mR=.5;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
 {vec3 n=abs(vNo),q=vO*.62;vec2 u=n.x>n.y&&n.x>n.z?q.zy:n.y>n.z?q.xz:q.xy;vec3 w=texture2D(tW,u+.13).rgb,w2=texture2D(tW,u*.31+.37).rgb;float k=smoothstep(.04,.46,w.b),la=.5+.5*sin(dot(vO,vec3(9.,17.,7.))+w.b*5.+w2.g*6.);
  vec3 re=mix(mix(vec3(.20,.235,.245),vec3(.40,.445,.455),clamp(la*.5+w2.b*.7,0.,1.)),vec3(.075,.105,.12),k*.8)*(1.+(w.r-.5)*.9);
#ifdef VRLIT
  re*=.62;
#endif
  ${wet?'mE=vec3(.50,.86,1.)*(.16+.55*w.b+.22*la);mR=.16;':'mE=vec3(.47,.80,1.)*(.008+.07*w.b*w.b);mR=mix(.62,.2,k);'}diffuseColor.rgb=re;}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mR;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=mE;');};
  m.customProgramCacheKey=()=>'kt40'+K;return m;})());}
// 塊の形：球を、cu 枚の平らな面で切る。cu が 0 なら、丸みのあるかたまり
function kbKtGeo(r,n,sd,cu){const g=new THREE.IcosahedronGeometry(r,n),p=g.attributes.position,N=g.attributes.normal,R=mulberry32(sd),L=[],u=new V3();for(let i=0;i<cu;i++){const a=R()*6.283,y=R()*2-1,q=Math.sqrt(1-y*y);L.push([Math.cos(a)*q,y,Math.sin(a)*q,(.52+R()*.36)*r]);}
  for(let i=0;i<p.count;i++){u.fromBufferAttribute(p,i).normalize();let k=r*(1+.16*Math.sin(u.x*4.1+sd)+.13*Math.sin(u.y*5.3+u.z*2.7+sd*2)+(cu?0:.08*Math.sin(u.z*9.1+u.x*6.3)));for(const q of L){const d=u.x*q[0]+u.y*q[1]+u.z*q[2];if(d>.05)k=Math.min(k,q[3]/d);}p.setXYZ(i,u.x*k,u.y*k,u.z*k);if(!cu)N.setXYZ(i,u.x,u.y,u.z);}if(cu)g.computeVertexNormals();g.computeBoundingSphere();return g;}
// 飛び散る、樹脂の塊。地面ではねて、8 秒で消える
function kbKuzu(){const B=KB;if(B.kz)return B.kz;const n=MOB||VR.on?26:44,m=new THREE.InstancedMesh(kbKtGeo(.5,MOB||VR.on?1:2,11,11),kbKtMat(),n);m.count=0;m.frustumCulled=false;m.castShadow=!MOB&&!VR.on;m.receiveShadow=true;m.name='kuzu';m.userData.cw=m.userData.ko=1;m.raycast=()=>{};scene.add(m);return B.kz={m,n,i:0,L:[]};}
function kbTobu(x,y,n,v,sz,sx){const K=kbKuzu();for(let i=0;i<n;i++){const a=rand(0,6.283),h=rand(.3,1),e=Math.random()<.5?1:-1;K.L[K.i++%K.n]={x:x+rand(-1,1)*(sx||1),y:Math.max(.4,y+rand(-1,1)*Math.min(y*.8,5)),z:KB.z+e*rand(.8,2.4),vx:Math.cos(a)*v*.6*h,vy:rand(.2,1)*v*.7,vz:e*v*h,a,b:rand(0,6),va:rand(-6,6),vb:rand(-6,6),s:sz*rand(.45,1.25),t:0};}}
const _kbQ=new THREE.Quaternion(),_kbU=new THREE.Euler(),_kbP=new V3(),_kbS=new V3();
function kbKuzuStep(dt){const K=KB.kz;if(!K)return;let n=0;for(let i=0;i<K.L.length;i++){const o=K.L[i];if(!o||o.t>9)continue;if(dt>0){o.t+=dt;const f=groundY(o.x,o.z)+o.s*.28;if(o.y>f+.01||o.vy>0){o.vy-=22*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.a+=o.va*dt;o.b+=o.vb*dt;if(o.y<f){o.y=f;if(o.vy<-4){o.vy*=-.24;o.vx*=.5;o.vz*=.5;o.va*=.4;o.vb*=.4;}else{o.vy=0;o.vx=o.vz=o.va=o.vb=0;}}}}
    const k=o.s*(o.t>8?Math.max(.001,9-o.t):1);_kbU.set(o.a,o.b,o.a*.7);_kbQ.setFromEuler(_kbU);_m.compose(_kbP.set(o.x,o.y,o.z),_kbQ,_kbS.set(k*1.25,k*.8,k));K.m.setMatrixAt(n++,_m);}
  if(!n&&VR.warm>0){_m.makeTranslation(camera.position.x,-40,camera.position.z);K.m.setMatrixAt(0,_m);n=1;}K.m.count=n;K.m.visible=n>0;if(n)K.m.instanceMatrix.needsUpdate=true;}
