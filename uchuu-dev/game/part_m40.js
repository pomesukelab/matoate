// ================= 作戦 40「百日目」（街をふさぐ壁を破り、六時間だけ、道を開けておく） =================
// 前の晩（part_m39.js）と同じ街で、旗を立てた所の壁を、砲撃で割る。穴から、街の人 60,000 人を外へ通す。穴は、だんだんふさがる。働きアリが樹脂を塗ると、早くふさがる。ふちを爆発でくずすと、広がる。広いほど、人は速く通れる
// 流れは SK.ph：0 準備砲撃（伏せて待つ）、1 六時から正午まで（1 時間は 60 秒）、2 正午（壁が太る。外へ出る）、3 終わり
// 壁と穴の形は part_zen.js。様子は SK.v：f 言った無線の印、tl 六時からの秒、n 外へ出た人、l・r 穴のまん中から西と東への広さ、fl 旗の所、pl 杭 10 か所に置いた物（part_m39.js と同じ番号）、us 砲の目標の残りの回数、cd 次の砲撃までの秒
// 「歌」の操作が、この作戦の間だけ「砲撃」になる：前の晩に置いた目標のうち、向いている方の 1 つへ、砲弾を落とす
const M40L=[];/*M40L*/
// 人の道（破る所 X から）：東と西の入る道（ZI）から、大通りのまん中を北へ、穴を通って、外の道（ZO）で、東と西へ分かれる。s は道の始まりからの長さ
// G 段の間、V 速さ、R 輪の段の数、P 1 段を何人に数えるか、N 全部の人、Q 全部の段、SA 曲がり始め、SB まっすぐの始まり、SC 曲がり始め、SD 外の道、SH 穴、SN 数える所、SE 終わり、NG 正午までに、これだけ通せなければ作戦失敗、JU 自動の銃が撃てる秒、TD 自動の銃の強さ（ふつうの何倍か）、TO 壁が割れる秒、NO 正午、OX 道のまん中のずれ（西の破る所は、高架の橋脚をよける）、W0 割れたときの広さ、WM いちばん広い（どちらも片側）、FK 半分の広さが .7＋FK より広いと、人は止まらずに通れる
const M40C={RC:7,LA:90,ZI:-102,ZO:-214,OX:[-3.9,0,0],G:1.3,V:3.2,R:236,P:80,N:60000,Q:750,SA:90,SB:100.996,SC:198.996,SD:209.991,SH:149.996,SN:156,SE:299.9,TO:33,NO:360,HR:60,W0:6.4,WM:8.6,FK:5.8,CD:25,US:3,JU:45,TD:.5,NU:[.55,.75,.95,.9,.85],KE:[.013,.018,.023,.027,.031],NR:.45,ST:86,NG:20000};
const M40P=[2,2,0,0,4,3,3,3,1,1]; // 前の晩を遊んでいない人の、決まった置き方（戸田が置いた）
const M40B={up:0,C:null,V:[],fr:0,ox:0,N:new Map()};
const _m40a=[0,0,0,0],_m40=[0,null,0,0],_m40d=new V3(),_m40p=new V3();
// ---- 人の道。q 段の番号（奇数は東から、偶数は西から）、l 進む向きの右へのずれ。o：[x, 高さ, z, 向き]
function m40At(s,l,q,o){const C=M40C,X=M40B.X+(s>C.SB&&s<C.SC?m40Ox(s-C.SH):M40B.ox),d=q&1?1:-1,e=q>>1&1?1:-1;o[1]=.03;
  if(s<C.SA){o[0]=X+d*(97-s);o[2]=C.ZI-d*l;o[3]=-d*Math.PI/2;}
  else if(s<C.SB){const a=(s-C.SA)/7,r=7-d*l;o[0]=X+d*(7-Math.sin(a)*r);o[2]=C.ZI-7+Math.cos(a)*r;o[3]=-d*(Math.PI/2+a);}
  else if(s<C.SC){const w=Math.abs(s-C.SH),k=1-nuS(7,20,w);let x=l;if(k>0){const g=clamp(((l<0?SK.v.l:SK.v.r)-.9)/2.5,.12,1);x=l*(1-k*(1-g));}o[0]=X+x;o[2]=C.ZI-7-(s-C.SB);o[3]=Math.PI;}
  else if(s<C.SD){const a=(s-C.SC)/7,r=7-e*l;o[0]=X+e*(7-Math.cos(a)*r);o[2]=C.ZO+7-Math.sin(a)*r;o[3]=Math.PI-e*a;}
  else{o[0]=X+e*(7+s-C.SD);o[2]=C.ZO+e*l;o[3]=e*Math.PI/2;}return o;}
const m40Ox=w=>M40B.ox&&M40B.ox*nuS(9,21,Math.abs(w)); // 穴から w（m）離れた所の、道のまん中のずれ
const m40W=()=>SK.v.l+SK.v.r; // 穴の広さ
// 段の人：4 人。番号だけで決まる
function m40Fill(q){const K=M40B.C,i=q%M40C.R,R=mulberry32(40001+q*13);K.sp[i]=.95+R()*.1;let pa=null;for(let f=0;f<4;f++){const p=K.Q[i][f],kid=pa&&!pa.ch&&R()<.2?1:0,n=smNew(400000+q*4+f,kid);Object.assign(p,n,{r:i,f,q,l0:kid?pa.l0+.5:(f-1.5)*1.42+(R()-.5)*.5,dr:kid?pa.dr+.05:(R()-.5)*.9,ta:.25+R()*.6,dl:R(),vs:0,ox:0,oz:0,tx:0,tz:0,qk:3,dk:0,bt:0,ca:R()<.7?1:0,lt:0,lw:0,s:0,hide:1,ch:null,pa:kid?pa:null});if(kid){pa.ch=p;pa.ca=0;p.ca=1;p.ta=pa.ta;}pa=kid?null:p;}}
function m40Put(p){m40At(p.s,p.l0,p.q,_m40a);p.x=_m40a[0]+p.ox;p.z=_m40a[2]+p.oz;p.y=_m40a[1]+(p.hy||0);}
const m40Yuka=p=>clamp(atRough(p.x,p.z),0,3.4); // がれきの上では、その高さを歩く
function m40Init(){const B=M40B,C=M40C,n=()=>new Float32Array(C.R),K=B.C={H:0,s:n(),w:n(),b:n(),c:n(),r:n(),sp:n(),x:n(),z:n(),on:new Uint8Array(C.R),Q:[],bl:0,bz:0,mv:0};for(let i=0;i<C.R;i++){K.s[i]=C.ST-i*C.G;K.Q.push([{},{},{},{}]);m40Fill(i);}B.V=[];}
// 段の進み。前の段との間だけを見る。正午のあと（nn）は、大通りに出ている人は走りぬけ、まだ角を曲がっていない人は、角で止められて、立ったまま見送る。虫がそばにいる段（b）はしゃがんで止まる。穴がせまいと、そこで遅くなり、うしろが詰まる
function m40Rows(dt){const K=M40B.C,C=M40C,v=SK.v,hw=m40W()/2,nn=SK.ph>1,fk=nn&&hw>.9?1:clamp((hw-.7)/C.FK,0,1),go=SK.ph>0&&v.op;let ps=1e9,pv=0,n=0,bl=0,fr=0,mv=0,mn=0;K.bz=0;for(let k=0;k<C.R;k++){const q=K.H+k,i=q%C.R;if(q>=C.Q)break;if(K.b[i]>0)K.b[i]-=dt;if(K.r[i]>0)K.r[i]-=dt;const s=K.s[i],no=K.b[i]>0||!go;K.c[i]=no?K.c[i]+dt:Math.max(0,K.c[i]-dt*3);const g=k?ps-s-C.G:0;
     let w=no?0:C.V*K.sp[i]*(nn&&s>C.SB+1||K.r[i]>0?1.36:1)*(1+clamp((g-.15)*.4,0,nn?.1:.5));if(nn&&s<=C.SB+1)w=Math.min(w,clamp((C.SB+1-s)*1.1,0,C.V));if(k&&g<2)w=Math.min(w,Math.max(0,pv+g*1.5));const h=s-C.SH;if(h>-9&&h<3.5&&!no)w=Math.min(w,C.V*Math.max(h>-3.4?.55:.0,nuL(fk,1,nuS(-4,-9,h))));if(fk<=0&&h<=-3.4)w=Math.min(w,clamp((-3.5-h)*1.2,0,C.V));
     K.w[i]+=clamp(w-K.w[i],-5*dt,2*dt);if(w===0&&K.w[i]<.01)K.w[i]=0;K.s[i]=Math.min(C.SE+.4,s+K.w[i]*dt);if(fk<=0&&h<=-3.4)K.s[i]=Math.min(K.s[i],C.SH-3.4);ps=K.s[i];pv=K.w[i];m40At(ps,0,q,_m40a);K.x[i]=_m40a[0];K.z[i]=_m40a[2];
     if(ps>20&&ps<C.SH){mv+=K.w[i];mn++;}if(K.b[i]>0&&ps>2&&ps<C.SC){bl++;if(!K.bz)K.bz=ps;}if(ps>=C.SN)n++;else if(!fr)fr=clamp((ps-C.SN)/C.G+1,0,1)+1e-6;}
  K.bl=bl;K.mv=mn?mv/mn:0;const t=Math.min(C.Q,K.H+n);if(!v.fz&&go)v.n=Math.min(C.N,Math.max(v.n|0,Math.floor(C.P*Math.max(0,t-1+(t?fr:0)))));if(!NET.guest)while(K.H<C.Q&&K.s[K.H%C.R]>=C.SE)m40Next();}
function m40Next(){const C=M40C,K=M40B.C,i=K.H%C.R,t=(K.H+C.R-1)%C.R;K.H++;K.s[i]=Math.min(-1,K.s[t]-C.G);K.w[i]=K.w[t];K.b[i]=K.c[i]=K.r[i]=0;K.on[i]=0;m40Fill(K.H+C.R-1);}
// 虫のそばの段は止まる：立っている虫は広く、走りぬける虫と、樹脂を塗る虫はせまく。歩行兵器のそばだけは、7 秒しゃがんで待ち、6 秒で走りぬける（穴の前に居すわられると、何分も、だれも出られなくなった）
const m40Hasiru=()=>SK.T%13<6;
function m40Block(){const K=M40B.C,C=M40C;for(const e of enemies){if(e.dead||e.gone26)continue;const r0=e.run===m40Run,ro=e.type==='robot',st=e.m40,x=e.pos.x,z=e.pos.z;if(e.pos.y>(ro?9:e.h40?16:6)||r0&&(st===3||st===4||st===5||st===8))continue;const r=ro?14:r0?st===1||st===7?7.5:st===6?10:4.4:6.5,r2=r*r,hs=ro&&m40Hasiru();for(let i=0;i<C.R;i++){const a=K.x[i]-x;if(a>r||a<-r)continue;const b=K.z[i]-z;if(a*a+b*b<r2&&K.s[i]>0){if(hs)K.r[i]=.5;else K.b[i]=Math.max(K.b[i],ro?.5:st===6?1:.6);}}}}
// ---- 1 人ずつの動き（両方の画面で同じ計算）。見えていない段は、次に見えたときに、その場所から始める
function m40People(dt){const B=M40B,C=M40C,K=B.C,c=camera.position,V=B.V;B.fr++;V.length=0;camera.getWorldDirection(_m40d);const l=Math.hypot(_m40d.x,_m40d.z)||1,fx=_m40d.x/l,fz=_m40d.z/l,tn=VR.on?1.28:Math.tan(camera.fov*Math.PI/360),zm=VR.on?1:clamp(.577/tn,1,3),R=(VR.on?80:MOB?90:128)*zm,cw=Math.cos(Math.min(1.5,Math.atan(tn*Math.max(1,camera.aspect))+(VR.on?.3:.16)));B.Rv=R;const sk=Math.abs(c.z-KB.z)<60&&!(c.y>14);
  for(let k=0;k<C.R;k++){const q=K.H+k,i=q%C.R,s=K.s[i],Q=K.Q[i];let on=0;if(q<C.Q&&s>-1.2&&s<C.SE){const x=K.x[i]-c.x,z=K.z[i]-c.z,d=Math.hypot(x,z);if(d<R&&(d<10||x*fx+z*fz>d*cw-4))on=1;
      // 壁の向こうの段は、穴ごしに見える所だけ
      if(on&&sk&&d>12&&(c.z-KB.z)*(K.z[i]-KB.z)<0){const t=(KB.z-c.z)/(K.z[i]-c.z),u=c.x+(K.x[i]-c.x)*t-B.X;if(u<-SK.v.l-4||u>SK.v.r+4)on=0;}}
    if(!on){if(K.on[i]){K.on[i]=0;for(const p of Q)p.hide=1;}continue;}
    const no=K.b[i]>0||K.c[i]>.05&&K.w[i]<.05,w=K.w[i];if(!K.on[i]){K.on[i]=1;for(const p of Q){p.hide=0;p.s=s+p.dr;p.vs=w;p.ox=p.oz=p.tx=p.tz=0;p.cw=no?1:0;p.cr=no?1:0;p.dk=no?1:0;p.hy=p.th=0;m40Put(p);p.y+=p.hy=p.th=m40Yuka(p);p.yaw=_m40a[3];}}
    for(const p of Q){m40One(p,w,s+p.dr,no,dt);V.push(p);}}
  for(const p of B.kd||[])V.push(p);}
function m40One(p,w0,S,no,dt){const B=M40B;if((B.fr+p.i)%7===0)m40Mind(p,no,7/60);const du=p.dk>0||p.bt>0;if(p.bt>0)p.bt-=dt;p.cw+=((du?1:0)-p.cw)*Math.min(1,dt*(du?5:2.2)/(.3+p.dl));p.cr=clamp(p.cw*1.25-.12,0,1);p.hk+=((du?p.ca:0)-p.hk)*Math.min(1,dt*7);p.hp=p.hk*p.cr;
  p.vs+=(w0-p.vs)*Math.min(1,dt/p.ta);const e=S-p.s;let w=p.vs+clamp(e*1.2,-1.2,1.6);if(Math.abs(p.vs)<.06&&Math.abs(e)<.3)w=0;w=Math.max(0,w)*(1-Math.min(1,p.cr*2));p.s+=w*dt;if(p.ox||p.oz||p.tx||p.tz){const a=Math.min(1,dt*p.qk);p.ox+=(p.tx-p.ox)*a;p.oz+=(p.tz-p.oz)*a;if(!p.tx&&!p.tz&&Math.abs(p.ox)+Math.abs(p.oz)<.02)p.ox=p.oz=0;}
  const x=p.x,z=p.z;p.hy+=(p.th-p.hy)*Math.min(1,dt*6);m40Put(p);const h=_m40a[3],vx=(p.x-x)/Math.max(dt,.001),vz=(p.z-z)/Math.max(dt,.001),sp=Math.hypot(vx,vz);p.v+=(Math.min(4.6,sp)-p.v)*Math.min(1,dt*7);p.hg=p.ch?p.cr:0;
  const t=sp>.3&&p.cr<.5?Math.atan2(vx,vz):h+(p.cr>.5?(p.dl-.5)*1.6:0);let d=(p.ch&&p.cr>.3?Math.atan2(p.ch.x-p.x,p.ch.z-p.z):t)-p.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));p.yaw+=clamp(d*Math.min(1,dt*6),-4*dt,4*dt);p.lk+=(clamp(p.lt,-1.05,1.05)-p.lk)*Math.min(1,dt*3.5);}
// 考えること（7 コマに 1 回）：虫のそばでしゃがむ、人と車両と死がいをよける、気になる方を見る
function m40Mind(p,no,dt){const B=M40B;p.dk=no&&p.s>0?1:0;p.th=m40Yuka(p);let tx=0,tz=0,f=3.2,n=99,bx=0,bz=0;const X=p.x-p.ox,Z=p.z-p.oz;for(const e of enemies){const x=X-e.pos.x,z=Z-e.pos.z;if(x>20||x<-20||z>20||z<-20||e.pos.y>9)continue;const d=Math.hypot(x,z);if(e.type!=='robot'||e.dead){const R=e.r*.95+.4;if(d<R&&d>.05){tx+=x/d*(R-d);tz+=z/d*(R-d);}}if(d<n&&!e.dead){n=d;bx=-x;bz=-z;}}
  const near=(x,z,R)=>{const a=X-x,b=Z-z,d=Math.hypot(a,b);if(d<R&&d>.02){tx+=a/d*(R-d);tz+=b/d*(R-d);}};for(const t of M26.men){if(t===P&&VEH.cur||t.pos.y>4)continue;near(t.pos.x,t.pos.z,1.05);}
  for(const V of VEH.list){if(V.dead)continue;const a=X-V.pos.x,b=Z-V.pos.z;if(a*a+b*b>70)continue;const D=vkD(V),s=Math.sin(V.yaw),c=Math.cos(V.yaw),u=a*c-b*s,w=a*s+b*c,M=Math.abs(V.spd)>2?1.7:.75,U=D.hw+M-Math.abs(u),W=D.hl+M+Math.max(0,V.spd*Math.sign(w))*.35-Math.abs(w);if(U>0&&W>0){const g=u<0?-1:1;tx+=c*g*U;tz-=s*g*U;f=8;}}
  const l=Math.hypot(tx,tz);if(l>4.5){tx*=4.5/l;tz*=4.5/l;}if(Math.abs(p.s-M40C.SH)<9)tx=clamp(X+tx,B.X-SK.v.l+.5,B.X+SK.v.r-.5)-X;p.tx=tx;p.tz=tz;p.qk=f;
  let g=0;if(n<30&&!p.dk)g=Math.atan2(bx,bz)-p.yaw;else if((p.lkN-=dt)<0){p.lkN=1.4+p.dl*3+Math.random()*3;p.lw=Math.random()<.5?0:(Math.random()-.5)*1.5;}if(g){g=Math.atan2(Math.sin(g),Math.cos(g));p.lt=Math.abs(g)<2.2?g:0;}else p.lt=p.lw;}
// 遠い段の人影の板（絵は part_m37.js の m37MureMk と同じ物）
function m40Mure(){const B=M40B,C=M40C,K=B.C,c=camera.position;if(!B.mu){const q=M37B.mu;M37B.mu=null;m37MureMk();B.mu=M37B.mu;M37B.mu=q;}const M=B.mu.instanceMatrix.array;let n=0;for(let k=0;k<Math.min(C.R,M37C.R);k++){const q=K.H+k,i=q%C.R;if(q>=C.Q)break;const s=K.s[i];if(K.on[i]||s<0||s>C.SE)continue;const x=K.x[i]-c.x,z=K.z[i]-c.z,d=Math.hypot(x,z);if(d<B.Rv*.9||x*_m40d.x+z*_m40d.z<-8)continue;const a=-x/d,b=-z/d,u=q&1?1:-1,w=u*(.94+(q*7%5)*.03),h=(1-.40*clamp(K.b[i]*3,0,1))*(.97+(q*3%4)*.02),o=n++*16;M[o]=b*w;M[o+1]=0;M[o+2]=-a*w;M[o+3]=0;M[o+4]=0;M[o+5]=h;M[o+6]=0;M[o+7]=0;M[o+8]=a;M[o+9]=0;M[o+10]=b;M[o+11]=0;M[o+12]=K.x[i];M[o+13]=0;M[o+14]=K.z[i];M[o+15]=1;}
  if(!n&&VR.warm>0){M.fill(0,0,16);M[0]=M[5]=M[10]=.001;M[12]=c.x;M[13]=-40;M[14]=c.z;M[15]=1;n=1;}B.mu.count=n;B.mu.visible=n>0;if(n)B.mu.instanceMatrix.needsUpdate=true;}
// ---- 虫。e.m40：0 列の横へ走る、1 列のそばに立つ（人はしゃがんで止まる）、3 樹脂を運ぶ、4 穴のふちに塗る、5 次の樹脂を取りに行く、6 カブトムシ：列の中へ突っこむ、7 蜂：列の上に止まる、8 正午に引く、9 歩行兵器：外から穴へ歩いてくる。撃たれるか、人が近づくと、向かって来る（run が null）
// 道の番号 o40：0 壁の内がわの道、1 大通りと交わる道、2 壁の外がわの道
const m40Yoko=w=>{const X=M40B.X+w*56;return clamp(X,-262,290);};
function m40Door(w,o){const x=m40Yoko(w);return o===2?[x,-200]:o===1?[x,-66]:[x,-116];}
function m40Set(e,st,w,o){const C=M40C,B=M40B,X=B.X,v=SK.v,L=e.p40=[],x=e.pos.x,z=e.pos.z;e.aggro=true;e.alertT=0;e.run=m40Run;e.nc=1;e.nr=.5;e.m40=st;if(w!=null)e.w40=w;if(o!=null)e.o40=o;w=e.w40||1;o=e.o40|0;e.i40=0;e.t40=rand(9,15);e.u40=0;e.x40=x;e.z40=z;e.n40=0;e.h40=0;e.bt=rand(1,4);e.bwind=0;if(!e.rs)e.rs=rand(1.05,1.28);
  const far=Math.abs(x-X)>24,Y=m40Yoko(w);
  if(st===0){if(o===1){if(far)L.push([Y,C.ZI+rand(-3,3)]);const a=rand(12,62);L.push([X+w*a,C.ZI+(Math.random()<.5?4.6:-4.6)]);}
    else{const q=o===2?-166:-151.5;if(far)L.push([Y,q+rand(-2,2)],[X+w*17,q+rand(-2,1.5)]);L.push([X+w*rand(5.2,6.2),o===2?rand(-200,-170):rand(-149,-112)]);}}
  else if(st===3){const q=o===2?-165.5:-150.6;if(far)L.push([Y,q+rand(-1.5,2)],[X+w*rand(19,23),q+rand(-1,1)]);L.push(null);e.c40=1;}
  else if(st===5){L.push([X+w*rand(20,26),o===2?-168:-148.5],[Y,o===2?-168:-149],m40Door(w,o));e.c40=0;}
  else if(st===6){L.push([X+rand(-1,1),-99],[X,-147]);}
  else if(st===7){e.a40=e.a40||e.alt;e.t40=rand(13,19);L.push([X+rand(-1.5,1.5),Math.random()<.7?rand(-150,-108):rand(-204,-168)]);}
  else if(st===8){const s=x<X?-1:1,Q=clamp(X+s*56,-262,290);if(e.def.fly){e.a40=e.a40||e.alt;L.push([x+s*60,z>KB.z?120:-262]);}else if(z>KB.z)L.push([clamp(X+s*18,-262,290),clamp(z,-151,-112)],[Q,z<-130?-150:-100],[Q,-40]);else L.push([Q,-166],[Q,-262]);e.c40=0;}
  else if(st===9)L.push([X+rand(-2,2),-186]);return e;}
function m40Off(e){if(e.a40){e.alt=e.a40;e.a40=0;}e.run=null;e.nc=0;e.nr=0;e.bwind=0;e.aggro=true;e.alertT=0;e.retgt=0;e.h40=0;e.c40=0;}
function m40Run(e,dt){const C=M40C,B=M40B,v=SK.v,o=_m40;o[0]=0;o[1]=null;o[2]=o[3]=0;const x=e.pos.x,z=e.pos.z,st=e.m40,w=e.w40,stop=()=>{const q=Math.max(0,1-dt*8);e.vel.x*=q;e.vel.z*=q;},go=(X,Z,V,r)=>{const a=X-x,b=Z-z,d=Math.hypot(a,b)||1;if(d<r)return true;o[0]=Math.min(V,1.5+d*2.2);o[2]=a/d;o[3]=b/d;return false;};
  if(st===1){stop();const k=Math.abs(z-C.ZI)<9&&Math.abs(x-B.X)>9;o[1]=(k?(z<C.ZI?0:Math.PI):x<B.X?Math.PI/2:-Math.PI/2)+Math.sin(G.time*.6+e.rs*40)*.25;if(e.bwind>0){if((e.bwind-=dt)<=0)e.lunge=.55;}else if((e.bt-=dt)<=0){e.bt=rand(2.4,6);e.bwind=BITE_WIND;}if((e.t40-=dt)<0&&!NET.guest)m40Set(e,0,null,e.o40===2?2:Math.random()<.6?0:1);return o;}
  // 塗る：ふちの前で、首をふりながら 2.4 秒。終わると、その側がせまくなる
  if(st===4){stop();const ex=B.X+w*(w<0?v.l:v.r),ez=KB.z+(e.o40===2?-1.6:1.6);o[1]=Math.atan2(ex-x,ez-z)+Math.sin(G.time*5.2+e.rs*30)*.16;e.lunge=Math.max(e.lunge||0,.10+.10*Math.sin(G.time*6.3+e.rs*9));if((e.t40-=dt)<=0){if(!NET.guest)m40Nuru(w,e.o40===2);m40Set(e,5);}return o;}
  if(st===9){if(z>-190||e.hp<e.maxhp*.6){if(!NET.guest)m40Off(e);return o;}go(e.p40[0][0],e.p40[0][1],e.spd*1.1,2);return o;}
  const end=e.i40>=e.p40.length-1,V=e.spd*e.rs*(st===8?1.3:st===6?1.5:st===3?.92:1);let T=e.p40[Math.min(e.i40,e.p40.length-1)];if(!T){const hw=w<0?v.l:v.r,q=(e.nid||e.s40||0)%3;T=_m40t;T[0]=B.X+w*(hw+2.5+q*1.5);T[1]=e.o40===2?-163.0-q*1.1:-153.0+q*1.1;}
  if(st===7||st===8&&e.def.fly){const d=Math.hypot(T[0]-x,T[1]-z),Y=st===8?46:d>40?17:5.2+(e.rs-1)*4;e.alt+=clamp(Y-e.floor-e.alt,-24*dt,24*dt);if(go(T[0],T[1],V*1.15,2.4)){if(st===8){e.gone26=1;return o;}stop();e.h40=1;o[1]=Math.sin(G.time*.35+e.rs*30)*3.1;if((e.t40-=dt)<0&&!NET.guest){if(Math.random()<.5)m40Off(e);else m40Set(e,7);}}else e.h40=0;return o;}
  if(go(T[0],T[1],V,end?st===3?1.1:1.6:4)){if(!end)e.i40++;else if(st===0){e.m40=1;e.t40=rand(9,15);}else if(st===3){e.m40=4;e.t40=2.4;}else if(st===5){if(!NET.guest)m40Set(e,3);else e.gone=0;}else if(st===6){e.m40=1;e.t40=rand(20,30);}else if(st===8)e.gone26=1;}
  if((e.u40+=dt)>2.4){if(Math.hypot(x-e.x40,z-e.z40)<2){if(++e.n40>1){e.n40=0;if(!end)e.i40++;else if(st===0||st===6)e.m40=1;else if(st===3){e.m40=4;e.t40=2.4;}else if(st===5){if(!NET.guest)m40Set(e,3);}else if(st===8)e.gone26=1;}}else e.n40=0;e.u40=0;e.x40=x;e.z40=z;}
  return o;}
const _m40t=[0,0];
// 虫を出す。w：西 -1、東 1。o：道。st：始めの動き（-1 は、すぐ人へ向かう）
function m40Foe(list,w,o,st){let al=0,k=0;const L=MOB?52:72,D=m40Door(w,o);for(const e of enemies)if(!e.dead)al++;for(const [t,n] of list)for(let i=0;i<n&&al<Math.min(ALIVE_CAP,L);i++,al++,k++){const fl=TYPES[t].fly,q=st===9?[M40B.X+(i&1?1:-1)*9,-266-(i>>1)*12]:st===6?[M40B.X+(i-(n-1)/2)*7,-14+i*5]:fl?[M40B.X+rand(-30,30),rand(-20,10)]:[D[0]+(k%3-1)*3.4+rand(-.8,.8),D[1]+(o===2?-1:1)*((k/3|0)*5+rand(-1,1))],p=clampB(new V3(q[0],0,q[1]),5),e=spawnEnemy(t,p.x,p.z);e.s40=k;
    if(st===9){m40Set(e,9,w,2);e.yaw=0;}else if(fl){if(st<0)e.aggro=true;else m40Set(e,7,w,o);}else if(st<0)e.aggro=true;else m40Set(e,st,w,o);if(!fl&&st!==9)e.yaw=o===2?0:Math.PI;}return k;}
// 屋上からクモ：穴の近くの、低めのビルの屋根
function m40Yane(n){const X=M40B.X,L=buildings.filter(b=>b.state===0&&b.hp!==Infinity&&b.top>6&&b.top<40&&b.maxZ<-96&&b.minZ>-152&&Math.abs((b.minX+b.maxX)/2-X)<46&&b.maxX-b.minX>5).sort((a,b)=>Math.abs((a.minX+a.maxX)/2-X)-Math.abs((b.minX+b.maxX)/2-X)).slice(0,5);if(!L.length){m40Foe([['spider',n]],1,0,-1);return;}let al=0;for(const e of enemies)if(!e.dead)al++;for(let i=0;i<n&&al<ALIVE_CAP;i++,al++){const b=L[i%L.length],s=(b.minX+b.maxX)/2<X?1:-1,e=spawnEnemy('spider',s>0?b.maxX-1.5-(i/L.length|0)*2:b.minX+1.5+(i/L.length|0)*2,clamp(KB.z+18+i*3%22,b.minZ+1.5,b.maxZ-1.5));e.pos.y=e.floor=b.top+.05;e.aggro=true;e.yaw=s*Math.PI/2;}}
// 塗り終えた：その側が NR（m）せまくなる（部屋を作った側が決める）
function m40Nuru(w,out){const v=SK.v;if(!v.op||SK.ph!==1)return;if(w<0)v.l=Math.max(.3,v.l-M40C.NR);else v.r=Math.max(.3,v.r-M40C.NR);const x=M40B.X+w*(w<0?v.l:v.r);m40NuruFx(x,out);hostEv('sk','n',Math.round(x*10),out?1:0);}
function m40NuruFx(x,out){const z=KB.z+(out?-2:2);if(SFX.buf.a_nu_nuru)playAt('a_nu_nuru',new V3(x,2,z),{gain:.9,ref:16,rate:rand(.92,1.1)});for(let i=0;i<9;i++)smoke.emit(x+rand(-.6,.6),rand(.4,3),z+rand(-.6,.6),rand(-.9,.9),rand(-.4,.7),rand(-.9,.9),rand(.5,1),.62,.66,.67,.5);}
// ---- 樹脂の塊：運ぶアリのあごの前に付く。塗っている間に小さくなる
function m40Nimotu(){const B=M40B;if(!B.nm){const m=B.nm=new THREE.InstancedMesh(kbKtGeo(.72,2,5,0),kbKtMat(1),24);m.frustumCulled=false;m.castShadow=!VR.on;m.receiveShadow=true;m.name='nimotu40';m.userData.ko=m.userData.cw=1;m.raycast=()=>{};scene.add(m);}
  let n=0;for(const e of enemies){if(n>=24||e.dead||!e.c40||e.run!==m40Run||e.m40!==3&&e.m40!==4)continue;const k=e.m40===4?clamp(e.t40/2.4,.05,1):1,a=(e.s||1.65)/1.65,f=4.35*a+(e.lunge||0)*.5,y=e.pos.y+2.28*a+.09*Math.sin(G.time*7+e.rs*20);_m.makeRotationY(e.yaw+e.rs*9);_m.scale(_m40p.set(k*a,k*a*.86,k*a*1.1));_m.setPosition(e.pos.x+Math.sin(e.yaw)*f,y,e.pos.z+Math.cos(e.yaw)*f);B.nm.setMatrixAt(n++,_m);}
  if(!n&&VR.warm>0){_m.makeTranslation(camera.position.x,-40,camera.position.z);B.nm.setMatrixAt(0,_m);n=1;}B.nm.count=n;B.nm.visible=n>0;if(n)B.nm.instanceMatrix.needsUpdate=true;}
// ---- 爆発で、穴のふちがくずれて広がる（隊員のロケット弾では、ほとんど広がらない）。p 爆発の場所、R 半径。数字を変えるのは、部屋を作った側だけ
function m40Boom(p,R,src){const B=M40B,v=SK.v,X=B.X;if(!B.up)return;for(const q of B.V)if(!q.hide&&q.bt!==undefined&&Math.hypot(q.x-p.x,q.z-p.z)<R+5)q.bt=rand(1,2);if(!v.op||SK.ph!==1||p.y>13||Math.abs(p.z-KB.z)>R+3)return;const dz=Math.max(0,Math.abs(p.z-KB.z)-2.6);let hit=0;
  for(const s of [-1,1]){const w=s<0?v.l:v.r,dx=(p.x-X)*s-w,d=Math.hypot(Math.max(0,dx>0?dx-1.2:-dx),dz,Math.max(0,p.y-7));if(d>R*.95)continue;hit=s;const k=1-nuS(R*.3,R*.95,d),a=clamp(R*.115,.25,2.4)*k*(src==='ally'?.15:1);if(!NET.guest){if(s<0)v.l=Math.min(M40C.WM,w+a);else v.r=Math.min(M40C.WM,w+a);}kbTobu(X+s*(w+.4),3,Math.round(clamp(R*.9,2,8)*k+1),rand(7,10),.9+.05*R,.8);}
  if(hit&&SFX.buf.a_nu_kuzu)playAt('a_nu_kuzu',new V3(p.x,3,KB.z),{gain:.9,ref:24});}
// 弾でも、ふちは少しずつけずれる（自分の撃った弾だけ：弾の線が、自分のすぐそばを通っているかで見分ける。相方の分は、相方の端末が数えて合図 k で送る）
{const w=duHit;duHit=function(h,p,d,S){if(M40B.up&&h.obj&&h.obj.kb&&SK.v.op&&SK.ph===1)m40Kezu(p,d,S||1);return w(h,p,d,S);};}
function m40Kezu(p,d,S){const B=M40B,v=SK.v,s=p.x<B.X?-1:1,w=s<0?v.l:v.r,o=VEH.cur?4:1.7;if(Math.abs((p.x-B.X)*s-w)>1.9)return;const x=p.x-P.pos.x,y=p.y-P.pos.y-1.5,z=p.z-P.pos.z,t=x*d.x+y*d.y+z*d.z;if((x-d.x*t)**2+(y-d.y*t)**2+(z-d.z*t)**2>o*o)return;const a=.012*clamp(S,.4,2);if(NET.guest){if(s<0)B.kz+=a;else B.ky+=a;}else if(s<0)v.l=Math.min(M40C.WM,v.l+a);else v.r=Math.min(M40C.WM,v.r+a);}
// ---- 前の晩に置いた物（形は part_m39.js の m39Geo）：地雷の束、自動の銃、砲の目標、弾と救急の箱、旗。fl・pl のとおりに、はじめから並べ直す（何回でも同じ答え）。q：残っている地雷の番号の一覧（無ければ全部）
const m40Kui=i=>{const q=M39C.S[i];return [M40B.X+q[0],q[1]];};
function m40Oki(q,am){const B=M40B,v=SK.v,G=m39Geo(),mt=m39Mat();m40OkiOff();B.X=M39C.Q[v.fl][0];B.ox=M40C.OX[v.fl];B.q=KB.q[v.fl];const add=m=>{m.userData.ko=m.userData.cw=1;scene.add(m);B.M.push(m);return m;},n=[0,0,0,0,0];
  B.im=G.k.map((g,i)=>{const m=add(new THREE.InstancedMesh(g,mt,10));m.count=0;m.castShadow=!!i;m.receiveShadow=true;m.frustumCulled=false;m.name='oki40';return m;});B.lk=[];
  for(let i=0;i<10;i++){const k=v.pl[i]|0,w=m40Kui(i),y=groundY(w[0],w[1]),s=M39C.S[i][0]<0?1:-1,a=k===1?i*1.7:k===4?s*1.2:Math.PI;B.lk.push(null);if(!k)continue;_m.makeRotationY(a);_m.setPosition(w[0],y,w[1]);B.im[k].setMatrixAt(n[k]++,_m);
    if(k===1){[[0,0],[1.7,.9],[-1.5,1.3],[1.3,-1.5],[-1.6,-1.2]].forEach(([dx,dz],j)=>{const id=i*5+j;if(q&&!q.includes(id))return;const c=Math.cos(a),t=Math.sin(a),x=w[0]+dx*c*1.9+dz*t*1.9,z=w[1]-dx*t*1.9+dz*c*1.9,g=armItem('MN',3.4);g.position.set(x,y+.05,z);g.rotation.y=j;scene.add(g);B.mn.push({id:0,q:id,x,y,z,n:new V3(0,1,0),g,w:wstat('MN2'),own:!NET.guest,sr:'ally',t:0,c:0});});}
    if(k===2){const g=wstat('TG2');g.life=1e6;g.mag=99;g.dmg*=M40C.TD;turAdd(w[0],y,w[1],Math.PI,g,!NET.guest);const T=ARM.turs.pop();T.q=i;T.am=am&&am[i]!=null?am[i]:M40C.JU;T.off=T.am<=0;B.tu.push(T);}
    if(k===3)B.lk[i]={x:w[0],y:y+1.36,z:w[1],s:.75,c:[1,.16,.06],a:1.5,on:1,k:1};}
  B.im.forEach((m,k)=>{m.count=n[k];m.visible=n[k]>0||VR.warm>0;m.instanceMatrix.needsUpdate=true;});
  const fb=add(shade(new THREE.Mesh(G.fb,mt),true,true)),f=add(new THREE.Group());fb.position.set(B.X-9.5,0,M39C.FZ+2);f.add(shade(new THREE.Mesh(G.fp,mt),true,false),m39Nuno());f.position.set(B.X-9.5,0,M39C.FZ+2);B.fu=M39B.fu;
  B.hi=SK.ph?[]:[0,1,2].map(()=>({x:0,y:-60,z:0,s:30,c:[1,.62,.26],a:0,on:0,k:0,t:0}));SKG.L=[...B.lk.filter(l=>l),...B.hi];SKG.d=1;}
function m40OkiOff(){const B=M40B;for(const m of B.M||[]){scene.remove(m);if(m.isInstancedMesh)m.dispose();}for(const T of B.tu||[])scene.remove(T.g);for(const m of B.mn||[])scene.remove(m.g);B.M=[];B.tu=[];B.mn=[];B.im=null;SKG.L=[];SKG.d=1;}
function m40Arm(dt){const B=M40B;for(let i=B.mn.length-1;i>=0;i--){const m=B.mn[i];if(m.t>40)m.t=1;B.mb=1;mineStep(m,dt);B.mb=0;if(!m.g.parent){B.mn.splice(i,1);if(NET.host)hostEv('sk','x',m.q);if(!NET.guest)SK.v.mi=1;}}
  for(const T of B.tu){if(T.off)continue;turStep(T,dt);if(T.tgt&&T.k>=1&&SK.ph<2&&(T.am-=dt)<=0&&!NET.guest){hostEv('sk','e',T.q);m40Tama(T);SK.v.ju=1;}}}
function m40Tama(T){T.off=true;T.am=0;T.tgt=null;if(T.h)T.h.rotation.x=.42;aPlayAt('tdep',{x:T.x,y:T.y,z:T.z},{gain:.5,ref:18,rate:.8});for(let k=0;k<6;k++)smoke.emit(T.x,T.y+1,T.z,rand(-.4,.4),rand(.5,1.6),rand(-.4,.4),rand(.8,1.5),.45,.45,.45);}
// ---- 「砲撃」：置いた目標のうち、向いている方のいちばん近い物。1 つに 3 回まで、間は 25 秒
function m40Nerau(p,yaw){const v=SK.v;let b=1e9,r=-1;for(let i=0;i<10;i++){if(v.pl[i]!==3||!(v.us[i]>0))continue;const q=m40Kui(i),d=Math.hypot(q[0]-p.x,q[1]-p.z),a=Math.abs(wrapPi(Math.atan2(q[0]-p.x,q[1]-p.z)-yaw))+d*.004;if(a<b){b=a;r=i;}}return r;}
const m40Me=()=>m40Nerau(P.pos,VR.on?Math.atan2(-camera.matrixWorld.elements[8],-camera.matrixWorld.elements[10]):P.yaw);
function m40Can(){const v=SK.v;if(!M40B.up||SK.ph!==1||SK.end||P.downed)return -1;return v.cd>0?-1:m40Me();}
function m40Btn(){const b=$('bSing'),B=M40B;if(!b)return;const on=B.up&&SK.D===SKD[40];if(!on){if(B.bt){B.bt=0;b.textContent='歌';b.setAttribute('aria-label','歌う');b.style.cssText='';}return;}const k=m40Can()>=0,q='砲撃'+(k?1:0);if(B.bt===q)return;B.bt=q;b.textContent='砲撃';b.setAttribute('aria-label','砲撃');b.style.fontSize='15px';b.style.opacity=k?'':'.38';b.style.background=k?'rgba(255,120,40,.88)':'';b.style.color=k?'#fff':'';}
function m40Press(i){const v=SK.v;i|=0;if(NET.guest||SK.ph!==1||SK.end||v.cd>0||v.pl[i]!==3||!(v.us[i]>0))return;v.us[i]--;v.cd=M40C.CD;const q=m40Kui(i),w=m40Ho();airCall(w,q[0],groundY(q[0],q[1]),q[1],rand(0,6.28),true);if(!(v.f&1024)||skQuiet()){v.f|=1024;skSay(19,{top:1});}m40Send();}
function m40Ho(){const w=wstat('KB3');w.n=11;w.ar=10.5;w.dl=2.6;return w;}
// ---- 準備砲撃（六時の 33 秒）：南の砲から、頭の上をこえて、壁の外へ落ちる。最後の一斉射で、旗の所の壁が割れる。時刻と場所は種で決まるので、両方の画面で同じ
function m40Taru(){const R=mulberry32(4001),L=[],X=M40B.X;let t=3.4;for(let i=0;i<34&&t<29.5;i++){L.push([t,X+(R()-.5)*150,-166-R()*R()*72,7+R()*4,R()]);t+=R()<.3?.16:.55+R()*1.1;}for(const [d,x,z] of [[31.3,-16,-170],[31.7,14,-172],[32.15,-7,-163],[32.45,8,-162],[32.9,0,-158]])L.push([d,X+x,z,d>32.8?12:9.5,R()]);return L.map(q=>({t:q[0],x:clamp(q[1],-262,290),z:q[2],r:q[3],j:q[4],q:0}));}
function m40Uchi(dt){const B=M40B,T=SK.T;if(!B.sh)return;let on=0;for(const s of B.sh){if(s.q>2)continue;const u=T-s.t;on=1;if(s.q===0&&u>-3.1){s.q=1;if(s.j<.75)m26Snd('hou',s.x*.3,20,260,.55+.3*s.j,120,.86+.3*s.j);}
    if(s.q===1&&u>-1.25){s.q=2;if(s.j>.35)aPlayAt('wis',{x:s.x,y:30,z:s.z+40},{gain:.62,ref:46,rate:.8+s.j*.45});}
    if(s.q<2&&u<=-1.7)continue;if(u<0){const k=-u,f=d=>{const a=Math.max(0,d);return _v1.set(s.x-a*14*(s.j-.5),(Math.abs(s.z+158)<2?6:.3)+a*62+a*a*7,s.z+a*128);};f(k);_am3.copy(_v1);f(k+.16);_am4.copy(_v1);adLine(_am4,_am3,.16,1.15,1.6,.62,.16,0,1.5,.95);adLine(_am4,_am3,.06,.40,1,.88,.6,0,4,1);}
    else{s.q=3;if(u<1.2){const y=Math.abs(s.z+158)<2?5:.3;explode(new V3(s.x,y,s.z),s.r,0,NET.guest?'host':'guest');const u0=Math.abs(s.z+158)<2?.4:1;for(let i=0;i<(MOB||VR.on?6:8);i++)xfAdd({k:1,f0:.03,x:s.x+rand(-3,3),y:rand(1,6),z:s.z+rand(-3,3),vx:rand(-1.5,2.5),vy:rand(8,25)*u0,vz:rand(-3,1),drag:.85,rise:.5,s0:3.5,s1:rand(10,17),life:rand(5,9),al:.62,roll:rand(-3,3),spin:rand(-.08,.08),r:.19,g:.18,b:.165,gy:-1e4});m40Hira(s);}}}
  if(!on)B.sh=null;}
// 落ちた瞬間の光（3 つを使い回す）。壁の向こうの低い所は見えないので、少し高い所に置く
function m40Hira(s){const B=M40B,L=B.hi||[],o=L[(B.hj=(B.hj|0)+1)%3];if(!o)return;o.x=s.x;o.y=15;o.z=s.z;o.t=.001;}
function m40HiraT(dt){const L=M40B.hi||[];for(const o of L){if(!(o.t>0))continue;o.t+=dt;const k=o.t<.04?1:Math.max(0,1-(o.t-.04)/.3);o.a=1.15*k*k;o.on=o.k=k>0?1:0;if(k<=0)o.t=0;SKG.d=1;}}
// 壁が割れる：白い光、塊、粉じん。広さは .5 秒で開く
function m40Ware(){const B=M40B,X=B.X;B.wr=.001;for(let i=0;i<3;i++)explode(new V3(X+(i-1)*5,3+i%2*5,KB.z+(i-1)*1.5),11,0,NET.guest?'host':'guest');for(let i=0;i<4;i++)kbTobu(X+(i-1.5)*3.6,5,MOB||VR.on?6:10,rand(11,17),1.7,2.4);m26Snd('wareru',X,6,KB.z,1.3,60);G.shake=Math.max(G.shake,.9);kbHikari(1,1.6,X);kbHikari(-1,1.6,X);
  for(let i=0;i<16;i++){const a=i/16*6.283,v=rand(7,15);xfAdd({k:1,f0:.02,x:X+Math.cos(a)*5,y:rand(.5,6),z:KB.z+Math.sin(a)*3,vx:Math.cos(a)*v,vy:rand(.4,3),vz:Math.sin(a)*v,drag:1.1,rise:.2,s0:rand(3,5),s1:rand(10,15),life:rand(3.4,6),al:.72,roll:rand(-3,3),spin:rand(-.1,.1),r:.42,g:.43,b:.43,gy:0});}}
// ---- 隊員の立つ所（破る所からの x と、z）：準備砲撃の間、道を守る間、正午のあと（外）。4 番は戸田。道を守る間の 8・9 番は、列が曲がる角に立って、横の道を見はる
const M40N=[[[-6.4,-131],[6.4,-131],[-9.6,-128.5],[9.6,-128.5],[-5.6,-124],[5.6,-124],[-12,-132],[12,-132],[-7.5,-117],[7.5,-117]],
 [[-6.2,-148.4],[6.2,-148.4],[-9.8,-146.2],[9.8,-146.2],[-5.6,-138],[5.6,-138],[-13.5,-148.2],[13.5,-148.2],[-9,-108.3],[9,-108.3]],
 [[-6,-172],[6,-174],[-6.6,-178.5],[6.6,-180],[4.6,-149],[-6.2,-185.5],[6.4,-187],[-6.6,-192.5],[6.6,-194],[-5.6,-199]]];
// 西の破る所だけは、人の道が橋脚をよけて西へ寄るので、その上に立つ人を動かす（段階ごとに、番号：場所）
const M40NW=[{},{4:[4.6,-143.5],9:[5.5,-108.3]},{2:[5.4,-168.6],5:[6.4,-183.4],7:[4.6,-190.5],9:[5.6,-198]}],m40Np=(g,i)=>M40B.ox&&M40NW[g][i]||M40N[g][i];
function m40Tai(dt,now,go){const B=M40B,v=SK.v;if((B.nn=(B.nn||0)-dt)>0&&!now&&!go)return;B.nn=.7;if(!NET.guest)NPCCMD.hold=true;const g=SK.ph===0?0:SK.ph===1?1:SK.t<9?1:2;npcs.forEach((n,i)=>{const q=m40Np(g,i);if(!q)return;if(i===4&&n.name!=='戸田')n.name='戸田';B.N.set(n,i);if(NET.guest)return;n.wait=false;let x=B.X+q[0],z=q[1];if(i===4&&SK.ph>1&&v.td){x=B.X+(v.td>2?-.7:B.ox-2.6);z=v.td>2?-151:-115;}if(!n.hold)n.hold=new V3();n.hold.set(x,0,z);
    if(i===4&&SK.ph>1&&n.alive===false)m40Okosu(n);if(now){n.pos.set(x,groundY(x,z)+.02,z);if(n.vel)n.vel.set(0,0,0);n.yaw=Math.PI;}});}
// 正午に倒れていても、戸田だけは起き上がる（このあとの話に要る）
function m40Okosu(n){n.alive=true;n.hp=n.maxhp*.5;n.downT=0;n.deadT=0;if(n.m&&n.m.visible===false)n.m.visible=true;}
{const T=SQ.tick,F=SQ.face;SQ.tick=(n,dt,lk)=>{T(n,dt,lk);if(M40B.up&&SK.ph===0&&n.onGround&&n.downT<=0&&Math.hypot(n.vel.x,n.vel.z)<.6&&M40B.N.has(n))n.kn=1;};
 SQ.face=(n,dt)=>{if(M40B.up&&M40B.N.has(n)&&!n.tgt){if(SK.ph===0)return Math.PI;if(SK.ph>1&&n.pos.z<KB.z)return M40B.cl>0?0:null;}return F(n,dt);};}
// 前の晩に止めた車両 c。動かしていない物は、破る所のそばの大通りへ。人の道の上に止めてあった物は、いちばん近い、あいた所へどける
function m40Cars(c){const B=M40B,C=M40C,L=VEH.list,d=new Map();m39Cars();for(const u of L)d.set(u.kind,[u.pos.x,u.pos.z]);if(B.X!==10)m39Cars(B.X);
  const at=(u,x,z,y)=>{u.pos.set(x,floorAt(x,z),z);u.yaw=u.turYaw=y;placeVeh(u);},ok=(u,x,z,y)=>vkFree(x,z,y,vkD(u),L.filter(w=>w!==u)),
   hit=(u,x,z,y)=>{const D=vkD(u),s=Math.abs(Math.sin(y)),k=Math.abs(Math.cos(y)),hx=2.9+s*D.hl+k*D.hw,hz=2.9+k*D.hl+s*D.hw;if(Math.abs(x-B.X)<103&&(Math.abs(z-C.ZI)<hz||Math.abs(z-C.ZO)<hz)||z<C.ZI&&z>C.ZO&&Math.abs(x-B.X-B.ox)<hx||Math.abs(z-KB.z)<8)return true;for(let g=0;g<3;g++)for(let i=0;i<10;i++){const q=m40Np(g,i);if(Math.hypot(x-B.X-q[0],z-q[1])<D.hw+1.4)return true;}return false;};
  for(const q of c||[]){const u=L.find(v=>v.kind===q[0]),e=d.get(q[0]);if(!u||Math.hypot(q[1]-e[0],q[2]-e[1])<2)continue;const x=clamp(q[1],-270,290),z=clamp(q[2],-270,290);if(Math.abs(z-KB.z)>=9&&ok(u,x,z,q[3]))at(u,x,z,q[3]);}
  for(const u of L){const x=u.pos.x,z=u.pos.z,y=u.yaw;if(!hit(u,x,z,y))continue;let f=null;for(let r=2;r<60&&!f;r+=2)for(let i=0,n=Math.ceil(r*1.6);i<n&&!f;i++){const a=i/n*6.2832,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;for(const w of [y,y+Math.PI/2])if(!f&&!hit(u,X,Z,w)&&ok(u,X,Z,w))f=[X,Z,w];}if(f)at(u,f[0],f[1],f[2]);}}
// 人の道の上の、止まった車や小物、街灯や木は、前の晩のうちに片づけてある。3 つの破る所の全部で行う（どの端末でも、同じ街になる）
function m40Michi(){const C=M40C,B=M40B,X=B.X,x=B.ox,o=[0,0,0,0],L=[];for(let f=0;f<3;f++){B.X=M39C.Q[f][0];B.ox=C.OX[f];for(const q of [0,3])for(let s=-2;s<C.SE;s+=1.5){m40At(s,0,q,o);L.push(o[0],o[2]);}}B.X=X;B.ox=x;
  for(let i=props.length-1;i>=0;i--){const p=props[i],c=propPos(p),r=(p.kind==='car'?2.5:.6)+2.9;for(let k=0;k<L.length;k+=2){const a=L[k]-c.x,b=L[k+1]-c.z;if(a*a+b*b<r*r){removeProp(i);break;}}}
  for(let k=0;k<L.length;k+=2)bkNear(L[k],L[k+1],2.9,it=>breakBk(it,null));
  // 穴のまわりの木、街灯、信号、電柱も片づけておく（爆発で倒れると、列のまん中に横たわって、人がその中を歩く）
  for(const [q] of M39C.Q)bkNear(q,-149,36,it=>{if(Math.abs(it.x-q)<14&&it.z>-179&&it.z<-113&&/gink|tree|sak|lamp|signal|pole|sign/.test(it.d.name))breakBk(it,null);});}
// ---- 最後の三人：子どもが、手をつないで、南から穴へ走る。kt 走り始めてからの秒（部屋を作った側が送る）
function m40Ko(dt){const B=M40B,v=SK.v,X=B.X;if(!(v.kt>0)){B.kd=null;return;}if(!B.kd&&SM.ok)B.kd=[0,1,2].map(i=>{const p=smNew(409911+i*7,1);Object.assign(p,{x:X+(i-1)*.95,z:-111-i*.5,y:.03,yaw:Math.PI,v:4,cr:0,hg:0,hp:0,hide:0,lk:0,bow:0,i9:i});return p;});if(!B.kd)return;if(dt>0)v.kt+=dt;
  for(const p of B.kd){const i=p.i9,z=Math.max(-111-4.2*(v.kt-i*.14),-175-i*1.1),on=z>-174.9-i*1.1;p.z=z;p.x=X+m40Ox(z-KB.z)+(i-1)*(.95*clamp((m40W()-1)/3,.5,1)+(on?0:.5));p.y+=(.03+m40Yuka(p)-p.y)*Math.min(1,dt*6);p.v+=((on?4.2:0)-p.v)*Math.min(1,dt*5);p.yaw=angLerp(p.yaw,on?Math.PI:.25*(i-1),Math.min(1,dt*3));p.cr+=((on?0:.15)-p.cr)*Math.min(1,dt*2);}}
// 穴が閉じるときに、まだ中にいる人は、佐伯が外へ引きずり出す
function m40Hiki(){const B=M40B;if(SK.ph<2||B.hk||G.state!=='playing'||P.pos.z<KB.z-3||m40W()>2.3)return;if(VEH.cur){vehToggle();return;}if(P.pos.y>3&&!P.onGround)return;B.hk=1;P.pos.set(B.X+rand(-2,2),.02,-170);P.vel.set(0,0,0);P.yaw=Math.atan2(B.X-P.pos.x,KB.z-P.pos.z);G.shake=Math.max(G.shake,.3);toastSafe('佐伯に、外へ引きずり出された');}
// ---- 目じるし、札、レーダー
function m40Goal(){const B=M40B,v=SK.v,p=P.pos;let g=null;if(SK.ph===1&&Math.hypot(p.x-B.X,p.z-KB.z)>62)g=[B.X,-146,'突破口'];else if(SK.ph===2&&!SK.end&&p.z>-163)g=[B.X,-176,'外へ出る'];if(g)skGoal(g[0],g[1],g[2],4);else skGoal(null);}
function m40Tags(){const B=M40B,v=SK.v,L=SKT.L,p=P.pos,C=M40C;let n=0;const put=(x,y,z,t,w,hot,a)=>{if(n>=8||a<.02)return;const o=L[n]||(L[n]={});n++;o.x=x;o.y=y;o.z=z;o.t=t;o.v=w;o.hot=hot;o.a=a;};
  if(v.op&&SK.ph<3&&!(B.cl>0)){const w=m40W(),d=Math.hypot(B.X-p.x,KB.z-p.z);put(B.X,8.6,KB.z,w<1.5?'道がふさがった':'道の広さ '+w.toFixed(w<10?1:0)+'m',clamp(w/15.2,0,1),w<5.2,nuS(4,8,d));}
  if(SK.ph===1&&!SK.end){const k=m40Me();for(let i=0;i<10;i++){if(v.pl[i]!==3||!(v.us[i]>0))continue;const q=m40Kui(i),d=Math.hypot(q[0]-p.x,q[1]-p.z);put(q[0],2.5,q[1],i===k?v.cd>0?'装填中 '+Math.ceil(v.cd):'砲撃 あと '+v.us[i]:'目標',null,i===k&&!(v.cd>0),i===k?1:nuS(60,40,d)*.55);}}
  L.length=Math.min(L.length,n);}
function m40Radar(c,toR,x,z,R){const B=M40B,v=SK.v,K=B.C;if(!B.up||!K)return;const W=c.canvas.width/2;c.save();c.beginPath();c.arc(W,W,W-6,0,7);c.clip();c.lineCap='butt';
  if(Math.abs(KB.z-z)<R+6){c.lineWidth=9;c.strokeStyle='rgba(150,205,235,.55)';const l=(a,b)=>{a=Math.max(a,x-R-8);b=Math.min(b,x+R+8);if(b<=a)return;const p=toR(a,KB.z),q=toR(b,KB.z);c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke();};if(v.op&&m40W()>.3){l(KB.x0,B.X-v.l);l(B.X+v.r,KB.x1);}else l(KB.x0,KB.x1);}
  // 列：進んでいる所は うすい黄、止まっている所は赤
  for(let k=0;k<M40C.R;k+=2){const q=K.H+k,i=q%M40C.R;if(q>=M40C.Q)break;if(K.s[i]<0||Math.abs(K.x[i]-x)>R||Math.abs(K.z[i]-z)>R)continue;const [a,b]=toR(K.x[i],K.z[i]);c.fillStyle=K.b[i]>0?'rgba(255,70,50,.95)':'rgba(255,224,160,.7)';c.fillRect(a-2.5,b-2.5,5,5);}
  for(let i=0;i<10;i++){if(v.pl[i]!==3||!(v.us[i]>0))continue;const q=m40Kui(i);if(Math.hypot(q[0]-x,q[1]-z)>R)continue;const [a,b]=toR(q[0],q[1]);c.strokeStyle='#ff6a30';c.lineWidth=3;c.beginPath();c.moveTo(a-6,b);c.lineTo(a+6,b);c.moveTo(a,b-6);c.lineTo(a,b+6);c.stroke();}c.beginPath();c.restore();}
// ---- 音（fp/nu/snd40.bin。作り方は asset/nushi/snd40.py）。大ぜいの足音とささやきは snd31.bin、壁のうなりは snd39.bin
async function m40SndLoad(){const B=M40B;if(B.ol||!AC)return;B.ol=1;nuSnd(()=>B.ol=0);try{const b=await fetch('fp/nu/snd40.bin').then(r=>{if(!r.ok)throw new Error('snd40');return r.arrayBuffer();});armUnpack(b,(k,q,L)=>{SFX.buf['a_'+k]=q;SFX.off['a_'+k]=0;if(L)ARM.lp[k]=L;});}catch(e){console.warn('百日目の音',e);}}
function m40Oto(){const B=M40B,C=M40C,c=VR.on?camera.position:P.pos,K=B.C,S=B.os||(B.os={w:0,v:0,c:0,r:1,x:0,z:0,m:0}),v=SK.v;
  if(B.fr%5===0){S.w=S.v=S.c=0;S.m=1e9;for(let i=0;i<C.R;i+=2){const s=K.s[i];if(s<0||s>C.SE)continue;const X=K.x[i]-c.x,Z=K.z[i]-c.z,d=X*X+Z*Z+2+c.y*c.y;if(d>7000)continue;const g=8/(1+d/42),no=K.w[i]<.1;S.w+=g*Math.min(1,K.w[i]/1.6);S.v+=g*K.w[i];if(no)S.c+=g;if(d<S.m){S.m=d;S.x=K.x[i];S.z=K.z[i];}}S.r=S.w>.01?S.v/S.w:1;}
  if(S.w>.05)aLoop('m40h','nu_hitoL',Math.min(.95,.15*Math.pow(S.w,.75)),clamp(.7+.16*S.r,.8,1.25),_m40p.set(S.x,.4,S.z),11);if(S.c>.06)aLoop('m40s','nu_sasaL',Math.min(.6,.11*Math.pow(S.c,.8)),1,_m40p.set(S.x,.9,S.z),9);
  if(Math.abs(c.z-KB.z)<75)aLoop('m40k','nu_kabeL',SK.ph>1?.95:.5,SK.ph>1?1.12:1,{x:clamp(c.x,KB.x0,KB.x1),y:4,z:KB.z+3},15);if(SK.ph===1)aLoop('m40t','nu_senL',.5,1,{x:B.X,y:20,z:-330},140);if(SK.ph>1&&!(B.cl>1))aLoop('m40f','nu_hutoL',.9,1,{x:B.X,y:4,z:KB.z},18);}
// ---- 時計と、送る物
const m40Clock=t=>{const m=6*60+Math.floor(clamp(t,0,M40C.NO+.01)/M40C.HR*60);return (m/60|0)+':'+String(m%60).padStart(2,'0');};
function m40Send(){const v=SK.v,K=M40B.C,r=x=>Math.round(x*10),h=x=>Math.round(x*100);if(NET.host)hostEv('sk','r',r(v.tl),K.H,Array.from(K.s,r),v.n,h(v.l),h(v.r),v.op?1:0,Math.round(v.cd),v.us.join(''),v.fz?1:0,v.td|0,r(v.kt||0),v.fin|0);}
// 大きな群れ：[秒, 道（0 壁の内がわ、1 大通り、2 外、3 内がわの両方）, 数]
const M40G=[[74,0,6],[98,1,7],[133,3,8],[160,2,7],[188,0,9],[216,1,9],[290,3,12],[301,2,8],[312,1,12],[324,3,13],[337,0,10]];
const M40K={bigboom:1,down:1,revive:1,hurt:1,veh:1,save:1,low:1},_m40e={pos:new V3(),s:1};
SKD[40]={L:M40L,gm:{'1_0':'go g','2_1':'pt g','5_0':'pt e','6_0':'pt e','8_0':'- g','8_1':'- P','9_0':'here P','22_0':'pt g','22_1':'stop P'},wave:[0,1,4,4],calm:false,sgBtn:1,drop:.4,dim:[.03,false],
 pre(){smLoad();},wait:()=>!!(SM.ld&&!SM.ok&&!SM.bad),
 eye(n){_m40e.pos.set(M40B.X||10,5,KB.z);return _m40e;},
 cnt(){const v=SK.v,n=v.n||0;return [m40Clock(v.tl||0)+'　外へ出た人',n.toLocaleString('en-US')+(n<M40C.NG?'/20,000':'/60,000')];},
 st:()=>({f:0,tl:0,n:0,l:0,r:0,op:0,fl:1,pl:M40P.slice(),us:M40P.map(k=>k===3?M40C.US:0),cd:0,cz:0,wn:0,gr:0,gt:0,gq:[],sg:0,sp:0,pt:0,mi:0,ju:0,td:0,kt:0,sz:0,fz:0,fin:0}),
 on(){const S=SK,B=M40B,v=S.v=this.st(),z=!NET.guest&&save.zen;Object.assign(M26,{on:true,D:this,ph:3,t:0,k:0,q:0,say:0,s0:0,ride:0,ev:[],heli:null,tr:[],je:0});Object.assign(B,{up:KB.up,fr:0,sm:0,M:[],tu:[],mn:[],sh:null,wr:0,cl:0,nn:0,tr:1,bt:0,ck:0,hk:0,kd:null,os:null,V:[],X:10,q:null,kz:0,ky:0,kt:0,zs:0,gt:0,pk:0,sk:0,l:0,r:0,lz:1,cap:SM.cap.slice()});if(!B.up)return;smLoad();armModel('SENTRY','air/');B.N.clear();
  if(z){v.fl=z.f;v.pl=z.p.slice();v.us=v.pl.map(k=>k===3?M40C.US:0);}m40Init();kbKuzu();m40Oki();m40Michi();m39Waki();m40Cars(z&&z.c);B.sh=m40Taru();denAll(0);FU.fNz.value.set(1e6,0);m40Btn();
  P.pos.set(B.X-4.6,.02,-126.5);P.vel.set(0,0,0);P.yaw=Math.PI;P.pitch=.10;m40Tai(0,1);},
 off(){m26Off();smHide();smStop();const B=M40B;if(B.cap){SM.cap=B.cap;B.cap=null;}m40OkiOff();for(const k of ['mu','nm'])if(B[k]){scene.remove(B[k]);B[k].geometry.dispose();if(B[k].material.map)B[k].material.map.dispose();B[k].material.dispose();B[k].dispose();B[k]=null;}if(B.up){denOff();FU.fNz.value.set(-1e6,0);kbOff();}B.up=0;m40Btn();B.C=null;B.V=[];B.q=null;B.kd=null;B.sh=null;B.N.clear();NPCCMD.hold=false;for(const n of npcs)n.hold=null;},
 go(ph,net){const B=M40B,v=SK.v;if(!B.up)return;if(ph===1){B.sh=null;v.op=1;v.l=v.r=M40C.W0;v.tl=Math.max(v.tl,M40C.TO);m40Ware();m40Tai(0);}if(ph===2){B.nn=0;const x=P.pos.x,z=P.pos.z;[[0,-420,1.2,1],[-360,120,.8,.89],[340,160,.8,1.07]].forEach(([a,b,g,r])=>m26Snd('naru',x+a,30,z+b,g,420,r));}},
 waves(dt){const S=SK,v=S.v,B=M40B,C=M40C,K=B.C,df=Math.min(4,diffIdx),f=(b,t,g)=>{if(!(v.f&b)&&t){v.f|=b;g();return true;}return false;};if(!B.up)return;
  if(!B.zs){B.zs=1;if(NET.host)hostEv('sk','z',v.fl,v.pl.join(''));}
  if(v.fin!==3)v.tl+=dt;const T=v.tl,q=skQuiet();if(v.cd>0)v.cd=Math.max(0,v.cd-dt);if((B.tr-=dt)<=0){B.tr=1;m40Send();}
  if(S.ph===0){if(T>=C.TO)skGo(1);return;}
  const op=S.ph===1&&!v.fin;let run=0,nuri=0,hunt=0,mukai=0;for(const e of enemies)if(!e.dead&&!e.gone26){if(e.run===m40Run){if(e.m40===3||e.m40===4||e.m40===5)nuri++;else run++;}else hunt++;}
  if(op){const w0=m40W(),k=C.KE[df]*dt;v.l=Math.max(.3,v.l-k);v.r=Math.max(.3,v.r-k);
   // 無線
   f(1,S.t>1.3,()=>skSay(0,{cut:1}));f(2,T>46&&q,()=>skSay(1));f(4,T>58&&q,()=>skSay(v.pl.includes(3)?2:3));f(64,T>206&&q,()=>skSay(9));f(128,T>243&&q,()=>skSay(7));f(256,T>287,()=>skSay(8,{top:1}));f(512,T>321&&q,()=>skSay(10));
   f(2048,v.n>=10000&&q,()=>skSay(14));f(4096,v.n>=30000&&q,()=>skSay(15));f(8192,v.n>=50000&&q,()=>skSay(16));f(16384,v.mi&&q,()=>skSay(17));f(32768,v.ju&&q,()=>skSay(18));
   if(v.wt>0)v.wt-=dt;if(v.wn<1&&w0<5.4&&!(v.wt>0)){v.wn=1;v.wt=45;skSay(11,{top:1});}if(w0<1.5){v.cz+=dt;if(v.wn<2&&v.cz>1.2){v.wn=2;skSay(12,{top:1});}}else{v.cz=Math.max(0,v.cz-dt*3);if(v.wn===2&&w0>4){v.wn=0;v.wt=30;skSay(13,{top:1});}else if(v.wn===1&&w0>8)v.wn=0;}
   // 虫
   const N=x=>Math.max(1,Math.round(skN(x)*C.NU[df])),p=clamp((T-C.TO)/300,0,1),rest=T>238&&T<286,all=T>=288&&T<C.NO-12,side=()=>Math.random()<.5?-1:1;
   if((v.pt-=dt)<=0&&T>41&&T<C.NO-9){v.pt=rest?15:rand(10.5,13.5)-(all?3:0);const mx=N(2.4+1.6*p+(all?1.5:0));if(nuri<mx){const o=Math.random()<(T>75?.38:0)?2:0;m40Foe([['ant',Math.min(mx-nuri,N(rest?.7:1.1+.5*p))]],side(),o,3);}}
   if(!rest&&(v.sp-=dt)<=0&&T>50&&T<C.NO-10){v.gr++;v.sp=rand(8.5,11);const o=Math.random()<.42?0:Math.random()<.6?1:2,n=N(1.5+1.5*p);if(run<N(6+4*p))m40Foe(v.gr%3===1?[['acid',Math.max(1,Math.round(n*.4))],['ant',n]]:[['ant',n]],side(),o,0);if(v.gr%4===3&&T>70&&hunt<N(4+3*p)){const fly=T>150&&Math.random()<.6;m40Foe([[fly?'wasp':'spider',N(1.2+1.1*p)]],side(),fly?0:1,fly&&Math.random()<.7?7:-1);}}
   {const g=M40G[v.sg];if(g&&T>g[0]){v.sg++;for(const w of g[1]>2?[-1,1]:[side()])v.gq.push([w,g[1]>2?0:g[1],g[1]>2?Math.ceil(N(g[2])/2):N(g[2])]);}}
   if(v.gq.length&&(v.gt-=dt)<=0){v.gt=.45;for(const g of v.gq){const n=Math.min(4,g[2]);g[2]-=n;const c=Math.random()<.35?1:0;m40Foe([['ant',n-c],['acid',c]],g[0],g[1],0);}v.gq=v.gq.filter(g=>g[2]>0);}
   f(8,T>61,()=>{skSay(4,{top:1});m40Yane(N(2.4));});f(16,T>119,()=>{skSay(5,{top:1});m40Foe([['beetle',df>2?3:2]],1,1,6);});f(32,T>179,()=>{skSay(6,{top:1});m40Foe([['robot',2]],1,2,9);});f(1048576,T>292,()=>{m40Yane(N(2.5));m40Foe([['wasp',N(2.6)]],1,0,-1);});f(2097152,T>306,()=>m40Foe([['robot',1],['beetle',0]],1,2,9));f(4194304,T>318,()=>m40Foe([['beetle',df>1?2:1]],1,1,6));
   // 途中の補給：置いた箱のそばに、ときどき
   if((v.bx=(v.bx||0)-dt)<=0&&T>60){v.bx=80;for(let i=0;i<10;i++)if(v.pl[i]===4){const w=m40Kui(i);dropPickup(w[0]+rand(-1,1),w[1]+1.8,'heal',true,0);dropPickup(w[0]+rand(-1,1),w[1]-1.6,'armor',false,0);}}
   if(v.cz>40||T>=C.NO&&v.n<C.NG){v.fin=3;v.fz=1;skDrop();if(T>=C.NO)skSay(20,{cut:1,b:1});skSay(26,T>=C.NO?{}:{cut:1});S.ev.push([T>=C.NO?12:6,()=>{if(SK.D===this&&G.state==='playing'&&!SK.end)endGame(false);}]);for(const e of enemies)if(!e.dead)m40Set(e,8);return;}
   if(T>=C.NO){skGo(2);skDrop();skSay(20,{cut:1});for(const e of enemies)if(!e.dead)m40Set(e,8);}
   for(const e of enemies){if(e.dead||e.gone26||e.run!==m40Run||e.m40>7)continue;for(const t of M26.men){if(t!==P&&t!==RP)continue;if(Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z)<(e.m40>2&&e.m40<6?4.6:7.5)&&Math.abs(t.pos.y-e.pos.y)<4){this.wake(e,7,.3);break;}}}}
  if(v.fin===3){const k=(T>=C.NO?1.5:.5)*dt;v.l=Math.max(0,v.l-k);v.r=Math.max(0,v.r-k);} // 間に合わなかった：穴がふさがって、終わる
  // 正午：壁が太る → 戸田が中へ走る → 三人が出る → 閉じる
  if(S.ph===2){const t=S.t,lo=v.sz?0:t<17?2.5:1.75,k=(v.sz?2.6:t>3?.36:.1)*dt;v.l=Math.max(lo,v.l-k);v.r=Math.max(lo,v.r-k);if(t>24&&!v.fz)v.fz=1;
   f(131072,t>12&&q,()=>{skSay(21,{top:1});S.ev.push([4.2,()=>{if(SK.D===this)v.td=1;}]);});if(v.td===1&&(v.tw=(v.tw||0)+dt)>5){v.td=2;v.kt=.01;m40Send();}
   if(v.td===2&&v.kt>15.6){v.td=3;m40Tai(0,0,1);m40Send();}if(v.kt>17.2)f(262144,true,()=>{skSay(22,{cut:1,b:1});S.ev.push([2.2,()=>{if(SK.D===this){v.sz=1;m40Send();}}]);});
   if(v.sz&&m40W()<=0&&!v.fin){v.fin=1;v.l=v.r=0;m40Toji();hostEv('sk','t');S.ev.push([1.6,()=>{if(SK.D!==this)return;skSay(22,{a:1});skSay(26);skSay(v.n>=55000?23:v.n>=33000?24:25);}]);S.ev.push([6,()=>{v.fin=2;}]);}
   if(v.fin===2&&q){skGo(3);skClose();}}},
 wake(e,R,k){const x=e.pos.x,z=e.pos.z;m40Off(e);for(const q of enemies)if(!q.dead&&q.run===m40Run&&q.m40<3&&Math.hypot(q.pos.x-x,q.pos.z-z)<R&&Math.random()<k)m40Off(q);},
 hit(e){if(e.run===m40Run&&e.m40!==9&&e.m40!==6&&e.m40!==8)this.wake(e,7,.25);},
 boom(p,R,s){m40Boom(p,R,M40B.mb?'':s);},
 // 人の道のそばの大きな物。西の道の真上の高架は、列がいる間は落ちない（落ちると、人が道路の下じきになる）。東の道のそばの電波塔は、列と反対の側へ倒し、前の晩に置いた地雷 1 つで倒れないように、傷は 2 割だけ数える
 par(K){return K.ty==='tower'&&SK.v&&SK.v.fl===2?[-100,0]:null;},
 ko(K,d){const f=SK.v?SK.v.fl:1;if(K.st)return false;if(f===0&&(K.ty==='hwp'||K.ty==='hws')&&K.z>-225&&K.z<-90)return true;if(f!==2||K.ty!=='tower'||K.hp<=d*.2)return false;K.hp-=d*.2;return true;},
 noRk(c){const q=c&&c.pos;if(!q)return false;const x=Math.abs(q.x-M40B.X);return x<5&&q.z<-100&&q.z>-205||x<16&&Math.abs(q.z-KB.z)<12||Math.abs(q.z-M40C.ZI)<5&&x<90;},
 sing(){if(G.state!=='playing'||!M40B.up)return;const n=performance.now();if(n-(M40B.ck||0)<350)return;M40B.ck=n;const v=SK.v;if(SK.ph!==1)return;const i=m40Can();if(i<0){toastSafe(v.cd>0?'次の砲撃まで '+Math.ceil(v.cd)+' 秒':v.pl.includes(3)?'目標は、もう撃ちつくした':'砲の目標が、置かれていない');return;}if(NET.guest)guestEv('sk','b',i);else m40Press(i);},
 bgm(){const S=SK,v=S.v;if(S.ph!==1||v.fin)return 'silence';let n=0;for(const e of enemies)if(!e.dead&&!e.gone26)n++;return v.tl>288&&n>4?'crisis':v.tl>240&&v.tl<286?'silence':n>3?'battle':'silence';},
 chat:k=>!!M40K[k],
 frame(dt){const S=SK,v=S.v,B=M40B,on=G.state==='playing'||G.state==='win';if(!B.up)return;const D=on?dt:0;m26SndLoad();m31SndLoad();m39SndLoad();m40SndLoad();if(SM.ok&&!B.sm){SM.cap=[B.cap[0],B.cap[1],VR.on?280:MOB?420:600];if(smStart())B.sm=1;}
  // 穴：見えている広さ（B.l・B.r）は、数字（v.l・v.r）へ、なめらかに近づく
  {const q=B.q;if(B.wr>0){B.wr+=D;if(B.wr>.55)B.wr=0;}const w=B.wr>0?Math.min(1,B.wr/.55):1,a=D>0?Math.min(1,D*(B.wr>0?30:7)):0;B.l=(B.l||0)+((v.op?v.l*w:0)-(B.l||0))*(B.lz?1:a);B.r=(B.r||0)+((v.op?v.r*w:0)-(B.r||0))*(B.lz?1:a);if(v.op&&v.l<=0&&B.l<.04)B.l=0;if(v.op&&v.r<=0&&B.r<.04)B.r=0;if(q)kbHole(q,B.l,B.r,B.lz);B.lz=0;}
  kbFrame(dt);denFrame(D);kbKuzuStep(D);if(SK.ph>1&&D>0&&!(B.cl>0)){if((B.pk=(B.pk||0)-dt)<0){B.pk=rand(.5,1);kbHikari(Math.random()<.5?1:-1,rand(.9,1.4),B.X+rand(-60,60));}if(v.l+v.r>.4&&(B.sk=(B.sk||0)-dt)<0){B.sk=.12;const s=Math.random()<.5?-1:1;smoke.emit(B.X+s*(s<0?v.l:v.r),rand(.5,8),KB.z+rand(-2,2),-s*rand(.2,1),rand(-.4,.4),rand(-.6,.6),rand(.6,1.2),.6,.64,.65,.45);}}
  if(D>0){m40Uchi(dt);m40HiraT(dt);if(NET.guest&&v.fin!==3)v.tl+=dt;if(NET.guest&&v.cd>0)v.cd=Math.max(0,v.cd-dt);if(B.cl>0)B.cl+=dt;if(B.fr%5===0)m40Block();m40Rows(dt);m40Ko(dt);m40People(dt);m40Arm(dt);m40Tai(dt);m40Hiki();m40Oto();
   if(B.fu)B.fu.value=G.time%1000;B.lk.forEach((l,i)=>{if(l){const o=v.us[i]>0&&SK.ph<2&&G.time*1.6%1<.45?1:0;if(l.on!==o){l.on=l.k=o;SKG.d=1;}}});if(NET.guest&&(B.kz>.03||B.ky>.03)&&(B.kt=(B.kt||0)-dt)<0){B.kt=.5;guestEv('sk','k',Math.round(B.kz*1000),Math.round(B.ky*1000));B.kz=B.ky=0;}}else B.fr++;
  if(S.ph>1)for(const n of npcs){const m=n.m;if(m&&m.hpFill)m.hpFill.visible=m.hpBg.visible=false;} // 正午のあとは、体力の線を出さない（閉じた壁ごしに、戸田の線が見えてしまう）
  m40Mure();m40Nimotu();if(B.sm)smDraw(VR.warm>0&&!B.V.length&&B.C?B.C.Q[0]:B.V,D);if(B.fr%6===0)m40Btn();if(G.state==='playing'){m40Goal();m40Tags();}else SKT.L=[];
  if(!B.gt&&S.ph===1&&S.t>8&&G.state==='playing'){B.gt=1;toastSafe('穴のふちを、爆発や弾でくずすと、道が広がる');}},
 gev(k,a){const v=SK.v;if(k==='b')m40Press(a[0]);else if(k==='k'&&SK.ph===1){v.l=Math.min(M40C.WM,v.l+clamp(+a[0]||0,0,300)/1000);v.r=Math.min(M40C.WM,v.r+clamp(+a[1]||0,0,300)/1000);}},
 ev(k,a){const B=M40B,v=SK.v;if(!B.up)return;if(k==='m')toastSafe(String(a[0]||''));else if(k==='n')m40NuruFx(a[0]/10,a[1]);else if(k==='t'){v.sz=1;v.l=v.r=0;m40Toji();}else if(k==='x'){const i=B.mn.findIndex(m=>m.q===a[0]);if(i>=0){mineOff(B.mn[i]);B.mn.splice(i,1);}}else if(k==='e'){const T=B.tu.find(T=>T.q===a[0]);if(T&&!T.off)m40Tama(T);}
  else if(k==='z'){const fl=clamp(a[0]|0,0,2),pl=Array.from(String(a[1]).padEnd(10,'0').slice(0,10),c=>clamp(+c||0,0,4)),mv=fl!==v.fl;v.fl=fl;v.pl=pl;v.us=pl.map(k=>k===3?M40C.US:0);m40Oki();B.sh=SK.ph===0?m40Taru():null;B.C.on.fill(0);if(mv&&SK.T<4){P.pos.set(B.X+4.6,.02,-126.5);P.vel.set(0,0,0);}}
  else if(k==='r'){v.tl=a[0]/10;v.n=a[3]|0;if(!(v.sz)){v.l=a[4]/100;v.r=a[5]/100;}v.op=a[6]|0;v.cd=a[7]|0;v.us=Array.from(String(a[8]).padEnd(10,'0').slice(0,10),c=>+c||0);v.fz=a[9]|0;v.td=a[10]|0;const kt=(a[11]||0)/10;if(kt>0&&Math.abs(kt-(v.kt||0))>.5)v.kt=kt;v.fin=a[12]|0;this.rows(a[1]|0,a[2]);}},
 rows(H,s){const C=M40C,K=M40B.C;if(!Array.isArray(s)||s.length!==C.R)return;if(H-K.H>8||H<K.H){K.H=H;for(let i=0;i<C.R;i++){K.s[i]=s[i]/10;K.w[i]=C.V;K.b[i]=K.c[i]=K.on[i]=0;}for(let k=0;k<C.R;k++)m40Fill(H+k);return;}while(K.H<H)m40Next();for(let i=0;i<C.R;i++){const d=s[i]/10+K.w[i]*.15-K.s[i];if(Math.abs(d)>3.4){K.s[i]=s[i]/10;K.on[i]=0;}else K.s[i]+=d*.3;}},
 save(){const B=M40B,K=B.C,r=x=>Math.round(x*10)/10;return {H:K.H,s:Array.from(K.s,r),mn:B.mn.map(m=>m.q),am:SK.v.pl.map((k,i)=>{const T=B.tu.find(T=>T.q===i);return T?r(T.am):0;}),ru:enemies.filter(e=>!e.dead).map(e=>e.run===m40Run?[e.m40,e.w40|0,e.o40|0,e.c40?1:0]:0)};},
 load(R,nt){const S=SK,B=M40B,C=M40C,v=S.v=Object.assign(this.st(),S.v&&typeof S.v==='object'?S.v:{});if(!B.up)return;if(!Array.isArray(v.pl)||v.pl.length!==10)v.pl=M40P.slice();if(!Array.isArray(v.us)||v.us.length!==10)v.us=v.pl.map(k=>k===3?C.US:0);if(!Array.isArray(v.gq))v.gq=[];v.fl=clamp(v.fl|0,0,2);m40Oki(Array.isArray(R.mn)?R.mn:null,Array.isArray(R.am)?R.am:null);const K=B.C;
  if(Array.isArray(R.s)&&R.s.length===C.R){K.H=R.H|0;for(let i=0;i<C.R;i++){K.s[i]=+R.s[i]||0;K.w[i]=S.ph?C.V:0;K.b[i]=K.c[i]=0;K.on[i]=0;}for(let k=0;k<C.R;k++)m40Fill(K.H+k);}for(let i=0;i<C.R;i++){m40At(K.s[i],0,K.H+((i-K.H)%C.R+C.R)%C.R,_m40a);K.x[i]=_m40a[0];K.z[i]=_m40a[2];}
  B.wr=0;B.lz=1;B.sh=S.ph===0?m40Taru():null;if(B.sh)for(const s of B.sh)if(s.t<S.T)s.q=3;B.kd=null;B.cl=v.fin>0&&v.fin<3?9:0;for(const q of KB.q)if(q!==B.q&&q.l+q.r>0)kbHole(q,0,0,1);m40Tai(0,1);
  if(!NET.guest&&Array.isArray(R.ru)){const E=enemies.filter(e=>!e.dead);R.ru.forEach((q,i)=>{const e=E[i];if(!e||!q)return;m40Set(e,clamp(q[0]|0,0,9),q[1]<0?-1:1,clamp(q[2]|0,0,2));if(q[3])e.c40=1;if(q[0]===1)e.t40=10;if(q[0]===4)e.t40=2.4;});}
  if(S.ph===2&&!nt){if(v.fin===1||v.fin===2){S.ev.push([1,()=>{if(SK.D===this)v.fin=2;}]);}else if(v.f&131072&&!v.td)v.td=1;else if(v.f&262144)v.sz=1;}if(v.fin===3)S.ev.push([3,()=>{if(SK.D===this&&G.state==='playing')endGame(false);}]);}};
// 閉じた：重い音、粉じん、光
function m40Toji(){const B=M40B,X=B.X;if(B.cl>0)return;B.cl=.001;m26Snd('tojiru',X,5,KB.z,1.3,70);G.shake=Math.max(G.shake,.5);kbHikari(1,1.6,X);kbHikari(-1,1.6,X);for(let i=0;i<10;i++){const s=i&1?1:-1;xfAdd({k:1,f0:.03,x:X+rand(-2,2),y:rand(.5,9),z:KB.z+s*2.4,vx:rand(-3,3),vy:rand(-.3,1),vz:s*rand(2,5),drag:1,s0:1.6,s1:rand(5,8),life:rand(2.4,4),al:.6,roll:rand(-3,3),spin:rand(-.1,.1),r:.42,g:.44,b:.44,gy:0});}}
