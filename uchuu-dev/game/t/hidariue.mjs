// 左上の字（「23:34　門を通った人 1,573/18,000」など）が、レーダー、体力の板、上のボタンに重ならないか。縦と横の、いろいろな大きさの画面で調べる。作戦の cnt()（part_m30.js〜）の字を変えたとき、足したとき、左上の部品を変えたとき
//   NODRAW=1 LAZY=1 SEED=7 node soloph_run.mjs ./hidariue.mjs（約 15 秒。「全部 OK」なら通過。SHOT=1 で、縦画面の絵も撮る）
const {p,ev,S}=X,E=process.env;let ng=0;
const L=[['残敵','128'],['通った車','312/312'],['街を出た人','240/240'],['外へ出た人','214/214'],['乗った人　夜明けまで 8:20','7,999/8,000'],['6:03　橋を渡った人','1,200/1,200'],['埋めた所　夜明けまで 6:40','12/12'],['ミサイル　閉じるまで 5:00','3 発'],['23:34　門を通った人','17,999/18,000'],['進行中　車列','5 台'],['23:59　空いている手','10'],['11:59　外へ出た人','19,999/20,000'],['12:00　外へ出た人','60,000/60,000']];
const D=[[390,844],[375,667],[360,640],[430,932],[844,390],[667,375],[932,430]];
await p.evaluate(()=>{const v=__vr;v.ev_("renderer.setAnimationLoop(null);setT=()=>{};1");});
for(const [w,h] of D){await p.setViewportSize({width:w,height:h});await S(250);for(const [a,b] of L){const r=await p.evaluate(([a,b])=>{const q=k=>document.getElementById(k),e=q('enemyLeft');e.firstChild.textContent=a+' ';q('leftN').textContent=b;const R=x=>{const r=x.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(v=>+v.toFixed(1));},g=document.createRange(),J=x=>{g.selectNodeContents(x);return [...g.getClientRects()].map(r=>[r.left,r.top,r.right,r.bottom].map(v=>+v.toFixed(1)));},T=J(e),hit=(x,y,m=0)=>x[0]<y[2]+m&&x[2]>y[0]-m&&x[1]<y[3]&&x[3]>y[1];
  const out=[],sq=J(q('squad')),all=[...T,...sq];for(const [n,k] of [['レーダー','radar'],['体力の板','armor'],['武器の板','weapon'],['一時停止','pauseBtn'],['歌','singBtn']]){const o=q(k);if(!o||!o.offsetParent&&getComputedStyle(o).position!=='fixed')continue;const r=R(o);if(r[2]-r[0]<2)continue;if(all.some(t=>hit(t,r)))out.push(n+' '+r.join());}return {out,b:R(q('leftN')),sq:sq[0],ids:['radar','armor','weapon','pauseBtn','singBtn'].filter(k=>q(k)).length};},[a,b]);
  if(r.out.length){ng++;console.log('× NG',w+'x'+h,a,b,'重なる：',r.out.join(' / '),'数',r.b.join(),'隊員',r.sq.join());}}
 if(E.SHOT&&w<h)await p.screenshot({path:'/tmp/sh/hidariue_'+w+'.png',clip:{x:0,y:0,width:w,height:260}});console.log('見た',w+'x'+h);}
console.log(ng?`× ${ng} 件`:'全部 OK');
