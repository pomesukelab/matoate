// スマホの一人称視点：武器の向き
const {p,ev,S,shot,view}=X;const q=()=>ev(()=>{const v=__vr,g=v.gunPivot_;return JSON.stringify({fpv:v.FP_.on,par:g.parent===v.fpHold_?'fpHold':g.parent.type+(g.parent.uuid===v.TP_.gp?.parent?.uuid?'(体)':''),rot:g.rotation.toArray().slice(0,3).map(x=>+x.toFixed(2)),pos:g.position.toArray().map(x=>+x.toFixed(2)),sc:g.scale.toArray().map(x=>+x.toFixed(2)),sk:!!v.TP_.sk,vis:g.visible});});
await ev(()=>{__vr.fpvToggle_();__vr.P.invuln=1e9;});await view(.8,-.05);await S(4000);console.log(await q());await shot('fv1');await view(.8,.5);await S(2500);console.log(await q());await shot('fv2');await view(.8,-.6);await S(2500);await shot('fv3');
await ev(()=>__vr.swap_());await view(2.2,0);await S(2500);console.log(await q());await shot('fv4');
