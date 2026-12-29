// ================= 武器の射程 =================
// 画面に出る「射程」（w.range）が、本当に届く限界。銃の弾はそこで消え、ロケットとミサイルはそこで破裂する。前は、出ている数字の 2.2 倍まで当たっていた（出ている数字から先は、威力が 25% まで下がりながら）
// 射程の中では、威力は下がらない。端で 6 割まで下げてみると、見通しのよい地底の作戦（13）で受ける傷が 1.4 倍になった（rgplay.mjs で比べた）
// 武器ごとの数字は patch_range.py の表。レベルが上がると、最大で 3 割ほどのびる（投げる物とてき弾は、飛ぶ速さで決まるので、のびない）
const RGV={mg:MGW.range,apc:240,tank:350},_rgd=new V3(); // 車両の武器（m）。ロケット砲車は、落とす所を 17〜190 m で決める（part_sight.js の sgLand）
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
// ---- 屋上で止まる敵。敵は、水平の距離だけで「着いた」と決める。自分がビルのすぐそばにいると、真上の屋上のふちで止まって、いつまでも下りて来なかった（前は、そこまで弾が届いた）。真上に来たら、いちばん近いふちから飛び下りる
const _rge=new V3();
// 16 の向きのうち、6m より低くなる所が近い向きを選ぶ。自分のいる側と、低い所（となりの屋根より地面）を先にする。とちゅうに高い壁がある向きは選ばない。床は、collide と同じく、体の大きさの 8 割だけ外まであると見る。向きは e.dvA、ふちまでの長さは e.dvD
const rgFl=(x,z,m)=>{let f=groundY(x,z);for(const b of bNear(x,z,m))if(b.state===0&&b.top>f&&x>b.minX-m&&x<b.maxX+m&&z>b.minZ-m&&z<b.maxZ+m)f=b.top;return f;};
function rgEdge(e,y,dx,dz){let A=Math.atan2(dx,dz),D=8,bd=1e9;for(let i=0;i<16;i++){const a=i*Math.PI/8,x=Math.sin(a),z=Math.cos(a);
    for(let r=1.5;r<34;r+=1.5){const X=e.pos.x+x*r,Z=e.pos.z+z*r;clampB(_rge.set(X,0,Z),1);if(_rge.x!==X||_rge.z!==Z)break;const f=rgFl(X,Z,e.r*.8);if(f>e.pos.y+2)break;if(f<e.pos.y-6){const s=r-(x*dx+z*dz)*4+Math.max(0,f-y)*.5;if(s<bd){bd=s;A=a;D=r;}break;}}}
  e.dvA=A;e.dvD=D;}
const rgUp=(e,y)=>e.pos.y-y>(e.type==='acid'?24:6); // 銀のアリは、24m までなら屋上から酸を飛ばして来る。6m は、家の屋根（7m）から。クモの前脚と牙が届くのも 6m まで
const rgOn=(e,dist)=>dist<e.r+2.1; // クモは e.r+2 より近いと、ふつうには跳ばない
// アリ：3 秒の間、ふちへまっすぐ歩く
function rgDive(e,y,dist,dx,dz,dt){if(e.type==='spider')return false;if(e.grab||!rgUp(e,y)){e.dv=0;return false;}
  if(!(e.dv>0)){if(!e.onGround||!rgOn(e,dist))return false;rgEdge(e,y,dx,dz);e.dv=3;}e.dv-=dt;return true;}
