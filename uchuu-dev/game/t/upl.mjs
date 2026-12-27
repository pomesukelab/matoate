// 遊んでいる途中に GPU へ送る量（1 コマあたり）を調べる。大きいと一瞬止まる
import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,btn,errs}=X;
await ev(()=>{const g=__vr.renderer.getContext(),U=window.UP={b:0,t:0,n:0,log:[],f:0,big:[]};const w=(k,f)=>{const o=g[k].bind(g);g[k]=(...a)=>{f(a);return o(...a);};};
 w('bufferData',a=>{const n=typeof a[1]==='number'?a[1]:a[1]?a[1].byteLength:0;U.b+=n;U.n++;if(n>2e5&&U.on)U.big.push([U.f,n>>10,new Error().stack.split('\n').slice(3,14).map(s=>(s.match(/at (\S+)/)||[])[1]).filter(s=>s&&!/^(updateBuffer|Object|update|WebGL|render)/.test(s)).slice(0,4).join('<')]);});
 w('bufferSubData',a=>{U.b+=a[4]?a[4]*(a[2].BYTES_PER_ELEMENT||1):a[2].byteLength||0;});
 for(const k of ['texImage2D','texSubImage2D','texImage3D','texSubImage3D'])w(k,a=>{const i=a[a.length-1];U.t+=i&&i.width?i.width*i.height*4:i&&i.byteLength||0;});
 });
await ev(m=>{__vr.VRstart(m);},+(process.env.ML||1));await waitPlay();
await ev(()=>{const U=UP,v=__vr;U.on=true;v.P.maxhp=v.P.hp=1e6;let last=v.VR.fn;const tick=()=>{if(v.VR.fn!==last){last=v.VR.fn;U.log.push([U.b>>10,U.t>>10,U.n]);U.b=U.t=U.n=0;U.f++;if(window.WALK){v.P.pos.x-=Math.sin(WALK.a)*WALK.v;v.P.pos.z-=Math.cos(WALK.a)*WALK.v;}}setTimeout(tick,0);};tick();});
await S(3000);const rep=async n=>console.log(n,await ev(()=>{const L=UP.log.splice(0),s=L.slice().sort((a,b)=>b[0]+b[1]-a[0]-a[1]);const r=L.length+' コマ、平均 '+(L.reduce((a,b)=>a+b[0]+b[1],0)/Math.max(1,L.length)|0)+'KB、大きい順(形KB,絵KB,回数) '+s.slice(0,8).map(x=>x.join(',')).join(' | ');const b=UP.big.splice(0);return r+'\n     '+b.slice(0,12).map(x=>x.join(' ')).join('\n     ');}));
await rep('止まって');for(let i=0;i<5;i++){await ev(y=>dev.quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2)),i*1.25);await S(900);}await rep('見回す');
await ev(()=>{dev.quaternion.set(0,0,0,1);window.WALK={a:__vr.VR.yaw,v:.9};});await S(12000);await rep('前へ 0.9m/コマ');await ev(()=>{WALK.a+=1.57;});await S(12000);await rep('右へ');
console.log(await ev(()=>{let n=0,b=0,nu=0,bu=0;const R=__vr.renderer;for(const c of __vr.VW.cells.values())for(const m of c.ms){let s=0;const G=m.geometry;for(const k in G.attributes)s+=G.attributes[k].array.byteLength;if(G.index)s+=G.index.array.byteLength;n++;b+=s;}return '区画の形 '+n+' 個 '+(b>>20)+'MB 区画 '+__vr.VW.cells.size;}));
