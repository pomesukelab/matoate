// 34 番を rgplay.mjs で遊ばせるときに、持ち場での動きを足す：PRE="$(cat m34pre.js)" ML=33 MAX=560 LO=HR+ST node rgplay.mjs
// 杭に武器を置く → 橋の手前の持ち場で撃つ（持ち場から離れすぎない）→ 最後の子どもといっしょに渡る → 線を直す → 橋から離れる
window.Q34={no:0,st:0,pv:0,log:[],nt:0,fd:0,at:0,x:0,z:0,t:0,a:0,n:0};{const f=m34Foe;m34Foe=function(l,w,s){const k=f(l,w,s);Q34.fd+=k;return k;};}
{const step=BOT.step;BOT.step=dt=>{step(dt);const S=SK,v=S.v,B=M34B,C=M34C,q=Q34;if(!B.up||G.state!=='playing')return;if(S.T<.1)Object.assign(q,{no:0,st:0,pv:0,log:[],nt:60,fd:0,at:0,t:0,a:0,n:0});
 let T=[-33,-74.5],r=window.R34||11,hard=0;if(v.sk>0&&v.tl<75){let bd=1e9;M34S.forEach((s,i)=>{if(!v.st[i]){const d=Math.hypot(s[0]-P.pos.x,s[1]-P.pos.z);if(d<bd){bd=d;T=s;}}});r=1;hard=1;}
 else if(v.ev>0||S.ph>3){T=[92,-74];r=3;hard=1;}else if(S.ph>2&&v.wr===1){T=[C.WR[0],C.WR[1]-.6];r=1;hard=1;}else if(S.ph>2){T=[90,-75];r=2;hard=1;}
 else if(v.kd>0&&!v.kc&&v.ks>-3&&m34Left()<60){T=[B.kid.x-1,B.kid.z+2.2];r=2.6;hard=1;}
 const gx=T[0]-P.pos.x,gz=T[1]-P.pos.z,l=Math.hypot(gx,gz);if(l<=r){if(hard)joy.vx=joy.vy=0;return;}
 if((q.t+=dt)>.9){if(Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<1){q.a=.9;q.n++;if(P.onGround)jump();}q.t=0;q.x=P.pos.x;q.z=P.pos.z;}q.a-=dt;const A=q.a>0?[0,1.1,-1.1,2][q.n&3]:0,a=Math.atan2(gx,gz)+A,s=Math.sin(P.yaw),c=Math.cos(P.yaw),X=Math.sin(a),Z=Math.cos(a);joy.vy=-(X*s+Z*c);joy.vx=-X*c+Z*s;};}
BOT.mz=()=>{const S=SK,v=S.v,B=M34B,q=Q34;if(!B.up||G.state!=='playing')return;const b=B.C.bl;if(b>0)q.no+=1/30;if(b>0&&!q.pv)q.st++;q.pv=b>0?30:Math.max(0,q.pv-1);if(!q.at&&m34Left()<=0)q.at=Math.round(v.tl);if(S.T>q.nt){q.nt+=60;q.log.push(v.n);}};
const r0=BOT.res;BOT.res=t=>{const r=r0(t),v=SK.v||{};r.lo+=' 人'+v.n+' 渡りきり'+m34Clock(Q34.at)+'('+Q34.at+') 落橋'+(v.tc?m34Clock(v.tc):'－')+' 止'+Q34.st+'回'+Math.round(Q34.no)+'秒 抜'+v.out+' 終わり'+v.fin+' 出た'+Q34.fd+' 1分ごと'+Q34.log.join('/');return r;};
