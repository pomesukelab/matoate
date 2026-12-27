// スマホ 1 人：戦車の一人称（運転席・機銃・のぞき込み）
const {p,ev,S,shot,view}=X;for(let i=0;i<40&&!await ev(()=>__vr.VTanks_.size);i++)await S(500);
await ev(()=>{const v=__vr,t=v.VEH.list[0].pos;v.P.pos.set(t.x+3,t.y,t.z);v.P.invuln=1e9;if(!v.TP_.sk)return;v.fpvToggle_();});await S(900);await ev(()=>__vr.vehToggle_());await view(.35,-.05);await S(6000);
console.log(await ev(()=>JSON.stringify({cur:!!__vr.VEH.cur,vt:__vr.VTanks_.size,sw:document.querySelector('#bSwap').textContent,cam:__vr.camera.position.toArray().map(x=>+x.toFixed(2)),tk:__vr.VEH.list[0].pos,pv:__vr.player_.visible,am:document.querySelector('#ammo')?.textContent})));await shot('ft_0');
await ev(()=>{__vr.G.zoom=true;});await S(2500);await shot('ft_1');await ev(()=>{__vr.G.zoom=false;__vr.tkSeat();});await S(5000);await shot('ft_2');await ev(()=>{__vr.G.zoom=true;});await S(2500);await shot('ft_3');await ev(()=>{__vr.G.zoom=false;});await view(.35,-.75);await S(2500);await shot('ft_4');
