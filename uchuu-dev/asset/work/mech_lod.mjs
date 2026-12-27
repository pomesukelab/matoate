// 敵の機械の形を、ゲームで読む形（part_en.js の enGeo）に直す：/tmp/mech/<名前>.bin → 距離別の 4 段の面 → out/en/<名前>.bin
import fs from 'fs';import zlib from 'zlib';
const D=new URL('.',import.meta.url).pathname;globalThis.window=globalThis;(0,eval)(fs.readFileSync('/home/claude/uvr2/t/meshopt.js','utf8')+';globalThis.MOPT=MOPT;');const S=MOPT.MeshoptSimplifier;await S.ready;
const K={DRONE:[.60,.30],ROBOT:[.52,.27]},ER={DRONE:[.004,.018],ROBOT:[.004,.012]},UW=[2.,.8]; // UW: 絵のずれをどれだけ嫌うか
const ANK={ROBOT:{1:[.90,.46,.24],2:[-.90,.46,.24]}}; // 足首の位置。足は、脚を振っても地面と平らに保つ
// 足の部品を探す：つながっている面をまとめて、高さの中心が足首より低い物
function feet(M){const n=M.v,f=new Uint8Array(n),up=Int32Array.from({length:n},(_,i)=>i),at=new Map(),g=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i;};for(let i=0;i<n;i++){const q=M.P.subarray(i*4,i*4+4).join();if(at.has(q))up[g(i)]=g(at.get(q));else at.set(q,i);}for(let i=0;i<M.I.length;i+=3){up[g(M.I[i])]=g(M.I[i+1]);up[g(M.I[i])]=g(M.I[i+2]);}
  const lo=new Map(),hi=new Map(),y=i=>M.P[i*4+1]/32767*M.h.s+M.h.c[1];for(let i=0;i<n;i++){const r=g(i);lo.set(r,Math.min(lo.get(r)??9,y(i)));hi.set(r,Math.max(hi.get(r)??-9,y(i)));}for(let i=0;i<n;i++){const r=g(i);if(M.P[i*4+3]%100>15&&(lo.get(r)+hi.get(r))/2<.38)f[i]=1;}return f;}
function read(f){const b=fs.readFileSync(f),n=b.readUInt32LE(0),h=JSON.parse(b.subarray(4,4+n).toString());let o=4+n;const v=h.v,take=(A,c)=>{const q=new A(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+v*c*A.BYTES_PER_ELEMENT));o+=v*c*A.BYTES_PER_ELEMENT;return q;};
  const P=take(Int16Array,4),N=take(Int8Array,4),T=take(Int8Array,4),U=take(Uint16Array,2),R=h.i32?Uint32Array:Uint16Array,I=Uint32Array.from(new R(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+h.i*R.BYTES_PER_ELEMENT)));return {h,v,P,N,T,U,I};}
// 近い 2 段は細かい形から、遠い 2 段は手で作った粗い形から（絵も別：<名前>_lc/_ln/_lm.jpg）
for(const k of process.argv.slice(2)){const A=read('/tmp/mech/'+k+'.bin'),{h,v,P,N,T,U,I}=A,B=read('/tmp/mech/'+k+'_lo.bin'),FA=ANK[k]&&feet(A),FB=ANK[k]&&feet(B);
  const p=new Float32Array(v*3),a=new Float32Array(v*5),by=new Map();for(let i=0;i<v;i++)for(let c=0;c<3;c++){p[i*3+c]=P[i*4+c]/32767*h.s+h.c[c];a[i*5+c]=N[i*4+c]/127;if(c<2)a[i*5+3+c]=U[i*2+c]/65535;}
  for(let i=0;i<I.length;i+=3){const id=P[I[i]*4+3];if(!by.has(id))by.set(id,[]);by.get(id).push(I[i],I[i+1],I[i+2]);}
  const L=K[k].map((r,l)=>{let q=[];for(const x of by.values()){const ix=Uint32Array.from(x);q.push(...S.simplifyWithAttributes(ix,p,3,a,5,[.25,.25,.25,UW[l],UW[l]],null,Math.max(24,Math.floor(ix.length*r/3)*3),ER[k][l],['Prune'])[0]);}return q;});
  for(const l of [0,1]){const q=[];for(let i=0;i<B.I.length;i+=3)if((B.P[B.I[i]*4+3]>=100)===(l===1))for(let c=0;c<3;c++)q.push(v+B.I[i+c]);L.push(q);}
  const mp=new Map(),J=[],lod=[[],[],[],[]];for(let l=3;l>=0;l--)for(const x of L[l])if(!mp.has(x))mp.set(x,mp.size);for(let l=0;l<4;l++){lod[l]=[J.length,L[l].length];for(const x of L[l])J.push(mp.get(x));}
  const m=mp.size,P2=new Int16Array(m*4),N2=new Int8Array(m*4),T2=new Int8Array(m*4),U2=new Uint16Array(m*2),A2=new Uint8Array(m*4),aw=h.meta.aw||{};if(m>65535)throw new Error('頂点が多すぎる');
  for(const [s0,d] of mp){const M=s0>=v?B:{h,P,N,T,U},s=s0>=v?s0-v:s0,id=M.P[s*4+3]%100;for(let c=0;c<4;c++){P2[d*4+c]=c<3?Math.max(-32767,Math.min(32767,Math.round((M.P[s*4+c]/32767*M.h.s+M.h.c[c]-h.c[c])/h.s*32767))):0;N2[d*4+c]=c<3?M.N[s*4+c]:0;T2[d*4+c]=M.T[s*4+c];}U2[d*2]=M.U[s*2];U2[d*2+1]=M.U[s*2+1];A2[d*4]=id&15;A2[d*4+1]=id>15?(FA&&(s0>=v?FB:FA)[s]?255:200):0;A2[d*4+3]=aw[id&15]||0;}
  const piv=Array(16).fill(null);for(const i in h.meta.piv||{})piv[i]=Object.assign({},h.meta.piv[i],ANK[k]&&ANK[k][i]?{a:ANK[k][i]}:{});if(FA)console.log('足の頂点',FA.reduce((a,b)=>a+b,0),FB.reduce((a,b)=>a+b,0));let H=JSON.stringify({v:m,i:J.length,i32:false,s:h.s,c:h.c,lod,piv,meta:{mat:{mech:1},lo:2}});while((4+Buffer.byteLength(H))%4)H+=' ';const HB=Buffer.from(H),L4=Buffer.alloc(4);L4.writeUInt32LE(HB.length,0);
  const out=zlib.gzipSync(Buffer.concat([L4,HB,...[P2,N2,T2,U2,A2,Uint16Array.from(J)].map(x=>Buffer.from(x.buffer))]),{level:9});fs.writeFileSync(D+'out/en/'+k+'.bin',out);console.log(k,'頂点',m,'三角',lod.map(x=>x[1]/3).join('/'),(out.length>>10)+'KB');}
