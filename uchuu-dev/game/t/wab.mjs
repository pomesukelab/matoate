// 計算時間の小さな差を見る：2 つの版を同時に開き、片方ずつ交互に動かして測る（描画の命令は空にして、JavaScript の時間だけ）
// 使い方: M=作戦番号 SEED=7 N=回数 node wab.mjs 前の版.html index.html   （ほかの重い作業を止めてから）。DRAW=1 を付けると、本当に描いて、描く側の時間（三角形と画素の重さの目安）を SEC 秒（はじめは 60）かけて測る
import {createRequire} from 'module';import fs from 'fs';import {execSync} from 'child_process';
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright');const R='/home/claude/uvr2/t/',rd=f=>fs.readFileSync(R+f),MI=+(process.env.M||1),SD=+(process.env.SEED||7),N=+(process.env.N||6);
const three0=fs.readFileSync('/home/claude/uvr2/tv/three-vr.min.js'),cannon=rd('node_modules/cannon/build/cannon.min.js');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
const open=async pg=>{const t3=R+pg.replace('.html','.three.js'),three=fs.existsSync(t3)?fs.readFileSync(t3):three0;
const c=await b.newContext({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',viewport:{width:844,height:390},deviceScaleFactor:3,isMobile:true,hasTouch:true});
await c.route('**/*',r=>{const u=r.request().url();const F=(o,t)=>r.fulfill({contentType:t,body:o,headers:{'access-control-allow-origin':'*'}});
 if(u==='https://game.test/')return F(rd(pg).toString().replace('NET.on=false;NET.seed=null;','NET.on=false;NET.seed=window.__seed||null;').replace('window.__vr={','window.__vr={startGame,NET_:NET,joy_:joy,noSquad_:()=>{try{removeSquad();}catch(e){}},REALX_:REALX,frame_:frame,lastT_:()=>lastT,camera_:camera,renderer_:renderer,'),'text/html; charset=utf-8');
 if(u.includes('/fp/')){try{return F(fs.readFileSync(R+'fp/'+u.split('/fp/')[1].split('?')[0]),u.endsWith('.jpg')?'image/jpeg':u.endsWith('.webp')?'image/webp':'application/octet-stream');}catch(e){return r.fulfill({status:404,body:''});}}
 if(u.includes('meshopt'))return F(rd('meshopt.js'),'text/javascript');if(u.includes('three'))return F(three,'text/javascript');if(u.includes('cannon'))return F(cannon,'text/javascript');
 if(u.includes('soldier_glb'))return F(rd('soldier_glb.wasm'),'application/wasm');return r.abort();});
await c.addInitScript((process.env.DRAW?'window.__DR=1;':'')+`(()=>{const W=window.WT={on:0,L:[],D:0,hold:0,q:[]};const P=WebGL2RenderingContext.prototype;if(!window.__DR)for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])P[k]=function(){if(W.on)W.D++;};if(!window.__DR)for(const k of ['generateMipmap','texImage2D','texSubImage2D','texStorage2D','bufferData','bufferSubData'])P[k]=function(){};
 const ra=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>ra(function g(t){if(W.hold){W.q.push(f);return;}const a=performance.now();f(t);const d=performance.now()-a;if(W.on)W.L.push(d);});W.go=h=>{W.hold=h;if(!h)for(const f of W.q.splice(0))window.requestAnimationFrame(f);};})();`);
const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));await p.goto('https://game.test/',{timeout:90000});for(let i=0;i<60;i++){await p.waitForTimeout(700);if(await p.evaluate(()=>!!window.__vr&&document.body.classList.contains('ready')))break;}
await p.waitForTimeout(1200);await p.evaluate(([m,s])=>{document.querySelector('#title').hidden=true;window.__seed=s;__vr.startGame(m);__vr.NET_.seed=null;},[MI,SD]);await p.waitForTimeout(5000);return {p,pg,errs,r:{止まる:[],歩く:[]},d:{}};};
let A=[];if(process.env.DRAW)for(const f of process.argv.slice(2)){const a=await open(f);await a.p.evaluate(()=>WT.go(1));await a.p.waitForTimeout(600);A.push(a);}else A=await Promise.all(process.argv.slice(2).map(open));
for(const a of A)await a.p.evaluate(()=>{const v=__vr,P=v.P,s=[P.pos.x,P.pos.y,P.pos.z,P.yaw,P.pitch];v.noSquad_();window.__rs=()=>{v.G.pending=[];v.enemies.length=0;P.invuln=1e9;P.hp=1e6;P.pos.set(s[0],s[1],s[2]);P.yaw=s[3];P.pitch=s[4];};__rs();WT.go(1);}); // 隊員と敵の動きは毎回ちがい、描く回数が ±60 回も変わる。隊員は外し、敵は測るたびに消して、出発の場所へ戻す
 // 敵を消して、地図の分だけを見る
if(process.env.DRAW){ // 描く側（この環境では GPU の役も CPU がする）の使った時間を、2 つの版で同じ向きから交互に測り、組ごとの比で比べる。三角形の数と、画素の重さの目安になる
 const pids=()=>{const L=execSync('ps -eo pid,ppid,args').toString().split('\n').map(l=>l.trim().match(/^(\d+)\s+(\d+)\s+(.*)$/)).filter(Boolean),K=new Set([process.pid]);for(let k=0;k<6;k++)for(const m of L)if(K.has(+m[2]))K.add(+m[1]);return L.filter(m=>K.has(+m[1])&&m[3].includes('--type=gpu-process')).map(m=>+m[1]);};
 const cpu=()=>pids().reduce((t,p)=>{const f=fs.readFileSync('/proc/'+p+'/stat','utf8').split(') ')[1].split(' ');return t+(+f[11]+ +f[12])*10;},0),R_=A.map(()=>[]),T0=Date.now();
 for(let k=0;Date.now()-T0<+(process.env.SEC||60)*1000;k++){const v=[],yw=[0,3.14,1.57,4.71][k%4];for(const w of (k%2?A.map((_,i)=>i).reverse():A.map((_,i)=>i))){const go=n=>A[w].p.evaluate(([n,yw])=>{const V=__vr,g=V.renderer_.getContext(),b=new Uint8Array(4);__rs();V.P.yaw+=yw;if(n)V.REALX_.render();else{let q=V.lastT_();for(let i=0;i<2;i++)V.frame_(q+=16.7);}g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b);},[n,yw]);await go(0);const c=cpu();await go(1);v[w]=cpu()-c;}
  if(k>1)A.forEach((a,w)=>{(a.r['描く側の時間']=a.r['描く側の時間']||[]).push(v[w]);R_[w].push(v[w]/v[0]);});}
 A.forEach((a,w)=>{const L=R_[w],m=L.reduce((x,y)=>x+y,0)/L.length;a.ratio='はじめの版との比 '+m.toFixed(3)+' ± '+(Math.sqrt(L.reduce((x,y)=>x+(y-m)**2,0)/L.length/L.length)).toFixed(3)+'（'+L.length+' 組）';});
}else{
// 1 コマ全部（動き、当たり判定、描く準備）を、続けて 244 コマずつ。はじめの 4 コマは除く。全部のコマを集めた、まん中の値と平均で比べる
// （ブラウザのコマに合わせて 1 秒ずつ測ると、同じ版でも 5〜10% ずれた。60 コマずつだと、場所を戻した直後の重いコマが混ざる）
for(const mode of ['止まる','歩く'])for(let k=0;k<=N;k++)for(const a of (k%2?[...A].reverse():A)){const [L,d]=await a.p.evaluate(m=>{const f=__vr.frame_,L=[];__rs();__vr.joy_.vy=m==='歩く'?-1:0;let q=__vr.lastT_();for(let i=0;i<4;i++)f(q+=16.7);WT.D=0;WT.on=1;for(let i=0;i<240;i++){const t=performance.now();f(q+=16.7);L.push(performance.now()-t);}WT.on=0;__vr.joy_.vy=0;return [L,WT.D/240];},mode);if(k){a.r[mode].push(...L);a.d[mode]=d;}}
// 描く準備だけを、続けて 40 回ずつ
for(let k=0;k<N;k++)for(const a of (k%2?[...A].reverse():A)){const v=await a.p.evaluate(()=>{const X=__vr.REALX_;__rs();X.render();const t=performance.now();for(let i=0;i<40;i++)X.render();return (performance.now()-t)/40;});(a.r['描く準備']=a.r['描く準備']||[]).push(v);}
}
const md=L=>{const S=L.slice().sort((x,y)=>x-y),n=S.length;return n&1?S[n>>1]:(S[n/2-1]+S[n/2])/2;};
for(const a of A){console.log('==',a.pg,'作戦',MI);for(const mode in a.r){const L=a.r[mode],S=L.slice().sort((x,y)=>x-y);if(!L.length)continue;console.log('  '+mode,'まん中の値',md(L).toFixed(2)+'ms','平均',(L.reduce((x,y)=>x+y,0)/L.length).toFixed(2),L.length>99?'重い方から1%'+S[Math.floor(S.length*.99)].toFixed(1)+' 描画 '+Math.round(a.d[mode]):'各回 '+L.map(v=>v.toFixed(2)).join(' '));}if(a.ratio)console.log('  '+a.ratio);if(a.errs.length)console.log('  エラー',a.errs.slice(0,3));}
await b.close();
