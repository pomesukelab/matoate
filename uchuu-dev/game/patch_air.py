# 武器を増やす（part_arms.js）と、支援要請（part_air.js）を、ゲームにつなぐ。patch.py の最後に読み込む
# ---- 武器の一覧。もとの武器の数字（決まった乱数で作る）が変わらないように、いちばん後ろに足す
r("sp:'特殊武器'};\nconst WCAT_ORDER=['ar','sg','sr','rl','ml','gr','sp'];","sp:'特殊武器',ca:'支援要請'};\nconst WCAT_ORDER=['ar','sg','sr','rl','ml','gr','sp','ca'];")
r("ml:'ミサイル',gr:'グレネード',sp:'特殊武器'};","ml:'ミサイル',gr:'グレネード',sp:'特殊武器',ca:'支援要請'};")
r("const STARTER=['HR0','BS0','LS0','ST0','HM0','GL0','TH0','FL0'];","const STARTER=['HR0','BS0','LS0','ST0','HM0','GL0','TH0','FL0','VC0','XR0','DB0','RG0','NP0','VM0','CB0','MN0','LZ0','FZ0','TG0','KB0','BK0','KS0','GS0','MS0','EL0'];")
r("0x2a4a7a,'雷撃が近くの敵へ次々に飛び移る'],\n];","""0x2a4a7a,'雷撃が近くの敵へ次々に飛び移る'],
 // ex・th・up・spin：撃ったときに足す動き（part_arms.js）。k2・r2 は、足す分の威力の割合と半径
 ['ar','VC','バルカン',6,[5,93],{glow:0xffb060,kind:'gun',model:'ar',snd:'vc',spin:.7,dmg:8,rof:28,mag:300,reload:4.6,spread:.026,range:105,vel:340},0x4a4f45,'回る銃身で弾の雨を降らせる。撃ち始めに、少し回す時間がいる'],
 ['ar','XR','バースター',5,[8,92],{glow:0xff8a3a,kind:'gun',model:'ar',snd:'lmg',ex:'xr',dmg:12,k2:1.3,r2:2.2,rof:5.5,mag:40,reload:2.3,spread:.008,range:140,vel:380},0x6a4a2a,'当たった所で小さく爆発する弾'],
 ['sg','DB','ドラゴン',5,[4,90],{glow:0xff7a2a,kind:'gun',model:'sg',snd:'sg',ex:'db',dmg:11,k2:1.6,pellets:8,rof:1.6,mag:8,reload:2.5,spread:.09,range:20,vel:120},0x7a3320,'燃える散弾。当たった敵は、しばらく燃え続ける'],
 ['sr','RG','レールガン',5,[12,98],{glow:0x7ab8ff,kind:'gun',model:'sr',snd:'rg',ex:'rg',wk:'rail',dmg:620,pierce:99,rof:.55,mag:3,reload:3.6,spread:.0008,range:700,zoomFov:11,vel:9999},0x39485a,'電気の力で撃ち出す弾。並んだ敵を何体でも貫く'],
 ['rl','NP','インフェルノ',5,[5,92],{kind:'rocket',rk:'rl',model:'rl',ex:'np',dmg:80,k2:.75,r2:6,zt:7,radius:7,speed:72,grav:7,rof:.9,mag:2,reload:3.8,spread:0,range:180},0x8a4a22,'落ちた所を、7 秒のあいだ火の海にする'],
 ['ml','VM','スカイフォール',5,[8,94],{kind:'rocket',rk:'ml',model:'ml',dmg:58,radius:5,speed:66,home:1,multi:1,up:1,count:6,rof:.8,mag:1,reload:4.8,spread:0,range:220},0x44556a,'真上に打ち上げ、敵の頭の上から降らせる。建物の向こうにも届く'],
 ['gr','CB','クラスター',5,[3,92],{kind:'rocket',rk:'gl',model:'gl',ex:'cb',dmg:60,k2:.62,r2:4.5,nc:6,radius:5.5,speed:42,grav:20,rof:1.3,mag:4,reload:3.6,spread:.01,range:120},0x5a5a2a,'はじけて、6 個の子弾をばらまく'],
 ['gr','MN','センサーマイン',5,[0,90],{kind:'throw',model:'hand',th:'mn',dmg:260,radius:9,speed:22,grav:24,rof:1.4,mag:4,reload:3.5,spread:0,range:40},0x3a4a3a,'投げた所に付く地雷。敵が近づくと爆発する'],
 ['sp','LZ','プリズム',6,[6,94],{glow:0x5affc8,kind:'beam',model:'lg',dmg:8.5,rof:20,mag:160,reload:2.6,spread:0,range:90},0x2a6a5a,'まっすぐ届く光線。当て続けて焼き切る'],
 ['sp','FZ','ブリザード',5,[5,90],{kind:'frost',model:'ft',dmg:3.2,rof:20,mag:160,reload:2.8,spread:0,range:22},0x3a6a8a,'冷気で敵を凍らせて止める。凍った敵には、傷が深く入る'],
 ['sp','TG','センチネル',5,[8,92],{kind:'throw',model:'hand',th:'tg',bg:1,dmg:11,tr:8,life:30,rof:1,mag:2,reload:22,speed:20,grav:24,spread:0,range:45},0x4a5a3a,'投げた所に、自動で撃つ銃を置く'],
 // sup：支援要請（part_air.js）。bg：ほかの武器や車両を使っている間も、次に呼べるまでの時間が進む。dl：届くまでの秒数
 ['ca','KB','砲撃要請',6,[0,92],{kind:'throw',model:'hand',sup:'kb',bg:1,dmg:150,radius:8,ar:15,n:12,dl:3,rof:1,mag:1,reload:20,speed:40,grav:24,spread:0,range:70},0x8a2a20,'発煙筒を投げた所に、大砲の弾を降らせる'],
 ['ca','BK','空爆要請',6,[3,95],{kind:'throw',model:'hand',sup:'bk',bg:1,dmg:240,radius:11,n:12,dl:5,rof:1,mag:1,reload:30,speed:40,grav:24,spread:0,range:70},0x9a6a14,'爆撃機を呼び、投げた向きへ、爆弾を並べて落とす'],
 ['ca','KS','機銃掃射要請',6,[0,90],{kind:'throw',model:'hand',sup:'ks',bg:1,dmg:60,radius:3,n:36,dl:3,rof:1,mag:1,reload:14,speed:40,grav:24,spread:0,range:70},0x2f7a44,'攻撃機が頭の上を飛び抜け、まっすぐ前をなぎ払う'],
 ['ca','GS','ガンシップ要請',5,[12,96],{kind:'call',model:'lg',sup:'gs',bg:1,dmg:420,radius:9,rof:.9,mag:3,reload:20,spread:0,range:400},0x3a4a5a,'上空を回る大型機に、照準器で指した所を撃たせる'],
 ['ca','MS','巡航ミサイル要請',5,[10,94],{kind:'call',model:'lg',sup:'ms',bg:1,dmg:2600,radius:22,dl:6,rof:1,mag:1,reload:34,spread:0,range:400},0x5a3a2a,'とても大きなミサイルを 1 発呼ぶ。近くにいると巻き込まれる'],
 ['ca','EL','衛星レーザー要請',5,[15,98],{kind:'call',model:'lg',sup:'el',bg:1,dmg:1200,radius:4.5,dl:2,dur:5,rof:1,mag:1,reload:36,spread:0,range:400},0x4a3a6a,'宇宙から太い光を 5 秒落とす。照準器を向けると、その方へ動く'],
];""")
# 出撃前の画面の数字
r("  const st=w=>{const dps=","  const st=w=>{const q=armStat(w);if(q)return w.desc+'／'+q.map(([a,b])=>a+' '+b).join('・');const dps=")
r("for(const [k,v] of [['威力',Math.round(w.dmg)+","for(const [k,v] of armStat(w)||[['威力',Math.round(w.dmg)+")
r("gr:'擲弾',sp:'特殊'};","gr:'擲弾',sp:'特殊',ca:'支援'};")
r("<dt>装備</dt><dd>約150種類の武器から2つを選んで出撃。","<dt>装備</dt><dd>約240種類の武器から2つを選んで出撃。")
r("        <dt>車両</dt><dd>戦車、偵察車、","        <dt>支援要請</dt><dd>空爆や砲撃などの支援も、武器の1つとして持っていく。発煙筒は投げた所へ、照準器は指した所へ来る。地面の光の輪の中は危ない。呼んだあと、もう片方の武器や車両を使っている間も、次に呼べるまでの時間が進む。地下では使えない</dd>\n        <dt>車両</dt><dd>戦車、偵察車、")
# ---- 手に持つ形
r("function gunVariant(w){return REALG.variant(w);}","function gunVariant(w){return GUNSPEC[w.series]?REALG.variant(w):armGun(w);}")
# ---- 撃つ
r("  if(w.snd==='hmg'){mgSound();return;}","  if(w.snd==='hmg'){mgSound();return;}\n  if(w.snd==='vc'&&SFX.buf.a_vcL||w.snd==='rg'&&SFX.buf.a_rg)return; // 音は part_arms.js で鳴らす")
r("  W.fireCd=1/w.rof;\n","  W.fireCd=(w.spin?Math.max(W.fireCd,-.03):0)+1/w.rof;\n")
r("  if(W.ammo[W.cur]<=0)return false;\n  W.ammo[W.cur]--;","  if(W.ammo[W.cur]<=0)return false;if(w.sup&&!airCan(w))return false;\n  W.ammo[W.cur]--;")
r("  if(w.kind==='throw'){throwShot(w,m,d0);return true;}","  if(w.kind==='throw'){if(w.th||w.sup)armThrow(w,m,d0);else throwShot(w,m,d0);return true;}\n  if(w.kind==='beam'){beamShot(w,o,m,d0);return true;}if(w.kind==='frost'){frostShot(w,m,d0);return true;}if(w.kind==='call'){airPoint(w,m);return true;}")
r("run(()=>{const hit=H,hp=HP;if(hit.kind==='enemy'&&hit.obj.dead)return;","run(()=>{const hit=H,hp=HP;if(w.ex)armHit(w,hit,hp,d);if(hit.kind==='enemy'&&hit.obj.dead)return;")
r("      if(sn)SNIPES.push({a:m.clone(),","      if(w.ex)armFire(w,m,d,hp,pi);if(w.ex==='rg');else if(sn)SNIPES.push({a:m.clone(),")
r("else if(input.fire&&W.fireCd<=0&&P.rollT<=0&&P.downT<=0)fire();","else if(input.fire&&W.fireCd<=0&&P.rollT<=0&&P.downT<=0&&(!w.spin||ARM.spin>=.9))fire();")
# ---- 飛んでいく弾
r("if(w.multi)dir.y+=.25;dir.normalize();","if(w.multi)dir.y+=.25;dir.normalize();const up=w.up&&(k?ARM.sky:ARM.sky=armSky(m));if(up)dir.set(rand(-.13,.13)+d0.x*.16,1,rand(-.13,.13)+d0.z*.16).normalize();")
r("spd:w.speed||78,smoke:w.rk!=='gl'});","spd:w.speed||78,smoke:w.rk!=='gl',w:w.ex?w:null,up,ap:up?hp.clone().add(new V3(rand(-3,3),0,rand(-3,3))):null});")
r("      if(r.home&&r.tgt&&!r.tgt.dead&&r.life<4.85){","      if(r.up)armUp(r,dt/steps);else if(r.home&&r.tgt&&!r.tgt.dead&&r.life<4.85){")
r("      if(!r.vis)explode(r.pos,r.R||8,r.dmg||200,","      if(r.w)armEnd(r);if(!r.vis)explode(r.pos,r.R||8,r.dmg||200,")
# ---- 凍った敵
r("    if(e.remote){netEnemyStep(e,dt);continue;}\n","    if(e.remote){netEnemyStep(e,dt);if(e.frz>0)frzTick(e,dt);continue;}\n    if(e.frz>0&&frzStep(e,dt))continue;\n")
r("  if(e.grab)releaseGrab(e,false);\n  if(!e.dead)cry(e,'die',1);","  if(e.grab)releaseGrab(e,false);if(e.frz>0)frzDie(e);\n  if(!e.dead)cry(e,'die',1);")
r("===0){actStep(e,A,A.ad,time,","===0&&!(e.frz>0)){actStep(e,A,A.ad,time,")
# ---- 毎コマ、片付け、レーダー、色つきの煙
r("phLod(dt);}\n    if(G.state==='playing'||G.state==='win'","phLod(dt);}armFrame(dt);\n    if(G.state==='playing'||G.state==='win'")
r("  for(const r of rockets)scene.remove(r.mesh);rockets=[];","  for(const r of rockets)scene.remove(r.mesh);rockets=[];armClear();")
r("  if(NET.on&&RP)plot(","  airRadar(plot);if(NET.on&&RP)plot(")
r("else{if(f.kind==='soot')_fc.setRGB(","else{if(f.c)_fc.setRGB(f.c[0],f.c[1],f.c[2]);else if(f.kind==='soot')_fc.setRGB(")
# ---- 二人プレイ
r("  else if(k==='rk'){visRocket(e.slice(2));}","  else if(k==='rk'){visRocket(e.slice(2));}\n  else if(k==='ar'){airNet(e.slice(2));}",2)
r("wk:w.kind==='arc'?'gun':(w.kind||'gun')","wk:w.kind==='arc'?'gun':(w.wk||w.kind||'gun')",2)
r("  if(RP.wk==='gun'){const hit=rayWorld(o,d,.3,220);","  if(rpArm(RP.wk,o,d));else if(RP.wk==='gun'){const hit=rayWorld(o,d,.3,220);")
r("clamp(+e[5],1,20),clamp(+e[6],0,5000),'guest')","clamp(+e[5],1,34),clamp(+e[6],0,40000),'guest')")
r("hurtEnemy(en,clamp(+e[3]||0,0,5000),","hurtEnemy(en,clamp(+e[3]||0,0,40000),")
# 試験のための窓口
r("window.__vr={EN,","window.__vr={ARM,AIR,AD,armModel,airCall,freeze,armSave,armLoad,EN,")
