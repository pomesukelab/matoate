// 33 番を rgplay.mjs で遊ばせるときに、灯りの開け閉めを足す：PRE="$(cat m33pre.js)" ML=32 MAX=560 LO=HR+ST node rgplay.mjs
window.Q33={w:0,c:0,sw:0,log:[],nt:0,fd:0};const f0=m33Foe;m33Foe=function(L){const k=f0(L);Q33.fd+=k;return k;};
BOT.mz=()=>{const S=SK,v=S.v,q=Q33;if(!M33B.up||G.state!=='playing')return;const dt=1/30,L=enemies.filter(e=>!e.dead&&!e.gone26),run=L.filter(e=>e.run===m33Run);if(S.T<.1){q.w=q.c=q.sw=q.nt=q.fd=0;q.log=[];}
 const no=M33B.C.reduce((a,K)=>a+K.no,0),bad=run.filter(e=>e.m33<2&&Math.hypot(e.pos.x-250,e.pos.z+132)<90).length,lost=run.filter(e=>e.m33===2&&e.t33>3).length,ag=L.length-run.length;q.c+=dt;
 if(q.c>2&&S.ph<3){if(!v.on&&!v.fin&&S.T>12&&ag+lost<(window.LIM33||4)){S.D.sing();q.sw++;q.c=0;}else if(v.on&&(v.fin||no>12&&bad>5)){S.D.sing();q.sw++;q.c=0;}}
 if(S.T>q.nt){q.nt+=60;q.log.push(v.n);}};
const r0=BOT.res;BOT.res=t=>{const r=r0(t),v=SK.v||{};r.lo+=' 人'+v.n+' 終わり'+v.fin+' 点灯'+Math.round(v.lt)+'秒 切'+Q33.sw+' 出た'+Q33.fd+' 1分ごと'+Q33.log.join('/');return r;};
