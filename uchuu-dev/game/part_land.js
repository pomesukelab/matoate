// ================= 目印の建物の足もと（電波塔の土台、ホテルの下の階、ドームの入口） =================
// 前は、無地のコンクリートの箱と円筒だった。形は建物と同じ材質（REALB.mats）で組み、看板と貼り紙は fp/x/land.webp の 1 枚（作り方は asset/town/land.mjs。名前は全部架空）。
// 街の乱数は使わない（使うと、あとに続く木の場所がずれる）
let LDM=null;
function ldMat(){if(LDM)return LDM;const [c,x]=cv(4,4);x.fillStyle='#22262a';x.fillRect(0,0,4,4);const t=new THREE.Texture(c);t.flipY=false;t.encoding=THREE.sRGBEncoding;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;
  fetch('fp/x/land.webp').then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(i=>{t.dispose();t.image=i;t.needsUpdate=true;txFree(t);}).catch(()=>{});
  LDM=sgMat();LDM.map=t;return LDM;} // 絵の上の 6 割（看板）は、夜に光る（sgMat と同じ決まり）
const LDU=(x,y,w,h)=>[(x+1)/1024,(y+1)/512,(x+w-1)/1024,(y+h-1)/512],LDP=i=>LDU(i*128,320,128,192),LDL=i=>LDU(768+(i%2)*64,320+(i>>1)*96,64,96);
// 面の道具：f は壁 1 面（o 左下、t 横、n 外向き、L 長さ）。円く並ぶ壁にも使える
function ldNew(){const K=REALB.kit,g=K.GB(),P=K.P_,S={p:[],n:[],u:[],i:[]},L={g,P},W=[];
  L.arc=(r,a,w)=>{const c=Math.cos(a),s=Math.sin(a);return {o:[c*r-s*w/2,0,s*r+c*w/2],t:[s,0,-c],n:[c,0,s],L:w};};
  L.fq=(s,f,a0,a1,y0,y1,o,col,uv)=>K.fq(g,s,f,a0,a1,y0,y1,o,uv||null,col);
  L.rev=(s,f,a0,a1,y0,y1,d)=>K.reveal(g,s,f,a0,a1,y0,y1,d);
  // 箱。m は描く面（1 手前 2 奥 4 上 8 下 16 左 32 右）
  L.bx=(s,f,a0,a1,y0,y1,o0,o1,col,m)=>{m=m==null?61:m;const q=(a,b,c,d,n)=>g.quad(s,a,b,c,d,n[0],n[1],n[2],null,col),n=f.n,t=f.t,A=(a,y,o)=>P(f,a,y,o);
    if(m&1)q(A(a0,y0,o1),A(a1,y0,o1),A(a1,y1,o1),A(a0,y1,o1),n);if(m&2)q(A(a1,y0,o0),A(a0,y0,o0),A(a0,y1,o0),A(a1,y1,o0),[-n[0],0,-n[2]]);if(m&4)q(A(a0,y1,o1),A(a1,y1,o1),A(a1,y1,o0),A(a0,y1,o0),[0,1,0]);if(m&8)q(A(a0,y0,o0),A(a1,y0,o0),A(a1,y0,o1),A(a0,y0,o1),[0,-1,0]);
    if(m&16)q(A(a0,y0,o0),A(a0,y0,o1),A(a0,y1,o1),A(a0,y1,o0),[-t[0],0,-t[2]]);if(m&32)q(A(a1,y0,o1),A(a1,y0,o0),A(a1,y1,o0),A(a1,y1,o1),t);};
  // 奥の見えるガラス。k は店の種類（0 売店 4 受付 7 喫茶）
  L.gls=(f,a0,a1,y0,y1,o,k)=>{W.push([g.sl[1].p.length/3,k]);g.aux=[(k+.5)/256,(Math.min(255,Math.round((a1-a0)*10))+.5)/256,0,.94];K.fq(g,1,f,a0,a1,y0,y1,o,[0,0,1,0,1,1,0,1]);g.aux=[0,0,0,0];};
  L.rail=(f,a0,a1,y0,y1,o)=>{g.aux=[0,0,0,.92];K.fq(g,1,f,a0,a1,y0,y1,o,[0,0,1,0,1,1,0,1]);K.fq(g,1,{o:P(f,a1,0,0),t:f.t.map(v=>-v),n:f.n.map(v=>-v),L:0},0,a1-a0,y0,y1,-o+.02,[0,0,1,0,1,1,0,1]);g.aux=[0,0,0,0];};
  L.cyl=(s,f,a,o,r,y0,y1,n,col)=>{const c=P(f,a,0,o);g.cyl(s,c[0],y0,c[2],r,y1-y0,n,col);};
  // 看板の絵 1 枚
  L.sg=(f,a0,a1,y0,y1,o,r)=>{const i=S.p.length/3;S.p.push(...P(f,a0,y0,o),...P(f,a1,y0,o),...P(f,a1,y1,o),...P(f,a0,y1,o));for(let k=0;k<4;k++)S.n.push(f.n[0],0,f.n[2]);S.u.push(r[0],r[3],r[2],r[3],r[2],r[1],r[0],r[1]);S.i.push(i,i+1,i+2,i,i+2,i+3);};
  // 枠の付いた貼り紙（幅 .9）と、扉の並び
  L.post=(f,a,y,o,i)=>{L.bx(3,f,a-.52,a+.52,y-.07,y+1.47,o,o+.06);L.sg(f,a-.45,a+.45,y,y+1.35,o+.065,i<6?LDP(i):LDU(896,320,128,192));};
  L.door=(f,a0,a1,o,y1)=>{const n=Math.round((a1-a0)/1.15),w=(a1-a0)/n;for(let k=0;k<=n;k++)L.bx(2,f,a0+k*w-.04,a0+k*w+.04,.03,y1,o,o+.09,null,49);L.bx(2,f,a0,a1,2.28,2.38,o,o+.10,null,13);L.bx(2,f,a0,a1,.03,.12,o,o+.07,null,5);if(!MOB)for(let k=0;k<n;k++)L.bx(2,f,a0+k*w+(k&1?.12:w-.17),a0+k*w+(k&1?.17:w-.12),.85,1.35,o+.1,o+.14,null,49);};
  L.done=(cx,cz,w0,tr)=>{const M=REALB.mats,mats=[w0,M.glassMat,M.frameMat,M.darkMat,M.roofM,M.awnMat,null,tr],add=(S,m,sh)=>{if(!S.p.length||!m)return null;const G=new THREE.BufferGeometry(),f=(a,k)=>new THREE.BufferAttribute(new Float32Array(a),k);G.setAttribute('position',f(S.p,3));G.setAttribute('normal',f(S.n,3));G.setAttribute('uv',f(S.u,2));if(S.c)G.setAttribute('color',f(S.c,3));if(S.a)G.setAttribute('aux',f(S.a,4));
      G.setIndex(S.i);G.computeBoundingSphere();G.userData.keep=true;const o=shade(new THREE.Mesh(G,m),sh,true);o.position.set(cx,0,cz);worldGroup.add(o);return o;},O=g.sl.map((S,i)=>add(S,mats[i],i!==1));add(S,ldMat(),true);
    // VR の窓は、店の種類を頂点の範囲で受けとる（part_win.js の wnAttr）
    if(O[1]){const R=[],e=g.sl[1].p.length/3;let v=0;for(const [a,k] of W){if(a>v)R.push([v,a-v,w0,null]);R.push([a,4,w0,shopMats[k],1]);v=a+4;}if(e>v)R.push([v,e-v,w0,null]);O[1].userData.wn=R;}};
  return L;}
// ---- 電波塔の土台（30m 四方、高さ 4m）と、まん中のエレベーターの塔
function ldTower(cx,cz){const L=ldNew(),{g,bx,fq,gls,sg}=L,M=REALB.mats.MW,WH=[1.5,1.5,1.48],DK=[.62,.62,.64],OR=[1.65,.50,.20],TW=[1.35,1.35,1.33];g.col=TW;
  REALB.kit.sides(30,30).forEach((f,si)=>{const O=[[1.2,8.4],[11.4,18.6],[21.6,28.8]];let u=0;for(const [a,b] of O.concat([[30,30]])){if(a>u){fq(0,f,u,a,0,3.3,0);bx(7,f,u,a,0,.34,0,.05,DK,53);}u=b;}
    // 左右の店
    for(const [i,k] of [[0,0],[2,7]]){const [a,b]=O[i];L.rev(0,f,a,b,.03,3.3,.34);bx(7,f,a,b,0,.36,-.34,-.14,DK,5);gls(f,a,b,.36,3.3,-.33,k);if(!MOB)for(let q=1;q<3;q++)bx(2,f,a+q*2.4-.035,a+q*2.4+.035,.36,3.3,-.34,-.26,null,49);bx(2,f,a,b,3.2,3.3,-.34,-.25,null,9);}
    // 入口：奥まった扉、ひさし、柱、看板
    L.rev(0,f,11.4,18.6,.03,3.3,1.4);gls(f,11.4,18.6,.03,3.3,-1.39,4);L.door(f,11.4,18.6,-1.38,3.3);bx(7,f,10.3,19.7,3.3,3.52,.16,1.75,WH,61);bx(7,f,10.3,19.7,3.38,3.46,1.75,1.78,OR,1);for(const a of [10.8,19.2])L.cyl(2,f,a,1.42,.085,0,3.3,8);
    bx(3,f,12.3,17.7,3.52,5.04,1.42,1.56,null,55);sg(f,12.36,17.64,3.56,5.0,1.565,LDU(640,0,384,106));
    // 上の帯、塔の名前、貼り紙
    bx(7,f,0,30,3.3,4.02,-.02,.16,WH,13);bx(7,f,0,30,3.42,3.54,.16,.185,OR,13);if(si<2){bx(3,f,.72,8.88,3.62,5.0,.02,.24,null,63);sg(f,.8,8.8,3.65,4.975,.245,LDU(0,0,640,106));}
    [[9.2,1],[10.55,0],[19.45,5],[20.8,6]].forEach(([a,i])=>L.post(f,a,.95,.0,i));
    // 屋上のふちの手すり
    const n=MOB?8:12;for(let k=0;k<n;k++){const a=.3+k*29.4/n;bx(2,f,a-.03,a+.03,4,5.06,-.36,-.30,null,51);}bx(2,f,.3,29.7,5.04,5.11,-.37,-.29,null,7);for(const y of [4.36,4.70])bx(2,f,.3,29.7,y,y+.035,-.35,-.31,null,3);});
  g.quad(4,[-15,4,15],[15,4,15],[15,4,-15],[-15,4,-15],0,1,0,[-2.5,2.5,2.5,2.5,2.5,-2.5,-2.5,-2.5],[.92,.92,.92]);
  // エレベーターの塔：ガラスの箱と、すみの柱、ふもとの乗り場（Quest の窓の計算 VGM は、1 階分＝v が 0〜1 の板しか描けないので、階ごとに分ける。分けないと、2 階から上が真っ白になる）
  REALB.kit.sides(5,5).forEach(f=>{g.aux=[.31,.62,2,0];if(VR.on)for(let k=0;k<9;k++){g.aux[0]=(.31+k*.137)%1;g.aux[1]=(.62+k*.083)%1;fq(1,f,0,5,4+26/9*k,4+26/9*(k+1),0,null,[0,0,4,0,4,1,0,1]);}else fq(1,f,0,5,4,30,0,null,[0,0,4,0,4,9,0,9]);g.aux=[0,0,0,0];bx(7,f,-.12,.18,4,30,-.18,.12,WH,49);for(let y=10.5;y<30;y+=6.5)bx(7,f,0,5,y-.12,y+.12,0,.10,OR,13);bx(7,f,-1,6,4,6.9,.1,1.4,WH,49);bx(7,f,-1.4,6.4,6.9,7.15,-.1,1.7,WH,61);gls(f,1,4,4.05,6.6,1.41,4);});
  L.done(cx,cz,M.panel,M.trimG||M.granite);}
// ---- ホテルの下の階（半径 15m の円、高さ 5m）
function ldHotel(cx,cz){const L=ldNew(),{g,bx,fq,gls,sg}=L,M=REALB.mats.MW,N=24,w=2*15*Math.sin(Math.PI/N),r=15*Math.cos(Math.PI/N),ST=[1.62,1.56,1.44],DK=[.60,.56,.52],GD=[1.55,1.10,.62];g.col=ST;
  for(let k=0;k<N;k++){const a=k/N*Math.PI*2,f=L.arc(r,a,w),en=k===18,nr=k>=17&&k<=19;
    bx(7,f,-.30,.30,0,4.0,-.35,.24,ST,49);bx(7,f,-.34,.34,0,.42,-.2,.29,DK,53);
    if(!en){bx(7,f,.30,w-.30,0,.40,-.38,-.12,DK,5);gls(f,.30,w-.30,.40,3.45,-.36,k%5===2?0:7);bx(2,f,.30,w-.30,3.45,3.55,-.40,-.24,GD,13);fq(3,f,.30,w-.30,3.55,4.0,-.30);if(!MOB)bx(2,f,w/2-.03,w/2+.03,.40,3.45,-.37,-.29,GD,49);}
    else{gls(f,.30,w-.30,.03,3.45,-.36,4);L.door(f,.30,w-.30,-.35,3.45);fq(7,f,.30,w-.30,3.45,4.0,-.30,ST);}
    bx(7,f,0,w,3.98,5.0,-.35,.34,ST,13);bx(2,f,0,w,4.06,4.13,.34,.37,GD,13);bx(2,f,0,w,4.86,4.93,.34,.37,GD,13);
    {const i0=L.arc(12*Math.cos(Math.PI/N),a,2*12*Math.sin(Math.PI/N)),A=L.P(f,0,5,0),B=L.P(f,w,5,0),C=L.P(i0,i0.L,5,0),D=L.P(i0,0,5,0);g.quad(4,A,B,C,D,0,1,0,null,[.95,.95,.95]);}
    L.rail(f,.04,w-.04,5.02,5.98,.12);bx(2,f,0,w,5.98,6.05,.07,.17,GD,7);
    if(k===21||k===15){bx(3,f,.22,w-.22,4.06,4.98,.36,.42,null,61);sg(f,.26,w-.26,4.10,4.94,.425,LDU(640,106,384,106));}
    if(k===16||k===20)L.post(f,w/2,1.0,-.33,4);}
  // 車寄せのひさし（正面は -z）
  const f={o:[5.4,0,-14.7],t:[-1,0,0],n:[0,0,-1],L:10.8};bx(7,f,0,10.8,4.18,4.56,-.4,3.1,ST,61);bx(2,f,0,10.8,4.24,4.31,3.1,3.13,GD,13);for(const a of [.7,10.1]){L.cyl(7,f,a,2.5,.24,.3,4.18,MOB?10:16,ST);bx(7,f,a-.36,a+.36,0,.32,2.14,2.86,DK,53);}
  bx(3,f,1.2,9.6,4.58,5.98,2.72,2.9,null,63);sg(f,1.28,9.52,4.60,5.965,2.905,LDU(0,106,640,106));bx(3,f,2.0,8.8,.0,.035,.2,2.9,[1.3,.22,.20],5);
  L.done(cx,cz,M.panel,M.trimG||M.granite);}
// ---- ドームの足もと（半径 17.4m）：斜めの柱、窓、入口 4 つ、名前の看板、膜の上の筋
function ldDome(cx,cz){const L=ldNew(),{g,bx,fq,gls,sg,P}=L,M=REALB.mats.MW,N=32,R0=17.2,w=2*R0*Math.sin(Math.PI/N),r=R0*Math.cos(Math.PI/N),CN=[1.02,1.02,1.0],DK=[.70,.70,.70],BL=[.34,.62,1.20],WH=[1.4,1.4,1.38];g.col=CN;
  for(let k=0;k<N;k++){const f=L.arc(r,(k+.5)/N*Math.PI*2,w),c=L.arc(R0,k/N*Math.PI*2,1.0),near=k%8===4;
    fq(0,f,0,w,0,.72,0);bx(7,f,0,w,.72,.80,-.05,.12,DK,5);gls(f,0,w,.80,3.5,0,[7,0,4,7,0][k%5]);fq(3,f,0,w,3.5,4.2,0);if(!MOB)for(const y of [3.6,3.78,3.96])bx(2,f,0,w,y,y+.05,0,.10,null,5);
    bx(7,f,-.03,w+.03,4.15,4.78,-1.3,.45,WH,13);bx(7,f,-.03,w+.03,4.30,4.46,.45,.48,BL,1);
    if(!near){const A=(a,y,o)=>P(c,a,y,o),n=c.n,q=(a,b,e,d,m)=>g.quad(0,a,b,e,d,m[0],m[1],m[2]),h=.29;q(A(0,0,1.35),A(1,0,1.35),A(1,4.15,.35),A(0,4.15,.35),[n[0]*.97,.235,n[2]*.97]);q(A(0,0,-.1),A(0,0,1.35),A(0,4.15,.35),A(0,4.15,-.1),c.t.map(v=>-v));q(A(1,0,1.35),A(1,0,-.1),A(1,4.15,-.1),A(1,4.15,.35),c.t);}}
  for(let e=0;e<4;e++){const f=L.arc(R0,e/4*Math.PI*2+Math.PI/4,7),B={o:P(f,0,0,-.1),t:f.n,n:f.t.map(v=>-v),L:3.6},C={o:P(f,7,0,3.5),t:f.n.map(v=>-v),n:f.t,L:3.6};
    bx(0,f,0,.5,0,3.55,-.1,3.5,CN,49);bx(0,f,6.5,7,0,3.55,-.1,3.5,CN,49);bx(7,f,-.5,7.5,3.55,3.92,-.3,4.3,WH,61);bx(7,f,-.5,7.5,3.62,3.74,4.3,4.33,BL,1);gls(f,.5,6.5,.03,3.55,.5,4);L.door(f,.5,6.5,.51,3.55);bx(7,f,0,7,0,.04,-.1,3.9,DK,5);
    bx(3,f,1.35,6.75,3.92,5.36,3.9,4.06,null,63);sg(f,1.42,6.68,3.95,5.33,4.065,LDU(640,212,384,106));bx(3,f,.22,1.22,3.92,5.36,3.9,4.06,null,63);sg(f,.27,1.17,3.95,5.33,4.065,LDL(e));
    L.post(B,.95,1.0,0,2);L.post(B,2.25,1.0,0,3);L.post(C,1.35,1.0,0,3);L.post(C,2.65,1.0,0,2);for(const a of [2.5,4.5]){bx(2,f,a-.03,a+.03,0,1.0,1.7,1.76,null,51);bx(2,f,a-.03,a+.03,0,1.0,3.2,3.26,null,51);bx(2,f,a-.025,a+.025,.98,1.04,1.7,3.26,null,55);}}
  for(const s of [-1,1]){const f={o:[-5*s,0,17.1*s],t:[s,0,0],n:[0,0,s],L:10};bx(3,f,-.08,10.08,4.80,6.52,-.16,0,null,63);sg(f,0,10,4.84,6.48,.005,LDU(0,212,640,106));for(const a of [1.2,5,8.8])bx(2,f,a-.05,a+.05,4.7,6.3,-.9,-.16,null,53);}
  // 膜の上の筋（前は 1 本 384 枚の管だった。見える側だけの帯にする）
  const n=MOB?20:32,H=.62*16;for(let q=0;q<12;q++){const a=q/12*Math.PI,c=Math.cos(a),s=Math.sin(a),pt=(t,d,h)=>{const x=Math.cos(t)*(16.03+h),y=4.2+Math.sin(t)*(H+.03+h);return [c*x-s*d,y,s*x+c*d];};for(let k=0;k<n;k++){const t0=k/n*Math.PI,t1=(k+1)/n*Math.PI,tm=(t0+t1)/2,nx=Math.cos(tm)*.62,ny=Math.sin(tm),l=Math.hypot(nx,ny);g.quad(3,pt(t0,.09,.05),pt(t0,-.09,.05),pt(t1,-.09,.05),pt(t1,.09,.05),c*nx/l,ny/l,s*nx/l);}}
  L.done(cx,cz,M.conc,M.trim||M.conc);}
