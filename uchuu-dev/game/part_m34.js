// ================= 作戦 34「六時の橋」 =================
// 明け方の渓谷。谷の上の道を歩いて避難する 1,200 人が、鉄の橋を渡りきるまで、橋の手前（西）で群れを食い止める。六時に「落とせ」と命令が来ても、まだ人が橋の上にいる。落とす時刻は、起爆の箱のそばにいる人が決める
// 地形は、この作戦だけの物（m34Y）：川の両側が高さ 30m の台地で、z=-80 の所に、鉄の橋（西の口 x=-18、東の口 x=78）がかかる。道は、両はしとも、尾根の下のトンネルに入る
const M34L=[];/*M34L*/
// 橋：H 高さ、X・Z まん中、XW・XE 西と東の口、T0・T1 トンネルの口、YB けたの下、GB 落ちる床。列：N 人、Q 段の数（4 人で 1 段）、R 輪の段数、G 間、V 速さ、S1 渡った所、SE トンネルへ消える所、ZC まん中の z、F0 いちばん前の段の始まり。時計：MN 1 分の秒、T6 六時まで。BX 起爆の箱、WR 線が切れる所、LIM 抜けてよい虫の数（難しさごと）
const M34C={H:30,Z:-80,X:30,XW:-18,XE:78,T0:-84,T1:130,YB:28.25,GB:[-1,61],N:1200,Q:300,R:134,G:1.75,V:2,S1:162,SE:223,ZC:-82,F0:82,MN:40,T6:240,BX:[85.5,-70.6],WR:[10,-75.5],LIM:[40,30,24,20,16],NU:[1.1,1.3,1,.62,.5],NG:[1.7,2.3,1.5,.75,.55],HX:[2.2,2,1.35,1,1]};
// 大きな群れ：[出る時刻（時計の秒）, 来る側（0 北、1 南、2 両方）, 数]。間は、少しずつ来る
const M34G=[[84,0,20],[146,1,22],[204,2,26],[262,2,28],[316,2,28],[368,2,28],[420,2,28]];
const M34B={up:0,br:null,C:null,P:[],fr:0,kid:null};
function m34Is(){const m=MISSIONS[stageIdx];return !!(m&&m.sk===34);}
// ---- 地形。d 川のまん中からの m。橋のそば（a が小さい所）は、でこぼこを付けない
function m34Y(x,z){const a=Math.abs(z+80),xr=x-riverX(z),ax=Math.abs(xr),f=tstep_(12,46,a),o=xr<0?0:37,d=ax+(f?f*(9*(NAT.fbm(z/36+o,1.3,x/120,3)-.5)*2+3*(NAT.fbm(z/10+o,4.1,x/40,2)-.5)*2):0),t=tstep_(17,36,d);
  let y=30*(.86*t+.14*tstep_(34,45+11*tstep_(9,22,a),d)); // 橋のつけ根は、口（d=48）の手前で道の高さになる
  if(t>.01&&t<.99)y+=1.5*Math.sin(y*.84+o+z*.02)*Math.sin(Math.PI*t)*(.25+.75*f); // 岩の段
  const w=tstep_(9,34,a)*tstep_(36,74,d);if(w)y+=w*(3.6*(NAT.fbm(x/66+5.3,2,z/66+.7,4)-.5)*2+.8*(NAT.fbm(x/16,3,z/16,2)-.5)*2);
  // 谷へ落ちた人が、歩いてもどれる坂（両岸の南。崖をけずった、ゆるい道）
  {const z0=xr<0?8:0,u=(z-z0)/66;if(u>-.08&&u<1.1){const c=clamp(u,0,1),k=(1-tstep_(3.4,6.8,Math.abs(ax-20-25*c)))*tstep_(-.08,0,u)*(1-tstep_(1,1.1,u));y+=(.9+26.6*c-y)*k;}}
  // 道がくぐる尾根
  const q=Math.max(-84-x,x-130);if(q>0){if(a<8.2&&q<18)return 30;const n=(NAT.fbm(x/19+o,6,z/19,3)-.5)*2,L=1-tstep_(17,31,a+5*n);if(L)y+=L*22*(.46*tstep_(.3,4.5,q)+.54*tstep_(4,27,q))*(1+.16*n);}
  return y;}
function m34Slope(x,z){const e=1.5;return Math.hypot(groundY(x+e,z)-groundY(x-e,z),groundY(x,z+e)-groundY(x,z-e))/(2*e);}
// 木や岩を置いてよい所か。r その物の半径、k 1 木、2 大きな岩、3 しげみと草。道と橋のまわり、群れの通る野原、坂、急な斜面には置かない
function m34Ok(x,z,r,k){const a=Math.abs(z+80),d=Math.abs(x-riverX(z));if(a<11+r&&x>-100&&x<146)return false;if(a<(k===3?12:24)+r&&d<62)return false;const u=(z-(x<riverX(z)?8:0))/66;if(u>-.1&&u<1.15&&Math.abs(d-20-25*clamp(u,0,1))<(k===3?4:6)+r)return false;
  if(k){const e=Math.hypot((x+50)/44,(z+80)/66),g=Math.hypot((x-100)/30,(z+84)/38);if(k<3&&(e<1||g<1)&&NAT.n3(x*.31,7,z*.31)<.80)return false;if(k===1&&d<13||m34Slope(x,z)>(k===2?.42:.95))return false;}return true;}
function m34Tuft(){let x,z,t=0;do{z=rand(-MAP,MAP);x=Math.random()<.25?riverX(z)+(Math.random()<.5?-1:1)*rand(10.5,18):rand(-MAP,MAP);}while(t++<40&&!m34Ok(x,z,.3,3));return [x,z];}
// 地面の絵（道・草・かげ・かわき）：急な所は、草も土もない岩にする。赤（道）に少しだけ入れておくと、下草も生えない
function m34Splat(D,N,S,k){for(let j=0;j<N;j++){const z=(j+.5)/k-S;for(let i=0;i<N;i++){const x=(i+.5)/k-S,c=tstep_(.55,1.0,m34Slope(x,z));if(c<=0)continue;const o=(j*N+i)*4;D[o]=Math.max(D[o]*(1-c),c>.3?34:0);D[o+1]*=1-c;}}}
// がけの岩肌：遠くのがけ（part_far.js の farCliffMat）と同じ絵を、面の向きに合わせて横から貼る
const m34Cliff=()=>`
 {vec3 N=normalize(vNg);float sl=1.-smoothstep(.62,.80,N.y+(an.b-.45)*.18);bool X=abs(N.x)>abs(N.z);vec2 h=vec2(X?vWg.z:vWg.x,-vWg.y),pw=h+vec2(3.1*sin(h.y*.083+h.x*.021),2.3*sin(h.x*.057)+1.1*sin(h.x*.17+h.y*.06));vec4 q=texture2D(nCl,pw/vec2(58.,24.)),e=texture2D(nCl,pw/vec2(15.,6.1)+.31);
  float y=vWg.y+(e.r-.5)*3.,b=sin(y*.62)*.5+sin(y*1.7+1.)*.3+sin(y*.21)*.6,cv=mix(1.,q.a,.5)*mix(1.,e.a,.42);vec3 al=mix(vec3(.265,.225,.180),vec3(.40,.365,.315),clamp(.45+b*.42+(q.g-.5),0.,1.));al*=(.40+1.05*q.r)*(.62+.62*e.r)*mix(.42,1.,cv)*1.05;
  al=mix(al,g*.9,(1.-smoothstep(.42,.60,e.r))*smoothstep(.35,.62,N.y)*.7);c=mix(c,al,sl);nGN*=1.-sl;nG3=((X?vec3(0.,0.,1.):vec3(1.,0.,0.))*((q.g-.5)*1.7+(e.g-.5)*1.1)+vec3(0.,(q.b-.5)*1.7+(e.b-.5)*1.1,0.))*sl*.95;}
  `;
// ---- 絵（fp/nu/hashi.webp。作り方は asset/town/hashi.py）の範囲。[左,上,右,下] 画素
function m34Mat(){return m34Mat.m||(m34Mat.m=(()=>{const m=new THREE.MeshStandardMaterial({map:ptImg('fp/nu/hashi.webp','#6b5a50'),vertexColors:true,roughness:.84,metalness:0,envMapIntensity:.55});m.userData.vrPlain=false;m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>','vec3 mKr=gl_FragColor.rgb;\n#include <fog_fragment>\n gl_FragColor.rgb=mix(mKr,gl_FragColor.rgb,smoothstep(.05,.5,vColor.r));');};m.customProgramCacheKey=()=>'m34h';return m;})());} // トンネルの中（点の色が暗い所）には、日の当たるもやを重ねない
// 形をためる入れ物。q：四角 a 左上 b 左下 c 右下 d 右上（表から見て）、t 絵の範囲、k 4 つの角の明るさ
function m34Bd(){const P=[],N=[],U=[],C=[],I=[],G={P,N,U,C,I};
  const q=G.q=(a,b,c,d,t,k)=>{const o=P.length/3,x1=b[0]-a[0],y1=b[1]-a[1],z1=b[2]-a[2],x2=c[0]-a[0],y2=c[1]-a[1],z2=c[2]-a[2];let n=[y1*z2-z1*y2,z1*x2-x1*z2,x1*y2-y1*x2];const l=Math.hypot(...n)||1;n=n.map(v=>v/l);P.push(...a,...b,...c,...d);const u0=(t[0]+1.2)/1024,v0=(t[1]+1.2)/1024,u1=(t[2]-1.2)/1024,v1=(t[3]-1.2)/1024;U.push(u0,v0,u0,v1,u1,v1,u1,v0);for(let i=0;i<4;i++){N.push(n[0],n[1],n[2]);const e=k==null?1:Array.isArray(k)?k[i]:k;C.push(e,e,e);}I.push(o,o+1,o+2,o,o+2,o+3);};
  // 角材：p から e へ。w 横の幅、h 縦の厚さ、ts 横の面の絵（8m 分の帯 [上,下]）、tt 上下の面の絵、end 1 なら両はしの面も、k 明るさ
  G.beam=(p,e,w,h,ts,tt,k,end)=>{const D=[e[0]-p[0],e[1]-p[1],e[2]-p[2]],L=Math.hypot(...D),X=D.map(v=>v/L);let S=Math.abs(X[1])>.95?[0,0,1]:[-X[2],0,X[0]];const m=Math.hypot(...S);S=S.map(v=>v/m);const V=[S[1]*X[2]-S[2]*X[1],S[2]*X[0]-S[0]*X[2],S[0]*X[1]-S[1]*X[0]],s0=V[1]<0?-1:1,at=(u,a,b)=>[0,1,2].map(i=>p[i]+X[i]*u+S[i]*a*w/2+V[i]*b*s0*h/2),n=Math.max(1,Math.ceil(L/8-.01));
    for(let i=0;i<n;i++){const u0=L*i/n,u1=L*(i+1)/n,g=(u1-u0)/8*512,f=(a,b,c,d,t,j)=>{const A=at(a[0],a[1],a[2]),B=at(b[0],b[1],b[2]),Q=at(c[0],c[1],c[2]),E=at(d[0],d[1],d[2]);q(A,B,Q,E,t,k==null?j:k*j);};const r=ts=>[512,ts[0],512+g,ts[1]];
      if(s0>0){f([u0,1,1],[u0,1,-1],[u1,1,-1],[u1,1,1],r(ts),.92);f([u1,-1,1],[u1,-1,-1],[u0,-1,-1],[u0,-1,1],r(ts),.92);f([u0,-1,1],[u0,1,1],[u1,1,1],[u1,-1,1],r(tt),1.05);f([u0,1,-1],[u0,-1,-1],[u1,-1,-1],[u1,1,-1],r(tt),.55);}
      else{f([u1,1,1],[u1,1,-1],[u0,1,-1],[u0,1,1],r(ts),.92);f([u0,-1,1],[u0,-1,-1],[u1,-1,-1],[u1,-1,1],r(ts),.92);f([u1,-1,1],[u1,1,1],[u0,1,1],[u0,-1,1],r(tt),1.05);f([u1,1,-1],[u1,-1,-1],[u0,-1,-1],[u0,1,-1],r(tt),.55);}}
    if(end){const t=[520,ts[0],520+w*64,ts[1]];for(const [u,s] of [[0,-1],[L,1]]){const c=[[-1,1],[-1,-1],[1,-1],[1,1]].map(([a,b])=>at(u,a*s*s0*-1,b));q(c[0],c[1],c[2],c[3],t,k==null?.8:k*.8);}}};
  // 箱（コンクリート）。壁の絵は 6.4m 四方なので、それより大きい面は分ける
  G.box=(x0,x1,y0,y1,z0,z1,o)=>{o=o||{};const R=o.t||[0,512,512,1024],M=o.m||6.4,hb=o.hb||0,F=(A,u,v,w,h)=>{const a=Math.max(1,Math.ceil(w/M-.01)),b=Math.max(1,Math.ceil(h/M-.01));for(let i=0;i<a;i++)for(let j=0;j<b;j++){const p=(s,t)=>[0,1,2].map(e=>A[e]+u[e]*w*s+v[e]*h*t),s0=i/a,s1=(i+1)/a,t0=j/b,t1=(j+1)/b,W=(R[2]-R[0])*Math.min(1,w/a/M),H=(R[3]-R[1])*Math.min(1,h/b/M);q(p(s0,t0),p(s0,t1),p(s1,t1),p(s1,t0),[R[0],R[3]-H,R[0]+W,R[3]],o.k==null?1:o.k);}};
    const X=x1-x0,Y=y1-y0,Z=z1-z0,s=o.skip||'';if(!s.includes('x'))F([x0,y1,z0],[0,0,1],[0,-1,0],Z,Y);if(!s.includes('X'))F([x1,y1,z1],[0,0,-1],[0,-1,0],Z,Y);if(!s.includes('Z'))F([x0,y1,z1],[1,0,0],[0,-1,0],X,Y);if(!s.includes('z'))F([x1,y1,z0],[-1,0,0],[0,-1,0],X,Y);if(!s.includes('Y'))F([x0,y1,z0],[1,0,0],[0,0,1],X,Z);if(!s.includes('y'))F([x0,y0,z1],[1,0,0],[0,0,-1],X,Z);};
  G.geo=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(P.length/3>65535?new THREE.Uint32BufferAttribute(I,1):new THREE.Uint16BufferAttribute(I,1));g.computeBoundingSphere();return g;};return G;}
const M34T={road:[0,0,512,512],web:[0,96],rib:[96,192],fl:[192,240],bar:[240,272],und:[512,272,1024,512],lin:[512,512,1024,768]};
const m34Rib=u=>26.7-14.1*(u/27)*(u/27); // アーチのまん中の線の高さ
// 橋の、落ちる所（床、けた、手すり、アーチ、柱）。場所は橋のまん中（x=30, z=-80）から
function m34Bridge(){const G=m34Bd(),T=M34T,E=5.6;
  for(let i=0;i<9;i++){const a=-48+i*96/9,b=a+96/9;for(const [w0,w1] of [[-5.12,0],[0,5.12]]){const u0=(w0+5.12)*50,u1=(w1+5.12)*50;G.q([a,30,w0],[a,30,w1],[b,30,w1],[b,30,w0],[0,0,1,1],1);const n=G.U.length-8,U=G.U,f=v=>(v+1.2)/1024;U[n]=f(u0);U[n+1]=f(0);U[n+2]=f(u1-2.4);U[n+3]=f(0);U[n+4]=f(u1-2.4);U[n+5]=f(509.6);U[n+6]=f(u0);U[n+7]=f(509.6);}}
  for(let i=0;i<12;i++){const a=-48+i*8,b=a+8,d=[0,700,512,722];for(const s of [1,-1]){const w=s*5.12,e=s*E;
      if(s>0){G.q([a,30.26,w],[b,30.26,w],[b,30.26,e],[a,30.26,e].slice(),d,1.05);G.q([b,30.26,w],[b,30,w],[a,30,w],[a,30.26,w],d,.85);G.q([a,30.26,e],[a,29.70,e],[b,29.70,e],[b,30.26,e],[0,800,512,845],.95);}
      else{G.q([a,30.26,e],[b,30.26,e],[b,30.26,w],[a,30.26,w],d,1.05);G.q([a,30.26,w],[a,30,w],[b,30,w],[b,30.26,w],d,.85);G.q([b,30.26,e],[b,29.70,e],[a,29.70,e],[a,30.26,e],[0,800,512,845],.95);}
      // けた：横の面の外と内、下のつば
      const g=s*3.6;for(const k of [.16,-.16]){const o=g+k;if(k>0)G.q([a,29.7,o],[a,28.25,o],[b,28.25,o],[b,29.7,o],[512,0,1024,96],s*k>0?.95:.6);else G.q([b,29.7,o],[b,28.25,o],[a,28.25,o],[a,29.7,o],[512,0,1024,96],s*k>0?.95:.6);}
      G.q([a,28.25,g+.24],[a,28.25,g-.24],[b,28.25,g-.24],[b,28.25,g+.24],[512,192,1024,240],.62);G.q([a,28.29,g-.24],[a,28.29,g+.24],[b,28.29,g+.24],[b,28.29,g-.24],[512,192,1024,240],.8);}
    for(const [w0,w1] of [[-5.6,-3.76],[-3.44,3.44],[3.76,5.6]]){const h=(w1-w0)/3.75*120;G.q([a,29.7,w1],[a,29.7,w0],[b,29.7,w0],[b,29.7,w1],[512,272,1024,272+Math.min(238,h)],[.50,.50,.50,.50]);}
    for(const u of [a+2,a+6])for(const s of [1,-1]){const x=u+s*.1;if(s>0)G.q([x,29.7,3.44],[x,28.75,3.44],[x,28.75,-3.44],[x,29.7,-3.44],[512,0,953,60],.55);else G.q([x,29.7,-3.44],[x,28.75,-3.44],[x,28.75,3.44],[x,29.7,3.44],[512,0,953,60],.55);}}
  // 手すり
  for(const s of [1,-1]){const w=s*5.38;for(let i=0;i<=48;i++){const u=-48+i*2+(i===0?.06:i===48?-.06:0);G.beam([u,30.2,w],[u,31.34,w],.10,.10,T.bar,T.bar);}for(let i=0;i<24;i++)for(const [y,t] of [[30.60,.055],[30.96,.055],[31.36,.09]])G.beam([-48+i*4,y,w],[-44+i*4,y,w],t,t,T.bar,T.bar,i&1?.97:1.03);}
  // アーチの 2 本
  const Q=[];for(let i=-8;i<=8;i++)Q.push(i*3.375);Q.unshift(-28.8);Q.push(28.8);const R=Q.map(u=>{const s=-28.2*u/729,l=Math.hypot(1,s);return [u,m34Rib(u),-s/l,1/l];});
  for(const s of [1,-1])for(let i=0;i+1<R.length;i++){const A=R[i],B=R[i+1],p=(r,h,w)=>[r[0]+r[2]*h,r[1]+r[3]*h,s*3.6+w],L=Math.hypot(B[0]-A[0],B[1]-A[1]),x0=512+((i*216)%250),x1=x0+L*64,H=.75,w=.42,t=[x0,96,x1,192],e=[x0,192,x1,240];
    G.q(p(A,H,w),p(A,-H,w),p(B,-H,w),p(B,H,w),t,s>0?1:.72);G.q(p(B,H,-w),p(B,-H,-w),p(A,-H,-w),p(A,H,-w),t,s>0?.72:1);G.q(p(A,H,-w),p(A,H,w),p(B,H,w),p(B,H,-w),e,1.05);G.q(p(A,-H,w),p(A,-H,-w),p(B,-H,-w),p(B,-H,w),e,.55);}
  const X=[-27,-20.25,-13.5,-6.75,0,6.75,13.5,20.25,27];for(const u of X){const y=m34Rib(u);for(const s of [1,-1])G.beam([u,y+.6,s*3.6],[u,28.25,s*3.6],u?.5:1.4,u?.5:.5,T.rib,T.rib,s>0?1:.9);G.beam([u,y,-3.2],[u,y,3.2],.34,.34,T.bar,T.bar,.9);
    const h=28.25-y;if(h>6){const m=y+h*.52;G.beam([u,m,-3.4],[u,m,3.4],.26,.26,T.bar,T.bar,.85);for(const [a,b] of h>11?[[y+.8,m],[m,27.9]]:[[m,27.9]]){G.beam([u,a,-3.4],[u,b,3.4],.15,.15,T.bar,T.bar,.8);G.beam([u,a,3.4],[u,b,-3.4],.15,.15,T.bar,T.bar,.8);}}}
  for(let i=0;i<8;i++){const a=X[i],b=X[i+1],ya=m34Rib(a),yb=m34Rib(b);G.beam([a,ya,-3.3],[b,yb,3.3],.2,.2,T.bar,T.bar,.85);G.beam([a,ya,3.3],[b,yb,-3.3],.2,.2,T.bar,T.bar,.85);}
  // 爆薬の包み（アーチと、けたの切れ目のそば）と、つなぐ黒い線。線は南の手すりを通って、起爆の箱へ行く（まん中から西へ 20m の所で、あとで切れる）
  {const bx=[784,828,1020,920],o={t:bx,m:.92},wire=(a,b)=>G.beam(a,b,.055,.055,T.bar,T.bar,.22);for(const s of [1,-1]){let pv=null;for(const c of M34A){const u=c+(c<0?.6:-.6),y=m34Rib(u)+.84,w=s*3.6;G.box(u-.34,u+.34,y,y+.36,w-.46,w+.46,o);G.box(u-.28,u+.28,y-1.2,y-.3,w+(s>0?.43:-.72),w+(s>0?.72:-.43),o);const q=[u,y+.38,w];if(pv)wire(pv,q);pv=q;}
    for(const c of M34D)if(Math.abs(c)<31){const u=c+(c<0?.5:-.5);G.box(u-.32,u+.32,28.5,29.45,s>0?3.77:-4.05,s>0?4.05:-3.77,o);wire([u,29.4,s*4.0],[u,30.5,s*5.3]);}}
    for(let u=-20;u<48;u+=4){const y=30.74,z=5.47;wire([u,y,z],[u+2,y-.09,z]);wire([u+2,y-.09,z],[u+4,y,z]);}wire([-20,30.74,5.47],[-20.5,30.2,5.3]);wire([-20.5,30.2,5.3],[-21.1,30.05,4.9]);}
  // 名前の板
  for(const s of [1,-1])G.q([-48.0,30.25,s*5.36-.5].map((v,i)=>i===0?-47.99:v),[-47.99,30.02,s*5.36-.5],[-47.99,30.02,s*5.36+.5],[-47.99,30.25,s*5.36+.5],[514,770,712,822],1);
  return G.geo();}
// 落ちない所：橋台、短い柱、アーチの足の台
function m34Base(){const G=m34Bd();for(const s of [1,-1]){const X=(a,b)=>s>0?[a,b]:[-b,-a],b=(a,c,y0,y1,w,o)=>{const [x0,x1]=X(a,c);G.box(x0,x1,y0,y1,-w,w,Object.assign({skip:'y'},o));};b(40,41.4,24.6,28.25,5.5);b(41.4,48.4,25.2,28.4,5.2,{skip:'yY'});b(32.9,34.1,22,27.95,4.5);b(32.6,34.4,27.95,28.25,4.9);b(25.5,31,8,15.5,5.3);}return G.geo();}
// トンネルの中の暗さ：口からの m と、明るさ
const M34L0=[0,2.2,5.5,9,13],m34KK=[.80,.46,.20,.09,.04];
function m34Kura(q){for(let i=1;i<5;i++)if(q<=M34L0[i])return m34KK[i-1]+(m34KK[i]-m34KK[i-1])*Math.max(0,q-M34L0[i-1])/(M34L0[i]-M34L0[i-1]);return m34KK[4];}
// トンネルの口：壁（幅 30m、高さ 9m）、輪、中、まっ暗な奥。口を x=0 とし、奥が -x
function m34Gate(){const G=m34Bd(),w=5.6,Y=z=>3.4+3.1*Math.sqrt(Math.max(0,1-z*z/(w*w))),N=14,W=[0,512,512,1024],H=9,t=(z0,y0,z1,y1)=>{const f=v=>((v%6.4)+6.4)%6.4,a=f(z0),b=a+(z1-z0);return [a*80*.98,1024-Math.min(6.4,y1)*79,b*80*.98,1024-Math.min(6.4,y0)*79];};
  const F=(z0,z1,y0,y1,k)=>{let u=-z1;while(u<-z0-.01){const e=Math.min(-z0,(Math.floor(u/6.4+.001)+1)*6.4);G.q([0,y1,-u],[0,y0,-u],[0,y0,-e],[0,y1,-e],t(u+1e-4,y0,e,y1),k);u=e;}}; // 絵は 6.4m で一回り。はしをまたぐ所で分ける（分けないと、となりの絵が出る）
  for(const s of [1,-1])for(let i=0;i<2;i++){const a=w+i*4.7,b=a+4.7,[z0,z1]=s>0?[a,b]:[-b,-a];F(z0,z1,0,5,1);F(z0,z1,5,H,1);}
  for(let i=0;i<N;i++){const a=-w+2*w*i/N,b=a+2*w/N,ya=Y(a),yb=Y(b);G.q([0,H,b],[0,yb,b],[0,ya,a],[0,H,a],t(-b,Math.min(ya,yb)-2.6,-a,H-2.6),1);}
  // 上のふち、両はし
  G.box(-1.1,.22,H,H+.45,-15.3,15.3,{k:1.05});G.box(-1.1,.0,0,H,15,15.05,{skip:'xXzYy'});G.box(-1.1,.0,0,H,-15.05,-15,{skip:'xXZYy'});
  const L=M34L0,kk=m34KK;
  // 輪
  {const R=[];for(let i=0;i<=3;i++)R.push([-w,3.4*i/3]);for(let i=1;i<N;i++){const a=-w+2*w*i/N;R.push([a,Y(a)]);}for(let i=3;i>=0;i--)R.push([w,3.4*i/3]);const O=R.map(([z,y])=>{const dz=z/(w*w),dy=y>3.4?(y-3.4)/(3.1*3.1):0,l=Math.hypot(dz,dy)||1;return [z+dz/l*.62,y+dy/l*.62];});
    for(let i=0;i+1<R.length;i++){const a=R[i],b=R[i+1],c=O[i],d=O[i+1],x=.16,e=[6+i*22,690,26+i*22,738];G.q([x,d[1],d[0]],[x,b[1],b[0]],[x,a[1],a[0]],[x,c[1],c[0]],e,1.12);G.q([0,d[1],d[0]],[x,d[1],d[0]],[x,c[1],c[0]],[0,c[1],c[0]],e,.9);
      // 中の壁（内側を向く）
      for(let j=0;j<4;j++){const p=-L[j]+(j?0:x),q=-L[j+1],s=.62+.38*Math.min(1,a[1]/3);G.q([q,b[1],b[0]],[q,a[1],a[0]],[p,a[1],a[0]],[p,b[1],b[0]],a[1]<3.3||b[1]<3.3?[530,640,530+(L[j+1]-L[j])*60,760]:[530,530,530+(L[j+1]-L[j])*60,575],[kk[j+1],kk[j+1]*s,kk[j]*s,kk[j]]);}}}
  for(const s of [1,-1])for(let j=0;j<4;j++){const p=-L[j],q=-L[j+1],c=s*5.02,d=s*5.6,T=[530,640,530+(L[j+1]-L[j])*60,668],K=[kk[j+1],kk[j+1],kk[j],kk[j]];if(s>0){G.q([q,.24,c],[q,.24,d],[p,.24,d],[p,.24,c],T,K);G.q([p,.24,c],[p,0,c],[q,0,c],[q,.24,c],T,[kk[j]*.7,kk[j]*.5,kk[j+1]*.5,kk[j+1]*.7]);}else{G.q([q,.24,d],[q,.24,c],[p,.24,c],[p,.24,d],T,K);G.q([q,.24,c],[q,0,c],[p,0,c],[p,.24,c],T,[kk[j+1]*.7,kk[j+1]*.5,kk[j]*.5,kk[j]*.7]);}}
  G.q([-12.9,6.6,w],[-12.9,0,w],[-12.9,0,-w],[-12.9,6.6,-w],[826,836,834,852],.10);
  G.q([.24,8.35,1.5],[.24,7.66,1.5],[.24,7.66,-1.5],[.24,8.35,-1.5],[718,770,958,822],1);
  G.q([.20,4.3,7.35],[.20,3.3,7.35],[.20,3.3,6.35],[.20,4.3,6.35],[514,828,606,920],1);return G.geo();}
// 道（橋の外）。x0 から x1 まで、高さ 30。st 1 枚の長さ、kf 場所ごとの明るさ（トンネルの中）
function m34Road(x0,x1,st,kf){st=st||10.24;const G=m34Bd(),n=Math.ceil((x1-x0)/st-.01),r=Math.round(10.24/st);for(let i=0;i<n;i++){const a=x0+i*st,b=Math.min(x1,a+st),v=i%r*512/r,h=v+(b-a)*50-2.4,o=G.U.length,A=kf?kf(a):1,Z=kf?kf(b):1;G.q([a,30.035,-85.12],[a,30.035,-74.88],[b,30.035,-74.88],[b,30.035,-85.12],[0,0,1,1],[A,A,Z,Z]);const f=v=>(v+1.2)/1024,U=G.U;U[o]=f(0);U[o+1]=f(v);U[o+2]=f(509.6);U[o+3]=f(v);U[o+4]=f(509.6);U[o+5]=f(h);U[o+6]=f(0);U[o+7]=f(h);}return G.geo();}
function m34Build(){const C=M34C,B=M34B,mt=m34Mat(),add=(g,x,y,z,ry,cast)=>{const m=shade(new THREE.Mesh(g,mt),cast!==false,true);m.position.set(x,y,z);m.rotation.y=ry||0;worldGroup.add(m);return m;};
  add(m34Road(C.T0,-18),0,0,0,0,false);add(m34Road(78,C.T1),0,0,0,0,false);add(m34Road(C.T0-13.5,C.T0,2.56,x=>m34Kura(C.T0-x)),0,0,0,0,false);add(m34Road(C.T1,C.T1+13.5,2.56,x=>m34Kura(x-C.T1)),0,0,0,0,false);
  const br=B.br=add(m34Bridge(),C.X,0,C.Z);br.userData.ko=1;br.name='hashi34';add(m34Base(),C.X,0,C.Z);
  const g=m34Gate();add(g,C.T0,C.H,C.Z,0);add(g,C.T1,C.H,C.Z,Math.PI);
  // 床：西のはし、まん中（落ちる）、東のはし
  B.sl=[];for(const [a,b] of [[-18,-1],[-1,61],[61,78]]){const s={minX:a,maxX:b,minZ:-85.6,maxZ:-74.4,y0:C.YB,top:30};SLABS.push(s);const p={mesh:null,plats:[{minX:a,maxX:b,minZ:-85.6,maxZ:-74.4,top:30}],alive:true,hp:Infinity,minX:a-1,maxX:b+1,minZ:-86.6,maxZ:-73.4,c:new V3((a+b)/2,30,C.Z),fixed:true};bridges.push(p);B.sl.push([s,p]);}
  B.K=koUnit({ty:'m34',x:C.X,z:C.Z,r:46,y1:31,hp:6000,kd:'rc',sm:1,hm:9,src:[{o:br}],bb:[[C.X-30,C.X+30,C.YB,31,-85.6,-74.4],[C.X-24,C.X+24,16,C.YB,-84.2,-75.8]],gone:m34Gone,plan:m34Plan});KO().L.forEach((K,i)=>K.i=i);
  // 当たり：口の壁、中の両わき、奥、天井（見えない箱）
  for(const s of [1,-1]){const X=s>0?C.T1:C.T0,b=(a,c,z0,z1,y0,y1)=>{solidBox(X+s*(a+c)/2,C.Z+(z0+z1)/2,c-a,z1-z0,y1-y0,mt,y0).mesh.visible=false;};for(const k of [1,-1]){const z=(a,c)=>k>0?[a,c]:[-c,-a];b(0,14.4,...z(5.6,9.4),30,39.45);b(0,1.1,...z(9.4,15.05),30,39.45);}b(12.7,14.4,-5.6,5.6,30,36.2);SLABS.push({minX:Math.min(X,X+s*14.4),maxX:Math.max(X,X+s*14.4),minZ:-85.6,maxZ:-74.4,y0:36.2,top:39.45});}
  // トンネルの上の土（地面は、口の奥を掘ってあるので、ふたをする。口のすぐ奥でも、壁の上のふちより下げない：下げると、口の中が岩でふさがって見える）
  for(const s of [1,-1]){const n=17,m=14,W=24,L=22,P=new THREE.PlaneGeometry(L,W,n,m).rotateX(-Math.PI/2),p=P.attributes.position,x0=s>0?C.T1+.5+L/2:C.T0-.5-L/2;for(let i=0;i<p.count;i++){const X=p.getX(i)+x0,Z=p.getZ(i)+C.Z,a=Math.abs(p.getZ(i)),q=s>0?X-C.T1:C.T0-X;p.setXYZ(i,X,a>8.2?m34Y(X,Z)+.06:Math.max(39.1,30+22*(.46*tstep_(.3,4.5,q)+.54*tstep_(4,27,q))*(1+.16*(NAT.fbm(X/19+(s>0?37:0),6,Z/19,3)-.5)*2)+.06),Z);}P.computeVertexNormals();const k=shade(new THREE.Mesh(P,groundMesh.material),true,true);k.position.x=0;worldGroup.add(k);}
}
// 谷のこまかい物：野営地、道ばたの倒木と切り株、小石、葦、花
function m34Nx(){nxDefs();const R=mulberry32(6340),E=MAP-16,sd=()=>R()<.5?-1:1,land=r=>{let x,z,t=0;do{x=(R()*2-1)*E;z=(R()*2-1)*E;t++;}while(t<50&&(Math.abs(x-riverX(z))<50||!m34Ok(x,z,r)||nxHit(x,z,2)));return [x,z];},bank=(a,b)=>{const z=(R()*2-1)*(MAP-6);return [riverX(z)+sd()*(a+(b-a)*Math.pow(R(),1.4)),z];};
  for(let x=-100;x<=-16;x+=1.6)NXG.P.push([x,-80+Math.sin(x*.4)*.4,6.1]);for(let x=76;x<=146;x+=1.6)NXG.P.push([x,-80+Math.sin(x*.4)*.4,6.1]);
  for(const s of [0,1])for(let i=0;i<=46;i++){const u=i/46,z=(s?0:8)+66*u;NXG.P.push([riverX(z)+(s?1:-1)*(20+25*u),z,2.1]);}nxClear();
  for(let i=0;i<(HQ?14:10);i++){const [x,z]=bank(9.5,15);if(!nxHit(x,z,1.5)&&m34Ok(x,z,1))bk('flog',x,z,R()*6.28,.75+.4*R());}for(let i=0;i<14;i++){const [x,z]=land(1);bk('stump',x,z,R()*6.28,.8+.5*R());}for(let i=0;i<8;i++){const [x,z]=land(2);bk('flog',x,z,R()*6.28,.8+.4*R());}
  let q=0;nxStones(HQN?1500:720,()=>{if(q++%10<6){const [x,z]=bank(7.2,19);return [x,z,.10+.55*Math.pow(R(),2.4)];}const [x,z]=land(0);return [x,z,.12+.5*R()*R()];},R);
  nxCards('reed',HQN?380:190,()=>bank(8.3,12.5),R);nxCards('flower',HQN?620:300,()=>{const [x,z]=land(0);return [x,z];},R);
  m34Build();}
// ---- 橋の落ち方（部品 part_kowa.js の koUnit）。場所は橋のまん中から。爆薬で、アーチのまん中から外へ順に切れる。床は、となりの板と上の角でつながったまま、戸のようにぶら下がってから落ちる。両はしの床（柱に乗っている所まで）は残る
// かたまり：0〜8 床（0 と 8 は残る）、9〜17 アーチ（9 と 17 は残る）、18〜23 柱の枠。落ちた先は斜面なので、床の高さは、動いた先の地面をそのつど見る（D.gt）
const M34D=[-31,-22,-13,-4,5,14,23,31],M34A=[-23.6,-16.9,-10.1,-3.4,3.4,10.1,16.9,23.6],M34F=[0,1,2,6,7,8];
function m34Plan(K,par,R,r){const C=[],J=[],H=[],crumb=[],deb=[],of=[],D=M34D.map(u=>Math.abs(u)>30?u+r(-.3,.3):u+r(-.7,.7)),A=M34A,top=[2,3,6,7],sg=u=>u<0?-1:1;
  const tree=(U,leaf,a,q)=>{const T=(i,k)=>{if(i===k)return leaf(i);const m=(i+k+1)>>1,N=koPl([1,0,0],[U[m-1],0,0],[0,0,1],a,.8,q+m);N.A=T(m,k);N.B=T(i,m-1);return N;};return T(0,U.length);};
  const add=(c,o0,o1)=>{c.g=[0,0,0,0,0,0,0,0];C.push(c);of.push([o0,o1]);return C.length-1;},hold=(c,L,t)=>{for(const i of L)H.push([c,i,t]);};
  // 床
  const E=[-48,...D,48],tb=[2.5,1.5,1.0,.08,.08,.95,1.35,1.95].map(t=>t<.1?t:t+r(-.12,.12)),tr=[0,1.0,.58,.22,.08,.24,.62,.95,0];
  for(let i=0;i<9;i++){const a=E[i],b=E[i+1],fx=i===0||i===8,w=Math.abs((a+b)/2)<20;add({b:[a,b,28.25,30,-5.6,5.6],fl:30,fix:fx,w:0},w?r(.5,1.5):.1,-.25);if(!fx)hold(i,top,tr[i]);}
  for(let i=0;i<8;i++)J.push([i,3,i+1,2,tb[i]],[i,7,i+1,6,tb[i]]);
  // アーチと、その上の柱の枠
  const Q=[-28.8,...A,28.8],fid=i=>{const k=M34F.indexOf(i);return k<0?-1:18+k;},sol=[[[-48,48,29.7,30,-5.6,5.6],0,.12]];for(const s of [1,-1])sol.push([[-48,48,28.3,29.7,s*3.6-.16,s*3.6+.16],1,0]);
  for(let i=0;i<9;i++){const a=Q[i],b=Q[i+1],ya=m34Rib(a),yb=m34Rib(b),L=Math.hypot(b-a,yb-ya),nx=-(yb-ya)/L*.85,ny=(b-a)/L*.85,fx=i===0||i===8,p=[];for(let k=0;k<8;k++){const e=k&1,h=k&2?1:-1;p.push([(e?b:a)+nx*h,(e?yb:ya)+ny*h,k&4?4.1:-4.1]);}
    const c=add({b:[a,b,Math.min(ya,yb)-.85,Math.max(ya,yb)+.85,-4.1,4.1],p,fix:fx,w:0},-.45,-.45);if(!fx)hold(c,top,.03+Math.abs(a+b)*.0095);}
  for(const i of M34F){const a=Q[i],b=Q[i+1],u=i===0?-27:i===8?27:(a+b)/2,y=m34Rib(u)+.85,s=sg(u),end=i===0||i===8,c=add({b:[u-.45,u+.45,y,28.25,-4,4],w:0},end?.1:.9,.1),t=end?.72:.06+Math.abs(u)*.019;
    if(end){hold(c,s<0?[0,4]:[1,5],2.3+r(0,.4));J.push([c,2,c,2,t,[-s*r(2.4,3.4),0,r(-.3,.3),1]]);}else{hold(c,top,t);J.push([c,2,c,2,t+.03,[-s*r(.8,2.6)*(R()<.3?-1:1),0,r(-.6,.6),1]]);}}
  // 割る木：上が床、下がアーチ。アーチは、さらに、まん中で引いた線の上が柱の枠
  const N0=koPl([0,1,0],[0,28.25,0]);N0.A=tree(D,i=>i,.24,10);N0.B=tree(A,i=>{const f=fid(i);if(f<0)return 9+i;const u=i===0?-27:i===8?27:(Q[i]+Q[i+1])/2,s=-28.2*u/729,N=koPl([-s,1,0],[u,m34Rib(u)+.79*Math.hypot(1,s),0]);N.A=f;N.B=9+i;return N;},0,40);
  for(const u of A){const s=-28.2*u/729,y=m34Rib(u),h=.75*Math.hypot(1,s);for(const k of [1,-1])sol.push([[u-.9,u+.9,y-h,y+h,k*3.6-.42,k*3.6+.42],1,0]);}
  for(let i=0;i<8;i++)for(let k=0;k<(MOB?3:5);k++){const e=r(.25,1.2)*(R()<.5?-1:1);crumb.push([e<0?i:i+1,D[i]+e,30,r(-4.8,4.8),r(.16,.5)]);}
  for(let i=0;i<(MOB?9:16);i++){const u=r(-27,27);deb.push([u,r(27,30),r(-5,5),r(.5,1.5),r(.15,.4),r(.5,1.3),r(-3,3),r(1,5),r(-4,4),new THREE.Color(.50,.46,.42)]);}
  const gt=S=>{const {p,g}=S;for(let c=0;c<S.n;c++){if(S.C[c].fix)continue;const [a,b]=of[c];for(let i=0;i<8;i++){const o=(c*8+i)*3;g[c*8+i]=groundY(p[o],p[o+2])+(i&2?b:a);}}};
  return koAt({C,T:N0,J,H,sol,ends:[],crumb,deb,puff:[],tm:4.2,gt,ex:[],map:[-19,19,-11,11]},M34C.X,M34C.Z,0);}
// 壊れて、見えている形が入れかわった瞬間（両方の画面。「続きから」と途中参加では、落ちる動きなし）
function m34Gone(K){const B=M34B,q=B.sl&&B.sl[1];if(q){SLABS=SLABS.filter(s=>s!==q[0]);q[1].alive=false;q[1].plats=[];}B.dn=1;if(K.t>=K.T){B.ft=99;return;}B.ft=0;B.fx=0;for(const e of enemies)if(!e.dead&&Math.abs(e.pos.x-30)<31.5&&Math.abs(e.pos.z+80)<6.6&&e.pos.y>27&&e.pos.y<36)e.f34=1;
  for(const t of [P,...npcs])if(t.pos&&Math.abs(t.pos.x-30)<31&&Math.abs(t.pos.z+80)<6&&t.pos.y>28&&t.pos.y<33)t.f34=1;}
// 爆薬の順番：[まん中からの m, 秒]。続けて、落ちた音と水しぶき
const M34X=[[0,0],[-6.75,.09],[6.75,.13],[-13.5,.22],[13.5,.26],[-20.25,.36],[20.25,.40],[-27,.52],[27,.57]];
function m34Fx(dt){const B=M34B;if(!(B.ft<14))return;if(!B.ft&&dt>0&&SFX.buf.a_nu_ochi)playAt('a_nu_ochi',new V3(30,25,-80),{gain:1,ref:95});B.ft+=dt;while(B.fx<M34X.length&&B.ft>=M34X[B.fx][1]){const [u]=M34X[B.fx],k=B.fx++,p=new V3(30+u,m34Rib(u),-80+(k&1?3.6:-3.6));xfBoom(p,k?5.2:7.2);for(let i=0;i<(MOB?5:10);i++)sparks.emit(p.x,p.y,p.z,rand(-16,16),rand(-6,14),rand(-16,16),rand(.3,.7),1,.72,.36);if(k%2===0)m34Snd('boom0',p,.9-.05*k,90);G.shake=Math.max(G.shake,.5*clamp(1-Math.hypot(P.pos.x-p.x,P.pos.z-p.z)/120,0,1));}
  // かたまりが川や斜面に着いた所
  const K=B.K,S=K&&K.S;if(!S||!S.ct||K.st===2&&B.ft>9)return;const H=B.hc||(B.hc=[]);for(let c=0;c<S.n;c++){const t=S.ct[c];if(H[c]||S.C[c].fix||!(t>=0)||t>K.t)continue;H[c]=1;const T=S.rec?koPose(S,c,t):null;if(!T)continue;const b=S.C[c].b,w=(b[1]-b[0])*.5,x=T[0],z=T[2],g=groundY(x,z),riv=Math.abs(x-riverX(z))<11,big=c<9;
    G.shake=Math.max(G.shake,.55*clamp(1-Math.hypot(P.pos.x-x,P.pos.z-z)/130,0,1));
    if(riv)for(let i=0,n=big?(MOB?7:11):4;i<n;i++){const a=i/n*6.283+rand(-.3,.3),q=rand(.7,1.1);m28Jet(x+Math.cos(a)*w,z+Math.sin(a)*4.5,Math.cos(a)*.45,Math.sin(a)*.45,(big?5.5:3.4)*q,rand(1.1,1.7),.9);}
    for(let i=0,n=xfN(big?3:2);i<n;i++){const a=rand(0,6.283),v=rand(2,6),X=x+Math.cos(a)*w*.8,Z=z+Math.sin(a)*4;if(riv)m28Mist(X,1.2,Z,Math.cos(a)*v,rand(2,5),Math.sin(a)*v,3,rand(9,13),rand(2.4,3.6),.5);else nfxDust(X,groundY(X,Z)+1,Z,Math.cos(a)*v,rand(1,3),Math.sin(a)*v,3.4,rand(9,14),rand(2.6,4),1.15);}
    if(big||c%2)m34Snd(riv?'nu_zabu':'boom1',_m34p.set(x,g,z),big?.9:.5,70);}}
const _m34p=new V3();
function m34Snd(n,p,g,ref,rate){if(!AC)return;if(n.startsWith('nu_')&&!SFX.buf['a_'+n])n='boom1';if(SFX.buf['a_'+n])aPlayAt(n,p,{gain:g,ref:ref||60,rate:rate||rand(.9,1.1)});else playAt(n,p,{gain:g,ref:ref||60,rate:rate||rand(.9,1.1)});}
// ---- 渡る人の列。4 人で 1 段、段の通し番号 q（0〜299）。いちばん前の段が C.H。段の場所 s は、西のトンネルの口からの m（橋の西の口 66、東の口 162）。両方の画面で計算し、部屋を作った側が 1 秒ごとに全部を送る（合図 r）。だれがどの段かは、通し番号だけで決まる
const _m34a=[0,0,0],_m34=[0,null,0,0];
function m34At(s,l,o){const C=M34C;o[0]=C.T0+s;o[1]=C.H+.03;o[2]=C.ZC+l;return o;}
function m34Fill(q){const K=M34B.C,C=M34C,i=q%C.R,R=mulberry32(34001+q*13);K.sp[i]=.97+R()*.06;let pa=null;for(let f=0;f<4;f++){const p=K.Q[i][f],kid=pa&&!pa.ch&&R()<.2?1:0,n=smNew(340000+q*4+f,kid);Object.assign(p,n,{r:i,f,q,l0:kid?pa.l0+.5:(f-1.5)*1.04+(R()-.5)*.3,dr:kid?pa.dr+.05:(R()-.5)*.6,ta:.25+R()*.8,dl:R(),vs:0,ox:0,oz:0,tx:0,tz:0,qk:3,dk:0,bt:0,nb:99,cw:0,hk:0,ca:R()<.7?1:0,lt:0,lw:0,bc:R()*9,bo:0,s:0,hide:1,ch:null,pa:kid?pa:null});if(kid){pa.ch=p;pa.ca=0;p.ca=1;p.ta=pa.ta;}pa=kid?null:p;}}
const m34No=p=>p.q>=M34C.Q||p.q===M34C.Q-1&&p.f===3; // いない人（列の終わりより後ろ。いちばん後ろの段は 3 人で、その後ろを子どもが 1 人で歩く）
function m34Put(p){m34At(p.s,p.l0,_m34a);p.x=_m34a[0]+p.ox;p.z=_m34a[2]+p.oz;p.y=_m34a[1];}
function m34Place(){const B=M34B,C=M34C,K=B.C;B.P=[];for(let k=0;k<C.R;k++){const q=K.H+k,i=q%C.R;m34Fill(q);for(const p of K.Q[i]){p.s=K.s[i]+p.dr;p.vs=K.w[i];p.hide=m34No(p)||p.s<-11||p.s>C.SE?1:0;m34Put(p);p.yaw=Math.PI/2;}}for(const r of K.Q)for(const p of r)B.P.push(p);B.P.push(B.kid);}
function m34Init(){const B=M34B,C=M34C,K=B.C={H:0,s:new Float32Array(C.R),w:new Float32Array(C.R),b:new Float32Array(C.R),sp:new Float32Array(C.R),Q:[],bl:0};for(let i=0;i<C.R;i++){K.s[i]=C.F0-i*C.G;K.w[i]=C.V;K.Q.push([{},{},{},{}]);}
  B.kid=Object.assign(smNew(347771,1),{r:0,f:9,q:-1,l0:.7,dr:0,ta:.3,dl:.4,vs:0,ox:0,oz:0,tx:0,tz:0,qk:3,dk:0,bt:0,nb:99,cw:0,hk:0,ca:1,lt:0,lw:0,bc:99,bo:0,s:-20,hide:1,ch:null,pa:null,w:0,kid:1});}
// 段の進み。前の段との間だけを見る。虫がそばにいる段（b）は止まる。橋を落とすと決めたあと（v.ev）は、橋の上の人が近い方の岸へ走り、西の人はトンネルへもどる
function m34Rows(dt){const K=M34B.C,C=M34C,v=SK.v;let ps=1e9,pv=0,n=0,bl=0;K.bx=0;for(let k=0;k<C.R;k++){const q=K.H+k,i=q%C.R;if(q>=C.Q)break;if(K.b[i]>0)K.b[i]-=dt;const s=K.s[i];let w;
     if(v.ev>0){w=s>=114?(s<C.S1+16?4.3:C.V):s>56?-4.4:-1.9*K.sp[i];}
     else{const g=k?ps-s-C.G:0;w=K.b[i]>0?0:C.V*K.sp[i]*(1+clamp((g-.15)*.4,0,.34));if(k&&g<2)w=Math.min(w,Math.max(0,pv+g*1.5));}
     K.w[i]+=clamp(w-K.w[i],-(v.ev>0?7:3.6)*dt,(v.ev>0?7:1.1)*dt);if(w===0&&K.w[i]<.01)K.w[i]=0;K.s[i]=Math.min(C.SE+.4,v.ev>0?Math.max(Math.min(s,-40),s+K.w[i]*dt):s+K.w[i]*dt);ps=K.s[i];pv=K.w[i];if(K.s[i]>0&&K.s[i]<C.S1&&K.b[i]>0){bl++;if(!K.bx)K.bx=C.T0+K.s[i];}if(K.s[i]>=C.S1)n++;}
  K.bl=bl;const t=Math.min(C.Q,K.H+n);v.n=Math.max(v.n|0,Math.min(C.N-1,t*4)+(v.kc?1:0));if(!NET.guest)while(K.H<C.Q&&K.s[K.H%C.R]>=C.SE)m34Next();}
function m34Next(){const C=M34C,K=M34B.C,i=K.H%C.R,t=(K.H+C.R-1)%C.R;K.H++;K.s[i]=Math.min(-11.5,K.s[t]-C.G);K.w[i]=K.w[t];K.b[i]=0;m34Fill(K.H+C.R-1);}
// 虫のそばの段は止まる
function m34Block(){const K=M34B.C,C=M34C,B=M34B;B.kb=0;for(const e of enemies){if(e.dead||e.gone26||e.pos.y>(e.run===m34Run&&e.m34===7&&e.h34?42:35.5)||e.pos.y<27||Math.abs(e.pos.z-C.ZC)>13)continue;const x=e.pos.x,z=e.pos.z,dz=Math.max(0,Math.abs(z-C.ZC)-2.1),r=e.run===m34Run&&e.m34===1?7.2:e.run===m34Run&&e.m34===2?4.4:6;if(dz>r)continue;const h=Math.sqrt(r*r-dz*dz);for(let i=0;i<C.R;i++){const d=C.T0+K.s[i]-x;if(d<h&&d>-h-3&&K.s[i]>-9)K.b[i]=.6;}const k=B.kid;if(!k.hide&&Math.hypot(k.x-x,k.z-z)<r+2.5)B.kb=1;}}
// ---- 1 人ずつの動き（両方の画面で同じ計算）
function m34People(dt){const B=M34B,C=M34C,K=B.C,v=SK.v;B.fr++;for(let k=0;k<C.R;k++){const q=K.H+k,i=q%C.R;for(const p of K.Q[i]){if(q>=C.Q||m34No(p)){p.hide=1;continue;}const S=K.s[i]+p.dr;if(p.hide){if(S<-10.6||K.s[i]>C.SE)continue;p.hide=0;p.s=S;p.vs=K.w[i];p.ox=p.oz=0;m34Put(p);p.yaw=Math.PI/2;}m34One(p,K.w[i],S,K.b[i]>0,dt);if(p.s>C.SE||p.s<-11)p.hide=1;}}m34Kid(dt);}
function m34One(p,w0,S,no,dt){const C=M34C;if((M34B.fr+p.i)%7===0)m34Mind(p,no,7/60);
  const du=p.dk>0||p.bt>0;if(p.bt>0)p.bt-=dt;p.cw+=((du?1:0)-p.cw)*Math.min(1,dt*(du?5:1.7)/(.3+p.dl));p.cr=clamp(p.cw*1.25-.12,0,1);p.hk+=((du?p.ca:0)-p.hk)*Math.min(1,dt*7);p.hp=p.hk*p.cr;
  p.vs+=(w0-p.vs)*Math.min(1,dt/p.ta);const e=S-p.s;let w=p.vs+clamp(e*1.1,-.9,1.2);if(Math.abs(p.vs)<.06&&Math.abs(e)<.3)w=0;if(w0>=0)w=Math.max(0,w);w*=1-Math.min(1,p.cr*2);p.s+=w*dt;
  if(p.ox||p.oz||p.tx||p.tz){const a=Math.min(1,dt*p.qk);p.ox+=(p.tx-p.ox)*a;p.oz+=(p.tz-p.oz)*a;if(!p.tx&&!p.tz&&Math.abs(p.ox)+Math.abs(p.oz)<.02)p.ox=p.oz=0;}
  const x=p.x,z=p.z;m34Put(p);const vx=(p.x-x)/Math.max(dt,.001),vz=(p.z-z)/Math.max(dt,.001),sp=Math.hypot(vx,vz);p.v+=(Math.min(4.6,sp)-p.v)*Math.min(1,dt*7);
  const ty=sp>.3&&p.cr<.5?Math.atan2(vx,vz):w0<-.3?-Math.PI/2:Math.PI/2+(p.cr>.5?(p.dl-.5)*1.6:0);p.hg=p.ch?p.cr:0;let d=(p.ch&&p.cr>.3?Math.atan2(p.ch.x-p.x,p.ch.z-p.z):ty)-p.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));p.yaw+=clamp(d*Math.min(1,dt*5),-3.4*dt,3.4*dt);
  p.lk+=(clamp(p.lt,-1.05,1.05)-p.lk)*Math.min(1,dt*3.5);if(p.bo>0){p.bo-=dt;p.bow=Math.sin(Math.min(1,(1.15-p.bo)/1.15)*Math.PI);if(p.bo<=0)p.bow=0;}}
// 考えること（7 コマに 1 回）：虫のそばでしゃがむ、人と車両と死がいをよける、そばを通る人に会釈する、気になる方を見る
function m34Mind(p,no,dt){p.dk=no&&p.s>-8?1:0;let tx=0,tz=0,f=3.2,n=99,bx=0,bz=0;const X=p.x-p.ox,Z=p.z-p.oz;for(const e of enemies){const x=X-e.pos.x,z=Z-e.pos.z;if(x>20||x<-20||z>20||z<-20||Math.abs(e.pos.y-30)>5)continue;const d=Math.hypot(x,z),R=e.r*.95+.5;if(d<R&&d>.05){tx+=x/d*(R-d);tz+=z/d*(R-d);}if(d<n&&!e.dead){n=d;bx=-x;bz=-z;}}p.nb=n;
  const near=(x,z,R)=>{const a=X-x,b=Z-z,d=Math.hypot(a,b);if(d<R&&d>.02){tx+=a/d*(R-d);tz+=b/d*(R-d);}return d;};let pd=99;for(const t of M26.men){if(t===P&&VEH.cur)continue;const d=near(t.pos.x,t.pos.z,1.05);if(t===P||t===RP)pd=Math.min(pd,d);}
  for(const V of VEH.list){if(V.dead)continue;const a=X-V.pos.x,b=Z-V.pos.z;if(a*a+b*b>70)continue;const D=vkD(V),s=Math.sin(V.yaw),c=Math.cos(V.yaw),u=a*c-b*s,w=a*s+b*c,M=Math.abs(V.spd)>2?1.7:.75,U=D.hw+M-Math.abs(u),W=D.hl+M+Math.max(0,V.spd*Math.sign(w))*.35-Math.abs(w);if(U>0&&W>0){const g=u<0?-1:1;tx+=c*g*U;tz-=s*g*U;f=8;}}
  const l=Math.hypot(tx,tz);if(l>4.5){tx*=4.5/l;tz*=4.5/l;}tz=clamp(Z+tz,-85,-75.1)-Z;p.tx=tx;p.tz=tz;p.qk=f; // 橋とトンネルの、外へは出ない
  let g=0;p.bc-=dt;if(n<30&&!p.dk)g=Math.atan2(bx,bz)-p.yaw;else if(pd<4.5)g=Math.atan2(P.pos.x-p.x,P.pos.z-p.z)-p.yaw;else if((p.lkN-=dt)<0){p.lkN=1.6+p.dl*4+Math.random()*3;p.lw=Math.random()<.5?0:(Math.random()-.5)*1.5;}
  if(g){g=Math.atan2(Math.sin(g),Math.cos(g));p.lt=Math.abs(g)<2.2?g:0;}else p.lt=p.lw;
  if(pd<2.8&&!p.dk&&p.cr<.1&&p.bc<0&&!(p.bo>0)){p.bc=26;if(p.dl<.6)p.bo=1.15;}}
// いちばん後ろの子ども。ひとりだと、とぼとぼ歩く。だれかがそばに来ると、走る
function m34Kid(dt){const B=M34B,C=M34C,K=B.C,v=SK.v,p=B.kid;if(!(v.kd>0)){p.hide=1;return;}if(p.hide&&!v.kx){p.hide=0;p.s=v.ks;p.vs=0;m34Put(p);p.yaw=Math.PI/2;}
  let by=0,bd=99;for(const t of M26.men){if(t!==P&&t!==RP)continue;const d=Math.hypot(t.pos.x-p.x,t.pos.z-p.z);if(d<bd)bd=d;}by=bd<7.5?1:0;B.by=by;let mx=1e9;for(let k=0;k<C.R;k++){const q=K.H+k;if(q>=C.Q)break;mx=K.s[q%C.R];}
  let w=v.ev>0?(v.ks>=114?4.2:-4.2):B.kb?0:by?2.9:1.3;if(!(v.ev>0))w=Math.min(w,Math.max(0,(mx-3-v.ks)*1.5));p.w+=clamp(w-p.w,-5*dt,3*dt);v.ks+=p.w*dt;m34One(p,p.w,v.ks,B.kb>0,dt);if(v.ks>=C.S1&&!v.kc)v.kc=1;if(v.ks>C.SE||v.ks<-11){p.hide=1;v.kx=1;}}
// ---- 虫。e.m34：0 列へ走る、1 列のそばに立つ（人は止まる）、2 橋を渡る、3 渡りきって東のトンネルへ（数える）、5 橋が落ちたあと、西の岸のふちに並ぶ（こちらを見ているだけで、撃たれても動かない）、7 蜂：谷の底を飛んできて、橋の上へ上がり、列の上に止まる、8 蜂：西へ帰る。撃たれると、列を離れて撃った人へ向かう（run が null）
function m34Door(w){return w?[rand(-104,-58),rand(18,38)]:[rand(-108,-62),rand(-182,-172)];}
function m34Slot(w){const x=rand(-76,-25);return w?[x,rand(-76.3,-75.1)]:[x,rand(-88,-86.8)];}
function m34Set(e,st,w){e.aggro=st!==5;e.alertT=0;e.run=m34Run;e.nc=1;e.m34=st;e.w34=w||0;e.i34=0;e.t34=rand(10,16);e.u34=0;e.x34=e.pos.x;e.z34=e.pos.z;e.n34=0;e.bt=rand(1,5);e.bwind=0;if(!e.rs)e.rs=rand(1.1,1.3);const x=e.pos.x,z=e.pos.z;
  if(st===0){const t=m34Slot(w);e.p34=[[(x+t[0])/2+rand(-12,12),(z+t[1])/2],t];}
  else if(st===2){const n=z<-79.5,R=[];if(x<-34)R.push(n?[-28+rand(-3,3),-89]:[-28+rand(-3,3),-72.5]);if(x<-18)R.push([-19.5,-76.6+rand(-.8,.8)]);R.push([80,-76.8+rand(-1,1.2)]);R.push([92,-77]);e.p34=R;}
  else if(st===3)e.p34=[[116,-77],[139.5,-78.5]];
  else if(st===7){e.a34=e.a34||e.alt;e.t34=rand(13,19);e.h34=0;e.p34=[[rand(2,60),-82+rand(-1.5,1.5)]];}
  else if(st===8){e.a34=e.a34||e.alt;e.p34=[[-175,z+rand(-40,40)]];}
  else if(st===5){const B=M34B,k=B.ek=(B.ek||0)+1,o=(k&1?-1:1)*(k>>1)*3.1,Z=-80+o+rand(-.5,.5);e.t34=Z;e.p34=[[riverX(Z)-(Math.abs(o)<5?34+rand(0,1.5):47+rand(0,2.4)),Z]];if(Math.abs(z-Z)>26&&x<-30)e.p34.unshift([-46+rand(-4,4),Z]);}
  return e;}
function m34Off(e){if(e.a34){e.alt=e.a34;e.a34=0;}e.run=null;e.nc=0;e.bwind=0;e.aggro=true;e.alertT=0;e.retgt=0;}
function m34Run(e,dt){const o=_m34;o[0]=0;o[1]=null;o[2]=o[3]=0;const x=e.pos.x,z=e.pos.z,stop=()=>{const q=Math.max(0,1-dt*8);e.vel.x*=q;e.vel.z*=q;},go=(X,Z,v,r)=>{const a=X-x,b=Z-z,d=Math.hypot(a,b)||1;if(d<r)return true;o[0]=Math.min(v,1.5+d*2.2);o[2]=a/d;o[3]=b/d;return false;};
  if(e.m34===1){stop();o[1]=(z<-82?0:Math.PI)+Math.sin(G.time*.6+e.rs*40)*.25;if(e.bwind>0){if((e.bwind-=dt)<=0)e.lunge=.55;}else if((e.bt-=dt)<=0){e.bt=rand(2.4,6.5);e.bwind=BITE_WIND;}
    if((e.t34-=dt)<0&&!NET.guest){const v=SK.v,c=v.tl<150?.4:v.tl<240?.62:.85;m34Set(e,Math.random()<c?2:0,e.w34);}return o;}
  const end=e.i34>=e.p34.length-1,T=e.p34[Math.min(e.i34,e.p34.length-1)],v=e.spd*e.rs*(e.m34===5?.8:1);
  if(e.m34>6){const d=Math.hypot(T[0]-x,T[1]-z),Y=e.m34===8?52:d>56?15:36+e.rs*1.2;e.alt+=clamp(Y-e.floor-e.alt,-30*dt,30*dt);
    if(e.m34===8){go(T[0],T[1],v*1.5,2);if(x<-120)e.gone26=1;return o;}
    if(go(T[0],T[1],v*1.15,2.2)){stop();e.h34=1;o[1]=Math.sin(G.time*.35+e.rs*30)*3.1;if((e.t34-=dt)<0&&!NET.guest){if(Math.random()<.5)m34Off(e);else m34Set(e,7,0);}}else e.h34=0;return o;}
  if(e.m34===5&&e.h34){stop();o[1]=Math.PI/2+Math.sin(G.time*.23+e.rs*50)*.10;if(go(T[0],T[1],2,1.6))o[0]=0;return o;}
  if(go(T[0],T[1],v,end?1.5:4)){if(!end)e.i34++;else if(e.m34===0){e.m34=1;e.t34=rand(10,16);}else if(e.m34===2)m34Set(e,3,0);else if(e.m34===3)e.gone26=1;else if(e.m34===5)e.h34=1;}
  if((e.u34+=dt)>2.6){if(Math.hypot(x-e.x34,z-e.z34)<2.2){if(++e.n34>1){e.n34=0;if(!end)e.i34++;else if(e.m34===0)e.m34=1;else if(e.m34===5)e.h34=1;}}else e.n34=0;e.u34=0;e.x34=x;e.z34=z;}
  return o;}
function m34Foe(list,w,st){let al=0,k=0;const D=st===7?[riverX(-186)+rand(-8,8),-180]:m34Door(w),L=MOB?56:74;for(const e of enemies)if(!e.dead)al++;for(const [t,n] of list)for(let i=0;i<n&&al<Math.min(ALIVE_CAP,L);i++,al++,k++){const p=clampB(new V3(D[0]+(k%4-1.5)*4.4+rand(-1,1),0,D[1]+(w?1:-1)*((k>>2)*5+rand(-1,1))),5),e=spawnEnemy(t,p.x,p.z);if(st<0){e.aggro=true;e.alertT=0;}else if(st===7)m34Set(e,7,0);else{const h=M34C.HX[Math.min(4,diffIdx)];e.hp*=h;e.maxhp*=h;m34Set(e,st,w);}e.yaw=w?Math.PI:0;}return k;}
// ---- 置く武器。杭のそばに立つと、地雷か自動の銃を置く。杭は 6 つ、置けるのは 4 つまで。[x, z, 種類（0 地雷 4 個、1 自動の銃）, 向き]
const M34S=[[-64,-112,0,0],[-40,-107,1,Math.PI],[-64,-45,0,0],[-40,-52,1,0],[-25.5,-91,1,Math.PI*.75],[-25.5,-66,0,0]];
// 置く。own が真の側（部屋を作った側）だけが、撃って、爆発させる
function m34Plant(i,own,quiet){const B=M34B,v=SK.v,q=M34S[i];if(!q||v.st[i])return;v.st[i]=1;v.sk--;const k=q[2];if(k){const w=wstat('TG0');w.life=1e6;w.mag=99;turAdd(q[0],groundY(q[0],q[1]),q[1],q[3],w,own);B.tu.push(ARM.turs.pop());}
  else for(const [j,a,b] of [[0,-3.4,-2.6],[1,3.4,-2.2],[2,-3,2.8],[3,3.2,2.6]]){const x=q[0]+a,z=q[1]+b,y=groundY(x,z),g=armItem('MN',3.4);g.position.set(x,y+.05,z);g.rotation.y=rand(0,6);scene.add(g);B.mn.push({id:0,q:i*4+j,x,y,z,n:new V3(0,1,0),g,w:wstat('MN2'),own,t:0,c:0});}
  armSnd();if(!quiet){if(own&&NET.host)hostEv('sk','p',i);toastSafe((k?'自動の銃':'地雷')+'を置いた。あと '+v.sk+' か所');}m34Kui();}
function m34Arm(dt){const B=M34B;if(B.dn)return;for(let i=B.mn.length-1;i>=0;i--){const m=B.mn[i];if(m.t>40)m.t=1;mineStep(m,dt);if(!m.g.parent){B.mn.splice(i,1);if(NET.host)hostEv('sk','x',m.q);}}for(const T of B.tu)turStep(T,dt);}
// 杭：木の箱と、赤い小さな灯りの付いた棒
function m34Kui(){const B=M34B,v=SK.v;if(!B.ku){const Bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),g=merge([part(Bx(.9,.42,.5),[0,.21,0],null,[.20,.22,.13]),part(Bx(.94,.05,.54),[0,.43,0],null,[.26,.28,.17]),part(Bx(.05,1.7,.05),[.55,.85,0],null,[.5,.5,.46]),part(Bx(.10,.12,.10),[.55,1.74,0],null,[.9,.25,.12])]);const m=B.ku=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),M34S.length);m.castShadow=true;m.frustumCulled=false;m.name='kui34';scene.add(m);}
  M34S.forEach((q,i)=>{const k=v.st[i]||v.sk<=0?0:1;_m.makeRotationY(i*1.3);_m.scale(_s.set(k,k,k));_m.setPosition(q[0],groundY(q[0],q[1]),q[1]);B.ku.setMatrixAt(i,_m);const L=B.kl&&B.kl[i];if(L){L.on=k;L.k=k;}});SKG.d=1;B.ku.instanceMatrix.needsUpdate=true;}
// ---- 起爆の箱（橋の東）と、切れた線（橋の上）
function m34Hako(){const B=M34B,C=M34C,Bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),Cy=(r,h,n)=>new THREE.CylinderGeometry(r,r,h,n||12),OL=[.20,.22,.13],YE=[.72,.55,.10],BK=[.05,.05,.05],g=merge([part(Bx(1.0,.72,.62),[0,.36,0],null,OL),part(Bx(.56,.30,.40),[0,.87,0],null,YE),part(Bx(.30,.02,.24),[0,1.03,0],null,BK),part(Cy(.018,.30),[.10,1.16,0],null,[.6,.6,.6]),part(Bx(.24,.045,.045),[.10,1.31,0],null,BK),part(Cy(.27,.36,16),[-.95,.30,.05],null,[.34,.24,.13],[Math.PI/2,0,0]),part(Cy(.34,.04,16),[-.95,.34,.25],null,[.42,.30,.17],[Math.PI/2,0,0]),part(Cy(.34,.04,16),[-.95,.34,-.15],null,[.42,.30,.17],[Math.PI/2,0,0])]);
  const m=B.bm=shade(new THREE.Mesh(g,B.pm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7})),true,true);m.position.set(C.BX[0],groundY(C.BX[0],C.BX[1]),C.BX[1]);m.rotation.y=-.5;m.name='hako34';scene.add(m);}
// 灯りの点：杭 6 つ、箱、橋の手すりの赤い作業灯、線の切れ目の火花
function m34Lights(){const B=M34B,C=M34C,L=SKG.L=[];B.kl=M34S.map((q,i)=>{const o={x:q[0]+.55*Math.cos(i*1.3),y:groundY(q[0],q[1])+1.74,z:q[1]-.55*Math.sin(i*1.3),s:.55,c:[1,.22,.10],a:1.2,on:1,k:1};L.push(o);return o;});B.hl={x:C.BX[0],y:groundY(C.BX[0],C.BX[1])+1.12,z:C.BX[1],s:.45,c:[1,.2,.1],a:1,on:1,k:1};L.push(B.hl);B.wl={x:C.WR[0],y:30.5,z:C.WR[1],s:.22,c:[.60,.80,1],a:1.3,on:0,k:0};L.push(B.wl);
  B.rl=[];for(let i=0;i<9;i++)for(const s of [1,-1]){const o={x:-14+i*11,y:31.5,z:-80+s*5.4,s:.42,c:[1,.16,.06],a:.9,on:1,k:1};L.push(o);B.rl.push(o);}
  for(const [x,d] of [[C.T0,1],[C.T1,-1]])for(const s of [1,-1]){L.push({x:x+d*.3,y:35.6,z:-80+s*4.4,s:.9,c:[1,.72,.40],a:1.1,on:1,k:1});}SKG.d=1;}
function m34Btn(){const b=$('bSing'),B=M34B;if(!b)return;const on=B.up&&SK.D===SKD[34];if(!on){if(B.bt){B.bt=0;b.textContent='歌';b.setAttribute('aria-label','歌う');b.style.cssText='';}return;}const k=m34Can(),t=k==='box'?'起爆':'空爆',q=t+(k?1:0);if(B.bt===q)return;B.bt=q;b.textContent=t;b.setAttribute('aria-label',t);b.style.fontSize='15px';b.style.opacity=k?'':'.38';b.style.background=k==='box'?'rgba(255,86,52,.85)':'';b.style.color=k==='box'?'#fff':'';}
// いま、ボタンで何ができるか：'box' 起爆の箱、'air' 空爆、'' 何もできない
function m34Can(){const v=SK.v,C=M34C;if(!M34B.up||v.ev>0||M34B.dn||SK.ph>3)return '';if(!P.downed&&!VEH.cur&&Math.hypot(P.pos.x-C.BX[0],P.pos.z-C.BX[1])<3.6&&Math.abs(P.pos.y-30)<4)return 'box';return v.air?'':'air';}
const m34Clock=t=>{const m=354+Math.floor(Math.max(0,t)/M34C.MN);return (m/60|0)+':'+String(m%60).padStart(2,'0');};
const m34Left=()=>M34C.N-(SK.v.n|0);
// 部屋を作った側が決める。k：'box' 起爆、'air' 空爆
function m34Press(k,x,z){const S=SK,v=S.v,B=M34B,C=M34C;if(NET.guest||S.end||B.dn||v.ev>0||S.ph>3)return;const left=m34Left();
  if(k==='box'){if(v.tl<C.T6){skTellAll('まだ六時ではない。渡りきるまで待て');return;}if(v.wr===1){skTellAll('起爆の線が切れている。橋の上で直せ');return;}
    if(left>0){if(!(v.ask>0)){v.ask=7;skTellAll('まだ '+left+' 人が渡っていない。もう一度押すと、人を下がらせて落とす');return;}v.ask=0;v.ev=.01;v.lf=left;m34Kane();skSay(17,{cut:1});hostEv('sk','e',left);return;}m34Fire();return;}
  if(k==='air'&&!v.air){const w=wstat('BK2'),cl=S.ph>2&&left<=0;if(!cl&&!(v.aa>0)){v.aa=5;skTellAll('空爆は 1 回だけ。もう一度押すと、照準の先の野原へ落とす');return;}v.aa=0;v.air=1;let X=x,Z=z,yaw=Math.PI/2;if(cl){X=-8;Z=-80;skSay(16,{top:1});AIR.say=G.time+6;v.af=w.dl+1.1;}
    else if(Math.abs(Z+80)<26&&X>-90&&X<136){Z=Z<-80?-106-8:-80+34;}airCall(w,X,groundY(X,Z),Z,yaw,true);}}
function skTellAll(t){toastSafe(t);if(NET.host)hostEv('sk','m',t);}
function m34Fire(){const B=M34B;if(NET.guest||!B.K||B.K.st)return;koBreak(B.K,koPar(B.K,null));}
// ---- 車両：戦車と偵察車は橋の手前（西）、装甲車とロケット砲車は向こう岸（東）
function m34Cars(){for(const [k,x0,z0,y] of [['tank',-44,-68.5,-Math.PI/2],['scout',-34,-66,-Math.PI/2],['apc',98,-69,-Math.PI/2],['mlrs',108,-67,-Math.PI/2]]){const c=VEH.list.find(v=>v.kind===k);if(!c)continue;const D=vkD(c);let f=null;for(let r=0;r<24&&!f;r+=1.5)for(let i=0,n=r?Math.ceil(r*2.2):1;i<n&&!f;i++){const a=i/n*6.2832,x=x0+Math.sin(a)*r,z=z0+Math.cos(a)*r*.6;if(Math.abs(z+80)<8.5)continue;if(vkFree(x,z,y,D,VEH.list.filter(q=>q!==c)))f=[x,z];}if(f){c.pos.set(f[0],floorAt(f[0],f[1]),f[1]);c.yaw=c.turYaw=y;placeVeh(c);}}}
// ---- 目じるしと札
function m34Goal(){const S=SK,v=S.v,C=M34C,B=M34B;let g=null;if(!S.end&&!B.dn&&!(v.ev>0)){
    if(S.ph===0&&v.sk>0){let bd=1e9;M34S.forEach((q,i)=>{if(v.st[i])return;const d=Math.hypot(q[0]-P.pos.x,q[1]-P.pos.z);if(d<bd){bd=d;g=[q[0],q[1],q[2]?'自動の銃を置く':'地雷を置く'];}});if(bd<2.4)g=null;}
    else if(S.ph>2){if(v.wr===1&&!v.rt)g=[C.WR[0],C.WR[1],'起爆の線を直す'];else if(v.wr===2)g=[C.BX[0]+2,C.BX[1],'橋から離れろ'];}
    else if(v.kd>0&&!v.kc&&v.ks>-2&&m34Left()<=40&&!B.by)g=[B.kid.x,B.kid.z,'子どもを連れて来い'];
    else if(S.ph>1&&v.st6<9){g=[C.BX[0],C.BX[1],'起爆の箱'];}}
  if(g)skGoal(g[0],g[1],g[2]);else skGoal(null);}
function m34Tags(dt){const S=SK,v=S.v,C=M34C,B=M34B,L=SKT.L;let n=0;const put=(x,y,z,t,w,hot,a)=>{const o=L[n]||(L[n]={});n++;o.x=x;o.y=y;o.z=z;o.t=t;o.v=w;o.hot=hot;o.a=a;};
  if(!S.end&&!B.dn){if(v.sk>0)M34S.forEach((q,i)=>{if(v.st[i])return;const d=Math.hypot(q[0]-P.pos.x,q[1]-P.pos.z);if(d<46&&n<7)put(q[0],groundY(q[0],q[1])+2.3,q[1],q[2]?'自動の銃':'地雷',B.pi===i?B.pt/1.2:null,false,B.pi===i?1:nuS(46,34,d)*nuS(1.5,4,d));});
    if(S.ph>1||v.tl>C.T6-45){const d=Math.hypot(C.BX[0]-P.pos.x,C.BX[1]-P.pos.z);put(C.BX[0],groundY(C.BX[0],C.BX[1])+2.1,C.BX[1],'起爆の箱',null,false,nuS(70,50,d)*nuS(1.2,3,d));}
    if(v.wr===1)put(C.WR[0],32.2,C.WR[1],'切れた線',v.wt>0?v.wt/2.5:0,true,1);}L.length=n;}
// 橋と、橋のつけ根の手すり：歩いては落ちない（跳びこえれば落ちる）
function m34Rail(){const B=M34B;for(const t of [P,...npcs]){if(!t.pos||t===P&&VEH.cur||!t.onGround&&t===P)continue;const x=t.pos.x,a=t.pos.z+80;if(Math.abs(t.pos.y-30)>.5||x<-17.5||x>77.5||B.dn&&x>-1&&x<61)continue;if(Math.abs(a)>5.0&&Math.abs(a)<5.7){t.pos.z=-80+Math.sign(a)*5.0;if(t.vel)t.vel.z*=.2;}}
  for(const V of VEH.list){if(V.dead||Math.abs(V.pos.y-30)>1||V.pos.x<-17||V.pos.x>77)continue;const a=V.pos.z+80,m=5.3-vkD(V).hw;if(Math.abs(a)>m&&Math.abs(a)<7)V.pos.z=-80+Math.sign(a)*m;}}
// 車両も、がけは登れない（進む側のはしが、急な所へかかると止まる。落ちるのはできる）。谷からは、両岸の南の坂でもどる
const M34VP=new WeakMap();
function m34Kuruma(dt){for(const V of VEH.list){const p=V.pos,o=M34VP.get(V);if(!o){M34VP.set(V,[p.x,p.y,p.z]);continue;}const dx=p.x-o[0],dz=p.z-o[2],d=Math.hypot(dx,dz);
    if(!V.dead&&d>.001&&d<3&&p.y-TERR.f(p.x,p.z)<7&&!(p.y>28&&Math.abs(p.z+80)<7.5&&p.x>-20&&p.x<80)){const e=vkD(V).hl*.85,s=Math.sin(V.yaw),c=Math.cos(V.yaw),a=dx*s+dz*c<0?-e:e,f=TERR.f(o[0]+s*a,o[2]+c*a),u=TERR.f(p.x+s*a,p.z+c*a)-f;
      if(u>.004&&(u>.85*d||m34Gr(p.x+s*a,p.z+c*a)>1.25)){p.x=o[0];p.z=o[2];p.y=Math.min(p.y,o[1]);V.spd*=Math.max(0,1-8*dt);if(VEH.cur===V)P.pos.copy(p);placeVeh(V);}}
    o[0]=p.x;o[1]=p.y;o[2]=p.z;}}
// 急な斜面：歩いて上がれず、すべり下りる（地下の cwSteep と同じ決まり。橋の上では何もしない）。戻り値は、つかえたか
const M34SM=1.3,_m34S={x:0,z:0};
function m34Gr(x,z){const e=.5;_m34S.x=(TERR.f(x+e,z)-TERR.f(x-e,z))/(2*e);_m34S.z=(TERR.f(x,z+e)-TERR.f(x,z-e))/(2*e);return Math.hypot(_m34S.x,_m34S.z);}
const m34Kyu=p=>p.y-TERR.f(p.x,p.z)<1.2&&m34Gr(p.x,p.z)>M34SM;
function m34Steep(p,on,dt){if(p.y-TERR.f(p.x,p.z)>1.2)return false;let h=false;for(let n=0;n<3;n++){const f=TERR.f(p.x,p.z)-p.y;if(f<.01)break;const g=m34Gr(p.x,p.z);if(g<=M34SM)break;const k=Math.min(f/g,.4)/g;p.x-=_m34S.x*k;p.z-=_m34S.z*k;h=true;}
  if(on&&!h){const g=m34Gr(p.x,p.z);if(g>M34SM+.12){const k=7*dt/g;p.x-=_m34S.x*k;p.z-=_m34S.z*k;}}return h;}
// ---- 明け方の光。始まりは日の出の前で、空も谷も青く暗く、東の空だけが白んでいる。時計が進むと少しずつ明るくなり、橋が落ちたあとに、日が差す
const m34W=()=>VR.warm>0||M34B.fr<4;
// 日の色に合わせる値：葉と花が透ける光、日の方のもやの明るさ、煙としぶきの明るさ。[はじめの割合, 六時すぎの割合, はじめの色, 六時すぎの色]
const M34V=['sunCol','fogC','fxS','fxL','fxA'],M34U=[[.05,.10,[.7,.8,1],[1,.9,.9]],[.035,.20,[1,.9,1],[1,.86,.74]],[.06,.12,[.7,.8,1],[1,.9,.9]],[.34,.52,[.62,.78,1.05],[.85,.9,1]],[.50,.75,[.55,.76,1.1],[.8,.9,1.05]]];
function m34Sora(dt){const B=M34B,S=SK,v=S.v;if(!B.L0){B.L0={h:hemi.intensity,s:sun.intensity,hc:hemi.color.clone(),hg:hemi.groundColor.clone(),sc:sun.color.clone(),f:[REALU.fogB.x,REALU.fogB.y,REALU.fogB.z],g:REALX.grade.gr,v:M34V.map(n=>{const q=REALU[n];return [q.x,q.y,q.z];})};B.dw=-1;}
  const L=B.L0,T=S.ph>3||v.fin===1?.40+.60*nuS(3,18,S.t):.40*nuS(0,M34C.T6+150,v.tl);if(B.dw<0)B.dw=T;else B.dw+=(T-B.dw)*Math.min(1,dt*.7);
  const k=B.dw,u=nuS(.44,.98,k),h=nuS(0,.82,k),m=(c,o,a)=>c.setRGB(o.r*nuL(a[0],1,h),o.g*nuL(a[1],1,h),o.b*nuL(a[2],1,h));
  sun.intensity=L.s*(.045+.955*u);sun.color.setRGB(nuL(.62,L.sc.r,u),nuL(.74,L.sc.g,u),nuL(1,L.sc.b,u));hemi.intensity=L.h*(1+(1-nuS(.30,.96,k))*(.95-.30*nuS(0,.42,k)));m(hemi.color,L.hc,[.44,.62,.86]);m(hemi.groundColor,L.hg,[.36,.42,.50]);
  const hz=Math.pow(h,1.55);REALU.fogB.x=L.f[0]*nuL(.16,1,hz);REALU.fogB.y=L.f[1]*nuL(.25,1,hz);REALU.fogB.z=L.f[2]*nuL(.42,1,hz);REALX.grade.gr=L.g*u;const w=nuS(0,.42,k);M34V.forEach((n,i)=>{const q=REALU[n],o=L.v[i],[a,b,c,d]=M34U[i],g=nuL(a,b,w);q.x=o[0]*nuL(g*nuL(c[0],d[0],w),1,u);q.y=o[1]*nuL(g*nuL(c[1],d[1],w),1,u);q.z=o[2]*nuL(g*nuL(c[2],d[2],w),1,u);});m34Maku();m34Kiri();}
function m34SoraOff(){const L=M34B.L0;if(!L)return;M34B.L0=null;hemi.intensity=L.h;hemi.color.copy(L.hc);hemi.groundColor.copy(L.hg);sun.intensity=L.s;sun.color.copy(L.sc);REALU.fogB.x=L.f[0];REALU.fogB.y=L.f[1];REALU.fogB.z=L.f[2];REALX.grade.gr=L.g;M34V.forEach((n,i)=>{const q=REALU[n];[q.x,q.y,q.z]=L.v[i];});}
// 空の幕：夕方の空の絵を暗くして、その上に、夜明け前の青と、東の低い光を足す（下の色に a を掛けて、c を足す重ね方）
function m34Maku(){const B=M34B;if(!B.sky){const g=new THREE.SphereGeometry(1250,36,14,0,Math.PI*2,0,Math.PI*.54),m=B.sky=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.SrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,uniforms:{k:{value:0}},vertexShader:'varying vec3 v;void main(){v=position/1250.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform float k;varying vec3 v;
 void main(){vec3 d=normalize(v);float y=max(d.y,0.),e=dot(normalize(d.xz+1e-5),vec2(.96,-.28))*.5+.5,e2=e*e*e,n=clamp(k/.4,0.,1.),q=smoothstep(.40,.96,k);
 vec3 zen=mix(vec3(.012,.026,.070),vec3(.034,.066,.145),n),hz=mix(mix(vec3(.040,.062,.120),vec3(.105,.135,.205),n),mix(vec3(.100,.105,.150),vec3(.30,.245,.235),n),e2),c=mix(hz,zen,1.-exp(-y*3.4));
 c+=mix(vec3(.10,.050,.040),vec3(.36,.175,.085),n)*exp(-y*(8.5-3.5*n))*e2*mix(.55,1.,e);float a=mix(.05+.09*n,1.,q);c*=1.-q;
#ifdef VRLIT
 c=pow(max(c*2.2,0.),vec3(.4545));
#endif
 float f=smoothstep(-.10,.0,d.y);gl_FragColor=vec4(c*f,mix(1.,a,f));}`}));m.frustumCulled=false;m.renderOrder=-.5;m.name='asa34';m.raycast=()=>{};scene.add(m);}
  B.sky.visible=B.dw<.97||m34W();B.sky.material.uniforms.k.value=B.dw;B.sky.position.set(camera.position.x,0,camera.position.z);}
// 朝もや：川にそって、うすい帯を 3 枚重ねる。日が差すと、金色になって、だんだん消える
function m34Kiri(){const B=M34B;if(!B.ki){const P=[],U=[],I=[],n=56;for(const [y,w,a] of [[5.5,19,1],[10.5,23,.8],[16,27.5,.55]]){const o=P.length/3;for(let i=0;i<=n;i++){const z=-196+392*i/n;for(let j=0;j<=6;j++){const u=j/3-1;P.push(riverX(z)+u*w,y+Math.sin(z*.05+y)*.8,z);U.push(u,z,a);}}for(let i=0;i<n;i++)for(let j=0;j<6;j++){const q=o+i*7+j;I.push(q,q+7,q+1,q+1,q+7,q+8);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('u',new THREE.Float32BufferAttribute(U,3));g.setIndex(I);const m=B.ki=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,fog:false,toneMapped:false,uniforms:{t:{value:0},a:{value:0},c:{value:new THREE.Color()},s:{value:new THREE.Color()}},vertexShader:'attribute vec3 u;varying vec3 q;varying vec3 w;void main(){q=u;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
   fragmentShader:`uniform float t,a;uniform vec3 c,s;varying vec3 q;varying vec3 w;float h2(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x*7.3);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
 void main(){vec3 d=cameraPosition-w;float l=length(d);vec2 p=w.xz*vec2(.045,.030)+vec2(t*.010,t*.035+w.y*3.);float n=ns(p)*.55+ns(p*2.3+4.)*.3+ns(p*5.1+9.)*.15,e=1.-q.x*q.x,k=e*smoothstep(.22,.78,n*(.45+.75*e))*q.z*a;
 k*=smoothstep(.02,.22,abs(d.y)/l)*smoothstep(3.,14.,l)*smoothstep(196.,150.,abs(w.z));vec3 o=c+s*pow(max(dot(-d/l,normalize(vec3(.95,.14,-.28))),0.),6.);
#ifdef VRLIT
 o=pow(max(o*2.2,0.),vec3(.4545));
#endif
 gl_FragColor=vec4(o,clamp(k,0.,1.));}`}));m.frustumCulled=false;m.renderOrder=2;m.name='kiri34';m.raycast=()=>{};scene.add(m);}
  const k=B.dw,U=B.ki.material.uniforms,u=nuS(.44,.98,k);U.t.value=G.time;U.a.value=.78*(1-.45*u);U.c.value.setRGB(nuL(.050,.155,nuS(0,.42,k))+.30*u,nuL(.072,.185,nuS(0,.42,k))+.22*u,nuL(.115,.235,nuS(0,.42,k))+.10*u);U.s.value.setRGB(.9*u,.55*u,.28*u);}
// ---- 音：大ぜいの足音（0 西の道、1 橋の上、2 東の道）、しゃがんだ人のささやき、切れた線の火花、起爆の箱、落ちる橋、サイレン（fp/nu/snd34.bin。作り方は asset/nushi/snd34.py。道の足音とささやきは snd31.bin）
async function m34SndLoad(){const B=M34B;if(B.ol||!AC)return;B.ol=1;nuSnd(()=>B.ol=0);try{const b=await fetch('fp/nu/snd34.bin').then(r=>{if(!r.ok)throw new Error('snd34');return r.arrayBuffer();});armUnpack(b,(k,q,L)=>{SFX.buf['a_'+k]=q;SFX.off['a_'+k]=0;if(L)ARM.lp[k]=L;});}catch(e){console.warn('橋の音',e);}}
function m34Oto(){const B=M34B,c=VR.on?camera.position:P.pos,S=B.os||(B.os=[0,1,2].map(()=>({w:0,v:0,r:1,c:0,x:0,z:0,m:0})));
  if((B.fr&3)===0){for(const q of S){q.w=q.v=q.c=0;q.m=1e9;}for(const a of B.P){if(a.hide)continue;const q=S[a.x<-18?0:a.x>78?2:1],X=a.x-c.x,Z=a.z-c.z,d=X*X+Z*Z+2;if(d>5200)continue;const g=1/(1+d/42);q.w+=g*Math.min(1,a.v/1.1);q.v+=g*a.v;q.c+=g*a.cr*(a.dk>0||a.bt>0?1:0);if(d<q.m){q.m=d;q.x=a.x;q.z=a.z;}}for(const q of S)q.r=q.w>.01?q.v/q.w:1;}
  for(let k=0;k<3;k++){const q=S[k],b=k===1;if(q.w>.05)aLoop('m34h'+k,b?'nu_hashiL':'nu_hitoL',Math.min(.85,(b?.20:.13)*Math.pow(q.w,.75)),clamp(.62+.34*q.r/1.7,.62,1.15),_m31p.set(q.x,30.3,q.z),11);if(q.c>.06)aLoop('m34s'+k,'nu_sasaL',Math.min(.6,.11*Math.pow(q.c,.8)),1,_m31p.set(q.x,30.9,q.z),9);}
  if(SK.v.wr===1)aLoop('m34w','nu_hibL',.5,1,_m31p.set(M34C.WR[0],31,M34C.WR[1]),9);}
// 起爆の箱のレバーと、人を下がらせるサイレン
function m34Kane(){const C=M34C,y=groundY(C.BX[0],C.BX[1]);if(SFX.buf.a_nu_teko)playAt('a_nu_teko',new V3(C.BX[0],y+.8,C.BX[1]),{gain:.9,ref:14});if(SFX.buf.a_nu_sai)playAt('a_nu_sai',new V3(C.BX[0]+3,y+3,C.BX[1]),{gain:.8,ref:80});}
const M34K={bigboom:1,down:1,revive:1,hurt:1,veh:1,save:1,low:1};
SKD[34]={L:M34L,gm:{'0_0':'- P','1_3':'- P','4_1':'pt e','10_0':'pt e','11_0':'pt e','14_0':'pt e','15_0':'go P','18_2':'- P','28_0':'- e','30_0':'- e'},wave:[0,1,2,3,4],calm:false,sgBtn:1,
 drop:.4, // 倒す虫が多いので、物資の箱を落とす割合を下げる（下げないと、橋の手前の野原が箱だらけになる）
 eye(n){const k=M34B.kid;_m32e.pos.set(SK.ph>3?-16:n&1&&!k.hide?k.x:30,31,-82);return _m32e;},
 cnt(){const v=SK.v;return [m34Clock(v.tl||0)+'　橋を渡った人',(v.n||0).toLocaleString('en-US')+'/1,200'];},
 pre(){smLoad();},wait:()=>!!(SM.ld&&!SM.ok&&!SM.bad),
 st:()=>({n:0,tl:0,f:0,st:[0,0,0,0,0,0],sk:4,sp:0,gr:0,out:0,kd:0,ks:-6,kc:0,kx:0,wr:0,wt:0,rt:0,ev:0,lf:0,air:0,af:0,ask:0,aa:0,st6:0,tc:0,fin:0,sg:0,sw:0,gn:0,gs:0,gt:0}),
 on(){const S=SK,B=M34B,C=M34C;S.v=this.st();Object.assign(M26,{on:true,D:this,ph:3,t:0,k:0,q:0,say:0,s0:0,ride:0,ev:[],heli:null,tr:[],je:0});Object.assign(B,{up:0,fr:0,sm:0,dn:0,ft:99,fx:0,hc:null,ek:0,mn:[],tu:[],ku:null,bm:null,tr:1,pi:-1,pt:0,bt:0,by:0,kb:0,cap:SM.cap.slice()});if(!B.K)return;smLoad();armModel('MN');armModel('SENTRY','air/');{const w=wstat('BK2');airLoad(w.sup);armModel(w.series);} // 置く武器と、空爆の飛行機、爆弾、発煙筒の形は、先に読む（VR は、出撃の用意の間に待つ）
  m34Init();m34Place();m34Cars();m34Hako();m34Lights();m34Kui();B.up=1;m34Btn();
  B.L0=null;m34Sora(0);P.pos.set(-34,groundY(-34,-73),-73);P.vel.set(0,0,0);P.yaw=-Math.PI/2;P.pitch=0;let k=0;for(const n of npcs){n.pos.set(-31+(k>>1)*2,0,-73+(k&1?-1:1)*(1.8+(k>>1)*.5));n.pos.y=groundY(n.pos.x,n.pos.z);n.vel.set(0,0,0);n.yaw=-Math.PI/2;k++;}},
 off(){m26Off();smHide();smStop();const B=M34B;if(B.cap){SM.cap=B.cap;B.cap=null;}for(const m of B.mn||[])scene.remove(m.g);for(const T of B.tu||[])scene.remove(T.g);B.mn=[];B.tu=[];for(const k of ['ku','bm','sky','ki'])if(B[k]){scene.remove(B[k]);B[k].geometry.dispose();B[k].material.dispose();B[k]=null;}m34SoraOff();B.up=0;B.K=null;B.br=null;B.sl=null;m34Btn();B.P=[];B.C=null;},
 go(ph,net){const S=SK,v=S.v,B=M34B;if(ph===3&&!v.wr){v.wr=1;B.wl.on=1;B.wl.k=1;SKG.d=1;}if(ph===4){skDrop();m34Edge();}},
 waves(dt){const S=SK,v=S.v,B=M34B,C=M34C;if(!B.up)return;const f=(b,t,g)=>{if(!(v.f&b)&&t){v.f|=b;g();}},left=m34Left(),p=clamp((v.tl-C.MN)/260,0,1.5),q5=1-.72*nuS(C.T6+190,C.T6+320,v.tl);if(!B.dn)v.tl+=dt;if(v.ask>0)v.ask-=dt;if(v.aa>0)v.aa-=dt;
  let run=0,near=0,hunt=0;for(const e of enemies)if(!e.dead&&!e.gone26){if(e.run===m34Run){run++;if(e.m34===1)near++;if(e.m34===3&&!e.g34){e.g34=1;v.out++;}}else hunt++;}v.bl=B.C.bl>3?(v.bl||0)+dt:Math.max(0,(v.bl||0)-dt*2);
  // 段階
  if(S.ph===0&&v.tl>C.MN)skGo(1);if(S.ph===1&&v.tl>=C.T6)skGo(2);if(S.ph===2&&left<=0&&!(v.ev>0))skGo(3);if(S.ph>=2)v.st6+=dt;
  if(!v.kd&&B.C.H+C.R>=C.Q&&B.C.s[(C.Q-1)%C.R]>13)v.kd=1;
  // 無線
  f(1,S.T>4,()=>skSay(0));if(!(v.ev>0||v.af>0||B.dn)){f(2,v.bl>2.2,()=>skSay(9,{top:1}));f(4,v.tl>96&&skQuiet(),()=>skSay(12));f(8,S.ph<3&&enemies.some(e=>!e.dead&&e.run===m34Run&&e.m34===2&&e.pos.x>-10),()=>skSay(10,{top:1}));f(16,v.n>=600&&skQuiet(),()=>skSay(13));f(32,v.tl>C.T6-C.MN&&skQuiet(),()=>skSay(31));}
  f(64,S.ph===2&&v.tl>C.T6+.4,()=>{const L=left;if(L>0){skSay(1,{a:0,b:1,top:1});const a=L<150?5:L<250?6:L<350?-1:L<450?7:8;if(a<0)skSay(1,{a:1,b:2});else skSay(a);skSay(1,{a:2});}});
  if(!(v.ev>0)&&!B.dn){f(128,S.ph>1&&left<=100&&left>0&&skQuiet(),()=>skSay(2));f(256,left<=24&&left>0,()=>skSay(3,{top:1}));f(512,S.ph===3,()=>{skSay(4,{top:1});S.ev.push([5.2,()=>{if(SK.D===this&&!B.dn&&v.wr===1&&!(v.af>0))skSay(14,{top:1});}]);});f(1024,B.by&&v.kd>0&&!v.kc&&left<200,()=>skSay(28,{top:1}));}
  f(2048,v.out>0&&S.ph<3&&!(v.ev>0)&&skQuiet(),()=>skSay(32));f(4096,S.ph===1&&v.tl>C.MN+70&&skQuiet()&&near<2,()=>skSay(27));
  // 虫。六時三分をすぎると、群れはだんだんまばらになる（q5）：苦手な人でも、遅れて渡しきれる
  if(S.ph>0&&S.ph<4&&!(v.ev>0)&&!B.dn){const N=(x,g)=>Math.max(1,Math.round(skN(x)*(g?C.NG:C.NU)[Math.min(4,diffIdx)]));
     if(S.ph===3){if((v.sp-=dt)<=0){v.sp=rand(2.2,3.2);if(run<N(16))m34Foe([['ant',N(3)],['acid',Math.random()<.4?1:0]],Math.random()<.5?0:1,2);}}
     else{const g=M34G[v.sg];if(g&&v.tl>g[0]-3.2&&v.sw===v.sg){v.sw++;if(v.sg<4)skSay(v.sg===3?37:35+g[1],{top:1});}
       if(g&&v.tl>g[0]){v.sg++;const n=N(g[2],1);if(g[1]!==1)v.gn+=g[1]===2?Math.ceil(n/2):n;if(g[1]!==0)v.gs+=g[1]===2?n>>1:n;v.sp=Math.max(v.sp,9);}
       // 大きな群れは、4 匹ずつ続けて、斜面の向こうから出る
       if((v.gn>0||v.gs>0)&&(v.gt-=dt)<=0){v.gt=.38;for(const w of [0,1]){const k=w?'gs':'gn',q=Math.min(4,v[k]);if(q<=0)continue;v[k]-=q;const c=Math.random()<.5?1:0;m34Foe(v.sg>2&&v[k]>0&&v[k]<5?[['ant',q-1],['beetle',1]]:[['ant',Math.max(0,q-c)],['acid',Math.min(q,c)]],w,0);}}
       if((v.sp-=dt)<=0){v.gr++;v.sp=rand(6.4,8.4);const w=v.tl<98?0:v.tl<156?1:Math.random()<.5?0:1;if(run<N((9+5*p)*q5))m34Foe([['ant',N((2+1.5*p)*q5)]],w,0);
         if(v.gr%3===0&&hunt<N((4+4*p)*q5)){const fly=v.tl>130&&Math.random()<.55;if(fly)f(8192,1,()=>skSay(11,{top:1}));const hov=fly&&Math.random()<.68;m34Foe([[fly?'wasp':'spider',N((1.5+1.5*p)*q5)]],v.tl<156?w:1-w,hov?7:-1);}}}}
  for(const e of enemies){if(e.dead||e.gone26)continue;if(e.run===m34Run){if(e.m34>4)continue;for(const t of M26.men){if(t!==P&&t!==RP)continue;if(Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z)<(e.m34===2?6.5:8.5)&&Math.abs(t.pos.y-e.pos.y)<4){this.wake(e,8,.35);break;}}continue;}
    // 川の向こうの人をねらう虫は、橋を渡る
    if(B.dn&&e.def.fly){m34Set(e,8,0);continue;}
    if(e.def.fly||(e.k34=(e.k34||rand(0,1))-dt)>0)continue;e.k34=1.1;const T=e.tgt&&e.tgt.pos;if(B.dn){if(e.pos.x<24&&e.pos.y>20)m34Set(e,5,0);}else if(T&&e.pos.x<-17&&e.pos.y>24&&T.x>-12&&T.y>26)m34Set(e,2,0);}
  if(B.dn&&S.ph>3)for(const e of enemies)if(!e.dead&&!e.gone26&&e.run===m34Run&&e.m34!==5&&e.m34!==8){if(e.def.fly)m34Set(e,8,0);else if(e.pos.x<24)m34Set(e,5,0);}
  // 抜けた虫
  if(!v.fin&&!B.dn&&v.out>=C.LIM[Math.min(4,diffIdx)]+(S.ph>2?8:0)){v.fin=3;skDrop();skSay(33,{cut:1});S.ev.push([7,()=>{if(SK.D===this&&G.state==='playing'&&!SK.end)endGame(false);}]);}
  // 線を直す
  if(v.wr===1&&!v.fin){let at=0;for(const t of M26.men){if(t!==P&&t!==RP||t===P&&(P.downed||VEH.cur))continue;if(Math.hypot(t.pos.x-C.WR[0],t.pos.z-C.WR[1])<2.4&&t.pos.y>28)at=1;}v.wt=clamp(v.wt+(at?dt:-dt*.6),0,2.5);if(v.wt>=2.5){v.wr=2;v.rt=14;skSay(15,{cut:1});hostEv('sk','w',2);this.ev('w',[2]);}}
  if(v.rt>0&&!B.dn){v.rt-=dt;let on=0;for(const t of M26.men)if(t.pos.x>C.GB[0]-7&&t.pos.x<C.GB[1]+7&&Math.abs(t.pos.z+80)<9&&t.pos.y>25)on=1;if(v.rt<=0||v.rt<12&&!on)m34Fire();}
  if(v.af>0&&(v.af-=dt)<=0)m34Fire();
  if(v.ev>0&&!B.dn){v.ev+=dt;if(v.ev>12.5)m34Fire();}
  if(B.dn&&S.ph<4){v.tc=v.tl;skGo(4);}
  // 落ちたあと
  if(S.ph===4&&!v.fin){if(S.t>5.2)f(16384,1,()=>skSay(29));if(S.t>12&&skQuiet())f(32768,1,()=>skSay(30));if(S.t>19&&v.f&32768&&skQuiet()||S.t>34){v.fin=1;this.shime();}}
  if((B.tr-=dt)<=0){B.tr=1;if(NET.host)this.send();}},
 // 終わりの無線：人を残して落としたとき、六時から何分おくれたか
 shime(){const v=SK.v,m=Math.floor((v.tc-M34C.T6)/M34C.MN);const lf=m34Left()>0,w=m<1?19:m===1?19:m===2?20:m===3?21:m===4?34:m===5?22:m===6?23:m===7?24:25;if(lf){if(m<1)skClose(18);else{skClose(w);skSay(18,{a:1});}return;}if(m===4)skClose();else{skClose(w);skSay(26);}},
 send(){const v=SK.v,K=M34B.C,r=x=>Math.round(x*10);hostEv('sk','r',r(v.tl),K.H,Array.from(K.s,r),r(v.ks),v.kd|v.kc<<1|v.kx<<2,v.out,r(v.wt),v.air,r(v.ev));},
 by(R){return Math.abs(P.pos.z+80)<R;},
 wake(e,R,k){const x=e.pos.x,z=e.pos.z;m34Off(e);for(const q of enemies)if(!q.dead&&q.run===m34Run&&q.m34!==5&&Math.hypot(q.pos.x-x,q.pos.z-z)<R&&Math.random()<k)m34Off(q);},
 hit(e){if(e.run===m34Run&&e.m34!==5)this.wake(e,10,.35);},
 boom(p,R){for(const q of M34B.P)if(!q.hide&&Math.hypot(q.x-p.x,q.z-p.z)<R+6)q.bt=rand(1.2,2.2);},
 // 橋は、全員が渡るまで、撃っても傷まない
 ko(K){if(K.ty!=='m34')return false;const v=SK.v;return !(SK.ph>2&&m34Left()<=0);},
 keep:K=>K.ty==='m34',
 noRk(c){return c&&c.pos&&Math.abs(c.pos.z-M34C.ZC)<8&&c.pos.x>M34C.T0&&c.pos.x<M34C.T1;},
 sing(){if(G.state!=='playing'||!M34B.up)return;const n=performance.now();if(n-(M34B.ck||0)<350)return;M34B.ck=n;const k=m34Can();if(!k)return;let x=0,z=0;if(k==='air'){const q=m34Aim();x=q[0];z=q[1];}if(NET.guest)guestEv('sk','b',k,Math.round(x),Math.round(z));else m34Press(k,x,z);},
 bgm(){const S=SK,v=S.v;if(S.ph===0||S.ph===4||v.fin)return 'silence';let n=0;for(const e of enemies)if(!e.dead&&!e.gone26)n++;return S.ph>2?'crisis':n>2?'battle':'silence';},
 chat:k=>!!M34K[k],
 frame(dt){const S=SK,v=S.v,B=M34B,on=G.state==='playing'||G.state==='win';if(!B.up)return;m26SndLoad();m31SndLoad();m34SndLoad();if(SM.ok&&!B.sm){SM.cap=[B.cap[0],B.cap[1],VR.on?380:MOB?500:600];if(smStart())B.sm=1;}
  if(dt>0&&on){if(NET.guest&&!B.dn)v.tl+=dt;if(B.fr%5===0)m34Block();m34Rows(dt);m34People(dt);m34Arm(dt);m34Rail();m34Kuruma(dt);m34Stand(dt);m34Fall();m34Oto();}m34Fx(dt);m34Sora(dt);
  if(B.sm)smDraw(B.P,on?dt:0);if(B.fr%6===0)m34Btn();if(G.state==='playing'){m34Goal();m34Tags(dt);}else SKT.L=[];if(B.wl.on&&(B.wk=(B.wk||0)-dt)<=0){const k=B.wl.k>.1?0:rand(.6,1.2);B.wk=k?rand(.05,.10):rand(.2,1.0);if(k&&on&&dt>0)for(let i=0;i<(MOB?4:7);i++)sparks.emit(M34C.WR[0]+rand(-.1,.1),30.5,M34C.WR[1]+rand(-.1,.1),rand(-2.4,2.4),rand(.6,3.4),rand(-2.4,1.2),rand(.16,.42),.75,.88,1);B.wl.k=k;SKG.d=1;}},
 gev(k,a){if(k==='b')m34Press(a[0]==='box'?'box':'air',+a[1]||0,+a[2]||0);else if(k==='p'&&SK.v.sk>0)m34Plant(a[0]|0,true);},
 ev(k,a){const B=M34B,v=SK.v;if(!B.up)return;if(k==='p')m34Plant(a[0]|0,false);else if(k==='x'){const i=B.mn.findIndex(m=>m.q===(a[0]|0));if(i>=0){scene.remove(B.mn[i].g);B.mn.splice(i,1);}}else if(k==='m')toastSafe(String(a[0]||''));else if(k==='e'){if(!(v.ev>0))m34Kane();v.ev=Math.max(v.ev,.01);v.lf=a[0]|0;}else if(k==='w'){v.wr=a[0]|0;if(v.wr===2){v.wt=0;B.wl.on=0;B.wl.k=0;SKG.d=1;if(!v.rt)v.rt=14;}}else if(k==='r'){v.tl=a[0]/10;this.rows(a[1]|0,a[2]);const d=a[3]/10-v.ks;if(Math.abs(d)>2)v.ks=a[3]/10;else v.ks+=d*.3;const q=a[4]|0;v.kd=q&1;v.kc=q>>1&1;v.kx=q>>2&1;v.out=a[5]|0;v.wt=a[6]/10;v.air=a[7]|0;if(a[8]>0)v.ev=a[8]/10;}},
 rows(H,s){const C=M34C,K=M34B.C;if(!Array.isArray(s)||s.length!==C.R)return;if(H-K.H>8||H<K.H){K.H=H;for(let i=0;i<C.R;i++){K.s[i]=s[i]/10;K.w[i]=C.V;}for(let k=0;k<C.R;k++)m34Fill(H+k);for(const r of K.Q)for(const p of r)p.hide=1;return;}while(K.H<H)m34Next();for(let i=0;i<C.R;i++){const d=s[i]/10+K.w[i]*.15-K.s[i];if(Math.abs(d)>2.6)K.s[i]=s[i]/10;else K.s[i]+=d*.3;}},
 save(){const K=M34B.C,r=x=>Math.round(x*10)/10;return {H:K.H,mi:M34B.mn.map(m=>m.q),s:Array.from(K.s,r),ru:enemies.filter(e=>!e.dead).map(e=>e.run===m34Run?[e.m34,e.w34,Math.round(e.t34)]:0)};},
 load(R,nt){const S=SK,B=M34B,C=M34C,v=S.v=Object.assign(this.st(),S.v&&typeof S.v==='object'?S.v:{});if(!B.up)return;const K=B.C;if(Array.isArray(R.s)&&R.s.length===C.R){K.H=R.H|0;for(let i=0;i<C.R;i++){K.s[i]=+R.s[i]||0;K.w[i]=v.ev>0?0:C.V;K.b[i]=0;}}B.kid.hide=1;m34Place();
  for(const m of B.mn)scene.remove(m.g);for(const T of B.tu)scene.remove(T.g);B.mn=[];B.tu=[];const st=Array.isArray(v.st)?v.st.slice(0,6):[];v.st=[0,0,0,0,0,0];const sk=v.sk|0;st.forEach((q,i)=>{if(q)m34Plant(i,!NET.guest,1);});v.sk=sk;if(Array.isArray(R.mi))B.mn=B.mn.filter(m=>R.mi.includes(m.q)||(scene.remove(m.g),false));m34Kui();B.wl.on=v.wr===1?1:0;B.wl.k=B.wl.on;SKG.d=1;
  if(!NET.guest&&Array.isArray(R.ru)){const E=enemies.filter(e=>!e.dead);R.ru.forEach((q,i)=>{const e=E[i];if(!e||!q)return;m34Set(e,clamp(q[0]|0,0,8),q[1]|0);if(q[0]===3)e.g34=1;if(q[0]===1)e.t34=+q[2]||10;});}
  if(v.fin===1&&!nt)S.ev.push([5,()=>{if(SK.D===this&&G.state==='playing'&&!SK.end)this.shime();}]);if(v.fin===3)S.ev.push([3,()=>{if(SK.D===this&&G.state==='playing')endGame(false);}]);}};
// 杭のそばに立って、置く（めいめいの画面で数えて、部屋を作った側が決める）
function m34Stand(dt){const B=M34B,v=SK.v;if(!(v.sk>0)||P.downed||VEH.cur||SK.ph>3){B.pi=-1;return;}let k=-1;M34S.forEach((q,i)=>{if(!v.st[i]&&Math.hypot(q[0]-P.pos.x,q[1]-P.pos.z)<2.3)k=i;});if(k!==B.pi){B.pi=k;B.pt=0;}if(k<0)return;B.pt+=dt;if(B.pt>1.2){B.pt=-3;if(NET.guest)guestEv('sk','p',k);else m34Plant(k,true);}}
// 視線の先の地面（空爆の場所）
function m34Aim(){const d=new V3();camera.getWorldDirection(d);const o=camera.position;let t=4;for(;t<150;t+=2){if(o.y+d.y*t<groundY(o.x+d.x*t,o.z+d.z*t)+.2)break;}t=Math.min(t,110);return [o.x+d.x*t,o.z+d.z*t];}
// 橋といっしょに落ちた人と虫
function m34Fall(){const B=M34B;if(!B.dn||B.ft>12)return;for(const e of enemies)if(e.f34&&!e.dead&&e.pos.y<groundY(e.pos.x,e.pos.z)+1.2){e.f34=0;if(!NET.guest)hurtEnemy(e,1e9,new V3(rand(-1,1),.4,rand(-1,1)),8,true);}
  if(P.f34&&P.pos.y<22&&P.onGround){P.f34=0;hurtPlayer(Math.max(20,(P.maxhp||200)*.38),P.pos);}}
// 橋が落ちた：西の虫は、みんな岸のふちへ歩いて、並んで止まる
function m34Edge(){const B=M34B;if(NET.guest)return;B.ek=0;const L=enemies.filter(e=>!e.dead&&!e.gone26&&!e.def.fly&&e.pos.x<24&&e.pos.y>20).sort((a,b)=>Math.hypot(a.pos.x+18,a.pos.z+80)-Math.hypot(b.pos.x+18,b.pos.z+80));for(const e of L)m34Set(e,5,0);const n=Math.max(0,(MOB?18:26)-L.length);for(let i=0;i<n;i++){const s=i&1?1:-1,x=rand(-76,-54),z=-80+s*rand(70,96),e=spawnEnemy(i%7===3?'acid':'ant',x,z);e.spd*=1.35;m34Set(e,5,0);}}
