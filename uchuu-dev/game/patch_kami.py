# 噛みつき・体当たり・踏みつけで、乗っている車両の装甲を減らす（part_kami.js）をゲームにつなぐ。patch_flame.py のあとに読み込む
r("/* ---------- Enemies ---------- */\nfunction spawnEnemy(",open('part_kami.js',encoding='utf-8').read()+"/* ---------- Enemies ---------- */\nfunction spawnEnemy(")
# ねらう所：車両は、車体の外側のいちばん近い所。噛みついている間は、ねらいを変えない
r("    if(!e.grab&&(e.retgt<=0||(e.tgt!==P&&!e.tgt.alive))){","    if(!e.grab&&!e.gv&&(e.retgt<=0||(e.tgt!==P&&!e.tgt.alive))){")
r("    const T=e.tgt,tp=T.pos;\n    let dx=tp.x-e.pos.x,dz=tp.z-e.pos.z;const dist=Math.hypot(dx,dz)||1;","    const T=e.tgt,tp=kmTp(e,T);\n    let dx=tp.x-e.pos.x,dz=tp.z-e.pos.z;const dist=Math.hypot(dx,dz)||1;if(e.gv&&e.gv!==e.kv)kmLet(e);")
# 赤いアリ
r("      // red ant: bites and holds its prey\n      if(e.grab){","      // red ant: bites and holds its prey\n      if(e.kv&&!e.grab){const r=kmAnt(e,dt,dist,dx,dz,want);want=r[0];face=r[1];}\n      else if(e.grab){")
r("case 'ant':if(e.grab)return 3;","case 'ant':if(e.grab||e.gv)return 3;")
# クモ
r("if(dist<reach&&Math.abs(tp.y-e.pos.y)<3*e.s&&e.cd<=0){hurtTarget(T,dmg);e.cd=1.05*DF.cd;}","if(e.jab>0)e.jab-=dt;if(dist<reach&&Math.abs(tp.y-e.pos.y)<3*e.s&&e.cd<=0){if(!e.kv){hurtTarget(T,dmg);e.cd=1.05*DF.cd;}else if(e.onGround&&!(e.landT>.12))kmJab(e);}")
r("case 'spider':if(e.wwind>0)return f(e.wwind,WEB_WIND);","case 'spider':if(e.jab>0)return 6;if(e.wwind>0)return f(e.wwind,WEB_WIND);")
r("spider:[0,1.05,.38,.85,.32,.46],","spider:[0,1.05,.38,.85,.32,.46,.42],")
r("  if(c===3||c===4){const m=c===3?1:.62,","  if(c===6){if(t<.16){g[0]=.34;g[5]=.95;g[4]=-.34;g[8]=.6;g[9]=1;g[10]=1;g[11]=-.2;return .030;}g[0]=.12;g[5]=.3;g[10]=.1;return .10;} // 車体に牙を突き立てる\n  if(c===3||c===4){const m=c===3?1:.62,")
r("        else if(e.onGround&&e.jumpT<=0&&dist>e.r+2){","        else if(e.onGround&&e.jumpT<=0&&dist>e.r+(e.kv?.9:2)){") # 牙が届かない所で止まったままにならないように
r("    if(w.sp.dead){WEBS.splice(i,1);continue;}  // killing the spider cuts its threads\n","    if(w.sp.dead){WEBS.splice(i,1);continue;}  // killing the spider cuts its threads\n    const q=kmWeb(w,dt);if(q){if(q>1)WEBS.splice(i,1);continue;}\n") # 糸は、車体に張りつく
r("n=wbAdd(n,w.sp,_wa,_wb,w.sd,w.att?Math.min(1,w.t*5):0);","n=wbAdd(n,w.sp,_wa,_wb,w.sd,w.att||w.vk?Math.min(1,w.t*5):0);")
# カブトムシ：車両には、車体の箱で当たり、止まってはね返る。同じ車両に二人で乗っていても、傷は 1 回
r("  const list=[P,...npcs];if(rpTarget())list.push(RP);\n","  const list=[P,...npcs];if(rpTarget()&&!(VEH.cur&&kmV(RP)===VEH.cur))list.push(RP);\n")
r("    if(e.hitSet.has(t))continue;\n    if(Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z)<e.r*.75+1.2&&Math.abs(t.pos.y-e.pos.y)<4){\n      e.hitSet.add(t);hurtTarget(t,dmg);knockTarget(t,e.chDir,16,8);",
  "    if(e.hitSet.has(t))continue;const v=kmV(t);\n    if((v?vkDist(v,e.pos):Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z))<e.r*.75+1.2&&Math.abs(t.pos.y-e.pos.y)<4){\n      e.hitSet.add(t);hurtTarget(t,v?dmg*kmM('ram'):dmg);if(v)kmRam(e);else knockTarget(t,e.chDir,16,8);")
r("      }else if(dist<34&&dist>5&&e.cd<=0&&Math.abs(tp.y-e.pos.y)<4){e.cwind=CHARGE_WIND;","      }else if(dist<34&&(dist>(e.kv?9.5:5)||e.kv&&e.cd<-2)&&e.cd<=0&&Math.abs(tp.y-e.pos.y)<4){e.cwind=CHARGE_WIND;")
r("if(!EV.v.beetle_snort)nz({f:120,f2:70,vol:.18,dur:.8,att:.2});}\n","if(!EV.v.beetle_snort)nz({f:120,f2:70,vol:.18,dur:.8,att:.2});}\n      else if(e.kv){const r=kmBack(e,dist,dx,dz,want);want=r[0];face=r[1];}\n")
# 踏みつけ：車体の箱までの距離で計算する。同じ車両に二人で乗っていても、傷は 1 回（砲弾も）
r("function enemyBlast(p,R,dmg){\n","function enemyBlast(p,R,dmg,st){const V=kmV(P),U=rpTarget()?kmV(RP):null;\n")
r("  if(G.state==='playing'&&!P.downed)hitT(P,P.pos.x,P.pos.y,P.pos.z);\n  if(rpTarget())hitT(RP,RP.pos.x,RP.pos.y,RP.pos.z);\n",
  "  const q=(T,v)=>{const h=v&&st?kmHull(v,p,_kq):T.pos,d=dmg;if(v&&st)dmg*=kmM('stomp');hitT(T,h.x,h.y,h.z);dmg=d;};\n  if(G.state==='playing'&&!P.downed)q(P,V);\n  if(rpTarget()&&!(U&&U===V))q(RP,U);\n")
r("e.r+6,e.def.dmg*DF.dmg*1.2);}","e.r+6,e.def.dmg*DF.dmg*1.2,1);}")
# 車体の中へ入れない（敵どうしを離したあと、建物に当てる前）
r("(e.mass/tm);o.pos.z-=sz/l*push*(e.mass/tm);\n    }\n","(e.mass/tm);o.pos.z-=sz/l*push*(e.mass/tm);\n    }\n    if(VEH.cur||CO.g)kmSep(e,dt);\n")
# うしろが壁で、すぐ前が車両なら、登らない
r("    e.climb=false;\n    if(c.hit){","    e.climb=false;if(c.hit&&(e.kz||e.kv)&&!(e.charging>0)&&kmWall(e,c.hit))c.hit=null;\n    if(c.hit){")
# かじられている間は、画面のゆれと手のふるえを弱くする
r("if(!coIsG())coHit(d,v);return true;}if(VR.on)vrHurt();v.hp-=d*vkD(v).ar;G.dmgFlash=Math.min(.4,G.dmgFlash+d/250);G.shake=Math.max(G.shake,.12);","if(!coIsG())coHit(d,v);return true;}if(VR.on)kmBuzz();v.hp-=d*vkD(v).ar;G.dmgFlash=Math.min(.4,G.dmgFlash+d/250);G.shake=Math.max(G.shake,KM.soft?.05:.12);")
r("function coHit(d,v){if(!v||v.dead)return;if(v===VEH.cur){G.dmgFlash=Math.min(.4,G.dmgFlash+d/250);G.shake=Math.max(G.shake,.12);if(VR.on)vrHurt();}","function coHit(d,v){if(!v||v.dead)return;if(v===VEH.cur){G.dmgFlash=Math.min(.4,G.dmgFlash+d/250);G.shake=Math.max(G.shake,KM.soft?.05:.12);if(VR.on)kmBuzz();}")
# 音と火花と車体のゆれ
r("else if(c===3&&Math.floor(t/.62)!==Math.floor(_b0/.62))s('ant_shake',.9*m,.8,me);break;","else if(c===3){if(aAt(.08))kmBeat(e,0);if(Math.floor(t/.62)!==Math.floor(_b0/.62)){if(t>.3)kmBeat(e,1);s('ant_shake',.9*m,.8,me);}}break;")
r("c===3&&s('spider_crouch',.6*m,.8);break;","c===3?s('spider_crouch',.6*m,.8):c===6&&(kmBeat(e,2),s('spider_crouch',.7*m,.9));break;")
r("else if(a)c===2?s('beetle_roar',1.1,1.2,1):c===3&&s('beetle_horn',.9,1,1);break;","else if(a)c===2?s('beetle_roar',1.1,1.2,1):c===3&&(kmBeat(e,3),s('beetle_horn',.9,1,1));break;")
r("c===4&&evS('robot_step',e.pos,2,50,.78,1);break;}}","c===4&&(kmBeat(e,4),evS('robot_step',e.pos,2,50,.78,1));break;}}")
