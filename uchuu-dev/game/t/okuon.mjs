// ゲームの音を、ゲームの中のつなぎ方（音量、低い音を削る計算、響き、音量のそろえ）のまま録る。音を聞けない環境で、直す前と後を比べる・見本の動画を作るための物
// AudioContext を OfflineAudioContext に替え、1 コマごとに録音を止めて、ゲームを 1 コマ進める。描くのがどれだけ遅くても、音と動きはずれない
// node okuon.mjs 出力.wav（出力.mp4 なら絵もつける）
//   K=tank,scout,apc,mlrs（車両）か foot（自分の足）　S="秒:横,縦;秒:横,縦…" スティックの倒し方　ML=地図　AT=x,z,yaw＝始める所　WX=rain
//   ONLY=正規表現（この名前の音だけ鳴らす）　MUTE=正規表現（鳴らさない）　SQ=1 で隊員もいっしょ　FP=1 で一人称　FPS=録る間のゲームのコマ数（60）　VF=動画のコマ数（20）　CAM=横,上,後ろ,見る高さ,画角（車両か自分から見たカメラ。6 つ目に 1 で、階段などを登る高さにも付いていく）
//   PRE='文;;400;;文' で、録る前にゲームの中で動かす文と、間に進めるコマ数（建物をこわす、階段の下に立つなど）。その中で window.OKP=[場所,…] を作ると、自分はそこを順に通って歩く
//   JS='秒:文;;秒:文' で、録っている間の決まった時刻に、ゲームの中で文を動かす（建物をこわす、爆発させるなど）
//   VO=1 で無線の声も　BG=explore で曲も（battle、crisis など。曲の中で聞こえる大きさかを見る）　LOG=1 で鳴った音の名前と時刻、TEL=ファイル で速さなどの記録（JSON）　PAGE=前の版.html　SEED=7
import fs from 'fs';import {execFileSync} from 'child_process';
const E=process.env;
if(!globalThis.X){ // はじめ：ページの音の出口を差しかえて、いつもの試験の土台（soloph_run.mjs）で開く
  const n=(E.S||'2:0,0').split(';').reduce((a,q)=>a+parseFloat(q),0);globalThis.OKU={out:process.argv[2]||'/tmp/okuon.wav',n,warm:+(E.WARM||2.5)};
  const R=["AC=new (window.AudioContext||window.webkitAudioContext)();=>AC=new OfflineAudioContext(2,Math.ceil(44100*"+(n+OKU.warm)+"),44100);AC.resume=function(){return Promise.resolve();};",...(E.BG?["function bgmChoose(){=>function bgmChoose(){return '"+E.BG+"';"]:["function bgmStart(){=>function bgmStart(){return;"]),"function voiceClip(key){=>function voiceClip(key){if(window.OKN)return Promise.resolve(null);","function playS(name,o){=>function playS(name,o){if(window.OKF&&!OKF(name,o))return false;","updateCamera(dt);phLod(dt);=>updateCamera(dt);window.OKC&&OKC(camera);phLod(dt);"];
  E.REPL=[E.REPL,...R].filter(Boolean).join('@@');E.SEED=E.SEED||'7';E.SAME=E.SAME||'1';E.LAZY='1';if(!/mp4$/.test(OKU.out))E.NODRAW=E.NODRAW||'1';
  process.argv[2]='./okuon.mjs?2';await import('./soloph_run.mjs');
}else{
  const {J,init,step}=await import('./alib.mjs');const {p}=X,{out,n,warm}=OKU,vid=/mp4$/.test(out),FPS=+(E.FPS||60),VF=+(E.VF||20),K=E.K||'tank',TMP='/tmp/oku_'+process.pid;
  await J(`(()=>{window.OKN=${+(E.VO||0)?0:1};if(!AC)initAudio();loadSfx();return 1;})()`);await init();
  await J(`(()=>{if(!${+(E.SQ||0)})for(const n of npcs){n.fireCd=1e9;n.alive=false;n.deadT=-1;n.pos.set(0,-60,0);n.m.root.visible=n.m.sh.visible=false;}else for(const n of npcs)n.fireCd=1e9;G.pending=[{t:1e9}];G.spawnT=1e9;P.invuln=1e9;return 1;})()`);
  for(let i=0;i<80;i++){if(await J("EV.raw&&ARM.lp&&Object.keys(EV.v).length>8&&VTanks.size>0&&(typeof GR==='undefined'||GR.ok)"))break;await step(1);await X.S(250);}
  await J("(()=>{evNeed('all');for(const t in EVK)evNeed(t);if(window.asNeed||typeof asNeed==='function')for(const t in ASG)asNeed(t);return 1;})()");for(let i=0;i<40;i++){await X.S(300);if(await J("typeof AS==='undefined'||AS.raw&&!AS.n"))break;}if(E.WX)await J(`(()=>{setWeather('${E.WX}');return 1;})()`);
  const at=E.AT?E.AT.split(',').map(Number):null;
  if(K==='foot')await J(`(()=>{const q=${JSON.stringify(at)}||(GRIDMAP[MAPTYPE]?[RW/2-2,BS+4,0]:[P.pos.x,P.pos.z,0]);if(VEH.cur)vehToggle();VEH.list.forEach((o,i)=>{if(Math.hypot(o.pos.x-q[0],o.pos.z-q[1])<60)o.pos.z=q[1]-90-i*9;});P.pos.set(q[0],floorAt(q[0],q[1]),q[1]);P.vel.set(0,0,0);P.yaw=q[2]||0;P.pitch=-.08;return 1;})()`);
  else{await J(`(()=>{if(VEH.cur)vehToggle();const v=window.LV=VEH.list.find(q=>q.kind==='${K}'),Q=${JSON.stringify(at)}||(GRIDMAP[MAPTYPE]?[RW/2-2,BS+4,0]:[v.pos.x,v.pos.z,0]);VEH.list.forEach((o,i)=>{if(o!==v&&Math.hypot(o.pos.x-Q[0],o.pos.z-Q[1])<60)o.pos.z=Q[1]-90-i*9;});v.pos.set(Q[0],floorAt(Q[0],Q[1]),Q[1]);v.yaw=v.turYaw=Q[2]||0;v.spd=0;v.maxhp=v.hp=1e6;P.yaw=v.yaw;P.pitch=-.12;P.pos.set(v.pos.x+VKD['${K}'].hw+1.2,v.pos.y,v.pos.z);P.vel.set(0,0,0);return 1;})()`);await step(3);await J('(()=>{vehToggle();return 1;})()');await step(3);}
  for(const q of (E.PRE||'').split(';;').filter(Boolean))if(/^\d+$/.test(q))await step(+q);else await J(`(()=>{${q};return 1;})()`);
  if(+(E.FP||0))await J('(()=>{fpvToggle();return 1;})()');
  if(vid){fs.rmSync(TMP,{recursive:true,force:true});fs.mkdirSync(TMP);await p.addStyleTag({content:(E.HUD?'':'.hud,')+'#touchUI,#vignette{display:none!important}'});let k=0;await p.exposeFunction('__grab',async()=>{await p.screenshot({path:`${TMP}/f_${String(k++).padStart(5,'0')}.jpg`,type:'jpeg',quality:88,timeout:120000});});}
  const S=[];{let t=0;for(const q of (E.S||'2:0,0').split(';')){const [d,xy]=q.split(':'),[x,y,yw]=(xy||'0,0').split(',').map(Number);S.push([t,t+ +d,x||0,y||0,yw||0]);t+= +d;}}
  const T0=Date.now(),JQ=(E.JS||'').split(';;').filter(Boolean).map(q=>{const i=q.indexOf(':');return `[${+q.slice(0,i)},()=>{${q.slice(i+1)}}]`;}).join(',');
  const r=await p.evaluate(a=>__vr.ev_('window.__a='+JSON.stringify(a)+`;(async()=>{const {S,FPS,VF,warm,n,vid,only,mute,K,cam}=__a,A=AC,sus=OfflineAudioContext.prototype.suspend.bind(A),rsm=OfflineAudioContext.prototype.resume.bind(A),LG=[],TL=[];
   const ro=only?new RegExp(only):null,rm=mute?new RegExp(mute):null;window.OKF=(nm,o)=>{if(ro&&!ro.test(nm)||rm&&rm.test(nm))return false;LG.push([+A.currentTime.toFixed(3),nm,+(((o||{}).gain)==null?1:o.gain).toFixed(3),+((o||{}).rate||1).toFixed(3)]);return true;};
   let sx=0,sy=0;window.STK=[0,0];coStick=()=>STK;if(cam)window.OKC=c=>{const q=K==='foot'?P.pos:LV.pos,y=K==='foot'?window.__y0:LV.yaw,s=Math.sin(y),k=Math.cos(y);c.position.set(q.x-s*cam[2]+k*cam[0],(cam[5]?q.y:groundY(q.x,q.z))+cam[1],q.z-k*cam[2]-s*cam[0]);c.lookAt(q.x,q.y+cam[3],q.z);if(cam[4]){c.fov=cam[4];c.updateProjectionMatrix();}};window.__y0=P.yaw;
   const nF=Math.round((n+warm)*FPS),JQ=[${a.JQ}];let i=0,ft=0;const go=async()=>{const t=i/FPS-warm;while(JQ.length&&t>=JQ[0][0])JQ.shift()[1]();let s=S[0];for(const q of S)if(t>=q[0])s=q;const on=t>=0&&t<n;STK[0]=on?s[2]:0;STK[1]=on?s[3]:0;if(K==='foot'){joy.id=on&&(s[2]||s[3])?1:null;joy.vx=STK[0];joy.vy=-STK[1];P.yaw+=on?s[4]/FPS:0;const w=window.OKP&&OKP[0];if(w&&on){const x=w.x-P.pos.x,z=w.z-P.pos.z;if(Math.hypot(x,z)<.35)OKP.shift();else P.yaw=Math.atan2(x,z);}}else if(!cam)P.yaw+=(LV.yaw-P.yaw)*.04;
     window.__draw=false;if(BGM.g)bgmTick();frame(lastT+1000/FPS);const v=K==='foot'?P:LV;TL.push(K==='foot'?[+t.toFixed(3),+Math.hypot(P.vel.x,P.vel.z).toFixed(2),+P.pos.x.toFixed(2),+P.pos.y.toFixed(2),+P.pos.z.toFixed(2),P.onGround?1:0]:[+t.toFixed(3),+v.spd.toFixed(2),+v.pos.x.toFixed(2),+v.pos.z.toFixed(2),+v.yaw.toFixed(3),+(v.thr||0).toFixed(2)]);
     if(vid&&t>=0&&t*VF>=ft){ft++;window.__draw=true;const r0=lastT;frame(lastT+.001);window.__draw=false;await window.__grab();}};
   const next=()=>{if(i>=nF)return;const t=(i+1)/FPS;if(t>=n+warm-.004)return;sus(t).then(async()=>{i++;try{await go();}catch(e){console.error('okuon',e);}next();rsm();});};
   next();const b=await A.startRendering(),L=b.getChannelData(0),R=b.getChannelData(1),o=Math.round(warm*44100),m=b.length-o,q=new Int16Array(m*2);for(let j=0;j<m;j++){q[j*2]=Math.max(-1,Math.min(1,L[o+j]))*32767;q[j*2+1]=Math.max(-1,Math.min(1,R[o+j]))*32767;}
   const u=new Uint8Array(q.buffer);let z='';for(let j=0;j<u.length;j+=32768)z+=String.fromCharCode.apply(null,u.subarray(j,j+32768));return JSON.stringify({w:btoa(z),LG:LG.filter(q=>q[0]>=warm).map(q=>[+(q[0]-warm).toFixed(3),...q.slice(1)]),TL,err:frame.err?String(frame.err.stack).slice(0,300):0});})()`),{S,FPS,VF,warm,n,vid,only:E.ONLY||'',mute:E.MUTE||'',K,JQ,cam:E.CAM?E.CAM.split(',').map(Number):null});
  const q=JSON.parse(r),d=Buffer.from(q.w,'base64'),h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+d.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(44100,24);h.writeUInt32LE(44100*4,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(d.length,40);
  const wav=vid?out.replace(/mp4$/,'wav'):out;fs.writeFileSync(wav,Buffer.concat([h,d]));if(E.TEL)fs.writeFileSync(E.TEL,JSON.stringify({log:q.LG,tel:q.TL}));
  if(vid){execFileSync('ffmpeg',['-y','-v','error','-framerate',String(VF),'-i',`${TMP}/f_%05d.jpg`,'-i',wav,'-c:v','libx264','-pix_fmt','yuv420p','-crf','23','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out]);fs.rmSync(TMP,{recursive:true,force:true});}
  const c={};for(const g of q.LG)c[g[1]]=(c[g[1]]||0)+1;console.log(out,'録った秒',n,'かかった秒',((Date.now()-T0)/1000).toFixed(1),'鳴った音',Object.entries(c).map(g=>g.join('×')).join(' ')||'なし','err',q.err);if(E.LOG)for(const g of q.LG)console.log(g.join(' '));
}
