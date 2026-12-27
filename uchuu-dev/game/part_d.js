// ---- ゲームの更新のあと：視点と表示を合わせる
function vrAfter(dt){
  camOff.dist=0;FP.on=true;G.zoom=false;player.visible=false;const V=VEH.cur,pl=G.state==='playing';
  if(gunPivot.parent!==VR.R){const g=gunPivot;VR.home={par:g.parent,p:g.position.clone(),r:g.rotation.clone(),s:g.scale.clone()};VR.R.add(g);}
  gunPivot.scale.setScalar(vrGunScale());if(gunPivot.visible)for(const k in WVAR)if(WVAR[k].visible)vrBake(WVAR[k]);
  // 反動とリロードの動き（見た目だけ。狙いは手の向きのまま）
  if(NET.fireN!==VR.fireN){VR.fireN=NET.fireN;const w=W.st[W.cur],big=!(w.kind==='gun'&&w.rof>4);VR.kick=big?1:.4;vrBuzz('gun',big?.9:.35,big?80:25);if(VR.two)vrBuzz('sup',.3,30);vsFire(w);}
  VR.kick*=Math.exp(-dt*16);const w=W.st[W.cur],rl=w&&W.reloadT[W.cur]>0?Math.sin(Math.PI*(1-W.reloadT[W.cur]/w.reload)):0;
  gunPivot.position.set(0,-.005-rl*.04,.03+VR.kick*.045);gunPivot.rotation.set(VR.kick*.07-rl*.55,Math.PI,rl*.35);gunPivot.visible=P.downT<=0&&!V;
  tkFrame(dt);coCrew(dt);fpAfter(dt);
  const dy=P.pos.y-VR.y;if(!P.onGround||Math.abs(dy)>1.5)VR.y=P.pos.y;else VR.y+=dy*Math.min(1,dt*14); // 段差をなめらかに
  if(!vkEye(V,dt))VR.seat+=((V?(VTanks.has(V)?TK.seat+(VTanks.get(V).h*.7):1.95):P.downed?-.72:0)-VR.seat)*Math.min(1,dt*(V&&VR.seat>1.2?14:P.downed||VR.seat<-.05?2.2:4)); // 戦車では、砲塔の上から身を乗り出した高さ
  vrPlace();mgArms(dt);vkArms(dt);
  const hs=Math.hypot(P.vel.x,P.vel.z),mv=pl?clamp(hs/(reduceMotion?3:6),0,1):0,U=VRvig.material.uniforms;
  U.k.value+=(mv*VRC.vign-U.k.value)*Math.min(1,dt*8);U.r.value=pl?Math.min(1,G.dmgFlash+(P.downed?.6:P.hp/P.maxhp<.3?.3:0)):0;VRvig.visible=U.k.value>.02||U.r.value>.02;
  if(!!V!==!!VR.hv){VR.hv=!!V;vrHands();if(V)VR.helpT=Math.max(VR.helpT,9);}
  vaListen();vnFrame(dt);vsFrame(dt);
  if(VR.lobby){VRbar.visible=VRdot.visible=VRarc.visible=VRthr.visible=VRmk.m.visible=false;vrHud(dt);hgFrame(dt);}
  else{vrCull(dt);gsFrame(true);vrSquad(dt);vrHud(dt);vrReticle();vrThreat(dt);}
  VR.helpT-=dt;VRhR.m.visible=VRhL.m.visible=VRS.help&&(VR.lobby||(pl&&VR.helpT>0));
}
function vrStill(){VRbar.visible=false;fpAfter(1/72);vrPlace();mgArms(1/72);vkArms(1/72);VRhd.visible=VRvig.visible=VRarc.visible=VRthr.visible=VRmk.m.visible=VRdot.visible=false;VRhR.m.visible=VRhL.m.visible=VRS.help;} // 一時停止中
// 敵の殻のてかりは、VR では細かくちらつくので抑える
function vrShine(k){for(const m of [...meshes.flat(),...LODM])if(m&&m.material&&m.material.specular){const s=m.material;if(!s.userData.sp)s.userData.sp=s.specular.clone();s.specular.copy(s.userData.sp).multiplyScalar(k);}}
// ---- 出入り
const VTM={};function vrT(k){const t=performance.now();if(VTM.k)VTM[VTM.k]=Math.round((VTM[VTM.k]||0)+t-VTM.t);VTM.k=k;VTM.t=t;}
function vrStart(i){uiClose();VR.loading=true;VR.overT=0;setTimeout(()=>{if(!VR.on)return;for(const k in VTM)delete VTM[k];
  vrT('世界');VR.lobby=false;VR.room.visible=false;hgShow(false);worldGroup.visible=true;startGame(i);if(CULL.grp)CULL.grp.visible=true;VR.mode='seat';VR.seat=0;VR.cal=false;VR.hurt=null;VR.near=null;VRC.q=1;ALIVE_CAP=130;if(EN.ld===2&&!EN.ok){VKA.q.push(...EN.tex);enOn();}else if(EN.ld===3)veInit();tkOff();
  vrT('準備');vlInit();VL.on=true;REALX.scan();vrT('街');if(!VR.dump)vrCullOn();gsBuild();vrT('空');vrSky(true);vrT('奥まり');vlAO();vlStatic();VL.lt=0;VLPT.length=0;vrT('映り');fpEnv(P.pos.clone().setY(P.pos.y+1.6));vrT('');
  VR.n=(VR.n||0)+1;VR.helpT=VR.n<3?40:0;VR.warm=3;VWU.t=performance.now()+1800;VWU.t2=0;},350);for(const w of save.loadout.map(wstat)){const k=fpKey(w);if(k)fpGun(k);}}
async function vrEnter(){
  const b=$('vrBtn');b.disabled=true;initAudio();
  try{
    const s=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']});
    s.addEventListener('end',vrLeave);s.addEventListener('visibilitychange',()=>{if(s.visibilityState!=='visible')vrPause();});
    VR.s=s;await renderer.xr.setSession(s);try{s.renderState.baseLayer.fixedFoveation=1;}catch(e){}
    try{const f=s.supportedFrameRates;if(f&&Array.from(f).some(v=>Math.abs(v-72)<1))await s.updateTargetFrameRate(72);}catch(e){} // 90 より 72 のほうが 1 コマに使える時間が長い
    VR.pv=player.visible;VR.on=true;for(const r of [VR.rig,VR.cam,VRdot,VRbar,VRmk&&VRmk.m])if(r)r.traverse(o=>{for(const m of [].concat(o.material||[]))if(m.isMeshBasicMaterial||m.isShaderMaterial||m.isSpriteMaterial){if(m.toneMapped){m.toneMapped=false;m.needsUpdate=true;}}});VR.loading=false;VR.noPad=0;vrPhysOn();enLoad();tkLoad().then(vkLoad);xfLoad();hgLoad();vrShine(.28);VR.btn={};VR.rig.visible=true;
    try{const t=JSON.stringify(MISSIONS.map(m=>[m.name,m.area,m.brief]))+ARSENAL.map(w=>w.name+w.desc).join('')+uiTab.s+uiTab.w+uiTab.m+uiV.pause+uiV.result+vrHands+vrMessage+Object.values(TYPENAME)+Object.values(MAPNAME)+$('resNote').textContent;
      for(const w of [500,700,900])document.fonts.load(w+' 30px "Zen Kaku Gothic New"',t);document.fonts.load('400 30px "Black Ops One"','MISSION0123456789');document.fonts.addEventListener('loadingdone',()=>{UI.dirty=true;VRmsg.key=VRst.key=VRam.key=null;if(VR.on)vrHands();});}catch(e){}
    vrLobby();
  }catch(e){$('vrNote').hidden=false;$('vrNote').textContent=`VR を始められませんでした（${e.name}）。ブラウザの許可を確かめて、もう一度押してください。`;}
  b.disabled=false;
}
function vrLeave(){
  VR.on=false;VR.s=null;UI.view=null;vrCullOff();gsFrame(false);vdhClear();vrPhysOff();vrShine(1);vrSky(false);veOff();tkOff();hgShow(false);if(VN.m)VN.m.visible=VN.gl.visible=false;VS.L.length=0;if(VS.m)VS.m.visible=false;if(VL.halo)VL.halo.visible=false;if(XF.m)xfClear();VL.on=false;VR.loading=VR.lobby=false;VR.rig.visible=VRdot.visible=VRbar.visible=VRmk.m.visible=false;if(VR.room)VR.room.visible=false;worldGroup.visible=true;if(CULL.grp)CULL.grp.visible=true;
  FP.on=false;joy.vx=joy.vy=0;input.fire=false;camOff.dist=6;player.visible=VR.pv;
  if(VR.home&&gunPivot.parent===VR.R){VR.home.par.add(gunPivot);gunPivot.position.copy(VR.home.p);gunPivot.rotation.copy(VR.home.r);gunPivot.scale.copy(VR.home.s);}
  if(AC&&AC.state==='suspended')AC.resume();toTitle();setTimeout(onResize,50);
}
$('vrBtn').addEventListener('click',vrEnter);
// この画面にいる間に、部品を先に読み、街の路面の絵を作っておく（VR に入ってからの待ち時間を減らす）
function vrPre(){const F=(b,k)=>[b+k+'.bin',b+k+'_c.jpg',b+k+'_n.jpg',b+k+'_m.jpg'],U=['fp/x/hg.bin','fp/x/hg.webp','fp/x/hgout.jpg',...F('fp/','arm'),...F('fp/tank/','TKH'),...F('fp/tank/','TKT'),...F('fp/tank/','TKW'),...F('fp/tank/','TKM'),...['VHW','SCB','APH','APT','MLH','MLT'].flatMap(k=>F('fp/veh/v_',k)),'fp/veh/man_driver.bin','fp/x/fx_a.webp','fp/x/fx_b.jpg','fp/x/rooms.jpg','fp/x/shops.webp','fp/x/hdg_c.jpg','fp/x/hdg_n.jpg','fp/x/camo.jpg','fp/x/cloth.jpg','fp/x/sky_clear.jpg','fp/x/sky_cloudy.jpg',...[0,1,2,3,4,5,6,7].map(i=>`fp/w/d${i}.jpg`)];
  const nx=()=>{if(VR.on||!U.length)return;fetch(U.shift(),{priority:'low'}).then(r=>r.arrayBuffer()).catch(()=>{}).then(()=>setTimeout(nx,0));};setTimeout(nx,400);
  const J=[()=>{if(!GT.city)GT.city=makeGroundTex();},()=>{if(!INT_B){const q=intTexB();INT_B=mkMat({map:q,normalMap:nrm(q,1.3),roughness:.9,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});}}];
  const jb=()=>{if(VR.on||!J.length||G.state!=='title')return;try{J.shift()();}catch(e){}setTimeout(jb,500);};setTimeout(jb,1800);}
if(navigator.xr&&navigator.xr.isSessionSupported)navigator.xr.isSessionSupported('immersive-vr').then(ok=>{$('vrBtn').hidden=!ok;if(ok){$('vrNote').hidden=false;if(QUEST)vrPre();}}).catch(()=>{});
window.__vr={EN,VKA,VKD,vkMine,vkDist,CO,coBoard,coSwap,coMe,coMate,coAuth,TKL:tkLoad,tkSeat,MGW,FPR,wstat,ARSENAL,explode,damageBuilding,get scene(){return scene;},VH,GSS,BK,get props(){return props;},get buildings(){return buildings;},get npcs(){return npcs;},groundY,HG,vlDraw,get groundM(){return groundMesh;},vwSimp,VS,VN,XF,VTM,VST,updatePlayer,joy,VE,TK,VTanks,VW,VL,VLU,VSM,CULL,REALX,VRstart:vrStart,get MAPTYPE(){return MAPTYPE;},toTitle,G,P,VR,W,input,renderer,UI,VRS,VRC,get enemies(){return enemies;},get cap(){return ALIVE_CAP;},get stage(){return stageIdx;}};
