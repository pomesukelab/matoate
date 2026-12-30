# ロケット弾が、狙いより上へ飛ぶ直し（計算と理由は part_nerai.js）。patch.py の最後のほうで読み込む
# ---- 照準の線（rayWorld）：ロケット弾の狙い（HM.rk）では、弾が通りぬける物を数えない
r("if(e.dead){if(e.body){const t=raySphere(o,d,e.body.position,e.r*.85);","if(e.dead){if(e.body&&!HM.rk){const t=raySphere(o,d,e.body.position,e.r*.85);")
r("  if(BKGRID.size){const rb=rayBk(o,d,best,tmin);","  if(BKGRID.size&&!HM.rk){const rb=rayBk(o,d,best,tmin);")
r("if(a>=0&&a<.6)continue;}const pp=propPos(p);const ts=raySphere(o,d,pp,p.r+p.he.y);","if(a>=0&&a<.6)continue;}if(HM.rk&&nrMove(p))continue;const pp=propPos(p);const ts=raySphere(o,d,pp,p.r+p.he.y);")
# ---- 地面までの長さ：自分と相方が狙って撃つ物（rayAim。HM.on）だけを、正しい計算にする
# 隊員、自動の銃、ガンシップの線は、前の式のまま（いっしょに直すと、森で隊員の弾が丘をこえなくなって、受ける傷がふえた）。前の洞くつ（part_cave.js）も、前の式のまま
r("  if(d.y<-1e-4&&!CW.D){const t=(groundY(o.x+d.x*Math.min(best,60),o.z+d.z*Math.min(best,60))-o.y)/d.y;if(t>tmin&&t<best){best=t;kind='ground';obj=null;}}",
  "  if(HM.on&&!CAVE){const t=nrGnd(o,d,tmin,best);if(t>tmin&&t<best){best=t;kind='ground';obj=null;}}else if(d.y<-1e-4&&!CW.D){const t=(groundY(o.x+d.x*Math.min(best,60),o.z+d.z*Math.min(best,60))-o.y)/d.y;if(t>tmin&&t<best){best=t;kind='ground';obj=null;}}")
# ---- 撃つ
r("      const hit=rayAim(o,d,camOff.dist*.9,w.range+camOff.dist);const hp=o.clone().addScaledVector(d,hit.t);\n      const dir=hp.clone().sub(mz).normalize();if(w.grav)dir.y+=.08;if(w.multi",
  "      const hit=nrHit(w,o,d,m);const hp=o.clone().addScaledVector(d,hit.t);\n      const dir=nrDir(w,hp.clone().sub(mz));if(w.multi")
r("const rk=rockets[rockets.length-1];if(tgt&&!up)nvGo(rk,d0);","const rk=rockets[rockets.length-1];rk.fe=hit.kind==='enemy'?hit.obj:null;if(tgt&&!up)nvGo(rk,d0);")
r("  const hit=rayAim(o,d,camOff.dist*.9,w.range+camOff.dist),T=_mzT.copy(o)","  const hit=nrHit(w,o,d,m),T=_mzT.copy(o)")
r("const v=_mzV.subVectors(T,s),D=v.length()||1;v.divideScalar(D);if(w.grav)v.y+=.08-6*w.grav/((w.speed||78)**2);if(w.multi&&nt)v.y+=.25;","const v=_mzV.subVectors(T,s),D=v.length()||1;nrDir(w,v);if(w.grav)v.y-=6*w.grav/((w.speed||78)**2);if(w.multi&&nt)v.y+=.25;")
# ---- 戦車の砲：砲弾も木を通りぬけるので、狙いでも数えない（機関砲と機銃の弾は木に当たるので、前のまま）
r("a=sgEye(m,q),h=rayAim(camera.position,q,a,a+600);q.multiplyScalar(h.t)","a=sgEye(m,q);HM.rk=v.kind==='tank'&&!v.mg?1:0;let h;try{h=rayAim(camera.position,q,a,a+600);}finally{HM.rk=0;}SG.fe=h.kind==='enemy'?h.obj:null;q.multiplyScalar(h.t)")
r("grav:.6,home:false,tgt:null,spd:TANK.speed,smoke:false});","grav:.6,home:false,tgt:null,spd:TANK.speed,smoke:false,fe:TV?SG.fe:null});")
# ---- 飛ぶ：照準を合わせた敵の、見えている体に当たる
r("if(r.pos.distanceTo(sphBuf[k].c)<sphBuf[k].r+.4){boom=true;break;}if(boom)break;}","if(r.pos.distanceTo(sphBuf[k].c)<sphBuf[k].r+.4){boom=true;break;}if(!boom&&e===r.fe&&nrFoe(r,dt/steps))boom=true;if(boom)break;}")
# 建物の形は、箱からはみ出している所（軒、屋根のはし）にも当たる。前は、弾が箱の中にいるときだけ調べていた。箱と板も、1 回の動きで通りこさないようにする
# ロックした敵を追っている弾（g）だけは、前のまま。道すじの計算（part_nav.js）が、かどのすれすれを通るように作ってあるため
r("function atRkt(p,v,h,L){","function atRkt(p,v,h,L,g){")
r("  for(const b of atPt(p.x,p.z))if(b.state===0&&p.x>b.minX&&p.x<b.maxX&&p.z>b.minZ&&p.z<b.maxZ&&p.y<b.top&&p.y>(b.y0||0)-.2&&(!b.shp||atSeg(b,p,v,h)))return true;\n  if(SLABS.length&&inSlab(p,.2))return true;",
  "  for(const b of atPt(p.x,p.z))if(b.state===0&&(g?p.x>b.minX&&p.x<b.maxX&&p.z>b.minZ&&p.z<b.maxZ&&p.y<b.top&&p.y>(b.y0||0)-.2&&(!b.shp||atSeg(b,p,v,h)):b.shp?atSeg(b,p,v,h):nrBox(b,p,v,h,(b.y0||0)-.2,0)))return true;\n  if(SLABS.length&&(g?inSlab(p,.2):nrSlab(p,v,h)))return true;")
r("if(atRkt(r.pos,r.vel,dt/steps,props))boom=true;","if(atRkt(r.pos,r.vel,dt/steps,props,r.home&&r.tgt))boom=true;")
r("if(atRkt(q.pos,q.vel,h,_nvs))return i;","if(atRkt(q.pos,q.vel,h,_nvs,1))return i;")
