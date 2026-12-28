# ほかの端末への引き継ぎ（part_sync.js）
# タイトル：クリア数とアーマーの横のボタン。作戦の画面：下のボタンと、開く板
r('<span id="hArm">最大アーマー <b>200</b></span></p>','<span id="hArm">最大アーマー <b>200</b></span><button id="syBtnT" type="button">データ引き継ぎ</button></p>')
r('<button class="ghost small" id="codexBtn" type="button">武器図鑑・記録</button>','<button class="ghost small" id="codexBtn" type="button">武器図鑑・記録</button><button class="ghost small" id="syBtn" aria-expanded="false" type="button">データ引き継ぎ</button>')
r('    <section class="howto tpanel" id="howto" hidden>','''    <section class="tpanel" id="sync" hidden>
      <button class="pclose" type="button" data-close="sync" aria-label="閉じる">×</button>
      <h4 class="phd"><span class="en">DATA LINK</span><span class="jp">データ引き継ぎ</span></h4>
      <p id="syLead" role="status"></p>
      <div id="syPair">
        <div class="sybox"><span>この端末の番号</span><b id="syNum">----</b></div>
        <div class="sybox"><label for="syCode">もう 1 台の番号</label><div class="syin"><input id="syCode" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="0000"><button class="ghost small" id="syGo" type="button">つなぐ</button></div></div>
      </div>
      <table id="syTbl" hidden></table>
      <p class="note" id="sySt" role="status"></p>
      <div class="btns"><button class="go small" id="syOk" type="button" hidden>合わせる</button><button class="ghost small" id="syNo" type="button" hidden>やめる</button><button class="ghost small" id="syAgain" type="button" hidden></button></div>
      <p class="note" id="syNote">クリア記録、アーマー、武器は進んでいるほうに、途中のセーブは新しいほうにそろえます。画質やボタン配置などの設定は、端末ごとのままです。終わるまで、2 台とも画面をつけたままにしてください。</p>
    </section>
    <section class="howto tpanel" id="howto" hidden>''')
r("body.ready #title #enterBtn{display:block}","body.ready #title #enterBtn{display:block}\n"
  "#title .hstat button{font:inherit;color:#fff;cursor:pointer;margin:0;padding:4px 18px 4px 11px;border:0;border-left:3px solid var(--hazard);letter-spacing:.06em;background:linear-gradient(90deg,rgba(24,78,122,.95),rgba(10,40,70,.7));clip-path:polygon(0 0,100% 0,calc(100% - 9px) 100%,0 100%);pointer-events:auto}\n"
  "#title .hstat button:focus-visible{outline:2px solid #fff;outline-offset:-3px}@media (hover:hover){#title .hstat button:hover{background:linear-gradient(90deg,rgba(44,128,190,.95),rgba(20,70,110,.8))}}\n"
  "#sync #syLead{font-family:var(--f-jp);font-weight:700;font-size:15px;line-height:1.6;color:#fff;word-break:keep-all;overflow-wrap:anywhere;text-wrap:balance}#sync[data-st=\"done\"] #syLead{color:#7dffb2}\n"
  "#sync #syPair{display:grid;grid-template-columns:1fr 1fr;gap:10px}#sync #syPair[hidden],#sync #syTbl[hidden]{display:none}\n"
  "#sync .sybox{background:rgba(3,12,24,.8);border:1px solid rgba(58,214,255,.4);padding:9px 12px 11px;min-width:0}#sync .sybox>span,#sync .sybox>label{display:block;font-family:var(--f-jp);font-size:12px;font-weight:700;color:#a9d3ea}\n"
  "#sync #syNum{display:block;font-family:var(--f-hud);font-weight:700;font-size:clamp(34px,9vw,46px);line-height:1.15;letter-spacing:.14em;color:var(--hazard);font-variant-numeric:tabular-nums}\n"
  "#sync .syin{display:flex;gap:8px;align-items:stretch;margin-top:5px}#sync #syCode{flex:1 1 0;min-width:0;width:100%;background:rgba(3,12,24,.92);color:#fff;border:1px solid rgba(58,214,255,.6);border-radius:0;outline:0;padding:4px 8px;font-family:var(--f-hud);font-weight:700;font-size:26px;letter-spacing:.14em;text-align:center}#sync #syCode::placeholder{color:rgba(142,176,203,.4)}#sync #syCode:focus{border-color:#fff;box-shadow:0 0 0 2px rgba(58,214,255,.35)}#sync .syin .ghost{flex:none;margin:0}\n"
  "#sync #syTbl{width:100%;border-collapse:collapse;font-family:var(--f-jp);font-size:15px;font-weight:700;font-variant-numeric:tabular-nums}#sync #syTbl th{text-align:left;color:#a9d3ea;font-size:13px;font-weight:700;padding:6px 8px 6px 0}#sync #syTbl td{color:#fff}#sync #syTbl td,#sync #syTbl th+th{text-align:right;padding:6px 0 6px 12px}#sync #syTbl tr+tr{border-top:1px solid rgba(58,214,255,.2)}\n"
  "#sync #sySt:empty{display:none}#sync #sySt.ng{color:var(--hazard);font-weight:700;text-wrap:balance}\n"
  "@media (max-width:560px){#sync #syPair{grid-template-columns:1fr;gap:8px}#sync .sybox{display:grid;grid-template-columns:6.6em 1fr;align-items:center;gap:0 8px;padding:7px 12px}#sync .syin{margin:0}#sync #syNum{font-size:34px}}")
r("[['coop','coopBtn'],['howto','howBtn'],['credits','creditBtn']]){if(id!==keep)$(id).hidden=true;$(btn).setAttribute('aria-expanded',String(id===keep&&!$(id).hidden));}}","[['coop','coopBtn'],['howto','howBtn'],['credits','creditBtn'],['sync','syBtn']]){if(id!==keep)$(id).hidden=true;$(btn).setAttribute('aria-expanded',String(id===keep&&!$(id).hidden));}if(!VR.on)syClose();}")
r("if(!$('coop').hidden||!$('howto').hidden||!$('credits').hidden)closePanels(null);","if(!$('coop').hidden||!$('howto').hidden||!$('credits').hidden||!$('sync').hidden)closePanels(null);")
r("二人プレイの通信：PeerJS","二人プレイとデータ引き継ぎの通信：PeerJS")
# VR の作戦室：5 つめの見出し
r("lobby(x){[['m','作戦'],['w','装備'],['c','二人'],['s','設定']].forEach(([k,s],i)=>uB(x,40+i*158,34,150,62,s,{on:UI.tab===k,sz:32,wt:900,id:'tab_'+k},uSet(()=>{UI.tab=k;",
  "lobby(x){[['m','作戦'],['w','装備'],['c','二人'],['t','引き継ぎ'],['s','設定']].forEach(([k,s],i)=>uB(x,40+i*128,34,120,62,s,{on:UI.tab===k,sz:s.length>2?26:32,wt:900,id:'tab_'+k},uSet(()=>{UI.tab=k;if(k==='t')syOpen();else syClose();")
r("x.arc(494,46,9,0,7);x.fill();}uiTab[UI.tab](x);},","x.arc(404,46,9,0,7);x.fill();}uiTab[UI.tab](x);},")
r("    uiCoop(x);},\n","    uiCoop(x);},\n  t(x){ // ほかの端末への引き継ぎ\n    uiSync(x);},\n")
r("+uiV.pause+uiV.result+vrHands+","+uiV.pause+uiV.result+uiSync+syLead+syNews+vrHands+")
r("function vrLeave(){\n","function vrLeave(){\n  syClose();")
