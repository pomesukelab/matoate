// 作戦を何回も始めて、使うメモリが増え続けないか（形と絵の GPU の量、JS の量）
import {l,waitPlay} from './lib.mjs';const {ev,S,st,errs}=X;
await ev(()=>{const g=__vr.renderer.getContext(),L=window.LK={b:new Map(),t:new Map(),cb:{},ct:{}};const o=k=>g[k].bind(g);
 const bb=o('bindBuffer'),bd=o('bufferData'),db=o('deleteBuffer'),bt=o('bindTexture'),dt=o('deleteTexture'),ti=o('texImage2D'),ts=o('texStorage2D'),t3=o('texStorage3D');let cur={},ct={};
 g.bindBuffer=(t,b)=>{cur[t]=b;bb(t,b);};g.bufferData=(t,...a)=>{const n=typeof a[0]==='number'?a[0]:a[0]?a[0].byteLength:0;if(cur[t])L.b.set(cur[t],n);bd(t,...a);};g.deleteBuffer=b=>{L.b.delete(b);db(b);};
 g.bindTexture=(t,x)=>{ct[t]=x;bt(t,x);};g.deleteTexture=x=>{L.t.delete(x);dt(x);};g.texImage2D=(...a)=>{const T=a[0]>=34069&&a[0]<=34074?34067:a[0],i=a[a.length-1];const w=a.length===9?a[3]:i&&i.width,h=a.length===9?a[4]:i&&i.height;if(ct[T]&&a[1]===0)L.t.set(ct[T],Math.max(L.t.get(ct[T])||0,(w||0)*(h||0)*4*(T===34067?6:1)));ti(...a);};});
const rep=async n=>console.log(n,await ev(()=>{const s=m=>{let t=0;for(const v of m.values())t+=v;return t>>20;};if(window.gc)gc();return '形 '+LK.b.size+' 個 '+s(LK.b)+'MB 絵 '+LK.t.size+' 枚 '+s(LK.t)+'MB JS '+(performance.memory.usedJSHeapSize>>20)+'MB info '+JSON.stringify(__vr.renderer.info.memory)+' 計算式 '+__vr.renderer.info.programs.length+' 場面の子 '+__vr.scene.children.length;}));
for(const m of (process.env.ML||'1,1,2,1,2,1').split(',').map(Number)){await ev(m=>{__vr.VRstart(m);},m);await waitPlay();await S(1500);await rep('作戦 '+m);}
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
