# 画面いっぱい（part_full.js）。iPhone の Safari は、上へなぞるとバーが消える。PC と Android は「全画面」のボタン。
# ---- 画面の高さ：vh はバーが消えたときの高さなので、バーが出ていると、ボタンや題字が大きすぎて重なっていた。dvh はいまの高さ（古いブラウザは、前の行の vh のまま）
r("#codexBody{max-height:calc(100vh - 170px);","#codexBody{max-height:calc(100vh - 170px);max-height:calc(100dvh - 170px);")
r("#scope .sc-ring{position:absolute;left:50%;top:50%;width:min(86vh,86vw);height:min(86vh,86vw);","#scope .sc-ring{position:absolute;left:50%;top:50%;width:min(86vh,86vw);height:min(86vh,86vw);width:min(86dvh,86vw);height:min(86dvh,86vw);")
r("#scope .sc-h{position:absolute;left:calc(50% - min(43vh,43vw));top:50%;width:min(86vh,86vw);","#scope .sc-h{position:absolute;left:calc(50% - min(43vh,43vw));top:50%;width:min(86vh,86vw);left:calc(50% - min(43dvh,43vw));width:min(86dvh,86vw);")
r("#scope .sc-v{position:absolute;top:calc(50% - min(43vh,43vw));left:50%;height:min(86vh,86vw);","#scope .sc-v{position:absolute;top:calc(50% - min(43vh,43vw));left:50%;height:min(86vh,86vw);top:calc(50% - min(43dvh,43vw));height:min(86dvh,86vw);")
r("#scope .sc-lbl{position:absolute;left:50%;top:calc(50% + min(36vh,36vw));","#scope .sc-lbl{position:absolute;left:50%;top:calc(50% + min(36vh,36vw));top:calc(50% + min(36dvh,36vw));")
r("#title .lgsvg{display:block;width:min(clamp(290px,54vw,1500px),112vh);","#title .lgsvg{display:block;width:min(clamp(290px,54vw,1500px),112vh);width:min(clamp(290px,54vw,1500px),112dvh);")
r("#title .lgmini{display:block;height:clamp(40px,7.2vh,60px);","#title .lgmini{display:block;height:clamp(40px,7.2vh,60px);height:clamp(40px,7.2dvh,60px);")
r("\n</style>","""
/* ---- 画面いっぱい（part_full.js） ---- */
@supports (height:1dvh){@media (orientation:landscape){:root{--u:clamp(.82px,.2564dvh,1.14px)}}}
html.fs{height:auto;scrollbar-width:none}
html.fs body{height:calc(100lvh + 6000px);overflow:visible}
html.fsa,html.fsa body,html.fsa .overlay,html.fsa #touchUI{touch-action:pan-y}
html.fsa .overlay,html.fsa #title .mlist ol,html.fsa #title .mdetail,html.fsa #title .msortie,html.fsa #title .tpanel,html.fsa #title .mright,html.fsa #title .mfoot,html.fsa #codexBody{overscroll-behavior:auto}
html.fsa .overlay,html.fsa #title[data-view="brief"],html.fsa #title .mlist ol,html.fsa #title .mright,html.fsa #title .tpanel,html.fsa #codexBody{overflow-y:hidden}
/* 画面のいちばん上の帯にさわると、Safari のバーが戻る。いちばん下はホームの線。横向きでは、押す物をどちらからも離す */
@media (orientation:landscape){
  html.fs{--sb:max(env(safe-area-inset-bottom,0px),21px)}
  html.fs #bPause{top:calc(26px + var(--st))}
  html.fs #bSing{top:calc(24px + var(--st))}
  html.fs #boss,html.fs #extract{top:calc(68px + var(--st))}
  html.fs body.touch #radio{top:calc(102px + var(--st))}
}
/* 板（二人プレイ、引き継ぎ、操作方法、クレジット）：余白の分だけ高くなり、上の「×」が画面の端に半分かくれていた。左右は、カメラの切り欠きをよける */
@media (max-width:900px),(max-height:520px){
  #title .tpanel,#title #credits{box-sizing:border-box;left:max(8px,env(safe-area-inset-left,0px));right:max(8px,env(safe-area-inset-right,0px))}
}
@media (orientation:landscape) and (min-height:341px) and (max-height:520px){html.fs #title .menu{padding-top:calc(14px + env(safe-area-inset-top,0px))}}
/* バーが出ていて縦に狭いとき：装甲の表示と左の輪、題字と上の小さな文字が重ならないように */
@media (orientation:landscape) and (max-height:340px){
  #title .tfeed .fl,#title .tfeed .fr{display:none}
  body.touch #armor{top:calc(80px + env(safe-area-inset-top,0px));width:160px}
  body.touch #radio{max-width:46vw;font-size:12px}
  #joyBase{bottom:calc(var(--sb) + 50*var(--u))}
}
#fsTip{display:none;position:fixed;z-index:65;left:50%;top:calc(6px + env(safe-area-inset-top,0px));transform:translateX(-50%);box-sizing:border-box;align-items:center;gap:9px;padding:5px 15px 6px 13px;pointer-events:none;
  font-family:var(--f-jp);font-weight:700;font-size:12px;line-height:1.4;letter-spacing:.03em;white-space:nowrap;color:#fff;text-shadow:0 1px 2px #000;
  background:linear-gradient(180deg,rgba(16,66,102,.95),rgba(5,20,36,.95));border:1px solid var(--cy);border-radius:17px;box-shadow:0 0 14px rgba(58,214,255,.38)}
#fsTip i{flex:none;width:8px;height:8px;margin-top:4px;border:solid var(--hazard);border-width:3px 0 0 3px;transform:rotate(45deg);animation:fsup 1.2s ease-out infinite}
@keyframes fsup{0%{translate:0 5px;opacity:0}40%{opacity:1}100%{translate:0 -5px;opacity:0}}
#fsTip span{display:none}
html.fsa body:not(.playing) #fsTip,html.fsn body:not(.playing) #fsTip,html.fsa #pause:not([hidden])~#fsTip,html.fsn #pause:not([hidden])~#fsTip,html.fsa.fst body.playing #fsTip{display:flex}
@media (orientation:landscape){#fsTip{left:calc(50% + 14px)}}
html.fsa.fst #pause[hidden]~#fsTip{left:50%;top:auto;bottom:calc(8px + var(--sb))}
@media (orientation:portrait){html.fsa.fst #pause[hidden]~#fsTip{bottom:calc(2px + var(--sb));padding:3px 13px 4px;font-size:11px}}
html.fsa.fst body.playing #pause[hidden]~#fsTip .g,html.fsn #fsTip .n{display:inline}
html.fsn #fsTip i{display:none}
body.layoutEdit #fsTip{display:none!important}
body.playing #reviveTip:not([hidden])~#pause[hidden]~#fsTip{display:none!important}
@media (max-width:740px) and (orientation:landscape){#fsTip{font-size:11px;letter-spacing:0;padding-left:10px;padding-right:11px}}
@media (orientation:landscape){html.fsa body:not(.playing) #fsTip .l,html.fsa #pause:not([hidden])~#fsTip .l{display:inline}}
@media (orientation:portrait){
  html.fsa body:not(.playing) #fsTip .p,html.fsa #pause:not([hidden])~#fsTip .p{display:inline}
  #fsTip{top:calc(84px + env(safe-area-inset-top,0px));text-align:center}
  html #title[data-view="brief"]:not([hidden])~#fsTip{display:none!important}
  html #pause:not([hidden])~#fsTip{top:auto;bottom:calc(28px + env(safe-area-inset-bottom,0px))}
}
@media (prefers-reduced-motion:reduce){#fsTip i{animation:none}}
</style>""")
# ---- 指：バーが出ている間の、上へなぞる指だけを、Safari に渡す
r("document.addEventListener('touchstart',e=>{if(e.touches.length===1)inList=list(e.target);},{passive:true,capture:true});","document.addEventListener('touchstart',e=>{if(e.touches.length===1){inList=list(e.target);FS.start(e);}},{passive:true,capture:true});")
r("if(e.cancelable&&(e.touches.length>1||!inList))e.preventDefault();","if(e.cancelable&&(e.touches.length>1||!FS.let(e,inList)))e.preventDefault();")
r("addEventListener('focusout',()=>setTimeout(()=>{if(scrollX||scrollY)scrollTo(0,0);},80))","addEventListener('focusout',e=>setTimeout(()=>{const y=FS.y(e);if(scrollX||scrollY!==y)scrollTo(0,y);},80))")
# ---- 画面の大きさ
r("addEventListener('resize',onResize);\nif(window.visualViewport)visualViewport.addEventListener('resize',onResize);\nif(window.ResizeObserver)new ResizeObserver(onResize).observe(gameEl);","addEventListener('resize',()=>fsSize());\nif(window.visualViewport)visualViewport.addEventListener('resize',()=>fsSize());\nif(window.ResizeObserver)new ResizeObserver(()=>fsSize()).observe(gameEl);")
r("SG.W=w;SG.H=h;renderer.setSize(w,h,false);","SG.W=w;SG.H=h;if(FS.bar)renderer.setDrawingBufferSize(w,h,PR*FS.k);else renderer.setSize(w,h,false);")
# ---- 出撃したとき、バーが出ていれば案内を少しの間だけ出す
r("document.body.classList.toggle('playing',v);","document.body.classList.toggle('playing',v);if(v)setTimeout(()=>{fsSize();FS.say();},1500);")
# ---- 「全画面」のボタン（使える端末だけに出る）
r('<button class="ghost small" id="layoutBtn" type="button">ボタン配置</button>','<button class="ghost small" id="fsBtn" aria-pressed="false" type="button" hidden>全画面 OFF</button><button class="ghost small" id="layoutBtn" type="button">ボタン配置</button>')
r('<button class="ghost" id="layoutBtn2">ボタン配置</button>','<button class="ghost" id="fsBtn2" aria-pressed="false" type="button" hidden>全画面 OFF</button>\n      <button class="ghost" id="layoutBtn2">ボタン配置</button>')
