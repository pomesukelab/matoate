# 二人プレイのつなぎ方：「VPN ごしに遊ぶ」のボタンと、止まった所の記録（part_net.js の p2pMic・p2pStop）。patch.py から読み込む
r('aria-label="部屋番号"><button class="ghost small" id="coopJoin" type="button">番号で参加</button></div>\n','aria-label="部屋番号"><button class="ghost small" id="coopJoin" type="button">番号で参加</button></div>\n      <div class="coopRow" id="coopVpnRow"><button class="ghost small" id="coopVpn" aria-pressed="false" type="button">VPN ごしに遊ぶ OFF</button><p class="note">1 台が自宅の Wi‑Fi、もう 1 台が外から自宅への VPN のときは、2 台とも ON にしてください。マイクの許可をたずねますが、2 台をつなぐ許可のためだけで、音は録りません。</p></div>\n')
r(".coopList{display:flex;flex-direction:column;gap:6px;margin-top:8px}",".coopList{display:flex;flex-direction:column;gap:6px;margin-top:8px}\n#coopVpnRow{margin-top:8px}#coopVpnRow .note{flex:1 1 220px;margin:0}#coopVpn{flex:0 0 auto}")
r("$('coopHost').addEventListener('click',","$('coopVpn').addEventListener('click',()=>{initAudio();coVpn();});\n$('coopHost').addEventListener('click',")
r("$('coopJoinRow').hidden=!!NET.role;\n","$('coopJoinRow').hidden=!!NET.role;\n  $('coopVpnRow').hidden=!(NET.R&&NET.R.p2p)||!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)||!!NET.matePeer;$('coopVpn').setAttribute('aria-pressed',P2P.vpn);$('coopVpn').textContent='VPN ごしに遊ぶ '+(P2P.vpn?'ON':'OFF');\n")
r("  const go=$('goBtn');if(go){go.disabled=NET.role==='guest';","  if(P2P.rec&&!NET.matePeer){const p=document.createElement('p');p.className='note';p.textContent='（'+P2P.rec+'）';list.appendChild(p);}\n  const go=$('goBtn');if(go){go.disabled=NET.role==='guest';")
# 相手の画面が開くのを待って、つなぎ直す（part_net.js の p2pFind）。待っている間に「部屋を出る」を押したら、やめる
r("""  if(!NET.R)return;await leaveRoom();
  NET.code=code;NET.role='guest';coopMsg('部屋 '+code+' につないでいます…');
  NET.room=await NET.R.join('coop-'+code).catch(()=>null);
  if(!NET.room){""","""  if(!NET.R)return;await leaveRoom();const n=NET.jn;
  NET.code=code;NET.role='guest';coopMsg('部屋 '+code+' につないでいます…');
  const room=await p2pFind('coop-'+code,n);if(n!==NET.jn){if(room)room.leave();return;}
  NET.room=room;if(room&&NET.R.p2p)coMem('g',code);if(!room){""")
r("""async function leaveRoom(){
""","""async function leaveRoom(){NET.jn=(NET.jn|0)+1;NET.away=NET.late=0;
""")
# 部屋を作った側のスマホの画面が閉じている間は、相方を作戦から出さずに待つ
r("if(NET.goneT&&performance.now()-NET.goneT>10000){NET.goneT=0;mateLeft();}","if(NET.goneT&&performance.now()-NET.goneT>(NET.away?90000:NET.on&&!P.downed?30000:10000)){const g=NET.goneT;NET.goneT=0;mateLeft(g<-15e8?2:g<0?1:0);}")
# 相手がいなくなったとき：by は 2＝自分で部屋を出た、1＝ページを閉じたか読み直した、0＝通信が切れた（10 秒待っても戻らない）
r("function mateLeft(){","function mateLeft(by){")
r("NET.on=false;toastSafe('ホストとの接続が切れました');","NET.on=false;toastSafe(by===2?'相方が部屋を出ました':by?'相方の画面が閉じました':'相方との接続が切れました');")
r("coopMsg('ホストとの接続が切れました。つなぎ直しています…');}","if(by===2){leaveRoom().then(()=>coopMsg('相方が部屋を出ました。'));return;}coopMsg(by?'相方の画面が閉じました。相方が開き直して「部屋を作る」を押すと、自動でつながります。':'相方との接続が切れました。つなぎ直しています…');}")
r("toastSafe('相方との接続が切れた');","toastSafe(by?'相方が部屋を出ました':'相方との接続が切れました');")
r("coopMsg(`部屋番号は ${NET.code} です。相手を待っています。`);}","coopMsg((by?'相方が部屋を出ました。':'')+`部屋番号は ${NET.code} です。相手を待っています。`);}")
# 部屋を作り直すときは、さっきと同じ番号から試す（読み直した直後は、前の線がまだ残っていることがあるので 3 回まで）。用意している間に「部屋を出る」を押したら、やめる
r("if(!NET.R)return;await leaveRoom();\n  NET.role='host';","if(!NET.R)return;await leaveRoom();const n=NET.jn,old=coMem('h');\n  NET.role='host';")
r("for(let k=0;k<5&&!NET.room;k++){NET.code=String(1000+(Math.random()*9000|0));NET.room=await NET.R.join('coop-'+NET.code).catch(()=>null);if(!P2P.taken)break;}","for(let k=0;k<8&&!NET.room;k++){const w=old&&k<3;if(w&&k)await new Promise(f=>setTimeout(f,1500));if(n!==NET.jn)return;NET.code=w?old.c:String(1000+(Math.random()*9000|0));const q=await NET.R.join('coop-'+NET.code).catch(()=>null);if(n!==NET.jn){if(q)q.leave();return;}NET.room=q;if(!P2P.taken)break;}")
r("  NET.R.presence({coop:{code:NET.code,nick:nickOf(),busy:false}});\n","  NET.R.presence({coop:{code:NET.code,nick:nickOf(),busy:false}});if(NET.R.p2p)coMem('h',NET.code);\n")
r("{NET.lastSnap=now;toastSafe('ホストからの通信が途切れています…');}","{NET.lastSnap=now;if(NET.away)toastSafe('相方のスマホの画面が閉じています。戻るまで待ちます');}")
r("  if(!NET.on||!NET.room)return;\n  const now=performance.now();\n","  if(!NET.on||!NET.room)return;\n  const now=performance.now();coQuiet(now);\n") # 途切れたときの知らせ（part_net.js）
r("${RP.down?'救助を！ ':''}${d}m`);","${NET.qt?'通信待ち':(RP.down?'救助を！ ':'')+d+'m'}`);el.classList.toggle('wait',!!NET.qt);")
r("`　相方 ${RP.down?'戦闘不能':","`　相方 ${NET.qt?'通信待ち':RP.down?'戦闘不能':")
r("#mateMark.down b{background:#ff7a5a}","#mateMark.down b{background:#ff7a5a}#mateMark.wait{color:#c3ccd4}#mateMark.wait b{background:#8d99a3;box-shadow:none}")
r("if(!NET.guest||G.state==='title'||!d)return;NET.lastSnap=performance.now();","if(!NET.guest||G.state==='title'||!d)return;NET.lastSnap=performance.now();if(NET.away&&NET.lastSnap-NET.away>1500)coAway(0);")
r("  else if(d.t==='title'){NET.on=false;toTitle();}","  else if(d.t==='away')coAway(d.v);\n  else if(d.t==='wait'){NET.want=0;coopMsg('相方は一時停止中です。再開すると、作戦に加わります。');}\n  else if(d.t==='title'){NET.on=false;if(G.state!=='title')toTitle();}") # 読み直して入ったばかりの画面では、まだ戻る作戦が無い
# 名前を入れていないときの呼び方、参加した側にも相方の名前、一時停止の画面の説明
r("(VR.on?'Quest':'隊員')).slice(0,12);}","(VR.on?'Quest':'相方')).slice(0,12);}")
r("NET.matePeer=h.peer;NET.goneT=0;if(b!==NET.hostBusy||nw)","NET.matePeer=h.peer;NET.goneT=0;NET.mateNick=String(h.presence.h.nick||'相方').slice(0,10);if(b!==NET.hostBusy||nw)")
r("で抜けても、続きから遊べます。':'';return;}","で抜けても、続きから遊べます。':'';if(NET.on)$('saveNote').textContent='二人プレイでは、この画面を開いている間も作戦は進みます。'+$('saveNote').textContent;return;}")
# 出撃ボタンの文字：相方がいるときは「二人で出撃」、参加した側は「待っています」。部屋を出たら元に戻す
r("$('goBtn').textContent=`${DIFFS[diffIdx].name} で出撃`;svDetail(i);","$('goBtn').textContent=`${DIFFS[diffIdx].name} で出撃`;svDetail(i);coGo();")
r("""  const go=$('goBtn');if(go){go.disabled=NET.role==='guest';if(NET.role==='guest')go.textContent='ホストの出撃を待っています';}
""","""  const gk=(NET.role||'')+!!NET.matePeer;if(NET.gk!==gk&&G.state==='title'){NET.gk=gk;renderDetail();}
""")
# 画面の案内：スマホ同士でも分かる文に
r("'相手の画面に出ている4桁の番号を入れて、「番号で参加」を押してください。Quest の人は、VRの作戦室の「二人」で部屋を作れます。'","'1 台が「部屋を作る」を押し、出てきた 4 桁の番号を相手に伝えます。もう 1 台は、その番号を入れて「番号で参加」を押します。スマホ同士でも、Quest や PC とでも遊べます（Quest は、VR の作戦室の「二人」で部屋を作れます）。'")
r("p.textContent=NET.matePeer?`相方: 接続中（${NET.role==='host'?'あなたがホスト':'あなたはゲスト'}）`:'相方: まだいません';list.appendChild(p);}","""p.textContent=NET.matePeer?`${NET.mateNick||'相方'} とつながっています`+(NET.role==='host'?'。この画面を閉じて、作戦と難易度を選び、「二人で出撃」を押してください。':'。作戦は、部屋を作った人が選びます。'):NET.room?'相方：まだいません。番号を伝えるために別のアプリへ切りかえても、戻ってくれば部屋は続いています。':'';if(p.textContent)list.appendChild(p);}""")
r("#coopVpnRow{margin-top:8px}","#coopVpnRow{margin-top:8px}.coNum{flex:0 0 auto;margin:0 10px 0 0;font-family:var(--f-num,inherit);font-size:44px;line-height:1.1;letter-spacing:.18em;font-weight:700}@media (max-width:520px){.coNum{flex-basis:100%}}")
# 相方の姿：合図と合図の間は、最後に聞いた速さのまま進める（0.25 秒まで）。向きも、1 秒に 20 回の飛び飛びをなめらかにつなぐ
r("  RP.pos.lerp(RP.tp,Math.min(1,dt*10));\n  m.root.position.copy(RP.pos);m.root.rotation.y=RP.yaw;","  RP.pos.lerp(_rpX.copy(RP.tp).addScaledVector(RP.vel,RP.down?0:Math.min(.25,(performance.now()-RP.seenAt)/1000)),Math.min(1,dt*10));\n  RP.sy=RP.sy===undefined?RP.yaw:angLerp(RP.sy,RP.yaw,Math.min(1,dt*18));RP.sp=RP.sp===undefined?RP.pitch:RP.sp+(RP.pitch-RP.sp)*Math.min(1,dt*18);\n  m.root.position.copy(RP.pos);m.root.rotation.y=RP.sy;")
r("poseKnees(m.T.lL,m.T.lR,sw);m.T.gp.rotation.x=-RP.pitch;","poseKnees(m.T.lL,m.T.lR,sw);m.T.gp.rotation.x=-RP.sp;")
r("function animRP(dt){","const _rpX=new V3();\nfunction animRP(dt){")
# 大きな部屋番号と、それを相手に送るボタン（part_net.js の coSend）と、番号つきのリンクから開いたとき（coHash）
r('<button class="ghost small" id="coopLeave" hidden type="button">部屋を出る</button></div>','<b class="coNum" id="coopNum" hidden></b><button class="ghost small" id="coopSend" hidden type="button">番号を送る</button><button class="ghost small" id="coopLeave" hidden type="button">部屋を出る</button></div>')
r("$('coopLeave').addEventListener('click',()=>leaveRoom());","$('coopLeave').addEventListener('click',()=>leaveRoom());$('coopSend').addEventListener('click',()=>coSend());")
r("$('coopHost').hidden=!!NET.role;","$('coopHost').hidden=!!NET.role;{const w=NET.role==='host'&&!!NET.room&&!NET.matePeer;$('coopNick').hidden=!!NET.role;$('coopNum').hidden=!w;$('coopNum').textContent=NET.code||'';$('coopSend').hidden=!w||!NET.R.p2p;}")
# 作戦と装備の画面は、ページを開いた瞬間に 1 回描く。ここで誤りが出ても、ゲームの残り（毎コマの流れ）まで止めない。用意ができてから、もう一度描く
r("\nrenderMissions();\nlet resetArm=0;","\nlet MSNG=0;try{renderMissions();}catch(e){MSNG=1;console.error(e);}\nlet resetArm=0;")
r("  if(!TREADY){TREADY=true;document.body.classList.add('ready');}","  if(!TREADY){TREADY=true;document.body.classList.add('ready');if(MSNG)try{MSNG=0;renderMissions();}catch(e){console.error(e);}coHash();glBack();}") # glBack は、画面の中身が消えて開き直したとき（part_save.js）
# 相方が投げた手榴弾：小さなロケットの形ではなく、同じ手榴弾の形で飛び、同じようにはね返って、爆発する所まで転がる（前は、車や箱の上を通っただけで消えていた）
r("dir.z.toFixed(2),'gl',w.grav||0];if(NET.host)hostEv('rk',...a);else guestEv('rk',...a);}\n  nz({f:900","dir.z.toFixed(2),'gl',w.grav||0,1,+(w.fuse||0)];if(NET.host)hostEv('rk',...a);else guestEv('rk',...a);}\n  nz({f:900")
r("function visRocket(a){\n","function visRocket(a){\n  if(a[8]){const mesh=new THREE.Mesh(grenadeGeo,WM.accent),f=+a[9]||0;mesh.position.set(+a[0],+a[1],+a[2]);scene.add(mesh);rockets.push({mesh,h:.16,pos:mesh.position.clone(),vel:new V3(+a[3],+a[4],+a[5]),life:f>0?f:6,R:0,dmg:0,grav:+a[7]||0,throw:true,bounce:true,impact:!(f>0),smoke:false,spin:rand(-12,12),vis:true});return;}\n")
# 一人で一時停止している間に相方が来ていたら、再開と同時に加わってもらう（coRejoin）
r("G.state='playing';initAudio();tryLock();}","G.state='playing';initAudio();tryLock();if(NET.late){NET.late=0;if(NET.role==='host'&&NET.matePeer&&!NET.on)coRejoin();}}")
# 相方の頭の上：スマホと PC では、黄色い印に名前と距離が出ている。同じ所に重なっていた立体の名札は、VR のときだけ出す。印は体力の棒の上に、車両のときは車体の上に
r("  root.add(tag);\n","  root.add(tag);tag.material.visible=VR.on;\n")
r("_mm.set(RP.pos.x,RP.pos.y+2.2,RP.pos.z).project(camera);","_mm.set(RP.pos.x,RP.pos.y+(RP.inT?3.6:2.56*SOLDIER_S),RP.pos.z).project(camera);")
r("const on=NET.on&&RP&&G.state==='playing'&&!(coMe()&&coMate());if(el.hidden===!!on)","const on=NET.on&&RP&&G.state==='playing'&&$('pause').hidden&&!(coMe()&&coMate());if(el.hidden===!!on)") # 一時停止の画面の文字に、印を重ねない
# 画面の端に出る相方の印が、操作ボタンやレーダーの上に重なって読めなかった。重なる間は、印を画面の真ん中のほうへ寄せる（ボタンの場所は 1.5 秒ごとに読み直す）
r("function updateMateMark(){",
  "const MMK={t:-1e9,L:[],q:0};\n"
  "function mmIn(x,y,w){const n=performance.now(),L=MMK.L;if(n-MMK.t>1500){MMK.t=n;L.length=0;for(const id of ['joyBase','bFire','bJump','bSwap','bReload','bZoom','bVeh','bPause','bSing','radarWrap','armor','hudTL','weapon']){const r=$(id).getBoundingClientRect();if(r.width)L.push([r.left-4,r.top-4,r.right+4,r.bottom+4]);}}\n"
  "  const cx=innerWidth/2,cy=innerHeight/2,D=Math.hypot(cx-x,cy-y)||1,ux=(cx-x)/D,uy=(cy-y)/D;let q=0;for(;q<D*.75;q+=6){const X=x+ux*q,Y=y+uy*q;let hit=false;for(const r of L)if(X+w/2>r[0]&&X-w/2<r[2]&&Y>r[1]&&Y-36<r[3]){hit=true;break;}if(!hit)break;}\n"
  "  MMK.q+=(q-MMK.q)*.3;_mm.x=x+ux*MMK.q;_mm.y=y+uy*MMK.q;}\n"
  "function updateMateMark(){")
r("el.style.setProperty('--a',(Math.atan2(dy,dx)*180/Math.PI+90).toFixed(0)+'deg');}","el.style.setProperty('--a',(Math.atan2(dy,dx)*180/Math.PI+90).toFixed(0)+'deg');mmIn(x,y,el.lastChild.textContent.length*10+8);x=_mm.x;y=_mm.y;}else MMK.q=0;")
# 参加した側の画面でも、まだ合流していない分隊（待機中）を見分ける。隊員の数に入れず、レーダーでは緑にする（前は、最初から仲間に数えていた）
r("n.downT>0?1:0,SQ.bits(n)]),","n.downT>0?1:0,SQ.bits(n),n.wait?1:0]),")
r("SQ.net(n,a[8]);});","SQ.net(n,a[8]);n.nw=!!a[9];});") # 見せ方だけの印。n.wait にすると、線が切れてから題字へ戻るまでの間に、自分の画面で隊員を動かす計算が、待つ場所を探して止まる
r("plot(n.pos.x,n.pos.z,n.wait?'#7dff9a':'#7fc4ff',n.wait?10:8,n.wait);","{const w=n.wait||n.nw;plot(n.pos.x,n.pos.z,w?'#7dff9a':'#7fc4ff',w?10:8,w);}")
r("String(npcs.filter(n=>n.alive&&!n.wait).length));setT($('squadT'),'sqt','/'+npcs.filter(n=>!n.wait).length);","String(npcs.filter(n=>n.alive&&!n.wait&&!n.nw).length));setT($('squadT'),'sqt','/'+npcs.filter(n=>!n.wait&&!n.nw).length);")
r("<li><kbd>追従/待機</kbd>隊員への指示</li>","") # 遊び方の説明：もう無い操作（隊員への指示）の行を消す
r("<li><kbd>5〜8</kbd>合図（二人プレイ：集まれ・助けて・ここに敵・了解）</li>","");r("<li><kbd>合図</kbd>二人プレイの合図</li>","") # 同じく「合図」。ボタンもキーも無い（足さないと本人が決めた）
# 部屋を作った側で生きている敵が、参加した側だけで倒れていることになっていたら（2.5 秒たっても合図が来るとき）、出し直す。倒した知らせのあと、少し前の合図が追いこして届くことはあるので、すぐには出さない
r("let e=NET.emap&&NET.emap.get(id);\n      if(!e){","let e=NET.emap&&NET.emap.get(id);if(e&&e.dead&&e.dT0-e.deathT>2.5)e=null;\n      if(!e){")
