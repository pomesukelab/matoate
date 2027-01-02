// ================= ズームで、武器に付いた照準器をのぞく（スマホと PC） =================
// 前は、機銃のズームで、銃の後ろ姿の上に、別に描いた鉄の輪が浮いていた（「機銃のサイトを覗くのではなく、画面に別のサイトが出るのが違和感があります」）。
// いまは、目を、武器に付いている照準器の線の上に置く。印は、ガラスの中の、はるか遠くにある光の像（ホログラム照準器と同じ）なので、目が少し動いても、銃の向いている先を指し続ける。
// 印は、弾の行く所に合わせてある。敵のほうへは寄せない。まわりを黒くかくさない。Quest にはズームがないので、何も変えない
const NZ={gl:null,f:null,mg:0,on:false,h:0};
const _n1=new V3(),_n2=new V3(),_n3=new V3(),_nM=new M4(),_nN=new M4();
// ---- 部品を作る道具：three の形 → 戦車や銃の材質（tkMat）で描ける形。[形, 絵の中の場所 uv, 場所, 回転]。角は 38 度より急なら折り目にする
// uv＝[まん中 u, v, 1m あたりの長さ]：機銃の絵（fp/tank/p/TKM）の中の、ほかの部品が使っている平らな所を借りる
function nzGeo(L){const P=[],N=[],U=[],T=[],I=[],mp=new Map(),a=new V3(),b=new V3(),c=new V3(),m=new M4(),e=new THREE.Euler();
  for(const [g0,uv,p,r] of L){const g=g0.index?g0.toNonIndexed():g0,A=g.attributes.position,n=A.count,q=[];m.makeRotationFromEuler(e.set(...(r||[0,0,0]))).setPosition(...p);for(let i=0;i<n;i++)q.push(new V3().fromBufferAttribute(A,i).applyMatrix4(m));
    const F=[],at=new Map(),K=v=>Math.round(v.x*2e4)+','+Math.round(v.y*2e4)+','+Math.round(v.z*2e4);for(let i=0;i<n;i+=3){b.subVectors(q[i+1],q[i]);c.subVectors(q[i+2],q[i]);const f=new V3().crossVectors(b,c);F.push(f,f.clone().normalize());for(let k=0;k<3;k++){const s=K(q[i+k]);(at.get(s)||at.set(s,[]).get(s)).push(i/3);}}
    for(let i=0;i<n;i+=3){const f=F[i/3*2+1],ax=Math.abs(f.x),ay=Math.abs(f.y),az=Math.abs(f.z);if(F[i/3*2].lengthSq()<1e-16)continue;
      for(let k=0;k<3;k++){const v=q[i+k];a.set(0,0,0);for(const j of at.get(K(v)))if(F[j*2+1].dot(f)>.788)a.add(F[j*2]);a.normalize();const s=az>=ax&&az>=ay?[v.x,v.y]:ay>=ax?[v.x,v.z]:[v.z,v.y],u=uv[0]+(s[0]-(az>=ax&&az>=ay||ay>=ax?p[0]:p[2]))*uv[2],w=uv[1]+(s[1]-(ay>=ax&&ay>az?p[2]:p[1]))*uv[2];
        const nx=Math.round(a.x*127),ny=Math.round(a.y*127),nz=Math.round(a.z*127),key=K(v)+'|'+nx+','+ny+','+nz+'|'+u.toFixed(4)+w.toFixed(4);let o=mp.get(key);if(o===undefined){mp.set(key,o=P.length/3);P.push(v.x,v.y,v.z);N.push(nx,ny,nz,0);U.push(Math.round(clamp(u,0,1)*65535),Math.round(clamp(w,0,1)*65535));if(ax>ay&&ax>az)T.push(0,0,127,127);else T.push(127,0,0,127);}I.push(o);}}}
  const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));h.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(N),4,true));h.setAttribute('tg',new THREE.BufferAttribute(new Int8Array(T),4,true));h.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(U),2,true));h.setIndex(new THREE.BufferAttribute(P.length/3>65535?new Uint32Array(I):new Uint16Array(I),1));h.userData.keep=true;return h;}
const nzEx=(s,d,b,c)=>new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:c||5});
// 窓の形：上の角は大きく、下の角は小さく丸い
function nzArch(w,h,rt,rb,t){const s=new THREE.Shape(),x=w/2,y=h/2;s.moveTo(-x-t+rb,-y);s.lineTo(x+t-rb,-y);s.quadraticCurveTo(x+t,-y,x+t,-y+rb);s.lineTo(x,y-rt);s.quadraticCurveTo(x,y,x-rt,y);s.lineTo(-x+rt,y);s.quadraticCurveTo(-x,y,-x,y-rt);s.lineTo(-x-t,-y+rb);s.quadraticCurveTo(-x-t,-y,-x-t+rb,-y);return s;}
function nzPoly(q,d,b){const s=new THREE.Shape();q.forEach((v,i)=>s[i?'lineTo':'moveTo'](v[0],v[1]));s.closePath();return nzEx(s,d,b);}
// ---- 機銃のガラスの照準器。NM＝窓のまん中（機銃の模型の座標）、窓の幅と高さ、目までの距離
const NM={y:.586,z:.470,w:.088,h:.058,er:.37,fov:38};
function nzMgBody(){const w=NM.w,h=NM.h,Y=NM.y,Z=NM.z,yb=-h/2-.0045,D=[.5918,.0264,.40],B=[.0147,.0488,.42],K=[.572,.664,.40],S=[.588,.805,.60],C=Math.PI/2,o=[],add=(g,u,x,y,z,a,b,c)=>o.push([g,u,[x,Y+y,Z+z],[a||0,b||0,c||0]]),cy=(r,l,n)=>new THREE.CylinderGeometry(r,r,l,n);
  {const s=nzArch(w+.0078,h+.0078,.0165,.004,.0022);s.holes.push(nzArch(w,h,.0125,.004,.0008));add(nzEx(s,.026,.0009),D,0,0,-.016);const t=nzArch(w+.0095,h+.0095,.0172,.005,.0022);t.holes.push(nzArch(w+.0036,h+.0036,.0142,.005,.0010));add(nzEx(t,.0045,.0008),B,0,0,.0125);}
  add(nzPoly([[-.0330,0],[-.0300,-.0150],[.0300,-.0150],[.0330,0]],.060,.0016),B,0,yb-.0005,-.040);add(nzPoly([[-.0255,0],[-.0235,-.0135],[.0235,-.0135],[.0255,0]],.050,.0012),K,0,yb-.0172,-.034);add(nzPoly([[-.0380,0],[-.0350,-.0070],[.0350,-.0070],[.0380,0]],.058,.0010),B,0,yb-.0320,-.038);
  for(const x of [.0135,.0235])add(cy(.0036,.0024,12),K,x,yb-.0080,-.0420,C);for(const x of [-.0250,.0000])add(cy(.0021,.0020,6),S,x,yb-.0080,-.0418,C);
  add(cy(.0082,.0100,14),K,.0385,yb-.0085,-.008,0,0,C);add(cy(.0050,.0016,12),S,.0440,yb-.0085,-.008,0,0,C);add(cy(.0052,.0080,12),S,-.0370,yb-.0085,-.010,0,0,C);add(nzPoly([[-.003,-.004],[-.003,.004],[.022,.0032],[.022,-.0032]],.0045,.0008),S,-.0435,yb-.0355,-.012,0,C,0);
  return nzGeo(o);}
// 前からの鉄の照準（輪と棒）は、じゃまにならないようにたたむ。その上にガラスの照準器を載せた、機銃の本体（材質は同じなので、描く回数は増えない）
function nzRecv(g){const P=g.attributes.position.array,a=P.slice(),h=new THREE.BufferGeometry();for(let i=0;i<a.length;i+=3){const y=a[i+1],z=a[i+2];if(z>.418&&z<.49&&y>.5075)a[i+1]=.5075;if(z>.43&&z<.458&&y>.53)a[i+1]=.5;if(z>1.085&&z<1.14&&y>.505)a[i+1]=.505+(y-.505)*.15;}
  for(const k of ['normal','tg','uv'])h.setAttribute(k,g.attributes[k]);h.setAttribute('position',new THREE.BufferAttribute(a,3));h.setIndex(g.index);const I=new M4(),o=vkJoin([[h,I],[nzMgBody(),I]]);o.computeBoundingBox();return o;}
// 銃身の、持ち運び用の取っ手は、窓の中に立って見えるので、右へ倒す（銃身につながっていない形のうち、上へ出ている物が取っ手）
function nzBarrel(g){const P=g.attributes.position.array,I=g.index.array,n=P.length/3,F=new Int32Array(n).map((_,i)=>i),f=i=>{while(F[i]!==i)i=F[i]=F[F[i]];return i;},m=new Map();for(let i=0;i<n;i++){const k=Math.round(P[i*3]*5e3)+','+Math.round(P[i*3+1]*5e3)+','+Math.round(P[i*3+2]*5e3);if(m.has(k))F[f(i)]=f(m.get(k));else m.set(k,i);}for(let i=0;i<I.length;i+=3){F[f(I[i])]=f(I[i+1]);F[f(I[i+1])]=f(I[i+2]);}
  const T=new Float32Array(n).fill(-9),a=P.slice(),N=g.attributes.normal,b=N.array.slice(),y0=TK.M.meta.mz[1],c=Math.cos(1.4),s=Math.sin(1.4),q=N.itemSize,h=new THREE.BufferGeometry();for(let i=0;i<n;i++){const r=f(i);T[r]=Math.max(T[r],P[i*3+1]);}
  for(let i=0;i<n;i++){const t=T[f(i)];if(t<.54)continue;const x=P[i*3],y=P[i*3+1]-y0,u=b[i*q],v=b[i*q+1];a[i*3]=x*c-y*s;a[i*3+1]=y0+x*s+y*c;b[i*q]=u*c-v*s;b[i*q+1]=u*s+v*c;}
  for(const k of ['tg','uv'])h.setAttribute(k,g.attributes[k]);h.setAttribute('position',new THREE.BufferAttribute(a,3));h.setAttribute('normal',new THREE.BufferAttribute(b,q,true));h.setIndex(g.index);h.computeBoundingBox();h.computeBoundingSphere();h.userData.keep=true;return h;}
// 機銃の 5 部品の、距離ごとの形。Quest は前のまま
function nzLod(Q){if(VR.on)return Q.M;if(!Q.F){const g=nzRecv(Q.M[1][0]),b=nzBarrel(Q.M[2][0]);Q.F=Q.M.slice();Q.F[1]=[g,vwSimp(g,.24,.006),vwSimp(g,.05,.04)];Q.F[2]=[b,vwSimp(b,.22,.01),vwSimp(b,.05,.04)];}return Q.F;}
// ---- ガラス：うっすらした色と照り返し、その中の光の印。1 枚だけ作って、のぞいている銃に付ける
// M＝世界の向き → 銃の向き。o＝弾の行く所の向き（度）。r＝装填の進み、e＝弾切れ、h＝当たった、px＝画面の 1 点が何度か
function nzPane(){if(NZ.gl)return NZ.gl;const w=NM.w,h=NM.h,g=new THREE.ShapeGeometry(nzArch(w,h,.0125,.004,.0008),5),P=[...g.attributes.position.array],I=[...g.index.array],n=P.length/3,x=-.0140,y=-h/2-.0125,r=.0022,z=-.0465;for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])P.push(x+a*r,y+b*r,z);I.push(n,n+2,n+1,n,n+3,n+2);const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(I);
  const v=q=>({value:q}),u=NZ.u={M:v(new M4()),c:v(new THREE.Color('#ffa82e')),o:v(new THREE.Vector2()),hs:v(new THREE.Vector2(w/2,h/2)),L:v(new THREE.Vector2(x,y)),px:v(.1),ta:v(.03),rf:v(1),k:v(1),r:v(1),e:v(0),h:v(0)};
  const m=NZ.gl=new THREE.Mesh(G,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'varying vec3 w;varying vec2 q;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;q=position.xy;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:NZR+`uniform vec2 hs,L;uniform float ta,rf;varying vec2 q;void main(){if(q.y<-hs.y-.002){float d=length(q-L)/.0011,a=1.-smoothstep(.75,1.,d);gl_FragColor=vec4(vec3(.25,1.,.42)*(.55+rf*.6),a+exp(-max(0.,d-1.)*3.)*.18);return;}
  vec4 s=nzRet();vec2 n=q/hs;float f=(smoothstep(.22,0.,abs(n.x*.8+n.y*.6-.92))*.05+smoothstep(.10,0.,abs(n.x*.8+n.y*.6-.50))*.02)*rf;gl_FragColor=vec4(mix(vec3(.55,.74,.78)+f*3.,s.rgb,s.a),max((ta+f)*(1.-s.a),s.a));}`}));
  m.renderOrder=8;m.frustumCulled=false;m.visible=false;return m;}
// 光の印：輪と点、横と下の短い線。装填中は輪が時計まわりに満ちていく。当たると、赤い 4 本の線
const NZR=`uniform mat4 M;uniform vec3 c;uniform vec2 o;uniform float px,k,r,e,h;varying vec3 w;float nl(float d,float t){return 1.-smoothstep(t,t+px*.62,d);}float nb(float d,float t){return 1.-smoothstep(t,t+px*1.5+.03,d);}
vec4 nzRet(){vec3 d=(M*vec4(w-cameraPosition,0.)).xyz;if(d.z<=0.)return vec4(0.);vec2 a=vec2(atan(d.x,d.z),atan(d.y,d.z))*57.29578-o,b=abs(a);float l=length(a),R=nl(abs(l-1.25),.058),t=fract(atan(-a.x,a.y)/6.28318+1.);R*=t<r?1.:.26;
  float m=max(b.x,b.y),T=nl(min(b.x,b.y),.045)*smoothstep(1.24,1.27,m)*(1.-smoothstep(1.67,1.71,m));if(a.y>0.&&b.x<b.y)T=0.;float bz=(r<1.||e>.5)?.34:1.,D=nl(l,.13),g=(exp(-abs(l-1.25)*5.)*.08+exp(-l*5.)*.14)*bz,s=clamp(max(max(R*(e>.5?.5:1.),T*bz),D*bz)+g*.7,0.,1.)*k;vec3 q=mix(c,vec3(.72,.68,.60),e)*1.12+vec3(.1)*D;
  float K=max(nb(abs(l-1.25),.06),nb(l,.15))*.30*k*bz;if(h>.001){float x=(b.x+b.y)*.70711,y=abs(b.x-b.y)*.70711,H=nl(y,.055)*smoothstep(1.66,1.70,x)*(1.-smoothstep(2.42,2.46,x))*min(1.,h*14.)*k;if(H>s){q=vec3(1.,.16,.10)*1.15;s=H;}}float A=s+(1.-s)*K;return vec4(q*s/max(A,1e-4),A);}
`;
// 印の向きと、状態。o＝照準器の座標の親、m＝弾の行く所（世界の場所）。毎コマ、描く直前の場所で決める
function nzSet(g,mark){const u=NZ.u;g.updateWorldMatrix(true,false);u.M.value.copy(g.matrixWorld).invert();_n1.copy(mark).sub(camera.position).transformDirection(u.M.value);u.o.value.set(Math.atan2(_n1.x,_n1.z),Math.atan2(_n1.y,_n1.z)).multiplyScalar(57.29578);u.px.value=camera.fov/((SG.H||innerHeight)||390);}
const nzDim=()=>WX==='night'||CAVE?.22:WX==='rain'||WX==='dusk'?.6:1;
// 夜は、ガラスの照り返しと印の明るさを弱くし、銃の形が分かるくらいの、ほのかな灯りを足す。k＝のぞき具合
function nzEnv(k){const u=NZ.u,q=nzDim();u.ta.value=.006+.024*Math.max(0,(q-.22)/.78);u.rf.value=q;u.c.value.set('#ffa82e').multiplyScalar(q<.5?.5:1);TKE.value=q<.5?.09*k:0;}
const nzUp=(v,me)=>me&&v.mg&&!VR.on&&CO.zk>.02; // 自分の機銃をのぞいている（銃を、いちばん細かい形で描く）
const nzFov=a=>clamp(Math.atan(.24/a)*114.592,NM.fov,58); // 縦に持ったスマホでは、横にせまくなりすぎないように、少し広く
// ---- 機銃：目を、銃の照準の線へ移す。k＝のぞき具合（0〜1）。coCam と coFpv の最後に呼ぶ。銃の反動の小さなゆれは、目には伝えない
function nzMgCam(T,f,k){const m=T.my;if(VR.on||!(k>.001)||!m)return;const S=m.S,p=TK.M.meta.part.piv,e=k*k*(3-2*k),pr=T.mgp||T.tur;pr.updateWorldMatrix(true,false);
  _nM.copy(pr.matrixWorld).multiply(_nN.makeRotationY(m.y).setPosition(S.x,S.y,S.z)).multiply(_nN.makeScale(S.k,S.k,S.k)).multiply(_nN.makeRotationX(-m.p).setPosition(p[0],p[1],p[2]));
  camera.position.lerp(_n1.set(0,NM.y-p[1],NM.z-NM.er-p[2]).applyMatrix4(_nM),e);
  // 速く振り向いたときは、銃が追いつくまでの一瞬、眺めは銃から .2rad より離れない。銃がもう動けない向き（上下の限り、ほかの人の体）では、視線のほうも止める
  _n2.set(0,0,1).transformDirection(_nM);if(k>.9&&G.state==='playing'){if(m.lp){const q=Math.asin(clamp(_n2.y,-1,1));if((P.pitch-q)*m.lp>0)P.pitch=q+clamp(P.pitch-q,-.06,.06);}if(m.ly){const y=Math.atan2(_n2.x,_n2.z),d=wrapPi(P.yaw-y);if(d*m.ly>0)P.yaw=y+clamp(d,-.06,.06);}}
  const c=f.dot(_n2),L=.2+2.9*(1-e);if(L<3&&c<Math.cos(L)){_n3.copy(f).addScaledVector(_n2,-c);if(_n3.lengthSq()>1e-8)f.copy(_n2).multiplyScalar(Math.cos(L)).addScaledVector(_n3.normalize(),Math.sin(L));}camera.lookAt(tmpA.copy(camera.position).add(f));}
// 毎コマ（sgFrame から）：ガラスと印。のぞいているのが自分の機銃のときだけ出す
function nzMgFrame(v){TKE.value=0;if(!v)CO.zk=0;const T=v&&v.mg&&VTanks.get(v),k=T&&!VR.on&&SG.on&&SG.k==='mg'?CO.zk:0,g=NZ.gl;NZ.mg=k;if(!(k>.02)){if(g)g.visible=false;return false;}
  const p=TK.M.meta.part.piv,o=nzPane(),u=NZ.u,m=T.my;if(!TK.lod&&m.M[1].geometry===TK.M.g[1]){const f=NZ.f||(NZ.f=[nzRecv(TK.M.g[1]),nzBarrel(TK.M.g[2])]);m.M[1].geometry=f[0];m.M[2].geometry=f[1];}if(o.parent!==m.P){m.P.add(o);o.position.set(-p[0],NM.y-p[1],NM.z+.004-p[2]);}o.visible=true;nzSet(m.P,SG.p);nzEnv(k);u.k.value=clamp((k-.25)/.5,0,1);u.r.value=SG.r;u.e.value=SG.e?1:0;u.h.value=SG.h;return k>.5;}
