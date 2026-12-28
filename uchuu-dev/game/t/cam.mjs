// スマホと PC の画角とカメラの距離を、同じ街で見くらべる。LIST=名前:画角:距離:高さ:横,…（画角 0 は、前の版の伸びた画面のまま）
// N=0 なら撮らずに、8 つの向きの描画の回数と三角形の平均だけを出す　DRW=1 で画面のボタンも写す
import {J,init,step,gun,look,foes} from './alib.mjs';import fs from 'fs';const {p}=X,SH=process.env.SH||'/tmp/sh/cam/',Y=+(process.env.YAW||0);fs.mkdirSync(SH,{recursive:true});
const L=(process.env.LIST||'ima:0:11.5:3.4:1.1,a2:64:11.5:3.4:1.1').split(',').map(v=>v.split(':'));
await init();if(!process.env.DRW)await p.addStyleTag({content:'.hud,#hud,#touchUI,#vignette{display:none!important}'});else await p.addStyleTag({content:'#banner,#toast{display:none!important}'});
await look(Y,-.03);await gun(process.env.W||'HR0');await step(3);await X.S(900);await step(70);if(process.env.NF!=='0')await foes('ant',5,38,6);
// カメラの決まりを、この試験の間だけ差しかえる
await J(`(()=>{window.CT=null;const u=camera.updateProjectionMatrix.bind(camera);camera.updateProjectionMatrix=function(){if(CT){camera.aspect=viewSize()[0]/viewSize()[1];if(CT.f&&!G.zoom)camera.fov=CT.f;}u();};
 const r=REALX.render;REALX.render=function(...a){if(CT&&CT.f&&!FP.on&&!VEH.cur&&!G.zoom){const f=aimDir(new V3()),q=rightV(new V3()),v=new V3(P.pos.x,P.pos.y+2.6,P.pos.z);camera.position.copy(v).addScaledVector(f,-CT.d).addScaledVector(q,CT.s);camera.position.y+=CT.l;camera.lookAt(camera.position.clone().add(f));camera.updateProjectionMatrix();camera.updateMatrixWorld(true);}return r.apply(REALX,a);};return 1;})()`);
const inf=()=>J('(()=>{const i=renderer.info;i.autoReset=false;i.reset();window.__draw=true;frame(lastT+.001);const r=[i.render.calls,i.render.triangles];i.autoReset=true;return r;})()');
for(const [n,f,d,l,s] of L){await J(+f?`(()=>{CT={f:${f},d:${d},l:${l},s:${s}};camera.updateProjectionMatrix();return 1;})()`:'(()=>{CT=null;camera.aspect=1;camera.fov=88;camera.updateProjectionMatrix();return 1;})()');
 let c=0,t=0;for(let i=0;i<8;i++){await look(Y+i*Math.PI/4,-.03);await step(1,.001);const q=await inf();c+=q[0]/8;t+=q[1]/8;}
 console.log(n,'描画',Math.round(c),'三角形',Math.round(t/1000)+'k',await J('camera.fov.toFixed(1)+" "+camera.aspect.toFixed(2)'));
 if(process.env.N!=='0'){await look(Y,-.03);await step(1,.001);await J('(()=>{window.__draw=true;frame(lastT+.001);return 1;})()');await p.screenshot({path:`${SH}${process.env.O||'c'}_${n}.jpg`,type:'jpeg',quality:92,timeout:120000});}}
