// 作戦39 の下見：ML=38 LAZY=1 SEED=7 SAME=1 C='名前|x,y,z,tx,ty,tz,画角（空ならゲームの画面、= で始めると、その式が返す数字の列）|撮る前に進める秒|式;…' node soloph_run.mjs ./m39q.mjs（式の中の ; は ,, と書く）
import fs from 'fs';const {p,ev,S,errs}=X,E=process.env,SH=E.SH||'/tmp/sh39/';fs.mkdirSync(SH,{recursive:true});
const J=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
await J(`(()=>{renderer.setAnimationLoop(null);const r=REALX.render.bind(REALX);window.G26={r,draw:false,cam:null};REALX.render=()=>{if(!G26.draw)return;const c=G26.cam;if(c){camera.fov=c[6]||60;camera.updateProjectionMatrix();camera.position.set(c[0],c[1],c[2]);camera.lookAt(c[3],c[4],c[5]);camera.updateMatrixWorld(true);SKG.d=1;skgFrame(0);}r();};
 window.STEP=(sec,f)=>{const n=Math.max(1,Math.round(sec*30));for(let i=0;i<n;i++){if(f&&f()===false)return i;frame(lastT+1000/30);if(frame.err){const e=frame.err;frame.err=null;throw e;}}return n;};return 1;})()`);
if(E.JS)console.log('JS',JSON.stringify(await J(`(()=>{${E.JS}})()`)));
if(E.STEP)await J(`STEP(${E.STEP})`);
await S(+(E.WAIT||2500)); // 絵の読み込み
// 撮る間は、ゲームのカメラそのものを撮る場所に置く（人の列や草は、カメラから見える分だけを描くので）
const pic=()=>J('(()=>{const s=SK.cm,c=G26.cam;if(c)SK.cm=()=>{camera.fov=c[6]||60;camera.updateProjectionMatrix();camera.position.set(c[0],c[1],c[2]);camera.lookAt(c[3],c[4],c[5]);camera.updateMatrixWorld(true);return true;};G26.draw=true;try{frame(lastT+1);}finally{G26.draw=false;if(c)SK.cm=s;}return 1;})()');
if(E.HUD!=='1')await p.addStyleTag({content:'body>*:not(canvas):not(#c):not(#view){visibility:hidden!important}canvas:not(#radar){visibility:visible!important}#radar{visibility:hidden!important}'});
for(const q of (E.C||'').split(';').filter(Boolean)){const [n,a,d,j]=q.split('|'),t=Date.now();if(j)await J(`(()=>{${j.replace(/,,/g,';')};return 1;})()`);if(+d)await J(`STEP(${+d})`);await J(`(()=>{G26.cam=${a?a[0]==='='?a.slice(1).replace(/,,/g,';'):'['+a+']':'null'};return 1;})()`);for(let i=0;i<(+(E.N||3));i++)await pic();await p.screenshot({path:SH+n+'.jpg',type:'jpeg',quality:90});console.log(n,Date.now()-t,'ms',JSON.stringify(await J('({T:+SK.T.toFixed(1),ph:SK.ph,t:+SK.t.toFixed(1)})')));}
if(E.JSE)console.log('JSE',JSON.stringify(await J(`(()=>{${E.JSE}})()`)));
console.log('最後のエラー',[...new Set(errs)].filter(e=>!/ERR_FAILED/.test(e)).slice(0,4).join('\n'));
