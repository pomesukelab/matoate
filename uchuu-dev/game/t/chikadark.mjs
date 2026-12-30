// 地下で、敵がまわりの暗さにまぎれて見えなくならないか。道の始めから終わりまで、いろいろな距離に敵を立たせ、敵の体と、そのまわりの明るさの差を測る
//   ML=12 LAZY=1 node soloph_run.mjs ./chikadark.mjs     ML は 12・13・14（1 つずつ）。LN=0,1 で道、EV=30 で何 m ごとに見るか、D=14,28,45 で距離、T=ant で敵、SH=1 で絵も残す（/tmp/sh/dk_*.jpg）、PAGE=前の版.html
// 差＝敵の体の点の明るさと、同じ点で敵がいないときの明るさの違い（0〜255。画面の明るさ）。体＝敵の体の明るさ、後ろ＝その後ろの明るさ。敵の点の何割が、はっきり（6 以上）違うか
// 目安：はっきり違う点が 45% より多ければ ○（前の洞くつの、いちばん見にくい所と同じくらい）
import {J,init,step} from './alib.mjs';const E=process.env,EV=+(E.EV||30),DS=(E.D||'14,28,45').split(',').map(Number),TY=E.T||'ant',{p}=X;let ng=0,all=[];
await init();await step(3);for(let i=0;i<80&&!(await J('EN.ok'));i++){await step(2);await X.S(200);}
await J(`(()=>{updateWaves=()=>{};for(const n of npcs){n.alive=false;n.m.root.visible=false;if(n.m.sh)n.m.sh.visible=false;}npcs.length=0;P.invuln=1e9;P.hp=P.maxhp=1e6;
 window.dkAt=(l,s)=>cwlAt(l,s,0,{});window.dkLs=CW.D.lan.map(q=>q[3]);
 const cv=document.createElement('canvas');cv.width=480;cv.height=Math.round(480*innerHeight/innerWidth);const g=cv.getContext('2d',{willReadFrequently:true});
 window.dkGrab=()=>{g.drawImage(renderer.domElement,0,0,cv.width,cv.height);const d=g.getImageData(0,0,cv.width,cv.height).data,L=new Float32Array(cv.width*cv.height);for(let i=0;i<L.length;i++)L[i]=.2126*d[i*4]+.7152*d[i*4+1]+.0722*d[i*4+2];return L;};
 // 敵だけを描いて、敵の点（M）を求める。まわり（R）は、敵の点から 2〜7 点はなれた輪
 const rt=new THREE.WebGLRenderTarget(cv.width,cv.height),px=new Uint8Array(cv.width*cv.height*4),W0=cv.width,H0=cv.height;
 window.dkMask=()=>{const ks=new Set(Object.values(EN.L).flat()),vis=[];for(const o of scene.children){vis.push(o.visible);if(!o.isLight&&!ks.has(o))o.visible=false;}
  const R=renderer,sh=R.shadowMap.autoUpdate,cc=R.getClearColor(new THREE.Color()).clone(),ca=R.getClearAlpha(),bg=scene.background,ac=R.autoClear;scene.background=null;R.autoClear=false;R.shadowMap.autoUpdate=false;R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(scene,camera);R.readRenderTargetPixels(rt,0,0,W0,H0,px);R.setRenderTarget(null);R.setClearColor(cc,ca);R.autoClear=ac;R.shadowMap.autoUpdate=sh;scene.background=bg;scene.children.forEach((o,i)=>o.visible=vis[i]);
  const M=new Uint8Array(W0*H0);for(let y=0;y<H0;y++)for(let x=0;x<W0;x++)if(px[((H0-1-y)*W0+x)*4+3]>127)M[y*W0+x]=1;return M;};
 window.dkSee=(l,s,D)=>{const dkL=dkLs[l];for(const e of enemies){if(e.body)PHYS.remove(e.body);e.dead=true;}enemies=[];const a=dkAt(l,s),b=dkAt(l,Math.min(dkL-2,s+D)),y=Math.atan2(b.x-a.x,b.z-a.z);P.pos.set(a.x,CAVE.y(a.x,a.z),a.z);P.vel.set(0,0,0);P.yaw=y;P.pitch=-.02;STEP(24);
  for(let k=-1;k<=1;k++){const c=dkAt(l,Math.min(dkL-2,s+D+k*3)),x=c.x+Math.cos(y)*k*4.5,z=c.z-Math.sin(y)*k*4.5;const e=spawnEnemy('${TY}',x,z);e.pos.set(x,floorAt(x,z),z);e.yaw=y+Math.PI+k*.5;e.aggro=true;e.emT=0;e.vel.set(0,0,0);}
  STEP(3);window.__draw=true;frame(lastT+1);const A=dkGrab(),M=dkMask();let n=0,m=0,h=0,q=0,r=0,w=0;const V=[];for(const v of A)w+=v;
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const i=y*W0+x;if(M[i]){n++;m+=A[i];V.push(A[i]);continue;}let near=9;for(let u=-5;u<=5&&near>5;u++)for(let v=-5;v<=5;v++){const X=x+u,Y=y+v;if(X>=0&&Y>=0&&X<W0&&Y<H0&&M[Y*W0+X]&&u*u+v*v<=26){near=1;break;}}if(near<9){r++;q+=A[i];}}
  if(!n||!r)return JSON.stringify([n,0,0,0,0,+(w/A.length).toFixed(1)]);m/=n;q/=r;for(const v of V)if(Math.abs(v-q)>=8)h++;V.sort((a,b)=>a-b);return JSON.stringify([n,Math.abs(m-q),h/n,m,q,w/A.length,V[n*.9|0]].map(v=>+v.toFixed(2)));};return 1;})()`);
const Ls=JSON.parse(await J('JSON.stringify(dkLs)'));console.log('作戦',await J('stageIdx+1'),'道',Ls.map(v=>Math.round(v)).join('・'),'m');
for(const l of (E.LN||Ls.map((_,i)=>i).join(',')).split(',').map(Number))for(let s=8;s<Ls[l]-40;s+=EV){const R=[];for(const D of DS){const q=JSON.parse(await J(`dkSee(${l},${s},${D})`));R.push(q);if(q[0]>12)all.push([l+'の'+s,D,q[2],q[1],q[5]]);
   if(E.SH==='1'||E.SHOT){await J('(()=>{window.__draw=true;frame(lastT+1);return 1;})()');await p.screenshot({path:`/tmp/sh/${E.O||'dk'}_${await J('stageIdx')}_${l}_${String(s).padStart(3,'0')}_${D}.jpg`,type:'jpeg',quality:84,timeout:120000});}}
  console.log('道',l,String(s).padStart(4),'m　画面の明るさ',R[0][5],'　'+R.map((q,i)=>`${DS[i]}m: 点${q[0]} 差${q[1]} はっきり${Math.round(q[2]*100)}% 体${q[3]} 後ろ${q[4]}`).join('　'));}
for(const D of DS){const L=all.filter(a=>a[1]===D).sort((a,b)=>a[2]-b[2]);if(!L.length)continue;const bad=L.filter(a=>a[2]<.45);ng+=bad.length;console.log(`${D}m：はっきり見える割合 まん中 ${Math.round(L[L.length>>1][2]*100)}%、いちばん低い所 ${L.slice(0,4).map(a=>a[0]+'m '+Math.round(a[2]*100)+'%').join('、')}　45% より低い所 ${bad.length} / ${L.length}`);}
console.log(ng?`NG ${ng}`:'全部 OK');
