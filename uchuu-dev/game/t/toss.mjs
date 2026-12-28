// VR で手榴弾を投げる：腕を振った向きと強さで飛ぶか、壁ではね返るか、取り消せるか
//   W=480 H=320 node test2.mjs ./toss.mjs     L=1 で左利き、K=振る,遅れる,見失う,向ける,壁,屋上,当たる,置く物,取り消し で場面を選ぶ
import {begin} from './aimlib.mjs';
const {ev,errs}=X;await begin(+(process.env.ML||1));
const lf=process.env.L==='1';if(lf)await ev(()=>{__vr.VRS.lefty=true;});
await ev(lf=>{const v=__vr,T=v.TOSS,h=lf?'left':'right',o=lf?'right':'left',m=lf?-1:1,D=Math.PI/180,mj=u=>{u=Math.min(1,Math.max(0,u));return u*u*u*(10+u*(-15+6*u));};
  // 腕の振り方：上から、下から、横から。f は弧の角度（上から＝真上が 0、下から＝真下が 0、横から＝真横が 0。前が正）
  const K={上から:{a:-60,b:75,r:.50,pos:(f,u,r)=>[.17-.10*u,1.08+r*Math.cos(f),-(-.12+.20*u+r*Math.sin(f))],rot:f=>[1.35-f,.05]},下から:{a:-50,b:80,r:.60,pos:(f,u,r)=>[.20,1.02-r*Math.cos(f),-(.05*u+r*Math.sin(f))],rot:f=>[f-1.2,.05]},横から:{a:-50,b:85,r:.55,pos:(f,u,r)=>[.05+r*Math.cos(f),.95+.1*u,-(.05*u+r*Math.sin(f))],rot:f=>[0,f-1.4]}};
  const hand=(k,T0,t)=>{const q=K[k],u=mj(t/T0),f=(q.a+(q.b-q.a)*u)*D,p=q.pos(f,u,q.r),[a,b]=q.rot(f);setHand(h,new V3(p[0]*m,p[1],p[2]),hq(a,b*m,0));return f/D;};
  const mine=()=>v.rockets.filter(r=>r.vm).concat(v.thr.filter(o=>o.vm)),am=()=>v.W.ammo[v.W.cur],clear=async()=>{for(const r of mine()){r.pos.x+=900;r.life=Math.min(r.life,.02);}await fr(4);v.W.ammo[v.W.cur]=6;v.W.reloadT[v.W.cur]=0;v.W.fireCd=0;v.P.downT=0;calm();};
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),trig=x=>btn1(h,'trigger',x),still=(p,q)=>setHand(h,new V3(p[0]*m,p[1],p[2]),hq(q[0],q[1]*m,0));
  window.HM=[v.P.pos.x,v.P.pos.z,0]; // 出発地点の交差点から、道にそって投げる（建物に当たらない）
  window.place=async(x,z,yaw)=>{v.P.pos.set(x,v.groundY(x,z),z);v.P.vel.set(0,0,0);v.VR.yaw+=wrap(yaw-v.P.yaw);await fr(6);};
  // 振って投げる → 飛び出した速さ、左右のずれ（度）、最初に地面へ付いた所までの距離
  window.swing=async(k,T0,rel)=>{await clear();const a0=am();trig(0);hand(k,T0,0);await fr(6);trig(1);await fr(8);const held=mine().length;let t=0,r=null;while(t<T0*1.6){t+=1/72;const f=hand(k,T0,t);if(f>=rel)trig(0);await fr(1);if(!r&&mine().length)r=mine()[0];}
    if(!r)return {k,T0,ng:'飛ばない'};const V=T.v,s=V.length(),az=wrap(Math.atan2(V.x,V.z)-v.P.yaw)/D,p0=v.P.pos.clone();let d=0;for(let i=0;i<200&&mine().includes(r);i++){if(r.vel.y>0&&r.pos.y<r.h+v.groundY(r.pos.x,r.pos.z)+.6&&i>3)break;d=Math.hypot(r.pos.x-p0.x,r.pos.z-p0.z);await fr(1);}
    const ng=[];if(held)ng.push('引いただけで投げた');if(a0-am()!==1)ng.push('減る数'+(a0-am()));if(Math.abs(az)>18)ng.push('横へずれる');return {k,T0,v:+s.toFixed(1),up:+(Math.asin(V.y/s)/D).toFixed(0),az:+az.toFixed(0),d:+d.toFixed(1),ng:ng.join('・')||undefined};};
  // 振り終わって手が止まり、手の先が下を向いてから離す（gap＝止まってから離すまでの秒）。lost：頭の後ろにある間、手の場所がずれて伝わる（見えなくなったときのまね。前へ来た瞬間に正しい場所へ戻る）
  window.late=async(k,T0,gap,lost)=>{await clear();const at=t=>{const q=K[k],u=mj(t/T0),f=(q.a+(q.b-q.a)*u)*D,p=q.pos(f,u,q.r),[a,b]=q.rot(f),c=mj((t/T0-.4)/.6),e=lost&&f/D<-8?lost:[0,0,0];setHand(h,new V3((p[0]+e[0])*m,p[1]+e[1],p[2]+e[2]),hq(a-.8*c,b*m,0));return f/D;};
    trig(0);at(0);await fr(6);trig(1);await fr(8);let t=0,r=null;while(t<T0+Math.max(gap,0)+.2&&!r){t+=1/72;at(t);if(t>=T0+gap)trig(0);await fr(1);r=mine()[0];}trig(0);if(!r)return {k,gap,ng:'飛ばない'};
    const V=T.v,s=V.length(),az=wrap(Math.atan2(V.x,V.z)-v.P.yaw)/D,up=Math.asin(V.y/s)/D,p0=v.P.pos.clone();let d=0;for(let i=0;i<200&&mine().includes(r);i++){if(r.vel.y>0&&r.pos.y<r.h+v.groundY(r.pos.x,r.pos.z)+.6&&i>3)break;d=Math.hypot(r.pos.x-p0.x,r.pos.z-p0.z);await fr(1);}
    return {k,gap,lost:lost?1:undefined,v:+s.toFixed(1),up:+up.toFixed(0),az:+az.toFixed(0),d:+d.toFixed(1),ng:Math.abs(az)>18?'横へずれる':d<12?'足もとに落ちる':up>55?'上へ飛びすぎる':undefined};};
  // 振らずに、向けて離す → 点線の先の輪に落ちるか
  window.point=async(yaw,pit)=>{await clear();trig(0);still([.15,1.06,-.40],[pit,yaw]);await fr(8);trig(1);await fr(150);const held=mine().length,arc=v.TARC.m&&v.TARC.m.visible,e=v.TARC.end.clone();trig(0);await fr(2);const r=mine()[0];if(!r)return {k:'向ける',ng:'飛ばない'};let l=null;for(let i=0;i<220&&mine().includes(r);i++){const y=r.vel.y,x=r.pos.x,z=r.pos.z;await fr(1);if(y<-1&&r.vel.y>0){l=[r.pos.x,r.pos.z];break;}}
    const g=l?Math.hypot(l[0]-e.x,l[1]-e.z):-1,ng=[];if(held)ng.push('引いただけで投げた');if(!arc)ng.push('点線が出ない');if(g<0||g>1.2)ng.push('輪の所に落ちない');return {k:'向ける',yaw,pit,d:+Math.hypot(e.x-v.P.pos.x,e.z-v.P.pos.z).toFixed(1),gap:+g.toFixed(2),ng:ng.join('・')||undefined};};
  // 引いている間に：持ち替える、一時停止する、弾がない
  window.cancel=async()=>{const R=[],W=v.W;const go=async()=>{await clear();trig(0);still([.15,1.06,-.40],[0,0]);await fr(8);trig(1);await fr(20);return T.arm;};
    {const a=await go(),n=am(),c=W.cur;W.cur=1-c;await fr(12);trig(0);await fr(12);const k=mine().length;W.cur=c;await fr(30);R.push({k:'持ち替え',ng:a&&!k&&!mine().length&&am()===n&&!T.arm?undefined:JSON.stringify([a,k,am(),n,T.arm])});}
    {const a=await go(),n=am();btn1(o,lf?'b-button':'y-button',1);await fr(4);btn1(o,lf?'b-button':'y-button',0);await fr(6);const s=v.G.state,u=!!v.UI.view;trig(0);await fr(10);const k=mine().length;R.push({k:'一時停止',s,u,ng:a&&(s!=='playing'||u)&&!k&&am()===n?undefined:JSON.stringify([a,s,u,k,am(),n])});}
    return R;};
  window.empty=async()=>{await clear();const W=v.W;W.ammo[W.cur]=0;trig(0);still([.15,1.06,-.40],[0,0]);await fr(8);trig(1);await fr(20);const a=T.arm;trig(0);await fr(6);return {k:'弾がない',ng:!a&&!mine().length?undefined:JSON.stringify([a,mine().length])};};
  // 壁：8m 手前から、まっすぐ投げる。手前に落ちて、屋上へ移らない
  window.wall=async()=>{const B=v.buildings.filter(b=>b.state===0&&b.top>9&&b.maxX-b.minX>8),free=(x,z)=>!v.buildings.some(q=>q.state===0&&x>q.minX-1.5&&x<q.maxX+1.5&&z>q.minZ-1.5&&z<q.maxZ+1.5);for(const b of B){const x=(b.minX+b.maxX)/2;let ok=true;for(let d=2;d<=9;d++)ok=ok&&free(x,b.maxZ+d);if(!ok||Math.abs(x)>150||Math.abs(b.maxZ)>150)continue;
      await place(x,b.maxZ+8,Math.PI);const S=await swingAt('上から',.45,30),r=S.r;if(!r)return {k:'壁',ng:'飛ばない'};let up=0,y=r.pos.y,hit=false;for(let i=0;i<260&&mine().includes(r);i++){const vz=r.vel.z;await fr(1);up=Math.max(up,r.pos.y-y);y=r.pos.y;if(vz<-1&&r.vel.z>.2)hit=true;}
      const gap=r.pos.z-b.maxZ;return {k:'壁',top:+b.top.toFixed(1),hit,up:+up.toFixed(2),gap:+gap.toFixed(1),y:+(r.pos.y-v.groundY(r.pos.x,r.pos.z)).toFixed(2),ng:hit&&up<1&&gap>-.1&&gap<5&&r.pos.y-v.groundY(r.pos.x,r.pos.z)<1?undefined:'屋上へ移った、抜けた、または戻りすぎた'};}return {k:'壁',ng:'建物が見つからない'};};
  window.swingAt=async(k,T0,rel)=>{await clear();trig(0);hand(k,T0,0);await fr(6);trig(1);await fr(8);let t=0,r=null;while(t<T0*1.2&&!r){t+=1/72;if(hand(k,T0,t)>=rel)trig(0);await fr(1);r=mine()[0];}trig(0);return {r};};
  // 屋上：上から落ちてきたら、屋上に乗る
  window.roof=async()=>{const b=v.buildings.find(b=>b.state===0&&b.top>6&&b.maxX-b.minX>8&&b.maxZ-b.minZ>8);const {r}=await swingAt('上から',.6,30);if(!r)return {k:'屋上',ng:'飛ばない'};r.pos.set((b.minX+b.maxX)/2,b.top+3,(b.minZ+b.maxZ)/2);r.vel.set(0,-1,0);let lo=1e9;for(let i=0;i<200&&mine().includes(r);i++){await fr(1);lo=Math.min(lo,r.pos.y-b.top);}return {k:'屋上',lo:+lo.toFixed(2),ng:lo>-.1&&lo<.4?undefined:'屋上に乗らない'};};
},lf);
const R=[],log=async r=>{const g=await ev(()=>prog());for(const q of [].concat(r)){if(g&&!R.g){R.g=1;q.prog=g;q.ng=(q.ng?q.ng+'・':'')+'計算式を作った';}R.push(q);console.log(q.ng?'NG':'ok',JSON.stringify(q));}R.g=0;},on=k=>!process.env.K||process.env.K.split(',').includes(k);
await ev(()=>place(...HM));await ev(()=>setW('TH0'));
if(on('振る'))for(const [k,rel] of [['上から',30],['下から',45],['横から',20]]){const d=[];for(const T of [1.0,.6,.38]){const r=await ev(a=>swing(...a),[k,T,rel]);d.push(r.d);await log(r);}await log({k:k+'：速いほど遠い',d:d.join(' < '),ng:d[0]<d[1]&&d[1]<d[2]?undefined:'順番が逆'});}
if(on('遅れる'))for(const k of ['上から','下から','横から'])for(const g of [.03,.12,.25])await log(await ev(a=>late(...a),[k,.5,g]));
if(on('見失う'))for(const q of [[.12,-.15,.10],[-.15,.10,.15]])for(const g of [-.2,.03])await log(await ev(a=>late(...a),['上から',.5,g,q]));
if(on('向ける'))for(const a of [[0,0],[.2,.15],[-.25,-.1]])await log(await ev(a=>point(...a),a));
if(on('壁')){await log(await ev(()=>wall()));await ev(()=>place(...HM));}
if(on('屋上'))await log(await ev(()=>roof()));
if(on('当たる')){await ev(()=>setW('IM0'));await log(await ev(async()=>{const {r}=await swingAt('上から',.6,30);let n=0;for(;n<200&&__vr.rockets.includes(r);n++)await fr(1);return {k:'当たった瞬間に爆発',n,ng:r&&n<150&&r.pos.y<2?undefined:'爆発しない'};}));await ev(()=>setW('TH0'));}
// 発煙筒、地雷、自動の銃（part_arms.js）も、同じように振って投げられるか
if(on('置く物'))for(const k of await ev(()=>[...new Set(__vr.ARSENAL.filter(w=>w.th||w.sup&&w.kind==='throw').map(w=>w.series))])){await ev(k=>setW(k+'0'),k);const r=await ev(()=>swing('上から',.6,30));r.k=k+' '+r.k;await log(r);}
await ev(()=>setW('TH0'));
if(on('取り消し')){await log(await ev(()=>empty()));await log(await ev(()=>cancel()));}
console.log('投げる：OK',R.filter(r=>!r.ng).length,' NG',R.filter(r=>r.ng).length,' エラー',errs.filter(e=>!/ERR_FAILED/.test(e)));
