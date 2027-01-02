// スマホ（iPhone のふり）で、ページが使う記憶の量と、控えを返した絵のまちがい（patch_mem.py の txFree・cvx）を調べる。soloph.mjs は使わず、これだけで動く
//   node kioku.mjs                     作戦 2 → 13 → 33 → 2 と続ける（約 1 分）。ML=1,12,32,1（0 から）　SEC=作戦の中にいる秒
//   PAGE=前の版.html node kioku.mjs     前の版と比べる　　V=1 大きい絵の一覧　　FREE=1 見る所（「控え」）だけ
// 数えるのは、ページから見える分だけ：JS の中身、配列、GPU に置いた絵と形、音、canvas、img と ImageBitmap（kioku_in.js）。Safari は、これに 500MB ほど足した量を使う（WebKitGTK で測った）。1 ページの上限は 2GB
// 「控え」は、GPU へ送ったあとに返した絵を、もう一度送ろうとした所・読もうとした所。1 つでもあると、見た目が変わる
import {createRequire} from 'module';import fs from 'fs';import {fpf} from './cvf.mjs';
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright');const R='/home/claude/uvr2/t/',rd=f=>fs.readFileSync(R+f),E=process.env,PG=E.PAGE||'index.html';
const three=fs.readFileSync(R+'../tv/three-vr.min.js'),cannon=rd('node_modules/cannon/build/cannon.min.js'),S=ms=>new Promise(r=>setTimeout(r,ms));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',viewport:{width:844,height:390},deviceScaleFactor:3,isMobile:true,hasTouch:true});
// 控えを返した絵の入れ物を、読まれたら知らせる物に替える
const FR="t.image={width:0,height:0,complete:false};cvx(i);";
const page=(()=>{let s=rd(PG).toString();if(s.includes(FR))s=s.replace(FR,"t.image=window.__frP?__frP(t):{width:0,height:0,complete:false};cvx(i);");else console.log('（この版は、絵の控えを返さない）');return s.replace('window.__vr={','window.__vr={ev_:s=>eval(s),');})();
await c.route('**/*',r=>{const u=r.request().url();if(u==='https://game.test/')return r.fulfill({contentType:'text/html; charset=utf-8',body:page});
 if(u.includes('/fp/')){try{return r.fulfill({contentType:u.endsWith('.jpg')?'image/jpeg':u.endsWith('.webp')?'image/webp':'application/octet-stream',body:fs.readFileSync(fpf(R,PG,u.split('/fp/')[1].split('?')[0]))});}catch(e){return r.fulfill({status:404,body:''});}}
 const H={'access-control-allow-origin':'*'};if(u.includes('meshopt'))return r.fulfill({contentType:'text/javascript',body:rd('meshopt.js')});if(u.includes('three'))return r.fulfill({contentType:'text/javascript',body:three,headers:H});if(u.includes('cannon'))return r.fulfill({contentType:'text/javascript',body:cannon,headers:H});
 if(u.includes('soldier_glb'))return r.fulfill({contentType:'application/wasm',body:rd('soldier_glb.wasm')});return r.abort();});
// 描く命令は空にする（量だけを数える。大きさは、呼ばれた数から計算する）
await c.addInitScript(`for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','generateMipmap','texImage2D','texSubImage2D','texStorage2D','texStorage3D','texSubImage3D','bufferData','bufferSubData','renderbufferStorage','renderbufferStorageMultisample'])WebGL2RenderingContext.prototype[k]=function(){};WebGL2RenderingContext.prototype.checkFramebufferStatus=()=>WebGL2RenderingContext.FRAMEBUFFER_COMPLETE;`);
await c.addInitScript(rd('kioku_in.js').toString());
await c.addInitScript(()=>{const N=window.__FRN={n:0,bad:{}},add=(w,t)=>{const s=w+' '+new Error().stack.split('\n').slice(3,7).map(l=>(l.match(/at (\S+) \(/)||l.match(/:(\d+:\d+)\)?$/)||['','?'])[1]).join('<');N.bad[s]=(N.bad[s]||0)+1;};
 window.__frP=t=>{N.n++;return new Proxy({width:0,height:0,complete:false},{get(o,k){ // 色の直し（fixMat）は、もう sRGB の絵なら何もしない
  if(typeof k==='string'&&k!=='complete'&&!((k==='nodeName'||k==='data')&&t.encoding===3001&&/fixMat/.test(new Error().stack)))add('読んだ（.'+k+'）',t);return o[k];}});};});
const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push('PE '+e.stack?.slice(0,300)));p.on('console',m=>{const t=m.text();if((m.type()==='error'&&!t.includes('ERR_FAILED'))||/marked for update/.test(t))errs.push(t.slice(0,200));});
const cd=await c.newCDPSession(p),M=x=>Math.round(x/1048576),out=[];
const log=async n=>{for(let i=0;i<2;i++){await cd.send('HeapProfiler.collectGarbage');await S(150);}const h=await cd.send('Runtime.getHeapUsage'),k=await p.evaluate(()=>__K.sum(14)),js=M(h.usedSize),ar=M(h.backingStorageSize||0),q=[js,ar,k.絵[1],k.形[1],k.描画先[1],k.音[1],k.キャンバス[1],k.画像[1]],t=Math.round(q.reduce((a,v)=>a+v,0));
 out.push({n,t,au:k.音[1],im:k.画像[1],cv:k.キャンバス[1]});console.log(`${n}：合計 ${t}MB ＝ JS ${js}、配列 ${ar}、GPU の絵 ${k.絵[1]}（${k.絵[0]} 枚）、形 ${k.形[1]}、描く先 ${k.描画先[1]}、音 ${k.音[1]}（${k.音[0]} 個）、canvas ${k.キャンバス[1]}（${k.キャンバス[0]}）、img と bitmap ${k.画像[1]}（${k.画像[0]}）`);if(E.V)console.log('   '+k.大きい絵.join('\n   '));};
await p.goto('https://game.test/',{timeout:120000});for(let i=0;i<200;i++){await S(300);if(await p.evaluate(()=>!!window.__vr&&document.body.classList.contains('ready')&&__vr.SKIN_?.ready!==false))break;}await S(3500);await log('題字');
for(const m of (E.ML||'1,12,32,1').split(',').map(Number)){await p.evaluate(m=>{document.querySelector('#title').hidden=true;__vr.ev_('startGame('+m+')');},m);let ok=false;for(let i=0;i<150&&!ok;i++){await S(300);ok=await p.evaluate(()=>__vr.G.state==='playing'&&__vr.G.time>.2);}if(!ok)errs.push('作戦 '+(m+1)+' が始まらない');
 // 無線を 30 個鳴らして、声がたまらないかを見る
 await p.evaluate(()=>__vr.ev_(`(async()=>{try{initAudio();}catch(e){}const K=Object.keys(audioData().v);for(let i=0;i<30;i++)await voiceClip(K[(i*37+G.mission*101)%K.length]);})()`));
 await S(+(E.SEC||6)*1000);await p.evaluate(()=>__vr.ev_('REALX.scan()'));await S(700);await log('作戦 '+(m+1));await p.evaluate(()=>__vr.ev_('toTitle()'));await S(1000);}
const F=await p.evaluate(()=>__FRN),bad=Object.entries(F.bad),W=out.filter(q=>q.n!=='題字');let ng=0;const ck=(n,ok,v)=>{if(!ok)ng++;console.log((ok?'○ ':'× ')+n+'：'+v);};
console.log('控えを返した絵',F.n);ck('控えを返した絵を、読んだり送り直したりしていない',!bad.length,bad.length?bad.slice(0,6).map(([k,v])=>'\n   '+v+' 回 '+k).join(''):'なし');
if(!E.FREE){ck('題字の合計が 640MB まで',out[0].t<=640,out[0].t);ck('作戦の中の合計が 1,050MB まで',W.every(q=>q.t<=1050),Math.max(...W.map(q=>q.t)));ck('返していない img と bitmap が 12MB まで',W.every(q=>q.im<=12),Math.max(...W.map(q=>q.im)));ck('音が 90MB まで',W.every(q=>q.au<=90),Math.max(...W.map(q=>q.au)));ck('canvas が 60MB まで',W.every(q=>q.cv<=60),Math.max(...W.map(q=>q.cv)));
 for(let i=0;i<W.length;i++){const j=W.findIndex(q=>q.n===W[i].n);if(j<i)ck(W[i].n+' の 2 回目が、1 回目より 90MB より多くは増えない',W[i].t-W[j].t<=90,W[j].t+' → '+W[i].t);}}
ck('誤りが出ない',!errs.length,[...new Set(errs)].slice(0,4).join('\n   ')||'なし');console.log(ng?`× ${ng} 件`:'全部 OK');await b.close();
