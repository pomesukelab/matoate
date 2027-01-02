// ================= ほかの端末への引き継ぎ =================
// 2 台で「データ引き継ぎ」を開くと、それぞれに 4 桁の番号が出る。片方の番号をもう片方に入れると 2 台がつながり、番号を出していた側で「合わせる」を押すと、両方の記録が同じになる。
// つなぎ方は二人プレイと同じ（PeerJS の無料の共有サーバーは、2 台を引き合わせるだけ。記録は 2 台の間を、暗号化されて通る）。
//   クリア、最短時間、アーマー、武器、実績、作戦ごとの記録 … 進んでいるほう（mergeSave）　途中のセーブ … 新しいほう　設定（画質、音、ボタン配置）… そのまま
// SY.st … off 閉じている　open 番号を用意中　wait 相手待ち　join つないでいる　ask 押すのを待つ　send やりとり中　done 終わり　ng サーバーに届かない
var SY={on:false,st:'off',n:0,code:'',peer:null,c:null,host:false,out:null,to:'',want:'',re:0,o:null,buf:null,got:0,r:null,far:false,msg:'',ng:false,tm:0,tq:0};
const SYID='uchuu-bouei-save-',SYN={q:'Quest',i:'iPhone',p:'iPad',a:'Android',c:'PC'};
function syKind(){const u=navigator.userAgent;return QUEST?'q':/iPhone|iPod/.test(u)?'i':/iPad/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1?'p':/Android/.test(u)?'a':'c';}
function sySum(){ // この端末の記録のあらまし
  ensureOwned();return {k:syKind(),c:MISSIONS.filter((_,i)=>DIFFS.some((_,d)=>save.cleared[d+':'+i])).length,d:Object.keys(save.cleared).length,a:BASE_HP+save.armor,w:save.owned.length,s:Object.keys(svList()).length};}

// ---- つなぐ ----
function sySt(st,msg,ng){SY.st=st;SY.msg=msg||'';SY.ng=!!ng;syDraw();}
function sySend(o,k){k=k||SY.c;if(k&&k.open)try{k.send(o);}catch(e){}}
async function syOpen(){ // 画面を開いた：番号を出して待つ
  if(SY.on)return;const n=++SY.n;Object.assign(SY,{on:true,code:'',to:'',want:'',re:0,o:null,r:null,far:false,out:null,c:null,buf:null});sySt('open');coWake(true);
  try{await p2pLib();}catch(e){if(n===SY.n)sySt('ng','通信の部品を読み込めませんでした。',1);return;}
  if(n===SY.n)syPeer(0);}
function syPeer(t){
  const n=SY.n,code=String(1000+(Math.random()*9000|0)),p=SY.peer=new Peer(SYID+code,p2pOpt()),me=()=>n===SY.n&&p===SY.peer;let up=false;
  p.on('open',()=>{if(!me()||up)return;up=true;SY.code=code;if(SY.want){const w=SY.want;SY.want='';syJoin(w);}else if(SY.st==='open')sySt('wait');});
  p.on('error',e=>{if(!me())return;if(!up&&e.type==='unavailable-id'&&t<6){p.destroy();syPeer(t+1);return;}
    if(e.type==='peer-unavailable'){if(SY.out)syMiss('その番号の端末が見つかりません。番号と、もう 1 台でも「データ引き継ぎ」を開いているかを確かめてください。');return;}
    if(!up)sySt('ng',p2pWhy(e.type),1);});
  p.on('disconnected',()=>setTimeout(()=>{if(me()&&!p.destroyed&&p.disconnected)try{p.reconnect();}catch(e){}},1500));
  p.on('connection',k=>{const from=String(k.peer).slice(SYID.length),bye=o=>k.on('open',()=>{sySend(o,k);setTimeout(()=>k.close(),500);});
    if(!me()||SY.st==='send'||SY.st==='done'||SY.c&&SY.c.open&&SY.c.peer!==k.peer)bye({k:'full'}); // もう、ほかの端末とつながっている
    else if(SY.out&&SY.out.code===from&&SY.code<from)k.on('open',()=>k.close()); // 2 台で同時に番号を入れた。番号の小さい側からの線だけを残す
    else syLink(k,true);});}
function syLink(k,host){
  k.on('open',()=>{if(!SY.on||!host&&(!SY.out||SY.out.k!==k)){k.close();return;}
    const old=SY.c;syOut();SY.c=k;SY.host=host;SY.o=null;if(old&&old!==k)old.close();sySend({k:'hi',v:1,s:sySum()});});
  k.on('data',m=>{if(k===SY.c&&m&&typeof m==='object')try{syGot(m);}catch(e){console.warn('引き継ぎ',e);sySend({k:'bye'});syDrop();sySt('wait','もう 1 台の記録を読めませんでした。2 台ともページを読み込み直して、もう一度試してください。',1);}});
  const end=()=>{if(k===SY.c)syLost();else if(SY.out&&SY.out.k===k)syMiss(p2pWhy('time'));};k.on('close',end);k.on('error',end);}
function syOut(){if(SY.out){clearTimeout(SY.out.t);SY.out=null;}}
function syDrop(){const k=SY.c;SY.c=null;SY.buf=null;if(k)setTimeout(()=>{try{k.close();}catch(e){}},300);}
function syCode(v){return String(v||'').normalize('NFKC').replace(/\D/g,'').slice(0,4);} // 全角の数字でもよい
function syJoin(code){ // 番号を入れた側
  code=syCode(code);if(!SY.on||SY.st==='send'||SY.st==='done')return;
  if(code.length<4){sySt(SY.st,'もう 1 台に出ている 4 桁の番号を入れてください。',1);return;}
  if(code===SY.code){sySt('wait','それは、この端末の番号です。もう 1 台に出ている番号を入れてください。',1);return;}
  if(SY.st==='ng')syAgain();
  if(!SY.code){SY.want=code;sySt('open');return;}
  SY.to=code;  syOut();syDrop();let k=null;try{k=SY.peer.disconnected?null:SY.peer.connect(SYID+code,{reliable:true,serialization:'json'});}catch(e){}
  if(!k){syMiss(p2pWhy(''));return;}
  SY.out={k,code,t:setTimeout(()=>{if(SY.out&&SY.out.k===k){try{k.close();}catch(e){}syMiss(p2pWhy('time'));}},SY.re?9000:25000)};syLink(k,false);
  if(!SY.re)sySt('join',`${code} の端末につないでいます…`);}
function syMiss(why){ // つながらなかった。いったんつながったあとなら、3 分の間は自分でつなぎ直す（Quest を外して画面が消えたときなど）
  syOut();if(SY.re&&performance.now()<SY.re){clearTimeout(SY.tm);const n=SY.n;SY.tm=setTimeout(()=>{if(n===SY.n&&SY.re&&!SY.c)syJoin(SY.to);},2500);return;}
  SY.re=0;sySt('wait',why,1);}
function syLost(){ // つながっていた線が切れた
  const host=SY.host;SY.c=null;SY.buf=null;clearTimeout(SY.tq);if(SY.st==='done')return;
  if(SY.st==='send'){if(SY.r)syEnd();else{SY.re=0;sySt('wait','途中で切れました。この端末の記録は、変わっていません。もう一度、番号を入れてください。',1);}return;}
  if(host){sySt('wait','いったん切れました。つながり直すのを待っています。');return;}
  if(!SY.re)SY.re=performance.now()+180000;sySt('join','いったん切れました。つなぎ直しています…　もう 1 台の画面を、つけたままにしてください。');syMiss('');}
function syClose(){ // 画面を閉じた、出撃した
  if(!SY||!SY.on)return;sySend({k:'bye'});SY.n++;SY.on=false;SY.re=0;clearTimeout(SY.tm);clearTimeout(SY.tq);syOut();const p=SY.peer;SY.peer=SY.c=SY.buf=null;SY.code='';if(p)setTimeout(()=>{try{p.destroy();}catch(e){}},250);
  if(!NET.role)coWake(false);sySt('off');}
function syAgain(){syClose();syOpen();}
function syLeave(){syClose();if(syPanel()){$('sync').hidden=true;$('syBtn').setAttribute('aria-expanded','false');}}

// ---- やりとり ----
function syGot(m){
  if(m.k==='hi'){if(m.v!==1){sySend({k:'bye'});syDrop();sySt('wait','片方のゲームが古い版です。2 台ともページを読み込み直してください。',1);return;}
    const s=m.s||{},q=v=>clamp(Math.round(+v)||0,0,1e6);SY.o={k:SYN[s.k]?s.k:'c',c:q(s.c),d:q(s.d),a:q(s.a),w:q(s.w),s:q(s.s)};SY.re=0;try{sfx.uiOk();}catch(e){}sySt('ask');}
  else if(m.k==='full'){SY.re=0;syDrop();sySt('wait','その端末は、いま別の端末とつながっています。',1);}
  else if(m.k==='bye'){SY.re=0;if(SY.st==='done')return;const h=SY.host;syDrop();sySt('wait',h?'もう 1 台が、画面を閉じました。':'もう 1 台で「やめる」が押されたか、画面が閉じられました。',1);}
  else if(m.k==='go'){if(!SY.host&&SY.st==='ask')syPush();}
  else if(m.k==='d'){if(SY.st!=='send'||SY.r)return;const n=m.n|0,i=m.i|0;if(n<1||n>2000||i<0||i>=n||typeof m.s!=='string'||m.s.length>4000||SY.buf&&SY.buf.length!==n)throw new Error('形が違う');
    if(!SY.buf){SY.buf=new Array(n).fill(null);SY.got=0;}if(SY.buf[i]===null){SY.buf[i]=m.s;SY.got++;syWatch();}
    if(SY.got===n){const s=SY.buf.join('');SY.buf=null;SY.r=syTake(JSON.parse(s));sySend({k:'end'});if(SY.far)syEnd();else syDraw();}}
  else if(m.k==='end'){SY.far=true;if(SY.r)syEnd();}}
function syAgree(){if(SY.st==='ask'&&SY.host&&SY.c&&SY.c.open){sySend({k:'go'});syPush();}} // 番号を出していた側で「合わせる」を押した
function syNo(){sySend({k:'bye'});syDrop();SY.re=0;sySt('wait');}
function syPush(){ // 記録を小分けにして送る（PeerJS の JSON は、1 回に 16KB まで）
  const s=JSON.stringify(syPack()),n=Math.ceil(s.length/4000);SY.r=null;SY.far=false;SY.buf=null;sySt('send');for(let i=0;i<n;i++)sySend({k:'d',i,n,s:s.slice(i*4000,i*4000+4000)});syWatch();}
function syWatch(){clearTimeout(SY.tq);const k=SY.c;SY.tq=setTimeout(()=>{if(k&&k===SY.c&&SY.st==='send'){try{k.close();}catch(e){}if(k===SY.c)syLost();}},30000);} // 30 秒、何も届かなければ切れたとみなす
function syEnd(){clearTimeout(SY.tq);sySt('done');const p=SY.peer;setTimeout(()=>{if(p)try{p.destroy();}catch(e){}},1500);SY.peer=null;SY.c=null;SY.code='';try{sfx.pickup();}catch(e){}
  try{if(navigator.storage&&navigator.storage.persist&&!/Firefox/.test(navigator.userAgent))navigator.storage.persist().catch(()=>{});}catch(e){}}

// ---- 記録を合わせる ----
function syPack(){
  ensureOwned();recInit();const sv=[],rec={};for(const k of ['cleared','best','hito','zen','armor','diff','owned','loadout','armorLog','stats','ach','tot'])rec[k]=save[k];
  SV.L=null;const L=svList();for(const i in L)for(const k in L[i]){const s=localStorage.getItem(SV.K+k+'.'+i);if(s)sv.push([k,+i,s]);}
  return {v:1,rec,sv,x:svEnds()};}
// 受け取った記録は、知っている形の物だけを使う（作戦、難易度、武器、実績の名前と、ふつうの大きさの数）
function syClean(o){
  o=o&&typeof o==='object'?o:{};const n=(v,b)=>typeof v==='number'&&v>=0&&v<=b?v:null,T=q=>q&&typeof q==='object'?Object.entries(q).slice(0,500):[],I=(v,b)=>Number.isInteger(v)&&v>=0&&v<b,W=id=>ARSENAL.some(w=>w.id===id),
    M=k=>{const q=/^(\d):(\d{1,2})$/.exec(k);return !!q&&!!DIFFS[q[1]]&&!!MISSIONS[q[2]];},r={mv:2,av:2,cleared:{},best:{},hito:{},armor:n(o.armor,1e5)||0,owned:(Array.isArray(o.owned)?o.owned:[]).filter(W),armorLog:[],ach:{},tot:{},stats:{}};
  for(const [k,v] of T(o.cleared))if(M(k)&&v)r.cleared[k]=true;
  for(const [k,v] of T(o.best))if(M(k)&&n(v,1e6))r.best[k]=v;
  for(const [k,v] of T(o.hito))if(/^\d{2,3}$/.test(k)&&n(v,1e6))r.hito[k]=Math.round(v);
  {const z=zenKire(o.zen);if(z)r.zen=z;}
  for(const a of (Array.isArray(o.armorLog)?o.armorLog:[]).slice(-300)){const q=a||{};if(I(q.m,MISSIONS.length)&&I(q.d,DIFFS.length)&&n(q.t,1e14)&&n(q.v,1e5))r.armorLog.push({t:q.t,m:q.m,d:q.d,v:q.v,tot:n(q.tot,1e5)||0});}
  for(const [k,v] of T(o.ach))if(n(v,1e14)&&ACH.some(a=>a[0]===k))r.ach[k]=v;
  for(const [k,v] of T(o.tot))if(/^[a-z]{1,12}$/i.test(k)&&n(v,1e9))r.tot[k]=v;
  for(const [k,v] of T(o.stats))if(M(k)&&v)r.stats[k]={n:n(v.n,1e6)||0,w:n(v.w,1e6)||0,k:n(v.k,1e6)||0,dm:n(v.dm,1e7),t:n(v.t,1e6)};
  if(Array.isArray(o.loadout)&&o.loadout.length===2&&o.loadout.every(W))r.loadout=o.loadout.slice();if(I(o.diff,DIFFS.length))r.diff=o.diff;
  return r;}
function sySafe(v,d){ // 途中のセーブの中身：数と、記号の入らない短い文字だけ
  if(v===null||typeof v==='boolean')return true;if(typeof v==='number')return Number.isFinite(v);if(typeof v==='string')return v.length<=40?!/[<>&"'`\\]/.test(v):v.length<=400&&/^[0-\[\]-m]+$/.test(v); // 長い文字は、作戦の様子を 1 字ずつ書いた物（32 番のまゆ 214 字、35 番の溝 144 字。空白も引用符も / も無いので、札にしても何も動かない）だけ
  if(typeof v!=='object'||d>6)return false;if(Array.isArray(v))return v.every(q=>sySafe(q,d+1));return Object.keys(v).every(k=>k!=='__proto__'&&sySafe(k,9)&&sySafe(v[k],d+1));}
function sySave(q){ // 途中のセーブ 1 つを確かめる。よければ [見出し, 中身の文字]
  if(!Array.isArray(q)||q[0]!=='m'&&q[0]!=='a'||!Number.isInteger(q[1])||typeof q[2]!=='string'||q[2].length>5e5)return null;
  try{const j=q[2].indexOf('\n'),b=q[2].slice(j+1),h=JSON.parse(q[2].slice(0,j)),R=JSON.parse(b),n=(v,z)=>Number.isInteger(v)&&v>=0&&v<=z;
    if(!svHead(h)||h.m!==q[1]||!n(h.d,9)||!n(h.w,99)||!n(h.n,99)||!n(h.t,1e14)||!/^[a-z0-9]{1,16}$/.test(h.run)||!sySafe(R,0)||R.m!==h.m||R.d!==h.d||!Number.isFinite(R.seed)||!R.g||!R.p||!R.w)return null;
    for(const [k,z] of [['e',400],['n',80],['k',300],['V',20],['b',9000],['c',2000]])if(!Array.isArray(R[k])||R[k].length>z)return null;
    if(R.arm&&Object.values(R.arm).some(q=>Array.isArray(q)&&q.length>60))return null;
    return [{v:1,t:Math.min(h.t,Date.now()),m:h.m,d:h.d,w:h.w,n:h.n,x:h.x?1:0,vr:QUEST||h.vr?1:0,run:h.run},b];}catch(e){return null;}}
function syTake(o){ // 合わせて、変わった所を返す
  if(!o||o.v!==1)throw new Error('版が違う');
  const a=sySum(),c=syClean(o.rec),mt=!a.d&&!save.armor,r={a,add:0,lost:0};mergeSave(c);if(save.armorLog.length>300)save.armorLog.splice(0,save.armorLog.length-300);
  if(mt&&(c.armor||Object.keys(c.cleared).length)){if(c.loadout)save.loadout=c.loadout;if(c.diff!=null){diffIdx=save.diff=c.diff;DF=DIFFS[diffIdx];}} // まだ遊んでいない端末には、選んでいる武器と難易度も写す
  persist();
  const X=svEnds(o.x);SV.L=null;
  for(const q of (Array.isArray(o.sv)?o.sv:[]).slice(0,99)){const s=sySave(q);if(!s)continue;const h=s[0],k=q[0],my=(svList()[h.m]||{})[k];
    if(my&&my.t>=h.t||X[h.run+k]>=h.t)continue;try{localStorage.setItem(SV.K+k+'.'+h.m,JSON.stringify(h)+'\n'+s[1]);const L=svList();(L[h.m]=L[h.m]||{})[k]=h;r.add++;}catch(e){r.lost++;}}
  const L=svList();for(const i of Object.keys(L))for(const k of ['m','a'])if(L[i]&&L[i][k]&&X[L[i][k].run+k]>=L[i][k].t)svDel(k,+i);
  const b=svBest();selMission=0;for(let i=0;i<MISSIONS.length;i++)if(unlockedRaw(i))selMission=i;if(b)selMission=b.i;
  r.b=sySum();renderMissions();if(VR.on)UI.dirty=true;return r;}
function syNews(r){ // この端末で変わった所を、文にする
  const a=r.a,b=r.b,L=[];if(b.c>a.c)L.push(['クリア',`${a.c} → ${b.c}`]);else if(b.d>a.d)L.push(['難易度ごとのクリア',`${b.d-a.d} 件 追加`]);if(b.a>a.a)L.push(['最大アーマー',`${a.a} → ${b.a}`]);if(b.w>a.w)L.push(['武器',`${a.w} → ${b.w} 種類`]);if(r.add)L.push(['途中のセーブ',`${r.add} 件 届いた`]);return L;}

// ---- 画面（スマホ、PC、Quest のブラウザ） ----
function syPanel(){return $('sync')&&!$('sync').hidden;}
function syShow(){setTitleView('brief');closePanels(null);$('sync').hidden=false;$('syBtn').setAttribute('aria-expanded','true');syOpen();syDraw();if(!coarse)try{$('syCode').focus();}catch(e){}setTimeout(sySee,60);}
function sySee(){if(syPanel())try{$('sync').scrollIntoView({block:'nearest'});}catch(e){}} // スマホの縦では、板は下のほうに開く
const syName=()=>SY.o?SYN[SY.o.k]:'もう 1 台';
// 「|」は、行を折り返してよい所（スマホとPCの画面）
function syLead(){return {open:'番号を用意しています…',wait:'もう 1 台でも|「データ引き継ぎ」を開いて、|どちらか片方に、|相手の番号を|入れてください。',join:'つないでいます…',ask:SY.host?`${syName()} と|つながりました。|記録を|合わせますか。`:`${syName()} と|つながりました。|${syName()} のほうで|「合わせる」を|押してください。`,send:SY.r?'もう 1 台が|終わるのを|待っています…':'記録を|合わせています…',done:SY.far?'合わせました。|2 台とも、|同じ記録に|なりました。':'この端末は|合わせました。|もう 1 台は|途中で切れたので、|そちらの画面も|見てください。',ng:'つなげませんでした。'}[SY.st]||'';}
function syRows(){ // 見せる表：つながったら 2 台の記録、終わったら変わった所
  const row=(s,...v)=>[s,...v];if(SY.st==='ask'){const m=sySum(),o=SY.o;return [row('','この端末',SYN[o.k]),row('クリア',`${m.c}/${MISSIONS.length}`,`${o.c}/${MISSIONS.length}`),row('最大アーマー',m.a,o.a),row('武器',m.w+' 種類',o.w+' 種類'),row('途中のセーブ',m.s+' 作戦',o.s+' 作戦')];}
  if(SY.st==='done'&&SY.r){const L=syNews(SY.r);if(SY.r.lost)L.push(['入らなかったセーブ',`${SY.r.lost} 件（空き容量が足りません）`]);return L.length?L:[row('この端末の記録','もともと、そろっていました')];}return [];}
function syDraw(){
  if(VR.on)UI.dirty=true;if(!syPanel())return;const s=SY.st,two=s==='open'||s==='wait'||s==='join';
  $('sync').dataset.st=s;$('syLead').textContent=syLead().replace(/\|/g,'\u200b');$('syPair').hidden=!two;$('syNum').textContent=SY.code||'----';$('sySt').textContent=SY.msg;$('sySt').className='note'+(SY.ng?' ng':'');$('syGo').disabled=s==='join';
  const T=$('syTbl'),R=syRows();T.textContent='';T.hidden=!R.length;R.forEach((q,i)=>{const tr=T.insertRow();q.forEach((v,j)=>{const c=document.createElement(j&&!(s==='ask'&&!i)?'td':'th');c.textContent=v;tr.appendChild(c);});});
  $('syOk').hidden=!(s==='ask'&&SY.host);$('syNo').hidden=s!=='ask';$('syAgain').hidden=s!=='done'&&s!=='ng';$('syAgain').textContent=s==='ng'?'もう一度つなぐ':'別の端末とも合わせる';$('syNote').hidden=!two;}
$('syBtn').addEventListener('click',()=>{if(syPanel())closePanels(null);else syShow();});
$('syBtnT').addEventListener('click',e=>{e.stopPropagation();if(!TREADY)return;initAudio();bgmStart();sfx.uiOk();syShow();});
$('syCode').addEventListener('input',()=>{const v=syCode($('syCode').value);if(v.length===4){$('syCode').blur();initAudio();SY.re=0;syJoin(v);}});
$('syCode').addEventListener('keydown',e=>{if(e.key==='Enter'){SY.re=0;syJoin($('syCode').value);}});
$('syCode').addEventListener('focus',()=>{$('syCode').value='';});
$('syGo').addEventListener('click',()=>{initAudio();SY.re=0;syJoin($('syCode').value);});
$('syOk').addEventListener('click',syAgree);$('syNo').addEventListener('click',syNo);
$('syAgain').addEventListener('click',syAgain);
addEventListener('pagehide',()=>{sySend({k:'bye'});});

// ---- 画面（VR の作戦室） ----
function uSyWrap(x,s,X,Y,w,sz,lh,col){ // 「|」の所だけで折り返す
  x.font=`900 ${sz}px ${VRF}`;let l='';for(const q of s.split('|')){if(l&&x.measureText(l+q).width>w){uT(x,l,X,Y,sz,col,'left',900);Y+=lh;l='';}l+=q;}uT(x,l,X,Y,sz,col,'left',900,w);}
function uiSync(x){
  uT(x,'データ引き継ぎ',40,176,46,UC.tx,'left',900);uT(x,'スマホや PC の記録と合わせて、続きを遊べます',40,218,26,UC.dim);
  const url=(location.host+location.pathname).replace(/index\.html$/,'');let y=276;
  for(const [n,a,b] of [['1','スマホか PC で、このページを開く',url],['2','「データ引き継ぎ」を押し、右の番号を入れる','スマホの画面は、つけたままにします'],['3','ここで「合わせる」を押す','2 台とも、同じ記録になります']]){x.fillStyle=UC.hz;x.beginPath();x.arc(66,y-10,24,0,7);x.fill();uT(x,n,66,y,30,UC.ink,'center',900);uT(x,a,108,y,28,UC.tx,'left',700,500);uT(x,b,108,y+38,23,n==='1'?UC.hz:UC.dim,'left',700,500);y+=112;}
  y=uWrap(x,'クリア記録、アーマー、武器は進んでいるほうに、途中のセーブは新しいほうにそろえます。',40,y,570,23,32,2,UC.tx,700);uWrap(x,'スマホが見えにくいときは、VRを終えて、ブラウザの画面の「データ引き継ぎ」でもできます。',40,y+6,570,23,32,2,UC.dim,700);
  const s=SY.st,R=syRows();x.fillStyle='rgba(239,230,210,.06)';x.fillRect(660,130,580,470);
  if(s==='ask'||s==='done'){uSyWrap(x,syLead(),690,180,520,28,38,s==='done'?UC.ok:UC.tx);
    R.forEach((q,i)=>{const Y=284+i*60;if(s==='ask'){uT(x,q[0],690,Y,26,UC.dim);uT(x,String(q[1]),1010,Y,i?30:23,i?UC.tx:UC.dim,'right',700,150);uT(x,String(q[2]),1210,Y,i?30:23,i?UC.tx:UC.dim,'right',700,150);}else{uT(x,q[0],690,Y,26,UC.dim,'left',700,240);uT(x,String(q[1]),1210,Y,30,UC.tx,'right',700,270);}if(i||s==='done'){x.fillStyle='rgba(239,230,210,.12)';x.fillRect(690,Y+18,520,2);}});}
  else if(s==='send')uSyWrap(x,syLead(),690,340,520,34,46,UC.tx);
  else{uT(x,'この端末の番号',950,190,28,UC.dim,'center');uT(x,SY.code?SY.code.split('').join(' '):'- - - -',950,340,150,SY.code?UC.hz:UC.dim,'center',400,560,VRD);uT(x,s==='open'?'番号を用意しています…':s==='ng'?'つなげませんでした':'スマホや PC に、この番号を入れてください',950,430,26,UC.tx,'center',700,540);if(SY.msg)uWrap(x,SY.msg,690,482,520,24,34,3,SY.ng?UC.hz:UC.dim,700);}
  if(s==='ask'&&SY.host){uB(x,660,622,376,110,'合わせる',{on:true,sz:46,wt:900,id:'sync_ok'},()=>syAgree());uB(x,1056,622,184,110,'やめる',{sz:30},()=>syNo());}
  else if(s==='done')uB(x,660,622,580,110,'作戦を選ぶ',{on:true,sz:42,wt:900},uSet(()=>{UI.tab='m';UI.ms=clamp(selMission-3,0,Math.max(0,MISSIONS.length-8));syClose();}));
  else if(s==='ng')uB(x,660,622,580,110,'もう一度つなぐ',{on:true,sz:42,wt:900,id:'sync_again'},syAgain);}
