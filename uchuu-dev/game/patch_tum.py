# 爆風で飛ばされた虫と、倒した虫の動き（part_tumble.js）。patch.py から読み込む
r("if(blast&&e.type!=='beetle'&&!e.def.fly&&force>11){e.down=Math.max(e.down,rand(1.5,2.1));e.charging=0;e.vel.y=Math.max(e.vel.y,7+force*.25);e.onGround=false;}","if(blast&&e.type!=='beetle'&&!e.def.fly){if(e.hp>0)tumStart(e,dir,force);}")
r("const downed=e.down>0;if(downed)e.down-=dt;","if(e.tum)tumStep(e,dt);const downed=e.down>0;if(downed&&!e.tum)e.down-=dt;")
r("    if(downed||e.wasDown){e.roll=wrapPi(angLerp(e.roll,downed&&e.down>.55?Math.PI:0,dt*7));","    if(e.tum);else if(downed||e.wasDown){e.roll=wrapPi(angLerp(e.roll,0,dt*7));")
r("    e.pitch+=(tpch-e.pitch)*Math.min(1,dt*8);","    if(!e.tum)e.pitch+=(tpch-e.pitch)*Math.min(1,dt*8);")
r("else if(!c.hit.noClimb){e.climb=true;","else if(!c.hit.noClimb&&!e.tum){e.climb=true;")
r("b.position.set(e.pos.x,e.pos.y+1.2*e.s,e.pos.z);\n  _e.set(e.pitch,e.yaw,e.def.mech||RND$()<.25?0:Math.PI,'YXZ');_q.setFromEuler(_e);b.quaternion.set(_q.x,_q.y,_q.z,_q.w);","b.position.set(e.pos.x,e.pos.y+1.2*e.s,e.pos.z);")
r("  b.angularVelocity.set(rand(-1,1)*force*.35*m,rand(-1,1)*force*.25*m,rand(-1,1)*force*.35*m);\n","")
r("b.velocity.z+=dir.z*rand(4,10);b.angularVelocity.set(rand(-6,6),rand(-4,4),rand(-6,6));}","b.velocity.z+=dir.z*rand(4,10);}\n  corpseSpin(e,b,dir,force);")
r("+(e.def.fly?0:(1-Math.cos(e.roll))*.35*e.s)+","+(e.def.fly?0:tumLift(e)*e.s)+",2)
# 相方の画面
r("e.tp.set(x,y,z);e.tyaw=yaw;e.pitch=pit;e.vp=0;e.roll=roll;","e.tp.set(x,y,z);e.tyaw=yaw;e.vp=0;if((fl&32)||e.nd){if(!(fl&32)&&Math.abs(pit)+Math.abs(roll)<.12&&Math.abs(e.pitch)+Math.abs(e.roll)<.2)e.nd=0;else tumNet(e,yaw,pit,roll);}if(!e.nd){e.tpit=pit;e.trol=roll;}")
r("  e.yaw=angLerp(e.yaw,e.tyaw,k);e.moving=e.netAmp||0;","  if(e.nd)tumNetStep(e,dt);else{e.yaw=angLerp(e.yaw,e.tyaw,k);const q=1-Math.exp(-dt*18);e.pitch+=((e.tpit||0)-e.pitch)*q;e.roll=angLerp(e.roll,e.trol||0,q);}e.moving=e.netAmp||0;")
# 一人称視点：銃を、見ている向きに合わせる
r("  if(!FP.on)gunPivot.rotation.x=G.song&&!input.fire?-1.1:-P.pitch;","  if(!FP.on)gunPivot.rotation.x=G.song&&!input.fire?-1.1:-P.pitch;else if(!VR.on&&gunPivot.parent!==fpHold)gunPivot.rotation.x=-P.pitch;")
# 一人称視点：肩にかつぐ大きな武器は、画面をふさがないように右下へずらす
r("const w=tmpB.set(P.pos.x,P.pos.y+FP.eye,P.pos.z).addScaledVector(R,.15+","const bg=['rl','ml'].includes((W.st[W.cur]||{}).model),w=tmpB.set(P.pos.x,P.pos.y+FP.eye,P.pos.z).addScaledVector(R,(bg?.31:.15)+")
r(".addScaledVector(U,-.19+Math.abs(Math.cos(P.walk))*sw*.015).addScaledVector(F,.04);",".addScaledVector(U,(bg?-.36:-.19)+Math.abs(Math.cos(P.walk))*sw*.015).addScaledVector(F,bg?.26:.04);")
