# 高架道路、神社、塔など、大きな物が壊れる（part_kowa.js：しくみ、part_kohw.js：高架道路、part_kowb.js：神社と、街の目印）
i=s.index("function farFrame"); s=s[:i]+open('part_kowa.js',encoding='utf-8').read()+open('part_kohw.js',encoding='utf-8').read()+open('part_kowb.js',encoding='utf-8').read()+s[i:]
# ---- 街を作るとき：どの物が高架道路の物かを覚え、全部作り終えてから、壊れる単位に分ける
r("function clearMap(){atClear();","function clearMap(){koClear();atClear();")
r("vtDip();}\n  else if(type==='forest')genForest();","vtDip();koReg(type);}\n  else if(type==='forest')genForest();")
r("  slab(cx,(z0+z1)/2,w,L,H,deckMat(),true);","  const kw=koMark();koDeck(slab(cx,(z0+z1)/2,w,L,H,deckMat(),true),xa);")
r("if(twTake(lm,{name:'高架の街灯',d0:MOB?40:80,tr:.32,te:.03}))worldGroup.add(lm);","kw.lamp=twTake(lm,{name:'高架の街灯',d0:MOB?40:80,tr:.32,te:.03});if(kw.lamp)worldGroup.add(lm);else kw.lamp=TWS.L[TWS.L.length-1];")
r("  if(VR.st)vstDeck(ZS,R0,xa,H);","  if(VR.st)vstDeck(ZS,R0,xa,H);\n  koHwMark(kw,{R0,xa,xb,z0,z1,H,PZ,ZS,GA});")
# ---- 神社と目印：足した物の一覧と、神社の形の中の番号を覚える
r("    atLand(k,cx,cz,n0_,m0_);}","    atLand(k,cx,cz,n0_,m0_);koLand(k,cx,cz,n0_,m0_);}")
r("H.side=side;H.pt=pt;","H.at=()=>A[0].p.length/3;H.side=side;H.pt=pt;")
r("rp=shC('#d9c59a');\n","rp=shC('#d9c59a'),mk=[],km=n=>mk.push([n,H.at()]);km('hall');\n")
r("    const tz=13;for(const s of [1,-1]){","    km('torii');const tz=13;for(const s of [1,-1]){")
r("  for(const s of [1,-1]){const x=s*4.2;K.lath(x,7,","  for(const s of [1,-1]){km('lan'+s);const x=s*4.2;K.lath(x,7,")
r("    const X=s*3.6,Z=4.1;A(","    km('koma'+s);const X=s*3.6,Z=4.1;A(")
r("  for(let q=0,v=2.6;v<15.4;q++){","  km('path');for(let q=0,v=2.6;v<15.4;q++){")
r("  {const X=10,Z=4.2;for(const a of [-1.25,1.25])","  km('cho');{const X=10,Z=4.2;for(const a of [-1.25,1.25])")
r("  {const X=-9.6,Z=3.6;for(const a of [-1.3,0,1.3])","  km('ema');{const X=-9.6,Z=3.6;for(const a of [-1.3,0,1.3])")
r("  for(const s of [1,-1]){A(s*15.35,0,-15.5,","  km('rim');for(const s of [1,-1]){A(s*15.35,0,-15.5,")
r("  SHG=K.done();SHG.userData.keep=true;","  SHG=K.done();SHG.userData.keep=true;SHG.userData.mk=mk;")
r("if(twTake(im,{name,d0:MOB?d0:d0*2.5,tr:.3,te:.006}))worldGroup.add(im);}","const mt=new M4(),tk=(im.getMatrixAt(0,mt),twTake(im,{name,d0:MOB?d0:d0*2.5,tr:.3,te:.006}));if(tk)worldGroup.add(im);shPut.l={g,m:mt,s:tk||TWS.L[TWS.L.length-1],ap:atDeco.l};}")
r("神社:.18,","")   # 神社の、人が乗る高さの地図は、部分ごとに作る（koShrine）
# ---- アーケード（商店街の屋根）と歩道橋
r("if(side){slab(x0+16,z0b-1.1,30,3.4,4.2,am,true,.25);blocked.push([x0,x0+32,z0b-2.9,z0b+.7]);","const mk=koMark();if(side){slab(x0+16,z0b-1.1,30,3.4,4.2,am,true,.25);blocked.push([x0,x0+32,z0b-2.9,z0b+.7]);")
r("for(let p=0;p<=5;p++)solidBox(x0-2.5,z0b+1+p*6,.25,.25,4.1,am);}\n      n++;}}","for(let p=0;p<=5;p++)solidBox(x0-2.5,z0b+1+p*6,.25,.25,4.1,am);}\n      KO().ld.push({k:'arc',cx:side?x0+16:x0-1.1,cz:side?z0b-1.1:z0b+16,q:side?0:1,ob:worldGroup.children.slice(mk.c),bs:buildings.slice(mk.b),br:bridges[mk.r],sl:SLABS[mk.l]});n++;}}")
r("bridges.push(br);n++;\n  }\n}\nfunction dropRails","KO().ld.push({k:'foot',cx:vert?R0+H:A0,cz:vert?A0:R0+H,q:vert?0:1,H,br,bi:bridges.length});bridges.push(br);n++;\n  }\n}\nfunction dropRails")
r("for(const br of bridges){if(!br.alive)continue;const cx=clamp(p.x,br.minX,br.maxX)","for(const br of bridges){if(!br.alive||br.ko)continue;const cx=clamp(p.x,br.minX,br.maxX)")
r("if(br&&br.alive){br.hp=0;br.alive=false;if(br.mesh)br.mesh.visible=false;dropRails(br);if(!e[3])","if(br&&br.ko){koBreak(br.ko,[0,0,0,0],e[3]);}else if(br&&br.alive){br.hp=0;br.alive=false;if(br.mesh)br.mesh.visible=false;dropRails(br);if(!e[3])")   # 前の版の相手は 'ko' を知らないので、'br' も送る（koBreak）
r("if(b&&b.alive&&!b.fixed){b.hp=0;b.alive=false;","if(b&&b.ko){if(!R.ko)koBreak(b.ko,[0,0,0,0],1);}else if(b&&b.alive&&!b.fixed){b.hp=0;b.alive=false;")   # 歩道橋：前の版で作ったセーブだけ、ここで壊す（新しいセーブは koLoad が、向きも同じに壊す）
# ---- 港のクレーンと照明塔
r("atLook('crane',buildings.slice(-4),[[cg]],B-12,cz,.12);}","atLook('crane',buildings.slice(-4),[[cg]],B-12,cz,.12);KO().ld.push({k:'crane',cx:B-12,cz,bs:buildings.slice(-4),ob:[m]});}")
r("atLook('rtg',buildings.slice(-6),[[g]],cx,cz,.12);","atLook('rtg',buildings.slice(-6),[[g]],cx,cz,.12);KO().ld.push({k:'rtg',cx,cz,bs:buildings.slice(-6),ob:[m]});")
r("if(twTake(lim,{name:'照明塔',d0:MOB?40:120,tr:.4,te:.012}))worldGroup.add(lim);","{const t=twTake(lim,{name:'照明塔',d0:MOB?40:120,tr:.4,te:.012});if(t)worldGroup.add(lim);KO().lt={s:t||TWS.L[TWS.L.length-1],ap:atDeco.l,L:lt};}")
r("function atDeco(im,o){const s=o&&AT_DE[o.name];","function atDeco(im,o){atDeco.l=[];const s=o&&AT_DE[o.name];")
r("for(let i=0;i<im.count;i++)atSet(q,A,i*16);}","for(let i=0;i<im.count;i++)atDeco.l.push(atSet(q,A,i*16));}")
r("  if(k==='shrine')return atLook('la:'+k,L,[[shGeo(),new THREE.Matrix4().makeRotationY(Math.PI)]],cx,cz,0);","  if(k==='shrine')return;")
r("const ruKind=b=>b.insts?","const ruKind=b=>b.kd?b.kd:b.insts?")
r("for(const b of buildings)if(b.hp!==Infinity)asNeed('g_'+ruKind(b));}","for(const b of buildings)if(b.hp!==Infinity)asNeed('g_'+ruKind(b));for(const K of KO().L)asNeed('g_'+(K.kd||'rc'));}")
# ---- 描き方（スマホと PC）：区間ごとの形は、材質と区画（128m）ごとにまとめ、どこがどの区間かを覚える
r("A.color?A.color.itemSize:0,big?'B':","A.color?A.color.itemSize:0,o.userData.ko?'K'+Math.floor(twV.x/128)+','+Math.floor(twV.z/128):big?'B':")   # 区画（128m）ごと。街の全部を 1 つにまとめると、遠くの高架や神社の影まで毎コマ描く（三角形が 3% ふえる）
r("i+=x?x.count:c;v+=c;gone.add(o);g.dispose();}","if(o.userData.ko)o.userData.koM=[null,v,c];i+=x?x.count:c;v+=c;gone.add(o);g.dispose();}")
r("m.receiveShadow=L[0].receiveShadow;worldGroup.add(m);}\n  if(gone.size)","m.receiveShadow=L[0].receiveShadow;worldGroup.add(m);for(const o of L)if(o.userData.koM)o.userData.koM[0]=m;}\n  if(gone.size)")
r("const l=g.children[g.children.length-1];let n=3;","koWarm((q,m)=>{const a=shade(new THREE.Mesh(q,m),!m.transparent,true);a.frustumCulled=false;g.add(a);});const l=g.children[g.children.length-1];let n=3;")   # スマホと PC（ruWarm）
r("vrT('層');vwUpload();vrT('街');","vrT('層');koLay();vwUpload();vrT('街');")
r("if(c)add(c.mesh.geometry,b);}} // 最後は、爆発して焼けた車","if(c)add(c.mesh.geometry,b);} // 最後は、爆発して焼けた車\n  koWarm((q,m)=>{const a=shade(new THREE.Mesh(q,m),!m.transparent,true);a.userData.vwK=true;a.frustumCulled=false;g.add(a);});}")   # VR（vwmBreak）
r("if(debrisMesh.visible&&debrisMesh.count)_dyn.push(debrisMesh);return _dyn;}","for(const K of KO().F)if(Math.hypot(K.x-c.x,K.z-c.z)<R+K.r)for(const o of K.M)if(o.mesh.castShadow)_dyn.push(o.mesh);if(debrisMesh.visible&&debrisMesh.count)_dyn.push(debrisMesh);return _dyn;}")   # VR：落ちている間の影
# ---- 傷
r("  if(NET.guest)return;\n  if(b.state!==0||b.hp===Infinity)return;b.hp-=dmg;","  if(NET.guest)return;if(b.ko){koHit(b.ko,dmg,null);return;}\n  if(b.state!==0||b.hp===Infinity)return;b.hp-=dmg;")
r("  if(!visual)for(const b of buildings){\n    if(b.state!==0)continue;\n    const cx=clamp(p.x,b.minX,b.maxX),cy=clamp(p.y,0,b.top)","  if(!visual)koBoom(p,R,dmg);\n  if(!visual)for(const b of buildings){\n    if(b.state!==0||b.ko)continue;\n    const cx=clamp(p.x,b.minX,b.maxX),cy=clamp(p.y,0,b.top)")
# ---- 毎コマ。落ちている間は、その上に乗っていられる
r("updatePhysics(dt);updateBuildings(dt);updateWater(dt);","updatePhysics(dt);updateBuildings(dt);koStep(dt);updateWater(dt);")
r("  AT.f=r>=.6?atRough(pos.x,pos.z):-1e9;if(AT.f>floor)floor=AT.f;","  if(KO().F.length)floor=koFloor(pos,floor);\n  AT.f=r>=.6?atRough(pos.x,pos.z):-1e9;if(AT.f>floor)floor=AT.f;")
# ---- がれきの高さの地図：1 の高さを、物ごとに決められるようにする（高架の がれきは、2.5m より高い所がある）
r("const y=q.h[j*q.nx+i]*.01*q.k;if(y>.03&&y>f)f=y;","const y=q.h[j*q.nx+i]*q.u*q.k;if(y>.03&&y>f)f=y;")
r("for(const q of AT.R){const top=q.mx*.01*q.k;if(top<.05)continue;","for(const q of AT.R){const top=q.mx*q.u*q.k;if(top<.05)continue;")
r("st=.16/Math.max(Math.hypot(d.x,d.z),.25),uk=.01*q.k;","st=.16/Math.max(Math.hypot(d.x,d.z),.25),uk=q.u*q.k;")
r("const y=q.mx*.01*q.k;if(y>f)f=y;}return f;}","const y=q.mx*q.u*q.k;if(y>f)f=y;}return f;}")
r("function atSoft(h,nx,nz){const n=nx*nz,A=atBlur(h,nx,nz,3),C=new Float32Array(n);for(let i=0;i<n;i++)A[i]=Math.min(h[i],A[i]+60);","function atSoft(h,nx,nz,l){const n=nx*nz,A=atBlur(h,nx,nz,3),C=new Float32Array(n);l=l||60;for(let i=0;i<n;i++)A[i]=Math.min(h[i],A[i]+l);")
# 下にすきまのある所（倒れた鉄骨、かたむいた道）：lo がすきまの天井、g0 が床。体の高さが入れば通れて、弾も通る
r("this.K=null;this.x0=this.x1=this.z0=this.z1=0;}","this.K=null;this.x0=this.x1=this.z0=this.z1=0;this.lo=this.g0=this.nv=null;}")
r("const H=q.h,i0=Math.max(0,Math.floor((lx-R)/s)),i1=Math.min(nx-1,Math.floor((lx+R)/s)),j0=Math.max(0,Math.floor((lz-R)/t)),j1=Math.min(nz-1,Math.floor((lz+R)/t));let bp=1e-4,","const H=q.h,lo=q.lo,g0=q.g0,hd=lo?(pos.y+1.85-q.y)/(q.u*q.k):0,i0=Math.max(0,Math.floor((lx-R)/s)),i1=Math.min(nx-1,Math.floor((lx+R)/s)),j0=Math.max(0,Math.floor((lz-R)/t)),j1=Math.min(nz-1,Math.floor((lz+R)/t));let bp=1e-4,")
r("const v=H[j*nx+i];if(v<=lim)continue;const ax=i*s,","const v=H[j*nx+i];if(v<=lim||lo&&lo[j*nx+i]>hd&&g0[j*nx+i]<=lim)continue;const ax=i*s,")
r("if(i>=0&&j>=0&&i<nx&&j<nz&&H[j*nx+i]>lim)continue;","if(i>=0&&j>=0&&i<nx&&j<nz&&H[j*nx+i]>lim&&!(lo&&lo[j*nx+i]>hd&&g0[j*nx+i]<=lim))continue;")
r("const v=H[j*nx+i];if(!v||v>lim)continue;const y=q.y+v*uk-gy;","let v=H[j*nx+i];if(q.lo&&q.lo[j*nx+i]>l0)v=q.g0[j*nx+i];if(!v||v>lim)continue;const y=q.y+v*uk-gy;")
r("let y=atFoot(q,pos,gy);if(q.w){","let y=atFoot(q,pos,gy);if(q.w&&!(q.lo&&atGap(q,pos.x,pos.z))){")
r("function atPush(q,pos){","function atGap(q,x,z){const i=Math.floor((x-q.x-q.ox)/q.s),j=Math.floor((z-q.z-q.oz)/q.s);return i>=0&&j>=0&&i<q.nx&&j<q.nz&&q.lo[j*q.nx+i]>0;}\nfunction atPush(q,pos){")
r("const y=q.h[j*q.nx+i]*uk;if(y>.04&&o.y+d.y*t<y){","const n=j*q.nx+i,y=q.h[n]*uk,p=o.y+d.y*t;if(y>.04&&p<y&&!(q.lo&&p<q.lo[n]*uk&&p>q.g0[n]*uk)){")
r("function atTop(x,z){","function atTop(x,z,p){")
r("const y=q.h[j*q.nx+i]*q.u*q.k;if(y>.03&&y>f)f=y;","const n=j*q.nx+i,y=(q.lo&&p<q.lo[n]*q.u*q.k?q.g0[n]:q.h[n])*q.u*q.k;if(y>.03&&y>f)f=y;")
r("Math.max(groundY(p.x,p.z),atTop(p.x,p.z))+.2","Math.max(groundY(p.x,p.z),atTop(p.x,p.z,p.y))+.2")
r("const t=atTop(x,z);if(t>g+.04&&y<t+.45)return 'fg';","const t=atTop(x,z,y);if(t>g+.04&&y<t+.45)return 'fg';")
# 車両：落ちた高架の床のような、急で高い所へ乗り上げる間だけ、上へ動く速さが 6m/s をこえないように減速する（ふつうの がれきでは 6.5 まで。そこは前のまま）
r("fl=Math.max(fl,T.gh);v.pos.y+=(fl-v.pos.y)*Math.min(1,dt*(fl>v.pos.y?5:7));","fl=Math.max(fl,T.gh);koUp(v,(fl-v.pos.y)*5,dt);v.pos.y+=(fl-v.pos.y)*Math.min(1,dt*(fl>v.pos.y?5:7));")
r("else{v.vy=0;v.pos.y+=(fl-y)*Math.min(1,dt*15);}","else{v.vy=0;koUp(v,(fl-y)*15,dt);v.pos.y+=(fl-y)*Math.min(1,dt*15);}")
# 誘導ミサイルの道：残骸の高い所（傾いた塔など）と、上に渡っている鉄骨を、ふさがっている所に数える
r("let g=Math.max(groundY(x,z),atRough(x,z));if(TERR.on)for(const u of [-1,1])","let g=Math.max(groundY(x,z),atRough(x,z));const kw=AT.R.length>0&&koNv(x,z,NVM);if(kw&&KNV.a>g)g=KNV.a;if(TERR.on)for(const u of [-1,1])")
r("put(b.y0,b.top);return NV.m[n]=m;}","put(b.y0,b.top);if(kw&&KNV.c)put(KNV.b,KNV.c);return NV.m[n]=m;}")
# ---- がれきの形（part_rub.js）を、高架や神社でも使えるように
r("  const hm=kd==='rc'?clamp(.45+b.h*.014,.55,1.25)","  const hm=b.hm!==undefined?b.hm:kd==='rc'?clamp(.45+b.h*.014,.55,1.25)")
r("ex=kd==='rc'?1.5:1.1,p=","ex=b.ex||(kd==='rc'?1.5:1.1),p=")
r("  if(kd==='rc'){const N=(d,a,z)=>clamp(Math.round(A/d),a,big?z*1.5|0:z);\n    // 重なって落ちた床","  if(b.rf)b.rf({put,scat,lumps,rim,on,tilt,H,r,R,big,A,hw,hd});else if(kd==='rc'){const N=(d,a,z)=>clamp(Math.round(A/d),a,big?z*1.5|0:z);\n    // 重なって落ちた床")
# ---- 崩れる音：地面に着くまでの秒を、物ごとに（b.gt）
r("T=br?.85:2.6;SFX.off[nm]","T=b.gt||(br?.85:2.6);SFX.off[nm]")
# ---- 二人プレイとセーブ
r("  else if(k==='bd'){","  else if(k==='ko'){const K=KO().L[e[2]|0];if(K)koBreak(K,[e[3]|0,e[4]|0,e[5]|0,e[6]|0],e[7]);}\n  else if(k==='bd'){")
r("buildings.forEach((b,i)=>{if(b.state)hostEv('bd',i,1);});","buildings.forEach((b,i)=>{if(b.state&&!b.ko)hostEv('bd',i,1);});for(const K of KO().L)if(K.st)hostEv('ko',K.i,...K.par,1);")
r("buildings.forEach((q,i)=>{if(SV.rl&&SV.rl.has(q))return;","buildings.forEach((q,i)=>{if(q.ko||SV.rl&&SV.rl.has(q))return;")
r("[i,Math.round(q.c.x*10),Math.round(q.c.z*10)]).filter(Boolean),s,c,arm:armSave()};}","[i,Math.round(q.c.x*10),Math.round(q.c.z*10)]).filter(Boolean),ko:koSave(),s,c,arm:armSave()};}")
r("  for(let i=0;i<R.b.length;i+=3)T(()=>{const b=B(R.b[i]","  T(()=>koLoad(R.ko));\n  for(let i=0;i<R.b.length;i+=3)T(()=>{const b=B(R.b[i]")
r("function addRubble(b){rubbleMound(b);ruGrow(b,1);}","function addRubble(b){rubbleMound(b);ruGrow(b,1);koMatoAdd([],b,(b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2);}")   # ふつうの建物の がれきも、近くの物どうしでまとめて描く
r("if(p>=1&&VR.on&&VW.live0&&!m.userData.ruS){m.userData.ruS=1;VW.live0.push(m);","if(p>=1&&VR.on&&VW.live0&&!m.userData.ruS){m.userData.ruS=1;koCast(m);")   # 描く一覧に 2 回入れない
r("vwBakeW(o);CULL.live.push(o);}","vwBakeW(o);if(!CULL.live.includes(o))CULL.live.push(o);}")   # 前の版は、こわれた建物の がれきが、この一覧に 2 回入り、Quest で 2 回描いていた
# ---- ふつうの建物が崩れたとき：付いていた物を残さない（part_kowa.js の bdLeft）。非常階段の看板と鉄は、ほかの物とまとめて描いていることがある（128m の区画に 1 棟だけ建つビル）ので、まとめた形の中の分も消す（前は、看板だけが宙に残った）
r("function dropStairs(b){const S=b.stairs;if(!S)return;b.stairs=null;","function dropStairs(b){bdLeft(b);const S=b.stairs;if(!S)return;b.stairs=null;")
r("  for(const m of S.ms)m.visible=false;","  for(const m of S.ms){const g=m.userData.koM;if(g&&g[0])koZero(g[0],g[1],g[2]);m.visible=false;}")
r("function unbatchB(b){sgFall(b);","function unbatchB(b){sgFall(b);vstFall(b);")   # 非常階段も、建物といっしょに沈ませる（part_stair.js）
r("if(p>=1){b.state=2;b.mesh.visible=false;addRubble(b);}","if(p>=1){b.state=2;b.mesh.visible=false;vstEnd(b);addRubble(b);}")
