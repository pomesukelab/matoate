// 地下ステージ（作戦 13・14・15）を、人のように歩きまわる試験：見た目では通れるのに進めない所（見えない壁）と、壁ぎわで引っかかる所を数える
// ML=12,13,14 N=1500 NODRAW=1 LAZY=1 node soloph_run.mjs ./chikahito.mjs   （K=進む,壁,迷う,足 で選ぶ。何も書かなければ、進む と 壁。SEED で場所を変える。V=20 で例の数、LANE=1 で道を選ぶ、OUT=/tmp/x で、場所の一覧を書き出す）
// 進む：でたらめな場所に立ち、でたらめな向きを見る。見えている床が続いていて、体の高さに何も無い所（段は .45m まで、坂は 45 度まで、頭の上は 1.9m から）を「見た目では通れる長さ」として、本当にそこまで走れるか
// 壁：道のまん中から横の壁まで走り、そのあと、壁へななめに（道の向きから 25 度と 45 度）押しつけながら道にそって 3 秒走って、止まる所が無いか
// 　止まった所は、見た目で 4 つに分ける：前（まっすぐ先が通れるはず）、横（横へ 1m までずれれば通れるはず）、ふち（がけ、深い水）、ふさがる（見えている物でふさがっている）。前 と 横 が少ないほどよい
// 迷う：道から 8 秒、向きを変え、跳び、ときどき爆発で飛ばされながらさまよう。そのあと、どこかへ 5m 進めるか（はさまって出られない所が無いか）
// 足：でたらめに歩いて止まった所で、足が見えている床から浮いたり、埋もれたりしていないか、体や頭が岩に入っていないか
// DROP=2.4 で、下りられる段の高さ（書かなければ .6）、LIM=1.9 で、回りこむ道の長さ（ゲームと同じ。後ろと横へ走るときは 2.6）
// 前の版とくらべるときは PAGE=前の版.html CVD=前の c13.bin〜c15.bin のある場所
import fs from 'fs';
const {ev,errs}=X,E=process.env,K=(E.K||'進む,壁').split(',');let ng=0;
for(const m of (E.ML||'12,13,14').split(',').map(Number)){
 await ev(m=>{let a=1;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};__vr.ev_('CW.J.length=0');__vr.startGame(m);},m);
 for(let i=0;i<60;i++){if(await ev(m=>__vr.ev_(`!!(CAVE&&G.state==='play'&&stageIdx===${m}&&(!CWK[${m}]||CW.D))`),m))break;await X.S(250);}
 await ev(([DRP,LIM])=>__vr.ev_(`(()=>{const D=CW.D,UP=new V3(0,1,0),DN=new V3(0,-1,0),o=new V3(),d2=new V3();
  // 見えている面（岩、床、置いた物）までの長さ。水面は数えない
  const rk=(p,d,T)=>{let a=0;for(let n=0;n<4;n++){const t=cwHit(p,d,a,T);if(t>=T)return T;if(CWH.g!==2)return t;a=t+.02;}return T;},hit=(p,d,T)=>{const t=rk(p,d,T);return Math.min(t,atHitB(p,d,0,t));};
  const flo=(x,y,z,u)=>{const t=hit(o.set(x,y+u,z),DN,u+2.6);return t>=u+2.6?null:y+u-t;};
  const dt=1/60,_w=new V3(),_q=new V3(),NEW=typeof cwTurn==='function',step=(p,v,O,wx,wz)=>{const X=p.x,Z=p.z;if(NEW&&O.A&&(wx||wz)){const a=cwTurn(O,O.A,_w.set(wx,0,wz),dt,${LIM});if(a){cwRot(_w,a,_q);wx=_q.x;wz=_q.z;}if(O.onGround){const u=cwUphill(p.x,p.z,wx,wz);wx*=u;wz*=u;}}const k=Math.min(1,dt*(O.onGround?12:3));v.x+=(wx*8.8-v.x)*k;v.z+=(wz*8.8-v.z)*k;v.y-=28*dt;if(NEW)cwBump(p,v,dt);p.addScaledVector(v,dt);if(NEW)cwSteep(p,O.onGround,dt);const c=collide(p,.55,.3);c.floor=Math.max(c.floor,atMan(p,groundY(p.x,p.z),v));if(p.y<=c.floor&&!(v.y>3&&c.floor===AT.ff)||atStick(O,c.floor)&&!(NEW&&cwGr(p.x,p.z)>CWSM)){atRise(p,c.floor,v,dt);v.y=0;O.onGround=true;}else if(p.y>c.floor+.05)O.onGround=false;clampB(p,.5);if(NEW&&O.A)cwWalk(O,O.A,X,Z,dt);};
  // 止まった所の、進む向きのすぐ先に、見えている物があるか（.95m まで。体の幅の分だけ、左右も見る）
  const vis=(p,ux,uz)=>{for(const h of [.6,1,1.5])for(const w of [-.3,0,.3])if(hit(o.set(p.x-uz*w,p.y+h,p.z+ux*w),d2.set(ux,0,uz),.95)<.95)return true;return false;};
  // 止まった所から、見た目で通れる所があるか：体の幅（.6m）だけ、先が 1.3m あいていて、床が続いている所を、左右 1m までさがす。「前」まっすぐ通れるはず、「横」横へ少しずれれば通れるはず、「ふち」がけか深い水、「ふさがる」見えている物でふさがっている
  const gap=(p,ux,uz)=>{const y0=flo(p.x,p.y,p.z,1);if(y0===null)return 'ふち';const F=[],E=[];const nx=-uz,nz=ux;const fr=s=>{const x=p.x+nx*s,z=p.z+nz*s;for(const h of [.6,1,1.5])if(hit(o.set(x,y0+h,z),d2.set(ux,0,uz),1.3)<1.3)return 0;let y=y0;for(const k of [.3,.6,.9,1.2]){const f=flo(x+ux*k,y,z+uz*k,1);if(f===null||y-f>${DRP}||cwWat(x+ux*k,z+uz*k)-f>1)return 2;if(f-y>.45)return 0;y=f;}if(hit(o.set(x+ux*.8,y+.5,z+uz*.8),UP,1.4)<1.4)return 0;return 1;};
   let l=1.3,r=1.3;for(const h of [.6,1,1.5]){o.set(p.x,y0+h,p.z);l=Math.min(l,hit(o,d2.set(-nx,0,-nz),1.3));o.set(p.x,y0+h,p.z);r=Math.min(r,hit(o,d2.set(nx,0,nz),1.3));}
   for(let i=-13;i<=13;i++){const s=i*.1;F.push(s<-l||s>r?0:fr(s));}let b=9,e=0;for(let i=3;i<24;i++){let k=1;for(let j=-3;j<=3;j++)if(F[i+j]!==1){k=0;break;}if(k&&Math.abs(i-13)<Math.abs(b))b=i-13;}for(let j=-3;j<=3;j++)if(F[13+j]===2)e++;
   return b===0?'前':b!==9?'横':e>2?'ふち':'ふさがる';};
  // 見た目では通れる長さ。t：終わった訳
  const vf=(p,ux,uz,L)=>{let y=flo(p.x,p.y,p.z,1);if(y===null)return {L:0,t:'床なし'};let s=0,px=p.x,pz=p.z;const Y=[y];const nx=-uz,nz=ux,S=.25;for(s=S;s<=L;s+=S){const x=p.x+ux*s,z=p.z+uz*s;const ny=flo(x,y,z,1);if(ny===null)return {L:s-S,t:'がけ',y};if(ny-y>.45)return {L:s-S,t:'段',y};if(ny-y<-${DRP})return {L:s-S,t:'がけ',y};if(Y.length>3&&ny-Y[Y.length-4]>1.0)return {L:s-S,t:'坂',y};if(cwWat(x,z)-ny>1.0)return {L:s-S,t:'深い水',y};
     const dy=ny-y,l=Math.hypot(S,dy);d2.set(ux*S/l,dy/l,uz*S/l);for(const h of [.6,1,1.5])for(const w of [-.3,0,.3])if(hit(o.set(px+nx*w,y+h,pz+nz*w),d2,l+(w?0:.05))<l)return {L:s-S,t:'壁',y};if(hit(o.set(x,ny+.5,z),UP,1.4)<1.4)return {L:s-S,t:'低い天井',y};Y.push(ny);y=ny;px=x;pz=z;}return {L,t:'',y};};
  window.CHH={NEW,vf,step,hit,flo,vis,gap,mk:(p,v)=>({onGround:true,vel:v,pos:p,A:NEW?cwaNew():null})};return 1;})()`),[+(E.DROP||.6),+(E.LIM||1.9)]);
 if(K.includes('進む')){const r=JSON.parse(await ev(([N,sd,ln])=>__vr.ev_(`(()=>{const pr=mulberry32(${sd}*977+5),{NEW,vf,step,vis,mk}=CHH,D=CW.D,out=[];let n=0,ok=0,len=0,got=0;const t0=performance.now();const sm=${ln}<0?CAVE.smp:CAVE.smp.slice(...D.lan[${ln}].slice(0,2));
   while(n<${N}){const q=sm[pr()*sm.length|0],w=(pr()*2-1)*(q.w+3),p=new V3(q.x-q.tz*w,0,q.z+q.tx*w),v=new V3(),O=mk(p,v);p.y=groundY(p.x,p.z);clampB(p,.5);for(let i=0;i<40;i++)step(p,v,O,0,0);if(NEW&&groundY(p.x,p.z)+cwObj(p.x,p.z)>p.y+.9)continue;/* ふさいである柱などの中 */const S=p.clone();
     const a=pr()*6.283,ux=Math.sin(a),uz=Math.cos(a),f=vf(S,ux,uz,14);n++;const T=f.L-(f.t&&f.t!=='がけ'&&f.t!=='深い水'?.75:.45);if(T<.6){continue;}len+=T;let best=0,bt=0,k=0;const M=Math.ceil((T/8.8*1.7+.9)/dt_);v.set(0,0,0);for(;k<M;k++){step(p,v,O,ux,uz);const g=(p.x-S.x)*ux+(p.z-S.z)*uz;if(g>best+.02){best=g;bt=k;}if(g>=T)break;if(k-bt>40)break;}got+=Math.min(best,T);const sh=T-best;if(sh<=.4){ok++;continue;}
     const X=S.x+ux*best,Z=S.z+uz*best,W=cwW(p.x,p.z),c=CAVE.near(p.x,p.z),lat=Math.abs((p.x-S.x)*uz-(p.z-S.z)*ux);out.push([sh,c.l,(c.s1===undefined?c.s:c.s1),p.x,p.y,p.z,ux,uz,W<.62?(AT.hit?'ふち＋物':'ふち'):'物',f.t||'—',lat,T,vis(p,ux,uz)?'見える':'見えない']);}
   return JSON.stringify({n,ok,len,got,out,ms:performance.now()-t0});})()`.replace(/dt_/g,'(1/60)')),[+(E.N||1500),+(E.SEED||1),E.LANE===undefined?-1:+E.LANE]));
  const O=r.out.sort((a,b)=>b[0]-a[0]),big=O.filter(q=>q[0]>1),by=k=>{const M={};for(const q of O)M[q[k]]=(M[q[k]]||0)+1;return Object.entries(M).sort((a,b)=>b[1]-a[1]).map(q=>q.join(' ')).join('、');};
  console.log(`作戦${m+1} 進む：${r.n} 回、見た目どおりに進めた ${r.ok}、手前で止まった ${O.length}（1m より手前 ${big.length}、2m より手前 ${O.filter(q=>q[0]>2).length}）、進めた長さ ${(100*r.got/r.len).toFixed(1)}%  止めた物：${by(8)}  目の前：${by(12)}（1m より手前で、目の前に何も無い ${big.filter(q=>q[12]==='見えない').length}）（${(r.ms/1000).toFixed(0)}秒）`);
  for(const q of O.slice(0,+(E.V||12)))console.log('   ',q.map(v=>typeof v==='number'?+v.toFixed(1):v).join(' '));if(E.OUT)fs.writeFileSync(E.OUT+'_'+(m+1)+'.json',JSON.stringify(O));}
 if(K.includes('壁')){const r=JSON.parse(await ev(([N,sd])=>__vr.ev_(`(()=>{const pr=mulberry32(${sd}*131+9),{step,vis,gap,mk}=CHH,D=CW.D,out=[],B=[0,0,0,0];let n=0,stop=0,tt=0,go=0,al=0;
   while(n<${N}){const q=CAVE.smp[pr()*CAVE.smp.length|0],sd=pr()<.5?-1:1,s=pr()<.5?-1:1,p=new V3(q.x,0,q.z),v=new V3();clampB(p,.5);p.y=groundY(p.x,p.z);const O=mk(p,v),lx=-q.tz*sd,lz=q.tx*sd;
     // 道のまん中から、横の壁まで走る
     let far=0;for(let k=0,b=0;k<360&&b<12;k++){const a=p.x,c=p.z;step(p,v,O,lx,lz);const g=Math.hypot(p.x-a,p.z-c)*60;if(k>15&&g<1.5)b++;else b=0;far=k;}n++;
     const th=(n&1?25:45)*Math.PI/180,c0=Math.cos(th),s0=Math.sin(th);let ux=0,uz=0,tx=q.tx,tz=q.tz;
     let st=0,mx=0,X=0,Z=0,Y=0,ff=0,UX=0,UZ=0;for(let k=0;k<180;k++){const a=p.x,b=p.z,c=CAVE.smp[CAVE.near(a,b).i];if(c.tx*tx+c.tz*tz>.5){tx=c.tx;tz=c.tz;}ux=tx*s*c0-tz*sd*s0;uz=tz*s*c0+tx*sd*s0; // 向きは、道の曲がりに合わせて変える
      step(p,v,O,ux,uz);const g=Math.hypot(p.x-a,p.z-b)*60;tt++;go+=g;al+=(p.x-a)*tx*s+(p.z-b)*tz*s;if(k>15&&g<1.2){st++;if(st>mx){mx=st;X=p.x;Z=p.z;Y=p.y;ff=AT.hit;UX=ux;UZ=uz;}}else st=0;}
     B[(n&1?0:2)]++;if(mx>24){stop++;B[(n&1?1:3)]++;const c=CAVE.near(X,Z);out.push([mx/60,c.l,c.s,X,Y,Z,UX,UZ,n&1?25:45,ff?'物':'ふち',gap(p.set(X,Y,Z),UX,UZ)]);}}
   return JSON.stringify({n,stop,B,sp:go/tt,al:al/n,out});})()`),[+(E.NW||1200),+(E.SEED||1)]));
  const O=r.out.sort((a,b)=>b[0]-a[0]),pc=k=>(100*r.B[k+1]/r.B[k]).toFixed(0)+'%';console.log(`作戦${m+1} 壁：${r.n} 回、.4 秒より長く止まった ${r.stop}（25 度 ${pc(0)}、45 度 ${pc(2)}。物で ${O.filter(q=>q[9]==='物').length}。見た目では、${['前','横','ふち','ふさがる'].map(k=>k+' '+O.filter(q=>q[10]===k).length).join('、')}）、平均の速さ ${r.sp.toFixed(2)}、3 秒で道にそって進んだ長さ ${r.al.toFixed(1)}m`);for(const q of O.slice(0,+(E.V||12)))console.log('   ',q.map(v=>typeof v==='number'?+v.toFixed(1):v).join(' '));if(E.OUT)fs.writeFileSync(E.OUT+'_k'+(m+1)+'.json',JSON.stringify(O));}
 if(K.includes('足')){const r=JSON.parse(await ev(([N,sd])=>__vr.ev_(`(()=>{const pr=mulberry32(${sd}*577+7),{step,mk,flo,hit}=CHH,o=new V3(),d=new V3(),T={n:0,up:0,dn:0,bd:0,hd:0},U=[],D=[],B=[],H=[];const q9=(p,v)=>[v,p.x,p.y,p.z];
   while(T.n<${N}){const q=CAVE.smp[pr()*CAVE.smp.length|0],p=new V3(q.x,0,q.z),v=new V3(),O=mk(p,v);clampB(p,.5);p.y=groundY(p.x,p.z);const a=pr()*6.283,L=pr()*150|0;for(let i=0;i<L;i++)step(p,v,O,Math.sin(a),Math.cos(a));for(let i=0;i<60;i++)step(p,v,O,0,0);T.n++;
     // 足：体の中心と、まわり .2m の見えている床のうち、足にいちばん近い高さとの差
     let b=9;for(let k=0;k<9;k++){const x=p.x+(k?Math.sin(k*.785)*.2:0),z=p.z+(k?Math.cos(k*.785)*.2:0),y=flo(x,p.y,z,.9);if(y!==null&&Math.abs(p.y-y)<Math.abs(b))b=p.y-y;}if(b>.3){T.up++;U.push(q9(p,b));}if(b<-.2){T.dn++;D.push(q9(p,b));}
     // 体：腰、胸、頭の高さで、まわり 16 方向の見えている面まで .16m より近い
     let c=9;for(const h of [.9,1.3,1.65])for(let k=0;k<16;k++)c=Math.min(c,hit(o.set(p.x,p.y+h,p.z),d.set(Math.sin(k*.3927),0,Math.cos(k*.3927)),.5));if(c<.16){T.bd++;B.push(q9(p,c));}
     const u=hit(o.set(p.x,p.y+1,p.z),d.set(0,1,0),2);if(u<.75){T.hd++;H.push(q9(p,1+u));}}
   for(const A of [U,D,B,H])A.sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]));B.reverse();H.reverse();return JSON.stringify({T,U:U.slice(0,30),D:D.slice(0,30),B:B.slice(0,30),H:H.slice(0,30)});})()`),[+(E.NF||4000),+(E.SEED||1)]));
  const T=r.T,pc=k=>T[k]+'（'+(100*T[k]/T.n).toFixed(2)+'%）';console.log(`作戦${m+1} 足：${T.n} 回立つ。床より 30cm 以上浮く ${pc('up')}、20cm 以上埋もれる ${pc('dn')}、体に岩や物が触れる ${pc('bd')}、頭がつかえる ${pc('hd')}`);
  for(const [n,A] of [['浮く',r.U],['埋もれる',r.D],['触れる',r.B],['頭',r.H]])if(A.length)console.log('   '+n,A.slice(0,+(E.V||6)).map(q=>q.map((v,i)=>+v.toFixed(i?1:2)).join(' ')).join(' | '));}
 if(K.includes('迷う')){const r=JSON.parse(await ev(([N,sd])=>__vr.ev_(`(()=>{const pr=mulberry32(${sd}*313+3),{step,mk}=CHH,out=[],J=[];let n=0,wk=0,jp=0,zz=0,cv=new Set();const t0=performance.now();
   // S から、12 の向きのどれかへ 5m 進めるか（j：つかえたら跳ぶ）
   const run=(S,k,j)=>{const a=k*Math.PI/6+.13,wx=Math.sin(a),wz=Math.cos(a),p=S.clone(),v=new V3(),O=mk(p,v);let lx=S.x,lz=S.z;for(let i=0;i<140;i++){step(p,v,O,wx,wz);if(Math.hypot(p.x-S.x,p.z-S.z)>=5)return true;if(i%6===5){if(j&&O.onGround&&((p.x-lx)*wx+(p.z-lz)*wz)*10<4)v.y=10.5;lx=p.x;lz=p.z;}}return false;};
   const zig=S=>{for(let e=0;e<60;e++){const p=S.clone(),v=new V3(),O=mk(p,v);let a=pr()*6.283;for(let i=0;i<360;i++){if(i%36===35)a+=(pr()-.5)*3.6;step(p,v,O,Math.sin(a),Math.cos(a));if(Math.hypot(p.x-S.x,p.z-S.z)>=5)return true;if(O.onGround&&i%9===8)v.y=10.5;}}return false;};
   while(n<${N}){const q=CAVE.smp[pr()*CAVE.smp.length|0],p=new V3(q.x,0,q.z),v=new V3(),O=mk(p,v);clampB(p,.5);p.y=groundY(p.x,p.z);let a=pr()*6.283;n++;
     // 8 秒さまよう：.4〜2 秒ごとに向きを変え、つかえると半分は跳ぶ。ときどき、爆発で飛ばされる
     for(let t=0,e=0;t<480;t++){if(t>=e){a+=(pr()-.5)*(pr()<.3?6.283:1.6);e=t+24+pr()*96|0;if(pr()<.12){const b=pr()*6.283,f=6+pr()*10;v.x+=Math.sin(b)*f;v.z+=Math.cos(b)*f;v.y=4+pr()*6;O.onGround=false;}}const x=p.x,z=p.z;step(p,v,O,Math.sin(a),Math.cos(a));if(O.onGround&&(Math.hypot(p.x-x,p.z-z)<.05&&pr()<.03||pr()<.003))v.y=10.5;if(t%20===0)cv.add((p.x>>1)+','+(p.z>>1));}
     for(let i=0;i<40;i++)step(p,v,O,0,0);const S=p.clone(),k0=pr()*12|0;let ok=0;for(let q=0;q<12&&!ok;q++)if(run(S,(k0+q*5)%12,false))ok=1;if(ok){wk++;continue;}for(let q=0;q<12&&!ok;q++)if(run(S,(k0+q*5)%12,true))ok=2;if(ok){jp++;J.push([S.x,S.y,S.z]);continue;}if(zig(S)){zz++;J.unshift([S.x,S.y,S.z,1]);continue;}const c=CAVE.near(S.x,S.z);out.push([c.l,c.s1===undefined?c.s:c.s1,S.x,S.y,S.z,cwW(S.x,S.z)]);}
   return JSON.stringify({n,wk,jp,zz,out,J,cv:cv.size*4,ms:performance.now()-t0});})()`),[+(E.NM||1500),+(E.SEED||1)]));
  if(r.out.length)ng++;console.log(`作戦${m+1} 迷う：${r.n} 回、8 秒さまよったあと、歩いて出られた ${r.wk}、跳べば出られた ${r.jp}、向きを変えながら跳んで出られた ${r.zz}、出られない ${r.out.length}（歩いた広さ ${r.cv}m2、${(r.ms/1000).toFixed(0)}秒）`);for(const q of r.out.slice(0,20))console.log('   出られない',q.map(v=>+v.toFixed(2)).join(' '));for(const q of r.J.slice(0,+(E.V||6)))console.log(q[3]?'   向きを変えて跳べば':'   跳べば',q.slice(0,3).map(v=>+v.toFixed(1)).join(' '));}
}
console.log('エラー',[...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3).join('\n').slice(0,900));errs.length=0;
