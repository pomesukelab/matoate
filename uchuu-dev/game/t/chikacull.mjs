// 地下ステージ（part_cw.js の cwCull、D.vis）：岩にかくれた所と画面の外をはぶく計算が、見えている物まで消していないか
// 同じ所から、はぶいた絵と、全部描いた絵を撮ってくらべる。 ML=12,13,14 N=40 LAZY=1 node soloph_run.mjs ./chikacull.mjs （「全部 OK」なら通過。SEED2= で場所を変える、V=1 で違った所の絵を /tmp/sh/cull_*.ppm に（左が、はぶいた絵））
// 遠くの粗い形の、細かいちがいは数えない（3×3 画素の平均で、9 より大きくちがう所だけ）。BAD=1 で、わざと 4 区画に 1 つを描かない（NG になるはず。試験そのものの確かめ）
import fs from 'fs';
const {ev}=X;let ng=0;const N=+(process.env.N||40);
for(const m of (process.env.ML||'12,13,14').split(',').map(Number)){
 await ev(m=>{__vr.ev_('CW.J.length=0');__vr.startGame(m);},m);for(let i=0;i<60;i++){if(await ev(m=>__vr.ev_(`!!(CAVE&&G.state==='playing'&&stageIdx===${m}&&CW.D&&CW.J.length)`),m))break;await X.S(300);}
 await ev(()=>{__vr.ev_(`G.pending=[];enemies.length=0;P.invuln=1e9;`);});await X.S(1500);
 const r=JSON.parse(await ev(([N,sd,V,BAD])=>__vr.ev_(`((N,sd,V,BAD)=>{let a=sd;const R=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const D=CW.D,S=CAVE.smp,w=360,h=220,rt=new THREE.WebGLRenderTarget(w,h);rt.texture.encoding=THREE.sRGBEncoding;const cam=camera.clone();cam.aspect=w/h;const bb=D.bb,all=bb.map(()=>[-1e5,-1e5,-1e5,1e5,1e5,1e5]),out=[];let mx=0,tri=[0,0],n=0;const pic=[];
  const au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;const p0=camera.position.clone(),q0=camera.quaternion.clone();
  const shot=f=>{const c0=CW.r,v0=D.vis[c0];if(f){D.bb=all;D.vis[c0]=[0,D.nc-1];}else if(BAD){const g=[];for(let i=0;i<v0.length;i+=2)for(let c=v0[i];c<=v0[i+1];c++)if((c-c0)%4||c===c0)g.push(c,c);D.vis[c0]=g;}CW.c=-1;renderer.setRenderTarget(rt);renderer.clear();renderer.info.autoReset=false;renderer.info.reset();renderer.render(scene,cam);tri[f]+=renderer.info.render.triangles;renderer.info.autoReset=true;const b=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(rt,0,0,w,h,b);renderer.setRenderTarget(null);D.bb=bb;D.vis[c0]=v0;return b;};
  for(let i=0;i<N*3&&n<N;i++){const s=S[Math.floor(R()*S.length)],W=cwPut(D.W,new V3(s.x+(R()-.5)*s.w*1.6,0,s.z+(R()-.5)*s.w*1.6),.8),H=[1.6,2.8,4.5,8][Math.floor(R()*4)],y=CAVE.y(W.x,W.z)+H;if(cwD(W.x,y,W.z)<.6)continue;n++;
   const yaw=R()*6.283,pit=(R()-.42)*1.1;camera.position.set(W.x,y,W.z);cam.position.copy(camera.position);cam.rotation.set(pit,yaw,0,'YXZ');cam.fov=[camera.fov,camera.fov,18][Math.floor(R()*3)];cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();CW.n0=0;cwFrame();const A=shot(0),B=shot(1);
   let d=0;for(let v=0;v+3<=h;v+=3)for(let u=0;u+3<=w;u+=3){const e=[0,0,0];for(let j=0;j<3;j++)for(let i=0;i<3;i++){const k=((v+j)*w+u+i)*4;for(let c=0;c<3;c++)e[c]+=A[k+c]-B[k+c];}if(Math.max(Math.abs(e[0]),Math.abs(e[1]),Math.abs(e[2]))>81)d+=9;}const f=d/(w*h);mx=Math.max(mx,f);if(f>.003){const q=CAVE.near(W.x,W.z);out.push([(f*100).toFixed(2)+'%','道 '+q.l+' の '+(q.u-D.lan[q.l][2]).toFixed(0)+'m',[W.x,y,W.z].map(v=>v.toFixed(1)).join(','),'向き '+yaw.toFixed(2)+','+pit.toFixed(2),'広さ '+cam.fov.toFixed(0)]);if(V&&pic.length<4)pic.push([Array.from(A),Array.from(B)]);}}
  camera.position.copy(p0);camera.quaternion.copy(q0);renderer.shadowMap.autoUpdate=au;rt.dispose();return JSON.stringify({n,mx,out,tri,pic,w,h});})(${N},${sd},${V},${BAD})`),[N,+(process.env.SEED2||1),process.env.V?1:0,process.env.BAD?1:0]));
 if(r.out.length>N*.02)ng++;console.log(r.out.length>N*.02?'×':'○','作戦',m+1,'くらべた絵',r.n,'、違う所がある絵',r.out.length,'（いちばん多い物で画面の',(r.mx*100).toFixed(2)+'%）、三角形 はぶいた',Math.round(r.tri[0]/r.n/1000)+'k','全部',Math.round(r.tri[1]/r.n/1000)+'k');for(const o of r.out.slice(0,12))console.log('   ',...o);
 if(process.env.V){const {w,h}=r;r.pic.forEach((q,i)=>{const b=Buffer.alloc(w*2*h*3);for(let y=0;y<h;y++)for(let k=0;k<2;k++)for(let x=0;x<w;x++)for(let c=0;c<3;c++)b[((y*w*2)+x+k*w)*3+c]=q[k][((h-1-y)*w+x)*4+c];fs.writeFileSync('/tmp/sh/cull_'+m+'_'+i+'.ppm',Buffer.concat([Buffer.from('P6\n'+w*2+' '+h+'\n255\n'),b]));});}
}
console.log(ng?'NG '+ng:'全部 OK');
