// ================= 画面いっぱい：iPhone の Safari は、上へなぞるとバーが消える。PC と Android は「全画面」のボタン =================
// iPhone の Safari には、動画のほかを全画面にする機能が無い（iOS 27.3 でも）。バーが畳まれるのは、文書そのものが指で上へ送られたときだけ。
// そこで、文書を画面よりずっと長くしておき（ゲームの物は全部 position:fixed なので、送られても動かない）、バーが出ている間だけ、
// 上へなぞる指を Safari に渡す（html に fsa が付く。一覧の中でも渡す）。バーが消えたら、前のように画面を固定する。
// 文書の長さと送った場所は、消えたあとも変えない（下の端まで送られるか、上へ戻ると、バーがまた出る）。
// html に付く印：fs この仕組みを使う　fsa なぞるのを待っている　fsn なぞっても消えなかった　fst 作戦中の案内を出している
const FS=(()=>{
  const D=document,de=D.documentElement,cl=de.classList,ua=navigator.userAgent,ip=/iPhone|iPod/.test(ua),
    home=navigator.standalone===true||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches, // ホーム画面から開いたとき（はじめからバーが無い）
    pad=/iPad/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1, // iPad の全画面は、指を下へ動かすと必ず終わる（WebKit の決まり。264215）。視点を動かすたびに終わるので、ボタンを出さない
    rq=de.requestFullscreen||de.webkitRequestFullscreen,
    F={bar:ip&&!home&&!!(window.CSS&&CSS.supports&&CSS.supports('height','1svh')),api:!QUEST&&!pad&&!!rq&&!!(D.fullscreenEnabled||D.webkitFullscreenEnabled),
      out:false,arm:false,k:1,or:'',miss:{},no:{},lo:0,want:false};
  F.check=F.start=F.say=()=>{};F.let=(e,inL)=>inL;F.y=()=>0; // iPhone のほかは、これまでどおり

  // ---------- iPhone：上へなぞると、バーが消える ----------
  if(F.bar){
    const rul=D.createElement('div');rul.setAttribute('aria-hidden','true');rul.style.cssText='position:absolute;left:0;top:0;width:0;height:100lvh;visibility:hidden;pointer-events:none';
    rul.innerHTML='<i style="display:block;width:0;height:100svh"></i>'; // バーが消えたときと出たときの、画面の高さの目盛り
    const tip=D.createElement('div');tip.id='fsTip';
    const saf=/Version\/[\d.]+.*Safari\//.test(ua)&&!/CriOS|FxiOS|EdgiOS|OPT\/|GSA\/|Line\/|DuckDuckGo/.test(ua);
    tip.innerHTML='<i></i><span class="l">まん中を上へスワイプで、画面いっぱいに</span><span class="p">横向きにして、まん中を上へ<br>スワイプすると、画面いっぱいになります</span><span class="g">まん中を上へスワイプで、バーが消えます</span><span class="n">'+(saf?'アドレス欄の左のボタン →<br>「ツールバーを非表示」で、画面いっぱい':'Safari で開くと、<br>画面いっぱいで遊べます')+'</span>';
    D.body.appendChild(rul);D.body.appendChild(tip);
    try{history.scrollRestoration='manual';}catch(e){}
    cl.add('fs');
    let g=0,id=0,x0=0,y0=0,s0=0,li=null,lt=0,sT=0,hT=0; // g：この指の動きを 1 Safari に渡す　2 止める　3 止めて、一覧を自分で送る（はじめの動きで決める）
    const isT=n=>!!n&&(n.tagName==='TEXTAREA'||n.tagName==='INPUT'&&!/^(range|checkbox|radio|button)$/.test(n.type)),typ=()=>isT(D.activeElement)&&D.activeElement.getClientRects().length>0; // 文字を入れている間
    F.y=e=>isT(e.target)?s0:scrollY; // 文字を入れ終えたとき、送った場所を元へ（ほかの物のときは動かさない）
    // バーが出ているか。出ていれば、なぞるのを待つ
    F.check=()=>{
      if(VR.on||typ())return;
      const h=innerHeight,w=innerWidth,or=w>h?'land':'port';let l=rul.offsetHeight,s=rul.firstChild.offsetHeight;const was=F.out&&F.or===or;
      if(l-s<=8&&or==='land'){l=Math.min(screen.width,screen.height);s=F.lo=Math.min(F.lo||h,h);} // 高さの目盛りが同じブラウザ（iPhone の Chrome など）は、端末の画面の大きさと比べる
      F.or=or;F.out=l-h>8&&h<s+(l-s)*.25+1;
      F.k=F.out?1:Math.max(.85,Math.min(1,Math.sqrt(s/h))); // 広くなった分だけ絵を粗くして、描く画素の数（＝重さ）を、バーが出ているときと同じにする
      if(!F.out)F.miss[or]=F.no[or]=0;
      const a=F.out&&!F.no[or];if(a&&!F.arm&&de.scrollHeight-h-scrollY<2500)scrollTo(0,0); // 送る余りが少なくなっていたら、上へ戻しておく
      F.arm=a;cl.toggle('fsa',a);cl.toggle('fsn',F.out&&!a);if(F.out&&!was)F.say();if(!F.out)cl.remove('fst');
    };
    // 作戦の途中でバーが戻ったときと、バーが出たまま出撃したとき、少しの間だけ案内を出す
    F.say=()=>{if(!F.out||G.state!=='playing')return;cl.add('fst');clearTimeout(hT);hT=setTimeout(()=>cl.remove('fst'),4500);};
    F.start=e=>{const t=e.touches[0];g=0;id=t.identifier;x0=t.clientX;y0=t.clientY;s0=scrollY;};
    // 指の動きを Safari に渡してよいか。文書が長いので、渡すと、一覧の端や送れない向きでも画面ごと動いて、バーが戻ってしまう。その向きへ送れる一覧の上のときと、バーを消したいときだけ渡す
    F.let=e=>{
      if(g===3){li.scrollTop=lt+y0-e.touches[0].clientY;return false;}
      if(g)return g===1;
      const t=e.touches[0],q=e.target&&e.target.closest?e.target:null,dx=t.clientX-x0,dy=t.clientY-y0,up=dy<0&&-dy>Math.abs(dx)*.8;g=2;
      if(q&&/^(INPUT|SELECT|TEXTAREA)$/.test(q.tagName)){g=1;return true;}
      if(t.identifier!==id||D.body.classList.contains('layoutEdit'))return false;
      if(roll(q,dx,dy))g=1;
      else if(!F.arm)return false;
      else if(G.state==='playing'&&$('pause').hidden){if(up&&joy.id===null&&!(q&&q.closest('.tbtn,#sigPop')))g=1;} // 作戦中は、視点を上へなぞったときだけ
      else if(dy<=0)g=1;
      else if(dy>Math.abs(dx)&&(li=back(q))){g=3;lt=li.scrollTop;} // バーを待つ間は一覧を止めてあるので、上へ戻すのは自分で送る
      return g===1;
    };
    // その向きへ、まだ送れる一覧があるか。ななめのなぞり始めは、もう片方の向きも見る
    const can=(n,v,d)=>{for(;d&&n&&n!==D.body;n=n.parentElement){const r=v?n.scrollHeight-n.clientHeight:n.scrollWidth-n.clientWidth,p=v?n.scrollTop:n.scrollLeft;
      if(r>1&&(d<0?p<r-1:p>0)){const c=getComputedStyle(n);if(/auto|scroll/.test(v?c.overflowY:c.overflowX))return true;}}return false;};
    const roll=(n,dx,dy)=>{const X=Math.abs(dx),Y=Math.abs(dy),v=Y>=X;return can(n,v,v?dy:dx)||(v?X>Y*.35:Y>X*.35)&&can(n,!v,v?dx:dy);};
    const back=n=>{for(;n&&n!==D.body;n=n.parentElement)if(n.scrollTop>0&&n.scrollHeight>n.clientHeight+1)return n;return null;};
    // なぞったのに消えなければ数えておき、3 回続いたら、その向きではやめる（別のアプリの中の画面など。一覧や視点の動きのじゃまをしない）
    const done=e=>{if(e.touches.length)return;if(g===1){const y=s0,or=F.or;let n=0;const see=()=>{if(performance.now()-sT<250&&n++<12){setTimeout(see,250);return;}
      F.check();if(F.arm&&F.or===or&&Math.abs(scrollY-y)>80&&(F.miss[or]=(F.miss[or]||0)+1)>=3){F.no[or]=1;F.check();}};setTimeout(see,700);}g=0;};
    addEventListener('scroll',()=>{sT=performance.now();},{passive:true});
    D.addEventListener('touchend',done,{passive:true,capture:true});D.addEventListener('touchcancel',done,{passive:true,capture:true});
    // 文字を入れている間はさわらない
    D.addEventListener('focusin',e=>{if(!isT(e.target))return;s0=scrollY;F.arm=false;cl.remove('fsa');});
    D.addEventListener('focusout',e=>{if(isT(e.target))setTimeout(fsSize,350);});
    const again=()=>{for(const t of [60,350,1000])setTimeout(fsSize,t);};
    addEventListener('orientationchange',again);addEventListener('pageshow',again);D.addEventListener('visibilitychange',()=>{if(!D.hidden)again();});
    F.check();again();
  }

  // ---------- PC、Android：「全画面」のボタン ----------
  if(F.api){
    const el=()=>D.fullscreenElement||D.webkitFullscreenElement,ids=['fsBtn','fsBtn2'],
      lab=()=>{for(const i of ids){const b=$(i);b.textContent='全画面 '+(F.want?'ON':'OFF');b.setAttribute('aria-pressed',String(F.want));}},
      go=(f,o)=>{try{const r=f.call(o,{navigationUI:'hide'});if(r&&r.catch)r.catch(()=>{F.want=!!el();lab();});}catch(e){F.want=!!el();lab();}};
    for(const i of ids){$(i).hidden=false;$(i).addEventListener('click',()=>{F.want=!F.want;lab();if(F.want)go(rq,de);else if(el())go(D.exitFullscreen||D.webkitExitFullscreen,D);});}
    // Esc は一時停止と全画面の終わりを兼ねる（ブラウザの決まり）。作戦の途中で外れたら、再開を押したときに戻す。題字や作戦を選ぶ画面で外したら、そのまま終わり
    const ch=()=>{if(!el()&&G.state!=='playing'&&G.state!=='paused')F.want=false;else if(el())F.want=true;lab();};
    D.addEventListener('fullscreenchange',ch);D.addEventListener('webkitfullscreenchange',ch);
    D.addEventListener('click',()=>{if(F.want&&!el()&&G.state==='playing'&&!VR.on)go(rq,de);});
    lab();
  }
  return F;
})();
// 画面の大きさが変わったとき。同じ大きさなら、絵の入れ物を作り直さない（前は、1 回変わるたびに 3 つの合図で 3 回作り直していた）
let fsT=0;
function fsSize(){if(VR.on)return;FS.check();const [w,h]=viewSize();if(w===SG.W&&h===SG.H)return;
  clearTimeout(fsT);if(FS.bar)fsT=setTimeout(onResize,90);else onResize();} // iPhone は、バーが動き終わるまで少し待つ（待つ間は、前の絵が伸びて見える）
