// VR の試験で、時間を自分で進める道具。描かずに何コマも進めて、撮るときだけ描く（画面なしの Chrome では、描くと 1 秒に 1〜2 コマしか進まない）
import fs from 'fs';const {p,S}=X,SH=process.env.SH||'/tmp/sh/';fs.mkdirSync(SH,{recursive:true}); // 絵の置き場所
export const J=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
export const vinit=()=>J(`(()=>{const D=vrDraw;window.XVN=0;window.XVD=0;window.XVT={c:0,s:0,n:0,d:0,k:0};renderer.setAnimationLoop((t,xf)=>{if(!xf)return;try{const n=Math.min(XVN,40),q=performance.now();XVT.c++;if(n>0){vrDraw=()=>{};for(let i=0;i<n;i++)frame(lastT+16.667,xf);window.XVN-=n;vrDraw=D;XVT.s+=performance.now()-q;XVT.n+=n;}else if(XVD>0){frame(lastT+8,xf);XVT.d+=performance.now()-q;XVT.k++;if(XVD===1&&window.XVQ){window.XVP=renderer.domElement.toDataURL('image/jpeg',.88);window.XVQ=0;}window.XVD--;}}catch(e){vrDraw=D;window.XVN=window.XVD=0;if(!frame.err){frame.err=e;console.error(e);}}});return 1;})()`);
// ふつうの流れに戻す。setAnimationLoop を呼び直すと、VR でない方の毎コマの呼び出しも動きだすので、そちらでは何もしない（描くと、VR 用の材質が別の計算式で作られて、誤りが出る）
export const vloop=()=>J(`(()=>{renderer.setAnimationLoop((t,xf)=>{if(!xf)return;try{frame(t,xf);}catch(e){if(!frame.err){frame.err=e;console.error(e);}}});return 1;})()`);
export const vstep=async n=>{await J(`window.XVN=${Math.round(n)}`);while(await J('XVN')>0)await S(25);};
export const vdraw=async(n=1)=>{await J(`window.XVD=${n}`);while(await J('XVD')>0)await S(40);};
// 描いたコマの中で絵を取り出す（次のコマになると、画面は消えている）
export const vshot=async n=>{await J('window.XVQ=1');await vdraw(2);const d=await J('window.XVP');fs.writeFileSync(SH+n+'.jpg',Buffer.from(d.split(',')[1],'base64'));};
export const trig=v=>p.evaluate(v=>dev.controllers.right.updateButtonValue('trigger',v),v);
export const aim=(pit,yaw=0)=>p.evaluate(([a,b])=>{const c=dev.controllers.right,s=Math.sin(a/2),k=Math.cos(a/2),u=Math.sin(b/2),v=Math.cos(b/2);c.position.set(.2,1.15,-.35);c.quaternion.set(s*v,k*u,-s*u,k*v);},[pit,yaw]);
export const foes=(type,n,dist,sp=6)=>J(`(()=>{const f=[Math.sin(P.yaw),Math.cos(P.yaw)];for(let i=0;i<${n};i++){const a=(i-(${n}-1)/2)*${sp},d=${dist}+(i%3)*4,e=spawnEnemy('${type}',P.pos.x+f[0]*d+f[1]*a,P.pos.z+f[1]*d-f[0]*a);if(e)e.aggro=true;}return 1;})()`);
export const clearFoes=()=>J(`(()=>{for(const e of enemies)e.dead||(e.dead=true,e.deathT=0);enemies=[];return 1;})()`);
// 出撃の読み込みが本当に終わるまで待つ（lib.mjs の waitPlay は 50 秒ほどであきらめる）。返り値は待った秒数
export const vready=async(max=280)=>{const t=Date.now();while(Date.now()-t<max*1000){await S(500);if(await J("G.state==='playing'&&!VR.loading&&!VR.warm"))return (Date.now()-t)/1000;}throw new Error('読み込みが終わらない '+await J("JSON.stringify([G.state,VR.loading,VR.warm,EN.ld,TK.ld,VKA.ld,VKA.q.length,ARM.q,VWU.n])"));};
