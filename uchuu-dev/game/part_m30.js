// ================= 作戦 30「避難路」：雨の高架道路を、避難の車の列が北へ抜ける =================
// 倒しつくす作戦ではない。虫は車には目もくれず、高架の橋脚をかじって落とそうとする。312 台を通しきる（途中で高架が落ちても、NEED 台をこえていれば、別の終わり方で作戦成功）
// 流れ（SK.ph）：0 列が入る（高架の路肩から。20 秒ごろ、階段のそばの橋脚に最初の群れ）→ 1 二か所（離れた橋脚が同時に。下の道に装甲車）→ 2 止まったトラック（ぬれた道ですべって、二つの車線をふさぐ。そばへ行って押す）
//   → 3 残り五十台（いちばん弱った橋脚に集まる）→ 4 最後のバス（前の車の灯りを見失って止まっている。背中に発炎筒を差して前を歩くと、ついてくる。通ったあとの高架が、南から順に落ちる）
// 車の列（M30B.Q。0・1 が車線、2 は列から外れた車）：車線 2 本。前の車との間を見て速さを決めるだけの計算（m30Flow）を、両方の画面で動かす。部屋を作った側が 2 秒ごとに場所を伝えて、相方はゆっくり合わせる。台数を数えるのは、部屋を作った側だけ
// 橋脚の強さは v.hp（%）。もどらない。かじられる、甲虫の体当たり、爆発（part_sk.js の ko）で減り、0 になると、少しきしんでから落ちる
// LX 車線のまん中（高架のまん中から）、IN・OUT 車が出る所と消える所の z、GATE ここを越えたら「通った」、N 台数、NEED これだけ通っていれば、落ちても成功、PI かじられる橋脚（KO().hw.PZ の番号。南北のはしは使わない）、TK すべるトラックの番号、TZ すべり始める z、BZ バスが止まる所、END ここで前の車に追いつく、CAR 装甲車を置く所
const M30C={LX:2.3,IN:430,OUT:-600,GATE:-283,N:312,NEED:200,PI:[2,3,4,5,6,7],TK:131,TZ:26,BZ:62,END:-226,S:[-5.5,53],CAR:[-162.4,9],BITE:.5,DF:[.55,.78,1,1.18,1.34]};
const M30L=[];/*M30L*/
const M30B={Q:[[],[],[]],N:[0,1],O:[[],[]],W:[[],[]],at:[0,0,0,0,0,0],hq:[5,5,5,5,5,5],cd:[0,0,0,0,0,0],lt:null,ldD:1e9};
const _m30=[0,null,0,0],_m30m=new M4(),_m30v=new V3();
const m30X=l=>KO().hw.cx+(l?1:-1)*M30C.LX,m30Z=i=>KO().hw.PZ[M30C.PI[i]],m30K=i=>KO().hw.K[M30C.PI[i]*2+1],m30Up=t=>t.pos.y>KO().hw.H-1.4,m30Deck=t=>m30Up(t)&&Math.abs(t.pos.x-KO().hw.cx)<8.4;
// ---- 車の形。part_car.js の形と絵を、動く列のためにまとめて描く（種類と細かさごとに 1 回）。塗装の色は 1 台ごと。車輪は、頂点の計算で回す
// 種類：[割合, 半分の長さ, 半分の幅, 車輪の半径, 車軸の z…]
const M30T={sedan:[.21,2.25,.89,.325,1.38,-1.34],hatch:[.15,1.975,.845,.305,1.23,-1.25],mini:[.20,2.25,.86,.32,1.42,-1.36],suv:[.14,2.25,.89,.36,1.38,-1.34],van:[.14,1.7,.74,.275,1.13,-1.15],hiace:[.07,2.25,.85,.32,1.36,-1.24],ktruck:[.05,1.7,.74,.27,1.10,-1.15],truck:[.04,3.3,1.1,.45,2.35,-1.15,-2.35],bus:[0,5.25,1.25,.5,3.2,-3.0]};
const M30P=[[.93,.93,.91],[.89,.90,.91],[.72,.73,.75],[.10,.10,.115],[.50,.05,.06],[.10,.19,.40],[.33,.35,.37],[.70,.64,.52],[.12,.25,.20],[.50,.42,.34],[.93,.93,.91],[.14,.14,.15],[.80,.81,.82]];
function m30Mat(M){const m=new THREE.MeshStandardMaterial({map:M.map,vertexColors:true});m.userData.K=M.userData.K;m.onBeforeCompile=(sh,r)=>{M.onBeforeCompile(sh,r);sh.vertexShader=sh.vertexShader.replace('void main() {','attribute vec3 aW;attribute float iR;\nvoid main() {').replace('#include <begin_vertex>','vec3 transformed=position;if(aW.x>.5){float wc=cos(iR),ws=sin(iR),wy=transformed.y-aW.y,wz=transformed.z-aW.z;transformed.yz=vec2(aW.y+wy*wc-wz*ws,aW.z+wy*ws+wz*wc);}');};m.customProgramCacheKey=()=>'carconvoy';return m;}
function m30Cars(){const B=M30B;if(B.im)return;B.im={};B.mt=new Map();const cap=[6,14,64];for(const ty in M30T){const T=M30T[ty],A=B.im[ty]=[];for(let q=0;q<3;q++){const c=REALP.car(ty,ty==='truck'?3:0,q),g=new THREE.InstancedBufferGeometry(),G0=c.geo;for(const k of ['position','normal','uv','color'])g.setAttribute(k,G0.attributes[k]);g.setIndex(G0.index);
      const P=G0.attributes.position,n=P.count,W=new Float32Array(n*3),H=c.he[1];if(ty!=='truck'&&ty!=='bus')G0.attributes.color.array.fill(1);
      if(q<2)for(let i=0;i<n;i++){const x=Math.abs(P.getX(i)),y=P.getY(i)+H,z=P.getZ(i);if(x<T[2]-.33||x>T[2]-.03)continue;for(let a=4;a<T.length;a++)if(Math.hypot(y-T[3],z-T[a])<T[3]+.004){W[i*3]=1;W[i*3+1]=T[3]-H;W[i*3+2]=T[a];}}
      g.setAttribute('aW',new THREE.BufferAttribute(W,3));const N=ty==='bus'?1:cap[q],iR=new THREE.InstancedBufferAttribute(new Float32Array(N),1);iR.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iR',iR);let mt=B.mt.get(c.mat);if(!mt)B.mt.set(c.mat,mt=m30Mat(c.mat));
      const m=new THREE.InstancedMesh(g,mt,N);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(N*3).fill(1),3);m.instanceColor.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.matrixAutoUpdate=false;m.receiveShadow=true;m.count=0;m.visible=false;m.name='retsu';m.raycast=()=>{};m.H=H;scene.add(m);A.push({m,iR,N,n:0});}}
  B.lt=skgNew(420,'retsuLt');
  // 車の下の暗さ（part_car.js の carFloor と同じ式）
  const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);const f=B.fl=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-8,vertexShader:'varying vec4 v;void main(){vec2 s=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz));v=vec4(position.xz*s,s*.5-.55);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec4 v;void main(){vec2 q=abs(v.xy)-v.zw;float d=length(max(q,0.))+min(max(q.x,q.y),0.);gl_FragColor=vec4(0.,0.,0.,.80*pow(1.-smoothstep(-.42,.52,d),1.6));}'}),40);f.instanceMatrix.setUsage(THREE.DynamicDrawUsage);f.frustumCulled=false;f.matrixAutoUpdate=false;f.renderOrder=5;f.count=0;f.name='retsuFl';f.raycast=()=>{};scene.add(f);}
// i 番目の車（最後の N-1 番がバス）。種類と色は、番号だけで決まる（二人の画面で同じ）
function m30Car(i,z){const C=M30C,R=mulberry32(i*7919+3030);let ty='bus';if(i===C.TK)ty='truck';else if(i<C.N-1){let a=R();for(const k in M30T){if(k==='bus')continue;ty=k;if((a-=M30T[k][0])<0)break;}}const T=M30T[ty],l=i&1;return {i,ty,z,x:m30X(l)+(R()-.5)*.5,ln:l,l:T[1],w:T[2],r:T[3],v:9,c:ty==='truck'||ty==='bus'?[1,1,1]:M30P[R()*M30P.length|0],yaw:Math.PI,ro:R()*6,bk:0,g:z<C.GATE?1:0,q:-1,mx:undefined,e:0,tr:0};}
// ---- 列の流れ
const m30Idm=(v,v0,g,va)=>{const s=2.1+Math.max(0,v*.62+v*(v-va)/4.6),a=v/v0,b=s/Math.max(g,.4);return (a>1?Math.max(-3.2,(v0-v)*1.4):1.8*(1-a*a*a*a))-1.8*b*b;};
// 止まる線 O：車線にいる自分と相方、すべったトラック、落ちた所（落ちそうな所）。ゆっくりになる所 W：車線にいる虫と隊員（車は止まらずに、押しのけて進む。止まると、遠くで戦っている間に、列が知らないうちに詰まる）
function m30Stops(){const B=M30B,H=KO().hw,O=B.O,W=B.W,v=SK.v;O[0].length=O[1].length=W[0].length=W[1].length=0;const put=(A,x,z,w)=>{for(let l=0;l<2;l++)if(Math.abs(x-m30X(l))<w)A[l].push(z);};
  for(const t of M26.men)if(t.pos.y>H.H-1.2&&t.pos.y<H.H+4){if(t===P||t===RP)put(O,t.pos.x,t.pos.z+1.4,1.75);else put(W,t.pos.x,t.pos.z,1.5);}
  for(const e of enemies)if(!e.dead&&!e.def.fly&&e.pos.y>H.H-1.2&&e.pos.y<H.H+5&&Math.abs(e.pos.x-H.cx)<8)put(W,e.pos.x,e.pos.z+e.r*.5,e.r*.35+.9);
  if(B.tk){if(!(v.tp>.75))O[0].push(B.tk.z+3.2);O[1].push(B.tk.z+3.2);}
  if(SK.ph===4&&v.sb<3)for(const o of O)o.push(-316);for(const K of H.K)if(K&&K.st)for(const o of O)o.push(K.z1+7);if(v.cr)for(const o of O)o.push(m30Z(v.cr[0])+50);}
function m30Flow(dt){const B=M30B,C=M30C,v=SK.v;m30Stops();for(let l=0;l<2;l++){const Q=B.Q[l],O=B.O[l];let a=null;
  for(const c of Q){{const f=c.z-c.l,g=a?f-a.z-a.l:1e3;let v0=g>32?9.2:12;if(c.ty==='bus')v0=SK.ph<4&&c.z<250?6.4:v0;for(const o of B.W[l]){const d=f-o;if(d>-c.l*2&&d<22)v0=Math.min(v0,3.6+Math.max(0,d-2)*.42);}let ac=m30Idm(c.v,v0,g,a?a.v:0);for(const o of O)if(f-o>-1.2)ac=Math.min(ac,m30Idm(c.v,v0,f-o,0));if(c.ty==='bus')ac=Math.min(ac,m30Idm(c.v,v0,f-C.BZ+5.25,0));
     c.v=clamp(c.v+clamp(ac,-9,1.8)*dt,0,10.5);if(c.v<.04&&ac<0)c.v=0;c.z-=c.v*dt;c.bk+=((ac<-.7||c.v<.3?1:0)-c.bk)*Math.min(1,dt*9);}
    if(c.mx!==undefined){const d=c.mx-c.x,u=clamp(d*.5,-1.3,1.3)*Math.min(1,c.v/3.5);c.x+=u*dt;c.yaw=Math.PI-Math.atan2(-u,Math.max(c.v,2));if(Math.abs(d)<.03){c.x=c.mx;c.yaw=Math.PI;c.mx=undefined;}} // 押されたトラックが、路肩から車線へ戻る
    c.ro+=c.v*dt/c.r;if(!c.g&&c.z<C.GATE){c.g=1;if(!NET.guest)v.p++;}a=c;}
  while(Q.length&&Q[0].z<C.OUT)Q.shift();
  for(let k=0;k<3&&B.N[l]<C.N;k++){const b=Q[Q.length-1],c=m30Car(B.N[l],0),z=b?b.z+b.l+c.l+(b.v>4?8.6:3.4):C.IN;if(z>C.IN+6)break;c.z=Math.max(z,C.IN);c.v=b?Math.min(9,b.v+1):9;c.g=0;Q.push(c);B.N[l]+=2;}}}
// 始まりの列：先頭が z0 にいて、後ろは IN まで続いている
function m30Fill(z0){const B=M30B,C=M30C;B.N=[0,1];for(let l=0;l<2;l++){B.Q[l]=[];let z=z0+l*6;while(z<C.IN){const c=m30Car(B.N[l],z);c.z=z+c.l;z+=c.l*2+8.6;B.Q[l].push(c);B.N[l]+=2;}}}
// 車線 l の列を、短い数の並びにする（セーブと、相方への合図）：[頭の番号, すべったトラックの番号を抜いたか, 頭の z×10, その後ろへの差…]。番号は 2 つずつふえる。列へもどったトラックは、別にする
const m30Pack=l=>{const s=SK.v.ts>0,Q=M30B.Q[l].filter(c=>!s||c.i!==M30C.TK);if(!Q.length)return [];let z=Math.round(Q[0].z*10);const a=[Q[0].i,s?1:0,z];for(let k=1;k<Q.length;k++){const w=Math.round(Q[k].z*10);a.push(w-z);z=w;}return a;};
const m30List=a=>{const L=[];if(!Array.isArray(a)||a.length<3)return L;let i=a[0]|0,z=0;for(let k=2;k<a.length;k++){if(a[1]&&i===M30C.TK)i+=2;z+=+a[k];L.push([i,z/10]);i+=2;}return L;};
const m30Tq=()=>{const c=SK.v.ts>0&&!M30B.tk?m30Find(M30C.TK):null;return c?Math.round(c.z*10)/10:null;};
// 場所の一覧 L から、列を作る。今ある車は、そのまま使う。near なら、少しのずれ（25m まで）は、ゆっくり直す
function m30Line(l,L,T,near){const B=M30B,C=M30C,M=new Map(B.Q[l].map(c=>[c.i,c])),N=[],put=(i,z)=>{let c=M.get(i);if(!c){c=m30Car(i,z);c.v=6;}else if(near&&Math.abs(z-c.z)<25)c.e=z-c.z;else{c.z=z;c.e=0;}c.g=c.z<C.GATE?1:0;return c;};
  for(const [i,z] of L)if(!B.Q[2].some(c=>c.i===i))N.push(put(i,z));if(l&&T!=null&&!B.tk){const c=put(C.TK,+T);let k=N.findIndex(q=>q.z>c.z);N.splice(k<0?N.length:k,0,c);}B.Q[l]=N;if(L.length)B.N[l]=L[L.length-1][0]+2;}
const m30Find=i=>{for(const Q of M30B.Q)for(const c of Q)if(c.i===i)return c;return null;};
// 列から外して、自分で動く車にする（すべるトラック、最後のバス）
function m30Own(c){const B=M30B;for(let l=0;l<2;l++)B.Q[l]=B.Q[l].filter(q=>q!==c);if(!B.Q[2].includes(c))B.Q[2].push(c);return c;}
// ---- トラック：ぬれた道ですべって、横を向いて止まる。押すと、向きを直しながら、東のかべぎわへ動く。v.tz 止まった z、v.ts すべり始めてからの秒、v.tp 押した割合
function m30Slide(z){const B=M30B,v=SK.v,c=m30Find(M30C.TK)||m30Car(M30C.TK,z);m30Own(c);c.z=z;c.x0=c.x;v.ts=.001;v.tz=z-7.9;B.tk=c;m26Snd('suberu',c.x,10,c.z,1,60,1);}
function m30Truck(dt){const B=M30B,v=SK.v,c=B.tk,cx=KO().hw.cx;if(!c)return;const D=1.74;if(v.ts<D){v.ts=Math.min(D,v.ts+dt);const u=v.ts/D,k=u*u*(3-2*u);c.v=9*(1-u);c.z=v.tz+7.9*(1-u)*(1-u);c.x=c.x0+(cx+.3-c.x0)*k;c.yaw=Math.PI-1.36*k;c.bk=1;if(v.ts>=D&&Math.hypot(P.pos.x-c.x,P.pos.z-c.z)<40)G.shake=Math.max(G.shake,.25);}
  else{c.v=0;const s=clamp(v.tp,0,1),k=s*s*(3-2*s);c.x=cx+.3+6.0*k;c.yaw=Math.PI-1.36+1.31*k;c.z=v.tz-1.6*k;c.bk=s<1?1:0;if(s>=1&&(v.tj=(v.tj||0)+dt)>1.1){B.Q[2]=B.Q[2].filter(q=>q!==c);const Q=B.Q[1];let k=Q.findIndex(q=>q.z>c.z);if(k<0)k=Q.length;Q.splice(k,0,c);c.g=0;c.mx=m30X(1);B.tk=null;}}}
// 車の箱の中での、人の場所 [横, 前後] と、はみ出しまでの長さ
function m30Box(c,p,o){const s=Math.sin(c.yaw),k=Math.cos(c.yaw),dx=p.x-c.x,dz=p.z-c.z;o[0]=dx*k-dz*s;o[1]=dx*s+dz*k;return Math.hypot(Math.max(0,Math.abs(o[0])-c.w),Math.max(0,Math.abs(o[1])-c.l));}
const _b30=[0,0];
function m30Near(p,r,f){for(const Q of M30B.Q)for(const c of Q)if(Math.abs(c.z-p.z)<c.l+r+1&&f(c))return c;return null;}
// 人と虫を、車の横へ押し出す
function m30Push(p,r){const H=KO().hw;if(p.y<H.H-1||p.y>H.H+2.4||Math.abs(p.x-H.cx)>8.2)return;m30Near(p,r,c=>{const o=_b30;if(m30Box(c,p,o)>=r)return 0;const a=c.w+r-Math.abs(o[0]),b=c.l+r-Math.abs(o[1]);if(a<=0||b<=0)return 0;let u=0,w=0;if(a<b||c.v>2)u=(o[0]<0?-1:1)*a;else w=(o[1]<0?-1:1)*b;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);p.x=clamp(p.x+u*k+w*s,H.xa+.9,H.xb-.9);p.z+=-u*s+w*k;return 0;});}
// 弾が車に当たる（車は傷まない。火花だけ）
const _m30h=new V3();
function m30Ray(o,d,a,b){const H=KO().hw;if(!H||!M30B.im)return b;const y1=o.y+d.y*b;if(Math.min(o.y,y1)>H.H+3.2||Math.max(o.y,y1)<H.H)return b;const z0=Math.min(o.z,o.z+d.z*b)-6,z1=Math.max(o.z,o.z+d.z*b)+6;let m=b;
  for(const Q of M30B.Q)for(const c of Q){if(c.z<z0||c.z>z1)continue;const s=Math.sin(c.yaw),k=Math.cos(c.yaw),X=o.x-c.x,Z=o.z-c.z,h=M30B.im[c.ty][0].m.H,O=[X*k-Z*s,o.y-H.H-h,X*s+Z*k],D=[d.x*k-d.z*s,d.y,d.x*s+d.z*k],E=[c.w-.05,h-.12,c.l-.1];let t0=a,t1=m,ax=-1;for(let i=0;i<3;i++){if(Math.abs(D[i])<1e-6){if(Math.abs(O[i])>E[i]){t1=-1;break;}continue;}const u=(-E[i]-O[i])/D[i],w=(E[i]-O[i])/D[i],e=Math.min(u,w),f=Math.max(u,w);if(e>t0){t0=e;ax=i;}if(f<t1)t1=f;if(t0>t1){t1=-1;break;}}
    if(t1<0||ax<0||t0>=m)continue;m=t0;const g=-Math.sign(D[ax]);if(ax===1)_m30h.set(0,g,0);else if(ax===0)_m30h.set(g*k,0,-g*s);else _m30h.set(g*s,0,g*k);}return m;}
// ---- 列を描く
function m30Draw(){const B=M30B,c=camera.position,H=KO().hw,low=nfxLow(),e=camera.matrixWorld.elements,fx=-e[8],fz=-e[10],d0=VR.on?15:MOB?11:16,d1=VR.on?44:MOB?34:52,L=B.lt,LA=L.A.array,LC=L.C.array,FA=B.fl.instanceMatrix.array;let nl=0,nf=0;
  const lamp=(x,y,z,s,r,g,b,a)=>{if(nl>=420)return;const i=nl++*4;LA[i]=x;LA[i+1]=y;LA[i+2]=z;LA[i+3]=s;LC[i]=r;LC[i+1]=g;LC[i+2]=b;LC[i+3]=a*(VR.on?.6:1);};
  for(const k in B.im)for(const q of B.im[k])q.n=0;
  for(const Q of B.Q)for(const a of Q){const dx=a.x-c.x,dz=a.z-c.z,dy=H.H-c.y,d=Math.hypot(dx,dz,dy);if(dx*fx+dz*fz<-9)continue;
    const A=B.im[a.ty],q=d<d0+(a.q===0?1:0)?0:d<d1+(a.q===1?2:0)?1:2;let t=A[q],k=q;while(t.n>=t.N&&k<2)t=A[++k];a.q=q;if(t.n>=t.N)continue;const i=t.n++,M=t.m.instanceMatrix.array,o=i*16,s=Math.sin(a.yaw),n=Math.cos(a.yaw),y=H.H+t.m.H+.012;
    M[o]=n;M[o+1]=0;M[o+2]=-s;M[o+4]=0;M[o+5]=1;M[o+6]=0;M[o+8]=s;M[o+9]=0;M[o+10]=n;M[o+12]=a.x;M[o+13]=y;M[o+14]=a.z;M[o+15]=1;const K=t.m.instanceColor.array;K[i*3]=a.c[0];K[i*3+1]=a.c[1];K[i*3+2]=a.c[2];t.iR.array[i]=a.ro;
    if(d<62&&nf<40){const o=nf++*16,w=a.w*2+1.1,l=a.l*2+1.1;FA[o]=n*w;FA[o+1]=0;FA[o+2]=-s*w;FA[o+4]=0;FA[o+5]=1;FA[o+6]=0;FA[o+8]=s*l;FA[o+9]=0;FA[o+10]=n*l;FA[o+12]=a.x;FA[o+13]=H.H+.03;FA[o+14]=a.z;FA[o+15]=1;}
    // 灯り：見ている側だけ（前から見れば前照灯、後ろから見れば赤い灯り）
    const h=-(dx*s+dz*n)/Math.max(d,1),big=a.ty==='bus'||a.ty==='truck',hy=H.H+(big?.95:a.ty==='sedan'||a.ty==='hatch'?.68:.80),hx=a.w-.24;
    if(h>.04){const g=(.22+.78*h*h*h)*(d>70?.9:.62),z=a.l+.02,far=d>70;if(far)lamp(a.x+s*z,hy,a.z+n*z,1.7,1,.95,.84,g*1.5);else for(const u of [1,-1])lamp(a.x+s*z+n*hx*u,hy,a.z+n*z-s*hx*u,1.5,1,.95,.84,g);}
    else if(h<-.04){const g=(.3+.7*-h)*(.34+.85*a.bk),z=-a.l-.02,far=d>70;if(far)lamp(a.x+s*z,hy+.05,a.z+n*z,1.3,1,.06,.03,g*1.8);else for(const u of [1,-1])lamp(a.x+s*z+n*hx*u,hy+.05,a.z+n*z-s*hx*u,.95+.35*a.bk,1,.06,.03,g);}
    if(d<(low?46:78)){lamp(a.x+s*(a.l+4.4),H.H+.05,a.z+n*(a.l+4.4),-3.3,1,.94,.82,.13);if(h<.3)lamp(a.x-s*(a.l+1.3),H.H+.05,a.z-n*(a.l+1.3),-1.9,1,.05,.02,.07+.20*a.bk);}}
  const X=B.ex;if(X)for(const q of X)lamp(...q);
  for(const k in B.im)for(const q of B.im[k]){const m=q.m;let n=q.n;if(!n&&VR.warm>0&&q===B.im[k][0]&&(k==='sedan'||k==='bus')){_m30m.makeTranslation(c.x+fx*30,c.y-40,c.z+fz*30);_m30m.toArray(m.instanceMatrix.array,0);n=1;}m.count=n;m.visible=n>0;if(n){m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=q.iR.needsUpdate=true;}}
  L.m.geometry.instanceCount=nl;L.m.visible=nl>0;L.A.needsUpdate=L.C.needsUpdate=true;L.m.material.uniforms.uH.value.copy(c);B.fl.count=nf;B.fl.visible=nf>0;B.fl.instanceMatrix.needsUpdate=nf>0;}
function m30Hide(){const B=M30B;if(!B.im)return;for(const k in B.im)for(const q of B.im[k])q.m.visible=false;B.lt.m.visible=B.fl.visible=false;if(B.ck)B.ck.visible=false;if(B.bw)B.bw.visible=false;}
// ---- 虫：橋脚をかじる。e.run に入れると、人には目もくれない。弾が当たると外れて、撃った人へ向かってくる
// e.pi 橋脚の番号（M30C.PI の並び）、e.se かじる所（0〜3 地面、4・5 柱に登って）、e.at 着いた、e.bt 次にかむまでの秒。甲虫は、離れてから体当たりする
const M30S=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,1,3.5],[0,-1,3.5]]; // [横, 前後, 高さ]
function m30Seat(i){const u=[0,0,0,0,0,0];for(const e of enemies)if(!e.dead&&e.run===m30Run&&e.pi===i&&e.se>=0)u[e.se]=1;const L=[];for(let k=0;k<6;k++)if(!u[k])L.push(k);return L.length?L[RND$()*L.length|0]:-1;}
function m30Set(e,i){e.aggro=true;e.alertT=0;e.pi=i;e.se=e.type==='beetle'?-2:m30Seat(i);if(e.se===-1){e.run=null;e.nc=e.nr=0;return e;}e.run=m30Run;e.nr=0;e.at=0;e.bt=rand(.2,.9);e.ut=0;e.ux=e.pos.x;e.uz=e.pos.z;e.un=0;e.bwind=e.cwind=0;e.rs=rand(1.05,1.25);return e;}
function m30Run(e,dt){const H=KO().hw,K=m30K(e.pi),cx=H.cx,z=m30Z(e.pi),x=e.pos.x,y=e.pos.y,ax=x-cx,az=e.pos.z-z,dc=Math.hypot(ax,az)||1;let want=0,face=null,dx=0,dz=0;
  if(!K||K.st){e.run=null;e.nc=e.nr=0;_m30[0]=0;_m30[1]=null;_m30[2]=_m30[3]=0;return _m30;}
  const ab=Math.abs(ax),on=ab<9.4&&y>H.H-.8&&y<H.H+4;e.nc=!on&&ab<13.5&&y<H.H+2?1:0; // 高架の横や柱は登らない
  if(e.type!=='beetle'){ // 屋根から：ふちで足をゆるめ、ビルと高架のすきま（3〜5m）を、壁をつたって下りる。そのあいだだけ、体の当たりを細くする
    if(y>2.2&&ab<19){e.nr=.2;if(!e.onGround&&!e.climb&&ab>8.5&&ab<13.5)e.vel.x*=Math.max(0,1-dt*10);}else if(e.nr)e.nr=e.nr+dt*.9>.74?0:e.nr+dt*.9;
    if(on){e.at=0;e.bwind=0;_m30[0]=e.spd*.8;_m30[1]=null;_m30[2]=ax>0?1:-1;_m30[3]=0;return _m30;}} // 高架の上に落ちたら、近い方の手すりをこえて、下の道へ
  if(e.type==='beetle'){ // 14m ほど離れて、ためてから、柱へ
    if(e.charging>0){e.charging-=dt;e.vel.x=e.chDir.x*24;e.vel.z=e.chDir.z*24;if(dc<7.4){e.charging=0;e.vel.x*=-.25;e.vel.z*=-.25;e.at=0;e.bt=rand(1.6,2.6);m30Hurt(e.pi,4.6);m26Snd('hibi',x-ax*.4,3,e.pos.z-az*.4,.7,34,1.15);m30Chip(e.pi,8);}}
    else if(e.cwind>0){e.cwind-=dt;face=Math.atan2(-ax,-az);if(e.cwind<=0){e.charging=1.2;e.chDir.set(-ax/dc,0,-az/dc);e.hitSet=new Set();}}
    else if((e.bt-=dt)<0&&dc<17&&dc>11.5){e.cwind=CHARGE_WIND;face=Math.atan2(-ax,-az);}
    else{const k=e.bt>0&&dc<14?1:dc<11.5?1:-1;dx=ax/dc*k;dz=az/dc*k;want=e.spd*(k>0?.8:1.1);if(k>0)face=Math.atan2(-ax,-az);if(dc>17&&(e.ut+=dt)>3){if(Math.hypot(x-e.ux,e.pos.z-e.uz)<2.5&&++e.un>1){e.run=null;e.nc=0;}e.ut=0;e.ux=x;e.uz=e.pos.z;}}}
  else{const s=M30S[e.se],R=1.6+e.r*.75+.10,tx=cx+s[0]*R,tz=z+s[1]*R,qx=tx-x,qz=tz-e.pos.z,d=Math.hypot(qx,qz)||1;
    if(!e.at){dx=qx/d;dz=qz/d;want=y>3.2&&ab<17?4.5:e.spd*e.rs*(d<4?.55:1);
      if(dc<R+4&&(ax*s[0]+az*s[1])<dc*.80){const a=ax*tz-ax*z-az*tx+az*cx>0?1:-1,nx=ax/dc,nz=az/dc,k=dc<R+1?.5:0;dx=-nz*a+nx*k;dz=nx*a+nz*k;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;} // 柱のまわりを回って、反対側へ
      if(d<(s[2]?5.4:1.1)){e.at=1;e.bt=rand(.1,.7);}
      if((e.ut+=dt)>3){if(Math.hypot(x-e.ux,e.pos.z-e.uz)<2.5&&++e.un>2){e.run=null;e.nc=e.nr=0;}e.ut=0;e.ux=x;e.uz=e.pos.z;}}
    else{face=Math.atan2(-s[0],-s[1]);if(d>(s[2]?7.5:2.6)){e.at=0;e.bwind=0;}e.vel.x=clamp(qx*5,-4,4);e.vel.z=clamp(qz*5,-4,4);if(s[2])e.vel.y=30*dt+clamp((groundY(tx,tz)+s[2]-y)*3,-5,5);else if(e.vel.y>0)e.vel.y=0;
      if(e.stag>.1||d>1.9)e.bwind=0;else if(e.bwind>0){if((e.bwind-=dt)<=0){e.lunge=.7;e.bt=rand(.55,1.15);m30Hurt(e.pi,M30C.BITE*(e.type==='acid'?1.25:1));}}else if((e.bt-=dt)<=0)e.bwind=BITE_WIND;
      _m30[0]=0;_m30[1]=face;_m30[2]=0;_m30[3]=0;return _m30;}}
  _m30[0]=want;_m30[1]=face;_m30[2]=dx;_m30[3]=dz;return _m30;}
function m30Hurt(i,q){const v=SK.v;if(NET.guest||SK.ph>3||SK.end||v.dn)return;const h=v.hp[i],k=(h<45?.35+.65*h/45:1)*(M30B.tk&&v.tp<1?.55:1);v.hp[i]=Math.max(M30B.tk&&v.tp<1||v.p>=M30C.N-24?Math.min(h,3):0,h-q*k*M30C.DF[Math.min(diffIdx,4)]);} // 道がふさがっている間と、残り 24 台からは、落ちる手前で持ちこたえる
// 柱から飛ぶ粉とかけら
function m30Chip(i,n){const H=KO().hw,z=m30Z(i);if(Math.hypot(camera.position.x-H.cx,camera.position.z-z)>90)return;for(let k=0;k<(nfxLow()?n*.6:n);k++){const a=Math.random()<.5,s=Math.random()<.5?1:-1,y=rand(.3,2.6);if(a)duAdd(H.cx+s*1.52,y,z+rand(-1.1,1.1),s,.2,0,rand(.7,1.5),DUC.pave,.8);else duAdd(H.cx+rand(-1.4,1.4),y,z+s*1.22,0,.2,s,rand(.7,1.5),DUC.pave,.8);}}
// ひび：柱の 4 つの面に、絵を貼る。強さが減るほど、下から上へ広がる
function m30Crack(){const B=M30B,v=SK.v,w=VR.warm>0;if(!B.ck){if(!w&&!v.hp.some(h=>h<82))return;const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),D=x.createImageData(N,N),A=D.data,R=mulberry32(77),L=new Float32Array(N*N),O=new Float32Array(N*N).fill(1),M=new Float32Array(N*N);
    // 絵の下が、柱の根もと。L 濃さ、O 出る順（0 が先）、M 種類（0 ひび、1 はがれた所、.5 中の鉄の棒）
    const dot=(px,py,r,o)=>{for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const X=Math.round(px+i),Y=Math.round(py+j);if(X<0||Y<0||X>=N||Y>=N)continue;const q=clamp(r+.6-Math.hypot(X-px,Y-py),0,1),k=Y*N+X;if(q>L[k]){L[k]=q;M[k]=0;}if(q>.1&&o<O[k])O[k]=o;}};
    // 折れ線：短いまっすぐが、左右へ折れながら a0 の向きへ進む。先へ行くほど細い
    const walk=(px,py,a0,l,r,o,dep)=>{let t=0,a=a0,g=R()<.5?1:-1;for(let s=0;s<l;s+=.6){if((t-=.6)<0){t=5+R()*17;g=-g;a=a0+g*(.16+R()*.58);if(dep<2&&s>12&&R()<.34)walk(px,py,a0+(R()<.5?-1:1)*(.6+R()*.5),(l-s)*(.3+.4*R()),r*.62,o+s/l*.5,dep+1);}px+=Math.cos(a)*.6;py+=Math.sin(a)*.6;if(px<-4||px>N+4||py<0||py>N-2)return;dot(px,py,r*(1-.72*s/l)*(.75+.5*R()),o+s/l*.5);}};
    [[18,8,.86,290,1.5,.02],[238,6,2.25,300,1.6,.10],[120,10,1.42,230,1.2,.24],[70,60,.58,190,1,.34],[196,86,2.62,170,1,.42],[8,120,.72,170,.9,.50],[248,150,2.4,150,.9,.56]].forEach(q=>walk(...q,0));
    // はがれた所：根もとの角と、ひびの先。ふちは、かげ
    for(const [cx,cy,r,o] of [[10,20,40,.10],[246,16,46,.20],[128,6,40,.30],[64,8,30,.46],[190,10,34,.52],[34,92,20,.66],[222,104,22,.74]]){const n=9,V=[];for(let i=0;i<n;i++)V.push(r*(.62+.5*R()));const rad=a=>{const f=(a/6.2832+1)%1*n,i=f|0;return V[i%n]+(V[(i+1)%n]-V[i%n])*(f-i);};
      for(let j=-60;j<=60;j++)for(let i=-60;i<=60;i++){const X=cx+i,Y=cy+j;if(X<0||Y<0||X>=N||Y>=N)continue;const d=rad(Math.atan2(j,i))-Math.hypot(i,j*1.25);if(d<0)continue;const k=Y*N+X,e=d<2.2;if(M[k]===0&&L[k]>.5&&O[k]<o&&!e)continue;L[k]=e?.95:.78+.2*R();M[k]=e?0:(X%34<2.4||Y%29<2)&&d>5?.5:1;O[k]=o+.12*(1-d/r);}}
    for(let i=0;i<N*N;i++){A[i*4]=L[i]*255;A[i*4+1]=O[i]*255;A[i*4+2]=M[i]*255;A[i*4+3]=255;}x.putImageData(D,0,0);const t=new THREE.CanvasTexture(c);t.flipY=false;
    const g=new THREE.PlaneGeometry(1,1),m=B.ck=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,uniforms:{t:{value:t}},vertexShader:'attribute float iK;varying vec3 v;void main(){v=vec3(uv,iK);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader:'uniform sampler2D t;varying vec3 v;void main(){vec3 c=texture2D(t,v.xy).rgb;float a=c.r*(1.-smoothstep(v.z-.08,v.z+.02,c.g));if(a<.02)discard;vec3 k=mix(vec3(.010,.009,.008),mix(vec3(.050,.024,.013),vec3(.072,.064,.054)*(.55+.6*c.r),step(.75,c.b)),step(.3,c.b));gl_FragColor=vec4(k,a*.92);}'}),24);m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=3;m.name='hibi';m.raycast=()=>{};g.setAttribute('iK',B.ck_=new THREE.InstancedBufferAttribute(new Float32Array(24),1));
    const H=KO().hw,q=new THREE.Quaternion(),p=new V3(),s=new V3();for(let i=0;i<6;i++)for(let f=0;f<4;f++){const a=f*Math.PI/2,sx=Math.sin(a),cz=Math.cos(a);q.setFromAxisAngle(_v1.set(0,1,0),a);p.set(H.cx+sx*1.508,2.35,m30Z(i)+cz*1.208);s.set(f&1?2.4:3,4.7,1);m.setMatrixAt(i*4+f,_m30m.compose(p,q,s));}scene.add(m);B.cs='';}
  const k=v.hp.map((h,i)=>{const K=m30K(i);return !K||K.st?0:clamp((86-h)/80,0,1)*1.04;}),q=k.map(a=>a.toFixed(2)).join();B.ck.visible=w||k.some(a=>a>0);if(q!==B.cs){B.cs=q;for(let i=0;i<24;i++)B.ck_.array[i]=k[i>>2];B.ck_.needsUpdate=true;}}
// 甲虫は登れない：橋脚まで、建物の間をまっすぐ行ける所から出す
function m30Way(i){const H=KO().hw,z=m30Z(i),L=[];for(let k=0;k<40;k++){const a=(k+RND$())/40*6.2832,s=Math.sin(a),c=Math.cos(a);let d=9;for(;d<78;d+=3){const X=H.cx+s*d,Z=z+c*d;if(Math.abs(X)>270||Math.abs(Z)>270||isBlocked(X,Z,4.8))break;}if((d-=5)>26)L.push([d,H.cx+s*d,z+c*d]);}L.sort((a,b)=>b[0]-a[0]);return L.length?L[RND$()*Math.min(4,L.length)|0]:null;}
// ---- 群れを出す。i 橋脚、side 1 東・-1 西。建物の向こうの通りから走ってくる
function m30Foe(type,n,i,side,o){const H=KO().hw,z=m30Z(i);let al=0;for(const e of enemies)if(!e.dead)al++;n=Math.min(n,Math.max(0,Math.min(ALIVE_CAP,MOB?64:84)-al));const sd=side||(RND$()<.5?1:-1),d=rand(66,92);for(let k=0;k<n;k++){let v;const w=type==='beetle'&&!o?m30Way(i):null;if(w)v=new V3(w[1],0,w[2]);else for(let j=0;j<9;j++){v=clampB(new V3(H.cx+sd*(d+rand(-9,9)),0,clamp(z+rand(-26,26),-276,276)),6);if(!isBlocked(v.x,v.z,2))break;}const e=spawnEnemy(type,v.x,v.z);e.yaw=w?Math.atan2(H.cx-v.x,z-v.z):Math.atan2(-sd,0);if(o){e.aggro=true;continue;}m30Set(e,i);}}
// 高架の上へ、手すりをこえて飛び乗ってくる
function m30Hop(type,n,z){const H=KO().hw;for(let k=0;k<n;k++){const s=RND$()<.5?1:-1,x=(s>0?H.xb:H.xa)+s*1.6,e=spawnEnemy(type,x,clamp(z+rand(-9,9),-276,276));e.pos.y=H.H-5;e.floor=0;e.aggro=true;e.onGround=false;e.vel.set(-s*4.4,21.5,rand(-1,1));e.yaw=Math.atan2(-s,0);e.hopU=1;}}
// ---- 数える：橋脚に付いている虫の数（両方の画面で、見えている場所から）
function m30Count(){const B=M30B,H=KO().hw;B.at.fill(0);for(const e of enemies){if(e.dead||e.def.fly||e.pos.y>6||Math.abs(e.pos.x-H.cx)>13)continue;for(let i=0;i<6;i++){const d=Math.hypot(e.pos.x-H.cx,e.pos.z-m30Z(i));if(d<(e.type==='beetle'?17:6.6)){if(Math.hypot(e.vel.x,e.vel.z)<5||e.type==='beetle')B.at[i]++;break;}}}}
// ---- 弾が車に当たったときの、火花と粉（鉄）。跡は残さない
const M30K='c30';
// ---- 音
async function m30SndLoad(){const B=M30B;if(B.ld||!AC)return;B.ld=1;nuSnd(()=>B.ld=0);try{const b=await fetch('fp/nu/snd30.bin').then(r=>{if(!r.ok)throw new Error('snd30');return r.arrayBuffer();});armUnpack(b,(k,q,L)=>{SFX.buf['a_'+k]=q;SFX.off['a_'+k]=0;if(L)ARM.lp[k]=L;});}catch(e){console.warn('避難路の音',e);}}
const _m30p=new V3();
function m30Snd(dt){const B=M30B,H=KO().hw,v=SK.v,c=VR.on?camera.position:P.pos,T=G.time;let w=0,s=0,m=0,pk=null;
  for(let l=0;l<2;l++)for(const a of B.Q[l]){const d=Math.hypot(a.x-c.x,H.H+.8-c.y,a.z-c.z),k=1/(1+d/16);w+=k;s+=a.v*k;if(a.v<.6&&d<90&&Math.random()*++m<1)pk=a;
    // すぐ横を通る車。いちばん近くに来る .9 秒前に鳴らし始める
    if(!a.tr&&a.v>4.5&&c.y>H.H-1.5&&Math.abs(a.x-c.x)<8.5){const t=(a.z-c.z)/a.v;if(t<.92){a.tr=1;if(t>.45&&T>(B.tt||0)){B.tt=T+.35;m26Snd('toori',a.x,H.H+.8,c.z,.42,7,rand(.92,1.08));}}}}
  const u=w>.01?s/w/9:0;if(w>.05)aLoop('m30c','nu_kurumaL',Math.min(1,w*.17),.60+.45*Math.min(1,u),_m30p.set(H.cx,H.H+1,clamp(c.z,-420,420)),22);
  B.hs=w>.3&&u<.14&&SK.ph<4?(B.hs||0)+dt:0;if(B.hs>5&&pk&&T>(B.hk||0)){B.hk=T+rand(6,14);m26Snd('klaxon',pk.x,H.H+1,pk.z,.55,40,rand(.9,1.12));} // 5 秒より長く止まると、警笛
  for(let i=0;i<6;i++)if(B.at[i]>0){const z=m30Z(i);if(Math.abs(z-c.z)<130)aLoop('m30k'+i,'nu_kajiL',Math.min(1,.35+.12*B.at[i]),1,_m30p.set(H.cx,3,z),30);}
  if(v.ps>0&&B.tk)aLoop('m30o','nu_osuL',Math.min(1,.5+.14*v.ps),1,_m30p.set(B.tk.x,H.H+1,B.tk.z),14);
  if(v.sb>0&&v.sb<3&&B.ld)aLoop('m30h','nu_hatsuL',.34,1,_m30p.copy((B.hd||P).pos),9);
  if(B.bus)aLoop('m30b','nu_busL',.8,.72+.5*B.bus.v/7.6,_m30p.set(B.bus.x,H.H+1,B.bus.z),18);}
// ---- 見えている変化：ひびが入る音と粉、ぬれた道の水けむり、落ちた所の砂けむり（両方の画面で）
function m30Fx(dt){const B=M30B,H=KO().hw,v=SK.v,c=camera.position;
  for(let i=0;i<6;i++){const K=m30K(i),n=Math.ceil(v.hp[i]/20);if(B.hq[i]!==n){const q=B.hq[i];B.hq[i]=n;if(q>n&&K&&!K.st){m26Snd('hibi',H.cx,3,m30Z(i),.9,46,rand(.92,1.08));m30Chip(i,16);if(Math.hypot(P.pos.x-H.cx,P.pos.z-m30Z(i))<46)G.shake=Math.max(G.shake,.14);}}
    if(B.at[i]>0&&(B.cd[i]-=dt)<=0){B.cd[i]=rand(.22,.5)/Math.min(3,B.at[i]);m30Chip(i,1);}}
  let n=0;for(const K of H.K)if(K&&K.st)n|=1<<K.k;if(n!==B.fn){if(B.fn>=0)for(const K of H.K)if(K&&K.st&&!(B.fn>>K.k&1)){SK.ev.push([1.15,()=>m27Dust(K)]);if(K.k&1&&Math.abs(K.pz-P.pos.z)<120)m26Snd('wire',H.cx,9,K.pz,.35,70,1.1);}B.fn=n;}
  if(v.cr&&G.state==='playing'){const z=m30Z(v.cr[0]);if(Math.hypot(P.pos.x-H.cx,P.pos.z-z)<60)G.shake=Math.max(G.shake,.08+.03*Math.min(4,v.cr[1]));if((B.dt=(B.dt||0)-dt)<=0){B.dt=.11;nfxDust(H.cx+rand(-7,7),H.H-1.9,z+rand(-30,30),rand(-.5,.5),rand(-1.6,-.4),rand(-.5,.5),.7,rand(1.8,3),1.2,1.1);}}
  if(xfOn()&&(B.sp=(B.sp||0)-dt)<=0){B.sp=nfxLow()?.10:.055;let m=0,pk=null;for(let l=0;l<2;l++)for(const a of B.Q[l]){if(a.v<5)continue;const d=Math.hypot(a.x-c.x,a.z-c.z);if(d<58&&Math.random()*++m<1)pk=a;}
    if(pk){const q=rand(.85,1.1)*.52,u=Math.random()<.5?1:-1;xfAdd({k:1,f0:.02,x:pk.x+u*pk.w*.7,y:H.H+.35,z:pk.z+pk.l+.2,vx:u*rand(.2,.9),vy:rand(.3,.9),vz:-pk.v*.55,drag:1.9,rise:.05,s0:.5,s1:rand(1.9,2.9),life:rand(.7,1.1),al:.085,roll:rand(-3,3),spin:rand(-.3,.3),r:.80*q,g:.86*q,b:.90*q,gy:-1e4});}}}
// ---- 最後のバス。v.sb 0 止まって待つ、1 発炎筒に火、2 ついてくる、3 前の車に追いついて走り去る、4 終わり
// 先導する人：高架の上で、バスの前 46m までにいる人のうち、近い方（隊員は数えない）
function m30Lead(c){const H=KO().hw;let L=null,d=1e9;for(const t of [P,NET.on?RP:null]){if(!t||!t.pos||(t===P?P.downed:t.down)||!m30Up(t)||Math.abs(t.pos.x-H.cx)>7.8)continue;const g=c.z-c.l-t.pos.z;if(g>.4&&g<46&&g<d){d=g;L=t;}}M30B.ldD=d;return L;}
function m30Bus(dt){const B=M30B,C=M30C,S=SK,v=S.v,H=KO().hw,c=B.bus;if(!c)return;const L=v.sb<3?m30Lead(c):null,host=!NET.guest;B.hd=L||B.hd;let sp=0;
  if(v.sb===0){if(host&&L&&B.ldD<14&&S.t>1.5)this_(1);}
  else if(v.sb===1){if((v.bt=(v.bt||0)+dt)>1.3&&host)this_(2);}
  else if(v.sb===2){let stop=false;for(const e of enemies)if(!e.dead&&!e.def.fly&&e.pos.y>H.H-1.2&&Math.abs(e.pos.x-c.x)<3.4){const g=c.z-c.l-e.pos.z;if(g>-1&&g<14)stop=true;}
    v.nl=L?0:(v.nl||0)+dt;sp=stop?0:L?clamp((B.ldD-7)*.9,0,7.6):v.nl>14?3.2:0; // 先導する人が下へ落ちて、もどれないときは、ゆっくり自分で進む
    if(L)c.x+=clamp(clamp(L.pos.x,H.cx-4.4,H.cx+4.4)-c.x,-1,1)*Math.min(1,c.v*.22)*dt;
    if(host){if(!v.sd&&v.z0-c.z>10){v.sd=1;skSay(8);}if(c.z<C.END)this_(3);}}
  else if(v.sb>=3){sp=11;const x=m30X(0);c.x+=(x-c.x)*Math.min(1,dt*.55);v.te=(v.te||0)+dt;if(host&&!v.fin&&v.te>8.5&&skQuiet()){v.fin=1;skClose();}}
  const a=clamp((sp-c.v)*1.6,-5.5,2.2);c.v=clamp(c.v+a*dt,0,11);if(c.v<.05&&sp===0)c.v=0;const z=c.z;c.z-=c.v*dt;c.ro+=c.v*dt/c.r;c.bk+=((a<-.7||c.v<.3?1:0)-c.bk)*Math.min(1,dt*9);{const q=v.sb>=3?(m30X(0)-c.x)*.10:L&&v.sb===2?clamp(L.pos.x-c.x,-2,2)*.035:0;c.yw=(c.yw||0)+(clamp(q*Math.min(1,c.v*.3),-.16,.16)-(c.yw||0))*Math.min(1,dt*1.6);c.yaw=Math.PI-c.yw;}
  if(!c.g&&c.z<C.GATE){c.g=1;if(host)v.p++;}if(c.z<C.OUT)c.z=C.OUT;
  // 通ったあとの高架が、南から順に落ちる
  if(host&&v.sb>=2&&v.sb<4)for(let i=4;i>=0;i--){const K=m30K(i);if(!K||K.st||v.fl>>i&1)continue;if(c.z+c.l<m30Z(i)-44&&(!m30On(i)||(v.wt=(v.wt||0)+dt)>9)){v.fl|=1<<i;v.wt=0;S.ev.push([.4,()=>m30Drop(i)]);}break;}
  function this_(n){v.sb=n;v.bt=0;if(n===1)v.z0=c.z;if(n===3)skSay(10,{cut:1});m30Sb(n);hostEv('sk','b',n,Math.round(c.x*100)/100,Math.round(c.z*100)/100);}}
// その区間の上に、まだ人がいるか（人のいる所は落とさない。遅れている人は、少しだけ待つ）
function m30On(i){const z=m30Z(i);for(const t of [P,NET.on?RP:null])if(t&&t.pos&&m30Up(t)&&t.pos.z>z-44&&t.pos.z<z+44)return true;return false;}
function m30Sb(n){const B=M30B;if(n===1&&B.bus&&Math.hypot(P.pos.x-B.bus.x,P.pos.z-B.bus.z)<40)nz({f:4200,f2:1700,vol:.30,dur:.8,att:.02});}
function m30Drop(i){const K=m30K(i),H=KO().hw;if(K&&!K.st&&!NET.guest)koHit(K,1e6,{x:H.cx+(i&1?5:-5),z:K.pz+2});}
// 発炎筒の赤い光（先導する人の背中と、足もとの道）
function m30Flare(dt){const B=M30B,v=SK.v,c=B.bus,H=KO().hw;B.ex=null;if(!c||!(v.sb>0&&v.sb<4))return;const t=B.hd;if(!t||!t.pos)return;const a=v.sb<3?1:Math.max(0,1-(v.te||0)*.25);if(a<=0)return;const T=G.time,f=(.80+.12*Math.sin(T*31)+.08*Math.sin(T*53+1))*a,y=t.yaw||0,s=Math.sin(y),k=Math.cos(y),x=t.pos.x-s*.24+k*.12,z=t.pos.z-k*.24-s*.12,Y=t.pos.y+1.46;
  B.ex=[[x,Y,z,1.5,1,.20,.09,1.5*f],[x,Y,z,.34,1,.72,.52,1.5*f],[x,t.pos.y+.06,z,-7.5,1,.13,.06,.34*f]];
  if(xfOn()&&(B.fs=(B.fs||0)-dt)<=0){B.fs=nfxLow()?.16:.09;const q=rand(.85,1.1);xfAdd({k:1,f0:.02,x,y:Y+.15,z,vx:rand(-.2,.2),vy:rand(.9,1.5),vz:rand(-.2,.2),drag:.9,rise:.5,s0:.18,s1:rand(.9,1.4),life:rand(1,1.6),al:.13,roll:rand(-3,3),spin:rand(-.5,.5),r:.78*q,g:.34*q,b:.28*q,gy:-1e4});}}
// バスの後ろの窓：明るい車内と、手を振る人の影
function m30Win(){const B=M30B,c=B.bus,w=VR.warm>0;if(!B.bw){if(!c&&!w)return;const g=new THREE.PlaneGeometry(1,1);B.bw=new THREE.Mesh(g,new THREE.ShaderMaterial({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,uniforms:{uT:{value:0},uW:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uT,uW;varying vec2 v;float cap(vec2 p,vec2 a,vec2 b,float r){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/max(dot(d,d),1e-4),0.,1.))-r;}
float hito(vec2 p,vec2 c,float k){p=(p-c)/k;float m=length((p-vec2(0.,.02))*vec2(1.14,.92))-.215;m=min(m,cap(p,vec2(0.,-.2),vec2(0.,-.34),.10));return min(m,cap(p,vec2(-.25,-.62),vec2(.25,-.62),.24))*k;}
void main(){vec2 p=vec2(v.x*2.72,v.y),e=abs(p)-vec2(2.72,1.)+.16;float o=length(max(e,0.))-.16;if(o>0.)discard;float a=1e9,m=1e9;
 for(int i=0;i<7;i++){float f=float(i);a=min(a,hito(p,vec2(-2.45+f*.82+.13*sin(f*5.),.20-.30*fract(f*.618+.3)),.82));}
 for(int i=0;i<6;i++){float f=float(i);vec2 c=vec2(-2.22+f*.89+.15*sin(f*7.+1.),-.16-.46*fract(f*.618));c.x+=.03*sin(uT*1.1+f*2.);m=min(m,hito(p,c,1.));
  if(i==1||i==4||i==5){float u=uW*(i==4?.8:1.),w=sin(uT*(3.6+f*.3)+f*2.1)*.26*u;vec2 s=c+vec2(i==1?.36:-.36,-.55),q=s+vec2((i==1?.10:-.10),.44),h=q+vec2(sin(w),cos(w))*(.10+.38*u);m=min(m,cap(p,s,q,.085));m=min(m,cap(p,q,h,.066));m=min(m,length((p-h-vec2(0.,.06))*vec2(1.25,.9))-.095);}}
 float y=smoothstep(-1.,.9,p.y);vec3 b=mix(vec3(.15,.095,.045),vec3(.43,.31,.17),y);b=mix(b,vec3(.085,.055,.030),smoothstep(.10,-.08,a)*.72);b=mix(b,vec3(.014,.011,.010),smoothstep(.07,-.05,m)*.95);
 b*=.90+.10*sin(v.x*33.+sin(v.y*2.6+v.x*11.)*1.3)*sin(v.x*17.+1.);gl_FragColor=vec4(b*(1.-.5*smoothstep(-.09,0.,o)),1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`}));B.bw.matrixAutoUpdate=false;B.bw.frustumCulled=false;B.bw.name='madoB';B.bw.raycast=()=>{};scene.add(B.bw);}
  const m=B.bw,v=SK.v;m.visible=w||!!c&&c.z>-300;if(!m.visible)return;m.matrixWorldNeedsUpdate=true;const u=m.material.uniforms;u.uT.value=G.time;B.wv=(B.wv||0)+(((v.sb>=3)?1:0)-(B.wv||0))*.02;u.uW.value=B.wv;
  if(!c){m.matrix.makeScale(.01,.01,.01).setPosition(camera.position.x,camera.position.y-30,camera.position.z);return;}const s=Math.sin(c.yaw),n=Math.cos(c.yaw),H=KO().hw,z=-c.l-.015,W=2.02,h=.70;m.matrix.set(-n*W,0,-s,c.x+s*z,0,h,0,H.H+2.11,s*W,0,-n,c.z+n*z,0,0,0,1);}
// ---- 橋脚が落ちる：強さが 0 になったら、きしんで、上の車がいなくなってから
function m30Break(dt){const S=SK,v=S.v,B=M30B,H=KO().hw,C=M30C;if(S.ph<4&&!v.cr&&!v.dn)for(let i=0;i<6;i++){const K=m30K(i);if(v.hp[i]<=0&&K&&!K.st){v.cr=[i,0];hostEv('sk','k',i);this_();break;}}
  // 車両の砲や、ほかの理由で、いきなり落ちたときも、同じ終わり方
  if(S.ph<4&&!v.dn)for(let i=0;i<6;i++){const K=m30K(i);if(K&&K.st){v.cr=null;v.dn=i+1;v.dt=0;S.ev.push([2.2,()=>{if(SK.D&&!SK.end)skSay(11,{cut:1});}]);break;}}
  if(v.cr){v.cr[1]+=dt;const z=m30Z(v.cr[0]),t=v.cr[1];let on=false;const hit=c=>c.z-c.l<z+43&&c.z+c.l>z-43;for(let l=0;l<2;l++)if(B.Q[l].some(hit))on=true;if(t>5.2&&!on||t>20){for(let l=0;l<3;l++)B.Q[l]=B.Q[l].filter(c=>!hit(c));if(B.tk&&hit(B.tk)){B.tk=null;v.tp=1;v.ps=0;}m30Drop(v.cr[0]);}}
  // 落ちたあと：北にいた車が通りきるのを待つ。NEED 台をこえていれば、別の終わり方で作戦成功
  if(v.dn&&!S.end&&!v.lose){v.dt+=dt;const z=m30Z(v.dn-1);let n=0;for(let l=0;l<2;l++)for(const c of B.Q[l])if(!c.g&&c.z<z)n++;if(v.dt>7&&skQuiet()&&(!n||v.dt>70)){if(v.p>=C.NEED)skClose(12);else{v.lose=1;S.ev.push([2,()=>{if(SK.D&&G.state==='playing')endGame(false);}]);}}}
  function this_(){m30Creak();}}
function m30Creak(){const v=SK.v;if(!v.cr)return;const H=KO().hw,z=m30Z(v.cr[0]);m26Snd('kishimi',H.cx,7,z,1,90,1);}
// ---- 隊員：車線にいたら、路肩へよける。最後のバスのあいだは、バスの両わきを歩く
function m30Squad(dt){const S=SK,v=S.v,B=M30B,H=KO().hw;if(NET.guest)return;const c=S.ph===4&&v.sb>0&&v.sb<3?B.bus:null;if(c&&!v.h){v.h=1;NPCCMD.hold=true;}if(!c&&v.h){v.h=0;NPCCMD.hold=false;for(const n of npcs)n.hold=null;}
  let i=0;for(const n of npcs){if(!n.alive||n.wait)continue;const up=m30Up(n);if(c){const s=i&1?1:-1,z=c.z-3.4+(i>>1)*4.4;if(!n.hold)n.hold=n.pos.clone();n.hold.set(clamp(c.x+s*2.7,H.cx-6.4,H.cx+6.4),H.H,z);if(!up&&Math.hypot(n.pos.x-c.x,n.pos.z-z)>3){n.up=(n.up||0)+dt;if(n.up>2.5){n.up=0;n.pos.set(n.hold.x,H.H+.1,clamp(z+3,H.z0+2,H.z1-2));n.vel.set(0,0,0);}}}
    else if(up&&n.downT<=0&&S.ph<4){const d=n.pos.x-H.cx;if(Math.abs(d)<4.5)n.pos.x+=(d<0?-1:1)*dt*2.6;}i++;}
  if(!c)m27Men(dt);}
// ---- 装甲車を、階段の下の道へ
function m30Apc(){const C=M30C,c=VEH.list.find(v=>v.kind==='apc');if(!c)return;const D=vkD(c),[x0,z0]=C.CAR;let f=null;for(let r=0;r<26&&!f;r+=1.5)for(let i=0,n=r?Math.ceil(r*2.2):1;i<n&&!f;i++){const a=i/n*6.2832,x=x0+Math.sin(a)*r*.25,z=z0+Math.cos(a)*r;if(vkFree(x,z,Math.PI,D,VEH.list.filter(q=>q!==c)))f=[x,z];}if(f){c.pos.set(f[0],floorAt(f[0],f[1]),f[1]);c.yaw=c.turYaw=Math.PI;placeVeh(c);}}
SKD[30]={L:M30L,gm:{'2_1':'pt e','4_1':'- P','5_1':'go P','6_0':'- P','7_1':'pt e','8_1':'- P','9_0':'- P','10_0':'go P','11_1':'- P'},wave:[0,1,2,3,4],
 cnt(){return ['通った車',(SK.v.p|0)+'/'+M30C.N];},keep:K=>KO().hw.K.includes(K),
 st:()=>({p:0,hp:[100,100,100,100,100,100],ts:0,tz:0,tp:0,ps:0,sb:0,fl:0,cr:null,dn:0,w:0}),
 on(){const S=SK,C=M30C,B=M30B,H=KO().hw;S.v=this.st();Object.assign(M26,{on:true,D:this,ph:3,t:0,k:0,q:0,say:0,s0:0,ride:0,ev:[],heli:null,tr:[],je:0});
  Object.assign(B,{Q:[[],[],[]],tk:null,bus:null,ex:null,hd:null,fn:-1,hq:[5,5,5,5,5,5],cd:[0,0,0,0,0,0],tt:0,hk:0,hs:0,wv:0,cs:''});B.at.fill(0);m30Cars();m30Fill(150);
  const [dx,z]=C.S,y=H.H+.02;P.pos.set(H.cx+dx-(NET.guest?3:0),y,z);/* 参加する側は、このあと (3,-3) ずらされる。車線に出ないように、先に引いておく */P.yaw=.12;P.pitch=.02;if(!NET.guest)[[.2,5.2],[-.4,8.8],[.3,12.6],[-.2,16.4]].forEach(([a,b],i)=>{const n=npcs[i];if(!n||n.wait)return;n.pos.set(P.pos.x+a,y,P.pos.z+b);n.vel.set(0,0,0);n.floor=y;n.yaw=0;});
  m30Apc();this.goal();},
 off(){m26Off();m30Hide();SKT.L=[];if(SK.v.h){NPCCMD.hold=false;}M30B.bus=M30B.tk=M30B.ex=null;M30B.Q=[[],[],[]];},
 go(ph){const S=SK,v=S.v,B=M30B,C=M30C;S.k=0;if(ph===1)skSay(3);if(ph===2)skSay(4,{cut:1});if(ph===3)skSay(6,{cut:1});
  if(ph===4){skSay(7,{cut:1});this.bus();}},
 bus(){const B=M30B,C=M30C;let c=m30Find(C.N-1);if(!c){c=m30Car(C.N-1,C.BZ);B.Q[2].push(c);}m30Own(c);c.v=0;B.bus=c;B.hd=null;},
 // 虫：[秒, 種類, 数, 橋脚（-1 いちばん弱い、-2 その次、9 人をねらう）, 側（1 東、-1 西、0 どちらか）]。数は、難しさと人数で変わる
 W:[[[17,'ant',5,3,1],[20,'ant',3,3,-1],[39,'ant',6,2,-1],[42,'spider',2,2,1],[56,'ant',5,4,1],[68,'ant',5,1,-1]],
  [[1,'ant',7,5,1],[2,'ant',7,1,-1],[17,'acid',3,9,0],[24,'ant',6,2,1],[31,'wasp',4,9,0],[40,'beetle',1,4,-1],[48,'ant',7,0,1],[56,'spider',4,3,-1],[66,'ant',8,5,1],[78,'wasp',4,9,0],[86,'ant',8,1,-1],[98,'beetle',2,3,1]],
  [[1,'ant',5,-1,0],[9,'spider',3,8,0],[17,'ant',6,-1,0],[30,'ant',7,4,1],[32,'ant',6,0,-1],[44,'wasp',5,9,0],[52,'beetle',1,-1,0],[62,'ant',8,2,1],[64,'spider',4,2,-1],[78,'acid',4,9,0],[86,'ant',8,5,-1],[88,'ant',7,1,1],[104,'beetle',2,-1,0],[112,'ant',8,3,1]],
  [[1,'ant',10,-1,1],[3,'ant',9,-1,-1],[10,'acid',4,-1,1],[17,'beetle',2,-1,-1],[24,'spider',4,8,0],[30,'ant',8,-1,1],[44,'ant',8,-2,-1]],[]],
 pier(k){const v=SK.v,L=[0,1,2,3,4,5].filter(i=>{const K=m30K(i);return K&&!K.st;});if(!L.length)return -1;if(k>=0)return L.includes(k)?k:L[RND$()*L.length|0];L.sort((a,b)=>v.hp[a]-v.hp[b]);return L[Math.min(L.length-1,-k-1)];},
 bugs(){const S=SK,v=S.v,T=this.W[Math.min(S.ph,4)],B=M30B;while(S.k<T.length&&S.t>=T[S.k][0]){const [,k,n,i,s]=T[S.k++];
   if(i===8){const L=m26Lead();if(m30Up(L))m30Hop(k,skN(n),clamp(L.pos.z-24,-250,250));else m30Foe(k,skN(n),this.pier(-1),0);}else if(i===9){const L=m26Lead();for(const e of skFoe(k,skN(n),rand(-1.3,1.3),62))e.aggro=true;}
   else{const q=this.pier(i);if(q>=0)m30Foe(k,skN(n),q,s);}}},
 waves(dt){const S=SK,v=S.v,C=M30C,B=M30B,H=KO().hw;if(!H)return;m30Break(dt);if(v.dn)return;this.bugs();
  if(!v.s0&&S.T>4.5){v.s0=1;skSay(0);}
  if(!v.s1&&S.T>19&&B.at.some(a=>a>0||S.T>27)){v.s1=1;skSay(1,{cut:1});}
  if(!v.s2&&v.hp.some(h=>h<58)&&skQuiet()){v.s2=1;skSay(2);}
  // トラック：となりの車線が空いた時に、すべり始める
  if(!B.tk&&!(v.ts>0)&&S.ph<3){const c=m30Find(C.TK);if(c&&c.z<C.TZ){const l=B.Q[1-c.ln].some(q=>Math.abs(q.z-(c.z-6))<8.6);if(!l||c.z<C.TZ-10){m30Slide(c.z);hostEv('sk','t',Math.round(c.z*100)/100);skGo(2);}}}
  if(B.tk&&v.ts>=1.74&&v.tp<1){let n=0,m=0;for(const t of M26.men)if(m30Up(t)&&m30Box(B.tk,t.pos,_b30)<2.2){if(t===P||t===RP)n++;else m++;}v.ps=n+m;v.tp=Math.min(1,v.tp+dt*(n*.055+(n?m*.014:m*.006)));if(v.tp>=1){v.ps=0;m26Snd('piano',B.tk.x,H.H+1.5,B.tk.z,1,26,1);hostEv('sk','n');S.ev.push([3.6,()=>{if(SK.D&&!SK.end&&!SK.v.dn)skSay(5,{cut:1});}]);}}else v.ps=0;
  if(S.ph===0&&(v.p>=30||S.t>75))skGo(1);else if((S.ph===1||S.ph===2&&v.tp>=1)&&v.p>=C.N-50)skGo(3);else if(S.ph===3&&v.p>=C.N-1&&!v.cr)skGo(4);
  if(S.ph===4){const c=B.bus;if(!v.f0&&S.t>3.4){v.f0=1;if(!(v.fl>>5&1)){v.fl|=32;m30Drop(5);}}if(v.sb>=2&&!v.s9&&v.fl&16){v.s9=1;skSay(9);}
   if(c&&v.sb===2&&v.w<3&&c.z<[30,-50,-120][v.w]){v.w++;m30Hop('ant',skN(4),c.z-48);}}
  if(NET.host){if((v.sn=(v.sn||0)-dt)<=0){v.sn=.4;const q=[v.p,v.hp.map(h=>Math.round(h*10)/10),+v.tp.toFixed(2),v.ps];const k=JSON.stringify(q);if(k!==v.sq){v.sq=k;hostEv('sk','v',...q);}}if((v.qn=(v.qn||0)-dt)<=0){v.qn=2;hostEv('sk','c',[m30Pack(0),m30Pack(1),m30Tq(),B.N]);if(B.bus)hostEv('sk','w',+B.bus.x.toFixed(2),+B.bus.z.toFixed(1),+B.bus.v.toFixed(1));}}},
 ko(K,d,o){const v=SK.v,H=KO().hw;if(d>=1e5||!H.K.includes(K)||SK.ph>3)return false;if(d<45)return true;const k=K.k,q=i=>{const j=M30C.PI.indexOf(i);if(j>=0)v.hp[j]=Math.max(0,v.hp[j]-Math.min(26,d*.045)*(k&1?1:.35));};if(k&1)q((k-1)/2);else{q(k/2-1);q(k/2);}if(!(v.ks>SK.T)){v.ks=SK.T+25;skSay(13,{cut:0});}return true;},
 hit(e){if(e.pi===undefined)return;const off=q=>{q.run=null;q.nc=q.nr=0;q.bwind=q.cwind=0;if(!(q.charging>0))q.charging=0;q.aggro=true;q.alertT=0;q.retgt=0;};off(e);for(const q of enemies)if(!q.dead&&q.run===m30Run&&q!==e&&Math.hypot(q.pos.x-e.pos.x,q.pos.z-e.pos.z)<7&&RND$()<.3)off(q);},
 frame(dt){const B=M30B,S=SK,v=S.v,H=KO().hw;if(!H)return;m26SndLoad();m30SndLoad();m30Cars();const on=G.state==='playing'||G.state==='win';
  if(dt>0&&on){if(NET.guest)this.pull(dt);m30Flow(dt);if(v.ts>0)m30Truck(dt);m30Bus(dt);m30Count();m30Fx(dt);m30Snd(dt);if(NET.guest&&v.cr)v.cr[1]+=dt;
   if(!VEH.cur)m30Push(P.pos,.48);for(const n of npcs)if(n.alive)m30Push(n.pos,.42);for(const e of enemies)if(!e.dead&&!e.def.fly&&e.pos.y>H.H-1)m30Push(e.pos,e.r*.4);}
  if(G.state==='playing'){m30Squad(dt);this.goal();this.tags();}else SKT.L=[];
  m30Flare(dt);m30Crack();m30Win();m30Draw();},
 // 相方の画面：部屋を作った側の列へ、ゆっくり合わせる
 pull(dt){const k=Math.min(1,dt*.9);for(let l=0;l<2;l++)for(const c of M30B.Q[l])if(c.e){const m=c.e*k;c.z+=m;c.e-=m;if(Math.abs(c.e)<.02)c.e=0;}const b=M30B.bus;if(b&&b.e){const m=b.e*k;b.z+=m;b.e-=m;}},
 fit(A){if(Array.isArray(A))for(let l=0;l<2;l++){const L=m30List(A[l]);if(L.length||M30B.Q[l].length<4)m30Line(l,L,A[2],true);if(Array.isArray(A[3]))M30B.N[l]=A[3][l]|0;}},
 // 目じるし：バス → トラック → いちばん危ない橋脚 → なし。高さがちがえば、階段
 goal(){const S=SK,v=S.v,B=M30B,C=M30C,H=KO().hw,M=M26,up=m30Deck(P);let g=null;const st=to=>{const s=m27Stair(P,to);return s?up?[s[0][0],s[0][1],'階段で下へ',H.H]:[s[1][0],s[1][1],'階段で高架へ']:null;};
  if(!S.end&&!v.dn){if(S.ph===4){const c=B.bus;if(c&&v.sb<3){if(!up)g=VEH.cur?null:st(c.z);else if(m27Gap(P.pos.z,c.z))g=st(P.pos.z);else if(v.sb===0)g=[c.x,c.z-c.l-5,'最後のバスの前に立つ',H.H];else if(!(B.ldD<46))g=[c.x,c.z-c.l-9,'バスの前へ',H.H];else g=[H.cx,C.END-26,'北へ歩け',H.H];}}
   else if(B.tk&&v.ts>=1.74&&v.tp<1)g=up?[B.tk.x,B.tk.z,'トラックを押せ '+Math.min(99,v.tp*100|0)+'%',H.H]:VEH.cur?null:st();
   if(!g&&S.ph<4){let b=-1,m=1e9;for(let i=0;i<6;i++){const K=m30K(i);if(!K||K.st||!B.at[i])continue;const q=v.hp[i]-B.at[i]*3;if(q<m){m=q;b=i;}}if(b>=0)g=up?st():[H.cx,m30Z(b),'橋脚を守れ'];}}
  // 自分が車線に立っていて、すぐ後ろの車が止まっている：警笛と、路肩への目じるし
  let bl=null;if(up&&S.ph<4&&!S.end&&!v.cr&&!(B.tk&&v.tp<1))for(let l=0;l<2&&!bl;l++)if(Math.abs(P.pos.x-m30X(l))<1.75)for(const c of B.Q[l]){const f=c.z-c.l-P.pos.z;if(f>0&&f<6&&c.v<.4){bl=c;break;}}
  if(!bl)B.bl=0;else if(!B.bl)B.bl=S.T;else if(S.T-B.bl>1.4){g=[H.cx+(P.pos.x<H.cx?-6.3:6.3),P.pos.z,'車線をあけろ',H.H];if(S.T>(B.hk2||0)){B.hk2=S.T+rand(4,7);m26Snd('klaxon',bl.x,H.H+1,bl.z,.6,40,rand(.92,1.08));}}
  if(!g){if(M.goal)skGoal(null);return;}if(!M.goal)skGoal(0,0,'');Object.assign(M.goal,{x:g[0],z:g[1],k:g[2],y:g[3]||0});},
 // 札：傷んだか、虫の付いた橋脚と、押すトラック
 tags(){const S=SK,v=S.v,B=M30B,H=KO().hw,L=SKT.L,up=m30Deck(P);let n=0;const put=(x,y,z,t,q,hot)=>{const a=L[n]||(L[n]={});n++;a.x=x;a.y=y;a.z=z;a.t=t;a.v=q;a.hot=hot;a.a=1;};
  if(S.ph<4&&!S.end){const T=[];for(let i=0;i<6;i++){const K=m30K(i);if(!K||K.st||!(B.at[i]>0||!up&&(v.hp[i]<35||v.hp[i]<99.5&&Math.abs(P.pos.z-m30Z(i))<46)))continue;T.push(i);}if(up){T.sort((a,b)=>v.hp[a]-B.at[a]*3-v.hp[b]+B.at[b]*3);T.length=Math.min(T.length,2);}for(const i of T)put(H.cx,up?H.H+1.1:4.7,m30Z(i),'橋脚',v.hp[i]/100,B.at[i]>0||v.cr&&v.cr[0]===i);}
  if(B.tk&&v.ts>=1.74&&v.tp<1&&up)put(B.tk.x,H.H+3.3,B.tk.z,'押す',v.tp,0);L.length=n;},
 save(){const r=(x,k)=>Math.round(x*k)/k,B=M30B,v=JSON.parse(JSON.stringify(SK.v));delete v.sq;v.h=0;return {v,cq:[m30Pack(0),m30Pack(1)],tq:m30Tq(),nx:B.N.slice(),ow:B.Q[2].map(c=>[c.i,r(c.x,100),r(c.z,10),r(c.yaw,100)]),ru:enemies.filter(e=>!e.dead).map(e=>e.run===m30Run?[e.pi,e.se]:null)};},
 load(R,nt){const S=SK,B=M30B,C=M30C;S.v=Object.assign(this.st(),S.v);const v=S.v;if(!Array.isArray(v.hp)||v.hp.length!==6)v.hp=[100,100,100,100,100,100];B.Q=[[],[],[]];B.tk=B.bus=null;if(Array.isArray(R.cq))for(let l=0;l<2;l++)m30Line(l,m30List(R.cq[l]),R.tq,false);if(Array.isArray(R.nx))B.N=[R.nx[0]|0,R.nx[1]|0];
  B.Q[2]=[];B.tk=B.bus=null;if(Array.isArray(R.ow))for(const q of R.ow){const c=m30Car(q[0]|0,+q[2]);c.x0=m30Car(q[0]|0,0).x;c.x=+q[1];c.yaw=+q[3];c.v=0;c.g=1;if(q[0]===C.TK)B.tk=c;else{B.bus=c;c.g=c.z<C.GATE?1:0;c.yw=Math.PI-c.yaw;}B.Q[2].push(c);}
  if(S.ph===4&&!B.bus)this.bus();B.hd=v.sb>0?P:null;if(v.sb>=2)v.nl=0;const L=Array.isArray(R.ru)?R.ru:[];let i=0;if(!NET.guest)for(const e of enemies)if(!e.dead){const q=L[i++];if(Array.isArray(q)&&q[0]>=0&&q[0]<6){m30Set(e,q[0]|0);if(e.run)e.se=q[1]|0;}}
  B.hq=v.hp.map(h=>Math.ceil(h/20));B.fn=-1;if(v.fl)for(let k=0;k<6;k++)if(v.fl>>k&1&&!NET.guest){const K=m30K(k);if(K&&!K.st)S.ev.push([.6,()=>m30Drop(k)]);}this.goal();},
 ev(k,a){const v=SK.v,B=M30B;if(k==='v'){[v.p,v.hp,v.tp,v.ps]=a;}else if(k==='c')this.fit(a[0]);else if(k==='t')m30Slide(+a[0]);else if(k==='k'){v.cr=[a[0]|0,0];m30Creak();}else if(k==='n'){v.tp=1;if(B.tk)m26Snd('piano',B.tk.x,KO().hw.H+1.5,B.tk.z,1,26,1);}else if(k==='b'){if(!B.bus)this.bus();v.sb=a[0]|0;v.bt=0;B.bus.x=+a[1];B.bus.z=+a[2];m30Sb(v.sb);}else if(k==='w'&&B.bus){const d=+a[1]-B.bus.z;if(Math.abs(d)>12){B.bus.z+=d;B.bus.e=0;}else B.bus.e=d;B.bus.x=+a[0];B.bus.v=+a[2];}},
 bgm(){const S=SK,v=S.v;if(v.dn||S.ph===4)return 'silence';if(S.ph===0&&S.T<19)return 'silence';return S.ph===3?'battle':'crisis';},
 drop:.5,
 chat:k=>!!M28K[k]};
// ================= ゲームへのつなぎ =================
{const w=(f,g)=>g(f),is=()=>SK.D===SKD[30];
 rayWorld=w(rayWorld,f=>function(o,d,a,b,s){const h=f(o,d,a,b,s);if(is()&&h.t>1){const t=m30Ray(o,d,a,h.t);if(t<h.t){h.t=t;h.kind=M30K;h.obj=null;h.n=_m30h.clone();}}return h;});
 hitNormal=w(hitNormal,f=>function(h,p,n){return h.kind===M30K?n.copy(h.n):f(h,p,n);});
 bulletHole=w(bulletHole,f=>function(h,p,b){if(h.kind!==M30K)f(h,p,b);});
 duSurf=w(duSurf,f=>function(h,p){return h.kind===M30K?DUC.iron:f(h,p);});
}
