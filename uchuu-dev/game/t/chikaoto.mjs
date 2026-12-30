// 地下の作戦 13〜15 で、場所ごとにどの環境音が、どの大きさで鳴るか（part_cw.js の cwAmb、part_amb.js）
// ML=12,13,14 NODRAW=1 LAZY=1 node soloph_run.mjs ./chikaoto.mjs   滝・溶岩・巣の音が、その場所で一度も鳴らなければ「×」。「全部 OK」なら通過
const {ev}=X;let ng=0;const WANT={12:['takiL','rivL','windL','denL'],13:['takiL','seaL','suL','windL','rivL'],14:['yogL','suL','denL','ekiL']};
for(const m of (process.env.ML||'12,13,14').split(',').map(Number)){
 await ev(m=>__vr.startGame(m),m);for(let i=0;i<60;i++){if(await ev(m=>__vr.ev_(`!!(CAVE&&CAVE.cw&&G.state==='playing'&&stageIdx===${m})`),m))break;await X.S(250);}
 await ev(()=>__vr.ev_(`(()=>{enemies.length=0;if(typeof initAudio==='function')initAudio();if(AC&&AC.state!=='running')AC.resume();return 1;})()`));const M={};
 const Q=JSON.parse(await ev(()=>__vr.ev_('JSON.stringify(CW.D.lan.flatMap((q,l)=>{const o=[];for(let m=4;m<q[3];m+=l?22:30)o.push([l,m]);return o;}))')));
 // 音は、読み終わってから数秒かけて大きくなる。はじめの場所で、洞くつの響き（caveL）がそろうまで待つ
 for(let i=0;i<30;i++){const g=await ev(()=>__vr.ev_(`(()=>{const p=CAVE.smp[0];P.pos.set(p.x,groundY(p.x,p.z),p.z);G.time+=1;P.hp=P.maxHp||P.hp;for(let i=0;i<13;i++)ambTick();return AMB.L.caveL?AMB.L.caveL.g.gain.value:0;})()`));if(g>.12)break;await X.S(600);}
 for(const [k,[l,u]] of Q.entries()){await ev(([l,u])=>__vr.ev_(`(()=>{const p=cwlAt(${l},${u},0,{});P.pos.set(p.x,groundY(p.x,p.z),p.z);G.time+=1;P.hp=P.maxHp||P.hp;for(let i=0;i<13;i++)ambTick();return 1;})()`),[l,u]);await X.S(process.env.WAIT?+process.env.WAIT:(k<3||u===4?1600:600));
  const q=JSON.parse(await ev(()=>__vr.ev_(`(()=>{for(let i=0;i<13;i++)ambTick();const o={};for(const k in AMB.L)o[k]=+AMB.L[k].g.gain.value.toFixed(3);return JSON.stringify([AC?AC.state:'なし',!!AMB.b,o]);})()`)));if(k<1)console.log('作戦',m+1,'音の仕組み',q[0],'読めた',q[1]);
  console.log('  道',l,Math.round(u)+'m',Object.entries(q[2]).filter(e=>e[1]>.004).map(e=>e.join(' ')).join('、'));for(const a in q[2])M[a]=Math.max(M[a]||0,q[2][a]);}
 for(const w of WANT[m]){const ok=(M[w]||0)>.03;if(!ok)ng++;console.log(ok?'○':'×',w,'いちばん大きい所',M[w]||0);}
}
console.log(ng?'NG '+ng:'全部 OK');
