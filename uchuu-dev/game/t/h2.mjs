// 画面に固定した表示：構え方を変えて見る、左利き、戦車、リロード、被弾、空
import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,btn,shot,p,errs}=X;
await clk('EASY');await clk('mis1');await clk('出撃');await waitPlay();await ev(()=>{__vr.VR.helpT=0;__vr.P.maxhp=200;});await S(5200);await shot('q0');
// 両手で肩の高さに構える
await ev(()=>{dev.controllers.right.position.set(.07,1.08,-.28);dev.controllers.left.position.set(.03,1.07,-.62);dev.controllers.right.quaternion.set(0,0,0,1);dev.controllers.left.updateButtonValue('squeeze',1);});await S(1200);
await btn('right','trigger',900);await ev(()=>__vr.hurtPlayer&&0);await btn('right','squeeze',200);await S(500);await shot('q1');
await ev(()=>{dev.controllers.left.updateButtonValue('squeeze',0);dev.controllers.right.position.set(.2,1.0,-.35);dev.controllers.left.position.set(-.2,1.0,-.35);});
await ev(()=>{__vr.P.hp=45;});await S(900);await shot('q2');
console.log(await ev(()=>JSON.stringify({st:__vr.VRst.key,am:__vr.VRam.key})));
