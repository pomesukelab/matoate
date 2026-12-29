// 追加した武器と機体の形を、ゲームで読む形に直す：距離ごとに粗くした面の並びを先に作り、part_veh.js の vkGeo で読める 1 つのファイルにする
//   node arms_lod.mjs air  名前…   out/air/<名前>.bin → out/air/a_<名前>.bin（Quest とスマホで共通）
//   node arms_lod.mjs gun  名前…   out/<名前>.bin    → out/p/<名前>.bin（スマホと PC の手に持つ銃。回る銃身だけ別の部品）
import fs from 'fs';
const D=new URL('.',import.meta.url).pathname,B=process.env.OUT||D+'out/';globalThis.window=globalThis;(0,eval)(fs.readFileSync('/home/claude/uvr2/t/meshopt.js','utf8')+';globalThis.MOPT=MOPT;');const S=MOPT.MeshoptSimplifier;await S.ready;
const AIR={BOMBER:[1,.42,.16],STRIKER:[1,.45,.18],GUNSHIP:[1,.42,.17],CRUISE:[1,.4],BOMB:[.60,.22],HELI:[1,.40,.14],SENTRY:[1,.45,.18]},ER=[.002,.010,.035];
const [mode,...names]=process.argv.slice(2);
function read(f){const b=fs.readFileSync(f),n=b.readUInt32LE(0),h=JSON.parse(b.subarray(4,4+n).toString());let o=4+n;const v=h.v,take=(A,c)=>{const q=new A(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+v*c*A.BYTES_PER_ELEMENT));o+=v*c*A.BYTES_PER_ELEMENT;return q;};const P=take(Int16Array,4),N=take(Int8Array,4),T=take(Int8Array,4),U=take(Uint16Array,2),R=h.i32?Uint32Array:Uint16Array;return {h,P,N,T,U,I:Uint32Array.from(new R(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+h.i*R.BYTES_PER_ELEMENT)))};}
function simp(M,ix,ratio,err){if(ratio>=1)return ix;const n=M.h.v,p=new Float32Array(n*3),a=new Float32Array(n*5);for(let i=0;i<n;i++)for(let c=0;c<3;c++){p[i*3+c]=M.P[i*4+c]/32767*M.h.s+M.h.c[c];a[i*5+c]=M.N[i*4+c]/127;if(c<2)a[i*5+3+c]=M.U[i*2+c]/65535;}
  return S.simplifyWithAttributes(ix,p,3,a,5,[.22,.22,.22,.6,.6],null,Math.max(12,Math.floor(ix.length*ratio/3)*3),err,['Permissive','Prune'])[0];}
function write(f,M,parts){const mp=new Map(),I=[],Q=[];for(const [id,L] of parts){const l=[];for(const x of L){l.push([I.length,x.length]);for(const v of x){let q=mp.get(v);if(q===undefined)mp.set(v,q=mp.size);I.push(q);}}Q.push({id,l});}
  const n=mp.size,src=[...mp.keys()],P=new Int16Array(n*4),N=new Int8Array(n*4),T=new Int8Array(n*4),U=new Uint16Array(n*2);src.forEach((v,i)=>{for(let c=0;c<4;c++){P[i*4+c]=M.P[v*4+c];N[i*4+c]=M.N[v*4+c];T[i*4+c]=M.T[v*4+c];}U[i*2]=M.U[v*2];U[i*2+1]=M.U[v*2+1];});
  if(n>65535)throw new Error('頂点が多すぎる '+n);let h=JSON.stringify({v:n,i:I.length,s:M.h.s,c:M.h.c,meta:M.h.meta,parts:Q});while((4+Buffer.byteLength(h))%4)h+=' ';const H=Buffer.from(h),L=Buffer.alloc(4);L.writeUInt32LE(H.length,0);const b=Buffer.concat([L,H,...[P,N,T,U,Uint16Array.from(I)].map(a=>Buffer.from(a.buffer))]);fs.writeFileSync(f,b);
  return `頂点 ${n} 三角 `+[0,1,2].map(l=>Math.round([...parts.values()].reduce((s,x)=>s+(x[l]||[]).length/3,0))).filter(x=>x).join('/')+` ${b.length>>10}KB`;}
fs.mkdirSync(B+(mode==='air'?'air':'p'),{recursive:true});
for(const k of names){const M=read(B+(mode==='air'?'air/':'')+k+'.bin'),by=new Map();for(let i=0;i<M.I.length;i+=3){const p=M.P[M.I[i]*4+3],id=mode==='air'?p:p===5?5:0;if(!by.has(id))by.set(id,[]);by.get(id).push(M.I[i],M.I[i+1],M.I[i+2]);}
  const A=new Map(),tot=M.I.length/3;for(const [id,l] of [...by].sort((a,b)=>a[0]-b[0])){const ix=Uint32Array.from(l);A.set(id,mode==='air'?AIR[k].map((r,q)=>simp(M,ix,ix.length<900?Math.min(1,r*2):r,ER[q]*M.h.s/(k==='SENTRY'||k==='BOMB'?1:8))):[simp(M,ix,Math.min(1,5200/tot),.0035)]);}
  console.log(k,write(mode==='air'?B+'air/a_'+k+'.bin':B+'p/'+k+'.bin',M,A));}
