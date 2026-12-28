// VR で銃を目の前に構えたとき、照準器が目に合うか。全部の銃を、少しずれた所へ持ってきて確かめる
//   W=480 H=320 node test2.mjs ./aim.mjs     L=1 で左利き、K=HR,ST で銃を選ぶ
import {begin} from './aimlib.mjs';
const {ev,errs}=X;await begin(+(process.env.ML||1));
const lf=process.env.L==='1';if(lf)await ev(()=>{__vr.VRS.lefty=true;});
const keys=(process.env.K||'').split(',').filter(Boolean),ks=await ev(k=>[...new Set(__vr.ARSENAL.filter(w=>w.kind!=='throw').map(w=>w.series))].filter(s=>!k.length||k.includes(s)),keys);
await ev(lf=>{const v=__vr,h=lf?'left':'right',o=lf?'right':'left',eye=lf?-.0315:.0315;
  // 目が、照準器ののぞく線からどれだけ外れているか（銃の座標で）
  const off=()=>{const s=v.ADS.s,M=v.FPR.gun.matrixWorld.clone().invert(),e=new V3(eye,1.2,0).applyMatrix4(v.VR.rig.matrixWorld).applyMatrix4(M);return {l:Math.hypot(-e.x-s.x,e.y-s.y),d:s.z+e.z};};
  const low=()=>{btn1(o,'squeeze',0);setHand(o,new V3(lf?.22:-.22,.78,-.25),hq(0,0,0));setHand(h,new V3(lf?-.20:.20,.78,-.30),hq(-.2,0,0));},gap=()=>v.FPR.gun.position.distanceTo(v.VR.R.position);
  // 照準器が目の前に来るように、銃の手を置く（dx,dy＝ずらす量）
  const up=(dx,dy)=>{const s=v.ADS.s,q=hq(.03,.02,0);setHand(h,new V3(eye+dx,1.2+dy,0).sub(new V3(-s.x,s.y,-s.z+.32).applyQuaternion(q)),q);};
  // 初めて持つ銃の計算式は数えない（遊ぶときは、持っていく 2 つを出撃前に用意してある）
  window.aim1=async k=>{const r={k},ng=[];if(!await setW(k+'0'))return {k,ng:'銃を読めない'};
    low();await fr(14);if(v.ADS.on||gap()>.02)ng.push('下ろしているのに合う');const s=v.ADS.s;if(!s)return {k,ng:'のぞく所がない'};prog();
    up(.02,-.02);await fr(26);const u=off();r.on=v.ADS.on;r.l=+u.l.toFixed(4);r.d=+u.d.toFixed(3);r.eye=v.ADS.eye;r.lens=!!s.r;
    if(!r.on)ng.push('合わない');if(r.l>.012)ng.push('のぞく線から外れる');if(r.d<s.a-.02||r.d>s.b+.02)ng.push('目からの距離');if(r.eye!==(lf?0:1))ng.push('目が逆');
    low();await fr(34);if(v.ADS.on||gap()>.02)ng.push('戻らない');if(ng.length)r.ng=ng.join('・');return r;};
  // 合わせない場面：リロード中、設定で切ったとき
  window.aim2=async()=>{await setW('HR0');await fr(3);up(0,0);await fr(24);const A=v.ADS.on;v.W.ammo[0]=5;v.W.reloadT[0]=1.5;await fr(30);const B=v.ADS.on;await fr(110);const C=v.ADS.on;v.VRS.ads=0;await fr(30);const D=v.ADS.on;v.VRS.ads=1;await fr(30);const F=v.ADS.on;
    return {k:'場面',on:A,ng:A&&!B&&C&&!D&&F?undefined:'構える'+A+' リロード中'+B+' 済んだら'+C+' 設定で切る'+D+' 戻す'+F};};},lf);
const R=[],log=async r=>{const g=await ev(()=>prog());if(g){r.prog=g;r.ng=(r.ng?r.ng+'・':'')+'計算式を作った';}R.push(r);console.log(r.ng?'NG':'ok',JSON.stringify(r));};
for(const k of ks)await log(await ev(k=>aim1(k),k));await log(await ev(()=>aim2()));
console.log('構える：OK',R.filter(r=>!r.ng).length,' NG',R.filter(r=>r.ng).length,' エラー',errs.filter(e=>!/ERR_FAILED/.test(e)));
