// 戦車の音を、時間を進めて書き出す（OfflineAudioContext）。止まっている 2 秒 → 全開 6 秒 → 離す 3 秒
import fs from 'fs';import {l,waitPlay} from './lib.mjs';const {ev,S,errs}=X;
const r=await ev(async()=>{const v=__vr,sr=24000,D=11,o=new OfflineAudioContext(1,sr*D,sr),m=o.createGain();m.connect(o.destination);const nb=o.createBuffer(1,sr*2,sr),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;const old=v.setAC(o,m,nb),sn=v.TK.snd;v.TK.snd=null;v.tkSound(true);const V={spd:0,wy:0,thr:0};
 for(let k=0;k<D*20;k++){const t=k/20;if(t<.02)v.tkSnd(V,.05,0);else o.suspend(t).then(()=>{v.setAC(o,m,nb);V.thr=t>2&&t<8?1:0;V.spd+=((V.thr?11:0)-V.spd)*.05/(V.thr?2.4:1.2);v.tkSnd(V,.05,0);o.resume();});}
 const b=await o.startRendering();v.TK.snd=sn;v.setAC(...old);const d=b.getChannelData(0),q=new Int16Array(d.length);let pk=0;for(let i=0;i<d.length;i++){pk=Math.max(pk,Math.abs(d[i]));q[i]=Math.max(-1,Math.min(1,d[i]*.5))*32767;}let s='';const u=new Uint8Array(q.buffer);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return [pk,sr,btoa(s)];});
fs.writeFileSync(process.env.OUT||'/tmp/tk.raw',Buffer.from(r[2],'base64'));console.log('最大',r[0],'sr',r[1]);
