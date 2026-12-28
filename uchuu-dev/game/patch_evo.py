# 敵の声と足音（part_evo.js）をゲームにつなぐ。patch.py から読み込む。技の声と体の落ちる音は part_act.js、隊員の音は part_sq.js の中から呼ぶ
r("at random while hunting\n  const k=CRY_OF[e.type];","at random while hunting\n  if(evCry(e,hurt,p))return;const k=CRY_OF[e.type];")
r("G.hitT=.08;actHit(e,dir,force,dmg,blast,ric);return ric;}","G.hitT=.08;evCry(e,true,.5);actHit(e,dir,force,dmg,blast,ric);return ric;}") # 参加した人の画面：自分が当てたとき
# 向きも距離も無い電子音は、新しい音を読めたときは鳴らさない
r("e.hitSet=new Set();nz({f:300,f2:110,vol:.3,dur:.7,att:.05});","e.hitSet=new Set();if(!EV.v.beetle_roar)nz({f:300,f2:110,vol:.3,dur:.7,att:.05});")
r("{e.cwind=CHARGE_WIND;nz({f:120,f2:70,vol:.18,dur:.8,att:.2});}","{e.cwind=CHARGE_WIND;if(!EV.v.beetle_snort)nz({f:120,f2:70,vol:.18,dur:.8,att:.2});}")
r("if(RND$()<.4)playAt('web',e.pos,{gain:.35,ref:18,rate:.6});","if(!EV.v.spider_leap&&RND$()<.4)playAt('web',e.pos,{gain:.35,ref:18,rate:.6});")
r("  if(!playAt('shing',src,{gain:.75,ref:20,rate:rand(.95,1.08)}))","  if(!evS('wasp_sting',src,.9,22,1,1)&&!playAt('shing',src,{gain:.75,ref:20,rate:rand(.95,1.08)}))")
r("if(e[9]===1)playAt('shing',new V3(+e[2],+e[3],+e[4]),{gain:.7,ref:20});else ","if(e[9]===1){const p=new V3(+e[2],+e[3],+e[4]);if(!evS('wasp_sting',p,.9,22,1,1))playAt('shing',p,{gain:.7,ref:20});}else ")
# 倒れる音、自分が傷を受けた音
r("BLOODC[e.type]||BLOODC.ant);sfx.squish();}","BLOODC[e.type]||BLOODC.ant);if(!evBurst(e,c))sfx.squish();}")
r("G.shake=Math.max(G.shake,.22);sfx.hurt();","G.shake=Math.max(G.shake,.22);sfx.hurt(d);")
# 毎コマ：足音、羽の音、群れの音
r("  airFrame(dt);if(AC)aLoopEnd(false);adFlush();}","  airFrame(dt);evFrame(dt);if(AC)aLoopEnd(false);adFlush();}")
