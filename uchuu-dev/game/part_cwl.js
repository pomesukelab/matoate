// ================= 地下の生き物と、動く物（新しい地底 part_cw.js だけ）=================
// コウモリ（天井にとまっていて、近づくか銃声がすると、道にそっていっせいに飛び出す。大きな穴の上では、いつも回っている）、
// 水の中の光る魚、天井の石の先から落ちるしずくと波紋、溶岩のそばの湯気、爆発で天井から落ちる砂と小石。
// 描画は、それぞれ 1 回ずつ。当たり判定はなく、セーブにも入れず、二人プレイでも自分の画面だけの物
var CWL={N:MOB?46:84,F:[],m:null,A:null,T:0,loud:-99,Q:[],sc:0,ft:0,U:{T:{value:0},ft:{value:0},s:{value:new V3()},g:{value:new V3()},px:{value:.002}}};
// コウモリの居場所：[道の番号, 始まりからの長さ, 左右（右が正）, 数, 回るなら 1, 回る高さ, 回る半径]
const CWLB={c13:[[0,165,0,22],[1,100,0,20],[3,110,0,22],[0,345,4,24],[0,838,0,18,1,17,8]],c14:[[0,34,0,24,1,24,14],[1,104,4,24],[2,88,0,18]],c15:[[0,228,0,26,1,10,19]]};
// 湯気の出る所：[道の番号, 長さ, 左右, 大きさ]
const CWLS={c15:[[0,82,3.6,1],[0,97,-3.8,1.2],[0,112,3.7,1],[0,127,-3.7,1.3],[0,142,3.6,1],[1,113,9,1.2],[1,122,-10,1.4],[1,131,8,1.2],[1,137,-7,1],[1,214,4.4,1.3],[1,226,4.8,1.5]]};
// 道 l の、始まりから m の所。o は右への長さ。w は、左右のせまい方の壁まで
function cwlAt(l,m,o,r){const D=CW.D,q=D.lan[l],n=q[1]-q[0],f=clamp(m/2,0,n-1.001),i=q[0]+(f|0),t=f-(f|0),a=CAVE.smp[i],b=CAVE.smp[i+1]||a,P=D.path,k=i*10,j=Math.min(k+10,(q[1]-1)*10),M=(x,y)=>x+(y-x)*t;r.tx=M(a.tx,b.tx);r.tz=M(a.tz,b.tz);r.w=M(Math.min(P[k+7],P[k+8]),Math.min(P[j+7],P[j+8]));r.h=M(a.h,b.h);r.x=M(a.x,b.x)-r.tz*o;r.z=M(a.z,b.z)+r.tx*o;r.y=M(a.y,b.y);return r;}
// ---- コウモリの形：胴、耳、左右のまく。aW は [左右, 色の濃さ]
function cwlBatGeo(){const p=[],n=[],w=[],I=[],V=(x,y,z,a,b,c,s,k)=>{p.push(x,y,z);n.push(a,b,c);w.push(s,k);return p.length/3-1;};
  const R=[[.105,.004,.006],[.088,.016,.026],[.060,.020,.034],[.020,.012,.034],[-.035,.002,.030],[-.085,-.004,.014],[-.105,-.004,.003]];R.forEach(([z,y,r],i)=>{for(let k=0;k<6;k++){const t=k/6*6.2832,c=Math.cos(t),s=Math.sin(t);V(c*r,y+s*r,z,c,s,0,0,i<2?.75:1);if(i){const a=(i-1)*6+k,b=(i-1)*6+(k+1)%6;I.push(a,a+6,b,b,a+6,b+6);}}});
  for(const s of [-1,1]){const a=V(s*.010,.036,.074,0,.4,1,0,.8),b=V(s*.034,.028,.070,0,.4,1,0,.8),c=V(s*.036,.082,.066,0,.4,1,0,.6);I.push(a,b,c);
    // まく：手首から、つばさの先・指の先・足もとへ。指の間はへこむ
    const o=V(s*.155,0,.085,0,1,0,s,1.25),L=[[.02,.055],[.02,-.075],[.075,-.070],[.150,-.125],[.200,-.085],[.290,-.115],[.315,-.050],[.415,-.055],[.300,.055]].map(([x,z],i)=>V(s*x,0,z,0,1,0,s,i===0||i===8?1.2:i%2?.8:.95));for(let i=0;i<L.length-1;i++)I.push(o,L[i],L[i+1]);}
  const g=new THREE.InstancedBufferGeometry(),F=(k,a,q)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,q));F('position',p,3);F('normal',n,3);F('aW',w,2);g.setIndex(I);CWL.A={};for(const k of ['iP','iD','iK'])g.setAttribute(k,CWL.A[k]=new THREE.InstancedBufferAttribute(new Float32Array(CWL.N*4),4).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;return g;}
const CWL_FOG='float cwg(float z){return 1.-(1.-smoothstep(r.x,r.y,z))*exp(-r.z*max(z-4.,0.));}';
function cwlMat(k){if(CWM[k])return CWM[k];const U=CWL.U,add={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending},F={f:CWF.f,r:CWF.r};
  if(k===20)return CWM[20]=new THREE.ShaderMaterial({fog:false,side:THREE.DoubleSide,uniforms:{s:U.s,g:U.g,...F},vertexShader:`attribute vec2 aW;attribute vec4 iP,iD,iK;uniform vec3 s,g;varying vec3 vC;varying float vZ;
void main(){vec3 p=position,n=normal;float m=iK.y,h=iD.w,F=iK.x;
 if(aW.x!=0.){float X=abs(p.x),L=min(X,.16),K=max(X-.16,0.),a=m*sin(h)*.95+.10,b=a+m*sin(h-1.1)*.75-.12;p=vec3(aW.x*(cos(a)*L+cos(b)*K),.012+sin(a)*L+sin(b)*K,p.z-K*.4*m*max(0.,sin(h+1.2)));n=vec3(-aW.x*sin(b),cos(b),.1);
  if(F>0.){vec3 q=vec3(aW.x*(.040-.05*X),.040-.17*X,position.z*.9-.10*X);p=mix(p,q,F);n=mix(n,vec3(aW.x,.3,0.),F);}}
 vec3 c=cos(iD.xyz),S=sin(iD.xyz);
 #define TN(v) v=vec3(c.z*v.x-S.z*v.y,S.z*v.x+c.z*v.y,v.z);v=vec3(v.x,c.y*v.y+S.y*v.z,-S.y*v.y+c.y*v.z);v=vec3(c.x*v.x+S.x*v.z,v.y,-S.x*v.x+c.x*v.z);
 TN(p) TN(n)
 vec3 W=iP.xyz+p*iP.w,E=cameraPosition-W;float d=length(E);n=normalize(n);vC=mix(vec3(.030,.021,.017),vec3(.062,.042,.034),fract(iK.z*7.3))*aW.y*(mix(g,s,n.y*.5+.5)*(aW.x!=0.?.8+.5*abs(dot(n,E))/d:1.)+vec3(1.,.93,.82)*(1.6*abs(dot(n,E))/d/(1.+d*d*.012)));
 vec4 mv=viewMatrix*vec4(W,1.);vZ=-mv.z;gl_Position=projectionMatrix*mv;}`,fragmentShader:`uniform vec3 f,r;varying vec3 vC;varying float vZ;${CWL_FOG}void main(){gl_FragColor=vec4(mix(vC,f,cwg(vZ)),1.);}`});
  // 魚：水面のすぐ上に置いた、光る模様。種類 1 は、体に点の並んだ、長く大きい物
  if(k===21)return CWM[21]=new THREE.ShaderMaterial({fog:false,side:THREE.DoubleSide,...add,uniforms:{t:U.ft,...F},vertexShader:`attribute vec4 iA,iB;uniform float t;varying vec2 vQ;varying vec3 vK;varying float vZ;
void main(){float a=iB.x+t*iB.y/max(iA.w,.5),w=a*3.+iB.x*7.,R=iA.w*(1.+.22*sin(w)),L=iB.z,c=cos(a),s=sin(a);vec2 e=vec2(c,s),T=normalize(vec2(-s,c)*(1.+.22*sin(w))+e*.66*cos(w))*sign(iB.y),N=vec2(-T.y,T.x);
 vec2 p=iA.xz+e*R+T*position.x*L+N*position.y*L*(iB.w>.5?.22:.42);vQ=position.xy;vK=vec3(iB.x,iB.w,abs(iB.y));vec4 mv=viewMatrix*vec4(p.x,iA.y+.02,p.y,1.);vZ=-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform float t;uniform vec3 f,r;varying vec2 vQ;varying vec3 vK;varying float vZ;${CWL_FOG}
void main(){float x=vQ.x,g,b;vec3 C;if(vK.y>.5){float y=vQ.y-.55*sin(x*5.2-t*2.1+vK.x)*(.65-.35*x);g=smoothstep(.20*(1.-x*x),0.,abs(y))*.16;vec2 q=vec2((fract(x*7.)-.5)/7.*4.5,y);b=exp(-dot(q,q)*90.)*(1.-x*x);C=mix(vec3(.10,.55,.95),vec3(.35,1.,.75),x*.5+.5)*(g+b*1.3);}
 else{float y=vQ.y-.50*sin(x*2.6-t*7.*vK.z+vK.x)*(.5-.5*x),w=x>-.62?.50*sqrt(max(0.,1.-(x-.18)*(x-.18)*1.55)):.10+(-.62-x)*1.1;g=smoothstep(w,w*.15,abs(y))*step(-.98,x);b=exp(-(x*x*1.6+vQ.y*vQ.y*4.)*2.);C=mix(vec3(.10,.80,.85),vec3(.30,1.,.62),fract(vK.x*3.7))*(g*(.34+.66*smoothstep(-.6,.5,x))+b*.20);}
 float e=max(abs(vQ.x),abs(vQ.y));gl_FragColor=vec4(C*(.55+.30*sin(t*.9+vK.x*9.))*smoothstep(1.,.8,e)*(1.-cwg(vZ))*1.9,1.);}`});
  // しずく：落ちる水のすじと、水面の輪、岩の上のはね
  if(k===22)return CWM[22]=new THREE.ShaderMaterial({fog:false,side:THREE.DoubleSide,...add,uniforms:{T:U.T,px:U.px,s:U.s,g:U.g,...F},vertexShader:`attribute float aP;attribute vec4 iA,iB;uniform float T,px;varying vec2 vQ;varying vec3 vK;
void main(){float h=iA.y-iA.w,tf=sqrt(h/4.9),P=1.8+4.6*fract(iB.x*7.31),t=mod(T+iB.x*47.,P+tf),D=distance(cameraPosition,vec3(iA.x,mix(iA.y,iA.w,.7),iA.z));vQ=position.xy;vK=vec3(0.);vec4 o=vec4(2.,2.,2.,1.);
 if(D<34.&&aP<.5&&t<tf){vec4 c=viewMatrix*vec4(iA.x,iA.y-4.9*t*t,iA.z,1.);vec3 u=viewMatrix[1].xyz,x=normalize(cross(u,c.xyz));float w=max(.007,px*-c.z*.6);c.xyz+=u*position.y*clamp(9.8*t*.022,.02,.34)+x*position.x*w;vK=vec3(min(1.,.012/w)*smoothstep(34.,20.,D)*smoothstep(.0,.12,t),0.,0.);o=projectionMatrix*c;}
 if(D<26.&&aP>.5&&t>tf&&t<tf+.6){float u=(t-tf)/.6;vK=vec3((1.-u)*(1.-u)*smoothstep(26.,14.,D),iB.y>.5?1.:2.,u);
  if(iB.y>.5)o=projectionMatrix*viewMatrix*vec4(iA.x+position.x*(.05+.46*u),iA.w+.02,iA.z+position.y*(.05+.46*u),1.);else{vec4 c=viewMatrix*vec4(iA.x,iA.w+.09,iA.z,1.);c.xy+=position.xy*.15;o=u<.45?projectionMatrix*c:o;}}
 gl_Position=o;}`,fragmentShader:`uniform vec3 s,g;varying vec2 vQ;varying vec3 vK;void main(){float a;if(vK.y<.5)a=(1.-vQ.x*vQ.x)*(.35+.65*(1.-vQ.y)*.5);else if(vK.y<1.5){float R=length(vQ);a=smoothstep(.16,0.,abs(R-.82))+.5*smoothstep(.10,0.,abs(R-.42));}else{float R=length(vQ+vec2(0.,.55)),q=vK.z/.45,n=fract(sin(floor((atan(vQ.x,vQ.y+.55)+3.)*4.)*37.7)*91.3);a=smoothstep(.16,0.,abs(R-.25-(.45+.8*n)*q))*step(-.5,vQ.y)*step(.35,n);}
 gl_FragColor=vec4((s*.75+g*.5+vec3(.10,.115,.125))*(a*vK.x*(vK.y<.5?1.1:.55)),1.);}`});
  // 湯気
  seaTex();return CWM[23]=new THREE.ShaderMaterial({fog:false,transparent:true,depthWrite:false,uniforms:{T:U.T,w:SEAU.w,s:U.s,...F},vertexShader:`attribute vec4 iA,iB;uniform float T;varying vec2 vQ,vR;varying float vT,vZ,vA;
void main(){float t=fract(T*iB.z+iB.y),z=iB.x;vec3 p=iA.xyz+vec3(sin(z*9.+t*3.+T*.25)*.8*t,iB.w*pow(t,.82),cos(z*7.+t*2.4)*.7*t);float q=iA.w*(.45+1.7*t),a=z*6.+T*.12*(z-.5);vec4 c=viewMatrix*vec4(p,1.);vZ=-c.z;c.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*q;vQ=position.xy;vR=vec2(z,fract(z*5.3))+t*.13;vT=t;vA=smoothstep(0.,.14,t)*pow(1.-t,1.3)*smoothstep(1.4,5.,vZ)*.55;gl_Position=vA>.004&&vZ<75.?projectionMatrix*c:vec4(2.,2.,2.,1.);}`,
    fragmentShader:`uniform sampler2D w;uniform vec3 f,r,s;varying vec2 vQ,vR;varying float vT,vZ,vA;${CWL_FOG}void main(){float R=1.-dot(vQ,vQ);if(R<=0.)discard;float n=texture2D(w,vQ*.13+vR).b*.6+texture2D(w,vQ*.31-vR*1.7).b*.4,a=vA*smoothstep(0.,.9,R)*smoothstep(.30,.66,n+R*.12);gl_FragColor=vec4(mix(mix(vec3(.62,.19,.045),s*.30+vec3(.055,.040,.036),smoothstep(0.,.42,vT)),f,cwg(vZ)*.8),a);}`});}
function cwlAdd(g,k,ro){const m=new THREE.Mesh(g,cwlMat(k));m.frustumCulled=false;m.renderOrder=ro;m.userData.vrGlow=true;m.userData.cw=[];worldGroup.add(m);return m;}
function cwlInst(q,n,A){const g=new THREE.InstancedBufferGeometry(),P=[],K=[],I=[];for(let e=0;e<q;e++){P.push(-1,-1,0,1,-1,0,1,1,0,-1,1,0);K.push(e,e,e,e);const o=e*4;I.push(o,o+1,o+2,o,o+2,o+3);}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(q>1)g.setAttribute('aP',new THREE.Float32BufferAttribute(K,1));g.setIndex(I);for(const k in A)g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(A[k]),4));g.instanceCount=n;return g;}
// ---- 魚のいる所：流れのない、まわりじゅうが深い水（1.5m ますで、浅い所からの遠さを出して、遠い所から順に選ぶ）。[広さ, x, 水面の y, z, 深さ]
function cwlPools(D){const m=D.mats.find(q=>q.m===6&&q.nv),w=CW.S.w;if(!m||!w)return [];const F=new Map();for(let i=0,a=0;i<m.nv;i++,a+=4){const k=Math.floor((m.p[a]*D.sc+D.c0[0])/6)*4096+Math.floor((m.p[a+2]*D.sc+D.c0[2])/6),q=F.get(k)||[0,0];q[0]++;q[1]+=Math.hypot(m.k[a]-127,m.k[a+1]-127)/127;F.set(k,q);}
  const n=Math.ceil(w.nx/3),h=Math.ceil(w.nz/3),R=new Float32Array(n*h),Y=new Float32Array(n*h),Z=new Float32Array(n*h),o=[];for(let j=0;j<h;j++)for(let i=0;i<n;i++){const x=w.x0+i*1.5+.75,z=w.z0+j*1.5+.75,y=cwWat(x,z);if(y<-1e8)continue;const d=y-CAVE.y(x,z),f=F.get(Math.floor(x/6)*4096+Math.floor(z/6));if(d<.2||f&&f[1]/f[0]>.42)continue;const q=j*n+i;R[q]=99;Y[q]=y;Z[q]=d;}
  const g=(i,j,a,b,c)=>{const v=a<0||b<0||a>=n||b>=h||Math.abs(Y[b*n+a]-Y[j*n+i])>.05?0:R[b*n+a]; /* となりの段の池は、別の池 */ if(v+c<R[j*n+i])R[j*n+i]=v+c;};for(let j=0;j<h;j++)for(let i=0;i<n;i++)if(R[j*n+i]){g(i,j,i-1,j,1);g(i,j,i-1,j-1,1.41);g(i,j,i,j-1,1);g(i,j,i+1,j-1,1.41);}for(let j=h-1;j>=0;j--)for(let i=n-1;i>=0;i--)if(R[j*n+i]){g(i,j,i+1,j,1);g(i,j,i+1,j+1,1.41);g(i,j,i,j+1,1);g(i,j,i-1,j+1,1.41);}
  while(o.length<(MOB?6:9)){let b=0,k=-1;for(let q=0;q<R.length;q++)if(R[q]>b){b=R[q];k=q;}if(b<1.7)break;const i=k%n,j=k/n|0,r=Math.min(8,(b-.6)*1.5),e=Math.ceil(r*1.6/1.5)+2;o.push([r,w.x0+i*1.5+.75,Y[k],w.z0+j*1.5+.75,Z[k]]);for(let v=-e;v<=e;v++)for(let u=-e;u<=e;u++)if(u*u+v*v<=e*e&&i+u>=0&&i+u<n&&j+v>=0&&j+v<h)R[(j+v)*n+i+u]=0;}
  return o;}
function cwlMake(D){const R=mulberry32(4242),k=CWK[stageIdx],r={};CWL.F=[];CWL.Q=[];CWL.loud=AMB.loud;CWL.sc=0;CWL.T=time;CWL.sd=0;
  for(const [l,m,o,n,c,dy,rr] of CWLB[k]||[]){if(!D.lan[l])continue;const b=cwlAt(l,m,o,{}),f={l,m,x:b.x,y:b.y,z:b.z,c:c?1:0,dy,r:rr,s:0,t:0,d:1,B:[]};
    for(let i=0;i<n;i++){const q={a:R()*6.28,b:R()*6.28,c:R()*6.28,v:7.6+R()*3.6,w:0,s:1.45+R()*.75,k:R(),x:0,y:0,z:0,yaw:R()*6.28,pit:0,rol:0,ph:R()*6.28,h:0,X:0,Y:0,Z:0};
      if(!c){for(let j=0;j<8;j++){const u=(R()-.5)*15,v=(R()-.5)*1.2*b.w,p=cwlAt(l,m+u,v+o*.5,r),t=cwUp(p.x,p.y+3,p.z);if(t<50&&t>2){q.X=p.x;q.Z=p.z;q.Y=p.y+3+t-.06;q.h=1;break;}}if(!q.h)continue;}f.B.push(q);}
    if(f.B.length)CWL.F.push(f);}
  CWL.m=null;CWL.w=3;if(CWL.F.length)CWL.m=cwlAdd(cwlBatGeo(),20,0);
  {const A=[],B=[];for(const [rr,x,y,z,d] of cwlPools(D)){const n=Math.min(MOB?9:13,4+Math.round(rr*1.2)),e=clamp(.35+d*.75,.5,1);for(let i=0;i<n;i++){A.push(x+(R()-.5)*rr*.3,y,z+(R()-.5)*rr*.3,rr*(.28+.42*R()));B.push(R()*6.28,(.35+.55*R())*(R()<.5?-1:1),(.40+.42*R())*e,0);}if(rr>5&&d>.8){A.push(x,y,z,rr*.62);B.push(R()*6.28,.55,3.2+1.2*R(),1);}}if(A.length)cwlAdd(cwlInst(1,A.length/4,{iA:A,iB:B}),21,3);}
  {const A=[],B=[],d=D.drip||[];for(let i=0;i<d.length;i+=4){const y=cwWat(d[i],d[i+2]);A.push(d[i],d[i+1],d[i+2],d[i+3]);B.push(R(),Math.abs(y-d[i+3])<.3?1:0,0,0);}if(A.length)cwlAdd(cwlInst(2,A.length/4,{iA:A,iB:B}),22,5);}
  {const A=[],B=[],n=MOB?5:8;for(const [l,m,o,s] of CWLS[k]||[]){if(!D.lan[l])continue;const p=cwlAt(l,m,o,r),y=CAVE.y(p.x,p.z);for(let i=0;i<n;i++){A.push(p.x,y+.1,p.z,s*(.85+.3*R()));B.push(R(),i/n,.13+.03*R(),4.2*s);}}if(A.length)cwlAdd(cwlInst(1,A.length/4,{iA:A,iB:B}),23,5);}}
function cwlSay(k,x,y,z,g,ref,rate){if(AC&&AMB.b&&AMB.P&&ambGet(k))playAt('m_'+k,new V3(x,y,z),{gain:g,ref,rate:rate*(.94+Math.random()*.12)});}
// ---- 毎コマ
const _cwl={};function cwlFrame(){const T=time,dt=clamp(T-CWL.T,0,.05),U=CWL.U,h=hemi.intensity*1.5;CWL.T=T;U.T.value=T;U.s.value.set(hemi.color.r,hemi.color.g,hemi.color.b).multiplyScalar(h);U.g.value.set(hemi.groundColor.r,hemi.groundColor.g,hemi.groundColor.b).multiplyScalar(h);U.px.value=1/CWPX.value;
  if(!CWL.sd&&AMB.h&&AMB.h.koum&&AMB.P&&AMB.key.startsWith('underground')){CWL.sd=1;ambGet('koum');ambGet('wng');}
  const L=AMB.loud>CWL.loud+.01;CWL.loud=AMB.loud;if(L)CWL.sc=Math.min(1,CWL.sc+.35);CWL.sc=Math.max(0,CWL.sc-dt*.4);U.ft.value+=dt*(1+4*CWL.sc);
  if(CWL.Q.length)for(let i=0;i<CWL.Q.length;i++){const q=CWL.Q[i];if((q[0]-=dt)>0)continue;CWL.Q.splice(i--,1);duAdd(q[1],q[2],q[3],q[5],-1,q[6],q[4],CWLD,.95);}
  if(CWL.m)cwlBats(dt,L);}
function cwlBats(dt,loud){const A=CWL.A,px=P.pos.x,pz=P.pos.z,cx=camera.position.x,cz=camera.position.z;let n=0;
  for(const f of CWL.F){const d=Math.hypot(f.x-px,f.z-pz),far=Math.hypot(f.x-cx,f.z-cz);f.t+=dt;
    if(!f.c){if(!f.s){if(d<15||loud&&d<46){f.s=1;f.t=0;const r=CAVE.near(px,pz),m=r.l===f.l?r.u-CW.D.lan[r.l][2]:f.l?0:r.s;f.d=m>f.m?1:-1;let i=0;for(const b of f.B){b.w=Math.random()*(loud&&d>15?.7:1.5);b.x=b.X;b.y=b.Y;b.z=b.Z;b.u=f.m;b.g=0;b.o=0;}cwlSay('koum',f.x,f.y+5,f.z,.95,15,1);cwlSay('wng',f.x,f.y+5,f.z,.8,15,.86);}}
      else if(f.t>40&&d>75)f.s=0;}
    if(far>(f.c?115:f.s?170:52))continue;
    for(const b of f.B){if(n>=CWL.N)break;let fo=0,am=.9;
      if(f.c){ // 大きな穴の上を回る。銃声で、速く広く
        const e=1+.9*CWL.sc,r=f.r*(.35+.65*b.k)*(1+.25*CWL.sc);b.a+=dt*b.v/r*.62*e*(b.k>.5?1:.94);cwlGo(b,f.x+Math.cos(b.a)*r,f.y+f.dy+(b.k-.5)*9+1.6*Math.sin(b.b+CWL.T*1.1),f.z+Math.sin(b.a)*r*.8,dt);am=.55+.4*Math.sin(b.c+CWL.T*.9);}
      else if(!f.s||f.t<b.w){fo=1;am=0;b.x=b.X;b.y=b.Y-.10*b.s;b.z=b.Z;b.pit=-1.57;b.rol=.10*Math.sin(CWL.T*(1.3+b.k)+b.c)*(b.k>.6?1:.2);b.q=0;}
      else{ // 天井をはなれて、道にそって、頭の上を飛んでいく
        const t=f.t-b.w,D=CW.D.lan[f.l],lim=D[3];b.u+=f.d*b.v*dt*Math.min(1,.25+t);if(b.g||b.u<3||b.u>lim-3||Math.abs(b.u-f.m)>115){b.g+=dt;if(b.g>1.6)continue;}
        const p=cwlAt(f.l,b.u,0,_cwl),w=Math.min(p.w,8),o=w*(.40*Math.sin(b.a+t*1.15)+.18*Math.sin(b.b+t*2.9)),y=p.y+Math.min(p.h*.70,4.3+1.6*Math.sin(b.c+t*1.6)+.35*Math.sin(b.b+t*4.3)+b.g*3),k=Math.min(1,t/1.5),e=k*k*(3-2*k),x=p.x-p.tz*o,z=p.z+p.tx*o;
        cwlGo(b,b.X+(x-b.X)*e,b.Y-1.3*Math.sin(Math.min(1,t/.7)*1.57)*(1-e)+(y-b.Y)*e,b.Z+(z-b.Z)*e,dt);fo=Math.max(0,1-t*4);am=t<.9?1:.62+.38*Math.sin(b.c+t*1.7);}
      b.ph+=dt*(9.5+3*b.k)*6.283*(fo<1?1:0);if(b.ph>6283)b.ph-=6283.185;const s=b.s*(b.g?Math.max(0,1-b.g/1.6):1);
      A.iP.setXYZW(n,b.x,b.y,b.z,s);A.iD.setXYZW(n,b.yaw,b.pit,b.rol,b.ph);A.iK.setXYZW(n,fo,am,b.k,0);n++;}}
  if(!n&&(CWL.w>0||VR.warm>0)){if(CWL.w>0)CWL.w--;for(const k in A)A[k].setXYZW(0,0,-999,0,0);n=1;} // はじめに 1 回、見えない大きさで描いて、計算式を先に作る
  CWL.m.geometry.instanceCount=n;CWL.m.visible=n>0;if(n)for(const k in A)A[k].needsUpdate=true;}
// 進む向きに体を向け、曲がる方へ傾ける
function cwlGo(b,x,y,z,dt){const dx=x-b.x,dy=y-b.y,dz=z-b.z,l=Math.hypot(dx,dz);if(dt>0&&l>1e-4&&l<4){let e=Math.atan2(dx,dz)-b.yaw;e-=Math.round(e/6.2832)*6.2832;const k=b.q?Math.min(1,dt*11):1;b.yaw+=e*k;b.rol+=(clamp(-e*2.4,-1,1)-b.rol)*Math.min(1,dt*7);b.pit+=(clamp(Math.atan2(dy,l),-.9,.9)*.7-b.pit)*Math.min(1,dt*8);b.q=1;}b.x=x;b.y=y;b.z=z;}
// ---- 爆発で、天井から砂と小石が落ちる。近い所ほど早く、少しずつずれて
const CWLD={k:0,d:[.46,.39,.31],c:[.24,.19,.14],a:.62,z:1.15,t:1.9};
function cwlQuake(p,R){if(!CW.D||R<2.5||CWL.Q.length>10)return;const n=Math.min(MOB?3:5,1+Math.round(R*.45));for(let i=0;i<n;i++){const a=i*2.4+Math.random(),d=R*(.25+1.1*Math.random())*(i?1:.4),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(cwW(x,z)<.3)continue;const y=CAVE.y(x,z),t=cwUp(x,Math.max(y+1.5,p.y+.5),z);if(t>32)continue;const Y=Math.max(y+1.5,p.y+.5)+t;CWL.Q.push([.10+t*.012+Math.random()*.45+i*.09,x,Y-.12,z,1.1+Math.min(1.5,R*.12)+Math.random()*.6,(Math.random()-.5)*.3,(Math.random()-.5)*.3]);}}
// ================= 足もとの種類（part_ashi.js の asSurf と asFoot が使う） =================
// [道, はじめ, 終わり（その道の長さ m）, 床の音, 物の上に立ったときの音, 巣の床のねばり（水の音を少し足す）, 左右の幅]。表に無い所は岩。水の中は、水の地図で分かる
var CWGR={c13:[[0,0,44,'fs','fr',0],[0,601,619,'fm','fm',0,2.3],[1,12,170,'fa','fm',0]],c14:[[0,0,60,'fr','fa',0],[0,575,740,'fr','fr',.45],[2,26,196,'fs','fr',0]],
  c15:[[0,0,50,'fr','fr',.4],[0,310,425,'fr','fr',.5],[0,440,545,'fa','fm',0],[0,555,727,'fr','fr',.5],[2,8,264,'fr','fr',.5],[3,0,40,'fr','fr',.35],[3,49,123,'fg','fa',0],[3,134,256,'fr','fr',.4]]},CWGW={w:0};
function cwSurf(x,y,z){CWGW.w=0;const g=CAVE.y(x,z),w=cwWat(x,z);if(w>g+.04&&y<w+.1)return 'fw';const q=CAVE.near(x,z),m=q.u-CW.D.lan[q.l][2];for(const r of CWGR[CWK[stageIdx]]||[]){if(r[0]!==q.l||m<r[1]||m>r[2]||r[6]&&Math.hypot(x-q.px,z-q.pz)>r[6])continue;CWGW.w=r[5];return r[y>g+.3?4:3];}return 'fr';}
