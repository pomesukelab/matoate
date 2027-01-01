// 作戦28「通り道」の試作を、無線の声・曲・足音つきの動画にする。okuon.mjs と同じ仕組み（音の出口を OfflineAudioContext に替えて、1 コマずつ進める）
//   VD=声の場所 DSF=1.5 VF=24 FPS=48 node oku28.mjs /tmp/x.mp4     W=名前,名前 で場面を選ぶ、KEEP=1 で場面ごとの絵を残す。
//   一つの場面だけ録り直すとき：PX・PZ で水を飲む場面の立つ所をずらす、QN で左上の数を決める、CAND="x,z;x,z" で立つ所の見本（1 秒ずつ）
import fs from 'fs';import {execFileSync} from 'child_process';
const E=process.env;
if(!globalThis.X){const N=+(E.N||300);globalThis.OKU={out:process.argv[2]||'/tmp/oku28.mp4',N};
  const R=["AC=new (window.AudioContext||window.webkitAudioContext)();=>AC=new OfflineAudioContext(2,"+Math.ceil(44100*N)+",44100);AC.resume=function(){return Promise.resolve();};"];
  E.REPL=[E.REPL,...R].filter(Boolean).join('@@');E.SEED=E.SEED||'7';E.SAME='1';E.LAZY='1';E.ML='27';process.argv[2]='./oku28.mjs?2';await import('./soloph_run.mjs');
}else{
  const {p,ev,S,errs}=X,{out,N}=OKU,FPS=+(E.FPS||48),VF=+(E.VF||24),TMP=E.TMP||'/tmp/oku28_f',J=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
  await J(`(()=>{window.__go=1;renderer.setAnimationLoop(null);window.__r0=REALX.render;window.__draw=false;REALX.render=function(...a){if(!window.__draw)return;for(const n of npcs){const g=n.m&&n.m.root;if(g)for(const o of g.children)if(o.isSprite)o.visible=false;}return __r0.apply(REALX,a);};
   window.STEP=n=>{for(let i=0;i<n;i++)frame(lastT+1000/48);};if(!AC)initAudio();loadSfx();return 1;})()`);
  const VD=E.VD||'/tmp/voice/out28';let nv=0;if(fs.existsSync(VD))for(const f of fs.readdirSync(VD).filter(f=>f.endsWith('.mp3'))){await p.evaluate(([k,b])=>__vr.ev_('(k,b)=>{audioData().v[k]=b;}')(k,b),[f.slice(0,-4),fs.readFileSync(VD+'/'+f).toString('base64')]);nv++;}
  for(let i=0;i<160&&!await J('M26.ld===2');i++)await S(400);await J('(()=>{m26SndLoad();m28SndLoad();save.owned=[...new Set([...save.owned,"HR4","ST3"])];W.slots=["HR4","ST3"];W.st=W.slots.map(wstat);W.ammo=W.st.map(w=>w.mag);W.reloadT=[0,0];W.cur=0;showWeaponModel(W.st[0]);for(const n of npcs)n.hp=n.maxhp=9999;P.invuln=1e9;return 1;})()');
  for(let i=0;i<120&&!await J("!!SFX.buf.a_nu_step&&!!SFX.buf.a_nomu&&EV.raw&&(typeof GR==='undefined'||GR.ok)&&AS.raw");i++){await ev(()=>STEP(1));await S(300);}
  await J("(()=>{evNeed('all');for(const t in EVK)evNeed(t);for(const t in ASG)asNeed(t);for(let i=1;i<9;i++)for(let k=0;k<4;k++)voiceClip(`cm_27_${i}_${k}`);for(let k=0;k<3;k++){voiceClip('op_27_'+k);voiceClip('cl_27_'+k);}return 1;})()");
  for(let i=0;i<30;i++){await S(300);if(await J("AS.raw&&!AS.n"))break;}
  await p.addStyleTag({content:'#radarWrap,#armor,#weapon,#toast,#banner,#touchUI,#vignette,#boss,#extract,#reloadC{display:none!important}#shisaku{position:fixed;right:14px;top:10px;z-index:99;color:#fff;font:600 12px sans-serif;opacity:.72;letter-spacing:.06em;text-shadow:0 1px 3px #000}#jimaku{position:fixed;left:8%;right:8%;bottom:16px;z-index:99;text-align:center;color:#fff;font:600 15px/1.5 sans-serif;text-shadow:0 0 4px #000,0 1px 3px #000}#jimaku b{color:#8fd3e8;margin-right:.7em;font-size:12px}'});
  await ev(()=>{const d=document.createElement('div');d.id='shisaku';d.textContent='試作・作戦28「通り道」';document.body.appendChild(d);const j=document.createElement('div');j.id='jimaku';document.body.appendChild(j);});
  fs.rmSync(TMP,{recursive:true,force:true});fs.mkdirSync(TMP,{recursive:true});await p.exposeFunction('__grab',async(n,i)=>{await p.screenshot({path:`${TMP}/${n}_${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:90,timeout:120000});});
  // 場面：[名前, 始まる条件, 秒]
  const ALL=[['1furue',"SK.ph===0&&SK.t>4.6",8.4],['2mure','SK.ph===1&&SK.t>9.2',18.5],['3tani',"LN('山の主が、谷に')",5.2],['4ashi',"SK.ph===2&&q28.u>2.5&&LN('待て。いま')",11.5],['5nomu','SK.ph===3&&SK.t>6.4',10],['6age','SK.ph===3&&SK.v.d>0&&SK.t>SK.v.dt+.5',7.2],['7saigo','SK.ph===4&&SK.t>12.5',9],['8saru',"LN('助けてくれたわけ')",9.6]],W=E.W?ALL.filter(q=>E.W.split(',').some(n=>q[0].startsWith(n))):ALL;
  // 自動の人。敵は、撮っていない間だけ片づける。向きは、見る所へなめらかに向ける
  await J(`(()=>{window.PX=${+(E.PX||0)};window.PZ=${+(E.PZ||0)};window.CAND=${JSON.stringify(E.CAND?E.CAND.split(";").map(a=>a.split(",").map(Number)):null)};window.QN=${+(E.QN||-1)};const q=window.q28={u:0,p:-1,e:null,tT:0,st:0,ay:0,ap:0};window.BOT=(dt,rec)=>{input.fire=false;if(G.state!=='playing'&&G.state!=='win')return;P.invuln=1e9;P.hp=Math.max(P.hp,150);const v=SK.v;if(QN>=0)v.p=QN;const o=M26.o,h=m27Head(),ph=SK.ph,t=SK.t,c=camera.position;
   const wr=a=>Math.atan2(Math.sin(a),Math.cos(a)),D=(x,z)=>Math.hypot(x-P.pos.x,z-P.pos.z),to=(x,z)=>Math.atan2(x-P.pos.x,z-P.pos.z),put=(x,z,y)=>{P.pos.set(x,groundY(x,z)+.05,z);P.vel.set(0,0,0);P.yaw=y;P.pitch=.05;},up=Math.atan2(m28X(P.pos.z-110)-P.pos.x,-110);
   if(q.p!==ph){q.p=ph;q.u=0;q.e=null;if(ph===3)q.mv=1;if(ph===4)q.go4=1;}if(q.go4&&!rec){q.go4=0;put(m28X(126)-20,126,Math.PI);}
   let g=null,ty=up,tp=.05,s=2.4,sh=0,R=62,w=.62;
   if(ph===0){ty=up;tp=t>9.4?.24:.05;s=t>9.4?1.5:2.4;}
   else if(ph===1){ty=up;tp=.03;sh=t>8.5;R=70;w=1.25;}
   else if(ph===2){const lead=o.pos.z+30;if(t<6.4){ty=to(h.x,h.z);tp=.17;}else{if(!q.t2){q.t2=1;if(!rec)put(o.pos.x+5,lead,Math.PI);}g={x:o.pos.x+5,z:lead};ty=Math.PI+.10;tp=.13;sh=1;R=58;w=.55;if(D(g.x,g.z)<4)q.u+=dt;}}
   else if(ph===3){if(q.mv&&!rec){q.mv=0;put(riverX(196)-15+(window.PX||0),196+(window.PZ||0),to(h.x,h.z));}if(rec&&window.CAND&&v.d){const c=CAND[Math.min(CAND.length-1,(q.ci=(q.ci||0)+1)/48|0)],x=riverX(196)-15+c[0],z=196+c[1];if(q.cc!==c){q.cc=c;put(x,z,to(h.x,h.z));P.pitch=.21;}}ty=to(h.x,h.z);tp=v.d?.21:.13;sh=!v.d;R=46;w=.42;s=3;}
   else if(q.go4){ty=to(h.x,h.z);tp=.21;s=3;}
   else{if(G.state==='win'||v.n>=M28C.N[4]&&!enemies.some(e=>!e.dead&&e.run&&!e.gt)){ty=to(o.pos.x,o.pos.z);tp=.20;s=2;}else{ty=Math.PI+.03;tp=.15;sh=1;R=66;w=.6;}}
   // 狙う虫：見ている向きの近くから
   if(sh){if((q.tT-=dt)<=0||q.e&&(q.e.dead||q.e.gone26)){q.tT=.7;let b=null,bs=1e9;for(const e of enemies){if(e.dead||e.gone26)continue;const d=D(e.pos.x,e.pos.z);if(d>R||d<7)continue;const a=Math.abs(wr(to(e.pos.x,e.pos.z)-ty));if(a>w)continue;const k=Math.abs(wr(to(e.pos.x,e.pos.z)-P.yaw))*34+d*.5+(e===q.e?-8:0);if(k<bs){bs=k;b=e;}}q.e=b;}
     if(q.e){const e=q.e,A=e.pos.x+e.vel.x*.05-c.x,B=e.pos.y+1.1*e.s-c.y,C=e.pos.z+e.vel.z*.05-c.z,l=Math.hypot(A,C),y=Math.atan2(A,C),p=Math.atan2(B,l);q.ay=y;q.ap=p;ty=y;tp=clamp(p,-.3,.5);s=7;if(Math.abs(wr(y-P.yaw))<.045&&Math.abs(p-P.pitch)<.05)input.fire=true;}}
   if(!rec&&(ph===1||ph===2||ph===4)&&(q.kt=(q.kt||0)-dt)<0){q.kt=.34;let b=null,bz=-1e9;for(const e of enemies)if(!e.dead&&e.run&&!e.gt&&e.pos.z>bz&&e.pos.z>90){bz=e.pos.z;b=e;}if(b)b.gone26=1;}
   if(rec){for(const e of enemies){const l=Math.hypot(e.pos.x-c.x,e.pos.y+1-c.y,e.pos.z-c.z);if(l<(ph===3?9.5:ph===2?6.8:5.2)){if(e.dead)e.deathT=Math.min(e.deathT,.02);else e.gone26=1;}}}
   if(ph===3&&v.d&&!rec){for(const e of enemies)if(D(e.pos.x,e.pos.z)<34){if(e.dead)e.deathT=Math.min(e.deathT,.02);else e.gone26=1;}WEBS.length=0;}if(ph===3&&v.d&&rec||q.go4)WEBS.length=0; // 水が落ちる場面は、手前の虫と糸をどける
   if(ph===3&&!v.d)for(const e of enemies)if(!e.dead&&D(e.pos.x,e.pos.z)<9)e.gone26=1;
   P.yaw+=wr(ty-P.yaw)*(1-Math.exp(-dt*s));P.pitch+=(tp-P.pitch)*(1-Math.exp(-dt*s));
   joy.vx=joy.vy=0;joy.id=null;if(g){const dx=g.x-P.pos.x,dz=g.z-P.pos.z,l=Math.hypot(dx,dz);if(l>.7){const m=Math.min(1,l/2.2),a=dx/l,b=dz/l;joy.id=1;joy.vx=(-a*Math.cos(P.yaw)+b*Math.sin(P.yaw))*m;joy.vy=-(a*Math.sin(P.yaw)+b*Math.cos(P.yaw))*m;
     q.st=Math.hypot(P.vel.x,P.vel.z)<1.2?q.st+dt:0;if(q.st>.8){q.st=0;jump();}}}};return 1;})()`);
  const T0=Date.now(),r=await p.evaluate(a=>__vr.ev_('window.__a='+JSON.stringify(a)+`;(async()=>{const {N,FPS,VF,W}=__a,A=AC,sus=OfflineAudioContext.prototype.suspend.bind(A),rsm=OfflineAudioContext.prototype.resume.bind(A),LG=[],SB=[];const LN=q=>SB.some(s=>s[2].startsWith(q)),ok=W.map(q=>eval('()=>'+q[1]));
   {const f=playS;playS=function(n,o){LG.push([+A.currentTime.toFixed(2),n]);return f(n,o);};const g=showSub;const jm=document.getElementById('jimaku'),hs=hideSub;showSub=function(a,b){SB.push([+A.currentTime.toFixed(2),a,b]);jm.innerHTML='';const w=document.createElement('b');w.textContent=a;jm.append(w,b);return g(a,b);};hideSub=function(){jm.innerHTML='';return hs();};}
   let i=0,w=0,rec=null,end=0;const C=[];const draw=()=>{window.__draw=true;try{frame(lastT+.001);}finally{window.__draw=false;}};
   const go=async()=>{const t=i/FPS;if(end)return;BOT(1/FPS,!!rec);if(BGM.g)bgmTick();frame(lastT+1000/FPS);if(frame.err){end=1;return;}
     if(!rec&&w<W.length&&ok[w]()){rec={t0:t,n:0,d:W[w][2],k:W[w][0]};for(let j=0;j<6;j++)draw();}
     if(rec){if((t-rec.t0)*VF>=rec.n-1e-6){draw();await window.__grab(rec.k,rec.n++);}if(rec.n>=Math.round(rec.d*VF)){C.push([rec.k,rec.t0,rec.n]);rec=null;w++;}}
     if(w>=W.length&&t>1&&!end)end=t+1.5;};
   const nF=Math.floor((N-.02)*FPS),next=()=>{const t=(i+1)/FPS;if(i>=nF||end)return;sus(t).then(async()=>{i++;try{await go();}catch(e){window.__e=String(e.stack);console.error('oku28',e);}next();rsm();});};
   next();const b=await A.startRendering(),L=b.getChannelData(0),R=b.getChannelData(1),m=Math.min(b.length,Math.ceil((i/FPS+2)*44100)),q=new Int16Array(m*2);for(let j=0;j<m;j++){q[j*2]=Math.max(-1,Math.min(1,L[j]))*32767;q[j*2+1]=Math.max(-1,Math.min(1,R[j]))*32767;}
   const u=new Uint8Array(q.buffer);let z='';for(let j=0;j<u.length;j+=32768)z+=String.fromCharCode.apply(null,u.subarray(j,j+32768));return JSON.stringify({w:btoa(z),C,SB,LG,st:G.state,ph:SK.ph,err:(frame.err?String(frame.err.stack):window.__e||'').slice(0,500)});})()`),{N,FPS,VF,W});
  const q=JSON.parse(r),d=Buffer.from(q.w,'base64'),h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+d.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(44100,24);h.writeUInt32LE(44100*4,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(d.length,40);
  const wav=out.replace(/mp4$/,'wav');fs.writeFileSync(wav,Buffer.concat([h,d]));fs.writeFileSync(out.replace(/mp4$/,'json'),JSON.stringify({C:q.C,SB:q.SB,LG:q.LG,VF}));
  console.log('声',nv,'場面',JSON.stringify(q.C),'かかった秒',((Date.now()-T0)/1000).toFixed(0),q.st,'段階',q.ph,'誤り',q.err||'なし');for(const s of q.SB)console.log(s.join(' '));
}
