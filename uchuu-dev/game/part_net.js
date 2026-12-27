// ================= 2 台をつなぐ通信（二人プレイ） =================
// 公開ページには Claude の部屋の機能が無いので、WebRTC で 2 台を直接つなぐ。はじめの引き合わせだけ、PeerJS の無料の共有サーバーを使う。
// 直接つながらない回線では、暗号化されたまま PeerJS の中継サーバーを通る。呼び方は元の room 機能にそろえてある。
var P2P={id:'uchuu-bouei-coop-',lib:null,me:null,err:'',taken:false};
function p2pLib(){return P2P.lib||(P2P.lib=new Promise((ok,ng)=>{if(window.Peer)return ok();const s=document.createElement('script');s.src='peerjs.min.js';s.onload=()=>ok();s.onerror=()=>{P2P.lib=null;ng(new Error('lib'));};document.head.appendChild(s);}));}
function p2pLobby(){return {p2p:true,peers:()=>[],onPeers(f){setTimeout(()=>f({peers:[],joined:[],left:[],updated:[]}),0);return()=>{};},presence(){return Promise.resolve();},join:p2pJoin};}
function p2pWhy(t){return t==='peer-unavailable'?'その番号の部屋が見つかりません。番号と、相手が部屋を開いたままかを確かめてください。':t==='browser-incompatible'?'このブラウザでは通信が使えません。':t==='time'?'相手につながりませんでした。2 台を同じ Wi‑Fi につなぐと、つながりやすくなります。':'つなぐための無料サーバー（PeerJS）に届きませんでした。少し待って、もう一度試してください。';}
async function p2pJoin(name){const code=String(name).replace(/\D/g,''),host=NET.role==='host';P2P.err='';P2P.taken=false;
  try{await p2pLib();}catch(e){P2P.err='通信の部品を読み込めませんでした。';throw e;}
  const me=P2P.me||(P2P.me=Math.random().toString(36).slice(2,10)),subs={},fns=[],others=new Map(),O=()=>Object.assign({debug:0},window.P2POPT||{});let pres={},peer=null,c=null,shut=false,tries=0,tm=0,seen=0;
  const list=()=>[{peer:me,isMe:true,sameTab:true,presence:pres},...others.values()],fire=(j,l)=>{const ps=list();for(const f of fns)f({peers:ps,joined:j||[],left:l||[],updated:[]});};
  const send=(o,drop)=>{if(!c||!c.open)return;const q=c.dataChannel;if(drop&&q&&q.bufferedAmount>drop)return;try{c.send(o);}catch(e){}};
  const gone=()=>{const L=[...others.values()];if(!L.length)return;others.clear();fire([],L);};
  const lost=k=>{if(k!==c)return;c=null;gone();if(!host&&!shut)again();};
  const got=(m,k)=>{if(!m||typeof m!=='object'||k!==c)return;seen=performance.now();if(m.k==='e'){for(const f of subs[m.t]||[])f({topic:m.t,data:m.d,peer:m.p,sameTab:false});}
    else if(m.k==='p'){const was=others.has(m.p);if(!was)others.clear();const o={peer:String(m.p),isMe:false,sameTab:false,presence:m.v&&typeof m.v==='object'?m.v:{}};others.set(m.p,o);fire(was?[]:[o],[]);}
    else if(m.k==='full'){P2P.err='その部屋には、もう相方がいます。';shut=true;}
    else if(m.k==='bye'){gone();}};
  const attach=k=>new Promise((ok,ng)=>{k.on('open',()=>{const o=c;c=k;seen=performance.now();if(o&&o!==k)try{o.close();}catch(e){}send({k:'p',p:me,v:pres});tries=0;ok();});k.on('data',d=>got(d,k));k.on('close',()=>{lost(k);ng();});k.on('error',()=>{lost(k);ng();});});
  // 参加する側：切れたら、同じ部屋へつなぎ直す
  const again=()=>{clearTimeout(tm);if(shut)return;if(++tries>25){coGiveUp();return;}tm=setTimeout(()=>{if(shut||c)return;try{if(peer.destroyed)mk();else if(peer.disconnected){peer.reconnect();again();}else{const k=peer.connect(P2P.id+code,{reliable:true,serialization:'json',metadata:{me}});attach(k).catch(()=>{});tm=setTimeout(()=>{if(!c&&!shut){try{k.close();}catch(e){}again();}},9000);}}catch(e){again();}},tries<3?900:2500);};
  let first=null;const mk=()=>{peer=new Peer(host?P2P.id+code:'uchuu-g-'+me+Math.random().toString(36).slice(2,8),O());const p=peer;p.on('error',e=>{if(p!==peer)return;if(first&&(host||e.type!=='peer-unavailable'||tries>0||!c)){P2P.taken=e.type==='unavailable-id';P2P.err=p2pWhy(e.type);const f=first;first=null;f.ng(e);}});
    p.on('disconnected',()=>{if(!shut&&p===peer&&!p.destroyed)setTimeout(()=>{if(!shut&&!p.destroyed&&p.disconnected)try{p.reconnect();}catch(e){}},1500);});
    if(host)p.on('connection',k=>{const id=k.metadata&&k.metadata.me,cur=[...others.keys()][0];if(c&&c.open&&cur&&cur!==id&&performance.now()-seen<7000){k.on('open',()=>{try{k.send({k:'full'});}catch(e){}setTimeout(()=>k.close(),500);});return;}attach(k).catch(()=>{});});};
  // 2 秒ごとに合図を送り、12 秒聞こえなければ切れたとみなす。街を作っている間は手が止まるので、長めに待つ
  let hb0=performance.now(),lim=0;const hb=setInterval(()=>{const n=performance.now();if(n-hb0>5000)seen=n;hb0=n;if(c&&c.open){send({k:'i'});if(n-seen>(lim>n?60000:12000)){const k=c;try{k.close();}catch(e){}lost(k);}}},2000);
  const room={name,emit(t,d){send({k:'e',t,d,p:me},t==='snap'?150000:t==='h'?60000:0);return Promise.resolve();},on(t,f){(subs[t]=subs[t]||[]).push(f);return()=>{subs[t]=subs[t].filter(q=>q!==f);};},
    presence(v){for(const q in v){if(v[q]===null)delete pres[q];else pres[q]=v[q];}send({k:'p',p:me,v:pres});return Promise.resolve();},peers:list,grace(ms){lim=performance.now()+ms;},
    onPeers(f){fns.push(f);setTimeout(()=>f({peers:list(),joined:[...others.values()],left:[],updated:[]}),0);return()=>{};},connected:()=>!!(c&&c.open),
    leave(){shut=true;clearInterval(hb);clearTimeout(tm);send({k:'bye'});const p=peer;setTimeout(()=>{try{p.destroy();}catch(e){}},250);return Promise.resolve();}};
  return new Promise((ok,ng)=>{const t=setTimeout(()=>{if(first){P2P.err=p2pWhy('time');first=null;room.leave();ng(new Error('time'));}},host?15000:25000);first={ok,ng:e=>{clearTimeout(t);room.leave();ng(e);}};mk();const done=()=>{clearTimeout(t);first=null;ok(room);};
    peer.on('open',()=>{if(!first)return;if(host)done();else attach(peer.connect(P2P.id+code,{reliable:true,serialization:'json',metadata:{me}})).then(()=>{if(first)done();}).catch(()=>{});});});}
// ---- 二人プレイの進行：途中からの参加、抜ける、入り直す
function coBusy(){return NET.role==='host'&&NET.seed!=null&&(G.state==='playing'||G.state==='paused');}
function coH(b){if(NET.role==='host'&&NET.room)NET.room.presence({h:{nick:nickOf(),b:b?1:0}}).catch(()=>{});} // 相手の画面に、作戦中かどうかを知らせる
// 途中から入る相方に、いまの戦場（壊れた建物、落ちている箱、波の番号）を送る
function coRejoin(){
  NET.ep=(NET.ep|0)+1;NET.on=true;NET.seq=0;NET.out=[];NET.ack=0;NET.gIn=0;NET.guestSeed=0;NET.startT=0;NET.goneT=0;NET.startMsg={t:'start',m:stageIdx,d:diffIdx,seed:NET.seed,ep:NET.ep,mid:1};
  coGrace(60000);hostEv('wv',G.wave,1);buildings.forEach((b,i)=>{if(b.state)hostEv('bd',i,1);});bridges.forEach((b,i)=>{if(!b.alive&&!b.fixed)hostEv('br',i,1);});
  for(const p of pickups)hostEv('pk',p.pid,+p.m.position.x.toFixed(2),+p.m.position.z.toFixed(2),p.kind,p.big?1:0,+p.m.position.y.toFixed(2));
  CO.h=VEH.cur?1:0;CO.hv=VEH.cur?VEH.list.indexOf(VEH.cur):0;CO.g=0;CO.mg.on=0;for(const v of VEH.list)v.co=null;hostEv('ts',CO.h,0,CO.hv,0);VEH.list.forEach((v,i)=>{if(v.dead)hostEv('tx',1,i);});
  toastSafe(`${NET.mateNick||'相方'} が作戦に加わる`);}
function coGrace(ms){if(NET.room&&NET.room.grace)NET.room.grace(ms);}
function coGiveUp(){leaveRoom().then(()=>{coopMsg('相手とつながらなくなりました。もう一度、番号を入れてください。');});}
function coGuestMsg(){NET.msg=NET.hostBusy?`部屋 ${NET.code}：ホストは作戦中です。`:`部屋 ${NET.code} に参加しました。ホストの出撃を待っています。`;}
function coJoined(){try{sfx.pickup();}catch(e){}if(coBusy()&&!NET.on)coRejoin();else toastSafe(`${NET.mateNick||'相方'} が参加した`);}
function coMateOut(){NET.on=false;removeRP();CO.g=0;CO.mg.on=0;toastSafe(`${NET.mateNick||'相方'} が作戦を離れた`);if(P.downed&&G.state==='playing'){P.downed=false;endGame(false);}renderCoop();}
// ホストが作戦室へ戻った
function coLobby(){if(NET.role==='host'&&NET.room){if(NET.on)NET.room.emit('ctl',{t:'title'}).catch(()=>{});coH(0);}NET.on=false;NET.seed=null;NET.startMsg=null;removeRP();P.downed=false;coReset();if(!VR.on){VEH.cur=null;if(VTanks.size)tkOff();coHud();}}
// 参加した側が、自分で作戦室へ戻った（「途中から参加」で戻れる）
function coOut(){if(NET.role==='guest'&&NET.room)NET.room.presence({g:{nick:nickOf(),out:NET.ep|0||1}}).catch(()=>{});}
function coWant(){if(NET.role!=='guest'||!NET.room)return;NET.want=1;NET.room.presence({g:{nick:nickOf(),want:1}}).catch(()=>{});coopMsg('作戦に加わっています…');}
// 壊れた建物を、崩れる動きなしで消す（途中参加のとき）
function coGone(b){b.hp=0;unbatchB(b);b.state=2;if(b.mesh)b.mesh.visible=false;if(b.insts)try{b.t=9;b.mesh.position.y=-99;syncInst(b);}catch(e){}if(b.body&&PHYS){PHYS.remove(b.body);b.body=null;}dropStairs(b);try{addRubble(b);}catch(e){}}
// 参加した側の画面が、待っている間に消えないようにする
let coWk=null;async function coWake(on){try{if(!on){if(coWk){const w=coWk;coWk=null;await w.release();}return;}if(coWk||!navigator.wakeLock||document.visibilityState!=='visible')return;coWk=await navigator.wakeLock.request('screen');coWk.addEventListener('release',()=>{coWk=null;});}catch(e){coWk=null;}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&NET.role)coWake(true);});
// 相方の位置と向き。敵の情報より細かく送る
function hostPose(){const w=W.st[W.cur]||{},V=VEH.cur;return {rv:+(reviveT/REV_T).toFixed(2),p:[+P.pos.x.toFixed(2),+P.pos.y.toFixed(2),+P.pos.z.toFixed(2)],v:[+P.vel.x.toFixed(1),+P.vel.z.toFixed(1)],yaw:+P.yaw.toFixed(3),pt:+P.pitch.toFixed(3),hp:Math.ceil(P.hp),mhp:P.maxhp,dn:P.downed?1:0,
  wm:['rl','ml','gl'].includes(w.model)?'rl':'ar',wk:w.kind==='arc'?'gun':(w.kind||'gun'),f:NET.fireN&255,nick:nickOf(),vk:V?1:0,vy:V?+V.yaw.toFixed(2):0,ty:V?+V.turYaw.toFixed(2):0,k:coPack()};}
function onHostPose(h){if(!NET.guest||G.state==='title'||!h||!Array.isArray(h.p))return;if(!RP)makeRP();NET.lastSnap=performance.now();NET.mateRev=+h.rv||0;NET.mateNick=h.nick;RP.tp.set(+h.p[0],+h.p[1],+h.p[2]);RP.vel.set(+h.v[0],0,+h.v[1]);RP.yaw=+h.yaw;RP.pitch=+h.pt;RP.hp=+h.hp;RP.maxhp=+h.mhp;RP.down=!!h.dn;RP.wm=h.wm;RP.wk=h.wk;RP.vk=+h.vk||0;RP.vy=+h.vy||0;RP.ty=+h.ty||0;if(h.k)onTk(h.k);
  if((h.f|0)!==RP.fire){const n=Math.min(4,((h.f|0)-RP.fire+256)%256);RP.fire=h.f|0;for(let i=0;i<n;i++)rpShot();}}
// タイトル画面から、すぐ「二人プレイ」を開く
function coOpen(){if(!TREADY)return;initAudio();bgmStart();sfx.uiOk();setTitleView('brief');closePanels(null);$('coop').hidden=false;$('coopBtn').setAttribute('aria-expanded','true');renderCoop();if(!NET.role&&!coarse)try{$('coopCode').focus();}catch(e){}setTimeout(()=>{try{$('coop').scrollIntoView({block:'nearest'});}catch(e){}},60);}
function tkPhone(){tkLoad().then(vkLoad);} // 参加する側も、戦車の形を先に読んでおく
