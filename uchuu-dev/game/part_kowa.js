// ================= 高架道路・神社・塔など、大きな物が壊れる =================
// 前は、高架道路、神社、給水塔、電波塔、ホテル、ドーム、クレーン、アーケードは、どれだけ撃っても壊れなかった。
// しくみ：① 街を作った終わりに、壊れる単位 K（高架なら 28m ごとの区間）を並べる（koReg）。② 爆発と体当たりで耐久力が減る（koBoom、koHit。部屋を作った側だけが計算する）。
//   ③ 壊れたら（koBreak）、今見えている形を、割れ目の面でそのまま切り分け（koGeo）、割れ口（koCaps）を付け、かたまりごとに落とす（koSim）。④ 止まった形が、そのまま、がれきと当たり判定になる（koMap）。
// 落ち方は、+ - * / と平方根だけで計算し、乱数は場所から決まる種を使う。だから、相方の画面でも、「続きから」でも、同じ形になる。
// 街は、この部品より先に作られることがある（PC）。街を作る所から使う物は、let や const ではなく、KO() の中に置く
function KO(){return KO.o||(KO.o={L:[],F:[],Q:[],B:[],J:new Map(),G:new Map(),E:[],I:[],jt:0,jg:null,hw:null,ld:[]});}
// L：壊れる単位の一覧（並びの順番は、同じ街ならどの端末でも同じ）、F：落ちている途中、Q：少し遅れて壊れる物 [残りの秒, K, 向き…]、B：壊す用意の途中（1 コマに 1 つずつ進める計算の列）、J：まとめるのを待っている形、G：まとめた形（E はその全部の一覧）、I：建物の中に入っている物（K.inb。その建物が立っている間はこわれず、建物が崩れると、いっしょにつぶれる）
function koClear(){const o=KO();o.L=[];o.F=[];o.Q=[];o.B=[];o.J=new Map();o.G=new Map();o.E=[];o.I=[];o.jg=null;o.hw=null;o.ld=[];o.lt=null;}
// 形を割る計算などは長いので、function* で書いて、yield の所で次のコマへまわす。koRun：最後まで一気に動かす
function koRun(g){let r;do r=g.next();while(!r.done);return r.value;}
// ---- 割れ目の面。n：向き、d：位置、t：ぎざぎざの並ぶ向き、a：ぎざぎざの深さ、s：間かく、q：種。A が n の側、B が反対の側（数字なら、かたまりの番号。-1 は、ちぎれて無くなる所）
function koPl(n,p,t,a,s,q){const l=Math.sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]);n=[n[0]/l,n[1]/l,n[2]/l];return {n,d:n[0]*p[0]+n[1]*p[1]+n[2]*p[2],t:t||[1,0,0],a:a||0,s:s||1,q:q|0,A:0,B:0};}
function koZ(q,k){let h=Math.imul(q^Math.imul(k+1000,374761393),668265263);h^=h>>>13;h=Math.imul(h,1274126177);return ((h^h>>>16)>>>0)/2147483648-1;}
function koZig(N,u){const v=u/N.s,k=Math.floor(v),f=v-k;return N.a*(koZ(N.q,k)*(1-f)+koZ(N.q,k+1)*f);}
// 頂点は [元の番号, x, y, z, 向き 3 つ, ほかの値…]。多角形 p を、値 f で分ける
function koCutBy(p,D,A,B){const m=p.length;let a=0,b=0;for(let i=0;i<m;i++){if(D[i]>1e-5)a++;else if(D[i]<-1e-5)b++;}if(!b){A.push(p);return;}if(!a){B.push(p);return;}
  const P=[],Q=[];for(let i=0;i<m;i++){const j=(i+1)%m,s=D[i],t=D[j],v=p[i];if(s>=-1e-5)P.push(v);if(s<=1e-5)Q.push(v);if(s>1e-5&&t<-1e-5||s<-1e-5&&t>1e-5){const k=s/(s-t),w=p[j],e=new Array(v.length);for(let h=1;h<e.length;h++)e[h]=v[h]+(w[h]-v[h])*k;e[0]=-1;P.push(e);Q.push(e);}}
  if(P.length>2)A.push(P);if(Q.length>2)B.push(Q);}
function koDot(n,v){return n[0]*v[1]+n[1]*v[2]+n[2]*v[3];}
// 多角形を、t の向きに s ごとに切る（ぎざぎざの折れ目に合わせる）
function koSlice(p,t,s){let lo=1e9,hi=-1e9;for(const v of p){const u=koDot(t,v);if(u<lo)lo=u;if(u>hi)hi=u;}const k0=Math.floor(lo/s+1e-4)+1,k1=Math.ceil(hi/s-1e-4)-1;if(k1<k0)return [p];const O=[];let L=[p];for(let k=k0;k<=k1;k++){const R=[];for(const q of L)koCutBy(q,q.map(v=>koDot(t,v)-k*s),R,O);L=R;}for(const q of L)O.push(q);return O;}
// 木 N にそって割って、かたまりごとに out(番号, 多角形) へ渡す
function koTree(p,N,out){if(typeof N==='number'){if(N>=0)out(N,p);return;}const D=[];let lo=1e9,hi=-1e9;for(const v of p){const d=koDot(N.n,v)-N.d;D.push(d);if(d<lo)lo=d;if(d>hi)hi=d;}
  if(lo>=N.a){koTree(p,N.A,out);return;}if(hi<=-N.a){koTree(p,N.B,out);return;}
  const A=[],B=[];if(!N.a)koCutBy(p,D,A,B);else for(const q of koSlice(p,N.t,N.s))koCutBy(q,q.map(v=>koDot(N.n,v)-N.d+koZig(N,koDot(N.t,v))),A,B);
  for(const q of A)koTree(q,N.A,out);for(const q of B)koTree(q,N.B,out);}
// ---- 元の形。S：{g 形, m 置き方, mat 材質, cast, hole（切らずに丸ごと、置いた所のかたまりに付ける）}
function*koGeo(S,T0,nc,TT){let nt=0;const M=new Map(),V=new V3(),W=new V3(),nm=new THREE.Matrix3();
  for(const s of S){const tree=s.tk&&TT&&TT[s.tk]||T0,g=s.g,A=g.attributes,I=g.index&&g.index.array,np=A.position.count,E=s.m,ex=[];if(E)nm.getNormalMatrix(E);
    for(const k in A)if(k!=='position'&&k!=='normal'&&!(s.na&&k==='aux')){const a=A[k];ex.push([k,a.itemSize,!!a.normalized,a.array.constructor]);}const em=ex.findIndex(e=>e[0]==='em');
    const key=s.mat.uuid+(s.cast?1:0)+(s.rc===false?0:1)+(s.nm||'')+ex.map(e=>e[0]+e[1]).join('|');let o=M.get(key);if(!o)M.set(key,o={mat:s.mat,cast:!!s.cast,rc:s.rc!==false,nm:s.nm||0,ex,V:Array.from({length:nc},()=>[]),I:Array.from({length:nc},()=>[])});
    const vs=new Array(np),v0=s.v0||0,v1=s.n?v0+s.n:np,seen=Array.from({length:nc},()=>null);
    for(let i=v0;i<v1;i++){if(!(++nt&2047))yield;V.fromBufferAttribute(A.position,i);W.fromBufferAttribute(A.normal,i);if(E){V.applyMatrix4(E);W.applyMatrix3(nm);}W.normalize();const a=[i,V.x,V.y,V.z,W.x,W.y,W.z];ex.forEach(([k,z],h)=>{const b=A[k].array,w=i*z;for(let e=0;e<z;e++)a.push(h===em?0:b[w+e]);});vs[i]=a;}
    const put=(c,p)=>{const H=seen[c]||(seen[c]=new Map()),L=o.V[c],J=o.I[c],q=p.map(v=>{let k=v[0]<0?-1:H.get(v[0]);if(k===undefined||k<0){k=L.length;L.push(v);if(v[0]>=0)H.set(v[0],k);}return k;});for(let i=2;i<q.length;i++)J.push(q[0],q[i-1],q[i]);};
    const n=I?I.length:np;let c0=-1;if(s.hole)koTree([[0,E?E.elements[12]:0,E?E.elements[13]+.1:0,E?E.elements[14]:0,0,1,0]],tree,c=>c0=c);
    for(let t=0;t<n;t+=3){if(!(++nt&511))yield;const a=I?I[t]:t,b=I?I[t+1]:t+1,c=I?I[t+2]:t+2;if(a<v0||a>=v1)continue;const p=[vs[a],vs[b],vs[c]];if(c0>=0)put(c0,p);else koTree(p,tree,put);}}
  return [...M.values()];}
// ---- 割れ口。中のつまった箱 b=[x0,x1,y0,y1,z0,z1]（か、平らな面で囲んだ形 {h:[[向き,位置]…],c:まん中}）と、面 N の交わり（L：先に割った面 [節,向き]）
function koHalf(P,n,d){const A=[],B=[];if(P.length>2)koCutBy(P,P.map(v=>d-koDot(n,v)),A,B);return A[0]||[];}
function koSec(b,N,L){const n=N.n,u=Math.abs(n[1])<.9?[-n[2],0,n[0]]:[0,n[2],-n[1]],l=Math.sqrt(u[0]*u[0]+u[1]*u[1]+u[2]*u[2]);u[0]/=l;u[1]/=l;u[2]/=l;const v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]],c=b.c||[(b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2],e=N.d-n[0]*c[0]-n[1]*c[1]-n[2]*c[2],R=60;
  let P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[-1,...[0,1,2].map(k=>c[k]+n[k]*e+(u[k]*i+v[k]*j)*R)]);
  if(b.h)for(const [a,d] of b.h)P=koHalf(P,a,d);else for(let k=0;k<3;k++){const a=[0,0,0];a[k]=1;P=koHalf(P,a,b[k*2+1]);a[k]=-1;P=koHalf(P,a,-b[k*2]);}
  for(const [q,s] of L)P=koHalf(P,q.n.map(x=>-x*s),-q.d*s);return P.length>2?P:null;}
// 1 枚の割れ口を K（ruKit）に描く。o：外の向き。k：0 コンクリート（鉄筋が出る）、1 中が空の鉄の箱、2 木、3 石
function koFace(K,p,o,N,k,bump){const nor=q=>{let x=0,y=0,z=0;for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];x+=(a[1]-b[1])*(a[2]+b[2]);y+=(a[2]-b[2])*(a[0]+b[0]);z+=(a[0]-b[0])*(a[1]+b[1]);}return [x,y,z];};
  const f=(q,l,c,fl)=>{const n=nor(q);if(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]<1e-8)return;K.face(n[0]*o[0]+n[1]*o[1]+n[2]*o[2]<0?q.slice().reverse():q,l,c,0,fl);},zg=v=>{const z=N&&N.a?koZig(N,koDot(N.t,v)):0;return N?[v[1]-N.n[0]*z,v[2]-N.n[1]*z,v[3]-N.n[2]*z]:[v[1],v[2],v[3]];};
  if(k===1){const g=p.map(zg),m=g.length,c=[0,1,2].map(h=>g.reduce((a,v)=>a+v[h],0)/m),q=g.map(v=>{const d=[0,1,2].map(h=>c[h]-v[h]),l=Math.sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])||1;return v.map((x,h)=>x+d[h]/l*.07);}),e=q.map(v=>v.map((x,h)=>x-o[h]*.55));for(let i=0;i<m;i++){const j=(i+1)%m,u=K.r(.32,.5);f([g[i],g[j],q[j],q[i]],0,[u*1.1,u,u*.9],true);const a=q[i],b=q[j],A=e[i],B=e[j],w=[c[0]-(a[0]+b[0])/2,c[1]-(a[1]+b[1])/2,c[2]-(a[2]+b[2])/2],n=nor([a,b,B,A]),s=n[0]*w[0]+n[1]*w[1]+n[2]*w[2]<0;K.face(s?[A,B,b,a]:[a,b,B,A],0,[.10,.095,.09],0,true);}f(e,0,[.022,.02,.02],true);return;}if(k===2){f(p.map(zg),4,[1.35,1.2,1.0]);return;}
  const s=N&&N.a?N.s:1.1,t=N&&N.a?N.t:Math.abs(o[0])>.7?[0,0,1]:[1,0,0];
  for(const q of koSlice(p,t,s)){let P=[q];const y=Math.max(...q.map(v=>v[2]))-Math.min(...q.map(v=>v[2])),w=Math.max(...q.map(v=>koDot(t,v)))-Math.min(...q.map(v=>koDot(t,v)));if(Math.abs(o[1])<.7&&y>1.5*s)P=koSlice(q,[0,1,0],y/Math.round(y/s)+1e-3);
    for(const e of P){const g=e.map(zg),c=[0,0,0];for(const v of g)for(let h=0;h<3;h++)c[h]+=v[h]/g.length;const m=bump*(.15+.85*K.R());for(let h=0;h<3;h++)c[h]+=o[h]*m;const cl=K.r(.86,1.08),C=[cl,cl*.985,cl*.95];for(let i=0;i<g.length;i++)f([c,g[i],g[(i+1)%g.length]],1,C);
      if(k===0&&w>.4&&K.R()<.72){const a=g[K.R()*g.length|0],x=[.72,.72,.72].map((q,h)=>c[h]*.45+a[h]*.55-o[h]*.05);K.bar(x,[o[0]+K.r(-.25,.25),o[1]+K.r(-.45,.2),o[2]+K.r(-.25,.25)],K.r(.3,1.05),.015);}}}}
// 木 T のすべての割れ目と、K の両はし（ends：[面, 外の向き]）に、割れ口を付ける。かたまりごとの ruKit を返す
function*koCaps(T,sol,nc,ends,seed,KT){KT=KT||[];const kit=c=>KT[c]||(KT[c]=ruKit(seed+c*131));
  const go=function*(N,L){if(typeof N==='number')return;for(const [b,k,bp] of sol){const P=koSec(b,N,L);if(!P)continue;yield;const n=N.n,m=n.map(x=>-x);koTree(P,N.A,(c,q)=>koFace(kit(c),q,m,N,k,bp));koTree(P,N.B,(c,q)=>koFace(kit(c),q,n,N,k,bp));}yield*go(N.A,L.concat([[N,1]]));yield*go(N.B,L.concat([[N,-1]]));};yield*go(T,[]);
  for(const [N,o] of ends)for(const [b,k,bp] of sol){const P=koSec(b,N,[]);if(P)koTree(P,T,(c,q)=>koFace(kit(c),q,o,null,k,bp));}return KT;}
// D.crumb：[かたまり, x, y（上の面）, z, 大きさ, 種類（'w' 木、's' 石、なし コンクリート）] の列。始めは面の下に隠し、着いたあとに面の上へ出る。返す物は [かたまり, 頂点の始まり, 終わりの場所, 終わりの向き]
function koCrumbs(D,KT,seed,R){const Q=ruProto(),O=[],r=(a,b)=>a+R()*(b-a);for(const [c,x,y,z,s,kd] of D.crumb||[]){const u=R(),q=kd==='w'?Q.wood[R()*6|0]:kd==='s'?Q.lump[R()*7|0]:u<.62?Q.lump[R()*7|0]:u<.9?Q.slab[3+R()*4|0]:Q.beam[4],k=KT[c]||(KT[c]=ruKit(seed+c*131)),v0=k.P.length/3,P1=[],N1=[],a=r(0,6.283),t=r(-.5,.5),p=r(-.4,.4),ca=Math.cos(a),sa=Math.sin(a),ct=Math.cos(t),st=Math.sin(t),cp=Math.cos(p),sp=Math.sin(p),kc=r(.8,1.1),e=(X,Y,Z)=>{const y1=Y*ct-Z*st,z1=Y*st+Z*ct,x2=X*cp-y1*sp,y2=X*sp+y1*cp;return [x2*ca+z1*sa,y2,z1*ca-x2*sa];};
    for(let i=0;i<q.n;i++){const w=e(q.P[i*3]*s,q.P[i*3+1]*s,q.P[i*3+2]*s),m=e(q.N[i*3],q.N[i*3+1],q.N[i*3+2]);k.P.push(x+w[0]*.5,y-.45+w[1]*.3,z+w[2]*.5);k.N.push(m[0],m[1],m[2]);P1.push(x+w[0],y+s*.22+w[1],z+w[2]);N1.push(m[0],m[1],m[2]);k.U.push(q.U[i*2]*s,q.U[i*2+1]*s);k.C.push(q.C[i*5]*kc,q.C[i*5+1]*kc,q.C[i*5+2]*kc,q.C[i*5+3],0);}
    for(const i of q.I)k.I.push(i+v0);O.push([c,v0,P1,N1]);}return O;}
// ---- 落ち方。かたまり 1 つを、8 つの角の点で持つ（点と点の間の長さを保つ）。C：{b 箱, g 角ごとの床の高さ（8 つ。下の 4 つが着く所）, v 始めの速さ, w 上から見て回る速さ, tp 上の角だけに足す横の速さ（倒れる向き）, fix 動かない}、J：つなぎ目 [かたまり,角,かたまり,角,切れる秒（負の数なら、どちらかが地面に当たってから −その秒）, 切れた瞬間に始めのかたまりへ足す速さ]、H：留めた角 [かたまり,角,外れる秒]
// 角の番号：1 の位が x の大きい側、2 の位が y の大きい側、4 の位が z の大きい側
const KO_0=[0,0],KO_G=11.5,KO_T=2.6,KO_P=(()=>{const a=[];for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)a.push([i,j]);return a;})();
function koSimNew(C,J,H,T){const n=C.length,N=Math.ceil(((T||KO_T)+2.4)*60),p=new Float64Array(n*24),q=new Float64Array(n*24),w=new Float64Array(n*8).fill(1),g=new Float64Array(n*8),l=new Float64Array(n*28),ct=new Float64Array(n).fill(-1),rec=new Float32Array((N+1)*n*12);
  C.forEach((c,k)=>{const b=c.b;for(let i=0;i<8;i++){const o=(k*8+i)*3,e=c.p?c.p[i]:[b[i&1],b[2+(i>>1&1)],b[4+(i>>2)]];p[o]=e[0];p[o+1]=e[1];p[o+2]=e[2];const v=c.v||[0,0,0],w_=c.w||0,tp=i&2&&c.tp||KO_0;q[o]=p[o]-(v[0]+tp[0]+w_*(p[o+2]-(b[4]+b[5])/2))/120;q[o+1]=p[o+1]-v[1]/120;q[o+2]=p[o+2]-(v[2]+tp[1]-w_*(p[o]-(b[0]+b[1])/2))/120;g[k*8+i]=c.g[i];if(c.fix)w[k*8+i]=0;}if(c.fix)ct[k]=c.ct||1;
    KO_P.forEach(([i,j],e)=>{const a=(k*8+i)*3,d=(k*8+j)*3,x=p[a]-p[d],y=p[a+1]-p[d+1],z=p[a+2]-p[d+2];l[k*28+e]=Math.sqrt(x*x+y*y+z*z);});});
  const S={C,J:J.map(j=>j.slice()),H:H.map(h=>h.slice()),p,q,w,g,l,ct,rec,n,N,k:0,im:new Uint8Array(n),z:0,y:0,tl:Math.max(0,...J.map(j=>j[4]),...H.map(h=>h[2]<50?h[2]:0)),o:C.map((c,k)=>[0,1,2].map(h=>{let a=0;for(let i=0;i<8;i++)a+=p[(k*8+i)*3+h];return a/8;}))};for(const h of S.H)w[h[0]*8+h[1]]=0;koRec(S,0);S.r0=C.map((c,k)=>c.p?Array.from(rec.subarray(k*12+3,k*12+12)):null);koRec(S,0);return S;}
// かたまりの場所（まん中の点と、箱の軸の向き 3 本）を書きとめる
function koRec(S,f){const {p,rec,n}=S;for(let k=0;k<n;k++){let cx=0,cy=0,cz=0;const X=[0,0,0],Y=[0,0,0];for(let i=0;i<8;i++){const o=(k*8+i)*3,s=i&1?1:-1,t=i&2?1:-1;cx+=p[o];cy+=p[o+1];cz+=p[o+2];for(let h=0;h<3;h++){X[h]+=p[o+h]*s;Y[h]+=p[o+h]*t;}}
    let m=1/Math.sqrt(X[0]*X[0]+X[1]*X[1]+X[2]*X[2]);X[0]*=m;X[1]*=m;X[2]*=m;let Zx=X[1]*Y[2]-X[2]*Y[1],Zy=X[2]*Y[0]-X[0]*Y[2],Zz=X[0]*Y[1]-X[1]*Y[0];m=1/Math.sqrt(Zx*Zx+Zy*Zy+Zz*Zz);Zx*=m;Zy*=m;Zz*=m;const e=(f*n+k)*12;
    rec[e]=cx/8;rec[e+1]=cy/8;rec[e+2]=cz/8;rec[e+3]=X[0];rec[e+4]=X[1];rec[e+5]=X[2];rec[e+6]=Zy*X[2]-Zz*X[1];rec[e+7]=Zz*X[0]-Zx*X[2];rec[e+8]=Zx*X[1]-Zy*X[0];rec[e+9]=Zx;rec[e+10]=Zy;rec[e+11]=Zz;
    const q=S.r0&&S.r0[k];if(q){const a=Array.from(rec.subarray(e+3,e+12));for(let j=0;j<3;j++)for(let h=0;h<3;h++)rec[e+3+j*3+h]=a[h]*q[j]+a[3+h]*q[3+j]+a[6+h]*q[6+j];}}} // 箱でない形は、始めの向きを引いておく
function koTch(ct,j,t){const a=ct[j[0]],b=ct[j[2]],c=a<0?b:b<0?a:Math.min(a,b);return c>=0&&t>=c-j[4];}
// 計算は、全部のかたまりが地面に当たって、ほとんど動かなくなるまで（S.N がそこで決まる。長くても T+2.4 秒）。当たったあとの、ゆっくりした揺れだけを早く止める
function koSimRun(S,fr){const {p,q,w,g,l,J,H,ct,n,im}=S,m=n*8,G=KO_G/14400,P=KO_P,NP=P.length;
  for(;fr>0&&S.k<S.N;fr--){S.k++;for(let sb=0;sb<2;sb++){const t=(S.k-1+sb*.5)/60,end=S.N/60-t<.4;
      for(const h of H)if(h[2]>=0&&t>=h[2]){h[2]=-1;const c=h[0]*8+h[1];w[c]=1;}
      for(let k=0,i=0;k<m;k++,i+=3){if(!w[k]){q[i]=p[i];q[i+1]=p[i+1];q[i+2]=p[i+2];continue;}const x=p[i],y=p[i+1],z=p[i+2],a=x-q[i],b=y-q[i+1],c=z-q[i+2],dm=end?.92:im[k>>3]?a*a+b*b+c*c<1.8e-4?.955:.991:.9992;p[i]=x+a*dm;p[i+1]=y+b*dm-G;p[i+2]=z+c*dm;q[i]=x;q[i+1]=y;q[i+2]=z;}
      for(let it=0;it<7;it++){
        for(const j of J){if(j[6])continue;if(j[4]>=0?t>=j[4]:koTch(ct,j,t)){j[6]=1;const v=j[5];if(v)for(let i=0;i<8;i++){if(v[3]&&!(i&2))continue;const o=(j[0]*8+i)*3;q[o]-=v[0]/120;q[o+1]-=v[1]/120;q[o+2]-=v[2]/120;}continue;}const a=j[0]*8+j[1],b=j[2]*8+j[3],s=w[a]+w[b];if(!s)continue;const u=w[a]/s,v=w[b]/s,A=a*3,B=b*3;for(let h=0;h<3;h++){const d=p[B+h]-p[A+h];p[A+h]+=d*u;p[B+h]-=d*v;}}
        for(let k=0;k<n;k++){const o=k*8,L=k*28;for(let e=0;e<NP;e++){const a=o+P[e][0],b=o+P[e][1],s=w[a]+w[b];if(!s)continue;const A=a*3,B=b*3,x=p[B]-p[A],y=p[B+1]-p[A+1],z=p[B+2]-p[A+2],d=Math.sqrt(x*x+y*y+z*z);if(d<1e-9)continue;const r=(d-l[L+e])/d/s,u=r*w[a],v=r*w[b];p[A]+=x*u;p[A+1]+=y*u;p[A+2]+=z*u;p[B]-=x*v;p[B+1]-=y*v;p[B+2]-=z*v;}}
        for(let k=0,i=0;k<m;k++,i+=3)if(p[i+1]<g[k]&&w[k]){const e=g[k]-p[i+1];if(q[i+1]-p[i+1]>.0125)im[k>>3]=1;p[i+1]+=e>.05?.006:e;if(q[i+1]<p[i+1])q[i+1]=p[i+1];p[i]=q[i]+(p[i]-q[i])*.55;p[i+2]=q[i+2]+(p[i+2]-q[i+2])*.55;if(ct[k>>3]<0)ct[k>>3]=t;}}}
    koRec(S,S.k);if(S.k%3===0&&S.N-S.k>14){let z=1,y=1;for(let k=0,i=0;k<m&&y;k++,i+=3){if(!im[k>>3]&&!S.C[k>>3].fix)z=0;const a=p[i]-q[i],b=p[i+1]-q[i+1],c=p[i+2]-q[i+2];if(a*a+b*b+c*c>1.8e-5)z=y=0;}S.z=z?S.z+1:0;S.y=y&&S.k/60>S.tl?S.y+1:0;if(S.z>2||S.y>16)S.N=S.k+14;}}return S.k>=S.N;}
// 時刻 t のかたまり c の場所を、T（12 個）に入れる
const KO_X=new Float64Array(12);
function koPose(S,c,t){const f=Math.max(0,Math.min(S.k,t*60)),a=Math.floor(f),b=Math.min(S.k,a+1),u=f-a,A=(a*S.n+c)*12,B=(b*S.n+c)*12,r=S.rec,T=KO_X;for(let i=0;i<12;i++)T[i]=r[A+i]+(r[B+i]-r[A+i])*u;return T;}
// 見えている形を、時刻 t の場所へ動かす
function koMove(K,t){for(const o of K.M){koXf(o,K.S,t,o.P,o.N);const A=o.mesh.geometry.attributes;A.position.needsUpdate=true;A.normal.needsUpdate=true;}}
function koXf(o,S,t,P,N){{const {P0,N0,P1,N1,r}=o;for(let c=0;c<S.n;c++){const v0=r[c],v1=r[c+1];if(v0===v1)continue;if(o.tr&&S.ct[c]>=0&&t>S.ct[c]){for(let v=v0*3;v<v1*3;v+=3){P[v]=P[v+2]=0;P[v+1]=-200;}continue;}const T=koPose(S,c,t),o0=S.o[c],x0=T[0],y0=T[1],z0=T[2],a=T[3],b=T[4],d=T[5],e=T[6],f=T[7],g=T[8],h=T[9],i=T[10],j=T[11];
      let u=P1&&S.ct[c]>=0?Math.min(1,Math.max(0,(t-S.ct[c])*2.6)):0;u*=u*(3-2*u);
      for(let v=v0*3,w=v1*3;v<w;v+=3){let x=P0[v],y=P0[v+1],z=P0[v+2],l=N0[v],m=N0[v+1],n=N0[v+2];if(u){x+=(P1[v]-x)*u;y+=(P1[v+1]-y)*u;z+=(P1[v+2]-z)*u;l+=(N1[v]-l)*u;m+=(N1[v+1]-m)*u;n+=(N1[v+2]-n)*u;}x-=o0[0];y-=o0[1];z-=o0[2];P[v]=x0+a*x+e*y+h*z;P[v+1]=y0+b*x+f*y+i*z;P[v+2]=z0+d*x+g*y+j*z;N[v]=a*l+e*m+h*n;N[v+1]=b*l+f*m+i*n;N[v+2]=d*l+g*m+j*n;}}}}
// 当たってつぶれる物（水そう、鉄骨）：かたまりの sq={k:[縮み 3 つ], o:[動かない点], a:へこみ m} から、最後の形 P1 を作る
function koSqz(K,r,nc){const q=K.M[K.M.length-1],C=K.D.C;for(let c=0;c<nc;c++){const s=C[c].sq;if(!s||r[c]===r[c+1])continue;if(!q.P1){q.P1=q.P0.slice();q.N1=q.N0.slice();}const {P1,N1}=q,[a,b,d]=s.k,[x,y,z]=s.o,h=s.a||0,f=s.f||.55;
    for(let i=r[c]*3,e=r[c+1]*3;i<e;i+=3){const X=P1[i],Y=P1[i+1],Z=P1[i+2],w=h*(Math.sin(X*f+Z*f*.7+c*2.1)*Math.sin(Y*f*1.1+c)+.45*Math.sin(X*f*2.3-Y*f*1.9+Z*f*1.3));P1[i]=x+(X-x)*a+w*(1-a*.5);P1[i+1]=y+(Y-y)*b+w*(1-b*.5);P1[i+2]=z+(Z-z)*d+w*(1-d*.5);const l=N1[i]/a,m=N1[i+1]/b,n=N1[i+2]/d,g=1/(Math.sqrt(l*l+m*m+n*n)||1);N1[i]=l*g;N1[i+1]=m*g;N1[i+2]=n*g;}}}
// koGeo と koCaps の結果から、mesh を作る。割れ口は、がれきの材質（RUM）で描く
function*koMeshes(K,G,KT,nc,CR){K.M=[];const add=function*(mat,cast,n,r,I,fill,ex,nm){const g=new THREE.BufferGeometry(),P=new Float32Array(n*3),N=new Float32Array(n*3),X=ex.map(([k,z,nz,C])=>new C(n*z));yield*fill(P,N,X);
    const pa=new THREE.BufferAttribute(P,3),na=new THREE.BufferAttribute(N,3);pa.setUsage(THREE.DynamicDrawUsage);na.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',pa);g.setAttribute('normal',na);ex.forEach(([k,z,nz],i)=>g.setAttribute(k,new THREE.BufferAttribute(X[i],z,nz)));g.setIndex(n>65535?new THREE.Uint32BufferAttribute(I,1):new THREE.Uint16BufferAttribute(I,1));
    g.boundingSphere=new THREE.Sphere(new V3(K.x,(K.y1||10)*.4,K.z),K.r||22);const m=new THREE.Mesh(g,mat);shade(m,cast,!mat.transparent);m.castShadow=m.castShadow&&cast;m.frustumCulled=true;const o={mesh:m,P0:P.slice(),N0:N.slice(),P,N,r,nm,tr:mat.transparent};K.M.push(o);return o;},rs=K.D.rest;
  for(const o of G){let n=0;const r=[0];for(let c=0;c<nc;c++)r.push(n+=o.V[c].length);if(!n)continue;const I=[];for(let c=0;c<nc;c++)for(const i of o.I[c])I.push(i+r[c]);
    yield*add(o.mat,o.cast,n,r,I,function*(P,N,X){let v=0;for(const L of o.V)for(const a of L){if(!(v&2047))yield;P.set([a[1],a[2],a[3]],v*3);N.set([a[4],a[5],a[6]],v*3);let e=7;o.ex.forEach(([k,z],i)=>{for(let h=0;h<z;h++)X[i][v*z+h]=a[e++];});v++;}},o.ex,o.nm);
    koSqz(K,r,nc);yield;if(rs&&o.nm==='thin'){const q=K.M[K.M.length-1];q.P1=q.P0.slice();q.N1=q.N0.slice();for(let c=0;c<nc;c++)for(let v=r[c];v<r[c+1];v++)rs(c,q.P1,q.N1,v*3);}}
  let n=0;const r=[0];for(let c=0;c<nc;c++)r.push(n+=KT[c]?KT[c].P.length/3:0);if(!n)return;const I=[];for(let c=0;c<nc;c++)if(KT[c])for(const i of KT[c].I)I.push(i+r[c]);const by=v=>v<0?0:v>=2?255:v*127.5;
  K.cap=yield*add(RUM,true,n,r,I,function*(P,N,X){for(let c=0;c<nc;c++){const k=KT[c];if(!k)continue;P.set(k.P,r[c]*3);N.set(k.N,r[c]*3);X[0].set(k.U,r[c]*2);for(let i=0;i<k.C.length/5;i++)for(let h=0;h<4;h++)X[1][(r[c]+i)*4+h]=h<3?by(k.C[i*5+h]):k.C[i*5+3];}},[['rU',2,false,Float32Array],['rC',4,true,Uint8Array]],'cap');koSqz(K,r,nc);
  if(CR&&CR.length){const q=K.cap;if(!q.P1){q.P1=q.P0.slice();q.N1=q.N0.slice();}for(const [c,v0,P1,N1] of CR){q.P1.set(P1,(r[c]+v0)*3);q.N1.set(N1,(r[c]+v0)*3);}}}
// ---- 元の見えている物を消す。s：{g 形…}（消すのは K.hide）か {o mesh} か {o, v0, n}（1 つの mesh の中の一部）か {im, i}（並べた物の 1 つ）
function koZero(m,v0,n){const a=m.geometry.attributes.position,P=a.array;for(let i=v0*3,e=(v0+n)*3;i<e;i+=3){P[i]=0;P[i+1]=-200;P[i+2]=0;}const u=a.updateRange;if(u.count>0){const lo=Math.min(u.offset,v0*3),hi=Math.max(u.offset+u.count,(v0+n)*3);u.offset=lo;u.count=hi-lo;}else{u.offset=v0*3;u.count=n*3;}a.needsUpdate=true;}
function koHide(K){const L=new Set();for(const s of K.src){if(s.g)continue;if(s.im){_m.makeScale(0,0,0);s.im.setMatrixAt(s.i,_m);s.im.instanceMatrix.needsUpdate=true;}else if(s.n)koZero(s.o,s.v0,s.n);else{const g=s.o.userData.koM;if(g)koZero(g[0],g[1],g[2]);s.o.visible=false;if(VR.on)L.add(s.o);}}if(L.size)koHideV(K,L);if(K.hide)K.hide();}
// VR の街は、区画ごとにまとめた形で描いている。そこから、壊れた物の分をすぐに消す（vrParts に任せると、少しずつ調べるので、最大 12 コマの間、二重に見える）
function koHideV(K,L){for(const e of VW.parts)if(!e.out&&L.has(e.m)){e.out=true;vwErase(e.rec);}vlHurt(K.x-K.r,K.x+K.r,K.z-K.r,K.z+K.r,(K.y1||10)+40);VW.aoT=.5;}
// koGeo に渡す形
function koSrc(K){const S=[];for(const s of K.src){if(s.off)continue;if(s.g)S.push(s);else if(s.im){const t=s.im,m=new M4();if(t.M)m.fromArray(t.M,s.i*16);else t.getMatrixAt(s.i,m);S.push({g:t.hi||t.geometry,m,mat:t.mat||t.material,cast:t.M?t.cast:t.castShadow,hole:!s.cut,na:s.na,nm:s.nm});}
    else{s.o.updateMatrix();S.push({g:s.o.geometry,m:s.o.matrix,mat:s.o.material,cast:s.o.castShadow,rc:s.o.receiveShadow,v0:s.v0,n:s.n,nm:s.nm,tk:s.tk});}}return S;}
// ---- VR の街は、壁や鉄のほとんどを 1 つの材質（VWM）にまとめて描いている。落ちる形も同じ材質に直す（壊れた瞬間に見た目が変わらず、計算式が増えず、描く回数も減る）。奥に部屋が見える窓は、暗いガラスにする
function koDv(nz,C){return !nz?1:C===Uint8Array?255:C===Uint16Array?65535:C===Int8Array?127:32767;}
// 壊れたあとのガラス [色 3 つ（linear）, 粗さ, 金属らしさ]。壊れる前と近い明るさにする：塔のガラス（aux の 3 番目が 2）は、色を塗るより空の映りを強くして、階ごとに少し変える（色で明るくすると、夜に照明で白く浮く）。手すり（.92 の印）は曇りガラスのまま。ほかの窓と店は、明かりが消えた暗いガラス
function koGl(x,y,z,w){if(w>.9&&w<.93)return koGl.r||(koGl.r=[.36,.42,.41,31,0]);if(z<1.5)return koVK.g.col;const m=.7+.6*((x*7.31+y*3.17)%1);return [.15*m,.175*m,.21*m,22,204];}
function koVK(m){return m===REALB.mats.glassMat?(koVK.g||(koVK.g={k:'W',L:0,ro:34,me:191,w:15,col:[.050,.060,.070,34,191],rep:null,two:true})):m===hsMat()?null:vwKind(m,{});} // 神社の絵は、まとめると細かさが半分になるので、元の材質のまま
// まとめた材質で使う絵を、出撃の用意の間に入れておく（vrCullOn から。壊れてから足した絵は、送られるまで真っ黒に写る）
function koLay(){const S=new Set();for(const K of KO().L)for(const s of K.src){const m=s.mat||(s.im?s.im.mat||s.im.material:s.o.material);if(!S.has(m)){S.add(m);koVK(m);}}}
function*koVG(G,nc){const R=[],by=new Map();let nt=0;for(const o of G){const K=koVK(o.mat);if(!K||K.k!=='W'){R.push(o);continue;}const key=(o.cast?1:0)+'|'+(o.nm||'');let q=by.get(key);if(!q){by.set(key,q={mat:VWM,cast:o.cast,rc:true,nm:o.nm,ex:[['uv',2,false,Float32Array],['vc',4,true,Uint8Array],['vm',4,true,Uint8Array]],V:Array.from({length:nc},()=>[]),I:Array.from({length:nc},()=>[])});R.push(q);}
    let u=-1,ud=1,c=-1,cd=1,x=-1,e=7;for(const [k,z,nz,C] of o.ex){if(k==='uv'){u=e;ud=koDv(nz,C);}else if(k==='aux'&&K===koVK.g)x=e;else if(k==='color'&&o.mat.vertexColors&&o.mat!==REALB.mats.glassMat){c=e;cd=koDv(nz,C);}e+=z;}const r=K.rep;let kc=K.col;const b=(a,i)=>Math.min(255,Math.sqrt((c<0?1:vwLin(a[c+i]/cd))*kc[i]*.5)*255+.5);
    for(let h=0;h<nc;h++){const J=o.I[h],T=q.V[h],n0=T.length,Q=q.I[h];for(const a of o.V[h]){if(!(++nt&2047))yield;if(x>=0)kc=koGl(a[x],a[x+1],a[x+2],a[x+3]);const s=u<0?0:a[u]/ud,t=u<0?0:a[u+1]/ud;T.push([-1,a[1],a[2],a[3],a[4],a[5],a[6],r?s*r[0]+r[2]:s,r?t*r[1]+r[3]:t,b(a,0),b(a,1),b(a,2),255,K.L,x<0?K.ro:kc[3],x<0?K.me:kc[4],K.w]);}for(let i=0;i<J.length;i+=3){const x=J[i]+n0,y=J[i+1]+n0,z=J[i+2]+n0;Q.push(x,y,z);if(K.two)Q.push(x,z,y);}}}return R;}
// 壊れたときに初めて出る、材質と形の組み合わせを、出撃の用意の間に 1 回描いておく（ruWarm と vwmBreak から。描いておかないと、壊れた瞬間に計算式を作って止まる）
function koWarm(add){const S=new Set();for(const K of KO().L)for(const s of K.src){const g=s.g||(s.im?s.im.hi||s.im.geometry:s.o.geometry),m=s.mat||(s.im?s.im.mat||s.im.material:s.o.material);if(VR.on&&!s.g){const k=koVK(m);if(k&&k.k==='W')continue;}let k=m.uuid;const q=new THREE.BufferGeometry();for(const n in g.attributes){if(s.na&&n==='aux')continue;const a=g.attributes[n];k+=n+a.itemSize;q.setAttribute(n,new THREE.BufferAttribute(new a.array.constructor(3*a.itemSize),a.itemSize,a.normalized));}if(S.has(k))continue;S.add(k);add(q,m);}}
// ---- 傷。爆発は、K の箱（bb）までのいちばん近い所で 1 回だけ数える
function koBoom(p,R,dmg){for(const K of KO().L){if(K.st||koIn(K)||Math.abs(p.x-K.x)>K.r+R||Math.abs(p.z-K.z)>K.r+R)continue;let m=1e9;for(const b of K.bb){const x=p.x-clamp(p.x,b[0],b[1]),y=p.y-clamp(p.y,b[2],b[3]),z=p.z-clamp(p.z,b[4],b[5]),d=x*x+y*y+z*z;if(d<m)m=d;}m=Math.sqrt(m);if(m<R)koHit(K,dmg*(1-m/R),p);}}
function koIn(K){return K.inb&&K.inb.every(b=>b.state===0);}
function koHit(K,dmg,p){if(NET.guest||K.st||koIn(K))return;K.hp-=dmg;if(K.hp<=0)koBreak(K,koPar(K,p));}
// 壊れ方を決める数（整数 4 つ。相方とセーブには、これだけを渡す）：爆発の来た向き、爆発の場所、K ごとの印
function koPar(K,p){let x=0,z=0,b=0;if(p){x=K.x-p.x;z=K.z-p.z;const l=Math.hypot(x,z)||1;b=clamp(Math.round((p.z-K.z)/(K.len||20)*100),-50,50);x=Math.round(x/l*100);z=Math.round(z/l*100);if(!x&&!z)x=100;}else{x=Math.round(rand(-100,100));z=Math.round(rand(-100,100));}const w=SK.D&&SK.D.par&&SK.D.par(K,x,z);if(w)[x,z]=w;return [x,z,b,K.flag?K.flag():0];}
// 壊す。quiet：落ちる動きなしで、すぐに最後の姿にする（途中参加と「続きから」）。ふだんは、計算を何コマかに分けてから、見えている形と入れかえる（その間は、前の姿のまま。0.1 秒より短い）
function koBreak(K,par,quiet){if(K.st)return;if(NET.host&&!quiet){hostEv('ko',K.i,...par);if(K.bi!==undefined)hostEv('br',K.bi);}K.st=1;K.t=0;K.hp=0;K.par=par;const J=koSteps(K,par,quiet);if(quiet===1&&!NET.guest)koRun(J);else KO().B.push(J);}
function*koSteps(K,par,quiet){const sd=(K.i*977+13)|0,R=mulberry32((Math.round(K.x*37)*7919^Math.round(K.z*41)*104729^K.i*31)>>>0),r=(a,z)=>a+R()*(z-a),D=K.D=K.plan(K,par,R,r),nc=D.C.length;yield;
  let G=yield*koGeo(koSrc(K),D.T,nc,D.TT);if(VR.on)G=yield*koVG(G,nc);
  const KT=yield*koCaps(D.T,D.sol,nc,D.ends||[],sd);for(const [t,q] of D.more||[])yield*koCaps(t,q,nc,[],sd,KT);if(D.extra)D.extra(koKits(KT,sd,D.at));const CR=koCrumbs(D,KT,sd,R);yield;
  yield*koMeshes(K,G,KT,nc,CR);yield;const S=K.S=koSimNew(D.C,D.J,D.H,D.tm);yield;if(quiet)while(!koSimRun(S,30))yield;else for(let i=0;i<4;i++){koSimRun(S,3);yield;}K.T=S.N/60;
  K.b=koMound(K,D);if(K.b)K.b.rubble.visible=K.b.dust.visible=false;if(D.fb&&!quiet){const q=D.fb;K.fxb={minX:q[0],maxX:q[1],minZ:q[2],maxZ:q[3],w:q[1]-q[0],d:q[3]-q[2],h:q[4],t:-q[5]};}yield;if(quiet){K.t=K.T;yield*koMap(K);}
  // ここで、見えている形と入れかえる
  for(const b of K.bx||[]){b.state=2;if(b.mesh)b.mesh.visible=false;if(b.ap)for(const q of b.ap)atDel(q);if(b.body&&PHYS){PHYS.remove(b.body);b.body=null;}}for(const q of K.ap||[])atDel(q);for(const q of K.sh||[]){q.state=2;if(q.gr)q.gr.shp=q.gr.shp.filter(e=>e!==q.shp[0]);}
  for(const o of K.M)worldGroup.add(o.mesh);koHide(K);for(const q of K.bb)bdMark(q[0],q[1],q[2]-.12,q[3]+.05,q[4],q[5]);koLive();if(K.gone)K.gone(K);if(NVB)NVB.n=-1;if(quiet){koDone(K);return;}KO().F.push(K);koStartFx(K);if(K.next&&!NET.guest)K.next(K,KO().Q);}
// 道の印や交差点の板は、手前に見せる指定（polygonOffset）で描いてある。がれきの山も同じ指定にしないと、遠くで山の上に道の印が出る
function koRum(k){const o=KO();return (o.rum||(o.rum=[0,2].map(k=>{const m=ruMat(k);m.polygonOffset=true;m.polygonOffsetFactor=m.polygonOffsetUnits=k?-8:-7;return m;})))[k];}
// がれきの山：建物の がれき（part_rub.js）と同じ作り方で、低く敷く
function koMound(K,D){const q=D.md;if(!q)return null;const b={minX:q[0],maxX:q[1],minZ:q[2],maxZ:q[3],w:q[1]-q[0],d:q[3]-q[2],h:8,ty:'ko',kd:K.kd,hm:q[4],ex:D.ex,rf:D.std?undefined:D.rf||koRf,col:new THREE.Color(.62,.61,.58),t:0,state:2};const [g,f,x,z]=ruBuild(b),m=shade(new THREE.Mesh(g,K.kd?RUM:koRum(0)),true,true),d=shade(new THREE.Mesh(f,K.kd?RUD:koRum(1)),false,true);m.position.set(x,0,z);d.position.set(x,0,z);d.renderOrder=1;m.scale.y=.02;worldGroup.add(m,d);b.rubble=m;b.dust=d;return b;}
// 高架のがれき：床の板、柱のかけら、鉄筋、鉄板
function koRf(o){const {scat,lumps,put,rim,H,r,R,big,A}=o,N=(d,a,z)=>clamp(Math.round(A/d),a,big?z*1.5|0:z);scat('slab',N(34,5,14),1.02,[-.02,.2],.6,.7,1.1);scat('beam',N(110,2,5),.98,[.1,.35],.35);scat('curl',N(80,2,6),1.02,[.04,.2],.4,1,1.2);lumps(N(7,16,48),3.2);
  for(let i=0,n=N(60,4,9);i<n;i++){const [x,z,nx,nz]=rim(r(-.6,1.6));put('slab',x,Math.max(0,H(x,z))+r(.02,.18),z,R()*6.283,nx,nz,r(.02,.55),r(.6,1.05));}}
// 落ちている間、かたまりの上の面に乗る。pos のすぐ下にあれば、その高さ
function koFloor(pos,f){for(const K of KO().F){if(Math.abs(pos.x-K.x)>K.r||Math.abs(pos.z-K.z)>K.r)continue;const S=K.S;for(let c=0;c<S.n;c++){const C=S.C[c];if(C.fl===undefined)continue;const T=koPose(S,c,K.t),o=S.o[c],h=C.fl-o[1],px=T[0]+T[6]*h,py=T[1]+T[7]*h,pz=T[2]+T[8]*h;if(T[7]<.6)continue;const y=py-(T[6]*(pos.x-px)+T[8]*(pos.z-pz))/T[7];if(pos.y<y-1.3||y<=f)continue;
      const dx=pos.x-T[0],dy=y-T[1],dz=pos.z-T[2],lx=T[3]*dx+T[4]*dy+T[5]*dz+o[0],lz=T[9]*dx+T[10]*dy+T[11]*dz+o[2];if(lx>C.b[0]-.25&&lx<C.b[1]+.25&&lz>C.b[4]-.25&&lz<C.b[5]+.25)f=y;}}return f;}
// ---- 止まった形から、当たり判定の地図（part_atari.js の AtP）を作る。ますごとに、かたまりの下の面も調べ、下にすきまがあれば、その床 g0 と天井 lo も入れる：倒れた鉄骨や、かたむいた道の下を、歩いて通れて、弾も通る
function*koMap(K){const b=K.b,B=K.D.map||[b.minX-3.2,b.maxX+3.2,b.minZ-3.2,b.maxZ+3.2],s=.25,x0=B[0],z0=B[2],nx=Math.ceil((B[1]-x0)/s),nz=Math.ceil((B[3]-z0)/s),N=nx*nz,T=new Float32Array(N),D=new Float32Array(N),hd=new Int32Array(N).fill(-1),nt=[],lo=[],hi=[],HI=90,M=[];
  for(const o of K.M){if(o.mesh.material.transparent||o.nm==='thin')continue;const P=new Float32Array(o.P.length);koXf(o,K.S,K.T,P,new Float32Array(P.length));yield;const Q=P.slice();for(let i=1;i<Q.length;i+=3)Q[i]=HI-Q[i];M.push({P,Q,I:o.mesh.geometry.index.array,r:o.r,p:0});yield;}
  // かたまり 1 つ分の、上の面 T と下の面 D（HI からの深さ）を、ますごとの一覧へ移す
  const put=(a,e,c,d)=>{for(let j=c;j<=d;j++)for(let i=a;i<=e;i++){const k=j*nx+i;if(T[k]>.03){nt.push(hd[k]);hd[k]=lo.length;lo.push(Math.max(0,HI-D[k]));hi.push(T[k]);}T[k]=D[k]=0;}};let q=0;
  for(let c=0;c<K.S.n;c++){let a=1e9,e=-1e9,f=1e9,d=-1e9;for(const m of M){const P=m.P;for(let v=m.r[c]*3,w=m.r[c+1]*3;v<w;v+=3){const x=P[v],z=P[v+2];if(x<a)a=x;if(x>e)e=x;if(z<f)f=z;if(z>d)d=z;}const n=m.I.length;while(m.p<n&&m.I[m.p]<m.r[c+1]){const t=m.p;let u=Math.min(n,t+2400);while(u>t&&m.I[u-1]>=m.r[c+1])u-=3;m.p=u;atRast(m.P,m.I,t,u,T,nx,nz,s,x0,z0);atRast(m.Q,m.I,t,u,D,nx,nz,s,x0,z0);if((q+=u-t)>2400){q=0;yield;}}}
    if(e>a)put(Math.max(0,Math.floor((a-x0)/s)),Math.min(nx-1,Math.floor((e-x0)/s)),Math.max(0,Math.floor((f-z0)/s)),Math.min(nz-1,Math.floor((d-z0)/s)));}
  if(b){const p=b.rubble.position,g=b.rubble.geometry,n=g.index.count;for(let t=0;t<n;t+=4500){atRast(g.attributes.position.array,g.index.array,t,Math.min(n,t+4500),T,nx,nz,s,x0-p.x,z0-p.z);yield;}D.fill(HI);put(0,nx-1,0,nz-1);yield;}
  // 下から順に積み、いちばん広いすきま（1.95m より広い所があれば、いちばん下の物）をおぼえる
  let mx=2.5,any=false,far=false;const G=new Float32Array(N),L=[];for(let i=0;i<N;i++){L.length=0;for(let e=hd[i];e>=0;e=nt[e]){let k=L.length;while(k&&lo[L[k-1]]>lo[e]){L[k]=L[k-1];k--;}L[k]=e;}let u=0,g=0,l=0;for(const e of L){if(lo[e]-u>.5&&l-g<1.95&&lo[e]-u>l-g){g=u;l=lo[e];}if(hi[e]>u)u=hi[e];}T[i]=u;G[i]=g;D[i]=l;if(u>mx)mx=u;if(l)any=true;if(l-g>=1.95)far=true;}yield;
  const U=Math.min(mx,K.hm||9)/250,h=new Uint8Array(N);for(let i=0;i<N;i++)h[i]=Math.min(250,T[i]/U+.5);const m=new AtP(h,nx,nz,s,x0,z0,U);m.k=.02;m.b=b;m.up=AT_UR;let w=h;
  if(any){m.lo=new Uint8Array(N);m.g0=new Uint8Array(N);for(let i=0;i<N;i++)if(D[i]){m.lo[i]=Math.min(250,Math.max(1,D[i]/U));m.g0[i]=Math.min(250,G[i]/U+.5);}}yield;
  // 敵・車両が乗る、ならした高さ：地面から歩いて上がれない、頭より高い物（鉄骨など）は、無い物として数える（下をくぐる）
  if(far){const R=new Uint8Array(N),S=[],up=.9/U,z=.55/U;for(let i=0;i<N;i++)if(h[i]<=z){R[i]=1;S.push(i);}yield;while(S.length){const i=S.pop(),x=i%nx;for(let e=0;e<4;e++){const j=e===0?(x?i-1:-1):e===1?(x<nx-1?i+1:-1):e===2?i-nx:i+nx;if(j<0||j>=N||R[j]||h[j]-h[i]>up)continue;R[j]=1;S.push(j);}}w=h.slice();for(let i=0;i<N;i++)if(!R[i]&&D[i]-G[i]>=1.95)w[i]=m.g0[i];yield;}
  // 誘導ミサイルの道（part_nav.js の nvCol）用の、2m ますの表：a は地面から詰まっている高さ、b〜c は上に渡っている物の下と上
  {const n=nx+7>>3,k=nz+7>>3,V=m.nv={n,k,a:new Float32Array(n*k),b:new Float32Array(n*k).fill(99),c:new Float32Array(n*k)};for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const e=j*nx+i,f=(j>>3)*n+(i>>3),t=T[e];if(D[e]-G[e]>1.95){if(G[e]>V.a[f])V.a[f]=G[e];if(D[e]<V.b[f])V.b[f]=D[e];if(t>V.c[f])V.c[f]=t;}else if(t>V.a[f])V.a[f]=t;}yield;}
  m.w=atSoft(w,nx,nz,.6/U);AT.R.push(atAdd(m));K.rm=m;if(b)b.rm=m;}
// 壊れた物の残骸で、誘導ミサイルの柱（まん中 x,z、広さ ±M）がふさがっている所：KNV.a は地面からの高さ、KNV.b〜c は上に渡っている物。残骸が無ければ false
const KNV={a:0,b:99,c:0};
function koNv(x,z,M){let f=false,p=null,o=null;KNV.a=0;KNV.b=99;KNV.c=0;for(let e=0;e<4;e++){const L=atCell(e&1?x+M:x-M,e&2?z+M:z-M);if(!L||L===p||L===o)continue;o=p;p=L;for(const q of L){const V=q.nv;if(!V)continue;const a=Math.max(0,Math.floor((x-M-q.ox)/2)),b=Math.min(V.n-1,Math.floor((x+M-q.ox)/2)),c=Math.max(0,Math.floor((z-M-q.oz)/2)),d=Math.min(V.k-1,Math.floor((z+M-q.oz)/2));
    for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const n=j*V.n+i;f=true;if(V.a[n]>KNV.a)KNV.a=V.a[n];if(V.c[n]>0){if(V.b[n]<KNV.b)KNV.b=V.b[n];if(V.c[n]>KNV.c)KNV.c=V.c[n];}}}}return f;}
// 車両が急な残骸へ乗り上げるとき：u は、このままだと上へ動く速さ。6m/s をこえる分だけ、減速する（止まりはしない）
function koUp(v,u,dt){if(u>6&&Math.abs(v.spd)>3)v.spd*=Math.max(.6,1-dt*(u-6)*3);}
// ---- 毎コマ
function koStep(dt){const o=KO();if(o.E.length&&(o.et=(o.et||0)-dt)<0){o.et=.2;koFar(o.E);}if(o.I.length&&!NET.guest)for(const K of o.I){const b=!K.st&&K.inb.find(b=>b.state);if(b){const p=new V3((b.minX+b.maxX)/2,0,(b.minZ+b.maxZ)/2);if(b.state===2)koBreak(K,koPar(K,p),1);else o.Q.push([.35,K,p]);}if(b||K.st)o.I=o.I.filter(q=>q!==K);}if(!o.Q.length&&!o.F.length&&!o.B.length&&!o.J.size&&!o.jg)return;
  if(o.B.length){const t=performance.now();const m=VR.on?3:4.5;do if(o.B[0].next().done)o.B.shift();while(o.B.length&&performance.now()-t<m);} // 1 コマに使う時間の上限 ms
  else if((o.jt-=dt)<0&&!o.F.length)koMatoStep(o);
  for(let i=o.Q.length-1;i>=0;i--){const q=o.Q[i];q[0]-=dt;if(q[0]<=0){o.Q.splice(i,1);koBreak(q[1],koPar(q[1],q[2]));}}
  for(let i=o.F.length-1;i>=0;i--){const K=o.F[i],S=K.S;K.t+=dt;if(S.k<S.N){koSimRun(S,Math.max(4,Math.ceil(K.t*60)-S.k+4));K.T=S.N/60;}else if(!K.mg)o.B.push(K.mg=koMap(K));
    koMove(K,Math.min(K.t,K.T));if(K.b){const e=clamp((K.t-K.lt+.25)/(K.T-K.lt),0,1),k=.02+.98*e*e*(3-2*e),w=.4+.6*clamp((K.t-K.lt+.05)/.8,0,1);K.b.rubble.scale.set(w,k,w);K.b.dust.scale.set(w,1,w);if(K.t>K.lt-.05&&!K.b.dust.visible)K.b.rubble.visible=K.b.dust.visible=true;if(K.rm)K.rm.k=k;}else if(K.rm)K.rm.k=clamp((K.t-K.lt+.25)/(K.T-K.lt),.02,1);if(K.rm&&K.rm.k>.45&&!K.trim)koTrim(K);
    if(K.fxb&&xfOn()){const b=K.fxb;b.t+=dt;if(b.t>0&&b.t<3)xfFall(b,dt);}if(K.cl)koCrush(K);koFx(K,dt);if(K.t>=K.T){o.F.splice(i,1);koDone(K);}}}
function koDone(K){const S=K.S;if(S.k<S.N){koSimRun(S,1e9);K.T=S.N/60;}koMove(K,K.T);if(!K.rm)koRun(K.mg||koMap(K));K.mg=null;K.rm.k=1;if(K.b){K.b.rubble.scale.set(1,1,1);K.b.dust.scale.set(1,1,1);K.b.rubble.visible=K.b.dust.visible=true;}K.st=2;koTrim(K,1);
  for(const o of K.M){o.P0=o.N0=o.P1=o.N1=null;if(o.mesh.material.transparent){worldGroup.remove(o.mesh);o.mesh.geometry.dispose();}else o.mesh.geometry.computeBoundingSphere();}
  K.S.rec=null;K.S.p=K.S.q=K.S.l=null;if(K.fin)K.fin(K);if(NVB)NVB.n=-1;if(VR.on&&VW.live0){for(const o of K.M)if(o.mesh.parent)koCast(o.mesh);if(K.b)koCast(K.b.rubble);vlHurt(K.x-K.r,K.x+K.r,K.z-K.r,K.z+K.r,14);}koMatoAdd(K.M.map(o=>o.mesh),K.b,K.x,K.z);K.M=[];}
// VR：足した形を、このコマから描く（vrCull に任せると、次のコマからになり、1 コマだけ消える）。koCast：動かない影を落とす物の一覧に入れる（VW.live0 は、CULL.live と同じ配列のことがある。2 回入れると 2 回描く）
function koLive(){if(VR.on&&VW.live0)vwLive();}
function koCast(m){if(!VW.live0.includes(m))VW.live0.push(m);}
// ---- 止まった形を、近くの物どうしでまとめて描く。1 つずつのままだと、たくさん壊したあとに、描く回数がふえる。ふつうの建物の がれき（addRubble）も、いっしょにまとめる
// 同じ材質・同じ影の付け方の物を、KO_A m のますごとに 1 つの形へ足していく。手があいているコマに少しずつ。1 コマに入れかえるのは 1 つだけ（絵を描く側に送る量を分ける）
const KO_A=60,KO_VN=48000,KO_FD=70,KO_NB={scale:{},userData:{ruS:1}}; // KO_VN：1 つの形の頂点の上限、KO_FD：これより遠い形は、大きな面だけを描く、KO_NB：まとめた後の b.rubble（もう作らない印）
function koMatoAdd(M,b,x,z){const o=KO(),c=Math.floor(x/KO_A)+','+Math.floor(z/KO_A);if(!o.J.size&&!o.jg)o.jt=1.2;for(const m of [...M,...(b?[b.rubble,b.dust]:[])]){if(!m||m.parent!==worldGroup)continue;const T=m.geometry.attributes;let k=c+'|'+m.material.uuid+'|'+m.castShadow+m.receiveShadow+m.renderOrder;for(const n in T)if(n!=='normal')k+='|'+n+T[n].itemSize+T[n].normalized+T[n].array.constructor.name;const q=o.J.get(k);if(q)q.push(m);else o.J.set(k,[m]);}if(b){b.rubble=KO_NB;b.dust=null;}}
function koMatoStep(o){const t=performance.now();do{if(!o.jg){const e=o.J.entries().next().value;if(!e)return;o.J.delete(e[0]);o.jg=koMato(e[0],e[1]);}const r=o.jg.next();if(r.done)o.jg=null;if(r.value)return;}while(performance.now()-t<2);}
function*koMato(k,L){const o=KO(),G=o.G,vn=m=>m.geometry.attributes.position.count,Q=[],a=L[0],g0=G.get(k);let n=0,i=0;if(g0&&vn(g0)+vn(a)<=KO_VN){Q.push(g0);n=vn(g0);}do{Q.push(L[i]);n+=vn(L[i++]);}while(i<L.length&&n+vn(L[i])<=KO_VN);if(i<L.length)o.J.set(k,L.slice(i));
  const m=new THREE.Mesh(yield*koCat(Q),a.material);m.castShadow=a.castShadow;m.receiveShadow=a.receiveShadow;m.renderOrder=a.renderOrder;G.set(k,m);worldGroup.add(m);for(const q of Q){worldGroup.remove(q);q.geometry.dispose();}if(m.geometry.userData.koB<m.geometry.index.count*.95)o.E.push(m);o.E=o.E.filter(q=>q.parent);
  if(VR.on&&VW.live0){for(const q of Q)VW.seen.delete(q);VW.live0=VW.live0.filter(o=>o.parent===worldGroup);koLive();if(m.castShadow)koCast(m);}return 1;}
function*koCat(L){let n=0,ni=0;for(const m of L){n+=m.geometry.attributes.position.count;ni+=m.geometry.index.count;}
  const g=new THREE.BufferGeometry(),I=n>65535?new Uint32Array(ni):new Uint16Array(ni),P=new Float32Array(n*3),N=new Int8Array(n*4),T=L[0].geometry.attributes,X=[];for(const k in T)if(k!=='position'&&k!=='normal')X.push([k,new T[k].array.constructor(n*T[k].itemSize),T[k].itemSize,T[k].normalized]);yield;let v=0,w=0,e=ni;
  for(const m of L){const a=m.geometry.attributes,c=a.position.count,p=a.position.array,o=a.normal.array,z=a.normal.itemSize,f=o instanceof Int8Array?1:127,i0=m.geometry.index.array,{x,y,z:d}=m.position;
    for(let i=0;i<c;i++){if((i&4095)===4095)yield;const j=(v+i)*3,h=(v+i)*4;P[j]=p[i*3]+x;P[j+1]=p[i*3+1]+y;P[j+2]=p[i*3+2]+d;N[h]=o[i*z]*f;N[h+1]=o[i*z+1]*f;N[h+2]=o[i*z+2]*f;}
    for(const [k,A,s] of X)A.set(a[k].array.subarray(0,c*s),v*s);yield;
    for(let i=0,t=0;i<i0.length;i+=3){if(++t===4096){t=0;yield;}const A=i0[i],B=i0[i+1],C=i0[i+2],a=A*3,b=B*3,q=C*3,x0=p[a],y0=p[a+1],z0=p[a+2],x1=p[b]-x0,y1=p[b+1]-y0,z1=p[b+2]-z0,x2=p[q]-x0,y2=p[q+1]-y0,z2=p[q+2]-z0,X=y1*z2-z1*y2,Y=z1*x2-x1*z2,Z=x1*y2-y1*x2;let j;if(X*X+Y*Y+Z*Z>.0016){j=w;w+=3;}else{e-=3;j=e;}I[j]=A+v;I[j+1]=B+v;I[j+2]=C+v;}v+=c;yield;}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));for(const [k,A,s,b] of X)g.setAttribute(k,new THREE.BufferAttribute(A,s,b));g.setIndex(new THREE.BufferAttribute(I,1));g.userData.koB=w;yield;g.computeBoundingSphere();return g;}
// 遠くの形は、大きな面（0.02 平方 m から上。並びの前のほうに集めてある）だけを描く。がれきの面の半分は、それより小さい
function koFar(E){const c=VR.on?P.pos:camera.position,k=VR.on?1:Math.tan(camera.fov*.00873)/.577;for(const m of E){const g=m.geometry,q=g.boundingSphere.center;g.setDrawRange(0,Math.hypot(q.x-c.x,q.y-c.y,q.z-c.z)*k>KO_FD?g.userData.koB:Infinity);}}
// 止まった形の下になる木・街灯・車は、つぶれる（がれきから、立ったまま突き出さない）
function koTrim(K,quiet){const q=K.rm;if(!q||K.trim)return;K.trim=1;const y=(x,z,t)=>{const i=Math.floor((x-q.ox)/q.s),j=Math.floor((z-q.oz)/q.s),k=j*q.nx+i;return i<0||j<0||i>=q.nx||j>=q.nz?0:(q.lo&&q.lo[k]*q.u>t?q.g0[k]:q.h[k])*q.u;},m=(x,z,t)=>Math.max(y(x,z,t),y(x+.4,z,t),y(x-.4,z,t),y(x,z+.4,t),y(x,z-.4,t)); // t：物の高さ。それより上にある鉄骨の下では、つぶれない
  bkNear(K.x,K.z,K.r+4,it=>{if(m(it.x,it.z,it.d.he[1]*1.9*it.s)>.7)quiet?breakBk(it,null):breakBk(it,rand(-1.5,1.5),rand(0,1),rand(-1.5,1.5));});for(const p of props)if(p.kind==='car'&&!p.sq&&p.body){const o=p.body.position;if(o.y<3&&Math.abs(o.x-K.x)<K.r+4&&Math.abs(o.z-K.z)<K.r+4&&m(o.x,o.z,1.5)>1.3){p.sq=1;p.hy0=p.he.y;}}}
// ---- 壊れた物に付いていた物を、宙や がれきの中に残さない
// 建物（dropStairs から。崩れる瞬間、相方からの合図、途中参加と「続きから」のどれでも通る）：道の細い所では、街灯や電柱の根もとが、建物の壁の中にある。壁が無くなると、柱だけが がれきの中に立って残っていたので、いっしょに倒す（道の側へ）。壁の中にあって見えなかった低い物（自転車など）は、出てこないように、動きなしで消す
function bdLeft(b){const q=b.state===2,x0=b.minX,x1=b.maxX,z0=b.minZ,z1=b.maxZ,y0=b.y0||0,ho=ruKind(b)==='house';bdMark(x0,x1,y0,(b.top||b.h)+(ho?2.5:.3),z0,z1,ho?1.65:.16);glShopOff(b);if(y0>1)return;
  bkNear((x0+x1)/2,(z0+z1)/2,Math.hypot(x1-x0,z1-z0)/2,it=>{const a=it.x-x0,c=x1-it.x,d=it.z-z0,e=z1-it.z,m=Math.min(a,c,d,e),h=it.d.he[1]*2*it.s;if(m<0)return;if(q||h<2.6&&m>.35){breakBk(it,null);return;}
    const on=(x,z)=>bNear(x,z,.1).some(o=>o!==b&&o.state===0&&x>o.minX&&x<o.maxX&&z>o.minZ&&z<o.maxZ),[,ux,uz]=[[a,-1,0],[c,1,0],[d,0,-1],[e,0,1]].map(q=>[q[0]+(h<2.6?0:[1,3].filter(l=>on(it.x+q[1]*(q[0]+l),it.z+q[2]*(q[0]+l))).length*30),q[1],q[2]]).sort((p,q)=>p[0]-q[0])[0]; // いちばん近い壁の外へ。となりの建物が立っている側へは倒さない（すきまで止まる）
    const v=h<2.6?rand(.5,1.2):h*rand(.26,.36),s=v*rand(-.2,.2),vx=ux?ux*v:s,vz=uz?uz*v:s;breakBk(it,vx,rand(0,.2),vz);
    const p=props[props.length-1];if(h>=2.6&&p&&p.src===it.d.name&&p.body)p.body.angularVelocity.set(vz*2/h,rand(-.3,.3),-vx*2/h);});} // 高い物は、根もとを支えにして、道の側へまっすぐ倒す（breakBk のままだと、向きがばらばらで、立ったまま止まることがある）
// 壁に付いた弾の跡、窓のひび、しみを、箱の中の分だけ消す（地面の物は残す）。e：壁から外へ何 m まで（家は、のきと玄関の屋根の分）
function bdMark(x0,x1,y0,y1,z0,z1,e=.16){const f=(A,k)=>A[k]>x0-e&&A[k]<x1+e&&A[k+2]>z0-e&&A[k+2]<z1+e&&A[k+1]>y0+.12&&A[k+1]<y1,im=(m,n,t)=>{const A=m.instanceMatrix.array;let u=false;for(let i=0;i<n;i++)if(f(A,i*16+12)){A.fill(0,i*16,i*16+16);if(t)t[i]=0;u=true;}if(u)m.instanceMatrix.needsUpdate=true;};
  im(DECH.m,DECH.used,DECH.t);if(VH.c){im(VH.c,VH.cn|0);const p=VH.g.geometry.attributes.ip,A=p.array;let u=false;for(let i=0,n=VH.gn|0;i<n;i++)if(f(A,i*4)){A[i*4+1]=-300;u=true;}if(u)p.needsUpdate=true;}
  if(SB.sm)for(let i=0;i<STN;i++)if(SB.se[i]>SB.T&&f(SB.sa,i*20)){SB.se[i]=0;SB.sa[i*20+16]=.001;SB.sup=1;}}
// ---- 音、ほこり、揺れ
function koStartFx(K){const S=K.S,c=S.ct;if(K.crush&&!NET.guest){K.cl=buildings.filter(b=>b.obj&&b.state===0&&Math.abs((b.minX+b.maxX)/2-K.x)<K.r&&Math.abs((b.minZ+b.maxZ)/2-K.z)<K.r);for(const b of K.cl)b.maxY=b.top||b.h;}K.lt=K.D.lt||.9;K.nd=0;const b=K.b||{minX:K.x-6,maxX:K.x+6,minZ:K.z-6,maxZ:K.z+6,w:12,d:12,h:8,ty:'rc'};if(!K.sm)sfx.rumble(K.x,K.z,Object.assign({},b,{h:K.y1||10,ty:'rc',kd:K.kd||'rc',insts:null,gt:K.lt+.15}));
  const e=K.sm?.5:1;if(xfOn())for(const [x,y,z] of K.D.puff||[])for(let i=0,n=xfN(2);i<n;i++){const a=rand(0,6.28),v=rand(.5,2.5),q=rand(.30,.38);xfAdd({k:1,f0:.04,delay:rand(0,.1),x:x+rand(-1,1)*e,y:y+rand(-.6,.6)*e,z:z+rand(-1,1)*e,vx:Math.cos(a)*v*e,vy:-rand(.5,2.5)*e,vz:Math.sin(a)*v*e,drag:1.1,s0:1.6*e,s1:(VR.on?5:4.2)*e,life:rand(1.4,2.2),al:.5,roll:rand(-3,3),spin:rand(-.2,.2),r:q,g:q*.93,b:q*.82,gy:-1e4});}
  for(const d of K.D.deb||[])addDebris(...d);}
// 倒れてくる物の下のコンテナは、つぶれる（部屋を作った側だけが決める）
function koCrush(K){const S=K.S;for(let c=0;c<S.n;c++){const C=S.C[c];if(C.fix||C.d===0||S.ct[c]>=0&&K.t>S.ct[c]+.5)continue;const T=koPose(S,c,K.t),b=C.b,h=[(b[1]-b[0])/2,(b[3]-b[2])/2,(b[5]-b[4])/2],e=[0,1,2].map(i=>Math.abs(T[3+i])*h[0]+Math.abs(T[6+i])*h[1]+Math.abs(T[9+i])*h[2]),k=C.cr||1;
    for(let i=K.cl.length-1;i>=0;i--){const q=K.cl[i];if(q.state!==0){K.cl.splice(i,1);continue;}if(T[1]-e[1]<q.maxY&&q.minX<T[0]+e[0]*k&&q.maxX>T[0]-e[0]*k&&q.minZ<T[2]+e[2]*k&&q.maxZ>T[2]-e[2]*k){K.cl.splice(i,1);damageBuilding(q,1e9,{x:T[0],y:T[1],z:T[2]});}}}}
// かたまりが地面に着いた所から、ほこりが横へ吹き出す
function koFx(K,dt){const S=K.S,n=S.n;for(let c=0;c<n;c++){const t=S.ct[c];if(t<0||t>K.t||S.C[c].d===0||(K.hitc||(K.hitc=[]))[c])continue;K.hitc[c]=1;const T=koPose(S,c,t),b=S.C[c].b,A=Math.sqrt((b[1]-b[0])*(b[5]-b[4])),q=clamp(A/9,.45,1.1),x=T[0],z=T[2];if(K.nd++===0)K.lt=Math.min(K.lt,t);if(S.C[c].hit)S.C[c].hit(x,z,K);
    G.shake=Math.max(G.shake,.34*q*clamp(1-Math.hypot(P.pos.x-x,P.pos.z-z)/70,0,1));bkNear(x,z,A*.55,(it,dx,dz)=>{if(Math.abs(it.x-x)<(b[1]-b[0])*.5+.3&&Math.abs(it.z-z)<(b[5]-b[4])*.5+.3)breakBk(it,rand(-1.5,1.5),rand(0,1),rand(-1.5,1.5));});for(const p of props)if(p.kind==='car'&&!p.sq&&p.body){const o=p.body.position;if(Math.abs(o.x-x)<(b[1]-b[0])*.5&&Math.abs(o.z-z)<(b[5]-b[4])*.5&&o.y<3){p.sq=1;p.hy0=p.he.y;}}
    if(xfOn()){const w=(b[1]-b[0])*.5,d=(b[5]-b[4])*.5,V=VR.on,S0=(V?6.4:5.8)*q*(K.sm?.45:1),o=rand(0,6.28);for(let i=0,m=xfN(4*q);i<m;i++){const a=o+i/m*6.28+rand(-.3,.3),v=rand(4,8.5)*(K.sm?.5:1),l=rand(.29,.37);xfAdd({k:1,f0:.02,delay:rand(0,.12),x:x+Math.cos(a)*w,y:S0*.24,z:z+Math.sin(a)*d,vx:Math.cos(a)*v,vy:rand(.5,1.9),vz:Math.sin(a)*v,drag:.95,s0:S0*.75,s1:S0*rand(1.7,2.3),life:V?rand(3.6,5):rand(2.6,3.8),al:V?.8:.72,roll:rand(-3,3),spin:rand(-.1,.1),r:l,g:l*.93,b:l*.82,gy:0});}}}}
// ---- 街を作り終えたところで、壊れる単位を並べる（buildings に足す箱は、いちばん後ろ。前からの番号は変えない）
function koReg(type){koHwReg();koLdReg();KO().L.forEach((K,i)=>K.i=i);KO().I=KO().L.filter(K=>K.inb);}
// セーブ：壊れた物は [番号, x, z, 向き…]、傷だけの物は [番号, x, z, 残り]
function koSave(){const o=[];for(const K of KO().L){const a=[K.i,Math.round(K.x*10),Math.round(K.z*10)];if(K.st)o.push([...a,...K.par]);else if(K.hp<K.hp0-.5)o.push([...a,Math.round(K.hp)]);}return o;}
function koLoad(L){const A=KO().L;for(const q of L||[]){const f=K=>K&&Math.abs(K.x*10-q[1])<6&&Math.abs(K.z*10-q[2])<6,K=f(A[q[0]])?A[q[0]]:A.find(f);if(!K||K.st)continue;if(q.length>4)koBreak(K,q.slice(3,7),1);else K.hp=Math.min(K.hp,Math.max(1,q[3]));}}

// ---- 1 つの形にまとめて描いている物（神社）の、一部分だけを消す。h：{g 形, m 置き方, mat 材質, s 並べた物（TwSet か InstancedMesh）, i その番号, out 消した範囲, mesh 残りの形}
function koCarve(h,v0,v1){h.out.push([v0,v1]);const I=h.g.index.array,J=[];for(let t=0;t<I.length;t+=3){const a=I[t];if(!h.out.some(q=>a>=q[0]&&a<q[1]))J.push(a,I[t+1],I[t+2]);}
  if(!h.mesh){const g=new THREE.BufferGeometry(),A=h.g.attributes;for(const k in A)if(k!=='aux')g.setAttribute(k,A[k]);g.boundingSphere=h.g.boundingSphere;const m=h.mesh=shade(new THREE.Mesh(g,h.mat),true,true);m.applyMatrix4(h.m);_m.makeScale(0,0,0);h.s.setMatrixAt(h.i,_m);h.s.instanceMatrix.needsUpdate=true;worldGroup.add(m);}
  h.mesh.geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(J),1));h.mesh.visible=J.length>0;}
// 形 g のうち、頂点 v0〜v1 だけの形（頂点は元の物を使い回す）
function koPart(g,v0,v1){const P=g.userData.pg||(g.userData.pg=new Map()),k=v0+'-'+v1;let o=P.get(k);if(!o){const I=g.index.array,J=[];for(let t=0;t<I.length;t+=3)if(I[t]>=v0&&I[t]<v1)J.push(I[t],I[t+1],I[t+2]);o=new THREE.BufferGeometry();for(const n in g.attributes)if(n!=='aux')o.setAttribute(n,g.attributes[n]);o.setIndex(new THREE.BufferAttribute(new Uint16Array(J),1));o.userData.keep=true;P.set(k,o);}return o;}
// 物のまん中を 0 とした座標で作った計画 D を、街の座標へ移す。q：上から見て 90 度ずつ回す（0 そのまま。計画の +x は、0 で +X、1 で -Z、2 で -X、3 で +Z を向く）
function koAt(D,cx,cz,q){const c=[1,0,-1,0][q],n=[0,1,0,-1][q],W=(x,z)=>[cx+c*x+n*z,cz-n*x+c*z],V=v=>[c*v[0]+n*v[2],v[1],c*v[2]-n*v[0]],mp=i=>{const a=i&1,b=i>>2&1;return (c?c>0?a:1-a:n>0?b:1-b)|(i&2)|(c?c>0?b:1-b:n>0?1-a:a)<<2;},rc=(x0,x1,z0,z1)=>{const a=W(x0,z0),b=W(x1,z1);return [Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1])];},bx=b=>{const e=rc(b[0],b[1],b[4],b[5]);return [e[0],e[1],b[2],b[3],e[2],e[3]];},pt=p=>{const a=W(p[0],p[2]);return [a[0],p[1],a[1]];};D.at=[cx,cz,c,n];
  for(const e of D.C){e.b=bx(e.b);if(e.p){const o=[];e.p.forEach((p,i)=>o[mp(i)]=pt(p));e.p=o;}if(typeof e.g==='number')e.g=[1,1,1,1,1,1,1,1].map((_,i)=>i&2?Math.max(-.3,e.g-.3):e.g);else if(e.g.length===4)e.g=[0,1,2,3,4,5,6,7].map(i=>i&2?-.3:e.g[(i&1)|(i&4)>>1]);{const g=[];e.g.forEach((v,i)=>g[mp(i)]=v);e.g=g;}if(e.v)e.v=V(e.v);if(e.tp)e.tp=[c*e.tp[0]+n*e.tp[1],c*e.tp[1]-n*e.tp[0]];if(e.sq){const k=e.sq.k;e.sq.o=pt(e.sq.o);if(q&1)e.sq.k=[k[2],k[1],k[0]];}}
  for(const j of D.J){j[1]=mp(j[1]);j[3]=mp(j[3]);if(j[5]){const a=V(j[5]);a[3]=j[5][3];j[5]=a;}}for(const h of D.H)h[1]=mp(h[1]);const seen=new Set(),pl=N=>{if(seen.has(N))return;seen.add(N);N.n=V(N.n);N.t=V(N.t);N.d+=N.n[0]*cx+N.n[2]*cz;},go=N=>{if(typeof N==='number')return;pl(N);go(N.A);go(N.B);};go(D.T);
  const sl=([b,k,p])=>[b.h?{h:b.h.map(([m,d])=>{const e=V(m);return [e,d+e[0]*cx+e[2]*cz];}),c:pt(b.c)}:bx(b),k,p];D.sol=D.sol.map(sl);for(const e of D.ends||[]){pl(e[0]);e[1]=V(e[1]);}for(const k in D.TT||{})go(D.TT[k]);if(D.more)D.more=D.more.map(([t,q])=>[t,q.map(sl)]);
  for(const e of D.crumb||[]){const a=W(e[1],e[3]);e[1]=a[0];e[3]=a[1];}for(const p of D.puff||[]){const a=W(p[0],p[2]);p[0]=a[0];p[2]=a[1];}for(const d of D.deb||[]){const a=W(d[0],d[2]),v=V([d[6],d[7],d[8]]);d[0]=a[0];d[2]=a[1];d[6]=v[0];d[8]=v[2];if(q&1){const t=d[3];d[3]=d[5];d[5]=t;}}for(const k of ['md','map','fb']){const m=D[k];if(m)D[k]=rc(m[0],m[1],m[2],m[3]).concat(m.slice(4));}return D;}
// 計画の座標のままで、かたまり c に形を足す道具（壁の裏の板、折れた はり、天井など）
function koKits(KT,sd,at){const [cx,cz,cs,sn]=at||[0,0,1,0],W=p=>[cx+cs*p[0]+sn*p[2],p[1],cz-sn*p[0]+cs*p[2]];return c=>{const k=KT[c]||(KT[c]=ruKit(sd+c*131));return {k,face:(p,l,q,f,fl)=>k.face(p.map(W),l,q,f,fl),rod:(L,w,q,l)=>k.rod(L.map(W),w,q,l),box:(x0,x1,y0,y1,z0,z1,l,q,f,fl)=>{const a=W([x0,0,z0]),b=W([x1,0,z1]);k.box(Math.min(a[0],b[0]),y0,Math.min(a[2],b[2]),Math.max(a[0],b[0]),y1,Math.max(a[2],b[2]),l,q,f,fl);},
  // 折れた角材：o から d の向きへ L 伸びる、太さ w の木。先はとがる
  stk:(o,d,L,w,q)=>{const l=Math.sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]),e=d.map(v=>v/l),u=Math.abs(e[1])>.8?[1,0,0]:[0,1,0],a=[e[1]*u[2]-e[2]*u[1],e[2]*u[0]-e[0]*u[2],e[0]*u[1]-e[1]*u[0]],m=Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])||1,x=a.map(v=>v/m),y=[x[1]*e[2]-x[2]*e[1],x[2]*e[0]-x[0]*e[2],x[0]*e[1]-x[1]*e[0]],P=(t,i,j)=>W([0,1,2].map(h=>o[h]+e[h]*t+x[h]*i*w+y[h]*j*w)),C=[[-1,-1],[1,-1],[1,1],[-1,1]],A=C.map(([i,j])=>P(0,i,j)),B=C.map(([i,j],n)=>P(L*(.78+.22*((n*7+3)%4)/3),i*.9,j*.9));for(let i=0;i<4;i++){const j=(i+1)%4;k.face([A[i],A[j],B[j],B[i]],4,q||[1,.95,.9],0);}k.face(B.slice(),4,[1.45,1.3,1.05],0);k.face(B.slice().reverse(),4,[1.45,1.3,1.05],0);}};};}
