// VR の試験で、時間を自分で進める道具。描かずに何コマも進めて、撮るときだけ描く（画面なしの Chrome では、描くと 1 秒に 1〜2 コマしか進まない）
import fs from 'fs';const {p,S}=X;
export const J=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
export const vinit=()=>J(`(()=>{const D=vrDraw;window.VN=0;window.VD=0;window.VTM={c:0,s:0,n:0,d:0,k:0};renderer.setAnimationLoop((t,xf)=>{if(!xf)return;try{const n=Math.min(VN,40),q=performance.now();VTM.c++;if(n>0){vrDraw=()=>{};for(let i=0;i<n;i++)frame(lastT+16.667,xf);window.VN-=n;vrDraw=D;VTM.s+=performance.now()-q;VTM.n+=n;}else if(VD>0){frame(lastT+8,xf);VTM.d+=performance.now()-q;VTM.k++;if(VD===1&&window.VQ){window.VPIC=renderer.domElement.toDataURL('image/jpeg',.88);window.VQ=0;}window.VD--;}}catch(e){vrDraw=D;window.VN=window.VD=0;if(!frame.err){frame.err=e;console.error(e);}}});return 1;})()`);
export const vloop=()=>J(`(()=>{renderer.setAnimationLoop((t,xf)=>{try{frame(t,xf);}catch(e){if(!frame.err){frame.err=e;console.error(e);}}});return 1;})()`);
export const vstep=async n=>{await J(`window.VN=${Math.round(n)}`);while(await J('VN')>0)await S(25);};
export const vdraw=async(n=1)=>{await J(`window.VD=${n}`);while(await J('VD')>0)await S(40);};
// 描いたコマの中で絵を取り出す（次のコマになると、画面は消えている）
export const vshot=async n=>{await J('window.VQ=1');await vdraw(2);const d=await J('window.VPIC');fs.writeFileSync((process.env.SH||'/tmp/')+n+'.jpg',Buffer.from(d.split(',')[1],'base64'));};
export const trig=v=>p.evaluate(v=>dev.controllers.right.updateButtonValue('trigger',v),v);
export const aim=(pit,yaw=0)=>p.evaluate(([a,b])=>{const c=dev.controllers.right,s=Math.sin(a/2),k=Math.cos(a/2),u=Math.sin(b/2),v=Math.cos(b/2);c.position.set(.2,1.15,-.35);c.quaternion.set(s*v,k*u,-s*u,k*v);},[pit,yaw]);
export const foes=(type,n,dist,sp=6)=>J(`(()=>{const f=[Math.sin(P.yaw),Math.cos(P.yaw)];for(let i=0;i<${n};i++){const a=(i-(${n}-1)/2)*${sp},d=${dist}+(i%3)*4,e=spawnEnemy('${type}',P.pos.x+f[0]*d+f[1]*a,P.pos.z+f[1]*d-f[0]*a);if(e)e.aggro=true;}return 1;})()`);
export const clearFoes=()=>J(`(()=>{for(const e of enemies)e.dead||(e.dead=true,e.deathT=0);enemies=[];return 1;})()`);
// 出撃の読み込みが本当に終わるまで待つ（lib.mjs の waitPlay は 50 秒ほどであきらめる）。返り値は待った秒数
export const vready=async(max=280)=>{const t=Date.now();while(Date.now()-t<max*1000){await S(500);if(await J("G.state==='playing'&&!VR.loading&&!VR.warm"))return (Date.now()-t)/1000;}throw new Error('読み込みが終わらない '+await J("JSON.stringify([G.state,VR.loading,VR.warm,EN.ld,TK.ld,VKA.ld,VKA.q.length,ARM.q,VWU.n])"));};
