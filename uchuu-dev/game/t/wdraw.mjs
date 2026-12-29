// 描く物ごとの時間を、2 つの版で比べる（スマホ表示、敵と隊員なし、4 方向の平均）。版ごと・回ごとに別のブラウザで開き、描く命令 1 つごとに、終わるのを待って時間を足す。
// 使い方: M=作戦,作戦 N=回数 node wdraw.mjs 前の版.html index.html （ほかの重い作業を止めてから。1 回に約 45 秒。はじめは N=2）
// wab.mjs の DRAW=1 は、同じ版どうしでも、開くたびに 3〜10% ずれる。こちらは 1〜2%。どの物が重くなったかも分かる。
// 遠くの粗い形は 1 コマに 1 つずつ作られるので、全部作ってから測る（作る前に測ると、近くの細かい形のまま描いた時間になる）。
// 「機械のむらを除いた比」：画面全体の加工（どちらの版も同じ計算）の時間を時計にして、測っている間に機械が速くなったり遅くなったりした分を除く。こちらを見る
// SwiftShader（CPU で描く）の時間なので、実機の時間ではない。頂点と画素の計算の量の目安
import {createRequire} from 'module';import fs from 'fs';
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright');const R='/home/claude/uvr2/t/',rd=f=>fs.readFileSync(R+f),N=+(process.env.N||2),SD=+(process.env.SEED||7),F=process.argv.slice(2);
const three0=fs.readFileSync('/home/claude/uvr2/tv/three-vr.min.js'),cannon=rd('node_modules/cannon/build/cannon.min.js');
const JOB=`(()=>{const R=renderer,o=R.renderBufferDirect,g=R.getContext(),b=new Uint8Array(4),tf=g.createFramebuffer(),tt=g.createTexture(),s0=[P.pos.x,P.pos.y,P.pos.z,P.yaw];try{removeSquad();}catch(e){}
{const pt=g.getParameter(g.TEXTURE_BINDING_2D),pf=g.getParameter(g.FRAMEBUFFER_BINDING);g.bindTexture(g.TEXTURE_2D,tt);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,1,1);g.bindFramebuffer(g.FRAMEBUFFER,tf);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tt,0);g.bindFramebuffer(g.FRAMEBUFFER,pf);g.bindTexture(g.TEXTURE_2D,pt);}
const sync=()=>{const p=g.getParameter(g.READ_FRAMEBUFFER_BINDING);g.bindFramebuffer(g.READ_FRAMEBUFFER,tf);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b);g.bindFramebuffer(g.READ_FRAMEBUFFER,p);};
for(let i=0;i<220;i++){TWS.dirty=true;twFrame();PH.t=0;phLod(.3);}
const M=new Map(),YW=[0,3.14,1.57,4.71],NR=3,TT=[0,0,0,0,0];
for(const yw of YW){for(let i=0,q=lastT;i<4;i++){G.state='playing';G.pending=[];enemies.length=0;P.invuln=1e9;P.hp=1e6;P.pos.set(s0[0],s0[1],s0[2]);P.yaw=s0[3]+yw;frame(q+=16.7);}
 for(let r=-1;r<NR;r++){R.renderBufferDirect=function(cam,sc,ge,m,ob,gr){const c=gr?gr.count:(ge.drawRange.count<1e9?ge.drawRange.count:(ge.index?ge.index.count:ge.attributes.position.count)),n=c/3*(ob.isInstancedMesh?ob.count:ge.isInstancedBufferGeometry?ge.instanceCount:1),sh=m.isMeshDepthMaterial||m.isMeshDistanceMaterial?1:0;
  const im=m.map&&m.map.image,k=(sh?'影 ':'')+(ob.userData&&ob.userData.key||ob.name||ge.name||'')+' '+m.type.replace('Material','')+(m.color?' '+m.color.getHexString():'')+(im?' '+im.width+'x'+im.height:'')+(m.transparent?' 透':'')+(m.alphaTest?' 抜':'')+(ob.isInstancedMesh?' 並':'')+' 点'+ge.attributes.position.count;
  sync();const t=performance.now(),x=o.apply(this,arguments);sync();const d=performance.now()-t;if(r>=0){const e=M.get(k)||[0,0,0];e[0]+=d;e[1]++;e[2]+=n;M.set(k,e);TT[sh]+=d;TT[2]++;TT[3]+=n;if(!sh&&m.isShaderMaterial&&ge.attributes.position.count===4)TT[4]+=d;}return x;};
 REALX.render();R.renderBufferDirect=o;}}
const D=YW.length*NR;return {T:TT.map(x=>x/D),L:[...M].map(([k,e])=>[k,e[0]/D,e[1]/D,e[2]/D])};})()`;
async function one(pg,ml){const t3=R+pg.replace('.html','.three.js'),three=fs.existsSync(t3)?fs.readFileSync(t3):three0,b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 const c=await b.newContext({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',viewport:{width:1266,height:585},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 await c.route('**/*',r=>{const u=r.request().url(),Q=(o,t)=>r.fulfill({contentType:t,body:o,headers:{'access-control-allow-origin':'*'}});
  if(u==='https://game.test/')return Q(rd(pg).toString().replace('NET.on=false;NET.seed=null;','NET.on=false;NET.seed='+SD+';').replace('window.__vr={','window.__vr={ev_:s=>eval(s),startGame,'),'text/html; charset=utf-8');
  if(u.includes('/fp/')){try{return Q(fs.readFileSync(R+'fp/'+u.split('/fp/')[1].split('?')[0]),u.endsWith('.jpg')?'image/jpeg':u.endsWith('.webp')?'image/webp':'application/octet-stream');}catch(e){return r.fulfill({status:404,body:''});}}
  if(u.includes('meshopt'))return Q(rd('meshopt.js'),'text/javascript');if(u.includes('three'))return Q(three,'text/javascript');if(u.includes('cannon'))return Q(cannon,'text/javascript');if(u.includes('soldier_glb'))return Q(rd('soldier_glb.wasm'),'application/wasm');return r.abort();});
 const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));try{await p.goto('https://game.test/',{timeout:120000});for(let i=0;i<90;i++){await p.waitForTimeout(700);if(await p.evaluate(()=>!!window.__vr&&document.body.classList.contains('ready')))break;}
  await p.evaluate(()=>__vr.ev_('typeof cwLoad==="undefined"?0:(CW.keep=1,Promise.all([12,13,14].map(i=>cwLoad(i)||0)).then(()=>1))'));await p.evaluate(m=>{document.querySelector('#title').hidden=true;__vr.startGame(m);},ml);await p.waitForTimeout(2500);await p.evaluate(()=>{__vr.renderer.setAnimationLoop(null);});await p.waitForTimeout(3000);
  const r=await p.evaluate(s=>__vr.ev_(s),JOB);if(errs.length)console.log(pg,'エラー',errs.slice(0,2));return r;}finally{await b.close();}}
const av=R=>{const M=new Map();for(const r of R)for(const [k,t,c,n] of r.L){const e=M.get(k)||[0,0,0];e[0]+=t/R.length;e[1]+=c/R.length;e[2]+=n/R.length;M.set(k,e);}return M;},f=e=>e?`${e[0].toFixed(1)}ms ${e[1].toFixed(1)}回 ${Math.round(e[2])}面`:'なし';
for(const ml of (process.env.M||'1').split(',').map(Number)){const S=F.map(()=>[]);for(let i=0;i<N;i++)for(const k of i%2?[...F.keys()].reverse():[...F.keys()])S[k].push(await one(F[k],ml));
 const tot=S.map(R=>R.map(r=>r.T[0]+r.T[1])),mean=a=>a.reduce((x,y)=>x+y,0)/a.length,CK=R=>mean(R.map(r=>(r.T[0]+r.T[1]-r.T[4])/r.T[4]));console.log('== 作戦',ml);
 F.forEach((n,k)=>console.log(' ',n,'1 コマ',tot[k].map(x=>x.toFixed(0)+'ms').join(' '),'（影',mean(S[k].map(r=>r.T[1])).toFixed(0)+'ms）描画',mean(S[k].map(r=>r.T[2])).toFixed(0)+'回','三角形',Math.round(mean(S[k].map(r=>r.T[3]))),k?'比 '+(mean(tot[k])/mean(tot[0])).toFixed(3)+'　機械のむらを除いた比 '+(CK(S[k])/CK(S[0])).toFixed(3):''));
 if(F.length>1){const X=av(S[0]),Y=av(S[F.length-1]);for(const k of [...new Set([...X.keys(),...Y.keys()])].sort((p,q)=>Math.abs((Y.get(q)||[0])[0]-(X.get(q)||[0])[0])-Math.abs((Y.get(p)||[0])[0]-(X.get(p)||[0])[0])).slice(0,+(process.env.L||10)))console.log('   ',((Y.get(k)||[0])[0]-(X.get(k)||[0])[0]>0?'+':'')+((Y.get(k)||[0])[0]-(X.get(k)||[0])[0]).toFixed(1),k,'｜',f(X.get(k)),'→',f(Y.get(k)));}}
