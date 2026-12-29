// 見た目と当たり判定のずれを、地図の全部で測る。街を作ってすぐ、見える形を .2m のますに写し、.4m おきに体を置いて調べる。描画はしない
// ML=0,1,5,7,9,10,12 NODRAW=1 LAZY=1 node soloph_run.mjs ./atari.mjs   PC は UA=pc、SEEDS=1,2 で街を変える、BROKE=1 で建物を全部こわしてから、CRASH=12 で 12 軒と木や電柱をこわし、10 秒たって、かけらが止まってから
// 体：立てる所なのに、胸や腰が物の中  足：足が 13cm より深く埋もれる  浮：足の下に何も無いのに浮いて立つ  壁：何も見えないのに押し返される
import fs from 'fs';const {ev,errs}=X;const E=process.env,code=fs.readFileSync(new URL('./atari_in.js',import.meta.url),'utf8'),TOP=+(E.TOP||14);let sum={};
for(const sd of (E.SEEDS||'1').split(',').map(Number))for(const m of (E.ML||'0').split(',').map(Number)){
  const CF={ponly:!!E.PONLY,step:+(E.STEP||.4),cell:+(E.CELL||.2),rad:+(E.RAD||.24),ex:+(E.EX||3),img:!!E.IMG,level:E.LEVEL||'',skip:E.SKIP||'',box:E.BOX?E.BOX.split(',').map(Number):null};
  const r=JSON.parse(await ev(([m,sd,code,CF,broke,crash])=>{let a=sd>>>0;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};const t=performance.now();__vr.startGame(m);const t1=performance.now();
    if(broke)__vr.ev_('for(const b of buildings)if(b.state===0&&b.hp!==Infinity)coGone(b);');let info='';if(crash)info=__vr.ev_(`(n=>{const pr=mulberry32(5),D=buildings.filter(b=>b.hp!==Infinity&&b.state===0&&b.w*b.d>30),t0=performance.now();for(let i=0;i<n&&D.length;i++){const b=D.splice(pr()*D.length|0,1)[0];damageBuilding(b,1e9);}
      let k=0;for(const nm in BK)for(const it of BK[nm].items)if(it.alive&&pr()<.16&&k<140){k++;breakBk(it,(pr()-.5)*14,2+pr()*4,(pr()-.5)*14);}for(const p of props)if(p.kind==='car'&&pr()<.2&&p.body){p.body.wakeUp();p.body.velocity.set((pr()-.5)*8,6+pr()*4,(pr()-.5)*8);p.body.angularVelocity.set(pr()*5,pr()*3,pr()*5);}
      const T=[];for(let i=0;i<300;i++){const a=performance.now();G.time+=1/30;updateBuildings(1/30);updatePhysics(1/30);T.push(performance.now()-a);}T.sort((a,b)=>b-a);const aw=b=>b&&b.sleepState!==2;
      return '物理 '+Math.round(performance.now()-t0)+'ms 1回 平均'+(T.reduce((a,b)=>a+b,0)/300).toFixed(2)+' 最大'+T[0].toFixed(1)+'  かけら '+debris.length+'（起きている '+debris.filter(d=>aw(d.body)).length+'） 倒れた物 '+props.filter(p=>p.kind==='scrap').length+'（'+props.filter(p=>p.kind==='scrap'&&aw(p.body)).length+'） 車 '+props.filter(p=>p.kind==='car').length+'（'+props.filter(p=>p.kind==='car'&&aw(p.body)).length+'） 地図 '+(typeof AT==='undefined'?'-':AT.B.length+' がれき '+AT.R.length);})`)(crash);if(CF.ponly)return JSON.stringify({ponly:info});const o=JSON.parse(__vr.ev_(code)(CF));o.info=info;o.make=Math.round(t1-t);return JSON.stringify(o);},[m,sd,code,CF,!!E.BROKE,+(E.CRASH||0)]));
  if(r.ponly){console.log('作戦',m,r.ponly);continue;}
  console.log(`== 作戦${m} ${r.map} 種${sd}${E.BROKE?' こわした後':''}  作る ${r.make}ms 写す ${r.ms[0]}ms 調べる ${r.ms[1]}ms  三角 ${r.tris} 点 ${r.pts}  置いた ${r.cnt.all} 立てる ${r.cnt.free} 入れない ${r.cnt.block} 届く ${r.cnt.reach} 届かない所のずれ ${r.cnt.far}`);
  if(r.info)console.log('  '+r.info);
  for(const [k,n] of [['body','体'],['foot','足'],['air','浮'],['wall','壁']]){const L=r[k],t=L.reduce((a,b)=>a+b.m2,0);console.log(` ${n} 合計 ${t.toFixed(0)}m²`);for(const q of L.slice(0,TOP))console.log(`    ${String(q.m2).padStart(7)}  ${q.n}   ${q.ex.map(e=>e.join(',')).join(' | ')}`);}
  if(E.SK)console.log(' 飛ばした物',r.skip.map(q=>q.join('×')).join(' ／ '));
  if(E.IMG)fs.writeFileSync(`${E.IMG}_${m}_${sd}.json`,JSON.stringify({W:r.W,H:r.H,bb:r.bb,st:r.st,img:r.img}));}
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,4).join('\n---\n').slice(0,2000));errs.length=0;
