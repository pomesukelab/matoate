# 起動に失敗したときの備え。ページを開いても「NOW LOADING」のまま動かないとき、理由と「もう一度開く」を出す（patch.py のいちばん後の近くで読む）
# ふつうに始まるときは、何も出さない。試験は t/kidou.mjs
#   ・ほかのどの部品も使わない（ゲームの大きなスクリプトが止まっていても動くように）。three や meshopt より前に置く
#   ・数えるのは、ページを読み終わったあと、画面が見えていて、ほかの計算が止まっている秒だけ（遅い端末で、絵を作っている間は数えない）。誤りが出ていれば 4 秒、出ていなければ 20 秒
#   ・出したあとで始まったら、自分で消える
#   ・「装備を初めに戻して開く」は、装備の 2 つだけを HR0・ST0 にもどす。クリア、武器、アーマー、途中のセーブ、設定は変えない
r('<script src="three-vr.min.js"></script>\n','''<script>
(function(){
  var er='',n=0,D=0,box=null,up=function(){return document.body.classList.contains('ready');};
  function note(m){if(!er&&!up())er=String(m||'').slice(0,140);}
  window.KDNG=function(e){note(e&&e.message||e);};
  addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='SCRIPT')note('読めなかったファイル：'+String(t.src).split('/').pop());else if(e.message)note(e.message);},true);
  document.addEventListener('DOMContentLoaded',function(){D=1;});
  function go(h){location.replace(location.pathname+'?v='+Date.now().toString(36)+(h?location.hash:''));}
  function rst(){try{var k='hivefall.progress.v3',o=JSON.parse(localStorage.getItem(k)||'null');if(o&&typeof o==='object'){o.loadout=['HR0','ST0'];localStorage.setItem(k,JSON.stringify(o));}}catch(e){}go(0);}
  function show(){
    var mk=function(t,x,c){var q=document.createElement(t);q.textContent=x;q.style.cssText=c;box.appendChild(q);return q;},bt=function(x,f,c){var q=mk('button',x,'margin:0 6px 10px;padding:11px 20px;font:700 15px/1.3 var(--f-jp);cursor:pointer;touch-action:manipulation;'+c);q.type='button';q.addEventListener('click',function(e){e.stopPropagation();f();});return q;};
    box=document.createElement('div');box.id='kdCard';box.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:300;box-sizing:border-box;width:min(460px,calc(100vw - 32px));max-height:calc(100vh - 24px);overflow:auto;padding:18px 18px 12px;border-radius:14px;border:2px solid rgba(58,214,255,.8);background:rgba(4,14,27,.97);color:#fff;text-align:center';
    mk('p','ゲームを始められませんでした','margin:0 0 6px;font:900 18px/1.5 var(--f-jp)');mk('p','記録は消えていません。もう一度開いてください。','margin:0 0 14px;font:500 14px/1.7 var(--f-jp)');
    bt('もう一度開く',function(){go(1);},'border:0;background:#ffcb2e;color:#1d0b00');bt('装備を初めに戻して開く',rst,'border:1px solid rgba(58,214,255,.6);background:transparent;color:#eef6ff');
    mk('p','何度開いても同じときは、右のボタンを試してください。持っている武器やクリアの記録は、そのまま残ります。','margin:2px 0 6px;font:500 12px/1.7 var(--f-jp);color:#a9c4da');
    if(er)mk('p',er,'margin:0;font:500 11px/1.5 monospace;color:#7f9db5;word-break:break-all;user-select:text;-webkit-user-select:text');
    document.body.appendChild(box);}
  var T=setInterval(function(){if(up()){clearInterval(T);if(box)box.remove();return;}if(!D||document.hidden||box)return;if(++n>=(er?4:20))show();},1000);
})();
</script>
<script src="three-vr.min.js"></script>
''')
# 1 コマ目の計算で止まったときの理由も、上へ知らせる
r("catch(e){if(!frame.err){frame.err=e;console.error(e);}}});","catch(e){if(!frame.err){frame.err=e;console.error(e);if(!TREADY&&window.KDNG)KDNG(e);}}});")
