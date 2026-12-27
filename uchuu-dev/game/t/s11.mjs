// 二人で乗っているとき：スマホの一人称（運転席・機銃）
const {p,ev,S,shot,view}=X;await ev(()=>{__vr.fpvToggle_();__vr.P.invuln=1e9;__vr.coSeats_(1,2);});await view(.35,-.06);await S(6000);await shot('ft_5');
await view(-.6,-.05);await S(3000);await shot('ft_6');await ev(()=>{__vr.coSeats_(2,1);TKG=[-.4,.1,0,150];});await view(.6,-.05);await S(6000);await shot('ft_7');await view(1.2,-.1);await S(3000);await shot('ft_8');
