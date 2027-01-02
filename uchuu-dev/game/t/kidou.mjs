// ページが起動するか（「NOW LOADING」が終わって、題字の画面が動き始めるか）を、端末に残っている記録をいろいろに変えて確かめる。soloph.mjs は使わず、これだけで動く
//   node kidou.mjs            全部の系統の武器 × 全部の作戦（選ばれている作戦）、設定、部屋の番号、番号付きのリンク、起動に失敗したときの備え（約 1 分半）
//   UA=pc node kidou.mjs      PC（題字のうしろに街を作るので、始まり方がちがう）。数をしぼる：N=4
//   PAGE=前の版88.html ONLY=HM node kidou.mjs    名前でしぼる。88 は、誘導ミサイルを装備していると起動しなかった版（× が出れば、試験が効いている）
//   ONLY=備え node kidou.mjs    わざと止めて、「ゲームを始められませんでした」の板が出るか、ボタンが効くかだけ（patch_kidou.py。約 30 秒。SHOT=1 で絵 /tmp/sh/kd_*.png）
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
// 起動に失敗したときの備え：rep は、ページの中身をわざと変える。three は、始めの 1 回だけ three が読めない。act は、板が出たあとにすること
const LOOP='renderer.setAnimationLoop((t,xf)=>',HM=sv(20,['HM0','MX0']);
if(src.includes('kdCard'))Object.assign(C,{'備え：途中で止まる →「装備を初めに戻して開く」':{ls:{[K]:HM},rep:[LOOP,"if(!/v=/.test(location.search))throw new Error('ためしに止めた');"+LOOP],say:'ためしに止めた',act:'装備を初めに戻して開く',lo:'HR0,ST0'},
 '備え：途中で止まる →「もう一度開く」':{ls:{[K]:HM},hash:'#m13',rep:[LOOP,"if(!/v=/.test(location.search))throw new Error('ためしに止めた');"+LOOP],say:'ためしに止めた',act:'もう一度開く',lo:'HM0,MX0'},
 '備え：three が読めない →「もう一度開く」':{ls:{[K]:HM},three:1,say:'three-vr.min.js',act:'もう一度開く',lo:'HM0,MX0'},
 '備え：1 コマ目で止まり、あとで動き出す':{ls:{[K]:HM},rep:['function frame(now,xf){',"function frame(now,xf){if(!window.__go)throw new Error('ためしのコマ');"],say:'ためしのコマ',act:'go',lo:'HM0,MX0'},
 '備え：理由が分からないまま動かない':{ls:{[K]:HM},rep:["document.body.classList.add('ready')","window.__go&&document.body.classList.add('ready');TREADY=!!window.__go"],say:'',act:'go',lo:'HM0,MX0'}});
const L=Object.entries(C).filter(([n])=>!E.ONLY||E.ONLY.split(',').some(k=>n.includes(k))).filter((q,i,a)=>!E.N||i%Math.ceil(a.length/+E.N)===0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']}),PC=E.UA==='pc';let ng=0;
const one=async([n,q])=>{let T3=q.three||0,HT=html;if(q.rep){if(src.split(q.rep[0]).length!==2)throw new Error('置き換えの元が見つからない：'+q.rep[0]);HT=src.replace(q.rep[0],()=>q.rep[1]);}const c=await b.newContext(PC?{userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',viewport:{width:1000,height:560}}:{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 await c.addInitScript(`for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','generateMipmap','texImage2D','texSubImage2D','texStorage2D','texStorage3D','texSubImage3D','bufferData','bufferSubData'])WebGL2RenderingContext.prototype[k]=function(){};`);
 await c.addInitScript(q=>{if(sessionStorage.getItem('kdT'))return;sessionStorage.setItem('kdT','1');for(const [s,o] of [[localStorage,q.ls],[sessionStorage,q.ss]])for(const k in o||{})s.setItem(k,typeof o[k]==='string'?o[k]:JSON.stringify(o[k]));},q);
 await c.route('**/*',r=>{const u=r.request().url(),H={'access-control-allow-origin':'*'};if(u.startsWith('https://game.test/')&&!u.includes('/fp/')&&!/\.\w+$/.test(u.split('?')[0]))return r.fulfill({contentType:'text/html; charset=utf-8',body:HT});if(u.includes('three')&&T3-->0)return r.abort();
  if(u.includes('/fp/')){try{return r.fulfill({contentType:u.endsWith('.jpg')?'image/jpeg':u.endsWith('.webp')?'image/webp':'application/octet-stream',body:fs.readFileSync(fpf(R,PG,u.split('/fp/')[1].split('?')[0]))});}catch(e){return r.fulfill({status:404,body:''});}}
  if(u.includes('meshopt'))return r.fulfill({contentType:'text/javascript',body:rd('meshopt.js')});if(u.includes('three'))return r.fulfill({contentType:'text/javascript',body:three,headers:H});if(u.includes('cannon'))return r.fulfill({contentType:'text/javascript',body:cannon,headers:H});if(u.includes('soldier_glb'))return r.fulfill({contentType:'application/wasm',body:rd('soldier_glb.wasm')});return r.abort();});
 const p=await c.newPage(),er=[];p.on('pageerror',e=>er.push('PE '+e.stack?.slice(0,300)));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('ERR_FAILED'))er.push(m.text().slice(0,300));});
 if(q.act){await one2(p,n,q);await c.close();return;}
 const t0=Date.now();await p.goto('https://game.test/'+(q.hash||''),{timeout:120000,waitUntil:'commit'});let ok=false;for(let i=0;i<480&&!ok;i++){await S(250);ok=await p.evaluate(()=>!!document.body&&document.body.classList.contains('ready')).catch(()=>false);if(!ok&&er.some(e=>e.startsWith('PE'))&&i>40)break;}
 if(ok)await S(1200);if(ok&&await p.evaluate(()=>!!document.getElementById('kdCard')))er.push('始まったのに、失敗の板が出ている');const e=[...new Set(er)];if(!ok||e.length)ng++;if(!ok||e.length||E.V)console.log(ok?(e.length?'× 起動したが、誤りが出た':'○'):'× 起動しない',n,((Date.now()-t0)/1000).toFixed(1)+'秒',e.slice(0,2).join(' | '));await c.close();};
// 備えの板：出るまでの秒、文、ボタン、そのあと始まるか、記録が残っているか
async function one2(p,n,q){const er=[];let t0=Date.now();await p.goto('https://game.test/'+(q.hash||''),{timeout:120000});let d=0;for(let i=0;i<200&&!d;i++){await S(250);d=await p.evaluate(()=>!!document.getElementById('kdCard')).catch(()=>false);}const s1=((Date.now()-t0)/1000).toFixed(1);
 if(!d)er.push('板が出ない');else{const tx=await p.evaluate(()=>document.getElementById('kdCard').innerText),bx=await p.evaluate(()=>{const r=document.getElementById('kdCard').getBoundingClientRect();return r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth;});if(!tx.includes(q.say)||!/もう一度開く/.test(tx))er.push('文がちがう：'+tx.slice(0,200));if(!bx)er.push('板が画面からはみ出す');
  if(E.SHOT){fs.mkdirSync('/tmp/sh',{recursive:true});await p.screenshot({path:`/tmp/sh/kd_${Object.keys(C).indexOf(n)}.png`});}
  if(q.act==='go')await p.evaluate(()=>{window.__go=1;});else if(PC)await p.getByText(q.act,{exact:true}).click();else await p.getByText(q.act,{exact:true}).tap();
  let ok=false;for(let i=0;i<480&&!ok;i++){await S(250);ok=await p.evaluate(()=>document.body.classList.contains('ready')&&!document.getElementById('kdCard')).catch(()=>false);}if(!ok)er.push('そのあと、始まらないか、板が消えない');
  const o=await p.evaluate(k=>{const o=JSON.parse(localStorage.getItem(k));return {lo:o.loadout.join(),n:Object.keys(o.cleared).length,ar:o.armor,ow:o.owned.length,h:location.hash,q:location.search};},K).catch(()=>null);if(!o||o.lo!==q.lo||o.n!==20||o.ar!==1279||o.ow<4||q.act==='もう一度開く'&&o.h!==(q.hash||''))er.push('記録か番号が変わった：'+JSON.stringify(o));}
 if(er.length)ng++;if(er.length||E.V||E.ONLY)console.log(er.length?'×':'○',n,'板まで '+s1+'秒',er.join(' | '));}
let i=0;await Promise.all(Array.from({length:+(E.J||(PC?2:4))},async()=>{while(i<L.length){const q=L[i++];try{await one(q);}catch(e){ng++;console.log('× 試験の失敗',q[0],e.message.slice(0,200));}}}));await b.close();
console.log('武器',W.length,'系統、作戦',NM,'個、開いた回数',L.length);console.log(ng?`× ${ng} 件`:'全部 OK');
