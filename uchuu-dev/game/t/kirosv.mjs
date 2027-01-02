// 作戦ごとの記録（part_sk.js の kiOf）と、途中のセーブ・引き継ぎ：途中で保存して「続きから」で終えたとき、その作戦の数がそのまま記録になるか（0 からになる、2 倍になる、保存したあとに捨てた分が混ざる、が無いか）。ほかの端末で続きを終えても同じか
//   ML=32 NODRAW=1 LAZY=1 SEED=7 node soloph_run.mjs ./kirosv.mjs（ML は 29 から先。「全部 OK」なら通過。約 30 秒）
const {p,ev,S,errs}=X,J=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s),O=s=>J(`JSON.stringify(${s})`).then(JSON.parse);let ng=0;const ok=(k,v,d='')=>{if(!v)ng++;console.log(v?'OK':'× NG',k,typeof d==='string'?d:JSON.stringify(d));};
await J('(()=>{renderer.setAnimationLoop(null);window.STEP=n=>{for(let i=0;i<n;i++){frame(lastT+33);if(frame.err){const e=frame.err;frame.err=null;throw e;}}return 1;};return STEP(20);})()');
const i=await J('stageIdx'),n=await J('MISSIONS[stageIdx].sk'),T=await O('(kiOf(MISSIONS[stageIdx].sk)||[]).slice(0,2)');console.log('作戦',n,T);
// 数を k 段目まで進める（それぞれの作戦の、本当の様子のほうを変える）
const PUT=k=>({30:`SK.v.p=${k*60}`,31:`SK.v.c[0].s=Math.max(SK.v.c[0].s,M31C.EX+${k*6})`,32:`for(let j=0;j<${k*8};j++)SK.v.s[j]=5`,33:`for(const K of M33B.C)K.H=${k*20};SK.v.n=M33C.N0+M33C.PER*${k*40}`,34:`SK.v.n=${k*100}`,35:`for(let s=0;s<${k};s++){SK.v.c|=1<<s;for(let q=s*12;q<s*12+12;q++)M35B.T[q]=1;}SK.v.n=${k}`,36:`SK.v.dn|=${(2<<k)-2};SK.v.n=m36Num()`,37:`SK.v.n=M37C.N0+${k*1000}`,38:`for(let j=0;j<${k};j++)M38B.Q[j].st=3;SK.v.n=${k}`,40:`SK.v.n=${k*12000}`}[n]);
const put=async k=>{await J(`(()=>{${PUT(k)};return STEP(3);})()`);return J('kiNum()');},near=(a,b,w)=>b>=a&&b-a<=w,W=n===37||n===40?200:n===33?60:n===34?30:n===31?12:2; // 続きの 3 コマの間に進んでよい数
const keep=async()=>J("(()=>{pause();const h=svManual();return h?1:0;})()"),quit=async()=>{await J("(()=>{$('quitBtn').click();return 1;})()");await S(700);},
 cont=async()=>{await J(`(()=>{svPlay(${i},'m');return 1;})()`);for(let q=0;q<200&&!await J("G.state==='playing'&&!SV.busy");q++)await S(150);await J('STEP(3)');return J('kiNum()');},
 end=async()=>{const a=await J('(()=>{const a=kiNum();endGame(true);return a;})()');await S(2600);return [a,...await O(`[save.hito[${n}]||0,$('resSub').textContent,((JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')).hito||{})[${n}]||0,!!(svList()[${i}]||{}).m]`)];},num=v=>v.toLocaleString('en-US');
const z0=await J('kiNum()'),a=await put(1);ok('数が進む',a>z0,z0+' → '+a);ok('保存',await keep());await J('(()=>{resume();return 1;})()');const a2=await put(3);ok('保存したあとも進む',a2>a,a2);
await quit();ok('やめたら、記録には残らない',await J(`!save.hito[${n}]`),await O('save.hito'));
const b=await cont();ok('「続きから」の数は、保存したときの数',near(a,b,W)&&b<a2,a+' → '+b);
let r=await end();ok('終えると、つづきの数が記録になる',r[0]>=b&&r[1]===r[0]&&r[3]===r[0]&&r[2].includes(T[0]+' '+num(r[0])+' '+T[1]),r);ok('続きは消える',!r[4]);const R1=r[1];
// ほかの端末へ：途中の作戦と記録を渡して、そちらで終える
await J(`(()=>{startGame(${i});return 1;})()`);for(let q=0;q<200&&!await J("G.state==='playing'&&!SV.busy");q++)await S(150);await J('STEP(20)');const z=await J('kiNum()');ok('最初からやり直すと、はじめの数から',Math.abs(z-z0)<=W&&z<a,z0+' → '+z);
const c=await put(2);ok('保存（2 回目）',await keep());await quit();
const pk=await J(`(()=>{window.__A=JSON.stringify([Object.entries(localStorage),save]);const q=JSON.stringify(syPack());localStorage.clear();SV.L=null;save={mv:2,av:2,cleared:{},best:{},hito:{${n}:1},armor:0,diff:1,voice:true,bgm:true,vvol:2,owned:null,loadout:['HR0','ST0']};recInit();persist();syTake(JSON.parse(q));return q.length;})()`);
ok('引き継ぐと、多いほうの記録と、途中の作戦が入る',await J(`save.hito[${n}]===${R1}&&!!(svList()[${i}]||{}).m`),(pk>>10)+'KB');
const d=await cont();ok('引き継いだ端末の「続きから」の数',near(c,d,W),c+' → '+d);r=await end();ok('そちらで終えた数が、その端末の記録になる',r[1]===Math.max(R1,r[0])&&r[0]>=d&&r[3]===r[1],r);const R2=r[1];
await J(`(()=>{const q=JSON.stringify(syPack()),[L,s]=JSON.parse(__A);localStorage.clear();for(const [k,v] of L)localStorage.setItem(k,v);SV.L=null;save=s;syTake(JSON.parse(q));return 1;})()`);ok('もとの端末へもどすと、多いほうの記録になり、古い続きは消える',await J(`save.hito[${n}]===${R2}&&!(svList()[${i}]||{}).m`),await O('save.hito'));
console.log(ng?'× NG '+ng+' 件':'全部 OK');const er=[...new Set(errs)].filter(e=>!/ERR_FAILED/.test(e));console.log('エラー',er.slice(0,4));
