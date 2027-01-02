// 声、歌、作戦だけの音が、鳴らしたときにちゃんと鳴り始めるか（patch_mem.py は、声と歌を、鳴らすときだけほどき、作戦だけの音を、別の作戦を始めたら返す）
//   ML=1 NODRAW=1 LAZY=1 SEED=7 node soloph_run.mjs ./koe.mjs      約 40 秒。PAGE=前の版.html で前の版と比べる。「全部 OK」なら通過
const {p,ev,S}=X,J=s=>p.evaluate(s=>__vr.ev_(s),s),NEW=await J('typeof nuDrop==="function"');let ng=0;const ok=(k,v,d='')=>{if(!v)ng++;console.log(v?'OK':'NG',k,d);};
await ev(()=>{const o=AudioBufferSourceNode.prototype.start;window.__ST=[];AudioBufferSourceNode.prototype.start=function(w,...a){__ST.push({w:w||0,c:this.context.currentTime,t:performance.now(),d:this.buffer?this.buffer.duration:-1});return o.call(this,w,...a);};});
ok('音の出口がある',await J('!!AC&&AC.state==="running"'),await J('AC?AC.state:""'));
await J('for(const e of enemies)e.dead=true;updateRadio=()=>{};updateChatter=()=>{};1').catch(()=>{}); // 無線のじゃまを止める
// 声：呼んでから鳴り始めるまで
const K=await J(`(()=>{const a=Object.keys(audioData().v),o=[];for(const k of ['start','spot','engage','kill','clear'])for(const s in LINES[k])o.push('q_'+k+'_'+s+'_0');for(let i=0;i<40;i++)o.push(a[(i*97+13)%a.length]);return o.filter((k,i)=>audioData().v[k]&&o.indexOf(k)===i);})()`);
// 別のファイルで届く声（支援要請、作戦 26）も混ぜる
await J('airVoice();m26SndLoad();1');for(let i=0;i<40;i++){if(await J(`['sup_','cm_25_'].every(h=>Object.keys(audioData().v).some(k=>k.startsWith(h)))`))break;await S(250);}
for(const h of ['sup_','cm_25_']){const a=await J(`Object.keys(audioData().v).filter(k=>k.startsWith('${h}'))`);ok('別に届く声 '+h,a.length>0,a.length+' 個');K.push(...a.slice(0,4));}
const R=await p.evaluate(async K=>{const o=[];for(const k of K){stopV();const n=__ST.length,t=performance.now(),d=await __vr.ev_('playClip('+JSON.stringify(k)+')');let q=null;for(let i=0;i<40&&!q;i++){q=__ST.slice(n).find(s=>Math.abs(s.d-d)<.02);if(!q)await new Promise(r=>setTimeout(r,10));}o.push([k,d,q?q.t-t:-1]);}return o;function stopV(){__vr.ev_('stopVoice()');}},K);
const bad=R.filter(q=>!(q[1]>.1)||q[2]<0),ds=R.map(q=>q[2]).sort((a,b)=>a-b);ok(`声 ${R.length} 個が鳴った`,!bad.length,bad.length?JSON.stringify(bad.slice(0,5)):`呼んでから、まん中 ${ds[ds.length>>1].toFixed(0)}ms、いちばん遅い ${ds[ds.length-1].toFixed(0)}ms`);
const n=await J(`Object.keys(AUD.buf).filter(k=>k[0]==='v').length`);console.log('持っている声',n,'個');if(NEW)ok('持っている声が 24 個まで',n<=24,n);
const tw=await p.evaluate(async k=>{const a=await __vr.ev_('voiceClip('+JSON.stringify(k)+')'),b=await __vr.ev_('voiceClip('+JSON.stringify(k)+')');return !!a&&a===b;},K[K.length-1]);ok('続けて同じ声を呼ぶと、ほどき直さない',tw);
// 歌：リーダーのひと声が終わって .15 秒たったら、全員がそろって始まるか（5 人目から後ろは、もともと .01〜.03 秒ずらしてある）
await J('{const f=playClip;playClip=(...a)=>f(...a).then(d=>{window.__LD=[AC.currentTime,d];return d;});}1');
for(let i=0;i<3;i++){const q=await p.evaluate(async()=>{const n=__ST.length;window.__LD=null;__vr.ev_('G.song=null;sing()');for(let i=0;i<300&&!__vr.ev_('G.song&&!G.song.pending');i++)await new Promise(r=>setTimeout(r,50));const B=__vr.ev_('G.song?G.song.voices.map(v=>v.src.buffer.duration):[]'),L=__ST.slice(n).filter(s=>s.d>8&&B.some(d=>Math.abs(d-s.d)<1e-6));return {w:L.map(s=>s.w),c:L.length?L[0].c:0,LD:__LD,n:B.length,tt:__vr.ev_('G.song?G.song.title:""')};});
 const w=q.w,a=Math.min(...w),gap=q.LD?a-q.LD[0]-q.LD[1]:NaN;ok(`歌「${q.tt}」が、そろって始まる`,q.n>=4&&w.length===q.n&&Math.max(...w)-a<.03&&(q.LD?gap>.1&&gap<.4:a-q.c>.09&&a-q.c<.4),`${q.n} 人、ずれ ${(Math.max(...w)-a).toFixed(3)} 秒、${q.LD?`ひと声の終わりから ${gap.toFixed(3)} 秒あと`:'声の無い隊員が始めた'}、予約は ${(a-q.c).toFixed(2)} 秒前`);await J('stopSong()');await S(300);}
// 作戦だけの音：別の作戦を始めたら返し、もどったら読み直す
if(NEW){const go=async m=>{await ev(m=>{__vr.ev_('toTitle()');document.querySelector('#title').hidden=true;__vr.startGame(m);},m);for(let i=0;i<100;i++){await S(200);if(await J('G.state==="playing"&&G.time>.2'))break;}},cnt=()=>J(`Object.keys(SFX.buf).filter(k=>k.startsWith('a_nu_')&&SFX.buf[k]).length`),wait=async n=>{let c=0;for(let i=0;i<60;i++){c=await cnt();if(c>=n)break;await S(250);}return c;};
 await go(32);const a=await wait(16);ok('作戦 33 の音が読める',a>=16,a);await go(32);const a2=await cnt();ok('同じ作戦をもう一度始めても、返さない',a2>=16,a2);await go(1);const b=await cnt();ok('別の作戦を始めたら、返している',b===0,b);await go(32);const c=await wait(16);ok('もどったら、また読める',c===a,c);await go(27);const d=await wait(9);ok('作戦 28 の音に替わる',await J(`!!SFX.buf.a_nu_tsuL&&!!SFX.buf.a_nu_step&&!SFX.buf.a_nu_tetsuL`),d);}
console.log(ng?`NG ${ng} 件`:'全部 OK');
