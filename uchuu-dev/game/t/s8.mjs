// 一人称で、武器の種類ごとの見え方
const {p,ev,S,shot,view}=X;await ev(()=>{__vr.fpvToggle_();__vr.P.invuln=1e9;});await view(.8,-.05);await S(2500);
const ids=await ev(()=>{const o={};for(const w of __vr.ARSENAL)if(!o[w.model])o[w.model]=w.id;return o;});console.log(JSON.stringify(ids));let n=0;
for(const m in ids){await ev(id=>{const v=__vr,W=v.W;W.slots[0]=id;W.st[0]=v.wstat(id);W.ammo[0]=W.st[0].mag;W.reloadT[0]=0;W.cur=1;v.swap_();},ids[m]);await view(.8,.12);await S(1600);await shot('fw_'+(n++));}
