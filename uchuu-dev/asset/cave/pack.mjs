// 地下ステージ：cave.c の書き出し（.raw）を、区画と材質ごとに分け、面を減らして、ゲームの読む形（gzip）にする
// node pack.mjs 入力.raw 出力.bin   （meshoptimizer は npm の物。NM=置き場）
import fs from 'fs';import zlib from 'zlib';import {createRequire} from 'module';
const NM=process.env.NM||'/tmp/npmt/node_modules/',{MeshoptSimplifier:S}=await import(NM+'meshoptimizer/meshopt_simplifier.js'),{MeshoptEncoder:EC}=await import(NM+'meshoptimizer/meshopt_encoder.js');await S.ready;await EC.ready;
const [,,fi,fo]=process.argv,buf=fs.readFileSync(fi),H=new Int32Array(buf.buffer,buf.byteOffset,8),[,nv,nt,NF,NL]=H;let o=32;
const F=(n)=>{const a=new Float32Array(buf.buffer.slice(buf.byteOffset+o,buf.byteOffset+o+n*4));o+=n*4;return a;},I=(n)=>{const a=new Int32Array(buf.buffer.slice(buf.byteOffset+o,buf.byteOffset+o+n*4));o+=n*4;return a;};
const A=F(nv*19),SS=F(nv),IX=I(nt*3),MT=new Uint8Array(buf.buffer.slice(buf.byteOffset+o,buf.byteOffset+o+nt));o+=nt+3&~3;const FS=F(NF*6),LT=F(NL*8),CP=F(64),[nfa]=I(1),FA=F(nfa*7),[hx,hz]=I(2),[hx0,hz0]=F(2),HG=F(hx*hz),[ww,wh]=I(2),[wx0,wz0]=F(2),U8=n=>{const a=new Int8Array(buf.buffer.slice(buf.byteOffset+o,buf.byteOffset+o+n));o+=n+3&~3;return a;},WG=U8(ww*wh),[bx,by,bz,bn]=I(4),[gx,gy,gz_,gv]=F(4),BI=new Int16Array(U8(bx*by*bz*2).buffer),BT=U8(729*bn);
const PL=FS[(NF-1)*6+3],CL=+(process.env.CL||40),NC=Math.max(1,Math.round(PL/CL)),chOf=s=>Math.min(NC-1,Math.max(0,Math.floor(s/PL*NC)));
const MS=[0,1,2,4,6],E0=+(process.env.E0||.045),E1=+(process.env.E1||.28);
// 材質 → 区画 → 三角形
const G=MS.map(()=>Array.from({length:NC},()=>[]));
for(let t=0;t<nt;t++){const a=IX[t*3],b=IX[t*3+1],c=IX[t*3+2],m=MS.indexOf(MT[t]);G[m][chOf((SS[a]+SS[b]+SS[c])/3)].push(a,b,c);}
let bb=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=0;i<nv;i++)for(let k=0;k<3;k++){bb[k]=Math.min(bb[k],A[i*19+k]);bb[k+3]=Math.max(bb[k+3],A[i*19+k]);}
const SC=Math.max(bb[3]-bb[0],bb[4]-bb[1],bb[5]-bb[2])/65500,C0=[0,1,2].map(k=>(bb[k]+bb[k+3])/2);
const out={mats:[]},parts=[];let tot=[0,0,0];
for(let m=0;m<MS.length;m++){const V=[],L0=[],L1=[],R0=[0],R1=[0];let base=0;
  for(let c=0;c<NC;c++){const T=G[m][c];if(!T.length){R0.push(L0.length);R1.push(L1.length);continue;}const mp=new Map(),vs=[];const idx=new Uint32Array(T.length);for(let i=0;i<T.length;i++){let j=mp.get(T[i]);if(j===undefined){mp.set(T[i],j=vs.length);vs.push(T[i]);}idx[i]=j;}
    const n=vs.length,P=new Float32Array(n*3),Q=new Float32Array(n*7);for(let i=0;i<n;i++){const a=vs[i]*19;for(let k=0;k<3;k++){P[i*3+k]=A[a+k];Q[i*7+k]=A[a+3+k];}const l=x=>Math.log2(.03+Math.max(0,x));Q[i*7+3]=l(A[a+13]);Q[i*7+4]=l(A[a+14]);Q[i*7+5]=l(A[a+15]);Q[i*7+6]=A[a+9]+A[a+11];}
    const w=[.9,.9,.9,.42,.42,.42,.3],go=(e,r)=>{if(m>2)return idx;const t=Math.max(12,Math.floor(idx.length*r/3)*3);return S.simplifyWithAttributes(idx,P,3,Q,7,w.map(v=>v*(e<.1?.16:.5)),null,t,e,['LockBorder','ErrorAbsolute'])[0];};
    let a=go(E0,.02),b=go(E1,.02);if(b.length>a.length)b=a;
    // 使う点だけを残して、並べ直す
    const used=new Int32Array(n).fill(-1);const all=new Uint32Array(a.length+b.length);all.set(a);all.set(b,a.length);
    const [re,cnt]=EC.reorderMesh(all.slice(0,a.length),true,true);const ord=new Array(cnt);const A2=new Uint32Array(a.length);const r0=all.slice(0,a.length);EC.reorderMesh(r0,true,true);
    // reorderMesh は番号を書きかえるので、もとの点との対応は、自分で作る
    {let k=0;const S0=a.slice();const q=EC.reorderMesh(S0,true,true);const rm=q[0];for(let i=0;i<n;i++)if(rm[i]!==0xffffffff&&rm[i]<q[1])used[i]=rm[i];let nn=q[1];const B=b.map(i=>{if(used[i]<0)used[i]=nn++;return used[i];});const inv=new Int32Array(nn);for(let i=0;i<n;i++)if(used[i]>=0)inv[used[i]]=i;
      for(const i of S0)L0.push(base+i);for(const i of B)L1.push(base+i);for(let i=0;i<nn;i++)V.push(vs[inv[i]]);base+=nn;}
    R0.push(L0.length);R1.push(L1.length);}
  const n=V.length,pos=new Int16Array(n*4),nr=new Int8Array(n*4),co=new Uint8Array(n*4),kk=new Uint8Array(n*4),li=new Uint8Array(n*4),di=new Int8Array(n*4),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),r8=v=>cl(Math.round(v*255),0,255);
  for(let i=0;i<n;i++){const a=V[i]*19;for(let k=0;k<3;k++){pos[i*4+k]=Math.round((A[a+k]-C0[k])/SC);nr[i*4+k]=Math.round(cl(A[a+3+k],-1,1)*127);co[i*4+k]=r8(A[a+6+k]/2);di[i*4+k]=Math.round(cl(A[a+16+k],-1,1)*127);}co[i*4+3]=255;
    if(MS[m]===6){kk[i*4]=r8(A[a+9]);kk[i*4+1]=r8(A[a+10]);}else if(MS[m]===2){kk[i*4]=r8(A[a+9]/8);kk[i*4+1]=r8((A[a+10]+1.5)/3.5);}else{kk[i*4]=r8((A[a+9]+1.5)/3.5);kk[i*4+1]=r8(A[a+10]/2);}kk[i*4+2]=r8(A[a+11]);kk[i*4+3]=r8(A[a+12]);
    const L=[A[a+13],A[a+14],A[a+15]].map(v=>Math.max(0,v)),mx=Math.max(...L,1e-4),M=Math.ceil(cl(Math.sqrt(mx/12),1/255,1)*255)/255;for(let k=0;k<3;k++)li[i*4+k]=r8(L[k]/(M*M*12));li[i*4+3]=Math.round(M*255);}
  const id=new Uint32Array([...L0,...L1]);out.mats.push({m:MS[m],nv:n,ni:id.length,l0:R0,l1:R1.map(v=>v+L0.length)});parts.push(pos,nr,co,kk,li,di,id);tot[0]+=n;tot[1]+=L0.length/3;tot[2]+=L1.length/3;console.log('材質',MS[m],'もと',G[m].reduce((a,b)=>a+b.length/3,0),'近く',L0.length/3,'遠く',L1.length/3,'点',n);}
// 道（2m ごと）と明かり
const st=4,N=Math.floor((NF-1)/st)+1,path=[];for(let i=0;i<N;i++){const k=Math.min(NF-1,i*st)*6;path.push(...[0,1,2,3,4,5].map(j=>+FS[k+j].toFixed(3)));}
out.path=path;out.fall=Array.from({length:nfa},(_,i)=>Array.from(FA.slice(i*7,i*7+7),v=>+v.toFixed(2)));out.cp=Array.from(CP).filter((v,i)=>i===0||v>0).map(v=>+v.toFixed(1));out.L=PL;out.nc=NC;out.sc=SC;out.c0=C0;out.lit=Array.from({length:NL},(_,i)=>Array.from(LT.slice(i*8,i*8+8),v=>+v.toFixed(2)));
// 床の高さ（1m ごと、1cm きざみ）
{const w=(hx+1)>>1,h=(hz+1)>>1,g=new Int16Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)g[j*w+i]=Math.round(HG[j*2*hx+i*2]*100);out.hg=[w,h,hx0,hz0,1];parts.push(g);}
out.wg=[ww,wh,wx0,wz0,.5];parts.push(WG);out.bg=[bx,by,bz,bn,gx,gy,gz_,gv];parts.push(BI,BT);
const js=Buffer.from(JSON.stringify(out)),pad=Buffer.alloc((8-(js.length+8)%8)%8,32),hd=Buffer.alloc(8);hd.writeUInt32LE(0x31565643,0);hd.writeUInt32LE(js.length+pad.length,4);
const raw=Buffer.concat([hd,js,pad,...parts.map(p=>{const b=Buffer.from(p.buffer,p.byteOffset,p.byteLength);return b.length%4?Buffer.concat([b,Buffer.alloc(4-b.length%4)]):b;})]),gz=zlib.gzipSync(raw,{level:9});fs.writeFileSync(fo,gz);
console.log('点',tot[0],'三角 近く',tot[1],'遠く',tot[2],'区画',NC,'大きさ',(raw.length/1e6).toFixed(2),'→',(gz.length/1e6).toFixed(2),'MB');
