// 弾が当たる広さが、画面に見えている敵の体と合っているか（part_en.js の動きの計算、敵の模型、part_hm.js を変えたとき）
//   LAZY=1 BW=760 BH=460 node soloph_run.mjs ./hitfit.mjs      T=ant,spider で種類、N=3 で 1 種類の姿の数、OV=1 で「当たる所」を赤く重ねた絵（/tmp/sh/fit_*.jpg）、BITE=0 で、車両に噛みつく姿を測らない
// 敵だけを小さな絵に描いて、見えている点と、弾が当たる点をくらべる。はみ出し＝見えていないのに当たる点の割合、当たらない＝見えているのに当たらない点の割合、前の玉＝体より大きい玉に当たっていたときの「はみ出し」
// 「はみ出し」が 13% 以下で、いちばん遠い所（3 番目に遠い点で見る。細い脚の先は、1〜2 点だけ絵に出ないことがある）が 3.5 点（絵の点。1 点は 8〜28cm。ロボットは、粗い形が脚のすき間を少しうめるので 5 点）以下、「当たらない」（ほとんどは細い毛と脚のふち）が 11% 以下なら ○
import {J,init,step,shot} from './alib.mjs';const E=process.env;let ng=0;
await init();await step(3);
await J(`(()=>{window.noFoe=()=>{for(const e of enemies){if(e.body)PHYS.remove(e.body);e.dead=true;e.deathT=0;}enemies=[];};for(const n of npcs){n.alive=false;n.m.root.visible=false;}npcs.length=0;P.invuln=1e9;player.visible=false;
 window.OX=RW/2;window.OZ=BS+14;window.f0=updateEnemies;window.c0=updateCamera;window.CA=0;window.EL=null;
 updateCamera=function(...a){c0.apply(this,a);const e=EL;if(!e)return;const k=e.s,D=11*k,y=e.yaw+CA;camera.position.set(e.pos.x+Math.sin(y)*D,e.pos.y+1.3*k+D*CH,e.pos.z+Math.cos(y)*D);camera.lookAt(e.pos.x,e.pos.y+1.5*k,e.pos.z);camera.fov=52;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);};window.CH=.12;
 const W=380,H=230,rt=new THREE.WebGLRenderTarget(W,H),px=new Uint8Array(W*H*4);
 window.FIT=()=>{const e=EL,k=e.A.hm?e.A.hm.k:e.def.mesh,keep=new Set(EN.L[k]),vis=[];for(const o of scene.children){vis.push(o.visible);if(!o.isLight&&!keep.has(o))o.visible=false;}
  const sh=renderer.shadowMap.autoUpdate,cc=renderer.getClearColor(new THREE.Color()).clone(),ca=renderer.getClearAlpha(),as=camera.aspect,bg=scene.background,ac=renderer.autoClear;scene.background=null;renderer.autoClear=false;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();camera.aspect=W/H;camera.updateProjectionMatrix();renderer.render(scene,camera);renderer.readRenderTargetPixels(rt,0,0,W,H,px);renderer.setRenderTarget(null);renderer.setClearColor(cc,ca);renderer.shadowMap.autoUpdate=sh;scene.background=bg;renderer.autoClear=ac;scene.children.forEach((o,i)=>o.visible=vis[i]);
  const V=new Uint8Array(W*H),N=new Uint8Array(W*H),O=new Uint8Array(W*H),o=camera.position.clone(),d=new V3(),sp=Array.from({length:48},()=>({c:new V3(),r:0})),n=enemySpheres(e,sp);let v=0,h=0,b=0,oh=0,ob=0,t0=performance.now(),tm=0,un=0;
  for(let i=0;i<W*H;i++)if(px[i*4+3]>127){V[i]=1;v++;}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;d.set((x+.5)/W*2-1,(y+.5)/H*2-1,.5).unproject(camera).sub(o).normalize();const t=hmRay(e,o,d,.2,200);if(t===undefined)un++;else if(t>=0){N[i]=1;h++;if(V[i])b++;}
   for(let j=0;j<n;j++){const q=raySphere(o,d,sp[j].c,sp[j].r);if(q>=0){O[i]=1;oh++;if(V[i])ob++;break;}}}
  tm=performance.now()-t0;const mpp=2*o.distanceTo(e.pos)*Math.tan(camera.fov*Math.PI/360)/H;
  const far=M=>{const D=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!M[i]||V[i])continue;let g=99;for(let r=1;r<34&&g>r;r++)for(let a=-r;a<=r;a++)for(const [X_,Y_] of [[x+a,y-r],[x+a,y+r],[x-r,y+a],[x+r,y+a]])if(X_>=0&&Y_>=0&&X_<W&&Y_<H&&V[Y_*W+X_]){const l=Math.hypot(X_-x,Y_-y);if(l<g)g=l;}D.push(g);}D.sort((a,b)=>b-a);return (D[Math.min(2,D.length-1)]||0)*mpp;};
  camera.aspect=as;camera.updateProjectionMatrix();window.FM={V,N,O,W,H};return {v,out:+((h-b)/v*100).toFixed(1),miss:+((v-b)/v*100).toFixed(1),far:Math.round(far(N)*100),old:+((oh-ob)/v*100).toFixed(1),oldMiss:+((v-ob)/v*100).toFixed(1),oldFar:Math.round(far(O)*100),un,cmpp:+(mpp*100).toFixed(1),act:e.A.c||0,mv:+(e.moving||0).toFixed(2)};};
 // 時間：姿を作り直す 1 回と、光線 1 本
 window.TIM=()=>{const e=EL,G=HM.g[e.A.hm.k],o=camera.position.clone(),d=new V3(),B=new Float32Array(G.X.length);let t=performance.now();for(let i=0;i<200;i++)hmPose(G,e.A.hm.e,B);const a=(performance.now()-t)/200;d.copy(e.pos).setY(e.pos.y+1.6*e.s).sub(o).normalize();t=performance.now();for(let i=0;i<2000;i++)hmRay(e,o,d,.2,200);return [a.toFixed(3),((performance.now()-t)/2000).toFixed(4),G.X.length/3,G.T.length/3,G.gs.length];};return 1;})()`);
for(let i=0;i<60&&!(await J('EN.ok'));i++)await X.S(400);
for(const t of (E.T||'ant,spider,wasp,beetle,drone,robot,queen').split(',')){
  for(let k=0;k<+(E.N||4);k++){
    // 0＝立っているだけ、1 から先＝自分（無敵）へ向かわせて、歩き、攻撃しているところ
    await J(`(()=>{noFoe();updateEnemies=f0;const e=window.EL=spawnEnemy('${t}',OX,OZ+26);e.hp=e.maxhp=1e9;e.pos.set(OX,floorAt(OX,OZ+26)+(e.def.fly?3:0),OZ+26);e.yaw=Math.PI;e.vel.set(0,0,0);e.aggro=${k>0};P.pos.set(OX,floorAt(OX,OZ),OZ);P.vel.set(0,0,0);P.hp=P.maxhp;window.CA=${[.6,.35,2.3,-1.2,0,3.1][k%6]};window.CH=${[.12,.3,.08,.02,.5,.2][k%6]};${k?'':'updateEnemies=()=>{};'}STEP(${k?70+k*47:8});updateEnemies=()=>{};enemies=enemies.filter(q=>q===EL);G.pending=[];STEP(3);return 1;})()`);
    const q=await J('FIT()'),ok=q.v>300&&q.out<=13&&q.far<=(t==='robot'?5:3.5)*q.cmpp&&q.miss<=11&&!q.un;if(!ok)ng++;
    console.log(ok?'○':'×',t,['立つ','近づく','攻撃1','攻撃2','攻撃3','攻撃4'][k%6].padEnd(5,'　'),`はみ出し ${q.out}%（いちばん遠い所 ${q.far}cm）　当たらない ${q.miss}%　｜　前の玉：はみ出し ${q.old}%（${q.oldFar}cm）　当たらない ${q.oldMiss}%　｜　見える点 ${q.v}、1点 ${q.cmpp}cm、動き ${q.act}/${q.mv}`);
    if(E.OV){await J(`(()=>{const c=document.getElementById('ov')||document.body.appendChild(Object.assign(document.createElement('canvas'),{id:'ov'}));const {V,N,O,W,H}=FM;c.width=W*2;c.height=H;c.style.cssText='position:fixed;left:0;top:0;z-index:999;width:'+innerWidth+'px;height:'+Math.round(innerWidth*H/W/2)+'px;background:#10151c';const x=c.getContext('2d'),im=x.createImageData(W*2,H);for(let s=0;s<2;s++)for(let y=0;y<H;y++)for(let X_=0;X_<W;X_++){const i=y*W+X_,h=(s?N:O)[i],v=V[i],j=((H-1-y)*W*2+X_+s*W)*4,c=v&&h?[150,160,165]:v?[60,120,255]:h?[255,40,60]:[16,21,28];im.data[j]=c[0];im.data[j+1]=c[1];im.data[j+2]=c[2];im.data[j+3]=255;}x.putImageData(im,0,0);return 1;})()`);
      await X.p.screenshot({path:`/tmp/sh/fit_${t}_${k}.png`,clip:{x:0,y:0,width:+(E.BW||844),height:Math.round(+(E.BW||844)*230/760)}});}
  }
  // 乗っている車両に噛みつく、牙を突き立てる、体当たりではね返る（技の番号 BT になった瞬間で止めて測る）
  const BT={ant:3,spider:6,beetle:3}[t];if(BT&&E.BITE!=='0'){for(let i=0;i<40&&await J("!VEH.list.some(q=>q.kind==='tank')||typeof VTanks!=='undefined'&&VTanks.size<1");i++){await step(1);await X.S(300);}
    for(const f of [4,11]){const r=await J(`(()=>{noFoe();updateEnemies=f0;const v=VEH.list.find(q=>q.kind==='tank');VEH.list.forEach((o,i)=>{if(o!==v&&Math.hypot(o.pos.x-OX,o.pos.z-OZ)<40)o.pos.z=OZ-90-i*12;});v.pos.set(OX,floorAt(OX,OZ),OZ);v.yaw=v.turYaw=0;v.spd=0;v.hp=1e7;if(!VEH.cur){P.pos.set(OX+vkD(v).hw+1.2,v.pos.y,OZ);P.vel.set(0,0,0);STEP(2);vehToggle();STEP(2);}
      const e=window.EL=spawnEnemy('${t}',OX,OZ+TYPES['${t}'].r*1.7+12);e.hp=e.maxhp=1e9;e.aggro=true;e.tgt=P;e.retgt=1e9;e.yaw=Math.PI;window.CA=.5;window.CH=.3;let n=0;P.invuln=0;while(n++<1500){v.hp=1e7;P.hp=P.maxhp;e.retgt=1e9;G.pending=[{type:'ant',n:1,t:99999}];STEP(1);if(e.A&&e.A.c===${BT}&&e.A.t>${f}/60)break;}updateEnemies=()=>{};enemies=enemies.filter(q=>q===EL);STEP(1);return [VEH.cur?1:0,n,e.A.c,e.A.t];})()`);
      const q=await J('FIT()'),ok=r[0]&&r[2]===BT&&q.v>300&&q.out<=13&&q.far<=(t==='robot'?5:3.5)*q.cmpp&&q.miss<=11&&!q.un;if(!ok)ng++;
      console.log(ok?'○':'×',t,'車両へ　',`はみ出し ${q.out}%（いちばん遠い所 ${q.far}cm）　当たらない ${q.miss}%　｜　前の玉：はみ出し ${q.old}%（${q.oldFar}cm）　当たらない ${q.oldMiss}%　｜　見える点 ${q.v}、1点 ${q.cmpp}cm、動き ${q.act}（${r[3].toFixed(2)} 秒）`,ok?'':JSON.stringify(r));}
    await J("(()=>{updateEnemies=f0;noFoe();if(VEH.cur)vehToggle();STEP(3);player.visible=false;return 1;})()");}
  console.log('   時間：姿 1 回',(await J('TIM()')).join(' ms、光線 1 本 ').replace(/ ms、光線 1 本 (\d+) ms、光線 1 本 (\d+) ms、光線 1 本 (\d+)$/,' ms　頂点 $1、三角形 $2、組 $3'));}
console.log(ng?`NG ${ng} 件`:'全部 ○');console.log('エラー',await J('frame.err?String(frame.err.stack).slice(0,300):""'));
