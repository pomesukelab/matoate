// ================= 武器の射程 =================
// 画面に出る「射程」（w.range）が、本当に届く限界。銃の弾はそこで消え、ロケットとミサイルはそこで破裂する。前は、出ている数字の 2.2 倍まで当たっていた
// 武器ごとの数字は patch_range.py の表。レベルが上がると、最大で 3 割ほどのびる（投げる物とてき弾は、飛ぶ速さで決まるので、のびない）
const RGV={mg:MGW.range,apc:240,tank:350},_rgd=new V3(); // 車両の武器（m）。ロケット砲車は、落とす所を 17〜190 m で決める（part_sight.js の sgLand）
// 銃の威力：射程の 7 割まではそのまま、そこから端までに 6 割へ下がる。狙撃銃は下がらない
const rgFall=(w,d)=>{if(w.model==='sr')return 1;const a=w.range*.7;return d<=a?1:Math.max(.6,1-(d-a)/(w.range-a)*.4);};
// ロケットとミサイルが飛んでいる秒数。追いかけるミサイルは、曲がって飛ぶ分だけ長い。真上に上がるミサイルとてき弾は、射程では止めない
const rgLife=(w,t)=>w.up?5:w.rk==='gl'?6:w.range*(w.home&&t?1.45:1)/(w.speed||78);
// 相方の弾の絵が届く所。レベルは送られてこないので、まん中あたりの長さにする
const RGM={};function rgMate(k){if(RGM[k]===undefined){const L=ARSENAL.filter(w=>w.series===k);RGM[k]=L.length?L[L.length>>1].range:100;}return RGM[k];}
// 照準の先の敵が、射程の外にいるときだけ、照準の印を薄くする（スマホと PC。VR の印は、届く敵に重なったときだけ黄色になる）
const RGS={t:0,far:false};
function rgAim(dt){if(VR.on||(RGS.t-=dt)>0)return;RGS.t=.15;let f=false;const w=W.st[W.cur];
  if(w&&G.state==='playing'&&!VEH.cur&&!P.downed&&P.downT<=0&&w.kind!=='throw'&&w.kind!=='call'&&w.rk!=='gl'){const o=camera.position,d=aimDir(_rgd),L=camOff.dist+w.range;
    for(const e of enemies){if(e.dead)continue;const x=e.pos.x-o.x,z=e.pos.z-o.z,m=L-5;if(x*x+z*z>m*m&&raySphere(o,d,e.pos,enemyReach(e))>0){f=true;break;}} // 遠くの敵に重なっているときだけ、間に壁などがないかまで調べる
    if(f){const h=rayWorld(o,d,camOff.dist*.9,600);f=h.kind==='enemy'&&h.t>L;}}
  if(f!==RGS.far){RGS.far=f;H.cross.classList.toggle('far',f);}}
