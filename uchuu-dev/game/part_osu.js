// ================= 放射器などの武器で、倒れた敵（死がい）を押す =================
// 「放射器などの武器でも敵の死骸を押し返せるようにしてください」。銃の弾と爆発は前から押せた（corpseHit、explode）。火炎放射器、ブリザード、稲妻、衛星レーザーは、死がいを素通りしていた
// 押し方：流れに乗せて運ぶ。流れの速さ（v）に近づくほど押す力は弱くなるので、いくらでも速くなることはない。軽い虫はすべって転がり、女王と歩行兵器は重いので、じわじわ動くだけ
// K：種類ごとの［押す加速 m/s²、運ばれる速さの上限 m/s］。押している間は、地面の上をすべるようにする（箱の mu＝まさつで遅くなる割合 m/s²。ふつうの箱は 0 で、地面に触れるとすぐ止まるので、いくら押しても動かない。part_phys.js の bxFric）。やめると、だんだん止まりやすくなって、ふつうにもどる
const OSU={K:{ant:[36,10],acid:[36,10],spider:[36,10],wasp:[40,11],drone:[36,10],beetle:[28,7.5],robot:[20,2.8],queen:[17,2]},f:5,L:[],C:[],M:[],N:[],nt:0};
// 1 匹を、T 秒の間、水平の向き（x,z。長さ 1）へ押す。f：流れの強さ（0〜1）
function osuPut(e,x,z,f,T){const K=OSU.K[e.type]||OSU.K.ant,o=e.os||(e.os={on:0,t:0}),b=e.body;o.x=x;o.z=z;o.a=K[0]*f;o.v=K[1]*Math.sqrt(f);o.t=T;if(!o.on){o.on=1;OSU.L.push(e);}if(b.sleepState===2)b.wakeUp();b._q=0;osuMark(e);}
// 大きな敵は、くずれ落ちる（爆発する）まで動かさない
const osuOk=e=>e.dead&&e.body&&e.deathT>1&&!((e.type==='queen'||e.type==='robot')&&e.A&&e.A.td<2.4);
// 放射器の 1 発ごと。m：口、d：向き、R：射程、k：強さ、rof：1 秒に出る回数。まっすぐ進んで、地面に当たったら、地面にそって先へ広がる（part_fire.js の炎の見え方と同じ）
function osuJet(m,d,R,k,rof){if(!PHYS)return;const h=Math.hypot(d.x,d.z);if(h<.05)return;const ux=d.x/h,uz=d.z/h,ty=d.y/h,C=OSU.C;C.length=0;
  for(const e of enemies){if(!osuOk(e))continue;const p=e.body.position,x=p.x-m.x,z=p.z-m.z,s=x*ux+z*uz,r=e.r*.55;if(s<-r||s>R*h+r+2)continue;const q=.8+.17*Math.max(s,0)+r,w=x*uz-z*ux;if(w<q&&w>-q)C.push({e,s,w:w/q,q});}
  osuGibs(m,ux,uz,ty,R*h,k,rof);if(!C.length)return;
  // s0：流れが地面に着く所、s1：照準の線（三人称のカメラは、筒より高い）が地面に着く所。その間は、地面をなめて進む炎が死がいを包んでいるので、弱めない
  let s0=1e9,s1=1e9;if(ty<.02){const V=VR.on,c=camera.position,y=V?m.y:c.y,l=V?0:(m.x-c.x)*ux+(m.z-c.z)*uz;for(let s=1;s<R*h;s+=1.5){const g=atFloorE(m.x+ux*s,m.z+uz*s);if(s0>1e8&&m.y+ty*s<g+.4)s0=s;if(s0<1e8&&y+ty*(s+l)<g+.4){s1=s;break;}}}
  C.sort((a,b)=>a.s-b.s);let n=0;
  for(const c of C){const e=c.e,p=e.body.position,s=Math.max(c.s,0);if(Math.abs(p.y-(m.y+ty*Math.min(s,s0)))>c.q+(s>s0?1.5:0))continue;
    const f=k*(1-.6*c.w*c.w)*(1-.45*Math.min(1,s/R))*(s>s1?clamp(1-(s-s1)/11,0,1):1);if(f<.12)continue;
    _osa.set(p.x-m.x,p.y-m.y,p.z-m.z);const L=_osa.length()||1;if(atHitB(m,_osa.divideScalar(L),-1e-9,L)<L-e.r)continue; // 壁の向こう
    const a=c.w*.5,l=1/Math.sqrt(1+a*a);osuPut(e,(ux+uz*a)*l,(uz-ux*a)*l,f,1.7/rof);if(++n>=10)break;}} // 流れのはしでは、少し外へ。近い順に 10 匹まで（物理計算が重くならないように）
const _osa=new V3();
// 衛星レーザー：光の柱から外へ押しのける
function osuRing(x,z,R){if(!PHYS)return;let n=0;for(const e of enemies){if(!osuOk(e))continue;const p=e.body.position,a=p.x-x,b=p.z-z,l=Math.hypot(a,b),r=R+e.r*.8;if(l>r||p.y>floorAt(x,z)+9)continue;const c=l>.3?l:1;osuPut(e,l>.3?a/c:1,l>.3?b/c:0,1-.5*l/r,.17);if(++n>=10)break;}}
// ちぎれた脚なども、いっしょに飛ばす
function osuGibs(m,ux,uz,ty,R,k,rof){let n=0;for(const g of GIBS){const b=g.body,p=b.position,x=p.x-m.x,z=p.z-m.z,s=x*ux+z*uz;if(s<0||s>R)continue;const q=1+.17*s,w=(x*uz-z*ux)/q;if(w>1||w<-1||Math.abs(p.y-Math.max(m.y+ty*s,p.y-1.2))>q)continue;
    const V=b.velocity,a=46/rof*k*(1-.5*s/R)*clamp(1-(V.x*ux+V.z*uz)/13,0,1);if(b.sleepState===2)b.wakeUp();V.x+=(ux+uz*w*.5)*a;V.z+=(uz-ux*w*.5)*a;V.y+=a*.3;if(++n>=12)break;}}
// 稲妻の銃が死がいに当たった所：電気がはじけて、体がはねる
function osuArc(e,p,d,w){corpseHit(e,p,d,w.dmg,3.5);for(let i=0;i<7;i++)sparks.emit(p.x,p.y,p.z,rand(-7,7)-d.x*4,rand(0,9),rand(-7,7)-d.z*4,rand(.12,.34),.55,.8,1);}
// 毎コマ、物理計算の前に
function osuStep(dt){const L=OSU.L;for(let i=L.length-1;i>=0;i--){const e=L[i],o=e.os,b=e.body;if(!b||!e.dead||o.t<=0&&(b.mu+=dt*40)>34){o.on=0;if(b)b.mu=1e-9;L.splice(i,1);continue;}if(o.t<=0)continue;
    const T=Math.min(dt,o.t),V=b.velocity,W=b.angularVelocity,s=e.s,B=CBX[e.type]||CBX.ant;o.t-=dt;b.mu=OSU.f;b.timeLastSleepy=PHYS.time;b._q=0;if(b.sleepState)b.wakeUp();
    const a=o.a*clamp(1-(V.x*o.x+V.z*o.z)/o.v,0,1)*(e.sl&&e.sl.t<e.sl.T?.35:1)*T;if(!(a>0))continue; // 脚の力が抜けきるまでは、ふんばっている
    V.x+=o.x*a;V.z+=o.z*a;V.y+=.3*a*clamp(1.6-actLow(b,B,s)/s,0,1); // 地面の近くでは、少し浮かせる
    const j=a*b.mass,y=B[1]*s*.5;_acv.set(y*o.z*j,0,-y*o.x*j);b.invInertiaWorld.vmult(_acv,_acv);W.vadd(_acv,W);} // 体の上のほうを押す：横向きの体は転がり、縦向きの体はすべる
  osuSync(dt);}
// ---- 二人プレイ：押した死がいの場所・向き・速さを、止まるまで 1 秒に 4 回伝える。両方が同じ死がいを押しているときは、部屋を作った側に合わせる
function osuMark(e){if(!NET.on||!e.nid)return;e.osm=G.time;if(!OSU.M.includes(e))OSU.M.push(e);}
const osuR=(v,k)=>Math.round(v*k)/k;
function osuSync(dt){const M=OSU.M,N=OSU.N;
  for(let i=N.length-1;i>=0;i--){const e=N[i],o=e.osn,b=e.body;if(!b||!e.dead||o.t>.3){e.osn=null;N.splice(i,1);continue;}
    const k=1-Math.exp(-dt*11),u=Math.min(o.t+=dt,.2),p=b.position,V=b.velocity,W=b.angularVelocity,q=o.d;p.x+=(q[1]+q[8]*u-p.x)*k;p.y+=(q[2]+q[9]*u-p.y)*k;p.z+=(q[3]+q[10]*u-p.z)*k;
    _osq.set(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w).slerp(_osr.set(q[4],q[5],q[6],q[7]).normalize(),k);b.quaternion.set(_osq.x,_osq.y,_osq.z,_osq.w);
    V.x+=(q[8]-V.x)*k;V.y+=(q[9]-V.y)*k;V.z+=(q[10]-V.z)*k;W.x+=(q[11]-W.x)*k;W.y+=(q[12]-W.y)*k;W.z+=(q[13]-W.z)*k;b.aabbNeedsUpdate=true;}
  if(!NET.on){M.length=0;return;}if((OSU.nt-=dt)>0||!M.length)return;OSU.nt=.25;const A=[];
  for(let n=Math.min(M.length,6);n>0;n--){const e=M.shift(),b=e.body;if(!b||!e.dead||!enemies.includes(e))continue;const p=b.position,q=b.quaternion,V=b.velocity,W=b.angularVelocity,z=b.sleepState===2;
    A.push([e.nid,osuR(p.x,100),osuR(p.y,100),osuR(p.z,100),osuR(q.x,100),osuR(q.y,100),osuR(q.z,100),osuR(q.w,100),...(z?[0,0,0,0,0,0]:[V.x,V.y,V.z,W.x,W.y,W.z].map(v=>osuR(v,10)))]);if(!z&&G.time-e.osm<6)M.push(e);}
  if(A.length)(NET.host?hostEv:guestEv)('os',...A);}
const _osq=new Q(),_osr=new Q();
function osuNet(A){for(const d of A){if(!Array.isArray(d)||d.length<14||!d.every(Number.isFinite))continue;const e=NET.guest?NET.emap&&NET.emap.get(d[0]):enemies.find(x=>x.nid===d[0]);if(!e||!e.dead||!e.body)continue;
    if(NET.host){if(G.time-(e.osm===undefined?-9:e.osm)<.35&&G.time>=e.osm)continue;const i=OSU.M.indexOf(e);if(i>=0)OSU.M.splice(i,1);}
    if(e.sl)e.sl.t=99;e.body.wakeUp();e.osn={d,t:0};if(d[8]||d[10]){e.body.mu=OSU.f;const o=e.os||(e.os={on:0,t:0});if(!o.on){o.on=1;OSU.L.push(e);}}if(!OSU.N.includes(e))OSU.N.push(e);}}
