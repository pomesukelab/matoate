// ---- 非常階段：建物の外に鉄の階段を付け、屋上まで歩いて上がれるようにする。VR でもスマホでも同じ物（数は patch_save.py の svIron）
const VST={list:[],free:[],walls:new Map(),mat:null,rail:null,sign:null,near:null};
const ST_L=2.24,ST_G=1.25,ST_T=2.62,ST_S=ST_L+ST_G*2; // 1 本の長さ、踊り場、奥行き、全体の長さ
function vstMats(){if(VST.mat)return;const M=o=>new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.52,metalness:.42},o));VST.mat=M();VST.rail=M({metalness:.5});VST.rail.userData.vwMinor=true;
  const [c,x]=cv(1024,512);x.fillStyle='#0b7a43';x.fillRect(0,0,512,512);x.strokeStyle='#eafff2';x.lineWidth=14;x.strokeRect(16,16,480,480);x.fillStyle='#f4fff8';x.font='900 96px "Hiragino Sans","Noto Sans CJK JP",sans-serif';x.textAlign='center';x.fillText('非常階段',256,130);
  x.lineWidth=26;x.lineJoin='miter';x.beginPath();x.moveTo(84,420);x.lineTo(174,420);x.lineTo(174,350);x.lineTo(264,350);x.lineTo(264,280);x.lineTo(354,280);x.lineTo(354,210);x.stroke();x.beginPath();x.moveTo(392,300);x.lineTo(440,212);x.lineTo(488,300);x.closePath();x.fill();x.fillRect(424,290,32,120);x.font='900 74px "Hiragino Sans","Noto Sans CJK JP",sans-serif';x.fillText('屋上へ',150,236);
  // 高架道路の階段：上半分が上り口（高架道路へ）、下半分が、道路の側から見た下り口（地上へ）
  const step=(X,Y,k)=>{x.lineWidth=20;x.beginPath();x.moveTo(X,Y+(k>0?150:0));for(let i=0;i<4;i++){x.lineTo(X+30*(i+1),Y+(k>0?150-i*50:i*50));if(i<3)x.lineTo(X+30*(i+1),Y+(k>0?100-i*50:(i+1)*50));}x.stroke();};
  for(const [y,t,u] of [[0,'高架道路','入口'],[256,'階段','地上へ']]){x.fillStyle=y?'#0b7a43':'#0d4f9c';x.fillRect(512,y,512,256);x.strokeStyle='#f2fbff';x.lineWidth=10;x.strokeRect(524,y+12,488,232);x.lineJoin='miter';step(556,y+54,y?-1:1);x.fillStyle='#f6fcff';x.font='900 '+(y?96:72)+'px "Hiragino Sans","Noto Sans CJK JP",sans-serif';x.fillText(t,846,y+112);x.font='900 '+(y?72:84)+'px "Hiragino Sans","Noto Sans CJK JP",sans-serif';x.fillText(u,846,y+206);}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;txFree(t);VST.sign=new THREE.MeshBasicMaterial({map:t,color:0xe8e8e8,side:THREE.DoubleSide});}
// 屋上に出た所（壁から内側へ 3.4m、幅 1.9m）が空いているか。塔屋や、となりの高い建物の壁が目の前に来る所は選ばない
function vstRoof(b,ax,sg,g0){const cx=(b.minX+b.maxX)/2,cz=(b.minZ+b.maxZ)/2,q=(ax==='x'?b.w:b.d)/2,a=sg>0?q-3.4:-q-.6,c=sg>0?q+.6:-q+3.4,s0=g0-(ax==='x'?cz:cx)-.3,s1=s0+ST_G+.6,[x0,x1,z0,z1]=ax==='x'?[a,c,s0,s1]:[s0,s1,a,c],S=b.helo?null:bdSty(b.w,b.d,b.h,b.vt).ph;
  if(S&&Math.abs((x0+x1)/2-S[0])<(x1-x0+S[2])/2&&Math.abs((z0+z1)/2-S[1])<(z1-z0+S[3])/2)return false;
  for(const o of buildings)if(o!==b&&o.state===0&&o.top>b.h+.5&&(o.y0||0)<b.h+2&&o.maxX>cx+x0&&o.minX<cx+x1&&o.maxZ>cz+z0&&o.minZ<cz+z1)return false;return true;}
// 街ができたあとで、階段を置ける建物と面を探す。道から歩いて入れること、上り口の前と屋上の出口の前が空いていることを条件にする
function vstFind(b){const n=Math.max(3,Math.round(b.h/1.72)),cx=(b.minX+b.maxX)/2,cz=(b.minZ+b.maxZ)/2,w=b.w,d=b.d,h=b.h,i=Math.floor((cx-ORG)/PITCH),j=Math.floor((cz-ORG)/PITCH),bx=ORG+PITCH*i+BS,bz=ORG+PITCH*j+BS;
  const lane=r=>{for(let ri=0;ri<=GN+1;ri++){const R0=ORG+PITCH*ri,A=art(ri),a=A?R0+1.6:R0+RES.s-.1,b_=A?R0+RW-1.6:R0+RES.e+.1;if(r[1]>a&&r[0]<b_)return true;if(r[3]>a&&r[2]<b_)return true;}return false;}; // 車道には出さない
  const free=(r,m)=>{for(const q of buildings)if(q!==b&&q.state===0&&q.maxX>r[0]-2&&q.minX<r[1]+2&&q.maxZ>r[2]-2&&q.minZ<r[3]+2){if(q.maxX>r[0]-m&&q.minX<r[1]+m&&q.maxZ>r[2]-m&&q.minZ<r[3]+m)return false;for(const o of q.vo||(q.vo=bdOut(q)))if(o[1]>r[0]&&o[0]<r[1]&&o[3]>r[2]&&o[2]<r[3])return false;}for(const q of SLABS)if(q.maxX>r[0]&&q.minX<r[1]&&q.maxZ>r[2]&&q.minZ<r[3])return false;return true;};
  let best=null,bs=-1e9;for(const [ax,sg] of [['x',1],['x',-1],['z',1],['z',-1]]){const len=ax==='x'?d:w;if(len<ST_S+.7)continue;const wall=ax==='x'?cx+sg*w/2:cz+sg*d/2,c0=ax==='x'?cz-d/2:cx-w/2,e0=ax==='x'?bz:bx,rect=(s0,s1,t0,t1)=>{const a=wall+sg*t0,c=wall+sg*t1,m=Math.min(a,c),M=Math.max(a,c);return ax==='x'?[m,M,s0,s1]:[s0,s1,m,M];};
    for(const flip of [false,true])for(const off of [.35,(len-ST_S)/2]){const s=flip?c0+len-off-ST_S:c0+off,r=rect(s,s+ST_S,.06,ST_T+.2),gs=(n%2===1)!==flip?s+ST_S-ST_G:s;if(lane(r)||!free(r,-.02)||!vstRoof(b,ax,sg,gs))continue;
      // 上り口：端の外 2.6m と、そこから道へ抜ける通り（外側か、その先）が空いているか
      const g0=flip?s+ST_S:s-2.6,g1=flip?s+ST_S+2.6:s,G_=rect(g0,g1,.3,2.4);if(!free(G_,-.02))continue;const out=rect(g0,g1,2.4,7.5),on=rect(flip?g1:g0-6,flip?g1+6:g0,.3,2.4),ok1=free(out,-.05),ok2=free(on,-.05);if(!ok1&&!ok2)continue;
      const edge=ax==='x'?(sg>0?bx+32-wall:wall-bx):(sg>0?bz+32-wall:wall-bz),nr=flip?e0+32-(c0+len):c0-e0,sc=(edge<5?7:0)+(ok1?3:0)+(ok2?2:0)-Math.max(0,nr)*.25-(off>.4?1:0);if(sc>bs){bs=sc;{const gx=(G_[0]+G_[1])/2,gz=(G_[2]+G_[3])/2;if(outB(_wpv.set(gx,0,gz),-2.5)){bs=-1e9;best=null;continue;}}best={ax,sg,wall,s,flip,gs,r:rect(s,s+ST_S,0,ST_T+.12),gr:G_,h,cx,cz,w,d,sc};}}}
  if(!best)return null;best.n=n;best.rise=h/n;return best;}
function vstAll(){if(!GRIDMAP[MAPTYPE])return;rs(970);const C=[];for(const b of buildings){if(b.state||!b.lod||!b.rb||b.vt==='shed'||!b.vt||b.h<6.4||b.h>48||b.w<5||b.d<5)continue;C.push([Math.hypot((b.minX+b.maxX)/2-SPAWN.x,(b.minZ+b.maxZ)/2-SPAWN.z)+(b.h>32?26:b.h<10?10:0),b]);}C.sort((a,b)=>a[0]-b[0]);
  const used=new Map(),MX=svIron();let n=0;for(const [d,b] of C){if(n>=MX)break;const k=Math.floor(b.minX/PITCH)+','+Math.floor(b.minZ/PITCH),u=used.get(k)||0;if(u>=1)continue;const p=vstFind(b);if(!p||p.sc<2)continue;{const x=(p.gr[0]+p.gr[1])/2,z=(p.gr[2]+p.gr[3])/2;if(VST.list.some(q=>Math.hypot(q.gate.x-x,q.gate.z-z)<34))continue;}used.set(k,u+1);n++;
    // 屋上の壁に出入り口のすき間を開け、階段のある面のバルコニーと店の日よけをなくして作り直す（前は、階段を突き抜けていた）
    const gp=b.vg=vstGap(p),lm=b.lm,tg=(b.tg||[]).concat([gp.n]);let far;if(LITE2)far=bdFar(b.w,b.d,b.h,b.vt,b.vs,[.9,.9,.9],REALB.mats.MW,'conc',b.bk,b.fr,b.helo,tg,gp);
    else{REALB.gap=gp;REALB.helo=b.helo;REALB.blank=b.bk;REALB.low=b.lw;REALB.tight=tg;REALB.front=b.fr;const q=REALB.make(b.w,b.d,b.h,b.vt,b.vs);REALB.gap=REALB.blank=REALB.low=REALB.tight=REALB.front=null;REALB.helo=false;const o=b.rb;o.geometry.dispose();o.geometry=q.mesh.geometry;o.material=q.mesh.material;b.col=q.col;far=q.far(b.helo,gp);}
    lm.geometry.dispose();lm.geometry=far;rs(971+n);vstBuild(p,b);blocked.push([p.gr[0]-.3,p.gr[1]+.3,p.gr[2]-.3,p.gr[3]+.3]);}
  // 上り口と階段に重なる塀や植え込みは取り除く
  for(const k in BK){const D=BK[k],L=D.items;if(!L.length)continue;const keep=L.filter(it=>{let a=.5,c=.5;if(D.box){const s=Math.abs(Math.sin(it.yaw)),q=Math.abs(Math.cos(it.yaw));a=(q*D.he[0]+s*D.he[2])*it.s+.05;c=(s*D.he[0]+q*D.he[2])*it.s+.05;}return !vstAt(it.x,it.z,a,c);});if(keep.length!==L.length){keep.forEach((it,i)=>{it.i=i;});D.items=keep;}}rsEnd();rs(300);}
function vstGap(p){const n=p.ax==='x'?[p.sg,0]:[0,p.sg];return {n,s:p.gs+.10,e:p.gs+ST_G-.10,ax:p.ax,c:p.ax==='x'?p.cz:p.cx};}
function vstBuild(p,b){vstMats();const G_=[{p:[],n:[],c:[]},{p:[],n:[],c:[]}],W=(s,y,t)=>p.ax==='x'?[p.wall+p.sg*t,y,s]:[s,y,p.wall+p.sg*t],col=[[.30,.36,.33],[.34,.35,.36],[.42,.36,.27],[.26,.30,.36]][RND$()*4|0],pale=col.map(v=>v*1.25);
  const quad=(g,A,B,C,D,cc)=>{const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(q=>q/l);for(const P_ of [A,B,C,A,C,D]){g.p.push(...P_);g.n.push(...n);g.c.push(cc[0],cc[1],cc[2]);}};
  // 8 つの角から箱を作る（面の向きは中心から外へそろえる）
  const hexa=(g,V,cc)=>{const m=[0,1,2].map(k=>V.reduce((a,v)=>a+v[k],0)/8);for(const f of [[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[1,2,6,5],[0,3,7,4]]){let [A,B,C,D]=f.map(i=>V[i]);const n=[(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]),(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])],e=[(A[0]+C[0])/2-m[0],(A[1]+C[1])/2-m[1],(A[2]+C[2])/2-m[2]];if(n[0]*e[0]+n[1]*e[1]+n[2]*e[2]<0)[B,D]=[D,B];quad(g,A,B,C,D,cc);}};
  const box=(g,s0,s1,y0,y1,t0,t1,cc)=>hexa(g,[W(s0,y0,t0),W(s1,y0,t0),W(s1,y1,t0),W(s0,y1,t0),W(s0,y0,t1),W(s1,y0,t1),W(s1,y1,t1),W(s0,y1,t1)],cc);
  // 傾いた棒：(sa,ya)→(sb,yb)、t の位置と太さ
  const bar=(g,sa,ya,sb,yb,t,wd,ht,cc)=>hexa(g,[W(sa,ya-ht/2,t-wd/2),W(sb,yb-ht/2,t-wd/2),W(sb,yb+ht/2,t-wd/2),W(sa,ya+ht/2,t-wd/2),W(sa,ya-ht/2,t+wd/2),W(sb,yb-ht/2,t+wd/2),W(sb,yb+ht/2,t+wd/2),W(sa,ya+ht/2,t+wd/2)],cc);
  const M=G_[0],R=G_[1],n=p.n,ri=p.rise,sA=p.s,sB=p.s+ST_S,lane=k=>k%2?[1.40,2.52]:[.16,1.28],plats=[],path=[],PL=(s0,s1,t0,t1,top)=>{const a=W(s0,0,t0),b_=W(s1,0,t1);plats.push({minX:Math.min(a[0],b_[0]),maxX:Math.max(a[0],b_[0]),minZ:Math.min(a[2],b_[2]),maxZ:Math.max(a[2],b_[2]),top});};
  const up=p.flip?-1:1,s0=k=>k%2===0?(p.flip?sB-ST_G:sA+ST_G):(p.flip?sA+ST_G:sB-ST_G),wp=(s,y,t)=>path.push(new V3(...W(s,y,t)));wp(p.flip?sB+1.6:sA-1.6,0,1.3);wp(s0(0)-up*.6,0,.72);
  for(let k=0;k<n;k++){const [ta,tb]=lane(k),dir=(k%2===0?1:-1)*up,s=s0(k),y=k*ri,e=s+dir*ST_L,NS=8;
    for(let q=0;q<NS;q++){const a=s+dir*ST_L*q/NS,c=a+dir*(ST_L/NS+.03),yt=y+ri*(q+1)/NS;box(M,Math.min(a,c),Math.max(a,c),yt-.035,yt,ta+.03,tb-.03,pale);PL(Math.min(a,a+dir*ST_L/NS),Math.max(a,a+dir*ST_L/NS),ta,tb,yt);}
    for(const t of [ta+.015,tb-.015])bar(M,s-dir*.04,y+.02,e+dir*.04,y+ri+.02,t,.03,.24,col);
    const ls=dir>0?e:e-ST_G,le=dir>0?e+ST_G:e,yl=y+ri;box(M,ls,le,yl-.05,yl,.05,2.60,pale);for(const s2 of [ls+.04,le-.04])box(M,s2-.03,s2+.03,yl-.19,yl-.05,.08,2.60,col);PL(ls,le,-.02,2.62,yl);
    wp(s+dir*.1,y+.1,(ta+tb)/2);wp(e+dir*.62,yl,(ta+tb)/2);if(k<n-1)wp(e+dir*.62,yl,k%2?.72:1.96);
    // 手すり：外側（と内側の仕切り）
    const o=k%2?2.56:1.34;for(const [t,hs] of k%2?[[2.56,[1.08,.72,.38]],[1.36,[1.02]]]:[[1.32,[1.02]],[2.56,[]]])for(const hh of hs)bar(R,s,y+ri/NS+hh,e,yl+hh,t,.034,.034,col);
    for(let q=0;q<=3;q++){const f=q/3,a=s+dir*ST_L*f,ya=y+ri*(q?f:1/NS);box(R,a-.018,a+.018,ya-.05,ya+(k%2?1.08:1.02),(k%2?2.56:1.32)-.018,(k%2?2.56:1.32)+.018,col);}
    const es=dir>0?le-.03:ls+.03;for(const hh of [1.08,.72,.38]){bar(R,ls,yl+hh,le,yl+hh,2.56,.034,.034,col);box(R,es-.017,es+.017,yl+hh-.017,yl+hh+.017,.06,2.56,col);}for(const t of [.10,1.33,2.56])box(R,es-.02,es+.02,yl,yl+1.08,t-.02,t+.02,col);box(M,es-.006,es+.006,yl,yl+.11,.06,2.56,col);}
  // 柱
  const top=p.h+1.08;for(const s of [sA+.05,sA+ST_G,sB-ST_G,sB-.05])box(M,s-.05,s+.05,0,s===sA+.05||s===sB-.05?top-.05:p.h-.1,2.56,2.66,col);for(let y=3.4;y<p.h;y+=3.44)for(const s of [sA+.05,sB-.05])box(R,s-.03,s+.03,y-.03,y+.03,-.02,2.6,col);
  // 屋上への渡り
  const gs=p.gs,gc=gs+ST_G/2;PL(gs,gs+ST_G,-.7,.1,p.h);box(M,gs+.08,gs+ST_G-.08,p.h-.02,p.h+.03,-.42,.10,pale);for(const s of [gs+.09,gs+ST_G-.09])box(R,s-.02,s+.02,p.h,p.h+1.1,-.34,-.30,col);wp(gc,p.h,.8);wp(gc,p.h,-1.5);
  const mk=(g,mt)=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.p.length/3*2),2));q.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));const m=shade(new THREE.Mesh(q,mt),true,true);worldGroup.add(m);return m;};
  const ms=[mk(M,VST.mat),mk(R,VST.rail)],r=p.r,br={mesh:ms[0],plats,alive:true,hp:Infinity,minX:r[0]-1,maxX:r[1]+1,minZ:r[2]-1,maxZ:r[3]+1,c:new V3((r[0]+r[1])/2,p.h/2,(r[2]+r[3])/2),fixed:true,vst:true};bridges.push(br);blocked.push([r[0]-.1,r[1]+.1,r[2]-.1,r[3]+.1]);
  // 看板：道から見える向きに 2 枚
  const se=p.flip?sB+.05:sA-.05,sg=(A,B,C,D)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...A,...B,...C,...A,...C,...D],3));g.setAttribute('normal',new THREE.Float32BufferAttribute(new Array(18).fill(0).map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,.5,0,.5,1,0,0,.5,1,0,1],2));const m=new THREE.Mesh(g,VST.sign);worldGroup.add(m);ms.push(m);};
  {const y0=2.35,y1=3.45,A=W(se,y0,.35),B=W(se,y0,1.45),C=W(se,y1,1.45),D=W(se,y1,.35),dirS=p.flip?1:-1,vx=B[0]-A[0],vz=B[2]-A[2],nx=p.ax==='x'?0:dirS,nz=p.ax==='x'?dirS:0;((-vz)*nx+vx*nz>0)?sg(A,B,C,D):sg(B,A,D,C);
    const t=2.70,s_=p.flip?sB-1.15:sA+.05,E=W(s_,y0,t),F=W(s_+1.1,y0,t),H=W(s_+1.1,y1,t),I=W(s_,y1,t),ux=F[0]-E[0],uz=F[2]-E[2],mx=p.ax==='x'?p.sg:0,mz=p.ax==='x'?0:p.sg;((-uz)*mx+ux*mz>0)?sg(E,F,H,I):sg(F,E,I,H);}
  // 落ちないための見えない仕切り（遊ぶ人だけに効く）
  const wl=[],WL=(s0_,s1_,t0,t1,y0,y1)=>{const a=W(s0_,0,t0),c=W(s1_,0,t1);wl.push([Math.min(a[0],c[0]),Math.max(a[0],c[0]),Math.min(a[2],c[2]),Math.max(a[2],c[2]),y0,y1]);};WL(sA-.02,sB+.02,2.60,2.68,2,p.h+1);{const f=p.flip?[sA,sA+ST_G+.6]:[sB-ST_G-.6,sB];WL(f[0],f[1],1.4,2.62,0,1.1);for(const s of p.flip?[sB-ST_G,sB-.05]:[sA+.05,sA+ST_G])WL(s-.05,s+.05,2.56,2.66,0,2);}WL(sA+ST_G+.16,sB-ST_G-.16,1.31,1.37,0,p.h-ri*.2);const far=p.flip?sA:sB,ne=p.flip?sB:sA;WL(far-.04,far+.04,0,2.64,0,p.h+1);WL(ne-.04,ne+.04,0,2.64,ri*2-.3,p.h+1);
  const st={b,p,br,ms,walls:wl,path,gate:path[0].clone(),r};VST.list.push(st);for(const m of ms)m.userData.ko=1; /* まとめて描いても、あとで消せるように（dropStairs） */ b.stairs={br:[br],sl:[],ms,bx:[],col,pl:[M,R].map(g=>Uint8Array.from({length:g.p.length/108},(_,i)=>g.c[i*108]>col[0]*1.1?1:0))};for(let x=Math.floor((r[0]-2)/16);x<=Math.floor((r[1]+2)/16);x++)for(let z=Math.floor((r[2]-2)/16);z<=Math.floor((r[3]+2)/16);z++){const k=x*4096+z;let L=VST.walls.get(k);if(!L)VST.walls.set(k,L=[]);L.push(st);}}
// 崩れる建物の非常階段と看板を、建物といっしょに沈ませる（unbatchB から。前は、崩れ始めた瞬間に、ぱっと消えた）。スマホは、まとめたあとに元の形を捨てているので、まとめた形に残っている頂点（位置だけ）から作り直す：面の向きは 3 点から、色は箱ごとの控え pl（1 は明るい段と床）から、看板の絵の場所は決まった並びから。Quest は vwUnbatch が切り取る
function vstFall(b){const S=b&&b.stairs;if(!S||!S.pl||VR.on||b.state===2)return;const K=[VST.mat,VST.rail,VST.sign],R=[];
  if(b.bt){for(const q of b.bt)if(K.includes(q[0].material))R.push(q);}else for(const m of S.ms){const g=m.userData.koM;if(g&&g[0])R.push(g);else if(m.parent&&m.visible)R.push([m,0,m.geometry.attributes.position.count]);}
  b.mesh.updateWorldMatrix(true,false);const inv=b.mesh.matrixWorld.clone().invert(),UV=[0,0,.5,0,.5,1,0,0,.5,1,0,1];b.vsq=[];
  for(const [m,o,c] of R){m.updateWorldMatrix(true,false);const k=K.indexOf(m.material),e=m.matrixWorld.elements,A=m.geometry.attributes.position.array,z=k<2?3:2,P=new Float32Array(c*3),N=new Float32Array(c*3),X=new Float32Array(c*z);
    for(let i=0;i<c*3;i++)P[i]=A[o*3+i]+e[12+i%3];
    if(k>1)for(let i=0;i<c;i++){N[i*3+1]=1;X[i*2]=UV[i%6*2];X[i*2+1]=UV[i%6*2+1];}
    else for(let i=0;i<c*3;i+=9){const ux=P[i+3]-P[i],uy=P[i+4]-P[i+1],uz=P[i+5]-P[i+2],vx=P[i+6]-P[i],vy=P[i+7]-P[i+1],vz=P[i+8]-P[i+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1,f=S.pl[k][i/108|0]?1.25:1;for(let q=i;q<i+9;q+=3){N[q]=nx/l;N[q+1]=ny/l;N[q+2]=nz/l;for(let j=0;j<3;j++)X[q+j]=S.col[j]*f;}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute(k<2?'color':'uv',new THREE.BufferAttribute(X,z));const q=new THREE.Mesh(g,K[k]);q.castShadow=k<2;q.receiveShadow=true;inv.decompose(q.position,q.quaternion,q.scale);b.mesh.add(q);b.vsq.push(q);}}
function vstEnd(b){for(const q of b.vsq||[]){b.mesh.remove(q);q.geometry.dispose();}b.vsq=null;}
// 高架道路の階段（patch_stair.py）の看板：上り口の横と、入り口の上の両面。1 つの形にまとめる
function vstDeck(ZS,R0,xa,H){vstMats();const P=[],N=[],U=[],I=[],q=(x0,z0,x1,z1,y0,y1,up)=>{const k=P.length/3,l=Math.hypot(x1-x0,z1-z0),nx=-(z1-z0)/l,nz=(x1-x0)/l,v=up?.5:0;for(const [x,z,y,u,w] of [[x0,z0,y0,.5,0],[x1,z1,y0,1,0],[x1,z1,y1,1,.5],[x0,z0,y1,.5,.5]]){P.push(x,y,z);N.push(nx,0,nz);U.push(u,w+v);}I.push(k,k+1,k+2,k,k+2,k+3);};
  for(const z of ZS){const c=z+17.275;q(xa+.11,c-.9,xa+.11,c+.9,H+2.1,H+3,true);q(xa+.33,c+.9,xa+.33,c-.9,H+2.1,H+3,false);   // 入り口の上（踊り場の側＝高架道路、道路の側＝地上へ）
    q(R0+2.6,z-.17,R0+.8,z-.17,2.4,3.3,true);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);worldGroup.add(new THREE.Mesh(g,VST.sign));}
// 電線（高さ 7〜9m、左右 0.8m に広がる）が、屋上までの階段の中を通るか
function vstCross(x0,z0,x1,z1){const dx=x1-x0,dz=z1-z0;for(const {p} of VST.list){if(p.h<5)continue;let a=0,b=1;for(const [o,d,lo,hi] of [[x0,dx,p.r[0]-.85,p.r[1]+.85],[z0,dz,p.r[2]-.85,p.r[3]+.85]]){if(Math.abs(d)<1e-6){if(o<lo||o>hi)b=-1;continue;}const u=(lo-o)/d,v=(hi-o)/d;a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v));}if(a<b)return true;}return false;}
// 階段と上り口の前（VST.free は、高架道路と歩道橋の分）に重なるか。a・c は、置く物の半分の幅
const vstAt=(x,z,a,c)=>{const h=r=>x>r[0]-a&&x<r[1]+a&&z>r[2]-(c||a)&&z<r[3]+(c||a);return VST.free.some(h)||VST.list.some(({p})=>h(p.r)||h(p.gr));};
function vstClear(){VST.list=[];VST.free=[];VST.walls.clear();VST.near=null;}
function vstWalls(P_,r){const L=VST.walls.get(Math.floor(P_.x/16)*4096+Math.floor(P_.z/16));if(!L)return;for(const st of L){if(st.b.state!==0)continue;for(const w of st.walls){if(P_.y+1.5<w[4]||P_.y>w[5])continue;const cx=clamp(P_.x,w[0],w[1]),cz=clamp(P_.z,w[2],w[3]),dx=P_.x-cx,dz=P_.z-cz,d2=dx*dx+dz*dz,q=.38;if(d2>=q*q)continue;const d=Math.sqrt(d2);if(d>1e-4){P_.x+=dx/d*(q-d);P_.z+=dz/d*(q-d);}else if(w[1]-w[0]<w[3]-w[2])P_.x+=q;else P_.z+=q;}}}
// 建物の階段とは別の、遊ぶ人だけに効く仕切り。W は [x0,x1,z0,z1,y0,y1] の列（神社の石段）
function vstRail(W){const st={b:{state:0},walls:W,r:[1e9,-1e9,1e9,-1e9]},e=(k,f)=>Math.floor((f(...W.map(w=>w[k]))+(f===Math.min?-1:1))/16);for(let x=e(0,Math.min);x<=e(1,Math.max);x++)for(let z=e(2,Math.min);z<=e(3,Math.max);z++){const k=x*4096+z;let L=VST.walls.get(k);if(!L)VST.walls.set(k,L=[]);L.push(st);}}
const vstOn=()=>{const L=VST.walls.get(Math.floor(P.pos.x/16)*4096+Math.floor(P.pos.z/16));if(!L)return null;for(const st of L)if(st.b.state===0&&P.pos.x>st.r[0]&&P.pos.x<st.r[1]&&P.pos.z>st.r[2]&&P.pos.z<st.r[3])return st;return null;};
// 橋・階段の床を場所で引けるようにする（当たり判定は敵・隊員・自分が毎コマ何度も使う）
const VBR={n:-1,g:new Map(),none:[]};
VR.st=true; // ここまで読み込んだ印（最初の街は、この部品より先に作られる）
function brNear(x,z){if(!VR.st||(!VR.on&&!VST.list.length))return bridges;if(VBR.n!==bridges.length||VBR.a!==bridges){VBR.n=bridges.length;VBR.a=bridges;VBR.g.clear();for(const b of bridges)for(let i=Math.floor((b.minX-1)/16);i<=Math.floor((b.maxX+1)/16);i++)for(let j=Math.floor((b.minZ-1)/16);j<=Math.floor((b.maxZ+1)/16);j++){const k=i*4096+j;let L=VBR.g.get(k);if(!L)VBR.g.set(k,L=[]);L.push(b);}}return VBR.g.get(Math.floor(x/16)*4096+Math.floor(z/16))||VBR.none;}
