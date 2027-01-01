# 地下ステージ：作戦 13・14・15 は、前もって計算した形と明かりを読んで作る（part_cw.js）。当たり判定と道案内は part_cwg.js
r("\n/* ---------- Loop ---------- */\n","\n"+open('part_cw.js',encoding='utf-8').read()+open('part_cwg.js',encoding='utf-8').read()+open('part_cwl.js',encoding='utf-8').read()+"\n/* ---------- Loop ---------- */\n")
r("function genCave(){\n","function genCave(){const cd=!CW.old&&CW.d[CWK[stageIdx]];if(cd){rs(600);return cwMake(cd);}\n")
r("  CAVE=null;TERR.on=false;","  CAVE=null;if(CW){CW.D=CW.S=null;REALU.ibl.w=0;}TERR.on=false;")
r("hemi.intensity=.58*(1-.3*k);cvFrame();}","hemi.intensity=.58*(1-.3*k);if(CW.D)cwFrame();cvFrame();}")
# 読み終わるまで待ってから始める（VR も）。前の版で作った途中のセーブと、前の版の相方とは、前の洞くつで遊ぶ
r("function startGame(i,fromNet){\n","function startGame(i,fromNet){\n  if(cwGate(i,fromNet))return;\n")
r("function vrStart(i){uiClose();","function vrStart(i){if(cwGateVr(i))return;uiClose();")
# 作戦を選んだときと、前の作戦が終わったときに、形を先に取りよせておく（ほどくのは出撃のとき）
r("  renderDetail();svUI();\n}","  renderDetail();svUI();cwPre(selMission);\n}")
r("uSet(()=>{selMission=i;})","uSet(()=>{selMission=i;cwPre(i);})")
r("function endGame(win){","function endGame(win){if(win)cwPre(stageIdx+1);")
r("#title #goBtn small{font-size:.68em}","#title #goBtn small{font-size:.68em}\n.cwwait .go{opacity:.55;pointer-events:none}\n#cwMsg{position:fixed;z-index:70;left:50%;top:50%;transform:translate(-50%,-50%);box-sizing:border-box;min-width:270px;padding:15px 26px 17px;text-align:center;pointer-events:none;font:900 16px/1.4 var(--f-jp);letter-spacing:.06em;color:#dff6ff;background:rgba(3,14,26,.94);border:1px solid rgba(58,214,255,.6);box-shadow:0 0 26px rgba(58,214,255,.28);animation:cwIn .2s .3s both}\n#cwMsg[hidden]{display:none}#cwMsg.ng{animation:none;border-color:#ffb04a}#cwMsg.ng i{height:auto;margin-top:5px;background:none;font:700 14px/1.5 var(--f-jp);letter-spacing:.02em;opacity:.9}#cwMsg i{display:block;height:4px;margin-top:11px;background:linear-gradient(90deg,#3ad6ff var(--k,0%),rgba(58,214,255,.2) var(--k,0%))}@keyframes cwIn{from{opacity:0}to{opacity:1}}")
# 二人プレイ：どちらの洞くつで始めたかを、出撃の合図に入れる。参加する側は、新しい地下が分かるページかどうかを知らせる
r("NET.startMsg={t:'start',m,d:diffIdx,seed:NET.seed,ep:NET.ep};","NET.startMsg={t:'start',m,d:diffIdx,seed:NET.seed,ep:NET.ep,cw:cwUse(m)};")
r("NET.startMsg={t:'start',m:stageIdx,d:diffIdx,seed:NET.seed,ep:NET.ep,mid:1};","NET.startMsg={t:'start',m:stageIdx,d:diffIdx,seed:NET.seed,ep:NET.ep,mid:1,cw:CW.D?1:0};")
r("    $('title').hidden=true;startGame(clamp(d.m|0,0,MISSIONS.length-1),true);","    NET.startCw=d.cw?1:0;$('title').hidden=true;startGame(clamp(d.m|0,0,MISSIONS.length-1),true);")
r("NET.mateMn=q.mn|0||q.p&&NET.mateMn||25;","NET.mateMn=q.mn|0||q.p&&NET.mateMn||25;NET.mateCw=q.cw?1:q.p?NET.mateCw|0:0;")
r("mn:MISSIONS.length","mn:MISSIONS.length,cw:1",3)
r("uiV[UI.view](x);VRui.t.needsUpdate=true;}","uiV[UI.view](x);if(CW.ng>performance.now())cwNgDraw(x);VRui.t.needsUpdate=true;}") # 形を読めなかった知らせ（VR の板）
r("function coRejoin(){\n","function coRejoin(){\n  if(CW.D&&!NET.mateCw)return cwOldSay();\n")
# 当たり判定
r("function caveOut(x,y,z,pad){","function caveOut(x,y,z,pad){if(CW.D)return cwOut(x,y,z,pad);")
r("function caveRayLimit(o,d,tmax){\n","function caveRayLimit(o,d,tmax){if(CW.D)return cwRay(o,d,tmax);\n")
r("function caveClamp(v,m){","function caveClamp(v,m){if(CW.D)return cwClamp(v,m);")
r("function atCaveT(o,d,a,L){","function atCaveT(o,d,a,L){if(CW.D){const t=cwRay(_cwO.copy(o).addScaledVector(d,a),d,L-a);return a+t+.01;}")
r("function outB(v,m){if(BOUNDS.path&&CAVE){","function outB(v,m){if(BOUNDS.path&&CAVE){if(CW.D)return m<12?cwW(v.x,v.z)<-m:CAVE.near(v.x,v.z).d>95;")
r("  if(d.y<-1e-4){const t=(groundY(o.x+d.x*Math.min(best,60)","  if(d.y<-1e-4&&!CW.D){const t=(groundY(o.x+d.x*Math.min(best,60)")
r("  if(CAVE){const t=tmin>.5?atCaveT(o,d,tmin,best):caveRayLimit(o,d,best);if(t>tmin&&t<best){best=t;kind='wall';obj=null;}}\n  return {t:best,kind,obj,n:kind==='bld'&&obj.shp?N:null};",
  "  if(CW.D){const t=cwHit(o,d,tmin,best);if(t<best){best=t;kind=CWH.g?'ground':'wall';obj=null;N=CWH.n;}}\n  else if(CAVE){const t=tmin>.5?atCaveT(o,d,tmin,best):caveRayLimit(o,d,best);if(t>tmin&&t<best){best=t;kind='wall';obj=null;}}\n  return {t:best,kind,obj,n:kind==='bld'&&obj.shp||CW.D&&(kind==='wall'||kind==='ground')?N:null};")
r("hit.kind==='prop'||hit.kind==='wall'||!hitNormal(hit,p,n))n.set(-d.x","hit.kind==='prop'||hit.kind==='wall'&&!hit.n||!hitNormal(hit,p,n))n.set(-d.x")
r("  if(hit.kind==='ground'){if(c.k===4){const o=seaAt(p.x)","  if(hit.kind==='ground'&&!CW.D){if(c.k===4){const o=seaAt(p.x)")
r("function duGround(x,z){if(CAVE)return DUC.cave;","function duGround(x,z){if(CAVE)return CW.D&&cwWat(x,z)>CAVE.y(x,z)+.03?DUC.wtr:DUC.cave;")
r("function bulletHole(hit,hp,big){if(hit.kind==='ground'&&seaAt(hp.x))return;","function bulletHole(hit,hp,big){if(hit.kind==='ground'&&(seaAt(hp.x)||CW.D&&cwWat(hp.x,hp.z)>hp.y-.1))return;")
r("if(hit.kind!=='bld'&&hit.kind!=='ground')return;if(!hitNormal(hit,hp,_dn))return;\n","if(hit.kind!=='bld'&&hit.kind!=='ground'&&!(hit.kind==='wall'&&hit.n))return;if(!hitNormal(hit,hp,_dn))return;\n")
r("else if(hit.kind!=='bld'&&hit.kind!=='ground')return true;else if(!hitNormal(hit,hp,_dn))return true;","else if(hit.kind!=='bld'&&hit.kind!=='ground'&&!(hit.kind==='wall'&&hit.n))return true;else if(!hitNormal(hit,hp,_dn))return true;")
r("if(outB(b.position,6)||b.position.y<-10){clampB(b.position,2);b.position.y=p.he.y+1;","if(outB(b.position,6)||b.position.y<(CW.D?groundY(b.position.x,b.position.z)-8:-10)){clampB(b.position,2);b.position.y=p.he.y+1+(CW.D?groundY(b.position.x,b.position.z):0);")
# カメラ：歩ける所の外（川や穴の上）へも出られる。岩と、置いた物に当たったら寄せる
r("  if(G.state!=='title')clampB(camera.position,BOUNDS.path?.5:","  if(G.state!=='title'&&!CW.D)clampB(camera.position,BOUNDS.path?.5:")
r("  if(CAVE){const h=atCaveT(pivot,dir,0,t+2);if(h<t+1.2)t=Math.max(.4,h-1.2);}","  if(CAVE){const h=atCaveT(pivot,dir,0,t+2);if(h<t+1.2)t=Math.max(.4,h-1.2);if(CW.D){const q=atHitB(pivot,dir,0,cwHit(pivot,dir,0,t+.4));if(q<t+.35)t=q>.8?q-.35:q*.55;}}") # 距離の表は 1.5m きざみなので、見えている岩の面でも調べる。壁がすぐうしろにあるときは、.4m より近くまで寄せる
# 飛ぶ物（ロケット、てき弾、手榴弾、針、糸、酸）：弾と同じ、見えている面に当てる
r("function atRkt(p,v,h,L){if(p.y<=Math.max(groundY(p.x,p.z),atTop(p.x,p.z))+.2||CAVE&&caveOut(p.x,p.y,p.z))return true;","function atRkt(p,v,h,L){if(CW.D){if(h>0&&cwPass(p,v,h))return true;}else if(p.y<=Math.max(groundY(p.x,p.z),atTop(p.x,p.z))+.2||CAVE&&caveOut(p.x,p.y,p.z))return true;")
r("function atClr(s,v,L){","function atClr(s,v,L){if(CW.D)L=Math.min(L,cwHit(s,v,0,L));")
r("if(AH.b)return false;if(CAVE)for(let k=.2;k<n;k+=.5)","if(AH.b)return false;if(CW.D)return cwHit(s,f,0,n)>=n&&cwD(s.x,s.y,s.z)>0;if(CAVE)for(let k=.2;k<n;k+=.5)")
r("if(CAVE&&caveOut(r.pos.x,r.pos.y,r.pos.z)){if(r.impact)boom=true;else{r.vel.multiplyScalar(-.4);}}","if(CW.D){if(cwPass(r.pos,r.vel,dt/steps)&&(r.impact||CWH.n[1]<.6)){if(r.impact)boom=true;else{r.pos.addScaledVector(r.vel,-dt/steps);if(r.vm)tossClink(r);cwBnc(r.vel);}}}else if(CAVE&&caveOut(r.pos.x,r.pos.y,r.pos.z)){if(r.impact)boom=true;else{r.vel.multiplyScalar(-.4);}}")
r("w.pos.y<groundY(w.pos.x,w.pos.z)||(CAVE&&caveOut(w.pos.x,w.pos.y,w.pos.z));","w.pos.y<groundY(w.pos.x,w.pos.z)||(CAVE&&(CW.D?cwPass(w.pos,w.vel,dt):caveOut(w.pos.x,w.pos.y,w.pos.z)));")
r("g.pos.y<=groundY(g.pos.x,g.pos.z)+.1||(CAVE&&caveOut(g.pos.x,g.pos.y,g.pos.z));","g.pos.y<=groundY(g.pos.x,g.pos.z)+.1||(CAVE&&(CW.D?cwPass(g.pos,g.vel,dt):caveOut(g.pos.x,g.pos.y,g.pos.z)));")
r("for(;t<2.6;t+=h){v.y-=g*h;p.addScaledVector(v,h);const f=atFloor(p.x,p.z);","for(;t<2.6;t+=h){if(CW.D){const q=cwTos(p,v,h,g);T.push(p.x,p.y,p.z);if(q)break;continue;}v.y-=g*h;p.addScaledVector(v,h);const f=atFloor(p.x,p.z);")
# がけの途中に当たった手榴弾が、がけの上へ飛び移らないように（地面より 1.2m より深ければ、壁として扱う）
r("      if(r.throw){const gy=tossGY(r)+(r.h||.16);\n        if(r.pos.y<=gy){","      if(r.throw){const gy=tossGY(r)+(r.h||.16);\n        if(r.pos.y<=gy&&!(CW.D&&r.pos.y<gy-1.2)){")
r("  if(!n&&CAVE&&caveOut(ex,o.y+d.y*t,ez)){","  if(CW.D){const h=cwHit(o,d,0,t);if(h<t&&(!n||CWH.n[1]<.6)){t=h;n=_amN.set(CWH.n[0],CWH.n[1],CWH.n[2]);}}else if(!n&&CAVE&&caveOut(ex,o.y+d.y*t,ez)){")
# レーダー
r("  if(BOUNDS.path&&CAVE){for(const W_ of [CAVE.wallL,CAVE.wallR])","  if(CW.D)cwRadar(rctx,toR,P.pos.x,P.pos.z,range+14);\n  else if(BOUNDS.path&&CAVE){for(const W_ of [CAVE.wallL,CAVE.wallR])")
# 敵の出る所と動き
r("webCd:rand(1.5,3),burnT:0,burnDps:0};\n  e.pos.y+=groundY(e.pos.x,e.pos.z);","webCd:rand(1.5,3),burnT:0,burnDps:0,cg:null,cs:0};\n  e.pos.y+=groundY(e.pos.x,e.pos.z);if(CW.D&&d.fly){const f=groundY(e.pos.x,e.pos.z);e.pos.y=Math.min(e.pos.y,f+Math.max(2.5,cwUp(e.pos.x,f+1.2,e.pos.z)-2.5));}")
r("function caveWaveSpot(i,n){","function caveWaveSpot(i,n){if(CW.D)return cwSpot(i,n);")
r("const v=clampB(new V3(c[0]+rand(-spr,spr),0,c[1]+rand(-spr,spr)),6);spawnEnemy(g.type,v.x,v.z);","let v=clampB(new V3(c[0]+rand(-spr,spr),0,c[1]+rand(-spr,spr)),6);if(CW.D)v=cwNear(v,c[2]);const e=spawnEnemy(g.type,v.x,v.z);if(CW.D)e.cs=c[2]?2:1;")
r("const nc=Math.max(1,Math.min(7,Math.ceil(n/7))),cs=[];","const nc=Math.max(CW.D&&n>3&&cwSpot2(G.wave,WAVES.length)?2:1,Math.min(7,Math.ceil(n/7))),cs=[];")
r("cs.push(CAVE?[cx+rand(-10,10),cz+rand(-10,10)]:","cs.push(CW.D?cwClu(k,nc,cx,cz):CAVE?[cx+rand(-10,10),cz+rand(-10,10)]:")
r("let kind=opts[RND$()*opts.length|0];const back=","let kind=opts[RND$()*opts.length|0];if(CW.D){const q=cwAmbush(kind,n);if(q)return {kind,pts:q};}const back=")
r("else if(A.kind==='ceiling'&&CAVE){const r=CAVE.near(x,z);e.pos.y=r.y+r.h*.75;e.onGround=false;}","else if(A.kind==='ceiling'&&CAVE){const r=CAVE.near(x,z);if(CW.D){const f=groundY(e.pos.x,e.pos.z);e.pos.y=f+clamp(cwUp(e.pos.x,f+1.2,e.pos.z)-3,3,26);}else e.pos.y=r.y+r.h*.75;e.onGround=false;}")
r("  const base=clampB(new V3(P.pos.x+Math.sin(a)*55,0,P.pos.z+Math.cos(a)*55),3);\n","  const base=clampB(new V3(P.pos.x+Math.sin(a)*55,0,P.pos.z+Math.cos(a)*55),3);if(CW.D){const q=cwAmbush('behind',1);if(q)base.set(q[0][0],0,q[0][2]);}\n")
r("let dx=tp.x-e.pos.x,dz=tp.z-e.pos.z;const dist=Math.hypot(dx,dz)||1;if(e.gv&&e.gv!==e.kv)kmLet(e);dx/=dist;dz/=dist;\n    let want=e.spd,face=null,mvx=dx,mvz=dz;",
  "let dx=tp.x-e.pos.x,dz=tp.z-e.pos.z,dist=Math.hypot(dx,dz)||1;if(e.gv&&e.gv!==e.kv)kmLet(e);dx/=dist;dz/=dist;\n    const cg=CW.D&&e.aggro?cwGuide(e,T,dist,dx,dz):null,gg=!!cg&&!cg.clr&&!e.grab;if(gg&&!cg.see){dx=cg.mx;dz=cg.mz;if(cg.len>9)dist=Math.max(dist,75);} // 地下：目あてまで岩にさえぎられている敵は、道をたどる\n    const lx=gg?cg.mx:dx,lz=gg?cg.mz:dz;let want=e.spd,face=null,mvx=lx,mvz=lz;")
r("    if(e.aggro&&!fly&&rgDive(e,tp.y,dist,dx,dz,dt)){","    if(gg&&want>0){mvx=lx;mvz=lz;}\n    if(e.aggro&&!fly&&rgDive(e,tp.y,dist,dx,dz,dt)){")
r("const j=e.jang||0,dv=e.dvD>0&&rgOn(e,dist)&&rgUp(e,tp.y),ux=dv?Math.sin(e.dvA):dx*Math.cos(j)-dz*Math.sin(j),uz=dv?Math.cos(e.dvA):dz*Math.cos(j)+dx*Math.sin(j);","const j=(e.jang||0)*(gg?.35:1),dv=e.dvD>0&&rgOn(e,dist)&&rgUp(e,tp.y),ux=dv?Math.sin(e.dvA):lx*Math.cos(j)-lz*Math.sin(j),uz=dv?Math.cos(e.dvA):lz*Math.cos(j)+lx*Math.sin(j);")
r("  const GR=30;let H=clamp(D*hk,hmin,hmax),top=0;","  if(CW.D)D=cwLeap(e.pos.x,e.pos.z,ux,uz,D);const GR=30;let H=clamp(D*hk,hmin,hmax),top=0;")
r("  if(CAVE)H=Math.max(2.5,Math.min(H,CAVE.near(e.pos.x,e.pos.z).h-5));","  if(CW.D)H=Math.max(1.2,Math.min(H,Math.min(cwUp(e.pos.x,e.pos.y+1,e.pos.z),cwUp(e.pos.x+ux*D*.5,e.pos.y+1,e.pos.z+uz*D*.5))-3));else if(CAVE)H=Math.max(2.5,Math.min(H,CAVE.near(e.pos.x,e.pos.z).h-5));")
r("if(fly){const ty=e.floor+(CAVE?Math.min(e.alt,CAVE.near(e.pos.x,e.pos.z).h-6):e.alt)+Math.sin(time*1.3+e.phase)*2.5;","if(fly){const ty=(CW.D?cwFlyY(e):e.floor+(CAVE?Math.min(e.alt,CAVE.near(e.pos.x,e.pos.z).h-6):e.alt))+Math.sin(time*1.3+e.phase)*(CW.D?1:2.5);")
r("e.onGround=false;\n    clampB(e.pos);\n","e.onGround=false;\n    if(CW.D){if(fly)cwAir(e.pos,1.6*e.s);else cwPut(CW.D.E,e.pos,e.type==='queen'?3:.15);}else clampB(e.pos);\n")
# 隊員：まっすぐ行けないときは、道をたどる
r("let wx=0,wz=0;if(dd>2.5){const sp=Math.min(dd>14?12.5:dd>6?8:5,dd*2)*bindK(n);wx=dx/dd*sp;wz=dz/dd*sp;}","let wx=0,wz=0;if(dd>2.5){const sp=Math.min(dd>14?12.5:dd>6?8:5,dd*2)*bindK(n);if(CW.D){const q=cwWay(n,gx,gz),a=q.x-n.pos.x,b=q.z-n.pos.z,l=Math.hypot(a,b);if(l>.7){wx=a/l*sp;wz=b/l*sp;}}else{wx=dx/dd*sp;wz=dz/dd*sp;}}")
# 人の歩き方：急な坂と段（cwSteep）、岩や柱は横へよけて通る（cwTurn。前へ進むときは 1.9m まで、見えない後ろや横へ進むときは 2.6m まで）、跳んで頭が岩に当たったら落ちる（cwBump）
r("  }else if(P.rollT>0){P.rollT-=dt;const rk=P.rollT/.62,rv=8+10*rk;P.vel.x=P.rollDir.x*rv;P.vel.z=P.rollDir.z*rv;}\n  else{const k=Math.min(1,dt*(P.onGround?12:3));P.vel.x+=(wish.x*spd-P.vel.x)*k;P.vel.z+=(wish.z*spd-P.vel.z)*k;}",
  "  }else if(P.rollT>0){P.rollT-=dt;const rk=P.rollT/.62,rv=8+10*rk,D=CW.D?cwRot(P.rollDir,cwTurn(P,CWA,P.rollDir,dt,1.9),_cwB):P.rollDir;P.vel.x=D.x*rv;P.vel.z=D.z*rv;}\n  else{const k=Math.min(1,dt*(P.onGround?12:3));if(CW.D){const l=Math.hypot(wish.x,wish.z),a=cwTurn(P,CWA,wish,dt,wish.x*Math.sin(P.yaw)+wish.z*Math.cos(P.yaw)>l*.5?1.9:2.6);if(a)wish.copy(cwRot(wish,a,_cwB));if(l>.05&&P.onGround)wish.multiplyScalar(cwUphill(P.pos.x,P.pos.z,wish.x/l,wish.z/l));}P.vel.x+=(wish.x*spd-P.vel.x)*k;P.vel.z+=(wish.z*spd-P.vel.z)*k;}")
r("  P.vel.y-=28*dt;P.pos.addScaledVector(P.vel,dt);\n","  P.vel.y-=28*dt;const cwx=P.pos.x,cwz=P.pos.z;if(CW.D)cwBump(P.pos,P.vel,dt);P.pos.addScaledVector(P.vel,dt);if(CW.D)cwSteep(P.pos,P.onGround,dt);\n")
r("||atStick(P,c.floor)){atRise(P.pos","||atStick(P,c.floor)&&!(CW.D&&cwGr(P.pos.x,P.pos.z)>CWSM)){atRise(P.pos")
r("if(n.pos.y<=c.floor||atStick(n,c.floor)){atRise(n.pos","if(n.pos.y<=c.floor||atStick(n,c.floor)&&!(CW.D&&cwGr(n.pos.x,n.pos.z)>CWSM)){atRise(n.pos")
r("  clampB(P.pos,.5);P.floorY=c.floor;}\n","  clampB(P.pos,.5);if(CW.D)cwWalk(P,CWA,cwx,cwz,dt);P.floorY=c.floor;}\n")
r("    n.vel.y-=28*dt;n.pos.addScaledVector(n.vel,dt);\n    const c=collide(n.pos,.55,.3);","    n.vel.y-=28*dt;let st=false;if(CW.D)cwBump(n.pos,n.vel,dt);n.pos.addScaledVector(n.vel,dt);if(CW.D)st=cwSteep(n.pos,n.onGround,dt);\n    const c=collide(n.pos,.55,.3);")
r("    if((c.hit||AT.hit&&AT.hh<1.9)&&n.onGround&&dd>4&&n.downT<=0)n.vel.y=9.5;","    if((c.hit||st||AT.hit&&AT.hh<1.9)&&n.onGround&&dd>4&&n.downT<=0)n.vel.y=9.5;")
# 途中のセーブに、どちらの洞くつかを残す
r("  return {v:1,m:stageIdx,d:diffIdx,run:SV.run,","  return {v:1,m:stageIdx,cw:CW.D?1:0,d:diffIdx,run:SV.run,")
# 誘導ミサイルの道（part_nav.js）：まん中の線は見えている岩の面で、まわりの線は距離の表で調べる。道は、敵の道案内と同じ点をたどる
r("  if(CAVE){for(let t=1;t<L;t+=1.6)if(caveOut(a.x+d.x*t,a.y+d.y*t,a.z+d.z*t))return false;}else if(TERR.on","  if(CAVE){if(CW.D){if(cwHit(a,d,0,L)<L)return false;}else for(let t=1;t<L;t+=1.6)if(caveOut(a.x+d.x*t,a.y+d.y*t,a.z+d.z*t))return false;}else if(TERR.on")
r("if(CAVE){for(let t=0;t<L-3;t+=2)if(caveOut(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t))return false;}","if(CAVE){if(CW.D){if(cwRay(o,d,L-3)<L-3)return false;}else for(let t=0;t<L-3;t+=2)if(caveOut(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t))return false;}")
r("function nvTun(p0,p1){","function nvTun(p0,p1){if(CW.D)return cwTun(p0,p1);")
# ロックオンの「見えているか」（part_lock.js の lkSee）：弾と同じ、見えている岩の面で
r("  if(CAVE)return !(caveRayLimit(o,d,m)<m);","  if(CAVE)return CW.D?cwHit(o,d,a,m)>=m:!(caveRayLimit(o,d,m)<m);")
# VR の街のまとめ（part_world.js の take）に、洞くつの形を入れない（入れると、全部の区画と、近く用・遠く用の形が、いつも重ねて描かれる）
r("o.isInstancedMesh||o.isSkinnedMesh||o.renderOrder)return null","o.isInstancedMesh||o.isSkinnedMesh||o.renderOrder||o.userData.cw)return null")
# そのかわり、描く物の一覧（CULL.live）には、いま見えていない区画の形も、始めから全部入れておく（入れないと、VR で岩の壁が描かれない）
r("const walk=m=>{if(!m.visible)return;if(m.isInstancedMesh)","const walk=m=>{if(m.userData.cw){any=true;return;}if(!m.visible)return;if(m.isInstancedMesh)")
# 水面の映りに、ひとつ前のコマの画面を使う
r("WTU.r=MAPTYPE==='gorge'||MAPTYPE==='port'?1:0;","WTU.r=MAPTYPE==='gorge'||MAPTYPE==='port'||MAPTYPE==='underground'&&CW.D&&CW.wt?1:0;")
# 試験用：3 つの地下の形を先に読んで、消さずに持つ（出撃がすぐ始まる）
r("window.__vr={get rockets()","window.__vr={cwOn:()=>CW.D?CWK[stageIdx]:'',cwAll:()=>{CW.keep=1;return Promise.all([12,13,14].map(i=>cwLoad(i)||0)).then(()=>1);},get rockets()")
# 爆発で、天井から砂と小石が落ちる（part_cwl.js）
r("  if(xfOn()){xfBoom(p,R);return;}\n","  cwlQuake(p,R);if(xfOn()){xfBoom(p,R);return;}\n")
# ---- 爆発の煙としぶきの明るさ。新しい地底の hemi は、人と敵に当てる光そのもの（岩の明るさに合わせてある）なので、前の地底のように何倍にもしない
r("h=hemi.intensity*3.2,a=hemi.color,b=hemi.groundColor;A.x","h=hemi.intensity*(CW.D?1:3.2),a=hemi.color,b=hemi.groundColor;A.x")
r("U.fSky.value.set(a.r*h,a.g*h,a.b*h).multiplyScalar(1.7);U.fGnd.value.set(b.r*h,b.g*h,b.b*h).multiplyScalar(1.7);","U.fSky.value.set(a.r*h,a.g*h,a.b*h).multiplyScalar(CW.D?1:1.7);U.fGnd.value.set(b.r*h,b.g*h,b.b*h).multiplyScalar(CW.D?1:1.7);")
