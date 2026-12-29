// ================= 2 台をつなぐ通信（二人プレイ） =================
// 公開ページには Claude の部屋の機能が無いので、WebRTC で 2 台を直接つなぐ。はじめの引き合わせだけ、PeerJS の無料の共有サーバーを使う。
// 中継は無い（PeerJS の無料の中継サーバーは無くなった。2026-12-28 に確かめた）。直接つながらない回線どうしでは遊べない。呼び方は元の room 機能にそろえてある。
var P2P={id:'uchuu-bouei-coop-',lib:null,me:null,err:'',taken:false,vpn:false,mic:false,step:0,a:{},b:{},rec:'',miss:false,wait:false,ask:false,ms:null,hn:0,re:false};
try{P2P.vpn=localStorage.getItem('hf.vpn')==='1';}catch(e){}
function p2pOpt(){return Object.assign({debug:0,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'}],sdpSemantics:'unified-plan'}},window.P2POPT||{});}
// ---- 自宅の Wi‑Fi の 1 台と、外から自宅へ VPN でつないだ 1 台で遊ぶとき
// ブラウザは、家の中での住所（192.168…）を相手に見せず、その場限りの名前に変えて送る。VPN ごしではその名前が引けないので、通り道が開かない。
// マイクを許可したページでは住所をそのまま送る決まり（Safari も Chrome も）なので、許可だけもらって、マイクはすぐ止める。音は録らないし、送らない。
async function p2pMic(){if(P2P.mic)return true;const M=navigator.mediaDevices;if(!M||!M.getUserMedia)return false;
  try{const m=await M.getUserMedia({audio:true});for(const t of m.getTracks())t.stop();P2P.mic=true;P2P.mng='';}catch(e){P2P.mng=String(e&&e.name);P2P.mic=/NotReadable|Abort/.test(P2P.mng);} // 通話中などでマイクを使えなくても、「許可」を選んでいれば住所は隠されない
  if(AC&&AC.state!=='running')try{AC.resume();}catch(e){}return P2P.mic;}
// 許可のあとも家の中の住所が隠れたままの端末のため（マイクを使っている間だけ見せる、という作りかもしれない。iPhone では確かめられていない）：つながるまでマイクを開いたままにして、呼び直す。音は使わず、つながったら閉じる
async function p2pHold(){if(P2P.ms||P2P.hn>1)return false;P2P.hn++;try{const m=P2P.ms=await navigator.mediaDevices.getUserMedia({audio:true});setTimeout(()=>{if(P2P.ms===m)p2pDrop();},60000);return true;}catch(e){return false;}}
function p2pDrop(){const m=P2P.ms;P2P.ms=null;P2P.hn=0;if(!m)return;for(const t of m.getTracks())t.stop();if(AC&&AC.state!=='running')try{AC.resume();}catch(e){}}
const vpnNg=()=>/\bLine\/|FBA[NV]|Instagram|Twitter|MicroMessenger/i.test(navigator.userAgent)?'アプリの中の画面では、マイクの許可をもらえないことがあります。このページを Safari か Chrome で開き直してから、「VPN ごしに遊ぶ」を押してください（音は使いません）。':P2P.mng==='NotFoundError'?'マイクが見つからないので、VPN ごしにはつなげません（音は使いませんが、許可をもらうのにマイクが要ります）。マイクのある機械で試してください。':'マイクが許可されなかったので、VPN ごしにはつなげません（音は使いません）。ページを開き直して、もう一度「VPN ごしに遊ぶ」を押し、「許可」を選んでください。';
async function coVpn(){if(P2P.vpn){P2P.vpn=false;}else{P2P.vpn=await p2pMic();if(!NET.role||NET.role==='host'&&!NET.matePeer)coopMsg(!P2P.vpn?vpnNg():NET.role?`部屋番号は ${NET.code} です。相手のスマホでも「VPN ごしに遊ぶ」を ON にしてから、この番号を入れてもらってください。`:'ON にしました。相手のスマホでも ON にしてから、部屋を作るか、番号で参加してください。');}
  vpnKeep();}
function vpnKeep(){P2P.ask=false;try{localStorage.setItem('hf.vpn',P2P.vpn?'1':'0');}catch(e){}renderCoop();}
// どこまで進んだか（参加する側の画面に出す）と、止まったときの文
const P2PS=['','引き合わせのサーバーにつないでいます','相手の部屋をさがしています','2 台の間の通り道を開いています'];
function p2pStep(n){if(NET.role!=='guest'||NET.room)return;P2P.step=n;if(P2P.wait&&n<3)return;coopMsg(`部屋 ${NET.code} につないでいます…（${n}/3　${P2PS[n]}）`);}
// 通り道の候補の種類だけを数える（住所そのものは残さない）：内＝家の中の住所、隠＝隠された名前、外＝外から見た住所
function p2pCand(o,s){const m=/ (\S+) \d+ typ (\w+)/.exec(String(s||''));if(!m)return;const v=m[1].includes(':')?6:4;o[m[2]==='host'?(/\.local$/i.test(m[1])?'隠':'内'+v):m[2]==='relay'?'中継':'外'+v]=1;}
function p2pWatch(k,ans,re){const p=k&&k.peerConnection;P2P.a={};P2P.b={};if(!p)return;const a=P2P.a,b=P2P.b;let hk=0;p.addEventListener('icecandidate',e=>{p2pCand(a,e.candidate&&e.candidate.candidate);
    if(!hk&&P2P.vpn&&P2P.mic&&!P2P.mng&&a.隠&&!a.内4&&!a.内6){hk=1;setTimeout(()=>{if(!a.内4&&!a.内6&&!k.open)p2pHold().then(ok=>{if(ok&&re)setTimeout(re,1500);});},700);}});
  const sdp=()=>{const d=p.remoteDescription;if(!d||!d.sdp)return;for(const l of d.sdp.split('\n'))p2pCand(b,l);if(ans){ans();ans=null;}};p.addEventListener('signalingstatechange',sdp);sdp();
  const add=p.addIceCandidate;p.addIceCandidate=function(c){p2pCand(b,c&&c.candidate);return add.apply(p,arguments);};}
function p2pPath(){const l=o=>Object.keys(o).sort().join('・')||'なし',on=P2P.vpn&&P2P.mic;P2P.rec=`記録 3　自分 ${l(P2P.a)}／相手 ${l(P2P.b)}`;
  return VR.on?'相手は部屋を見つけましたが、2 台の間の通り道が開きませんでした。相手の画面に出た案内を見てもらってください。':'相手は見つかりましたが、2 台の間の通り道が開きませんでした（3/3 で停止）。'+(!on?P2P.mng?vpnNg():'1 台が自宅、もう 1 台が自宅への VPN のときは、2 台とも下の「VPN ごしに遊ぶ」を ON にして、もう一度つないでください。VPN なしの離れた回線どうしは、回線によってはつながりません。':
    !P2P.b.内4&&!P2P.b.内6?'相手のスマホの「VPN ごしに遊ぶ」が OFF か、マイクが許可されていません。ON にしてもらって、もう一度つないでください。':P2P.mng?'このスマホでマイクを使えませんでした。通話中なら、通話を切り、ページを開き直して、もう一度試してください。':'2 台とも「VPN ごしに遊ぶ」は ON です。VPN から家の中の機器につなげる設定か（ルーターの VPN の設定）を確かめてください。');}
// 位置のように、すぐ次が来る合図を送る 2 本目の線。落ちた分は 0.15 秒であきらめ、あとから届いた古い物は捨てる。「必ず、順番どおりに届く線」だけだと、電波で 1 つ落ちるたびに、送り直しが済むまで後ろの全部が止まる（携帯の電波や VPN ごしで、相方と敵が固まってから飛ぶ）
// 2 台ともこの線を用意できたときだけ使う（k.fu＝相手も用意できた）。送っても届いていないと分かったら（2 秒ごとの合図に、届いた数 k.fr が入っている。4 秒の間 1 つも増えなければ）、やめて 1 本目の線だけに戻す。出来事（倒した、こわれた など）は、届くまで送り直すしくみが別にあるので、落ちてもよい
// 位置の合図には通し番号 n を付け、あとから届いた古い物は捨てる（どちらの線で来ても）
function p2pOld(k,m){const t=m.k+(m.t||'')+(m.d&&m.d.c||''),N=k.fN||(k.fN={});if(!(m.n>(N[t]||0)))return true;N[t]=m.n;return false;}
function p2pFast(k,got){const p=k.peerConnection;if(k.fq||!p)return;try{const q=k.fq=p.createDataChannel('f',{negotiated:true,id:64,ordered:false,maxPacketLifeTime:150});k.fn=0;
  q.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(x){return;}if(!m||typeof m!=='object')return;k.fr=(k.fr|0)+1;if(!p2pOld(k,m))got(m,k);};}catch(e){k.fq=null;}}
function p2pLib(){return P2P.lib||(P2P.lib=new Promise((ok,ng)=>{if(window.Peer)return ok();const s=document.createElement('script');s.src='peerjs.min.js';s.onload=()=>ok();s.onerror=()=>{P2P.lib=null;ng(new Error('lib'));};document.head.appendChild(s);}));}
function p2pLobby(){return {p2p:true,peers:()=>[],onPeers(f){setTimeout(()=>f({peers:[],joined:[],left:[],updated:[]}),0);return()=>{};},presence(){return Promise.resolve();},join:p2pJoin};}
// 番号を送るためにアプリを切りかえたときなど、相手の画面が閉じている間は部屋が見つからない。2 分までは、開くのを待ってつなぎ直す
async function p2pFind(name,n){const t=performance.now();P2P.wait=false;for(;;){P2P.re=false;const o=await NET.R.join(name).catch(()=>null);if(!o&&P2P.re&&n===NET.jn)continue;if(o||n!==NET.jn||!P2P.miss||performance.now()-t>120000)return o;
    P2P.wait=true;coopMsg(`部屋 ${NET.code} がまだ見つかりません。番号が合っているか確かめてください。相手の画面が開くのを待っています…`);await new Promise(f=>setTimeout(f,1500));if(n!==NET.jn)return null;}}
function p2pStop(t){P2P.miss=t==='peer-unavailable'||t==='time'&&P2P.step===2;P2P.rec=`記録 ${P2P.step}　${t}`;return t==='peer-unavailable'?'その番号の部屋が見つかりません（2/3 で停止）。番号と、相手が部屋の画面を開いたままかを確かめてください。':t==='browser-incompatible'?'このブラウザでは通信が使えません。':
  t!=='time'||P2P.step<2?'引き合わせのサーバー（PeerJS）に届きませんでした（1/3 で停止）。電波や VPN のつながりを確かめて、もう一度押してください。':P2P.step<3?'部屋はありますが、相手のスマホから返事がありません（2/3 で停止）。相手の画面が消えているか、別のアプリになっていないかを確かめてください。':p2pPath();}
function p2pWhy(t){return t==='peer-unavailable'?'その番号の部屋が見つかりません。番号と、相手が部屋を開いたままかを確かめてください。':t==='browser-incompatible'?'このブラウザでは通信が使えません。':t==='time'?'相手につながりませんでした。2 台を同じ Wi‑Fi につなぐと、つながりやすくなります。':'つなぐための無料サーバー（PeerJS）に届きませんでした。少し待って、もう一度試してください。';}
async function p2pJoin(name){const code=String(name).replace(/\D/g,''),host=NET.role==='host';P2P.err='';P2P.taken=P2P.miss=false;P2P.rec='';P2P.step=0;p2pStep(1);
  if(!host&&P2P.ask)P2P.vpn=true; // 相手から来たリンクで「VPN ごし」と分かっているときは、ここで ON にする（coHash）
  if(P2P.vpn&&!VR.on){await p2pMic();P2P.vpn=P2P.mic;vpnKeep();}
  try{await p2pLib();}catch(e){P2P.err='通信の部品を読み込めませんでした（1/3 で停止）。電波を確かめて、もう一度押してください。';throw e;}
  const me=P2P.me||(P2P.me=Math.random().toString(36).slice(2,10)),subs={},fns=[],others=new Map(),O=p2pOpt;let pres={},sn=0,pn=0,peer=null,c=null,shut=false,tries=0,tm=0,seen=0,job=0,jn=0,pk=null,sg=performance.now();
  const list=()=>[{peer:me,isMe:true,sameTab:true,presence:pres},...others.values()],fire=(j,l)=>{const ps=list();for(const f of fns)f({peers:ps,joined:j||[],left:l||[],updated:[]});};
  const send=(o,drop)=>{if(!c||!c.open)return;const q=c.dataChannel;if(drop&&q&&q.bufferedAmount>drop)return;try{c.send(o);}catch(e){}};
  const quick=(o,max)=>{const q=c&&c.open&&c.fu&&c.fq;if(!q||q.readyState!=='open')return false;if(q.bufferedAmount<=max){o.n=++c.fn;try{q.send(JSON.stringify(o));}catch(e){}}return true;};
  const gone=()=>{const L=[...others.values()];if(!L.length)return;others.clear();fire([],L);};
  const lost=k=>{if(k!==c)return;c=null;gone();if(!job)again();};
  const got=(m,k)=>{if(!m||typeof m!=='object'||k!==c||k.bye)return;seen=performance.now();if(job){stop();tries=0;}if(m.k==='e'){for(const f of subs[m.t]||[])f({topic:m.t,data:m.d,peer:m.p,sameTab:false});}
    else if(m.k==='p'){if(m.u&&!k.fx)k.fu=true;const was=others.has(m.p);if(!was)others.clear();const o={peer:String(m.p),isMe:false,sameTab:false,presence:m.v&&typeof m.v==='object'?m.v:{}};others.set(m.p,o);fire(was?[]:[o],[]);}
    else if(m.k==='full'){P2P.err='その部屋には、もう相方がいます。';shut=true;}
    else if(m.k==='bye'){k.bye=1;NET.away=0;const w=others.size;gone();if(w&&NET.goneT)NET.goneT=m.q?-2e9:-1e9;setTimeout(()=>{try{k.close();}catch(e){}lost(k);},50);}else if(m.k==='i'&&k.fu){const r=m.r|0;if(r!==k.f0||k.fn-k.f1<20)k.f2=0;else k.f2++;if(k.fn>40&&(!r||k.f2>1)){k.fu=false;k.fx=true;}k.f0=r;k.f1=k.fn;}};
  const attach=k=>new Promise((ok,ng)=>{k.on('open',()=>{const o=c;c=k;seen=performance.now();setTimeout(p2pDrop,1500);if(o&&o!==k)try{o.close();}catch(e){}p2pFast(k,got);send({k:'p',p:me,v:pres,u:k.fq?1:0});stop();tries=0;ok();});k.on('data',d=>{if(!(d&&d.n&&p2pOld(k,d)))got(d,k);});k.on('close',()=>{lost(k);ng();});k.on('error',()=>{lost(k);ng();});});
  // つなぎ直し。電波や VPN が切れたあとは、引き合わせのサーバーへの線も固まっている（切れたと気づくまで何十秒もかかる）ので、線を作り直してから相手を呼ぶ（sig）
  // サーバーは、前の線がまだ残っている端末が戻ったときは「open」を返さない。線が開いて 1.2 秒たっていれば、もう使える（up）
  // 古い線がまだあるうちから試し、先に生きかえった方を使う。相手の返事が 3.5 秒で来なければ、次を試す。相手がいなくなっても 5 分は待つ
  const sig=()=>{sg=performance.now();try{if(peer.destroyed)return;if(!peer.disconnected)peer.disconnect();peer.reconnect();}catch(e){}};
  const up=()=>{const q=peer.socket&&peer.socket._socket;return peer.open||!!q&&q.readyState===1&&performance.now()-sg>1200;};
  const live=()=>!!(c&&c.open)&&performance.now()-seen<2500,stop=()=>{job=0;clearTimeout(tm);const k=pk;pk=null;if(k&&k!==c)try{k.close();}catch(e){}};
  const again=q=>{stop();if(shut||host)return;if(++tries>3&&performance.now()-seen>300000){coGiveUp();return;}const j=job=++jn,next=()=>{if(j===job)again(q||tries%3===0);},alive=()=>{if(live()){stop();tries=0;return true;}};
    const call=()=>{if(alive())return;let k=null;try{k=pk=peer.connect(P2P.id+code,{reliable:true,serialization:'json',metadata:{me}});}catch(e){}if(!k){tm=setTimeout(next,1000);return;}
      tm=setTimeout(()=>{const p=k.peerConnection;if(p&&p.remoteDescription)tm=setTimeout(next,5000);else next();},3500);attach(k).catch(next);};
    tm=setTimeout(()=>{if(alive())return;const t=performance.now();if(peer.destroyed)mk();else if(q||!peer.open)sig();const look=()=>{if(up())call();else if(performance.now()-t>6000)next();else tm=setTimeout(look,150);};look();},tries<10?800:2500);};
  let first=null;const mk=()=>{peer=new Peer(host?P2P.id+code:'uchuu-g-'+me+Math.random().toString(36).slice(2,8),O());const p=peer;p.on('error',e=>{if(p!==peer||e.type==='webrtc')return;if(first&&(host||e.type!=='peer-unavailable'||tries>0||!c)){P2P.taken=e.type==='unavailable-id';P2P.err=p2pStop(e.type);const f=first;first=null;f.ng(e);}});
    p.on('disconnected',()=>{if(!shut&&p===peer&&!p.destroyed)setTimeout(()=>{if(!shut&&!p.destroyed&&p.disconnected)try{p.reconnect();}catch(e){}},1500);});
    if(host)p.on('connection',k=>{const id=k.metadata&&k.metadata.me,cur=[...others.keys()][0];if(c&&c.open&&cur&&cur!==id&&performance.now()-seen<7000){k.on('open',()=>{try{k.send({k:'full'});}catch(e){}setTimeout(()=>k.close(),500);});return;}
      p2pWatch(k);let up=false;const say=t=>{if(!shut&&!c&&!others.size&&!coBusy())coopMsg(t);},ng=()=>{if(!up){up=true;say(p2pPath());}};say('相手が番号を入れました。2 台の間の通り道を開いています…');setTimeout(ng,24000);
      attach(k).then(()=>{up=true;},ng);});};
  // 2 秒ごとに合図を送る。5 秒聞こえなければ、つなぎ直しを始める。部屋を作った側は、相方のつなぎ直しが届くように、サーバーへの線を 5 秒ごとに作り直しておく（相方を待っているだけの間は 1 分ごと）
  // 12 秒聞こえなければ、古い線は切れたとみなす。街を作っている間は手が止まるので、長めに待つ
  let hb0=performance.now(),lim=0;const hb=setInterval(()=>{if(first)return;const n=performance.now();if(n-hb0>5000)seen=n;hb0=n;const q=n-seen,w=lim>n,z=!seen||q>150000;
    if(c&&c.open){send({k:'i',r:c.fr|0});if(q>(w?60000:12000)){const k=c;try{k.close();}catch(e){}lost(k);}}
    if(host){if(n-sg>(z?60000:4500)&&(z?!document.hidden:!w&&q>5000))sig();}else if(seen&&!w&&q>5000&&!job)again(1);},2000);
  // 別のアプリから戻った、電波が戻った：サーバーへの線を作り直し、相手の合図が無ければ、すぐつなぎ直す
  const back=()=>{if(shut||!peer||peer.destroyed||first)return;if(host)sig();else if(!live()){tries=0;again(1);}};
  let hid=0;const vis=()=>{if(shut){document.removeEventListener('visibilitychange',vis);removeEventListener('online',back);return;}if(document.hidden){hid=Date.now();return;}if(!hid||Date.now()-hid<1500)return;hid=0;const s=seen;seen=performance.now()-2600;if(s||host)back();};document.addEventListener('visibilitychange',vis);addEventListener('online',back);
  // 速い線は、大きい合図（敵の情報）だけが届かなくなることがあるかもしれない（まれに、参加した側で敵が見えなくなった）。敵の情報と、参加した側の情報は、1 秒に 1 回だけ、必ず届く線で送る
  const num=o=>{if(c&&c.fu&&c.fq)o.n=++c.fn;return o;};
  const room={name,emit(t,d){const o={k:'e',t,d,p:me};if(t==='snap'&&!d.c)sn=(sn+1)%10;if((t==='h'||t==='snap'&&sn)&&quick(o,t==='h'?2500:5000))return Promise.resolve();send(t==='snap'?num(o):o,t==='snap'?150000:t==='h'?60000:0);return Promise.resolve();},on(t,f){(subs[t]=subs[t]||[]).push(f);return()=>{subs[t]=subs[t].filter(q=>q!==f);};},
    presence(v){for(const q in v){if(v[q]===null)delete pres[q];else pres[q]=v[q];}const o={k:'p',p:me,v:pres},f=!!(pres.g&&pres.g.p);if(f)pn=(pn+1)%20;if(!(f&&pn&&quick(o,2500))){o.u=c&&c.fq?1:0;send(f?num(o):o);}return Promise.resolve();},peers:list,grace(ms){lim=performance.now()+ms;},bye(){send({k:'bye'});c=null;shut=true;},
    onPeers(f){fns.push(f);setTimeout(()=>f({peers:list(),joined:[...others.values()],left:[],updated:[]}),0);return()=>{};},connected:()=>!!(c&&c.open),
    leave(){shut=true;vis();clearInterval(hb);clearTimeout(tm);send({k:'bye',q:1});const p=peer;setTimeout(()=>{try{p.destroy();}catch(e){}},250);return Promise.resolve();}};
  return new Promise((ok,ng)=>{const t=setTimeout(()=>{if(first){P2P.err=p2pStop('time');first=null;room.leave();ng(new Error('time'));}},host?15000:25000);first={ok,ng:e=>{clearTimeout(t);room.leave();ng(e);}};mk();const done=()=>{clearTimeout(t);first=null;ok(room);};
    peer.on('open',()=>{if(!first)return;if(host){done();return;}p2pStep(2);const k=peer.connect(P2P.id+code,{reliable:true,serialization:'json',metadata:{me}});p2pWatch(k,()=>p2pStep(3),()=>{if(!first||k.open)return;P2P.re=true;const f=first;first=null;f.ng(new Error('re'));});
      const stop=()=>{if(!first)return;P2P.err=p2pStop('time');const f=first;first=null;f.ng(new Error('path'));};setTimeout(()=>{if(P2P.step===2)stop();},11000); // 部屋を開いている相手なら、返事は 1〜2 秒で来る
      attach(k).then(()=>{if(first)done();},()=>{if(P2P.step>=3)stop();});});});}
// ---- 二人プレイの進行：途中からの参加、抜ける、入り直す
function coBusy(){return NET.role==='host'&&NET.seed!=null&&(G.state==='playing'||G.state==='paused');}
function coH(b){if(NET.role==='host'&&NET.room)NET.room.presence({h:{nick:nickOf(),b:b?1:0}}).catch(()=>{});} // 相手の画面に、作戦中かどうかを知らせる
// 途中から入る相方に、いまの戦場（壊れた建物、落ちている箱、波の番号）を送る
function coRejoin(){
  if(G.state==='paused'){NET.late=1;NET.room.emit('ctl',{t:'wait'}).catch(()=>{});const t=`${NET.mateNick||'相方'} が来ました。「再開」を押すと、いっしょに戦えます。`;$('saveNote').textContent=t;UI.svN=t;UI.dirty=true;return;} // 一人で一時停止している間に来たときは、再開まで待ってもらう（止まったまま二人プレイに入ると、再開できなくなる）
  NET.ep=(NET.ep|0)+1;NET.on=true;NET.seq=0;NET.out=[];NET.ack=0;NET.gIn=0;NET.guestSeed=0;NET.startT=0;NET.goneT=0;NET.startMsg={t:'start',m:stageIdx,d:diffIdx,seed:NET.seed,ep:NET.ep,mid:1};
  coGrace(60000);hostEv('wv',G.wave,1);buildings.forEach((b,i)=>{if(b.state)hostEv('bd',i,1);});bridges.forEach((b,i)=>{if(!b.alive&&!b.fixed)hostEv('br',i,1);});
  for(const p of pickups)hostEv('pk',p.pid,+p.m.position.x.toFixed(2),+p.m.position.z.toFixed(2),p.kind,p.big?1:0,+p.m.position.y.toFixed(2));
  CO.h=VEH.cur?1:0;CO.hv=VEH.cur?VEH.list.indexOf(VEH.cur):0;CO.g=0;CO.mg.on=0;for(const v of VEH.list)v.co=null;hostEv('ts',CO.h,0,CO.hv,0);VEH.list.forEach((v,i)=>{if(v.dead)hostEv('tx',1,i);});
  toastSafe(`${NET.mateNick||'相方'} が作戦に加わる`);}
// 部屋の番号を、この端末に 3 時間おぼえておく。ページを読み直しても、作る側は同じ番号で作り直せて（待っている相方は自動でつながる）、参加する側は番号が入ったままになる
function coMem(k,v){try{const o=JSON.parse(localStorage.getItem('hf.room')||'{}');if(v){o[k]=[String(v),Date.now()];localStorage.setItem('hf.room',JSON.stringify(o));}const q=o[k],t=q&&Date.now()-q[1];return q&&/^\d{4}$/.test(q[0])&&t>=0&&t<108e5?{c:q[0],t}:null;}catch(e){return null;}}
function coLast(){const h=coMem('h'),g=coMem('g');if(g&&!$('coopCode').value)$('coopCode').value=g.c;if(NET.role||NET.msg)return;const m=!g||h&&h.t<g.t?h:g;if(m&&m.t<36e5)coopMsg(m===h?`さっきの部屋は ${m.c} でした。「部屋を作る」を押すと、同じ番号で作り直します。`:`さっきの部屋は ${m.c} です。戻るときは、そのまま「番号で参加」を押してください。`);}
function coGrace(ms){if(NET.room&&NET.room.grace)NET.room.grace(ms);}
function coGiveUp(){leaveRoom().then(()=>{coopMsg('相手とつながらなくなりました。もう一度、番号を入れてください。');});}
function coGuestMsg(){NET.msg=NET.hostBusy?`部屋 ${NET.code}：ホストは作戦中です。`:`部屋 ${NET.code} に参加しました。ホストの出撃を待っています。`;}
function coJoined(){try{sfx.pickup();}catch(e){}if(coBusy()&&!NET.on)coRejoin();else toastSafe(`${NET.mateNick||'相方'} が参加した`);}
function coMateOut(){NET.on=false;removeRP();CO.g=0;CO.mg.on=0;toastSafe(`${NET.mateNick||'相方'} が作戦を離れた`);if(P.downed&&G.state==='playing'&&!isWon()){P.downed=false;endGame(false);}renderCoop();}
// ホストが作戦室へ戻った
function coLobby(){if(NET.role==='host'&&NET.room){if(NET.on)NET.room.emit('ctl',{t:'title'}).catch(()=>{});coH(0);}NET.on=false;NET.late=0;NET.seed=null;NET.startMsg=null;removeRP();P.downed=false;P.downT=0;coReset();if(!VR.on){VEH.cur=null;if(VTanks.size)tkOff();coHud();}}
// 参加した側が、自分で作戦室へ戻った（「途中から参加」で戻れる）
function coOut(){if(NET.role==='guest'&&NET.room)NET.room.presence({g:{nick:nickOf(),out:NET.ep|0||1}}).catch(()=>{});}
function coGo(){const b=$('goBtn'),g=NET.role==='guest';if(!b)return;b.disabled=g;if(g)b.textContent='ホストの出撃を待っています';else if(NET.role==='host'&&NET.matePeer&&b.className==='go')b.textContent=`二人で出撃（${DIFFS[diffIdx].name}）`;}
function coWant(){if(NET.role!=='guest'||!NET.room)return;NET.want=1;NET.room.presence({g:{nick:nickOf(),want:1}}).catch(()=>{});coopMsg('作戦に加わっています…');}
// 壊れた建物を、崩れる動きなしで消す（途中参加のとき）
function coGone(b){b.hp=0;unbatchB(b);b.state=2;if(b.mesh)b.mesh.visible=false;if(b.insts)try{b.t=9;b.mesh.position.y=-99;syncInst(b);}catch(e){}if(b.body&&PHYS){PHYS.remove(b.body);b.body=null;}dropStairs(b);try{addRubble(b);}catch(e){}}
// 部屋を作った側のスマホの画面が閉じている間（別のアプリ、電話）は、作戦が止まる。相方に知らせて、戻るまで 90 秒は作戦の中で待ってもらう（線は 12 秒で切れたとみなし、つなぎ直しをくり返す）
document.addEventListener('visibilitychange',()=>{if(NET.role==='host'&&NET.room&&NET.on&&!VR.on)NET.room.emit('ctl',{t:'away',v:document.hidden?1:0}).catch(()=>{});});
addEventListener('pagehide',e=>{if(!e.persisted&&NET.room&&NET.room.bye)NET.room.bye();}); // ページを閉じた・読み直したときは、戻るのを待たせず、すぐ知らせる
// 相方の合図が 4 秒とだえたら、文と印で知らせる。もどったら、もどったと知らせる（自分の画面が止まっていた間は数えない）
function coQuiet(now){const g=now-(NET.qn||now);NET.qn=now;if(!RP||G.state!=='playing'){NET.qt=0;return;}if(g>1000)RP.seenAt+=g;
  const q=NET.away?0:now-RP.seenAt;if(q>4000&&!NET.qt){NET.qt=1;toastSafe('相方からの通信が途切れています。つなぎ直しています…');}else if(q<800&&NET.qt){NET.qt=0;toastSafe('相方とまたつながりました');}}
function coAway(v){if(!!v===!!NET.away)return;NET.away=v?performance.now():0;toastSafe(v?'相方のスマホの画面が閉じています。戻るまで待ちます':'相方が戻りました');}
// 参加した側の画面が、待っている間に消えないようにする
let coWk=null;async function coWake(on){try{if(!on){if(coWk){const w=coWk;coWk=null;await w.release();}return;}if(coWk||!navigator.wakeLock||document.visibilityState!=='visible')return;coWk=await navigator.wakeLock.request('screen');coWk.addEventListener('release',()=>{coWk=null;});}catch(e){coWk=null;}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&NET.role)coWake(true);});
// 相方の位置と向き。敵の情報より細かく送る
function hostPose(){const w=W.st[W.cur]||{},V=VEH.cur;return {rv:+(reviveT/REV_T).toFixed(2),p:[+P.pos.x.toFixed(2),+P.pos.y.toFixed(2),+P.pos.z.toFixed(2)],v:[+P.vel.x.toFixed(1),+P.vel.z.toFixed(1)],yaw:+P.yaw.toFixed(3),pt:+P.pitch.toFixed(3),hp:Math.ceil(P.hp),mhp:P.maxhp,dn:P.downed?1:0,
  wm:['rl','ml','gl'].includes(w.model)?'rl':'ar',wk:w.kind==='arc'?'gun':(w.kind||'gun'),f:NET.fireN&255,nick:nickOf(),vk:V?1:0,vy:V?+V.yaw.toFixed(2):0,ty:V?+V.turYaw.toFixed(2):0,k:coPack()};}
function onHostPose(h){if(!NET.guest||G.state==='title'||!h||!Array.isArray(h.p))return;if(!RP){makeRP();coGrace(4000);}NET.lastSnap=RP.seenAt=performance.now();NET.mateRev=+h.rv||0;NET.mateNick=h.nick;RP.tp.set(+h.p[0],+h.p[1],+h.p[2]);RP.vel.set(+h.v[0],0,+h.v[1]);RP.yaw=+h.yaw;RP.pitch=+h.pt;RP.hp=+h.hp;RP.maxhp=+h.mhp;RP.down=!!h.dn;RP.wm=h.wm;RP.wk=h.wk;RP.vk=+h.vk||0;RP.vy=+h.vy||0;RP.ty=+h.ty||0;if(h.k)onTk(h.k);
  if((h.f|0)!==RP.fire){const n=Math.min(4,((h.f|0)-RP.fire+256)%256);RP.fire=h.f|0;for(let i=0;i<n;i++)rpShot();}}
// タイトル画面から、すぐ「二人プレイ」を開く
function coOpen(q){if(!TREADY)return;if(!q){initAudio();bgmStart();sfx.uiOk();}setTitleView('brief');closePanels(null);$('coop').hidden=false;$('coopBtn').setAttribute('aria-expanded','true');renderCoop();if(!NET.role&&!coarse&&!q)try{$('coopCode').focus();}catch(e){}setTimeout(()=>{try{$('coop').scrollIntoView({block:'nearest'});}catch(e){}},60);}
// 番号を相手に送る：スマホの「共有」を開く（送り先は本人が選ぶ）。相手がリンクを開くと、番号が入った画面になる。共有の無い機械では、リンクをコピーする
// openExternalBrowser は、LINE の中の画面ではなく、いつものブラウザで開いてもらう印（LINE だけが見る）
async function coSend(){if(NET.role!=='host'||!NET.room)return;const c=NET.code,url=location.origin+location.pathname+'?openExternalBrowser=1#r'+c+(P2P.vpn?'v':''),text=`宇宙防衛軍の二人プレイ。部屋番号は ${c} です。`;
  if(navigator.share)try{await navigator.share({title:'宇宙防衛軍',text,url});return;}catch(e){if(e&&e.name==='AbortError')return;}
  let ok=false;try{await navigator.clipboard.writeText(text+'\n'+url);ok=true;}catch(e){}if(NET.code===c&&!NET.matePeer)coopMsg(ok?`部屋番号は ${c} です。番号の入ったリンクをコピーしました。相手に送ってください。`:`部屋番号は ${c} です。この番号を相手に伝えてください。`);}
function coHash(){const m=/^#r(\d{4})(v?)$/.exec(location.hash);if(!m){if(TREADY)coLast();return;}try{history.replaceState(null,'',location.pathname);}catch(e){}
  const go=()=>{if(!TREADY){setTimeout(go,300);return;}if(NET.role||G.state!=='title'||VR.on)return;P2P.ask=!!m[2]&&!P2P.vpn;coOpen(1);$('coopCode').value=m[1];coopMsg(`部屋 ${m[1]} に入ります。`+(P2P.ask?'「番号で参加」を押すと、マイクの許可をたずねます。VPN ごしに 2 台をつなぐ許可のためだけで、音は録りません。「許可」を選んでください。':'「番号で参加」を押してください。'));};go();}
addEventListener('hashchange',coHash);
function tkPhone(){tkLoad().then(vkLoad);} // 参加する側も、戦車の形を先に読んでおく
