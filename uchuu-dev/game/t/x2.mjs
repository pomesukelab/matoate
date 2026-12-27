// 車両 3 台の見え方（スマホ）：出撃した所、三人称、一人称、機銃
const {p,ev,S,shot,view}=X;for(let i=0;i<60;i++){if(await ev(()=>__vr.VTanks_.size)===4)break;await S(1000);}
await ev(()=>{__vr.P.invuln=1e9;__vr.G.pending=[{type:'ant',n:1,t:99999}];__vr.G.bannerT=0;});await S(2500);if((process.env.K||'').includes('start')||!process.env.K){await view(Math.PI*.25,-.12);await S(1500);await shot('x_start');}
for(const k of (process.env.K||'scout,apc,mlrs').split(',')){if(k==='start')continue;await ev(k=>{const v=__vr,t=v.VEH.list.find(q=>q.kind===k);window.LV=t;const s=__vr.VKD[k].hw+1.2;v.P.pos.set(t.pos.x+Math.cos(t.yaw)*s,t.pos.y,t.pos.z-Math.sin(t.yaw)*s);v.P.vel.set(0,0,0);},k);await S(600);await ev(()=>__vr.vehToggle_());await S(500);const y=await ev(()=>LV.yaw);
  if(k==='scout'){await ev(()=>__vr.swap_());await S(400);}
  await view(y+.5,-.08);await S(1500);await shot('x_'+k+'_3');await ev(()=>__vr.fpvToggle_());await view(y+(k==='mlrs'?.1:0),k==='scout'?-.16:-.06);await S(1500);await shot('x_'+k+'_1');
  await ev(()=>__vr.swap_());await S(300);await view(y+(k==='apc'?Math.PI*.8:.3),-.08);await S(1700);await shot('x_'+k+'_m1');await ev(()=>__vr.fpvToggle_());await S(1200);await shot('x_'+k+'_m3');await ev(()=>__vr.vehToggle_());await S(300);}
