# 一人称：歩くときの手と画面の揺れを小さくする。スマホの戦車も一人称に（part_crew.js の coFpv）。patch.py から読み込む
# 画面だけが上下に揺れて、銃と手が付いてきていなかった。銃を画面と同じだけ動かし、手の揺れは少しだけ残す
r("FP.bob=P.onGround&&P.rollT<=0?Math.sin(P.walk*2)*Math.min(1,hs/8)*.035:0;","FP.bob=fpBob(P.walk,hs);")
r("function updateCamera(dt){","const fpBob=(w,hs)=>P.onGround&&P.rollT<=0?Math.sin(w*1.5)*Math.min(1,hs/8)*.016:0; // 歩くときの目の上下\nfunction updateCamera(dt){")
r("w=tmpB.set(P.pos.x,P.pos.y+FP.eye,P.pos.z).addScaledVector(R,(bg?.31:.15)+Math.sin(P.walk)*sw*.012).addScaledVector(U,(bg?-.36:-.19)+Math.abs(Math.cos(P.walk))*sw*.015)","pw=P.walk+dt*hs2*1.6,w=tmpB.set(P.pos.x,P.pos.y+FP.eye+fpBob(pw,hs2),P.pos.z).addScaledVector(R,(bg?.31:.15)+Math.sin(pw*.75)*sw*.003).addScaledVector(U,(bg?-.36:-.19)-(.5-.5*Math.cos(pw*1.5))*sw*.004)")
r("gunPivot.position.set(.19+Math.sin(P.walk)*mv*.012,-.2+FP.bob*.4,-.3);","gunPivot.position.set(.19+Math.sin(P.walk*.75)*mv*.003,-.2-(.5-.5*Math.cos(P.walk*1.5))*mv*.004,-.3);")
# 走る動きで肩が振れて、ひじや手が動くのを抑える（自分の一人称だけ）
r("  sk.mixer.update(dt);\n","  sk.mixer.update(dt);if(st.fp)fpCalm(sk,dt);else sk.fq=null;\n")
r("(clip==='Sprint_Loop'?.35:.7);}","(st.fp?.06:clip==='Sprint_Loop'?.35:.7);}")
r("const NAT={Walk_Loop:","""const CALM=['pelvis','spine_01','spine_02','spine_03','clavicle_l','clavicle_r'];
function fpCalm(sk,dt){const Q=sk.fq||(sk.fq={}),k=1-Math.exp(-dt*1.4);for(const n of CALM){const b=sk.byName[n];if(!b)continue;const q=Q[n]||(Q[n]=b.quaternion.clone());q.slerp(b.quaternion,k);b.quaternion.slerp(q,.92);}
  const p=sk.byName.pelvis.position,a=Q.p||(Q.p=p.clone());a.lerp(p,k);p.x=a.x+(p.x-a.x)*.08;p.y=a.y+(p.y-a.y)*.08;}
const NAT={Walk_Loop:""")
# スマホ一人のときも、Quest と同じ戦車にする（一人称と、屋根の機銃が使える）
r("  initAudio();warmVoice();resetGame();","  initAudio();warmVoice();if(!VR.on)tkLoad();resetGame();")
r("VEH.cur=v;G.zoom=false;v.mg=false;if(!VR.on||!VTanks.has(v))v.turYaw=P.yaw;toast(VR.on&&VTanks.has(v)?`${VRS.lefty?'Y':'B'} で、主砲と機銃を切り替え`:`${v.name}に乗車（もう一度押すと降車）`);playS('swap',{gain:.6,rate:.7});}","VEH.cur=v;G.zoom=false;v.mg=false;if(!VTanks.has(v))v.turYaw=P.yaw;toast(VR.on&&VTanks.has(v)?`${VRS.lefty?'Y':'B'} で、主砲と機銃を切り替え`:VTanks.has(v)?'「機銃」で、屋根の機銃へ':`${v.name}に乗車（もう一度押すと降車）`);playS('swap',{gain:.6,rate:.7});coHud();}")
r("P.invuln=Math.max(P.invuln,.6);toast('降車した');return;}","P.invuln=Math.max(P.invuln,.6);toast('降車した');if(!VR.on){v.mg=false;G.zoom=false;coHud();}return;}")
r("P.invuln=2;toast('戦車が大破した！');}\n  return true;}","P.invuln=2;toast('戦車が大破した！');if(!VR.on){v.mg=false;G.zoom=false;coHud();}}\n  return true;}")
