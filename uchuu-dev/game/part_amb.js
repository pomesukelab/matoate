// ================= 地図ごとの環境音（風、葉ずれ、川、波、鳥、かえる、しずく、遠くのサイレン） =================
// 音の作り方は asset/snd/kankyo_snd.py（全部、計算で作った音。fp/x/amb.bin）。いまの地図で使う分だけ広げ、地図が変わったら捨てる。
// 鳥や虫は、近くで銃声や爆発がすると鳴きやみ、静かになってしばらくすると、また鳴きはじめる（AMB.loud は、最後に大きな音がした時刻）
const AMB={b:null,h:null,o:0,ld:0,key:'',P:null,L:{},E:[],n:0,loud:-99,q:0,rn:null,dec:new Set(),sir:false};
function ambLoud(n,g){if(g>.13&&AC&&(n[0]==='a'?n[1]==='r'||n[1]==='_':n.startsWith('boom')||n==='rl'||n==='sr'||n==='sg'))AMB.loud=AC.currentTime;}
// つづけて鳴る音 [名前, 大きさ, 速さ, 場所, 遠さの半分]　ときどき鳴る音 [名前（どれか）, 大きさ, 平均の間（秒）, 近さ, 遠さ, 高さ, 静かなときだけ, 届く遠さ]
function ambPlan(m,w){const nt=w==='night',dk=w==='dusk',B=[],E=[],cry=(n,g,t,a,b,h,r)=>E.push([n,g,t,a,b,h,1,r||40]),far=(n,g,t,a,b)=>E.push([n,g,t,a,b,20,0,90]);
  const sea=()=>[BX_+5,0,clamp(P.pos.z,ORG,BX_)],riv=()=>[riverX(P.pos.z),groundY(riverX(P.pos.z),P.pos.z),P.pos.z];
  if(m==='underground'&&CAVE&&CAVE.cw)return cwAmb(B,E);if(m==='underground'){B.push(['caveL',.17,1]);for(const [n,t] of [['dr1',4],['dr2',7],['dr3',5.5]])E.push([[n],.34,t,4,26,5,0,16]);return {B,E};}
  if(w==='rain')B.push(['rainL',.21,1]);
  if(m==='suburb'){B.push(['windL',nt?.07:.10,1]);if(nt||dk)B.push(['frogL',nt?.17:.09,1]);if(nt)B.push(['bugL',.05,1]);else B.push(['leafL',.13,1]);
    if(nt)cry(['owl'],.5,30,40,110,12);else if(dk){cry(['ka1','ka2'],.6,15,50,130,18);cry(['hyo'],.4,34,25,60,8);}else{cry(['sz1','sz2'],.42,6.5,9,34,6);cry(['ug1','ug2'],.62,27,40,95,7);cry(['hyo'],.45,24,22,60,8);cry(['ka2'],.5,48,60,130,20);}}
  else if(m==='city'||m==='highrise'){B.push(['windL',m==='highrise'?.19:.13,m==='highrise'?1.12:1]);if(!nt&&w!=='rain'){cry(['ka1','ka2'],.55,dk?16:33,45,120,26);if(!dk)cry(['sz1','sz2'],.38,13,12,36,6);}far(['far'],1,26,190,320);far(['pipo'],.36,58,200,300);}
  else if(m==='port'){B.push(['seaL',.38,1,sea,26],['windL',.13,1]);cry(['um1','um2'],.6,10,28,95,20);cry(['tob'],.5,44,50,120,34);far(['horn'],.8,62,260,380);far(['far'],.9,40,200,320);}
  else if(m==='forest'){B.push(['leafL',dk||nt?.17:.23,1],['windL',.07,1]);if(nt){B.push(['bugL',.06,1]);cry(['owl'],.5,22,35,95,10);}else if(dk){B.push(['bugL',.03,1]);cry(['owl'],.55,17,35,95,10);cry(['ka1'],.45,36,60,130,22);}else{cry(['ug1','ug2'],.66,16,28,90,8);cry(['hyo'],.42,23,20,60,9);cry(['sz1','sz2'],.32,15,12,36,7);cry(['tob'],.4,52,60,130,40);}}
  else if(m==='gorge'){B.push(['rivL',.40,1,riv,20],['windL',.14,1.05],['leafL',.07,1]);cry(['tob'],.45,19,45,120,42);cry(['ug1','ug2'],.6,29,35,95,10);cry(['hyo'],.36,34,24,60,9);}
  return {B,E,sir:!!GRIDMAP[m]&&!nt,wng:!nt&&w!=='rain'};}
async function ambLoad(){if(AMB.ld||!AC)return;AMB.ld=1;try{const b=await fetch('fp/x/amb.bin').then(r=>{if(!r.ok)throw new Error('amb');return r.arrayBuffer();}),n=new DataView(b).getUint32(0,true);AMB.h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));AMB.o=4+n;AMB.b=b;}catch(e){console.warn('環境音',e);setTimeout(()=>{AMB.ld=0;},20000);}}
function ambGet(k){const b=SFX.buf['m_'+k];if(b)return b;const h=AMB.h[k];if(!h||AMB.dec.has(k))return null;AMB.dec.add(k);const key=AMB.key;
  AC.decodeAudioData(h[3]?h[3].slice(h[0],h[0]+h[1]):AMB.b.slice(AMB.o+h[0],AMB.o+h[0]+h[1]),q=>{AMB.dec.delete(k);if(AMB.key!==key&&!ambUses(k))return;SFX.buf['m_'+k]=q;const c=q.getChannelData(0);let i=0;for(;i<Math.min(c.length,6000);i++)if(Math.abs(c[i])>.004)break;SFX.off['m_'+k]=Math.max(0,i-6)/q.sampleRate;},()=>{});return null;}
const ambUses=k=>!!AMB.P&&(AMB.P.B.some(b=>b[0]===k)||AMB.P.E.some(e=>e[0].includes(k))||k==='siren'&&AMB.P.sir||k==='wng'&&AMB.P.wng);
function ambStop(k,t){const q=AMB.L[k];if(!q)return;q.g.gain.setTargetAtTime(0,AC.currentTime,t);try{q.s.stop(AC.currentTime+t*6);}catch(e){}delete AMB.L[k];}
function ambSet(key){AMB.key=key;const [m,w]=key.split('/');AMB.P=key?ambPlan(m,w):null;for(const k in AMB.L)ambStop(k,.4);for(const k in SFX.buf)if(k.startsWith('m_')&&!ambUses(k.slice(2)))delete SFX.buf[k];
  AMB.E=AMB.P?AMB.P.E.map(e=>AC.currentTime+3+Math.random()*e[2]):[];AMB.sir=!!AMB.P&&AMB.P.sir&&!(G.wave>0)&&G.time<6;AMB.loud=-99;}
// 1 秒に数回だけ見る（毎コマはいらない）
function ambTick(){if(++AMB.n<12)return;AMB.n=0;if(!AC||AC.state!=='running')return;const on=G.state==='playing'&&!G.cleared,T=AC.currentTime;
  if(!on){for(const k in AMB.L)AMB.L[k].g.gain.setTargetAtTime(0,T,.5);if(G.state!=='paused'&&G.state!=='playing'&&AMB.key)ambSet('');return;}
  if(!AMB.b){ambLoad();return;}const key=MAPTYPE+'/'+(MISSION_WEATHER[stageIdx]||'clear')+'/'+stageIdx;if(key!==AMB.key||G.time<AMB.t)ambSet(key);AMB.t=G.time;
  if(AMB.P.wng)ambGet('wng');const A=AMB.P,L=VR.on?camera.position:P.pos;const hs=M26.on&&M26.ph>0;AMB.q=hs?0:clamp((T-AMB.loud-7)/8,0,1); // 作戦 26 は、群れが来たら虫もふくろうも黙る（無線の「虫の声が、しません」）
  for(const [k,g,r,f,ref] of A.B){const b=ambGet(k);if(!b)continue;let q=AMB.L[k];
    if(!q){const s=AC.createBufferSource(),v=AC.createGain(),o=(SFX.off['m_'+k]||0)+.1;s.buffer=b;s.loop=true;s.loopStart=o;s.loopEnd=o+(AMB.h[k][2]||b.duration-.2);s.playbackRate.value=r||1;v.gain.value=0;let p=null,z=s;if(f){z=AC.createBiquadFilter();z.type='lowpass';z.frequency.value=9000;s.connect(z);if(AC.createStereoPanner)p=AC.createStereoPanner();}
      z.connect(v);if(p){v.connect(p);p.connect(sfxBus());}else v.connect(sfxBus());s.start(T,o+Math.random()*(s.loopEnd-s.loopStart));q=AMB.L[k]={s,g:v,p,z};}
    let a=1;if(f){const [x,y,z]=f(),dx=x-L.x,dz=z-L.z,d=Math.hypot(dx,(y-L.y)*.7,dz);a=1/(1+Math.max(0,d-8)/ref);q.z.frequency.setTargetAtTime(clamp(12000-d*110,700,12000),T,.4);if(q.p){let e=P.yaw;if(VR.on){camera.getWorldDirection(_v1);e=Math.atan2(_v1.x,_v1.z);}q.p.pan.setTargetAtTime(d>1?clamp((dx*-Math.cos(e)+dz*Math.sin(e))/d,-1,1)*.7*Math.min(1,d/12):0,T,.2);}}
    q.g.gain.setTargetAtTime(g*a*(k==='frogL'||k==='bugL'?AMB.q:hs?.45:1),T,k==='frogL'||k==='bugL'?1.2:.7);if(k==='rainL'&&AMB.rn)AMB.rn.gain.setTargetAtTime(0,T,.8);}
  if(AMB.sir&&G.time>1.5&&ambGet('siren')){AMB.sir=false;A.sir=false;const e=Math.random()*6.28;playAt('m_siren',new V3(L.x+Math.cos(e)*190,30,L.z+Math.sin(e)*190),{gain:.6,ref:95});}
  A.E.forEach((e,i)=>{if(T<AMB.E[i])return;AMB.E[i]=T+e[2]*(.45+Math.random()*1.1);const k=e[0][Math.random()*e[0].length|0];if(!ambGet(k)||(e[6]&&(AMB.q<.6||ambFoe(L))))return;
    const an=Math.random()*6.28,d=e[3]+Math.random()*(e[4]-e[3]);playAt('m_'+k,new V3(L.x+Math.cos(an)*d,L.y+e[5]*(.6+Math.random()*.6),L.z+Math.sin(an)*d),{gain:e[1]*(.75+Math.random()*.35),ref:e[7],rate:.96+Math.random()*.08});});}
// 鳥が飛び立つ羽音（part_bird.js から）
function ambBird(x,y,z,g){if(AC&&AMB.b&&ambGet('wng'))playAt('m_wng',new V3(x,y,z),{gain:.75*g,ref:16,rate:.92+Math.random()*.2});}
function ambFoe(L){for(const e of enemies)if(!e.dead&&e.aggro!==false&&Math.abs(e.pos.x-L.x)+Math.abs(e.pos.z-L.z)<75)return true;return false;} // そばに敵がいる間は、鳥は鳴かない
