// ================= 道の上の印とふた =================
// 前は、直径 1.2m の大きなマンホールと、角ばったしみだけだった。直径 70cm のふた 3 種類、側溝のふた、消火栓、仕切弁、直したアスファルト、ひびと、
// 「止まれ」、速度の数字、矢印、横断歩道の予告のひし形、自転車の通る所、橋脚のまわりのしまを、1 枚の絵（fp/x/road.webp。作り方は asset/town/road.py）と 1 つの材質で置く。
// 見た目だけなので、自前の乱数を使う。重なる物は置かない（同じ高さで、ちらつくため）
const RDA={tomare:[0,0,144,512,1.5,5.33],n50:[144,0,128,320,2,5],n40:[272,0,128,320,2,5],n30:[400,0,128,320,2,5],sl:[528,0,96,320,1.5,5],rt:[624,0,96,320,1.5,5],st:[720,0,96,320,1.5,5],dia:[816,0,96,320,1.5,5],grate:[912,0,64,140,.42,.92],v0:[976,0,48,48,.26,.26],v1:[976,48,48,48,.26,.26],hyd:[912,188,112,96,.70,.60],
  m0:[144,320,128,128,.72,.72],m1:[272,320,128,128,.72,.72],m2:[400,320,128,128,.72,.72],bike:[528,320,128,192,1,1.5],chev:[656,320,128,128,1,1],sch:[784,320,240,192,2.7,2.16],p0:[0,512,256,256,1,1],p1:[256,512,256,256,1,1],p2:[512,512,256,256,1,1],ck:[768,512,256,256,1,1],white:[0,768,512,32,4.6,.3],yel:[0,800,512,32,4.6,.3]};
let RDM=null;function rdMat(){if(RDM)return RDM;const m=RDM=new THREE.MeshStandardMaterial({map:ptTex('fp/x/road.webp',0,0),roughness:.84,metalness:0,envMapIntensity:.45,alphaTest:.5,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});m.userData.vrPlain=false;
  // 遠くでは、細い線が抜けの判定で消えないように、縮めた絵ほど濃くする
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{vec2 dx=dFdx(vUv*1024.),dy=dFdy(vUv*1024.);diffuseColor.a*=1.+max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))))*.32;}');};m.customProgramCacheKey=()=>'road';return m;}
rdFn=(M,G,Pa,SL,ok)=>{const R=mulberry32(9907),pick=L=>L[R()*L.length|0],OC=new Map(),Z=new Map(),cs=VR.on||QUEST?56:192,sub=MAPTYPE==='suburb',Y=.055;
  const hit=(x0,x1,z0,z1,add)=>{let h=false;for(let i=Math.floor(x0/6);i<=Math.floor(x1/6);i++)for(let j=Math.floor(z0/6);j<=Math.floor(z1/6);j++){const k=i*4096+j,L=OC.get(k);if(L&&!h)for(const o of L)if(o[0]<x1&&o[1]>x0&&o[2]<z1&&o[3]>z0){h=true;break;}if(add){if(L)L.push(add);else OC.set(k,[add]);}}return h;};
  // k 絵の名前、(x,z) 真ん中、(dx,dz) 絵の上の向き（車の進む向き）、w 横、l たて。free：重なりを調べない
  const put=(k,x,z,dx,dz,w,l,free)=>{const A=RDA[k];w=w||A[4];l=l||A[5];const ux=dx*l/2,uz=dz*l/2,rx=-dz*w/2,rz=dx*w/2,ex=Math.abs(ux)+Math.abs(rx),ez=Math.abs(uz)+Math.abs(rz);if(!ok(x-ex,z-ez)||!ok(x+ex,z+ez))return false;
    if(!free){const b=[x-ex,x+ex,z-ez,z+ez];if(hit(...b))return false;hit(...b,b);}
    quad([x+ux-rx,z+uz-rz],[x-ux-rx,z-uz-rz],[x-ux+rx,z-uz+rz],[x+ux+rx,z+uz+rz],A,x,z);return true;};
  const quad=(a,b,c,d,A,x,z)=>{const q=Math.floor((x+4096)/cs)*4096+Math.floor((z+4096)/cs);let S=Z.get(q);if(!S)Z.set(q,S=[[],[],[],[]]);const o=S[0].length/3,y=groundY(x,z)+Y,e=1.2;for(const p of [a,b,c,d]){S[0].push(p[0],y,p[1]);S[1].push(0,1,0);}const u0=(A[0]+e)/1024,u1=(A[0]+A[2]-e)/1024,v0=(A[1]+e)/1024,v1=(A[1]+A[3]-e)/1024;S[2].push(u0,v0,u0,v1,u1,v1,u1,v0);S[3].push(o,o+1,o+2,o,o+2,o+3);};
  // ---- 橋脚のまわりの、入ってはいけない所のしま（高架道路のある道だけ。橋脚の場所は patch_hwy.py と同じ）
  {const cx=ORG+PITCH*2+11.3,W=RDA.white,z1=BX_+1;for(let zp=ORG+BS+16;zp<z1-10;zp+=PITCH)for(const s of [-1,1]){const a0=zp+s*1.75,Ln=5.2,wd=a=>1.65-1.35*a/Ln,line=(x0,a,x1,b,t)=>{const p=[x0,a0+s*a],q=[x1,a0+s*b],dx=q[0]-p[0],dz=q[1]-p[1],n=Math.hypot(dx,dz),nx=-dz/n*t/2,nz=dx/n*t/2;if(!ok(p[0],p[1])||!ok(q[0],q[1]))return;quad([p[0]-nx,p[1]-nz],[p[0]+nx,p[1]+nz],[q[0]+nx,q[1]+nz],[q[0]-nx,q[1]-nz],[W[0]+R()*200,W[1],Math.min(280,n*111),W[3]],cx,a0);};
      if(!ok(cx,a0)||!ok(cx,a0+s*Ln))continue;for(const e of [-1,1]){line(cx+e*wd(0),0,cx+e*wd(Ln),Ln,.15);for(let a=.15;a<Ln-.7;a+=.95)line(cx+e*(wd(a)-.1),a,cx+e*.02,a+wd(a)*.75,.32);}const b=[cx-1.7,cx+1.7,Math.min(a0,a0+s*Ln),Math.max(a0,a0+s*Ln)];hit(...b,b);}}
  // ---- 進む向き h（+1 か -1）と、たての道 v から、車線の場所を出す（左側通行）
  for(const [x,z,,sx,sz] of SL)sx>sz?put('white',x,z,0,1,sx,sz):put('white',x,z,1,0,sz,sx,false);
  for(let ri=0;ri<=GN;ri++){const R0=ORG+PITCH*ri,A=art(ri);for(const v of [true,false])for(const h of [1,-1]){const L=v?h>0:h<0,P=(u,a)=>v?[R0+u,a]:[a,R0+u],D=v?[0,h]:[h,0],set=(k,u,a,w,l)=>{const [x,z]=P(u,a);return put(k,x,z,D[0],D[1],w,l);};
      const uo=L?16:4,ui=L?12:8,ue=L?16.95:3.05,ur=L?11.75:8.25;
      for(let t=0;t<=GN;t++){const T0=ORG+PITCH*t,B=art(t),far=h>0?t>0:t<GN;if(!far)continue;                       // T0：近づいていく交差点
        if(A){const s=B?(h>0?T0-1.85:T0+RW+1.85):(h>0?T0+2.7:T0+17.3),at=d=>s-h*d;
          if(B){set('rt',ui,at(7));set('sl',uo,at(7));if(R()<.7){set('rt',ui,at(22));set(R()<.5?'st':'sl',uo,at(22));}}
          else{set('dia',uo,at(13));set('dia',ui,at(13));if(R()<.4){set('dia',uo,at(26));set('dia',ui,at(26));}}
          if(R()<.30){const n=sub||R()<.5?'n40':'n50';set(n,uo,at(32));set(n,ui,at(32));}
          if(!sub&&R()<.75)for(const d of [14,30]){set('chev',ue,at(d-1.45));set('bike',ue,at(d));}}
        else{if(B){const s=h>0?T0-.75:T0+RW+.75;set('white',ur,s,3.2,.42);set('tomare',ur,s-h*4.1);}
          const m=h>0?T0-18:T0+RW+18;if(R()<.22)set('n30',ur,m);else if(sub&&R()<.22)set('sch',ur,m);
          if(R()<.16)set('hyd',L?12.95:7.05,h>0?T0-9-R()*16:T0+RW+9+R()*16);}}}}
  // ---- ふた、直したアスファルト、ひび
  for(const [x,z,y] of M){const a=Math.floor(R()*4)*Math.PI/2+.2*y;if(put('m'+(R()*3|0),x,z,Math.sin(a),Math.cos(a))&&R()<.3)put(R()<.5?'v0':'v1',x+.9,z+(R()-.5),0,1);}
  for(const [x,z,y] of G)put('grate',x,z,Math.sin(y),Math.cos(y));
  for(const [x,z,y,w,l] of Pa){const c=Math.cos(y)>.7,k=R();if(!put('p'+(k*3|0),x,z,c?0:1,c?1:0,Math.min(w,3.2),Math.max(l,1.5)*(1+R()*.9))&&k<.5)put('ck',x+(c?0:3),z+(c?3:0),0,1,2,2.4);}
  for(let i=0;i<150;i++){const ri=R()*(GN+1)|0,A=art(ri),u=A?3+R()*14:7.5+R()*5,a=ORG-8+R()*(GRID_END-ORG+16),v=R()<.5,s=1.6+R()*1.8,p=[ORG+PITCH*ri+u,a];put('ck',v?p[0]:p[1],v?p[1]:p[0],0,1,s,s*(.8+R()*.6));}
  for(const [p,n,u,i] of Z.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(i);worldGroup.add(shade(new THREE.Mesh(g,rdMat()),false,true));}
  rdFn.n=[...Z.values()].map(q=>q[3].length/3);};
