// 38 番を rgplay.mjs で遊ばせるときに、動きを足す：PRE="$(cat m38pre.js)" ML=37 MAX=620 LO=HR+ST node rgplay.mjs
// 先頭の車の少し後ろを歩く。気づいていない群れが近づくと「止まれ」を押して、撃たずに動かない。通りすぎると「進め」。赤い印（気づいた虫）だけを撃つ。三号車は押す
// PRE="window.MD38='fire';$(cat m38pre.js)" で、止まらずに、見えた虫を撃つ人
window.Q38={s:0,t:0,a:0,n:0,x:0,z:0,log:[],nt:60,st:0};
{const step=BOT.step;BOT.step=dt=>{const v=SK.v,B=M38B,q=Q38,fire=window.MD38==='fire';if(!B.up||!B.Q||G.state!=='playing'){step(dt);return;}if(SK.T<.1)Object.assign(q,{s:0,t:0,a:0,n:0,log:[],nt:60,st:0});
  // 気づいていない虫は、ねらわない（rgplay は、見える敵をみんな撃つ）
  const H=[];if(!fire)for(const e of enemies)if(!e.dead&&!e.hidden&&m38Un(e)){e.hidden=true;H.push(e);}try{step(dt);}finally{for(const e of H)e.hidden=false;}
  const D=e=>Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z),un=enemies.filter(e=>!e.dead&&e.run===m38Run&&e.i38>.15),dn=un.reduce((m,e)=>Math.min(m,D(e)),1e9),red=enemies.filter(e=>!e.dead&&!m38Un(e)&&D(e)<60).length,wh=m38Shiro(),c2=B.Q[2];
  q.s-=dt;if(q.s<=0&&v.st>0){if(v.go&&!fire&&SK.ph!==2&&wh<40&&red<2){SK.D.sing();q.s=2;q.st++;}else if(!v.go&&B.pk>0){SK.D.sing();q.s=2;}}
  if(!fire&&!v.go&&dn<18&&red===0){joy.vx=joy.vy=0;return;} // 止まって、動かない
  // 車がかまれていて、ねらえる虫がいないときは、かまれている車の、虫のいる側へ行く（人は、札と赤い印を見て動く）
  if(SK.ph>2||red>1){let b=null,m=1e9;for(const k of enemies){if(k.dead||k.run!==m38Kuruma)continue;const d=D(k)+(k.at?0:20);if(d<m&&d<90){m=d;b=k;}}if(b&&(!BOT.e||m>34)){const c=B.Q[b.c38];if(c){const sx=(b.pos.x-c.x)*Math.cos(c.yaw)-(b.pos.z-c.z)*Math.sin(c.yaw)>0?1:-1,X=c.x+Math.cos(c.yaw)*sx*9,Z=c.z-Math.sin(c.yaw)*sx*9;if(Math.hypot(X-P.pos.x,Z-P.pos.z)>4){const a=Math.atan2(X-P.pos.x,Z-P.pos.z),s=Math.sin(P.yaw),k=Math.cos(P.yaw),u=Math.sin(a),w=Math.cos(a);joy.vy=-(u*s+w*k);joy.vx=-u*k+w*s;return;}}}}
  if(red>1&&BOT.e&&SK.ph!==2)return; // 戦っている間は、ふだんの動き
  let T=null,r=2.4;if(SK.ph===2&&c2.st===1&&red<4){const o=m38At(c2.s-c2.l-1,c2.d-.6,[0,0,0]);T=[o[0],o[1]];r=.7;}else if(!BOT.e||Math.abs(m38S(P.pos.z)-(m38Sento()||B.Q[0]).s)>22){const L=m38Sento()||B.Q[0],o=m38At(L.s-(SK.ph===4?-60:9),-4.1,[0,0,0]);T=[o[0],Math.max(o[1],-232)];}
  if(!T)return;const gx=T[0]-P.pos.x,gz=T[1]-P.pos.z,l=Math.hypot(gx,gz);if(l<=r){if(!BOT.e)joy.vx=joy.vy=0;return;}
  if((q.t+=dt)>.9){if(Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<1){q.a=.9;q.n++;if(P.onGround)jump();}q.t=0;q.x=P.pos.x;q.z=P.pos.z;}q.a-=dt;const A=q.a>0?[0,1.1,-1.1,2][q.n&3]:0,a=Math.atan2(gx,gz)+A,s=Math.sin(P.yaw),c=Math.cos(P.yaw),X=Math.sin(a),Z=Math.cos(a),m=Math.min(1,.4+l*.3);joy.vy=-(X*s+Z*c)*m;joy.vx=(-X*c+Z*s)*m;};}
BOT.mz=()=>{const q=Q38;if(!M38B.up||G.state!=='playing')return;if(SK.T>q.nt){q.nt+=60;q.log.push(M38B.Q.map(c=>c.st>1?['','','×','着'][c.st]:Math.round(c.h)).join('.'));}};
const r0=BOT.res;BOT.res=t=>{const r=r0(t),v=SK.v||{},q=Q38;r.lo+=' 着いた'+v.n+' こわれた'+v.ko+' 気づいた虫'+v.w+' 合図'+v.sw+' 段階'+SK.ph+' 終わり'+v.fin+' 1分ごと '+q.log.join(' / ');return r;};
