// 36 番を rgplay.mjs で遊ばせるときに、持ち場での動きを足す：PRE="$(cat m36pre.js)" ML=35 MAX=460 LO=HR+ST node rgplay.mjs
// わきの通りへ回って、杭の継ぎ目を照らす → 倒れたら非常階段を登る → 屋上で、残りの杭を順に照らす。照らしていないときは、ふだんどおり撃つ
window.Q36={st:0,up:0,to:0,mid:0,w:0,x:0,z:0,t:0,a:0,n:0,log:[],gs:0,hit:0};
{const step=BOT.step;BOT.step=dt=>{const S=SK,v=S.v,B=M36B,q=Q36;if(!B.up||G.state!=='playing'){step(dt);return;}if(S.T<.1)Object.assign(q,{st:0,up:0,to:0,mid:0,w:0,t:0,a:0,n:0,log:[],gs:0});
 if(v.gs!==q.gs){q.gs=v.gs;q.log.push(Math.round(S.T)+':'+v.gs+'/'+v.tg);}
 const aim=i=>{const s=m36Seam(i,new V3()).sub(new V3(P.pos.x,P.pos.y+FP.eye,P.pos.z)),y=Math.atan2(s.x,s.z),h=Math.atan2(s.y,Math.hypot(s.x,s.z)),w=Math.sin(G.time*1.3)*.25*m36Tol(i)/57.3,d=Math.atan2(Math.sin(y+w-P.yaw),Math.cos(y+w-P.yaw)),l=Math.min(1,dt*6);P.yaw+=d*l;P.pitch+=(h-P.pitch)*l;return Math.abs(d)+Math.abs(h-P.pitch);};
 if(B.on){input.fire=false;joy.vx=joy.vy=0;aim(B.tg);return;}const y0=P.yaw,p0=P.pitch;step(dt);if(S.ph>3)return;const look=i=>{P.yaw=y0;P.pitch=p0;return aim(i);};
 // 屋上のふちから落ちない：ふちに寄ったら、まん中へもどる
 {const b=m36Ue(P.pos,0);if(b&&m36Up(P)&&Math.min(P.pos.x-b.minX,b.maxX-P.pos.x,P.pos.z-b.minZ,b.maxZ-P.pos.z)<3.5&&q.mid){q.t=0;const gx=(b.minX+b.maxX)/2-P.pos.x,gz=(b.minZ+b.maxZ)/2-P.pos.z,a=Math.atan2(gx,gz),s=Math.sin(P.yaw),c=Math.cos(P.yaw),X=Math.sin(a),Z=Math.cos(a);joy.vy=-(X*s+Z*c);joy.vx=(-X*c+Z*s);return;}}
 if(v.gs===2||v.gs===3)return;
 const near=enemies.some(e=>!e.dead&&!e.run&&Math.hypot(e.pos.x-P.pos.x,e.pos.y-P.pos.y,e.pos.z-P.pos.z)<15);
 const go=(x,z,r)=>{const gx=x-P.pos.x,gz=z-P.pos.z,l=Math.hypot(gx,gz);if(l<=r)return true;if((q.t+=dt)>.9){if(Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<1){q.a=.9;q.n++;if(P.onGround)jump();}q.t=0;q.x=P.pos.x;q.z=P.pos.z;}q.a-=dt;const A=q.a>0?[0,1.1,-1.1,2][q.n&3]:0,a=Math.atan2(gx,gz)+A,s=Math.sin(P.yaw),c=Math.cos(P.yaw),X=Math.sin(a),Z=Math.cos(a),m=Math.min(1,.35+l);joy.vy=-(X*s+Z*c)*m;joy.vx=(-X*c+Z*s)*m;return false;};
 if(S.ph===0){if(B.K.st)return;const W=[[-46,14],[8,12],[9,-40]];while(q.st<W.length){if(!go(W[q.st][0],W[q.st][1],2.2))return;q.st++;}joy.vx=joy.vy=0;if(near&&S.T<60)return;if(look(0)<.1&&(q.w-=dt)<0){q.w=1;B.ck=0;SK.D.sing();}return;}
 if(v.bg<6)return;
 if(!m36Up(P)){q.mid=0;const g=VST.list[v.yg];if(!g)return;if(q.yg!==v.yg){q.yg=v.yg;q.up=0;q.to=0;}const T=g.path;if(!q.up){const w=v.yg===q.y0||q.y0==null?[[9,-40],[9,12],[9,66],[T[0].x,T[0].z]]:[[T[0].x,T[0].z]];if(q.y0==null)q.y0=v.yg;if(!q.to){let m=1e9;w.forEach((u,i)=>{const d=Math.hypot(u[0]-P.pos.x,u[1]-P.pos.z);if(d<m){m=d;q.to=i+1;}});}const i=Math.min(w.length-1,q.to-1);if(!go(w[i][0],w[i][1],i===w.length-1?.5:2.2))return;if(i<w.length-1){q.to++;return;}q.up=1;}
  const w=T[Math.min(T.length-1,q.up)];if(go(w.x,w.z,.35)){q.up=Math.min(T.length,q.up+1);}if(P.pos.y<(T[q.up-1]||T[0]).y-1.6){q.up=0;q.to=0;}return;}
 const b=m36Ue(P.pos,1);if(b&&!q.mid){if(!go((b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2,4))return;q.mid=1;}joy.vx=joy.vy=0;if(near&&v.tl<SK.D.tc()-60||v.m<1)return;const o=new V3(P.pos.x,P.pos.y+FP.eye,P.pos.z),i=[1,2,3,4].find(i=>m36Alive(i)&&m36Los(o,i));if(i===undefined)return;if(look(i)<.1&&m36Can()==='ok'&&(q.w-=dt)<0){q.w=1;B.ck=0;SK.D.sing();}};}
const r0=BOT.res;BOT.res=t=>{const r=r0(t),v=SK.v||{};r.lo+=' 倒した杭'+v.n+' 弾の残り'+v.m+' 外れ'+v.ms+' 時計'+Math.round(v.tl||0)+'/'+M36C.TC[Math.min(4,diffIdx)]+' ビル'+(v.bh==null?'':v.bh.toFixed(2))+' 終わり'+v.fin+' 誘導 '+Q36.log.join(' ');return r;};
