// VR：入る → 課程を選ぶ → 銃を持つ → ねらう → 撃つ → 一時停止 → 終わる → 入り直す。 VR=1 IWER=iwer.min.js の場所
export default async X=>{const {ev,S,shot}=X;const st=()=>ev(()=>{const s=__sg;return JSON.stringify({m:s.mode,grab:s.A.grab,eye:+(s.A.eye||9).toFixed(3),yaw:+s.A.yaw.toFixed(4),el:s.A.el,z:s.A.z,mag:s.mag,p:s.paused,score:s.R?.score,msg:s.msg,calls:s.renderer.info.render.calls,tri:s.renderer.info.render.triangles});});
 const btn=async(h,id,ms=350)=>{await ev(([h,id])=>dev.controllers[h].updateButtonValue(id,1),[h,id]);await S(ms);await ev(([h,id])=>dev.controllers[h].updateButtonValue(id,0),[h,id]);await S(ms);};
 // 板のボタンを指す
 const point=async n=>{await ev(n=>{const s=__sg,b=s.btns[n],V=s.EYE.constructor,q=s.cam.quaternion.constructor;s.scene.updateMatrixWorld(true);const w=s.panel.localToWorld(new V(((b.x+b.w/2)/1200-.5)*.72,(.5-(b.y+b.h/2)/900)*.54,0)),rg=s.cam.parent,c=dev.controllers.right,p=s.hands.right.c.position,l=rg.worldToLocal(w).sub(p).normalize(),r=new q().setFromUnitVectors(new V(0,0,-1),l);c.quaternion.set(r.x,r.y,r.z,r.w);},n);await S(500);await btn('right','trigger');};
 await S(+(process.env.W0||500));await ev(()=>document.querySelector('#vr').click());await S(2500);console.log('入る',await st());await shot('vr0');
 await point(1);console.log('選ぶ',await st());await shot('vr1');await point(0);await S(300);await ev(()=>{__sg.R.wait=.02;});await S(1200);console.log('始める',await st());
 await btn('right','squeeze');console.log('持つ',await st());
 await ev(()=>{const c=dev.controllers.right;c.position.x-=.012;});await S(800);console.log('手を左へ（銃口は右へ）',await st());
 await ev(()=>{dev.controllers.left.updateAxes?.('thumbstick',0,-1);});await S(500);await ev(()=>dev.controllers.left.updateAxes?.('thumbstick',0,0));await S(200);console.log('つまみ',await st());
 // 右目をスコープの後ろへ
 await ev(()=>{dev.position.x-=.032;dev.position.y-=.068;dev.position.z-=.2;});await S(1200);console.log('のぞく',await st());await shot('vr2');
 await btn('right','trigger',900);console.log('撃つ',await st());await shot('vr2b');await btn('right','b-button');console.log('一時停止',await st());await shot('vr3');await btn('right','b-button');
 await ev(()=>__sg.renderer.xr.getSession().end());await S(1200);console.log('終わる',await st(),await ev(()=>document.querySelector('#card').hidden));
 await ev(()=>document.querySelector('#vr').click());await S(1500);console.log('入り直す',await st());}
