// 画面いっぱい（part_full.js）の試験。iPhone の Safari のバーをまねる：文書が指で上へ送られると消える（874×307 → 402）、下へ戻すか、上の端にさわると、また出る
// 使い方：NODRAW=1 LAZY=1 node full.mjs（「全部 ○」なら通過）。K=menu,edge,play,never,port,pc で場面を選ぶ。PAGE=前の版.html
// ほんものの Safari ではないので、バーの出入りは実機で確かめる
import {createRequire} from 'module';import fs from 'fs';
let s=fs.readFileSync('./soloph_run.mjs','utf8');
const K=(process.env.K||'menu,edge,play,never,port').split(','),PC=K.includes('pc');
if(PC)process.env.UA='pc';else{process.env.BW='874';process.env.BH='307';process.env.REPL=[process.env.REPL,'100lvh=>var(--xl,402px)','100svh=>var(--xs,307px)'].filter(Boolean).join('@@');}
s=s.replace("const p=await c.newPage(),errs=[];",(PC?'':"await c.addInitScript(()=>{for(const [o,k] of [[Element.prototype,'requestFullscreen'],[Element.prototype,'webkitRequestFullscreen'],[Element.prototype,'webkitRequestFullScreen'],[Document.prototype,'fullscreenEnabled'],[Document.prototype,'webkitFullscreenEnabled']])delete o[k];});")+"const p=await c.newPage(),errs=[];const cdp=await c.newCDPSession(p);");
const i=s.indexOf("await ev(([ml,same])=>{document.querySelector('#title').hidden=true;"),j=s.indexOf("console.log('エラー'");
const body=`
const J=s=>ev(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);let NG=0,OK=0;const ck=(n,a,m)=>{a?OK++:NG++;console.log((a?'○ ':'× ')+n+(m!==undefined?'　'+(typeof m==='string'?m:JSON.stringify(m)):''));};
await ev(()=>{window.__go=1;let f=0;addEventListener('touchstart',e=>{if(e.touches.length===1)f=1;},{passive:true});addEventListener('touchmove',e=>{if(f){f=0;window.__pd=e.defaultPrevented;}},{passive:true});});const pd=()=>ev(()=>window.__pd);
const SF={w:874,lo:307,hi:402,bar:true,never:false},sc=()=>ev(()=>Math.round(scrollY)),cls=()=>ev(()=>document.documentElement.className);
const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],i)=>({x,y,id:i}))});
const size=async()=>{const h=SF.bar?SF.lo:SF.hi,b=SF.w>500?(SF.bar?21:0):34,l=SF.w>500?62:0;await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:0,topMax:0,left:l,leftMax:l,right:l,rightMax:l,bottom:b,bottomMax:b}});await p.setViewportSize({width:SF.w,height:h});};
const bar=async on=>{SF.bar=on;await size();await S(350);};
// 指でなぞる。hold：もう 1 本の指を置いたまま
const swipe=async(x,y,dx,dy,o={})=>{const h=o.hold?[o.hold]:[],n=o.n||7,a=await sc();let flip=0;if(o.hold)await T('touchStart',h);await T('touchStart',[...h,[x,y]]);if(o.first)await T('touchMove',[...h,[x+o.first[0],y+o.first[1]]]);
  for(let k=1;k<=n;k++){await T('touchMove',[...h,[x+dx*k/n,y+dy*k/n]]);await S(20);const d=await sc()-a;if(!SF.never&&!flip&&(SF.bar?d>25:d<-25)){flip=1;SF.bar=!SF.bar;await size();}}
  const m=await sc()-a;await T('touchEnd',o.hold?h:[]);if(o.hold)await T('touchEnd',[]);await S(o.wait||160);const e=await sc()-a;if(!SF.never&&!flip&&(SF.bar?e>25:e<-25)){SF.bar=!SF.bar;await size();}await S(320);return {m,e:await sc()-a,bar:SF.bar};};
const tap=async(x,y)=>{await T('touchStart',[[x,y]]);await S(40);await T('touchEnd',[]);if(!PC&&y<20&&!SF.bar){SF.bar=true;await size();}await S(260);};
const at=q=>ev(q=>{const e=document.querySelector(q);if(!e||!e.offsetParent&&getComputedStyle(e).position!=='fixed')return null;const r=e.getBoundingClientRect();return r.width?[r.left+r.width/2,r.top+r.height/2,r.left,r.top,r.right,r.bottom].map(v=>Math.round(v)):null;},q);
const tipT=()=>ev(()=>{const e=document.querySelector('#fsTip');if(!e||getComputedStyle(e).display==='none')return '';return [...e.querySelectorAll('span')].filter(x=>getComputedStyle(x).display!=='none').map(x=>x.innerText.replace(/\\n/g,'／')).join('|');});
const K=${JSON.stringify(K)},PC=K.includes("pc");
`;
const parts={
menu:`
console.log('--- 題字と、作戦の一覧（横向き）');
await ev(()=>{window.__al=0;const a=__vr.ev_('REALX'),r=a.resize;a.resize=()=>{window.__al++;r();};});await bar(true);await S(1200);
ck('バーが出ていると、なぞるのを待ち、案内が出る',/fsa/.test(await cls())&&/画面いっぱい/.test(await tipT()),[await cls(),await tipT()]);
{const z=await J('[renderer.domElement.width,renderer.domElement.height,SG.W,SG.H,innerHeight]'),px0=z[0]*z[1];await ev(()=>{window.__al=0;});const r=await swipe(600,200,0,-120);await S(300);const q=await J('[renderer.domElement.width,renderer.domElement.height,SG.W,SG.H,innerHeight]');
 ck('題字を上へなぞると、バーが消える（作戦は始まらない）',!r.bar&&await J('TVIEW')==='hero',r);ck('消えたら、固定に戻り、案内も消える',!/fsa|fsn/.test(await cls())&&await tipT()==='',await cls());
 ck('絵が画面いっぱいになり、描く画素の数は同じ',q[3]===402&&Math.abs(q[0]*q[1]/px0-1)<.01,[z,q]);ck('絵の入れ物を作り直すのは 1 回だけ',await ev(()=>window.__al)<=1,await ev(()=>window.__al));}
{const a=await swipe(600,250,0,-150),b=await swipe(600,120,0,150),d=await swipe(300,200,150,0);ck('消えたあとは、どちらへなぞっても動かない（バーが戻らない）',!a.e&&!b.e&&!d.e&&!SF.bar&&await pd(),[a,b,d]);}
{const q=await at('#enterBtn');await tap(q[0],q[1]);await S(300);ck('題字のボタンは、これまでどおり押せる',await J('TVIEW')==='brief');}
const OL='#title .mlist ol',ol=()=>ev(q=>Math.round(document.querySelector(q).scrollTop),OL);
{const q=await at(OL),a=await ol(),r=await swipe(q[0],q[1]+40,0,-110);await S(400);const b=await ol();ck('一覧は、指で送れる（画面は動かない）',b>a+40&&!r.e&&!SF.bar,[a,b,r]);
 const c0=await ol(),r2=await swipe(q[0],q[1]-40,0,90);await S(400);ck('一覧を戻せる（バーは戻らない）',await ol()<c0-20&&!r2.e&&!SF.bar,[c0,await ol(),r2]);
 {await S(300);const L=[],F=await at('#title .mfoot .fmain'),go=async(n,x,y,dx,dy)=>{const r=await swipe(x,y,dx,dy);L.push([n,await pd(),r.e]);};await go('一覧の上の端で下へ',q[0],q[1],0,90);await ev(q=>{const e=document.querySelector(q);e.scrollTop=9999;},OL);await go('一覧の下の端で上へ',q[0],q[1]+30,0,-90);await ev(q=>{document.querySelector(q).scrollTop=0;},OL);await go('下の列を縦に',F[0],F[1],0,-90);await go('上の見出しを下へ',437,30,0,90);ck('送れない向きへなぞっても、画面は動かない',L.every(x=>x[1]===true&&!x[2])&&!SF.bar,L);
  const m0=await ev(()=>document.querySelector('#title .mfoot').scrollLeft),r=await swipe(F[0]+80,F[1],-120,0);await S(300);const m1=await ev(()=>document.querySelector('#title .mfoot').scrollLeft);ck('下の列は、横に送れる',m1>m0+40&&!r.e,[m0,m1]);}
 await ev(q=>{document.querySelector(q).scrollTop=120;},OL);await tap(437,8);await S(700);ck('上の端にさわってバーが戻ったら、また待つ',SF.bar&&/fsa/.test(await cls()),await cls());
 const c1=await ol(),r3=await swipe(q[0],200,0,70);ck('バーが出ている間も、一覧を上へ戻せる',await ol()<c1-30&&!r3.e,[c1,await ol(),r3]);
 const c2=await ol(),r4=await swipe(q[0],230,0,-110);ck('バーが出ている間は、一覧の上でなぞっても、バーが消える',!r4.bar&&await ol()===c2,[c2,await ol(),r4]);}
{await bar(true);await S(700);const q=await at('#title .mright'),r=await swipe(q[0],q[1]+30,0,-100);ck('右の説明の上でなぞっても、消える',!r.bar,r);}
{await ev(()=>document.querySelector('#coopBtn').click());await S(300);const y=await sc();const n=await ev(()=>{const e=[...document.querySelectorAll('#coop input')].find(x=>x.offsetParent&&!/range|checkbox/.test(x.type));if(!e)return null;e.focus();return e.id;});await S(100);await ev(()=>scrollTo(0,scrollY+77));await S(100);await ev(()=>document.activeElement.blur());await S(700);ck('文字を入れ終えたら、ずれが元へ戻る',!!n&&await sc()===y,[n,y,await sc()]);await ev(()=>document.querySelector('#coopBtn').click());await S(200);}
`,
edge:`
console.log('--- 板と、倒れたときの文（横向き）');
await J('(()=>{setTitleView("brief");return 1;})()');await S(300);const TP='#title .tpanel:not([hidden])';
{const L=[];let n=0;for(const b of [true,false]){await bar(b);for(const id of ['coBtn','syBtn','howBtn','creditBtn']){await ev(id=>document.getElementById(id).click(),id);await S(450);const z=await at(TP),q=await at(TP+' .pclose');n++;if(!z||!q||z[3]<0||q[3]<20||z[2]<62||z[4]>812)L.push([id,b,z,q]);await ev(q=>document.querySelector(q).click(),TP+' .pclose');await S(60);}}
 ck('板の「×」が、上の端と、左右の切り欠きにかからない',n===8&&!L.length,L);}
await ev(ml=>{document.querySelector('#title').hidden=true;__vr.startGame(ml);},+(process.env.ML||1));await S(1800);await J('(()=>{P.invuln=1e9;G.pending=[];P.downed=true;G.cleared=true;return 1;})()');await bar(true);await J('(()=>{FS.say();return 1;})()');await S(400);
ck('倒れている間は、「作戦は成功」の文に案内を重ねない',!!await at('#reviveTip')&&/fst/.test(await cls())&&await tipT()==='',[await at('#reviveTip'),await cls(),await tipT()]);
await J('(()=>{P.downed=false;P.downT=0;G.cleared=false;return 1;})()');await S(300);ck('起き上がったら、また出る',await ev(()=>document.querySelector('#reviveTip').hidden)&&/バーが消えます/.test(await tipT()),await tipT());
await J('(()=>{toTitle&&toTitle();return 1;})()').catch(()=>{});await S(500);
`,
play:`
console.log('--- 作戦中（横向き）');
await ev(()=>{if(__vr.ev_('TVIEW')==='hero')document.querySelector('#enterBtn').click();});await bar(false);await S(500);
await ev(ml=>{document.querySelector('#title').hidden=true;__vr.startGame(ml);},+(process.env.ML||1));await S(1500);await J('(()=>{P.invuln=1e9;G.pending=[];return 1;})()');await S(800);
const look=()=>J('[P.yaw,P.pitch].map(v=>+v.toFixed(3))'),dl=(a,b)=>[+(b[0]-a[0]).toFixed(3),+(b[1]-a[1]).toFixed(3)];
{const a=await look(),r=await swipe(560,250,0,-90),b=await look(),r2=await swipe(560,120,0,90),d=await look(),r3=await swipe(520,150,90,0),e=await look();ck('バーが消えている間は、どの向きになぞっても視点が動き、画面は動かない',Math.abs(b[1]-a[1])>.02&&Math.abs(d[1]-b[1])>.02&&Math.abs(e[0]-d[0])>.02&&!r.e&&!r2.e&&!r3.e&&!SF.bar,[dl(a,b),dl(b,d),dl(d,e)]);}
{const q=await at('#bPause'),g=await at('#bSing');ck('一時停止と歌のボタンは、上の端の帯（24px）から離れている',q[3]>=24&&g[3]>=24,[q,g]);const L=[];for(const k of ['bZoom','bSwap','bFire','bJump','joyBase','bReload']){const z=await at('#'+k);if(z)L.push([k,402-z[5]]);}ck('下のボタンは、下の端（21px）から離れている',L.every(x=>x[1]>=21),L);}
await tap(437,6);await S(400);ck('作戦中にバーが戻ると、少しの間だけ案内が出る',SF.bar&&/バーが消えます/.test(await tipT()),await tipT());
{const a=await look(),r=await swipe(520,180,100,0),b=await look();ck('バーが出ていても、横へなぞれば視点が動く',Math.abs(b[0]-a[0])>.02&&!r.e&&SF.bar,[dl(a,b),r]);
 const r1=await swipe(560,100,0,90),d=await look();ck('下へなぞっても、視点が動く',Math.abs(d[1]-b[1])>.02&&!r1.e&&SF.bar,[dl(b,d),r1]);
 const q=await at('#joyBase');await T('touchStart',[[q[0],q[1]]]);for(let k=1;k<=6;k++){await T('touchMove',[[q[0],q[1]-8*k]]);await S(20);}const v=await J('[joy.id!==null,joy.vy]'),s1=await sc();await T('touchEnd',[]);await S(200);ck('左の輪を上へ倒しても、画面は動かない',v[0]&&v[1]<-.3&&SF.bar,[v,s1]);
 const f=await at('#bFire'),a2=await look(),y=await sc(),r2=await swipe(f[0],f[1],0,-80),b2=await look();ck('射撃のボタンから上へなぞっても、画面は動かない（視点が動く）',!r2.e&&SF.bar&&Math.abs(b2[1]-a2[1])>.02,[r2,dl(a2,b2)]);
 const r3=await swipe(560,220,0,-90,{hold:[q[0],q[1]-20]});ck('左の輪を持ったまま視点を上へなぞっても、画面は動かない',!r3.e&&SF.bar,r3);
 await S(4300);ck('案内は、しばらくすると消える',await tipT()==='',await tipT());
 const r4=await swipe(560,230,4,-110);ck('視点を上へなぞると、バーが消える',!r4.bar&&!/fsa/.test(await cls()),[r4,await cls()]);
 const a3=await look();await swipe(560,250,0,-90);ck('そのあとは、また視点が動く',Math.abs((await look())[1]-a3[1])>.02&&await J('lk.id')===null,dl(a3,await look()));}
{const q=await at('#bPause');await tap(q[0],q[1]);await S(300);ck('一時停止を押してもバーは戻らず、止まる',!SF.bar&&await J('G.state')==='paused');await bar(true);await S(500);ck('止まっているときにバーが出ていれば、案内が出る',/画面いっぱい/.test(await tipT()),await tipT());const r=await swipe(650,230,0,-120);ck('止まっているときも、上へなぞると消える',!r.bar&&await J('G.state')==='paused',r);const z=await at('#resumeBtn');await tap(z[0],z[1]);await S(300);ck('再開できる',await J('G.state')==='playing');}
{await bar(true);await S(300);await ev(()=>__vr.ev_('pause()'));await S(200);await ev(()=>document.querySelector('#layoutBtn2').click());await S(200);const q=await at('#bZoom'),y=await sc(),j=await at('#joyBase');await swipe(j[0],j[1],0,-60);const j2=await at('#joyBase');ck('ボタン配置の画面では、輪を上へ動かせる（画面は動かない）',await sc()===y&&j2[1]<j[1]-30&&SF.bar,[j,j2]);const la=await at('#layoutAlpha'),v0=await ev(()=>document.querySelector('#layoutAlpha').value);await swipe(la[4]-6,la[1],-60,0);ck('濃さのつまみも、指で動かせる',await pd()===false&&await sc()===y,[v0,await ev(()=>document.querySelector('#layoutAlpha').value)]);await ev(()=>{document.querySelector('#layoutReset').click();document.querySelector('#layoutDone').click();});await S(200);await ev(()=>__vr.ev_('resume()'));}
`,
never:`
console.log('--- なぞってもバーが消えないブラウザ');
SF.never=true;await bar(true);await S(800);const pl=await J('G.state')==='playing';
if(!pl){await ev(()=>{if(__vr.ev_('TVIEW')==='hero')document.querySelector('#enterBtn').click();});await S(300);}
{let n=0;for(;n<5&&/fsa/.test(await cls());n++){const r=await swipe(560,230,0,-110);await S(1600);console.log('  ',n+1,r.e,await cls());}ck('3 回なぞって消えなければ、やめる',n===3&&/fsn/.test(await cls())&&!/fsa/.test(await cls()),[n,await cls()]);}
if(pl){await J('(()=>{P.pitch=0;return 1;})()');const f=()=>J('P.pitch'),a=await f(),r=await swipe(560,230,0,-90);ck('そのあとは、上へなぞると視点が動く',Math.abs(await f()-a)>.02&&!r.e,[a,await f(),r]);await J('(()=>{pause();return 1;})()');await S(200);}
ck('別の方法の案内に変わる',/ツールバーを非表示|Safari で開く/.test(await tipT()),await tipT());if(pl){await J('(()=>{resume();return 1;})()');await S(200);}
SF.never=false;await bar(false);await S(500);ck('ほかの方法でバーが消えたら、案内も消える',await tipT()===''&&!/fsn|fsa/.test(await cls()),await cls());await bar(true);await S(500);ck('また出たら、はじめから待つ',/fsa/.test(await cls()),await cls());
`,
port:`
console.log('--- 縦向き');
if(await J('G.state')!=='title'){await J('(()=>{toTitle();return 1;})()');await S(800);}
await ev(()=>{document.documentElement.style.setProperty('--xl','754px');document.documentElement.style.setProperty('--xs','714px');});Object.assign(SF,{w:402,lo:714,hi:754,bar:true});await J('(()=>{setTitleView("hero");return 1;})()');await size();await S(1500);
ck('縦向きでは、横向きをすすめる案内になる',/横向き/.test(await tipT()),[await cls(),await tipT()]);
await J('(()=>{setTitleView("brief");return 1;})()');await S(300);
{const o=await at('#title .mlist ol'),x0=await ev(()=>document.querySelector('#title .mlist ol').scrollLeft),r=await swipe(o[0]+60,o[1],-150,0);await S(400);const x1=await ev(()=>document.querySelector('#title .mlist ol').scrollLeft);ck('作戦の札は、横に送れる',x1>x0+40&&!r.e,[x0,x1,r]);
 const r2=await swipe(200,600,0,-150);ck('上へなぞると、バーが消える',!r2.bar&&!/fsa/.test(await cls()),r2);const t0=await ev(()=>document.querySelector('#title').scrollTop),r3=await swipe(200,600,0,-200);await S(400);const t1=await ev(()=>document.querySelector('#title').scrollTop);ck('そのあとは、一覧を送れる',t1>t0+40&&!r3.e&&!SF.bar,[t0,t1,r3]);}
await ev(ml=>{document.querySelector('#title').hidden=true;__vr.startGame(ml);},+(process.env.ML||1));await S(1800);await J('(()=>{P.invuln=1e9;G.pending=[];return 1;})()');await bar(true);await S(300);
{const z=await at('#fsTip'),L=[];for(const k of ['bReload','joyBase','bFire','bZoom','bPause','bSing']){const q=await at('#'+k);if(z&&q&&q[2]<z[4]&&q[4]>z[2]&&q[3]<z[5]&&q[5]>z[3])L.push(k);}ck('作戦中にバーが戻ると案内が出て、ボタンに重ならない',!!z&&/バーが消えます/.test(await tipT())&&!L.length,[z,L]);
 const r=await swipe(300,330,0,-110);ck('視点を上へなぞると、バーが消える',!r.bar&&!/fsa/.test(await cls()),r);}
`,
pc:`
console.log('--- PC');
ck('iPhone のための仕組みは動かない',await cls()===''&&!await at('#fsTip')&&await ev(()=>getComputedStyle(document.body).overflow)==='hidden',await cls());
await ev(()=>document.querySelector('#enterBtn').click());await S(400);const lab=()=>ev(()=>document.querySelector('#fsBtn').textContent),fe=()=>ev(()=>!!document.fullscreenElement);
{const q=await at('#fsBtn');ck('「全画面」のボタンが出る',!!q&&await lab()==='全画面 OFF',[q,await lab()]);await p.mouse.click(q[0],q[1]);await S(700);ck('押すと、全画面になる',await fe()&&await lab()==='全画面 ON',await lab());const q2=await at('#fsBtn');await p.mouse.click(q2[0],q2[1]);await S(700);ck('もう一度押すと、もどる',!await fe()&&await lab()==='全画面 OFF',await lab());
 const q3=await at('#fsBtn');await p.mouse.click(q3[0],q3[1]);await S(700);await ev(()=>document.exitFullscreen());await S(500);ck('一覧で、Esc で外したら OFF になる',await lab()==='全画面 OFF',await lab());const q4=await at('#fsBtn');await p.mouse.click(q4[0],q4[1]);await S(600);}
await ev(ml=>{document.querySelector('#title').hidden=true;__vr.startGame(ml);},1);await S(1500);await J('(()=>{P.invuln=1e9;G.pending=[];return 1;})()');
{await ev(()=>document.exitFullscreen());await J('(()=>{pause();return 1;})()');await S(500);const z=await at('#fsBtn2');ck('作戦の途中で外れても、一時停止の画面では ON のまま',!!z&&await ev(()=>document.querySelector('#fsBtn2').textContent)==='全画面 ON'&&!await fe());const q=await at('#resumeBtn');await p.mouse.click(q[0],q[1]);await S(800);ck('再開を押すと、全画面にもどる',await fe()&&await J('G.state')==='playing',[await fe(),await J('G.state')]);}
`};
const T0=Date.now();fs.writeFileSync('./_full.mjs',s.slice(0,i)+body+K.map(k=>'{'+parts[k]+'}').join('\n')+"\nconsole.log(NG?'× '+NG+' 個':'全部 ○（'+OK+' 個）');"+s.slice(j));
try{await import('./_full.mjs');}finally{fs.unlinkSync('./_full.mjs');}console.log('時間',((Date.now()-T0)/1000).toFixed(0)+' 秒');
