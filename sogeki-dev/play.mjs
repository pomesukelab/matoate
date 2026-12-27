// 通し試験：表の数字どおりに撃てば全部の距離で当たるか、風、全課程の進行と採点、息、装てん
export default async X=>{const {ev,errs}=X;
 console.log(await ev(()=>{const s=__sg,r=s.renderer,o=r.render,out=[],ms=new Set();r.render=()=>{};const go=t=>{for(let i=0;i<t*30;i++)s.step(1/30);};
  // 視線が地形で隠れていないか
  for(const t of s.TG){const g=t.g.position,y=g.y+(t.kind==='steel'?1.4:.6);for(let k=.02;k<.985;k+=.004){const x=s.EYE.x+(g.x-s.EYE.x)*k,z=s.EYE.z+(g.z-s.EYE.z)*k,yy=s.EYE.y+(y-s.EYE.y)*k;if(yy<s.H(x,z)&&z<-3){out.push('隠れる '+t.kind+t.d+' @'+(-z|0));break;}}}
  const aim=(T,lead)=>{const E=s.gun.localToWorld(s.gun.position.clone().set(0,.098,.26)),g=T.g.position,d=E.z-g.z,x=g.x+(lead?T.sp*T.dr*s.tof(d):0),A=s.A;A.yaw=Math.atan2(x-E.x,d);A.pitch=Math.atan2(g.y+T.face.position.y+T.cy-E.y,d);A.el=Math.round(s.drop(d)*2)/2;A.wd=-Math.round(s.push(d,s.wind)*2)/2;};
  for(const c of s.COURSE){s.choose(c.id);s.begin();go(2.5);let g=0;s.setScope(true);
   while(s.mode==='live'&&g++<6000){const R=s.R,q=R.cur;s.A.hold=true;s.A.br=6;const T=c.id==='free'?s.find('steel',200+(g/150|0)%7*100):q?.T;if(T&&R.wait<=0){aim(T,T.kind==='move');if(T.up>=1&&(!q.hit||q.multi)&&g%15===14&&(!q.multi||!s.bullets.length))s.fire();}s.step(1/30);if(c.id==='move'&&s.msg.startsWith('外'))ms.add(s.msg+' x'+T?.g.position.x.toFixed(1)+' dr'+T?.dr);if(c.id==='free'&&R.shots>=8&&!s.bullets.length)break;}
   out.push(`${c.id}: ${s.mode} 点 ${s.R.score}/${c.max} 弾 ${s.R.shots} 命中 ${s.R.hits} ${s.R.g?.[1]||''} (${g/30|0}秒) ${s.R.log}`);if(s.mode==='live'){s.setPause(true);const w=s.paused;s.toMenu();out.push('一時停止 '+w);}}
  // 何もしないと時間切れで終わる、外れの知らせ
  s.choose('pop');s.begin();go(170);out.push('放置: '+s.mode+' '+s.R.score+s.R.g?.[1]);
  s.choose('dist');s.begin();go(3);aim(s.find('steel',200));s.A.yaw+=.004;go(.1);s.fire();go(1.2);out.push('動く的の外れ: '+[...ms].slice(0,4).join(' | '),'わざと外す: '+s.msg);s.toMenu();r.render=o;return out.join('\n');}));}
