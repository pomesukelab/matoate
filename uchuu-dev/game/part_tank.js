// ---- 戦車（VR 用に作り直した形）と、重さの動き：ばね、履帯、反動、踏みつぶし、音、振動
const TK={ld:0,H:null,T:null,W:null,by:new Map(),seat:1.47,cr:[],snd:null};
const TKE={value:0}; // 夜に照準器をのぞいている間だけ、目の前の銃の形が分かるくらいの、ほのかな灯り（part_nozo.js。Quest では使わない）
function tkMat(t,K){const m=new THREE.MeshStandardMaterial({map:t.c,roughness:1,metalness:1});t.c.encoding=THREE.sRGBEncoding;
  m.onBeforeCompile=sh=>{sh.uniforms.tkN={value:t.n};sh.uniforms.tkM={value:t.m};sh.uniforms.tkK={value:K};sh.uniforms.tkE=TKE;
    sh.vertexShader='attribute vec4 tg;varying vec3 vTg;varying float vTw;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 tkT=tg.xyz;\n#ifdef USE_INSTANCING\ntkT=mat3(instanceMatrix)*tkT;\n#endif\nvTg=normalMatrix*tkT;vTw=tg.w;');
    sh.fragmentShader='uniform float tkK,tkE;uniform sampler2D tkN,tkM;varying vec3 vTg;varying float vTw;vec3 tkQ;\n#ifdef VRLIT\n'+VD_GLSL+'void vrDetail(vec3 P,float k,inout vec3 al,inout vec3 n,inout float ro){}\n#endif\n'+sh.fragmentShader
      .replace('#include <roughnessmap_fragment>','tkQ=texture2D(tkN,vUv).rgb;vec3 tkA=texture2D(tkM,vUv).rgb;\n#ifdef VRLIT\nfloat roughnessFactor=clamp(tkQ.b,.06,1.);\n#else\nfloat roughnessFactor=clamp(tkQ.b,.24,1.);\n#endif\n').replace('#include <metalnessmap_fragment>','float metalnessFactor=tkA.g;')
      .replace('#include <normal_fragment_maps>','{vec3 n0=normal,t0=vTg-n0*dot(vTg,n0);t0=dot(t0,t0)>1e-6?normalize(t0):normalize(vec3(n0.y,-n0.x,.001));vec3 b0=cross(n0,t0)*vTw;vec2 q=tkQ.xy*2.-1.004;\n#ifdef VRLIT\nfloat dv=length(vViewPosition),dk=1.-smoothstep(3.5,8.,dv);if(dk>0.&&metalnessFactor<.9){vec3 d=textureLod(vrDT,vec3(vUv*tkK,5.),log2(max(1.,dv*1.1))).rgb,e=textureLod(vrDT,vec3(vUv*tkK*2.7,1.),log2(max(1.,dv*2.6))).rgb;q+=((d.rg*2.-1.004)*2.6+(e.rg*2.-1.004)*1.7)*dk;diffuseColor.rgb*=mix(1.,(d.b*2.-1.)*1.9+(e.b*2.-1.)*.9+1.,dk);}\n#endif\nnormal=normalize(t0*q.x+b0*q.y+n0*sqrt(max(.04,1.-dot(q,q))));}')
      .replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\nreflectedLight.directDiffuse*=mix(1.,tkA.r,.75);reflectedLight.directSpecular*=mix(1.,tkA.r,.6);\n#ifndef VRLIT\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(3.));\nif(tkE>0.){float ev=length(vViewPosition),en=max(0.,dot(normal,normalize(vViewPosition)));reflectedLight.indirectDiffuse+=(diffuseColor.rgb*(.25+.75*en)+pow(en,12.)*.05)*tkE*(1.-smoothstep(.9,2.6,ev));}\n#endif');}; // スマホ側の描き方では、磨いた鉄の照り返しが数の上限を超えて白く飛ぶので抑える
  m.customProgramCacheKey=()=>'tank';m.userData.tk=[t,K];return m;}
// 焼けた色の材質（同じ絵を暗くして使う）
function tkBurnt(m){const u=m.userData;if(!u.bn){u.bn=tkMat(u.tk[0],u.tk[1]);u.bn.color.setRGB(.17,.145,.125);}return u.bn;}
// 部品番号ごとに、別の形として取り出す（頂点は共有する）
function tkSplit(g,k){const P=g.attributes.pt.array,I=g.index.array,o=[];for(let i=0;i<I.length;i+=3)if(P[I[i]]===k)o.push(I[i],I[i+1],I[i+2]);const mp=new Map(),ix=new Uint32Array(o.length);o.forEach((v,i)=>{let q=mp.get(v);if(q===undefined)mp.set(v,q=mp.size);ix[i]=q;});const n=mp.size,src=[...mp.keys()],h=new THREE.BufferGeometry();
  const cp=(nm,s,A,nz)=>{const a=new A(n*s),t=g.attributes[nm];src.forEach((v,i)=>{for(let c=0;c<s;c++)a[i*s+c]=t.isInterleavedBufferAttribute?t.data.array[v*t.data.stride+t.offset+c]:t.array[v*t.itemSize+c];});h.setAttribute(nm,new THREE.BufferAttribute(a,s,nz));};
  cp('position',3,Float32Array);{const t=g.attributes.normal,a=new Int8Array(n*4);src.forEach((v,i)=>{for(let c=0;c<3;c++)a[i*4+c]=t.data.array[v*4+c];});h.setAttribute('normal',new THREE.BufferAttribute(a,4,true));}cp('tg',4,Int8Array,true);cp('uv',2,Uint16Array,true);h.setIndex(new THREE.BufferAttribute(n>65535?ix:new Uint16Array(ix),1));h.computeBoundingBox();h.computeBoundingSphere();h.userData.keep=true;return h;}
async function tkLoad(){if(TK.ld)return;TK.ld=1;try{const L=async k=>{const u='fp/tank/'+k,w=QUEST||VR.on?u:'fp/tank/p/'+k,[b,c,n,m]=await Promise.all([fetch(u+'.bin').then(r=>{if(!r.ok)throw new Error(k);return r.arrayBuffer();}),fpTex(w+'_c.jpg',8),fpTex(w+'_n.jpg',4),fpTex(w+'_m.jpg',2)]);const {g,h}=fpGeo(b);return {g,h,mat:tkMat({c,n,m},k==='TKH'?19.9:k==='TKT'?14.3:5.3)};};
    const [H,T,W,M]=await Promise.all([L('TKH'),L('TKT'),L('TKW'),L('TKM')]);TK.M={mat:M.mat,meta:M.h.meta,g:[0,1,2,3,4].map(k=>tkSplit(M.g,k))};TK.H={mat:H.mat,g:tkSplit(H.g,0)};TK.T={mat:T.mat,h:T.h,g:[0,1,2].map(k=>tkSplit(T.g,k))};const C=W.h.meta.centers;TK.W={mat:W.mat,meta:W.h.meta,g:C.map((c,k)=>{const q=tkSplit(W.g,k),A=q.attributes.position.array;for(let i=0;i<A.length;i++)A[i]-=c[i%3];q.computeBoundingBox();q.computeBoundingSphere();return q;})};if(VR.on)for(const a of [H,T,W,M])VKA.q.push(...['c','n','m'].map(k=>a.mat.userData.tk[0][k]));TK.ld=2;}catch(e){TK.ld=0;console.warn('戦車の絵を読めませんでした',e);}}
// 履帯の通り道：車輪の円に外から接する線と弧をつなぐ
function tkPath(M,dy){const r=.0265,w0=M.rw[0],w1=M.rw[M.rw.length-1],C=[[w1,.42+dy(w1),.335+r],[w0,.42+dy(w0),.335+r],[M.idl[2],M.idl[1],.300+r],[M.spr[2],M.spr[1],.262+r]],P=[],n=C.length,T=[];
  for(let i=0;i<n;i++){const a=C[i],b=C[(i+1)%n],dz=b[0]-a[0],dy_=b[1]-a[1],d=Math.hypot(dz,dy_),th=Math.atan2(dy_,dz),be=Math.asin((b[2]-a[2])/d),an=th-Math.PI/2-be;T.push([an,[a[0]+Math.cos(an)*a[2],a[1]+Math.sin(an)*a[2]],[b[0]+Math.cos(an)*b[2],b[1]+Math.sin(an)*b[2]]]);}
  for(let i=0;i<n;i++){const c=C[i],a0=T[(i+n-1)%n][0];let a1=T[i][0];while(a1<a0)a1+=6.2832;const k=Math.max(2,Math.ceil((a1-a0)/.22));for(let q=0;q<=k;q++){const a=a0+(a1-a0)*q/k;P.push([c[0]+Math.cos(a)*c[2],c[1]+Math.sin(a)*c[2]]);}
    // 上側は、車輪の間で少したるむ
    if(i===2){const A=T[i][1],B=T[i][2];for(let q=1;q<14;q++){const t=q/14;P.push([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-.034*Math.abs(Math.sin(t*Math.PI*4))]);}}
    if(i===0){for(const z of M.rw.slice(1,-1).reverse())P.push([z,.42+dy(z)-.335-r]);}}
  return P;}
// 距離ごとの細かさ（0=間近 1=中 2=遠くと影）。小さな履板は早めに粗くする
function tkLods(){if(TK.lod)return TK.lod;if(TK.ld!==2||!VW.mok)return null;const f=g=>[g,vwSimp(g,.22,.01),vwSimp(g,.05,.04)];const W=TK.W.g.map(f);W[3]=[W[3][0],W[3][2],W[3][2]];W[4]=[W[4][0],W[4][1],W[4][2]];return TK.lod={H:f(TK.H.g),T:TK.T.g.map(f),W,M:TK.M.g.map(f)};}
class VTank{constructor(v){this.v=v;const R=this.root=new THREE.Group(),B=this.body=new THREE.Group(),W=TK.W,mk=(g,m,p)=>{const o=new THREE.Mesh(g,m);p.add(o);return o;};this.run=new THREE.Group();R.add(this.run,B);
    mk(TK.H.g,TK.H.mat,B);const T=this.tur=new THREE.Group();B.add(T);mk(TK.T.g[0],TK.T.mat,T);const pv=TK.T.h.meta.part.gun;this.gun=new THREE.Group();this.gun.position.set(pv[0],pv[1],pv[2]);T.add(this.gun);const o1=mk(TK.T.g[1],TK.T.mat,this.gun),o2=this.brl=mk(TK.T.g[2],TK.T.mat,this.gun);for(const o of [o1,o2])o.position.set(-pv[0],-pv[1],-pv[2]);this.mz=new V3(0,TK.T.h.meta.mz[1]-pv[1],TK.T.h.meta.mz[2]-pv[2]);
    mgBuild(this,T,mk);const im=(k,n)=>{const g=new THREE.BufferGeometry();for(const a in W.g[k].attributes)g.setAttribute(a,W.g[k].attributes[a]);g.setIndex(W.g[k].index);const o=new THREE.InstancedMesh(g,W.mat,n);o.frustumCulled=false;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.run.add(o);return o;};
    this.w=im(0,W.meta.rw.length*2);this.s=im(1,2);this.i=im(2,2);this.r=im(4,W.meta.rr.length*2);this.dy=new Float32Array(2*W.meta.rw.length);const P=tkPath(W.meta,()=>0);let L=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];L+=Math.hypot(b[0]-a[0],b[1]-a[1]);}this.N=Math.round(L/W.meta.link);this.l=im(3,this.N*2);
    this.p=0;this.pv=0;this.ro=0;this.rv=0;this.h=0;this.hv=0;this.tp=0;this.tr=0;this.rec=0;this.trk=[0,0];this.sp0=0;this.ti=0;scene.add(R);this.mark(R);this.links();}
  mark(R){R.traverse(o=>{if(o.isMesh){o.castShadow=VR.on||!o.isInstancedMesh;o.receiveShadow=!VR.on;o.userData.tk=true;}});}
  mgi(){return mgMe();}mgW(){return this.v.turYaw;}get my(){return this.G[mgMe()]||this.G[0];}get mg(){return this.my;}get mgP(){return this.my.P;}get mgY(){return this.my.Y;}
  detail(l,mg=l){const Q=tkLods();if(!Q)return;if(this.nv!==VR.on){this.nv=VR.on;this.L=null;this.lod=-1;}if(!this.L){const T=this.gun.children,F=nzLod(Q);this.L=[[this.body.children[0],Q.H],[this.tur.children[0],Q.T[0]],[T[0],Q.T[1]],[T[1],Q.T[2]],[this.w,Q.W[0]],[this.s,Q.W[1]],[this.i,Q.W[2]],[this.l,Q.W[3]],[this.r,Q.W[4]],...this.G.flatMap(m=>m.M.map((o,i)=>[o,F[i],1+i]))];for(const [o,G] of this.L)o.userData.shG=G[2];}
    if(l!==this.lod||mg!==this.lmg){this.lod=l;this.lmg=mg;const s=!PH.on||VR.on||mg<2;for(const [o,G,m] of this.L){o.geometry=G[m?mg:l];if(m)o.castShadow=s||m===1;}}}
  links(){const M=TK.W.meta,A=this.l.instanceMatrix.array,nw=M.rw.length;let k=0;
    for(let s=0;s<2;s++){const dy=z=>{const i=M.rw.reduce((b,q,j)=>Math.abs(q-z)<Math.abs(M.rw[b]-z)?j:b,0);return this.dy[s*nw+i];},P=tkPath(M,dy),n=P.length,S=[0];for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];S.push(S[i]+Math.hypot(b[0]-a[0],b[1]-a[1]));}const L=S[n],st=L/this.N;let j=0,u=((-this.trk[s]%st)+st)%st;const at=d=>{d=((d%L)+L)%L;while(S[j]>d)j=j?j-1:0;while(S[j+1]<d)j++;const a=P[j%n],b=P[(j+1)%n],t=(d-S[j])/Math.max(1e-6,S[j+1]-S[j]);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];};
      const x=s?-1.47:1.47;for(let i=0;i<this.N;i++){const d=u+i*st,a=at(d-st*.5),b=at(d+st*.5),dz=b[0]-a[0],dy2=b[1]-a[1],q=Math.hypot(dz,dy2)||1,c=dz/q,e=dy2/q,o=16*k++; // 進む向き＝+z、板の外側＝-y（下側の面で下を向く）
        A[o]=1;A[o+1]=0;A[o+2]=0;A[o+3]=0;A[o+4]=0;A[o+5]=c;A[o+6]=-e;A[o+7]=0;A[o+8]=0;A[o+9]=e;A[o+10]=c;A[o+11]=0;A[o+12]=x;A[o+13]=(a[1]+b[1])/2;A[o+14]=(a[0]+b[0])/2;A[o+15]=1;}}
    this.l.instanceMatrix.needsUpdate=true;}
  wheel(im,i,x,y,z,a){const A=im.instanceMatrix.array,o=i*16,c=Math.cos(a),s=Math.sin(a);A[o]=1;A[o+1]=A[o+2]=A[o+3]=0;A[o+4]=0;A[o+5]=c;A[o+6]=s;A[o+7]=0;A[o+8]=0;A[o+9]=-s;A[o+10]=c;A[o+11]=0;A[o+12]=x;A[o+13]=y;A[o+14]=z;A[o+15]=1;im.instanceMatrix.needsUpdate=true;}
  floor(x,z){let f=floorAt(x,z);for(const c of TK.cr){const dx=x-c.x,dz=z-c.z,u=dx*c.c-dz*c.s,w=dx*c.s+dz*c.c;if(Math.abs(u)<c.w&&Math.abs(w)<c.l)f=Math.max(f,c.y+c.h);}return f;}
  update(dt){const v=this.v,M=TK.W.meta,me=VEH.cur===v,on=me||coAboard(v),hx=Math.sin(v.yaw),hz=Math.cos(v.yaw),lx=hz,lz=-hx,k=Math.min(1,dt*9);
    // 地面の傾き（4 か所の高さ）と、乗り越えた物の段差
    const F=(a,b)=>this.floor(v.pos.x+hx*a+lx*b,v.pos.z+hz*a+lz*b);if(Math.abs(v.spd)>.05||on||this.first!==false){this.first=false;const fl=F(2.2,1.47),fr=F(2.2,-1.47),bl=F(-2.2,1.47),br=F(-2.2,-1.47),lo=Math.min(fl,fr,bl,br),cl=q=>Math.min(q,v.pos.y+1.1);this.gh=((cl(fl)+cl(fr)+cl(bl)+cl(br))/4);this.gp=Math.atan2((cl(fl)+cl(fr)-cl(bl)-cl(br))/2,4.4);this.gr=Math.atan2((cl(fl)+cl(bl)-cl(fr)-cl(br))/2,2.94);}
    this.tp+=(this.gp-this.tp)*Math.min(1,dt*6);this.tr+=(this.gr-this.tr)*Math.min(1,dt*6);
    // 車体のばね：加減速で前後に、旋回で左右に傾き、ゆっくり戻る
    const ac=dt>0?clamp((v.spd-this.sp0)/dt,-14,14):0;this.sp0=v.spd;const wy=v.wy||0,W2=52,D=5.6;this.pv+=(-W2*(this.p-ac*.0072)-D*this.pv)*dt;this.rv+=(-W2*(this.ro-wy*v.spd*.0052)-D*this.rv)*dt;const bump=Math.abs(v.spd)>.4?(Math.sin(this.trk[0]*5.1)*.5+Math.sin(this.trk[1]*3.3+1))*Math.min(1,Math.abs(v.spd)/9)*.9:0;this.hv+=(-70*this.h-7*this.hv+bump)*dt;this.p=clamp(this.p+this.pv*dt,-.11,.11);this.ro=clamp(this.ro+this.rv*dt,-.08,.08);this.h=clamp(this.h+this.hv*dt,-.1,.1);
    const idle=on?Math.sin(time*47)*.0012+Math.sin(time*31)*.0009:0;this.rec=Math.max(0,this.rec-dt*(this.rec>.8?7:1.5));
    const R=this.root;R.position.set(v.pos.x,v.pos.y,v.pos.z);R.rotation.set(-this.tp,v.yaw,this.tr,'YXZ');R.updateMatrix();this.body.position.set(0,this.h+idle,0);this.body.rotation.set(-this.p,0,this.ro);this.body.position.y+=0;
    sgHold(this,v,me,-.13,.50);this.tur.rotation.y=v.turYaw-v.yaw;this.gun.rotation.x=-v.pitch;const e=this.rec;this.brl.position.z=-1.20-.46*(e>.8?(1-e)*5:Math.pow(e/.8,1.6));mgPose(this,dt,me);
    const vis=(()=>{const dx=v.pos.x-camera.position.x,dz=v.pos.z-camera.position.z;return dx*dx+dz*dz<90000;})();R.visible=vis;if(!vis)return;{const d=Math.hypot(v.pos.x-camera.position.x,v.pos.z-camera.position.z);const l=PH.on&&!VR.on?(d<9?1:2):(VR.on&&on)||d<8.5?0:d<27*(VW.lq||1)?1:2;this.detail(l,nzUp(v,me)||PH.on&&me&&FPV&&v.mg?0:l);}
    const dl=(v.spd+wy*1.47*-1)*dt,dr=(v.spd-wy*1.47*-1)*dt;this.trk[0]+=dl;this.trk[1]+=dr;const nw=M.rw.length,mv=Math.abs(dl)+Math.abs(dr)>1e-5;
    if(mv||!this.set){this.set=true;for(let s=0;s<2;s++){const x=s?-1.47:1.47,a=this.trk[s];for(let i=0;i<nw;i++){const z=M.rw[i],f=this.floor(v.pos.x+hx*z+lx*x,v.pos.z+hz*z+lz*x),b=v.pos.y+Math.tan(this.tp)*z+Math.tan(this.tr)*x,t=clamp(f-b,-.10,.13)+(Math.abs(v.spd)>.6?Math.sin(a*2.2+i*2.1)*.012:0),j=s*nw+i;this.dy[j]+=(t-this.dy[j])*Math.min(1,dt*16);this.wheel(this.w,j,x,.42+this.dy[j],z,a/.36);}
        this.wheel(this.s,s,x,M.spr[1],M.spr[2],a/.288);this.wheel(this.i,s,x,M.idl[1],M.idl[2],a/.326);M.rr.forEach((z,i)=>this.wheel(this.r,s*M.rr.length+i,x,1.0,z,-a/.095));}this.links();}
  }}
// ---- 音：エンジン（回転数で変わる低い唸り）、履帯の打つ音、砲塔のモーター
function tkSound(on){if(!AC||!master||asOn(on))return;let S=TK.snd; // 新しい音（part_ashi.js）を読めたら、そちらを使う。ここからは、読めないうちの音
  if(on&&!S){const T=AC.currentTime,g=(v,to)=>{const q=AC.createGain();q.gain.value=v;q.connect(to);return q;},out=g(0,master),lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;lp.Q.value=.7;lp.connect(out);
    // ゴーグルの小さなスピーカーは 170Hz より下がほとんど出ないので、ひずませて倍音を足し、車体の鳴り（190Hz と 430Hz）を持ち上げる
    const bq=(ty,f,q,dB,to)=>{const n=AC.createBiquadFilter();n.type=ty;n.frequency.value=f;n.Q.value=q;if(dB)n.gain.value=dB;n.connect(to);return n;},hp=bq('highpass',46,.7,0,bq('peaking',190,1.1,9,bq('peaking',430,1.4,8,lp))),ws=AC.createWaveShaper(),wc=new Float32Array(513);for(let i=0;i<513;i++){const x=i/256-1;wc[i]=Math.tanh(x*3.4+.35)-.336;}ws.curve=wc;ws.connect(g(.42,hp));
    const O=[1,1.012,.5,2.02].map((m,i)=>{const o=AC.createOscillator();o.type=i===2?'triangle':'sawtooth';o.connect(g([.30,.26,.45,.12][i],ws));o.start();return [o,m];});
    const nb=AC.createBufferSource();nb.buffer=noiseBuf;nb.loop=true;const nf=AC.createBiquadFilter();nf.type='bandpass';nf.frequency.value=95;nf.Q.value=.7;const ng=g(.5,out);nb.connect(nf);nf.connect(ng);nb.start();
    // ディーゼルのたたく音：1 秒に 24 回分をつくり、回転に合わせて回す。過給機の高い音も少し
    const sk=AC.sampleRate,kb=AC.createBuffer(1,sk,sk),kd=kb.getChannelData(0);for(let k=0;k<24;k++){const t0=(k+Math.random()*.10)/24*sk|0,f1=[230,310,260,350][k%4]*(.96+Math.random()*.08),am=[1,.7,.85,.62][k%4]*(.85+Math.random()*.3);for(let i=0;i<sk*.05;i++){const t=i/sk,j=(t0+i)%sk;kd[j]+=am*(Math.exp(-t*85)*Math.sin(6.283*f1*t)*.8+Math.exp(-t*170)*(Math.random()*2-1)*.42+Math.exp(-t*140)*Math.sin(6.283*1150*t)*.16);}}
    const kn=AC.createBufferSource();kn.buffer=kb;kn.loop=true;const kg=g(0,out);kn.connect(kg);kn.start();const tb=AC.createOscillator();tb.type='triangle';tb.frequency.value=1500;const tbg=g(0,out);tb.connect(tbg);tb.start();
    // 履帯：金属が当たる音を 1 秒分つくり、速さに合わせて回す
    const sr=AC.sampleRate,b=AC.createBuffer(1,sr,sr),d=b.getChannelData(0);for(let k=0;k<9;k++){const t0=(k+Math.random()*.12)/9*sr|0,f1=900+Math.random()*900,f2=2300+Math.random()*1500,am=.55+Math.random()*.45;for(let i=0;i<sr*.10&&t0+i<sr;i++){const t=i/sr;d[t0+i]+=am*(Math.exp(-t*75)*Math.sin(6.283*f1*t)*.5+Math.exp(-t*120)*Math.sin(6.283*f2*t)*.35+Math.exp(-t*46)*(Math.random()*2-1)*.45+Math.exp(-t*30)*Math.sin(6.283*88*t)*.8);}}
    const ts=AC.createBufferSource();ts.buffer=b;ts.loop=true;const tf=AC.createBiquadFilter();tf.type='lowpass';tf.frequency.value=2600;const tg=g(0,out);ts.connect(tf);tf.connect(tg);ts.start();
    const mo=AC.createOscillator();mo.type='sawtooth';mo.frequency.value=220;const mf=AC.createBiquadFilter();mf.type='bandpass';mf.frequency.value=700;mf.Q.value=2;const mg=g(0,out);mo.connect(mf);mf.connect(mg);mo.start();S=TK.snd={out,lp,O,nb,ng,nf,ts,tg,mo,mg,kn,kg,tb,tbg,rpm:0};}
  if(S&&!on&&S.out.gain.value>.001)S.out.gain.setTargetAtTime(0,AC.currentTime,.25);}
function tkSnd(v,dt,tr){const S=TK.snd;if(!S)return;if(S.nw){asVeh(v,dt,tr,S,'a');asMate(dt);return;}const T=AC.currentTime,sp=Math.abs(v.spd),wy=Math.abs(v.wy||0),load=clamp(Math.abs(v.thr||0)*.55+sp/(vkD(v).spd||11)*.55+wy*(vkD(v).snd?.05:.35),0,1.15);S.rpm+=(load-S.rpm)*Math.min(1,dt*(load>S.rpm?1.6:1.1));const r=S.rpm,q=vkD(v).snd,f=q?q[0]+r*q[1]:26+r*38;for(const [o,m] of S.O)o.frequency.setTargetAtTime(f*m,T,.05);S.lp.frequency.setTargetAtTime(430+r*620,T,.08);S.kn.playbackRate.setTargetAtTime(.92+r*1.35,T,.05);S.kg.gain.setTargetAtTime(.30+r*.16,T,.08);S.tb.frequency.setTargetAtTime(1500+r*2300,T,.25);S.tbg.gain.setTargetAtTime(.004+r*r*.02,T,.2);S.nf.frequency.setTargetAtTime(70+r*90,T,.08);S.ng.gain.setTargetAtTime(.35+r*.6+(q?Math.min(.8,sp*.045):0),T,.08);S.out.gain.setTargetAtTime(.34+r*.19,T,.12);
  const tk=sp+wy*1.3;S.ts.playbackRate.setTargetAtTime(clamp(.25+tk*.17,.25,2.2),T,.08);S.tg.gain.setTargetAtTime(q?0:clamp(tk*.055,0,.42),T,.08);S.mo.frequency.setTargetAtTime(150+tr*140,T,.05);S.mg.gain.setTargetAtTime(clamp(tr*.12,0,.11),T,.05);}
// ---- 砲の低い衝撃音
function tkBoom(){if(!AC||!master)return;const T=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(92,T);o.frequency.exponentialRampToValueAtTime(24,T+.55);g.gain.setValueAtTime(1.15,T);g.gain.exponentialRampToValueAtTime(.001,T+.95);o.connect(g);g.connect(master);o.start(T);o.stop(T+1);playS('boom0',{gain:1.1,rate:.78});playS('boom1',{gain:.8,rate:.9,delay:.02});nz({f:420,f2:60,vol:.5,dur:.9});}
function tkClank(d){if(!AC)return;playS('swRL',{gain:.8,rate:.62,delay:d||0});nz({f:1500,f2:500,vol:.08,dur:.09});}
// ---- つぶした車：車体を押しつぶし、その上を乗り越える
function tkCrush(v,dt){const hx=Math.sin(v.yaw),hz=Math.cos(v.yaw),D=vkD(v);if(Math.abs(v.spd)<1.2||v.kind!=='tank'&&!D.crush)return;const dir=Math.sign(v.spd);
  for(const p of props){if(p.sq||!p.body||(p.kind!=='car'&&p.kind!=='vend'))continue;const q=p.body.position,dx=q.x-v.pos.x,dz=q.z-v.pos.z,al=dx*hx+dz*hz,la=dx*hz-dz*hx;if(al*dir<-1||al*dir>D.hl+.7+p.he.z*.5||Math.abs(la)>D.hw+.08+p.he.x*.6)continue;
    p.sq=1;p.hy0=p.he.y;v.spd*=.55;const T=VTanks.get(v);if(T){T.pv-=.5*dir;T.hv+=.5;}vrBuzz('gun',.9,220);vrBuzz('sup',.9,220);playS('boom1',{gain:.55,rate:1.5});playS('swRL',{gain:.9,rate:.45});nz({f:2600,f2:300,vol:.35,dur:.45});
    for(let i=0;i<14;i++)sparks.emit(q.x+rand(-1,1),q.y+rand(-.2,.6),q.z+rand(-1,1),rand(-4,4),rand(1,6),rand(-4,4),rand(.2,.5),1,.75,.3);for(let i=0;i<8;i++)smoke.emit(q.x+rand(-1,1),q.y,q.z+rand(-1,1),rand(-1,1),rand(.4,1.4),rand(-1,1),rand(.7,1.3),.5,.46,.4);}
  }
function tkSquash(dt){for(const p of props){if(!p.sq||p.sq>=2)continue;p.sq=Math.min(2,p.sq+dt*4.5);const t=p.sq-1,k=1-(p.kind==='car'?.60:.74)*(1-(1-t)*(1-t)),b=p.body;p.mesh.scale.y=k;const h=p.hy0*k;p.he.y=h;const s=b.shapes[0];s.halfExtents.y=h;s.updateConvexPolyhedronRepresentation();s.updateBoundingSphereRadius();b.updateBoundingRadius();b.updateMassProperties();
    if(p.sq>=2){b.type=CANNON.Body.STATIC;b.mass=0;b.updateMassProperties();b.velocity.set(0,0,0);b.angularVelocity.set(0,0,0);const q=b.quaternion,yaw=Math.atan2(2*(q.w*q.y+q.x*q.z),1-2*(q.y*q.y+q.z*q.z));b.quaternion.setFromAxisAngle(new CANNON.Vec3(0,1,0),yaw);const y=groundY(b.position.x,b.position.z);b.position.y=y+h;b.aabbNeedsUpdate=true;TK.cr.push({x:b.position.x,z:b.position.z,c:Math.cos(yaw),s:Math.sin(yaw),w:p.he.x*.9,l:p.he.z*.9,y,h:h*1.25});}}}
const VTanks=new Map();
VTank.prototype.burn=function(){const v=this.v;v.spd=v.wy=0;v.pitch=-.11;this.root.traverse(o=>{if(o.isMesh&&o.material.userData.tk)o.material=tkBurnt(o.material);});this.tur.position.set(.10,.045,-.12);this.tur.rotation.z=.055;for(const m of this.G){m.P.rotation.x=-.42;m.Y.rotation.y+=.5;}};
function tkFrame(dt){for(const v of VEH.list){if(!VTanks.has(v)){if(!vkReady(v))continue;const T=v.kind==='tank'?new VTank(v):new VCar(v);VTanks.set(v,T);for(const o of v.g.root.children)o.visible=false;v.g.root.visible=false;}if(NET.on)mgPair(VTanks.get(v));}
  for(const [v,T] of VTanks){if(!VEH.list.includes(v)){scene.remove(T.root);VTanks.delete(v);continue;}if(v.dead&&!T.bn){v.g.root.visible=false;T.burn();T.bn=time||1;}
    T.update(dt);if(v.dead&&time-T.bn<40&&(T.bs=(T.bs||0)-dt)<=0){T.bs=.16;smoke.emit(v.pos.x+rand(-.5,.5),v.pos.y+(v.kind==='scout'?1.3:2.3),v.pos.z+rand(-.5,.5),rand(-.3,.3),rand(1.2,2.2),rand(-.3,.3),rand(1.2,2.2),.10,.09,.085);}} // 壊れたら、焼けた残がいになって煙を上げる
  vkFrame(dt);vkNear();tkSquash(dt);const v=VEH.cur||coMaV();tkSound(!!v&&!v.dead&&G.state==='playing');if(v&&TK.snd){const D=vkD(v),ry=v.turYaw-v.yaw,tr=Math.abs(wrapPi(ry-(TK.ty||0)))/Math.max(dt,1e-3);TK.ty=ry;tkSnd(v,dt,D.tur||v.kind==='tank'?tr:0);if(!VEH.cur&&TK.snd.out){const d=Math.hypot(v.pos.x-P.pos.x,v.pos.z-P.pos.z);TK.snd.out.gain.setTargetAtTime(.5*clamp(1-d/90,0,1)**2,AC.currentTime,.1);}
    if(VEH.cur&&(TK.bz=(TK.bz||0)-dt)<=0){TK.bz=.1;const a=(.05+TK.snd.rpm*.10+clamp(Math.abs(v.spd)*.012,0,.14))*(v.kind==='tank'?1:.7);vrBuzz('gun',a,110);vrBuzz('sup',a,110);}
    if((TK.ex=(TK.ex||0)-dt)<=0){TK.ex=.09;const hx=Math.sin(v.yaw),hz=Math.cos(v.yaw),r=TK.snd.rpm,sp=Math.abs(v.spd),E=D.exh,at=(x,y,z,f)=>f(v.pos.x+hz*x+hx*z,v.pos.y+y,v.pos.z-hx*x+hz*z);
      if(r>.12&&(!E||Math.random()<.6))at(E?E[0]:Math.random()<.5?.78:-.78,E?E[1]:1.2,E?E[2]:-3.7,(x,y,z)=>vtExh(x,y,z,-hx*(1.5+r*3)*(E?.4:1)+rand(-.3,.3),rand(.5,1.1)*(E?1.5:1),-hz*(1.5+r*3)*(E?.4:1)+rand(-.3,.3),r));
      const w=E?D.wh.x:1.47,bz=E?D.wh.z[D.wh.z.length-1]-.3:-3.1;if(sp>2)for(const q of [w,-w])if(Math.random()<sp*(E?.06:.08))at(q,0,bz*Math.sign(v.spd),(x,y,z)=>vtDust(x,y,z,-hx*v.spd*.12,-hz*v.spd*.12,E?.75:1));}}}
function tkOff(){if(VKM)for(const o of VKM){o.count=0;o.visible=false;}for(const [v,T] of VTanks){scene.remove(T.root);if(v.kind!=='tank')continue;v.g.root.visible=true;for(const o of v.g.root.children)o.visible=true;}VTanks.clear();TK.cr.length=0;tkSound(false);}
// ---- 運転：左右の履帯を別々に動かす。重いので、動き出しも止まるのもゆっくり
function tkDrive(v,dt){if(v.kind!=='tank'){vkDrive(v,dt);return;}const [st,th]=coStick(),mx=th>=0?11.5:5.5,tg=th*mx*(1-Math.abs(st)*.28);v.thr=th;const up=Math.abs(tg)>Math.abs(v.spd)&&tg*v.spd>=-.1,a=up?2.9*(1-Math.abs(v.spd)/mx*.55):Math.abs(th)<.08?3.2:6.0;const d=tg-v.spd;v.spd+=clamp(d,-a*dt,a*dt);
  const wt=-st*(.62+.18*(1-Math.min(1,Math.abs(v.spd)/8)))*(v.spd<-.6?-1:1);v.wy=(v.wy||0)+clamp(wt-(v.wy||0),-1.5*dt,1.5*dt);v.yaw+=v.wy*dt;
  const hx=Math.sin(v.yaw),hz=Math.cos(v.yaw);v.pos.x+=hx*v.spd*dt;v.pos.z+=hz*v.spd*dt;const s0=v.spd,c=collide(v.pos,2.3,2.2);
  if(c.hit){if(Math.abs(v.spd)>3.5&&!v.hitT){v.hitT=.6;const T=VTanks.get(v);if(T)T.pv-=v.spd*.10;vrBuzz('gun',1,160);vrBuzz('sup',1,160);playS('boom1',{gain:.5,rate:1.2});nz({f:500,f2:80,vol:.35,dur:.35});{const q=60+Math.abs(v.spd)*26;if(NET.guest)guestEv('tkb',buildings.indexOf(c.hit),Math.round(q));else damageBuilding(c.hit,q);}}v.spd*=Math.max(0,1-dt*7);}v.hitT=Math.max(0,(v.hitT||0)-dt);vkPark(v);
  bkNear(v.pos.x+hx*Math.sign(v.spd)*1.6,v.pos.z+hz*Math.sign(v.spd)*1.6,2.5,(it,dx,dz)=>{if(Math.abs(v.spd)<.5)return;const q=Math.hypot(dx,dz)||1;breakBk(it,hx*v.spd*.5+dx/q*1.6,1.6,hz*v.spd*.5+dz/q*1.6);v.spd*=it.d.mass>3?.86:.95;const T=VTanks.get(v);if(T)T.pv-=.10*Math.sign(v.spd)*Math.min(3,it.d.mass)*.5;vrBuzz('sup',.5,70);vrBuzz('gun',.5,70);});
  tkCrush(v,dt);let fl=c.floor;pushFromProps(v.pos,2.2,34);const T=VTanks.get(v);if(T&&T.gh!==undefined)fl=Math.max(fl,T.gh);v.pos.y+=(fl-v.pos.y)*Math.min(1,dt*(fl>v.pos.y?5:7));clampB(v.pos,3);
  if(Math.abs(v.spd)>2.5)for(const e of enemies){if(e.dead||e.def.fly)continue;const dx=e.pos.x-v.pos.x,dz=e.pos.z-v.pos.z,q=Math.hypot(dx,dz);if(q<e.r+2.4&&(dx*hx+dz*hz)*v.spd>-1){hurtEnemy(e,Math.abs(v.spd)*46*dt*10,tmpC.set(dx/(q||1),0,dz/(q||1)),Math.abs(v.spd)*.5);if(!e.rh||time-e.rh>.35){e.rh=time;v.spd*=.93;vrBuzz('sup',.8,90);vrBuzz('gun',.8,90);}}}
  // 砲塔と砲：重いので、狙いに遅れてついてくる
  if(v.mg){v.tv=0;v.turYaw+=v.wy*dt;v.pitch-=clamp(v.pitch,-.3*dt,.3*dt);} // 機銃に着いている間、砲塔は車体といっしょに動く
  else{const tm=VR.on?1.15:1.7,q=sgWant(T,T.gun,SGD.tank),dy=wrapPi(q.y-v.turYaw);v.tv=(v.tv||0)+clamp(clamp(dy*5.5,-tm,tm)-(v.tv||0),-3.2*dt*tm,3.2*dt*tm);v.turYaw+=v.tv*dt;v.pitch+=clamp((clamp(q.p,-.13,.50)-v.pitch)*Math.min(1,dt*14),-.75*dt,.75*dt);}
  v.rl-=dt;if(v.rl<.42&&!v.ck&&v.ammo>0){v.ck=true;tkClank();vrBuzz('gun',.5,50);}placeVeh(v);
  P.pos.copy(v.pos);P.vel.set(hx*v.spd,0,hz*v.spd);P.onGround=true;}
function tkMuzzle(o,d){const T=VEH.cur&&VTanks.get(VEH.cur);if(!T||!T.mz)return false;T.root.updateMatrixWorld(true);o.copy(T.mz).applyMatrix4(T.gun.matrixWorld);d.set(0,0,1).transformDirection(T.gun.matrixWorld);return true;}
function tkFired(v,m,dir){const T=VTanks.get(v);v.ck=false;if(T){T.rec=1;const f=wrapPi(v.turYaw-v.yaw);T.pv+=1.05*Math.cos(f);T.rv+=.9*Math.sin(f);T.hv+=.35;}tkBoom();vrBuzz('gun',1,260);vrBuzz('sup',1,260);v.spd-=Math.cos(v.turYaw-v.yaw)*.9;
  tankSmoke(m,dir);flashLight.position.copy(m);flashLight.intensity=Math.max(flashLight.intensity,VR.on?3:4.5);}
// ---- 砲塔の上の重機関銃。ハッチのまわりの輪で 360 度回せる。B で主砲と切り替え、その間も運転は続けられる
const MGR=4.4,MGW={name:'車載重機関銃',kind:'gun',model:'hmg',snd:'hmg',dmg:45,rof:9,mag:200,reload:MGR,spread:.0055,range:170,vel:640,pierce:2,glow:0xffa63a};
// 銃座：0＝中央のハッチ（Quest の人。一人で遊ぶときはスマホも）、1＝右後ろのハッチ（二人プレイの、スマホの人）。x,z＝ハッチの場所、k＝大きさ、s＝使わないときの向き
const MGS=[{x:0,y:2.22,z:0,k:1,s:-1.2},{x:-.80,y:2.22,z:-.86,k:.75,s:-1.95,c:.749,cw:.36}],mgMe=()=>VR.on||!NET.on?0:1;
const _mA=new V3(),_mB=new V3(),_mQ=new THREE.Quaternion(),_mM=new M4();
function mgMake(T,mk,i){const S=(T.mgs||MGS)[i],M=TK.M,p=M.meta.part.piv,Y=new THREE.Group(),Q=new THREE.Group();Y.position.set(S.x,S.y,S.z);Y.scale.setScalar(S.k);(T.mgp||T.tur).add(Y);Q.position.set(p[0],p[1],p[2]);Y.add(Q);const car=mk(M.g[0],M.mat,Y),L=[1,2,3,4].map(k=>{const o=mk(M.g[k],M.mat,Q);o.position.set(-p[0],-p[1],-p[2]);return o;});
  return T.G[i]={S,Y,P:Q,B:L[1],L:L[2],H:L[3],M:[car,...L],y:S.s,p:.10,jy:0,jp:0,rc:0,bf:0};}
function mgBuild(T,tur,mk){T.G=[];T.mk=mk;mgMake(T,mk,0);}
function mgPair(T){if(T.G[1]||T.v.dead||!(T.mgs||MGS)[1])return;const g=mgMake(T,T.mk,1);T.mark(g.Y);T.L=null;T.lod=-1;} // 二人プレイ：2 丁目を付ける
let MGF=false; // 機銃を撃っている間だけ true（弾の出る場所と向きを、銃口に合わせる）
function mgOf(){const v=VEH.cur;return v&&v.mg?VTanks.get(v)||null:null;}
// 銃口の場所と、銃身が実際に向いている向き
function mgAt(m,o,d){const M=TK.M.meta,p=M.part.piv;if(o)o.set(M.mz[0]-p[0],M.mz[1]-p[1],M.mz[2]-p[2]+.02).applyMatrix4(m.P.matrixWorld);if(d)d.set(0,0,1).transformDirection(m.P.matrixWorld);}
function mgMuzzle(o,d){const T=mgOf();if(!T)return false;mgAt(T.my,o,d);return true;}
function mgPose(T,dt,on){if(!T.v.dead)for(let i=0;i<T.G.length;i++)mgPose1(T,T.G[i],i,dt,on&&T.v.mg&&i===T.mgi());}
function mgPose1(T,m,i,dt,own){const v=T.v,S=m.S,p=TK.M.meta.part.piv,mt=own?null:coGun(v,i);m.use=own||!!mt;let wy=m.y,wp=m.p,sp=5.5,k=17;
  if(own&&G.state==='playing'&&(!VR.on||VR.R.visible)){const pr=T.mgp||T.tur;pr.updateWorldMatrix(true,false);_mM.copy(pr.matrixWorld).invert();if(m.w){_mB.copy(m.w).transformDirection(_mM);m.y=Math.atan2(_mB.x,_mB.z);m.p=Math.asin(clamp(_mB.y,-1,1));} // 台が揺れても、銃の向きは空中で保つ
    sgPoint(_mA,VR.on?SGD.vrMg:SGD.mg);_mA.applyMatrix4(_mM);_mA.x-=S.x;_mA.z-=S.z;const r=Math.hypot(_mA.x,_mA.z);wy=Math.atan2(_mA.x,_mA.z);wp=Math.atan2(_mA.y-S.y-p[1]*S.k,Math.max(1,r-p[2]*S.k));const w0=wy;if(S.cw)wy=mgClear(wy,S);if(!VR.on){sp+=3.5*CO.zk;k+=28*CO.zk;m.ly=Math.abs(wrapPi(wy-m.y))<.03?wrapPi(w0-wy):0;m.lp=wp>.87&&m.p>.85?1:wp<-.52&&m.p<-.5?-1:0;}} // のぞいている間は、視線に遅れずについて来る
  else if(mt){wy=mt.y;wp=mt.p;sp=9;k=22;}
  else if(!own){wy=S.s;wp=.10;sp=1.8;k=5;} // 使わないときは、じゃまにならない向きへよけておく
  const e=1-Math.exp(-dt*k);m.y=wrapPi(m.y+clamp(wrapPi(wy-m.y)*e,-sp*dt,sp*dt));m.p+=clamp((clamp(wp,-.52,.87)-m.p)*e,-sp*dt,sp*dt);
  if(own){const c=Math.cos(m.p);(m.w||(m.w=new V3())).set(Math.sin(m.y)*c,Math.sin(m.p),Math.cos(m.y)*c).transformDirection((T.mgp||T.tur).matrixWorld);}else m.w=null;
  m.rc*=Math.exp(-dt*24);const q=Math.exp(-dt*20);m.jy*=q;m.jp*=q;m.bf=Math.max(0,m.bf-dt*11);m.Y.rotation.y=m.y+m.jy;m.P.rotation.x=-(m.p+m.jp);m.B.position.z=-p[2]-.026*m.rc;m.L.position.x=-p[0]+.0245*m.bf;
  const R=own?v.mgR||0:mt?mt.r:0,A=own?v.mgA===undefined||v.mgA>0||R>0:!mt||mt.a>0||R>0,h=R>0&&R<1.25?Math.max(0,Math.sin((1.25-R)/1.25*2*Math.PI*1.999-Math.PI/2)*.5+.5):0;m.H.position.z=-p[2]-.125*h;m.L.visible=!(R>1.7&&R<MGR-.35)&&A;if(m.hot)mgWisp(m,dt);}
// 銃身が、ほかの人の体や砲塔に当たる向き（c を中心に ±cw）では、その手前で止める
function mgClear(y,S){const d=wrapPi(y-S.c);return Math.abs(d)<S.cw?S.c+(d<0?-S.cw:S.cw):y;}
// 主砲と機銃を替える。二人で乗っているときは、相方と席を替わる
function tkSeat(){const v=VEH.cur,T=v&&VTanks.get(v);if(!T||G.state!=='playing')return;if(NET.on&&coMate()){coSwap();return;}v.mg=!v.mg;mgSet(v);toast(v.mg?(VR.on?'機銃に移った（運転はそのまま）':'機銃に移った'):`${vkD(v).gun}に戻った`);coHud();}
function mgSet(v){if(v.mgA===undefined)v.mgA=MGW.mag;v.tv=0;CO.lt=0;tkClank();if(VR.on){VR.wait=true;VRam.key=null;vrHands();VR.helpT=Math.max(VR.helpT,6);}}
function mgReload(){const v=VEH.cur;if(!v||!v.mg||v.mgR>0||v.mgA>=MGW.mag)return;v.mgR=MGR;v.mgS=0;}
function mgTick(dt){const v=VEH.cur,T=VTanks.get(v);if(!T)return;v.mgC=(v.mgC||0)-dt;if(v.mgA===undefined)v.mgA=MGW.mag;
  if(v.mgR>0){v.mgR-=dt;const e=MGR-v.mgR,S=[[.02,()=>{tkClank();}],[.45,()=>{nz({f:900,f2:300,vol:.12,dur:.12});}],[1.9,()=>{playS('swRL',{gain:.75,rate:.7});}],[2.8,()=>{tkClank();}],[3.35,()=>{playS('swAR',{gain:.9,rate:.72});}],[3.95,()=>{playS('swAR',{gain:.9,rate:.66});}]];
    while((v.mgS|0)<S.length&&e>=S[v.mgS|0][0]){S[v.mgS|0][1]();v.mgS=(v.mgS|0)+1;vrBuzz('gun',.35,40);}if(v.mgR<=0){v.mgR=0;v.mgA=MGW.mag;}return;}
  if(v.mgA<=0){mgReload();return;}if(!input.fire||v.mgC>0)return;v.mgC=Math.max(v.mgC,-.03)+1/MGW.rof;
  // いまの車体の場所から撃つ（1 コマ前の場所だと、走っているとき炎が遅れて見える）
  T.root.position.copy(v.pos);T.root.updateMatrixWorld(true);MGW.dmg=45*(1+.05*Math.max(0,...W.st.map(w=>w.lv||0)));const c=W.cur,a=W.ammo[c];W.ammo[c]=99;MGF=true;shoot(MGW);MGF=false;W.ammo[c]=a;VR.fireN=FPR.shotN=NET.fireN;v.mgA--;mgKick(T,T.my);vrBuzz('gun',.6,45);vrBuzz('sup',.6,45);}
function mgKick(T,m){m.rc=1;m.bf=1;m.jy+=rand(-.0045,.0045);m.jp+=rand(.001,.0065);T.pv-=.012*Math.cos(m.y+T.mgW()-T.v.yaw);if(VR.on)mgCase(T,m);mgSmoke(m);}
// 薬きょう：右の口から飛び出し、屋根で一度はねて落ちる
function mgCase(T,m){if(!VS.m)vsInit();const M=TK.M.meta,p=M.part.piv,o={p:new V3(M.ej[0]-p[0],M.ej[1]-p[1],M.ej[2]-p[2]).applyMatrix4(m.P.matrixWorld),v:_mA.set(-rand(1.5,2.4),rand(.5,1.3),rand(-.5,.4)).transformDirection(m.Y.matrixWorld).multiplyScalar(rand(1.9,2.6)).clone().add(P.vel),q:m.P.getWorldQuaternion(new THREE.Quaternion()).multiply(_vsq2.setFromAxisAngle(_vsw.set(1,0,0),Math.PI/2)),a:new V3(rand(-1,1),rand(-1,1),rand(-1,1)).normalize(),w:rand(12,24),t:4.6,b:0,s:1.75*m.S.k,f:null,rf:T.v};if(VS.L.length>=30)VS.L.shift();VS.L.push(o);}
function mgSound(){if(!playS('ar'+(RND$()*4|0),{rate:rand(.60,.64),gain:1.35}))sfx.shot();playS('boom0',{rate:2.05,gain:.30,lp:3600});nz({f:2900,f2:1100,vol:.07,dur:.045});}
// 縦の丸い握り（中心 x,y,z）が、握りこぶしの中を通るように手を置く。c＝手の中での握りの中心
function mgGrip(g,sd,x,y,z){const t=-.24,c=[.0205,-.011,.057],a=Math.cos(t),b=Math.sin(t);g.rotation.set(t,0,0);g.position.set(x-sd*c[0],y-(c[1]*a-c[2]*b),z-(c[1]*b+c[2]*a));}
// 両手で、後ろの握りを持つ
function mgArms(dt){const T=mgOf(),R=FPR.R,L=FPR.L;if(!T||!FPR.arm||P.downT>0||VR.lobby)return;const M=TK.M.meta,p=M.part.piv,mv=Math.min(1,dt*18);T.root.updateMatrixWorld(true);_mM.copy(VR.rig.matrixWorld).invert().multiply(T.mgP.matrixWorld);_mQ.setFromRotationMatrix(_mM);
  for(const h of [R,L]){const g=h.g;g.visible=true;h.pose('spade','press',input.fire&&T.v.mgR<=0?1:0,mv);mgGrip(g,h.side,-h.side*M.gr[0]-p[0],M.gr[1]-p[1],M.gr[2]-p[2]);g.position.applyMatrix4(_mM);g.quaternion.premultiply(_mQ);}
  _mA.set(0,0,1).transformDirection(_mM);fpShoulders(dt,R,L,Math.atan2(_mA.x,_mA.z));}
