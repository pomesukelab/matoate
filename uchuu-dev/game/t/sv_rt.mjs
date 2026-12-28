// スマホ：作戦中にセーブ → ページを開き直す → 続きから、で元どおりか。最後の行が「全部 ○」で「エラー」が空なら通過
// ML=作戦（1,7 のように並べられる）、RIDE=scout など（乗ったままセーブ）、RUN=セーブまでの ms、END=1（勝ったらセーブが消えるかも見る）、K=pc
import {open,HASH,diff} from './svlib.mjs';
const T=await open(process.env.K||'ph'),{X,S,ev}=T,ms=(process.env.ML||'1').split(',').map(Number);const L=(k,o)=>console.log(k,typeof o==='string'?o:JSON.stringify(o));let ng=0;const ok=(k,v,d='')=>{if(!v)ng++;L((v?'○ ':'× ')+k,d);};
const CMP=(a,b,p='')=>{const D=[];const w=(a,b,p)=>{if(a&&b&&typeof a==='object'&&typeof b==='object'){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))w(a[k],b[k],p+'.'+k);return;}if(typeof a==='number'&&typeof b==='number'?Math.abs(a-b)>.051:a!==b)D.push(`${p}: ${JSON.stringify(a)?.slice(0,60)} → ${JSON.stringify(b)?.slice(0,60)}`);};w(a,b,p);return D;};
await T.boot();
for(const m of ms){
  console.log('=== 作戦',m+1);await ev(m=>{__vr.startGame(m);},m);await T.until('G.time>1',60000);
  const h0=await X(HASH);
  // 街と戦いを、でたらめに変える
  await X(`(()=>{const far=buildings.map((b,i)=>[b,i]).filter(([b])=>b.state===0&&b.hp<1e5&&Math.hypot((b.minX+b.maxX)/2-P.pos.x,(b.minZ+b.maxZ)/2-P.pos.z)>25);
    for(let k=0;k<Math.min(24,far.length);k++)damageBuilding(far[(k*37)%far.length][0],1e6);for(let k=0;k<6&&far.length;k++)damageBuilding(far[(k*53+7)%far.length][0],far[(k*53+7)%far.length][0].hp*.4);
    bridges.filter(b=>b.alive&&!b.fixed&&b.rails).slice(0,1).forEach(b=>damageBridge(b,1e9));
    let n=0;for(const k in BK)BK[k].items.forEach((it,i)=>{if(it.alive&&i%23===5&&n<60){n++;breakBk(it,1,2,1);}});
    const cars=props.filter(p=>p.kind==='car');if(cars[3])carExplode(cars[3]);if(cars[5])hitProp(cars[5],cars[5].body.position,new V3(1,.2,0),1,cars[5].mass*9);if(cars[7]&&PHYS){cars[7].sq=1;cars[7].hy0=cars[7].he.y;}const v=props.find(p=>p.kind==='vend');if(v)shatterProp(v);
    startWave(Math.min(1,WAVES.length-1));for(let i=0;i<6;i++)spawnEnemy(['ant','spider','acid','wasp'][i%4],P.pos.x+30+i*3,P.pos.z+30);enemies[0]&&hurtEnemy(enemies[0],20,new V3(0,0,1),1);
    dropPickup(P.pos.x+5,P.pos.z+9,'armor',true);dropPickup(P.pos.x+7,P.pos.z+9,'heal',false);dropPickup(P.pos.x+9,P.pos.z+9,'weapon',false);armorGet(true);G.newW.push(ARSENAL[9].id);
    W.ammo[0]-=7;swap();P.hp-=33.3;const q=npcs.find(n=>n.wait);if(q)joinSquad(q.grp);npcs[2].hp=0;npcs[2].alive=false;npcs[2].deadT=1;VEH.list.forEach((v,i)=>{v.hp-=10*i;});if(VEH.list[2]){VEH.list[2].dead=true;VEH.list[2].hp=0;}})()`);
  await S(+process.env.RUN||4000);if(process.env.RIDE)await X(`(()=>{const v=VEH.list.find(v=>v.kind===${JSON.stringify(process.env.RIDE)});P.pos.set(v.pos.x+3,v.pos.y,v.pos.z);VEH.near=v;vehToggle();return !!VEH.cur;})()`).then(r=>L('乗った',r));
  // 支援要請と、置いた物（地下では呼べない）
  await X(`(()=>{const p=P.pos,w=wstat,g=(x,z)=>groundY(p.x+x,p.z+z);if(!CAVE){airCall(w('BK0'),p.x+20,p.y,p.z+30,.7,true);airCall(w('EL0'),p.x-25,p.y,p.z+30,0,true);gsCall(w('GS0'),p.x,p.y,p.z+40,0,true);W.slots[0]='KB0';W.st[0]=w('KB0');W.ammo[0]=0;W.reloadT[0]=12.3;}mineAdd(++ARM.nid,p.x+6,g(6,4),p.z+4,0,1,0,w('MN0'),true);turAdd(p.x-6,g(-6,4),p.z+4,.5,w('TG0'),true);zoneAdd(p.x+15,g(15,20),p.z+20,6,9,60,true);armThrown(w('KB0'),new V3(p.x,p.y+6,p.z),new V3(7,26,7),true);})()`);
  await S(800);L('支援と置いた物',await X("Object.entries(armSave()).slice(1).map(([k,q])=>k+q.length).join(' ')+' 待ち '+W.reloadT.map(t=>+t.toFixed(1)).join()"));L('時刻',await X('({t:+G.time.toFixed(1),敵:enemies.filter(e=>!e.dead).length,待ち:G.pending.length,壊れた:buildings.filter(b=>b.state).length,小物:Object.values(BK).reduce((a,d)=>a+d.items.filter(i=>!i.alive).length,0)})'));
  const r=await X(`(()=>{P.invuln=1e9;pause();const a=performance.now();const h=svManual();const t=performance.now()-a;return {h,ms:+t.toFixed(1),bytes:(localStorage.getItem('hf.sv1.m.'+stageIdx)||'').length,keys:Object.keys(localStorage)};})()`);L('保存',r);
  const A=await X('svSnap()');
  await T.boot();L('タイトル',await X(`({b:$('contBtn').hidden,t:$('contBtn').textContent,g:$('goBtn').textContent,r:$('resBtn').textContent})`));
  const B=await X(`(()=>{const a=performance.now();svPlay(${m},'m');window.RT=performance.now()-a;return svSnap();})()`);const h1=await X(HASH);
  // 乗っていたときは、車両のとなりに立ってから乗り直す。つぶれた車の高さは、地面から決め直す
  const sq=new Set(A.c.map((q,i)=>q[2]&2?i:-1)),D=CMP(A,B).filter(d=>!(process.env.RIDE&&/^\.(p\.[012]|vc|vm):/.test(d))&&!((q=>q&&sq.has(+q[1]))(/^\.c\.(\d+)\.4:/.exec(d))));ok('敵、隊員、弾数、車両、壊れた物が同じ',!D.length,D.slice(0,40).join('\n  '));
  for(const h of [h0,h1])delete h.隊員,delete h.車両; // 出撃してから動く物
  ok('同じ街',Object.keys(h0).every(k=>h0[k]===h1[k]),diff(h0,h1));L('  再開にかかった ms',await ev(()=>Math.round(RT)));
  await S(6000);L('再開のあと',await X(`({s:G.state,t:+G.time.toFixed(1),乗車:VEH.cur&&VEH.cur.kind,mg:VEH.cur&&VEH.cur.mg,敵:enemies.filter(e=>!e.dead).length,味方:npcs.filter(n=>n.alive).length,wave:G.wave,hp:P.hp,焼け:props.filter(p=>p.burnt).length,つぶれ:props.filter(p=>p.sq).map(p=>p.sq).join()})`));
  ok('そのまま遊べる',await X(`G.state==='playing'&&G.time>${A.g.T}+3&&(VEH.cur?VEH.cur.kind:'')===${JSON.stringify(process.env.RIDE||'')}`));if(process.env.END){await X('endGame(true)');await S(2500);ok('勝つと、この作戦のセーブは消える',!(await X('svList()'))[m]);}
}
L(ng?`× ${ng} 件`:'全部 ○','エラー '+JSON.stringify([...new Set(T.errs)].slice(0,6)));await T.close();
