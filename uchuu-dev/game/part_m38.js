// ================= 作戦 38「本部移転」 =================
// 月のない夜の森。灯りを消した車列五台を、林道ぞいに、北の峠の向こうへ通す。虫は闇にまぎれて見えない。見えるのは、動いている物だけを拾う「印」（白：こちらに気づいていない、赤：気づいた）。撃つと、銃の火で、一瞬だけ森が見える
// 地形は、この作戦だけの物（m38Y）：ふつうの森の地面を、道の所だけならして、両わきに溝を掘る。北に峠。南（z +）が始まり、北（z −）が出口
const M38L=[];/*M38L*/
// 道：W 幅の半分、Z0・Z1 の間に続く。WP 道の広い所（西へ広がる。[南の端, 北の端, 広がり]）、TOP 峠の頂上の z、CL 木を切った空き地（[z, 東西の半径, 南北の半径]）
const M38C={W:2.75,Z0:344,Z1:-344,WP:[8,-76,3.5],TOP:-226,CL:[-206,33,31],ST:214,V:3.5,END:-262,OC:-24,AM:-150,IN:78,IQ:58,EY:1.35}; // V 車列の速さ、END 峠の向こうで車が見えなくなる z、OC 三号車が落ちる z、AM 待ち伏せの手前で止まる z、IN・IQ 印の届く広さ（自分から、車から）、EY 目が慣れたあとの明るさ
const M38B={up:0,fr:0};
function m38Is(){const m=MISSIONS[stageIdx];return !!(m&&m.sk===38);}
const m38X=z=>30*Math.sin(z/95+.5)+9*Math.sin(z/37+2.1),m38D=z=>.315789*Math.cos(z/95+.5)+.243243*Math.cos(z/37+2.1); // 道のまん中の x と、その傾き
const m38Wl=z=>{const [a,b,w]=M38C.WP;return M38C.W+w*tstep_(-a-9,-a+9,-z)*(1-tstep_(-b-9,-b+9,-z));}; // 西側の幅（道の広い所だけ大きい）
// ---- 自然の地面。2m ごとの表にしておく（B.g）
function m38Hill(x,z){const q=-z;if(q<134)return 0;const d=(x-m38X(z))/72;return (13+8*(1-Math.exp(-d*d)))*tstep_(134,226,q)*(1-tstep_(236,328,q))*(1-tstep_(290,340,Math.abs(x)));}
function m38N0(x,z){const m=MAP,e=1-tstep_(m-48,m-14,Math.max(Math.abs(x),Math.abs(z)));return (7.5*(NAT.fbm(x/96+3.1,0,z/96+1.7,4)-.5)*2+1.2*(NAT.fbm(x/21,1,z/21,2)-.5)*2)*e+m38Hill(x,z);}
function m38Grid(){const B=M38B,S=B.S=MAP+72,n=B.n=S+1,g=B.g=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)g[j*n+i]=m38N0(-S+i*2,-S+j*2);
  const m=B.m=S+1,a=new Float32Array(m),R=B.R=new Float32Array(m);for(let i=0;i<m;i++){const z=-S+i*2;a[i]=m38Nat(m38X(z),z);}for(let i=0;i<m;i++){let s=0,w=0;for(let k=-9;k<=9;k++){const j=Math.min(m-1,Math.max(0,i+k)),q=10-Math.abs(k);s+=a[j]*q;w+=q;}R[i]=s/w;}}
function m38Nat(x,z){const B=M38B,n=B.n,fx=Math.min(n-1.001,Math.max(0,(x+B.S)*.5)),fz=Math.min(n-1.001,Math.max(0,(z+B.S)*.5)),i=fx|0,j=fz|0,u=fx-i,v=fz-j,o=j*n+i,g=B.g;return (g[o]*(1-u)+g[o+1]*u)*(1-v)+(g[o+n]*(1-u)+g[o+n+1]*u)*v;}
const m38H=z=>{const B=M38B,f=Math.min(B.m-1.001,Math.max(0,(z+B.S)*.5)),i=f|0;return B.R[i]+(B.R[i+1]-B.R[i])*(f-i);}; // 道のまん中の高さ
// 道のふちからの遠さ（道の上は 0 より小さい）。o があれば [道のまん中からの横（東が +）, いちばん近い道の z] を入れる
function m38A(x,z,o){const dx=x-m38X(z),k=m38D(z),L=Math.sqrt(1+k*k),d=dx/L,zz=z+dx*k/(L*L);if(o){o[0]=d;o[1]=zz;}return Math.abs(d)-(d<0?m38Wl(zz):M38C.W);}
const _m38o=[0,0];
// 溝：ふちから .35〜2.45m、深さ .9m
const m38Mz=a=>a<=.35||a>=2.45?0:-.9*Math.pow(Math.sin((a-.35)/2.1*Math.PI),.75);
function m38Y(x,z){const dx=x-m38X(z);if(dx>24||dx<-28)return m38Nat(x,z);const a=m38A(x,z,_m38o);if(a>11)return m38Nat(x,z);const h=m38H(_m38o[1]);if(a<=0){const q=_m38o[0]/M38C.W;return h+.06*Math.max(0,1-q*q)-.035*Math.max(0,1-Math.abs(Math.abs(_m38o[0])-.9)/.34);}
  const k=tstep_(2.3,10,a);return h-.03*Math.min(1,a/.35)+m38Mz(a)+(k>0?(m38Nat(x,z)-h)*k:0);}
// 粗い地面：道と溝の所は沈めて、細かい形（m38Michi）にゆずる
const m38G=(x,z)=>{const dx=x-m38X(z);if(dx>24||dx<-28)return m38Nat(x,z);const a=m38A(x,z);return a<8.6?m38Y(x,z)-1.6:m38Y(x,z);};
// 道の上の長さ s ⇔ 場所。s は南の端（Z0）から北へ。1m ごとの表
function m38Tab(){const B=M38B,T=B.T=[];let z=M38C.Z0;while(z>M38C.Z1){T.push([m38X(z),z]);const k=m38D(z);z-=1/Math.sqrt(1+k*k);}B.L=T.length-1;}
function m38At(s,l,o){const T=M38B.T,f=Math.min(T.length-1.001,Math.max(0,s)),i=f|0,u=f-i,a=T[i],b=T[i+1],x=b[0]-a[0],z=b[1]-a[1],L=Math.hypot(x,z)||1;o[0]=a[0]+x*u-z/L*(l||0);o[1]=a[1]+z*u+x/L*(l||0);o[2]=Math.atan2(x,z);return o;} // l：進む向きの右が +
const m38S=z=>{const T=M38B.T;let a=0,b=T.length-1;while(b-a>1){const m=a+b>>1;if(T[m][1]>z)a=m;else b=m;}return a+(T[a][1]-z)/Math.max(.01,T[a][1]-T[b][1]);}; // 道の上の、その z の長さ
// ---- 木。道から近い所は空け、両わきには、道ぞいに並べる。峠の手前に、木を切った空き地
function m38Aki(x,z,r){const C=M38C,a=m38A(x,z);if(a<r)return true;const c=C.CL,q=Math.hypot((x-m38X(c[0]))/(c[1]+r-3),(z-c[0])/(c[2]+r-3));if(q<1)return true;if(z>-84&&z<18&&x<m38X(z)&&a<r+2.5)return true;return z>C.ST+14&&a<r+3.5;}
function m38Ki(){const E=MAP-6,put=(x,z,s0,s1,r)=>{const con=RND$()<.62,s=rand(s0,s1);if(m38Aki(x,z,(con?3.0:3.6)*Math.min(1.15,s)+r))return;const v=rand(.74,1.08);bk(con?'conifer':'broad',x,z,rand(0,6.28),s,new THREE.Color(v,v*(con?1:rand(.95,1.08)),v));};
  rs(3801);const N=HQ?1500:720;for(let i=0;i<N;i++)put(rand(-E,E),rand(-E,E),.85,1.5,.4);
  rs(3802);for(let z=E+30;z>-E-30;z-=HQ?4.4:6.2)for(const q of [-1,1]){const a=2.6+Math.pow(RND$(),1.4)*11,k=m38D(z),L=Math.sqrt(1+k*k),d=q*((q<0?m38Wl(z):M38C.W)+a+1.6),zz=z+rand(-1.6,1.6);put(m38X(zz)+d/L,zz-d*k/L,.95,1.5,0);}
  rs(3803);for(let i=0;i<(HQ?34:20);i++){const a=rand(0,6.28),q=Math.sqrt(RND$())*.94,c=M38C.CL,x=m38X(c[0])+Math.sin(a)*q*c[1],z=c[0]+Math.cos(a)*q*c[2];if(m38A(x,z)<1.6)continue;bk('stump',x,z,rand(0,6.28),rand(.75,1.3));}
  for(const [u,v,k,y] of [[-20,10,'lpile',.3],[-24,-6,'lpile',1.2],[17,13,'lpile',-.4],[22,-9,'flog',.8],[-13,-17,'flog',2.2],[13,-20,'flog',-.5],[-28,18,'flog',1.9],[9,24,'lpile',.1]]){const c=M38C.CL,x=m38X(c[0])+u,z=c[0]+v;if(m38A(x,z)>2.8)bk(k,x,z,y,rand(.9,1.1));}
  rs(3804);for(let i=0;i<(HQ?22:12);i++){let x,z,t=0;do{x=rand(-E+20,E-20);z=rand(-E+20,E-20);}while(t++<20&&m38Aki(x,z,9));const s=rand(2,5);addRock(x,z,s*rand(.8,1.4),s*rand(.5,.9),s*rand(.8,1.4),false,false);}
  rs(3805);for(let i=0;i<(HQ?30:18);i++){const x=rand(-E,E),z=rand(-E,E);if(!m38Aki(x,z,3))bk(RND$()<.5?'stump':'flog',x,z,rand(0,6.28),rand(.8,1.2));}}
// ---- 道の面。まわりの地面と同じ材質に、砂利、車輪の跡、溝の土を足す
const M38V=[.35,.8,1.25,1.7,2.1,2.5,3.6,5.2,7.2,9.2,10.9];
function m38Mat(){const b=groundMesh.material,m=b.clone();m.onBeforeCompile=sh=>{b.onBeforeCompile(sh);sh.uniforms.nGv=nxTex('gv');sh.uniforms.nGw=nxTex('gvn');sh.vertexShader='attribute vec2 aR;varying vec2 vR;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvR=aR;');
   sh.fragmentShader='uniform sampler2D nGv,nGw;varying vec2 vR;\n'+sh.fragmentShader.replace('diffuseColor.rgb*=c;nGN=',`
  {vec3 q=texture2D(nGv,vWg.xz*.37).rgb,qn=texture2D(nGw,vWg.xz*.37).rgb,q2=texture2D(nGv,vWg.xz*.083+.4).rgb;q*=q;float h=qn.b-.5,r=1.-smoothstep(-.35,.45,vR.x+h*.9),t=smoothstep(.44,.10,abs(abs(vR.y)-.90)+h*.20)*r,gr=smoothstep(.55,.15,abs(vR.y)+h*.5)*r*smoothstep(.30,.62,q2.g+h*.3);
   vec3 k1=q*vec3(1.50,1.44,1.33)*(.72+.55*q2.g);k1=mix(k1,k1*vec3(.66,.62,.57)+.006,t*.75);k1=mix(k1,g*.8,gr*.6);float mz=smoothstep(.30,.9,vR.x)*(1.-smoothstep(1.9,2.9,vR.x));c=mix(c,c*vec3(.50,.47,.43),mz*.8);c=mix(c,k1,r);an=mix(an,qn,r);k*=1.-r;p*=1.-r;}
  diffuseColor.rgb*=c;nGN=`);};m.customProgramCacheKey=()=>'m38michi';return m;}
function m38Michi(){const B=M38B,mt=m38Mat(),C=M38C,step=1.5,rows=[];for(let z=C.Z0;z>=C.Z1;z-=step)rows.push(z);const per=Math.ceil((rows.length-1)/7);
  for(let q=0;q*per<rows.length-1;q++){const R=rows.slice(q*per,(q+1)*per+1),P=[],N=[],A=[],I=[];let nc=0;for(const z of R){const k=m38D(z),L=Math.sqrt(1+k*k),wl=m38Wl(z),D=[...M38V.slice().reverse().map(v=>-wl-v),-wl,-wl*.66,-1.25,-.9,-.45,0,.45,.9,1.25,2.1,C.W,...M38V.map(v=>C.W+v)];nc=D.length;
      D.forEach((d,i)=>{const x=m38X(z)+d/L,zz=z-d*k/L,e=i===0||i===nc-1,y=m38Y(x,zz),hx=(m38Y(x+.25,zz)-m38Y(x-.25,zz))*2,hz=(m38Y(x,zz+.25)-m38Y(x,zz-.25))*2,l=Math.hypot(hx,1,hz);P.push(x,e?y-.3:y,zz);N.push(-hx/l,1/l,-hz/l);A.push(Math.abs(d)-(d<0?wl:C.W),d);});}
    for(let i=0;i+1<R.length;i++)for(let j=0;j+1<nc;j++){const o=i*nc+j;I.push(o,o+1,o+nc,o+1,o+nc+1,o+nc);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setAttribute('aR',new THREE.Float32BufferAttribute(A,2));g.setIndex(I);g.computeBoundingSphere();const m=shade(new THREE.Mesh(g,mt),false,true);m.userData.ko=m.userData.cw=1;m.name='michi38';worldGroup.add(m);}}
// ---- 組み立て（genForest の代わり）
function m38Gen(){const B=M38B;m38Grid();m38Tab();terrOn('forest');setGround('forest');TERR.f=m38Y;terrPhys();nrSlope();Object.assign(BOUNDS,{x0:-MAP+4,x1:MAP-4,z0:-292,z1:292});
  nxDefs();for(let z=M38C.Z0;z>M38C.Z1;z-=1.5)NXG.P.push([m38X(z),z,M38C.W-.2]);m38Ki();m38Michi();B.up=1;
  const R=mulberry32(3838),E=MAP-16,sp=r=>{let x,z,t=0;do{x=(R()*2-1)*E;z=(R()*2-1)*E;}while(t++<30&&m38A(x,z)<r);return [x,z];};
  // 道ばたの石と花。大きい石は溝の外
  nxStones(HQN?360:180,()=>{const z=(R()*2-1)*E,q=R()<.5?-1:1,a=.1+R()*R()*9,k=m38D(z),L=Math.sqrt(1+k*k),d=q*((q<0?m38Wl(z):M38C.W)+a);return [m38X(z)+d/L,z-d*k/L,a<2.6?.05+.10*R():.10+.34*R()*R()];},R);nxCards('flower',HQN?300:150,()=>{const [x,z]=sp(4.5);return [x,z];},R);
  genForestEdge();}
// ---- 遠くの景色。南だけ低くして、街の灯りが見えるようにする
function m38Far(){const T=[],q0=MAP+52,o={q0,r1:2100,rock:.70,top:190,tint:[.20,.33,.13],h:(x,z,q,r)=>fsm(6,420,q)*(250*fridge(x,z,470,1.7)+74*NAT.fbm(x/200+5,0,z/200,4))*(1-.25*fsm(1300,2100,r))*(1-.97*fsm(.30,.78,z/Math.max(r,1)))-1.5+1.5*fsm(0,30,q)};
  const N=HQN?3200:1500;for(let i=0;i<N;i++){const s=FR()*4|0,q=22+Math.pow(FR(),1.7)*330,u=fr(-1,1)*(MAP+q),v=MAP+q,x=s===0?u:s===1?u:s===2?v:-v,z=s===0?v:s===1?-v:u;T.push([x,farHillY(o,x,z)-.3,z,fr(.85,1.5),FR()<.68?FR()*3|0:3+(FR()*5|0)]);}
  farHillMesh(o);farTrees(T);}
// ---- 南の遠くの、街の灯り
function m38Machi(){const B=M38B;if(!B.mc){const R=mulberry32(97),n=900,P=[],C=[],S=[];for(let i=0;i<n;i++){const u=(R()+R()+R()-1.5)/1.5,a=u*.62+.05,r=1750+R()*260,c=Math.exp(-u*u*5),h=R()<.35*c?6+R()*R()*(20+120*c):2+R()*9,k=R();P.push(Math.sin(a)*r,h+2,Math.cos(a)*r);const q=k<.56?[1,.74,.42]:k<.80?[1,.90,.72]:k<.93?[.72,.86,1]:k<.975?[1,.18,.10]:[.35,1,.62],v=.35+.9*R()*R();C.push(q[0]*v,q[1]*v,q[2]*v);S.push(R());}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('s',new THREE.Float32BufferAttribute(S,1));
   const V='\n#ifdef VRLIT\n c=pow(max(c,0.),vec3(.4545))*.9;\n#endif\n',m=B.mc=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:THREE.AdditiveBlending,uniforms:{k:{value:1},t:{value:0},p:{value:1}},vertexShader:'attribute vec3 color;attribute float s;uniform float k,t,p;varying vec3 vC;void main(){vC=color*k*(.82+.18*sin(t*(1.+s*3.)+s*60.));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=p*(1.3+1.5*s);}',
    fragmentShader:'varying vec3 vC;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;vec3 c=vC*(1.-r);'+V+'gl_FragColor=vec4(c,1.);}'}));m.frustumCulled=false;m.renderOrder=1.2;m.name='machi38';m.raycast=()=>{};scene.add(m);
   // 街の上の、うすい明かり
   const h=B.mg=new THREE.Mesh(new THREE.PlaneGeometry(2600,520),new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:THREE.AdditiveBlending,uniforms:{k:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float k;varying vec2 u;void main(){float x=u.x*2.-1.,y=u.y;float a=exp(-x*x*3.6)*pow(1.-y,2.6)*smoothstep(1.,.72,abs(x));vec3 c=vec3(.95,.66,.38)*a*.070*k;'+V.replace('.9;','.5;')+'gl_FragColor=vec4(c,1.);}'}));h.position.set(100,256,1990);h.rotation.y=Math.PI;h.frustumCulled=false;h.renderOrder=1.1;h.name='akari38';h.raycast=()=>{};scene.add(h);}
  B.mc.visible=B.mg.visible=true;}
function m38MachiOff(){const B=M38B;for(const k of ['mc','mg'])if(B[k]){scene.remove(B[k]);B[k].geometry.dispose();B[k].material.dispose();B[k]=null;}}
// ================= 車列 =================
// B.Q の車：i 番号、k 種類、s 道の上の長さ、d 道のまん中からの横（進む向きの右が +）、v 速さ、l・w 長さと幅の半分、h 強さ（100 から）、st 0 列、1 溝に落ちている、2 こわれた、3 峠をこえた、x,y,z,yaw,tp,tr 場所と傾き、lt 灯り（0 消灯、1 点灯）、no いま立てている音の届く広さ
// 0 偵察車と 4 装甲車は、ほんものの車両（VEH.list。c.V）を、場所だけ動かす。装甲車は、人が乗れば自由に走れて、降りると列にもどる
const M38T=[['scout',2.52,1.08,.46],['hiace',2.25,.85,.32],['truck',3.3,1.1,.45],['truck',3.3,1.1,.45],['apc',3.75,1.42,.565]];
const M38N=['先頭の偵察車','指揮車','三号車','四号車','装甲車'];
const _m38a=[0,0,0],_m38b=[0,0],_m38m=new M4(),_m38q=new Q(),_m38e=new THREE.Euler(),_m38v=new V3(),_m38w=new V3(),_m38s=new V3();
function m38Retsu(s0){const B=M38B;B.Q=M38T.map(([k,l,w,r],i)=>({i,k,l,w,r,s:s0-i*13.5,d:0,v:0,h:100,st:0,x:0,y:0,z:0,yaw:Math.PI,tp:0,tr:0,ro:0,lt:1,no:0,bk:0,bt:0,fs:0,V:null,free:0}));for(const c of B.Q){if(c.i===0||c.i===4){c.V=VEH.list.find(v=>v.kind===c.k&&!v.dead)||null;if(c.V)c.V.k38=c.i?0:1;}m38Pose(c,0);}}
// 車輪の下の地面から、車の高さと傾きを決める
function m38Pose(c,dt){const o=m38At(c.s,c.d,_m38a),k=dt>0?Math.min(1,dt*7):1;let q=o[2]+(c.dy||0);c.x=o[0];c.z=o[1];c.yaw+=Math.atan2(Math.sin(q-c.yaw),Math.cos(q-c.yaw))*k;const s=Math.sin(c.yaw),n=Math.cos(c.yaw),a=c.l*.62,b=c.w*.86,F=(u,w)=>m38Y(c.x+s*u+n*w,c.z+n*u-s*w),fl=F(a,b),fr=F(a,-b),bl=F(-a,b),br=F(-a,-b),y=(fl+fr+bl+br)/4,tp=Math.atan2((fl+fr-bl-br)/2,a*2),tr=Math.atan2((fl+bl-fr-br)/2,b*2);
  if(!(dt>0)){c.y=y;c.tp=tp;c.tr=tr;}else{c.y+=(y-c.y)*Math.min(1,dt*12);c.tp+=(tp-c.tp)*k;c.tr+=(tr-c.tr)*k;}}
// 車の箱の中での場所 [横, 前後] と、はみ出しまでの長さ
function m38Box(c,x,z,o){const s=Math.sin(c.yaw),n=Math.cos(c.yaw),dx=x-c.x,dz=z-c.z;o[0]=dx*n-dz*s;o[1]=dx*s+dz*n;return Math.hypot(Math.max(0,Math.abs(o[0])-c.w),Math.max(0,Math.abs(o[1])-c.l));}
const m38Iru=c=>c.st<2; // まだ列にいる車
// 列の流れ（両方の画面で動かす）。前の車との間を見て、ゆっくり進む。v.go 1 なら進め、0 なら止まれ。道の上の人の手前で止まる
const m38Yoko=(x,z)=>{m38A(x,z,_m38o);return _m38o[0];}; // 道のまん中からの横（東が +。北へ進む車の右）
function m38Flow(dt){const B=M38B,C=M38C,v=SK.v,L=B.Q.filter(c=>c.st<2||c.st===3).sort((a,b)=>b.s-a.s),h2=B.Q[2];let a=null;
  // 赤い印の虫に取りつかれた車は、ゆっくりになる（c.mu は、車体のすぐそばの虫の数）：囲まれたまま、走って抜けることはできない
  if((B.mt=(B.mt||0)-dt)<=0){B.mt=.25;for(const c of B.Q)c.mu=0;for(const e of enemies){if(e.dead||e.def.fly||m38K(e)<1)continue;for(const c of L)if(c.st<2&&Math.abs(e.pos.x-c.x)+Math.abs(e.pos.z-c.z)<14&&m38Box(c,e.pos.x,e.pos.z,_m38b)<e.r*.62+1.6){c.mu++;break;}}}
  for(const c of L){const V=c.V;
    if(V&&!V.dead&&c.i===4&&(VEH.cur===V||coAboard(V))){c.free=1;c.off=0;c.x=V.pos.x;c.y=V.pos.y;c.z=V.pos.z;c.yaw=V.yaw;c.tp=c.tr=0;c.s=m38S(V.pos.z);c.d=m38Yoko(V.pos.x,V.pos.z);c.v=Math.max(0,V.spd);if(Math.abs(c.d)<3.4)a=c;if(!NET.guest&&c.st<2&&c.z<C.END&&Math.abs(c.d)<8){c.st=3;v.n++;}continue;}
    if(c.free){c.free=0;c.s=m38S(V.pos.z);c.d=m38Yoko(V.pos.x,V.pos.z);c.v=0;c.off=Math.abs(c.d)>12?1:0;}
    if(c.off)continue; // 森の中に置いていかれた装甲車
    if(c.st===1){m38Pose(c,dt);a=c;continue;}
    let v0=c.st===3?C.V*1.15:v.go?C.V:0;if(h2.st===1&&c.i<2&&c.st<2)v0=c.s<v.s2+30+(1-c.i)*13.5?C.V:0; // 三号車の前の二台は、引く場所をあける
    if(a&&v0>0){const g=a.s-a.l-c.s-c.l;v0=Math.min(Math.max(0,(g-5.2)*.55+(a.st===1?0:a.v)),C.V*1.2);}
    let td=0;if(c.st<2)for(const t of B.hito){const g=t.s-c.s-c.l-.5;if(g>-c.l*2-1&&g<10&&Math.abs(t.d-c.d)<c.w+1.1){if(t.p)td=clamp(t.d+(t.d>0?-1:1)*(c.w+.9),-1.6,1.6);if(Math.abs(t.d-c.d)<c.w+.55)v0=Math.min(v0,t.p?Math.max(.8,(g-1)*.6):2.2);}} // 人の手前でゆっくりになり、横をよけて通る（隊員は、自分でよける）
    if(c.mu&&c.st<2)v0=Math.min(v0,C.V*Math.max(.2,1-.27*c.mu));const k=clamp((v0-c.v)*1.5,-3.6,1.15);c.v=clamp(c.v+k*dt,0,6.5);if(v0===0&&c.v<.05)c.v=0;c.s+=c.v*dt;c.ro+=c.v*dt/c.r;c.bk+=((k<-.5||c.v<.2?1:0)-c.bk)*Math.min(1,dt*8);
    {const q=clamp(td-c.d,-1,1)*Math.min(1,c.v*.3);c.d+=q*dt*1.1;c.dy=-clamp(q*.22,-.3,.3);}
    m38Pose(c,dt);a=c;if(!NET.guest&&c.st<2&&c.z<C.END){c.st=3;v.n++;}}
  // ほんものの車両（偵察車と、だれも乗っていない装甲車）を、列の場所へ動かす
  for(const c of B.Q){const V=c.V;if(!V||V.dead||c.free||c.off)continue;V.wy=clamp(Math.atan2(Math.sin(c.yaw-V.yaw),Math.cos(c.yaw-V.yaw))/Math.max(dt,.001),-2,2);V.pos.set(c.x,c.y,c.z);V.yaw=V.turYaw=c.yaw;V.spd=c.v;V.st=0;V.pitch=0;}}
// ================= 虫 =================
// 気づいていない虫は、道すじ（m38Way）を歩く。e.g38 群れの番号、e.j38 その中の番号、e.k38 道すじの何番目の点へ向かっているか、e.w38 止まっている残りの秒、e.no38 気づきかけ（1 で気づく）、e.c38 ねらう車の番号、e.i38 印の濃さ、e.q38 見かけの速さ
// 道すじ：[道の上の長さ（基準 v.gs から）, 道のまん中からの横, そこで止まる秒]。群れ 1 先頭のすぐ前を横切る、2 車列の両わきを、すれ違って行く（途中で立ち止まり、印が消える）、3 甲虫、4 ななめに横切って、東の森を南へ、5 三号車のエンジンの音に寄って来る
const m38R=j=>{const x=Math.sin(j*12.9898+4.1)*43758.5453;return x-Math.floor(x);};
function m38Way(k,j){const r=m38R(j+k*37),q=j&1?1:-1,w=j>>1;
  if(k===1)return [[8+r*2,-50-j*8,0],[4,-22,0],[r*2-1,-6,0],[-1,7,0],[-5,26,0],[-14,84+j*2,0]];
  if(k===2){const e=-46+w*13-r*3;return [[66+w*9+r*4,q*(10+r*3),0],[Math.max(24,e+9),q*(8.4+r*1.2),0],[e,q*(7.6+r*1.2),6.2+r*2.4],[e-14,q*(8.4+r*2),0],[e-44,q*(16+r*6),0],[e-82,q*(44+r*12),0]];} // 先を行く虫ほど、奥で止まる（後ろから押さないように）
  if(k===3)return [[5+j*3,46+j*12,0],[2,20,0],[j*2,0,0],[-2,-20,0],[-14,-66,0]];
  if(k===4)return [[36-w*2+r*4,-50-j*6,0],[14+r*3,-24,0],[3+r*4,-4,0],[-7,10+r*2,0],[-28,15+r*4,0],[-62,22+r*5,0],[-120,62,0]];
  const a=q*(50+r*16);return [[-22+r*52,a,0],[-8+r*18,q*(26+r*5),0],[-4+r*9,q*(9+r*3),30]];}
const M38S=[0,4.3,5.4,3.6,5.0,6.2]; // 歩く速さ
function m38Way_(e,i){let W=e.p38;if(!W){W=e.p38=[];const g=SK.v.gs[e.g38]||0,L=m38Way(e.g38,e.j38);L.forEach(([s,d,w],q)=>{const a=L[q-1]||[s,d],n=q?Math.max(1,Math.ceil(Math.abs(s-a[0])/9)):1;for(let t=1;t<=n;t++){const u=t/n,o=m38At(clamp(g+a[0]+(s-a[0])*u,2,M38B.L-2),0,_m38a),D=a[1]+(d-a[1])*u;W.push([o[0]-Math.cos(o[2])*D,o[1]+Math.sin(o[2])*D,t===n?w:0]);}if(q===L.length-2)W.pa=W.length;});}return W[Math.min(i,W.length-1)];} // 道は曲がっているので、9m ごとに分けて、道にそって歩く。W.pa 番目から先は「通りすぎた」
const M38O=[0,null,0,0];
function m38Run(e,dt){const B=M38B,o=M38O,x=e.pos.x,z=e.pos.z;o[0]=0;o[1]=null;o[2]=o[3]=0;e.nc=1;let q=0,tx=0,tz=0;const fly=e.def.fly?.6:1;
  for(const m of B.men)if(m.t){const a=Math.hypot(m.x-x,m.z-z),R=(m.veh?17:m.v>1.5?12:2.7)*fly,k=1-a/R;if(k>q){q=k;tx=m.x;tz=m.z;}}
  for(const c of B.Q){if(c.st>1||c.off||c.free)continue;const R=c.st===1?c.no:c.v>.5?21:3.9,a=m38Box(c,x,z,_m38b),k=1-a/Math.max(R*fly,.1);if(k>q){q=k;tx=c.x;tz=c.z;}}
  e.no38=clamp((e.no38||0)+(q>0?dt*(.42+1.6*q):-dt*.3),0,1);if(e.no38>=1){m38Wake(e);return o;}
  if(e.no38>.34){if(!e.nh){e.nh=1;B.near=1;cry(e,false,.6);}o[1]=Math.atan2(tx-x,tz-z);e.vel.x*=Math.max(0,1-dt*8);e.vel.z*=Math.max(0,1-dt*8);return o;}e.nh=0; // 立ち止まって、こちらを向く
  let hp=99;for(const m of B.men)if(m.t)hp=Math.min(hp,Math.hypot(m.x-x,m.z-z));
  if(e.w38>0&&hp>4.6){e.w38-=dt;e.vel.x*=Math.max(0,1-dt*8);e.vel.z*=Math.max(0,1-dt*8);return o;}
  const p=m38Way_(e,e.k38),W=e.p38;let dx=p[0]-x,dz=p[1]-z;const l=Math.hypot(dx,dz)||1;e.y38=(e.y38||0)+dt; // y38：いまの目じるしへ向かっている秒。木や岩のうしろで回り続けたら、次へ進む（残った 1 匹のせいで、「進め」の合図が出なくなるため）
  if(l<(p[2]?1.6:4)||e.y38>6&&l<11||e.y38>15){e.y38=0;if(p[2]&&!e.s38&&hp>5.5){e.s38=1;e.w38=p[2];return o;}if(e.k38<W.length-1){e.k38++;e.s38=0;}else if(!p[2])e.gone26=1;return o;}
  dx/=l;dz/=l;if((e.ut=(e.ut||0)+dt)>1.6){if(Math.hypot(x-(e.ux||0),z-(e.uz||0))<1.6){e.un=(e.un||0)+1;e.v38=(e.un&1?1:-1)*(.7+.2*e.un);e.t38=1.3;if(e.un>5&&e.k38<W.length-1){e.k38++;e.un=0;}}else if(!(e.t38>0))e.un=0;e.ut=0;e.ux=x;e.uz=z;}
  if(e.t38>0){e.t38-=dt;const s=Math.sin(e.v38),c=Math.cos(e.v38),a=dx*c+dz*s;dz=dz*c-dx*s;dx=a;} // 木や岩に当たったら、少し横へ
  for(const n of M26.men){const a=x-n.pos.x,b=z-n.pos.z,h=Math.hypot(a,b),pl=n===P||n===RP,R=pl?7:5.5;if(h<R&&h>.1){const k=(R-h)/R*(pl?1.6:1.2),s=a*dz-b*dx>0?1:-1,X=dx;dx+=dz*s*k;dz-=X*s*k;if(pl&&h<4.6){const u=(4.6-h)*.9;dx+=a/h*u;dz+=b/h*u;}}} // 人は、横を通る（動かない人の、すぐそばまでは来ない）
  if(e.g38===2)for(const c of B.Q){if(c.st>1||c.off)continue;const h=m38Box(c,x,z,_m38b);if(h<5.4){const u=(5.4-h)*.6*(_m38b[0]<0?-1:1);dx+=Math.cos(c.yaw)*u;dz-=Math.sin(c.yaw)*u;}} // すれ違う虫は、車からも少し離れる
  const m=Math.hypot(dx,dz)||1;o[0]=M38S[e.g38]*(.94+.12*m38R(e.j38+9));o[2]=dx/m;o[3]=dz/m;return o;}
// 待ち伏せ：空き地のまわりに、じっと伏せている。動かないので、印が出ない
function m38Fuse(e,dt){const B=M38B,o=M38O,x=e.pos.x,z=e.pos.z;o[0]=0;o[1]=e.f38==null?e.yaw:e.f38;o[2]=o[3]=0;e.nc=1;e.vel.x*=Math.max(0,1-dt*8);e.vel.z*=Math.max(0,1-dt*8);if(!SK.v.am)for(const m of B.men)if(m.t&&Math.hypot(m.x-x,m.z-z)<(m.veh?20:13)){m38Rise();break;}return o;}
// 気づいた：半分は車へ、半分は人へ。30m までの仲間にも、少しおくれて伝わる（印が、順に赤くなる）
const m38Un=e=>e.run===m38Run||e.run===m38Fuse; // まだ気づいていない虫か
function m38Wake(e,q){if(e.dead||!m38Un(e))return;const B=M38B,v=SK.v;v.w=(v.w|0)+1;B.seen=1;e.no38=1;e.nc=0;e.w38=0;e.nh=0;const c=!e.def.fly&&((e.nid||e.j38||0)&1)?SK.v.am?m38Wake_(e):m38Chika(e.pos.x,e.pos.z,120):null;
  if(c){e.run=m38Kuruma;e.c38=c.i;e.at=0;e.bt=rand(.1,.6);e.aggro=true;e.alertT=0;cry(e,false,.5);}else{e.run=null;aggroOn(e);}
  if(!q)for(const n of enemies)if(n!==e&&!n.dead&&m38Un(n)){const d=Math.hypot(n.pos.x-e.pos.x,n.pos.z-e.pos.z);if(d<30)SK.ev.push([.25+d*.03+rand(0,.25),()=>m38Wake(n)]);}}
function m38Wake_(e){const L=m38Ato();return L.length?L[((e.nid||e.j38||0)>>1)%L.length]:null;} // 待ち伏せのあとの虫は、車列の全部の車へ分かれる（先頭に集まらない）
function m38Chika(x,z,R){let b=null,m=R;for(const c of M38B.Q){if(c.st>1||c.off)continue;const d=m38Box(c,x,z,_m38b);if(d<m){m=d;b=c;}}return b;}
// 車にかみつく虫。e.at 着いた、e.bt 次にかむまでの秒。弾が当たると、撃った人へ向かうことがある
function m38Kuruma(e,dt){const B=M38B,o=M38O,x=e.pos.x,z=e.pos.z;o[0]=0;o[1]=null;o[2]=o[3]=0;let c=B.Q[e.c38];if(!c||c.st>1||c.off||c.free){c=m38Chika(x,z,70);if(!c){e.run=null;e.aggro=true;e.bwind=0;return o;}e.c38=c.i;e.at=0;}
  const g=m38Box(c,x,z,_m38b),sx=_m38b[0]<0?-1:1,R=e.r*.62+.2,u=clamp(_m38b[1],-c.l*.8,c.l*.8),s=Math.sin(c.yaw),n=Math.cos(c.yaw),w=sx*(c.w+R),tx=c.x+s*u+n*w,tz=c.z+n*u-s*w,qx=tx-x,qz=tz-z,d=Math.hypot(qx,qz)||1,vx=s*c.v,vz=n*c.v;
  if(g>R+1.7){e.at=0;e.bwind=0;const f=Math.min(.6,d/Math.max(e.spd,1));let dx=qx+vx*f,dz=qz+vz*f;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;if((e.ut=(e.ut||0)+dt)>1.5){if(Math.hypot(x-(e.ux||0),z-(e.uz||0))<1.5){e.un=(e.un||0)+1;e.v38=(e.un&1?1:-1)*(.8+.2*e.un);e.t38=1.2;if(e.un>4){e.run=null;e.un=0;}}else if(!(e.t38>0))e.un=0;e.ut=0;e.ux=x;e.uz=z;}
    if(e.t38>0){e.t38-=dt;const a=Math.sin(e.v38),b=Math.cos(e.v38),X=dx*b+dz*a;dz=dz*b-dx*a;dx=X;}o[0]=e.spd*(d<5?.62:.95);o[2]=dx;o[3]=dz;return o;}
  o[1]=Math.atan2(-sx*n,sx*s);e.vel.x=clamp(qx*4,-4,4)+vx;e.vel.z=clamp(qz*4,-4,4)+vz;const T=e.type,hv=T==='beetle';
  if(e.stag>.1)e.bwind=0;else if(e.bwind>0){if((e.bwind-=dt)<=0){e.lunge=.7;e.bt=rand(.5,1.1)*(hv?2:1);m38Hurt(c,hv?11:T==='acid'?3.0:T==='spider'?2.0:2.5);}}else if((e.bt-=dt)<=0)e.bwind=hv?CHARGE_WIND*.7:BITE_WIND;return o;}
const M38DF=[.5,.7,.75,.75,.8];
// 1 台がへる速さには上限がある（c.bd。1 秒に 2.5 まで）：何匹に群がられても、100 から 0 まで、ふつうの難しさで 50 秒ほどかかるので、気づいてから助けに行ける
function m38Hurt(c,q){if(NET.guest||c.st>1||SK.end)return;{const t=SK.T,b=c.bd===undefined?7:Math.min(7,c.bd+Math.max(0,t-(c.bs||0))*2.5);q=Math.min(q,b);c.bd=b-q;c.bs=t;}if(!(q>0))return;c.h-=q*M38DF[Math.min(4,diffIdx)];c.ht=SK.T;if(c.V&&c.i===4){const V=c.V;V.hp=Math.min(V.hp,Math.max(1,V.maxhp*c.h/100));}if(c.h<=0)m38Kowa(c);}
// 車がこわれる：溝へ寄って、燃える。明るいので、少しあとに、まわりの群れを呼ぶ
function m38Kowa(c,net){if(c.st===2)return;const v=SK.v;c.st=2;c.h=0;c.v=0;c.tu=(c.i&1?-1:1)*3.2;if(net===2){c.ft=9;c.d=c.tu;if(!c.V)m38Pose(c,0);return;}c.ft=0;if(!net)hostEv('sk','b',c.i);const V=c.V;if(V){if(!net&&!V.dead)coDie(false,V);}else if(!net){_m38v.set(c.x,c.y+1.3,c.z);explode(_m38v.clone(),5,0,'veh');}
  if(!net){const n=M38B.Q.filter(q=>q.st===2).length;v.ko=n;if(n<3)skSay(n===1?18:19,{top:1});m38Yobi(c);}}
function m38Yobi(c){SK.ev.push([12,()=>{if(SK.D===SKD[38]&&!SK.end&&SK.ph!==3)m38Yobu(c.s,5);}]);}
// 音のした所へ、群れが来る（気づいていない形で、近づいてから気づく）
function m38Yobu(s,n){SK.v.gs[5]=s;const a=SK.v.yn=(SK.v.yn|0);m38Out(5,'ant',skN(n),a);SK.v.yn=a+20;}
function m38Out(k,type,n,j0){const v=SK.v,R=[];let al=0;for(const e of enemies)if(!e.dead)al++;n=Math.min(n,Math.max(0,Math.min(ALIVE_CAP,MOB?64:84)-al));for(let i=0;i<n;i++)R.push(m38One(k,(j0||0)+i,type,0));return R;}
function m38One(k,j,type,i,x,z){const t={g38:k,j38:j,p38:null},p=m38Way_(t,i);const e=spawnEnemy(type,x==null?clamp(p[0],-288,288):x,z==null?clamp(p[1],-288,288):z),n=m38Way_(t,i+1);e.yaw=Math.atan2(n[0]-e.pos.x,n[1]-e.pos.z);Object.assign(e,{aggro:false,alertT:0,run:m38Run,g38:k,j38:j,k38:i?i:1,p38:t.p38,w38:0,s38:0,no38:0,i38:0,nc:1,ut:0,ux:e.pos.x,uz:e.pos.z,un:0,t38:0});return e;}
// 待ち伏せの虫を、空き地のふちに置く（遠くて暗いうちに）
function m38Machi2(){const C=M38C,c=C.CL,T=[['ant',22],['acid',5],['spider',5],['beetle',1.2]];const D=Math.min(4,diffIdx);let j=0;for(const [t,n0] of T){const n=Math.min(skN(n0),t==='ant'?[38,38,34,28,26][D]:t==='beetle'?[3,3,3,2,2][D]:[9,9,8,7,7][D]);for(let i=0;i<n;i++,j++){const a=j*2.39996+.4,q=.62+.34*m38R(j+300),x=m38X(c[0])+Math.sin(a)*c[1]*q,z=c[0]+Math.cos(a)*c[2]*q;if(m38A(x,z)<3.2)continue;m38Fu(t,x,z);}}}
function m38Fu(t,x,z){const e=spawnEnemy(t,x,z);Object.assign(e,{aggro:false,alertT:0,run:m38Fuse,nc:1,no38:0,i38:0,g38:6,j38:0});e.f38=e.yaw=Math.atan2(m38X(-170)-x,-170-z);return e;}
function m38Rise(){const v=SK.v;if(v.am)return;v.am=1;v.wt=1.4;hostEv('sk','a');}
// 立ち上がった虫が、近い順に襲ってくる。同時に来る数には上限がある（難しさごと）：残りは、印を出したまま空き地のふちで待ち、前の虫が減ると来る。返す数は、まだ待っている虫
const M38PK=[24,28,24,16,15];
function m38Tugi(dt){const v=SK.v,F=[];for(const e of enemies)if(!e.dead&&e.run===m38Fuse)F.push(e);if(!F.length||(v.wt=(v.wt||0)-dt)>0)return F.length;v.wt=.28;let n=Math.min(3,M38PK[Math.min(4,diffIdx)]-m38Aka(95));const L=m38Sento()||P.pos,x=L.x,z=L.z,d=e=>Math.hypot(e.pos.x-x,e.pos.z-z);for(;n>0&&F.length;n--){let k=0;for(let i=1;i<F.length;i++)if(d(F[i])<d(F[k]))k=i;m38Wake(F.splice(k,1)[0],1);}return F.length;}
// 音：撃つと 60m までの虫が気づく。爆発は 100m まで
function m38Oto(x,z,R){if(NET.guest)return;for(const e of enemies){if(e.dead||!m38Un(e))continue;const d=Math.hypot(e.pos.x-x,e.pos.z-z);if(d<R){if(e.run===m38Fuse){m38Rise();return;}SK.ev.push([.1+d*.008+rand(0,.3),()=>m38Wake(e,1)]);}}}
// 人の場所と速さ（自分と相方）。B.hito は、道の上にいる人（車が手前で止まる）
function m38Men(dt){const B=M38B,L=B.men,set=(q,t,veh)=>{if(!t){q.t=null;return;}const x=t.pos.x,z=t.pos.z;if(q.t!==t){q.t=t;q.x=x;q.z=z;q.v=0;}if(dt>0){const u=Math.min(12,Math.hypot(x-q.x,z-q.z)/dt);q.v+=(u-q.v)*Math.min(1,dt*9);}q.x=x;q.z=z;q.veh=veh?1:0;};
  set(L[0],P.downed?null:P,!!VEH.cur);set(L[1],NET.on&&RP&&!RP.down?RP:null,!!(NET.on&&RP&&coMaV()));const H=B.hito;H.length=0;const put=(t,p)=>{const d=m38Yoko(t.pos.x,t.pos.z);if(Math.abs(d)<2.6)H.push({s:m38S(t.pos.z),d,p,t});};if(!P.downed&&!VEH.cur)put(P,1);if(NET.on&&RP&&!RP.down&&!coMaV())put(RP,1);for(const n of npcs)if(n.alive&&!n.wait)put(n,0);
  if(dt>0&&!NET.guest)for(const h of H)if(!h.p)for(const c of B.Q){const g=h.s-c.s;if(c.st<2&&c.v>.3&&g>0&&g<c.l+11&&Math.abs(h.d-c.d)<c.w+1){const o=m38At(h.s,0,_m38a),k=(h.d<c.d?-1:1)*dt*2.8;h.t.pos.x-=Math.cos(o[2])*k;h.t.pos.z+=Math.sin(o[2])*k;break;}}}
function m38Push(p,r){for(const c of M38B.Q){if(c.V&&!c.V.dead||c.st===3||Math.abs(p.y-c.y)>2.8||Math.abs(p.x-c.x)+Math.abs(p.z-c.z)>c.l+r+4)continue;const o=_m38b;if(m38Box(c,p.x,p.z,o)>=r)continue;const a=c.w+r-Math.abs(o[0]),b=c.l+r-Math.abs(o[1]);if(a<=0||b<=0)continue;let u=0,w=0;if(a<b||c.v>1)u=(o[0]<0?-1:1)*a;else w=(o[1]<0?-1:1)*b;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);p.x+=u*k+w*s;p.z+=-u*s+w*k;}}
const _m38h=new V3();
function m38Ray(o,d,a,b){let m=b;for(const c of M38B.Q){if(c.V||c.st===3)continue;const X=c.x-o.x,Z=c.z-o.z,t=X*d.x+Z*d.z;if(t<-5||t>m+5||Math.hypot(X-d.x*t,Z-d.z*t)>c.l+1)continue;const s=Math.sin(c.yaw),k=Math.cos(c.yaw),h=c.k==='truck'?1.3:1.0,O=[-X*k+Z*s,o.y-c.y-h,-X*s-Z*k],D=[d.x*k-d.z*s,d.y,d.x*s+d.z*k],E=[c.w-.05,h-.1,c.l-.1];let t0=a,t1=m,ax=-1;
    for(let i=0;i<3;i++){if(Math.abs(D[i])<1e-6){if(Math.abs(O[i])>E[i]){t1=-1;break;}continue;}const u=(-E[i]-O[i])/D[i],w=(E[i]-O[i])/D[i],e=Math.min(u,w),f=Math.max(u,w);if(e>t0){t0=e;ax=i;}if(f<t1)t1=f;if(t0>t1){t1=-1;break;}}
    if(t1<0||ax<0||t0>=m)continue;m=t0;const g=-Math.sign(D[ax]);if(ax===1)_m38h.set(0,g,0);else if(ax===0)_m38h.set(g*k,0,-g*s);else _m38h.set(g*s,0,g*k);}return m;}
// ================= 絵 =================
// 指揮車とトラックの形は part_car.js、材質は 30 番と同じ物（車輪が回る）。種類と細かさごとに 1 回で描く
function m38CarMk(){const B=M38B;if(B.im)return;B.im={};B.nl={value:0};const mt=new Map();for(const [ty,va,N] of [['hiace',0,1],['truck',3,2]]){const T=M30T[ty],A=B.im[ty]=[];for(let q=0;q<3;q++){const c=REALP.car(ty,va,q),g=new THREE.InstancedBufferGeometry(),G0=c.geo;for(const k of ['position','normal','uv','color'])g.setAttribute(k,G0.attributes[k]);g.setIndex(G0.index);
    const P_=G0.attributes.position,n=P_.count,W_=new Float32Array(n*3),H=c.he[1];if(ty==='hiace')G0.attributes.color.array.fill(1);if(q<2)for(let i=0;i<n;i++){const x=Math.abs(P_.getX(i)),y=P_.getY(i)+H,z=P_.getZ(i);if(x<T[2]-.33||x>T[2]-.03)continue;for(let a=4;a<T.length;a++)if(Math.hypot(y-T[3],z-T[a])<T[3]+.004){W_[i*3]=1;W_[i*3+1]=T[3]-H;W_[i*3+2]=T[a];}}
    g.setAttribute('aW',new THREE.BufferAttribute(W_,3));const iR=new THREE.InstancedBufferAttribute(new Float32Array(N),1);iR.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iR',iR);let m0=mt.get(c.mat);if(!m0){mt.set(c.mat,m0=m30Mat(c.mat));const f=m0.onBeforeCompile;m0.onBeforeCompile=(sh,r)=>{f(sh,r);sh.uniforms.rpNight=B.nl;};}
    const m=new THREE.InstancedMesh(g,m0,N);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(N*3).fill(1),3);m.instanceColor.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.matrixAutoUpdate=false;m.receiveShadow=true;m.count=0;m.visible=false;m.name='retsu38';m.raycast=()=>{};m.H=H;scene.add(m);A.push({m,iR,N,n:0});}}
  B.lt=skgNew(44,'akari38r');const w=B.wi=new THREE.Mesh(new THREE.BoxGeometry(.045,.045,1),new THREE.MeshStandardMaterial({color:0x15161a,roughness:.7}));w.frustumCulled=false;w.visible=false;w.name='wire38';scene.add(w);}
// 車の中での場所（右 u、高さ h、前 w）を、世界の場所にする
function m38Pt(c,u,h,w,o){_m38q.setFromEuler(_m38e.set(-c.tp,c.yaw,c.tr,'YXZ'));o.set(u,h,w).applyQuaternion(_m38q);o.x+=c.x;o.y+=c.y;o.z+=c.z;return o;}
// 車のランプのレンズは、車の材質が、夜ならいつも光らせる（rpNight）。この車列だけの値 B.nl にして、灯りを消したら、レンズも光らせない
function m38Draw(){const B=M38B,c=camera.position,d0=VR.on?15:MOB?11:16,d1=VR.on?44:MOB?34:52;for(const k in B.im)for(const q of B.im[k])q.n=0;
  for(const a of B.Q){if(a.V||a.st===3&&a.z<M38C.END-66)continue;const A=B.im[a.k];if(!A)continue;const d=Math.hypot(a.x-c.x,a.y-c.y,a.z-c.z),t=A[d<d0?0:d<d1?1:2],i=t.n++;m38Pt(a,0,t.m.H+.012,0,_m38v);t.m.setMatrixAt(i,_m38m.compose(_m38v,_m38q,_m38s.set(1,1,1)));const K=t.m.instanceColor.array,u=a.st===2?.07:a.k==='truck'?.40:.17;K[i*3]=u;K[i*3+1]=u*(a.st===2?.9:1.10);K[i*3+2]=u*(a.st===2?.8:.86);t.iR.array[i]=a.ro;}
  for(const k in B.im)for(const q of B.im[k]){const m=q.m;let n=q.n;if(!n&&VR.warm>0&&q===B.im[k][1]){m.setMatrixAt(0,_m38m.makeTranslation(c.x,c.y-40,c.z-30));n=1;}m.count=n;m.visible=n>0;if(n)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=q.iR.needsUpdate=true;}
  // 灯り：始まりだけ前照灯。消灯のあとは、後ろの、豆粒ほどの赤い灯り二つ
  {let q=0,n=0;for(const a of B.Q)if(!a.V){q+=a.lt||0;n++;}B.nl.value=n?q/n:0;}
  const L=B.lt,LA=L.A.array,LC=L.C.array;let n=0;const put=(p,s,r,g,b,a)=>{if(n>=44||a<.005)return;const i=n++*4;LA[i]=p.x;LA[i+1]=p.y;LA[i+2]=p.z;LA[i+3]=s;LC[i]=r;LC[i+1]=g;LC[i+2]=b;LC[i+3]=a*(VR.on?.6:1);};
  for(const a of B.Q){if(a.st===2||a.off)continue;const s=Math.sin(a.yaw),k=Math.cos(a.yaw),dx=a.x-c.x,dz=a.z-c.z,d=Math.hypot(dx,dz)||1,h=-(dx*s+dz*k)/d,hx=a.w-.22,hy=a.k==='scout'?.86:.98,o=a.lt||0;
    if(h<.15){const q=.35+.65*Math.max(0,-h);for(const u of [1,-1])put(m38Pt(a,hx*u,hy,-a.l-.04,_m38v),(o>0?.95:.24+.12*a.bk)*(1+d*.022),1,.06,.03,q*(o>0?1:.30+.28*a.bk));}
    if(o>0){if(h>.02)for(const u of [1,-1])put(m38Pt(a,hx*u,hy,a.l+.04,_m38v),1.7,1,.95,.84,(.2+.8*h*h)*.7*o);for(const [w,r,q] of [[4.6,-3.8,.17],[9.5,-5.4,.10]]){m38Pt(a,0,0,a.l+w,_m38v);_m38v.y=m38Y(_m38v.x,_m38v.z)+.09;put(_m38v,r,1,.93,.80,q*o);}}}
  if(!n&&VR.warm>0){put(_m38v.set(c.x,c.y-50,c.z),1,0,0,0,1);}L.m.geometry.instanceCount=n;L.m.visible=n>0;L.A.needsUpdate=L.C.needsUpdate=true;L.m.material.uniforms.uH.value.copy(c);
  // ワイヤー
  {const w=B.wi,v=SK.v,A=B.Q[4],C2=B.Q[2],on=v.wr>=1.2&&v.tp<1&&A&&A.st<2;if(on){m38Pt(A,0,.72,-A.l-.05,_m38v);m38Pt(C2,0,.62,C2.l+.05,_m38s);const d=_m38v.distanceTo(_m38s);w.position.copy(_m38v).add(_m38s).multiplyScalar(.5);w.lookAt(_m38s);w.scale.set(1,1,d);}w.visible=on||VR.warm>0;if(!on&&w.visible){w.position.set(c.x,c.y-45,c.z-20);w.scale.set(1,1,1);}}}
// ---- 印：動いている虫だけに付く、ひし形。白い輪は気づいていない、黄色く中がふくらむと気づきかけ、赤く埋まると気づいた。1 回で描き、木や丘にかくれない
const M38M=96;
function m38InMk(){const B=M38B;if(B.in)return;const g=new THREE.InstancedBufferGeometry(),R=B.in={};g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);for(const k of ['A','B']){const a=R[k]=new THREE.InstancedBufferAttribute(new Float32Array(M38M*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('i'+k,a);}g.instanceCount=0;
  const m=R.m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,fog:false,toneMapped:false,side:THREE.DoubleSide,uniforms:{uH:{value:new V3()},uS:{value:.0155},uP:{value:400},uL:{value:1}},
    vertexShader:`attribute vec4 iA,iB;uniform vec3 uH;uniform float uS,uP;varying vec2 vU;varying vec4 vK;
void main(){vec3 E=uH-iA.xyz;float d=max(length(E),.01);E/=d;vec3 X=normalize(vec3(E.z+.0001,0.,-E.x)),Y=cross(E,X);float s=max(d*uS,.34)*(1.+iB.y*1.2);vU=position.xy*1.34;vK=vec4(iA.w,iB.x,clamp(1.5*d/(s*uP),.03,.5),0.);
 gl_Position=projectionMatrix*viewMatrix*vec4(iA.xyz+(X*position.x+Y*position.y)*s*1.34,1.);}`,
    fragmentShader:`uniform float uL;varying vec2 vU;varying vec4 vK;void main(){float r=abs(vU.x)+abs(vU.y),e=vK.z,k=clamp(vK.x,0.,1.),w=max(.25,e*1.15),o=1.-smoothstep(1.-e,1.,r),i=1.-smoothstep(1.-w-e,1.-w,r),q=k*(1.-w-.08*(1.-step(.985,k))),f=k>.05?1.-smoothstep(q-e,q+.001,r):0.,a=max(o-i,f),h=(1.-smoothstep(1.,1.33,r))*.6,al=max(a,h);
 vec3 c=mix(vec3(.90,.96,1.),vec3(1.,.70,.10),smoothstep(.10,.42,k));c=mix(c,vec3(1.,.085,.05),step(.985,k));c*=a/max(al,.001)*uL;al*=vK.y;if(al<.01)discard;
#ifdef VRLIT
 c=pow(max(c,0.),vec3(.4545))*.95;
#endif
 gl_FragColor=vec4(c,al);}`}));m.frustumCulled=false;m.renderOrder=7.2;m.name='shirushi38';m.raycast=()=>{};scene.add(m);}
// 気づいている割合（1 で気づいた）。相方の画面では、部屋を作った側から来た一覧で決める
const m38K=e=>NET.guest?(M38B.gu&&M38B.gu.has(e.nid)?M38B.gu.get(e.nid):1):m38Un(e)?Math.min(.96,e.no38||0):1;
function m38In(dt){const B=M38B,R=B.in,v=SK.v;if(!R)return;const c=camera.position,A=R.A.array,Q=R.B.array;B.am=v&&v.am&&SK.ph===3?(B.am||0)+dt:0;let n=0,nw=0,nr=0,tk=0,rd=0;for(const e of enemies){if(e.dead)continue;if(e.x38===undefined){e.x38=e.pos.x;e.z38=e.pos.z;e.q38=0;e.i38=0;e.m38=0;}const k=m38K(e);
    if(dt>0){const u=Math.min(14,Math.hypot(e.pos.x-e.x38,e.pos.z-e.z38)/dt),i0=e.i38;e.q38+=(u-e.q38)*Math.min(1,dt*7);e.x38=e.pos.x;e.z38=e.pos.z;e.i38=clamp(i0+(k>=1||e.q38>.75||B.am>0&&e.type!=='wasp'&&B.am>Math.hypot(e.pos.x-c.x,e.pos.z-c.z)*.03?dt*3.4:-dt/2.2),0,1);if(i0<.2&&e.i38>=.2)tk=1;if(k>=1&&e.m38<1&&e.i38>.1){e.m38=1;rd=1;}}
    if(k<1)nw++;else nr++;if(e.i38<=.01||n>=M38M)continue;const d=Math.hypot(e.pos.x-c.x,e.pos.z-c.z);let r=M38C.IN-d;if(r<14)for(const q of B.Q)if(q.st<2)r=Math.max(r,M38C.IQ-Math.hypot(e.pos.x-q.x,e.pos.z-q.z));const a=e.i38*clamp(r/12,0,1);if(a<.02)continue;const i=n++*4;A[i]=e.pos.x;A[i+1]=e.pos.y+(e.def.fly?0:e.r*.38);A[i+2]=e.pos.z;A[i+3]=k;Q[i]=a;Q[i+1]=1-e.i38;}
  B.nw=nw;B.nr=nr;const warm=VR.warm>0&&!n;if(warm){A.set([c.x,c.y-50,c.z-9,1],0);Q.set([.5,0,0,0],0);n=1;}R.m.geometry.instanceCount=n;R.m.visible=n>0;R.A.needsUpdate=R.B.needsUpdate=true;const U=R.m.material.uniforms;U.uH.value.copy(c);U.uP.value=VR.on?1250:renderer.domElement.height/(camera.fov*Math.PI/180);U.uS.value=VR.on?.0135:G.zoom?.0155*camera.fov/58:.0155;U.uL.value=VR.on?1:B.kL||1;
  if((B.tk=(B.tk||0)-dt)<=0&&(tk||rd)){B.tk=rd?.34:.16;m38Snd(rd?'aka38':'in38',null,{gain:rd?.5:.32});}}
// レーダーにも、印の出ている虫だけを出す
function m38Rd(e){if(!(e.i38>.25))return;const k=m38K(e);rdDot(e.pos.x,e.pos.z,k>=1?'#ff4b3a':k>.34?'#ffc21a':'#f2f7ff',e.type==='beetle'?11:7,false,1);}
// ---- 撃った光。消灯の間は、頭の灯りを、銃口の火として使う。撃った瞬間だけ、森が見える
// 続けて撃つ間は、明るさの底（fh）を上げて、画面じゅうが点めつしないようにする（光の点めつに弱い人のため）
function m38Hikari(dt){const B=M38B,l=headlamp;if(!SK.dark){if(B.fw){B.fw=0;l.angle=.5;l.penumbra=.55;l.distance=135;l.color.setHex(0xfff2dc);}return;}
  let s=0;{const f=NET.fireN|0;if(f!==B.ff){if(B.ff!=null)s=1;B.ff=f;}}if(NET.on&&RP){const r=RP.fire|0;if(r!==B.fr2){if(B.fr2!=null&&!s)s=2;B.fr2=r;}}if(B.fq&&!s)s=3;
  if(s){const w=W.st[W.cur]||{},k=s===1?w.kind:s===2?RP.wk:'';if(!/throw|call|viewer/.test(k||'')){const D_=B.fd;if(s===1){B.fp.copy(muzzleLight.position);if(B.fp.distanceTo(P.pos)>9)B.fp.set(P.pos.x,P.pos.y+1.7,P.pos.z);aimDir(D_);}else{const q=s===2?RP:B.fq,y=q.yaw;D_.set(Math.sin(y),0,Math.cos(y));B.fp.set(q.pos.x+D_.x,q.pos.y+1.6,q.pos.z+D_.z);}B.fl=Math.min(1,B.fl+(s===3?.4:.7));B.fh=Math.min(s===3?.5:.74,Math.max(B.fh,Math.min(.74,B.fh+.22)));B.ft=0;B.fw=1;if(!NET.guest)m38Oto(B.fp.x,B.fp.z,s===3?34:VEH.cur&&s===1?80:60);if(s<3&&B.nw>0)B.sh=1;}}
  B.fq=null;B.ft+=dt;B.fl*=Math.exp(-dt*9);B.fh*=Math.exp(-dt*(B.ft>.34?5.5:.5));const a=Math.max(B.fl,B.fh);if(a<.02||!B.fw){l.intensity=0;return;}
  l.angle=1.22;l.penumbra=1;l.distance=95;l.color.setRGB(1,.80,.55);l.intensity=a*(VR.on?2.0:2.7);l.position.copy(B.fp).addScaledVector(B.fd,-.5);l.position.y+=.35;l.target.position.copy(l.position).addScaledVector(B.fd,20);l.target.position.y-=1.5;l.target.updateMatrixWorld();l.updateMatrixWorld();}
// ---- 音
function m38SndLoad(){const B=M38B;if(B.ld||!AC)return;B.ld=1;nuSnd(()=>B.ld=0);fetch('fp/nu/snd38.bin').then(r=>{if(!r.ok)throw new Error('snd38');return r.arrayBuffer();}).then(b=>armUnpack(b,(k,q,L)=>{SFX.buf['a_'+k]=q;SFX.off['a_'+k]=0;if(L)ARM.lp[k]=L;})).catch(e=>{B.ld=0;B.ld2=(B.ld2||0)+1;if(B.ld2>2)B.ld=1;console.warn('音38',e);});}
function m38Snd(k,p,o){if(!SFX.buf['a_nu_'+k])return;if(p)aPlayAt('nu_'+k,p,Object.assign({gain:1,ref:30},o));else playS('a_nu_'+k,o||{});}
// 近い車 2 台の、低いエンジンと砂利の音。溝の車の空回り、峠の風
function m38Ne(){const B=M38B,c=VR.on?camera.position:P.pos,L=B.Q.filter(q=>q.st<2&&!q.off&&!(q.V&&q.free)).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z)).slice(0,2);
  for(const q of L){const p=_m38v.set(q.x,q.y+1,q.z),h=q.k==='truck'?.82:q.k==='apc'?.74:1;aLoop('m38e'+q.i,'nu_eng38L',.42+.16*Math.min(1,q.v/3),h*(1+.16*Math.min(1,q.v/3.6)),p,9);if(q.v>.25)aLoop('m38j'+q.i,'nu_jari38L',.55*Math.min(1,q.v/3),.9+.1*q.v/3.6,p,8);}
  const t=B.Q[2];if(t&&t.st===1&&SK.v.wr>=1.2&&SK.v.mv>0)aLoop('m38k','nu_kara38L',.7,1,_m38v.set(t.x,t.y+1,t.z),12);if(P.pos.z<-196)aLoop('m38w','nu_kaze38L',.30*clamp((-196-P.pos.z)/20,0,1),.8,_m38v.set(c.x+8,c.y+4,c.z+9),30);}
// ================= 作戦の流れ =================
const m38Sento=()=>{let b=null;for(const c of M38B.Q)if(c.st<2&&!c.off&&!c.free&&(!b||c.s>b.s))b=c;return b;}; // 先頭の車
const m38Ato=()=>M38B.Q.filter(c=>c.st<2&&!c.off); // まだ列にいる車
function m38Aizu(go,who){const v=SK.v,B=M38B;if(!!v.go===!!go)return;v.go=go?1:0;v.tw=0;v.ts=0;hostEv('sk','c',v.go,who|0);m38Kachi(v.go);}
function m38Kachi(go){const B=M38B;B.pk=0;B.bt=0;m38Snd('kach38',null,{gain:.5,rate:go?1.12:.94});m38Btn();}
// 群れ k を、先頭の d m 先の道で、横切らせる
function m38Mure(k,d,L){const v=SK.v,c=m38Sento();if(!c)return;v.gs[k]=c.s+d;let j=0;for(const [t,n] of L){const m=skN(n);m38Out(k,t,m,j);j+=m;}v.gk=k;v.gt=0;v.g|=1<<k;}
// 群れ k が、通りすぎたか
function m38Toori(k){const B=M38B;let n=0;for(const e of enemies){if(e.dead||e.g38!==k||!m38Un(e))continue;n++;if(e.w38>0)return false;let d=1e9;for(const c of B.Q)if(c.st<2&&!c.off)d=Math.min(d,Math.hypot(c.x-e.pos.x,c.z-e.pos.z));if(d<19||e.k38<(e.p38?e.p38.pa:99))return false;}return true;}
// 気づいている虫が、車か人のそばに何匹いるか
function m38Aka(R){const B=M38B;let n=0;for(const e of enemies){if(e.dead||m38Un(e))continue;let d=Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z);if(d>R)for(const c of B.Q)if(c.st<2)d=Math.min(d,Math.hypot(c.x-e.pos.x,c.z-e.pos.z));if(d<R)n++;}return n;}
// 気づいていない虫が、動いている車にいちばん近い所まで、あと何 m か
function m38Shiro(){const B=M38B;let m=1e9;for(const e of enemies)if(!e.dead&&e.run===m38Run&&e.i38>.2)for(const c of B.Q)if(c.st<2&&!c.off)m=Math.min(m,Math.hypot(c.x-e.pos.x,c.z-e.pos.z));return m;}
// まだ通りすぎていない、気づいていない虫が、列の R m 以内にいるか（音に寄って来る群れ 5 は数えない）
function m38Mada(R){for(const e of enemies){if(e.dead||e.run!==m38Run||e.g38===5)continue;let m=1e9;for(const c of M38B.Q)if(c.st<2&&!c.off)m=Math.min(m,Math.hypot(c.x-e.pos.x,c.z-e.pos.z));if(m<20||m<R&&(e.w38>0||!e.p38||e.k38<e.p38.pa))return true;}return false;}
// 三号車：溝へ落ちる → 装甲車のワイヤーで引くか、みんなで押して、道へもどす。v.tp 進み、v.wr ワイヤーを掛けている秒、v.ps 押している人の数
const m38Yu=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
function m38Ochi(c,dt){const v=SK.v;c.fs+=dt;const u=Math.min(1,c.fs/1.5),k=m38Yu(u),q=1-m38Yu(v.tp);c.s=v.s2+2.6*(1-(1-u)*(1-u))+7*v.tp;c.d=3.1*k*q;c.dy=-.17*k*q;c.v=0;c.ro+=(v.mv>0?dt*9:0);}
function m38Hiki(dt){const B=M38B,v=SK.v,c=B.Q[2],A=B.Q[4];if(c.st!==1||v.tp>=1){v.mv=0;c.no=3.9;return;}const V=A&&A.V,ok=V&&!V.dead&&A.st<2&&A.free,g=ok?A.s-c.s-A.l-c.l:-1,al=ok&&g>.6&&g<(v.wr>=1.2?16:12)&&Math.abs(A.d)<3.6&&Math.cos(V.yaw-m38At(A.s,0,_m38a)[2])>.72;v.mv=0;
  if(!al)v.wr=0;else if(v.wr<1.2){if(V.spd<1.6)v.wr+=dt;if(v.wr>=1.2){hostEv('sk','w');m38Snd('wire38',_m38v.set(c.x,c.y+1,c.z),{gain:.8});}}
  if(v.wr>=1.2&&g>4.4&&V.spd>.15){v.mv=1;v.tp=Math.min(1,v.tp+Math.min(V.spd,1.5)*dt/8);}
  let n=0,h=0;const o=_m38b;for(const t of [P,NET.on?RP:null])if(t&&M26.men.includes(t)&&t.pos.y<c.y+2.4&&m38Box(c,t.pos.x,t.pos.z,o)<2.3&&!(t===P?VEH.cur:coMaV()))n++;if(n)for(const m of npcs)if(m.alive&&m38Box(c,m.pos.x,m.pos.z,o)<8&&!m38Aka(16))h++;h=Math.min(h,4);v.ps=n?n+h:0;if(n&&!v.mv)v.tp=Math.min(1,v.tp+(n*.022+h*.0055)*dt);
  c.no=v.mv?19:n?7.6:4.4;if(v.tp>=1){c.st=0;c.d=0;c.dy=0;c.v=.5;c.s=v.s2+9.6;v.wr=0;v.mv=0;hostEv('sk','o');m38Snd('kach38',null,{gain:.4});skGo(3);}}
// ワイヤーで引いている間、装甲車は、人が歩く速さ（1.5m/s）より速く走れない（運転している人の画面で、速さをおさえる）。のびきる所では、ほとんど進まない
function m38Tuna(){const v=SK.v,B=M38B,c=B.Q&&B.Q[2],A=B.Q&&B.Q[4],V=A&&A.V;if(!(v.wr>=1.2)||!V||VEH.cur!==V||!c||c.st!==1||v.tp>=1)return;const g=A.s-c.s-A.l-c.l,m=1.5*clamp((15.4-g)/2,.12,1);if(V.spd>m)V.spd=m;}
// 車列の様子：相方へ送る物と、セーブ（同じ形）
const m38Pack=()=>M38B.Q.map(c=>[Math.round(c.s*20),Math.round(c.d*50),Math.round(c.v*50),Math.round(c.h*10),c.st,c.off?1:0]);
function m38Narabe(L,near){if(!Array.isArray(L))return;const B=M38B;L.forEach((a,i)=>{const c=B.Q[i];if(!c||!Array.isArray(a))return;const s=a[0]/20;if(!(near&&Math.abs(s-c.s)<9)||c.st!==a[4])c.s=s;else c.s+=(s-c.s)*.35;if(!near){c.d=a[1]/50;c.v=a[2]/50;}c.h=a[3]/10;if(a[4]===2&&c.st!==2)m38Kowa(c,near?1:2);else c.st=a[4]|0;if(!c.free)c.off=a[5]?1:0;if(!near)m38Pose(c,0);});}
// ---- 札、目じるし、ボタン
function m38Fuda(){const S=SK,v=S.v,B=M38B,L=[];if(!S.end&&S.ph<5)for(const c of B.Q){if(c.st>1||c.off)continue;const hot=c.ht!==undefined&&S.T-c.ht<5,d=Math.hypot(c.x-P.pos.x,c.z-P.pos.z);if(c.i===2&&c.st===1&&d<70&&!hot)L.push({x:c.x,y:c.y+5.4,z:c.z,t:v.wr>=1.2?'前へ引く':v.ps>0?'押している　'+v.ps+'人':'三号車',v:v.tp,hot:0,a:1});else if(hot&&d<120)L.push({x:c.x,y:c.y+3.7,z:c.z,t:M38N[c.i],v:clamp(c.h/100,0,1),hot:c.h<45?1:0,a:1});}SKT.L=L.slice(0,4);}
function m38Mato(){const S=SK,v=S.v,B=M38B,c=B.Q[2],A=B.Q[4];let g=null;if(S.ph===2&&c.st===1&&v.tp<1){const V=A&&A.V,ap=V&&!V.dead&&A.st<2;if(ap&&VEH.cur===V){const o=m38At(c.s+c.l+A.l+4.5,0,_m38a);g=v.wr>=1.2?null:[o[0],o[1],'三号車の前へ',3];}else if(Math.hypot(P.pos.x-c.x,P.pos.z-c.z)>5)g=[c.x,c.z,'三号車',4];}
  else if(S.ph===4&&P.pos.z>-196)g=[m38X(-222),-222,'峠の上',4];const k=g?g.map(q=>typeof q==='number'?Math.round(q):q).join():'';if(B.gk===k)return;B.gk=k;if(g)skGoal(...g);else skGoal(null);}
function m38Btn(){const b=$('bSing'),B=M38B;if(!b)return;const on=B.up&&B.Q&&SK.D===SKD[38]&&SK.v.st>0&&!SK.end;if(!on){if(B.bt){B.bt=0;b.textContent='歌';b.setAttribute('aria-label','歌う');b.style.cssText='';}return;}const go=SK.v.go,hot=B.pk>0,q=(go?'止':'進')+(hot?1:0);if(B.bt===q)return;B.bt=q;b.textContent=go?'止まれ':'進め';b.setAttribute('aria-label',go?'車列を止める':'車列を進める');b.style.fontSize=go?'12px':'15px';b.style.opacity=hot?'':'.72';b.style.background=hot?(go?'rgba(240,80,50,.88)':'rgba(70,190,110,.88)'):'';b.style.color=hot?'#0d0f10':'';}
const M38K={bigboom:1,down:1,revive:1,hurt:1,veh:1,save:1,low:1}; // 鳴らしてよい隊員の声（ほかの軽口は出さない）
SKD[38]={L:M38L,gm:{'1_0':'sh -','1_1':'pt e','4_1':'ho P','7_0':'pt e','8_1':'ho P','12_0':'nd e','13_1':'pt e','16_0':'go P','21_0':'pt e','23_0':'pt e'},wave:[0,1,2,3,4],moon:1,calm:true,sgBtn:1,drop:.4,
 eye(n){const B=M38B,v=SK.v;let x=P.pos.x,z=P.pos.z-40;if(SK.ph===4){x=100;z=900;}else if(SK.ph===2&&B.Q&&B.Q[2]){x=B.Q[2].x;z=B.Q[2].z;}else{let m=90;for(const e of enemies)if(!e.dead&&e.i38>.3){const d=Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z);if(d<m){m=d;x=e.pos.x;z=e.pos.z;}}}_m32e.pos.set(x,groundY(clamp(x,-280,280),clamp(z,-280,280))+1.5,z);return _m32e;},
 cnt(){const v=SK.v,B=M38B;return [(v.st>0?v.go?'進行中':'停止中':'消灯')+'　車列',B.Q?m38Ato().length+v.n+' 台':''];},
 st:()=>({f:0,st:0,go:0,g:0,gs:[0,0,0,0,0,0],gk:0,gt:0,n:0,w:0,ko:0,am:0,tp:0,s2:0,ps:0,wr:0,mv:0,yn:0,yt:0,yk:0,tw:0,ts:0,sw:0,ak:0,fin:0,at:0,wv:0,yo:0,yd:0}),
 on(){const S=SK,B=M38B,C=M38C;S.v=this.st();Object.assign(M26,{on:true,D:this,ph:3,t:0,k:0,q:0,say:0,s0:0,ride:0,ev:[],heli:null,tr:[],je:0});Object.assign(B,{fr:0,men:[{t:null},{t:null}],hito:[],fl:0,fh:0,ft:9,fw:0,ff:null,fr2:null,fq:null,fp:B.fp||new V3(),fd:B.fd||new V3(0,0,-1),am:0,near:0,seen:0,sh:0,gu:null,gk:'x',bt:0,pk:0,nw:0,nr:0,ey:0});if(!B.up||!B.T)return;
  m38CarMk();m38InMk();m38Machi();const s4=m38S(C.ST)-3;m38Retsu(s4+54);{let k=0;for(const v of VEH.list){if(v.kind==='tank'||v.kind==='mlrs'){const o=m38At(m38S(C.ST+16+k*13),7.4,_m38a);v.pos.set(o[0],groundY(o[0],o[1]),o[1]);v.yaw=v.turYaw=Math.PI-.12+k*.2;v.spd=0;k++;}}}
  const o=m38At(s4-5.5,-2.9,_m38a),x=o[0],z=o[1];P.pos.set(x,groundY(x,z),z);P.vel.set(0,0,0);P.yaw=Math.atan2(B.Q[2].x-x,B.Q[2].z-z);P.pitch=.02;let i=0;for(const n of npcs){const q=m38At(s4-3.2-i*2.3,i&1?2.7:-4.6,_m38a);n.pos.set(q[0],groundY(q[0],q[1]),q[1]);n.vel.set(0,0,0);n.yaw=Math.PI;i++;}m38Btn();},
 off(){const B=M38B;m26Off();SKT.L=[];for(const v of VEH.list)v.k38=0;if(B.im){for(const k in B.im)for(const q of B.im[k]){scene.remove(q.m);q.m.geometry.dispose();q.m.material.dispose();}B.im=null;}if(B.lt){scene.remove(B.lt.m);B.lt.m.geometry.dispose();B.lt.m.material.dispose();B.lt=null;}for(const k of ['wi'])if(B[k]){scene.remove(B[k]);B[k].geometry.dispose();B[k].material.dispose();B[k]=null;}if(B.in){scene.remove(B.in.m);B.in.m.geometry.dispose();B.in.m.material.dispose();B.in=null;}
  const l=headlamp;l.angle=.5;l.penumbra=.55;l.distance=135;l.color.setHex(0xfff2dc);m38MachiOff();B.up=0;B.Q=null;m38Btn();},
 go(ph,net){const S=SK,v=S.v,B=M38B;if(ph===2){const c=B.Q[2];if(c.st<1){c.st=1;c.fs=0;v.s2=c.s;m38Snd('ochi38',_m38v.set(c.x,c.y+1,c.z),{gain:1,ref:34});if(Math.hypot(P.pos.x-c.x,P.pos.z-c.z)<50)G.shake=Math.max(G.shake,.22);}skSay(2,{top:1});skSay(13);}if(ph===3){const c=B.Q[2];if(c.st===1){c.st=0;c.d=0;c.dy=0;}skSay(17,{top:1});}},
 waves(dt){const S=SK,v=S.v,B=M38B,C=M38C;if(!B.up||!B.Q)return;const f=(b,t,g)=>{if(!(v.f&b)&&t){v.f|=b;g();}},L=m38Sento(),z=L?L.z:-999,D=Math.min(4,diffIdx),q=skQuiet();
  // 始まり：灯りが一つずつ消えて、列が進み始める
  f(1,S.T>13&&q,()=>skSay(0));f(2,S.T>10,()=>{v.st=1;m38Aizu(1);});f(4,v.f&1&&S.T>21&&q,()=>skSay(1));if(!v.st)return;
  const wk=S.t-(v.at||0);
  // 一つめ：手本。先頭の車が、自分で止まる
  if(S.ph===0){f(8,S.T>30,()=>m38Mure(1,44,[['ant',5]]));if(v.g&2){v.gt+=dt;f(16,v.gt>2.4,()=>{m38Aizu(0);skSay(4,{top:1});});f(32,v.gt>9&&m38Toori(1),()=>{skSay(5);B.pk=1;v.tw=-3;});if(v.f&32&&v.go){skSay(6);skGo(1);}}}
  // 二つめ：両わきをすれ違う。三つめ：大きな甲虫が横切る
  else if(S.ph===1){f(64,z<44,()=>{m38Mure(2,0,[['ant',3],['spider',3]]);skSay(7,{top:1});});if(v.g&4){v.gt+=dt;f(128,!v.go&&v.g===6&&B.Q.some(c=>c.st<2)&&this.tomari(2),()=>skSay(8,{top:1}));f(256,v.g===6&&v.gt>12&&m38Toori(2),()=>{if(v.f&128)skSay(9);B.pk=v.go?0:1;v.tw=-2;});}
    f(512,v.f&256&&z<12,()=>{m38Mure(3,60,[['beetle',1.7]]);skSay(10,{top:1});});if(B.Q[2].st<1&&B.Q[2].z<C.OC){if(v.go)skGo(2);}if(B.Q[2].st>1&&z<C.OC)skGo(3);}
  // 三号車
  else if(S.ph===2){m38Hiki(dt);f(1024,S.t>17&&v.wr<1&&!B.Q[4].free,()=>skSay(14));f(2048,v.wr>=1.2,()=>skSay(16,{top:1}));if((v.yt+=dt)>(v.yk?17:8)&&v.yk<4&&v.tp<.9){v.yt=0;m38Yobu(B.Q[2].s,[4.5,6,7,8][v.yk]);v.yk++;f(4096,true,()=>skSay(15));}if(B.Q[2].st>1)skGo(3);}
  // 森の出口：四つめの群れ、それから、動かない虫の待ち伏せ
  else if(S.ph===3){if(!(v.g&16)&&z<-86&&z>-140){m38Mure(4,58,[['ant',5],['wasp',2.4]]);v.at=S.t;}if(v.g&16)v.gt+=dt;f(8192,z<-122,()=>m38Machi2());f(16384,z<-136&&q,()=>skSay(20));
    if(!v.am){if(z<C.AM&&v.f&8192){if(!v.hd){v.hd=1;v.ht=0;m38Aizu(0);}v.ht+=dt;if(v.ht>3.1)m38Rise();}}
    else{v.ah=(v.ah||0)+dt;f(32768,v.ah>.5,()=>skSay(3,{cut:1}));f(65536,v.ah>3.4,()=>skSay(21));const ma=m38Tugi(dt),nk=D>2?2:3;if(!ma&&v.wv<nk&&v.ah>[11,24,38][v.wv]&&m38Aka(95)<(D>2?10:20)){const k=v.wv++;this.kuru(k);}
      f(131072,v.ah>(D>2?28:42)&&v.wv>=nk&&!ma&&m38Aka(70)<1,()=>{skSay(22);B.pk=v.go?0:1;v.tw=-3;});if(v.f&131072&&v.go||v.ah>140&&m38Aka(70)<3)skGo(4);}}
  else if(S.ph===4){f(2097152,v.n>0,()=>skSay(24));f(262144,(P.pos.z<-198||NET.on&&RP&&RP.pos.z<-198)&&q&&S.t>2||v.n>=2&&q,()=>skSay(23));}
  // 気づかれた、撃った、車がやられた
  f(524288,B.seen&&S.ph<3&&v.w>0,()=>skSay(11,{top:1}));f(4194304,S.ph>0&&B.Q.some(c=>c.mu>1),()=>skSay(28,{top:1}));if(v.yd>0)v.yd-=dt;if(B.sh){B.sh=0;if(B.seen===0||v.f&524288)f(1048576,S.ph<3&&S.ph!==2,()=>skSay(12));
   // 撃つと、音に引かれて、森の奥から赤い印の群れが来る（1 回の戦いに 1 つ。三号車を押す間と、待ち伏せからは来ない）：全部撃って進む人には、そのたびに大きな戦いになる
   if(S.ph!==2&&S.ph<4&&!v.hd&&!v.am&&!v.fin&&!(v.yd>0)){v.yd=40;S.ev.push([6,()=>{if(SK.D===this&&!SK.end&&!SK.v.am&&!SK.v.hd&&SK.ph!==2)this.kuru(3+(v.yo++&3));}]);}}
  // 合図をまつ。だれも押さなければ、自分で進む
  if(!v.go&&S.ph!==2&&!(S.ph===3&&v.hd&&!(v.f&131072))){if(!m38Mada(80)&&m38Aka(44)<1&&(S.ph>0||v.f&32)){v.tw+=dt;if(v.tw>1)B.pk=1;if(v.tw>12&&!(v.kk>0)&&q){v.kk=1;skSay(26);}if(v.tw>21){v.kk=0;m38Aizu(1);}}else{v.tw=Math.min(v.tw,0);B.pk=0;}}
  else if(v.go&&S.ph<4){const sh=m38Shiro();B.pk=sh<50&&m38Aka(40)<1?1:0;if(D===0&&sh<25&&S.ph!==2)m38Aizu(0);}
  // 終わり
  v.ko=B.Q.filter(c=>c.st===2).length;if(v.ko>=3&&!v.fin){v.fin=2;skSay(25,{cut:1});S.ev.push([7,()=>{if(SK.D===this&&G.state==='playing'&&!SK.end)endGame(false);}]);}
  if(!v.fin){const A=B.Q[4],rest=B.Q.filter(c=>c.st<2&&!c.off&&!(c.i===4&&c.free)).length;if(rest===0&&v.n>0){v.ot=(v.ot||0)+dt;if(v.ot>(A.free&&A.st<2?9:.5)){if(A.free&&A.st<2&&A.z<-150){A.st=3;v.n++;}v.fin=1;skSay(27,{a:clamp(5-v.n,0,2),b:clamp(5-v.n,0,2)+1});S.ev.push([.2,()=>{}]);v.ak=1;}}}
  if(v.fin===1&&v.ak===1&&(v.ot+=dt)>3&&q){v.ak=2;skClose();}
  if((B.nt=(B.nt||0)-dt)<=0){B.nt=.6;if(NET.host){hostEv('sk','r',m38Pack(),Math.round(v.tp*1000),Math.round(v.s2*20),v.ps,v.wr>=1.2?1:0,v.mv,v.n,v.st,v.go?1:0);const U=[];for(const e of enemies)if(!e.dead&&m38Un(e))U.push(e.nid*100+Math.round(Math.min(.96,e.no38||0)*99));const k=U.join();if(k!==B.nk){B.nk=k;hostEv('sk','i',U.slice(0,120));}}}},
 // 二つめの群れが、車列の両わきで立ち止まり、印がほとんど消えた
 tomari(k){let n=0,m=0;for(const e of enemies)if(!e.dead&&e.g38===k&&m38Un(e)){n++;if(e.w38>0&&e.i38<.35)m++;}return n>2&&m>=n*.6;},
 // 待ち伏せのあとから来る群れ（もう気づいている）
 kuru(k){const c=m38Sento()||M38B.Q[0],o=m38At(c.s-[28,54,40,18,30,18,30][k],0,_m38a),L=[[['ant',11],['wasp',3],['acid',3]],[['ant',11],['spider',5],['beetle',1.2]],[['ant',12],['acid',3],['beetle',1.2]],[['ant',10],['spider',3]],[['ant',11],['acid',4]],[['ant',11],['spider',4],['beetle',1.2]],[['ant',12],['wasp',4]]][k];for(const [t,n] of L){const m=Math.min(skN(n),t==='ant'?(diffIdx>2?18:22):t==='beetle'?2:8);for(let i=0;i<m;i++){const s=i&1?1:-1,a=o[2]+s*(1.571+rand(-.5,.5)),r=rand(52,70),e=m38One(5,i,t,0,clamp(o[0]+Math.sin(a)*r,-280,280),clamp(o[1]+Math.cos(a)*r,-280,280));m38Wake(e,1);}}},
 hit(e){if(m38Un(e)){if(e.run===m38Fuse)m38Rise();m38Wake(e);}else if(e.run===m38Kuruma&&Math.random()<.5){e.run=null;e.retgt=0;e.bwind=0;}},
 boom(p,R){if(!NET.guest)m38Oto(p.x,p.z,64+R*4);},
 sing(){const B=M38B,v=SK.v;if(G.state!=='playing'||!B.up||!(v.st>0)||SK.end)return;if(SK.T-(B.ck===undefined?-9:B.ck)<.3&&SK.T>=B.ck)return;B.ck=SK.T;if(NET.guest){guestEv('sk','s',v.go?0:1);return;}this.osu(v.go?0:1,0);},
 osu(go,who){const S=SK,v=S.v;if(S.ph===3&&v.hd&&!v.am&&go)return;v.sw++;v.kk=0;m38Aizu(go,who);},
 bgm(){const S=SK,B=M38B;if(S.ph===4||S.v.fin)return 'silence';let n=0;for(const e of enemies)if(!e.dead&&(NET.guest?m38K(e)>=1:!m38Un(e))&&Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z)<90)n++;B.bg=n>1?6:(B.bg||0);return n>1||S.ph===3&&S.v.am&&!(S.v.f&131072)?(S.ph===3&&S.v.am?'crisis':'battle'):'silence';},
 chat:k=>!!M38K[k],
 frame(dt){const B=M38B,S=SK,v=S.v,on=G.state==='playing'||G.state==='win';if(!B.up||!B.Q)return;B.fr++;m38Tuna();m26SndLoad();m38SndLoad();if(B.mc){B.mc.material.uniforms.t.value=G.time;B.mc.material.uniforms.p.value=renderer.getPixelRatio()*(VR.on?1.3:1);}
  if(dt>0&&on){const T=S.T;for(const c of B.Q){const k=T>5.2+c.i*.42?0:1;if(c.lt&&!k){m38Snd('kach38',_m38v.set(c.x,c.y+1,c.z),{gain:.7,ref:20,rate:.9+.03*c.i});}c.lt=k;}if(T>5.2+4*.42+.25&&!S.dark){skDark(1);B.ff=NET.fireN|0;}skEye(S.dark?M38C.EY:1,dt);
   m38Men(dt);const c=B.Q[2];if(c.st===1)m38Ochi(c,dt);m38Flow(dt);for(const c of B.Q)if(c.st===2)m38Moeru(c,dt);
   if(!VEH.cur&&!P.downed)m38Push(P.pos,.48);for(const n of npcs)if(n.alive)m38Push(n.pos,.42);for(const e of enemies)if(!e.dead&&!e.def.fly)m38Push(e.pos,e.r*.4);if(VEH.cur)this.butsu(VEH.cur);m38Ne();if(B.fr%6===0)m38Btn();
   if(!B.gt&&S.ph===0&&v.f&32||!B.gt&&NET.guest&&S.ph===1){B.gt=1;toastSafe(VR.on?'左スティックを押し込むと、車列への合図：進め／止まれ':MOB?'「進め」を押すと、車列が動く。もう一度押すと「止まれ」':'G キー：車列への合図（進め／止まれ）');}}
  if(S.dark)for(const n of npcs)if(n.m&&n.m.hpFill)n.m.hpFill.material.color.multiplyScalar(.30);
  m38Hikari(dt>0&&on?dt:0);m38Draw();m38In(dt>0&&on?dt:0);if(G.state==='playing'){m38Fuda();m38Mato();}else SKT.L=[];},
 // 自分の車両が、列の車に乗り上げないように、止める
 butsu(V){for(const c of M38B.Q){if(c.V===V||c.st===3||c.V&&c.V.dead)continue;const o=_m38b,r=V.kind==='tank'?2.0:1.6,l=V.kind==='tank'?3.4:3.2;for(const w of [l,0,-l]){const x=V.pos.x+Math.sin(V.yaw)*w,z=V.pos.z+Math.cos(V.yaw)*w;if(m38Box(c,x,z,o)>=r)continue;const a=c.w+r-Math.abs(o[0]),b=c.l+r-Math.abs(o[1]);if(a<=0||b<=0)continue;let u=0,q=0;if(a<b)u=(o[0]<0?-1:1)*a;else q=(o[1]<0?-1:1)*b;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);V.pos.x+=u*k+q*s;V.pos.z+=-u*s+q*k;V.spd*=.9;}}},
 gev(k,a){if(k==='s')this.osu(a[0]?1:0,1);},
 ev(k,a){const v=SK.v,B=M38B;if(!B.Q)return;if(k==='c'){v.go=a[0]?1:0;m38Kachi(v.go);}else if(k==='r'){m38Narabe(a[0],1);v.tp=a[1]/1000;v.s2=a[2]/20;v.ps=a[3]|0;v.wr=a[4]?2:0;v.mv=a[5]|0;v.n=a[6]|0;v.st=a[7]|0;if(!!a[8]!==!!v.go){v.go=a[8]?1:0;m38Btn();}}else if(k==='i'){const M=B.gu=B.gu||new Map();M.clear();for(const q of a[0]||[])M.set(Math.floor(q/100),q%100/99);}else if(k==='b'){const c=B.Q[a[0]|0];if(c)m38Kowa(c,1);}else if(k==='a'){v.am=1;}else if(k==='w'){v.wr=2;m38Snd('wire38',_m38v.set(B.Q[2].x,1,B.Q[2].z),{gain:.8});}else if(k==='o'){const c=B.Q[2];c.st=0;c.d=0;c.dy=0;v.tp=1;}},
 save(){const B=M38B;return {c:m38Pack(),ru:enemies.filter(e=>!e.dead).map(e=>e.run===m38Run?[1,e.g38,e.j38,e.k38,Math.round((e.w38||0)*10),e.s38|0]:e.run===m38Fuse?[2]:e.run===m38Kuruma?[3,e.c38]:0),un:enemies.filter(e=>!e.dead&&m38Un(e)).map(e=>e.nid*100+Math.round(Math.min(.96,e.no38||0)*99))};},
 load(R,nt){const S=SK,B=M38B,v=S.v=Object.assign(this.st(),S.v&&typeof S.v==='object'?S.v:{});if(!B.up||!B.Q)return;if(!Array.isArray(v.gs)||v.gs.length!==6)v.gs=[0,0,0,0,0,0];m38Narabe(R.c,0);{const c=B.Q[2];if(c.st===1){c.fs=9;c.s=v.s2+2.6+7*v.tp;c.d=3.1*(1-m38Yu(v.tp));m38Pose(c,0);}}if(nt){const M=B.gu=new Map();for(const q of R.un||[])M.set(Math.floor(q/100),q%100/99);}
  if(!NET.guest&&Array.isArray(R.ru)){const E=enemies.filter(e=>!e.dead);R.ru.forEach((q,i)=>{const e=E[i];if(!e||!Array.isArray(q))return;if(q[0]===1)Object.assign(e,{aggro:false,alertT:0,run:m38Run,nc:1,g38:q[1]|0,j38:q[2]|0,k38:q[3]|0,w38:q[4]/10,s38:q[5]|0,p38:null,no38:0,ut:0,ux:e.pos.x,uz:e.pos.z,un:0,t38:0});else if(q[0]===2)Object.assign(e,{aggro:false,alertT:0,run:m38Fuse,nc:1,no38:0,g38:6,j38:0,f38:e.yaw});else if(q[0]===3)Object.assign(e,{run:m38Kuruma,c38:q[1]|0,at:0,bt:.5,aggro:true});});}
  if(!nt){v.ak=v.ak>1?1:v.ak;if(v.fin===1)v.ot=0;if(v.fin===2)S.ev.push([3,()=>{if(SK.D===this&&G.state==='playing')endGame(false);}]);if(v.am)v.am=1;}if(S.T>7.2&&!S.dark){skDark(1);}for(const c of B.Q)c.lt=S.T>5.2+c.i*.42?0:1;B.gk='x';B.ff=NET.fireN|0;m38Btn();}};
// こわれた車：溝へ寄って止まり、燃える
function m38Moeru(c,dt){c.ft=(c.ft||0)+dt;if(c.ft<2.6){c.s+=2.6*Math.max(0,1-c.ft/2.4)*dt;c.d+=(c.tu-c.d)*Math.min(1,dt*1.7);m38Pose(c,dt);if(c.V){c.V.pos.set(c.x,c.y,c.z);c.V.yaw=c.yaw;}}if(c.ft<80)flWreck(c,c.x,c.y+1.1,c.z,dt,c.k==='truck'||c.k==='apc'?2.2:1.7,clamp(1.25-c.ft/80,.3,1));}
// レーダー：林道の線と、指揮車・トラックの形
function m38Radar(c,toR,x,z,R){const B=M38B,C=M38C;if(!B.T)return;const w=c.canvas.width/2;c.save();c.beginPath();c.arc(w,w,w-6,0,7);c.clip();c.lineWidth=8;c.lineJoin='round';c.strokeStyle='rgba(200,192,168,.30)';c.beginPath();let f=0;for(let q=-R;q<=R;q+=6){const Z=clamp(z+q,C.Z1,C.Z0),p=toR(m38X(Z),Z);f++?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);}c.stroke();
  for(const a of B.Q||[]){if(a.V||a.st>1)continue;const p=toR(a.x,a.z),q=toR(a.x+Math.sin(a.yaw)*4,a.z+Math.cos(a.yaw)*4);c.save();c.translate(p[0],p[1]);c.rotate(Math.atan2(q[1]-p[1],q[0]-p[0]));c.fillStyle='#05070a';c.fillRect(-9,-5.5,18,11);c.fillStyle=a.st===1?'#ffc21a':'#9fd8ff';c.fillRect(-7.4,-4,14.8,8);c.restore();}c.restore();c.beginPath();}
// ================= ゲームへのつなぎ =================
{const w=(f,g)=>g(f),is=()=>SK.D===SKD[38]&&M38B.up&&M38B.Q;
 rayWorld=w(rayWorld,f=>function(o,d,a,b,s){const h=f(o,d,a,b,s);if(is()&&h.t>1){const t=m38Ray(o,d,a,h.t);if(t<h.t){h.t=t;h.kind=M30K;h.obj=null;h.n=_m38h.clone();}}return h;});
 npcShoot=w(npcShoot,f=>function(n,e){f(n,e);if(is()&&(n.fireCd||0)<.35&&Math.random()<.6)M38B.fq=n;});
}
