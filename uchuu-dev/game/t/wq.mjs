// スマホの場面で、どの物が三角形と描画回数を使っているか
import {createRequire} from 'module';import fs from 'fs';
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright');const R='/home/claude/uvr2/t/',rd=f=>fs.readFileSync(R+f);
const three=fs.readFileSync('/home/claude/uvr2/tv/three-vr.min.js'),cannon=rd('node_modules/cannon/build/cannon.min.js');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const pg=process.argv[2],ml=+(process.argv[3]||1);
const c=await b.newContext({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',viewport:{width:844,height:390},deviceScaleFactor:3,isMobile:true,hasTouch:true});
await c.route('**/*',r=>{const u=r.request().url();const F=(o,t)=>r.fulfill({contentType:t,body:o,headers:{'access-control-allow-origin':'*'}});
 if(u==='https://game.test/')return F(rd(pg).toString().replace('window.__vr={','window.__vr={startGame,VEH,camera,scene_:scene,renderer_:renderer,THREE_:THREE,VW_:VW,TK_:TK,VTanks_:VTanks,worldGroup_:worldGroup,'),'text/html; charset=utf-8');
 if(u.includes('/fp/')){try{return F(fs.readFileSync(R+'fp/'+u.split('/fp/')[1].split('?')[0]),u.endsWith('.jpg')?'image/jpeg':u.endsWith('.webp')?'image/webp':'application/octet-stream');}catch(e){return r.fulfill({status:404,body:''});}}
 if(u.includes('meshopt'))return F(rd('meshopt.js'),'text/javascript');if(u.includes('three'))return F(three,'text/javascript');if(u.includes('cannon'))return F(cannon,'text/javascript');
 if(u.includes('soldier_glb'))return F(rd('soldier_glb.wasm'),'application/wasm');return r.abort();});
const p=await c.newPage();await p.goto('https://game.test/');const S=ms=>p.waitForTimeout(ms),ev=(f,a)=>p.evaluate(f,a);
for(let i=0;i<60;i++){await S(1000);if(await ev(()=>!!window.__vr&&document.body.classList.contains('ready')))break;}await S(1500);
await ev(ml=>{document.querySelector('#title').hidden=true;__vr.startGame(ml);},ml);await S(+(process.env.WT||16000));
console.log(await ev(()=>{const v=__vr,T=v.THREE_,fr=new T.Frustum(),pm=new T.Matrix4(),cam=v.camera;cam.updateMatrixWorld(true);pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);
 const by={},sh={};let nd=0;const path=o=>{const L=[];let q=o;while(q&&q!==v.scene_){L.push((q.name||q.type)+(q===v.worldGroup_?'(街)':''));q=q.parent;}return L.slice(0,5).join('<');};
 v.scene_.traverseVisible(o=>{if(!(o.isMesh||o.isPoints||o.isSkinnedMesh)||!o.geometry||!o.layers.test(cam.layers))return;const g=o.geometry,n=g.index?g.index.count:g.attributes.position.count,t=n/3*(o.isInstancedMesh?o.count:1);if(!t)return;const inF=!o.frustumCulled||fr.intersectsObject(o);
  const k=path(o)+' | '+(o.isInstancedMesh?'まとめ ':'')+(Array.isArray(o.material)?'複数材':o.material.type.replace('Material',''))+(o.isInstancedMesh?' '+Math.round(n/3)+'×':'');
  if(inF){const e=by[k]=by[k]||[0,0];e[0]+=t;e[1]+=Array.isArray(o.material)?g.groups.length:1;nd++;}if(o.castShadow){const e=sh[k]=sh[k]||[0,0];e[0]+=t;e[1]++;}});
 const f=b=>Object.entries(b).sort((a,b)=>b[1][0]-a[1][0]).slice(0,26).map(([k,e])=>Math.round(e[0]/1000)+'k '+e[1]+'個 '+k).join('\n   ');const tot=b=>Object.values(b).reduce((a,e)=>[a[0]+e[0],a[1]+e[1]],[0,0]);
 return 'mok '+v.VW_.mok+' 戦車 '+v.TK_.ld+' lod '+[...v.VTanks_.values()].map(t=>t.lod)+' 品質 '+localStorage.getItem('hf.q')+'\n見えている計 '+tot(by).map(Math.round)+'\n   '+f(by)+'\n影の計（視野で切る前） '+tot(sh).map(Math.round)+'\n   '+f(sh);}));
await b.close();
