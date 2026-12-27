// 撃っているところ：銃口の火、薬莢、着弾
import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,shot,p,errs}=X;
await ev(([m,w])=>{__vr.VRS.help=false;if(w)__vr.save.loadout=w.split(',');__vr.VRstart(m);},[+(process.env.M||1),process.env.WP||'']);await waitPlay();await S(1500);
await ev(()=>{const v=__vr;for(const e of v.enemies)e.pos.x+=400;v.P.maxhp=v.P.hp=1e6;dev.quaternion.set(-.12,.383,0,.916);dev.controllers.right.position.set(.02,1.28,-.32);dev.controllers.right.quaternion.set(-.02,.383,0,.924);dev.controllers.left.position.set(-.06,1.2,-.5);});await S(700);await shot('w0');
await ev(()=>dev.controllers.right.updateButtonValue('trigger',1));for(let i=1;i<=6;i++){await S(+(process.env.DT||350));await shot('w'+i);}await ev(()=>dev.controllers.right.updateButtonValue('trigger',0));await S(1500);
await ev(()=>{const y=-.55,p=-.85,cy=Math.cos(y/2),sy=Math.sin(y/2),cp=Math.cos(p/2),sp=Math.sin(p/2);dev.quaternion.set(cy*sp,sy*cp,-sy*sp,cy*cp);dev.controllers.right.position.set(-.3,1.0,-.2);});await S(800);await shot('w7');console.log(await ev(()=>JSON.stringify([__vr.W.ammo,__vr.XF.list.length,__vr.VS.L.length,__vr.XF.cov])));
