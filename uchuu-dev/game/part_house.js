// ================= 住宅地の家 =================
// 9 種類（大きさ 3 つ × 形と色 3 つ）。壁・屋根・小物の絵は 1 枚（fp/x/hs.webp、作り方は asset/town/house.py）、色は頂点に持たせる。
// 窓は建物と同じガラスなので、1 種類を 2 回の描画（家、ガラス）で並べられる。敵と車両の当たり判定の箱は前の家と同じ（HV）で、形はその中に収める。人と弾は、見えている形に当たる（part_atari.js の atHs）
NXF.hs=['hs','#e4e3e0'];
const HSW=6.4,HSS={S:[1.5,318.5,2.9],P:[321.5,478.5,2.9],K:[481.5,734.5,2.24],L:[737.5,862.5,1.6],T:[865.5,958.5,1],E:[961.5,1022.5,1]};   // 帯：上の行、下の行、高さ（m）
// 色：画面の明るさの曲線で、濃い色はもっと濃く、暗い色はもっと黒くなるので、先に少しうすく、少し明るくしておく
const hsC=(h,k)=>{const c=new THREE.Color(h).convertSRGBToLinear(),l=c.r*.3+c.g*.55+c.b*.15;k=(k||1)*1.24;const f=v=>(.018+.982*(l+(v-l)*.62))*k;return [f(c.r),f(c.g),f(c.b)];},hsX=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
let HSM=null;
function hsMat(){if(HSM)return HSM;const t=nxTex('hs').value;t.encoding=THREE.sRGBEncoding;t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=MOB?4:8;return HSM=new THREE.MeshStandardMaterial({map:t,vertexColors:true,roughness:.78,metalness:0,envMapIntensity:.6});}
// 多角形を、2 番目の値（高さ）が v0〜v1 の帯で切り取る
const hsCut=(P,v0,v1)=>{const f=(Q,s,c)=>{const R=[];for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],p=s*(a[1]-c),q=s*(b[1]-c);if(p>=-1e-6)R.push(a);if((p>1e-6&&q<-1e-6)||(p<-1e-6&&q>1e-6)){const t=p/(p-q);R.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}return R;};return f(f(P,1,v0),-1,v1);};
function hsNew(seed){
  const R=mulberry32(seed),A=[0,1].map(()=>({p:[],n:[],u:[],c:[],a:[],i:[]})),Z=[0,0,0,0],H={R,fr:hsC('#2a2b2e'),fnd:hsC('#a5a39d'),st:'S',col:[1,1,1]};
  const fan=(s,V,n,U,C,ax)=>{const S=A[s],o=S.p.length/3;V.forEach((v,k)=>{const m=n[0].length?n[k]:n;if(H.q){S.p.push(v[2],v[1],-v[0]);S.n.push(m[2],m[1],-m[0]);}else{S.p.push(v[0],v[1],v[2]);S.n.push(m[0],m[1],m[2]);}S.u.push(U[k][0],U[k][1]);const c=C[k]||C;S.c.push(c[0],c[1],c[2]);S.a.push(...(ax||Z));});for(let k=1;k+1<V.length;k++)S.i.push(o,o+k,o+k+1);};
  H.fan=fan;
  // H.q=1 の間は、まん中のまわりに 90 度回して置く（正面を向いた切妻に使う）
  // 平らな面：mp(u,v) で 3 次元へ。絵の帯の高さごとに切って貼る。b は帯の始まり、cut はほかに切る高さ、sh(v) は明るさ
  H.face=(mp,n,P,st,col,o)=>{o=o||{};const T=HSS[st],h=T[2],b=o.b||0,sh=o.sh,vs=P.map(q=>q[1]),lo=Math.min(...vs),hi=Math.max(...vs),L=[lo,hi];for(let k=Math.ceil((lo-b)/h-1e-4);b+k*h<hi-1e-3;k++)if(b+k*h>lo+1e-3)L.push(b+k*h);for(const c of o.cut||[])if(c>lo+.02&&c<hi-.02)L.push(c);L.sort((x,y)=>x-y);
    for(let i=0;i+1<L.length;i++){if(L[i+1]-L[i]<1e-4)continue;const Q=hsCut(P,L[i],L[i+1]);if(Q.length<3)continue;const k=Math.floor(((L[i]+L[i+1])/2-b)/h);fan(0,Q.map(q=>mp(q[0],q[1])),n,Q.map(q=>[(q[0]+(o.u||0))/HSW,(T[1]-((q[1]-b)/h-k)*(T[1]-T[0]))/1024]),sh?Q.map(q=>hsX(col,sh(q[1]))):Q.map(()=>col));}};
  // 無地の四角（a,b,c,d は外から見て左回り）
  H.quad=(a,b,c,d,n,col,sh)=>{const U=[a,b,c,d].map(q=>[(q[0]+q[2]*.7)/HSW,(400+((q[1]*23)%40+40)%40)/1024]);fan(0,[a,b,c,d],n,U,sh?[hsX(col,sh[0]),hsX(col,sh[1]),hsX(col,sh[2]),hsX(col,sh[3])]:[col,col,col,col]);};
  // 箱。m は面の組（+x 1, -x 2, +y 4, -y 8, +z 16, -z 32）
  H.box=(x0,y0,z0,x1,y1,z1,col,m)=>{m=m==null?55:m;const q=H.quad,d=hsX(col,.62);
    if(m&1)q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],col);if(m&2)q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],col);
    if(m&4)q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],col);if(m&8)q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],d);
    if(m&16)q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],col);if(m&32)q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],col);};
  // 2 点を結ぶ角材（棟、隅棟、とい）。tp は上の幅の割合（1 より小さいと、板金の棟のように横の面が寝る）
  H.bar=(a,b,w,h,col,cap,tp)=>{tp=tp||1;const d=new V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),s=new V3(0,1,0).cross(d).normalize(),u=new V3().crossVectors(d,s),P=(p,i,j)=>{if(j)i*=tp;return [p[0]+s.x*w*.5*i+u.x*h*j,p[1]+s.y*w*.5*i+u.y*h*j,p[2]+s.z*w*.5*i+u.z*h*j];},n=v=>[v.x,v.y,v.z],m=v=>[-v.x,-v.y,-v.z],q=(e,f,g,h,k)=>H.quad(h,g,f,e,k,col),z=(1-tp)*w*.5,sn=i=>n(s.clone().multiplyScalar(i*h).addScaledVector(u,z).normalize());
    q(P(a,1,0),P(b,1,0),P(b,1,1),P(a,1,1),sn(1));q(P(b,-1,0),P(a,-1,0),P(a,-1,1),P(b,-1,1),sn(-1));q(P(a,1,1),P(b,1,1),P(b,-1,1),P(a,-1,1),n(u));if(cap){q(P(a,-1,0),P(a,1,0),P(a,1,1),P(a,-1,1),m(d));q(P(b,1,0),P(b,-1,0),P(b,-1,1),P(b,1,1),n(d));}};
  // 壁の面：左下の点 o、横の向き t、外向き n、長さ L
  const side=(k,x0,x1,z0,z1)=>k==='F'?{o:[x0,z1],t:[1,0],n:[0,0,1],L:x1-x0}:k==='B'?{o:[x1,z0],t:[-1,0],n:[0,0,-1],L:x1-x0}:k==='R'?{o:[x1,z1],t:[0,-1],n:[1,0,0],L:z1-z0}:{o:[x0,z0],t:[0,1],n:[-1,0,0],L:z1-z0};
  const pt=(f,a,y,o)=>[f.o[0]+f.t[0]*a+f.n[0]*o,y,f.o[1]+f.t[1]*a+f.n[2]*o],fq=(f,a0,a1,y0,y1,o,col,sh)=>H.quad(pt(f,a0,y0,o),pt(f,a1,y0,o),pt(f,a1,y1,o),pt(f,a0,y1,o),f.n,col,sh);
  const fb=(f,a0,a1,y0,y1,o0,o1,col,m)=>{const p=pt(f,a0,0,o0),q=pt(f,a1,0,o1);H.box(Math.min(p[0],q[0]),y0,Math.min(p[2],q[2]),Math.max(p[0],q[0]),y1,Math.max(p[2],q[2]),col,m);};
  H.side=side;H.pt=pt;H.fb=fb;H.fq=fq;
  const glass=(f,a0,a1,y0,y1,o,ax)=>fan(1,[pt(f,a0,y0,o),pt(f,a1,y0,o),pt(f,a1,y1,o),pt(f,a0,y1,o)],f.n,[[0,0],[1,0],[1,1],[0,1]],[[1,1,1],[1,1,1],[1,1,1],[1,1,1]],ax||[R(),R(),0,0]);
  // 窓：ガラス、窓枠、下の水切り。s シャッターの箱、g 格子、x 玄関のドア、c 枠の色、v 出窓
  const win=(f,w)=>{const a0=w.a-w.w/2,a1=w.a+w.w/2,y0=w.y,y1=w.y+w.h,c=w.c||H.fr,e=.035,r=.06,k=.028; // k：枠を内側へ重ねる幅。無いと、斜めから見たときに枠とガラスのあいだから壁が点線に見える
    fq(f,a0-r,a0+k,y0-(w.x?0:r),y1+r,e,c);fq(f,a1-k,a1+r,y0-(w.x?0:r),y1+r,e,c);fq(f,a0+k,a1-k,y1-k,y1+r,e,c);if(!w.x)fq(f,a0+k,a1-k,y0-r,y0+k,e,c);
    if(w.x){const g=w.g?.3:0,d=w.x,b=a1-g;H.face((u,v)=>pt(f,u,v,.0),f.n,[[a0,y0],[b,y0],[b,y1],[a0,y1]],'P',d,{sh:v=>.80+.2*(v-y0)/w.h});for(const y of [.55,1.05,1.55])fq(f,a0+.06,b-.06,y0+y,y0+y+.02,.006,hsX(d,.55));glass(f,a0+.14,a0+.24,y0+.35,y1-.25,.012,[R(),R(),0,.92]);if(g){fq(f,b,b+.05,y0,y1,.02,c);glass(f,b+.05,a1,y0+.1,y1,.004,[R(),R(),0,.92]);fq(f,b+.05,a1,y0,y0+.1,.004,c);}fb(f,b-.16,b-.12,y0+.85,y0+1.25,.02,.07,hsC('#b9bcc0'),55);return;}
    glass(f,a0,a1,y0,y1,0);
    if(y0>.6&&w.w>.9)fb(f,a0-.09,a1+.09,y0-.12,y0-.06,0,.09,hsX(c,1.1),4|(f.n[2]>.5?16:f.n[2]<-.5?32:f.n[0]>.5?1:2));
    if(w.s)fb(f,a0-.1,a1+.1,y1+.06,y1+.32,0,.15,w.s,63);
    if(w.g){const n=Math.round(w.w/.13),q=hsC(w.gc||'#4a3527');for(let i=0;i<=n;i++){const a=a0+w.w*i/n;fq(f,a-.022,a+.022,y0,y1,.09,q);}for(const y of [y0+.02,(y0+y1)/2,y1-.05])fq(f,a0-.05,a1+.05,y,y+.05,.095,q);}};
  // 四角い部屋：4 面の壁と窓。st 絵、col 色、ao [下の暗さ, 上の暗さ]、b 絵の始まる高さ、no 作らない面
  H.vol=o=>{const {x0,x1,z0,z1,y0,y1}=o,ao=o.ao||[.86,.66],sh=v=>v<y0+.5?ao[0]+(1-ao[0])*Math.max(0,(v-y0)/.5):v>y1-.7?1-(1-ao[1])*Math.min(1,(v-y1+.7)/.7):1;
    for(const k of 'FBRL'){if(o.no&&o.no.includes(k))continue;const f=side(k,x0,x1,z0,z1),W=(o[k]||[]).slice().sort((a,b)=>a.a-b.a),st=(o.sts&&o.sts[k])||o.st||H.st,col=(o.cols&&o.cols[k])||o.col||H.col,mp=(u,v)=>pt(f,u,v,0),opt={b:o.b==null?y0:o.b,cut:[y0+.5,y1-.7],sh,u:k==='F'?0:k==='B'?2.1:k==='R'?3.3:4.7};
      const rc=(a,b,c,d)=>{if(b-a>.005&&d-c>.005)H.face(mp,f.n,[[a,c],[b,c],[b,d],[a,d]],st,col,opt);};// 窓の左右の端で縦に切り、その列にある窓のすき間だけに壁を張る（上下の窓が横にずれて重なっていても、窓の上に壁が重ならない）
      const X=[0,f.L,...W.flatMap(w=>[w.a-w.w/2,w.a+w.w/2])].sort((a,b)=>a-b);for(let i=0;i+1<X.length;i++){const a=X[i],b=X[i+1];if(b-a<.005)continue;let y=y0;for(const w of W.filter(w=>w.a-w.w/2<b-.004&&w.a+w.w/2>a+.004).sort((p,q)=>p.y-q.y)){rc(a,b,y,w.y);y=Math.max(y,w.y+w.h);}rc(a,b,y,y1);}for(const w of W)win(f,w);}};
  // 屋根の面：3 次元の点（外から見て左回り）。th 厚み、fe 小口を見せる辺、col/sf/fc 屋根・軒裏・小口の色、b 絵の始まりの高さのずれ、gt といを付ける辺
  H.roof=(V,st,col,o)=>{o=o||{};const p0=new V3(...V[0]),a=new V3(...V[1]).sub(p0),b=new V3(...V[2]).sub(p0),n=new V3().crossVectors(a,b).normalize();const s=new V3(0,1,0).addScaledVector(n,-n.y).normalize(),e=new V3().crossVectors(s,n),N=[n.x,n.y,n.z];
    const uv=V.map(v=>{const d=new V3(...v).sub(p0);return [d.dot(e),d.dot(s)];}),m=o.m!=null?o.m:Math.min(...uv.map(q=>q[1])),lf=o.lift||0,q0=[p0.x+n.x*lf,p0.y+n.y*lf,p0.z+n.z*lf];
    H.face((u,v)=>[q0[0]+e.x*u+s.x*(v+m),q0[1]+e.y*u+s.y*(v+m),q0[2]+e.z*u+s.z*(v+m)],N,uv.map(q=>[q[0],q[1]-m]),st,col,{b:o.b||0,u:o.u==null?R()*6:o.u,sh:o.sh});
    if(o.th){const D=V.map(v=>[v[0],v[1]-o.th,v[2]]),c=o.sf||hsC('#cfcbc2',.62);fan(0,D.slice().reverse(),[-N[0],-N[1],-N[2]],D.map(q=>[(q[0]+q[2])/HSW,.4]),D.map(()=>c));
      for(const i of o.fe||[]){const j=(i+1)%V.length,A_=V[i],B_=V[j],l=Math.hypot(B_[0]-A_[0],B_[2]-A_[2])||1,nn=[-(B_[2]-A_[2])/l,0,(B_[0]-A_[0])/l];H.quad(D[i],D[j],B_,A_,nn,o.fc||hsC('#3a3b3e'));}
      for(const i of o.gt||[]){const j=(i+1)%V.length,A_=V[i],B_=V[j],l=Math.hypot(B_[0]-A_[0],B_[2]-A_[2])||1,nx=-(B_[2]-A_[2])/l*.06,nz=(B_[0]-A_[0])/l*.06;H.bar([A_[0]+nx,A_[1]-.13,A_[2]+nz],[B_[0]+nx,B_[1]-.13,B_[2]+nz],.12,.12,o.gc||hsC('#4a4640'));}}};
  // 切妻（棟は横向き）。x0..z1 は壁、y は壁の上、k 勾配、ov 軒の出、ox 妻の出
  H.gable=(x0,x1,z0,z1,y,k,o)=>{const ov=o.ov||.6,ox=o.ox||.45,zm=(z0+z1)/2,hd=(z1-z0)/2,yr=y+.04+hd*k,ye=y+.04-ov*k,xa=x0-ox,xb=x1+ox,q=Object.assign({th:.16,fe:[0,1,3],gt:[0]},o);
    H.roof([[xa,ye,z1+ov],[xb,ye,z1+ov],[xb,yr,zm],[xa,yr,zm]],o.st,o.col,q);H.roof([[xb,ye,z0-ov],[xa,ye,z0-ov],[xa,yr,zm],[xb,yr,zm]],o.st,o.col,q);H.bar([xa-.02,yr-.05,zm],[xb+.02,yr-.05,zm],o.rw||(o.st==='L'?.36:.3),o.rh||(o.st==='L'?.12:.14),o.rc||hsX(o.col,o.st==='L'?.92:.8),true,o.st==='L'?.14:1);
    for(const K of 'RL'){const f=side(K,x0,x1,z0,z1),h=hd*k;H.face((u,v)=>pt(f,u,v,0),f.n,[[0,y],[f.L,y],[f.L/2,y+h]],o.gs||H.st,o.gcol||H.col,{b:o.gb==null?y:o.gb,sh:v=>.70});}return yr;};
  // 寄棟。hf>0 なら途中から上を切妻にした入母屋
  H.hip=(x0,x1,z0,z1,y,k,o)=>{const ov=o.ov||.6,zm=(z0+z1)/2,hd=(z1-z0)/2+ov,ye=y+.04-ov*k,yr=ye+hd*k,xa=x0-ov,xb=x1+ov,za=z0-ov,zb=z1+ov,q=Object.assign({th:.16,fe:[0],gt:[0]},o),t=o.hf||1,ym=ye+hd*k*t,xi=xa+hd*t,xj=xb-hd*t,zi=zb-hd*t,zj=za+hd*t,rc=o.rc||hsX(o.col,.8),bw=o.rw||.26;
    if(t>=1){H.roof([[xa,ye,zb],[xb,ye,zb],[xj,yr,zm],[xi,yr,zm]],o.st,o.col,q);H.roof([[xb,ye,za],[xa,ye,za],[xi,yr,zm],[xj,yr,zm]],o.st,o.col,q);H.roof([[xb,ye,zb],[xb,ye,za],[xj,yr,zm]],o.st,o.col,q);H.roof([[xa,ye,za],[xa,ye,zb],[xi,yr,zm]],o.st,o.col,q);}
    else{const u=R()*6,g=.32;H.roof([[xa,ye,zb],[xb,ye,zb],[xj,ym,zi],[xi,ym,zi]],o.st,o.col,Object.assign({},q,{u}));H.roof([[xb,ye,za],[xa,ye,za],[xi,ym,zj],[xj,ym,zj]],o.st,o.col,Object.assign({},q,{u}));H.roof([[xb,ye,zb],[xb,ye,za],[xj,ym,zj],[xj,ym,zi]],o.st,o.col,q);H.roof([[xa,ye,za],[xa,ye,zb],[xi,ym,zi],[xi,ym,zj]],o.st,o.col,q);
      const l=Math.hypot(hd*t,hd*t*k)%HSS[o.st][2],w={th:.14,fe:[1,3],b:-l};H.roof([[xi-g,ym,zi],[xj+g,ym,zi],[xj+g,yr,zm],[xi-g,yr,zm]],o.st,o.col,Object.assign({},o,w));H.roof([[xj+g,ym,zj],[xi-g,ym,zj],[xi-g,yr,zm],[xj+g,yr,zm]],o.st,o.col,Object.assign({},o,w));
      for(const [x,s] of [[xj,1],[xi,-1]]){const A_=[x,ym-.02,s>0?zi:zj],B_=[x,ym-.02,s>0?zj:zi],C_=[x,yr-.06,zm],c=o.gcol||H.col;fan(0,[A_,B_,C_],[s,0,0],[A_,B_,C_].map(p=>[p[2]/HSW,.39]),[hsX(c,.62),hsX(c,.62),hsX(c,.5)]);}}
    const rx0=t<1?xi-.34:xi,rx1=t<1?xj+.34:xj;H.bar([rx0,yr-.05,zm],[rx1,yr-.05,zm],bw,o.rh||.22,rc,true);for(const [a,b,c,d] of [[xa,zb,xi,zi],[xa,za,xi,zj],[xb,zb,xj,zi],[xb,za,xj,zj]])H.bar([a,ye-.03,b],[c,ym-.03,d],bw*.8,.13,rc,true);
    if(o.oni)for(const x of [rx0,rx1])H.box(x-.09,yr-.05,zm-.22,x+.09,yr+.36,zm+.22,rc,63);return yr;};
  // 下屋（1 階の屋根）。外の四角 X と内の四角 I（2 階の壁）の間
  H.skirt=(X,I,ye,yi,o)=>{const [xa,xb,za,zb]=X,[ia,ib,ja,jb]=I,q=Object.assign({th:.14,fe:[0],gt:[0]},o),rc=o.rc||hsX(o.col,.8),sh={sh:v=>1};
    if(zb-jb>.1)H.roof([[xa,ye,zb],[xb,ye,zb],[ib,yi,jb],[ia,yi,jb]],o.st,o.col,q);if(ja-za>.1)H.roof([[xb,ye,za],[xa,ye,za],[ia,yi,ja],[ib,yi,ja]],o.st,o.col,q);if(xb-ib>.1)H.roof([[xb,ye,zb],[xb,ye,za],[ib,yi,ja],[ib,yi,jb]],o.st,o.col,q);if(ia-xa>.1)H.roof([[xa,ye,za],[xa,ye,zb],[ia,yi,jb],[ia,yi,ja]],o.st,o.col,q);
    for(const [a,b,c,d] of [[xa,zb,ia,jb],[xa,za,ia,ja],[xb,zb,ib,jb],[xb,za,ib,ja]])if(Math.abs(a-c)>.1&&Math.abs(b-d)>.1)H.bar([a,ye-.03,b],[c,yi-.03,d],.2,.11,rc,true);
    if(o.nosi)return;for(const [a,b,c,d] of [[ia,jb,ib,jb],[ib,jb,ib,ja],[ib,ja,ia,ja],[ia,ja,ia,jb]])H.bar([a,yi-.03,b],[c,yi-.03,d],.16,.1,rc,false);};
  // 土台、とい（縦）、室外機、メーター、ベランダ
  H.base=(x0,x1,z0,z1,h,c)=>{const e=.03;H.box(x0-e,0,z0-e,x1+e,h,z1+e,c||H.fnd,55);};
  H.pipe=(x,z,y0,y1,c)=>H.box(x-.045,y0,z-.045,x+.045,y1,z+.045,c||hsC('#8b867c'),51);
  H.ac=(f,a,y)=>{const c=hsC('#dedcd4');fb(f,a-.4,a+.4,y+.08,y+.68,.16,.46,c,55);fq(f,a-.32,a+.12,y+.13,y+.62,.466,hsC('#4b4d4f'));fb(f,a-.32,a-.24,y,y+.08,.18,.44,hsC('#6a6863'),51);fb(f,a+.24,a+.32,y,y+.08,.18,.44,hsC('#6a6863'),51);fb(f,a+.42,a+.50,y+.3,y+2.0,0,.07,hsC('#d6d2c6'),55);};
  H.meter=(f,a,y)=>{fb(f,a-.16,a+.16,y,y+.42,0,.14,hsC('#c9c8c2'),55);fb(f,a+.3,a+.52,y-.5,y-.1,0,.18,hsC('#8f9896'),55);};
  H.balc=(x0,x1,z0,z1,y,col,o)=>{o=o||{};const h=o.h||1.08,t=.1,rc=o.rc||hsC('#8f9193'),st=o.st||'S',P=(k,X0,X1,Z0,Z1,yy)=>{const f=side(k,X0,X1,Z0,Z1);H.face((u,v)=>pt(f,u,v,0),f.n,[[0,yy],[f.L,yy],[f.L,y+h],[0,y+h]],st,col,{b:yy,u:1});};
    H.box(x0,y-.18,z0,x1,y,z1,hsC('#cfcac0'),12);P('F',x0,x1,z0,z1,y-.2);P('R',x0,x1,z0,z1,y-.2);P('L',x0,x1,z0,z1,y-.2);H.quad([x1-t,y,z1-t],[x0+t,y,z1-t],[x0+t,y+h,z1-t],[x1-t,y+h,z1-t],[0,0,-1],hsX(col,.7));
    H.box(x0-.02,y+h,z1-t-.02,x1+.02,y+h+.06,z1+.02,rc,63);H.box(x0-.02,y+h,z0,x0+t+.02,y+h+.06,z1-t-.02,rc,63);H.box(x1-t-.02,y+h,z0,x1+.02,y+h+.06,z1-t-.02,rc,63);
    if(o.dry){H.box(x0+.3,y+1.65,(z0+z1)/2,x1-.3,y+1.69,(z0+z1)/2+.04,hsC('#c8cacb'),61);const zz=(z0+z1)/2+.02;let x=x0+.45;for(const [w,l,c] of o.dry){if(x+w>x1-.35)break;const C=hsC(c);H.quad([x,y+1.65-l,zz+.03],[x+w,y+1.65-l,zz+.03],[x+w,y+1.66,zz+.03],[x,y+1.66,zz+.03],[0,0,1],C);H.quad([x+w,y+1.65-l,zz],[x,y+1.65-l,zz],[x,y+1.66,zz],[x+w,y+1.66,zz],[0,0,-1],C);x+=w+.12;}}
    if(o.fut){const [a,w,c]=o.fut,C=hsC(c);H.box(a,y+h-.62,z1,a+w,y+h+.10,z1+.07,C,55);H.box(a,y+h+.06,z1-t-.05,a+w,y+h+.12,z1+.07,C,4);}};
  H.step=(x0,x1,z0,z1,h,c)=>H.box(x0,0,z0,x1,h,z1,c||hsC('#8d857b'),55);
  H.post=(x,z,y0,y1,w,c)=>H.box(x-w/2,y0,z-w/2,x+w/2,y1,z+w/2,c,51);
  H.pot=(x,z,s,c)=>{H.box(x-.16*s,0,z-.16*s,x+.16*s,.26*s,z+.16*s,hsC(c||'#8a5a3e'),55);const g=hsC('#5f7f3c'),o=x*7.3+z*3.1;for(let k=0;k<9;k++){const a=o+k*2.4,e=k<3?1.25:k<6?.95:.62,l=(k<3?.60:.50)*s,u=Math.cos(a),v=Math.sin(a),w=.034*s,y=.24*s,q=(t,p)=>{const r=.03*s+l*t*Math.cos(e);return [x+u*r-v*p,y+l*t*Math.sin(e)-l*t*t*.22,z+v*r+u*p];},A=[q(0,0),q(.5,w),q(1,0),q(.5,-w)],c=[hsX(g,.45),hsX(g,.95),hsX(g,1.5),hsX(g,.95)],T=[[.1,.39],[.12,.385],[.14,.38],[.12,.39]],n=[-u*Math.sin(e)*.6,.8,-v*Math.sin(e)*.6];
    fan(0,A,n,T,c);fan(0,A.slice().reverse(),n,T,c.slice().reverse());}};
  H.tank=(x,z,c)=>{const n=8,r=.19,C=hsC(c||'#8f979a');for(let k=0;k<n;k++){const a=k/n*6.2832,b=(k+1)/n*6.2832,p=(q,y)=>[x+Math.cos(q)*r,y,z+Math.sin(q)*r];fan(0,[p(b,0),p(a,0),p(a,1.12),p(b,1.12)],[Math.cos((a+b)/2),0,Math.sin((a+b)/2)],[[.1,.39],[.12,.39],[.12,.40],[.1,.40]],[C,C,C,C]);}H.box(x-.1,1.12,z-.1,x+.1,1.32,z+.1,hsX(C,.8),55);};
  H.shed=(x0,x1,z0,z1,h,c)=>{const C=hsC(c||'#98a29c');H.box(x0,0,z0,x1,h,z1,C,51);H.box(x0-.06,h,z0-.06,x1+.06,h+.1,z1+.06,hsX(C,.7),63);for(let x=x0+.02;x<x1;x+=(x1-x0)/3)H.box(x,.1,z1,x+.03,h-.1,z1+.02,hsX(C,.6),49);};
  // でき上がり：頂点をまとめ、箱のまん中を 0 にする
  H.done=h=>{const g=new THREE.BufferGeometry(),M=(k)=>new Float32Array([].concat(A[0][k],A[1][k])),nv=A[0].p.length/3;const p=M('p');for(let i=1;i<p.length;i+=3)p[i]-=h/2;g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(M('n'),3));g.setAttribute('uv',new THREE.BufferAttribute(M('u'),2));g.setAttribute('color',new THREE.BufferAttribute(M('c'),3));g.setAttribute('aux',new THREE.BufferAttribute(M('a'),4));
    const I=new Uint16Array(A[0].i.length+A[1].i.length);I.set(A[0].i);for(let k=0;k<A[1].i.length;k++)I[A[0].i.length+k]=A[1].i[k]+nv;g.setIndex(new THREE.BufferAttribute(I,1));g.addGroup(0,A[0].i.length,0);g.addGroup(A[0].i.length,A[1].i.length,1);g.computeBoundingSphere();g.userData.keep=true;return g;};
  return H;}
// ---- 9 種類の形と色。正面は +z。横 w、奥行き d、壁の高さ h は HV のとおり
const HSD=[
// 0 白とこげ茶の新しい家：切妻のスレート屋根、太陽電池、ベランダ
H=>{const W=hsC('#e9e7e0'),D=hsC('#94715a'),g=hsC('#2a2c30'),z=3.6;H.fr=hsC('#26272a');H.col=W;const F=H.side('F',-4.5,4.5,-4,z),B=H.side('B',-4.5,4.5,-4,z),R=H.side('R',-4.5,4.5,-4,z),L=H.side('L',-4.5,4.5,-4,z);
  H.base(-4.5,4.5,-4,z,.35);H.base(-4.5,-1.75,3.3,4,.35);
  H.vol({x0:-4.5,x1:4.5,z0:-4,z1:z,y0:.35,y1:2.95,b:.05,ao:[.84,.80],F:[{a:3.95,w:1.35,y:.35,h:2.15,x:hsC('#7d5638'),g:1},{a:7.0,w:2.6,y:.5,h:2.0,s:hsC('#d8d6cf')}],B:[{a:1.6,w:.8,y:1.3,h:.9},{a:4.2,w:.6,y:1.5,h:.7},{a:7.2,w:1.6,y:1.0,h:1.1}],R:[{a:2.2,w:1.6,y:.95,h:1.2,s:hsC('#d8d6cf')},{a:5.4,w:.7,y:1.4,h:.9}],L:[{a:1.7,w:.7,y:1.4,h:.9},{a:4.6,w:1.5,y:1.0,h:1.1}]});
  H.vol({x0:-4.5,x1:4.5,z0:-4,z1:z,y0:2.95,y1:5.85,b:2.95,ao:[1,.62],F:[{a:3.7,w:.6,y:3.9,h:1.0},{a:7.0,w:2.6,y:3.05,h:2.05}],B:[{a:1.9,w:1.5,y:3.9,h:1.1},{a:6.6,w:1.5,y:3.9,h:1.1}],R:[{a:2.0,w:1.4,y:3.9,h:1.1},{a:5.7,w:.6,y:4.0,h:.9}],L:[{a:2.2,w:.6,y:4.0,h:.9},{a:5.2,w:1.4,y:3.9,h:1.1}]});
  H.vol({x0:-4.52,x1:-1.75,z0:3.2,z1:4,y0:.35,y1:5.85,b:.05,no:'B',col:D,ao:[.84,.6],F:[{a:.75,w:.42,y:1.0,h:1.45},{a:1.38,w:.42,y:1.0,h:1.45},{a:1.37,w:1.5,y:3.8,h:1.15}]});
  H.balc(.55,4.5,z,4.7,2.98,D,{rc:g,dry:[[.55,.75,'#e8e8e4'],[.5,.7,'#8fb0cc'],[.6,.9,'#f0eee6'],[.45,.6,'#c98a86']]});
  H.box(-1.75,2.62,z,.55,2.78,4.7,hsC('#d8d6cf'),63);H.step(-1.5,.35,z,4.75,.17);H.step(-1.2,.05,4.75,5.1,.09);H.step(.85,4.3,z,4.4,.32,hsC('#7a5a40'));
  H.gable(-4.5,4.5,-4,4,5.85,.42,{st:'L',col:hsC('#5a6068'),ov:.5,ox:.4,fc:hsC('#e4e2db'),gc:g,sf:hsC('#dcd9d0',.7)});const y=q=>5.89+(4-q)*.42;H.roof([[-3.2,y(3.3),3.3],[3.2,y(3.3),3.3],[3.2,y(1.456),1.456],[-3.2,y(1.456),1.456]],'E',[1,1,1],{lift:.08,u:0});
  H.ac(R,4.0,0);H.ac(B,5.8,0);H.meter(L,3.0,1.35);H.pipe(4.56,3.55,0,5.75,g);H.pipe(4.4,-4.06,0,5.75,g);H.pipe(-4.4,-4.06,0,5.75,g);H.pot(-1.55,4.95,1);H.pot(.55,4.9,.8,'#b9b4a8');H.shed(-4.2,-2.5,-5.0,-4.15,1.9);},
// 1 塗り壁の家：瓦の寄棟、玄関の上の小さな屋根、角のベランダ
H=>{const W=hsC('#dfd0b0'),K=hsC('#525c68'),b=hsC('#6b564a'),z=3.3;H.fr=b;H.col=W;H.st='P';const F=H.side('F',-4.5,4.5,-4,z),B=H.side('B',-4.5,4.5,-4,z),R=H.side('R',-4.5,4.5,-4,z),L=H.side('L',-4.5,4.5,-4,z),s=hsC('#bfb8a6');
  H.vol({x0:-4.5,x1:4.5,z0:-4,z1:z,y0:0,y1:.95,b:0,st:'T',col:hsC('#a5745a'),ao:[.78,1],F:[{a:2.3,w:1.3,y:.2,h:.75,x:hsC('#7b5b48')},{a:6.7,w:2.7,y:.4,h:.55}],B:[],R:[],L:[]});
  H.vol({x0:-4.5,x1:4.5,z0:-4,z1:z,y0:.95,y1:2.95,b:.05,ao:[1,.74],F:[{a:2.3,w:1.3,y:.95,h:1.4,x:hsC('#7b5b48')},{a:6.7,w:2.7,y:.95,h:1.5,s}],B:[{a:1.5,w:.9,y:1.4,h:.8},{a:4.4,w:.6,y:1.5,h:.7},{a:7.0,w:1.7,y:1.1,h:1.1,s}],R:[{a:2.4,w:1.7,y:1.1,h:1.2,s},{a:5.6,w:.8,y:1.4,h:.8}],L:[{a:2.0,w:.8,y:1.4,h:.8},{a:5.0,w:1.7,y:1.1,h:1.2,s}]});
  H.vol({x0:-4.5,x1:4.5,z0:-4,z1:z,y0:2.95,y1:5.85,b:2.95,ao:[1,.58],F:[{a:2.3,w:1.8,y:3.95,h:1.15,s},{a:6.7,w:2.6,y:3.1,h:2.0}],B:[{a:2.0,w:1.7,y:3.95,h:1.1,s},{a:6.8,w:1.7,y:3.95,h:1.1,s}],R:[{a:2.2,w:1.6,y:3.95,h:1.1,s},{a:5.6,w:.7,y:4.1,h:.8}],L:[{a:3.7,w:1.6,y:3.95,h:1.1,s}]});
  H.skirt([-4.75,.05,z,4.55],[-4.75,.05,z,z],2.72,3.25,{st:'K',col:K,gc:b,sf:hsC('#8b6a4d',.8),fe:[0,1,3],fc:b});H.post(-4.45,4.3,.1,2.6,.12,b);H.post(-.25,4.3,.1,2.6,.12,b);
  H.balc(.45,4.45,z,4.35,2.98,hsC('#cdbb96'),{st:'P',rc:hsC('#6d6258'),fut:[1.0,1.5,'#dfe6ee'],dry:[[.5,.8,'#ece9e0'],[.6,.6,'#7f9a77'],[.5,.75,'#d9c39a']]});H.post(4.3,4.2,0,2.8,.14,hsC('#cdbb96'));H.post(.6,4.2,0,2.8,.14,hsC('#cdbb96'));
  H.step(-3.4,-1.0,z,4.5,.18,hsC('#a09488'));H.step(-3.1,-1.3,4.5,4.85,.09,hsC('#a09488'));H.hip(-4.5,4.5,-4,z,5.85,.43,{st:'K',col:K,ov:.68,oni:1,gc:b,fc:hsC('#6b5140'),sf:hsC('#a58a6c',.7)});
  H.ac(R,4.1,0);H.ac(L,3.4,0);H.meter(B,5.7,1.3);H.pipe(4.56,-3.9,0,5.6,b);H.pipe(-4.56,-3.9,0,5.6,b);H.pipe(-4.56,3.2,2.95,5.6,b);H.pot(-3.5,4.75,1.1);H.pot(1.2,3.9,.9,'#6d7a80');H.pot(2.0,3.8,.75);H.pot(3.6,3.85,.95,'#9a5f45');H.shed(2.3,4.1,-5.0,-4.15,1.85,'#8f9aa2');},
// 2 片流れの屋根の家：1 階は黒っぽい板、2 階は明るい灰色で前に張り出す
H=>{const W=hsC('#dcdcd7'),D=hsC('#666d73'),O=hsC('#a87446'),g=hsC('#26282b');H.fr=hsC('#1f2022');H.col=W;const R=H.side('R',-4.5,4.5,-4,3),B=H.side('B',-4.5,4.5,-4,3),L=H.side('L',-4.5,4.5,-4,3),yf=7.05,yb=5.55;
  H.base(-4.5,4.5,-4,3,.32);H.vol({x0:-4.5,x1:4.5,z0:-4,z1:3,y0:.32,y1:2.9,b:.05,col:D,ao:[.8,.6],F:[{a:2.1,w:1.4,y:.32,h:2.2,x:O,g:1},{a:4.0,w:.5,y:.6,h:1.9},{a:6.9,w:2.9,y:.42,h:2.1}],B:[{a:1.7,w:1.4,y:1.1,h:1.0},{a:6.2,w:.7,y:1.3,h:.8}],R:[{a:2.0,w:.5,y:.8,h:1.6},{a:4.8,w:1.5,y:1.1,h:1.0}],L:[{a:3.6,w:1.8,y:1.6,h:.6}]});
  H.quad([-4.5,2.9,3],[4.5,2.9,3],[4.5,2.9,4],[-4.5,2.9,4],[0,-1,0],hsC('#9a7450',.75));
  H.vol({x0:-4.5,x1:4.5,z0:-4,z1:4,y0:2.9,y1:yb,b:2.9,ao:[.95,.9],F:[{a:1.2,w:.55,y:3.45,h:1.7},{a:2.1,w:.55,y:3.45,h:1.7},{a:6.6,w:2.6,y:3.0,h:2.15}],B:[{a:2.0,w:1.6,y:3.8,h:1.0},{a:6.4,w:1.6,y:3.8,h:1.0}],R:[{a:2.2,w:1.5,y:3.8,h:1.0},{a:5.9,w:.6,y:3.8,h:1.0}],L:[{a:2.6,w:.6,y:3.8,h:1.0},{a:5.8,w:1.5,y:3.8,h:1.0}]});
  H.vol({x0:-4.5,x1:4.5,z0:-4,z1:4,y0:yb,y1:yf-.05,b:2.9,no:'BRL',ao:[1,.62],F:[{a:1.65,w:1.45,y:5.75,h:.55},{a:6.6,w:2.6,y:5.75,h:.55}]});for(const k of 'RL'){const f=H.side(k,-4.5,4.5,-4,4);H.face((u,v)=>H.pt(f,u,v,0),f.n,k==='R'?[[0,yb],[8,yb],[0,yf-.05]]:[[0,yb],[8,yb],[8,yf-.05]],'S',W,{b:2.9,sh:v=>.78});}
  const F2=H.side('F',-4.5,4.5,-4,4);H.fb(F2,4.35,8.85,2.9,3.0,0,.05,O,55);H.face((u,v)=>H.pt(F2,u,v,.03),[0,0,1],[[2.95,2.95],[4.95,2.95],[4.95,yf-.35],[2.95,yf-.35]],'S',O,{b:2.9,sh:v=>v>6?.72:1});
  H.balc(.45,4.5,4,4.95,2.92,O,{rc:g,dry:[[.5,.7,'#f0efe9'],[.5,.8,'#56677d'],[.55,.6,'#d8d2c0']]});
  H.roof([[-4.95,yf,4.6],[4.95,yf,4.6],[4.95,yb-.05,-4.55],[-4.95,yb-.05,-4.55]],'L',hsC('#5d6368'),{th:.2,fe:[0,1,2,3],gt:[2],fc:g,gc:g,sf:hsC('#b9a487',.7)});H.step(-3.3,-.6,3,4.0,.16,hsC('#77756f'));H.step(-2.9,-1.0,4.0,4.4,.08,hsC('#77756f'));
  H.ac(R,3.2,0);H.ac(R,6.4,0);H.meter(L,1.6,1.3);H.pipe(4.4,-4.06,0,5.5,g);H.pipe(-4.4,-4.06,0,5.5,g);H.pot(-3.6,3.7,1.2,'#4a4c4e');H.pot(.2,3.6,1.0,'#4a4c4e');H.pot(4.1,3.5,1.1,'#cfcabd');},
// 3 昔からの大きな家：下屋のある入母屋、しっくいの壁と板張り、格子
H=>{const W=hsC('#eee9dc'),K=hsC('#4d555e'),w=hsC('#7d6453'),z=4;H.fr=w;H.col=W;H.st='P';const F=H.side('F',-5.25,5.25,-4.25,z),B=H.side('B',-5.25,5.25,-4.25,z),R=H.side('R',-5.25,5.25,-4.25,z),L=H.side('L',-5.25,5.25,-4.25,z),kk={st:'K',col:K,gc:hsC('#6b5648'),fc:w,sf:hsC('#7a5d45',.75)};
  H.base(-5.25,5.25,-4.25,z,.3);H.vol({x0:-5.25,x1:5.25,z0:-4.25,z1:z,y0:.3,y1:2.9,b:.05,ao:[.84,.55],F:[{a:1.95,w:2.9,y:.42,h:1.95},{a:5.25,w:1.8,y:.3,h:2.1,g:1},{a:8.7,w:2.3,y:.95,h:1.25,g:1}],B:[{a:2,w:1.7,y:1.1,h:1.1},{a:5,w:.8,y:1.4,h:.7},{a:8.3,w:1.7,y:1.1,h:1.1}],R:[{a:2,w:1.8,y:1.0,h:1.2},{a:6,w:1.2,y:1.1,h:1.0}],L:[{a:2.2,w:1.2,y:1.1,h:1.0},{a:6,w:2.2,y:.5,h:1.9}]});
  for(const [f,a,b] of [[F,6.35,7.5],[F,3.45,4.3],[F,7.5,10.5],[B,0,10.5],[R,0,8.25],[L,0,4.7]])H.fb(f,a,b,.3,.9,0,.035,w,55);for(const [f,L_] of [[F,10.5],[B,10.5],[R,8.25],[L,8.25]])for(let a=0;a<=L_+.01;a+=L_/4)if(f!==F||a<.1||a>L_-.1)H.fq(f,Math.max(0,a-.07),Math.min(L_,a+.07),.3,2.85,.03,w,[1,1,.6,.6]);
  H.skirt([-5.95,5.95,-4.95,4.75],[-3.95,3.95,-3.05,2.85],2.72,3.56,kk);
  H.vol({x0:-3.95,x1:3.95,z0:-3.05,z1:2.85,y0:3.3,y1:5.9,b:3.05,ao:[1,.55],F:[{a:2.1,w:2.6,y:4.0,h:1.2,gc:'#5a4030',g:1},{a:5.8,w:2.6,y:4.0,h:1.2}],B:[{a:2,w:1.6,y:4.0,h:1.1},{a:5.9,w:1.6,y:4.0,h:1.1}],R:[{a:3,w:1.8,y:4.0,h:1.1}],L:[{a:3,w:1.8,y:4.0,h:1.1}]});const F2=H.side('F',-3.95,3.95,-3.05,2.85);H.fb(F2,.6,7.3,3.72,3.86,0,.28,w,63);for(let a=.7;a<7.3;a+=.55)H.fq(F2,a,a+.05,3.86,4.35,.26,w);H.fb(F2,.6,7.3,4.32,4.38,.23,.29,w,63);
  H.hip(-3.95,3.95,-3.05,2.85,5.9,.5,Object.assign({hf:.56,oni:1,ov:.8,gcol:W},kk));
  H.skirt([-1.75,1.75,z,5.7],[-1.2,1.2,z,4.3],2.62,3.2,Object.assign({nosi:1},kk));H.post(-1.35,5.35,0,2.55,.15,w);H.post(1.35,5.35,0,2.55,.15,w);H.step(-1.6,1.6,z,5.6,.14,hsC('#8b8a86'));H.step(-5.0,-1.9,z,4.6,.38,hsC('#7d6048'));
  H.ac(R,4.1,0);H.meter(B,3.6,1.3);H.pipe(5.3,-4.3,0,2.6,hsC('#6b5648'));H.pipe(-5.3,-4.3,0,2.6,hsC('#6b5648'));H.pot(-1.95,5.3,1.2,'#5a5f62');H.pot(1.95,5.3,1.2,'#5a5f62');H.pot(3.0,4.4,.8);H.pot(3.7,4.45,.95,'#6d7a80');H.pot(4.4,4.4,.7);H.shed(-4.9,-2.9,-5.2,-4.4,1.9,'#7b8a80');},
// 4 昭和の家：茶色の瓦、鉄のベランダ、波板のひさし
H=>{const W=hsC('#d3c3a2'),K=hsC('#87543c'),s=hsC('#b9bcbd'),z=3.9;H.fr=hsC('#a7abad');H.col=W;H.st='P';const F=H.side('F',-5.25,5.25,-4.25,z),B=H.side('B',-5.25,5.25,-4.25,z),R=H.side('R',-5.25,5.25,-4.25,z),L=H.side('L',-5.25,5.25,-4.25,z),kk={st:'K',col:K,gc:hsC('#9a958a'),fc:hsC('#c9bfa8'),sf:hsC('#cbbfa5',.7)},b=hsC('#7c5a3e');
  H.base(-5.25,5.25,-4.25,z,.35,hsC('#96938b'));H.vol({x0:-5.25,x1:5.25,z0:-4.25,z1:z,y0:.35,y1:2.92,b:.05,ao:[.8,.6],F:[{a:2.4,w:3.2,y:.48,h:1.95},{a:5.5,w:1.5,y:.35,h:2.1},{a:8.6,w:1.8,y:1.0,h:1.15,g:1,gc:'#8e9294'}],B:[{a:1.8,w:.9,y:1.4,h:.8},{a:4.6,w:1.6,y:1.1,h:1.0},{a:8.4,w:.7,y:1.5,h:.6}],R:[{a:2.2,w:1.7,y:1.0,h:1.1},{a:6,w:.8,y:1.4,h:.8}],L:[{a:2,w:1.6,y:1.0,h:1.1},{a:5.8,w:1.8,y:1.0,h:1.2}]});
  H.skirt([-5.25,5.95,-4.25,4.7],[-5.25,2.9,-4.25,2.7],2.72,3.5,kk);{const f=H.side('B',-5.25,5.25,-4.25,z);H.face((u,v)=>H.pt(f,u,v,0),f.n,[[0,2.92],[2.35,2.92],[2.35,3.5]],'P',W,{b:.05,sh:v=>.75});const l=L;H.face((u,v)=>H.pt(l,u,v,0),l.n,[[6.95,2.92],[8.15,2.92],[8.15,3.0],[6.95,3.5]],'P',W,{b:.05,sh:v=>.75});}
  H.vol({x0:-5.25,x1:2.9,z0:-4.25,z1:2.7,y0:2.92,y1:5.8,b:2.92,ao:[1,.58],F:[{a:2.5,w:3.0,y:3.65,h:1.75},{a:6.4,w:1.7,y:4.0,h:1.15}],B:[{a:2,w:1.6,y:4.0,h:1.0},{a:6,w:1.6,y:4.0,h:1.0}],R:[{a:3.4,w:1.6,y:4.0,h:1.0}],L:[{a:2,w:.8,y:4.1,h:.8},{a:5,w:1.6,y:4.0,h:1.0}]});
  {const y=3.56,x0=-4.9,x1=-.3,z0=2.7,z1=4.0,c=hsC('#6f8a86');H.box(x0,y-.1,z0,x1,y,z1,hsC('#8a8f8e'),63);for(const q of [y+.5,y+1.02])H.box(x0,q,z1-.05,x1,q+.05,z1,c,63);for(const x of [x0,x1-.05]){H.box(x,y+1.02,z0,x+.05,y+1.07,z1,c,63);H.box(x,y,z1-.05,x+.05,y+2.0,z1,c,51);}for(let x=x0+.3;x<x1-.1;x+=.3){H.quad([x,y,z1-.02],[x+.03,y,z1-.02],[x+.03,y+1.02,z1-.02],[x,y+1.02,z1-.02],[0,0,1],c);H.quad([x+.03,y,z1-.03],[x,y,z1-.03],[x,y+1.02,z1-.03],[x+.03,y+1.02,z1-.03],[0,0,-1],c);}
    H.roof([[x0-.1,y+1.95,z1+.25],[x1+.1,y+1.95,z1+.25],[x1+.1,y+2.2,z0],[x0-.1,y+2.2,z0]],'L',hsC('#8fb5aa'),{th:.04,fe:[0,1,3],fc:hsC('#8fb5aa'),sf:hsC('#a9c9be',.8)});let x=x0+.4;for(const [w,l,q] of [[.55,.8,'#ece9e2'],[.5,.6,'#b7705f'],[.9,1.0,'#dfe3e8'],[.5,.7,'#6f86a0'],[.5,.75,'#d8cba6']]){const C=hsC(q);H.quad([x,y+1.6-l,3.5],[x+w,y+1.6-l,3.5],[x+w,y+1.6,3.5],[x,y+1.6,3.5],[0,0,1],C);H.quad([x+w,y+1.6-l,3.48],[x,y+1.6-l,3.48],[x,y+1.6,3.48],[x+w,y+1.6,3.48],[0,0,-1],C);x+=w+.12;}H.box(x0+.2,y+1.6,3.47,x1-.2,y+1.64,3.51,s,63);}
  H.hip(-5.25,2.9,-4.25,2.7,5.8,.42,Object.assign({ov:.62,oni:1},kk));H.step(-.8,1.4,z,4.9,.15,hsC('#8f8d87'));H.step(-4.6,-1.2,z,4.45,.36,b);
  H.ac(R,4.2,0);H.ac(B,6.6,0);H.meter(L,3.9,1.3);H.tank(4.2,-4.55);H.tank(4.7,-4.55);H.pipe(-5.3,2.6,2.9,5.6,s);H.pipe(5.3,-4.2,0,2.6,s);H.pot(1.7,4.4,1);H.pot(2.4,4.35,.8);H.pot(3.1,4.4,1.05,'#6d7a80');H.pot(3.8,4.35,.75);H.pot(4.5,4.4,.9,'#a89f90');
  {const x=-1.2,zz=-.8,y=7.3,c=hsC('#9ea3a5');H.box(x-.02,y-.2,zz-.02,x+.02,y+2.1,zz+.02,c,55);H.box(x-.7,y+1.95,zz-.015,x+.7,y+1.98,zz+.015,c,63);for(let k=-3;k<=3;k++)H.box(x+k*.2-.012,y+1.96,zz-.32+Math.abs(k)*.03,x+k*.2+.012,y+1.985,zz+.32-Math.abs(k)*.03,c,63);}},
// 5 れんが色の 1 階とクリーム色の 2 階：正面に三角の妻、玄関はベランダの下
H=>{const W=hsC('#efe6cf'),T=hsC('#b3745a'),K=hsC('#7a4a3e'),t=hsC('#f3f1ea'),z=4.25;H.fr=hsC('#e9e7e1');H.col=W;const s=hsC('#e0dccf'),B=H.side('B',-5.25,5.25,-4.25,z),R=H.side('R',-5.25,5.25,-4.25,2.6),L=H.side('L',-5.25,5.25,-4.25,z);
  H.vol({x0:-5.25,x1:1,z0:-4.25,z1:z,y0:0,y1:2.95,b:0,st:'T',col:T,ao:[.76,.9],no:'R',F:[{a:3.1,w:2.9,y:.5,h:1.95,s}],B:[{a:3.8,w:1.4,y:1.1,h:1.0}],L:[{a:2,w:.8,y:1.3,h:.9},{a:5.4,w:1.7,y:1.0,h:1.2,s}]});
  H.vol({x0:1,x1:5.25,z0:-4.25,z1:2.4,y0:0,y1:2.95,b:0,st:'T',col:T,ao:[.76,.6],no:'L',F:[{a:1.35,w:1.45,y:.18,h:2.2,x:hsC('#8a5b3a'),g:1},{a:3.3,w:.5,y:1.0,h:1.3}],B:[{a:2,w:1.6,y:1.0,h:1.1,s}],R:[{a:2,w:.8,y:1.3,h:.9},{a:5,w:1.5,y:1.0,h:1.1}]});H.vol({x0:-5.25,x1:1,z0:2.4,z1:z,y0:0,y1:2.95,b:0,st:'T',col:T,ao:[.76,.7],no:'FBL'});
  H.vol({x0:-5.25,x1:1,z0:-4.25,z1:z,y0:2.95,y1:5.7,b:2.95,ao:[1,.8],F:[{a:3.1,w:2.4,y:3.75,h:1.3,s}],B:[{a:2.6,w:1.5,y:3.8,h:1.1}],L:[{a:2,w:1.5,y:3.8,h:1.1},{a:6,w:.8,y:3.95,h:.9}],no:'R'});H.vol({x0:-5.25,x1:1,z0:2.4,z1:z,y0:2.95,y1:5.7,b:2.95,ao:[1,.7],no:'FBL',R:[]});
  H.vol({x0:1,x1:5.25,z0:-4.25,z1:2.4,y0:2.95,y1:5.7,b:2.95,ao:[1,.6],no:'L',F:[{a:2.2,w:2.5,y:3.1,h:2.0}],B:[{a:2,w:1.5,y:3.8,h:1.1}],R:[{a:3.3,w:1.5,y:3.8,h:1.1}]});for(const f of [H.side('F',-5.25,1,-4.25,z),L])H.fb(f,0,f.L,2.86,3.04,0,.06,t,55);
  H.gable(1,5.25,-4.25,2.4,5.7,.44,{st:'L',col:K,ov:.55,ox:.4,fc:t,gc:t,sf:hsC('#e2dccb',.7),gs:'S',gb:2.95});H.q=1;H.gable(-4.25,4.25,-5.25,1,5.7,.6,{st:'L',col:K,ov:.55,ox:.5,fc:t,gc:t,sf:hsC('#e2dccb',.7),gs:'S',gb:2.95});H.q=0;
  {const f=H.side('F',-5.25,1,-4.25,z);H.fq(f,2.75,3.5,6.0,6.75,.03,t);for(let k=0;k<5;k++)H.fq(f,2.82,3.43,6.06+k*.135,6.14+k*.135,.04,hsC('#9b968a'));}
  H.balc(1.05,5.2,2.4,3.9,2.98,W,{rc:t,st:'S',fut:[3.2,1.4,'#e7c9c4'],dry:[[.5,.7,'#eceae4'],[.55,.85,'#94a7b8'],[.45,.6,'#dcc77f']]});H.post(5.02,3.72,0,2.8,.2,t);H.post(1.2,3.72,0,2.8,.2,t);H.step(1.3,4.2,2.4,3.9,.17,hsC('#a98a74'));H.step(1.7,3.4,3.9,4.25,.09,hsC('#a98a74'));
  H.ac(R,3.4,0);H.ac(L,3.8,0);H.meter(B,.8,1.3);H.pipe(5.3,-4.2,0,5.5,t);H.pipe(-5.3,-4.2,0,5.5,t);H.pipe(-5.3,4.2,0,5.5,t);H.pot(3.7,3.6,1.1,'#c9b9a0');H.pot(4.5,3.5,.9);H.box(-4.9,.0,z,-.7,.32,4.75,hsC('#a5684f'),55);for(let x=-4.6;x<-.8;x+=.62)H.pot(x,4.5,.85,'#6d4a35');H.shed(2.6,4.6,-5.2,-4.4,1.9,'#a7a294');},
// 6 平屋の古い家：入母屋の瓦、縁側
H=>{const W=hsC('#e8e1cf'),K=hsC('#5d656e'),w=hsC('#876c57'),z=2.6;H.fr=w;H.col=W;H.st='P';const F=H.side('F',-4.2,4.2,-3.7,z),B=H.side('B',-4.2,4.2,-3.7,z),R=H.side('R',-4.2,4.2,-3.7,z),L=H.side('L',-4.2,4.2,-3.7,z);
  H.base(-4.2,4.2,-3.7,z,.4,hsC('#8f8a80'));H.vol({x0:-4.2,x1:4.2,z0:-3.7,z1:z,y0:.4,y1:3.0,b:.1,ao:[.85,.5],F:[{a:1.75,w:2.9,y:.48,h:1.95},{a:4.75,w:2.6,y:.48,h:1.95},{a:7.35,w:1.2,y:.4,h:2.05,x:hsC('#7c5a40')}],B:[{a:2,w:1.6,y:1.1,h:1.0},{a:6,w:.8,y:1.4,h:.7}],R:[{a:2,w:1.5,y:1.1,h:1.0,g:1},{a:4.8,w:.8,y:1.4,h:.7}],L:[{a:3,w:2.2,y:.6,h:1.8}]});
  for(const [f,a,b] of [[B,0,8.4],[R,0,6.3],[L,0,1.8],[L,4.2,6.3]])H.fb(f,a,b,.4,1.0,0,.035,w,55);for(const a of [0,3.33,6.4,8.4])H.fq(F,Math.max(0,a-.08),Math.min(8.4,a+.08),.4,3.0,.03,w,[1,1,.5,.5]);H.fb(F,0,8.4,2.5,2.66,0,.05,w,55);
  H.step(-4.1,2.3,z,3.45,.45,hsC('#8a6a4c'));H.step(-2.2,-.9,3.45,3.8,.2,hsC('#8d8a84'));for(const x of [-4.05,-.9,2.35])H.post(x,3.38,.0,2.8,.13,w);H.step(2.5,4.1,z,3.6,.16,hsC('#8d8a84'));
  H.hip(-4.2,4.2,-3.7,3.1,2.95,.52,{st:'K',col:K,hf:.58,oni:1,ov:.85,gcol:W,gc:hsC('#7d6a58'),fc:w,sf:hsC('#7a5d45',.75)});H.ac(R,3.4,0);H.meter(B,4.2,1.3);H.tank(-3.9,-4.0);H.tank(-3.4,-4.0);H.pipe(4.25,-3.72,0,2.7,hsC('#7d6a58'));H.pot(3.95,3.85,1);H.pot(-3.7,3.75,.9,'#6d7a80');H.pot(-3.1,3.7,1.1);H.pot(.3,3.75,.8,'#5a5f62');H.shed(1.8,3.8,-4.7,-3.85,1.85,'#86948c');},
// 7 平屋の新しい家：ゆるい屋根、木のデッキ、大きな窓
H=>{const D=hsC('#75828a'),O=hsC('#b07c4c'),g=hsC('#26282b'),z=2.7;H.fr=hsC('#1f2022');H.col=D;const F=H.side('F',-4.2,4.2,-3.7,z),B=H.side('B',-4.2,4.2,-3.7,z),R=H.side('R',-4.2,4.2,-3.7,z),L=H.side('L',-4.2,4.2,-3.7,z);
  H.base(-4.2,4.2,-3.7,z,.3);H.vol({x0:-4.2,x1:4.2,z0:-3.7,z1:z,y0:.3,y1:3.05,b:.15,ao:[.84,.55],F:[{a:1.2,w:1.3,y:.3,h:2.2,x:O,g:1},{a:5.7,w:3.9,y:.42,h:2.2}],B:[{a:2,w:1.5,y:1.2,h:1.0},{a:5.6,w:1.5,y:1.2,h:1.0}],R:[{a:2,w:2.0,y:.5,h:2.0},{a:5,w:.6,y:1.4,h:.9}],L:[{a:2,w:.6,y:1.4,h:.9},{a:4.6,w:1.5,y:1.7,h:.5}]});H.face((u,v)=>H.pt(F,u,v,.03),[0,0,1],[[2.05,.3],[3.6,.3],[3.6,2.9],[2.05,2.9]],'S',O,{b:.15,sh:v=>v>2.4?.7:1});
  H.step(-.7,4.2,z,4.0,.38,hsC('#a3805c'));H.step(.6,2.6,4.0,4.35,.19,hsC('#a3805c'));for(const x of [-.55,1.75,4.05])H.post(x,3.85,.38,3.0,.12,g);H.step(-3.9,-2.1,z,3.8,.15,hsC('#8b8984'));
  H.gable(-4.2,4.2,-3.7,3.3,3.05,.3,{st:'L',col:hsC('#62686d'),ov:.7,ox:.5,fc:g,gc:g,sf:hsC('#b48d62',.7),gs:'S',gb:.15});const y=q=>3.09+(3.3-q)*.3;H.roof([[-3.2,y(2.9),2.9],[3.2,y(2.9),2.9],[3.2,y(.984),.984],[-3.2,y(.984),.984]],'E',[1,1,1],{lift:.07,u:0});
  H.ac(L,3.4,0);H.meter(B,3.9,1.3);H.pipe(4.25,-3.72,0,2.8,g);H.pipe(-4.25,-3.72,0,2.8,g);H.pot(-1.9,3.4,1.2,'#d8d4c8');H.pot(3.8,3.4,.9,'#4a4c4e');H.box(1.2,.38,3.0,2.5,.80,3.5,hsC('#8b6a4a'),55);H.box(.5,.38,3.0,.95,.84,3.45,hsC('#d9d3c4'),55);},
// 8 小さな古い家：青いトタンの屋根、ブルーシート、プロパン
H=>{const W=hsC('#b9bba9'),K=hsC('#4c7597'),w=hsC('#6b5a48'),z=2.9;H.fr=hsC('#a7abad');H.col=W;const F=H.side('F',-4.2,2.6,-3.7,z),B=H.side('B',-4.2,2.6,-3.7,z),R=H.side('R',-4.2,2.6,-3.7,z),L=H.side('L',-4.2,2.6,-3.7,z),kk={st:'L',col:K,fc:hsC('#d5d1c4'),gc:hsC('#9a9fa1'),sf:hsC('#9c8a70',.75)};
  H.base(-4.2,2.6,-3.7,z,.32,hsC('#8f8a80'));H.vol({x0:-4.2,x1:2.6,z0:-3.7,z1:z,y0:.32,y1:3.0,b:.1,ao:[.78,.56],F:[{a:1.8,w:2.4,y:.95,h:1.3,g:1,gc:'#8e9294'},{a:5.0,w:1.7,y:.32,h:2.05}],B:[{a:2,w:1.5,y:1.1,h:1.0},{a:5,w:.6,y:1.5,h:.6}],R:[{a:1.3,w:.7,y:1.5,h:.6}],L:[{a:2,w:.8,y:1.4,h:.7},{a:4.6,w:1.7,y:1.0,h:1.1}]});
  H.vol({x0:2.6,x1:4.2,z0:-3.2,z1:1.4,y0:0,y1:2.1,b:-.4,no:'L',col:hsC('#9b8f7a'),ao:[.7,.7],F:[{a:.8,w:.85,y:.05,h:1.85,x:hsC('#77695a')}],R:[{a:1.5,w:.9,y:1.1,h:.7}]});H.roof([[4.5,2.05,1.7],[4.5,2.05,-3.5],[2.6,2.75,-3.5],[2.6,2.75,1.7]],'L',hsC('#8d6a52'),Object.assign({},kk,{th:.06,fe:[0,1,3],gt:[0]}));
  H.gable(-4.2,2.6,-3.7,z,3.0,.46,Object.assign({ov:.6,ox:.45,rw:.34,rh:.08,gs:'S',gb:.1},kk));const y=q=>3.04+(z-q)*.46;H.roof([[-2.4,y(2.7),2.7],[.6,y(2.6),2.6],[.4,y(.35),.35],[-2.6,y(.5),.5]],'P',hsC('#3f86c8'),{lift:.05,u:1,sh:v=>.8+.25*Math.sin(v*5)});for(const [x,q] of [[-2.35,2.5],[.45,2.45],[-1,1.5],[.3,.6],[-2.4,.7]])H.box(x-.14,y(q)-.02,q-.12,x+.14,y(q)+.16,q+.12,hsC('#c9bd9c'),55);
  H.skirt([-.2,2.2,z,3.9],[-.2,2.2,z,z],2.45,2.8,Object.assign({},kk,{fe:[0,1,3]}));H.step(-.1,2.0,z,3.7,.14,hsC('#8f8d87'));H.ac(L,3.2,0);H.meter(R,.5,1.3);H.tank(3.0,1.75);H.tank(3.5,1.75);H.pipe(-4.25,2.85,0,2.7,hsC('#9a9fa1'));H.pot(-.5,3.5,.9);H.pot(-1.2,3.45,1.1,'#5f7f95');H.pot(-1.9,3.5,.8);H.pot(-2.6,3.45,1,'#6d7a80');H.box(-4.0,0,3.0,-3.2,.75,3.6,hsC('#4f7ea6'),55);H.shed(-3.8,-2.2,-4.7,-3.85,1.8,'#9aa39b');}
];
const HSI=new THREE.Matrix4();
function hsBuild(k,h){const H=hsNew(5000+k*31);HSD[k](H);return H.done(h);}
function hsAdd(cx,cz,v,yaw,roofI,tint){const [w,d,h,rh]=HV[v],k=v*3+roofI,key='hs'+k;if(!IB[key]){const g=hsBuild(k,h);g.userData.vr={d0:36,d1:85};ibDef(key,g,[hsMat(),REALB.mats.glassMat]);}
  return instBuilding(cx,cz,w,d,h,yaw,[{key,m:HSI,c:tint}],{top:h+rh*.55,hp:150+h*10,col:new THREE.Color(.62,.58,.52),ao:1.5});}
