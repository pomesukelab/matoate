// ================= 爆風を受けた虫の動き =================
// 体長 6m ほどの大きな虫なので、重さが出るように、ゆっくり大きく回す。
// 爆風を受けた側が持ち上がり、反対側へ倒れながら飛ぶ。強さと当たり方で回り方が変わり、落ちた向きで、足から立て直すか、背中でもがいてから起き上がる。
// e.tum：1 宙に浮いている　2 足から落ちて踏んばる　3 背中から落ちてもがく　4 はずみをつけて起き上がる。向きは e.tq（回転）で計算し、描画と通信のために e.yaw／pitch／roll へ戻す
const TMq=new Q(),TMv=new V3(),TMu=new V3(),TMz=new V3(0,0,1),TMy=new V3(0,1,0),TMr=new Q();
function tumStart(e,dir,force){const k=clamp((force-8)/14,0,1),m=1/Math.sqrt(e.mass||1);if(!e.tq){e.tq=new Q();e.tw=new V3();}
  if(!e.tum){_e.set(e.pitch-(e.rec||0)*.32+(e.vp||0),e.yaw,e.roll,'YXZ');e.tq.setFromEuler(_e);e.tw.set(0,0,0);}
  const w=(.55+3.6*Math.pow(k,1.3))*rand(.72,1.28)*m,j=.2+k*.6;e.tw.set(e.tw.x*.4+dir.z*w+rand(-.7,.7)*j,e.tw.y*.4+rand(-1.1,1.1)*j,e.tw.z*.4-dir.x*w+rand(-.7,.7)*j);
  e.vel.y=Math.max(e.vel.y,(2.6+8.6*k)*rand(.9,1.1)*m);const p=(2.2+8.5*k)*m;e.vel.x=e.vel.x*.3+dir.x*p;e.vel.z=e.vel.z*.3+dir.z*p;
  e.onGround=false;e.climb=false;e.charging=0;e.rec=0;e.vp=0;e.tum=1;e.tt=0;e.down=Math.max(e.down||0,.5);}
function tumYaw(q,e){TMv.copy(TMz).applyQuaternion(q);return Math.hypot(TMv.x,TMv.z)>.25?Math.atan2(TMv.x,TMv.z):e.yaw;}
function tumStep(e,dt){e.tt+=dt;const q=e.tq;e.rec=0;e.vp=0;
  if(e.tum===1){const a=e.tw.length();if(a>1e-4)q.premultiply(TMq.setFromAxisAngle(TMv.copy(e.tw).divideScalar(a),a*dt)).normalize();e.tw.multiplyScalar(Math.exp(-dt*.5));e.down=Math.max(e.down,.3);
    if((e.onGround&&e.tt>.08)||e.tt>3){TMu.copy(TMy).applyQuaternion(q);const hard=e.tt>.34;e.tum=TMu.y>-.12?2:3;e.tt=0;e.tn=rand(.6,1.3);e.ts=RND$()<.5?1:-1;e.ty=tumYaw(q,e);
      if(hard&&Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z)<70)for(let i=0;i<5;i++){const s=rand(1.5,4),g=rand(0,6.28);smoke.emit(e.pos.x+Math.cos(g)*e.s,e.pos.y+.2,e.pos.z+Math.sin(g)*e.s,Math.cos(g)*s,rand(.4,1.2),Math.sin(g)*s,rand(.4,.8),.46,.42,.36);}}}
  else if(e.tum===2){TMr.setFromAxisAngle(TMy,e.ty);q.slerp(TMr,1-Math.exp(-dt*(6+e.tt*16)));e.down=.2;if(q.angleTo(TMr)<.05||e.tt>.8){tumEnd(e);return;}}
  else if(e.tum===3){TMr.setFromAxisAngle(TMy,e.ty).multiply(TMq.setFromAxisAngle(TMz,Math.PI+Math.sin(e.tt*8)*.16*Math.exp(-e.tt*1.1)*e.ts));q.slerp(TMr,1-Math.exp(-dt*(5+e.tt*14)));e.down=.5;if(e.tt>e.tn){e.tum=4;e.tt=0;}}
  else{const u=Math.min(1,e.tt/(.72+.12*e.s)),s=u<.18?-.035*Math.sin(u/.18*Math.PI):(v=>v*v*(3-2*v))((u-.18)/.82);q.setFromAxisAngle(TMy,e.ty).multiply(TMq.setFromAxisAngle(TMz,Math.PI*(1-s)*e.ts));e.down=.3;if(u>=1){tumEnd(e);return;}}
  _e.setFromQuaternion(q,'YXZ');e.pitch=_e.x;e.yaw=_e.y;e.roll=_e.z;}
function tumEnd(e){e.tum=0;e.down=0;e.wasDown=false;e.roll=0;e.pitch=0;e.yaw=e.ty;e.stag=Math.max(e.stag||0,.12);e.landT=.24;}
// 体の中心の高さ：横倒しや背中のときは、体の幅のぶん上げて、地面にめり込まないようにする
function tumLift(e){const y=Math.cos(e.roll)*Math.cos(e.pitch);return (1-y)*.35+(e.down>0||e.dead?(1-y*y)*.26:0);}
// 相方の画面：届いた向き（1 秒に 10 回）の間を、回転としてなめらかにつなぐ
function tumNet(e,yaw,pit,roll){if(!e.tq){e.tq=new Q();e.tw=new V3();}if(!e.tnq)e.tnq=new Q();_e.set(pit,yaw,roll,'YXZ');e.tnq.setFromEuler(_e);if(!e.nd){_e.set(e.pitch,e.yaw,e.roll,'YXZ');e.tq.setFromEuler(_e);}if(!e.tqa)e.tqa=new Q();e.tqa.copy(e.tq);e.tnt=0;e.nd=1;}
function tumNetStep(e,dt){e.tnt+=dt;e.tq.copy(e.tqa).slerp(e.tnq,Math.min(1,e.tnt/.115));_e.setFromQuaternion(e.tq,'YXZ');e.pitch=_e.x;e.yaw=_e.y;e.roll=_e.z;}
// 倒した虫：その瞬間の向きのまま、爆風で回りながら飛ぶ。落ちるまでに、だいたい背中が下になる速さで回す
function corpseSpin(e,b,dir,force){if(e.tum&&e.tq)_q.copy(e.tq);else{_e.set(e.pitch-(e.rec||0)*.32+(e.vp||0),e.yaw,e.roll,'YXZ');_q.setFromEuler(_e);}b.quaternion.set(_q.x,_q.y,_q.z,_q.w);b.position.y+=e.def.fly?0:tumLift(e)*e.s;
  const g=PHYS?Math.max(4,-PHYS.gravity.y):28,T=clamp(2*b.velocity.y/g+(e.def.fly?Math.sqrt(2*Math.max(0,e.pos.y-e.floor)/g):0),.28,2.6),n=Math.max(0,Math.round((3.3*T/Math.PI-1)/2)),A=(e.def.mech?rand(.3,1.1):Math.PI*(2*n+1)+rand(-.7,.7))*(RND$()<.2?.45:1),w=Math.min(A/T,5.5),r=force>10?1:.75;
  const h=Math.hypot(dir.x,dir.z)||1,dx=dir.x/h,dz=dir.z/h;if(force>7)b.angularVelocity.set(dz*w*r+rand(-1.2,1.2),rand(-1.6,1.6),-dx*w*r+rand(-1.2,1.2));
  else{const s=RND$()<.5?1:-1;TMv.set(0,0,s).applyQuaternion(_q);b.angularVelocity.set(TMv.x*w+rand(-.6,.6),rand(-.8,.8),TMv.z*w+rand(-.6,.6));}} // 銃で倒したときは、体の長い軸のまわりに横へ倒れる
