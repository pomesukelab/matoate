// 40 番を rgplay.mjs で遊ばせるときに、持ち場の動きを足す：PRE="$(cat m40pre.js)" ML=39 MAX=480 LO=HR+ST node rgplay.mjs
// 穴の内がわに立って、止まっている段があれば、そのそばへ行って撃つ。近くに敵がいなくて、道が 11.5m よりせまいとき（6m よりせまければ、いつでも）は、せまいほうのふちを、持っている武器で撃ってくずす。砲撃は、目標のそばに虫が 3 匹いるとき
window.Q40={t:0,a:0,n:0,x:0,z:0,nt:60,log:[],wl:[],bl:0,eg:0,ho:0};
{const step=BOT.step;BOT.step=dt=>{step(dt);const S=SK,v=S.v,B=M40B,C=M40C,q=Q40;if(!B.up||G.state!=='playing')return;if(S.T<.1)Object.assign(q,{t:0,a:0,n:0,nt:60,log:[],wl:[],bl:0,eg:0,ho:0});
 const K=B.C;if(K.bl>0)q.bl+=dt;
 const go=(x,z,r)=>{const gx=x-P.pos.x,gz=z-P.pos.z,l=Math.hypot(gx,gz);if(l<=r)return true;if((q.t+=dt)>.9){if(Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<1){q.a=.9;q.n++;if(P.onGround)jump();}q.t=0;q.x=P.pos.x;q.z=P.pos.z;}q.a-=dt;const A=q.a>0?[0,1.1,-1.1,2][q.n&3]:0,a=Math.atan2(gx,gz)+A,s=Math.sin(P.yaw),c=Math.cos(P.yaw),X=Math.sin(a),Z=Math.cos(a),m=Math.min(1,.35+l);joy.vy=-(X*s+Z*c)*m;joy.vx=(-X*c+Z*s)*m;return false;};
 if(S.ph===0){go(B.X-7,-134,2);return;}if(S.ph>1){go(B.X+5,-176,3);return;}
 const w=m40W(),s=v.l<v.r?-1:1,hw=s<0?v.l:v.r,nr=BOT.near,W0=W.st[W.cur];
 if((w<11.5&&(!BOT.e||nr>26)||w<6&&nr>12)&&Math.abs(P.pos.z-KB.z)<70){const d=Math.hypot(B.X+s*hw-P.pos.x,KB.z-P.pos.z);if(W.reloadT[W.cur]<=0&&W.ammo[W.cur]>0&&W0.kind!=='call'&&!(W0.radius&&d<W0.radius+5)){const c=camera.position,x=B.X+s*(hw+.7)-c.x,y=2.4-c.y,z=KB.z+(P.pos.z>KB.z?2.5:-2.5)-c.z,l=Math.hypot(x,y,z),yw=Math.atan2(x,z),pt=Math.asin(y/l),k=Math.min(1,dt*9),mx=dt*3.6;P.yaw+=clamp(wrapPi(yw-P.yaw)*k,-mx,mx)*1.6;P.pitch=clamp(P.pitch+clamp((pt-P.pitch)*k,-mx,mx)*1.6,-.85,1.15);if(Math.abs(wrapPi(yw-P.yaw))<.03&&Math.abs(pt-P.pitch)<.04){input.fire=true;q.eg+=dt;}else input.fire=false;}else if(W.reloadT[1-W.cur]<=0&&W.ammo[1-W.cur]>0&&(q.sw=(q.sw||0)-dt)<0){q.sw=1.2;swap();}}
 {const i=m40Can();if(i>=0){const p=m40Kui(i);let n=0;for(const e of enemies)if(!e.dead&&Math.hypot(e.pos.x-p[0],e.pos.z-p[1])<15)n++;if(n>2){q.ho++;B.ck=0;S.D.sing();}}}
 if(nr<15&&BOT.e)return; // 近い敵は、ふだんどおり下がりながら撃つ
 let b=-1,m=1e9;for(let i=0;i<C.R;i++)if(K.b[i]>0&&K.s[i]>0){const d=Math.hypot(K.x[i]-P.pos.x,K.z[i]-P.pos.z);if(d<m){m=d;b=i;}}
 if(b>=0){if(m>20)go(K.x[b]+(Math.abs(K.x[b]-B.X)<5?(P.pos.x<B.X?-5:5):0),K.z[b]+(Math.abs(K.x[b]-B.X)<5?0:-5),14);return;}
 if(!BOT.e||Math.hypot(P.pos.x-B.X,P.pos.z+138)>30)go(B.X+(P.pos.x<B.X?-7:7),-138,5);};}
BOT.mz=()=>{const q=Q40,v=SK.v;if(!M40B.up||G.state!=='playing')return;if(v.tl>q.nt){q.log.push(Math.round(v.n/100)/10);q.wl.push(+m40W().toFixed(0));q.nt+=60;}};
const r0=BOT.res;BOT.res=t=>{const r=r0(t),v=SK.v||{},q=Q40;r.lo+=' 外へ'+v.n+' 終わり'+v.fin+' 1分ごと(千人)'+q.log.join('/')+' 広さ'+q.wl.join('/')+' 止まった秒'+Math.round(q.bl)+' ふちを撃った秒'+Math.round(q.eg)+' 砲撃'+q.ho;return r;};
