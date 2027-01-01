// ================= 森と渓谷の下草、街の歩道の植えこみ =================
// 笹・しだ・茂み・野の花・背の高い草を、カメラのまわりだけに生やす。12 m の升目ごとに、場所から決まる乱数で置き方を決めるので、いつ来ても、どの端末でも、同じ所に同じ草がある。
// 車両が通った所は倒れる（vtFlat、part_rut.js）。描くのは見えている升目の分だけ。遠くの分は、だんだん小さくして消す。形と絵は part_leaf.js の低い草木（lfc）で、種類ごとに 1 回で描く。当たり判定も影もない
// 生える所：道・野営地・岩・川には生やさない。笹は大きなむらの濃い所にまとまり、しだは木かげと落ち葉の上、茂みは草と落ち葉の境目、花は草地
// 街（都市・高層・港）では、歩道のきわの帯（地面の絵。part_petal.js の ptlBed）の上に、刈りこんだつつじと、りゅうのひげを生やす。帯 1 本を升目 1 つとして、同じしくみで描く
const UND={T:12,ok:false,Q:new Map(),K:null,KF:null,KC:null,O:null,B:null,x:1e9,z:1e9,yaw:9,k:1};
const unS=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v);};
// r 届く所、n いちばん多い数（スマホ・VR、PC）、s 大きさ
function unMesh(D){return D.map(([g,r,n,m])=>{n=MOB||QUEST?n:m;const im=new THREE.InstancedMesh(g,TREEX.leafMats[3],n);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);im.instanceColor.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;im.matrixAutoUpdate=false;im.receiveShadow=true;im.castShadow=false;im.count=0;im.visible=false;im.userData.vrOwn=true;im.vrId=true;scene.add(im);return {im,r,n,c:0};});}
function unInit(city){if(city)return UND.KC||(UND.KC=unMesh([[bdMound(false),60,90,190],[bdMound(true),60,60,120],[bdTuft(),24,260,520]]));if(UND.KF)return UND.KF;
  // 升目を、近い順に並べておく
  const O=UND.O=[],R=5;for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++)O.push([i,j,Math.hypot(i,j)]);O.sort((a,b)=>a[2]-b[2]);
  return UND.KF=unMesh([[lfBush(.95,true),46,230,420],[lfFern(.95,7),32,120,260],[lfBush(.85),58,70,120],[lfTuft('flower',.85,.62,2),28,110,220],[lfTuft('grass',.95,.86,2),36,150,300]]);}
function unBuild(){UND.ok=false;UND.Q.clear();for(const K of [UND.KF,UND.KC])if(K)for(const k of K){k.im.count=0;k.im.visible=false;}
  const city=MAPTYPE==='city'||MAPTYPE==='highrise'||MAPTYPE==='port',wild=NXG.on&&NXG.D&&(MAPTYPE==='forest'||MAPTYPE==='gorge');if(!city&&!wild)return;UND.K=unInit(city);UND.B=city?bdList():null;UND.x=1e9;UND.k=LITE2?.55:1;UND.ok=true;}
// 升目 1 つ分：種類ごとに [x, y, z, 向き, 大きさ, 赤, 緑, 青] を並べた物
function unTile(i,j){const T=UND.T,L=[[],[],[],[],[]],D=NXG.D,N=NXG.N,S=MAP+60,k=N/(2*S),go=MAPTYPE==='gorge',E=MAP-5,C=1.2,n=T/C,x0=i*T,z0=j*T,B=[];
  for(const b of buildings)if(b.maxX>x0-1&&b.minX<x0+T+1&&b.maxZ>z0-1&&b.minZ<z0+T+1)B.push(b);
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){const I=i*n+a,J=j*n+b,x=(I+gsH(I,J,21))*C,z=(J+gsH(I,J,22))*C;if(Math.abs(x)>E||Math.abs(z)>E||x*x+z*z<30)continue;
    const e=(clamp((z+S)*k|0,0,N-1)*N+clamp((x+S)*k|0,0,N-1))*4;if(D[e]>30||(go&&Math.abs(x-riverX(z))<14))continue;
    const gr=D[e+1]/255,sh=D[e+2]/255,dry=D[e+3]/255,q=gsH(I,J,23),h=gsH(I,J,24),p=gsN(x*.042+31,z*.042+7)*.72+gsN(x*.15+3,z*.15+11)*.28,w=gsN(x*.11+60,z*.11+23);
    const sa=unS(.56,.68,p),V=.80+.36*h;let t=-1,s=1,c=0,y=-.03,d=1;
    if(q<sa*.74){t=0;s=.72+.50*gsH(I,J,25)*(.5+.5*sa);c=[.80+.20*dry,.86+.06*dry,.62];}
    else{const u=gsH(I,J,26),f=(1-gr)*(.05+.62*sh+.26*unS(.55,.75,w))*(1-sa),g=4*gr*(1-gr)*.050+.012*(1-gr),o=gr*(.02+.42*unS(.60,.78,w)),v=gr*(.05+.16*unS(.45,.70,1-w));
      if(u<f){t=1;s=.55+.65*h;c=[.94,1,.86];}else if(u<f+g){t=2;s=.62+.75*h*h;c=[1+.12*dry,1,.90];}else if(u<f+g+o){t=3;s=.70+.55*h;c=[1,1,1];}else if(u<f+g+o+v){t=4;s=.70+.60*h;c=[1+.30*dry,1+.04*dry,.88-.12*dry];}else continue;}
    if(B.length&&B.some(m=>x>m.minX-.3&&x<m.maxX+.3&&z>m.minZ-.3&&z<m.maxZ+.3))continue;
    const m=V*(1-.45*sh);L[t].push(x,groundY(x,z)+y,z,gsH(I,J,27)*6.2832,s,m*c[0],m*c[1],m*c[2]);}
  return L.map(q=>new Float32Array(q));}
// 毎コマ。カメラが 2 m 動くか、向きが変わったときだけ、並べ直す
function unFrame(on,ph){const U=UND,B=U.B;if(!U.K)return;if(!on||!U.ok||(!ph&&VRC.detail<30)){for(const k of U.K)k.im.visible=false;return;}
  const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;_vd.set(0,0,-1).applyQuaternion(camera.quaternion);const yaw=Math.atan2(_vd.x,_vd.z),st=Math.abs(_vd.y)>.7;
  if(Math.hypot(cx-U.x,cz-U.z)<2&&Math.abs(wrapPi(yaw-U.yaw))<.14&&st===U.st&&Math.abs(cy-U.y)<3)return;U.x=cx;U.y=cy;U.z=cz;U.yaw=yaw;U.st=st;
  const T=U.T,fx=Math.sin(yaw),fz=Math.cos(yaw),ha=ph?Math.min(1.5,Math.atan(Math.tan(camera.fov*.00873)*camera.aspect)+.24):1.28,cw=st?-2:Math.cos(ha),i0=Math.floor(cx/T),j0=Math.floor(cz/T),K=U.K,up=Math.max(0,cy-groundY(cx,cz)-4)*1.5,fl=VTF.n;for(const k of K)k.c=0;
  if(B){for(const q of B)q[3]=Math.hypot(q[0]-cx,q[1]-cz);B.sort((a,b)=>a[3]-b[3]);}
  // h は、升目のまん中から角まで
  const h=B?15.4:8.6;for(const q of B||U.O){const i=i0+q[0],j=j0+q[1],mx=B?q[0]-cx:(i+.5)*T-cx,mz=B?q[1]-cz:(j+.5)*T-cz,md=B?q[3]:Math.hypot(mx,mz);if(md>(B?75:66)){if(B)break;continue;}if(md>h*1.9&&mx*fx+mz*fz<md*cw-h)continue;const key=B?q[4]:i*4096+j;let L=U.Q.get(key);if(!L)U.Q.set(key,L=B?bdTile(q):unTile(i,j));
    for(let t=0;t<K.length;t++){const A=L[t],k=K[t],R=k.r*U.k*(ph?1:.72)-up,M=k.im.instanceMatrix.array,C=k.im.instanceColor.array;if(md-h>R)continue;
      for(let o=0;o<A.length&&k.c<k.n;o+=8){const dx=A[o]-cx,dz=A[o+2]-cz,d=Math.sqrt(dx*dx+dz*dz);if(d>R||(d>2.5&&dx*fx+dz*fz<d*cw-1.2))continue;const s=A[o+4]*(1-unS(R*.72,R,d)*.85),c=Math.cos(A[o+3])*s,q=Math.sin(A[o+3])*s,p=k.c*16,v=k.c*3;
        M[p]=c;M[p+1]=0;M[p+2]=-q;M[p+3]=0;M[p+4]=0;M[p+5]=fl&&vtFlat(A[o],A[o+2])?s*.2:s;M[p+6]=0;M[p+7]=0;M[p+8]=q;M[p+9]=0;M[p+10]=c;M[p+11]=0;M[p+12]=A[o];M[p+13]=A[o+1];M[p+14]=A[o+2];M[p+15]=1;C[v]=A[o+5];C[v+1]=A[o+6];C[v+2]=A[o+7];k.c++;}}}
  if(U.Q.size>420)U.Q.clear();
  // Quest は、出撃の用意の間に、まだ見えていない種類も 1 つ（大きさ 0 で）描いて、計算式を先に作る（下草の無い所から始まる作戦で、初めて見えた瞬間に止まった）
  for(const k of K){const m=k.im;if(!k.c&&VR.warm>0){m.instanceMatrix.array.fill(0,0,16);k.c=1;}m.count=k.c;m.visible=k.c>0;if(k.c){m.instanceMatrix.updateRange.count=k.c*16;m.instanceMatrix.needsUpdate=true;m.instanceColor.updateRange.count=k.c*3;m.instanceColor.needsUpdate=true;}}}
// ---- 街の歩道の植えこみ
// 刈りこんだつつじ：まん中に、葉の絵を貼った角の丸い箱（向こうが透けないように）。まわりに葉の札、上に小枝と花
function bdMound(fl){const G=lfNew(),rnd=mulberry32(fl?1291:877),R=(a,b)=>a+rnd()*(b-a),Y=new V3(0,1,0),A=.94,H=.42,W=.52,M=14,N=3,o=G.P.length/3;
  const sf=(k,e)=>{const q=e*Math.pow(k.x**4+k.y**4+k.z**4,-.25);return new V3(k.x*q*A,k.y*q*H,k.z*q*W);};
  for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const p=i/N*1.5708,t=j/M*6.2832,k=new V3(Math.cos(t)*Math.cos(p),Math.sin(p),Math.sin(t)*Math.cos(p)),c=sf(k,.93),e=.46+.34*c.y/H;G.P.push(c.x,c.y-.02,c.z);k.y+=.3;k.normalize();G.N.push(k.x,k.y,k.z);G.U.push(...lfR('hedge',j&1?.75:.27,i&1?.74:.32));G.C.push(e,e,e*.92);if(i<N&&j<M){const a=o+i*(M+1)+j,b=a+M+1;G.I.push(a,b,b+1,a,b+1,a+1);}}
  const n=HQN?60:40;for(let i=0;i<n;i++){const y=1-(i+.5)/n*.96,a=i*2.39996+R(-.3,.3),s=Math.sqrt(1-y*y),k=new V3(Math.cos(a)*s,y,Math.sin(a)*s),c=sf(k,R(.95,1.03)),g=new V3(k.x+R(-.22,.22),k.y+R(-.05,.3),k.z+R(-.22,.22)).normalize(),q=R(0,6.283),h=new V3().crossVectors(g,Math.abs(g.y)>.9?new V3(1,0,0):Y).normalize(),w=new V3().crossVectors(g,h),d=h.clone().multiplyScalar(Math.cos(q)).addScaledVector(w,Math.sin(q)),S=R(.34,.47),b=R(.86,1.12)*(.64+.36*c.y/H);
    G.q('hedge',c,d,new V3().crossVectors(g,d),S,S,new V3(k.x,k.y+.35,k.z).normalize(),[b,b*1.02,b*.90],false,i&1);}
  for(let i=0;i<8;i++){const a=R(-.8,.8),s=R(.18,.28),b=R(.95,1.2);G.q('twig',new V3(((i+R(0,1))/8-.5)*A*1.6,H-s*.5,R(-.6,.6)*W),new V3(R(-.3,.3),1,R(-.3,.3)).normalize(),new V3(Math.cos(a),0,Math.sin(a)),s,s,new V3(R(-.4,.4),.8,R(-.5,.5)).normalize(),[b*.8,b*.84,b*.7],true,i&1);}
  if(fl)for(let i=0;i<34;i++){const y=1-(i+.5)/34*.86,a=i*2.39996+1.1+R(-.6,.6),s=Math.sqrt(1-y*y),k=new V3(Math.cos(a)*s,y,Math.sin(a)*s),c=sf(k,R(1.02,1.09)),g=new V3(k.x+R(-.35,.35),k.y+R(0,.5),k.z+R(-.35,.35)).normalize(),q=R(0,6.283),h=new V3().crossVectors(g,Math.abs(g.y)>.9?new V3(1,0,0):Y).normalize(),w=new V3().crossVectors(g,h),d=h.clone().multiplyScalar(Math.cos(q)).addScaledVector(w,Math.sin(q)),S=R(.13,.26),b=R(.80,1.05);
    G.q('bloom',c,d,new V3().crossVectors(g,d),S,S,new V3(k.x,k.y+.5,k.z).normalize(),[b*.95,b*.34,b*.60],false,i&1);}
  return G.geo();}
// りゅうのひげ：草の株の、穂のない下の方だけを使った低い札
function bdTuft(){const G=lfNew();for(let a=0;a<2;a++){const q=a*1.5708+.3,b=G.P.length/3;for(const [s,t] of [[-1,0],[1,0],[1,1],[-1,1]]){G.P.push(Math.cos(q)*s*.25,-.02+t*.24,Math.sin(q)*s*.25);G.N.push(0,1,0);G.U.push(...lfR('grass',.5+.5*s,t*.58));const e=.55+.45*t;G.C.push(e,e,e);}G.I.push(b,b+1,b+2,b,b+2,b+3);}return G.geo();}
// 帯の一覧：[まん中の x, z, 向き（0 は z に長い、1 は x に長い）, 距離, 番号]。細い道の両側だけ（ptlBed と同じ場所。23〜54 m）
function bdList(){const L=[],E=MAPTYPE==='port'?GN-3:GN;for(let i=1;i<GN;i++){if(art(i))continue;for(let j=0;j<GN;j++)for(const u of [3.9,16.1]){const a=ORG+PITCH*i+u,b=ORG+PITCH*j+38.5;if(i<=E)L.push([a,b,0,0,L.length]);if(j<E)L.push([b,a,1,0,L.length]);}}return L;}
// 帯 1 本分：[花のないつつじ, 花のつつじ, りゅうのひげ]。つつじは数株ずつ続けて植え、間をあける。自転車・自動販売機・階段の所はあける
function bdTile([X,Z,d]){const L=[[],[],[]],ob=[],near=(x,z)=>ob.some(o=>(x-o[0])**2+(z-o[1])**2<o[2]);
  for(const [n,r] of [['bike',1.6],['vendA',1.5],['vendB',1.5]])if(BK[n])for(const t of BK[n].items)if(Math.abs(t.x-X)<(d?18:3)&&Math.abs(t.z-Z)<(d?3:18))ob.push([t.x,t.z,r*r]);
  const at=(u,v)=>d?[X+v,Z+u]:[X+u,Z+v],bad=(x,z,r)=>x<ORG+2||z<ORG+2||VR.st&&vstAt(x,z,r)||buildings.some(b=>x>b.minX-r&&x<b.maxX+r&&z>b.minZ-r&&z<b.maxZ+r),M=[];
  const I=Math.round(X*2),J=Math.round(Z*2),fl=gsN(X*.021+9,Z*.021+4)>.50;
  for(let v=-14.4;v<14.6;v+=1.62){const i=Math.round(v*5),[x,z]=at((gsH(I+i,J,41)-.5)*.10,v+(gsH(I,J+i,42)-.5)*.12);if(gsN((d?x:z)*.17+I*.37,J*.29+5)<.40||near(x,z)||bad(x,z,.9))continue;const s=.90+.22*gsH(I+i,J+i,43),m=.80+.34*gsH(I-i,J,44);L[fl&&gsH(I,J-i,45)<.86?1:0].push(x,.012,z,(d?0:1.5708)+(gsH(I,J+i,46)<.5?3.1416:0)+(gsH(I+i,J,47)-.5)*.10,s,m,m*.98,m*.88);M.push([x,z]);}
  for(let v=-14.9,k=0;v<15;v+=.36)for(let e=-1;e<2;e++,k++){const [x,z]=at(e*.42+(gsH(I+k,J,51)-.5)*.30,v+(gsH(I,J+k,52)-.5)*.34);if(gsH(I+k,J+k,53)>(e?.72:.55)||gsN(x*.31+70,z*.31+12)<.36||M.some(q=>Math.abs((d?x:z)-(d?q[0]:q[1]))<(e?.62:.95))&&!(e&&gsH(I-k,J,54)<.30)||bad(x,z,.3))continue;const m=.62+.40*gsH(I,J-k,55);L[2].push(x,.01,z,gsH(I-k,J+k,56)*6.2832,.70+.55*gsH(I-k,J-k,57),m*.80,m*.98,m*.62);}
  return L.map(q=>new Float32Array(q));}
if(!QUEST&&!gsFn)gsFn=unBuild; // 画質「低」のスマホは、足もとの草がないので、下草だけを作る（ほかは gsBuild と gsFrame の中から呼ぶ）
