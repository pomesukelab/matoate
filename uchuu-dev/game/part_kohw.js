// ================= 壊れる高架道路 =================
// 28m ごとの区間に分ける。橋脚の区間（橋脚の前後 14m ずつ）と、その間に渡した区間が、交互に並ぶ。渡した区間だけが壊れれば、そこだけ落ちる。橋脚の区間が壊れると、支えを失った両どなりも、少し遅れて落ちる
// 遊べる範囲の外の両はしの 2 区間ずつは、壊れない
function koMark(){return {c:worldGroup.children.length,b:buildings.length,r:bridges.length,l:SLABS.length};}
// 高架道路を作り終えたところ（genInfra）。どの物が高架道路の物かを、覚えておく。分けるのは、街を全部作ってから（ほかの物の置き場所の決め方を、前と変えないため）
function koHwMark(k,o){KO().hw=Object.assign(o,{ob:worldGroup.children.slice(k.c),bs:buildings.slice(k.b),br:bridges.slice(k.r),sl:SLABS.slice(k.l),lamp:k.lamp,cx:(o.xa+o.xb)/2});}
// 道の面：前は、絵が横に 72 回くり返されて細い縦じまになり、線が見えなかった
function koDeck(m,xa){const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++)if(Math.abs(n.getY(i))>.5)u.setXY(i,(p.getX(i)+m.position.x-xa)/16.2,(p.getZ(i)+m.position.z)/16);return m;}
function koHwReg(){const h=KO().hw;if(!h)return;const {xa,xb,z0,z1,H,PZ,ZS,GA,R0,cx}=h,Z=[z0];for(const z of PZ)Z.push(z-14,z+14);Z.push(z1);const n=Z.length-1,lo=2,hi=n-3;h.Z=Z;h.n=n; // 区間 k は Z[k]〜Z[k+1]。奇数が橋脚の区間、lo〜hi が壊れる
  const grp=k=>k<lo?0:k>hi?n-1:k,seg=z=>{let k=0;while(k<n-1&&z>Z[k+1])k++;return grp(k);},K=[];h.K=K;
  for(let k=lo;k<=hi;k++){const pier=k&1,a=Z[k],b=Z[k+1],o={ty:pier?'hwp':'hws',x:cx,z:(a+b)/2,z0:a,z1:b,len:b-a,y1:H+1,r:22,hp:pier?380:260,hp0:pier?380:260,bx:[],src:[],bb:[[xa,xb,H-2.3,H+1.05,a,b]],st:0,k,h,plan:pier?koPier:koSpan,flag:()=>(koHwUp(k-1)?1:0)|(koHwUp(k+1)?2:0),gone:koHwGone};
    if(pier){const z=PZ[(k-1)/2];o.pz=z;o.zs=ZS.find(q=>q>a&&q<b);o.bb.push([cx-1.6,cx+1.6,0,H-4.3,z-1.3,z+1.3],[cx-7.3,cx+7.3,H-4.4,H-2.4,z-1.3,z+1.3]);if(o.zs!==undefined)o.bb.push([R0+.2,R0+3.2,0,5.5,o.zs,o.zs+8],[R0+.2,R0+3.2,4,H+1,o.zs+7,o.zs+18.7]);o.next=koHwNext;}
    K[k]=o;KO().L.push(o);}
  // 見えている形を、区間ごとに切り分ける。スマホと PC では、このあと twMerge が 1 つにまとめ直す（描く回数は増えない）
  const T=(a,b)=>{if(a===b)return grp(a);const m=(a+b+1)>>1,N=koPl([0,0,1],[0,0,Z[m]]);N.A=T(m,b);N.B=T(a,m-1);return N;},tr=T(0,n-1),S=[],W=worldGroup;let pn=null;
  for(const o of h.ob){if(o.parent!==W||!o.visible)continue;if(o.isInstancedMesh){if(o===h.lamp)continue;const m=new M4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);const q=K[seg(m.elements[14])];if(q)q.src.push({im:o,i,nm:'thin'});}continue;}
    o.updateMatrix();const thin=o.material.transparent||VR.st&&o.material===VST.sign||o.material.metalness>=.45&&!o.material.map;S.push({g:o.geometry,m:o.matrix.clone(),mat:o.material,cast:o.castShadow,rc:o.receiveShadow,nm:thin?'thin':0});W.remove(o);}
  {const m=koJoint(h);S.push({g:m,mat:hwMat(),cast:false});}
  for(const o of koRun(koGeo(S,tr,n))){const mk=(c0,c1)=>{let nv=0;const J=[],at=[];for(let c=c0;c<=c1;c++){at.push([c,nv,o.V[c].length]);for(const i of o.I[c])J.push(i+nv);nv+=o.V[c].length;}if(!J.length)return;const g=new THREE.BufferGeometry(),P=new Float32Array(nv*3),N=new Float32Array(nv*3),X=o.ex.map(([,z,,C])=>new C(nv*z));let v=0;for(let c=c0;c<=c1;c++)for(const a of o.V[c]){P.set([a[1],a[2],a[3]],v*3);N.set([a[4],a[5],a[6]],v*3);let e=7;o.ex.forEach(([,z],i)=>{for(let q=0;q<z;q++)X[i][v*z+q]=a[e++];});v++;}
      g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));o.ex.forEach(([k,z,nz],i)=>g.setAttribute(k,new THREE.BufferAttribute(X[i],z,nz)));g.setIndex(J);const m=new THREE.Mesh(g,o.mat);m.castShadow=o.cast;m.receiveShadow=o.rc;W.add(m);
      if(o.mat.transparent)for(const [c,a,b] of at){if(K[c]&&b)K[c].src.push({o:m,v0:a,n:b,nm:o.nm});}else{m.userData.ko=1;if(K[c0])K[c0].src.push({o:m,nm:o.nm});}};
    if(o.mat.transparent)mk(0,n-1);else for(let c=0;c<n;c++)mk(c,c);} // すける板は、まとめたまま、壊れた所だけを消す（描く回数を増やさない）
  for(const o of h.ob)if(o.parent!==W&&o.geometry)o.geometry.dispose();
  if(h.lamp){const m=new M4(),s=h.lamp;for(let i=0;i<(s.M?s.n:s.count);i++){if(s.M)m.fromArray(s.M,i*16);else s.getMatrixAt(i,m);const q=K[seg(m.elements[14])];if(q)q.src.push({im:s,i,nm:'thin'});}}
  // 当たり判定の箱：高欄は、区間ごとに分ける（前からの 5 つは、場所を縮めて使う。足す分は、並びのいちばん後ろ）。ほかは、中心のある区間の物にする
  const add=(b,q)=>{if(q){b.ko=q;q.bx.push(b);}};h.wall=h.bs.slice(0,GA.length+1);
  for(const b of h.bs){if(!h.wall.includes(b)){add(b,K[seg((b.minZ+b.maxZ)/2)]);continue;}const a=b.minZ,e=b.maxZ;let first=true;for(let k=0;k<n;k++){const g=grp(k);if(k>g)continue;let q=k;while(q<n-1&&grp(q+1)===g)q++;const u=Math.max(a,Z[k]),v=Math.min(e,Z[q+1]);if(v-u<.05)continue;
      if(first){first=false;b.minZ=u;b.maxZ=v;b.d=v-u;add(b,K[g]);}else{const c=Object.assign({},b,{mesh:new THREE.Object3D(),minZ:u,maxZ:v,d:v-u,body:null,ko:undefined});buildings.push(c);add(c,K[g]);}}}}
const koHwUp=k=>{const h=KO().hw,q=h.K[k];return !q||q.st===0;};
// 区間のつなぎ目の、黒いゴムと鉄（道の上の細い帯）
function koJoint(h){const P=[],N=[],U=[],I=[],u0=.9014,u1=.9307,v0=.5381,v1=.6416;for(let k=1;k<h.n;k++){const z=h.Z[k],o=P.length/3;for(const [x,d] of [[h.xa+.44,-.17],[h.xa+.44,.17],[h.xb-.44,.17],[h.xb-.44,-.17]]){P.push(x,h.H+.012,z+d);N.push(0,1,0);U.push(d<0?u0:u1,x<h.cx?v0:v1);}I.push(o,o+1,o+2,o,o+2,o+3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g;}
// 中のつまった所（割れ口を付ける箱）：床、高欄、けた
function koHwSol(h,z0,z1){const {xa,xb,H,cx,GA}=h,w=xb-xa,S=[[[xa,xb,H-.8,H,z0,z1],0,.18],[[xb-.445,xb+.02,H,H+1.05,z0,z1],0,.06]];for(const [a,b] of GA){const u=Math.max(a,z0),v=Math.min(b,z1);if(v>u)S.push([[xa-.02,xa+.445,H,H+1.05,u,v],0,.06]);}for(const g of [-.32,0,.32])S.push([[cx+g*w-.65,cx+g*w+.65,H-2.3,H-.8,z0,z1],1,0]);return S;}
const koHwEnds=K=>[[koPl([0,0,1],[0,0,K.z0]),[0,0,-1]],[koPl([0,0,1],[0,0,K.z1]),[0,0,1]]];
// 防音壁と手すりと街灯：着いたあと、高欄の上のふちを軸に、ばらばらの角度に倒れる。a：かたまりごとの [左の始まり, 左の終わり, 右の始まり, 右の終わり]（右へ倒れる向きが正）
function koLean(h,C,A){const y0=h.H+1.05,xl=h.xa+.22,xr=h.xb-.22;return (c,P,N,i)=>{const a=A[c];if(!a||P[i+1]<y0+.02)return;const L=P[i]<h.cx,b=C[c].b,u=clamp((P[i+2]-b[4])/(b[5]-b[4]),0,1),t=L?a[0]+(a[1]-a[0])*u:a[2]+(a[3]-a[2])*u,k=Math.cos(t),s=Math.sin(t),x0=L?xl:xr,x=P[i]-x0,y=P[i+1]-y0,nx=N[i],ny=N[i+1];P[i]=x0+x*k+y*s;P[i+1]=y0+y*k-x*s;N[i]=nx*k+ny*s;N[i+1]=ny*k-nx*s;};}
const koLeanA=(R,r)=>{const o=()=>{const u=R();return u<.25?r(-.2,.2):r(.5,1.65);},a=o(),b=o();return [-a,-clamp(a+r(-.5,.5),0,1.7),b,clamp(b+r(-.5,.5),0,1.7)].map((v,i)=>R()<.2?-v*.7:v);};
// 割れ目 z=f(x) のまわりのかけら。c(x)：その場所のかたまり
function koCrumbZ(D,h,r,z,n,c){for(let i=0;i<(MOB?n*.6:n);i++){const x=r(h.xa+.7,h.xb-.7),e=r(-1.5,1.5),q=c(x,e>0);D.push([q,x,h.H,z+e+(e>0?.35:-.35),r(.18,.62)*(r(0,1)<.15?1.5:1)]);}}
// 渡した区間：まん中（爆発に近い所）から折れて V の字に下がり、両はしが外れて落ちる
function koSpan(K,par,R,r){const h=K.h,{xa,xb,H,cx}=h,GB=H-2.3,z0=K.z0,z1=K.z1,L=z1-z0,n=5,f=par[3],bz=clamp(K.z+par[2]/100*L*.8,z0+L*.24,z1-L*.24),dx=par[0]/100,dz=par[1]/100,Z=[z0];
  for(let k=1;k<n;k++)Z.push(z0+L*(k/n)+r(-.9,.9));Z.push(z1);let m=1;for(let k=2;k<n;k++)if(Math.abs(Z[k]-bz)<Math.abs(Z[m]-bz))m=k;Z[m]+=(bz-Z[m])*.5; // m：はじめに折れる割れ目
  // 止まったときの、道の面の高さ（割れ目ごと）。折れた所がいちばん低く、ほかは山と谷がでこぼこに並ぶ
  const T_=[];for(let k=0;k<=n;k++)T_.push(k===m?r(.62,.95):k===0||k===n?r(1.55,2.3):(Math.abs(k-m)&1?r(1.7,2.55):r(1.1,1.7)));
  const sp=[r(0,n)|0,0];sp[1]=(sp[0]+2+(R()<.5?1:0))%n;const C=[],id=[],xs=[],LN=[],box=(x0,x1,k)=>{const tx=r(-.5,.5)*(x1-x0)/16,a=T_[k]+r(-.22,.22),b=T_[k+1]+r(-.22,.22),t2=tx+r(-.18,.18);C.push({b:[x0,x1,GB,H,Z[k],Z[k+1]],g:[a-tx,a+tx,-.2,-.2,b-t2,b+t2,-.2,-.2].map((v,i)=>i&2?v:clamp(v-2.3,-1.9,.45)),fl:H,v:[dx*r(.2,.9)+(k===m||k===m-1?dx*.7:0)+r(-.35,.35),0,dz*r(0,.5)],w:r(-.07,.07)});LN.push(koLeanA(R,r));return C.length-1;};
  for(let k=0;k<n;k++){if(sp.includes(k)){const x=cx+r(-3.2,3.2);xs[k]=x;id[k]=[box(xa,x,k),box(x,xb,k)];}else id[k]=[box(xa,xb,k)];}
  const leaf=k=>{if(id[k].length<2)return id[k][0];const N=koPl([1,0,r(-.14,.14)],[xs[k],0,(Z[k]+Z[k+1])/2],[0,0,1],.30,.9,r(0,1e6));N.A=id[k][1];N.B=id[k][0];return N;},cut=k=>koPl([r(-.15,.15),0,1],[cx,0,Z[k]],[1,0,0],.36,1.05,r(0,1e6)),tree=(a,b)=>{if(a===b)return leaf(a);const q=(a+b+1)>>1,N=cut(q);N.A=tree(q,b);N.B=tree(a,q-1);return N;},T=tree(0,n-1);
  const J=[],Hd=[],two=(f&3)===3,lt=k=>id[k][0],rt=k=>id[k][id[k].length-1],crumb=[],at=(k,x)=>id[k].length>1&&x>xs[k]?id[k][1]:id[k][0];
  for(let k=1;k<n;k++){koCrumbZ(crumb,h,r,Z[k],k===m?13:8,(x,p)=>at(p?k:k-1,x));if(k===m&&two)continue;const t=r(.62,1.1),u=t+r(.05,.25);for(const [y,q] of [[0,t],[2,u]]){J.push([lt(k-1),4|y,lt(k),y,q],[rt(k-1),5|y,rt(k),1|y,q]);}}
  for(let k=0;k<n;k++)if(id[k].length>1){const t=r(.7,1.25);for(const i of [0,2,4,6])J.push([id[k][0],i|1,id[k][1],i,t]);}
  const A=f&1?r(.40,.60)+(two?0:.25):0,B=f&2?r(.46,.68)+(two?0:.25):0;if(A)Hd.push([lt(0),0,A],[rt(0),1,A]);if(B)Hd.push([lt(n-1),4,B],[rt(n-1),5,B]); // 残っている側では、下のかどで少しの間ぶら下がる
  const pf=[],db=[];for(const x of [-6,-2,2,6])pf.push([cx+x,H-1.4,two?Z[m]:A?z1:z0]);for(const z of [z0,z1])pf.push([cx+r(-5,5),H-1.4,z]);
  for(let i=0;i<9;i++)db.push([cx+r(-7,7),H-r(.5,2),Z[m]+r(-2.5,2.5),r(.5,1.7),r(.2,.5),r(.4,1.4),dx*r(1,4)+r(-2,2),r(-1,3),dz*r(1,3)+r(-2,2),_rk.setRGB(.60,.59,.56).clone()]);
  return {C,T,J,H:Hd,sol:koHwSol(h,z0,z1),ends:koHwEnds(K),crumb,rest:koLean(h,C,LN),md:[xa-.6,xb+.5,z0+.1,z1-.1,.72],ex:2.3,puff:pf,deb:db,lt:1.1};}
// 橋脚の区間：柱がまん中で折れて、梁と床が左右に割れて落ちる。柱の下の半分は残り、割れた床の間から突き出る
function koPier(K,par,R,r){const h=K.h,{xa,xb,H,cx,R0}=h,GB=H-2.3,W0=H-2.45,Y=W0-2.03,z0=K.z0,z1=K.z1,pz=K.pz,zs=K.zs,f=par[3],dx=par[0]/100,dz=par[1]/100,C=[],J=[],Hd=[],LN=[],crumb=[],y0=r(2.35,3.05);
  const add=(b,g,o)=>{C.push(Object.assign({b,g:[0,1,2,3,4,5,6,7].map(i=>i&2?-.3:g[(i&1)|(i&4)>>1]),v:[dx*r(.3,1),0,dz*r(.1,.5)],w:r(-.06,.06)},o));LN.push(koLeanA(R,r));return C.length-1;};
  const stub=add([cx-1.5,cx+1.5,0,y0,pz-1.2,pz+1.2],[0,0,0,0],{fix:true,d:0,w:0}),col=add([cx-1.5,cx+1.5,y0,Y,pz-1.2,pz+1.2],[-2.2,-2.2,-2.2,-2.2],{d:0,v:[dx*.4,0,dz*.4]});
  const a=pz-r(3.1,4.1),b=pz+r(3.1,4.1),xs=cx+r(-.5,.5),q0=-4.45,gi=r(1.5,2.1)+q0,ga=r(1.3,2.5)+q0,gb=r(1.3,2.5)+q0,tw=r(-.3,.3),t2=r(-.3,.3);
  const cl=add([xa,xs,Y,H,a,b],[ga-tw,gi-tw,ga+tw,gi+tw],{fl:H,v:[-r(.9,1.3),0,dz*.2]}),cr=add([xs,xb,Y,H,a,b],[gi-t2,gb-t2,gi+t2,gb+t2],{fl:H,v:[r(.9,1.3),0,dz*.2]});
  // 前後の床：柱に近い側と、遠い側。どちらか 1 つは左右にも割れる
  const wing=(s,e0,e1)=>{const zm=e0+(e1-e0)*r(.42,.58),q=R()<.5,hi=r(1.9,2.6)-2.3,md=r(.9,1.4)-2.3,m2=md+r(.25,.8),lo=r(1.0,1.7)-2.3,tx=r(-.35,.35),ty=r(-.35,.35),nr=s>0?[e0,zm]:[zm,e1],fr=s>0?[zm,e1]:[e0,zm],g=(p,m_,t)=>s>0?[p-t,p+t,m_-t,m_+t]:[m_-t,m_+t,p-t,p+t],x=cx+r(-2.6,2.6);
    const near=q?[add([xa,x,GB,H,...nr],g(hi,md,tx),{fl:H}),add([x,xb,GB,H,...nr],g(hi-.25,md+.2,ty),{fl:H})]:[add([xa,xb,GB,H,...nr],g(hi,md,tx),{fl:H})],far=q?[add([xa,xb,GB,H,...fr],g(m2,lo,ty),{fl:H})]:[add([xa,x,GB,H,...fr],g(m2,lo,tx),{fl:H}),add([x,xb,GB,H,...fr],g(m2-.3,lo+.25,ty),{fl:H})];
    const sx=(A)=>{if(A.length<2)return A[0];const N=koPl([1,0,r(-.12,.12)],[x,0,(e0+e1)/2],[0,0,1],.3,.9,r(0,1e6));N.A=A[1];N.B=A[0];return N;},M=koPl([r(-.12,.12),0,s],[cx,0,zm],[1,0,0],.36,1.05,r(0,1e6));M.A=sx(far);M.B=sx(near);
    const zi=s>0?0:4,zo=s>0?4:0,t0=r(.35,.6),t1=r(.55,.95),pk=(A,X)=>A.length>1&&X>x?A[1]:A[0];J.push([cl,zo|2,near[0],zi|2,t0],[cr,zo|3,near[near.length-1],zi|3,t0]);for(const y of [0,2])J.push([near[0],zo|y,far[0],zi|y,t1+y*.08],[near[near.length-1],zo|1|y,far[far.length-1],zi|1|y,t1+y*.08]);for(const A of [near,far])if(A.length>1){const t=r(.7,1.2);for(const i of [0,2,4,6])J.push([A[0],i|1,A[1],i,t]);}
    koCrumbZ(crumb,h,r,zm,8,(X,p)=>pk((s>0)===p?far:near,X));koCrumbZ(crumb,h,r,s>0?e0:e1,10,(X,p)=>(s>0)===p?pk(near,X):X<xs?cl:cr);
    if(f&(s>0?2:1)){const t=r(.30,.48);Hd.push([far[0],zo,t],[far[far.length-1],zo|1,t]);}return M;};
  const up=koPl([0,1,0],[0,Y,0]),low=koPl([r(-.14,.14),1,r(-.1,.1)],[cx,y0,pz],[1,0,0],.34,.55,r(0,1e6)),zb=koPl([r(-.1,.1),0,1],[cx,0,b],[1,0,0],.36,1.05,r(0,1e6)),za=koPl([r(-.1,.1),0,1],[cx,0,a],[1,0,0],.36,1.05,r(0,1e6)),mid=koPl([1,0,r(-.1,.1)],[xs,0,pz],[0,0,1],.34,.8,r(0,1e6));
  zb.A=wing(1,b,z1);zb.B=za;za.B=wing(-1,z0,a);za.A=mid;mid.A=cr;mid.B=cl;for(const i of [0,4])J.push([cl,i|1,cr,i,.12]);up.A=zb;up.B=low;low.A=col;low.B=stub;let T=up;
  const sol=koHwSol(h,z0,z1);sol.push([[cx-1.5,cx+1.5,0,Y,pz-1.2,pz+1.2],0,.2,1],[[cx-3.4,cx+3.4,Y,W0,pz-1.3,pz+1.3],0,.16]);
  let rest=koLean(h,C,LN);
  if(zs!==undefined){ // 上り口の階段：下と上に折れて倒れる
    const x0=R0+.2,x1=R0+3.2,zm=zs+8,pt=(P)=>[0,1,2,3,4,5,6,7].map(i=>[i&1?x1:x0,P[(i>>2)*2+(i>>1&1)],P[4+(i>>2)]]),s1=C.length;C.push({b:[x0,x1,0,5.8,zs-.2,zm],p:pt([-.3,.9,4.0,5.2,zs-.2,zm]),g:[-.3,-.3,-.3,-.3,r(-.1,.25),r(-.1,.25),-.3,-.3],v:[0,0,0]});C.push({b:[x0,x1,4,H+1,zm,zs+18.7],p:pt([4.0,5.2,H-.7,H+.5,zm,zs+18.7]),g:[r(0,.3),r(-.2,.1),-.3,-.3,r(.1,.6),r(-.2,.2),-.3,-.3],v:[-.5,0,r(-.3,.3)]});
    const S=koPl([-1,0,0],[xa-.06,0,0]),M=koPl([0,.35,1],[0,4.6,zm],[1,0,0],.12,.6,r(0,1e6));S.A=M;S.B=up;M.A=s1+1;M.B=koGate(C,K,s1,x0,x1);T=S;rest=koDoor(h,C,zs,s1,rest);for(const i of [0,1,2,3])J.push([s1,i|4,s1+1,i,.35]);Hd.push([s1+1,5,.12],[s1+1,7,.12]);}
  const pf=[],db=[];for(const x of [-1.4,1.4])pf.push([cx+x,y0,pz-1.4],[cx+x,y0,pz+1.4]);for(const x of [-6,0,6])pf.push([cx+x,H-1.6,a],[cx+x,H-1.6,b]);
  for(let i=0;i<12;i++){const u=i<5;db.push([cx+r(-1.6,1.6)*(u?1:4),u?r(1,3):H-r(.5,2.5),pz+(u?r(-1.5,1.5):r(-4,4)),r(.5,1.6),r(.25,.6),r(.4,1.3),dx*r(1,5)+r(-2.5,2.5),r(-1,4),dz*r(1,4)+r(-2.5,2.5),_rk.setRGB(.60,.59,.56).clone()]);}
  return {C,T,J,H:Hd,sol,ends:koHwEnds(K),crumb,rest,md:[xa-.6,xb+.5,z0+.1,z1-.1,.8],ex:2.3,puff:pf,deb:db,lt:.85};}
// 階段の看板：前は、上り口の門が立ったまま残り、道の上の入り口は、うしろの板だけがかたむいて、看板の絵が宙に残った。乱数（R・r）は使わない（前の版の相方やセーブと、がれきの形がずれないように）
// 上り口の門：階段から離れて、人が来る側（z の小さい側）へばったり倒れる。看板の絵は下になる
function koGate(C,K,s1,x0,x1){const z=K.zs,k=K.i%3-1;C.push({b:[x0,x1,0,3.42,z-.2,z-.03],g:[0,0,0,0,0,0,0,0],tp:[.12*k,-2.5],w:.10*k,d:0});const N=koPl([0,0,1],[0,0,z-.03]);N.A=s1;N.B=C.length-1;return N;}
// 道の上の入り口（柱 2 本と板）：道の側へ根もとから倒れて、道の上に寝る。看板の絵（柱と板の面より外にある）は、板の中へ入って見えなくなる
function koDoor(h,C,zs,s1,ln){const xl=h.xa+.22,y0=h.H+.1,t=1.45,k=Math.cos(t),s=Math.sin(t);return (c,P,N,i)=>{const x=P[i]-xl,z=P[i+2]-zs;if(c>=s1||x<-.2||x>.2||z<15.8||z>18.75)return ln(c,P,N,i);const u=Math.abs(x)>.105?0:x,y=P[i+1]-y0,nx=N[i],ny=N[i+1];P[i]=xl+u*k+y*s;P[i+1]=y0+y*k-u*s;N[i]=nx*k+ny*s;N[i+1]=ny*k-nx*s;};}
// 橋脚が無くなった：両どなりの渡した区間も落ちる
function koHwNext(K,Q){for(const k of [K.k-1,K.k+1]){const q=K.h.K[k];if(q&&!q.st)Q.push([rand(.22,.45),q,{x:K.x+rand(-3,3),z:K.pz}]);}}
// 壊れた区間の、足場、弾をさえぎる板、残った側の切れ口を直す
function koHwGone(K){const h=K.h,I=[];let a=null;for(let k=0;k<=h.n;k++){const up=k<h.n&&koHwUp(k);if(up&&a===null)a=h.Z[k];if(!up&&a!==null){I.push([a,h.Z[k]]);a=null;}}
  const s=h.sl[0],d=h.br[0],old=new Set(h.dk||[s]);h.dk=I.map(([a,b])=>({minX:s.minX,maxX:s.maxX,minZ:a,maxZ:b,y0:s.y0,top:s.top}));SLABS=SLABS.filter(q=>!old.has(q)&&!(h.sl.includes(q)&&q.maxZ>K.z0&&q.minZ<K.z1)).concat(h.dk);d.plats=h.dk.map(q=>({minX:q.minX,maxX:q.maxX,minZ:q.minZ,maxZ:q.maxZ,top:h.H}));
  for(const b of h.br)if(b!==d&&b.c.z>K.z0&&b.c.z<K.z1)b.alive=false;
  if(h.wall){for(const b of h.wall)if(b.body&&PHYS){PHYS.remove(b.body);b.body=null;}h.wall=null;}
  const E=h.end||(h.end={});for(const [k,z,o] of [[K.k-1,K.z0,1],[K.k+1,K.z1,-1]]){const id=k+'/'+o,mine=K.k+'/'+-o;if(E[mine]){worldGroup.remove(E[mine]);E[mine].geometry.dispose();E[mine]=null;}if(koHwUp(k)&&!E[id])E[id]=koHwEnd(h,z,o);}}
// 残った側の切れ口：床の断面、中が空のけた、たれ下がった鉄筋
function koHwEnd(h,z,o){const K=ruKit((z*31+o*7)|0),N=koPl([0,0,1],[0,0,z+o*.004]);for(const [b,k,bp] of koHwSol(h,z-1,z+1)){const P=koSec(b,N,[]);if(P)koFace(K,P,[0,0,o],null,k,bp*.7);}for(let i=0;i<9;i++){const x=h.cx+K.r(-7.4,7.4),y=h.H-K.r(.1,.7),l=K.r(.4,1.3);K.rod([[x,y,z-o*.05],[x+K.r(-.1,.1),y-l*.12,z+o*l*.5],[x+K.r(-.3,.3),y-l*.65,z+o*l*.75]],.016,K.rust());}
  const q=K.out(),g=new THREE.BufferGeometry(),C=new Uint8Array(q.n*4),by=v=>v<0?0:v>=2?255:v*127.5;for(let i=0;i<q.n;i++)for(let e=0;e<4;e++)C[i*4+e]=e<3?by(q.C[i*5+e]):q.C[i*5+3];g.setAttribute('position',new THREE.BufferAttribute(q.P,3));g.setAttribute('normal',new THREE.BufferAttribute(q.N,3));g.setAttribute('rU',new THREE.BufferAttribute(q.U,2));g.setAttribute('rC',new THREE.BufferAttribute(C,4,true));g.setIndex(new THREE.BufferAttribute(q.I,1));
  const m=shade(new THREE.Mesh(g,RUM),false,true);worldGroup.add(m);return m;}
