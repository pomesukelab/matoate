// 三人称の見え方をそろえる：4台、主な席、まっすぐ前
const {p,ev,S,shot,view}=X;for(let i=0;i<60;i++){if(await ev(()=>__vr.VTanks_.size)===4)break;await S(1000);}
await ev(()=>{__vr.P.invuln=1e9;__vr.G.pending=[{type:'ant',n:1,t:99999}];__vr.G.bannerT=0;});await S(1500);
for(const k of (process.env.K||'tank,scout,apc,mlrs').split(',')){await ev(k=>{const v=__vr,t=v.VEH.list.find(q=>q.kind===k);window.LV=t;const s=__vr.VKD[k].hw+1.2;v.P.pos.set(t.pos.x+Math.cos(t.yaw)*s,t.pos.y,t.pos.z-Math.sin(t.yaw)*s);v.P.vel.set(0,0,0);},k);await S(600);await ev(()=>__vr.vehToggle_());await S(400);const y=await ev(()=>LV.yaw);
  if(k==='scout'){await ev(()=>__vr.swap_());await S(300);}await view(y+(+process.env.Y||0),+(process.env.PT||-.05));await S(1700);await shot('y_'+k);await ev(()=>__vr.vehToggle_());await S(300);}
