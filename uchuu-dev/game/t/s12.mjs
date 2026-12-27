// 軽くしたあとの見た目：三人称、近くの隊員、一人称の戦車
const {p,ev,S,shot,view}=X;await ev(()=>{__vr.P.invuln=1e9;});await view(.8,-.05);await S(14000);await shot('lt_0');
await ev(()=>{__vr.fpvToggle_();});await S(3000);await shot('lt_1');for(let i=0;i<40&&!await ev(()=>__vr.VTanks_.size);i++)await S(500);
await ev(()=>{const v=__vr,t=v.VEH.list[0].pos;v.P.pos.set(t.x+3,t.y,t.z);});await S(700);await ev(()=>__vr.vehToggle_());await view(.35,-.12);await S(5000);await shot('lt_2');await ev(()=>__vr.tkSeat());await S(3500);await shot('lt_3');await ev(()=>__vr.fpvToggle_());await S(3500);await shot('lt_4');
