// まとめた形と、部品のままの形の見え方を比べる（スマホ 1 人）。左＝まとめた形、右＝部品のまま
const {p,ev,S,shot,view}=X;for(let i=0;i<60;i++){if(await ev(()=>__vr.VTanks_.size)===4)break;await S(1000);}
await ev(()=>{__vr.P.invuln=1e9;__vr.G_.pending=[{type:'ant',n:1,t:99999}];__vr.G_.bannerT=0;});await S(1500);await ev(()=>__vr.fpvToggle_());await S(500);
for(const k of ['scout','apc','mlrs','tank']){await ev(k=>{const v=__vr,t=window.LV=v.VEH.list.find(q=>q.kind===k),a=t.yaw+(k==='mlrs'?-.7:.7),r=+(process.env.R||(k==='scout'?6:8.5));v.P.pos.set(t.pos.x-Math.sin(a)*r,t.pos.y,t.pos.z-Math.cos(a)*r);v.P.vel.set(0,0,0);},k);const y=await ev(()=>Math.atan2(LV.pos.x-__vr.P.pos.x,LV.pos.z-__vr.P.pos.z));await view(y,-.03);await S(1500);
  for(const f of [0,1]){await ev(f=>{const T=__vr.VTanks_.get(LV);window.__force=f;const c=T.constructor.prototype;if(f){if(T.unpark){T.__p=T.park;T.park=()=>T.unpark();}T.G.forEach(m=>{m.__u=1;Object.defineProperty(m,'use',{get:()=>true,set(){},configurable:true});});}else{if(T.__p){delete T.park;}T.G.forEach(m=>{delete m.use;m.use=false;});}},f);await S(900);await shot('z_'+k+f);}
  await ev(()=>{const T=__vr.VTanks_.get(LV);delete T.park;T.G.forEach(m=>{delete m.use;m.use=false;});});}
