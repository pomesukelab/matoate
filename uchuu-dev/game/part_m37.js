// ================= 作戦 37「門」 =================
// 夜の市街地。停電した大通りを、避難する人の列が、北の塀の大きな鉄の門へ歩いていく。三人に一人が、足もとを照らす小さな灯りを持っている。門の上から見ると「灯りの川」になる
// 虫がそばに立つと、人はしゃがんで灯りをかくす。川に、暗い切れ目ができる。切れ目のある所に虫がいる、と読む作戦
// 零時に「門を閉めろ」と命令が来る。「歌」の操作が、門の上の操作箱のそばで「閉門」になる（2 回押しで決まる）。いつ閉めても作戦成功で、通した人数だけが変わる。閉めなければ、夜明けまで続く
// 二時四十五分から弾が足りない（入れかえに使う弾倉の残り M37B.am）。列の人が、弾の箱を手から手へ渡して、門まで運んでくる。列が止まっている所では、箱も止まる
// 北は -z。門は、大通り（x 0〜20）が街を囲む塀（z=-280.6）に突き当たる所。塀の一部なので、31 番の門と同じく、こわれない
const M37L=[];/*M37L*/
// 門：X まん中、H 通路の高さ、Z0・Z1 通路の北と南のふち、X0・X1 両はし、ST 階段の段数（1 段 SH×SD）、BX 操作箱。列：N 人、P 1 段あたりに数える人数（見えるのは 4 人）、Q 段の数、R 輪の段数、A0 始めにもう外にいる段、N0 始めの人数、G 間、V 速さ、S1 門を出た所、GS 閉めたときの先頭、SE 見えなくなる所
// 時計：HR 1 時間の秒、T 段階の時刻（零時、一時、二時四十五分、四時半、五時）。LIM 外へ抜けてよい虫の数、NU 虫の数（難しさごと）、CZ 大通りと交わる道のまん中、HA しゃがんでから、身をかがめて進み始めるまでの秒と、その速さ
const M37C={X:10,H:9,Z0:-278.6,Z1:-275,X0:-4.5,X1:24.5,ST:25,SH:.36,SD:.55,BX:[11.8,-278.0],N:18000,P:44,N0:1280,Q:447,R:230,A0:67,G:1.75,V:2,S1:280,GS:273.6,SE:397,HR:70,T:[35,105,227.5,325,385],LIM:[34,26,20,16,13],NU:[.55,.75,1,1.2,1.45],CZ:[-270,-214,-158,-102,-46],HA:[5,.6]};
// 大きな群れ：[時計の秒, 道（CZ の番号）, 側（0 西、1 東、2 両方）, 数]
const M37G=[[24,2,0,9],[62,1,1,13],[96,3,2,16],[128,2,2,18],[162,1,0,18],[194,4,2,20],[226,2,2,20],[258,1,2,22],[288,3,1,20],[312,1,2,22],[331,2,2,26]];
const M37B={up:0,C:null,V:[],fr:0,am:0},M37O=-40; // M37O：地面の明るさの絵（512m 四方）を、北へずらす m（門まで入れる）
function m37Is(){const m=MISSIONS[stageIdx];return !!(m&&m.sk===37);}
// ---- 絵（fp/nu/mon.webp。作り方は asset/town/mon.py）の範囲。[左,上,右,下] 画素、64 画素＝1m
const M37T={dl:[0,0,512,432],dr:[512,0,1024,432],gir:[0,432,512,496],thin:[512,432,1024,464],yel:[512,464,1024,496],grid:[0,496,512,624],chk:[512,496,1024,624],con:[0,624,400,1024],sign:[402,626,1022,722],tape:[402,726,1022,770],n0:[402,774,552,974],n1:[556,774,706,974],n2:[710,774,860,974],n3:[864,774,1022,974],ammo:[402,978,1022,1022]};
function m37Mat(){return m37Mat.m||(m37Mat.m=(()=>{const m=new THREE.MeshStandardMaterial({map:ptImg('fp/nu/mon.webp','#565d58'),vertexColors:true,roughness:.78,metalness:.06,envMapIntensity:.5});m.userData.vrPlain=false;m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>','vec3 mKr=gl_FragColor.rgb;\n#include <fog_fragment>\n gl_FragColor.rgb=mix(mKr,gl_FragColor.rgb,smoothstep(.02,.3,vColor.r));');};m.customProgramCacheKey=()=>'m37h';return m;})());} // 出口の奥（点の色が暗い所）には、もやを重ねない
// 形をためる入れ物（part_m34.js の m34Bd）に、帯の絵を 64 画素＝1m で くり返して貼る面 pl と、箱 bx を足す。pl：A 左上、u 右、v 下の向き、w・h 大きさ、R 絵の範囲
function m37Bd(){const G=m34Bd();
  G.pl=(A,u,v,w,h,R,k,fit)=>{const RW=(R[2]-R[0])/64,RH=(R[3]-R[1])/64,a=fit?1:Math.max(1,Math.ceil(w/RW-.01)),one=fit||h<=RH*1.35,b=one?1:Math.ceil(h/RH-.01);for(let i=0;i<a;i++)for(let j=0;j<b;j++){const s0=fit?0:i*RW,s1=fit?w:Math.min(w,s0+RW),t0=one?0:j*RH,t1=one?h:Math.min(h,t0+RH),p=(s,t)=>[0,1,2].map(e=>A[e]+u[e]*s+v[e]*t);G.q(p(s0,t0),p(s0,t1),p(s1,t1),p(s1,t0),[R[0],R[1],fit?R[2]:R[0]+(s1-s0)*64,one?R[3]:R[1]+(t1-t0)*64],k==null?1:k);}};
  G.bx=(x0,x1,y0,y1,z0,z1,R,k,o)=>{o=o||{};const s=o.skip||'',X=x1-x0,Y=y1-y0,Z=z1-z0,K=k==null?1:k,T=o.top||R,e=o.end||R;
    if(!s.includes('Z'))G.pl([x0,y1,z1],[1,0,0],[0,-1,0],X,Y,R,K);if(!s.includes('z'))G.pl([x1,y1,z0],[-1,0,0],[0,-1,0],X,Y,R,K*.9);if(!s.includes('x'))G.pl([x0,y1,z0],[0,0,1],[0,-1,0],Z,Y,e,K*.92);if(!s.includes('X'))G.pl([x1,y1,z1],[0,0,-1],[0,-1,0],Z,Y,e,K*.92);
    if(!s.includes('Y'))G.pl([x0,y1,z0],[1,0,0],[0,0,1],X,Z,T,K*1.05);if(!s.includes('y'))G.pl([x0,y0,z1],[1,0,0],[0,0,-1],X,Z,T,K*.5);};return G;}
// ---- 門の形：コンクリートの柱 2 本、扉のレール、鉄の足場の通路（手すり付き）、両わきの階段、札、はり紙の板
const m37Sy=d=>M37C.H-d*M37C.SH/M37C.SD; // 階段の高さ。d：通路のはしからの m
function m37Gate(){const C=M37C,T=M37T,H=C.H,G=m37Bd(),TH=[432,464],YE=[464,496],z0=C.Z0,z1=C.Z1,be=(a,b,w,h,t,k,e)=>G.beam(a,b,w,h,t,t,k,e);
  for(const [a,b] of [[-.6,2.4],[17.6,20.6]]){G.bx(a,b,0,H+1.15,-282.6,z0,T.con,.95,{skip:'y'});G.bx(a-.05,b+.05,.05,.75,-282.65,z0+.05,T.tape,.9,{skip:'yY',end:T.tape});G.bx(a-.12,b+.12,H+1.15,H+1.33,-282.72,z0+.02,T.gir,.95);}
  G.bx(2.4,17.6,7.3,H-.07,-281.4,-279.2,T.con,.8);G.bx(-5.8,25.8,6.78,7.28,-278.6,-278.24,T.gir,1);
  // 通路：あみ目の床、前と後ろのけた、横のけた
  G.bx(C.X0,C.X1,H-.06,H,z0,z1,T.gir,.85,{top:T.grid,skip:'xXzZ'});G.bx(C.X0,C.X1,H-.9,H+.02,z1-.16,z1,T.gir,1);G.bx(C.X0,C.X1,H-.9,H+.02,z0,z0+.16,T.gir,.9);for(let i=0;i<=8;i++){const x=C.X0+.1+(C.X1-C.X0-.2)*i/8;be([x,H-.42,z0+.16],[x,H-.42,z1-.16],.12,.62,TH,.7);}
  for(const x of [-4.2,1.55,18.45,24.2]){be([x,0,-275.2],[x,H-.9,-275.2],.32,.32,TH,.95);G.bx(x-.34,x+.34,0,.07,-275.54,-274.86,T.gir,.8);}
  for(const [a,b] of [[-4.2,1.55],[18.45,24.2]]){be([a,.6,-275.2],[b,7.9,-275.2],.09,.09,TH,.9);be([a,7.9,-275.24],[b,.6,-275.24],.09,.09,TH,.9);be([a,4.25,-275.2],[b,4.25,-275.2],.12,.16,TH,.9);}
  // 手すり：前は端から端まで。後ろは柱の間。階段の口はあける
  const rail=(x0,z,x1,zz)=>{const L=Math.hypot(x1-x0,zz-z),n=Math.max(1,Math.round(L/2.1));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,w=z+(zz-z)*i/n;be([x,H,w],[x,H+1.08,w],.055,.055,YE,.95);}for(const y of [1.08,.56])be([x0,H+y,z],[x1,H+y,zz],.055,.055,YE,1);be([x0,H+.09,z],[x1,H+.09,zz],.02,.16,YE,.8);};
  rail(C.X0+.03,z1-.04,C.X1-.03,z1-.04);for(const [a,b] of [[C.X0+.03,-.6],[2.4,17.6],[20.6,C.X1-.03]])rail(a,z0+.04,b,z0+.04);for(const x of [C.X0+.03,C.X1-.03])rail(x,-276.42,x,z1-.04);
  // 階段
  for(const s of [-1,1]){const e=s<0?C.X0:C.X1,L=C.ST*C.SD,at=(d,y,z)=>[e+s*d,m37Sy(d)+y,z];for(let i=0;i<C.ST;i++){const d=(C.ST-1-i)*C.SD,a=e+s*d,b=e+s*(d+C.SD),y=C.SH*(i+1);G.bx(Math.min(a,b)-.02,Math.max(a,b)+.02,y-.05,y,-278.2,-276.5,T.thin,.9,{top:T.chk});}
    for(const z of [-278.24,-276.46]){be(at(0,-.16,z),at(L,-.16,z),.06,.34,TH,.95);for(const y of [1.02,.54])be(at(0,y,z),at(L-.2,y,z),.05,.05,YE,1);for(let d=.3;d<L;d+=2.2)be(at(d,-.05,z),at(d,1.02,z),.05,.05,YE,.95);be(at(6.6,-.3,z),[e+s*6.6,0,z],.16,.16,TH,.85);}be(at(6.6,-.3,-278.24),at(6.6,-.3,-276.46),.14,.2,TH,.7);}
  // 列のわきの板：はり紙と、家族の伝言板（2 枚組）
  for(const [x,z,s,R,Q] of [[2.7,-266.4,1,T.n0,T.n1],[17.3,-263.2,-1,T.n3,T.n2],[17.3,-256.4,-1,T.n1,T.n3]]){const a=[0,0,-s],u=w=>[x+s*.05,2.15,z+s*(1.32-w)];G.pl(u(0),a,[0,-1,0],1.28,1.7,R,1,1);G.pl(u(1.36),a,[0,-1,0],1.28,1.7,Q,1,1);G.bx(x-.045,x+.045,.4,2.2,z-1.36,z+1.36,T.gir,.55,{skip:s>0?'X':'x'});for(const k of [-1,1])be([x,0,z+k*1.2],[x,2.3,z+k*1.2],.07,.07,TH,.8);}
  return G.geo();}
// 大きな緑の札。停電の街で、ここだけ内側から光る
function m37Fuda(){const G=m37Bd(),H=M37C.H,z=M37C.Z1+.14,T=M37T;G.pl([4.95,H-.98,z],[1,0,0],[0,-1,0],10.1,1.56,T.sign,1,1);const a=m37Bd();a.bx(4.85,15.15,H-2.62,H-.90,z-.14,z-.01,T.gir,.8,{});return [G.geo(),a.geo()];}
// 列が出てくる、地下駐車場の出口（大通りの東のわき）。奥ほど暗い
function m37Deguchi(){const G=m37Bd(),T=M37T,X0=23.4,X1=31.6,z0=-23.4,z1=-12.6,Y=3.9,n=6,kk=i=>[.9,.5,.24,.10,.03,.006,.0][i];
  G.bx(X0,X1,0,Y+1.1,z0-.9,z0,T.con,.95,{skip:'yZ'});G.bx(X0,X1,0,Y+1.1,z1,z1+.9,T.con,.95,{skip:'yz'});G.bx(X0,X1,Y,Y+1.1,z0,z1,T.con,.95,{skip:'yzZ',end:T.con});
  G.pl([X0-.03,Y+.52,z0-.9],[0,0,1],[0,-1,0],z1-z0+1.8,.5,T.tape,1);for(const [a,b] of [[z0-.9,z0],[z1,z1+.9]])G.pl([X0-.03,2.6,a],[0,0,1],[0,-1,0],.9,.7,T.tape,.9);G.pl([X0-.04,3.3,z1+.06],[0,0,1],[0,-1,0],.8,1.06,T.n1,1,1);
  for(let i=0;i<n;i++){const a=X0+(X1-X0)*i/n,b=X0+(X1-X0)*(i+1)/n,p=kk(i),q=kk(i+1),w=(b-a)*64,t=[0,624,w,624+Y*64];G.q([a,Y,z0],[a,0,z0],[b,0,z0],[b,Y,z0],t,[p,p*.8,q*.8,q]);G.q([b,Y,z1],[b,0,z1],[a,0,z1],[a,Y,z1],t,[q,q*.8,p*.8,p]);for(const [c,d] of [[z0,-18],[-18,z1]]){G.q([a,.045,c],[a,.045,d],[b,.045,d],[b,.045,c],[0,624,w,624+(d-c)*64],[p*.8,p*.8,q*.8,q*.8]);G.q([a,Y,d],[a,Y,c],[b,Y,c],[b,Y,d],[0,624,w,624+(d-c)*64],[p*.6,p*.6,q*.6,q*.6]);}}
  G.q([X1,Y,z0],[X1,0,z0],[X1,0,z1],[X1,Y,z1],[0,624,300,824],0);return G.geo();}
// ---- 街に置く（patch_sk.py が、目印の建物のすぐあとに呼ぶ）。m37Land は、それより前に、列の出口の区画を空ける
function m37Land(){LAND['5,4']='m37';}
function m37Zone(){blocked.push([4,16,-279,-14],[14,33,-26,-10],[-20,40,-279.8,-274]);}
function m37Gen(){const C=M37C,B=M37B,mt=m37Mat(),H=C.H,add=(g,n,m)=>{const o=shade(new THREE.Mesh(g,m||mt),true,true);o.name=n;worldGroup.add(o);return o;};
  add(m37Gate(),'mon37');add(m37Deguchi(),'deguchi37');const [a,b]=m37Fuda(),t=mt.map;add(b,'fudaW37');const f=add(a,'fuda37',m37Gen.f||(m37Gen.f=new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:new THREE.Color(1,1,1),emissiveIntensity:.62,vertexColors:true,roughness:.6})));f.castShadow=false;
  // 扉。左右へ 6 秒で動く（m37Tobira）
  B.dr=[T=>T.dl,T=>T.dr].map((k,i)=>{const G=m37Bd(),R=k(M37T);G.pl([-3.95,6.74,.1],[1,0,0],[0,-1,0],7.9,6.7,R,1,1);G.pl([3.95,6.74,-.1],[-1,0,0],[0,-1,0],7.9,6.7,M37T.dr,.8,1);G.bx(-3.95,3.95,.04,6.74,-.1,.1,M37T.gir,.8,{skip:'zZ',end:M37T.thin});const o=add(G.geo(),'tobira37');o.userData.cw=o.userData.ko=1;return o;});m37Tobira(0);
  // 床：通路と階段（bridges の足場）。通路の下の面は、弾とカメラのために SLABS にも入れる
  SLABS.push({minX:C.X0,maxX:C.X1,minZ:C.Z0,maxZ:C.Z1,y0:H-.9,top:H});bridges.push({mesh:null,plats:[{minX:C.X0,maxX:C.X1,minZ:C.Z0,maxZ:C.Z1,top:H}],alive:true,hp:Infinity,minX:C.X0-1,maxX:C.X1+1,minZ:C.Z0-1,maxZ:C.Z1+1,c:new V3(C.X,H,-276.8),fixed:true});
  for(const s of [-1,1]){const e=s<0?C.X0:C.X1,pl=[];for(let i=0;i<C.ST;i++){const d=(C.ST-1-i)*C.SD,p=e+s*d,q=e+s*(d+C.SD);pl.push({minX:Math.min(p,q),maxX:Math.max(p,q),minZ:-278.2,maxZ:-276.5,top:C.SH*(i+1)});}const x0=Math.min(e,e+s*C.ST*C.SD),x1=Math.max(e,e+s*C.ST*C.SD);bridges.push({mesh:null,plats:pl,alive:true,hp:Infinity,minX:x0-1,maxX:x1+1,minZ:-279.2,maxZ:-275.5,c:new V3((x0+x1)/2,H/2,-277.3),fixed:true});}
  // 当たり（見えない箱）：門の柱、足場の柱、出口の壁と天井と奥、板
  const box=(x0,x1,y0,y1,z0,z1)=>{solidBox((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,y1-y0,mt,y0).mesh.visible=false;};box(-.6,2.4,0,H+1.3,-282.6,C.Z0);box(17.6,20.6,0,H+1.3,-282.6,C.Z0);for(const x of [-4.2,1.55,18.45,24.2])box(x-.17,x+.17,0,H-.9,-275.37,-275.03);
  box(23.4,31.6,0,5,-24.3,-23.4);box(23.4,31.6,0,5,-12.6,-11.7);box(23.4,31.6,3.9,5,-23.4,-12.6);box(31.3,31.9,0,5,-23.4,-12.6);for(const [x,z] of [[2.7,-266.4],[17.3,-263.2],[17.3,-256.4]])box(x-.06,x+.06,0,2.2,z-1.36,z+1.36);
  rs(3701);addBuilding(43.6,-17,21,29,23);}
// 北の塀（塀、柵、ふち石）に、門の口をあける（part_m31.js の m31Edge と同じ物）。塀ぎわの物は片づけて、土のうと柵を、列の両わきに置く
function m37Mono(pp){for(const [n,u,d,y,r] of [['sbag',-9.2,18.4,.1,.9],['sbag',9.2,17.6,-.1,.9],['sbag',-12.6,16.2,.3,.9],['sbag',12.4,16.4,-.3,.9],['barr',-7.7,24.4,Math.PI/2,.5],['barr',-7.6,27.1,Math.PI/2+.06,.5],['barr',7.7,29.8,Math.PI/2-.05,.5],['barr',7.6,34.4,Math.PI/2,.5],['cone3',-7.4,31.2,.2,.5],['cone3',7.5,39.2,-.3,.5],['sup',-12.4,8.6,.2,.8],['sup',13.4,8.4,-.15,.8],['sup',15.9,8.1,.1,.8]])pp(n,u,d,y,r);}
// 扉の場所。k：0 開いている、1 閉まっている
function m37Tobira(k){const B=M37B,q=k*k*(3-2*k);B.dk=k;if(B.dr)B.dr.forEach((o,i)=>{o.position.set(i?21.75+(13.86-21.75)*q:-1.75+(6.14+1.75)*q,0,-278.42);o.updateMatrix();});}
// ---- 人の列。1 段に 4 人。段の場所は、始まりからの長さ K.s だけで決まる（相方へは 1 秒ごとに送る）。だれがどの段かは、番号だけで決まる
// 人の体を動かすのは、カメラに見えている近くの段だけ（K.on）。遠い段は、人影の板（m37Mure）と、灯りの点だけ
const _m37a=[0,0,0,0],_m37=[0,null,0,0],_m37d=new V3();
// 道：出口の奥から西へ 12m、左に曲がって（半径 5m）、大通りのまん中を北へ。o：[x, 高さ, z, 向き]。l は、進む向きの右へのずれ
function m37At(s,l,o){if(s<12){o[0]=27-s;o[2]=-18-l;o[3]=-Math.PI/2;}else if(s<19.854){const a=(s-12)/5,r=5-l;o[0]=15-Math.sin(a)*r;o[2]=-23+Math.cos(a)*r;o[3]=-Math.PI/2-a;}else{o[0]=10+l;o[2]=-3.146-s;o[3]=Math.PI;}o[1]=.03;return o;}
const m37S=(x,z)=>z<-22?-3.146-z:x>14?27-x:16; // 場所から、列の上の長さ
// 灯りを持つのは 3 人に 1 人くらい。lm：1 暖かい色、2 白、0 持たない。of：夜明けに、いつ自分で消すか
function m37Fill(q){const K=M37B.C,i=q%M37C.R,R=mulberry32(37001+q*13);K.sp[i]=.97+R()*.06;let pa=null;for(let f=0;f<4;f++){const p=K.Q[i][f],kid=pa&&!pa.ch&&R()<.16?1:0,n=smNew(370000+q*4+f,kid);Object.assign(p,n,{r:i,f,q,l0:kid?pa.l0+.52:(f-1.5)*1.45+(R()-.5)*.5,dr:kid?pa.dr+.05:(R()-.5)*.8,ta:.25+R()*.8,dl:R(),vs:0,ox:0,oz:0,tx:0,tz:0,qk:3,dk:0,bt:0,nb:99,cw:0,hk:0,ca:R()<.7?1:0,lt:0,lw:0,bc:R()*9,bo:0,s:0,hide:1,ch:null,pa:kid?pa:null,lm:kid?0:R()<.42?(R()<.8?1:2):0,lp:R()*6.28,ls:.34+R()*.2,of:.3+R()*.5});if(kid){pa.ch=p;pa.ca=0;p.ca=1;p.ta=pa.ta;}pa=kid?null:p;}}
function m37Put(p){m37At(p.s,p.l0,_m37a);p.x=_m37a[0]+p.ox;p.z=_m37a[2]+p.oz;p.y=_m37a[1];}
function m37Init(){const B=M37B,C=M37C,n=()=>new Float32Array(C.R),K=B.C={H:0,s:n(),w:n(),b:n(),c:n(),sp:n(),l:n(),on:new Uint8Array(C.R),Q:[],bl:0,bz:0};for(let i=0;i<C.R;i++){K.s[i]=C.SE-i*C.G;K.w[i]=C.V;K.l[i]=1;K.Q.push([{},{},{},{}]);m37Fill(i);}B.V=[];}
// 段の進み。前の段との間だけを見る。虫がそばにいる段（b）は止まって、灯りを消す。門が閉まったあと（v.cl）は、中の人が門の前で止まる
function m37Rows(dt){const K=M37B.C,C=M37C,v=SK.v;let ps=1e9,pv=0,n=0,bl=0,fr=0,fs=0;K.bz=0;for(let k=0;k<C.R;k++){const q=K.H+k,i=q%C.R;if(q>=C.Q)break;if(K.b[i]>0)K.b[i]-=dt;const s=K.s[i],no=K.b[i]>0,cr=no&&K.c[i]>C.HA[0]?C.HA[1]:0;K.c[i]=no?K.c[i]+dt:Math.max(0,K.c[i]-dt*3);let w;
     if(v.cl>0&&s<=C.GS+.3){const d=(fs?ps-C.G*.6:C.GS)-s;fs=1;w=no?cr:clamp(d*1.1,0,C.V);if(d<.02)w=0;}
     else{const g=k?ps-s-C.G:0;w=no?cr:C.V*K.sp[i]*(1+clamp((g-.15)*.4,0,.5));if(v.cl>0&&s<C.S1+14)w=Math.max(w,3.6);if(k&&g<2)w=Math.min(w,Math.max(0,pv+g*1.5));}
     K.w[i]+=clamp(w-K.w[i],-3.6*dt,1.3*dt);if(w===0&&K.w[i]<.01)K.w[i]=0;let e=s+K.w[i]*dt;if(v.cl>0&&s<=C.GS+.3)e=Math.min(e,C.GS+.28);K.s[i]=Math.min(C.SE+.4,e);ps=K.s[i];pv=K.w[i];K.l[i]+=clamp((no?0:1)-K.l[i],-3.2*dt,1.1*dt);
     if(no&&ps>2&&ps<C.S1){bl++;if(!K.bz)K.bz=ps;}if(ps>=C.S1)n++;else if(!fr)fr=clamp((ps-C.S1)/C.G+1,0,1)+1e-6;}
  K.bl=bl;const t=Math.min(C.Q,K.H+n)-C.A0;if(!SK.end&&!v.fz)v.n=Math.min(C.N,Math.max(v.n|0,C.N0+Math.floor(C.P*(Math.max(0,t)+(v.cl>0?0:fr)))));if(!NET.guest)while(K.H<C.Q&&K.s[K.H%C.R]>=C.SE)m37Next();}
function m37Next(){const C=M37C,K=M37B.C,i=K.H%C.R,t=(K.H+C.R-1)%C.R;K.H++;K.s[i]=Math.min(-1.8,K.s[t]-C.G);K.w[i]=K.w[t];K.b[i]=K.c[i]=0;K.l[i]=1;K.on[i]=0;m37Fill(K.H+C.R-1);}
// 虫のそばの段は止まる。立っている虫は広く、横を走りぬける虫はせまく。歩行兵器は、列の上をまたいで歩くので、いちばん広い
function m37Block(){const K=M37B.C,C=M37C;for(const e of enemies){if(e.dead||e.gone26)continue;const r0=e.run===m37Run,ro=e.type==='robot',x=e.pos.x,z=e.pos.z;if(z>8||z<-286||Math.abs(x-C.X)>24||e.pos.y>(e.h37?16:ro?9:6))continue;const dx=z<-20?Math.max(0,Math.abs(x-C.X)-2.6):Math.max(0,Math.abs(z+18)-2.6),r=ro?15:r0&&e.m37===1?7.5:r0&&e.m37===2?4.2:6.5;if(dx>r)continue;const h=Math.sqrt(r*r-dx*dx),c=m37S(x,z);for(let i=0;i<C.R;i++){const d=K.s[i]-c;if(d<h&&d>-h-2&&K.s[i]>0&&K.s[i]<C.S1+4)K.b[i]=Math.max(K.b[i],ro?1:.6);}}}
// ---- 1 人ずつの動き（両方の画面で同じ計算）。見えていない段は、次に見えたときに、その場所から始める
function m37People(dt){const B=M37B,C=M37C,K=B.C,c=camera.position,V=B.V;B.fr++;V.length=0;camera.getWorldDirection(_m37d);const l=Math.hypot(_m37d.x,_m37d.z)||1,fx=_m37d.x/l,fz=_m37d.z/l,tn=VR.on?1.28:Math.tan(camera.fov*Math.PI/360),zm=VR.on?1:clamp(.577/tn,1,3),R=(VR.on?90:MOB?96:128)*zm,cw=Math.cos(Math.min(1.5,Math.atan(tn*Math.max(1,camera.aspect))+(VR.on?.3:.16)));B.Rv=R;
  for(let k=0;k<C.R;k++){const q=K.H+k,i=q%C.R,s=K.s[i],Q=K.Q[i];let on=0;if(q<C.Q&&s>-1.5&&s<C.SE){m37At(s,0,_m37a);const x=_m37a[0]-c.x,z=_m37a[2]-c.z,d=Math.hypot(x,z);if(d<R&&(d<10||x*fx+z*fz>d*cw-4))on=1;}
    if(!on){if(K.on[i]){K.on[i]=0;for(const p of Q)p.hide=1;}continue;}
    const no=K.b[i]>0,w=K.w[i];if(!K.on[i]){K.on[i]=1;for(const p of Q){p.hide=0;p.s=s+p.dr;p.vs=w;p.ox=p.oz=p.tx=p.tz=0;p.cw=no?1:0;p.cr=no?1:0;p.dk=no?1:0;m37Put(p);p.yaw=_m37a[3];}}
    const cp=no&&K.c[i]>C.HA[0]?1:0;for(const p of Q){p.cp=cp;m37One(p,w,s+p.dr,no,dt);V.push(p);}}}
function m37One(p,w0,S,no,dt){const B=M37B;if((B.fr+p.i)%7===0)m37Mind(p,no,7/60);
  const du=p.dk>0||p.bt>0;if(p.bt>0)p.bt-=dt;p.cw+=((du?p.cp?.36:1:0)-p.cw)*Math.min(1,dt*(du&&!p.cp?5:1.7)/(.3+p.dl));p.cr=clamp(p.cw*1.25-.12,0,1);p.hk+=((du?p.ca:0)-p.hk)*Math.min(1,dt*7);p.hp=p.hk*p.cr;
  p.vs+=(w0-p.vs)*Math.min(1,dt/p.ta);const e=S-p.s;let w=p.vs+clamp(e*1.1,-.9,1.2);if(Math.abs(p.vs)<.06&&Math.abs(e)<.3)w=0;w=Math.max(0,w)*(1-Math.min(1,p.cr*2));p.s+=w*dt;
  if(p.ox||p.oz||p.tx||p.tz){const a=Math.min(1,dt*p.qk);p.ox+=(p.tx-p.ox)*a;p.oz+=(p.tz-p.oz)*a;if(!p.tx&&!p.tz&&Math.abs(p.ox)+Math.abs(p.oz)<.02)p.ox=p.oz=0;}
  const x=p.x,z=p.z;m37Put(p);const h=_m37a[3],vx=(p.x-x)/Math.max(dt,.001),vz=(p.z-z)/Math.max(dt,.001),sp=Math.hypot(vx,vz);p.v+=(Math.min(4.6,sp)-p.v)*Math.min(1,dt*7);
  // 弾の箱が通る所の人は、手をのばして、次の人へ渡す
  let g=p.ch?p.cr:0,t=sp>.3&&p.cr<.5?Math.atan2(vx,vz):h+(p.cr>.5?(p.dl-.5)*1.6:0);if(B.hb&&(p.f===1||p.f===2)&&!p.ch)for(const b of B.hb){const d=p.s-b.s;if(d>-1.2&&d<2.6){g=.85;t=h+(p.f===1?.8:-.8);}}
  p.hg=g;let d=(p.ch&&p.cr>.3?Math.atan2(p.ch.x-p.x,p.ch.z-p.z):t)-p.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));p.yaw+=clamp(d*Math.min(1,dt*5),-3.4*dt,3.4*dt);
  p.lk+=(clamp(p.lt,-1.05,1.05)-p.lk)*Math.min(1,dt*3.5);if(p.bo>0){p.bo-=dt;p.bow=Math.sin(Math.min(1,(1.15-p.bo)/1.15)*Math.PI);if(p.bo<=0)p.bow=0;}}
// 考えること（7 コマに 1 回）：虫のそばでしゃがむ、人と車両と死がいをよける、そばを通る人に会釈する、気になる方を見る
function m37Mind(p,no,dt){p.dk=no&&p.s>0?1:0;let tx=0,tz=0,f=3.2,n=99,bx=0,bz=0;const X=p.x-p.ox,Z=p.z-p.oz;for(const e of enemies){const x=X-e.pos.x,z=Z-e.pos.z;if(x>20||x<-20||z>20||z<-20||e.pos.y>9)continue;const d=Math.hypot(x,z);if(e.type==='robot'&&!e.dead){if(d<13)tx+=(M37C.X-X)*.4*nuS(13,8,d);}else{const R=e.r*.95+.5;if(d<R&&d>.05){tx+=x/d*(R-d);tz+=z/d*(R-d);}}if(d<n&&!e.dead){n=d;bx=-x;bz=-z;}}p.nb=n;
  const near=(x,z,R)=>{const a=X-x,b=Z-z,d=Math.hypot(a,b);if(d<R&&d>.02){tx+=a/d*(R-d);tz+=b/d*(R-d);}return d;};let pd=99;for(const t of M26.men){if(t===P&&VEH.cur||t.pos.y>4)continue;const d=near(t.pos.x,t.pos.z,1.05);if(t===P||t===RP)pd=Math.min(pd,d);}
  for(const V of VEH.list){if(V.dead)continue;const a=X-V.pos.x,b=Z-V.pos.z;if(a*a+b*b>70)continue;const D=vkD(V),s=Math.sin(V.yaw),c=Math.cos(V.yaw),u=a*c-b*s,w=a*s+b*c,M=Math.abs(V.spd)>2?1.7:.75,U=D.hw+M-Math.abs(u),W=D.hl+M+Math.max(0,V.spd*Math.sign(w))*.35-Math.abs(w);if(U>0&&W>0){const g=u<0?-1:1;tx+=c*g*U;tz-=s*g*U;f=8;}}
  const l=Math.hypot(tx,tz);if(l>4.5){tx*=4.5/l;tz*=4.5/l;}if(p.s>20)tx=clamp(X+tx,3.6,16.4)-X;else if(p.s<9)tz=clamp(Z+tz,-22.6,-13.4)-Z;p.tx=tx;p.tz=tz;p.qk=f;
  let g=0;p.bc-=dt;if(n<30&&!p.dk)g=Math.atan2(bx,bz)-p.yaw;else if(pd<4.5)g=Math.atan2(P.pos.x-p.x,P.pos.z-p.z)-p.yaw;else if((p.lkN-=dt)<0){p.lkN=1.6+p.dl*4+Math.random()*3;p.lw=Math.random()<.5?0:(Math.random()-.5)*1.5;}
  if(g){g=Math.atan2(Math.sin(g),Math.cos(g));p.lt=Math.abs(g)<2.2?g:0;}else p.lt=p.lw;
  if(pd<2.8&&!p.dk&&p.cr<.1&&p.bc<0&&!(p.bo>0)){p.bc=26;if(p.dl<.6)p.bo=1.15;}}
// ---- 遠い段の人影：4 人が並んだ影絵の板 1 枚を、カメラへ向ける。描画は 1 回
function m37MureMk(){const B=M37B,c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d'),R=mulberry32(3711);for(let f=0;f<4;f++){g.save();g.translate((f+.5)*64+(R()-.5)*12,128);g.scale(44,-61);const h=.93+R()*.1,k=70+R()*46|0,el=(x,y,a,b)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill();},po=(...p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill();};g.scale(h,h);
    g.fillStyle=`rgb(${k*.7|0},${k*.72|0},${k*.8|0})`;po([-.17,.86],[-.20,.04],[-.05,.04],[-.01,.80]);po([.17,.86],[.15+R()*.05,.16],[.03,.14],[.01,.80]); // 脚
    g.fillStyle=`rgb(${k},${k*(.86+R()*.14)|0},${k*(.74+R()*.3)|0})`;po([-.25,1.40],[-.27,.80],[.27,.80],[.25,1.40],[.10,1.50],[-.10,1.50]);el(-.27,1.12,.075,.34);el(.27,1.12,.075,.34);if(R()<.5)el(.02,1.14,.31,.27); // 上着、腕、荷物
    g.fillStyle=`rgb(${k*.45|0},${k*.42|0},${k*.42|0})`;el(0,1.63,.115,.145);g.restore();}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const q=new THREE.PlaneGeometry(5.82,2.1);q.translate(0,1.05,0);const m=B.mu=new THREE.InstancedMesh(q,new THREE.MeshStandardMaterial({map:t,alphaTest:.42,roughness:1,side:THREE.DoubleSide}),M37C.R);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;m.count=0;m.name='mure37';m.raycast=()=>{};m.userData.keep=true;scene.add(m);}
function m37Mure(){const B=M37B,C=M37C,K=B.C,c=camera.position;if(!B.mu)m37MureMk();const M=B.mu.instanceMatrix.array;let n=0;for(let k=0;k<C.R;k++){const q=K.H+k,i=q%C.R;if(q>=C.Q)break;const s=K.s[i];if(K.on[i]||s<0||s>C.SE)continue;m37At(s,0,_m37a);const x=_m37a[0]-c.x,z=_m37a[2]-c.z,d=Math.hypot(x,z);if(d<B.Rv*.9||x*_m37d.x+z*_m37d.z<-8)continue;const a=-x/d,b=-z/d,u=q&1?1:-1,w=u*(.94+(q*7%5)*.03),h=(1-.40*clamp(K.b[i]*3,0,1))*(.97+(q*3%4)*.02),o=n++*16;M[o]=b*w;M[o+1]=0;M[o+2]=-a*w;M[o+3]=0;M[o+4]=0;M[o+5]=h;M[o+6]=0;M[o+7]=0;M[o+8]=a;M[o+9]=0;M[o+10]=b;M[o+11]=0;M[o+12]=_m37a[0];M[o+13]=0;M[o+14]=_m37a[2];M[o+15]=1;}
  if(!n&&VR.warm>0){M.fill(0,0,16);M[0]=M[5]=M[10]=.001;M[12]=c.x;M[13]=-40;M[14]=c.z;M[15]=1;n=1;}B.mu.count=n;B.mu.visible=n>0;if(n)B.mu.instanceMatrix.needsUpdate=true;}
// ---- 灯り。持っている人の手もとの光の点と、近くでは足もとの光の板。虫がそばに来た段は消える。夜が明けると、めいめいが自分で消す
function m37Hi(){const B=M37B,C=M37C,K=B.C,c=camera.position;if(!B.hi)B.hi=skgNew(MOB||VR.on?640:900,'hi37');const G_=B.hi,A=G_.A.array,Q=G_.C.array,N=A.length/4,t=G.time,dw=B.dw||0,Gr=VR.on?46:MOB?100:130;let n=0;
  const put=(x,y,z,s,w,a)=>{if(n>=N)return;const o=n++*4;A[o]=x;A[o+1]=y;A[o+2]=z;A[o+3]=s;if(w){Q[o]=.80;Q[o+1]=.90;Q[o+2]=1;}else{Q[o]=1;Q[o+1]=.66;Q[o+2]=.32;}Q[o+3]=a*(VR.on?.62:1);};
  for(let k=0;k<C.R;k++){const q=K.H+k,i=q%C.R;if(q>=C.Q)break;const s=K.s[i],l=K.l[i];if(l<.02||s<-1||s>C.SE)continue;const e=l*l*nuS(-1,3,s)*(1-nuS(372,396,s)),on=K.on[i];if(e<.01)continue;
    for(const p of K.Q[i]){if(!p.lm||dw>p.of)continue;let x,y,z;if(on){const j=p.sc*.34;x=p.x+Math.sin(p.yaw+.5)*j;z=p.z+Math.cos(p.yaw+.5)*j;y=p.y+(.64-.28*p.cr)*p.sc;}else{m37At(s+p.dr,p.l0,_m37a);x=_m37a[0]+Math.sin(t*3.1+p.lp)*.05;z=_m37a[2]-.3;y=.62+Math.sin(t*6.3+p.lp)*.03;}
      const d=Math.hypot(x-c.x,y-c.y,z-c.z),a=e*(1-.14*Math.max(0,Math.sin(t*(3+p.dl*4)+p.lp*3)));const f=nuS(30,140,d);put(x,y,z,p.ls*(1.1+.75*f),p.lm===2,(.95+.55*f)*a);if(d<Gr)put(x,.06,z,-1.5-.5*f,p.lm===2,(.17+.05*f)*a*(1-nuS(Gr*.6,Gr,d)));}}
  if(!n&&VR.warm>0){A.set([0,-80,0,1],0);Q.fill(0,0,4);n=1;}G_.m.geometry.instanceCount=n;G_.m.visible=n>0;G_.A.updateRange.count=G_.C.updateRange.count=n*4;G_.A.needsUpdate=G_.C.needsUpdate=true;G_.m.material.uniforms.uH.value.copy(c);}
// ---- 灯りの川：地面の明るさの絵（スマホと PC は GLT の赤、Quest は VL.ao の青。1 画素 1m）に、段の灯り K.l のとおりに塗る。1 秒に 10 回、明るさの変わった行だけを書いて、そこだけ送る
// 動かない灯り（x, z, 届く m, 強さ, 広がり）：門の投光器 4 つ、門の下、発電機、出口
const M37Q=[[-2.4,-269.4,20,.80,26],[5.4,-269.5,17,.58,22],[14.6,-269.5,17,.58,22],[22.4,-269.4,20,.80,26],[10,-280,13,.75,20],[10,-292,12,.30,20],[20.5,-18,13,.52,14],[27,-18,7,.30,10]],M37I=[236,300]; // M37I：川を塗る x の画素
function m37Shiki(){const B=M37B,S=512,E=B.Es=new Float32Array(S*S);for(const [x,z,R,k,a] of M37Q){const cx=x+256,cz=z+256-M37O;for(let j=Math.max(0,Math.ceil(cz-R));j<=Math.min(S-1,cz+R);j++)for(let i=Math.max(0,Math.ceil(cx-R));i<=Math.min(S-1,cx+R);i++){const d2=(i+.5-cx)**2+(j+.5-cz)**2,d=Math.sqrt(d2);if(d<R)E[j*S+i]+=k*Math.pow(1+d2/a,-1.5)*(1-nuS(.55,1,d/R));}}
  const n=M37I[1]-M37I[0];B.k1=new Float32Array(n);B.k2=new Float32Array(n);for(let i=0;i<n;i++){const d=M37I[0]+i+.5-256-M37C.X;B.k1[i]=.50*Math.exp(-d*d/11);B.k2[i]=.075*Math.exp(-d*d/110);}for(const k of ['La','Lb','Lc','Lm','Lw'])B[k]=new Float32Array(S);}
function m37Aka(){const B=M37B,K=B.C,C=M37C,S=512,L=B.La,M=B.Lb,W=B.Lc;L.fill(0);for(let k=0;k<C.R;k++){const q=K.H+k,i=q%C.R;if(q>=C.Q)break;const s=K.s[i],l=K.l[i];if(s<14||s>C.SE||l<.02)continue;const j=Math.floor(-3.146-s+256-M37O);for(let d=-1;d<2;d++){const o=j+d;if(o>=0&&o<S&&L[o]<l)L[o]=l;}}
  const dw=1-.7*(B.dw||0);let r=0;for(let j=-7;j<7;j++)r+=L[clamp(j,0,S-1)];for(let j=0;j<S;j++){r+=L[Math.min(S-1,j+7)];const a=j>1?L[j-2]:L[0],b=j?L[j-1]:L[0],c=L[j],d=L[Math.min(S-1,j+1)],e=L[Math.min(S-1,j+2)];M[j]=(a+2*b+3*c+2*d+e)/9*dw;W[j]=r/15*dw;r-=L[Math.max(0,j-7)];}}
// D に書く。j0〜j1 行。ch：書く色
function m37Kaku(D,ch,j0,j1,a,b){const B=M37B,S=512,E=B.Es,[i0,i1]=M37I;for(let j=j0;j<=j1;j++){const m=B.Lm[j],w=B.Lw[j];for(let i=a;i<b;i++){const o=j*S+i,n=i-i0,e=E[o]+(n>=0&&i<i1?m*B.k1[n]+w*B.k2[n]:0);D[o*4+ch]=e>1.4?255:Math.sqrt(e/1.4)*255;}}}
function m37Nuri(D,ch){const B=M37B;if(!B.Es||!B.C)return;m37Aka();B.Lm.set(B.Lb);B.Lw.set(B.Lc);m37Kaku(D,ch,0,511,0,512);}
// 明るさの絵の一部だけを送る（全部送ると 1MB）
const _m37u=[new Uint8Array(0)];
function m37Sub(T,x,y,w,h){const p=renderer.properties.get(T).__webglTexture,D=T.image.data,S=512;if(!p){T.needsUpdate=true;return;}let b=_m37u[0];if(b.length<w*h*4)b=_m37u[0]=new Uint8Array(64*512*4);for(let j=0;j<h;j++){const o=((y+j)*S+x)*4;b.set(D.subarray(o,o+w*4),j*w*4);}
  const g=renderer.getContext(),st=renderer.state;st.activeTexture(g.TEXTURE0);st.bindTexture(g.TEXTURE_2D,p);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.texSubImage2D(g.TEXTURE_2D,0,x,y,w,h,g.RGBA,g.UNSIGNED_BYTE,b);}
function m37Kawa(){const B=M37B;if(!B.Es)return;const vr=VR.on,T=vr?VL.ao:GLT,D=T&&T.image&&T.image.data;if(!D||D.length<1e5||!vr&&!(GLP.w>0))return;m37Aka();const ch=vr?2:0,[i0,i1]=M37I;let a=-1,z=-1;const S=512;
  for(let j=0;j<S;j++){if(Math.abs(B.Lb[j]-B.Lm[j])<.05&&Math.abs(B.Lc[j]-B.Lw[j])<.04)continue;B.Lm[j]=B.Lb[j];B.Lw[j]=B.Lc[j];m37Kaku(D,ch,j,j,i0,i1);if(z>=0&&j-z>24){m37Sub(T,i0,a,i1-i0,z-a+1);a=-1;}if(a<0)a=j;z=j;}
  if(a>=0)m37Sub(T,i0,a,i1-i0,z-a+1);}
// ---- 虫。e.m37：0 列の横へ走る、1 列のそばに立つ（人はしゃがんで灯りを消す）、2 列にそって門へ走り、外へぬける（数える）、4 夜明けに帰る、7 蜂：列の上に止まる、8 蜂：帰る、9 歩行兵器：列の上をまたいで、南から門へ歩いてくる。撃たれるか、人が近づくと、向かって来る（run が null）
function m37Door(w,c){const z=M37C.CZ[c]+rand(-4,4);return w?[rand(114,130),z]:[rand(-112,-97),z];}
function m37Set(e,st,w,c,g){const C=M37C,x=e.pos.x,z=e.pos.z,s=x<C.X?-1:1,L=e.p37=[];e.aggro=true;e.alertT=0;e.run=m37Run;e.nc=1;e.nr=.5;e.m37=st;e.w37=w||0;if(c!=null)e.c37=c;if(g!=null)e.g37=g;e.i37=0;e.t37=rand(10,16);e.u37=0;e.x37=x;e.z37=z;e.n37=0;e.h37=0;e.bt=rand(1,5);e.bwind=0;if(!e.rs)e.rs=rand(1.05,1.28);
  const cr=()=>{let b=C.CZ[1];for(const q of C.CZ)if(Math.abs(q-z)<Math.abs(b-z))b=q;return b;};
  if(st===0){const cz=C.CZ[e.c37==null?1+(Math.random()*4|0):e.c37],Z=clamp(cz+(e.g37||0)+rand(-7,7),-250,-34);if(Math.abs(x-C.X)>18)L.push([C.X+s*16,cz+rand(-5,5)]);L.push([C.X+s*rand(5.3,6.4),Z]);}
  else if(st===2){const l=rand(4.7,5.5);if(z>-250)L.push([C.X+s*l,z-7],[C.X+s*l,-256]);L.push([C.X+s*rand(4.3,4.9),-275],[C.X+s*rand(4.3,4.9),-286],[C.X+s*rand(6,20),-318]);e.o37=1;}
  else if(st===4){const b=cr();L.push([C.X+s*16,b+rand(-5,5)],[C.X+s*140,b+rand(-5,5)]);}
  else if(st===7){e.a37=e.a37||e.alt;e.t37=rand(13,19);L.push([C.X+rand(-1.5,1.5),rand(-225,-60)]);}
  else if(st===8){e.a37=e.a37||e.alt;L.push([C.X+rand(-8,8),150]);}
  else if(st===9)L.push([C.X,-240]);
  return e;}
function m37Off(e){if(e.a37){e.alt=e.a37;e.a37=0;}e.run=null;e.nc=0;e.nr=0;e.bwind=0;e.aggro=true;e.alertT=0;e.retgt=0;e.h37=0;}
function m37Run(e,dt){const C=M37C,o=_m37;o[0]=0;o[1]=null;o[2]=o[3]=0;const x=e.pos.x,z=e.pos.z,st=e.m37,stop=()=>{const q=Math.max(0,1-dt*8);e.vel.x*=q;e.vel.z*=q;},go=(X,Z,v,r)=>{const a=X-x,b=Z-z,d=Math.hypot(a,b)||1;if(d<r)return true;o[0]=Math.min(v,1.5+d*2.2);o[2]=a/d;o[3]=b/d;return false;};
  if(st===1){stop();o[1]=(x<C.X?Math.PI/2:-Math.PI/2)+Math.sin(G.time*.6+e.rs*40)*.25;if(e.bwind>0){if((e.bwind-=dt)<=0)e.lunge=.55;}else if((e.bt-=dt)<=0){e.bt=rand(2.4,6.5);e.bwind=BITE_WIND;}
    if((e.t37-=dt)<0&&!NET.guest){const c=[.35,.45,.6,.75,.9,0][Math.min(5,SK.ph)];e.g37=(e.g37||0)+rand(-16,16);m37Set(e,Math.random()<c?2:0,e.w37);}return o;}
  if(st===9){if(z<-232||e.hp<e.maxhp*.55){if(!NET.guest)m37Off(e);return o;}go(C.X,-240,e.spd*1.05,2);return o;}
  const end=e.i37>=e.p37.length-1,T=e.p37[Math.min(e.i37,e.p37.length-1)],v=e.spd*e.rs*(st===2?1.12:1);
  if(st>6){const d=Math.hypot(T[0]-x,T[1]-z),Y=st===8?46:d>40?17:5.2+(e.rs-1)*4;e.alt+=clamp(Y-e.floor-e.alt,-24*dt,24*dt);
    if(st===8){go(T[0],T[1],v*1.5,2);if(z>110)e.gone26=1;return o;}
    if(go(T[0],T[1],v*1.15,2.2)){stop();e.h37=1;o[1]=Math.sin(G.time*.35+e.rs*30)*3.1;if((e.t37-=dt)<0&&!NET.guest){if(Math.random()<.5)m37Off(e);else m37Set(e,7);}}else e.h37=0;return o;}
  if(go(T[0],T[1],v,end?1.5:4)){if(!end)e.i37++;else if(st===0){e.m37=1;e.t37=rand(10,16);}else e.gone26=1;}
  if((e.u37+=dt)>2.6){if(Math.hypot(x-e.x37,z-e.z37)<2.2){if(++e.n37>1){e.n37=0;if(!end)e.i37++;else if(st===0)e.m37=1;else if(st===4)e.gone26=1;}}else e.n37=0;e.u37=0;e.x37=x;e.z37=z;}
  return o;}
// 虫を出す。w：0 西、1 東。c：道の番号。st：始めの動き（-1 は、すぐ人へ向かう）
function m37Foe(list,w,c,st,g){let al=0,k=0;const L=MOB?56:74,D=m37Door(w,c);for(const e of enemies)if(!e.dead)al++;if(g==null)g=rand(-18,18);for(const [t,n] of list)for(let i=0;i<n&&al<Math.min(ALIVE_CAP,L);i++,al++,k++){const fl=TYPES[t].fly,q=st===9?[M37C.X,64]:fl?[rand(-4,24),rand(66,96)]:[D[0]+(w?1:-1)*((k>>2)*5+rand(-1,1)),D[1]+(k%4-1.5)*3.6+rand(-.8,.8)],p=clampB(new V3(q[0],0,q[1]),5),e=spawnEnemy(t,p.x,p.z);if(st===9){m37Set(e,9);e.yaw=Math.PI;}else if(fl){if(st<0)e.aggro=true;else m37Set(e,7);}else if(st<0)e.aggro=true;else m37Set(e,st,w,c,g);if(!fl&&st!==9)e.yaw=w?-Math.PI/2:Math.PI/2;}return k;}
// ---- 弾の箱：列の人が、手から手へ渡して運んでくる（1 秒に 7m）。箱のそばの段が止まっていると、箱も止まる。自分で取りに行くこともできる。門の前まで来ると、通路へつり上げる
const M37H={V:7,N:1.6,S:267,E:277}; // V 速さ（N かがんで進む段の中）、S つり上げを始める所、E 着いた所
function m37Hako(dt){const B=M37B,K=B.C,C=M37C,v=SK.v;B.hb=B.hb||[];B.hb.length=0;for(let j=v.bx.length-1;j>=0;j--){let s=v.bx[j],no=0;if(s<M37H.S)for(let i=0;i<C.R;i++)if(K.b[i]>0&&Math.abs(K.s[i]-s)<2.4){no=K.c[i]>C.HA[0]?1:2;if(no>1)break;}const nx=v.bx[j-1];if(no<2&&!(j&&s<M37H.S&&nx-s<10))s+=(no?M37H.N:s<M37H.S?M37H.V:3.4)*dt;
    // 自分で取りに行ってもよい（部屋を作った側が決める）
    if(!NET.guest&&s<M37H.S&&!v.cl&&!v.fin){m37At(s,0,_m37a);let g=0;for(const t of [P,RP])if(t&&t.pos&&!t.downed&&Math.hypot(t.pos.x-_m37a[0],t.pos.z-_m37a[2])<3.2&&t.pos.y<3)g=1;if(g){v.bx.splice(j,1);v.hx++;m37Todo();hostEv('sk','h',v.hx,j);continue;}}if(s>=M37H.E){if(NET.guest)s=M37H.E;else{v.bx.splice(j,1);v.hx++;m37Todo();hostEv('sk','h',v.hx,j);continue;}}v.bx[j]=s;B.hb.push({s,no:no>1});}
  if(!B.hm){const g=merge([part(new THREE.BoxGeometry(.50,.26,.30),[0,0,0],null,[.20,.23,.12]),part(new THREE.BoxGeometry(.52,.05,.32),[0,.13,0],null,[.27,.30,.17]),part(new THREE.BoxGeometry(.505,.06,.305),[0,-.02,0],null,[.75,.62,.10]),part(new THREE.BoxGeometry(.06,.05,.36),[-.16,.05,0],null,[.08,.08,.07]),part(new THREE.BoxGeometry(.06,.05,.36),[.16,.05,0],null,[.08,.08,.07])]),m=B.hm=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),4);m.castShadow=true;m.frustumCulled=false;m.name='hako37';m.userData.keep=true;scene.add(m);}
  const L=B.hl;let n=0;for(const b of B.hb){if(n>=4)break;const u=Math.max(0,b.s-M37H.S)/(M37H.E-M37H.S);m37At(Math.min(b.s,M37H.S+3),0,_m37a);const y=b.s<M37H.S?.98+.10*Math.abs(Math.sin(b.s*1.79)):1+u*8.5;_m.makeRotationY(_m37a[3]+Math.sin(b.s*.9)*.25);_m.setPosition(_m37a[0]+(u?-2.2*Math.min(1,u*4):0),y,Math.max(_m37a[2],-274.5));B.hm.setMatrixAt(n,_m);const q=L[n];q.x=_m.elements[12];q.y=y+.3;q.z=_m.elements[14];q.on=q.k=1;n++;}
  for(let i=n;i<L.length;i++)L[i].on=L[i].k=0;if(n||B.hn)SKG.d=1;B.hn=n;if(!n&&VR.warm>0){_m.makeTranslation(camera.position.x,-40,camera.position.z);B.hm.setMatrixAt(0,_m);n=1;}B.hm.count=n;B.hm.visible=n>0;B.hm.instanceMatrix.needsUpdate=true;}
// 箱が着いた：めいめいの予備の弾倉が 6 つふえ、自動の銃が しばらく動く
function m37Todo(){const B=M37B;if(B.am>=0)B.am+=6;B.tk=30;toastSafe('弾の箱が届いた。弾倉 +6');if(SFX.buf.a_nu_hako)playAt('a_nu_hako',new V3(M37C.X,9.5,-276),{gain:.9,ref:16});else armSnd();}
// 弾の入れかえ（patch_sk.py が startReload0 から呼ぶ）：弾薬庫が空になったあとは、予備の弾倉が無いと入れかえられない
function m37Tama(w){const B=M37B;if(!B.up||B.am<0||SK.end||w&&w.sup)return false;if(B.am>0){B.am--;if(!B.am)toastSafe('最後の弾倉だ');return false;}if(!(B.aw>G.time)){B.aw=G.time+5;toastSafe('予備の弾倉が無い。列が運んでくる箱を待て');}return true;}
const m37Mag=()=>M37B.up&&M37B.am>=0?' ×'+M37B.am:''; // 弾の数の横に出す、予備の弾倉の数
// 自動の銃 2 つ（通路の両はし）。弾薬庫が空になったあとは、箱が着いてから 30 秒だけ動く
function m37Ju(){const B=M37B,w=wstat('TG0');w.life=1e6;w.mag=99;B.tu=[];for(const x of [-2.6,22.6]){turAdd(x,M37C.H,-275.75,0,w,!NET.guest);B.tu.push(ARM.turs.pop());}}
function m37JuStep(dt){const B=M37B;if(B.tk>0)B.tk-=dt;const on=B.am<0||B.tk>0;for(const T of B.tu){if(on||T.k<1)turStep(T,dt);}}
// ---- 照明弾：門から打ち上げて、高い所でつき、落下傘でゆっくり落ちる。27 秒
function m37Sho(x,z){const B=M37B;B.fl={t:0,x,z};if(SFX.buf.a_nu_shomei)playAt('a_nu_shomei',new V3(M37C.X,10,-276),{gain:.9,ref:30});}
function m37Flare(dt){const B=M37B,f=B.fl,q=B.ql;if(!f){B.fk=0;if(q.k){q.on=q.k=0;SKG.d=1;}return;}f.t+=dt;const t=f.t;if(t>29){B.fl=null;return;}const u=Math.min(1,t/1.5),b=t<1.5?0:nuS(1.5,1.9,t)*(1-nuS(25,29,t));B.fk=b*(1-.07*Math.max(0,Math.sin(t*23)*Math.sin(t*7.7)));const y=t<1.5?10+52*(1-(1-u)*(1-u)):62-44*(t-1.5)/27.5;q.x=nuL(M37C.X,f.x,u)+Math.sin(t*.3)*3*b;q.y=y;q.z=nuL(-276,f.z,u);q.on=q.k=1;q.s=t<1.5?.5:3.6;q.a=t<1.5?1:2.6*B.fk;SKG.d=1;
  if((f.p=(f.p||0)-dt)<=0&&dt>0){f.p=MOB?.14:.09;smoke.emit(q.x+rand(-.2,.2),y+(t<1.5?-1:1.2),q.z+rand(-.2,.2),rand(-.3,.3)+.5,t<1.5?-1:.8,rand(-.3,.3),t<1.5?1.4:rand(2.2,3.6),.62,.60,.56,t<1.5?.3:.16);}}
// 街を照らす光は、爆発と同じ点の光（flashLight）を借りる。爆発が使っている間は、ゆずる
function m37FlL(dt){const B=M37B,L=flashLight,f=B.fk>.02&&G.state==='playing'?M37E[6]*B.fk:0,q=B.ql;if(f&&L.intensity<f+.08){L.position.set(q.x,q.y,q.z);L.color.setRGB(1,.86,.64);L.distance=165;L.decay=1.5;L.intensity=f+dt*18;B.fo=1;}else if(B.fo)m37FlO();}
function m37FlO(){const L=flashLight;M37B.fo=0;L.color.setHex(0xff9448);L.distance=62;L.decay=2;}
// ---- 閉門の操作箱（通路のまん中、うしろの手すり）と、発電機、投光器
function m37Oki(){const B=M37B,C=M37C,Bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),Cy=(r,h,n)=>new THREE.CylinderGeometry(r,r,h,n||10),YE=[.74,.58,.10],BK=[.05,.05,.05],GR=[.22,.25,.20],ST=[.34,.35,.36],P_=[],add=(g,x,y,z,c,r)=>P_.push(part(g,[x,y,z],null,c,r));
  {const [x,z]=C.BX,y=C.H;add(Bx(.62,.84,.34),x,y+1.06,z,YE);add(Bx(.54,.10,.02),x,y+1.38,z+.18,BK);add(Bx(.10,1.0,.10),x-.2,y+.5,z-.02,ST);add(Bx(.10,1.0,.10),x+.2,y+.5,z-.02,ST);add(Cy(.075,.07,14),x,y+1.06,z+.20,[.72,.06,.04],[Math.PI/2,0,0]);add(Bx(.05,.11,.03),x-.2,y+1.05,z+.19,ST);add(Cy(.03,.9,6),x+.36,y+.45,z+.05,BK);}
  // 発電機（西の塔のわき）
  {const x=-9.6,z=-277.35;add(Bx(2.5,1.25,1.25),x,.83,z,GR);add(Bx(2.6,.16,1.35),x,.16,z,BK);add(Bx(.9,.7,.03),x+.6,.95,z+.64,BK);add(Cy(.07,.9,8),x-.9,1.85,z-.3,BK);add(Bx(.5,.35,.03),x-.65,1.05,z+.64,YE);}
  // 投光器：三脚と、上の灯り（通路のはしと、地面に 2 つずつ）
  const lm=[];for(const [x,y,z,a] of [[-2.6,0,-272.6,.25],[22.6,0,-272.6,-.25]]){for(let i=0;i<3;i++){const t=i*2.094+.5,dx=Math.sin(t)*.62,dz=Math.cos(t)*.62;P_.push(limb([x,y+2.1,z],[x+dx,y+.02,z+dz],.03,.03,BK));}add(Cy(.035,1.3,6),x,y+2.6,z,ST);add(Bx(1.15,.34,.16),x,y+3.3,z,ST,[.35,a,0]);lm.push([x+Math.sin(a)*.1,y+3.27,z+.1,a]);}
  const m=B.ok=shade(new THREE.Mesh(merge(P_),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75})),true,true);m.name='oki37';scene.add(m);
  // 光る面
  const g=merge(lm.map(([x,y,z,a])=>part(Bx(1.02,.24,.03),[x,y,z+.02],null,[1,1,1],[.35,a,0])));const e=B.om=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.45,1.15),fog:false}));e.name='toko37';scene.add(e);}
// 動かない灯りの点：塔の上の赤い灯り、札の上の灯り、投光器、出口、操作箱、箱の緑の印、照明弾
function m37Lights(){const B=M37B,C=M37C,L=SKG.L=[],H=C.H,a=(x,y,z,s,c,k)=>{const o={x,y,z,s,c,a:k,on:1,k:1};L.push(o);return o;};for(const x of [.9,19.1]){a(x,H+1.55,-280.6,.9,[1,.14,.06],1.2);}for(const x of [-2.5,22.5])a(x,3.3,-272.3,1.15,[1,.86,.62],1.15);for(const x of [5.4,10,14.6])a(x,H-.55,-274.5,.8,[.70,1,.80],.55);a(23.2,4.35,-18,.8,[1,.78,.45],1.1);a(24.6,3.2,-18,.5,[1,.7,.4],.7);
  B.bl=a(C.BX[0],H+1.5,C.BX[1]+.2,.34,[1,.16,.08],1.1);B.hl=[0,1,2,3].map(()=>{const o=a(0,-50,0,.75,[.35,1,.42],1.5);o.on=o.k=0;return o;});B.ql=a(0,-50,0,3.6,[1,.90,.72],0);B.ql.on=B.ql.k=0;SKG.d=1;}
// ---- 明るさ。停電の夜。照明弾がつくと、街が白く見える。夜明けは、作戦 33 の空（m33Sky）を借りる。明けた空は、虫のからや金属にも映る（REALU.ibl.y）
function m37Sora(dt){const B=M37B,v=SK.v,M=M33B;if(!B.hc){B.hc=hemi.color.clone();B.h0=hemi.intensity;B.s0=sun.intensity;B.gz=GLP.z;B.g3=M.sky;M.sky=null;}
  const T=SK.ph>=5&&v.fin===1&&!v.cl?1:nuS(300,392,v.tl);B.dw=B.dw<0?T:B.dw+(T-B.dw)*Math.min(1,dt*.6);const d=B.dw,f=B.fk||0,E=M37E;
  hemi.intensity=B.h0*(E[1]+1.25*d+E[5]*f);hemi.color.copy(B.hc).lerp(_col.setRGB(.66,.62,.70),d*.8).lerp(_col.setRGB(1,.93,.80),f*.75);sun.intensity=B.s0*E[2]*(1-.8*d);
  if(GLP.w>0){GLP.x=Math.PI*E[3]*(1-.45*d);GLP.y=0;GLP.w=12;GLP.z=E[4]+.20*d+.05*f;}skEye(E[0]*(1-.12*f)+.12*d,dt);REALU.ibl.y=1+9*d*d;M.dw=d;M.fr=B.fr;m33Sky();if(M.sky&&B.sky!==M.sky)B.sky=M.sky;}
// 頭の灯り：門の上では消して、灯りの川が見えるようにする。のぞいている間だけ、狙う先を照らす。地面では、ふだんの半分くらい
function m37Hl(dt){const B=M37B,up=P.pos.y>6&&P.pos.z<-268,q=VR.on?(up?.45:1.3):G.zoom?(up?1.5:1.9):up?0:1.3;B.hk=B.hk<0?q:B.hk+(q-B.hk)*Math.min(1,dt*(q>B.hk?9:5));headlamp.intensity=B.hk<.02?0:B.hk;}
function m37SoraOff(){const B=M37B,M=M33B;if(B.fo)m37FlO();if(B.hc){hemi.color.copy(B.hc);hemi.intensity=B.h0;sun.intensity=B.s0;B.hc=null;}if(M.sky){scene.remove(M.sky);M.sky.geometry.dispose();M.sky.material.dispose();M.sky=null;}B.sky=null;M.dw=0;REALU.ibl.y=1;starPts.material.uniforms.fK.value=1;GLQ.y=.5;VL.oz=0;if(GLP.w>0)GLP.w=8.6;}
const M37E=[1.06,.80,.62,.86,.055,.07,.72]; // 目の慣れ、空の光、月、灯りの川の強さ、道の下地の明るさ、照明弾の明るさ（空の光、点の光）
// ---- 通路と階段の手すり、閉まった門
function m37Rail(){const C=M37C,cl=SK.v.cl>4.6;for(const t of [P,...npcs]){const p=t.pos;if(!p||t===P&&VEH.cur||p.z>-274||p.z<-281)continue;const g=t!==P||t.onGround||p.y>C.H-.4&&p.y<C.H+1.15&&p.z<-274.7&&p.z>-278.9,H=C.H;
    if(g&&p.y>H-.4&&p.y<H+1.15&&p.x>C.X0-.1&&p.x<C.X1+.1){if(p.z>-275.36)p.z=-275.36;else if(p.z<-278.2)p.z=-278.2;if(p.z>-276.42)p.x=clamp(p.x,C.X0+.36,C.X1-.36);}
    else if(g&&p.y>.6&&p.y<H-.05&&(p.x<C.X0||p.x>C.X1)&&p.z<-276.1&&p.z>-278.6)p.z=clamp(p.z,-277.94,-276.76);
    if(cl&&p.y<6.6&&p.x>2&&p.x<18&&p.z<-277.5&&p.z>-279.4)p.z=p.z>-278.42?-277.5:-279.4;}
  if(cl){for(const e of enemies)if(!e.dead&&e.pos.y<5&&e.pos.x>1&&e.pos.x<19&&e.pos.z<-274.5&&e.pos.z>-280)e.pos.z=-274.5;for(const V of VEH.list)if(!V.dead&&V.pos.x>0&&V.pos.x<20&&V.pos.z<-273&&V.pos.z>-281)V.pos.z=-273;}}
// ---- 隊員：佐伯・マルコ・東・リンは通路を守る。ほかの 6 人は門の前。自分が門を離れると、その 6 人がついて来る
const M37N=[[6.4,-275.9],[13.2,-275.9],[2.8,-275.9],[17.2,-275.9],[-1.2,-263.5],[3.3,-261.5],[16.7,-261.5],[21.2,-263.5],[-5.6,-255],[25.6,-255]];
function m37Tai(dt,now){const B=M37B,C=M37C,H=C.H;if((B.nt=(B.nt||0)-dt)>0&&!now)return;B.nt=1;const far=!!VEH.cur||Math.hypot(P.pos.x-C.X,P.pos.z+274)>26;NPCCMD.hold=true;npcs.forEach((n,i)=>{const q=M37N[i];if(!q)return;const up=i<4;if(!up&&far&&!now){n.hold=null;return;}if(!n.hold)n.hold=new V3();n.hold.set(q[0],up?H:0,q[1]);
    if(up&&n.alive!==false&&!n.carry){if(Math.abs(n.pos.y-H)>1.2)n.f37=(n.f37||0)+1;else n.f37=0;if(now||n.f37>6){n.f37=0;n.pos.set(q[0],H+.02,q[1]);if(n.vel)n.vel.set(0,0,0);n.yaw=0;}}else if(now){n.pos.set(q[0],0,q[1]);if(n.vel)n.vel.set(0,0,0);n.yaw=0;}});}
function m37Cars(){for(const [k,x0,z0,y] of [['tank',-24,-268,Math.PI/2],['scout',-38,-268,Math.PI/2],['apc',44,-268,-Math.PI/2],['mlrs',58,-268,-Math.PI/2]]){const c=VEH.list.find(v=>v.kind===k);if(!c)continue;const D=vkD(c);let f=null;for(let r=0;r<30&&!f;r+=1.5)for(let i=0,n=r?Math.ceil(r*2.2):1;i<n&&!f;i++){const a=i/n*6.2832,x=x0+Math.sin(a)*r,z=z0+Math.cos(a)*r*.4;if(Math.abs(x-10)<13||z<-277||z>-261)continue;if(vkFree(x,z,y,D,VEH.list.filter(q=>q!==c)))f=[x,z];}if(f){c.pos.set(f[0],floorAt(f[0],f[1]),f[1]);c.yaw=c.turYaw=y;placeVeh(c);}}}
// ---- 「歌」の操作が「閉門」になる
function m37Can(){const C=M37C,v=SK.v;if(!M37B.up||v.cl>0||v.fin||SK.ph<1||SK.ph>4||P.downed||VEH.cur)return '';return Math.hypot(P.pos.x-C.BX[0],P.pos.z-C.BX[1])<3.6&&Math.abs(P.pos.y-C.H)<2?'box':'';}
function m37Btn(){const b=$('bSing'),B=M37B;if(!b)return;const on=B.up&&SK.D===SKD[37];if(!on){if(B.bt){B.bt=0;b.textContent='歌';b.setAttribute('aria-label','歌う');b.style.cssText='';}return;}const k=m37Can(),q='閉門'+(k?1:0);if(B.bt===q)return;B.bt=q;b.textContent='閉門';b.setAttribute('aria-label','閉門');b.style.fontSize='15px';b.style.opacity=k?'':'.38';b.style.background=k?'rgba(255,86,52,.85)':'';b.style.color=k?'#fff':'';}
// 部屋を作った側が決める。2 回押しで閉まる
function m37Press(){const v=SK.v,C=M37C;if(NET.guest||!M37B.up||v.cl>0||v.fin||SK.ph<1||SK.ph>4)return;if(!(v.ask>0)){v.ask=6;skTellAll('まだ '+(C.N-v.n).toLocaleString('en-US')+' 人が並んでいる。もう一度押すと、門を閉める');return;}v.ask=0;v.cl=.01;v.tc=v.tl;m37Kane();skSay(28,{cut:1});hostEv('sk','c',1);}
function m37Kane(){if(SFX.buf.a_nu_sai)playAt('a_nu_sai',new V3(M37C.X,11,-278),{gain:.7,ref:60});}
// ---- 時計
const m37Clock=t=>{const m=(23*60+30+Math.floor(Math.max(0,t)/M37C.HR*60))%1440;return (m/60|0)+':'+String(m%60).padStart(2,'0');};
function m37Goal(){const v=SK.v;let g=null;if(!v.fin&&!v.cl&&Math.hypot(P.pos.x-10,P.pos.z+274)>40)g=[10,-270,'門'];if(g)skGoal(g[0],g[1],g[2],4);else skGoal(null);}
function m37Tags(){const v=SK.v,C=M37C,B=M37B,L=SKT.L;let n=0;const put=(x,y,z,t,w,hot,a)=>{const o=L[n]||(L[n]={});n++;o.x=x;o.y=y;o.z=z;o.t=t;o.v=w;o.hot=hot;o.a=a;};if(!v.fin){const lm=C.LIM[Math.min(4,diffIdx)],d=Math.hypot(C.BX[0]-P.pos.x,C.BX[1]-P.pos.z);
    if(v.out>0)put(C.X,C.H+2.9,-279.6,'外へ抜けた虫 '+v.out+'/'+lm,Math.min(1,v.out/lm),v.out>=lm*.6,1);
    if(!v.cl&&SK.ph>0&&SK.ph<5&&d>4)put(C.BX[0],C.H+1.9,C.BX[1],'閉門の操作箱',null,false,nuS(4,7,d)*nuS(26,14,d)*.9); // すぐそばでは出さない（カメラと自分の間に来て、自分がかくれる）
    for(const b of B.hb||[]){if(n>5)break;m37At(Math.min(b.s,270),0,_m37a);put(_m37a[0],b.s>M37H.S?10.8:2.9,_m37a[2],b.no?'弾の箱（止まっている）':'弾の箱',null,b.no,.95);}}L.length=n;}
// レーダー：列の線。灯りのついている所は うすい黄、止まっている所は赤
function m37Radar(c,toR,x,z,R){const B=M37B,K=B.C,C=M37C;if(!K)return;c.save();c.beginPath();c.arc(c.canvas.width/2,c.canvas.width/2,c.canvas.width/2-6,0,7);c.clip();c.lineWidth=6;c.lineCap='butt';let st=-1;for(let s=0;s<392;s+=4){m37At(s,0,_m37a);if(Math.abs(_m37a[0]-x)>R+6||Math.abs(_m37a[2]-z)>R+6){if(st>=0){c.stroke();st=-1;}continue;}const k=B.mb&&B.mb[s>>2]?1:0,[a,b]=toR(_m37a[0],_m37a[2]);if(k!==st){if(st>=0){c.lineTo(a,b);c.stroke();}st=k;c.strokeStyle=k?'rgba(255,70,50,.95)':'rgba(255,214,140,.55)';c.beginPath();c.moveTo(a,b);}else c.lineTo(a,b);}if(st>=0)c.stroke();
  for(const b of B.hb||[]){m37At(Math.min(b.s,270),0,_m37a);const [p,q]=toR(_m37a[0],_m37a[2]);c.fillStyle='#7dff86';c.fillRect(p-5,q-5,10,10);}c.restore();}
function m37Mb(){const B=M37B,K=B.C,C=M37C,M=B.mb||(B.mb=new Uint8Array(100));M.fill(0);for(let i=0;i<C.R;i++)if(K.b[i]>0&&K.s[i]>0&&K.s[i]<396){M[K.s[i]>>2]=1;}}
// ---- 音：大ぜいの足音と、しゃがんだ人のささやき（snd31.bin）、発電機、扉、門をたたく音（fp/nu/snd37.bin。作り方は asset/nushi/snd37.py）
async function m37SndLoad(){const B=M37B;if(B.ol||!AC)return;B.ol=1;nuSnd(()=>B.ol=0);try{const b=await fetch('fp/nu/snd37.bin').then(r=>{if(!r.ok)throw new Error('snd37');return r.arrayBuffer();});armUnpack(b,(k,q,L)=>{SFX.buf['a_'+k]=q;SFX.off['a_'+k]=0;if(L)ARM.lp[k]=L;});}catch(e){console.warn('門の音',e);}}
function m37Oto(){const B=M37B,C=M37C,c=VR.on?camera.position:P.pos,K=B.C,S=B.os||(B.os={w:0,v:0,c:0,r:1,x:10,z:-200,m:0});
  if(B.fr%5===0){S.w=S.v=S.c=0;S.m=1e9;for(let i=0;i<C.R;i+=2){const s=K.s[i];if(s<0||s>392)continue;m37At(s,0,_m37a);const X=_m37a[0]-c.x,Z=_m37a[2]-c.z,d=X*X+Z*Z+2+(c.y*c.y);if(d>7000)continue;const g=8/(1+d/42),no=K.b[i]>0;S.w+=g*Math.min(1,K.w[i]/1.1);S.v+=g*K.w[i];if(no)S.c+=g;if(d<S.m){S.m=d;S.x=_m37a[0];S.z=_m37a[2];}}S.r=S.w>.01?S.v/S.w:1;}
  if(S.w>.05)aLoop('m37h','nu_hitoL',Math.min(.8,.13*Math.pow(S.w,.75)),clamp(.62+.34*S.r/1.7,.62,1.1),_m31p.set(S.x,.4,S.z),11);if(S.c>.06)aLoop('m37s','nu_sasaL',Math.min(.6,.11*Math.pow(S.c,.8)),1,_m31p.set(S.x,.9,S.z),9);
  aLoop('m37g','nu_hatuL',.34,1,_m31p.set(-9.6,1.4,-277.3),7);const v=SK.v;if(v.cl>0&&v.cl<6)aLoop('m37m','nu_monL',.9,1,_m31p.set(10,3.5,-278.4),14);if(v.cl>7.5)aLoop('m37t','nu_tataL',.55*nuS(7.5,10,v.cl),1,_m31p.set(10,1.6,-278),9);}
const M37K={bigboom:1,down:1,revive:1,hurt:1,veh:1,save:1,low:1},_m37e={pos:new V3()};
SKD[37]={L:M37L,gm:{'0_0':'- P','0_2':'- P','2_0':'pt e','4_0':'- e','6_0':'pt e','7_0':'pt e','7_1':'go P','8_1':'- P','13_0':'pt e','14_0':'pt e','31_0':'- P','32_0':'- P','34_0':'pt e','35_0':'pt e'},wave:[0,1,2,3,4,4],calm:false,sgBtn:1,drop:.35,dim:[.03,true],
 eye(n){const K=M37B.C,s=K&&K.bz>0&&!(n%3===2)?K.bz:120+n%3*50;m37At(s,0,_m37a);_m37e.pos.set(_m37a[0],1.5,_m37a[2]);return _m37e;},
 cnt(){const v=SK.v;return [m37Clock(v.tl||0)+'　門を通った人',(v.n||0).toLocaleString('en-US')+'/18,000'];},
 pre(){smLoad();},wait:()=>!!(SM.ld&&!SM.ok&&!SM.bad),
 lamp:()=>M37E[3]*.92*(1-.45*(M37B.dw||0)),lampH:()=>12,paint:(D,ch)=>m37Nuri(D,ch),
 st:()=>({n:M37C.N0,tl:0,f:0,out:0,cl:0,tc:0,ask:0,sg:0,sw:0,gq:[],sp:0,gr:0,hx:0,bx:[],bt:0,ft:0,rb:0,bl:0,fin:0}),
 on(){const S=SK,B=M37B,C=M37C;S.v=this.st();Object.assign(M26,{on:true,D:this,ph:3,t:0,k:0,q:0,say:0,s0:0,ride:0,ev:[],heli:null,tr:[],je:0});Object.assign(B,{up:0,fr:0,sm:0,am:-1,aw:0,tk:0,fl:null,fk:0,dw:-1,hc:null,hk:-1,hb:[],hn:0,mb:null,nt:0,tr:1,bt:0,ck:0,sb:null,V:[],os:null,cap:SM.cap.slice()});if(!B.dr)return;smLoad();armModel('SENTRY','air/');
  m37Init();REALP.night(-1);m37Shiki();m37Oki();m37Lights();m37Ju();m37Tobira(0);VL.oz=M37O;GLQ.y=.5-M37O/512;{const D=GLT.image&&GLT.image.data;if(D&&D.length>1e5&&GLP.w>0){for(let i=1;i<D.length;i+=4)D[i]=0;m37Nuri(D,0);GLS.P.clear();GLT.needsUpdate=true;}}
  m37Cars();B.up=1;if(VR.on&&VW)VW.aoT=.01;m37Btn();P.pos.set(C.X,C.H+.02,-276.5);P.vel.set(0,0,0);P.yaw=0;P.pitch=-.12;m37Tai(0,1);m37Sora(0);m37Hl(0);},
 off(){m26Off();smHide();smStop();const B=M37B;if(B.cap){SM.cap=B.cap;B.cap=null;}for(const T of B.tu||[])scene.remove(T.g);B.tu=[];for(const k of ['mu','hm','ok','om'])if(B[k]){scene.remove(B[k]);B[k].geometry.dispose();if(B[k].material.map&&k==='mu')B[k].material.map.dispose();B[k].material.dispose();if(B[k].dispose)B[k].dispose();B[k]=null;}if(B.hi){scene.remove(B.hi.m);B.hi.m.geometry.dispose();B.hi.m.material.dispose();B.hi=null;}
  m37SoraOff();B.up=0;m37Btn();B.C=null;B.V=[];B.dr=null;B.Es=null;B.sb=null;B.fl=null;NPCCMD.hold=false;for(const n of npcs)n.hold=null;},
 go(ph,net){const B=M37B;if(ph>=3&&B.am<0){B.am=2;B.tk=0;toastSafe('弾薬庫が空になった。残りの弾倉は 2 つ');}},
 waves(dt){const S=SK,v=S.v,B=M37B,C=M37C,K=B.C,df=Math.min(4,diffIdx);if(!B.up)return;const f=(b,t,g)=>{if(!(v.f&b)&&t){v.f|=b;g();}},T=C.T,lim=C.LIM[df];if(!v.fin||v.fin===1)v.tl+=dt;if(v.ask>0)v.ask-=dt;
  let run=0,near=0,hunt=0,thru=0;let ro=0;for(const e of enemies)if(!e.dead&&!e.gone26){if(e.type==='robot')ro++;if(e.run===m37Run){run++;if(e.m37===1)near++;if(e.m37===2){thru++;if(e.pos.z<-283&&!e.q37){e.q37=1;v.out++;}}}else hunt++;}
  v.bl=K.bl>1?(v.bl||0)+dt:Math.max(0,(v.bl||0)-dt*2);const op=!(v.cl>0)&&!v.fin;
  // 段階
  if(op){if(S.ph===0&&v.tl>=T[0])skGo(1);if(S.ph===1&&v.tl>=T[1]+4)skGo(2);if(S.ph===2&&v.tl>=T[2])skGo(3);if(S.ph===3&&v.tl>=T[3])skGo(4);}
  // 無線
  if(op){f(1,S.ph===1,()=>{skSay(0,{top:1});toastSafe('「閉門」は、門の上の操作箱で。いつ閉めてもよい');if(NET.host)hostEv('sk','m','「閉門」は、門の上の操作箱で。いつ閉めてもよい');});f(2,v.bl>1.4,()=>skSay(5,{top:1}));f(4,v.f&2&&enemies.some(e=>!e.dead&&e.run===m37Run&&e.m37===2&&e.pos.z<-120),()=>skSay(6,{top:1}));
   f(8,v.tl>=T[1],()=>{const k=Math.floor(v.n/1000);skSay(k>=6?1:k<=2?15:13+k);});f(16,S.ph===2&&S.t>.5,()=>skSay(7,{top:1}));f(32,S.ph===3,()=>{skSay(8,{top:1});S.ev.push([7,()=>{if(SK.D===this&&!v.fin)skSay(32);}]);});
   f(64,v.tl>=245,()=>{const k=Math.floor(v.n/1000);skSay(k===11?3:k<=4?19:k<=10?15+k:k===12?26:27);});f(128,S.ph===4,()=>{skSay(4);S.ev.push([9,()=>{if(SK.D===this&&!v.fin)skSay(35);}]);});
   f(256,v.out>0&&skQuiet(),()=>skSay(10));f(512,v.out>=lim*.62,()=>skSay(11,{top:1}));f(1024,S.ph<3&&v.bl>9,()=>skSay(13,{top:1}));f(2048,v.tl>160&&skQuiet(),()=>skSay(38));f(4096,v.tl>198&&skQuiet(),()=>skSay(31));
   f(8192,S.ph>1&&v.n>C.N-C.P*26,()=>skSay(36,{top:1}));f(16384,S.ph>2&&v.bx.length&&v.bl>3.5,()=>skSay(33,{top:1}));}
  // 虫。大きな群れ（M37G）と、ぽつぽつ来る数匹。狙うのは列で、撃たれると、撃った人へ向かう
  if(op){const N=x=>Math.max(1,Math.round(skN(x)*C.NU[df])),p=clamp(v.tl/300,0,1);
   {const g=M37G[v.sg];if(g&&v.tl>g[0]){v.sg++;for(const w of g[2]>1?[0,1]:[g[2]])v.gq.push([w,g[1],g[2]>1?Math.ceil(N(g[3])/2):N(g[3]),Math.round(rand(-16,16))]);v.sp=Math.max(v.sp,8);}}
   if(v.gq.length&&(v.gt=(v.gt||0)-dt)<=0){v.gt=.36;for(const q of v.gq){const n=Math.min(4,q[2]);q[2]-=n;const c=Math.random()<.35?1:0,b=v.sg>3&&q[2]>0&&q[2]<5?1:0;m37Foe([['ant',Math.max(0,n-c-b)],['acid',Math.min(n,c)],['beetle',b]],q[0],q[1],0,q[3]);}v.gq=v.gq.filter(q=>q[2]>0);}
   if((v.sp-=dt)<=0&&v.tl>14){v.gr++;v.sp=rand(6.2,8.2);const w=Math.random()<.5?0:1,c=1+(Math.random()*4|0);if(run<N(8+6*p))m37Foe([['ant',N(1.6+1.8*p)]],w,c,0);if(v.gr%4===2&&S.ph>0&&hunt<N(4+4*p)){const fly=S.ph>1&&Math.random()<.6;if(fly)f(32768,1,()=>skSay(14,{top:1}));m37Foe([[fly?'wasp':'spider',N(1.4+1.2*p)]],w,c,fly&&Math.random()<.7?7:-1);}}
   // 歩行兵器：一時すぎ、二時すぎ、三時半すぎ
   const rt=[T[1]+4.5,196,292][v.rb];if(rt&&v.tl>rt&&S.ph>1){v.rb++;m37Foe([['robot',1]],0,4,9);if(v.rb>1)skSay(37,{top:1});}
   // 照明弾
   if(S.ph>1&&v.tl<T[3]+10&&(v.ft-=dt)<=0){v.ft=36;const r=enemies.find(e=>!e.dead&&e.type==='robot'),z=Math.round(r?r.pos.z:K.bz>0?clamp(-3-K.bz,-215,-60):rand(-200,-90)),x=Math.round(rand(-4,24));m37Sho(x,z);hostEv('sk','f',x,z);}
   // 弾の箱
   if(S.ph===3||S.ph===4&&v.tl<T[3]+16){if((v.bt-=dt)<=0&&v.bx.length<3){v.bt=22;v.bx.push(v.bw?20:110);v.bw=1;}}}
  f(65536,v.hx>0,()=>{skSay(2,{top:1});skSay(9);});if(ro)v.ra=1;else if(v.ra&&op){v.ra=0;f(131072,1,()=>skSay(34,{top:1}));}
  for(const e of enemies){if(e.dead||e.gone26||e.run!==m37Run||e.m37>4)continue;for(const t of M26.men){if(t!==P&&t!==RP)continue;if(Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z)<(e.m37===2?6:8.5)&&Math.abs(t.pos.y-e.pos.y)<4){this.wake(e,8,.35);break;}}}
  // 終わり方：外へ抜けすぎた（失敗）、門を閉めた、全員が通った、五時になった
  if(!v.fin&&v.out>=lim){v.fin=3;skDrop();skSay(12,{cut:1});S.ev.push([7,()=>{if(SK.D===this&&G.state==='playing'&&!SK.end)endGame(false);}]);}
  if(v.cl>0&&!v.fin){if(v.cl>6.4)for(const e of enemies)if(!e.dead&&e.run===m37Run){if(e.pos.z<-280||e.def.fly)m37Set(e,e.def.fly?8:2);else if(e.m37!==4)m37Set(e,4);}if(v.cl>13.5){v.fin=2;skGo(5);if(NET.host)this.send();skClose(29);}}
  if(op&&(v.n>=C.N||v.tl>=T[4])&&S.ph>1){v.fin=1;v.tc=v.tl;skGo(5);skDrop();for(const e of enemies)if(!e.dead)m37Set(e,e.def.fly?8:4);}
  if(v.fin===1&&S.ph===5&&!SK.end&&S.t>6&&(skQuiet()||S.t>12)){if(v.n>=C.N)skClose();else skClose(30);}
  if((B.tr-=dt)<=0){B.tr=1;if(NET.host)this.send();}},
 send(){const v=SK.v,K=M37B.C,r=x=>Math.round(x*10);hostEv('sk','r',r(v.tl),K.H,Array.from(K.s,r),v.n,v.out,r(v.cl),v.bx.map(r),v.fin,SK.end>0?1:0);},
 wake(e,R,k){const x=e.pos.x,z=e.pos.z;if(e.m37!==9)m37Off(e);for(const q of enemies)if(!q.dead&&q.run===m37Run&&q.m37!==9&&Math.hypot(q.pos.x-x,q.pos.z-z)<R&&Math.random()<k)m37Off(q);},
 hit(e){if(e.run===m37Run&&e.m37!==9&&!(SK.v.fin===1))this.wake(e,9,.3);},
 boom(p,R){for(const q of M37B.V)if(!q.hide&&Math.hypot(q.x-p.x,q.z-p.z)<R+6)q.bt=rand(1.2,2.2);},
 noRk(c){return c&&c.pos&&Math.abs(c.pos.x-M37C.X)<9&&c.pos.z<-10;},
 sing(){if(G.state!=='playing'||!M37B.up)return;const n=performance.now();if(n-(M37B.ck||0)<350)return;M37B.ck=n;if(!m37Can()){if(SK.ph>0&&!SK.v.cl&&!SK.v.fin)toastSafe('門を閉める鍵は、門の上の操作箱');return;}if(NET.guest)guestEv('sk','b',1);else m37Press();},
 bgm(){const S=SK,v=S.v;if(v.cl>0||v.fin||S.ph===5)return 'silence';let n=0;for(const e of enemies)if(!e.dead&&!e.gone26)n++;return S.ph>3?'silence':S.ph===3&&n>2?'crisis':n>3?'battle':'silence';},
 chat:k=>!!M37K[k],
 frame(dt){const S=SK,v=S.v,B=M37B,C=M37C,on=G.state==='playing'||G.state==='win';if(!B.up)return;m26SndLoad();m31SndLoad();m34SndLoad();m37SndLoad();if(SM.ok&&!B.sm){SM.cap=[B.cap[0],B.cap[1],VR.on?300:MOB?440:600];if(smStart())B.sm=1;}
  if(dt>0&&on){if(NET.host&&SK.end>0&&(M37B.tr-=dt)<=0){M37B.tr=1;this.send();} // 終わりの無線の間も、相方へ列の場所と、決まった人数（v.fz）を送る
  if(NET.guest&&!v.fin)v.tl+=dt;if(v.cl>0){const q=v.cl;v.cl+=dt;m37Tobira(clamp(v.cl/6,0,1));if(q<6&&v.cl>=6){if(SFX.buf.a_nu_mon)playAt('a_nu_mon',new V3(C.X,3,-278),{gain:1,ref:40});G.shake=Math.max(G.shake,.12);SLABS.push(B.sb={minX:2.2,maxX:17.8,minZ:-278.55,maxZ:-278.3,y0:0,top:6.74});}}
   if(B.fr%5===0){m37Block();m37Mb();}m37Rows(dt);m37People(dt);m37Hako(dt);m37JuStep(dt);m37Flare(dt);m37FlL(dt);m37Rail();m37Tai(dt);m37Oto();if(B.fr%6===0)m37Kawa();}else B.fr++;
  m37Sora(dt);m37Hl(dt);m37Mure();m37Hi();if(B.sm)smDraw(B.V,on?dt:0);if(B.fr%6===0)m37Btn();if(G.state==='playing'){m37Goal();m37Tags();}else SKT.L=[];
  if(B.bl){const k=v.cl>0?(G.time*4%1<.5?1:.2):SK.ph>0?1:.4;if(B.bl.a!==k*1.1){B.bl.a=k*1.1;SKG.d=1;}}},
 gev(k,a){if(k==='b')m37Press();},
 ev(k,a){const B=M37B,v=SK.v,K=B.C;if(!B.up)return;if(k==='m')toastSafe(String(a[0]||''));else if(k==='c'){if(!(v.cl>0)){v.cl=.01;m37Kane();}}else if(k==='f')m37Sho(+a[0]||0,+a[1]||-120);else if(k==='h'){v.hx=a[0]|0;v.bx.splice(clamp(a[1]|0,0,9),1);m37Todo();}
  else if(k==='r'){v.tl=a[0]/10;v.n=a[3]|0;v.out=a[4]|0;if(a[5]>0&&!(v.cl>0)){v.cl=a[5]/10;}if(Array.isArray(a[6]))v.bx=a[6].map(x=>x/10);v.fin=a[7]|0;v.fz=a[8]|0;this.rows(a[1]|0,a[2]);}},
 rows(H,s){const C=M37C,K=M37B.C;if(!Array.isArray(s)||s.length!==C.R)return;if(H-K.H>8||H<K.H){K.H=H;for(let i=0;i<C.R;i++){K.s[i]=s[i]/10;K.w[i]=C.V;K.b[i]=K.c[i]=K.on[i]=0;}for(let k=0;k<C.R;k++)m37Fill(H+k);return;}while(K.H<H)m37Next();for(let i=0;i<C.R;i++){const d=s[i]/10+K.w[i]*.15-K.s[i];if(Math.abs(d)>2.6){K.s[i]=s[i]/10;K.on[i]=0;}else K.s[i]+=d*.3;}},
 save(){const K=M37B.C,r=x=>Math.round(x*10)/10;return {H:K.H,s:Array.from(K.s,r),am:M37B.am,tk:r(Math.max(0,M37B.tk)),ru:enemies.filter(e=>!e.dead).map(e=>e.run===m37Run?[e.m37,e.w37|0,Math.round(e.t37),e.c37==null?-1:e.c37,e.q37?1:0]:0)};},
 load(R,nt){const S=SK,B=M37B,C=M37C,v=S.v=Object.assign(this.st(),S.v&&typeof S.v==='object'?S.v:{});if(!B.up)return;const K=B.C;if(!Array.isArray(v.bx))v.bx=[];if(!Array.isArray(v.gq))v.gq=[];if(Array.isArray(R.s)&&R.s.length===C.R){K.H=R.H|0;for(let i=0;i<C.R;i++){K.s[i]=+R.s[i]||0;K.w[i]=C.V;K.b[i]=K.c[i]=0;K.l[i]=1;K.on[i]=0;}for(let k=0;k<C.R;k++)m37Fill(K.H+k);}
  if(!nt||B.am<0)B.am=R.am==null?-1:R.am|0;B.tk=+R.tk||0;B.fl=null;if(B.sb){const i=SLABS.indexOf(B.sb);if(i>=0)SLABS.splice(i,1);B.sb=null;}m37Tobira(clamp((v.cl||0)/6,0,1));if(v.cl>6)SLABS.push(B.sb={minX:2.2,maxX:17.8,minZ:-278.55,maxZ:-278.3,y0:0,top:6.74});B.dw=-1;
  if(!NET.guest&&Array.isArray(R.ru)){const E=enemies.filter(e=>!e.dead);R.ru.forEach((q,i)=>{const e=E[i];if(!e||!q)return;m37Set(e,clamp(q[0]|0,0,9),q[1]|0,q[3]>=0?q[3]|0:null);if(q[4])e.q37=1;if(q[0]===1)e.t37=+q[2]||10;});}
  if(v.fin===2&&!nt)S.ev.push([2,()=>{if(SK.D===this&&G.state==='playing'&&!SK.end)skClose(29);}]);if(v.fin===3)S.ev.push([3,()=>{if(SK.D===this&&G.state==='playing')endGame(false);}]);}};
