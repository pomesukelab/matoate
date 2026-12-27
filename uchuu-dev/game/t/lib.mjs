// 作戦室に入ってからの共通の操作
const {ev,S,st,btn,shot,p,errs}=X;
export const l=async n=>{const s=await st();console.log(n,s.s,'t',s.t,'pos',s.x,s.y,s.z,'yaw',s.yaw,'ammo',s.ammo,'hp',s.hp,'kills',s.kills,'al',s.al,'calls',s.calls,'tris',s.tris,'cam',s.cam);return s;};
export const clk=async n=>{const r=await ev(n=>{const U=__vr.UI;if(U.dirty)return 'dirty';const h=U.hits.find(h=>h.s===n);if(!h)return 'none: '+U.hits.map(h=>h.s).join(',');h.fn();return 'ok';},n);if(r==='dirty'){await S(700);return clk(n);}if(r!=='ok')console.log('CLICK',n,r);await S(700);return r;};
// 実際に手を向けて、トリガーで押す
export const point=async(n,h='right')=>{const r=await ev(([n,h])=>{const v=__vr,U=v.UI,H=U.hits.find(q=>q.s===n);if(!H)return null;const p=U.panel,V=p.m.position.constructor,Q=p.m.quaternion.constructor;p.m.updateMatrix();const t=new V(((H.x+H.w/2)/p.w-.5)*p.W,(.5-(H.y+H.h/2)/p.h)*p.H,0).applyMatrix4(p.m.matrix);const c=dev.controllers[h],o=new V(c.position.x,c.position.y,c.position.z);const m=new p.m.matrix.constructor().lookAt(o,t,new V(0,1,0));const q=new Q().setFromRotationMatrix(m);c.quaternion.set(q.x,q.y,q.z,q.w);return true;},[n,h]);if(!r){console.log('POINT none',n);return;}await S(900);await btn(h,'trigger',400);};
export const waitPlay=async()=>{for(let i=0;i<60;i++){await S(800);const s=await st();if(s.s==='playing'&&!s.load)return;}};
