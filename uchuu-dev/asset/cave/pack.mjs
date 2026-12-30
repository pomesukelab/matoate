// 地下ステージ：cave.c の書き出し（.raw）を、区画と材質ごとに分け、面を減らして、ゲームの読む形にする
// node pack.mjs 入力.raw 出力.bin   （meshoptimizer は npm の物。NM=置き場）
// 縮め方：となりの三角形と共有する辺を番号で書き、点の値は、その辺から先を予想して、ずれだけを書く。最後に gzip。読むのは part_cw.js の cwRead
import fs from 'fs';import zlib from 'zlib';
const NM=process.env.NM||'/tmp/npmt/node_modules/',{MeshoptSimplifier:S}=await import(NM+'meshoptimizer/meshopt_simplifier.js'),{MeshoptEncoder:EC}=await import(NM+'meshoptimizer/meshopt_encoder.js');await S.ready;await EC.ready;
const [,,fi,fo]=process.argv,buf=fs.readFileSync(fi),H=new Int32Array(buf.buffer,buf.byteOffset,8),[,nv,nt,NF,NL,N0,NEG,NSN]=H;let o=32;
const cut=n=>{const a=buf.buffer.slice(buf.byteOffset+o,buf.byteOffset+o+n);o+=n+3&~3;return a;},F=n=>new Float32Array(cut(n*4)),I=n=>new Int32Array(cut(n*4)),B8=n=>new Int8Array(cut(n));
const A=F(nv*19),SS=F(nv),IX=I(nt*3),MT=new Uint8Array(cut(nt)),FS=F(NF*8),[NLN]=I(1),LA=Array.from({length:NLN},()=>F(10)),LT=F(NL*8),CP=F(64),[nfa]=I(1),FA=F(nfa*10),SN=F(NSN*13),[hx,hz]=I(2),[hx0,hz0]=F(2),HG=F(hx*hz),[ww,wh]=I(2),[wx0,wz0]=F(2),WG=B8(ww*wh),WE=B8(ww*wh),[dw,dh]=I(2),DM=new Uint8Array(cut(dw*dh)),[bx,by,bz,bn]=I(4),[gx,gy,gz_,gv]=F(4),BI=new Int16Array(cut(bx*by*bz*2)),BT=B8(729*bn),EGG=F(NEG*24),[EGV,ENV]=I(2),EGP=F(EGV*ENV*3),EI1=I(I(1)[0]),EI2=I(I(1)[0]),NW=LA.reduce((n,l)=>n+Math.floor((l[1]-l[0])/4)+1,0),WAY=F(NW*3),[NWM]=I(1),WM=F(NWM*4),[VNC]=I(1),VIS=new Uint8Array(cut(VNC*VNC)),[sgw,sgh]=I(2),[sgx,sgz,sgs]=F(3),SGO=new Uint8Array(cut(sgw*sgh)),SGB=new Uint8Array(cut(sgw*sgh*VNC)),[NDR]=I(1),DR=F(NDR*4);
if(H[0]!==0x43415632||o!==buf.length)throw new Error('読む長さが合いません '+o+' / '+buf.length);
// 道の表 LA：[点の始まり, 終わり, 番号の始まり, 長さ, もとの道のどこからどこまで（2 つ）, つながる道（2 つ）, 区画の始まり, 終わり]。番号 u は、道ごとに 100 ずつあけて、続けて付けてある
const PL=LA[0][3],NC=VNC,laneOf=u=>{let l=0;while(l<NLN-1&&u>LA[l+1][2]-50)l++;return l;},chF=u=>{const l=LA[laneOf(u)],n=l[9]-l[8];return l[8]+Math.min(n-1e-4,Math.max(0,(u-l[2])/l[3]*n));},chOf=u=>Math.floor(chF(u)),mid=(a,b,c)=>Math.max(Math.min(a,b),Math.min(Math.max(a,b),c));
const MS=[0,1,2,3,4,5,6],E0=+(process.env.E0||.06),E1=+(process.env.E1||.40),K0=(process.env.K0||'1,3,6').split(',').map(Number),K1=(process.env.K1||'1,1.6,2.5').split(',').map(Number),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),r8=v=>cl(Math.round(v*255),0,255);
// 卵の三角形は書かない（場所の一覧から、読むときに作る）
const EG=new Uint8Array(nt);for(let i=0;i<NEG;i++){const a=EGG[i*24+14];for(let t=a;t<a+EI2.length/3;t++)EG[t]=1;}
// 材質 → 区画 → 三角形 [岩の壁と床, 置いた物（弾が当たる）, 置いた物（当たらない）]
const G=MS.map(()=>Array.from({length:NC},()=>[[],[],[]]));
for(let t=0;t<nt;t++){if(EG[t])continue;const a=IX[t*3],b=IX[t*3+1],c=IX[t*3+2],m=MS.indexOf(MT[t]&7);G[m][chOf(mid(SS[a],SS[b],SS[c]))][t<N0?0:MT[t]&64?2:1].push(a,b,c);}
const bb=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=0;i<nv;i++)for(let k=0;k<3;k++){bb[k]=Math.min(bb[k],A[i*19+k]);bb[k+3]=Math.max(bb[k+3],A[i*19+k]);}
const SC=Math.max(bb[3]-bb[0],bb[4]-bb[1],bb[5]-bb[2])/65500,C0=[0,1,2].map(k=>(bb[k]+bb[k+3])/2);
const parts=[],sz={};const put=(name,a)=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);parts.push(b);sz[name]=(sz[name]||0)+b.length;(put.L=put.L||[]).push([name,b]);};
// ---- 1 つの点の値を 21 の数にする：場所 3（16 ビット）、向き 2、色 3、K 4、光の明るさと色 3、光の向き 3
const LN=(x)=>cl(Math.round((Math.log2(Math.max(x,1e-4))+7)/12*255),0,255); // 明るさ：2^-7〜2^5
function quant(i,m,O,w){const a=i*19;for(let k=0;k<3;k++)O[w+k]=cl(Math.round((A[a+k]-C0[k])/SC),-32767,32767);
  let x=A[a+3],y=A[a+4],z=A[a+5];const l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=l;y/=l;z/=l;if(y<0){const u=x;x=(1-Math.abs(z))*(x<0?-1:1);z=(1-Math.abs(u))*(z<0?-1:1);}O[w+3]=cl(Math.round(x*127)+128,0,255);O[w+4]=cl(Math.round(z*127)+128,0,255);
  for(let k=0;k<3;k++)O[w+5+k]=r8(A[a+6+k]/2);
  if(m===3||m>4){O[w+8]=r8(A[a+9]);O[w+9]=r8(A[a+10]);}else if(m===2){O[w+8]=r8(A[a+9]/8);O[w+9]=r8((A[a+10]+1.5)/3.5);}else{O[w+8]=r8((A[a+9]+1.5)/3.5);O[w+9]=r8(A[a+10]/2);}O[w+10]=r8(A[a+11]);O[w+11]=r8(A[a+12]);
  const r=Math.max(0,A[a+13]),g=Math.max(0,A[a+14]),b=Math.max(0,A[a+15]),q=r+g+b;O[w+12]=LN(q);O[w+13]=q<1e-4?85:r8(r/q);O[w+14]=q<1e-4?85:r8(b/q);
  for(let k=0;k<3;k++)O[w+15+k]=cl(Math.round(A[a+16+k]*20)+20,0,40);}
// 歩ける所からの遠さ（2m ます。水平にいちばん近い、歩ける所の床から）。遠い岩ほど、大きいずれを許して、三角形を減らす
const DW=ww+3>>2,DH=wh+3>>2,DS=new Int32Array(DW*DH).fill(-1),DP=[];for(let j=0;j<DH;j++)for(let i=0;i<DW;i++){let n=0,x=0,z=0;for(let v=0;v<4;v++)for(let u=0;u<4;u++){const a=i*4+u,b=j*4+v;if(a<ww&&b<wh&&WG[b*ww+a]>2){n++;x+=a;z+=b;}}if(n){x=wx0+x/n*.5;z=wz0+z/n*.5;DS[j*DW+i]=DP.length;DP.push([x,HG[cl(Math.round((z-hz0)*2),0,hz-1)*hx+cl(Math.round((x-hx0)*2),0,hx-1)],z]);}}
{const g=(i,j,a,b)=>{if(a<0||b<0||a>=DW||b>=DH)return;const s=DS[b*DW+a];if(s<0)return;const o=j*DW+i,t=DS[o],x=wx0+i*2+.75,z=wz0+j*2+.75,f=q=>(DP[q][0]-x)**2+(DP[q][2]-z)**2;if(t<0||f(s)<f(t))DS[o]=s;};
  for(let r=0;r<2;r++){for(let j=0;j<DH;j++){for(let i=0;i<DW;i++){g(i,j,i-1,j);g(i,j,i-1,j-1);g(i,j,i,j-1);g(i,j,i+1,j-1);}for(let i=DW-1;i>=0;i--)g(i,j,i+1,j);}for(let j=DH-1;j>=0;j--){for(let i=DW-1;i>=0;i--){g(i,j,i+1,j);g(i,j,i+1,j+1);g(i,j,i,j+1);g(i,j,i-1,j+1);}for(let i=0;i<DW;i++)g(i,j,i-1,j);}}}
const farW=(x,y,z)=>{const s=DS[cl(Math.floor((z-wz0)/2),0,DH-1)*DW+cl(Math.floor((x-wx0)/2),0,DW-1)];if(s<0)return 99;const p=DP[s];return Math.hypot(Math.max(0,Math.hypot(x-p[0],z-p[2])-1.4),Math.max(0,y-p[1]-2,p[1]-y));};
const NQ=18,out={v:3,mats:[]};let tot=[0,0,0];
for(let m=0;m<MS.length;m++){const V=[],T=[];let base=0;const R0=[0],R1=[0],D0=[];let n0=0,n1=0; // T：書く順番の三角形（区画ごとに、近く：壁・物・当たらない物、遠く）
  for(let c=0;c<NC;c++){const q=G[m][c],mp=new Map(),vs=[],J=q.map(L=>{const x=new Uint32Array(L.length);for(let i=0;i<L.length;i++){let j=mp.get(L[i]);if(j===undefined){mp.set(L[i],j=vs.length);vs.push(L[i]);}x[i]=j;}return x;});if(!vs.length){R0.push(n0);R1.push(n1);D0.push([0,0]);continue;}
    const n=vs.length,P=new Float32Array(n*3),Q=new Float32Array(n*7),l=x=>Math.log2(.03+Math.max(0,x));for(let i=0;i<n;i++){const a=vs[i]*19;for(let k=0;k<3;k++){P[i*3+k]=A[a+k];Q[i*7+k]=A[a+3+k];}Q[i*7+3]=l(A[a+13]);Q[i*7+4]=l(A[a+14]);Q[i*7+5]=l(A[a+15]);Q[i*7+6]=A[a+9]+A[a+11];}
    if(MS[m]>4)for(let i=0;i<n;i++){const a=vs[i]*19;for(let k=0;k<4;k++)Q[i*7+k]=A[a+9+k]*(k===2?3:1);Q[i*7+4]=Q[i*7+5]=Q[i*7+6]=0;}
    const w=[.9,.9,.9,.42,.42,.42,.3],g1=(x,e)=>{if(x.length<36)return x;const t=Math.max(12,Math.floor(x.length*.02/3)*3);return S.simplifyWithAttributes(x,P,3,Q,7,w.map(v=>v*Math.min(.6,.1+e)),null,t,e,['LockBorder','ErrorAbsolute'])[0];};
    const go=(x,e,K)=>{if(MS[m]===4||MS[m]===3||!x.length)return x;if(MS[m]>2)return g1(x,e);const B=[[],[],[]];for(let t=0;t<x.length;t+=3){const i=x[t]*3,j=x[t+1]*3,k=x[t+2]*3,d=farW((P[i]+P[j]+P[k])/3,(P[i+1]+P[j+1]+P[k+1])/3,(P[i+2]+P[j+2]+P[k+2])/3);B[d<14?0:d<30?1:2].push(x[t],x[t+1],x[t+2]);}
      const R=B.map((b,i)=>b.length?g1(Uint32Array.from(b),e*K[i]):b),o=new Uint32Array(R[0].length+R[1].length+R[2].length);let q=0;for(const r of R){o.set(r,q);q+=r.length;}return o;};
    // 光る物・溶岩・水（2・5・6）は、遠くも近くと同じ形にする（形が変わると、近づいたときに、もようが飛んで見える。増えるのは、画面に出ない分も入れて、作戦 14 で 2.5 万枚、13 で 8 千枚、15 で 3 千枚）
    const a=J.map(x=>go(x,E0,K0)),all=new Uint32Array(J[0].length+J[1].length+J[2].length);let k=0;for(const x of J){all.set(x,k);k+=x.length;}const na=a[0].length+a[1].length+a[2].length,lt=MS[m]===2||MS[m]>4;let b=lt?all:go(all,E1,K1);if(lt||b.length>na){b=new Uint32Array(na);k=0;for(const x of a){b.set(x,k);k+=x.length;}}
    // 三角形の順番を、点の使い回しがきくように直す（点の番号は、書くときに出てきた順）
    for(const x of [...a,b]){if(x.length){const s=x.slice(),nn=n;const rm=EC.reorderMesh(s,true,true)[0];const iv=new Uint32Array(nn);for(let i=0;i<nn;i++)if(rm[i]!==0xffffffff)iv[rm[i]]=i;for(let i=0;i<s.length;i++)s[i]=iv[s[i]];T.push(Uint32Array.from(s,i=>vs[i]));}else T.push(x);}
    n0+=na;n1+=b.length;R0.push(n0);R1.push(n1);D0.push([a[0].length,a[1].length]);}
  // ---- 三角形と点を書く
  const num=new Map(),code=[],ext=[],vq=[],XP=[],XM=[],eb=new Int32Array(48).fill(-1),vb=new Int32Array(16).fill(-1);let ep=0,vp=0,nx=0;const Qv=[];
  const vi=v=>{while(v>127){ext.push(v&127|128);v>>=7;}ext.push(v);},val=i=>Qv[i];
  const neu=(g,x,y,z)=>{const O=new Array(NQ);quant(g,MS[m],O,0);Qv.push(O);V.push(g);const p=new Array(NQ);if(x<0)p.fill(0);else if(y<0)for(let k=0;k<NQ;k++)p[k]=Qv[x][k];else for(let k=0;k<NQ;k++)p[k]=k<3&&z>=0?Qv[x][k]+Qv[y][k]-Qv[z][k]:Qv[x][k]+Qv[y][k]>>1;for(let k=0;k<NQ;k++)(k<3?XP:XM)[k<3?k:k-3]??=[],(k<3?XP[k]:XM[k-3]).push(O[k]-p[k]);return nx++;};
  const pe=(a,b,c)=>{eb[ep*3]=a;eb[ep*3+1]=b;eb[ep*3+2]=c;ep=ep+1&15;},pv=a=>{vb[vp]=a;vp=vp+1&15;};
  const idx=g=>{const q=num.get(g);return q===undefined?-1:q;};
  for(const L of T)for(let t=0;t<L.length;t+=3){const g=[L[t],L[t+1],L[t+2]],i=g.map(idx);let bs=-1,rt=0;for(let d=0;d<15&&bs<0;d++){const e=(ep-1-d&15)*3;if(eb[e]<0)continue;for(let r=0;r<3;r++)if(i[r]===eb[e]&&i[(r+1)%3]===eb[e+1]){bs=d;rt=r;break;}}
    if(bs>=0){const x=i[rt],y=i[(rt+1)%3],gz=g[(rt+2)%3];let z=i[(rt+2)%3];const op=eb[(ep-1-bs&15)*3+2];let lo=15;if(z<0){lo=0;z=neu(gz,x,y,op);num.set(gz,z);pv(z);}else{for(let d=0;d<14;d++)if(vb[vp-1-d&15]===z){lo=d+1;break;}if(lo===15){vi(nx-1-z);pv(z);}}code.push(bs<<4|lo);pe(z,y,x);pe(x,z,y);}
    else{const w=[-1,-1,-1];code.push(0xf0);for(let k=0;k<3;k++){if(i[k]<0){const have=w.slice(0,k);w[k]=neu(g[k],k?have[k-1]:nx-1,k>1?have[k-2]:-1,-1);num.set(g[k],w[k]);ext.push(0);}else{w[k]=i[k];vi(nx-i[k]);}pv(w[k]);}pe(w[1],w[0],w[2]);pe(w[2],w[1],w[0]);pe(w[0],w[2],w[1]);}}
  const n=nx;put('三角',Uint8Array.from(code));put('番号',Uint8Array.from(ext));
  for(let k=0;k<3;k++){const lo=new Uint8Array(n),hi=new Uint8Array(n);for(let i=0;i<n;i++){let r=(XP[k][i]<<16>>16);r=(r<<1^r>>31)&65535;lo[i]=r;hi[i]=r>>8;}put('場所',lo);put('場所',hi);}
  for(let k=0;k<NQ-3;k++)put(['向き','向き','色','色','色','K','K','K','K','光','光','光','光の向き','光の向き','光の向き'][k],n?Uint8Array.from(XM[k],v=>v&255):new Uint8Array(0));
  out.mats.push({m:MS[m],nv:n,nt:code.length,nx:ext.length,l0:R0,l1:R1,d:D0});tot[0]+=n;tot[1]+=n0/3;tot[2]+=n1/3;console.log('材質',MS[m],'もと',G[m].reduce((a,b)=>a+b[0].length/3+b[1].length/3+b[2].length/3,0),'近く',n0/3,'遠く',n1/3,'点',n,'三角 1 枚',((code.length+ext.length)/Math.max(1,code.length)).toFixed(2));}
// ---- 卵：区画の順に並べる
{const KB=NC*4,L=Array.from({length:NEG},(_,i)=>i).map(i=>({i,c:Math.floor(chF(SS[EGG[i*24+13]])*4)})).sort((a,b)=>a.c-b.c||a.i-b.i),n=L.length,P=[0,1,2].map(()=>new Int16Array(n)),Q=Array.from({length:18},()=>new Uint8Array(n)),ec=new Array(KB+1).fill(0);for(let j=0;j<n;j++){const a=L[j].i*24,E=EGG;for(let k=0;k<3;k++)P[k][j]=Math.round((E[a+k]-C0[k])/SC);const s=E[a+6]<0?-1:1;for(let k=0;k<3;k++)Q[k][j]=Math.round(E[a+3+k]*s*127)+128;Q[3][j]=cl(Math.round(E[a+7]*60),1,255);for(let k=0;k<3;k++)Q[4+k][j]=r8(E[a+8+k]/2);Q[7][j]=E[a+12];
    for(let h=0;h<2;h++){const r=E[a+15+h*3],g=E[a+16+h*3],b=E[a+17+h*3],q=r+g+b;Q[8+h*3][j]=LN(q);Q[9+h*3][j]=q<1e-4?85:r8(r/q);Q[10+h*3][j]=q<1e-4?85:r8(b/q);}for(let k=0;k<3;k++)Q[14+k][j]=cl(Math.round(E[a+21+k]*20)+20,0,40);Q[17][j]=r8(E[a+11]);ec[L[j].c+1]=j+1;}
  for(let c=1;c<=KB;c++)ec[c]=Math.max(ec[c],ec[c-1]);for(const p of P)put('卵',p);for(const q of Q)put('卵',q);if(n%2);out.egg={n,c:ec,v:EGV,nv:ENV,i1:EI1.length,i2:EI2.length};const g=new Int16Array(EGV*ENV*3);for(let i=0;i<g.length;i++)g[i]=Math.round(EGP[i]*8000);put('卵',g);put('卵',Uint8Array.from(EI1));put('卵',Uint8Array.from(EI2));}
// ---- 道（2m ごと。もとの道、分かれ道の順）と明かり
const path=[];out.lan=[];{let i=0;for(const l of LA){const i0=i;for(let p=l[0];p<=l[1];p+=4,i++){const k=p*8;path.push(...[0,1,2,3,4,5,6].map(j=>+FS[k+j].toFixed(j===4||j===5?4:2)),+WAY[i*3].toFixed(1),+WAY[i*3+1].toFixed(1),+WAY[i*3+2].toFixed(1));}out.lan.push([i0,i,...l.slice(2)].map(v=>+v.toFixed(2)));}}
out.path=path;out.fall=Array.from({length:nfa},(_,i)=>Array.from(FA.slice(i*10,i*10+10),v=>+v.toFixed(2)));out.sun=Array.from({length:NSN},(_,i)=>Array.from(SN.slice(i*13,i*13+13),v=>+v.toFixed(3)));out.cp=Array.from(CP).filter((v,i)=>i===0||v>0).map(v=>+v.toFixed(1));out.L=+PL.toFixed(2);out.nc=NC;const iv=(B,c)=>{const o=[];for(let i=0;i<NC;i++)if(B[c*NC+i]&&!(i&&B[c*NC+i-1])){let e=i;while(e+1<NC&&B[c*NC+e+1])e++;o.push(i,e);}return o;};out.vis=Array.from({length:NC},(_,c)=>iv(VIS,c)); /* 区画ごとの、見える区画 [始まり, 終わり, …] */
/* 8m のますごとの、見える区画。g はますごとの番号（0 は無し）、v は番号ごとの一覧 */
{const M=new Map(),v=[],g=[];for(let c=0;c<sgw*sgh;c++){if(!SGO[c]){g.push(0);continue;}const L=iv(SGB,c),k=L.join();if(!M.has(k)){v.push(L);M.set(k,v.length);}g.push(M.get(k));}out.see={x:sgx,z:sgz,s:sgs,w:sgw,h:sgh,g,v};console.log('見える区画の表',v.length,'通り / ます',g.filter(q=>q).length);}
{const B=Array.from({length:NC},()=>[1e9,1e9,1e9,-1e9,-1e9,-1e9]),ad=(b,x,y,z,r)=>{b[0]=Math.min(b[0],x-r);b[1]=Math.min(b[1],y-r);b[2]=Math.min(b[2],z-r);b[3]=Math.max(b[3],x+r);b[4]=Math.max(b[4],y+r);b[5]=Math.max(b[5],z+r);};for(const g of G)g.forEach((q,c)=>q.forEach(L=>{for(const i of L)ad(B[c],A[i*19],A[i*19+1],A[i*19+2],.4);}));for(let i=0;i<NEG;i++){const a=i*24;ad(B[chOf(SS[EGG[a+13]])],EGG[a],EGG[a+1],EGG[a+2],3);}out.bb=B.map(b=>b.map(v=>+v.toFixed(1)));} /* 区画ごとの、入れ物の箱（画面に入らない区画を描かないため） */
out.drip=Array.from(DR,v=>+v.toFixed(1));out.sc=SC;out.c0=C0;out.lit=Array.from({length:NL},(_,i)=>Array.from(LT.slice(i*8,i*8+8),v=>+v.toFixed(2)));
// ---- 床の高さ（.5m ごと、1cm きざみ）。歩ける所の近くだけを細かく、ほかは 2m ごとの間を埋める。左・上・左上からの予想のずれを書く
const lor=(g,w,h)=>{const r=new Int16Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=j*w+i,a=i?g[o-1]:0,b=j?g[o-w]:0,c=i&&j?g[o-w-1]:0;r[o]=g[o]-(j?i?a+b-c:b:a);}return r;},two=(name,a)=>{const lo=new Uint8Array(a.length),hi=new Uint8Array(a.length);for(let i=0;i<a.length;i++){const r=(a[i]<<1^a[i]>>15)&65535;lo[i]=r;hi[i]=r>>8;}put(name,lo);put(name,hi);};
{const w=hx,h=hz,g=new Int16Array(w*h),nr=(i,j)=>{const a=cl(i,0,ww-1),b=cl(j,0,wh-1);return WG[b*ww+a]>-30;};for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(nr(i,j)){g[j*w+i]=Math.round(HG[j*w+i]*100);continue;}const a=i>>2<<2,b=j>>2<<2,a2=Math.min(w-1,a+4),b2=Math.min(h-1,b+4),u=a2>a?(i-a)/(a2-a):0,v=b2>b?(j-b)/(b2-b):0;g[j*w+i]=Math.round(((HG[b*w+a]*(1-u)+HG[b*w+a2]*u)*(1-v)+(HG[b2*w+a]*(1-u)+HG[b2*w+a2]*u)*v)*50)*2;}
  out.hg=[w,h,hx0,hz0,.5];two('床',lor(g,w,h));}
const lo8=(g,w,h)=>{const r=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=j*w+i,a=i?g[o-1]:0,b=j?g[o-w]:0,c=i&&j?g[o-w-1]:0;r[o]=g[o]-(j?i?a+b-c:b:a);}return r;};
out.wg=[ww,wh,wx0,wz0,.5];put('歩ける所',lo8(WG,ww,wh));{const d=new Int8Array(ww*wh);for(let i=0;i<d.length;i++)d[i]=WE[i]-WG[i];put('敵の所',lo8(d,ww,wh));}
// 置いた物の高さの地図：64×64 ます（9.6m 角）ごと。何も無い所は書かない
{const T=64,a=Math.ceil(dw/T),b=Math.ceil(dh/T),on=[],L=[];for(let j=0;j<b;j++)for(let i=0;i<a;i++){const g=new Uint8Array(T*T);let any=0;for(let v=0;v<T;v++)for(let u=0;u<T;u++){const x=i*T+u,z=j*T+v;if(x<dw&&z<dh)any|=g[v*T+u]=DM[z*dw+x];}if(any){on.push(j*a+i);L.push(lo8(g,T,T));}}out.dm=[T,a,b,wx0,wz0,.15,on.length];put('物の高さ',Uint16Array.from(on));for(const g of L)put('物の高さ',g);}
// 光る虫：近い物どうしを続けて並べる
{const L=Array.from({length:NWM},(_,i)=>i),k=i=>Math.floor(WM[i*4]/6)*4096+Math.floor(WM[i*4+2]/6);L.sort((a,b)=>k(a)-k(b)||a-b);out.wm=NWM;for(let q=0;q<3;q++)put('虫',Int16Array.from(L,i=>Math.round((WM[i*4+q]-C0[q])/SC)));put('虫',Uint8Array.from(L,i=>cl(Math.round(WM[i*4+3]*1000),1,255)));if(NWM&1)put('虫',new Uint8Array(1));}
// 岩までの距離：近くは 10cm、遠くは粗いきざみにして、箱の中で、となりからの予想のずれを書く
const dq=d=>{const a=Math.abs(d),s=d<0?-1:1;return s*Math.round(a<1?a*10:a<3?10+(a-1)*5:20+(Math.min(a,6.3)-3)*2.5);};
out.bg=[bx,by,bz,bn,gx,gy,gz_,gv];{const r=new Uint8Array(bx*by*bz*2),q=new Uint8Array(r.length/2);for(let i=0;i<q.length;i++)q[i]=BI[i]<0?-BI[i]:0;put('距離',q);const t=new Uint8Array(729*bn),w=new Int8Array(729);for(let b=0;b<bn;b++){for(let i=0;i<729;i++)w[i]=dq(BT[b*729+i]*.05);for(let k=0;k<9;k++)for(let j=0;j<9;j++)for(let i=0;i<9;i++){const g=(a,b,c)=>a<0||b<0||c<0?0:w[a+9*(b+9*c)],p=i&&j&&k?g(i-1,j,k)+g(i,j-1,k)+g(i,j,k-1)-g(i-1,j-1,k)-g(i-1,j,k-1)-g(i,j-1,k-1)+g(i-1,j-1,k-1):i&&j?g(i-1,j,k)+g(i,j-1,k)-g(i-1,j-1,k):i&&k?g(i-1,j,k)+g(i,j,k-1)-g(i-1,j,k-1):j&&k?g(i,j-1,k)+g(i,j,k-1)-g(i,j-1,k-1):i?g(i-1,j,k):j?g(i,j-1,k):k?g(i,j,k-1):0;t[(i+9*(j+9*k))*bn+b]=g(i,j,k)-p;}}put('距離',t);}
// 区画ごとの明るさ：道の床から 12m までの岩と床の、返ってくる光の強さ（対数の平均）。暗い所では、ゲームの方で目が慣れたように明るくする（part_cw.js の cwEye）
{const S=new Float64Array(NC),W=new Float64Array(NC),sm=(e,f,x)=>{x=cl((x-e)/(f-e),0,1);return x*x*(3-2*x);},fy=u=>{const q=LA[laneOf(u)];return FS[cl(Math.round(q[0]+(u-q[2])*2),q[0],q[1])*8+1];};
  for(let t=0;t<N0;t++){const m=MT[t]&7;if(m>1)continue;const a=IX[t*3]*19,b=IX[t*3+1]*19,c=IX[t*3+2]*19,u=SS[IX[t*3]],g=j=>(A[a+j]+A[b+j]+A[c+j])/3,h=g(1)-fy(u);if(h>12||h<-6)continue;const ux=A[b]-A[a],uy=A[b+1]-A[a+1],uz=A[b+2]-A[a+2],vx=A[c]-A[a],vy=A[c+1]-A[a+1],vz=A[c+2]-A[a+2],w=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)*(m?1:.7);
    let r=m?.05+.03*Math.min(1,g(11)*2):.045;r+=(.16-r)*Math.min(1,m?g(12)<.5?g(12)*2:0:g(11))*.86;r*=1-(m?.5:.4)*sm(.3,.8,g(10));r+=(.035-r)*sm(.3,.75,g(9));r*=g(6)*.3+g(7)*.59+g(8)*.11;const k=chOf(u);S[k]+=w*Math.log(.02+Math.max(0,20*r*(.3*g(13)+.59*g(14)+.11*g(15))));W[k]+=w;}
  out.ex=Array.from(S,(v,c)=>+Math.exp(v/(W[c]||1)).toFixed(3));}
const js=Buffer.from(JSON.stringify(out)),pad=Buffer.alloc((8-(js.length+8)%8)%8,32),hd=Buffer.alloc(8);hd.writeUInt32LE(0x32565643,0);hd.writeUInt32LE(js.length+pad.length,4);
const raw=Buffer.concat([hd,js,pad,...parts]),gz=[0,1].map(s=>zlib.gzipSync(raw,{level:9,memLevel:9,strategy:s})).sort((a,b)=>a.length-b.length)[0];fs.writeFileSync(fo,gz);
if(process.env.V){const z={};for(const [n,b] of put.L)z[n]=(z[n]||0)+zlib.gzipSync(b,{level:9,memLevel:9}).length;z.見出し=zlib.gzipSync(js,{level:9}).length;for(const k in z)console.log('  ',k,((sz[k]||js.length)/1e6).toFixed(2),'→',(z[k]/1e6).toFixed(3));}
console.log('点',tot[0],'卵',NEG,'三角 近く',tot[1]+NEG*EI2.length/3,'遠く',tot[2]+NEG*EI1.length/3,'区画',NC,'大きさ',(raw.length/1e6).toFixed(2),'→',(gz.length/1e6).toFixed(2),'MB');
