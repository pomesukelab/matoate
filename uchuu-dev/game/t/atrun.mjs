// がれきの上を、まっすぐ走りぬける：引っかからないか、上下にがたつかないか（自分と同じ計算を、描かずに回す）
// ML=1,0 node soloph_run.mjs ./atrun.mjs   （NODRAW=1 LAZY=1 を付ける）
const {ev}=X;const FPS=+(process.env.FPS||60);
for(const m of (process.env.ML||'1').split(',').map(Number)){const r=JSON.parse(await ev(([m,FPS])=>{let a=1;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};__vr.startGame(m);return __vr.ev_(`(FPS=>{
 const D=buildings.filter(b=>b.hp!==Infinity&&b.state===0&&b.w*b.d>40);const T=[];let n=0;const t0=performance.now();const pick=[];for(let i=0;i<60&&D.length;i++)pick.push(D.splice(Math.random()*D.length|0,1)[0]);
 let tr=0;const A0=atRub;for(const b of pick){const q=performance.now();coGone(b);T.push(performance.now()-q);}
 const near=pick.filter(b=>!buildings.some(o=>o!==b&&o.state===0&&o.maxX>b.minX-5&&o.minX<b.maxX+5&&o.maxZ>b.minZ-5&&o.minZ<b.maxZ+5)||true);
 const R=[];const dt=1/FPS;for(const b of pick)for(let k=0;k<4;k++){const cx=(b.minX+b.maxX)/2,cz=(b.minZ+b.maxZ)/2,o=(k>1?.25:-.2);const ax=k&1,L=(ax?b.w:b.d)+3;let x=ax?b.minX-1.5:cx+b.w*o,z=ax?cz+b.d*o:b.minZ-1.5;const dx=ax?1:0,dz=ax?0:1;
  const p=new V3(x,0,z),v=new V3(dx*8.8,0,dz*8.8);let ext=false,on=true,prog=0,t=0,stuck=0,ya=0,yn=0,air=0,last=0,mxs=0;const s={y:NaN,o:0,v:0};let py=0,pvy=0,j=0,side=0,mxy=0;const s0=ax?z:x;
  for(;t<L/8.8*4&&prog<L;t+=dt){v.x+=(dx*8.8-v.x)*Math.min(1,dt*12);v.z+=(dz*8.8-v.z)*Math.min(1,dt*12);v.y-=28*dt;p.addScaledVector(v,dt);
   const c=collide(p,.55,.3);c.floor=Math.max(c.floor,atMan(p,groundY(p.x,p.z),v));const O={onGround:on,vel:v,pos:p};if(p.y<=c.floor||atStick(O,c.floor)){atRise(p,c.floor,v,dt);v.y=0;on=true;}else if(p.y>c.floor+.05)on=false;if(!on)air+=dt;if(c.hit||AT.hit&&(atCell(p.x,p.z)||[]).some(q=>q.hb&&q.hb.state===0&&atOn(q)&&atPush(q,new V3(p.x+dx*.06,p.y,p.z+dz*.06)))){ext=true;break;} // となりの建物（こわれていない物）に着いた
   const g=(ax?p.x-(b.minX-1.5):p.z-(b.minZ-1.5));if(g>prog+1e-4)prog=Math.max(prog,g);
   if(t-last>.25){if(prog-side<8.8*.25*.25)stuck++;side=prog;last=t;}
   // 目の高さ（なめらかにした後）のゆれ
   const e=p.y;if(!(Math.abs(e-s.y)<1.5)){s.o=0;}else{s.o-=e-s.y;for(let n=Math.ceil(dt/.02),h=dt/n;n>0;n--){s.v-=s.o*100*h;s.o+=(s.v-20*s.o)*h;}s.o=Math.max(-.4,Math.min(.4,s.o));}s.y=e;const ey=e+s.o,vy=(ey-py)/dt;if(t>dt*2){ya+=vy*vy;yn++;const ac=(vy-pvy)/dt;j=Math.max(j,Math.abs(vy));}py=ey;pvy=vy;mxy=Math.max(mxy,p.y);}
  R.push([b.ty||(b.insts?'家':'?'),ext?1:+(prog/L).toFixed(2),+(t/(Math.max(prog,.5)/8.8)).toFixed(2),stuck,+Math.sqrt(ya/yn).toFixed(2),+j.toFixed(2),+(air/t).toFixed(2),+mxy.toFixed(2),+Math.abs((ax?p.z:p.x)-s0).toFixed(1),prog<L&&!ext?(atCell(p.x,p.z)||[]).filter(q=>atOn(q)&&atPush(q,new V3(p.x+dx*.06,p.y,p.z+dz*.06))).map(q=>q.it?q.it.d?q.it.d.name:'橋':q.hb?'建物':q.b?'がれき':'飾り').join('+')||'？':'']);}
 return JSON.stringify({T:[Math.max(...T),T.reduce((a,b)=>a+b,0)/T.length],R});})`)(FPS);},[m,FPS]));
 const R=r.R,av=k=>R.reduce((a,b)=>a+b[k],0)/R.length;console.log('作戦',m,'こわす時間 ms 最大/平均',r.T.map(x=>x.toFixed(1)).join(' / '),' 走り',R.length,' 通りぬけた',R.filter(q=>q[1]>=1).length,' かかった時間の比',av(2).toFixed(2),' つまずき',R.filter(q=>q[3]).length,' 目の上下の速さ m/s 平均',av(4).toFixed(2),'最大',Math.max(...R.map(q=>q[5])),' 浮いている割合',av(6).toFixed(3),' 横ずれ',av(8).toFixed(2));
 {const C={};for(const q of R)if(q[1]<1)C[q[9]]=(C[q[9]]||0)+1;console.log('   止めた物',Object.entries(C).map(q=>q.join(' ')).join('、')||'なし');}for(const q of R.filter(q=>q[1]<1||q[2]>1.6).slice(0,12))console.log('  ',q.join(' '));}
