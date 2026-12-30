// ================= レーダーの印（スマホ・PC・VR で同じ）=================
// 形で見分ける：敵＝赤い丸（いちばん上）、隊員と相方＝丸、まだ合流していない分隊＝輪、物資＝小さな四角（いちばん下）、乗れる車両＝上から見た車両の形、
//   支援の飛行機とヘリ＝その形、支援を呼んだ所＝点めつする輪、自動の銃＝筒の付いた点、地雷＝小さな点、非常階段（VR だけ）＝3 本の線、作戦 26 の目的地＝金色の二重の丸
// 大きさは、256 の絵での数字（スマホは 256 が画面の 104 点、VR は 18 度）。物資を敵の点より大きくしない（「アイテム表示が大きすぎて見えにくい」と言われた）
const RDC={heal:'#ffffff',armor:'#ff9a5c',weapon:'#5fe07a',veh:'#58e1ff',mate:'#ffe24a',goal:'#ffc24a',stair:'#8fb9b4',k:'#040a10'},RDB=[4.6,6],RDK=1.2; // RDB＝物資の四角（小さい箱、大きい箱と武器）、RDK＝車両の大きさ
// 上から見た形（前が上）。o＝外の形、d＝中の濃い線
const RDS=(()=>{const p=(o,d)=>({o:new Path2D(o),d:d&&new Path2D(d)});return {
  tank:p('M-4.8,-6.4h9.6v13.4h-9.6zM-1.1,-12.4h2.2v8h-2.2z','M2.9,.6A2.9,2.9 0 1 1 -2.9,.6A2.9,2.9 0 1 1 2.9,.6z'),
  scout:p('M-2.4,-6h4.8l1.1,2v9.6h-7v-9.6z','M-2.4,-1.6h4.8M-2.2,2.6h4.4'),
  apc:p('M-2.2,-8.4h4.4l1.8,2.8v13.6h-8v-13.6z','M2.1,-.4A2.1,2.1 0 1 1 -2.1,-.4A2.1,2.1 0 1 1 2.1,-.4zM0,-2.6v-4'),
  mlrs:p('M-3.6,-8.6h7.2v4h-7.2zM-4.2,-3.2h8.4v11.6h-8.4z','M-1.4,-1.6v8.4M1.4,-1.6v8.4'),
  plane:p('M0,-8.4L1.5,-3.6L8.6,1.4V3.6L1.4,2L1.1,5.6L3.6,7.4V8.8L0,7.8L-3.6,8.8V7.4L-1.1,5.6L-1.4,2L-8.6,3.6V1.4L-1.5,-3.6z'),
  heli:p('M0,-6L2.4,-3.6V2L.9,4V9.4H2.6V11H-2.6V9.4H-.9V4L-2.4,2V-3.6zM-7.6,-6.8L-6.4,-8L7.6,6L6.4,7.2zM7.6,-6.8L6.4,-8L-7.6,6L-6.4,7.2z'),
  gun:p('M2.9,0A2.9,2.9 0 1 1 -2.9,0A2.9,2.9 0 1 1 2.9,0zM-.8,-6.4h1.6v4h-1.6z')};})();
const RD={x:null,c:0,R:0,sc:1,sy:0,cy:1,u:0,v:0,L:0,far:false,Q:[],W:[]};
// スマホと PC の、丸い板・輪・十字。動かないので、毎コマ描かずに、絵の後ろに 1 回だけ置く（VR の板は part_rad.js）
{const [q,x]=cv(384,384),R=183;x.translate(192,192);x.fillStyle='rgba(3,14,28,.66)';x.beginPath();x.arc(0,0,R,0,7);x.fill();x.strokeStyle='rgba(58,214,255,.34)';x.lineWidth=3;for(const k of [1,.5]){x.beginPath();x.arc(0,0,R*k,0,7);x.stroke();}x.beginPath();x.moveTo(0,-R);x.lineTo(0,R);x.moveTo(-R,0);x.lineTo(R,0);x.stroke();radar.style.background='url('+q.toDataURL()+') 0 0/100% 100% no-repeat';}
function rdSet(x,c,R,sc){RD.x=x;RD.c=c;RD.R=R;RD.sc=sc;RD.sy=Math.sin(P.yaw);RD.cy=Math.cos(P.yaw);}
const rdEdge=d=>{const B=BOUNDS,x=P.pos.x,z=P.pos.z;return !!CW.D||!!B.path||(B.circle?B.r-Math.hypot(x,z)<d:x-B.x0<d||B.x1-x<d||z-B.z0<d||B.z1-z<d);}; // 作戦の範囲のふち（地底は岩の壁）が、d m より近いか
// 場所を絵の上の点に直す。届く範囲より遠い物は、ふちから e だけ内側に寄せる
function rdAt(X,Z,e){const a=X-P.pos.x,b=Z-P.pos.z,m=RD.R-e;let u=(b*RD.sy-a*RD.cy)*RD.sc,v=-(a*RD.sy+b*RD.cy)*RD.sc;RD.L=Math.hypot(u,v);RD.far=RD.L>m;if(RD.far){u*=m/RD.L;v*=m/RD.L;}RD.u=RD.c+u;RD.v=RD.c+v;}
// 丸と輪。k＝1 敵（VR は大きく、範囲より遠いときは外を向く三角）
function rdDot(X,Z,col,s,ring,k){const x=RD.x,foe=k===1,vr=VR.on;rdAt(X,Z,foe?vr?7:4:6);const u=RD.u,v=RD.v,h=s*(foe?vr?.75:.56:.49)*(RD.far?vr?.8:.7:1);
  if(ring){x.beginPath();x.arc(u,v,h,0,7);x.strokeStyle=RDC.k;x.lineWidth=5;x.stroke();x.strokeStyle=col;x.lineWidth=2.5;x.stroke();return;}
  if(foe&&RD.far&&vr){const r=RD.R-7,a=(u-RD.c)/r,b=(v-RD.c)/r,e=h*1.24,f=h*.87;x.beginPath();x.moveTo(u+a*e,v+b*e);x.lineTo(u-a*f-b*e,v-b*f+a*e);x.lineTo(u-a*f+b*e,v-b*f-a*e);x.closePath();x.strokeStyle=RDC.k;x.lineWidth=3.2;x.stroke();x.fillStyle=col;x.fill();return;}
  if(!vr&&h<5){const a=h*.98,b=h*.56,p=a+1.1,q=b+1.1;x.fillStyle=RDC.k;x.fillRect(u-p,v-q,p*2,q*2);x.fillRect(u-q,v-p,q*2,p*2);x.fillStyle=col;x.fillRect(u-a,v-b,a*2,b*2);x.fillRect(u-b,v-a,b*2,a*2);return;} // スマホは毎コマ描くので、小さな丸は四角を 2 つずつ重ねて描く（この大きさなら、丸に見える。時間は半分ほど）
  x.fillStyle=RDC.k;x.beginPath();x.arc(u,v,h+(vr?1.6:1.2),0,7);x.fill();x.fillStyle=col;x.beginPath();x.arc(u,v,h,0,7);x.fill();}
// 物資：白＝回復、だいだい＝アーマー、緑＝武器
function rdItems(){const x=RD.x;for(const p of pickups){const q=p.m.position;rdAt(q.x,q.z,5);let s=RDB[p.big||p.kind==='weapon'?1:0];if(RD.far)s*=.72;if(VR.on){const e=s+2.6;x.fillStyle=RDC.k;x.fillRect(RD.u-e/2,RD.v-e/2,e,e);}x.fillStyle=RDC[p.kind];x.fillRect(RD.u-s/2,RD.v-s/2,s,s);}}
// 形：yaw＝その物の向き、k＝大きさ
function rdShape(n,yaw,col,k,u=RD.u,v=RD.v){const x=RD.x,S=RDS[n]||RDS.apc;x.save();x.translate(u,v);x.rotate(P.yaw-yaw);x.scale(k,k);x.lineJoin='round';x.strokeStyle=RDC.k;x.lineWidth=2.8;x.stroke(S.o);x.fillStyle=col;x.fill(S.o);if(S.d){x.lineWidth=1.2;x.stroke(S.d);}x.restore();}
// 乗れる車両（相方が乗っている車両は黄色）。範囲より遠い車両は、ふちに並ぶ敵の印の、すぐ内側に置く。遠い物から描き（相方の車両はいちばん上）、そこで重なるときは、いちばん近い 1 台だけ
function rdVehs(){const Q=RD.Q,k=RDK,e=VR.on?20:15,ma=coMaV();Q.length=0;for(const v of VEH.list){if(v.dead||v===VEH.cur||!VTanks.has(v))continue;rdAt(v.pos.x,v.pos.z,e);Q.push({v,u:RD.u,w:RD.v,L:RD.L,f:RD.far});}Q.sort((a,b)=>(a.v===ma)-(b.v===ma)||b.L-a.L);
  for(let i=0;i<Q.length;i++){const q=Q[i];if(q.f&&q.v!==ma){let o=false;for(let j=i+1;j<Q.length;j++)if(Math.hypot(Q[j].u-q.u,Q[j].w-q.w)<13)o=true;if(o)continue;}rdShape(q.v.kind,q.v.yaw,q.v===ma?RDC.mate:RDC.veh,q.f?k*.82:k,q.u,q.w);}}
// 自分が乗っている車両：まん中に、車体の向きで描く。見ている向きは、その上の白い三角（乗っている間は小さくする）
function rdMine(){const v=VEH.cur,on=!!v&&VTanks.has(v);if(on)rdShape(v.kind,v.yaw,RDC.veh,RDK*1.3,RD.c,RD.c);return on;}
function rdMe(on){const x=RD.x,c=RD.c,k=on?.7:1;if(VR.on){VRrad.me.scale.setScalar(k);return;}x.beginPath();x.moveTo(c,c-9*k);x.lineTo(c+6*k,c+6*k);x.lineTo(c-6*k,c+6*k);x.closePath();if(on){x.strokeStyle=RDC.k;x.lineWidth=2.4;x.stroke();}x.fillStyle='#ffffff';x.fill();}
// 支援：呼んだ所（来るまで点めつする輪）、飛行機、自動の銃、地雷
function rdAir(){for(const S of AIR.on){if(S.t<S.T0+2)rdDot(S.x,S.z,Math.sin(G.time*8)>-.2?'#ff9a3a':'#ffe2a0',13,true);for(const p of S.pl)if(p.p)rdPlane(p.p,S.yaw);}for(const g of AIR.gun)if(g.p)rdPlane(g.p,g.ya);
  for(const T of ARM.turs){rdAt(T.x,T.z,6);rdShape('gun',T.hy||T.yaw,RDC.veh,RD.far?.8:1);}for(const m of ARM.mines)rdDot(m.x,m.z,RDC.veh,4);}
function rdPlane(p,yaw){rdAt(p.x,p.z,9);rdShape('plane',yaw,RDC.veh,RD.far?.8:1);}
// 非常階段（VR だけ）：3 本の線。物資と見まちがえない形
function rdStairs(){for(const q of VST.list){if(q.b.state!==0||Math.abs(q.gate.x-P.pos.x)+Math.abs(q.gate.z-P.pos.z)>=95)continue;rdAt(q.gate.x,q.gate.z,8);const a=q.path[1]||q.gate;rdStep(RD.u,RD.v,P.yaw-Math.atan2(a.x-q.gate.x,a.z-q.gate.z),1);}}
function rdStep(u,v,a,k){const x=RD.x;x.save();x.translate(u,v);x.rotate(a);x.scale(k,k);for(const [c,w] of [[RDC.k,3.6],[RDC.stair,1.7]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();for(let i=-1;i<2;i++){x.moveTo(-3.2,i*3.2);x.lineTo(3.2,i*3.2);}x.stroke();}x.restore();}
// 作戦 26：目的地（二重の丸）と、回収ヘリ（下りて乗れるときは金色）
function rdM26(){const H=M26.on&&!M26.ride?M26.heli:null,g=M26.on?M26.goal:null;if(g&&!(H&&H.st===2)){rdDot(g.x,g.z,RDC.goal,13,true);rdDot(g.x,g.z,RDC.goal,4);}if(H){rdAt(H.x,H.z,10);rdShape('heli',H.yaw,H.st===2?RDC.goal:RDC.veh,RD.far?.9:1.15);}}
// 全部を、下から順に描く（drawRadar から）
function rdMarks(){
  rdItems();if(VR.on)rdStairs();
  const W_=RD.W;W_.length=0;for(const n of npcs)if(n.alive){if(!n.wait&&!n.nw){rdDot(n.pos.x,n.pos.z,'#7fc4ff',8);continue;}rdAt(n.pos.x,n.pos.z,6);const u=RD.u,v=RD.v;if(W_.some(q=>Math.hypot(q[0]-u,q[1]-v)<9))continue;W_.push([u,v]);rdDot(n.pos.x,n.pos.z,'#7dff9a',10,true);} // 待っている分隊は、固まっているので、輪は 1 つ
  rdAir();rdVehs();const on=rdMine();rdM26();
  if(NET.on&&RP&&!coMaV()){rdDot(RP.pos.x,RP.pos.z,RP.down?'#ff7a5a':RDC.mate,12.5);if(RP.down&&Math.sin(G.time*8)>0)rdDot(RP.pos.x,RP.pos.z,RDC.mate,20,true);}
  for(const e of enemies)if(!e.dead){const q=e.type==='queen';rdDot(e.pos.x,e.pos.z,q?'#ffc21a':'#ff4b3a',q?18:e.type==='beetle'?11:7,false,1);}
  rdMe(on);}
// 印の見かた：VR の一時停止の画面の右下（part_b.js の uiV.pause から）。スマホと PC は、題字の「装備・操作方法」（patch_rad.py）
function rdLegend(x){const o=RD.x,k=1.75,dot=(u,v,c,r)=>{x.fillStyle=c;x.beginPath();x.arc(u,v,r*k,0,7);x.fill();},sq=(u,v,c)=>{x.fillStyle=c;x.fillRect(u-RDB[1]*k/2,v-RDB[1]*k/2,RDB[1]*k,RDB[1]*k);},sh=n=>(u,v)=>rdShape(n,P.yaw,RDC.veh,k,u,v);RD.x=x;uT(x,'レーダー',640,747,28,UC.dim);
  [[['敵',(u,v)=>dot(u,v,'#ff4b3a',5.2)],['隊員',(u,v)=>dot(u,v,'#7fc4ff',3.9)],['乗れる車両',sh('tank')]],[['回復',(u,v)=>sq(u,v,RDC.heal)],['アーマー',(u,v)=>sq(u,v,RDC.armor)],['武器',(u,v)=>sq(u,v,RDC.weapon)],['階段',(u,v)=>rdStep(u,v,0,1.5)]]].forEach((L,j)=>{let u=850;const v=738+j*40;for(const [t,f] of L){f(u+11,v);uT(x,t,u+30,v+9,24,UC.tx);u+=30+t.length*24+(j?14:24);}});RD.x=o;}
