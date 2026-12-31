// ---- 隊員：こちらに気づいていない敵は撃たない（撃ち始めるのは自分）。勝手に近づいて起こさないよう、離れて銃を向けて待つ
const ALY={near:14,keep:34,watch:75},_alF=new V3(),_alR=new V3(),_alV={x:0,z:0}; // near：隊員に気づく距離、keep：立つ場所を敵から離す距離、watch：銃を向ける距離
// 群れが待っている波か。女王の出る波は、いっしょに出てくる群れも最初から気づいている
function alCalm(){const w=WAVES[G.wave];return !!PASSIVE[stageIdx]&&!(w&&w.groups.some(g=>g.type==='queen'));}
// 敵が気づくか：自分と相方は 26m、隊員は 14m（隊員の歩き方しだいで、群れが起きてしまわないように）
function alSee(e,d){const T=e.tgt,q=t=>{const x=t.pos.x-e.pos.x,z=t.pos.z-e.pos.z;return x*x+z*z<676;};
  return T===P||T===RP?d<26:d<ALY.near||G.state==='playing'&&!P.downed&&q(P)||!!rpTarget()&&q(RP);}
// 撃つ相手：気づいている敵だけ。気づいていない敵のいちばん近い 1 匹は n.wat に入れる
function alPick(n){let b=85*85,w=ALY.watch*ALY.watch;n.tgt=n.wat=null;
  for(const e of enemies){if(e.dead)continue;const x=e.pos.x-n.pos.x,z=e.pos.z-n.pos.z,d=x*x+z*z;if(e.aggro){if(d<b){b=d;n.tgt=e;}}else if(d<w){w=d;n.wat=e;}}
  if(n.wat&&!n.wait)alOff(n);}
const alWat=n=>{const e=n.wat;return e&&!e.dead&&!e.aggro&&n.vel.x*n.vel.x+n.vel.z*n.vel.z<42?e:null;}; // 銃を向ける相手（走っている間は前を向く）
// ついて来るときに立つ場所：気づいていない敵に近すぎるときは、離れた所を選び直す
function alOff(n){fwdFlat(_alF);rightV(_alR);const K=ALY.keep*ALY.keep,
  c=(a,b)=>{const x=P.pos.x+_alR.x*a+_alF.x*b,z=P.pos.z+_alR.z*a+_alF.z*b;let m=1e9;for(const e of enemies){if(e.dead||e.aggro)continue;const p=e.pos.x-x,q=e.pos.z-z,d=p*p+q*q;if(d<m)m=d;}return m;};
  let m=c(n.off[0],n.off[1]);if(m>=K)return;for(let i=0;i<12&&m<K;i++){const a=rand(0,6.283),r=rand(4,14),x=Math.sin(a)*r,z=Math.cos(a)*r,q=c(x,z);if(q>m){m=q;n.off=[x,z];}}n.roamT=rand(4,9);}
// 歩く向き：気づいていない敵の方へは進まず、横へまわる。寄って来られたら下がる
function alTurn(n,x,z){const e=n.wat;_alV.x=x;_alV.z=z;if(!e||e.dead||e.aggro)return _alV;let a=e.pos.x-n.pos.x,b=e.pos.z-n.pos.z;const d=Math.sqrt(a*a+b*b)||1;if(d>30)return _alV;a/=d;b/=d;
  if(x*a+z*b>0){const s=(z*a-x*b>=0?1:-1)*Math.sqrt(x*x+z*z);_alV.x=-b*s;_alV.z=a*s;}
  if(d<22){const k=Math.min(5,(22-d)*.8);_alV.x-=a*k;_alV.z-=b*k;}return _alV;}
// ロケット弾：すぐそば（14m まで）の手すり、壁、道路の面、車に当たる向きでは撃たず、あいてから撃つ。前は、高架道路の上から下の敵をねらうと手すりで破裂して、自分の前が火と煙で見えなくなっていた。調べ方は、飛んでいるロケット弾の当たりと同じ（atClr）なので、弾が通りぬける物（木、街灯、塀）は数えない
function alWall(o,d){AT_PR.length=0;for(const p of props){const c=propPos(p);if(Math.abs(c.x-o.x)<14+p.r&&Math.abs(c.z-o.z)<14+p.r)AT_PR.push(p);}return atClr(o,d,14)<14;}
// ロケット弾：爆風か通り道に、気づいていない敵がいるときは撃たない
function alHold(o,c){let u=false;for(const e of enemies){if(e.dead||e.aggro)continue;u=true;if(Math.hypot(e.pos.x-c.x,e.pos.z-c.z)<7+e.r)return true;}
  if(!u)return false;const d=_alF.copy(c).sub(o),L=d.length()||1,h=rayWorld(o,d.divideScalar(L),.3,L);return h.kind==='enemy'&&!h.obj.aggro;}
