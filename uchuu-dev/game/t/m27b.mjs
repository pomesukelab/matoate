// 27 番の好きな場面を撮る。V='名前:自分x,y,z:向き,上向き:山z(または -):秒:段階' を ; で並べる
import fs from 'fs';const {p,ev,S,errs}=X,E=process.env,SH=E.SH||'/tmp/sh/';fs.mkdirSync(SH,{recursive:true});
const J=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
await J(`(()=>{renderer.setAnimationLoop(null);const r=REALX.render.bind(REALX);window.G26={r,draw:false};REALX.render=()=>{if(G26.draw)r();};
 window.STEP=(sec,f)=>{const n=Math.max(1,Math.round(sec*30));for(let i=0;i<n;i++){if(f&&f()===false)return i;frame(lastT+1000/30);if(frame.err){const e=frame.err;frame.err=null;throw e;}}return n;};return 1;})()`);
for(let i=0;i<120&&!await J('M26.ld===2');i++)await S(500);
await J('(()=>{for(const n of npcs)n.hp=n.maxhp=9999;G.bannerT=0;return 1;})()');
if(E.HUD==='0')await p.addStyleTag({content:'body>*:not(canvas):not(#c):not(#view){visibility:hidden!important}canvas{visibility:visible!important}'});
const pic=()=>J('(()=>{G26.draw=true;try{frame(lastT+1);}finally{G26.draw=false;}return 1;})()');
for(const q of E.V.split(';')){const [n,a,b,m,t,ph]=q.split(':'),A=a.split(',').map(Number),B=b.split(',').map(Number);
 if(m&&m!=='-')await J(`(()=>{const o=M26.o,v=${JSON.stringify(m.split(',').map(Number))};if(v.length>1)nuPlace(o,v[0],v[1],v[2]||0,0);else nuPlace(o,KO().hw.cx,v[0],0,0);return 1;})()`);
 if(ph)await J(`(()=>{${ph};return 1;})()`);
 await p.evaluate(([A,B,t])=>STEP(t,()=>{__vr.ev_(`(()=>{P.invuln=1;P.hp=200;P.pos.set(${A.join(',')});P.vel&&P.vel.set(0,0,0);P.yaw=${B[0]};P.pitch=${B[1]};return 1;})()`);}),[A,B,+t||1]);
 for(let i=0;i<8;i++)await pic();await S(150);await p.screenshot({path:SH+'b_'+n+'.jpg',type:'jpeg',quality:92});
 console.log('撮った',n,JSON.stringify(await J('JSON.stringify([SK.ph,+SK.T.toFixed(1),M26.o.pos.z.toFixed(0),P.pos.x.toFixed(1),P.pos.y.toFixed(1),P.pos.z.toFixed(1),camera.position.toArray().map(x=>+x.toFixed(1))])')));}
const er=[...new Set(errs)].filter(e=>!/ERR_FAILED/.test(e));if(er.length)console.log('誤り',er.slice(0,4).join('\n'));
