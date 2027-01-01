// 面を減らす。入力：[点の数, 値の数 k, 面の数*3, 段の数] + 点 xyz + 値 n×k + 値の重み k + 留める印 n + 面 + [割合, 許すずれ(m), 旗]×段
import fs from 'fs';
globalThis.window=globalThis;(0,eval)(fs.readFileSync(new URL('../../../game/t/meshopt.js',import.meta.url),'utf8')+';globalThis.MOPT=MOPT;');const S=MOPT.MeshoptSimplifier;await S.ready;
const [,,fi,fo]=process.argv,b=fs.readFileSync(fi),u=new Int32Array(b.buffer.slice(b.byteOffset,b.byteOffset+16));const [n,k,m,L]=u;let o=16;const F=(c)=>{const a=new Float32Array(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+c*4));o+=c*4;return a;};
const P=F(n*3),A=F(n*k),W=Array.from(F(k)),K=F(n),ixF=new Uint32Array(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+m*4));o+=m*4;const Q=F(L*3);
const lock=new Uint8Array(n);let any=0;for(let i=0;i<n;i++)if(K[i]>0){lock[i]=1;any=1;}
const out=[];for(let l=0;l<L;l++){const t=Math.max(3,Math.floor(m*Q[l*3]/3)*3),fl=Q[l*3+2]===2?['Permissive']:Q[l*3+2]?['Permissive','Prune']:[];const r=Q[l*3]>=1?ixF:S.simplifyWithAttributes(ixF,P,3,A,k,W,any?lock:null,t,Q[l*3+1],['ErrorAbsolute',...fl])[0];out.push(r);}
const h=Int32Array.from([L,...out.map(x=>x.length)]);fs.writeFileSync(fo,Buffer.concat([Buffer.from(h.buffer),...out.map(x=>Buffer.from(Uint32Array.from(x).buffer))]));
