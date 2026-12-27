// 音はすべて計算で作る
let C,out,rev,windG,windF;const N={};
const buf=(s,f)=>{const b=C.createBuffer(1,s*C.sampleRate|0,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=f(i/C.sampleRate,i);return b;};
export function start(){
  if(C){C.resume();return;}
  C=new (window.AudioContext||window.webkitAudioContext)();const lim=C.createDynamicsCompressor();lim.threshold.value=-3;lim.knee.value=3;lim.ratio.value=14;lim.attack.value=.004;lim.release.value=.18;out=C.createGain();out.gain.value=.85;out.connect(lim);lim.connect(C.destination);
  N.w=buf(2,()=>Math.random()*2-1);
  // 山にはね返る残響
  const ir=C.createBuffer(2,C.sampleRate*3.2|0,C.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<d.length;i++){const t=i/C.sampleRate;l+=((Math.random()*2-1)-l)*Math.max(.035,.5*Math.exp(-t*2.2));let e=Math.exp(-t*1.9)*.5;for(const[a,g] of[[.28+c*.03,1.3],[.62-c*.05,1],[1.15+c*.07,.6],[1.7,.4]])if(t>a)e+=g*Math.exp(-(t-a)*7);d[i]=l*e*Math.min(1,t*40);}}
  rev=C.createConvolver();rev.buffer=ir;const rg=C.createGain();rg.gain.value=.55;rev.connect(rg);rg.connect(out);
  const n=C.createBufferSource();n.buffer=N.w;n.loop=true;windF=C.createBiquadFilter();windF.type='bandpass';windF.frequency.value=320;windF.Q.value=.6;windG=C.createGain();windG.gain.value=.02;n.connect(windF);windF.connect(windG);windG.connect(out);n.start();
}
const env=(g,t,a,p,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);};
function nz(t,type,f,q,p,d,o={}){const s=C.createBufferSource();s.buffer=N.w;const F=C.createBiquadFilter();F.type=type;F.frequency.setValueAtTime(f,t);if(o.f2)F.frequency.exponentialRampToValueAtTime(o.f2,t+d);F.Q.value=q;const g=C.createGain();env(g,t,o.a||.001,p,d);s.connect(F);F.connect(g);g.connect(out);if(o.rev){const r=C.createGain();r.gain.value=o.rev;g.connect(r);r.connect(rev);}s.start(t,Math.random());s.stop(t+d+.1);}
function tone(t,f,p,d,o={}){const s=C.createOscillator();s.type=o.type||'sine';s.frequency.setValueAtTime(f,t);if(o.f2)s.frequency.exponentialRampToValueAtTime(o.f2,t+d);const g=C.createGain();env(g,t,o.a||.001,p,d);s.connect(g);g.connect(out);if(o.rev){const r=C.createGain();r.gain.value=o.rev;g.connect(r);r.connect(rev);}s.start(t);s.stop(t+d+.05);}
const on=f=>(...a)=>{if(C&&C.state==='running')f(C.currentTime,...a);};
// 銃声：空気を裂く音、火薬の破裂、腹に来る低い音、台と地面のひびき、山からのこだま、の順に重ねる
let clip;const drv=()=>{if(!clip){clip=C.createWaveShaper();const c=new Float32Array(2049);for(let i=0;i<2049;i++){const x=i/1024-1;c[i]=Math.tanh(x*3.2);}clip.curve=c;clip.oversample='2x';const g=C.createGain();g.gain.value=.8;clip.connect(g);g.connect(out);const r=C.createBiquadFilter();r.type='lowpass';r.frequency.value=700;clip.connect(r);const k=C.createGain();k.gain.value=1.1;r.connect(k);k.connect(rev);}return clip;};
function lay(t,type,f,f2,q,p,a,d,rate=1){const s=C.createBufferSource();s.buffer=N.w;s.playbackRate.value=rate;const F=C.createBiquadFilter();F.type=type;F.Q.value=q;F.frequency.setValueAtTime(f,t);F.frequency.exponentialRampToValueAtTime(f2,t+d);const g=C.createGain();env(g,t,a,p*4,d);s.connect(F);F.connect(g);g.connect(drv());s.start(t,Math.random());s.stop(t+d+.05);}
export const shot=on(t=>{const v=.93+Math.random()*.14;lay(t,'highpass',2600*v,1400,.4,1.1,.0006,.022);lay(t+.0015,'lowpass',7800*v,520,.5,1.5,.001,.095);lay(t+.006,'lowpass',1500*v,130,.9,1.35,.003,.30,.7);lay(t+.02,'bandpass',420*v,150,.7,.5,.01,.55,.6);
  tone(t+.002,118*v,1.6,.20,{f2:38});tone(t+.012,62,.7,.42,{f2:30,a:.006});nz(t+.03,'bandpass',3400,1.6,.10,.09,{a:.01});
  for(const[a,p,f] of[[.34,.20,900],[.71,.13,620],[1.22,.09,430],[1.95,.05,320]])nz(t+a*(.97+Math.random()*.06),'lowpass',f,.6,p,.5+a*.4,{a:.03+a*.03,f2:f*.35,rev:.5});});
export const far=on(t=>{const p=.05+Math.random()*.05,n=Math.random()<.4?2+(Math.random()*3|0):1;for(let i=0;i<n;i++)nz(t+i*(.5+Math.random()*.7),'lowpass',420,.6,p,.5,{a:.012,f2:110,rev:.9});});
const clk=(t,f,p)=>{nz(t,'bandpass',f,3,p,.03);tone(t,f*.7,p*.18,.05,{type:'triangle'});};
export const bolt=on(t=>{clk(t+.42,2100,.5);nz(t+.47,'bandpass',2600,1.2,.12,.12,{a:.04});clk(t+.6,1500,.6);nz(t+.76,'bandpass',2300,1.2,.12,.12,{a:.04});clk(t+.9,1900,.6);clk(t+1.0,2700,.45);});
export const brass=on(t=>{for(const[a,p] of[[.0,.09],[.13,.06],[.21,.035]]){tone(t+a,4100+Math.random()*500,p,.16);tone(t+a,6700,p*.6,.1);}});
export const reload=on(t=>{clk(t+.1,1300,.6);nz(t+.2,'bandpass',900,1,.15,.2,{a:.05});clk(t+1.1,900,.7);clk(t+1.2,1700,.6);clk(t+1.6,1500,.5);clk(t+1.8,2100,.6);});
export const empty=on(t=>clk(t,2400,.35));export const dial=on(t=>clk(t,3300,.2));export const ui=on(t=>tone(t,880,.08,.07,{type:'triangle'}));
export const steel=on((t,d)=>{const a=.34*Math.max(.3,1-d/1100),f=690*(.9+Math.random()*.06);for(const[m,p,l] of[[1,1,1.5],[2.32,.7,1.1],[3.86,.45,.7],[5.43,.3,.45],[1.012,.6,1.4]])tone(t,f*m,a*p*.5,l,{rev:.35});nz(t,'bandpass',2600,1,a,.05,{rev:.4});});
export const thud=on((t,d)=>{nz(t,'bandpass',2100,1,.10*Math.max(.2,1-d/700),.07);const a=.3*Math.max(.25,1-d/1000);nz(t,'lowpass',700,.7,a,.16,{f2:120,rev:.3});});
export const paper=on(t=>nz(t,'bandpass',1400,1.4,.12,.05));
export const beep=on((t,n=1,f=1050)=>{for(let i=0;i<n;i++)tone(t+i*.22,f,.14,.14,{type:'square',a:.004});});
export const heart=on(t=>{tone(t,52,.3,.12,{a:.01});tone(t+.17,46,.2,.12,{a:.01});});
export const breath=on((t,o)=>nz(t,'bandpass',o?900:1300,.9,.07,.55,{a:.2}));
export function wind(v){if(!C)return;const a=Math.abs(v);windG.gain.setTargetAtTime(.012+a*.013,C.currentTime,.5);windF.frequency.setTargetAtTime(260+a*70,C.currentTime,.5);}
let voice;export function say(s){try{if(!('speechSynthesis' in window)||localStorage.sgkVoice==='0')return;const S=speechSynthesis;voice??=S.getVoices().find(v=>/en[-_]US/.test(v.lang));const u=new SpeechSynthesisUtterance(s);u.lang='en-US';if(voice)u.voice=voice;u.rate=1.08;u.pitch=.8;u.volume=.9;S.cancel();S.speak(u);}catch(e){}}
