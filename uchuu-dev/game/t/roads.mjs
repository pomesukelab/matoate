// 街の道を全部、50cm ごとに横に切って、車両が通れるすき間（WD＝幅。はじめは 4.2m）があるか調べる。建物・壁・柱の箱だけを見る（止まっている車は、押して通れる）
//   ML=0,1,5,7 SEEDS=1,2 NODRAW=1 node soloph_run.mjs ./roads.mjs
// 大通りに、ふさがっている所がなければ「NG 0」。細い道は、地下道に突き当たる所だけがふさがっている（もともとの形）
const {ev}=X,WD=+(process.env.WD||4.2);let ng=0;
for(const sd of (process.env.SEEDS||'1').split(',').map(Number))for(const m of (process.env.ML||'0,1,5,7').split(',').map(Number)){
  const o=JSON.parse(await ev(([m,sd,wd])=>{let a=sd>>>0;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};__vr.startGame(m);return __vr.ev_(`(()=>{const L=[],yd=YX0==null?1e9:YX0;let n=0;
   const gy=(x,z)=>{let f=groundY(x,z);for(const b of brNear(x,z))if(b.alive&&b.fixed)for(const p of b.plats)if(x>p.minX&&x<p.maxX&&z>p.minZ&&z<p.maxZ&&p.top<.5)f=Math.max(f,p.top);return f;}; // 地下道の上の橋
   for(const ax of [0,1])for(let i=0;i<=GN;i++){const A=art(i),R=ORG+PITCH*i;let run=null;if(!ax&&R+2>yd)continue; // 港の置き場は道ではない
    for(let s=BOUNDS.x0+6;s<BOUNDS.x1-6;s+=.5){if(ax&&s>yd)break;let best=0,cur=0;const B=new Set();
     for(let u=A?0:3.9;u<=(A?RW:16.1);u+=.25){const x=ax?s:R+u,z=ax?R+u:s,g=gy(x,z);let b=null;for(const q of bNear(x,z,.3))if(q.state===0&&x>q.minX&&x<q.maxX&&z>q.minZ&&z<q.maxZ&&q.top>g+.36&&(q.y0||0)<g+2.1){b=q;break;}if(b){cur=0;B.add(b);}else best=Math.max(best,cur+=.25);}
     n++;if(best<${wd}){if(run&&s-run.b<.8){run.b=s;run.f=Math.min(run.f,best);}else L.push(run={ax,i,A:!!A,a:s,b:s,f:best,q:[...B].slice(0,3).map(q=>[(q.maxX-q.minX).toFixed(1),(q.maxZ-q.minZ).toFixed(1)].join('×')+'m 高さ'+(q.y0||0).toFixed(1)+'〜'+q.top.toFixed(1))});}}}
   return JSON.stringify({n,L,ty:MAPTYPE});})()`);},[m,sd,WD]));
  const A=o.L.filter(q=>q.A);ng+=A.length;console.log(`${m} ${o.ty} 種${sd} 調べた所 ${o.n}、ふさがっている大通り ${A.length}、細い道 ${o.L.length-A.length}`);
  for(const q of o.L)console.log('   ',q.A?'大通り':'細い道',(q.ax?'z':'x')+' の '+q.i+' 本目',(q.ax?'x':'z')+'='+q.a+(q.b>q.a?'〜'+q.b:''),'すき間 '+q.f+'m',q.q.join(' ／ '));}
console.log('NG '+ng);
