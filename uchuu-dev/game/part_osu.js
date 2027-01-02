// ================= 放射器などの武器で、倒れた敵（死がい）を押す =================
// 「放射器などの武器でも敵の死骸を押し返せるようにしてください」。銃の弾と爆発は前から押せた（corpseHit、explode）。火炎放射器、ブリザード、稲妻、衛星レーザーは、死がいを素通りしていた
// 押し方：流れに乗せて運ぶ。流れの速さ（v）に近づくほど押す力は弱くなるので、いくらでも速くなることはない。軽い虫はすべって転がり、女王と歩行兵器は重いので、じわじわ動くだけ
// K：種類ごとの［押す加速 m/s²、運ばれる速さの上限 m/s］。押している間は、地面の上をすべるようにする（箱の mu＝まさつで遅くなる割合 m/s²。ふつうの箱は 0 で、地面に触れるとすぐ止まるので、いくら押しても動かない。part_phys.js の bxFric）。やめると、だんだん止まりやすくなって、ふつうにもどる
const OSU={K:{ant:[36,10],acid:[36,10],spider:[36,10],wasp:[40,11],drone:[36,10],beetle:[28,7.5],robot:[20,2.8],queen:[17,2]},f:5,L:[],C:[],M:[],N:[],nt:0};
const osuO=e=>e.os||(e.os={on:0,t:0,h:0,f:0,n:0,d:0,a1:0,a2:0,x:0,z:0,a:0,v:1,y:0}); // 死がいごとの覚え書き。t：押す残りの秒、h：相方に押されて、すべっている残りの秒
// 1 匹を、T 秒の間、水平の向き（x,z。長さ 1）へ押す。f：流れの強さ（0〜1）、y：流れが当たっている所の、体のまん中からの横のずれ m（はしに当たると、体が回る）
function osuPut(e,x,z,f,T,y){const K=OSU.K[e.type]||OSU.K.ant,o=osuO(e),b=e.body;o.x=x;o.z=z;o.f=f;o.a=K[0]*f;o.v=K[1]*Math.sqrt(f);o.y=y||0;o.t=T;if(!o.on){o.on=1;OSU.L.push(e);}if(b.sleepState===2)b.wakeUp();b._q=0;b.gt=1;osuMark(e);}
// 大きな敵は、くずれ落ちる（爆発する）まで動かさない
const osuOk=e=>e.dead&&e.body&&e.deathT>1&&!((e.type==='queen'||e.type==='robot')&&e.A&&e.A.td<2.4);
// 箱の、向き（x,z）での半分の長さ
function osuExt(b,B,s,x,z){const q=b.quaternion;return s*(B[0]*Math.abs((1-2*(q.y*q.y+q.z*q.z))*x+2*(q.x*q.z-q.w*q.y)*z)+B[1]*Math.abs(2*(q.x*q.y-q.w*q.z)*x+2*(q.y*q.z+q.w*q.x)*z)+B[2]*Math.abs(2*(q.x*q.z+q.w*q.y)*x+(1-2*(q.x*q.x+q.y*q.y))*z));}
// 放射器の 1 発ごと。m：口、d：向き、R：射程、k：強さ、rof：1 秒に出る回数。まっすぐ進んで、地面に当たったら、地面にそって先へ広がる（part_fire.js の炎の見え方と同じ）。押すのは、武器の射程まで（敵に傷が入る所と同じ。炎が見えている所より先では、だんだん弱くなる）
function osuJet(m,d,R,k,rof){if(!PHYS)return;const h=Math.hypot(d.x,d.z);if(h<.05)return;const ux=d.x/h,uz=d.z/h,ty=d.y/h,C=OSU.C;C.length=0;
  const X=R*h;let s0=X,s1=X;if(ty<.02)for(let s=1;s<X;s+=1.5)if(m.y+ty*s<atFloorE(m.x+ux*s,m.z+uz*s)+.3){s0=s;s1=Math.min(X,s+4);break;} // s0：流れが地面に着く所、s1：地面をなめて進む炎が、強いまま届く所
  osuGibs(m,ux,uz,ty,Math.min(X,s1+5),k,rof);
  for(const e of enemies){if(!osuOk(e))continue;const b=e.body,p=b.position,x=p.x-m.x,z=p.z-m.z,s=x*ux+z*uz,r=e.r*1.3;if(s<-r||s>X+r)continue;const w=x*uz-z*ux,q=.9+.17*Math.max(s,0);if(w>q+r||w<-q-r)continue;
    const B=CBX[e.type]||CBX.ant,es=osuExt(b,B,e.s,ux,uz),ew=osuExt(b,B,e.s,uz,-ux),a=Math.max(-q,w-ew),c=Math.min(q,w+ew);if(c<=a||s<-es*.5)continue; // 横の幅 2q の流れのうち、体に当たっている所は a〜c
    if(Math.abs(p.y-(m.y+ty*clamp(s,0,s0)))>q+1.6*e.s+(s>s0?1.5:0))continue;const f=k*Math.sqrt((c-a)/(2*q))*(s-es>s1?1-.72*(s-es-s1)/(X-s1+.1):1);if(s-es<X&&f>.12)C.push({e,s,f,g:w/(q+ew)*.5,y:w-(a+c)/2});}
  if(!C.length)return;C.sort((a,b)=>a.s-b.s);let n=0;
  for(const c of C){const e=c.e,p=e.body.position;_osa.set(p.x-m.x,p.y-m.y,p.z-m.z);const L=_osa.length()||1;if(atHitB(m,_osa.divideScalar(L),-1e-9,L)<L-e.r)continue; // 壁の向こう
    const l=1/Math.sqrt(1+c.g*c.g);osuPut(e,(ux+uz*c.g)*l,(uz-ux*c.g)*l,c.f,1.7/rof,c.y);if(++n>=10)break;}} // 流れのはしにある体は、少し外へ。近い順に 10 匹まで（物理計算が重くならないように）
const _osa=new V3();
// 衛星レーザー：光の柱から外へ押しのける
function osuRing(x,z,R){if(!PHYS)return;let n=0;for(const e of enemies){if(!osuOk(e))continue;const p=e.body.position,a=p.x-x,b=p.z-z,l=Math.hypot(a,b),r=R+e.r*.8;if(l>r||p.y>floorAt(x,z)+9)continue;const c=l>.3?l:1;osuPut(e,l>.3?a/c:1,l>.3?b/c:0,1-.5*l/r,.17);if(++n>=10)break;}}
// ちぎれた脚なども、いっしょに飛ばす
function osuGibs(m,ux,uz,ty,R,k,rof){let n=0;for(const g of GIBS){const b=g.body,p=b.position,x=p.x-m.x,z=p.z-m.z,s=x*ux+z*uz;if(s<0||s>R)continue;const q=1+.17*s,w=(x*uz-z*ux)/q;if(w>1||w<-1||Math.abs(p.y-Math.max(m.y+ty*s,p.y-1.2))>q)continue;
    const V=b.velocity,a=46/rof*k*(1-.5*s/R)*clamp(1-(V.x*ux+V.z*uz)/13,0,1);if(b.sleepState===2)b.wakeUp();V.x+=(ux+uz*w*.5)*a;V.z+=(uz-ux*w*.5)*a;V.y+=a*.3;if(++n>=12)break;}}
// 稲妻の銃が死がいに当たった所：電気がはじけて、体がはねる。弾と同じ押し方だけだと、重いカブトムシは起き上がりかけて元にもどることがあるので、少しすべらせる
function osuArc(e,p,d,w){const h=Math.hypot(d.x,d.z),k=h>.05&&osuOk(e);corpseHit(e,p,d,w.dmg,k?1:3.5);if(k)osuPut(e,d.x/h,d.z/h,.4,1.1/w.rof);for(let i=0;i<7;i++)sparks.emit(p.x,p.y,p.z,rand(-7,7)-d.x*4,rand(0,9),rand(-7,7)-d.z*4,rand(.12,.34),.55,.8,1);}
// すべっている体の下から出る土ぼこり（.2 秒に 1 つ、近くだけ）
function osuDust(e,o,b,V,s){o.d=.12;const v=Math.hypot(V.x,V.z),p=b.position;if(v<2.4||(p.x-P.pos.x)**2+(p.z-P.pos.z)**2>3600||XF.list.length>46)return;o.d=rand(.15,.27)*(OSU.L.length>5?1.8:1);const k=Math.sqrt(s/1.65),a=rand(-1.6,1.6)*s,c=rand(-.8,.8)*s,x=p.x-V.x*.12+a*V.z/v+c*V.x/v,z=p.z-V.z*.12-a*V.x/v+c*V.z/v;evDust(x,atFloorE(x,z)+.1,z,[1,.9*k,1*k,2.9*k,Math.min(.75,.2+v*.07)],WETU.value>0);}
// 毎コマ、物理計算の前に
function osuStep(dt){const L=OSU.L;for(let i=L.length-1;i>=0;i--){const e=L[i],o=e.os,b=e.body;o.h-=dt;if(!b||!e.dead||o.t<=0&&o.h<=0&&(b.mu+=dt*40)>34){o.on=0;if(b)b.mu=1e-9;L.splice(i,1);continue;}
    const V=b.velocity,W=b.angularVelocity,s=e.s,B=CBX[e.type]||CBX.ant,g=actLow(b,B,s)/s;if((o.d-=dt)<=0&&g<.4)osuDust(e,o,b,V,s);if(o.t<=0){if(o.h>0)b.mu=OSU.f;continue;}
    const T=Math.min(dt,o.t),u=e.sl&&e.sl.t<e.sl.T?.35:1;o.t-=dt;b.mu=OSU.f;b.timeLastSleepy=PHYS.time;b._q=0;if(b.sleepState)b.wakeUp(); // u：脚の力が抜けきるまでは、ふんばっている
    if((o.n-=dt)<=0){o.n=rand(.07,.2);o.a1=rand(-1,1);o.a2=rand(-1,1);if(u===1&&e.mass!==undefined&&b.mass<100){if(g<.25)V.y+=rand(0,2.4)*o.f;if(e.A&&!e.def.mech){const A=e.A,w=o.f*3;A.W[6]+=rand(-w,w);A.W[7]+=rand(-w,w);A.W[5]+=rand(-w,w)*.4;A.ht=.7;}}} // 流れの むら：がたがた揺れる
    if(e.A&&(e.A.k<4||e.A.k===6)&&e.A.bk!==undefined)e.A.bk=Math.max(0,e.A.bk+Math.sin(G.time*37+(e.nid||0))*T*3.4*o.f); // 脚が風にあおられて震える
    const a=o.a*clamp(1-(V.x*o.x+V.z*o.z)/o.v,0,1)*u*T;if(a>0){V.x+=o.x*a;V.z+=o.z*a;V.y+=.3*a*clamp(1.6-g,0,1);}
    const j=(a*.75+o.a*T*.25)*b.mass,y=B[1]*s*(.5+.5*o.f),t=o.a1*.6,k=o.a2*.5;_acv.set((y*o.z+k*o.x)*j,(clamp(-o.y,-2.2*s,2.2*s)*.8+t)*j,(-y*o.x+k*o.z)*j);b.invInertiaWorld.vmult(_acv,_acv);W.vadd(_acv,W);const w=W.y;if(w>3||w<-3)W.y=w>0?3:-3;} // 体の上のほうを押す：横向きの体は転がり、縦向きの体はすべる。はしを押された体は、くるりと回る
  osuSync(dt);}
// ---- 二人プレイ：押した死がいと、それにぶつかって動いた死がいの場所・向き・速さを、止まるまで 1 秒に 4 回（1 回に 6 匹まで）伝える。両方が同じ死がいを押しているときは、部屋を作った側に合わせる
// e.osm：自分が押した時、e.ost：見はる終わりの時、e.osz：止まった場所を、もう伝えた
function osuWatch(e,T){e.ost=Math.max(e.ost||0,G.time+T);e.osz=0;if(!OSU.M.includes(e))OSU.M.push(e);}
function osuMark(e){if(NET.on&&e.nid){e.osm=G.time;osuWatch(e,6);}}
const osuR=(v,k)=>Math.round(v*k)/k;
function osuSync(dt){const M=OSU.M,N=OSU.N;
  for(let i=N.length-1;i>=0;i--){const e=N[i],o=e.osn,b=e.body;if(!b||!e.dead||o.t>1.4||o.t>.3&&o.g<.03){e.osn=null;N.splice(i,1);continue;} // 受け取った場所へ、すべらせて寄せる。二人の画面で、もともと離れていた死がいは、秒速 16m までで近づける
    const k=1-Math.exp(-dt*11),u=Math.min(o.t+=dt,.2),p=b.position,V=b.velocity,W=b.angularVelocity,q=o.d,x=q[1]+q[8]*u-p.x,y=q[2]+q[9]*u-p.y,z=q[3]+q[10]*u-p.z,l=Math.sqrt(x*x+y*y+z*z),c=Math.min(k,16*dt/(l+1e-6));o.g=l;p.x+=x*c;p.y+=y*c;p.z+=z*c;
    _osq.set(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w).slerp(_osr.set(q[4],q[5],q[6],q[7]).normalize(),k);b.quaternion.set(_osq.x,_osq.y,_osq.z,_osq.w);
    V.x+=(q[8]-V.x)*k;V.y+=(q[9]-V.y)*k;V.z+=(q[10]-V.z)*k;W.x+=(q[11]-W.x)*k;W.y+=(q[12]-W.y)*k;W.z+=(q[13]-W.z)*k;b.aabbNeedsUpdate=true;if(l>.05)b.wakeUp();}
  if(!NET.on){M.length=0;return;}if((OSU.nt-=dt)>0||!M.length)return;OSU.nt=.25;const A=[];
  for(let i=Math.min(M.length,8)-1;i>=0;i--){const e=M[i],b=e.body;if(!b||b.sleepState===2||b.velocity.norm2()<.5)continue;for(const q of enemies)if(q!==e&&q.dead&&q.body&&q.nid&&q.body.sleepState!==2&&!(q.ost>G.time+1)){const x=q.body.position.x-b.position.x,z=q.body.position.z-b.position.z,l=(q.r+e.r)*1.1;if(x*x+z*z<l*l)osuWatch(q,2);}}
  for(let n=M.length,c=0;n>0&&c<6;n--){const e=M.shift(),b=e.body;if(!b||!e.dead||!enemies.includes(e)||e.ost>G.time+20)continue;const p=b.position,q=b.quaternion,V=b.velocity,W=b.angularVelocity,z=b.sleepState===2;if(G.time<e.ost+(z?0:5))M.push(e);if(z&&e.osz)continue;e.osz=z?1:0;c++;
    A.push([e.nid,osuR(p.x,100),osuR(p.y,100),osuR(p.z,100),osuR(q.x,100),osuR(q.y,100),osuR(q.z,100),osuR(q.w,100),...(z?[0,0,0,0,0,0]:[V.x,V.y,V.z,W.x,W.y,W.z].map(v=>osuR(v,10)))]);}
  if(A.length)(NET.host?hostEv:guestEv)('os',...A);}
const _osq=new Q(),_osr=new Q();
function osuNet(A){for(const d of A){if(!Array.isArray(d)||d.length<14||!d.every(Number.isFinite))continue;const e=NET.guest?NET.emap&&NET.emap.get(d[0]):enemies.find(x=>x.nid===d[0]);if(!e||!e.dead||!e.body)continue;
    if(NET.host){if(G.time-(e.osm===undefined?-9:e.osm)<.35&&G.time>=e.osm)continue;const i=OSU.M.indexOf(e);if(i>=0)OSU.M.splice(i,1);}
    if(e.sl)e.sl.t=99;e.body.wakeUp();e.osn={d,t:0,g:9};if(d[8]||d[10]){const o=osuO(e);o.h=.32;e.body.mu=OSU.f;e.body.gt=1;if(!o.on){o.on=1;OSU.L.push(e);}}if(!OSU.N.includes(e))OSU.N.push(e);}}
