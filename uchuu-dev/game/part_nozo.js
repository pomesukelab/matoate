// ================= ズームで、武器に付いた照準器をのぞく（スマホと PC） =================
// 前は、機銃のズームで、銃の後ろ姿の上に、別に描いた鉄の輪が浮いていた（「機銃のサイトを覗くのではなく、画面に別のサイトが出るのが違和感があります」）。
// いまは、目を、武器に付いている照準器の線の上に置く。印は、ガラスの中の、はるか遠くにある光の像（ホログラム照準器と同じ）なので、目が少し動いても、銃の向いている先を指し続ける。
// 印は、弾の行く所に合わせてある。敵のほうへは寄せない。まわりを黒くかくさない。Quest にはズームがないので、何も変えない
const NZ={gl:null,f:null,mg:0,wm:2};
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
  const v=q=>({value:q}),u=NZ.u={M:v(new M4()),c:v(new THREE.Color('#ffa82e')),o:v(new THREE.Vector2()),hs:v(new THREE.Vector2(w/2,h/2)),L:v(new THREE.Vector2(x,y)),px:v(.1),ta:v(.03),rf:v(1),k:v(1),r:v(1),e:v(0),h:v(0),rg:v(1)};
  const m=NZ.gl=new THREE.Mesh(G,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'varying vec3 w;varying vec2 q;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;q=position.xy;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:NZR+`uniform vec2 hs,L;uniform float ta,rf;varying vec2 q;void main(){if(q.y<-hs.y-.002){float d=length(q-L)/.0011,a=1.-smoothstep(.75,1.,d);gl_FragColor=vec4(vec3(.25,1.,.42)*(.55+rf*.6),a+exp(-max(0.,d-1.)*3.)*.18);return;}
  vec4 s=nzRet();vec2 n=q/hs;float f=(smoothstep(.22,0.,abs(n.x*.8+n.y*.6-.92))*.05+smoothstep(.10,0.,abs(n.x*.8+n.y*.6-.50))*.02)*rf,g=(ta+f)*(1.-s.a),A=s.a+g;gl_FragColor=vec4((s.rgb*s.a+(vec3(.55,.74,.78)+f*3.)*g)/max(A,1e-4),A);}`}));
  m.renderOrder=8;m.frustumCulled=false;m.visible=false;return m;}
// 光の印：輪と点、横と下の短い線。装填中は輪が時計まわりに満ちていく。当たると、赤い 4 本の線
const NZR=`uniform mat4 M;uniform vec3 c;uniform vec2 o;uniform float px,k,r,e,h,rg;varying vec3 w;float nl(float d,float t){return 1.-smoothstep(t,t+px*.62,d);}float nb(float d,float t){return 1.-smoothstep(t,t+px*1.5+.03,d);}
vec4 nzRet(){vec3 d=(M*vec4(w-cameraPosition,0.)).xyz;if(d.z<=0.)return vec4(0.);vec2 a=vec2(atan(d.x,d.z),atan(d.y,d.z))*57.29578-o,b=abs(a);float l=length(a),R=nl(abs(l-1.25),.058),t=fract(atan(-a.x,a.y)/6.28318+1.);R*=(t<r?1.:.26)*rg;
  float m=max(b.x,b.y),T=nl(min(b.x,b.y),.045)*smoothstep(1.24,1.27,m)*(1.-smoothstep(1.67,1.71,m));if(a.y>0.&&b.x<b.y)T=0.;T*=rg;float bz=(r<1.||e>.5)?.34:1.,D=nl(l,.25-.12*rg),g=(exp(-abs(l-1.25)*5.)*.08*rg+exp(-l*5.)*.14)*bz,s=clamp(max(max(R*(e>.5?.5:1.),T*bz),D*bz)+g*.7,0.,1.)*k;vec3 q=mix(c,vec3(.72,.68,.60),e)*(1.12+.25*D);
  float K=max(nb(abs(l-1.25),.06)*rg,nb(l,.15))*.30*k*bz;if(h>.001){float x=(b.x+b.y)*.70711,y=abs(b.x-b.y)*.70711,H=nl(y,.055)*smoothstep(1.66,1.70,x)*(1.-smoothstep(2.42,2.46,x))*min(1.,h*14.)*k;if(H>s){q=vec3(1.,.16,.10)*1.15;s=H;}}float A=s+(1.-s)*K;return vec4(q*s/max(A,1e-4),A);}
`;
// 印の向きと、状態。o＝照準器の座標の親、m＝弾の行く所（世界の場所）。毎コマ、描く直前の場所で決める
function nzSet(g,mark){const u=NZ.u;g.updateWorldMatrix(true,false);u.M.value.copy(g.matrixWorld).invert();_n1.copy(mark).sub(camera.position).transformDirection(u.M.value);u.o.value.set(Math.atan2(_n1.x,_n1.z),Math.atan2(_n1.y,_n1.z)).multiplyScalar(57.29578);u.px.value=camera.fov/((SG.H||innerHeight)||390);}
const nzDim=()=>WX==='night'||CAVE?.22:WX==='rain'||WX==='dusk'?.6:1;
const nzCol=(c,r,g,b)=>c.setRGB(r,g,b).multiplyScalar(nzDim()<.5?.36:1); // 印の色（線形の値）。夜は画面の明るさが上がるので、その分だけ弱くする（弱くしないと、白くにじむ）
// 夜は、ガラスの照り返しと印の明るさを弱くし、銃の形が分かるくらいの、ほのかな灯りを足す。k＝のぞき具合
function nzEnv(k){const u=NZ.u,q=nzDim();u.ta.value=.006+.024*Math.max(0,(q-.22)/.78);u.rf.value=q;u.rg.value=1;nzCol(u.c.value,1,.44,.07);TKE.value=q<.5?.09*k:0;}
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
function nzMgFrame(v){if(!v)CO.zk=0;const T=v&&v.mg&&VTanks.get(v),st=T&&!VR.on&&SG.on&&SG.k==='mg',k=st?CO.zk:0,g=NZ.gl,wm=st&&NZ.wm>0&&!(k>.02);NZ.mg=k;if(wm)NZ.wm--;if(!(k>.02)&&!wm){if(g)g.visible=false;return false;} // wm：初めて機銃の席に着いたとき、のぞく前に 2 コマだけ、印なしで描いておく（のぞいた瞬間に止まらないように）
 
  const p=TK.M.meta.part.piv,o=nzPane(),u=NZ.u,m=T.my;if(!TK.lod&&m.M[1].geometry===TK.M.g[1]){const f=NZ.f||(NZ.f=[nzRecv(TK.M.g[1]),nzBarrel(TK.M.g[2])]);m.M[1].geometry=f[0];m.M[2].geometry=f[1];}if(o.parent!==m.P){m.P.add(o);o.position.set(-p[0],NM.y-p[1],NM.z+.004-p[2]);}o.visible=true;nzSet(m.P,SG.p);nzEnv(k);u.k.value=clamp((k-.25)/.5,0,1);u.r.value=SG.r;u.e.value=SG.e?1:0;u.h.value=SG.h;return k>.5;}
// ================= 手持ちの銃をのぞく =================
// ズームすると、目が銃の照準の線まで動き、目の前に銃を構える。窓の付いた銃は窓の中の光の印、狙撃銃などはスコープの筒の中、ロケット砲は横に付いた照準器をのぞく。
// 銃は目の前に置いた別の形（fp/nz。見える所だけの軽い形。作り方は asset/work/nozo.mjs）。弾の計算は「一人称」と同じ（目のまん中から、まっすぐ）なので、印はいつも画面のまん中＝弾の行く所。銃がゆれても、印はずれない
// 投げる物、火炎放射器、無線機などは、付いている照準器がないので、前からのズームのまま。形を読み終わるまでと、読めなかったときも、前からのズームのまま
const NZK=new Set('HR HN TD PL BW XR VC AS SL DB LG LZ GL CB LS QS SP HV RG FC ST RP GG CS NP HM MX BS WH'.split(' '));
const NA={k:0,r:0,q:0,rc:0,f:1,h:0,on:false,a:null,key:'',M:new Map(),g:null,p:null,u:null,ax:null,pn:null,ln:null,sx:0,sy:0,yw:0,pt:0,sh:-1,eye:1.52,t:0,wm:0},NZS=.5; // NZS：銃を目のほうへ縮めて描く割合（見え方は同じ。壁ぎわで、銃の先が壁にささらない）
const [NZB,NZA]=REALX.nz||[{value:new THREE.Vector4()},{value:1}]; // スコープの外をぼかす：まん中（画面の割合）、半径（縦の割合）、強さ。画面の縦横の比
const NZL=[.048,-.100,.010,-7,4,8],NZR_=[.012,0,0,-3,3,-14],NZP=[0,0,0,0,0,0]; // 構える前の姿勢と、弾を入れかえている間の姿勢：右へ、上へ、奥へ（m）、上向き、左向き、傾き（度）。入れかえのときに下げる深さは、銃ごとに nzDip（照準器の頭が、画面のまん中より少し下まで下がる）。asset/work/nozo.mjs の POSES は、この間の姿勢で見える面を残している
function nzLoad(k){let a=NA.M.get(k);if(a||!NZK.has(k))return a;a={ok:0,k,T:[],L:[]};NA.M.set(k,a);(async()=>{const u='fp/nz/'+k,[b,c,n,m]=await Promise.all([fetch(u+'.bin').then(r=>{if(!r.ok)throw new Error(k);return r.arrayBuffer();}),fpTex(u+'_c.jpg',8),fpTex(u+'_n.jpg',4),fpTex(u+'_m.jpg',2)]),o=vkGeo(b);a.T=[c,n,m];if(NA.M.get(k)!==a){nzFree(a);return;}
    for(const t of a.T){await new Promise(f=>requestAnimationFrame(f));renderer.initTexture(t);}a.h=o.h.meta;a.C=a.h.nz;a.mat=tkMat({c,n,m},6);for(const [id,L] of o.parts){const q=new THREE.Mesh(L[0],a.mat);q.frustumCulled=false;q.receiveShadow=true;q.renderOrder=-1;if(id===5&&a.h.drum){const g=a.rot=new THREE.Group();g.position.set(a.h.drum[0],a.h.drum[1],0);q.position.set(-a.h.drum[0],-a.h.drum[1],0);g.add(q);a.L.push(g);}else a.L.push(q);a.G=(a.G||[]).concat(L[0]);}a.ok=1;NA.wm=2;})().catch(e=>{console.warn('照準器の形',k,e);a.ng=1;setTimeout(()=>{if(NA.M.get(k)===a)NA.M.delete(k);},15000);});return a;}
function nzFree(a){for(const t of a.T)t.dispose();if(a.mat)a.mat.dispose();for(const g of a.G||[])g.dispose();}
// 持っている 2 つの銃の形だけを読んでおき、替えたら前の物を返す
function nzPre(){if(VR.on)return;const q=new Set(W.st.map(w=>w&&w.series));for(const [k,a] of NA.M)if(!q.has(k)){if(NA.a===a){NA.a=null;NA.key='';if(NA.u)for(const o of a.L)NA.u.remove(o);}NA.M.delete(k);nzFree(a);}for(const k of q)if(NZK.has(k))nzLoad(k);}
const nzGun=w=>{const a=w&&!VR.on&&NA.M.get(w.series);return a&&a.ok?a:null;},nzHas=()=>!!nzGun(W.st[W.cur]),nzHide=()=>NA.hid=NA.k>(FPV?.35:.6);
const nzDip=(C,t)=>{const E=C.eye,d=C.bead?.27:C.z-E[2];return -Math.max(.02,(C.bead?0:C.r?C.r*(C.sq?1.75:1.22):C.y+C.h/2+.005-E[1])+.40*t*d-(d-.10)*.0523);}; // t＝銃を描く縦の広さ（横に持ったとき）
function nzMake(){const g=NA.g=new THREE.Group(),p=NA.p=new THREE.Group(),u=NA.u=new THREE.Group(),x=NA.ax=new THREE.Object3D();p.rotation.order='YXZ';u.rotation.y=x.rotation.y=Math.PI;g.add(p);p.add(u);g.visible=false;camera.add(g,x);const o=nzPane();
  const m=NA.pn=new THREE.Mesh(new THREE.PlaneGeometry(.06,.06),o.material);m.renderOrder=8;m.frustumCulled=false;m.visible=false;u.add(m);
  const v=q=>({value:q}),l=NA.ln=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:NA.U={tl:v(.3),px:v(.01),op:v(1),h:v(0),fa:v(1),nt:v(0),ce:v(1.012),sq:v(0),ty:v(0),br:v(.3),c:v(new THREE.Color('#ff4a1c'))},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'varying vec2 q;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);q=position.xy;v=p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:NZLN}));l.renderOrder=8;l.frustumCulled=false;l.visible=false;u.add(l);}
// 照準器のレンズ。印は画面のまん中（弾の行く所）から測る。ふちの暗がりは、レンズの形から。sq＝角の丸い四角のレンズ、ce＝レンズのまわりの枠の内がわまでの広さ
// ty＝印の形：0 狙撃銃（黒い細い十字と目もり、赤い点）、1 ロケット砲（赤い輪と十字）、2 ミサイル（緑のかぎ印。br＝ロックできる広さ）。1 と 2 は Quest の照準器の中の絵（adsRet）と同じ形
const NZLN=`uniform float tl,px,op,h,fa,nt,ce,sq,ty,br;uniform vec3 c;varying vec2 q;varying vec3 v;float ln(float d,float t){return 1.-smoothstep(t,t+px,d);}float bx(vec2 b,float x0,float x1,float t){return ln(b.y,t)*smoothstep(x0-px,x0,b.x)*(1.-smoothstep(x1,x1+px,b.x));}
void main(){vec2 p=v.xy/max(.0001,-v.z)/tl,b=abs(p),z=q*ce;float l=length(z);if(sq>.5){vec2 g=abs(z)-.77;l=.77+length(max(g,0.))+min(max(g.x,g.y),0.);}if(l>ce)discard;float d=length(p),n=min(b.x,b.y),m=max(b.x,b.y),w=smoothstep(.80,1.,l),sh=smoothstep(.45,0.,abs(q.x*.8+q.y*.6-.82))*.045*(1.-nt*.8),A=w*w*.95,G;vec3 o=vec3(.012,.015,.015),g=c;vec2 e=b.x<b.y?b:b.yx;
 if(ty<.5){float thin=ln(n,.0016)*smoothstep(.030,.034,m),post=ln(n,.0100)*smoothstep(.56,.565,m),tk=ln(abs(fract(e.y/.11+.5)-.5)*.11,.0012)*step(e.x,.020)*step(.08,e.y)*step(e.y,.56),L=max(max(thin,post),tk);A=max(A,L*(.90-.25*nt));G=max(ln(d,.0080),nt*.55*ln(n,.0016)*smoothstep(.034,.038,m)*(1.-smoothstep(.20,.205,m)));}
 else if(ty<1.5)G=max(max(ln(d,.014),ln(abs(d-.235),.0075)),max(bx(e.yx,.235,.53,.0070),bx(e.yx,.72,.84,.0055)));
 else{vec2 k=abs(b-br);float s=max(br*.38,.06);G=max(ln(k.x,.0085)*step(b.y,br+.0085)*step(br-s,b.y),ln(k.y,.0085)*step(b.x,br+.0085)*step(br-s,b.x));G=max(G,max(ln(d,.012),b.x>b.y?bx(b,.70,.84,.0065):0.));}
 G*=fa;{float K=ty<.5?0.:G;G=smoothstep(0.,1.,G);o=mix(o,g,G);A=max(A,G);A=max(A,K);}
 if(h>.001){float x=(b.x+b.y)*.70711,y=abs(b.x-b.y)*.70711,r0=ty<.5?.085:ty<1.5?.285:br*1.414+.05,H=ln(y,ty<.5?.0070:.0110)*smoothstep(r0,r0+.003,x)*(1.-smoothstep(r0+.07,r0+.073,x))*min(1.,h*14.);o=mix(o,ty>1.5?vec3(1.,.30,.10):vec3(1.,.13,.08),H);A=max(A,H);}
 o=mix(o,vec3(.62,.76,.82),sh*(1.-A));A=max(A,.02+sh);o=mix(vec3(.006,.010,.012)+vec3(.05,.065,.075)*smoothstep(.5,0.,abs(q.x*.6+q.y*.8-.55)),o,op);A=max(A,1.-op);if(l>1.){float t=(l-1.)/(ce-1.);o=(mix(vec3(.050,.056,.062),vec3(.012,.014,.016),smoothstep(0.,.25,t))+vec3(.060,.070,.080)*smoothstep(.1,1.,z.y/l)*smoothstep(.35,.9,t))*(1.-nt*.75);A=1.;}gl_FragColor=vec4(o,A);}`;
// 毎コマ、目の場所を決める前に呼ぶ：のぞき具合 k（0 ふだん、1 目が照準の線の上）を進めて返す
function nzHand(dt){if((G.state==='win'||G.state==='over')&&!VR.on){G.zoom=false;if(NA.hid&&!nzHide())player.visible=!VEH.cur&&!(FP.on&&(!TP.sk||P.rollT>0));} // 作戦の終わり：のぞくのをやめて、自分の体をもどす（この間は、体の更新が止まっている）
  TKE.value=0;NZB.value.w=0;if(NZM.length)nzMae();const pl=G.state==='playing'&&!VEH.cur&&!VR.on,w=W.st[W.cur];if(pl&&(NA.t-=dt)<=0){NA.t=.5;nzPre();}const a=pl?nzGun(w):null,low0=P.downT>0||P.downed||P.heldBy||SK.yk,on=!!a&&G.zoom&&!low0;NA.gz=G.zoom;if(a&&low0)G.zoom=false; // 倒れている間やつかまった間は、ふつうの三人称で見る（このコマの目の計算の間だけ。nzView でもどす）
 
  NA.k+=((on?1:0)-NA.k)*Math.min(1,dt*10);if(Math.abs((on?1:0)-NA.k)<.004)NA.k=on?1:0;if(VEH.cur||VR.on||G.state==='title')NA.k=0;const low=P.rollT>0||!on;
  if(a&&NA.key!==a.k){if(NA.a&&NA.u)for(const o of NA.a.L)NA.u.remove(o);NA.a=a;NA.key=a.k;NA.r=0;NA.rc=0;if(!NA.g)nzMake();for(const o of a.L)NA.u.add(o);}
  const t=low||!(NA.k>(FPV?.25:.4))||!a?0:1;NA.r+=(t-NA.r)*(1-Math.exp(-dt*(t?13:11)));if(Math.abs(t-NA.r)<.002)NA.r=t;const rl=w&&W.reloadT[W.cur]>0&&w.reload>0?1-W.reloadT[W.cur]/w.reload:-1,q=rl>=0&&rl<Math.max(.5,1-.28/Math.max(.3,w.reload))?1:0;NA.q+=(q-NA.q)*(1-Math.exp(-dt*(q?9:12)));if(NA.q<.002)NA.q=0;
  const e=P.rollT>0?.85:1.52;NA.eye+=(e-NA.eye)*Math.min(1,dt*(P.rollT>0?14:8));return NA.k;}
// 三人称の目の場所から、銃をのぞく目の場所へ移す
function nzEye(k){const e=k*k*(3-2*k),hs=Math.hypot(P.vel.x,P.vel.z);_n1.set(P.pos.x,P.pos.y+NA.eye+fpBob(P.walk,hs)+SQ.step(0),P.pos.z).addScaledVector(fwdFlat(_n2),.02);camera.position.lerp(_n1,e);camOff.a=camOff.dist=camOff.dist+(.25-camOff.dist)*e;}
const nzWin=(C,a)=>{const t=Math.tan((C.g||40)*Math.PI/360);return C.r?Math.max(t,C.r/(C.z-C.eye[2])/(.94*a)):t*clamp(.62/a,1,1.35);}; // 銃を描く縦の広さ（tan）。縦に持ったスマホでは、画面の幅をふさがないように、少し小さく描く
// 毎コマ、目の場所と向きが決まったあとに呼ぶ：銃の姿勢、印、スコープの外のぼかし
function nzView(dt){if(NA.gz)G.zoom=true;NA.gz=false;const a=NA.a,k=NA.k,on=!!a&&a.ok&&k>(FPV?.3:.52)&&!VEH.cur,wm=NA.wm>0&&!!a&&!on;NA.on=on&&k>.5;if(!NA.g)return;if(wm)NA.wm--;NA.g.visible=on||wm;if(NA.pn)NA.pn.visible=NA.ln.visible=wm;if(!on&&!wm)return;
  const C=a.C,E=C.eye,H=a.h,as=camera.aspect||1,sc=!!C.r,tf=Math.tan(camera.fov*Math.PI/360),tg=nzWin(C,as),f=NA.f=tf/tg,hs=Math.hypot(P.vel.x,P.vel.z),mv=P.onGround&&P.rollT<=0?Math.min(1,hs/8):0,K=sc?.3:1;
  // 撃ったときの反動：銃だけが下がって、すぐもどる。向きを変えると、銃が少し遅れてついて来る。どちらも、印の場所は変えない
  if(NA.sh!==NET.fireN){if(NA.sh>=0&&NA.on){const w=W.st[W.cur],b=!(w&&w.kind==='gun'&&w.rof>4);NA.rc=Math.min(1.5,NA.rc*.6+(b?1.2:.42));}NA.sh=NET.fireN;}NA.rc*=Math.exp(-dt*13);
  const id=1/Math.max(.004,dt),vy=clamp(wrapPi(P.yaw-NA.yw)*id,-6,6),vp=clamp((P.pitch-NA.pt)*id,-6,6);NA.yw=P.yaw;NA.pt=P.pitch;NA.sx+=(vy*.0022-NA.sx)*Math.min(1,dt*11);NA.sy+=(-vp*.0018-NA.sy)*Math.min(1,dt*11);
  const r=1-NA.r,q=NA.q,r2=r*r*(3-2*r),Z=NZP;for(let i=0;i<6;i++)Z[i]=NZL[i]*r2+NZR_[i]*q*(1-r2);if(q>0)Z[1]+=nzDip(C,nzWin(C,2.2))*q*(1-r2);const s=reduceMotion?.3:1;
  Z[0]+=(NA.sx+Math.sin(P.walk*.75)*mv*.0026*s)*K;Z[1]+=(NA.sy-(.5-.5*Math.cos(P.walk*1.5))*mv*.0034*s+Math.sin(time*1.15)*.0005)*K;Z[2]-=NA.rc*(sc?.010:C.bead?.022:.013);Z[3]+=NA.rc*(sc?.35:C.bead?.45:1.1);if(C.bead)Z[1]-=NA.rc*.0075; // 照星の銃は、跳ね上がると的がかくれるので、手もとが沈んで後ろへ下がる形にする
 
  const D=Math.PI/180,p=NA.p;NA.g.scale.set(NZS*f,NZS*f,NZS);NA.g.position.set(0,0,wm?5:0);p.position.set(Z[0],-.12+Z[1],-.10-Z[2]);p.rotation.set(Z[3]*D,Z[4]*D,Z[5]*D);NA.u.position.set(E[0],-E[1]+.12,E[2]+.10);if(a.rot)a.rot.rotation.z=H.drum&&(W.st[W.cur]||{}).spin?ARM.ang||0:(NA.dr=(NA.dr||0)+((NET.fireN%6)*Math.PI/3-(NA.dr||0))*Math.min(1,dt*18));
  if(G.hitT>0)NA.h=1;else NA.h=Math.max(0,NA.h-dt*7);const nt=nzDim(),fa=RGS.far?.35:1,rr=clamp((NA.r-.55)/.4,0,1)*(1-clamp(q*1.6,0,1));
  if(sc){const l=NA.ln,U=NA.U,ce=C.cell||1.012,w=W.st[W.cur]||{};l.visible=true;l.scale.set(C.r*ce,C.r*ce,1);U.ce.value=ce;U.sq.value=C.sq?1:0;U.ty.value=C.sq?w.home?2:1:0;l.position.set(E[0],E[1],C.z+.0004);U.tl.value=C.r/(C.z-E[2])*f;U.px.value=1.3*2*tf/((renderer.domElement.height||800)*U.tl.value);U.op.value=rr;U.h.value=NA.h;U.fa.value=fa;U.nt.value=nt<.5?1:0;C.sq&&w.home?nzCol(U.c.value,.14,1,.36):nzCol(U.c.value,1,.14,.045);if(w.home)U.br.value=clamp(Math.max(36*tf/((SG.H||innerHeight)||390),.03)*(w.multi?LKT.multi:LKT.one).a/U.tl.value,.10,.9);
    NZB.value.set(.5+Z[0]/(C.z-E[2])/tg/as*.5,.5+Z[1]/(C.z-E[2])/tg*.5,C.r/(C.z-E[2])/tg*.5*(C.sq?-1:1),rr*clamp((k-.6)/.35,0,1));NZA.value=as;}
  else{const m=NA.pn,u=NZ.u,bd=C.bead,cw=C.w||.066,ch=C.h||.066;if(m.userData.k!==a.k){m.userData.k=a.k;m.geometry.dispose();m.geometry=new THREE.ShapeGeometry(nzArch(cw,ch,.004,.002,0),3);}m.visible=true;m.position.set(E[0],bd?E[1]:C.y,C.z-(bd?.004:0));camera.updateMatrixWorld(true);nzSet(NA.ax,_n3.copy(camera.position).addScaledVector(aimDir(_n2),60));nzEnv(k);nzCol(u.c.value,1,.14,.045);if(bd)u.ta.value=u.rf.value=u.rg.value=0;u.hs.value.set(cw/2,ch/2);u.k.value=rr*fa;u.r.value=1;u.e.value=W.ammo[W.cur]>0?0:1;u.h.value=NA.h;}
  TKE.value=nt<.5?.09*k:0;if(NA.on)nzMae(aimDir(_n2));camera.updateMatrixWorld(true);}
// 銃口（世界の場所）：画面で見えている筒の先。スコープの銃は、弾の光が的をかくさないように、レンズの下のふちから出す
function nzMz(o){const a=NA.a;if(!NA.on||!a||!a.ok||VEH.cur)return false;const z=a.h.mz,E=a.C.eye,d=z[2]-E[2],C=a.C;camera.updateMatrixWorld(true);o.set(-(z[0]-E[0])*NA.f,(C.r?-.82*C.r/(C.z-E[2])*d:z[1]-E[1])*NA.f,-d).applyMatrix4(camera.matrixWorld);return true;}
// のぞいている先の、すぐ前（4m まで）に立った隊員は、その間だけ描かない（照準が、背中でふさがれる）。次のコマの始め（nzHand）で、もとにもどす
const NZM=[];function nzMae(f){for(const n of NZM)if(n.m)n.m.root.visible=true;NZM.length=0;if(!f)return;const c=camera.position;for(const n of npcs){if(!n.alive||!n.m||!n.m.root.visible)continue;const x=n.pos.x-c.x,z=n.pos.z-c.z,h=Math.hypot(f.x,f.z)||1,a=(x*f.x+z*f.z)/h;if(a>-.4&&a<4&&Math.abs(x*f.z-z*f.x)/h<.9&&Math.abs(n.pos.y+1-c.y-a*f.y/h)<1.5){n.m.root.visible=false;NZM.push(n);}}}
// 作戦の終わり、題字へもどるとき（sgOff から）。ページを開いた直後に呼ばれても止まらないように、NA は nzOff.a から読む
function nzOff(){const a=nzOff.a;if(!a)return;a.k=a.r=a.q=0;a.on=false;if(a.g)a.g.visible=false;if(NZ.gl)NZ.gl.visible=false;NZB.value.w=0;TKE.value=0;nzMae();nzHud();}
nzOff.a=NA;
// 画面の十字と、黒いスコープの絵は、のぞいている間は出さない
function nzHud(){const c=NA.on?1:0;if(last.nz!==c){last.nz=c;H.cross.style.opacity=c?0:1;}}
