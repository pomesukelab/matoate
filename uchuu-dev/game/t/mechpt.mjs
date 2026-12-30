// 歩行兵器の「弾を当てる面」が、画面に描かれている模型と同じ所にあるか（part_mech.js の mchMat・mchRay。part_en.js の enPose を変えたとき）
// 画面の、機体のまわりの点から弾の線を飛ばし、計算の当たり外れと、画面の絵（機体だけを白く描いた物）を比べる。V=1 で絵も残す
// 使い方：LAZY=1 node soloph_run.mjs ./mechpt.mjs
import {J,init,step} from './alib.mjs';import fs from 'fs';
const {p}=X,E=process.env,SH=E.SH||'/tmp/sh/';fs.mkdirSync(SH,{recursive:true});await init();
await p.addStyleTag({content:'.hud,#hud,#touchUI,#vignette,#armor,#weapon{display:none!important}'});
const at=JSON.parse(await J(`(()=>{let o=null,w=-1;for(let x=-120;x<=120;x+=8)for(let z=-120;z<=120;z+=8){let d=60;for(const b of buildings)d=Math.min(d,Math.hypot(Math.max(0,b.minX-x,x-b.maxX),Math.max(0,b.minZ-z,z-b.maxZ)));if(d>w&&!seaAt(x)&&Math.abs(floorAt(x,z))<.4){w=d;o=[x,z];}}return JSON.stringify(o);})()`));
await J(`(()=>{for(const n of npcs){n.fireCd=1e9;n.alive=false;n.pos.set(0,-60,0);n.m&&n.m.root&&(n.m.root.visible=false);}updateWaves=()=>{};G.spawnT=1e9;G.pending=[];enemies.length=0;const e=spawnEnemy('robot',${at[0]},${at[1]});e.pos.set(${at[0]},groundY(${at[0]},${at[1]}),${at[1]});e.tgt=P;e.retgt=1e9;e.cd=e.cd2=1e9;e.aggro=true;e.beh='pause';e.bT=1e9;e.hp=e.maxhp;P.pos.set(e.pos.x-26,e.pos.y,e.pos.z);P.yaw=Math.PI/2;return 1;})()`);
await step(30);
// 見る所と、機体だけを白く描く準備
await J(`(()=>{const u=updateCamera;window.__cam=[0,.2,20,8];updateCamera=function(...a){u(...a);const e=enemies[0],C=window.__cam;if(!e)return;const q=e.cq?e.cp:e.pos,y=e.yaw+C[0];camera.position.set(q.x+Math.sin(y)*Math.cos(C[1])*C[2],q.y+C[3]+Math.sin(C[1])*C[2],q.z+Math.cos(y)*Math.cos(C[1])*C[2]);camera.lookAt(q.x,q.y+C[3],q.z);camera.fov=60;camera.updateProjectionMatrix();camera.updateMatrixWorld();};return 1;})()`);
const pose=async(n,js,cam,k)=>{await J(`(()=>{const e=enemies[0],A=e.A;window.__cam=${JSON.stringify(cam)};${js}return 1;})()`);await step(k||20);
 const r=JSON.parse(await J(`(()=>{window.__draw=true;frame(lastT+16.667);window.__draw=false;const e=enemies[0],A=e.A;camera.updateMatrixWorld();
  const W=280,H=180,rt=new THREE.WebGLRenderTarget(W,H),vis=[];scene.traverse(o=>{if((o.isMesh||o.isSprite||o.isPoints||o.isLine)&&o.visible){vis.push(o);o.visible=false;}});const M=EN.L[5].filter(m=>vis.includes(m)&&m.count>0);for(const m of M){m.visible=true;m.parent&&(m.parent.visible=true);}
  const bg=scene.background,ov=scene.overrideMaterial,fg=scene.fog;scene.background=null;const mt=M[0].material,on=renderer.getRenderTarget(),cc=renderer.getClearColor(new THREE.Color()).clone(),ca=renderer.getClearAlpha();renderer.setClearColor(0x000000,0);renderer.setRenderTarget(rt);renderer.clear();const asp=camera.aspect;camera.aspect=W/H;camera.updateProjectionMatrix();renderer.render(scene,camera);const b=new Uint8Array(W*H*4);renderer.readRenderTargetPixels(rt,0,0,W,H,b);
  renderer.setRenderTarget(on);renderer.setClearColor(cc,ca);scene.background=bg;for(const o of vis)o.visible=true;
  let both=0,only=0,calc=0,none=0;const o=camera.position.clone(),d=new V3(),bad=[];for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){d.set((x+.5)/W*2-1,(y+.5)/H*2-1,.5).unproject(camera).sub(o).normalize();const px=b[(y*W+x)*4+3]>0;MCR.t=1e9;mchRay(e,o,d,200);const c=MCR.t<199;if(px&&c)both++;else if(px){only++;bad.push([x,y,0]);}else if(c){calc++;bad.push([x,y,1]);}else none++;}
  camera.aspect=asp;camera.updateProjectionMatrix();rt.dispose();window.__bad=bad;return JSON.stringify([both,only,calc,none,A.pu===EN.f?1:0]);})()`));
 const [b,o,c]=r,q=b/(b+o+c);console.log(n.padEnd(8),'両方',b,' 絵だけ',o,' 計算だけ',c,' 合う割合',(q*100).toFixed(1)+'%',q>.9?'OK':'NG');if(E.V){const u=await J(`(()=>{window.__draw=true;frame(lastT+1);return 1;})()`);await p.screenshot({path:`${SH}mechpt_${n}.jpg`,type:'jpeg',quality:90});}return q>.9;};
let ok=true;const P_=async(...a)=>{ok=await pose(...a)&&ok;};
await P_('立つ','',[0.5,.2,20,8]);
await P_('歩く','e.beh="walk";e.moving=1;e.gait=.7;e.ea=1;const g=e.gait;Object.defineProperty(e,"gait",{get:()=>.7+.02*Math.sin(time),set(){},configurable:true});Object.defineProperty(e,"moving",{get:()=>1,set(){},configurable:true});',[1.2,.1,20,8]);
await P_('歩く2','delete e.gait;Object.defineProperty(e,"gait",{get:()=>2.6,set(){},configurable:true});',[2.6,.35,20,8]);
await P_('ねじる','A.W[7]=5;A.W[6]=-4;A.W[1]=3;A.ht=1.6;',[-.8,.2,20,8],4);
await P_('構える','delete e.gait;e.gait=0;e.rwind=1.2;',[-.4,.1,20,8],40);
await P_('倒れる','delete e.gait;delete e.moving;e.gait=0;e.moving=0;hurtEnemy(e,1e9,new V3(1,0,0),4);MCH.die.length=0;',[.6,.3,22,6],50);
await P_('倒れた','',[.6,.5,24,4],150);
console.log(ok?'全部 OK':'NG あり',await J('frame.err?String(frame.err.stack).slice(0,300):null'));
