// 37 番を rgplay.mjs で遊ばせるときに、持ち場の動きを足す：PRE="$(cat m37pre.js)" ML=36 MAX=480 LO=HR+ST node rgplay.mjs
// ふだんは、門の上から撃つ人。PRE="window.MD37='street';$(cat m37pre.js)" で、階段を下りて、列のそばを歩きながら撃つ人（弾の箱も、自分で取りに行く）。門は閉めない
window.Q37={st:0,t:0,a:0,n:0,x:0,z:0,nt:60,log:[],am:0,dry:0,bl:0};
{const step=BOT.step;BOT.step=dt=>{step(dt);const S=SK,v=S.v,B=M37B,C=M37C,q=Q37;if(!B.up||G.state!=='playing')return;if(S.T<.1)Object.assign(q,{st:0,t:0,a:0,n:0,nt:60,log:[],dry:0,bl:0});
 if(B.am===0&&W.ammo[0]<=0&&W.ammo[1]<=0)q.dry+=dt;if(B.C.bl>0)q.bl+=dt;if(v.fin||v.cl>0)return;
 const go=(x,z,r)=>{const gx=x-P.pos.x,gz=z-P.pos.z,l=Math.hypot(gx,gz);if(l<=r)return true;if((q.t+=dt)>.9){if(Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<1){q.a=.9;q.n++;if(P.onGround&&P.pos.y<4)jump();}q.t=0;q.x=P.pos.x;q.z=P.pos.z;}q.a-=dt;const A=q.a>0&&P.pos.y<4?[0,1.1,-1.1,2][q.n&3]:0,a=Math.atan2(gx,gz)+A,s=Math.sin(P.yaw),c=Math.cos(P.yaw),X=Math.sin(a),Z=Math.cos(a),m=Math.min(1,.35+l);joy.vy=-(X*s+Z*c)*m;joy.vx=(-X*c+Z*s)*m;return false;};
 const up=P.pos.y>C.H-.6,ST=[[23.6,-277.35],[39.6,-277.35],[41,-270]],street=window.MD37==='street';
 if(!street){if(up){go(10+5*Math.sin(S.T*.21),-276.1,.4);return;}
  // 落ちたら、東の階段からもどる
  if(P.pos.y>.5&&P.pos.x>24)go(22,-277.35,.3);else if(P.pos.x<38.4&&P.pos.z<-276)go(40.5,P.pos.z,.4);else if(go(39.8,-277.35,.7))go(22,-277.35,.3);return;}
 // 街を歩く人：階段を下りて、止まっている段のそばへ。弾の箱が近ければ、取りに行く
 if(q.st<3){if(go(ST[q.st][0],ST[q.st][1],.7))q.st++;return;}
 if(up)q.st=0;if(P.pos.z<-262&&P.pos.x>22){go(20,-262,1.5);return;}
 if(BOT.near<15&&BOT.e)return; // 近い敵は、ふだんどおり下がりながら撃つ
 if(B.am>=0&&B.am<2&&v.bx.length){let b=null,m=1e9;for(const s of v.bx){m37At(Math.min(s,266),0,_m37a);const d=Math.hypot(_m37a[0]-P.pos.x,_m37a[2]-P.pos.z);if(d<m){m=d;b=[_m37a[0]+2,_m37a[2]];}}if(b&&m<160){go(b[0],b[1],1);return;}}
 const s=B.C.bz>0?clamp(B.C.bz+46,60,262):170;m37At(s,0,_m37a);if(!BOT.e||Math.abs(_m37a[2]-P.pos.z)>34)go(_m37a[0]+(P.pos.x<10?-5.4:5.4),_m37a[2],6);};}
BOT.mz=()=>{const q=Q37,v=SK.v;if(!M37B.up||G.state!=='playing')return;if(v.tl>q.nt){q.log.push(Math.round(v.n/100)/10);q.nt+=60;}};
const r0=BOT.res;BOT.res=t=>{const r=r0(t),v=SK.v||{},q=Q37;r.lo+=' 通った'+v.n+' 抜けた'+v.out+'/'+M37C.LIM[Math.min(4,diffIdx)]+' 時計'+m37Clock(v.tl||0)+' 終わり'+v.fin+' 1分ごと(千人)'+q.log.join('/')+' 止まった秒'+Math.round(q.bl)+' 弾切れの秒'+Math.round(q.dry)+' 箱'+v.hx;return r;};
