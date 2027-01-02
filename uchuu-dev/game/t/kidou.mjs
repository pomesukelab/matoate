// ページが起動するか（「読み込み中」が終わって、題字に「敵を迎え撃つ」が出るか）を、端末に残っている記録をいろいろに変えて確かめる。soloph.mjs は使わず、これだけで動く
//   node kidou.mjs            全部の系統の武器 × 全部の作戦（選ばれている作戦）、設定、部屋の番号、番号付きのリンク（約 1 分半）
//   UA=pc node kidou.mjs      PC（題字のうしろに街を作るので、始まり方がちがう）。数をしぼる：N=4
//   PAGE=前の版88.html ONLY=HM node kidou.mjs    名前でしぼる。88 は、誘導ミサイルを装備していると起動しなかった版（× が出れば、試験が効いている）
// まっさらな記録で開く試験（pubtest.mjs）では、装備や作戦によって止まる傷は見つからない（pub57〜88 がそうだった）
import {createRequire} from 'module';import fs from 'fs';import {fpf} from './cvf.mjs';
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright');const R='/home/claude/uvr2/t/',rd=f=>fs.readFileSync(R+f),E=process.env,PG=E.PAGE||'index.html',S=ms=>new Promise(r=>setTimeout(r,ms));
const three=fs.readFileSync(R+'../tv/three-vr.min.js'),cannon=rd('node_modules/cannon/build/cannon.min.js'),html=rd(PG),src=html.toString();
// 武器の系統と、いちばん上の段（WSERIES）、作戦の数
const W=(()=>{const a=src.indexOf('const WSERIES=['),e=src.indexOf('];',a);return [...src.slice(a,e).matchAll(/\n\s*\['(\w+)','(\w+)','([^']+)',(\d+),\[(\d+),(\d+)\]/g)].map(m=>({c:m[2],n:+m[4]}));})();
const NM=+(E.NM||[...new Set([...src.matchAll(/stageIdx===(\d+)\?'/g)].map(m=>+m[1]))].reduce((a,b)=>Math.max(a,b),0)+1);
const K='hivefall.progress.v3',sv=(n,lo,o)=>({mv:2,av:2,cleared:Object.fromEntries(Array.from({length:n},(_,i)=>['1:'+i,true])),best:Object.fromEntries(Array.from({length:n},(_,i)=>['1:'+i,300+i])),hito:Object.fromEntries(Array.from({length:n},(_,i)=>[i,100+i])),armor:1279,diff:n%5,voice:true,bgm:true,vvol:2,owned:['HR0','ST0',...lo],loadout:lo,armorLog:[],stats:{},ach:{},tot:{},...o});
const C={'まっさら':{}};
for(let i=0;i<Math.max(W.length,NM);i++){const a=W[i%W.length],b=W[(i+7)%W.length],lo=[a.c+'0',b.c+(b.n-1)],n=i%(NM+1);C[`${lo.join('＋')}、作戦 ${Math.min(n+1,NM)}`]={ls:{[K]:sv(n,lo)}};}
const g=sv(20,['HR3','ST2']),t=Date.now();
for(const [n,q] of Object.entries({'画質 低':{ls:{'hf.q':'low'}},'画質 中':{ls:{'hf.q':'mid'}},'画質 高':{ls:{'hf.q':'high'}},'一人称':{ls:{'hf.fpv':'1'}},'さっきの部屋、名前、VPN':{ls:{'hf.room':{h:['1234',t-6e4],g:['4321',t-3e4]},'hf.nick':'ためし','hf.vpn':'1'}},
 '画面の中身が消えて開き直した（部屋を作る側）':{ss:{'hf.gl':{t:t-4e3,sv:1,co:'host'}}},'画面の中身が消えて開き直した（参加する側）':{ss:{'hf.gl':{t:t-4e3,sv:0,co:'guest'}}},'こわれた記録':{ls:{[K]:'{"mv":2,"clea'}},'知らない武器の記録':{ls:{[K]:sv(5,['ZZ9','HR99'])}},'こわれた設定':{ls:{'hf.room':'x','hf.q':'zzz','hf.sv1x':'['}},
 'リンク #m13':{hash:'#m13'},'リンク #m38':{hash:'#m38'},'リンク #r1234v':{hash:'#r1234v'}}))C[n]={...q,ls:{[K]:g,...(q.ls||{})}};
const L=Object.entries(C).filter(([n])=>!E.ONLY||E.ONLY.split(',').some(k=>n.includes(k))).filter((q,i,a)=>!E.N||i%Math.ceil(a.length/+E.N)===0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']}),PC=E.UA==='pc';let ng=0;
const one=async([n,q])=>{const c=await b.newContext(PC?{userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',viewport:{width:1000,height:560}}:{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 await c.addInitScript(`for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','generateMipmap','texImage2D','texSubImage2D','texStorage2D','texStorage3D','texSubImage3D','bufferData','bufferSubData'])WebGL2RenderingContext.prototype[k]=function(){};`);
 await c.addInitScript(q=>{for(const [s,o] of [[localStorage,q.ls],[sessionStorage,q.ss]])for(const k in o||{})s.setItem(k,typeof o[k]==='string'?o[k]:JSON.stringify(o[k]));},q);
 await c.route('**/*',r=>{const u=r.request().url(),H={'access-control-allow-origin':'*'};if(u.startsWith('https://game.test/')&&!u.includes('/fp/')&&!/\.\w+$/.test(u.split('?')[0]))return r.fulfill({contentType:'text/html; charset=utf-8',body:html});
  if(u.includes('/fp/')){try{return r.fulfill({contentType:u.endsWith('.jpg')?'image/jpeg':u.endsWith('.webp')?'image/webp':'application/octet-stream',body:fs.readFileSync(fpf(R,PG,u.split('/fp/')[1].split('?')[0]))});}catch(e){return r.fulfill({status:404,body:''});}}
  if(u.includes('meshopt'))return r.fulfill({contentType:'text/javascript',body:rd('meshopt.js')});if(u.includes('three'))return r.fulfill({contentType:'text/javascript',body:three,headers:H});if(u.includes('cannon'))return r.fulfill({contentType:'text/javascript',body:cannon,headers:H});if(u.includes('soldier_glb'))return r.fulfill({contentType:'application/wasm',body:rd('soldier_glb.wasm')});return r.abort();});
 const p=await c.newPage(),er=[];p.on('pageerror',e=>er.push('PE '+e.stack?.slice(0,300)));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('ERR_FAILED'))er.push(m.text().slice(0,300));});
 const t0=Date.now();await p.goto('https://game.test/'+(q.hash||''),{timeout:120000,waitUntil:'commit'});let ok=false;for(let i=0;i<(PC?480:160)&&!ok;i++){await S(250);ok=await p.evaluate(()=>!!document.body&&document.body.classList.contains('ready')).catch(()=>false);if(!ok&&er.some(e=>e.startsWith('PE'))&&i>40)break;}
 if(ok)await S(1200);const e=[...new Set(er)];if(!ok||e.length)ng++;if(!ok||e.length||E.V)console.log(ok?(e.length?'× 起動したが、誤りが出た':'○'):'× 起動しない',n,((Date.now()-t0)/1000).toFixed(1)+'秒',e.slice(0,2).join(' | '));await c.close();};
let i=0;await Promise.all(Array.from({length:+(E.J||(PC?2:4))},async()=>{while(i<L.length){const q=L[i++];try{await one(q);}catch(e){ng++;console.log('× 試験の失敗',q[0],e.message.slice(0,200));}}}));await b.close();
console.log('武器',W.length,'系統、作戦',NM,'個、開いた回数',L.length);console.log(ng?`× ${ng} 件`:'全部 OK');
