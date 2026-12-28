# 作戦の途中のセーブ（part_save.js）
# 一人で遊ぶときも、街を「種」から作る。同じ種なら、あとで同じ街をもう一度作れる（二人プレイの種 NET.seed とは別に持つ）
r("function rs(k){if(NET.seed==null)return;RND$=mulberry32((NET.seed*7919+(k|0)*104729)|0);}",
  "const SV={seed:null,K:'hf.sv1.',L:null,res:null,cur:null,busy:false,run:'',due:0,ride:null,rf:0,t0:0,bh:null,p0:null,rl:null,go:null,quiet:false,vs:0};\n"
  "function rs(k){const q=NET.seed!=null?NET.seed:SV.seed;if(q==null)return;RND$=mulberry32((q*7919+(k|0)*104729)|0);}\n"
  "function svIron(){return NET.seed!=null?26:SV.vs||(VR.on?MOB?26:48:0);}")
# 街の作り方は 2 通りある。VR と二人プレイは鉄の非常階段（vstAll）、スマホと PC の一人用は建物ごとの階段（extStairs）。
# どちらで作った街かをセーブに入れ、続きからは、別の端末でも同じ作り方にする（SV.vs は、鉄の階段の数の上限。0 なら extStairs）
r("  if(VR.on||NET.seed!=null){b.vt=type;b.vs=shopOK;}else if(type!=='shed'&&h>=7&&h<=30&&RND$()<.7)extStairs(cx,cz,w,d,h,b);",
  "  if(svIron()){b.vt=type;b.vs=shopOK;}else if(type!=='shed'&&h>=7&&h<=30){const q=RND$;RND$=mulberry32(rsHash(cx+.5,cz)*31+(SV.seed|0)|0);if(RND$()<.7)extStairs(cx,cz,w,d,h,b);RND$=q;}")
r("if(VR.on||NET.seed!=null)vstAll();","if(svIron())vstAll();")
r("if(VR.on||NET.seed!=null)for(const q of VST.list)","if(svIron())for(const q of VST.list)")
r("if(LITE2){if(NET.seed!=null)rs(300);return;}","if(LITE2){rs(300);return;}")
r("MX=MOB||NET.seed!=null?26:48;","MX=svIron();")
# 出撃：種を決める、街ができたら覚える、続きからのときは波を始めずに中身を戻す
r("else if(!fromNet){NET.on=false;NET.seed=null;}\n","else if(!fromNet){NET.on=false;NET.seed=null;}\n  svBegin();\n")
r("resetGame();if(NET.guest){P.pos.x+=3;P.pos.z-=3;}","resetGame();svBase();if(NET.guest){P.pos.x+=3;P.pos.z-=3;}")
r("  startWave(0);tryLock();canvas.focus();","  svFlow();tryLock();canvas.focus();")
r("NET.seed=(Math.random()*1e9)|0;NET.ep=(NET.ep|0)+1;NET.on=!!NET.matePeer;","NET.seed=SV.res?SV.res.seed:(Math.random()*1e9)|0;NET.ep=(NET.ep|0)+1;NET.on=!!NET.matePeer&&!SV.res;")
r("G.reinf=true;setTimeout(()=>{if(G.state==='playing')spawnReinforcements(DF.reinf);},5000);","G.reinf=true;svReinf();")
r("  G.wave=i;hostEv('wv',i);\n","  G.wave=i;hostEv('wv',i);if(i>0)SV.due=1.5;\n")
r("function updateWaves(dt){\n  if(NET.guest)return;\n","function updateWaves(dt){\n  if(NET.guest)return;\n  svTick(dt);\n")
# 自動セーブ：一時停止（画面を閉じたときも、ここを通る）、VR を抜けたとき
r("if(NET.on){$('pause').hidden=false;input.fire=false;return;}","if(NET.on){$('pause').hidden=false;input.fire=false;svAuto();svPause();return;}")
r("  G.state='paused';input.fire=false;$('pause').hidden=false;\n","  G.state='paused';input.fire=false;$('pause').hidden=false;svAuto();svPause();\n")
r("function vrLeave(){\n","function vrLeave(){\n  svAuto();\n")
r("function coLobby(){","function coLobby(){SV.seed=SV.res=SV.cur=SV.ride=null;SV.vs=0;SV.busy=false;SV.due=0;")
# 勝ち負け
r("  hostEv('end',win?1:0);P.downed=false;","  svEnd(win);hostEv('end',win?1:0);P.downed=false;")
r("$('retryBtn').className=hasNext?'ghost':'go';","$('retryBtn').className=hasNext?'ghost':'go';svResult(win);")
# 街灯や木を、音も破片もなしで消す（続きからのとき）
r("  if(it.wires)for(const w of it.wires)cutWire(w);\n","  if(it.wires)for(const w of it.wires)cutWire(w);\n  if(vx===null)return;\n")
r("const ok=vwCut(b,L);","const ok=SV.quiet||vwCut(b,L);")
# スマホの省く計算は、街を作ってから 2.5 秒後に始める。続きからのときは、作戦の時刻が途中から始まる
r("G.state!=='title'&&G.time>2.5;","G.state!=='title'&&G.time-SV.t0>2.5;")
# 画面
r("        <dt>車両</dt><dd>戦車、偵察車、","        <dt>セーブ</dt><dd>作戦の途中は、敵の群れが来るたびと、一時停止したときに自動で残る。一時停止の「セーブ」で残しておくと、やられてもそこからやり直せる。「データ引き継ぎ」を使うと、ほかの端末で続きを遊べる</dd>\n        <dt>車両</dt><dd>戦車、偵察車、")
r('<button class="go" id="enterBtn" type="button">','<button class="go" id="contBtn" type="button" hidden>続きから</button> <button class="go" id="enterBtn" type="button">')
r('<div class="gobar"><button class="go" id="goBtn" type="button">出撃</button></div>','<div class="gobar"><button class="go" id="resBtn" type="button" hidden>続きから</button><button class="go" id="goBtn" type="button">出撃</button></div>')
r('      <button class="go" id="resumeBtn">再開</button>\n','      <button class="go" id="resumeBtn">再開</button>\n      <button class="ghost" id="saveBtn">セーブ</button>\n')
r('      <button class="ghost" id="quitBtn">作戦を中止</button>\n    </div>\n','      <button class="ghost" id="quitBtn">作戦を中止</button>\n    </div>\n    <p class="note" id="saveNote" role="status"></p>\n')
r('      <button class="ghost" id="retryBtn">再出撃</button>\n','      <button class="go" id="loadBtn" hidden>セーブした所から</button>\n      <button class="ghost" id="retryBtn">再出撃</button>\n')
r("if(b.id==='goBtn'||b.id==='nextBtn'||b.id==='retryBtn')sfx.uiGo();","if(b.id==='goBtn'||b.id==='nextBtn'||b.id==='retryBtn'||b.id==='contBtn'||b.id==='resBtn'||b.id==='loadBtn')sfx.uiGo();")
r("""${ok?M.area:'未解放'}</small>`+""","""${ok?M.area:'未解放'}${ok&&svBest(i)?`<b class="svm">途中 ${svLabel(svBest(i).h)}</b>`:''}</small>`+""")
r("  renderDetail();\n}\nfunction renderDetail(){","  renderDetail();svUI();\n}\nfunction renderDetail(){")
r("  $('goBtn').textContent=`${DIFFS[diffIdx].name} で出撃`;\n","  $('goBtn').textContent=`${DIFFS[diffIdx].name} で出撃`;svDetail(i);\n")
r("owned:null,loadout:['HR0','ST0']};persist();","owned:null,loadout:['HR0','ST0']};svClear();persist();")
r("body.ready #title #enterBtn{display:block}","body.ready #title #enterBtn{display:block}\n"
  "#title #contBtn{display:none;font-size:clamp(17px,1.7vw,30px);padding:.56em 1.9em .6em;line-height:1.2;text-align:center}body.ready #title #contBtn:not([hidden]){display:block}\n"
  "#contBtn small,#resBtn small,#goBtn small{display:block;font-family:var(--f-jp);font-size:.56em;font-weight:700;letter-spacing:.03em;opacity:.86;white-space:nowrap}#resBtn small i{font-style:normal}@media (max-width:520px){#resBtn small i{display:none}}@container (max-width:420px){#resBtn small i{display:none}}\n"
  "#saveBtn{min-width:9.6em}\n"
  "#title .gobar{display:flex;gap:8px;container-type:inline-size}#title .gobar .go,#title .gobar .ghost{flex:1 1 0;min-width:0;text-align:center}#title .gobar .go:not([hidden])~.ghost{flex:0 1 36%;padding-left:.8em;padding-right:.8em}\n"
  "#title #goBtn small{font-size:.68em}\n"
  "#title .mbtn .svm{display:inline-block;margin-left:.7em;font-weight:900;letter-spacing:.02em;color:var(--hazard)}")
# 「記録を消去」のあと、読み込み直すと記録の番号がずれてアーマーが消えていた（版の印が抜けていた）
r("save={cleared:{},best:{},armor:0,diff:diffIdx,","save={mv:2,av:2,cleared:{},best:{},armor:0,diff:diffIdx,")
# VR の画面
r("()=>vrResume());uB(x,40,350,540,92,'設定',{sz:34},uSet(()=>{UI.view='pset';}));uB(x,40,462,540,92,'作戦を中止して作戦室へ',{sz:34},()=>vrLobby());uB(x,40,574,540,92,'VRを終わる',{sz:34},()=>VR.s.end());",
  "()=>vrResume());uB(x,40,346,540,84,UI.sv?'セーブしました':'セーブ',{sz:34,on:!!UI.sv,id:'save'},uSet(()=>{const h=svManual();UI.sv=h?1:0;UI.svN=h?`${svLabel(h)} をセーブしました。やられても、ここからやり直せます`:P.downed?'倒れている間は、セーブできません':'セーブできませんでした（ブラウザの空き容量を確かめてください）';}));"
  "uB(x,40,442,540,84,'設定',{sz:34},uSet(()=>{UI.view='pset';}));uB(x,40,538,540,84,svHas()?'作戦室へ（続きから遊べます）':'作戦を中止して作戦室へ',{sz:32,id:'lobby'},()=>vrLobby());uB(x,40,634,540,84,'VRを終わる',{sz:34},()=>VR.s.end());uT(x,UI.svN||(svHas()?'進み具合は自動でも残ります':''),44,788,23,UI.sv?UC.ok:UC.dim,'left',700,560);")
r("`,44,730,28,UC.tx,'left',700,560);\n    const [A,B,X,Y]","`,44,752,28,UC.tx,'left',700,560);\n    const [A,B,X,Y]")
r("function vrPause(){if(G.state!=='playing')return;","function vrPause(){if(G.state!=='playing')return;UI.sv=0;UI.svN='';")
r("    uB(x,700,660,540,124,NET.role==='host'&&NET.matePeer?'二人で出撃':'出撃',{on:true,sz:56,wt:900},()=>vrStart(i));},",
  "    const two=NET.role==='host'&&NET.matePeer,q=svBest(i);if(q){uB(x,700,660,340,124,'',{on:true,id:'cont'},()=>svPlay(i,q.k));uT(x,two?'二人で続きから':'続きから',870,716,two?38:46,UC.ink,'center',900,320);uT(x,DIFFS[q.h.d].name+'　'+svLabel(q.h),870,760,24,UC.ink,'center',700,320);uB(x,1052,660,188,124,'最初から',{sz:32,wt:900,id:two?'二人で出撃':'出撃'},()=>vrStart(i));}\n"
  "    else uB(x,700,660,540,124,two?'二人で出撃':'出撃',{on:true,sz:56,wt:900},()=>vrStart(i));},")
r("uT(x,MAPNAME[M.map]+'　'+M.area,124,y+65,20,on?UC.ink:UC.dim,'left',700,330);","{const q=svBest(i);uT(x,q?'途中　'+svLabel(q.h):MAPNAME[M.map]+'　'+M.area,124,y+65,20,on?UC.ink:q?UC.hz:UC.dim,'left',700,330);}")
r("    if(nx)uB(x,70,630,440,130,'次の作戦へ',{on:true,sz:46,wt:900},()=>vrStart(stageIdx+1));uB(x,nx?530:70,630,nx?340:560,130,'もう一度',{on:!nx,",
  "    const nx0=nx,ld=svResult(win);if(ld)uB(x,70,630,440,130,'セーブした所から',{on:true,sz:42,wt:900,id:'load'},()=>svPlay(stageIdx,'m'));{const nx=nx0||ld;\n    if(nx0)uB(x,70,630,440,130,'次の作戦へ',{on:true,sz:46,wt:900},()=>vrStart(stageIdx+1));uB(x,nx?530:70,630,nx?340:560,130,'もう一度',{on:!nx,")
r("uB(x,nx?890:650,630,nx?320:560,130,'作戦室へ',{sz:36,wt:900},()=>vrLobby());}};","uB(x,nx?890:650,630,nx?320:560,130,'作戦室へ',{sz:36,wt:900},()=>vrLobby());}}};")
# VR の始め：街の形をまとめたあとで壊れた所を戻す。銃は、保存したときの物を先に読む
r("vrT('');\n  VR.n=(VR.n||0)+1;","vrT('');svFinish();\n  VR.n=(VR.n||0)+1;")
r("for(const w of save.loadout.map(wstat)){const k=fpKey(w);if(k)fpGun(k);}}","for(const w of (SV.res?SV.res.w.s:save.loadout).map(wstat)){const k=fpKey(w);if(k)fpGun(k);}}")
r("    vrLobby();\n  }catch(e){$('vrNote').hidden=false;","    vrLobby();svLobby();\n  }catch(e){SV.go=null;$('vrNote').hidden=false;")
