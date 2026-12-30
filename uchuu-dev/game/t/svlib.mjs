// セーブの試験の土台。1 つのブラウザの中で、閉じて開き直しても保存が残ることまで試せる
import {createRequire} from 'module';import fs from 'fs';import {fpf} from './cvf.mjs';import {execFileSync} from 'child_process';import {createHash} from 'crypto';
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright');
const R=process.env.TD||'/home/claude/uvr2/t/',rd=f=>fs.readFileSync(R+f);
const UAS={ph:{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true},
 pc:{userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',viewport:{width:1280,height:720}},
 q:{userAgent:'Mozilla/5.0 (X11; Linux x86_64; Quest 3) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/38.2.0.0.0 SamsungBrowser/4.0 Chrome/136.0.0.0 VR Safari/537.36',viewport:{width:900,height:600}}};
const EXP='window.__vr={X_:(s)=>eval(s),startGame,NET,MISSIONS,WAVES_:()=>WAVES,VEH,camera_:()=>camera,npcs_:()=>npcs,props_:()=>props,bridges_:()=>bridges,pickups_:()=>pickups,BK_:BK,spawnEnemy,hurtEnemy,killEnemy,damageBuilding,explodeAt:(x,y,z,R,d)=>explode(new V3(x,y,z),R||9,d==null?400:d,"me"),endGame,H,SKIN_:SKIN,save_:()=>save,joy_:joy,';
export const PORT=+(process.env.PORT||9000); // 手元の PeerServer。2 本を同時に動かすときは、別の番号にする
export async function open(kind='ph',o={}){
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required',...(o.net?['--disable-features=WebRtcHideLocalIpsWithMdns,LocalNetworkAccessChecks,LocalNetworkAccessChecksWebSockets,LocalNetworkAccessChecksWebRTC,LocalNetworkAccessChecksWebTransport,BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessRespectPreflightResults']:[])]});
  const T={};const opt=Object.assign({timezoneId:'Asia/Tokyo'},UAS[kind],o.ctx||{});const c=await b.newContext(opt),errs=[];
  const three=fs.readFileSync(R+'../tv/three-vr.min.js'),cannon=rd('node_modules/cannon/build/cannon.min.js');
  let page=o.page||process.env.PAGE||'index.html';
  await c.route('**/*',r=>{const u=r.request().url();
    if(u.startsWith('https://game.test/')&&!u.slice(18).replace(/[?#].*/,''))return r.fulfill({contentType:'text/html; charset=utf-8',body:rd(page).toString().replace('window.__vr={',EXP)});
    if(o.net&&u.includes('peerjs.min'))return T.noLib?r.abort():r.fulfill({contentType:'text/javascript',body:rd('peerjs.min.js')});if(o.net&&u.startsWith('http://127.0.0.1:'+PORT))return r.continue();
    if(u.includes('/fp/')){try{return r.fulfill({contentType:u.endsWith('.jpg')?'image/jpeg':u.endsWith('.webp')?'image/webp':'application/octet-stream',body:fs.readFileSync(fpf(R,page,u.split('/fp/')[1].split('?')[0]))});}catch(e){return r.fulfill({status:404,body:''});}}
    if(u.includes('/art/')&&o.art){try{return r.fulfill({contentType:'image/jpeg',body:fs.readFileSync(R+'../art/'+u.split('/art/')[1].split('?')[0])});}catch(e){return r.fulfill({status:404,body:''});}}
    if(o.fonts&&/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u)){const f='/tmp/svfont/'+createHash('md5').update(u).digest('hex');try{if(!fs.existsSync(f)){fs.mkdirSync('/tmp/svfont',{recursive:true});execFileSync('curl',['-sSf','-m','20','-A','Mozilla/5.0 Chrome/140.0.0.0','-o',f,u]);}return r.fulfill({contentType:u.includes('googleapis')?'text/css':'font/woff2',body:fs.readFileSync(f),headers:{'access-control-allow-origin':'*'}});}catch(e){return r.abort();}}
    if(u.includes('meshopt'))return r.fulfill({contentType:'text/javascript',body:rd('meshopt.js')});if(u.includes('/art/'))return r.abort();
    if(u.includes('three'))return r.fulfill({contentType:'text/javascript',body:three,headers:{'access-control-allow-origin':'*'}});if(u.includes('cannon'))return r.fulfill({contentType:'text/javascript',body:cannon,headers:{'access-control-allow-origin':'*'}});
    if(u.includes('soldier_glb'))return r.fulfill({contentType:'application/wasm',body:rd('soldier_glb.wasm')});return r.abort();});
  // net：手元の PeerServer（試験が始める）で、別のブラウザとつなぐ
  if(o.net)await c.addInitScript("window.P2POPT={host:'127.0.0.1',port:"+PORT+",path:'/',secure:false,config:{iceServers:[]}};");
  if(!o.lite&&o.nodraw!==false&&process.env.DRAW!=='1')await c.addInitScript(`window.NODRAW=true;for(const P of [window.WebGL2RenderingContext])if(P){for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','generateMipmap','texImage2D','texSubImage2D','texStorage2D','texStorage3D','texSubImage3D','bufferData','bufferSubData']){const o=P.prototype[k];P.prototype[k]=function(...a){if(!window.NODRAW)return o.apply(this,a);};}}`);
  // lite：絵の材料は送るが、描く命令だけを止める。T.pic(名前) のときだけ描く（動かすのが速く、絵も撮れる）
  if(o.lite)await c.addInitScript(`window.NODRAW=true;for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const P=WebGL2RenderingContext.prototype,o=P[k];P[k]=function(...a){if(!window.NODRAW)return o.apply(this,a);};}`);
  if(kind==='q'){const iwer=rd('node_modules/iwer/build/iwer.min.js').toString();await c.addInitScript(iwer+";window.dev=new IWER.XRDevice(IWER.metaQuest3,{stereoEnabled:true});dev.installRuntime({forceInstall:true});dev.position.set(0,1.2,0);dev.primaryInputMode='controller';dev.controllers.right.position.set(.2,1.0,-.35);dev.controllers.left.position.set(-.2,1.0,-.35);");}
  Object.assign(T,{b,c,errs,kind});
  T.boot=async(set)=>{if(set)page=set;if(T.p)await T.p.close();const p=T.p=await c.newPage();p.on('pageerror',e=>errs.push('PE '+e.stack?.slice(0,700)));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('ERR_FAILED')&&!m.text().includes('404')||m.type()==='warning'&&/^(セーブ|引き継ぎ)/.test(m.text())&&!T.okWarn)errs.push(m.text().slice(0,500));if(o.log)console.log('  [page]',m.text().slice(0,300));});
    await p.goto('https://game.test/',{timeout:120000});for(let i=0;i<240;i++){await T.S(250);if(await T.ev(()=>!!window.__vr&&document.body.classList.contains('ready')))break;}if(!o.net&&!o.real)await T.ev(()=>window.__vr&&__vr.cwAll?__vr.cwAll():0);return p;}; // 地下の形を先に読む（出撃がすぐ始まるように。real：しない）
  T.S=ms=>new Promise(r=>setTimeout(r,ms));T.ev=(f,a)=>T.p.evaluate(f,a);
  T.X=s=>T.p.evaluate(s=>{const r=__vr.X_(s);return typeof r==='object'&&r!==null?JSON.parse(JSON.stringify(r)):r;},s); // ゲームの中の式をそのまま動かす
  T.shot=(n)=>T.p.screenshot({path:R+n+'.png',timeout:120000}).catch(e=>console.log('shot',e.message.slice(0,80)));
  T.pic=async(n,ms=2500)=>{await T.ev(()=>{window.NODRAW=false;window.PF=0;const f=()=>{window.PF++;requestAnimationFrame(f);};requestAnimationFrame(f);});for(let i=0;i<200;i++){await T.S(200);if(await T.ev(()=>window.PF>4).catch(()=>false))break;}await T.shot(n);await T.ev(()=>{window.NODRAW=true;});};
  T.until=async(s,ms=60000,q=250)=>{const t0=Date.now();while(Date.now()-t0<ms){if(await T.X(s).catch(()=>false))return true;await T.S(q);}return false;};
  T.close=()=>b.close();
  return T;}
// 街の形の指紋
export const HASH=`(()=>{const H=L=>{let h=0;for(const s of L)for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return L.length+':'+h;},f=x=>Math.round(x*20);const o={};
 o.建物=H(buildings.map(b=>[f(b.minX),f(b.maxX),f(b.minZ),f(b.maxZ),f(b.top||0)].join()));for(const k in BK)if(BK[k].items.length)o[k]=H(BK[k].items.map(i=>[f(i.x),f(i.z),f(i.yaw)].join()));
 o.橋=H(bridges.map(b=>[f(b.c.x),f(b.c.z)].join()));o.階段=H(VST.list.map(s=>[f(s.gate.x),f(s.gate.z)].join()));let g=[];for(let i=-6;i<7;i++)for(let j=-6;j<7;j++)g.push(f(groundY(i*14,j*14)));o.地面=H(g.map(String));
 o.車=H(SV.p0.map(q=>[q.p.kind,f(q.x),f(q.z)].join()));o.隊員=H(npcs.filter(n=>n.wait).map(n=>[n.name,f(n.home.x),f(n.home.z)].join()));o.車両=H(VEH.list.map(v=>[v.kind,f(v.pos.x),f(v.pos.z)].join()));o.待ち伏せ=H((G.sites||[]).concat(G.amb||[]).map(s=>[f(s.x),f(s.z)].join()));return o;})()`;
export const diff=(a,b)=>{const ks=[...new Set([...Object.keys(a),...Object.keys(b)])],D=ks.filter(k=>a[k]!==b[k]);return `同じ ${ks.length-D.length}　違う ${D.length}${D.length?'：'+D.map(k=>k+' '+a[k]+' / '+b[k]).join(' | '):''}`;};
