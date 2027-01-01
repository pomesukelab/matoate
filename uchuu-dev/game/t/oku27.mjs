// 作戦27の試作を、無線の声・曲・足音つきの動画にする。okuon.mjs と同じ仕組み（音の出口を OfflineAudioContext に替えて、1 コマずつ進める）
//   VD=声の場所 DSF=1.5 VF=24 FPS=48 node oku27.mjs /tmp/x.mp4     W=名前,名前 で場面を選ぶ、KEEP=1 で場面ごとの絵を残す
import fs from 'fs';import {execFileSync} from 'child_process';
const E=process.env;
if(!globalThis.X){const N=+(E.N||150);globalThis.OKU={out:process.argv[2]||'/tmp/oku27.mp4',N};
  const R=["AC=new (window.AudioContext||window.webkitAudioContext)();=>AC=new OfflineAudioContext(2,"+Math.ceil(44100*N)+",44100);AC.resume=function(){return Promise.resolve();};"];
  E.REPL=[E.REPL,...R].filter(Boolean).join('@@');E.SEED=E.SEED||'7';E.SAME='1';E.LAZY='1';E.ML='26';process.argv[2]='./oku27.mjs?2';await import('./soloph_run.mjs');
}else{
  const {p,ev,S,errs}=X,{out,N}=OKU,FPS=+(E.FPS||48),VF=+(E.VF||24),TMP=E.TMP||'/tmp/oku27_f',J=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
  await J(`(()=>{window.__go=1;renderer.setAnimationLoop(null);window.__r0=REALX.render;window.__draw=false;REALX.render=function(...a){if(!window.__draw)return;for(const n of npcs){const g=n.m&&n.m.root;if(g)for(const o of g.children)if(o.isSprite)o.visible=false;}return __r0.apply(REALX,a);};
   window.STEP=n=>{for(let i=0;i<n;i++)frame(lastT+1000/48);};if(!AC)initAudio();loadSfx();return 1;})()`);
  const VD=E.VD||'/tmp/voice/out';let nv=0;if(fs.existsSync(VD))for(const f of fs.readdirSync(VD).filter(f=>f.endsWith('.mp3'))){await p.evaluate(([k,b])=>__vr.ev_('(k,b)=>{audioData().v[k]=b;}')(k,b),[f.slice(0,-4),fs.readFileSync(VD+'/'+f).toString('base64')]);nv++;}
  for(let i=0;i<160&&!await J('M26.ld===2');i++)await S(400);await J('(()=>{m26SndLoad();for(const n of npcs)n.hp=n.maxhp=9999;P.invuln=1e9;return 1;})()');
  for(let i=0;i<120&&!await J("!!SFX.buf.a_nu_step&&EV.raw&&(typeof GR==='undefined'||GR.ok)&&AS.raw");i++){await ev(()=>STEP(1));await S(300);}
  await J("(()=>{evNeed('all');for(const t in EVK)evNeed(t);for(const t in ASG)asNeed(t);for(let i=1;i<16;i++)for(let k=0;k<6;k++)voiceClip(`cm_26_${i}_${k}`);for(let k=0;k<3;k++){voiceClip('op_26_'+k);voiceClip('cl_26_'+k);}return 1;})()");
  for(let i=0;i<30;i++){await S(300);if(await J("AS.raw&&!AS.n"))break;}
  await p.addStyleTag({content:'#hudTL,#radarWrap,#armor,#weapon,#cross,#toast,#touchUI,#vignette,#boss,#extract,#reloadC{display:none!important}#shisaku{position:fixed;left:14px;top:10px;z-index:99;color:#fff;font:600 12px sans-serif;opacity:.72;letter-spacing:.06em;text-shadow:0 1px 3px #000}#jimaku{position:fixed;left:8%;right:8%;bottom:16px;z-index:99;text-align:center;color:#fff;font:600 15px/1.5 sans-serif;text-shadow:0 0 4px #000,0 1px 3px #000}#jimaku b{color:#8fd3e8;margin-right:.7em;font-size:12px}'});
  await ev(()=>{const d=document.createElement('div');d.id='shisaku';d.textContent='試作・作戦27「南下」';document.body.appendChild(d);const j=document.createElement('div');j.id='jimaku';document.body.appendChild(j);});
  fs.rmSync(TMP,{recursive:true,force:true});fs.mkdirSync(TMP,{recursive:true});await p.exposeFunction('__grab',async(n,i)=>{await p.screenshot({path:`${TMP}/${n}_${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:90,timeout:120000});});
  // 場面：[名前, 始まる条件, 秒]
  const ALL=[['1kita',"LN('…来ました')",11.4],['1sagaru',"LN('砲撃では')",7.9],['2ochiru','SK.ph===0&&SK.v.bt>0&&SK.v.bt<1.5',12.6],['3tomaru',"LN('…山の主が、止まりました')",6.4],['4miru',"LN('…隊長の灯り')",7.6],['5ou',"LN('離れすぎれば')",6.4],['6keshite',"LN('そこです')",10.4],['7ue','SK.ph===3&&SK.v.u&&(P.pos.x-M26.o.pos.x)*SK.v.u[0]+(P.pos.z-M26.o.pos.z)*SK.v.u[1]<121',16],['8saru',"LN('…いま、上を')",7]],W=E.W?ALL.filter(q=>E.W.split(',').some(n=>q[0].startsWith(n))):ALL;
  // 自動の人。敵は、撮っていない間だけ片づける。向きは、見る所へなめらかに向ける
  await J(`(()=>{const q={w:0,ty:Math.PI,tp:.05,kt:0,st:0};window.BOT=(dt,rec)=>{if(G.state!=='playing')return;P.invuln=1e9;P.hp=Math.max(P.hp,150);const H=KO().hw,v=SK.v,o=M26.o,h=m27Head(),D=(x,z)=>Math.hypot(x-P.pos.x,z-P.pos.z),up=m27Up(P);
   if(SK.ph!==3&&(q.kt-=dt)<0){const c=enemies.filter(e=>!e.dead&&!e.flee&&D(e.pos.x,e.pos.z)<(rec?(SK.ph===0&&v.bt>0||SK.v.zb!=null?26:13):SK.ph===2?42:32));if(c.length){q.kt=rec?.42:.22;c.sort((a,b)=>D(a.pos.x,a.pos.z)-D(b.pos.x,b.pos.z));killEnemy(c[0],new V3(0,0,1),4);}}
   if(rec){const c=camera.position;for(const e of enemies){const l=Math.hypot(e.pos.x-c.x,e.pos.y+1-c.y,e.pos.z-c.z);if(l<(SK.v.bt>0?8.8:6.5)){if(e.dead)e.deathT=Math.min(e.deathT,.02);else e.gone26=1;}}}
   let g=null,r=.8,k=1,hold=0;const to=(x,z)=>Math.atan2(x-P.pos.x,z-P.pos.z);let ty=to(h.x,h.z),tp=.05,s=2.2;
   if(SK.ph===0){if(v.zb==null){const K=H.K[M27C.PB[v.i]];if(v.bt>0){g={x:H.cx+.6,z:K.pz+66};if(v.bt>2.9){ty=0;tp=-.02;s=3.5;}else{ty=Math.PI;tp=.03;s=5;}if(v.bt<4.2&&!q.c2){q.c2=1;for(const e of enemies)if(!e.dead)e.gone26=1;}}else if(SK.T>3.4){g={x:H.cx+.5,z:K.pz+1.5};ty=Math.PI;tp=.045;}}else{const K=H.K[v.ck+1];if(K&&v.ck)g={x:H.cx+.6,z:K.z1+7};ty=Math.PI;tp=.05;}}
   else if(SK.ph===1){tp=.17;}
   else if(SK.ph===2){const L=m27Stair(P);tp=.20;if(SK.t<7.6&&up);else if(up&&L){const Z=L[0][1];g=P.pos.x<H.xa+.2?{x:H.R0+1.7,z:Z-20}:Math.abs(P.pos.z-Z)>1?{x:H.xa+2,z:Z}:{x:H.R0+1.7,z:Z};r=.35;if(rec);else{ty=to(g.x,g.z);tp=-.05;s=5;}}
    else if(P.pos.y>1&&P.pos.x<H.xa+.4&&P.pos.x>H.R0-.2){g={x:H.R0+1.7,z:P.pos.z-6};r=.3;}
    else if(v.on){const Q=[[-178,10],[-270,10],[M27C.EX,v.ez]];while(q.w<2&&D(Q[q.w][0],Q[q.w][1])<5)q.w++;g={x:Q[q.w][0],z:Q[q.w][1]};if(v.d>112)g=null;if(P.pos.x<-200){tp=.27;s=2.6;}else{ty=to(g?g.x:h.x,g?g.z:h.z);tp=.02;}}
    else{q.w=0;if(M26.goal)g={x:M26.goal.x,z:M26.goal.z};}}
   else{hold=1;if(SK.ph===3&&!q.cl){q.cl=1;for(const e of enemies)if(e.dead&&D(e.pos.x,e.pos.z)<50)e.deathT=Math.min(e.deathT,.02);}}
   if(!hold){const e=Math.atan2(Math.sin(ty-P.yaw),Math.cos(ty-P.yaw));P.yaw+=e*(1-Math.exp(-dt*s));P.pitch+=(tp-P.pitch)*(1-Math.exp(-dt*s));}
   joy.vx=joy.vy=0;joy.id=null;if(g){const dx=g.x-P.pos.x,dz=g.z-P.pos.z,l=Math.hypot(dx,dz);if(l>r){const m=l<1.6&&r>.6?.6:1,a=dx/l,b=dz/l;joy.id=1;joy.vx=(-a*Math.cos(P.yaw)+b*Math.sin(P.yaw))*m;joy.vy=-(a*Math.sin(P.yaw)+b*Math.cos(P.yaw))*m;
     q.st=Math.hypot(P.vel.x,P.vel.z)<1.5?q.st+dt:0;if(q.st>.8){q.st=0;jump();}}}};return 1;})()`);
  const T0=Date.now(),r=await p.evaluate(a=>__vr.ev_('window.__a='+JSON.stringify(a)+`;(async()=>{const {N,FPS,VF,W}=__a,A=AC,sus=OfflineAudioContext.prototype.suspend.bind(A),rsm=OfflineAudioContext.prototype.resume.bind(A),LG=[],SB=[];const LN=q=>SB.some(s=>s[2].startsWith(q)),ok=W.map(q=>eval('()=>'+q[1]));
   {const f=playS;playS=function(n,o){LG.push([+A.currentTime.toFixed(2),n]);return f(n,o);};const g=showSub;const jm=document.getElementById('jimaku'),hs=hideSub;showSub=function(a,b){SB.push([+A.currentTime.toFixed(2),a,b]);jm.innerHTML='';const w=document.createElement('b');w.textContent=a;jm.append(w,b);return g(a,b);};hideSub=function(){jm.innerHTML='';return hs();};}
   let i=0,w=0,rec=null,end=0;const C=[];const draw=()=>{window.__draw=true;try{frame(lastT+.001);}finally{window.__draw=false;}};
   const go=async()=>{const t=i/FPS;if(end)return;BOT(1/FPS,!!rec);if(BGM.g)bgmTick();frame(lastT+1000/FPS);if(frame.err){end=1;return;}
     if(!rec&&w<W.length&&ok[w]()){rec={t0:t,n:0,d:W[w][2],k:W[w][0]};for(let j=0;j<6;j++)draw();}
     if(rec){if((t-rec.t0)*VF>=rec.n-1e-6){draw();await window.__grab(rec.k,rec.n++);}if(rec.n>=Math.round(rec.d*VF)){C.push([rec.k,rec.t0,rec.n]);rec=null;w++;}}
     if(w>=W.length&&t>1&&!end)end=t+1.5;};
   const nF=Math.floor((N-.02)*FPS),next=()=>{const t=(i+1)/FPS;if(i>=nF||end)return;sus(t).then(async()=>{i++;try{await go();}catch(e){window.__e=String(e.stack);console.error('oku27',e);}next();rsm();});};
   next();const b=await A.startRendering(),L=b.getChannelData(0),R=b.getChannelData(1),m=Math.min(b.length,Math.ceil((i/FPS+2)*44100)),q=new Int16Array(m*2);for(let j=0;j<m;j++){q[j*2]=Math.max(-1,Math.min(1,L[j]))*32767;q[j*2+1]=Math.max(-1,Math.min(1,R[j]))*32767;}
   const u=new Uint8Array(q.buffer);let z='';for(let j=0;j<u.length;j+=32768)z+=String.fromCharCode.apply(null,u.subarray(j,j+32768));return JSON.stringify({w:btoa(z),C,SB,LG,st:G.state,ph:SK.ph,err:(frame.err?String(frame.err.stack):window.__e||'').slice(0,500)});})()`),{N,FPS,VF,W});
  const q=JSON.parse(r),d=Buffer.from(q.w,'base64'),h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+d.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(44100,24);h.writeUInt32LE(44100*4,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(d.length,40);
  const wav=out.replace(/mp4$/,'wav');fs.writeFileSync(wav,Buffer.concat([h,d]));fs.writeFileSync(out.replace(/mp4$/,'json'),JSON.stringify({C:q.C,SB:q.SB,LG:q.LG,VF}));
  console.log('声',nv,'場面',JSON.stringify(q.C),'かかった秒',((Date.now()-T0)/1000).toFixed(0),q.st,'段階',q.ph,'誤り',q.err||'なし');for(const s of q.SB)console.log(s.join(' '));
}
