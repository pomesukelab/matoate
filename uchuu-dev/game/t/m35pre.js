// 35 番を rgplay.mjs で遊ばせるときに、動きを足す：PRE="$(cat m35pre.js)" ML=34 MAX=480 LO=HR+ST node rgplay.mjs
// 土の山へ行く → 爆薬を置いて離れる → 無くなったら、土手の箱へ。撃つ相手は rgplay のまま（掘る虫も撃つ）。人らしく、置く前に 1 秒まよう
window.Q35={s:-1,k:0,w:0,cd:0,px:0,x:0,z:0,t:0,a:0,n:0,nt:0,log:[],put:0};
{const step=BOT.step;BOT.step=dt=>{step(dt);const S=SK,v=S.v,B=M35B,C=M35C,q=Q35;if(!B.up||G.state!=='playing')return;if(S.T<.1)Object.assign(q,{s:-1,k:0,w:0,cd:0,t:0,a:0,n:0,nt:60,log:[],put:0});if(S.T<(window.T35||22)||S.ph>3)return;
 let T=null,r=1.7;if(q.w>0){q.w-=dt;const x=clamp(q.px+(q.px>0?-19:19),-150,150);T=[x,m35Z(x)-13];r=2;}
 else if(B.ch<1){T=[...B.hb].sort((a,b)=>Math.hypot(a[0]-P.pos.x,a[1]-P.pos.z)-Math.hypot(b[0]-P.pos.x,b[1]-P.pos.z))[0];r=1.4;}
 else{if(q.s<0||v.c>>q.s&1){let m=1e9;q.s=-1;q.k=0;q.cd=1;for(let s=0;s<12;s++)if(!(v.c>>s&1)){const x=C.X0+24*(s+.5),d=Math.hypot(P.pos.x-x,P.pos.z-m35Z(x))-40*m35Sum(s)+(Math.abs(x)>80?30:0);if(d<m){m=d;q.s=s;}}}
  if(q.s>=0){const x=C.X0+24*(q.s+.5)+(q.k&1?6:-6);T=[x,m35Z(x)-9];if(Math.hypot(P.pos.x-x,P.pos.z-T[1])<2&&m35Can()==='ok'&&(q.cd-=dt)<0){B.ck=0;SK.D.sing();q.put++;q.k++;q.cd=1;q.px=x;if(!(q.k&1)||B.ch<1)q.w=5;}}}
 if(!T)return;const gx=T[0]-P.pos.x,gz=T[1]-P.pos.z,l=Math.hypot(gx,gz);if(l<=r){joy.vx=joy.vy=0;return;}
 if((q.t+=dt)>.9){if(Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<1){q.a=.9;q.n++;if(P.onGround)jump();}q.t=0;q.x=P.pos.x;q.z=P.pos.z;}q.a-=dt;const A=q.a>0?[0,1.1,-1.1,2][q.n&3]:0,a=Math.atan2(gx,gz)+A,s=Math.sin(P.yaw),c=Math.cos(P.yaw),X=Math.sin(a)*.9,Z=Math.cos(a)*.9;joy.vy=-(X*s+Z*c);joy.vx=-X*c+Z*s;};}
BOT.mz=()=>{const S=SK,v=S.v,q=Q35;if(!M35B.up||G.state!=='playing')return;if(S.T>q.nt){q.nt+=60;q.log.push(v.n);}};
const r0=BOT.res;BOT.res=t=>{const r=r0(t),v=SK.v||{};r.lo+=' 埋めた'+v.n+' 時計'+Math.round(v.tl)+' 置いた'+Q35.put+' 終わり'+v.fin+' 1分ごと'+Q35.log.join('/');return r;};
