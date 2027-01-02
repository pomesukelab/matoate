// ================= 地下ステージ：作戦が進むごとに、前の作戦の終わりから奥へ（13 第一層、14 第二層、15 最深部）=================
// 形と明かりは、前もって計算した物（uchuu/fp/cv/c13〜c15.bin。作り方は uchuu-dev/asset/cave/README.md）。ここでは、読んで、近い区画だけを描く
var CW={d:{},ld:{},no:{},b:{},pr:{},q:0,wk:null,el:null,J:[],lt:[],D:null,S:null,E:null,old:false},CWK={12:'c13',13:'c14',14:'c15',31:'c15'},CWM=[];
// 読み終わっているか、使わないときは null。読めなかったときは、しばらくは前の洞くつ（part_nat.js の cvBuild）で遊ぶ
function cwGet(k){return CW.b[k]||(CW.b[k]=cwFetch(k).catch(e=>{delete CW.b[k];throw e;}));}
// 読んだ割合を知らせながら読む。15 秒のあいだ何も届かなければ、あきらめる（前の洞くつで始まる）
async function cwFetch(k){const c=typeof AbortController==='function'?new AbortController():null;let t=0;const w=()=>{clearTimeout(t);t=setTimeout(()=>c&&c.abort(),15e3);};w();
  try{const r=await fetch('fp/cv/'+k+'.bin',c?{signal:c.signal}:{});if(!r.ok)throw new Error(k);const G=q=>new Response(new Blob(q).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();if(!r.body||!r.body.getReader)return await G([await r.arrayBuffer()]);const n=+r.headers.get('content-length')||0,R=r.body.getReader(),L=[];let o=0;for(;;){const {done,value}=await R.read();if(done)break;w();L.push(value);o+=value.length;CW.pr[k]=n?Math.min(1,o/n):0;cwPct();}
    return await G(L);}finally{clearTimeout(t);}} // ファイルは gzip で縮めてある
// 岩肌・巣・溶岩の絵も、出撃の前に取りよせる（始まってから読むと、はじめの数秒が、のっぺりした壁になる）
function cwTex(k){for(const t of ['iw','rk','gv','gvn'].concat(k==='c13'?[]:['nk'],k==='c15'?['yg']:[]))nxTex(t);}
function cwLoad(i){const k=CWK[i];if(k)cwTex(k);if(!k||CW.d[k]||CW.no[k]>performance.now())return null;return CW.ld[k]||(CW.ld[k]=cwGet(k).then(b=>{CW.d[k]=cwRead(b);delete CW.b[k];}).catch(e=>{delete CW.b[k];CW.no[k]=performance.now()+8e3;console.warn('地下の形を読めませんでした',e);}).then(()=>{CW.ld[k]=null;}));}
// 作戦を選んだら、形を先に取りよせておく（ほどくのは、出撃のとき）。持つのは 1 つだけ
setTimeout(()=>{if(G.state==='title')cwPre(selMission);},4000);
function cwPre(i){if(!CW)return; /* ページを開いて最初に一覧を作るときは、まだ無い */ const k=CWK[i];CW.pw=k;if(CW.wait&&k!==CW.wk&&G.state==='title'&&NET.role!=='guest'){CW.q++;cwWait(false);SV.res=null;} /* 読んでいる間に、別の作戦を選んだ：出撃をやめる */ clearTimeout(CW.pt);if(k)cwTex(k);if(!k||CW.d[k]||CW.b[k]||NET.role==='guest')return;CW.pt=setTimeout(()=>{if(CW.pw!==k)return;for(const n in CW.b)if(n!==k&&!CW.ld[n])delete CW.b[n];cwGet(k).catch(()=>{});},500);}
// ---- 出撃：どちらの洞くつで遊ぶかを決めて、読み終わるまで待ってから始める。前の洞くつになるのは、前の版で作った途中のセーブ、前の版の相方がいるとき、読めなかったとき
function cwOld(k,net){if(!CWK[k])return false;if(net)return !NET.startCw;const R=SV.res;if(R&&R.m===k)return !R.cw;return NET.role==='host'&&!!NET.matePeer&&!NET.mateCw;}
function cwUse(k){return CWK[k]&&!CW.old&&CW.d[CWK[k]]?1:0;}
// 新しい地底でしか遊べない作戦（道具箱 part_sk.js の作戦）で形を読めなかったときは、前の洞くつでは始めずに、いまの画面のまま知らせる。もう一度押せば、すぐ読み直す
const cwOnly=k=>!!(CWK[k]&&MISSIONS[k].sk),CWNG=['地下の形を読めませんでした','電波のよい所で、もう一度押してください'];
function cwSay(a,b){if(!CW.el)cwWaitBox();const e=CW.el;e.hidden=false;e.className='ng';e.firstChild.textContent=a;e.lastChild.textContent=b;clearTimeout(CW.nt);CW.nt=setTimeout(()=>{if(!CW.wait)e.hidden=true;},6500);}
function cwNg(k){SV.res=null;CW.no[CWK[k]]=0;if(!VR.on)return cwSay(...CWNG);VR.loading=false;CW.ng=performance.now()+7e3;setTimeout(()=>{UI.dirty=true;},7050);uiOpen(CW.vw||'lobby');}
function cwNgDraw(x){x.fillStyle='rgba(3,14,26,.97)';x.fillRect(260,318,760,176);x.strokeStyle='#3ad6ff';x.lineWidth=3;x.strokeRect(261.5,319.5,757,173);uT(x,CWNG[0],640,394,44,'#dff6ff','center',900,720);uT(x,CWNG[1],640,456,32,'#dff6ff','center',700,720);} // VR の板の上に出す
function cwGate(i,net){const k=typeof i==='number'&&MISSIONS[i]?i:stageIdx,q=++CW.q;if(NET.role==='guest'&&!net)return false;CW.old=cwOld(k,net);const p=!CW.old&&cwLoad(k);
  if(p){CW.wk=CWK[k];cwWait(true);p.then(()=>{if(q!==CW.q)return;cwWait(false);if(net&&(!NET.on||NET.role!=='guest'))return;startGame(i,net);});return true;} // 待っている間に、別の作戦で出撃した、相方が作戦室へ戻ったときは、始めない
  cwWait(false);if(net&&NET.startCw&&CWK[k]&&!cwUse(k)){NET.on=false;coOut();$('title').hidden=false;cwSay(CWNG[0],'少し待ってから「途中から参加」を押してください');return true;} // 相方は新しい地下にいるので、前の洞くつでは加われない
  if(cwOnly(k)&&!cwUse(k)){cwNg(k);return true;}
  return false;}
function cwGateVr(i){const q=++CW.q;CW.old=cwOld(i);const p=!CW.old&&cwLoad(i);if(UI.view)CW.vw=UI.view;if(!p){if(!cwOnly(i)||cwUse(i))return false;cwNg(i);return true;}uiClose();VR.loading=true;p.then(()=>{if(q===CW.q&&VR.on)vrStart(i);});return true;}
function cwOldSay(){const t=`${NET.mateNick||'相方'} のページが前の版なので、いまの作戦には加われません。相方にページを読み直してもらってください。`;toastSafe(t);coopMsg(t);}
// 読む：pack.mjs と同じ順に、三角形と点をもどす。点の値は、となりの三角形から予想した値＋ずれ
function cwRead(b){const U=new Uint8Array(b),dv=new DataView(b),n0=dv.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(U.subarray(8,8+n0)));if(h.v!==3)throw new Error('地下の形の版が違います');let o=8+n0;const sec=n=>{const a=U.subarray(o,o+n);o+=n;return a;},i16=n=>{const a=new Int16Array(n);for(let i=0;i<n;i++)a[i]=U[o+i*2]|U[o+i*2+1]<<8;o+=n*2;return a;},{sc,c0,nc}=h;
  const LX=new Float32Array(256);for(let i=0;i<256;i++)LX[i]=Math.pow(2,i/255*12-7);const lit=(q,g,b_,A,k)=>{const s=LX[q],r=g/255*s,e=b_/255*s,f=Math.max(0,s-r-e),M=Math.max(1,Math.min(255,Math.ceil(Math.sqrt(Math.max(r,f,e)/12)*255))),w=255/(M*M/65025*12);A[k]=Math.min(255,r*w+.5);A[k+1]=Math.min(255,f*w+.5);A[k+2]=Math.min(255,e*w+.5);A[k+3]=M;};
  let E=null;const last=h.mats.map(m=>m.m).indexOf(2),raw=[];
  for(const m of h.mats){const n=m.nv,code=sec(m.nt),ext=sec(m.nx),XP=[0,1,2].map(()=>[sec(n),sec(n)]),XM=Array.from({length:15},()=>sec(n)),P=new Int16Array(n*3),Q=new Uint8Array(n*15),T=new Uint32Array(m.nt*3);let x=0,nx=0,ep=0,vp=0,t3=0;const eb=new Int32Array(48),vb=new Int32Array(16),vi=()=>{let v=0,s=0,c;do{c=ext[x++];v|=(c&127)<<s;s+=7;}while(c>127);return v;};
    const neu=(a,b,c)=>{const v=nx++,p=v*3,q=v*15;for(let k=0;k<3;k++){const r=XP[k][0][v]|XP[k][1][v]<<8,d=r>>1^-(r&1);P[p+k]=(a<0?0:b<0?P[a*3+k]:c<0?P[a*3+k]+P[b*3+k]>>1:P[a*3+k]+P[b*3+k]-P[c*3+k])+d;}
      if(a<0)for(let k=0;k<15;k++)Q[q+k]=XM[k][v];else if(b<0)for(let k=0,A=a*15;k<15;k++)Q[q+k]=Q[A+k]+XM[k][v];else for(let k=0,A=a*15,B=b*15;k<15;k++)Q[q+k]=(Q[A+k]+Q[B+k]>>1)+XM[k][v];return v;};
    const pe=(a,b,c)=>{eb[ep]=a;eb[ep+1]=b;eb[ep+2]=c;ep=ep===45?0:ep+3;},pv=a=>{vb[vp]=a;vp=vp+1&15;};
    for(let t=0;t<m.nt;t++){const c=code[t];if(c===0xf0){const w=[-1,-1,-1];for(let k=0;k<3;k++){const e=vi();w[k]=e?nx-e:neu(k?w[k-1]:nx-1,k>1?w[k-2]:-1,-1);pv(w[k]);}T[t3++]=w[0];T[t3++]=w[1];T[t3++]=w[2];pe(w[1],w[0],w[2]);pe(w[2],w[1],w[0]);pe(w[0],w[2],w[1]);continue;}
      let e=ep-3-(c>>4)*3;if(e<0)e+=48;const a=eb[e],b=eb[e+1],q=eb[e+2],l=c&15;let z;if(l===0){z=neu(a,b,q);pv(z);}else if(l<15)z=vb[vp-l&15];else{z=nx-1-vi();pv(z);}T[t3++]=a;T[t3++]=b;T[t3++]=z;pe(z,b,a);pe(a,z,b);}
    if(nx!==n||x!==m.nx)throw new Error('地下の形がこわれています');raw.push([m,P,Q,T]);}
  const G=h.egg,ne=G.n,eP=[0,1,2].map(()=>i16(ne)),eQ=Array.from({length:18},()=>sec(ne)),eV=i16(G.v*G.nv*3),I1=sec(G.i1),I2=sec(G.i2),I0=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];
  for(const [m,P,Q,T] of raw){const eg=m.m===2?ne:0,n=m.nv,N=n+eg*G.nv,p=new Int16Array(N*4),nr=new Int8Array(N*4),co=new Uint8Array(N*4),kk=new Uint8Array(N*4),li=new Uint8Array(N*4),di=new Int8Array(N*4);
    for(let i=0,a=0,q=0,w=0;i<n;i++,a+=4,q+=15,w+=3){p[a]=P[w];p[a+1]=P[w+1];p[a+2]=P[w+2];let x=(Q[q]-128)/127,z=(Q[q+1]-128)/127,y=1-Math.abs(x)-Math.abs(z);if(y<0){const u=x;x=(1-Math.abs(z))*(x<0?-1:1);z=(1-Math.abs(u))*(z<0?-1:1);}const l=127/Math.sqrt(x*x+y*y+z*z);nr[a]=x*l;nr[a+1]=y*l;nr[a+2]=z*l;co[a]=Q[q+2];co[a+1]=Q[q+3];co[a+2]=Q[q+4];co[a+3]=255;kk[a]=Q[q+5];kk[a+1]=Q[q+6];kk[a+2]=Q[q+7];kk[a+3]=Q[q+8];lit(Q[q+9],Q[q+10],Q[q+11],li,a);di[a]=(Q[q+12]-20)*6.35;di[a+1]=(Q[q+13]-20)*6.35;di[a+2]=(Q[q+14]-20)*6.35;}
    // 三角形：近くの分を区画の順に、そのあとに遠くの分。光る物には、そのあとに卵を、細かい順に 3 通り（卵は道にそって並んでいて、5m ごとの数が G.c）
    const L0=m.l0,L1=m.l1,A0=L0[nc],B=m.m<3?A0+L1[nc]:0,ix=new Uint32Array(A0+L1[nc]+B+eg*(G.i1+G.i2+60)),l0=[0],l1=[A0];let u=0,v=A0,r=0;m.dk=[];
    for(let c=0;c<nc;c++){const a=L0[c+1]-L0[c],b=L1[c+1]-L1[c];ix.set(T.subarray(r,r+a),u);m.dk.push([u,u+m.d[c][0],u+m.d[c][0]+m.d[c][1]]);r+=a;u+=a;ix.set(T.subarray(r,r+b),v);r+=b;v+=b;l0.push(u);l1.push(v);}
    if(B)for(const [l,k] of [[l0,'q0'],[l1,'q1']]){const q=m[k]=[];for(let c=nc-1;c>=0;c--){q[c]=v;ix.copyWithin(v,l[c],l[c+1]);v+=l[c+1]-l[c];}}
    if(eg){const E=m.eg={s:[],n:[],k:G.c};for(const I of [I2,I1,I0]){E.s.push(v);E.n.push(I.length);for(let e=0;e<ne;e++){const w=n+e*G.nv;for(let i=0;i<I.length;i++)ix[v++]=w+I[i];}}}
    if(eg)cwEggs(ne,n,G,eP,eQ,eV,sc,[p,nr,co,kk,li,di],lit,I2);
    m.p=p;m.n=nr;m.c=co;m.k=kk;m.l=li;m.d=di;m.i=ix;m.nv=N;m.ni=ix.length;m.l0=l0;m.l1=l1;}
  // 床の高さ、歩ける所、置いた物の高さ、光る虫、岩までの距離
  const two=n=>{const a=sec(n),b=sec(n),r=new Int16Array(n);for(let i=0;i<n;i++){const v=a[i]|b[i]<<8;r[i]=v>>1^-(v&1);}return r;},un=(r,w,h)=>{for(let i=1;i<w;i++)r[i]+=r[i-1];for(let j=1;j<h;j++){let o=j*w;r[o]+=r[o-w];for(let i=1;i<w;i++){o++;r[o]+=r[o-1]+r[o-w]-r[o-w-1];}}return r;},s8=n=>new Int8Array(sec(n));
  h.H=un(two(h.hg[0]*h.hg[1]),h.hg[0],h.hg[1]);const [w,g]=h.wg;h.W=un(s8(w*g),w,g);h.E=un(s8(w*g),w,g);for(let i=0;i<w*g;i++)h.E[i]+=h.W[i];
  {const [T,,,,,,n]=h.dm;h.dI=Uint16Array.from(i16(n));h.dH=[];for(let i=0;i<n;i++)h.dH.push(un(new Uint8Array(sec(T*T)),T,T));}
  {const n=h.wm;h.vP=[0,1,2].map(()=>i16(n));h.vR=sec(n+(n&1)).slice();}
  {const [x,y,z,n]=h.bg,q=sec(x*y*z),t=sec(729*n),B=h.B=new Int16Array(x*y*z),D=h.T=new Int8Array(729*n);let k=0;for(let i=0;i<q.length;i++)B[i]=q[i]?-q[i]:k++;if(k!==n)throw new Error('距離の箱の数が合いません');const de=v=>{const a=Math.abs(v),d=a<=10?a*.1:a<=20?1+(a-10)*.2:3+(a-20)*.4;return Math.round((v<0?-d:d)*20);},w=new Int8Array(1000);
    for(let b=0;b<n;b++)for(let c=0,i=0;c<9;c++)for(let e=0;e<9;e++)for(let a=0;a<9;a++,i++){const s=a+1+10*(e+1+10*(c+1)),v=w[s-1]+w[s-10]+w[s-100]-w[s-11]-w[s-101]-w[s-110]+w[s-111]+(t[i*n+b]<<24>>24);w[s]=v;D[b*729+i]=de(v);}}
  if(o!==U.length)throw new Error('地下の形の長さが合いません '+o+' / '+U.length);return h;}
// 卵：6 つの形を、置いた場所・向き・大きさに合わせて並べる。光は、上を向いた面と下を向いた面の 2 つから
function cwEggs(ne,v0,G,P,Q,V,sc,[p,nr,co,kk,li,di],lit,I2){const nv=G.nv,N=[];for(let k=0;k<G.v;k++){const n=new Float32Array(nv*3),b=k*nv*3;for(let t=0;t<I2.length;t+=3){const [a,c,d]=[I2[t]*3,I2[t+1]*3,I2[t+2]*3],e=i=>V[b+c+i]-V[b+a+i],f=i=>V[b+d+i]-V[b+a+i],x=e(1)*f(2)-e(2)*f(1),y=e(2)*f(0)-e(0)*f(2),z=e(0)*f(1)-e(1)*f(0);for(const i of [a,c,d]){n[i]+=x;n[i+1]+=y;n[i+2]+=z;}}for(let i=0;i<n.length;i+=3){const l=1/(Math.hypot(n[i],n[i+1],n[i+2])||1);n[i]*=l;n[i+1]*=l;n[i+2]*=l;}N.push(n);}
  const A=new Uint8Array(4),B=new Uint8Array(4),rm=(M,i)=>M[i]*M[3]*M[3];
  for(let e=0;e<ne;e++){const q=k=>Q[k][e];let x=(q(0)-128)/127,y=(q(1)-128)/127,z=(q(2)-128)/127,w=Math.sqrt(Math.max(0,1-x*x-y*y-z*z));const R=q(3)/60,k=q(7),b=k*nv*3,n=N[k],m=[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],s=R/8000/sc;lit(q(8),q(9),q(10),A,0);lit(q(11),q(12),q(13),B,0);const ph=(e*97)&255;
    for(let i=0,j=0,a=(v0+e*nv)*4;i<nv;i++,j+=3,a+=4){const X=V[b+j],Y=V[b+j+1],Z=V[b+j+2],u=n[j],v=n[j+1],t=n[j+2],ny=m[3]*u+m[4]*v+m[5]*t;p[a]=P[0][e]+(m[0]*X+m[1]*Y+m[2]*Z)*s;p[a+1]=P[1][e]+(m[3]*X+m[4]*Y+m[5]*Z)*s;p[a+2]=P[2][e]+(m[6]*X+m[7]*Y+m[8]*Z)*s;nr[a]=(m[0]*u+m[1]*v+m[2]*t)*127;nr[a+1]=ny*127;nr[a+2]=(m[6]*u+m[7]*v+m[8]*t)*127;
      const l=Math.max(0,Math.min(1,(Y/8000/1.36-.1)/.9)),c=1-.45*l*l*(3-2*l),f=.5+.5*ny;for(let i=0;i<3;i++){co[a+i]=q(4+i)*c;di[a+i]=(q(14+i)-20)*6.35;}co[a+3]=255;kk[a]=.95/8*255+.5;kk[a+1]=.5/3.5*255+.5;kk[a+2]=0;kk[a+3]=ph;
      const g=f*f,r=1/255*255,L0=(rm(B,0)*(1-g)+rm(A,0)*g),L1=(rm(B,1)*(1-g)+rm(A,1)*g),L2=(rm(B,2)*(1-g)+rm(A,2)*g),mx=Math.max(L0,L1,L2,1e-3),M=Math.min(255,Math.ceil(Math.sqrt(mx/255)));li[a]=Math.min(255,L0/(M*M)+.5)*r;li[a+1]=Math.min(255,L1/(M*M)+.5)*r;li[a+2]=Math.min(255,L2/(M*M)+.5)*r;li[a+3]=M;}}}
// ---- 材質。岩と床は、割れた岩肌の絵（iwa。赤緑が面の傾き、青が明るさ）を、近く（5m ごと）と遠く（27m ごと）の 2 つの大きさで貼る。巣の壁は、筋と穴の絵（nik）
// K：岩は [巣, ぬれ, 石灰, 13 と 14 は苔・15 は熱]、床は [巣, ぬれ, 石の多さ, 石灰（.5 まで）か熱（.5 から）]、光る物は [光る強さ, ふちの光（負は卵）, 水晶の印]。作戦ごとに使わない物は、計算式から外す
const CWX={value:1}; // 目の慣れ：暗い所にいるほど、焼いた光を強く見せる
NXF.iw=['../cv/iwa','rgb(128,128,143)'];NXF.nk=['../cv/nik','rgb(128,128,143)'];NXF.yg=['../cv/yogan','rgb(250,128,128)'];
const RKC=`vec3 rkC(float y,vec3 W,vec3 q0,float q,float q3,float s,float S,float L){y+=q*3.4;vec3 c=mix(vec3(.118,.110,.100),q0*q0*.55,.55)*((.50+1.12*q3)*(.42+1.30*q)*(.86+.14*smoothstep(-.7,.7,sin(y*2.)+.6*sin(y*5.3))));
 if(L>.004){float r=.5+.5*sin(W.x*1.9+3.*q3+2.*sin(W.z*.8))*sin(W.z*1.7+4.*q);c=mix(c,mix(vec3(.30,.235,.155),vec3(.40,.375,.32),smoothstep(.25,.75,q3+.25*r))*((.24+.95*q)*(.80+.30*r)),L*.86);}return c*mix(s*(.42+.58*s)*(.40+.60*S),1.,.10);}
vec3 rkB(vec3 n){n=abs(n);n*=n;n*=n;n=max(n/(n.x+n.y+n.z)-.05,0.);return n/(n.x+n.y+n.z);}
void rkQ(vec3 p,vec3 b,out vec3 q0,out float q3){q0=vec3(0.);q3=0.;if(b.x>0.){q0+=texture2D(nRk,p.zy*.050+.37).rgb*b.x;q3+=texture2D(nRk,p.yz*.098+.11).g*b.x;}if(b.y>0.){q0+=texture2D(nRk,p.xz*.050+.2).rgb*b.y;q3+=texture2D(nRk,p.zx*.098+.6).g*b.y;}if(b.z>0.){q0+=texture2D(nRk,p.xy*.050+.71).rgb*b.z;q3+=texture2D(nRk,p.yx*.098+.83).g*b.z;}}
`; // rkB 三方の重み、rkQ 大きなむら（斜めの面でも、もようが筋にのびない）
THREE.ShaderChunk.common+='\n#ifdef VRLIT\n#define CWVL 9.1\n#else\n#define CWVL 12.\n#endif\n'; // 焼いた光の強さ：VR は画面の仕上げの式（ACES）を通らず明るく出るので、少し下げる
// 銃、人、敵の金属に映る明かり：地底には空の映りの絵が無く、金属がまっ黒になるので、半球の光の色と、天井の明かりのような帯で代わりにする（REALU.ibl.w＝強さ。新しい地下だけ。岩は VRCAVE、置いた物は CWNR で外す）
THREE.ShaderChunk.lights_fragment_maps+='\n#if !defined( USE_ENVMAP ) && defined( RE_IndirectSpecular ) && NUM_HEMI_LIGHTS > 0 && !defined( VRLIT ) && !defined( VRCAVE ) && !defined( CWNR )\nif( realIBL.w > 0. ) { float cwu = dot( reflect( - geometry.viewDir, geometry.normal ), hemisphereLights[ 0 ].direction ); radiance += realIBL.w * mix( hemisphereLights[ 0 ].groundColor, hemisphereLights[ 0 ].skyColor, smoothstep( -.5, .6, cwu ) ) * ( 1. + 2.5 * smoothstep( .45, .8, cwu ) ); }\n#endif\n';
// 動く物のための光（減り方 1.7 の印）は、焼いた光と重なるので、岩と床では計算ごと飛ばす（f=1）。地下では太陽が消えているので、それも飛ばす
const cwLF=f=>{let c=THREE.ShaderChunk.lights_fragment_begin;const r=(a,b)=>{if(c.split(a).length!==2)throw 'cwLF '+a;c=c.replace(a,b);};if(f)r('if( pointLight.color != vec3( 0.0 ) ) {','if(pointLight.decay>1.9&&pointLight.color!=vec3(0.)){');
  const i=c.indexOf('directionalLight = directionalLights[ i ];'),j=c.indexOf('#pragma unroll_loop_end',i),e=c.lastIndexOf('}',j);if(i<0||j<0)throw 'cwLF';c=c.slice(0,i)+'if(directionalLights[ i ].color!=vec3(0.)){\n'+c.slice(i,e)+'}\n\t'+c.slice(e);return c;};
function cwMat(k){const st=CWK[stageIdx],id=k<2?k+st:k;if(CWM[id])return CWM[id];if(k===4)return cwIron();
  if(k===6)return cwWater();if(k===2)return cwGlow();if(k===3)return cwWeb();if(k===5)return cwLava();
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,metalness:0,envMapIntensity:.35,vertexColors:true}),NE=st!=='c13',HE=st==='c15',MO=st!=='c15';m.color.setScalar(2);m.userData.vrPlain=false;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{nRk:nxTex('rk'),iW:nxTex('iw'),nTm:NXG.t,cwX:CWX});if(NE)sh.uniforms.iN=nxTex('nk');if(k){sh.uniforms.nGa=nxTex('gv');sh.uniforms.nGn=nxTex('gvn');}
    sh.vertexShader='attribute vec4 aL,aK;attribute vec3 aD;varying vec3 vL,vD,vRW,vRN,vP,vQ;varying vec4 vK;varying vec2 vN;uniform vec4 nTm;uniform float cwX;\n'+sh.vertexShader.replace('#include <project_vertex>',(k||!NE?'':`{vec3 W=(modelMatrix*vec4(transformed,1.)).xyz;transformed+=objectNormal*(smoothstep(.45,1.3,aK.x*3.5-1.5)*(1.-smoothstep(.25,.65,objectNormal.y))*.085*sin(nTm.x*1.7+W.x*.31+W.y*.23+W.z*.37)/modelMatrix[0][0]);}\n`)+'#include <project_vertex>\nvRW=(modelMatrix*vec4(transformed,1.)).xyz;vP=vRW+1.1*sin(vRW.yzx*.21+vec3(0.,2.1,4.2))+.35*sin(vRW.zxy*.57+vec3(1.3,0.,2.6));vQ=vRW+2.*sin(vRW.yzx*.083+1.3);vRN=objectNormal;vL=aL.rgb*(aL.a*aL.a*CWVL*cwX);vD=aD;'+(HE?'vL*=1.+.10*smoothstep(2.,5.,aL.r/(aL.b+.02))*(sin(nTm.x*1.9+vRW.x*.23+vRW.z*.17)+.6*sin(nTm.x*3.7+vRW.z*.31));':'')+(k?'vK=vec4(min(aK.z*2.,1.),aK.y*2.,min(aK.w*2.,1.)*step(aK.w,.502),max(0.,aK.w*2.-1.));vN=vec2(aK.x*3.5-1.5,aK.z);':'vK=vec4(aK.x*3.5-1.5,aK.y*2.,aK.zw);vN=vec2(vRW.y*.46+sin(vRW.x*.13+vRW.z*.11)*.9,0.);'));
    const H='#define VRCAVE\nuniform sampler2D nRk,iW'+(NE?',iN':'')+(k?',nGa,nGn':'')+';uniform vec4 nTm;varying vec3 vL,vD,vRW,vRN,vP,vQ;varying vec4 vK;varying vec2 vN;vec3 nRN;float cvR,cvE,cvH;\n'+RKC,
      LF=cwLF(1);
    // 三方から貼る絵は、向きの合わない面（重み .05 まで）を読まない。重みが 0 になる所で切りかわるので、つなぎ目は出ない
    const pl=(b,u,v,w,x,y)=>`if(b.${b}>0.){vec3 X=texture2D(iW,p.${u}*.19+${v}).rgb,A=texture2D(iW,P.${u}*.037+${w}).rgb;n1+=${x}*b.${b};n2+=${y}*b.${b};s+=X.b*b.${b};S+=A.b*b.${b};}`,
     pn=(b,u,v,x)=>`if(b.${b}>0.){vec3 X=texture2D(iN,p.${u}*.115+${v}).rgb;t+=X.b*b.${b};m+=${x}*b.${b};}`,
     rock=`
 nRN=normalize(vRN);cvE=cvH=0.;{vec3 b=rkB(nRN),p=vP,P=vQ,n1=vec3(0.),n2=vec3(0.);float s=0.,S=0.;
  ${pl('x','zy','.37','.13','vec3(0.,X.g-.5,X.r-.5)','vec3(0.,A.g-.5,A.r-.5)')}${pl('y','xz','0.','.5','vec3(X.r-.5,0.,X.g-.5)','vec3(A.r-.5,0.,A.g-.5)')}${pl('z','xy','.71','.83','vec3(X.rg-.5,0.)','vec3(A.rg-.5,0.)')}
  vec3 q0;float q3;rkQ(p,b,q0,q3);float q=q0.g,L=vK.z,fa=smoothstep(12.,75.,distance(cameraPosition,vRW));s*=1.8;S*=1.8;s=mix(s,1.,fa*.62);q=mix(q,.42,fa*.5);q3=mix(q3,.45,fa*.5);n1*=1.-fa*.75;
  vec3 c=vec3(0.),n=n1*mix(2.5,1.4,L)+n2*1.55;cvR=mix(.90,.40,L*.7);${NE?`float rs=smoothstep(.40,.64,vK.x+(q-.42)*1.1+(s-1.)*.22);if(rs<.996)`:''}{c=rkC(vN.x,vRW,q0,q,q3,s,S,L);
  float w=smoothstep(.34,.80,vK.y+(q-.42)*.9+(1.-s)*.22);c*=mix(1.,.58,w);cvR=mix(cvR,.25,w*clamp(s*.85,0.,1.));${MO?`
  {float g=vK.w*smoothstep(.18,.62,nRN.y*.42+.30+(q3-.45)*1.5+(1.-S)*.30);c=mix(c,vec3(.050,.074,.020)*(.35+1.5*q3)*(.35+.65*s),g);cvR=mix(cvR,.96,g);}`:''}${HE?`
  cvH=vK.w*1.2*smoothstep(.48,.20,s)*smoothstep(1.2,.75,S);c*=1.-.35*vK.w;`:''}}${NE?`
  if(rs>.004){float t=0.;vec3 m=vec3(0.);${pn('x','zy','.2','vec3(0.,X.g-.5,X.r-.5)')}${pn('y','xz','0.','vec3(X.r-.5,0.,X.g-.5)')}${pn('z','xy','.6','vec3(X.rg-.5,0.)')}t*=1.8;
   vec3 k=mix(vec3(.018,.008,.007),vec3(.205,.092,.050),smoothstep(.10,1.45,t))*((.62+.80*q3)*(.55+.45*s)*(.55+.45*S));c=mix(c,k,rs);n=mix(n,m*2.6+n1*1.1+n2*1.3,rs);cvE=smoothstep(.62,.10,t)*rs;cvR=mix(cvR,mix(.62,.36,clamp(t*.8,0.,1.)),rs);}`:''}
  nRN=normalize(nRN+n);diffuseColor.rgb*=c;}`,
    floor=`
 nRN=normalize(vRN);cvH=0.;{vec3 W=vRW,p=vP,P=vQ;vec2 u=W.xz;
  vec3 a=texture2D(nGa,u*.31).rgb,an=texture2D(nGn,u*.31).rgb,r=texture2D(iW,p.xz*.19).rgb,R=texture2D(iW,P.xz*.037+.5).rgb,q0;float q3;rkQ(p,rkB(nRN),q0,q3);
  float q=q0.g,g=r.b*1.8,G=R.b*1.8,L=vK.z,ed=clamp(vN.y*2.-1.,0.,1.);ed=smoothstep(.08,.92,ed+(q3-.45)*2.8*ed*(1.-ed));a*=a;
  float k=smoothstep(.34,.66,vK.x+(q-.42)*1.0+(an.b-.5)*.45),s=smoothstep(.38,.62,q3+(g-1.)*.16+(q-.42)*.5);
  vec3 c=mix(mix(vec3(.118,.092,.065),q0*q0*.52,.30)*(.25+.75*g)*(.42+.58*G),mix(a*vec3(1.,.95,.88),vec3(.205,.193,.176)*g*g,s),k)*(.44+1.22*q);vec2 n=mix((r.xy-.5)*1.5+(R.xy-.5)*1.2,mix((an.xy-.5)*2.,(r.xy-.5)*2.4,s),k);
  float w=vK.y+(q-.42)*.95-(an.b-.5)*.22*k+(1.-G)*.30,m=smoothstep(.40,.64,w);cvE=smoothstep(.62,.80,w)*(1.-ed);c*=mix(1.,.46,m);cvR=mix(mix(.94,.30,m),.045,cvE);
  c=mix(c,vec3(.34,.30,.235)*(.25+1.0*q)*(.35+.65*g),L*.8*(1.-m*.5));cvR=mix(cvR,.36,L*.7*(1.-cvE));
  if(ed>0.){float rw=smoothstep(.34,.80,vK.y+(q-.42)*.9+(1.-g)*.22);c=mix(c,rkC(W.y*.46+sin(W.x*.13+W.z*.11)*.9,W,q0,q,q3,g,G,L)*mix(1.,.58,rw),ed);n=mix(n,(r.xy-.5)*mix(2.5,1.4,L)+(R.xy-.5)*1.55,ed);cvR=mix(cvR,mix(mix(.90,.40,L*.7),.25,rw*clamp(g*.85,0.,1.)),ed);}${NE?`
  float s1=smoothstep(mix(.15,.40,ed),mix(1.1,.64,ed),vN.x+(q-.42)*mix(.8,1.1,ed)+(g-1.)*.22);if(s1>.004){vec3 D=texture2D(iN,p.xz*.115).rgb;float t=D.b*1.8;c=mix(c,mix(mix(vec3(.022,.010,.008),vec3(.150,.070,.040),smoothstep(.10,1.45,t))*(.45+1.2*q)*(.6+.4*g),mix(vec3(.018,.008,.007),vec3(.205,.092,.050),smoothstep(.10,1.45,t))*(.62+.80*q3)*(.55+.45*g)*(.55+.45*G),ed),s1*mix(.9,1.,ed));n=mix(n,(D.xy-.5)*mix(1.7,2.6,ed)+(r.xy-.5)*mix(.8,1.1,ed)+(R.xy-.5)*1.3*ed,s1);cvR=mix(cvR,.44,s1*.7);}`:''}
  n*=1.-cvE;n+=cvE*vec2(sin(u.x*3.1+nTm.x*1.1+u.y),cos(u.y*2.7-nTm.x*.9+u.x))*.006;nRN=normalize(mix(nRN,vec3(0.,1.,0.),cvE*.9)+vec3(n.x,0.,n.y));${HE?`cvH=vK.w*1.2*smoothstep(.48,.20,g)*smoothstep(1.2,.75,G);c*=1.-.35*vK.w;`:''}diffuseColor.rgb*=c;}`;
    sh.fragmentShader=H+sh.fragmentShader.replace('#include <map_fragment>',k?floor:rock).replace('#include <emissivemap_fragment>',CVB((k?'totalEmissiveRadiance+=vL*(cvE*(.006+.085*pow(1.-max(dot(nRN,V),0.),4.)));':NE?'totalEmissiveRadiance+=vec3(1.,.27,.05)*(cvE*cvE*(.115+.075*sin(nTm.x*1.7+vRW.x*.31+vRW.y*.23+vRW.z*.37)));':'')+(HE?'totalEmissiveRadiance+=vec3(1.,.19,.028)*(min(cvH,1.5)*(1.15+.35*sin(nTm.x*1.1+vRW.x*.21+vRW.z*.17)))+vec3(.5,.06,.01)*vK.w*.05;{float hz=smoothstep(72.,60.,length(vRW.xz-vec2(10.,205.)))*smoothstep(-48.,-108.,vRW.y);if(hz>0.)totalEmissiveRadiance+=vec3(1.,.25,.045)*(hz*.85*(1.-exp(-.016*distance(cameraPosition,vRW))));}':'')))
      .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(nRN,0.)).xyz);').replace('#include <roughnessmap_fragment>','float roughnessFactor=cvR;').replace('#include <lights_fragment_begin>',LF);};
  m.customProgramCacheKey=()=>'cw'+id;return CWM[id]=m;}
// くもの巣（材質 3）。K の 4 つ目が 0 なら細い糸：いつもこちらを向く帯で、遠くても 1 点の太さで描き、細い分だけ薄くする（K は [太さ/.25, 左右, 種]）
// それより大きければ幕：まん中からの長さと角度で、横糸と縦糸を描く（K は [長さ/16, 角度, 種, 濃さ]）
const CWF={f:{value:new V3()},r:{value:new THREE.Vector3(16,150,.006)}}; // もやの色と、[始まり, 終わり, 濃さ]
const CWSW='uniform vec4 nTm;vec3 cwSw(vec3 W,float a){float t=nTm.x,p=W.x*.11+W.z*.13;return a*.4*vec3(sin(t*1.05+p)*.8+.2*sin(t*2.3+p*3.),0.,cos(t*.9+p*1.3)*.6);}\n';
const CWPX={value:800}; // 1m 先の 1m が、画面で何点か
function cwWeb(){seaTex();return CWM[3]=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,vertexColors:true,side:THREE.DoubleSide,extensions:{derivatives:true},uniforms:{w:SEAU.w,s:CWPX,f:CWF.f,r:CWF.r,cwX:CWX,nTm:NXG.t},
  vertexShader:`${CWSW}uniform float s,cwX;attribute vec4 aL,aK;attribute vec3 aD;varying vec4 vK;varying vec3 vL;varying vec2 vZ;void main(){vK=aK;vL=aL.rgb*(aL.a*aL.a*12.*cwX)*color.rgb*2.;vec4 m=modelViewMatrix*vec4(position,1.);if(aD.x>.01)m.xyz+=(viewMatrix*vec4(cwSw((modelMatrix*vec4(position,1.)).xyz,aD.x),0.)).xyz;vZ=vec2(-m.z,0.);
 if(aK.w<.01){float d=max(.15,-m.z),p=aK.x*.25*s/d,h=p+.55;vec3 q=cross((viewMatrix*vec4(normal,0.)).xyz,m.xyz);m.xyz+=normalize(q+vec3(1e-5,0.,0.))*((aK.y*2.-1.)*h*d/s);vZ.y=h;vK.x=min(1.,p*1.5);}gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform sampler2D w;uniform vec3 f,r;varying vec4 vK;varying vec3 vL;varying vec2 vZ;float ln(float s,float h){float d=max(fwidth(s),1e-4),l=abs(fract(s-.5)-.5);return mix(clamp((h+.5*d-l)/d,0.,1.)*min(1.,2.*h/d+.25),min(1.,2.*h),smoothstep(.35,1.,d));}
 void main(){float a,b=.62;if(vK.w<.01){float v=vK.y*2.-1.;a=clamp((1.-abs(v))*vZ.y,0.,1.)*vK.x;b=.44-.16*v*v;}
  else{float R=vK.x*16.,n=texture2D(w,vec2(R*.09+vK.z*7.,vK.y*2.+vK.z)).b,q=texture2D(w,vec2(vK.y*5.+vK.z*3.,R*.05)).b;a=max(ln(R*2.9+n*1.7+sin(vK.y*62.83)*.35,.055)*.75,ln(vK.y*40.+(q-.5)*.5,.12/max(R,.4)));
   a=(a*.92+.10+.42*smoothstep(.50,.85,q*.6+n*.45))*vK.w*smoothstep(.14,.40,n*.6+q*.4+vK.w*.12);}
  float g=1.-(1.-smoothstep(r.x,r.y,vZ.x))*exp(-r.z*max(vZ.x-4.,0.));gl_FragColor=vec4(mix(vL*b,f,g),min(a,1.)*(1.-g*.6)*smoothstep(.4,1.8,vZ.x));}`});}
// 溶岩（材質 5）：黒い皮の割れ目から、中の火が見える。K は [流れの x, 流れの z, 熱さ]。立った面（壁を落ちる所）は、下へ流す。二つの絵を入れかえながらずらして、のびないようにする
function cwLava(){return CWM[5]=new THREE.ShaderMaterial({fog:false,side:THREE.DoubleSide,uniforms:{yG:nxTex('yg'),t:NXG.t,f:CWF.f,r:CWF.r},vertexShader:'attribute vec4 aK;varying vec3 vW,vN;varying vec4 vK;void main(){vK=aK;vN=normal;vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
  fragmentShader:`uniform sampler2D yG;uniform vec4 t;uniform vec3 f,r;varying vec3 vW,vN;varying vec4 vK;
 float lv(vec3 a,float T){float x=a.r/(.05+.42*smoothstep(-.7,1.1,T));return (exp(-x*x*.9)*(.62+.38*smoothstep(-.4,.9,T))+.10*exp(-a.r*2.2)*smoothstep(-.6,.6,T))*(1.+(a.g-.5)*.7);}
 void main(){float up=step(.5,abs(vN.y)),S=mix(.105,.030,clamp(vK.w,0.,1.));vec2 u=mix(vec2((vW.x-vW.z)*.9,vW.y*.13),vW.xz,up),F=mix(vec2(0.,19.),(vK.xy*2.-1.)*mix(15.,36.,vK.w),up);u+=.5*sin(u.yx*.31+t.x*.06);
  float l=texture2D(yG,u*S*.21+.3).b,p=fract(t.x*.04+l*2.),q=fract(p+.5),w=abs(p*2.-1.);vec3 a=texture2D(yG,(u-F*(p-.5))*S).rgb,b=texture2D(yG,(u-F*(q-.5))*S+.37).rgb;
  float T=(vK.z-.62)*1.6+(l-.5)*2.6+(1.-up)*.62+.05*sin(t.x*.7+l*40.),h=mix(lv(b,T+(b.b-.5)*.8),lv(a,T+(a.b-.5)*.8),1.-w),g=mix(b.g,a.g,1.-w);
  vec3 C=vec3(smoothstep(.02,.42,h)*(1.1+2.*h),smoothstep(.24,1.05,h)*(.52+.62*h),smoothstep(.75,1.4,h)*.45)*1.5+vec3(.030,.025,.023)*max(.1,1.+(g-.5)*3.2)*(1.+vec3(4.,1.1,.35)*(h+.10));
  float d=length(cameraPosition-vW),o=1.-(1.-smoothstep(r.x,r.y,d))*exp(-r.z*max(d-4.,0.));gl_FragColor=vec4(mix(C,f,o*.72),1.);}`});}
// 鉄・布・塗装・木・葉（材質 4）：色は点ごと。K は [つやの無さ（0 ならふつう）, さびとよごれ, 金属, 0]
function cwIron(){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6,metalness:0,vertexColors:true,side:THREE.DoubleSide,envMapIntensity:.4});m.color.setScalar(2);m.userData.vrPlain=false;m.onBeforeCompile=sh=>{sh.uniforms.nRk=nxTex('rk');sh.uniforms.cwX=CWX;sh.uniforms.nTm=NXG.t;
    sh.vertexShader=CWSW+'uniform float cwX;attribute vec4 aL,aK;varying vec3 vL,vRW,vWN;varying vec3 vK;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvL=aL.rgb*(aL.a*aL.a*CWVL*cwX);vWN=objectNormal;vRW=(modelMatrix*vec4(transformed,1.)).xyz;vK=vec3(aK.x*3.5-1.5,aK.y*2.,aK.z);if(aK.w>.002){mvPosition.xyz+=(viewMatrix*vec4(cwSw(vRW,aK.w),0.)).xyz;gl_Position=projectionMatrix*mvPosition;}');
    sh.fragmentShader='#define CWNR\nuniform sampler2D nRk;varying vec3 vL,vRW,vWN,vK;float cvR,cvM;\n'+sh.fragmentShader.replace('#include <map_fragment>',`{vec3 p=vRW,n=abs(vWN);float u=smoothstep(.55,.80,n.y/(n.x+n.y+n.z+1e-4)*1.25),a=mix(texture2D(nRk,(n.x>n.z?p.zy:p.xy)*.31).g,texture2D(nRk,p.xz*.31).g,u),b=texture2D(nRk,vec2(p.z-p.y*.62,p.x+p.y*.79)*.083+.3).g,d=smoothstep(.72,.30,a*.62+b*.55)*clamp(vK.y,0.,1.);cvR=vK.x>.05?vK.x:.55;cvM=vK.z*(1.-d);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.052,.026)*(.5+1.1*a)*(.55+.45*min(1.,diffuseColor.g*6.+.3)),d*.72)*(.72+.52*a);cvR=clamp(cvR+(a-.45)*.35+d*.25,.18,1.);}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vL;').replace('#include <roughnessmap_fragment>','float roughnessFactor=cvR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=cvM;').replace('#include <lights_fragment_begin>',cwLF(0));};m.customProgramCacheKey=()=>'cw4b';return CWM[4]=m;}
// 光る物（水晶、きのこ、卵、灯りの面）：地底の cvMat(2) と同じ式に、点ごとの値の読み方と、水晶の中の光を足す
function cwGlow(){const b=cvMat(2),m=b.clone();m.userData.vrPlain=false;m.color.multiplyScalar(2);m.onBeforeCompile=sh=>{b.onBeforeCompile(sh);
    sh.vertexShader=sh.vertexShader.replace('attribute vec2 aK;','attribute vec4 aK;').replace('varying vec2 vK;','varying vec4 vK;').replace('vK=aK;','vK=vec4(aK.x*8.,aK.y*3.5-1.5,aK.zw);');
    sh.fragmentShader=sh.fragmentShader.replace('varying vec2 vK;','varying vec4 vK;').replace('if(vK.y<0.){','if(vK.y<-.1){').replace('(vK.y<0.?mix','(vK.y<-.1?mix').split('vColor').join('(vColor.rgb*2.)').replace('void main() {',`float cwFl(float s){float t=nTm.x*(.9+s),a=fract(sin(floor(t*6.)*12.9+s*78.2)*437.5),b=fract(sin(floor(t*.6)*3.7+s*51.)*917.3);return b<.40?.22+.78*step(.4,a):b<.60?.05+.45*step(.82,a):1.;}
void main() {`).replace('e*=.86;}',`e*=.86;{float s=vK.w*6.2832,u=nTm.x,k=smoothstep(.55,.95,sin(u*.9+s*5.));vec3 v=normalize(vViewPosition),o=vec3(.30*sin(u*.61+s*3.)+.13*k*sin(u*7.+s*7.),.26*sin(u*.47+s*2.)-.08+.10*k*sin(u*5.3+s),0.),c=vec3(cos(s*9.+u*.35+k*.5),sin(s*9.+u*.35+k*.5),0.);
   e*=1.-.74*max(smoothstep(.885,.975,dot(normalize(normal+o),v)),max(smoothstep(.93,.985,dot(normalize(normal+o+c*.30),v)),smoothstep(.95,.990,dot(normalize(normal+o+c.yxz*vec3(-.24,.24,0.)+c*.20),v))));}}`).replace('else e=vK.x+vK.y',`else if(vK.z>.25&&vK.z<.75){float r=clamp(vK.y,0.,1.),a=vK.w*6.2832,n=texture2D(nRk,vRW.xy*.07+vRW.z*.05,2.5).g,m=texture2D(nRk,vRW.yx*.031-vRW.z*.023+.4,3.).g,
   v=max(exp(-abs(sin(a*4.5+3.*m+1.1*n))*9.)*(1.-.5*r),max(exp(-abs(sin(a*9.+5.*n+2.2*r))*8.)*smoothstep(.25,.6,r),exp(-abs(sin(r*9.+6.*m+3.*n))*11.)*.55)),p=.72+.28*sin(nTm.x*1.3-r*3.+n*2.);
   e=0.;totalEmissiveRadiance+=mix(vec3(.50,.035,.010),vColor.rgb*2.,clamp((1.-r*.75)*p+.25*n,0.,1.))*(vK.x*(1.-.80*v)*(.35+.9*n)*(1.05-.55*r)*p);}
  else if(vK.z>.5){vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz),R=reflect(-V,N),T=refract(-V,N,.66),p=vRW+T*1.6;
   float a=texture2D(nRk,p.xy*.020+p.z*.013,3.6).g,b=texture2D(nRk,p.zy*.060+p.x*.033+.4,3.2).g,g=texture2D(nRk,R.xy*.16+R.z*.09+vRW.zy*.008,2.6).g,F=(1.-nv)*(1.-nv);
   e=vK.x*(.16+2.3*smoothstep(.34,.60,a)*smoothstep(.22,.62,b))+.90*F*(.35+.9*b);totalEmissiveRadiance+=mix((vColor.rgb*2.),vec3(1.),.55)*(pow(smoothstep(.42,.66,g),3.)*(.16+.9*F))*(.35+vK.x);}
  else e=vK.x*(vK.w>.05?cwFl(vK.w):1.)+vK.y`).replace('#include <lights_fragment_begin>',cwLF(0));};m.customProgramCacheKey=()=>'cw2c';return CWM[2]=m;}
// ---- 水面：波は海と川（part_sea.js の SEAN）、映りはひとつ前のコマの画面（SEAR）。見つからない所は、まわりのもやの色。ふちは浅いほど透ける
const CWU={r:{value:new THREE.Color()}};
function cwWater(){const m=new THREE.MeshStandardMaterial({color:0x04110f,roughness:.05,metalness:0,envMapIntensity:.2,transparent:true,depthWrite:false});m.userData.vrPlain=false;seaTex();
  m.onBeforeCompile=sh=>{const U=sh.uniforms;U.sWv=SEAU.w;U.nTm=NXG.t;U.uWt=WTU.t;U.uWd=WTU.d;U.uWp=WTU.pv;U.uWk=WTU.k;U.cwR=CWU.r;U.cwX=CWX;
    sh.vertexShader='uniform float cwX;attribute vec4 aL,aK;attribute vec3 aD;varying vec3 vL,vD,vWr;varying vec4 vK;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWr=(modelMatrix*vec4(transformed,1.)).xyz;vK=aK;vL=aL.rgb*(aL.a*aL.a*CWVL*cwX);vD=aD;');
    sh.fragmentShader='#define VRCAVE\nuniform vec4 nTm;uniform vec3 cwR;varying vec3 vL,vD,vWr;varying vec4 vK;float cwF;\n#ifndef VRLIT\nuniform sampler2D uWt,uWd;uniform mat4 uWp;uniform vec4 uWk;\n#endif\n'+SEAN+sh.fragmentShader.replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n#ifndef VRLIT\nradiance=cwR*.42+vL*.018;\n#endif\n'+SEAR)
      .replace('#include <normal_fragment_maps>',`vec3 cN;{vec2 f=vK.xy*2.-1.;float fl=length(f);vec3 w=seaW(vWr.xz*1.9,f*2.6,nTm.x);cN=normalize(vec3(-w.x*(.10+.30*fl),1.,-w.y*(.10+.30*fl)));normal=normalize((viewMatrix*vec4(cN,0.)).xyz);
 vec3 V=normalize(cameraPosition-vWr);float fr=pow(1.-max(dot(V,cN),0.),4.);{vec2 q=f*nTm.x*.55;cwF=fl*smoothstep(.16,.03,vK.z)*smoothstep(.50,.74,texture2D(sWv,vWr.xz*.31-q*.31).b*.55+texture2D(sWv,vWr.xz*.13+vWr.zx*.03-q*.16).b*.55);}
 diffuseColor.a=clamp(mix(mix(.18,.90,smoothstep(0.,.42,vK.z)),.40,vK.w)+fr*.8+cwF*.8,0.,1.)*smoothstep(0.,.025,vK.z);}`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {vec3 V=normalize(cameraPosition-vWr);float dl=length(vD);totalEmissiveRadiance+=vL*(mix(vec3(.0025,.015,.017),vec3(.020,.150,.165),vK.w)+vec3(.34,.38,.38)*cwF)+vL*pow(max(dot(normalize(cN),normalize(V+vD/max(dl,.02))),0.),220.)*dl*.9;}`).replace('#include <emissivemap_fragment>\n {vec3 V','#include <emissivemap_fragment>\n {vec3 V');
    // 法線は、光る所より先に決める
    const a=sh.fragmentShader.indexOf('#include <emissivemap_fragment>'),b=sh.fragmentShader.indexOf('vec3 cN;{vec2 f');if(a>=0&&a<b)console.warn('水面の並びが違います');};
  m.customProgramCacheKey=()=>'cw6';return CWM[6]=m;}
// ---- 滝：落ちる水の幕と、滝つぼのもや。L は [x,z,上の y,下の y,幅,向き,前へ出る長さ]
function cwFalls(L,lc){const P=[],U=[],F=[],I=[];const Cc=[];L.forEach(([x,z,y1,y0,w,yaw,sp,lr,lg,lb],n)=>{const c=Math.cos(yaw),s=Math.sin(yaw),N=14,H=y1-y0,sd=n*.37+.13,put=(e,y,o,u,v,a,b)=>{P.push(x+c*e+s*o,y,z-s*e+c*o);U.push(u,v);F.push(a,b,sd);Cc.push(lr||0,lg||0,lb||0);return P.length/3-1;};
    for(let i=0;i<=N;i++){const t=i/N,o=sp*Math.pow(t,.6),k=.55+.75*t;let a;for(const e of [-1,1])a=put(e*w*.5*k,y1-H*t,o,(e*.5+.5)*w,t*H,w,H);if(i)I.push(a-3,a-1,a-2,a-2,a-1,a);}
    for(let j=0;j<3;j++){const R=w*(.75+.40*j),h=w*(.55+.40*j),a=put(-R,y0-1,sp+j,0,0,1,-1),b=put(R,y0-1,sp+j,1,0,1,-1),d=put(R,y0+h,sp+j,1,1,1,-1),f=put(-R,y0+h,sp+j,0,1,1,-1);I.push(a,b,d,a,d,f);}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('aF',new THREE.Float32BufferAttribute(F,3));g.setAttribute('aC',new THREE.Float32BufferAttribute(Cc,3));g.setIndex(I);
  const m=new THREE.Mesh(g,CWM[7]||(CWM[7]=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,uniforms:{t:NXG.t,w:SEAU.w,c:{value:new THREE.Color()}},vertexShader:'attribute vec3 aF,aC;varying vec2 vU;varying vec3 vF,vC;varying float vZ;void main(){vU=uv;vF=aF;vC=aC;vec4 mv=viewMatrix*vec4(position,1.);vZ=-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader:`uniform vec4 t;uniform sampler2D w;uniform vec3 c;varying vec2 vU;varying vec3 vF,vC;varying float vZ;void main(){float al,q=vF.z,T=t.x;if(vF.y<0.){vec2 e=vU*2.-1.;float n=texture2D(w,vec2(vU.x*.35+q+T*.010,vU.y*.3-T*.03+q)).b,m=texture2D(w,vec2(vU.x*.8-T*.016,vU.y*.7-T*.05+q*2.)).b;al=max(0.,1.-dot(e,e));al*=al*(.15+.9*n*m*2.2)*.55;}
 else{float x=vU.x/vF.x,y=vU.y/vF.y,p=sqrt(max(vU.y,0.))*2.6-T*1.7,a=texture2D(w,vec2(vU.x*.045+q,p*.030)).b,b=texture2D(w,vec2(vU.x*.16+q*3.,p*.060)).b,d=texture2D(w,vec2(vU.x*.42+q,p*.040+.3)).b,k=smoothstep(.36,.70,a*.42+b*.36+d*.30);
  float g=min(x,1.-x)*2.+(a-.5)*1.1+(b-.5)*.6-.12;al=smoothstep(.02,.45,g)*mix(.55+.45*k,k,smoothstep(.15,.95,y)*.8)*(1.-.5*smoothstep(.75,1.,y))*smoothstep(0.,.02,y);}
 vec3 q3=mix(vec3(dot(vC,vec3(.3,.5,.2))),vC,.4)*vec3(.80,.98,1.12);gl_FragColor=vec4(c*.08+q3*(.46/(1.+1.7*max(q3.r,max(q3.g,q3.b)))),al*smoothstep(1.5,5.,vZ));}`})));
  m.material.uniforms.c.value.setRGB(...lc);seaTex();m.frustumCulled=false;m.renderOrder=3;m.userData.vrGlow=true;worldGroup.add(m);return m;}
// ---- 上からさす光のすじ：筒を、見る人へ向けた 1 枚の板で描く（全部で 1 回）。L は [場所 3, 向き 3, 色 3, 太さ, 強さ, 長さ, 濃さ]
function cwBeams(L){const P=[],D=[],A=[],C=[],I=[];L.forEach(([x,y,z,dx,dy,dz,r,g,b,R,K,H,v],n)=>{for(let i=0;i<=3;i++)for(const e of [-1,1]){const t=i/3;P.push(x+dx*H*t,y+dy*H*t,z+dz*H*t);D.push(dx,dy,dz);A.push(e,t,R*(1.05+.12*t),n*.37);C.push(r*v,g*v,b*v);const a=P.length/3;if(i&&e>0)I.push(a-4,a-2,a-3,a-3,a-2,a-1);}});
  const g=new THREE.BufferGeometry(),q=(n,a,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));q('position',P,3);q('aD',D,3);q('aA',A,4);q('aC',C,3);g.setIndex(I);
  if(!CWM[9])CWM[9]=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:THREE.DoubleSide,uniforms:{t:NXG.t,w:SEAU.w,k:{value:.085}},vertexShader:'attribute vec3 aD,aC;attribute vec4 aA;varying vec3 vC;varying vec4 vA;varying float vZ;void main(){vec3 v=cameraPosition-position,s=cross(aD,v);float l=length(s),q=l/max(length(v),.01);s/=max(l,.01);vec3 p=position+s*(aA.x*aA.z);vA=aA;vC=aC*smoothstep(.05,.45,q)*smoothstep(aA.z*.35,aA.z*1.5,l);vec4 m=viewMatrix*vec4(p,1.);vZ=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader:'uniform vec4 t;uniform sampler2D w;uniform float k;varying vec3 vC;varying vec4 vA;varying float vZ;void main(){float x=1.-vA.x*vA.x,a=texture2D(w,vec2(vA.x*.21+vA.w+t.x*.0021,vA.w*3.+vA.y*.05)).b,b=texture2D(w,vec2(vA.x*.9*vA.z*.1+vA.w,vA.y*1.6-t.x*.006)).b;gl_FragColor=vec4(vC*(k*x*x*(.25+1.6*a*a)*(.55+.9*b)*smoothstep(0.,.06,vA.y)*smoothstep(1.,.72,vA.y)*smoothstep(1.,6.,vZ)),1.);}'});
  seaTex();const m=new THREE.Mesh(g,CWM[9]);m.frustumCulled=false;m.renderOrder=4;m.userData.vrGlow=true;worldGroup.add(m);return m;}
// ---- 道、床の高さ
// 読んでいる間の知らせ
function cwWaitBox(){const e=CW.el=document.createElement('div');e.id='cwMsg';e.setAttribute('role','status');e.innerHTML='<b></b><i></i>';document.body.append(e);}
function cwWait(on){if(!on&&!CW.wait)return;CW.wait=on;if(VR.on)return;document.body.classList.toggle('cwwait',on);if(on&&!CW.el)cwWaitBox();if(CW.el){CW.el.hidden=!on;CW.el.className='';CW.el.lastChild.textContent='';}cwPct();}
function cwPct(){if(!CW.wait||!CW.el)return;const v=Math.round((CW.pr[CW.wk]||0)*100);CW.el.firstChild.textContent='地下へ下りています'+(v?`　${v}%`:'…');CW.el.lastChild.style.setProperty('--k',v+'%');}
// 道は、もとの道（l=0）と分かれ道（l=1〜3）。どれも 2m ごとの点 smp で、もとの道の n0 個が先。D.lan は [点の始まり, 終わり, 番号の始まり, 長さ, もとの道のどこから, どこまで, つながる道, つながる道, 区画の始まり, 終わり]
// u は、道ごとに 100 ずつあけて続けた番号。s は「もとの道でいうと、どこまで来たか」
function cwPath(D){const P=D.path,N=P.length/10,smp=[],LA=D.lan;for(let l=0;l<LA.length;l++)for(let i=LA[l][0];i<LA[l][1];i++){const o=i*10;smp.push({x:P[o],y:P[o+1],z:P[o+2],s:P[o+3],tx:P[o+4],tz:P[o+5],u:P[o+6],w:(P[o+7]+P[o+8])/2,h:P[o+9],ch:0,l});}
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of smp){x0=Math.min(x0,p.x-80);x1=Math.max(x1,p.x+80);z0=Math.min(z0,p.z-80);z1=Math.max(z1,p.z+80);}
  // 2m ますごとの、いちばん近い点：点のあるますから、となりへ広げる
  const cell=2,nx=Math.ceil((x1-x0)/cell),nz=Math.ceil((z1-z0)/cell),grid=new Int16Array(nx*nz).fill(-1),d2=(k,i,j)=>(smp[k].x-x0-(i+.5)*cell)**2+(smp[k].z-z0-(j+.5)*cell)**2,go=(i,j,a,b)=>{if(a<0||b<0||a>=nx||b>=nz)return;const k=grid[b*nx+a],o=j*nx+i;if(k>=0&&(grid[o]<0||d2(k,i,j)<d2(grid[o],i,j)))grid[o]=k;};
  for(let k=0;k<N;k++){const i=Math.floor((smp[k].x-x0)/cell),j=Math.floor((smp[k].z-z0)/cell),o=j*nx+i;if(grid[o]<0||d2(k,i,j)<d2(grid[o],i,j))grid[o]=k;}
  for(let e=0;e<2;e++){for(let j=0;j<nz;j++){for(let i=0;i<nx;i++){go(i,j,i-1,j);go(i,j,i-1,j-1);go(i,j,i,j-1);go(i,j,i+1,j-1);}for(let i=nx-1;i>=0;i--)go(i,j,i+1,j);}for(let j=nz-1;j>=0;j--){for(let i=nx-1;i>=0;i--){go(i,j,i+1,j);go(i,j,i+1,j+1);go(i,j,i,j+1);go(i,j,i-1,j+1);}for(let i=0;i<nx;i++)go(i,j,i-1,j);}}
  const n0=LA[0][1],C={smp,n0,L:D.L,cs:D.cp,x0,z0,cell,nx,nz,grid,start:smp[0],end:smp[n0-1],cw:D},res={i:0,t:0,px:0,pz:0,d:0,s:0,y:0,w:15,h:15,u:0,l:0};
  C.near=(x,z)=>{let gi=clamp(Math.floor((x-x0)/cell),0,nx-1),gj=clamp(Math.floor((z-z0)/cell),0,nz-1);const k=grid[gj*nx+gi];let bd=1e18;for(let a=Math.max(0,k-3);a<Math.min(N-1,k+3);a++){const A=smp[a],B=smp[a+1];if(A.l!==B.l)continue;const ex=B.x-A.x,ez=B.z-A.z,el=ex*ex+ez*ez||1;let t=clamp(((x-A.x)*ex+(z-A.z)*ez)/el,0,1);const px=A.x+ex*t,pz=A.z+ez*t,d=(x-px)**2+(z-pz)**2;if(d<bd){bd=d;res.i=a;res.t=t;res.px=px;res.pz=pz;res.y=A.y+(B.y-A.y)*t;res.s=A.s+(B.s-A.s)*t;res.u=A.u+(B.u-A.u)*t;res.l=A.l;res.w=A.w+(B.w-A.w)*t;res.h=A.h+(B.h-A.h)*t;}}res.d=Math.sqrt(bd);return res;};
  const [w,h,gx,gz,gc]=D.hg,H=D.H;C.y=(x,z)=>{let u=clamp((x-gx)/gc,0,w-1.001),v=clamp((z-gz)/gc,0,h-1.001);const i=u|0,j=v|0,o=j*w+i;u-=i;v-=j;return ((H[o]*(1-u)+H[o+1]*u)*(1-v)+(H[o+w]*(1-u)+H[o+w+1]*u)*v)*.01;};C.bump=()=>0;return C;}
// 道 l の、割合 f（0〜1）の点
function cwLane(l,f){const q=CW.D.lan[l];return CAVE.smp[clamp(q[0]+Math.round(f*(q[1]-1-q[0])),q[0],q[1]-1)];}
// ---- 場所ごとの、もやの色・届く長さ、動く物に当たる光（上の色、下の色、強さ）。場所は、道の点の番号
const CWE={c13:[[0,0x5a6a70,30,300,0xb8c8d2,0x565040,1.0,.9],[1.6,0x4c5a60,28,280,0xb0c2ce,0x4e483a,.95,1.1],[2.4,0x17130f,16,130,0xa89880,0x2a2018,.55],[4.2,0x17130f,16,130,0xa89880,0x2a2018,.55],[5,0x1c140c,18,170,0xc8a070,0x3c2a18,.66],[6.6,0x14120f,16,130,0x908878,0x241e18,.50],[8,0x10272b,20,190,0x8cc4c8,0x2c4a48,.70],[9.6,0x10181c,16,130,0x8098a8,0x20242a,.50],[11,0x121820,18,170,0x90a4c8,0x2a2420,.55],[13,0x0b1d28,20,200,0x78b0d8,0x1c3a4a,.66],[15,0x120f0c,16,140,0xa08c70,0x241c14,.50],[16.4,0x0a1a2c,26,300,0x7aa8e0,0x16385a,.66],[20,0x0a1a2c,26,300,0x7aa8e0,0x16385a,.66]],
  c15:[[0,0x2c1634,16,150,0xc088c8,0x4a2230,.60],[1.4,0x2c1634,16,150,0xc088c8,0x4a2230,.60],[2.4,0x4a1c0a,18,170,0x9088a0,0x9a3c10,.58,2.2,.009],[4.0,0x4a1c0a,18,170,0x9088a0,0x9a3c10,.58,2.2,.009],[5.2,0x5a260f,30,290,0x8088b8,0x8a3410,.60,2.6,.0062],[7,0x5a260f,30,290,0x8088b8,0x8a3410,.60,2.6,.0062],[7.9,0x181420,14,130,0x8880a8,0x2a2028,.48],[9,0x1e1a3c,20,190,0x9090e0,0x5a3020,.56],[10,0x141820,16,140,0x8890b0,0x26262c,.50],[11,0x1c2632,20,180,0xa0b0d0,0x30343a,.56],[12.2,0x1e1018,16,140,0xa07890,0x36201e,.48],[13.4,0x241a34,28,280,0xa090b8,0x44242c,.60],[15,0x241a34,28,280,0xa090b8,0x44242c,.60]],
  c14:[[0,0x1c2634,22,230,0x8ea2c4,0x2a2622,.62],[2,0x182234,18,160,0x86a0c8,0x20242c,.55],[3,0x14405c,18,180,0x7fb8ee,0x24486a,.62],[5,0x14405c,18,180,0x7fb8ee,0x24486a,.62],[6,0x0c2a38,18,190,0x6fb4c8,0x163640,.42],[7.5,0x0c2a38,20,200,0x70b4c8,0x16363c,.42],[8.6,0x182026,14,130,0x8a98a0,0x20241e,.50],[10,0x28343c,18,170,0xa8b4bc,0x2a2a28,.60],[11,0x2c1a16,14,140,0xc09070,0x3a1c10,.55],[12.2,0x4c1c0c,16,170,0xe09868,0x4a1e10,.58],[13,0x5a220c,16,180,0xe09868,0x4a1e10,.58]]};
// 分かれ道（c13b など。道の番号ごと）。場所は、その道の割合（0〜1）。両はしは、もとの道の値へつながる
CWE.c13b={1:[[0,0x2a2e30,20,200,0xb8c6cc,0x3a3834,.70,1.6],[.38,0x2a2e30,20,200,0xb8c6cc,0x3a3834,.70,1.6],[.46,0x4c5c66,28,270,0xc8dae6,0x4a4844,.86,1.2],[.55,0x4c5c66,28,270,0xc8dae6,0x4a4844,.86,1.2],[.63,0x282b2c,18,180,0xb0bcc0,0x38342e,.66,1.6],[1,0x282b2c,18,180,0xb0bcc0,0x38342e,.66,1.6]],
  2:[[0,0x1c150d,16,150,0xb89468,0x38281a,.60],[.38,0x1c150d,16,150,0xb89468,0x38281a,.60],[.46,0x161a20,20,190,0xa89c90,0x302822,.60],[.74,0x161a20,20,190,0xa89c90,0x302822,.60],[.82,0x18130e,16,150,0xa88c68,0x322619,.58],[1,0x18130e,16,150,0xa88c68,0x322619,.58]],
  3:[[0,0x0e222b,18,180,0x88b6cc,0x223c46,.64],[.34,0x0e222b,18,180,0x88b6cc,0x223c46,.64],[.44,0x12303e,24,230,0x94cce6,0x285460,.74],[.62,0x12303e,24,230,0x94cce6,0x285460,.74],[.72,0x0d2426,18,180,0x84bcbc,0x20443c,.62],[1,0x0d2426,18,180,0x84bcbc,0x20443c,.62]]};
CWE.c14b={1:[[0,0x1c2a30,20,200,0x98b8c0,0x2c3828,.64],[.18,0x1c2a30,20,200,0x98b8c0,0x2c3828,.64],[.27,0x40585c,28,270,0xb8d8d4,0x44543c,.86,1.2],[.36,0x40585c,28,270,0xb8d8d4,0x44543c,.86,1.2],[.48,0x1a2e2c,18,180,0x90bcac,0x2c402c,.66],[1,0x12302e,18,180,0x84bcb0,0x24402c,.62]],
  2:[[0,0x0c2a34,18,180,0x74c0c8,0x1c4040,.58],[.35,0x10323a,22,220,0x80dcc4,0x245448,.70],[.65,0x10323a,22,220,0x80dcc4,0x245448,.70],[1,0x0c2a34,18,180,0x74c0c8,0x1c4040,.58]],
  3:[[0,0x1c2428,16,160,0x98a4a8,0x28282a,.56],[.35,0x363e40,22,220,0xbcc8c4,0x38362e,.70],[.65,0x363e40,22,220,0xbcc8c4,0x38362e,.70],[1,0x2a1c18,16,160,0xb89474,0x38221a,.56]]};
CWE.c15b={1:[[0,0x2a1c22,16,160,0xa088a0,0x44281e,.58],[.30,0x3a1a10,20,200,0x9890a0,0x7a3416,.62,2,.007],[.55,0x3a1a10,20,200,0x9890a0,0x7a3416,.62,2,.007],[.75,0x562410,28,280,0x8888b4,0x883410,.62,2.4,.0062],[1,0x562410,28,280,0x8888b4,0x883410,.62,2.4,.0062]],
  2:[[0,0x1c1a20,16,160,0x9890b0,0x30241c,.56],[.18,0x4a2c10,20,200,0xe8b468,0x643c12,.74],[.36,0x4a2c10,20,200,0xe8b468,0x643c12,.74],[.52,0x241a34,28,280,0xa090b8,0x44242c,.62],[1,0x241a34,28,280,0xa090b8,0x44242c,.62]],
  3:[[0,0x1c2632,20,180,0xa0b0d0,0x30343a,.58],[.22,0x242c2e,20,200,0xb4c4c0,0x3a3a32,.68],[.78,0x242c2e,20,200,0xb4c4c0,0x3a3a32,.68],[1,0x1c2028,16,150,0x94a0b8,0x2c2c30,.54]]};
// ---- 空中の粒：ほこり、光る胞子、溶岩の火の粉。場所ごとの [場所, 赤, 緑, 青, 上がる速さ, 大きさ]
const CWDU={c13:[[0,.06,.058,.048,-.05,1],[2.4,.075,.055,.032,-.03,1],[6.6,.07,.05,.03,-.03,1],[8,.03,.07,.07,.02,1],[9.6,.05,.055,.06,-.03,1],[11,.02,.09,.08,.04,1.1],[14,.05,.05,.05,-.03,1],[16.4,.03,.06,.12,.05,1]],
  c14:[[0,.05,.055,.07,-.03,1],[2.4,.03,.10,.18,.04,1.1],[5,.03,.10,.18,.04,1.1],[6,.03,.20,.17,.07,1.25],[8,.03,.20,.17,.07,1.25],[9.6,.07,.07,.075,-.02,1],[11,.07,.06,.05,-.02,1],[12.2,.20,.07,.018,.05,1.1]],
  c15:[[0,.18,.045,.15,.05,1.1],[1.6,.18,.045,.15,.05,1.1],[2.3,1.5,.42,.07,.75,1.25],[4.2,1.5,.42,.07,.75,1.25],[5.2,1.7,.46,.08,1.0,1.3],[7,1.5,.42,.07,.9,1.25],[7.9,.07,.05,.10,.05,1],[9,.08,.07,.22,.06,1.1],[10.4,.06,.065,.08,-.04,1],[12,.07,.06,.07,-.03,1],[13.4,.20,.06,.10,.08,1.15]]};
CWDU.c13b={1:[[0,.06,.062,.062,-.05,1],[.46,.085,.09,.095,-.06,1.05],[1,.06,.062,.062,-.05,1]],2:[[0,.085,.062,.034,-.03,1],[1,.075,.06,.04,-.03,1]],3:[[0,.03,.07,.08,.02,1],[.5,.05,.10,.12,.05,1.15],[1,.02,.10,.08,.04,1.1]]};
CWDU.c14b={1:[[0,.05,.065,.06,-.02,1],[.3,.09,.11,.10,.03,1.15],[1,.04,.10,.06,.04,1.1]],2:[[0,.03,.20,.17,.07,1.25],[.5,.05,.26,.20,.12,1.4],[1,.03,.20,.17,.07,1.25]],3:[[0,.07,.07,.075,-.02,1],[.5,.10,.10,.10,-.05,1.15],[1,.07,.06,.05,-.02,1]]};
CWDU.c15b={1:[[0,.18,.07,.06,.10,1.1],[.4,.8,.22,.04,.45,1.2],[1,1.5,.42,.07,.85,1.25]],2:[[0,.07,.06,.07,-.02,1],[.27,.26,.15,.03,.06,1.2],[.55,.20,.06,.10,.08,1.15],[1,.20,.06,.10,.08,1.15]],3:[[0,.06,.065,.08,-.04,1],[1,.07,.075,.07,-.05,1]]};
const CWDM={m:null};
function cwDust(n){const R=mulberry32(5),V=new Float32Array(n*3);for(let i=0;i<n*3;i++)V[i]=R()*36;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(V,3));
  if(!CWDM.m)CWDM.m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,uniforms:{t:NXG.t,c:{value:new V3()},o:{value:new V3()},s:{value:30},y:{value:0},e:{value:0}},
    vertexShader:'uniform vec4 t;uniform vec3 o;uniform float s,y,e;varying float a;void main(){vec3 B=vec3(36.,14.,36.),p=position+vec3(sin(t.x*(.23+e*.6)+position.z*3.1),.4*sin(t.x*.31+position.x*2.7)+y*(.6+.8*fract(position.x*7.7)),cos(t.x*(.19+e*.5)+position.y*2.3))*vec3(.9,1.,.9);p=mod(p-o+B*.5,B)-B*.5+o;vec4 mv=viewMatrix*vec4(p,1.);float d=-mv.z;a=smoothstep(18.,7.,d)*smoothstep(.5,1.8,d)*(.5+.5*sin(t.x*(1.3+e*4.)+position.x*9.));gl_PointSize=clamp(s/d,1.,s*.3);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 c;varying float a;void main(){float r=1.-min(1.,length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(c*(a*r*(.4+r)),1.);}'});
  const m=new THREE.Points(g,CWDM.m);m.frustumCulled=false;m.renderOrder=6;m.userData.vrGlow=true;return m;}
// 場所ごとの値の表を、数の並びにしておく。T[0] はもとの道（場所は長さ）、T[l] は分かれ道（場所は、始まりからの長さ）
function cwTabs(M,B,f){const T=[],C=CAVE.cs,at=i=>{const k=Math.floor(i);return C[k]+(C[Math.min(C.length-1,k+1)]-C[k])*(i-k);};T.push(M.map(r=>[at(r[0]),...f(r)]));for(const l in B||{})T[l]=B[l].map(r=>[r[0]*CW.D.lan[l][3],...f(r)]);return T;}
function cwRow(T,x,o){let i=0;while(i<T.length-2&&x>T[i+1][0])i++;const a=T[i],b=T[i+1]||a,t=b===a?0:cvSm(a[0],b[0],x);for(let k=1;k<a.length;k++)o[k]=a[k]+(b[k]-a[k])*t;return o;}
// 分かれ道の両はし（4〜24m）では、もとの道の値へつなぐ
const _cwt=[];function cwTab(T,r,o){if(!r.l||!T[r.l])return cwRow(T[0],r.s,o);const q=CW.D.lan[r.l],a=r.u-q[2];cwRow(T[r.l],a,o);for(let e=0;e<2;e++){const k=1-cvSm(4,24,e?q[3]-a:a);if(k>0){cwRow(T[0],q[4+e],_cwt);for(let i=1;i<o.length;i++)o[i]+=(_cwt[i]-o[i])*k;}}return o;}
const _cwd=[];function cwDustT(r){if(!CW.Dt||!CW.sp)return;const q=cwTab(CW.Dt,r,_cwd),u=CWDM.m.uniforms,T=REALU.time.x,v=q[4];
  u.c.value.set(q[1],q[2],q[3]);u.o.value.copy(camera.position);u.y.value+=v*clamp(T-(CW.dt||T),0,.1);CW.dt=T;u.e.value=clamp((v-.1)*1.5,0,1);u.s.value=(VR.on?46:Math.max(16,renderer.domElement.height*.026))*q[5];}
// ---- 環境音：しずく、滝、川、溶岩、巣の壁、縦穴の風。いちばん近い所から聞こえる（part_amb.js が呼ぶ。音は fp/cv/oto.bin、作り方は asset/snd/chika_snd.py）
const CWSN={ld:0};
function cwAmb(B,E){const k=CWK[stageIdx],D=CAVE.cw,L=()=>VR.on?camera.position:P.pos,at=(a,b,st,h=1)=>{const o=[],C=CAVE.cs,S=CAVE.smp;for(let s=C[a];s<=C[b];s+=st){const p=S[clamp(Math.round(s/2),0,CAVE.n0-1)];o.push([p.x,p.y+h,p.z]);}return o;},atL=(l,f0,f1,st,h=1)=>{const o=[],n=Math.max(1,Math.round((f1-f0)*D.lan[l][3]/st));for(let i=0;i<=n;i++){const p=cwLane(l,f0+(f1-f0)*i/n);o.push([p.x,p.y+h,p.z]);}return o;},
    near=Q=>()=>{const l=L();let b=Q[0],d=1e18;for(const q of Q){const e=(q[0]-l.x)**2+(q[1]-l.y)**2+(q[2]-l.z)**2;if(e<d){d=e;b=q;}}return b;},add=(n,g,r,Q,f)=>Q.length&&B.push([n,g,r,near(Q),f]),F=[];
  for(const f of D.fall||[])F.push([f[0],f[3]+2,f[1]]);
  if(!CWSN.ld){CWSN.ld=1;fetch('fp/cv/oto.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>{const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),set=()=>{if(!AMB.h){setTimeout(set,1000);return;}for(const q in h)AMB.h[q]=[h[q][0]+4+n,h[q][1],h[q][2],b];};set();}).catch(()=>{CWSN.ld=0;});}
  B.push(['caveL',.15,1]);add('takiL',.40,1,F,13);
  if(k==='c13'){add('rivL',.34,1,[[-100,-62,462],[-72,-62,478],[-44,-62,486],...atL(3,.04,.97,12,-1)],16);add('denL',.11,1,atL(1,.09,.40,9,4),6);add('windL',.16,.74,[[0,14,5],[-28,-70,676]],22);}
  if(k==='c14'){add('windL',.13,.70,[[0,30,12]],24);add('seaL',.12,1,at(6,8,12,-2),14);add('rivL',.24,1,atL(1,.34,.97,12,-1),11);add('suL',.20,1,[...at(12,CAVE.cs.length-1,10,2),...atL(3,.36,.98,12,2)],12);}
  if(k==='c15'){add('yogL',.46,1,[...at(2,4,12),...at(5,7,16,-14),...atL(1,.34,.52,10,0),...atL(1,.72,.97,14,-12)],15);add('suL',.20,1,[...at(0,1.5,8,2),[-40,-50,332],...at(13,CAVE.cs.length-1,14,3),...atL(2,.12,.42,10,2),...atL(2,.55,.98,14,3),...atL(3,.62,.98,14,2)],15);add('denL',.10,1,atL(3,.25,.50,9,3),7);add('ekiL',.42,1,atL(3,.30,.44,12,4),20);}
  for(const [n,t] of [['dr1',4],['dr2',7],['dr3',5.5]])E.push([[n],.34,k==='c15'?t*2.5:t,4,26,5,0,16]);E.push([['koum'],0,1e9,9,9,0,0,9]);return {B,E,wng:true};}
// もやと半球の光。となりの道へ移ったときも急に変わらないように、時間をかけて追いかける（遠くへ移ったときは、すぐ）
const CWEY={t:.75,k:.5,a:.95,b:2.3}; // ねらう明るさ、強さ、下と上の限り
function cwEye(r){const D=CW.D,e=D.ex,q=D.lan[r.l],n=q[9]-q[8],x=clamp((r.u-q[2])/q[3]*n-.5,0,n-1),i=Math.min(n-2,x|0),v=c=>Math.log(e[c]);let L=v(q[8]+i)+(v(q[8]+i+1)-v(q[8]+i))*(x-i);if(!isFinite(L))L=0;return clamp(Math.pow(CWEY.t/Math.exp(L),CWEY.k),CWEY.a,CWEY.b);}
const _cwe=[];function cwEnv(r){if(!CW.Et)return;const q=cwTab(CW.Et,r,_cwe),T=REALU.time.x,m=CW.ev,j=!m||Math.abs(r.px-CW.ex)+Math.abs(r.pz-CW.ez)>12,k=j?1:1-Math.exp(-3*clamp(T-CW.et,0,.1)),v=m||(CW.ev=q.slice());CW.et=T;CW.ex=r.px;CW.ez=r.pz;for(let i=1;i<q.length;i++)v[i]+=(q[i]-v[i])*k;{const x=cwEye(r);CWX.value+=(x-CWX.value)*(j?1:k*.5);}
  scene.fog.color.setRGB(v[1],v[2],v[3]);CWU.r.value.copy(scene.fog.color).multiplyScalar(1.6);scene.fog.near=v[4];scene.fog.far=v[5];{const F=REALU.fogB,l=v=>v<.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);F.x=l(v[1]);F.y=l(v[2]);F.z=l(v[3]);scene.background.setRGB(F.x*.5,F.y*.5,F.z*.5);REALU.fogA.x=v[14];CWF.f.value.set(F.x,F.y,F.z);CWF.r.value.set(v[4],v[5],v[14]);}hemi.color.setRGB(v[6],v[7],v[8]);hemi.groundColor.setRGB(v[9],v[10],v[11]);hemi.intensity=v[12]*Math.sqrt(CWX.value);if(headlamp.intensity>0){headlamp.decay=1;headlamp.intensity=v[13];}}
const cwHex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
// ---- 光る虫（ツチボタル）：点で描く。それぞれが、ゆっくり明るくなったり暗くなったりする
function cwWorms(D){const n=D.wm;if(!n)return;const P=new Float32Array(n*3),A=new Float32Array(n*2);for(let i=0;i<n;i++){for(let k=0;k<3;k++)P[i*3+k]=D.vP[k][i]*D.sc+D.c0[k];A[i*2]=D.vR[i]*.001;A[i*2+1]=(i*.618)%1;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aW',new THREE.BufferAttribute(A,2));
  if(!CWM[8])CWM[8]=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,uniforms:{t:NXG.t,s:CWPX,f:{value:180}},vertexShader:'attribute vec2 aW;uniform vec4 t;uniform float s,f;varying vec3 c;void main(){vec4 mv=viewMatrix*vec4(position,1.);float d=max(.5,-mv.z),q=aW.x*3.2*s/d,k=.55+.45*sin(t.x*(.5+aW.y*.7)+aW.y*40.);gl_PointSize=clamp(q,1.6,60.);c=vec3(.20,.95,.80)*k*min(1.,q*q/2.56)*1.5*exp(-d*d/(f*f)*1.3);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'varying vec3 c;void main(){float r=1.-min(1.,length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(c*(r*r*.5+pow(r,8.)*1.6),1.);}'});
  const m=new THREE.Points(g,CWM[8]);m.frustumCulled=false;m.renderOrder=4;m.userData.vrGlow=true;worldGroup.add(m);CW.W=m;}
// ---- 作る
function cwMake(D){CW.W=null;if(!CW.keep)for(const k in CW.d)if(CW.d[k]!==D)delete CW.d[k];const C=CAVE=cwPath(D);UG.ch=[];UG.src=[];UG.F=[];UG.n=0;UG.sh=null;UG.wm=[];UG.wn=0;UG.J=null;CW.D=D;CW.J=[];CW.lt=[];CW.ev=null;{const k=CWK[stageIdx];CW.Et=cwTabs(CWE[k],CWE[k+'b'],r=>[...cwHex(r[1]),r[2],r[3],...cwHex(r[4]),...cwHex(r[5]),r[6],r[7]||2.6,r[8]||.006]);CW.Dt=cwTabs(CWDU[k],CWDU[k+'b'],r=>r.slice(1));}REALU.ibl.w=1.6;NXG.on=false;nxDefs();groundMesh=null;
  for(const q of D.mats){if(!q.nv)continue;const at={position:[q.p,4,false],normal:[q.n,4,true],color:[q.c,4,true],aK:[q.k,4,true],aL:[q.l,4,true],aD:[q.d,4,true]},ix=new THREE.BufferAttribute(q.nv>65535?q.i:new Uint16Array(q.i),1),A={};for(const n in at)A[n]=new THREE.BufferAttribute(at[n][0],at[n][1],at[n][2]);
    const J={q,M:[],E:[],k:0,e:0,add(L){const g=new THREE.BufferGeometry();for(const n in A)g.setAttribute(n,A[n]);g.setIndex(ix);g.boundingSphere=new THREE.Sphere(new V3(),1e5);const m=new THREE.Mesh(g,cwMat(q.m));m.position.set(...D.c0);m.scale.setScalar(D.sc);m.updateMatrix();m.matrixAutoUpdate=false;m.updateMatrixWorld(true);m.frustumCulled=false;m.visible=false;m.renderOrder=[1,2,0,3,0,1,2][q.m];m.userData.vrGlow=q.m===3||q.m===5;m.userData.cw=[q,L.length];worldGroup.add(m);if(VR.on)CW.lt.push(m);L.push(m);return m;}};
    for(let j=0;j<4;j++)J.add(J.M);if(q.eg)for(let j=0;j<4;j++)J.add(J.E);CW.J.push(J);if(q.m===1)groundMesh=J.M[0];}
  // 区画の表：どの道か、箱のまん中。卵の区切り（1 区画を 4 つ）のまん中
  {const n=D.nc,l=CW.cl=new Uint8Array(n),m=CW.cm=new Float32Array(n*3),e=CW.ce=new Float32Array(n*12);D.lan.forEach((q,k)=>{const c0=q[8],w=q[9]-c0;for(let c=c0;c<q[9];c++){l[c]=k;for(let i=0;i<3;i++)m[c*3+i]=(D.bb[c][i]+D.bb[c][i+3])/2;for(let i=0;i<4;i++){const p=cwLane(k,(c-c0+(i+.5)/4)/w);e.set([p.x,p.y+2,p.z],(c*4+i)*3);}}});CW.st=new Uint8Array(n);CW.sn=new Uint8Array(n);CW.se=new Int8Array(n*4);CW.sf=new Int8Array(n*4);}
  const halo=[];for(const [x,y,z,r,g,b,I,R] of D.lit){const q=clamp(Math.sqrt(I)/2.6,1.5,12);UG.src.push({x,y,z,c:[r,g,b],k:I/(q*q),r:q,r2:q*q});const k=Math.min(.09,.010+.0011*I);if(I>8&&R<2.6)halo.push([x,y,z,Math.min(7,1+R*2.2+Math.sqrt(I)*.12),[r*k,g*k,b*k]]);}
  const H=cvHalo(halo);if(H)worldGroup.add(H);UG.sp=null;worldGroup.add(CW.sp=cwDust(MOB?170:320));for(let k=0;k<2;k++){const L=new THREE.PointLight(0xffffff,0,30.5,1.7);L.userData.realLin=true;worldGroup.add(L);UG.F.push({L,s:null,k:0});}
  CW.wt=D.mats.some(q=>q.m===6&&q.nv>0);if(CW.wt)WTU.r=1;if(D.fall&&D.fall.length)cwFalls(D.fall,[.30,.42,.52]);if(D.sun&&D.sun.length)cwBeams(D.sun);
  cwWorms(D);cwSetup(D);cwlMake(D);CW.c=-1;CW.r=null;CW.n0=3;scene.onBeforeRender=cwRen;}
function cwRen(_,__,cam){cwCull(cam);} // ここに置く（上の式の中に書くと、形の一式 D を、次の街へ行ったあとも持ったままになる）
// VR で描いている間は、街の一覧が CULL.live に入れかわっている。その間に足した形は、次のコマで、もとの一覧にも入れる（街を片づけるときに、いっしょに消えるように）
function cwLate(){for(const m of CW.lt)if(m.parent===worldGroup&&!worldGroup.children.includes(m)){worldGroup.children.push(m);VW.seen.add(m);}CW.lt.length=0;}
function cwFrame(){const C=CAVE,D=CW.D;if(CW.lt.length)cwLate();cwTick();cwlFrame();CWPX.value=renderer.domElement.height*.5*(VR.on?1.1:camera.projectionMatrix.elements[5]);if(CW.W)CWM[8].uniforms.f.value=scene.fog.far;cwEnv(C.near(P.pos.x,P.pos.z));const r=C.near(camera.position.x,camera.position.z);cwDustT(r);const q=D.lan[r.l],n=q[9]-q[8];CW.r=q[8]+clamp(Math.floor((r.u-q[2])/q[3]*n),0,n-1);}
// カメラのいる所から見える区画の一覧。8m 角のますごとの表（D.see）を使う。表に無い所と、前の形のデータでは、区画ごとの、広めの表（D.vis）
function cwMieru(D,x,z,c){const q=D.see;if(q){const i=Math.floor((x-q.x)/q.s),j=Math.floor((z-q.z)/q.s);if(i>=0&&j>=0&&i<q.w&&j<q.h){const k=q.g[j*q.w+i];if(k)return q.v[k-1];}}return D.vis[c];}
// 描く直前に、画面に入る区画だけにしぼる（照準器の中など、別のカメラで描くときも、そのカメラで決める）。カメラの所から見える区画（cwMieru）のうち、もやの中と、画面の外を除く。
// 近く（細かい形）は 32m まで（のぞいて大きく見ているときは、その分だけ遠くまで）。続いている区画は 1 回で描き、近い順に並べる。卵は 5m ごとに、近く・中ほど・遠くの 3 通り
// 始めの数コマ（VR は、出撃の読み込みの終わりの VR.warm の間）は、奥で初めて見える物の計算式も作っておくため、全部の材質を少しだけ描く。材質を足したら t/chikavr.mjs
const _cwm=new THREE.Matrix4(),_cwf=new THREE.Frustum(),_cwb=new THREE.Box3(),_cwL=[];
function cwCull(cam){const D=CW.D,c0=CW.r;if(c0===null||!CAVE||CAVE.cw!==D)return;const n=D.nc,me=cam.matrixWorld.elements,x=me[12],y=me[13],z=me[14],zk=clamp(cam.projectionMatrix.elements[5]*(VR.on?1.7:1)/1.73,1,3),nr=32*zk,fr=scene.fog.far*1.2+10,e0=12.5*zk,e1=47*zk,S=CW.sn,T=CW.st,F=CW.sf,E=CW.se,cl=CW.cl,cm=CW.cm,ce=CW.ce,eg=D.egg.n>0,w=VR.warm>0||CW.n0>0&&CW.n0-->0,w0=CW.nw;CW.nw=w;
  _cwm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);_cwf.setFromProjectionMatrix(_cwm);S.fill(0);const V=cwMieru(D,x,z,c0);
  for(let i=0;i<V.length;i+=2)for(let c=V[i];c<=V[i+1];c++){const b=D.bb[c],u=Math.max(b[0]-x,0,x-b[3]),v=Math.max(b[1]-y,0,y-b[4]),t=Math.max(b[2]-z,0,z-b[5]),d=Math.sqrt(u*u+v*v+t*t);if(d>fr)continue;_cwb.min.set(b[0],b[1],b[2]);_cwb.max.set(b[3],b[4],b[5]);if(_cwf.intersectsBox(_cwb))S[c]=d<=nr?1:2;}
  let ch=w||w0||CW.c!==V;for(let c=0;c<n;c++){if(S[c]!==T[c]){T[c]=S[c];ch=true;}if(eg)for(let i=c*4;i<c*4+4;i++){let q=-1;if(S[c]){const d=Math.hypot(ce[i*3]-x,ce[i*3+1]-y,ce[i*3+2]-z);q=d<e0?0:d<e1?1:2;}if(E[i]!==q){E[i]=q;ch=true;}}}if(!ch)return;CW.c=V;
  // 続いている区画のまとまり R：[始まり, 終わり, 1 近く 2 遠く, 逆の順に描くか, 近さ]
  const R=_cwL;R.length=0;const ds=c=>Math.hypot(cm[c*3]-x,cm[c*3+1]-y,cm[c*3+2]-z);for(let a=0;a<n;a++){if(!T[a])continue;let b=a;while(b+1<n&&T[b+1]===T[a]&&cl[b+1]===cl[a])b++;const p=ds(a),q=ds(b);R.push([a,b,T[a],q<p,Math.min(p,q)]);a=b;}R.sort((a,b)=>a[2]-b[2]||a[4]-b[4]);
  for(const J of CW.J){const q=J.q;let k=0;const put=(L,u,v)=>{const m=L[k]||J.add(L);k++;m.visible=true;m.geometry.setDrawRange(u,v-u);};
    for(const [a,b,t,rv] of R){const l=t===1?q.l0:q.l1,Q=t===1?q.q0:q.q1;if(l[b+1]<=l[a])continue;if(rv&&Q)put(J.M,Q[b],Q[a]+l[a+1]-l[a]);else put(J.M,l[a],l[b+1]);}
    if(!k&&w)put(J.M,0,3);for(let i=k;i<J.M.length;i++)J.M[i].visible=false;
    if(q.eg){k=0;const G=q.eg,K=G.k;let s=-2,u=0,v=0;for(let i=0;i<=n*4;i++){if(i<n*4&&K[i+1]===K[i])continue;const t=i<n*4?E[i]:-2;if(t!==s){if(s>=0)put(J.E,G.s[s]+K[u]*G.n[s],G.s[s]+K[v]*G.n[s]);s=t;u=i;}v=i+1;}for(let i=k;i<J.E.length;i++)J.E[i].visible=false;}}}
