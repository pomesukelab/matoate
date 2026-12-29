// ================= 弾が当たる広さ：見えている体の形そのもの =================
// 前は、体より大きい玉（胴に 2 つ、脚 1 本に 2 つ）に当たっていた。腹の下や、脚のあいだの何も無い所を通った弾も「当たり」になり、しぶきが出ていた。
// 「まだオートエイムが有効になっています」「機銃もあります」と言われて、画面に出ている形（part_en.js の粗い形）に、本当に当たったかを調べるようにした。
// 使うのは、自分が狙って撃つ弾と、狙いの印だけ（rayAim）。隊員、自動の銃、ガンシップ、爆発、ロケットの接触は、前のままの玉（rayWorld）で、強さは変わらない。
// 姿は、最後に画面に出したもの（enSync が A.hm に残した行列と身ぶり）。動きの計算は part_en.js の enPose と同じ。**あちらを変えたら、ここも変える**（t/hitfit.mjs で、画面の絵と当たる所のずれを測れる）
// HMP＝当たる広さに足すゆとり（m。粗い形と画面の形の差を埋める分。20 m 先で、画面の 1 点ほど）、HML＝使う細かさの段、HMS＝体の大きさ（TYPES の scale）。種類の並びは ENS と同じ
const HM={on:0,nr:false,g:[]},HMP=.05,HML=[1,1,1,1,2,2,1],HMS=[1.65,2,1.9,2.6,1.6,2.9,5.6];
const hmC=(a,b,c,d)=>[a*c-b*d,a*d+b*c],hmN=(x,y)=>{const l=Math.hypot(x,y)||1;return [x/l,y/l];},hmL=(a,b,t)=>a+(b-a)*t,hmS=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const hmX=(v,t)=>{const c=Math.cos(t),s=Math.sin(t);return [v[0],c*v[1]-s*v[2],s*v[1]+c*v[2]];},hmY=(v,t)=>{const c=Math.cos(t),s=Math.sin(t);return [c*v[0]+s*v[2],v[1],c*v[2]-s*v[0]];};
const hmR=(v,a,t)=>{const c=Math.cos(t),s=Math.sin(t),k=(a[0]*v[0]+a[1]*v[1]+a[2]*v[2])*(1-c);return [v[0]*c+(a[1]*v[2]-a[2]*v[1])*s+a[0]*k,v[1]*c+(a[2]*v[0]-a[0]*v[2])*s+a[1]*k,v[2]*c+(a[0]*v[1]-a[1]*v[0])*s+a[2]*k];};
const hmV=(v,q)=>{const x=q[1]*v[2]-q[2]*v[1]+q[3]*v[0],y=q[2]*v[0]-q[0]*v[2]+q[3]*v[1],z=q[0]*v[1]-q[1]*v[0]+q[3]*v[2];return [v[0]+2*(q[1]*z-q[2]*y),v[1]+2*(q[2]*x-q[0]*z),v[2]+2*(q[0]*y-q[1]*x)];};
const hmM=(v,u,q,y)=>{const w=hmC(v[0]*u[0]+v[2]*u[1],v[1],q[0],q[1]),h=hmC(w[0],v[2]*u[0]-v[0]*u[1],y[0],y[1]);return [h[0]*u[0]-h[1]*u[1],w[1],h[0]*u[1]+h[1]*u[0]];};
const hmA=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],hmB=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],hmQ=v=>[v.x,v.y,v.z,v.w];
// ---- 形：同じ場所の頂点をまとめ、同じ動きをする組（部位、ひざから先か、頭の動きがかかるか）に分ける。毛は入れない
// 敵の模型を読み終えたあと、1 コマに 1 種類ずつ作っておく（part_en.js の enLoad・enOn）。はじめて狙ったコマで作ると、そのコマだけ 4〜12ms よけいにかかった
function hmGeo(k){let G=HM.g[k];if(G)return G;const s=HMS[k];const g=EN.L[k][HML[k]].geometry,P=g.attributes.position.array,N=g.attributes.normal.array,A=g.attributes.aL.array,I=g.index.array,U=EN.U[k],me=!!ENS[k].mech,H=U.eH.value,K=U.eK.value,id=new Map(),V=[],T=[];
  const add=i=>{const p=A[i*4],m=p?K[p].w:0,y=A[i*4+1],w=A[i*4+3],x=P[i*3],Y=P[i*3+1],z=P[i*3+2],h=m<.5?hmS(H[0].x,H[0].y,me?Y:z):0,sg=m<.5?(h<=0?0:h>=1?1:2):m<1.5&&me&&p>2?w:y>230?2:y>127?1:0,key=[p,sg,m>.5&&m<1.5&&w<.5?1:0,Math.round(x*2e3),Math.round(Y*2e3),Math.round(z*2e3)].join();
    let j=id.get(key);if(j===undefined){id.set(key,j=V.length);V.push({p,m,sg,w,h,x,y:Y,z,n:[0,0,0],k:p*1e4+sg*10+(m>.5&&m<1.5&&w<.5?1:0)});}const n=V[j].n;for(let c=0;c<3;c++)n[c]+=N[i*4+c];return j;};
  for(let i=0;i<I.length;i+=3){if(A[I[i]*4+2]>127||A[I[i+1]*4+2]>127||A[I[i+2]*4+2]>127)continue;const a=add(I[i]),b=add(I[i+1]),c=add(I[i+2]);if(a!==b&&b!==c&&a!==c)T.push(a,b,c);}
  const od=V.map((v,i)=>i).sort((a,b)=>V[a].k-V[b].k),to=[];od.forEach((q,i)=>to[q]=i);const X=new Float32Array(V.length*3),gs=[];
  od.forEach((q,i)=>{const v=V[q],l=Math.hypot(...v.n)||1,f=HMP/s/l;X[i*3]=v.x+v.n[0]*f;X[i*3+1]=v.y+v.n[1]*f;X[i*3+2]=v.z+v.n[2]*f;let e=gs[gs.length-1];if(!e||e.k!==v.k)gs.push(e={k:v.k,p:v.p,m:v.m,sg:v.sg,w:v.w,a:i,b:i,h:[]});e.b=i+1;e.h.push(v.h);});
  // 三角形を、使っている組の組み合わせごとに並べる（cs）。光線を調べるときは、組の箱に当たった分だけを見る
  const gi=new Uint8Array(V.length),M=new Map(),cs=[],Q=[];gs.forEach((g,j)=>gi.fill(j,g.a,g.b));for(let i=0;i<T.length;i+=3){const t=[to[T[i]],to[T[i+1]],to[T[i+2]]],q=[...new Set(t.map(v=>gi[v]))].sort((a,b)=>a-b),k=q.join();let c=M.get(k);if(!c){M.set(k,c={q,t:[]});cs.push(c);}c.t.push(...t);}
  for(const c of cs){c.a=Q.length;Q.push(...c.t);c.b=Q.length;c.t=null;}
  return HM.g[k]=G={k,me,X,T:Uint16Array.from(Q),gs,cs,U,s:[],i:0};}
// ---- 姿：E＝身ぶりの 16 個の数（EP と同じ並び）。O＝体の向きを付ける前の場所
function hmPose(G,E,O){const U=G.U,me=G.me,eH=U.eH.value,eK=U.eK.value,eG=U.eG.value,S=U.enS.value,B=U.enB.value,ax=E[0],am=E[1],az=E[2],aw=E[3],Bi=[-E[4],-E[5],-E[6],Math.sqrt(Math.max(0,1-E[4]*E[4]-E[5]*E[5]-E[6]*E[6]))],CT=[E[13],1.2+E[7],E[11]],h0=eH[0],hd=(v,w)=>{const c=[0,h0.z,h0.w];return hmA(hmY(hmX(hmB(v,c),E[8]*w),E[9]*w),c);},hon=h0.x<=50;
  const lg=[],leg=i=>{if(lg[i])return lg[i];const H=hmQ(eH[i]),K=hmQ(eK[i]),F=hmQ(eG[i]),a3=hmB(K,H),b3=hmB(F,K),sd=H[0]<0?-1:1,g=[F[0],F[1],F[2]],ph=ax+H[3],ul=Math.hypot(a3[0],a3[2]),u=ul>1e-4?[a3[0]/ul,a3[2]/ul]:[1,0],bs=b3[2]*u[0]-b3[0]*u[1],a=[ul,a3[1]],b=[b3[0]*u[0]+b3[2]*u[1],b3[1]];let D,h,r2,qy=[1,0];
    if(me){const l=Math.sin(ph)*S.x*am,k=l+Math.max(0,Math.cos(ph))*S.y*am,v=i===1?Math.max(E[15],0):Math.max(-E[15],0),c=hmC(a3[2],a3[1],Math.cos(l),Math.sin(l)),d=hmC(b3[2],b3[1],Math.cos(k),Math.sin(k));g[2]=H[2]+c[0]+d[0]+v*.55;g[1]=H[1]+c[1]+d[1]+v*1.25;D=hmV(hmB(g,CT),Bi);D[1]+=1.2;D=hmB(D,H);h=D[0]*u[0]+D[2]*u[1];r2=Math.max(h*h+D[1]*D[1],.01);}
    else{if(am>=0){let f=(ph*.15915494)%1,z,o=0;if(f<0)f+=1;if(f<.56)z=1-2*f/.56;else{f=(f-.56)/.44;z=-Math.cos(Math.PI*f);o=Math.sin(Math.PI*f);}g[2]+=z*S.x*am;o*=am;g[1]+=o*S.y;g[0]-=(F[0]-H[0])*o*.2;g[2]-=(F[2]-H[2])*o*.2;
        const fl=Math.max(-E[15],0);if(fl>0){const q=az*6.5+H[3]*2.3+i*1.7;g[0]+=fl*(Math.sin(q*1.31)*.5-.35)*F[0]*.45;g[1]+=fl*(1.1+Math.sin(q)*1.1);g[2]+=fl*Math.cos(q*.83)*.9;}}
      D=hmV(hmB(g,CT),Bi);D[1]+=1.2;for(let c=0;c<3;c++)D[c]=hmL(D[c],F[c],B.x)-H[c];
      if(i<3&&E[10]!==0){const f=clamp(i===1?Math.abs(E[10]):E[10],0,1);let q=E[14],p=hmQ(eG[9]),r=hmQ(eG[10]),n=Math.min(q,1),R=[hmL(p[0],r[0],n)*sd,hmL(p[1],r[1],n)+Math.sin(az*17+H[3])*.06,hmL(p[2],r[2],n)];if(q>1.5){q=(q-2)*6.28319;R=[D[0]-sd*.25,D[1]+Math.max(0,Math.sin(q))*1.1,D[2]+Math.cos(q)*.95];}for(let c=0;c<3;c++)D[c]=hmL(D[c],R[c],f);}
      r2=Math.max(D[0]*D[0]+D[1]*D[1]+D[2]*D[2]-bs*bs,.01);h=Math.sqrt(Math.max(r2-D[1]*D[1],.002));}
    const aa=a[0]*a[0]+a[1]*a[1],bb=b[0]*b[0]+b[1]*b[1],c=clamp((r2-aa-bb)/(2*Math.sqrt(aa*bb)),-.985,.9995),t=hmC(a[0],a[1],c,-Math.sqrt(1-c*c)),n=Math.sqrt(bb/aa),b1=[t[0]*n,t[1]*n],w=[a[0]+b1[0],a[1]+b1[1]];let qk=[(b[0]*b1[0]+b[1]*b1[1])/bb,(b[0]*b1[1]-b[1]*b1[0])/bb],ql=hmN(w[0]*h+w[1]*D[1],w[0]*D[1]-w[1]*h);
    if(!me){const f=[D[0]*u[0]+D[2]*u[1],D[2]*u[0]-D[0]*u[1]];qy=hmN(h*f[0]+bs*f[1],h*f[1]-bs*f[0]);
      if(am<0&&am>=-1.5){const p=clamp(ax,0,1),q=clamp(ax-1,0,1),e=-am,y=sd*hmL(hmL(.5,.1,p),-.18,q),l=-hmL(hmL(.5,-.10,p),.38,q),k=-hmL(hmL(.30,-.45,p),.40,q),X=(v,r,s)=>hmN(hmL(v[0],Math.cos(r),e),hmL(v[1],s*Math.sin(r),e));qk=X(qk,k,-1);ql=X(ql,l,1);qy=X(qy,y,-1);}}
    return lg[i]={H,K,F,a3,b3,u,ql,qy,qs:hmC(ql[0],ql[1],qk[0],qk[1]),D};};
  const f=(v,g,w)=>{const i=g.p,m=g.m;if(m<.5)return w>0?hd(v,w):v;const H=hmQ(eH[i]),K=eK[i],sd=H[0]<0?-1:1;let p=v;
    if(m<1.5){if((E[12]>>i-1)&1)return g.k%10?H:v;
      if(me&&i>2){p=hmA(hmR(hmB(v,H),[-1,0,0],Math.sin(ax+H[3])*S.x*am*g.w*.01+E[14]),H);if(i===3)p[2]-=E[10];return hon?hd(p,1):p;}
      const L=leg(i);if(me&&g.sg===2)p=hmA(hmA(hmA(hmM(L.b3,L.u,L.qs,L.qy),hmM(L.a3,L.u,L.ql,L.qy)),H),hmV(hmB(v,L.F),Bi));else if(g.sg)p=hmA(hmA(hmM(hmB(v,L.K),L.u,L.qs,L.qy),hmM(L.a3,L.u,L.ql,L.qy)),H);else p=hmA(hmM(hmB(v,H),L.u,L.ql,L.qy),H);
      if(me){const l=(L.D[0]-L.F[0]+H[0])/Math.max(-L.D[1],.5),c=1/Math.sqrt(1+l*l),s=l*c,x=p[0]-H[0],y=p[1]-H[1];p=[x*c-y*s+H[0],x*s+y*c+H[1],p[2]];}return p;}
    if(m<2.5){const q=az+H[3],j=hmS(.22,.7,aw-Math.floor(aw)),y=Math.sin(q*1.3)*.16+Math.sin(q*11)*.05*j+sd*.30*j,l=Math.sin(q*1.9+1)*.09+.42*j,k=Math.sin(q*2.7)*.20+.05+Math.sin(q*13)*.12*j-.25*j,d=hmN(K.x-H[0],K.z-H[2]),A=[-d[1],0,d[0]];if(g.sg)p=hmA(hmR(hmB(p,[K.x,K.y,K.z]),A,-k),[K.x,K.y,K.z]);p=hmA(hmY(hmR(hmB(p,H),A,l),y),H);return hon?hd(p,1):p;}
    if(m<3.5){p=hmA(hmY(hmB(p,H),sd*(aw-Math.floor(aw))),H);return hd(p,1);}
    if(m<5.5)return hmA(hmY(hmB(p,H),ax*S.z*K.x),H);return p;};
  const X=G.X;for(const g of G.gs){
    if(g.m<.5&&g.sg===2){const y0=h0.z,z0=h0.w;for(let i=g.a;i<g.b;i++){const j=i*3,w=g.h[i-g.a],a=E[8]*w,b=E[9]*w,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),x=X[j],y=X[j+1]-y0,z=X[j+2]-z0,Z=sa*y+ca*z;O[j]=cb*x+sb*Z;O[j+1]=ca*y-sa*z+y0;O[j+2]=cb*Z-sb*x+z0;}continue;} // 首のつなぎ目は、頂点ごとに曲がる（式は hd と同じ）
    if(g.m>3.5&&g.m<4.5){const i0=g.p,Hy=eH[i0].y,Hz=eH[i0].z,h=eK[i0].x*(Math.floor(aw+.001)*.01-1),rr=h*.58+Math.sin(ax*2+.6)*.035*Math.max(am,0)+Math.sin(az*1.1)*.018,q=Math.max(E[15],0),Mz=Hz-.45*B.y,cr=Math.cos(rr),sr=Math.sin(rr); // 腹も、頂点ごとに曲がる
      for(let j=g.a*3;j<g.b*3;j+=3){const z=clamp((Hz-X[j+2])/B.y,0,1.2),n=1-q*.10*Math.sin(Math.min(z,1)*3.1416),l=h*.42*hmS(.15,.85,z),c=Math.cos(l),t=Math.sin(l),y=(X[j+1]-Hy)*n,w=X[j+2]+q*.16*z-Mz,Y=c*y-t*w,Z=t*y+c*w+Mz-Hz;O[j]=X[j]*n;O[j+1]=cr*Y-sr*Z+Hy;O[j+2]=sr*Y+cr*Z+Hz;}continue;}
    if(g.m<.5&&!g.sg){O.set(X.subarray(g.a*3,g.b*3),g.a*3);continue;}
    const o=f([0,0,0],g,1),a=f([1,0,0],g,1),b=f([0,1,0],g,1),c=f([0,0,1],g,1),R=[a[0]-o[0],b[0]-o[0],c[0]-o[0],a[1]-o[1],b[1]-o[1],c[1]-o[1],a[2]-o[2],b[2]-o[2],c[2]-o[2]];
    for(let i=g.a*3;i<g.b*3;i+=3){const x=X[i],y=X[i+1],z=X[i+2];O[i]=R[0]*x+R[1]*y+R[2]*z+o[0];O[i+1]=R[3]*x+R[4]*y+R[5]*z+o[1];O[i+2]=R[6]*x+R[7]*y+R[8]*z+o[2];}}
  return O;}
// 組ごとの箱 → 三角形のまとまりごとの箱（小さいほう 3 つ、大きいほう 3 つ）
const _hmb=new Float32Array(6*64);
function hmBox(G,X,C){const B=_hmb;G.gs.forEach((g,j)=>{let a=1e9,b=1e9,c=1e9,d=-1e9,e=-1e9,f=-1e9;for(let i=g.a*3;i<g.b*3;i+=3){const x=X[i],y=X[i+1],z=X[i+2];if(x<a)a=x;if(x>d)d=x;if(y<b)b=y;if(y>e)e=y;if(z<c)c=z;if(z>f)f=z;}j*=6;B[j]=a;B[j+1]=b;B[j+2]=c;B[j+3]=d;B[j+4]=e;B[j+5]=f;});
  G.cs.forEach((c,j)=>{j*=6;for(let k=0;k<3;k++){let a=1e9,b=-1e9;for(const q of c.q){const u=B[q*6+k],v=B[q*6+k+3];if(u<a)a=u;if(v>b)b=v;}C[j+k]=a-1e-4;C[j+k+3]=b+1e-4;}});}
// enSync から：画面（か影）に出した敵の、行列と身ぶりを残す
function hmKeep(A,k){const h=A.hm||(A.hm={f:0,k,m:new Float32Array(16),e:new Float32Array(16)});h.f=EN.f;h.k=k;_m2.toArray(h.m);h.e.set(EP);}
// ---- 光線が体に当たる所までの距離。当たらなければ -1、姿が分からない敵（画面に出ていない、前の模型）は undefined
const _hmo=new V3(),_hmd=new V3();
function hmRay(e,o,d,a,b){const h=e.A&&e.A.hm;if(!EN.ok||!h||EN.f-h.f>1)return undefined;const s=e.s,O=ENS[h.k];_hmo.set(h.m[12],h.m[13],h.m[14]);if(raySphere(o,d,_hmo,(O.R+1.6)*s)<0)return -1;
  const G=hmGeo(h.k);let S=null;for(const q of G.s)if(q&&q.e===e&&q.f===h.f&&q.h===h)S=q;
  if(!S){S=G.s[G.i=(G.i+1)%8]||(G.s[G.i]={X:new Float32Array(G.X.length),c:new Float32Array(G.cs.length*6),m:new M4()});S.e=e;S.f=h.f;S.h=h;S.m.fromArray(h.m).invert();hmPose(G,h.e,S.X);hmBox(G,S.X,S.c);}
  const E=h.e,Bi=[-E[4],-E[5],-E[6],Math.sqrt(Math.max(0,1-E[4]*E[4]-E[5]*E[5]-E[6]*E[6]))];_hmo.copy(o).applyMatrix4(S.m);_hmd.copy(o).add(d).applyMatrix4(S.m).sub(_hmo);
  const p=hmV([_hmo.x-E[13],_hmo.y-1.2-E[7],_hmo.z-E[11]],Bi),q=hmV([_hmd.x,_hmd.y,_hmd.z],Bi);p[1]+=1.2;const [ox,oy,oz]=p,[dx,dy,dz]=q,X=S.X,T=G.T,N=S.c,ix=1/(dx||1e-12),iy=1/(dy||1e-12),iz=1/(dz||1e-12);let best=-1,j=-6;
  for(const c of G.cs){j+=6;const u0=(N[j]-ox)*ix,u1=(N[j+3]-ox)*ix,v0=(N[j+1]-oy)*iy,v1=(N[j+4]-oy)*iy,w0=(N[j+2]-oz)*iz,w1=(N[j+5]-oz)*iz;if(Math.max(a,Math.min(u0,u1),Math.min(v0,v1),Math.min(w0,w1))>Math.min(b,Math.max(u0,u1),Math.max(v0,v1),Math.max(w0,w1)))continue;
   for(let i=c.a;i<c.b;i+=3){const A=T[i]*3,B=T[i+1]*3,C=T[i+2]*3,x=X[A],y=X[A+1],z=X[A+2],ex=X[B]-x,ey=X[B+1]-y,ez=X[B+2]-z,fx=X[C]-x,fy=X[C+1]-y,fz=X[C+2]-z,px=dy*fz-dz*fy,py=dz*fx-dx*fz,pz=dx*fy-dy*fx,D=ex*px+ey*py+ez*pz;if(D<1e-9&&D>-1e-9)continue;
    const n=1/D,tx=ox-x,ty=oy-y,tz=oz-z,u=(tx*px+ty*py+tz*pz)*n;if(u<0||u>1)continue;const qx=ty*ez-tz*ey,qy=tz*ex-tx*ez,qz=tx*ey-ty*ex,v=(dx*qx+dy*qy+dz*qz)*n;if(v<0||u+v>1)continue;const t=(fx*qx+fy*qy+fz*qz)*n;if(t>a&&t<b){best=t;b=t;}}}
  return best;}
// 自分が狙って撃つ弾と、狙いの印のための rayWorld
// 三人称の銃は、カメラから見て自分の真横（a＝カメラの近さの 9 割）から先だけを調べる。目の前の敵は、照準に重なっている脚や腹が、それより手前に出ていることがあり、見えているのに弾が素通りしていた（100 発に 4 発ほど）
// → 自分の前にいる敵だけは、体の大きさの半分ほど手前まで調べる。自分のうしろにいる敵には当てない。ロケットと支援の照準は、うしろへ飛んでしまうので使わない
function hmHit(e,o,d,a,b){if(HM.nr&&a+.01<b){const x=e.pos.x-P.pos.x,z=e.pos.z-P.pos.z,r=e.r+6;if(x*x+z*z<r*r&&x*d.x+z*d.z>.4*Math.hypot(d.x,d.z)&&hmRay(e,o,d,Math.max(.1,a-e.r*.56),a)>=0)return a+.01;}return hmRay(e,o,d,a,b);}
function rayAim(o,d,a,b,skip){const k=W.st[W.cur].kind;HM.on=1;HM.nr=a>1&&!skip&&a===camOff.dist*.9&&!VR.on&&!VEH.cur&&(k==='gun'||k==='arc'||k==='beam');try{return rayWorld(o,d,a,b,skip);}finally{HM.on=0;HM.nr=false;}}
