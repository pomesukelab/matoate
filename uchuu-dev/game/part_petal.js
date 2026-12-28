// ================= 散る葉と花びら =================
// 近くの桜からは花びらが、ほかの木からは葉がときどき落ちて、風に流れ、地面に少し残ってから消える。木が折れたときは、葉がまとまって散る。
// 1 枚ごとの動きは計算式（頂点）が決める。CPU は、出た場所・時刻・はじめの速さを 1 回渡すだけで、描画は全部で 1 回。当たり判定はない。街の並びの乱数（RND$）は使わない
const PTL={N:MOB?420:900,m:null,i:0,nx:0,sc:0,ac:0,L:[],T:null};
const PTLC={cherry:[9,.034,'#f6c3d1','#fbe0e6','#ec9fb8'],broad:[.3,.085,'#4f6b26','#6d7a2c','#8a7a34'],zelkova:[.35,.060,'#587032','#7c7c38','#8f6a34'],treeS:[.25,.065,'#4c6e2c','#6f8436','#7d7a38'],ginkgo:[.4,.060,'#b9b04a','#94a03e','#cdbb55'],conifer:[.05,.045,'#2f4a22','#3d5629','#6a5030'],pine:[.1,.060,'#3a5428','#7a5c34','#8a6a3c']};
for(const k in PTLC)PTLC[k]=PTLC[k].map(c=>typeof c==='string'?[1,3,5].map(i=>parseInt(c.substr(i,2),16)/255):c);
const PTL_VS=`attribute vec4 iP,iV,iC;attribute vec2 iG;uniform float fTime;varying vec3 vC,vN;
#include <fog_pars_vertex>
void main(){float t=fTime-iP.w,h=iG.y*6.2831;vec3 q=vec3(0.,-900.,0.);vN=vec3(0.,1.,0.);vC=iC.rgb;
 if(t>0.&&t<iV.w){
  // はじめの速さは空気の抵抗ですぐ消え、あとは、ひらひらと落ちるだけ。地面に着いたら（tL）、寝て止まる
  const float K=2.4;float fs=.55+.55*fract(iG.y*7.13),tL=max((iP.y-iG.x+iV.y/K)/fs+1./K,.2),s=min(t,tL),e=(1.-exp(-K*s))/K,w=s-e;
  vec3 p=iP.xyz+iV.xyz*e+vec3(.60,-fs,.30)*w;p.xz+=vec2(sin(s*2.1+h),cos(s*1.7+h*2.))*(min(s,1.)*.24*smoothstep(0.,.5,tL-s+.15));
  vec3 a=vec3(sin(s*3.1+h)*.9,cos(s*2.3+h*1.7),cos(s*2.7+h)*.9),b=vec3(sin(h)*.14,1.,cos(h)*.14);
  vec3 l=position;if(iC.w<0.)l=l.z>.9?vec3(0.,.05,.62):l.z>.4?vec3(l.x*1.12,l.y,.95):vec3(l.x*1.5,l.y,l.z);
  vec3 n=normalize(mix(a,b,clamp(1.-(tL-t)*3.,0.,1.))+vec3(0.,.001,0.)),u=normalize(cross(n,vec3(cos(h),.13,sin(h)))),v=cross(u,n);
  float d=length(cameraPosition-p),z=max(abs(iC.w),d*.0011)*(1.-smoothstep(34.,44.,d))*(1.-smoothstep(iV.w-.8,iV.w,t));
  q=p+(u*l.x+v*l.z+n*l.y)*z;q.y=max(q.y,iG.x+.014);vN=n;}
 vec4 mvPosition=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,PTL_FS=`${FAR_LIT}varying vec3 vC,vN;
#include <fog_pars_fragment>
void main(){vec3 n=normalize(vN);float a=dot(n,fSun);gl_FragColor=vec4(fLin(vC)*(F_SC*(max(a,0.)+.55*max(-a,0.))*.8+mix(F_GD,F_SK,.75)),1.);
#include <fog_fragment>
}`;
function ptlInit(){const g=new THREE.InstancedBufferGeometry(),N=PTL.N,A=(k,n)=>g.setAttribute(k,PTL[k]=new THREE.InstancedBufferAttribute(new Float32Array(N*n),n).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-1, .46,.16,-.2, .38,.13,.42, 0,.02,1, -.38,.13,.42, -.46,.16,-.2],3));g.setIndex([0,2,1,0,3,2,0,4,3,0,5,4]);
  A('iP',4);A('iV',4);A('iC',4);A('iG',2);for(let i=0;i<N;i++)PTL.iP.setW(i,-1e4);g.instanceCount=N;
  const m=PTL.m=new THREE.Mesh(g,farMat(PTL_VS,PTL_FS,{p:{side:THREE.DoubleSide}}));m.frustumCulled=false;m.name='petal';scene.add(m);}
const _ptc=[0,0,0];
function ptlAdd(x,y,z,vx,vy,vz,life,k,s,gy,nc){const i=PTL.i;PTL.i=(i+1)%PTL.N;const R=Math.random,c=k[2+(R()*(nc||3)|0)],l=.82+R()*.34;PTL.iP.setXYZW(i,x,y,z,FU.fTime.value+R()*.12);PTL.iV.setXYZW(i,vx,vy,vz,life);PTL.iC.setXYZW(i,Math.min(1,c[0]*l),Math.min(1,c[1]*l),Math.min(1,c[2]*l),s*(.75+R()*.5)*(k[0]>4?-1:1));PTL.iG.setXY(i,gy,R());PTL.up=1;}
// 0.18 秒ごとに、近くの木から少しずつ
function ptlFrame(){if(!PTL.m)return;const on=!CAVE&&!(VR.on&&VR.lobby)&&G.state!=='title';PTL.m.visible=on;if(!on)return;const t=FU.fTime.value;
  if(!(t<PTL.nx&&PTL.nx-t<2)&&G.state==='playing'){PTL.nx=t+.18;const L=PTL.L;if(--PTL.sc<0){PTL.sc=4;L.length=0;bkNear(P.pos.x,P.pos.z,21,it=>{const k=PTLC[it.d.name];if(k&&it.d.cr)L.push(it);});}
    let W=0;for(const it of L)W+=PTLC[it.d.name][0];PTL.ac=Math.min(8,PTL.ac+Math.min(W,30)*.18);
    while(PTL.ac>=1&&W>0){PTL.ac--;let r=Math.random()*W,it=L[0];for(const q of L){it=q;if((r-=PTLC[q.d.name][0])<0)break;}if(!it.alive)continue;
      const gy=it.gy==null?(it.gy=groundY(it.x,it.z)):it.gy,c=it.d.cr,a=Math.random()*6.283,q=Math.sqrt(Math.random())*c[1]*it.s;ptlAdd(it.x+Math.cos(a)*q,gy+(c[0]-c[1]*(.35-.7*Math.random()))*it.s,it.z+Math.sin(a)*q,0,0,0,7+Math.random()*5,PTLC[it.d.name],PTLC[it.d.name][1],gy);}}
  if(PTL.up){PTL.up=0;for(const k of ['iP','iV','iC','iG'])PTL[k].needsUpdate=true;}}
// 木が折れたとき
function ptlBurst(it,vx,vy,vz){const k=PTLC[it.d.name];if(vx===null||!k||!PTL.m||!it.d.cr)return;const dx=it.x-P.pos.x,dz=it.z-P.pos.z,d2=dx*dx+dz*dz;if(d2>2500)return;
  const R=Math.random,gy=it.gy==null?(it.gy=groundY(it.x,it.z)):it.gy,c=it.d.cr,r=c[1]*it.s*.9,n=Math.round((MOB?64:120)*(d2>900?.6:1)*(k[0]>4?1.4:1));
  for(let i=0;i<n;i++){const a=R()*6.283,u=R()*2-1,q=Math.sqrt(1-u*u),l=Math.cbrt(R())*r,big=k[0]<4&&R()<.22?1.9:1,X=Math.cos(a)*q,Z=Math.sin(a)*q,s=.6+R()*2.6;ptlAdd(it.x+X*l,Math.max(gy+.3,gy+c[0]*it.s+u*l),it.z+Z*l,X*s+vx*.35*R(),u*s*.7+.8+R()*1.4,Z*s+vz*.35*R(),5+R()*6,k,k[1]*1.15*big,gy,k[0]>4?3:2.12);}}
// ---- 木の下に積もった花びらと落ち葉。0 花びら（1.1m でくり返し）、1 落ち葉（1.9m でくり返し）。絵は、赤＝明るさ、緑＝木からどこまで離れて残るか、青＝色の混ざり、すけ具合＝形
function ptlTex(){const S=512,o=new Uint8Array(S*S*8),R=mulberry32(77),c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true});
  for(let k=0;k<2;k++){x.clearRect(0,0,S,S);const n=k?84:460;for(let i=0;i<n;i++){const X=R()*S,Y=R()*S,a=R()*6.283,l=k?11+R()*13:6+R()*3.4,w=l*(k?.34+R()*.16:.62+R()*.16),f=.35+R()*.65,sh=Math.round((.62+R()*.38)*255),th=Math.round((.06+.94*R())*255),h=Math.round(R()*255);
      for(const ox of [-S,0,S])for(const oy of [-S,0,S]){if(X+ox<-30||X+ox>S+30||Y+oy<-30||Y+oy>S+30)continue;x.setTransform(Math.cos(a),Math.sin(a),-Math.sin(a)*f,Math.cos(a)*f,X+ox,Y+oy);
        for(const [m,q] of [[1,.72],[.9,1]]){x.fillStyle=`rgb(${Math.round(sh*q)},${th},${h})`;x.beginPath();if(k){x.moveTo(0,-l*m);x.quadraticCurveTo(w*1.5*m,-l*.1,0,l*m);x.quadraticCurveTo(-w*1.5*m,-l*.1,0,-l*m);}else{x.moveTo(0,l*m);x.bezierCurveTo(w*1.3*m,l*.3,w*1.1*m,-l*m,w*.22*m,-l*.92*m);x.lineTo(0,-l*.7*m);x.lineTo(-w*.22*m,-l*.92*m);x.bezierCurveTo(-w*1.1*m,-l*m,-w*1.3*m,l*.3,0,l*m);}x.fill();}
        if(k){x.strokeStyle=`rgb(${Math.round(sh*.7)},${th},${h})`;x.lineWidth=1;x.beginPath();x.moveTo(0,-l*.85);x.lineTo(0,l*.95);x.stroke();}}}
    x.setTransform(1,0,0,1,0,0);const d=x.getImageData(0,0,S,S).data,b=k*S*S*4;for(let i=0;i<d.length;i+=4){const z=d[i+3]>8;o[b+i]=z?d[i]:190;o[b+i+1]=z?d[i+1]:135;o[b+i+2]=z?d[i+2]:128;o[b+i+3]=d[i+3];}}
  c.width=c.height=1;const t=new THREE.DataTexture2DArray(o,S,S,2);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=MOB?4:8;t.needsUpdate=true;return t;}
let PTLM=null;
function ptlMat(){if(PTLM)return PTLM;const m=PTLM=new THREE.MeshStandardMaterial({roughness:.9,metalness:0,envMapIntensity:.4,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),U={ptT:{value:null}};m.userData.vrPlain=false;
  m.onBeforeCompile=sh=>{if(!U.ptT.value)U.ptT.value=ptlTex();sh.uniforms.ptT=U.ptT;sh.vertexShader='attribute vec4 pL;varying vec4 vPL;varying vec2 vPW;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPL=pL;vPW=position.xz;');
    sh.fragmentShader='uniform highp sampler2DArray ptT;varying vec4 vPL;varying vec2 vPW;\n'+sh.fragmentShader.replace('#include <map_fragment>',`if(vPL.w>1.5){vec2 a=abs(vPL.xy);float m=max(a.x,a.y),e=step(m,.82);vec4 q=texture(ptT,vec3(vPW*1.05,1.));vec3 c=mix(vec3(.105,.070,.044)*(.75+.5*q.g),mix(vec3(.13,.15,.035),vec3(.33,.20,.07),q.b)*(.45+.6*q.r),q.a*step(q.g,.42));diffuseColor=vec4(mix(vec3(.30,.29,.27)*(.86+.28*fract(sin(floor(dot(vPL.xy,vec2(3.7,2.9))))*43.7)),c*mix(.62,1.,smoothstep(.82,.62,m)),e),1.);}else{float L=step(.5,vPL.w),r=length(vPL.xy);if(r>1.)discard;vec2 w=vPW*mix(.909,.526,L);vec4 q=texture(ptT,vec3(w,L));float b=.5+.5*sin(vPW.x*1.9+1.3*sin(vPW.y*1.1))*sin(vPW.y*2.3+1.1*sin(vPW.x*1.7)),D=vPL.z*(1.-smoothstep(.12,1.,r))*(.45+1.1*b),f=clamp(max(fwidth(w.x),fwidth(w.y))*5.,.03,.5);
 vec3 c=mix(mix(vec3(.88,.50,.60),vec3(.96,.78,.83),q.b),mix(vec3(.13,.15,.035),vec3(.33,.20,.07),q.b),L);diffuseColor=vec4(c*(.45+.6*q.r),q.a*(1.-smoothstep(D-f,D+f,q.g)));if(diffuseColor.a<.01)discard;}`);};
  m.customProgramCacheKey=()=>'ptl';return m;}
function ptlBuild(){if(!PTL.m)ptlInit();for(let i=0;i<PTL.N;i++)PTL.iP.setW(i,-1e4);PTL.up=1;PTL.L.length=0;PTL.sc=0;PTL.nx=0;if(CAVE||TERR.on)return;
  const R=mulberry32(4711),A=[],U=[],I=[],P=[];for(const n of ['cherry','zelkova','broad','treeS','ginkgo']){const L=n==='cherry'?0:1;for(const it of BK[n].items){const v=R();if(L&&v>.45)continue;const r=(L?1.15:1.35)*it.d.cr[1]*it.s+(L?.2:.7),y=trArt(it.x,it.z,r)+.020+.0022*(R()*6|0),ox=.35*(R()-.2),oz=.3*(R()-.2),d=L?.34+.3*R():.85+.35*R(),b=A.length/3;
      for(const [a,c] of [[-1,1],[1,1],[1,-1],[-1,-1]]){A.push(it.x+ox+a*r,y,it.z+oz+c*r);U.push(a,c,d,L);}I.push(b,b+1,b+2,b,b+2,b+3);}}
  if(!VR.on)for(const n of TRN)for(const it of BK[n].items)if(it.st){const b=A.length/3,r=.62,y=trArt(it.x,it.z,r)+.018;for(const [a,c] of [[-1,1],[1,1],[1,-1],[-1,-1]]){A.push(it.x+a*r,y,it.z+c*r);U.push(a,c,0,2);}P.push(b,b+1,b+2,b,b+2,b+3);}
  I.unshift(...P);
  if(!A.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(A.map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(A.length/3*2),2));g.setAttribute('pL',new THREE.Float32BufferAttribute(U,4));g.setIndex(I);
  const m=shade(new THREE.Mesh(g,ptlMat()),false,true);m.renderOrder=1;m.name='litter';worldGroup.add(m);}
// ---- 街路樹と庭木の場所：幹や葉のかたまりを、ビルや家の壁にめり込ませない（前は、都市の街路樹の 4 割が、壁や店の中から生えていた）
// 細い道では、店の前の木はやめて、ほかの壁の前は、半分を車道ぎわの小さな木にする。大通りの木は、少し車道側へ寄せる。それでも当たる分だけ小さくする。
// 使う数は場所だけから決まるので、二人プレイでも同じ街になる
const TRN=['treeS','broad','ginkgo','zelkova','cherry','pine','conifer'],TRW={treeS:2.7,broad:4.5,ginkgo:2.6,zelkova:4.4,cherry:3.75,pine:3.35,conifer:3.9};
function trFit(){if(!GRIDMAP[MAPTYPE])return;const cel=(x,z)=>Math.floor(x/8)*4096+Math.floor(z/8),O=new Map(),B=new Map(),add=(M,k,v)=>{const L=M.get(k);L?L.push(v):M.set(k,[v]);},st={n:0,cut:0,mv:0,sc:0};
  for(const n in BK)for(const it of BK[n].items)add(O,cel(it.x,it.z),it);
  for(const b of buildings)for(let i=Math.floor((b.minX-5)/8);i<=Math.floor((b.maxX+5)/8);i++)for(let j=Math.floor((b.minZ-5)/8);j<=Math.floor((b.maxZ+5)/8);j++)add(B,i*4096+j,b);
  const wall=(x,z)=>{let r=null;for(const b of B.get(cel(x,z))||[]){const dx=Math.max(b.minX-x,x-b.maxX),dz=Math.max(b.minZ-z,z-b.maxZ),c=dx>0&&dz>0,d=c?Math.hypot(dx,dz):Math.max(dx,dz);if(!r||d<r.d)r={d,b,nx:c||dx>=dz?Math.sign(x-(b.minX+b.maxX)/2)||1:0,nz:c||dz>dx?Math.sign(z-(b.minZ+b.maxZ)/2)||1:0};}return r;},
    hit=(t,x,z,r)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const o of O.get(cel(x+i*8,z+j*8))||[])if(o!==t&&!o.cut&&Math.hypot(o.x-x,o.z-z)<r)return true;return false;};
  for(const n of TRN)for(const it of BK[n].items){st.n++;const R=it.d.cr[1]/.85,s0=it.s;
    if(it.st){const a=it.st===1?'z':'x',b=it.st===1?'x':'z';for(const o of BK.planter.items)if(Math.abs(o[b]-it[b])<1&&Math.abs(o[a]-it[a])<1.2){it[a]=o[a]+(it[a]<o[a]?-1.2:1.2);break;}} // 花のプランターから離す
    let w=wall(it.x,it.z);if(!w||w.d>=R*it.s-.5)continue;
    if(it.st||w.d<.75){let x=it.x,z=it.z;
      if(it.st){const v=it.st===1,c=v?x:z,k=Math.round((c-ORG-10)/PITCH),m=ORG+PITCH*k+10,sg=Math.sign(c-m)||1,q=Math.abs(c-m);
        if(!art(k)&&w.d<.75&&(w.b.sp||sgRnd(x,z,9)()>.5)){it.cut=true;st.cut++;continue;}
        const e=art(k)?Math.max(q-.6,8.75):w.d<.75?4.2:Math.max(q-.8,5.35);if(e<q){if(v)x=m+sg*e;else z=m+sg*e;}}
      else{x+=w.nx*(.8-w.d);z+=w.nz*(.8-w.d);}
      const bad=isBlocked(x,z,.2)||hit(it,x,z,.75);if(bad&&w.d<.5){it.cut=true;st.cut++;continue;}
      if(!bad&&(x!==it.x||z!==it.z)){it.x=x;it.z=z;add(O,cel(x,z),it);w=wall(x,z);st.mv++;if(w&&w.d<.35){it.cut=true;st.cut++;continue;}}}
    if(w){const s=Math.max(Math.min(.42,s0),Math.min(s0,(w.d+.45)/R));if(s<s0){it.s=s;it.rr*=s/s0;st.sc++;}
      // 玄関のひさしに、葉のかたまりが当たる木はやめる（ひさしは壁のまん中。part_bld.js の bdTrim）
      const o=w.b;if(it.st&&!o.sp&&o.ty&&o.ty!=='shed'){const v=it.st===1,l=v?o.maxZ-o.minZ:o.maxX-o.minX,t=Math.abs((v?it.z:it.x)-(v?o.minZ+o.maxZ:o.minX+o.maxX)/2),g=o.ty==='office'||o.ty==='glass';if(l>6&&w.d<(g?1.9:1.1)+R*it.s*.8&&t<(g?3.6:1.6)+R*it.s*.8){it.cut=true;st.cut++;}}}}
  // 非常階段（part_stair.js）に葉がかかる木は、小さくするか、やめる。TRW は葉の先までの半径
  if(VR.st)for(const {p} of VST.list)for(const n of TRN)for(const it of BK[n].items){if(it.cut||Math.abs(it.x-p.r[0])>16||Math.abs(it.z-p.r[2])>16)continue;const q=r=>Math.hypot(Math.max(r[0]-it.x,0,it.x-r[1]),Math.max(r[2]-it.z,0,it.z-r[3])),e=q(p.gr),d=n==='conifer'?Math.min(q(p.r),e):q(p.r),s=(d+.25)/TRW[n];if(s<.42||d<.7||e<.6){it.cut=true;st.cut++;}else if(s<it.s){it.rr*=s/it.s;it.s=s;st.sc++;}}
  for(const n of TRN){const D=BK[n];if(D.items.some(t=>t.cut)){D.items=D.items.filter(t=>!t.cut);D.items.forEach((t,i)=>{t.i=i;});}}
  trFit.st=st;}
const trRoad=(x,z)=>{const f=v=>{const k=Math.floor((v-ORG)/PITCH),u=v-ORG-k*PITCH;return u<RW&&(art(k)?u>.2&&u<RW-.2:u>RES.a-.2&&u<RES.b+.2);};return f(x)||f(z);};
// 大通りの路面は 3cm 高い。その上に重ねる絵も、その分だけ上げる
const trArt=(x,z,r)=>{const f=v=>{const k=Math.floor((v-ORG)/PITCH);return art(k)&&v-ORG-k*PITCH<RW;};return f(x-r)||f(x+r)||f(z-r)||f(z+r)?.018:0;};
// 歩道のきわの植えこみの帯（地面の絵に描く）。v0〜v1 は帯の始まりと終わり（m）
function ptlBed(x,k,v0,v1){const R=mulberry32(8123),C=['#3a5427','#48662f','#587a38','#2f4320','#6a8a45','#7c9a55'],w=1.4,L=v1-v0;
  for(let h=0;h<2;h++)for(const u of [3.2,15.4]){const rc=(a,b,c,d,s)=>{x.fillStyle=s;if(h)x.fillRect(b*k,a*k,d*k,c*k);else x.fillRect(a*k,b*k,c*k,d*k);};rc(u,v0,w,L,'#31301f');
    // 大きなむらは薄く、その上に細かな葉。大きな丸を濃く塗ると、迷彩もように見える
    const dot=(r,e,s,o)=>{const a=u+.1+R()*(w-.2),b=v0+.1+R()*(L-.2);x.fillStyle=s;x.globalAlpha=o;x.beginPath();x.ellipse((h?b:a)*k,(h?a:b)*k,r*k,r*e*k,R()*3.14,0,6.2832);x.fill();};
    for(let i=0;i<L*w*6;i++)dot(.12+.22*R(),.6+.4*R(),R()<.4?'#3b3222':C[R()*4|0],.14);for(let i=0;i<L*w*90;i++)dot(.022+.028*R(),.45+.35*R(),R()<.13?'#54452f':C[R()*6|0],.40+.45*R());x.globalAlpha=1;
    for(const e of [0,w-.12]){rc(u+e,v0,.12,L,'#aaa59a');rc(u+(e?e-.05:.12),v0,.05,L,'rgba(18,18,12,.55)');}for(const e of [0,L-.12])rc(u,v0+e,w,.12,'#aaa59a');}}
