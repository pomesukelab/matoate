// 作戦35 の下見：ML=34 LAZY=1 SEED=7 SAME=1 C='名前|x,y,z,tx,ty,tz,画角|空の明るさ 0〜1|式;…' node soloph_run.mjs ./m35q.mjs（式の中の ,, は ; になる。JS= で始めに動かす式、STEP= で先へ進める秒、HUD=1 で画面の字も、JSE="return …" で終わりに値を出す）
import fs from 'fs';const {p,ev,S,errs}=X,E=process.env,SH=E.SH||'/tmp/sh35/';fs.mkdirSync(SH,{recursive:true});
const J=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
await J(`(()=>{renderer.setAnimationLoop(null);const r=REALX.render.bind(REALX);window.G26={r,draw:false,cam:null};REALX.render=()=>{if(!G26.draw)return;const c=G26.cam;if(c){camera.fov=c[6]||60;camera.updateProjectionMatrix();camera.position.set(c[0],c[1],c[2]);camera.lookAt(c[3],c[4],c[5]);camera.updateMatrixWorld(true);}r();};
 window.STEP=(sec,f)=>{const n=Math.max(1,Math.round(sec*30));for(let i=0;i<n;i++){if(f&&f()===false)return i;frame(lastT+1000/30);if(frame.err){const e=frame.err;frame.err=null;throw e;}}return n;};return 1;})()`);
if(E.JS)console.log('JS',JSON.stringify(await J(`(()=>{${E.JS}})()`)));
if(E.STEP)await J(`STEP(${E.STEP})`);
await S(+(E.WAIT||2500)); // 絵の読み込み
const pic=()=>J('(()=>{if(window.DW34!=null)0;G26.draw=true;try{frame(lastT+1);}finally{G26.draw=false;}return 1;})()');
if(E.HUD!=='1')await p.addStyleTag({content:'body>*:not(canvas):not(#c):not(#view){visibility:hidden!important}canvas:not(#radar){visibility:visible!important}#radar{visibility:hidden!important}'});
for(const q of (E.C||'').split(';').filter(Boolean)){const [n,a,d,j]=q.split('|'),t=Date.now();if(d)await J(`(()=>{window.DW34=${d};return 1;})()`);if(j)await J(`(()=>{${j.replace(/,,/g,';')};return 1;})()`);await J(`(()=>{G26.cam=${a?'['+a+']':'null'};return 1;})()`);for(let i=0;i<(+(E.N||4));i++)await pic();await p.screenshot({path:SH+n+'.jpg',type:'jpeg',quality:90});console.log(n,Date.now()-t,'ms');}
if(E.JSE)console.log('JSE',JSON.stringify(await J(`(()=>{${E.JSE}})()`)));
console.log('最後のエラー',[...new Set(errs)].filter(e=>!/ERR_FAILED/.test(e)).slice(0,4).join('\n'));
