// VR の「二人」の画面を、文を変えながら絵にする。DRAW=none node coop.mjs ./uivr.mjs → vrco_*.png
import fs from 'fs';const {A,B,S,st}=C;const J=(p,s)=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
const cap=async n=>{await J(A,"(()=>{UI.dirty=true;return 1;})()");await S(700);const d=await J(A,"(()=>{const c=VRui.cv||VRui.c||VRui.canvas||(VRui.x&&VRui.x.canvas)||(VRui.material&&VRui.material.map&&VRui.material.map.image);return c?c.toDataURL('image/png'):Object.keys(VRui).join();})()");if(!d.startsWith('data:')){console.log(d);return;}fs.writeFileSync(`/home/claude/uvr2/t/vrco_${n}.png`,Buffer.from(d.split(',')[1],'base64'));};
await A.evaluate(()=>{const h=__vr.UI.hits.find(h=>h.s==='tab_c');h&&h.fn();});await S(500);await A.evaluate(()=>__vr.hostRoom());for(let i=0;i<40&&!await A.evaluate(()=>!!__vr.NET.room);i++)await S(250);await cap('1');
await J(A,"(()=>{NET.msg='相手が番号を入れました。2 台の間の通り道を開いています…';return 1;})()");await cap('2');
await J(A,"(()=>{NET.msg=p2pPath();return 1;})()");await cap('3');console.log(await J(A,'NET.msg'));
