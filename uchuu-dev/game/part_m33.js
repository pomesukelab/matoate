// ================= 作戦 33「夜の港」 =================
// 夜のコンテナ埠頭。灯りを消した貨物船 2 隻に、夜明けまでに 8,000 人を乗せる。岸の乗り口は 2 つ（ほかの人は、海側から漁船が運んでいる。だから、岸の 1 人を 3 人と数える）
// 灯りの開閉器は、自分が持っている（スマホは「灯」のボタン、PC は G、VR は左スティックの押し込み。ほかの作戦では「歌」）。つけると、列は 4 倍の速さで進み、虫が寄って来る。虫がそばに立つと、人はしゃがんで止まる（人は傷つかない）。消すと、虫は行き先を失って、しばらくうろつき、去って行く
// 列は、4 人で 1 段。段の通し番号 q、いちばん前の段が K.H。段の場所 s（人が出て来るバスの前を 0 とした m）は両方の画面で計算し、部屋を作った側が 1 秒ごとに全部を送る（合図 r）。だれがどの段かは、通し番号だけで決まる
// 虫の e.m33：0 列へ走る、1 列のそばに立つ、2 行き先を失ってうろつく、3 帰る
const M33L=[];/*M33L*/
const M33C={N:8000,N0:1208,PER:12,OK:6000,T:500,R:61,G:1.9,VL:2.2,VD:.6,Z:[-92.5,-171],X1:213,XF:287.4,XD:302.6,SE:96.6,Y:3.33,S0:-19.5,SX:636.6,SZ:-265,RY:8.6,E:[1.05,.80, .85,.45, .85,.6, .07,.06, 1.45],HL:.8};
const M33B={up:0,C:[],P:[],G:null,S:[],L:[],fr:0,A:[],q:null};
const _m33=[0,null,0,0],_m33a=[0,0,0];
function m33Is(){const m=MISSIONS[stageIdx];return !!(m&&m.sk===33);}
// 列 c の場所。s バスの前からの m（負なら、バスの後ろから端をまわって出て来る所）、l 進む向きの右への m。o に x, y, z
function m33At(c,s,l,o){const C=M33C,z=C.Z[c];if(s>=0){const x=C.X1+s,k=nuS(C.XF-C.X1-5,C.XF-C.X1,s);o[0]=x;o[2]=z+l*(1-.1*k);o[1]=x<C.XF?.03:x<C.XD?.12+(C.Y-.12)*(x-C.XF)/(C.XD-C.XF):C.Y;return o;}
  const g=l<0?-1:1,a=Math.abs(l),d=-s;o[1]=.03;if(d<8.6){const k=d/8.6;o[0]=C.X1-6.9*k;o[2]=z+g*(a+(7.3+a*.4-a)*nuS(0,1,k));}else if(d<14.6){o[0]=C.X1-6.9-(d-8.6);o[2]=z+g*(7.3+a*.4);}else{o[0]=C.X1-12.9+a*.3;o[2]=z+g*(7.3+a*.4-(d-14.6));}return o;}
// 段 q の 4 人を作る。同じ番号なら、どの画面でも同じ人。子供は、大人のすぐ横
function m33Fill(c,q){const K=M33B.C[c],i=q%M33C.R,R=mulberry32(33001+c*70001+q*13);K.sp[i]=.95+R()*.1;let pa=null;for(let f=0;f<4;f++){const p=K.Q[i][f],kid=pa&&!pa.ch&&R()<.24?1:0,n=smNew(330000+c*40000+q*4+f,kid);Object.assign(p,n,{c,r:i,f,l0:kid?pa.l0+.5:(f-1.5)*1.04+(R()-.5)*.3,dr:kid?pa.dr+.05:(R()-.5)*.55,ta:.25+R()*.8,dl:R(),vs:0,ox:0,oz:0,tx:0,tz:0,qk:3,dk:0,bt:0,nb:99,cw:0,hk:0,ca:R()<.7?1:0,lt:0,lw:0,bc:R()*9,bo:0,s:0,hide:1,ch:null,pa:kid?pa:null});if(kid){pa.ch=p;pa.ca=0;p.ca=1;p.ta=pa.ta;}pa=kid?null:p;}}
// 人を、いまの段の場所へ並べる（始まりと、途中からの再開）
function m33Place(){const B=M33B,C=M33C,v=SK.v;B.P=[];for(let c=0;c<2;c++){const K=B.C[c];for(let k=0;k<C.R;k++){const q=K.H+k,i=q%C.R;m33Fill(c,q);for(const p of K.Q[i]){p.s=K.s[i]+p.dr;p.vs=K.w[i];p.hide=q>=v.L[c]||p.s<C.S0+.4||p.s>C.SE?1:0;m33Put(p);p.yaw=Math.PI/2;}}for(const r of K.Q)for(const p of r)B.P.push(p);}}
function m33Put(p){m33At(p.c,p.s,p.l0,_m33a);p.x=_m33a[0]+p.ox;p.z=_m33a[2]+p.oz;p.y=_m33a[1];}
// 段の進み（両方の画面）。前の段との間だけを見る。いちばん前の段が船に入ると、その段は列の後ろの、次の番号の段になる（決めるのは、部屋を作った側）
function m33Rows(dt){const B=M33B,C=M33C,v=SK.v;for(let c=0;c<2;c++){const K=B.C[c];let ps=1e9,pv=0;K.go=K.no=0;for(let k=0;k<C.R;k++){const q=K.H+k,i=q%C.R;if(q>=v.L[c])break;if(K.b[i]>0)K.b[i]-=dt;const g=ps-K.s[i]-C.G;let w=K.b[i]>0||(SK.ph>2||v.fin>1)&&K.s[i]<C.XF-C.X1-1?0:(v.on||SK.ph>2?C.VL:C.VD)*K.sp[i]*(1+clamp((g-1)*.2,0,v.on?.38:.9));if(g<2.4)w=Math.min(w,Math.max(0,pv+g*1.5));K.w[i]+=clamp(w-K.w[i],-3.2*dt,(v.on?.95:.5)*dt);if(w<=0&&K.w[i]<.01)K.w[i]=0;K.s[i]=Math.min(C.SE+.4,K.s[i]+K.w[i]*dt);ps=K.s[i];pv=K.w[i];if(K.s[i]>0){if(K.b[i]>0)K.no++;else K.go++;}}
    if(!NET.guest)for(let n=0;n<3;n++){const i=K.H%C.R;if(K.H>=v.L[c]||K.s[i]<C.SE)break;m33Next(c);}}}
function m33Next(c){const C=M33C,K=M33B.C[c],v=SK.v,i=K.H%C.R,t=(K.H+C.R-1)%C.R;K.H++;K.s[i]=Math.min(C.S0,K.s[t]-C.G);K.w[i]=0;K.b[i]=0;m33Fill(c,K.H+C.R-1);
  if(NET.guest)return;const A=M33B.C,all=(C.N-C.N0)/C.PER;if(v.L[0]>1e8&&A[0].H+A[1].H+C.R*2>=all)for(let k=0;k<2;k++)v.L[k]=A[k].H+C.R;if(SK.ph<3)v.n=Math.min(C.N,C.N0+C.PER*(A[0].H+A[1].H));}
// 虫のそばの段は止まる
function m33Block(){const B=M33B,C=M33C,o=_m33a;for(let c=0;c<2;c++){const K=B.C[c];for(const e of enemies){if(e.dead||e.gone26||e.pos.y>7||Math.abs(e.pos.z-C.Z[c])>20)continue;const r=e.run===m33Run&&e.m33>1?5.6:8.4,x=e.pos.x,z=e.pos.z;if(x<C.X1-24||x>C.XD+4)continue;for(let i=0;i<C.R;i++){const s=K.s[i];if(s<C.S0||s>C.SE-7)continue;m33At(c,s,s<0?(z<C.Z[c]?-1:1):0,o);const a=o[0]-x,b=o[2]-z;if(a*a+b*b<r*r)K.b[i]=.7;}}}}
// ---- 1 人ずつの動き（両方の画面で同じ計算）
function m33People(dt){const B=M33B,C=M33C,v=SK.v;B.fr++;for(let c=0;c<2;c++){const K=B.C[c];for(let k=0;k<C.R;k++){const q=K.H+k,i=q%C.R,gone=q>=v.L[c];for(const p of K.Q[i]){if(gone){p.hide=1;continue;}
     const S=K.s[i]+p.dr;if(p.hide){if(S<C.S0+.4||K.s[i]>C.SE)continue;p.hide=0;p.s=S;p.vs=K.w[i];p.ox=p.oz=0;m33Put(p);p.yaw=S<-14?(p.l0<0?Math.PI:0):Math.PI/2;}
     if((B.fr+p.i)%7===0)m33Mind(p,K.b[i]>0,7/60);
     const du=p.dk>0||p.bt>0;if(p.bt>0)p.bt-=dt;p.cw+=((du?1:0)-p.cw)*Math.min(1,dt*(du?5:1.7)/(.3+p.dl));p.cr=clamp(p.cw*1.25-.12,0,1);p.hk+=((du?p.ca:0)-p.hk)*Math.min(1,dt*7);p.hp=p.hk*p.cr;
     p.vs+=(K.w[i]-p.vs)*Math.min(1,dt/p.ta);const e=S-p.s;let w=p.vs+clamp(e*1.1,-.9,1.2);if(p.vs<.06&&Math.abs(e)<.3)w=0;w=Math.max(0,w)*(1-Math.min(1,p.cr*2));p.s+=w*dt;if(p.s>C.SE){p.hide=1;continue;}
     if(p.ox||p.oz||p.tx||p.tz){const a=Math.min(1,dt*p.qk);p.ox+=(p.tx-p.ox)*a;p.oz+=(p.tz-p.oz)*a;if(!p.tx&&!p.tz&&Math.abs(p.ox)+Math.abs(p.oz)<.02)p.ox=p.oz=0;}
     const x=p.x,z=p.z;m33Put(p);const vx=(p.x-x)/Math.max(dt,.001),vz=(p.z-z)/Math.max(dt,.001),sp=Math.hypot(vx,vz);p.v+=(Math.min(4,sp)-p.v)*Math.min(1,dt*7);
     const ty=sp>.3&&p.cr<.5?Math.atan2(vx,vz):p.s>0?Math.PI/2+(p.cr>.5?(p.dl-.5)*1.6:0):p.yaw;p.hg=p.ch?p.cr:0;let d=(p.ch&&p.cr>.3?Math.atan2(p.ch.x-p.x,p.ch.z-p.z):ty)-p.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));p.yaw+=clamp(d*Math.min(1,dt*5),-3.4*dt,3.4*dt);
     p.lk+=(clamp(p.lt,-1.05,1.05)-p.lk)*Math.min(1,dt*3.5);if(p.bo>0){p.bo-=dt;p.bow=Math.sin(Math.min(1,(1.15-p.bo)/1.15)*Math.PI);if(p.bo<=0)p.bow=0;}}}}}
// 考えること（7 コマに 1 回）：虫のそばでしゃがむ、人と車両と死がいをよける、そばを通る人に会釈する、気になる方を見る
function m33Mind(p,no,dt){p.dk=no&&p.s>-16?1:0;let tx=0,tz=0,f=3.2,n=99,bx=0,bz=0;const X=p.x-p.ox,Z=p.z-p.oz;for(const e of enemies){const x=X-e.pos.x,z=Z-e.pos.z;if(x>20||x<-20||z>20||z<-20||e.pos.y>5)continue;const d=Math.hypot(x,z),R=e.r*.95+.5;if(d<R&&d>.05){tx+=x/d*(R-d);tz+=z/d*(R-d);}if(d<n&&!e.dead){n=d;bx=-x;bz=-z;}}p.nb=n;
  const near=(x,z,R)=>{const a=X-x,b=Z-z,d=Math.hypot(a,b);if(d<R&&d>.02){tx+=a/d*(R-d);tz+=b/d*(R-d);}return d;};let pd=99;for(const t of M26.men){if(t===P&&VEH.cur)continue;const d=near(t.pos.x,t.pos.z,1.05);if(t===P||t===RP)pd=Math.min(pd,d);}
  for(const V of VEH.list){if(V.dead)continue;const a=X-V.pos.x,b=Z-V.pos.z;if(a*a+b*b>70)continue;const D=vkD(V),s=Math.sin(V.yaw),c=Math.cos(V.yaw),u=a*c-b*s,w=a*s+b*c,M=Math.abs(V.spd)>2?1.7:.75,U=D.hw+M-Math.abs(u),W=D.hl+M+Math.max(0,V.spd*Math.sign(w))*.35-Math.abs(w);if(U>0&&W>0){const g=u<0?-1:1;tx+=c*g*U;tz-=s*g*U;f=8;}}
  if(p.s>M33C.XF-M33C.X1-1){tx=0;tz=clamp(tz,-.5,.5);} // 鉄の板の上では、わきへ出ない
  const l=Math.hypot(tx,tz);if(l>4.5){tx*=4.5/l;tz*=4.5/l;}p.tx=tx;p.tz=tz;p.qk=f;
  let g=0;p.bc-=dt;if(n<30&&!p.dk)g=Math.atan2(bx,bz)-p.yaw;else if(pd<4.5)g=Math.atan2(P.pos.x-p.x,P.pos.z-p.z)-p.yaw;else if((p.lkN-=dt)<0){p.lkN=1.6+p.dl*4+Math.random()*3;p.lw=Math.random()<.5?0:(Math.random()-.5)*1.5;}
  if(g){g=Math.atan2(Math.sin(g),Math.cos(g));p.lt=Math.abs(g)<2.2?g:0;}else p.lt=p.lw;
  if(pd<2.8&&!p.dk&&p.cr<.1&&p.bc<0&&!(p.bo>0)){p.bc=26;if(p.dl<.6)p.bo=1.15;}}
// ---- 灯りに寄る虫。通路は、ます目に並んだコンテナの間だけなので、縦の道 3 本（街の側の道、まん中、岸壁）と横の通路をたどる
const M33X=[139,206,272];
// 列 c のそばの立つ場所 [s, l]
function m33Slot(c,w){const a=w===0?rand(8,40):w===3?rand(2,30):rand(44,71);return [a,w===0||Math.random()<.55?-rand(5.7,6.9):rand(5.2,5.9)];}
function m33Route(x,z,c,sl){const C=M33C,zc=C.Z[c],tx=C.X1+sl[0],R=[];if(x<200){if(Math.abs(x-139)>7)R.push([139+rand(-4,4),z]);if(Math.abs(z-zc+9)>5)R.push([139+rand(-3,4),zc-9]);R.push([194,zc-9]);R.push([212,zc-8.6]);}
  else if(Math.abs(z-zc)>10){let b=206,d=1e9;for(const X of [206,272]){const q=Math.abs(x-X)+Math.abs(tx-X)*.7;if(q<d){d=q;b=X;}}const o=b===272?rand(-4,18):rand(-5,5);if(Math.abs(x-b)>20||b===206&&Math.abs(x-206)>7)R.push([b+o*.5,z]);R.push([b+o,zc+(z<zc?-1:1)*(b===206?11:9.5)]);if((z<zc)!==(sl[1]<0))sl=[sl[0],-sl[1]];}
  R.push([tx,zc+sl[1]]);return R;}
function m33Set(e,c,w){e.aggro=true;e.alertT=0;e.run=m33Run;e.nc=1;e.c33=c;e.m33=0;e.p33=m33Route(e.pos.x,e.pos.z,c,m33Slot(c,w));e.i33=0;e.t33=0;e.u33=0;e.x33=e.pos.x;e.z33=e.pos.z;e.n33=0;e.bt=rand(1,5);e.bwind=0;if(!e.rs)e.rs=rand(1.15,1.35);return e;}
function m33Off(e){e.run=null;e.nc=0;e.bwind=0;e.aggro=true;e.alertT=0;e.retgt=0;}
// 入り口：0 街の側、1 北の岸壁、2 南の岸壁、3 まん中の道の北（列 1）か南（列 0）
function m33Door(c,w){const z=M33C.Z[c];return w===0?[122,z+(Math.random()<.5?-1:1)*rand(55,95)]:w===1?[272,-272]:w===2?[272,70]:c?[206,-272]:[206,70];}
function m33Foe(list){const M=m32Men(),L=[];for(let c=0;c<2;c++)for(let w=0;w<4;w++){if(w===(c?2:1))continue;const d=m33Door(c,w);let m=1e9;for(const T of M)m=Math.min(m,Math.hypot(T.pos.x-d[0],T.pos.z-d[1]));L.push([m,c,w,d]);}
  const ok=L.filter(q=>q[0]>78),q=ok.length?ok[RND$()*ok.length|0]:L.sort((a,b)=>b[0]-a[0])[0];let al=0;for(const e of enemies)if(!e.dead)al++;let k=0;for(const [t,n] of list)for(let i=0;i<n&&al<Math.min(ALIVE_CAP,MOB?56:74);i++,al++,k++){const o=(k%3-1)*4.2,b=(k/3|0)*5.5,v=q[2]===0?[q[3][0]+o,q[3][1]+(q[3][1]>M33C.Z[q[1]]?1:-1)*b]:[q[3][0]+o,q[3][1]+(q[3][1]>0?1:-1)*b*.2],p=clampB(new V3(v[0]+rand(-1,1),0,v[1]+rand(-1,1)),5),e=spawnEnemy(t,p.x,p.z);m33Set(e,q[1],q[2]);e.yaw=Math.atan2(e.p33[0][0]-p.x,e.p33[0][1]-p.z);}return k;}
// 列ではなく、こちらをねらう虫（クモ。はじめのうちはアリ）。「ふつう」では隊員がすぐ片づけてしまうので、数を足す
const m33Hk=()=>DF.cnt<.8?1.2:DF.cnt<1?1.7:1.15;
function m33Kari(p){const c=RND$()<.5?0:1,M=m32Men();let best=null,bd=-1;for(const w of [0,1,2,3]){const d=m33Door(c,w);let m=1e9;for(const T of M)m=Math.min(m,Math.hypot(T.pos.x-d[0],T.pos.z-d[1]));m*=.7+RND$()*.6;if(m>bd){bd=m;best=d;}}let al=0;for(const e of enemies)if(!e.dead)al++;const n=Math.min(skN((1.3+1.3*p)*m33Hk()),(MOB?60:78)-al),t=p<.16?'ant':p>.45&&RND$()<.34?'wasp':'spider';for(let i=0;i<n;i++){const q=clampB(new V3(best[0]+rand(-4,4),0,best[1]+rand(-5,5)),5),e=spawnEnemy(t,q.x,q.z);e.aggro=true;e.alertT=0;if(i&1^1){e.h33=1;}}}
function m33Run(e,dt){const o=_m33;o[0]=0;o[1]=null;o[2]=o[3]=0;const x=e.pos.x,z=e.pos.z,stop=()=>{const q=Math.max(0,1-dt*8);e.vel.x*=q;e.vel.z*=q;},go=(X,Z,v,r)=>{const a=X-x,b=Z-z,d=Math.hypot(a,b)||1;if(d<r)return true;o[0]=Math.min(v,1.5+d*2.2);o[2]=a/d;o[3]=b/d;return false;};
  if(e.m33===0){const T=e.p33[e.i33],end=e.i33===e.p33.length-1;if(go(T[0],T[1],e.spd*e.rs*(end?1:1),end?1.5:4)){if(end){e.m33=1;e.t33=0;}else e.i33++;}
    if((e.u33+=dt)>2.6){if(Math.hypot(x-e.x33,z-e.z33)<2.2){if(++e.n33>1){e.n33=0;if(end)e.m33=1;else e.i33++;}}else e.n33=0;e.u33=0;e.x33=x;e.z33=z;}}
  else if(e.m33===1){stop();const s=clamp(x-M33C.X1,0,80);m33At(e.c33,s,0,_m33a);o[1]=Math.atan2(_m33a[0]-x,_m33a[2]-z)+Math.sin(G.time*.6+e.rs*40)*.2;if(e.bwind>0){if((e.bwind-=dt)<=0)e.lunge=.55;}else if((e.bt-=dt)<=0){e.bt=rand(2.4,6.5);e.bwind=BITE_WIND;}}
  else{e.t33-=dt;if(e.w33>0){e.w33-=dt;stop();o[1]=e.yaw+Math.sin(G.time*1.7+e.rs*60)*1.1*dt*6;} // 立ち止まって、頭をふる
    else if(e.m33===2){const T=e.p33[e.p33.length-1];if(go(T[0],T[1],3.6,1.4)||(e.u33+=dt)>7){e.u33=0;m33Lost(e);}if(e.t33<0){e.m33=3;e.i33=0;const w=x<200?0:Math.abs(x-206)<9?3:e.c33?1:2,d=m33Door(e.c33,w);e.p33=w===0?[[139,z],[139,d[1]],[122,d[1]]]:[[w===3?206:272,z],[d[0],d[1]]];}}
    else{const T=e.p33[e.i33];if(go(T[0],T[1],e.spd*.75,4)){if(e.i33<e.p33.length-1)e.i33++;else if(!NET.guest)e.gone26=1;}if((e.u33+=dt)>24)e.gone26=1;}}
  return o;}
// 灯りが消えたとき：その場でしばらく止まり、近くの、あいている所をうろつく
function m33Lost(e){const C=M33C,x=e.pos.x,z=e.pos.z;let X=x,Z=z;const a=Math.round((z+199)/26)*26-199,inA=Math.abs(z-a)<8.5;if(inA&&x>146&&x<284){X=clamp(x+rand(-26,26),150,284);Z=a+rand(-7,5);}else{X=x+rand(-4,4);Z=clamp(z+rand(-26,26),-272,90);}e.p33=[[X,Z]];e.w33=rand(.5,2.2);}
function m33Dark(e){e.m33=2;e.t33=rand(16,30);m33Lost(e);e.w33=rand(.9,2.4);e.u33=0;e.bwind=0;}
// ---- 灯り。スマホと PC は、地面の明るさの絵（GLT）の赤、VR は奥まりの絵（VL.ao）の青に塗る。絵は 512m 四方で、ふだんは x=256 まで。この作戦の間だけ、東へ M33O m ずらして、岸壁と船まで入れる（GLQ.x と VL.ox）
// 灯り B.Q は 1 つずつ {x,z, h 高さ, R 届く m, a 広がり, k 強さ, u 付いている物（KO の物か、コンテナの山）, d 1 なら消えた}。コンテナの山（高さの地図 B.H）のうしろは、かげになる
const M33O=100,m33I=x=>clamp(Math.floor(x+256-M33O),0,511),m33J=z=>clamp(Math.floor(z+256),0,511);
function m33Grid(){const B=M33B,H=B.H=new Uint8Array(262144);B.E=new Float32Array(262144);B.Y=[];for(const b of buildings){if(b.ko||b.top<2||b.top>24||b.maxX<118||b.minX>300||b.maxX-b.minX<2||b.maxZ-b.minZ<1.5)continue;const q={b,x0:Math.round(b.minX+256-M33O),x1:Math.round(b.maxX+256-M33O),z0:Math.round(b.minZ+256),z1:Math.round(b.maxZ+256),d:b.state?1:0};B.Y.push(q);if(!q.d)m33Hi(q,b.top);}}
function m33Hi(q,h){const H=M33B.H;h=h?clamp(h*8,1,255):0;for(let j=Math.max(0,q.z0);j<Math.min(512,q.z1);j++)for(let i=Math.max(0,q.x0);i<Math.min(512,q.x1);i++)H[j*512+i]=h?Math.max(h,H[j*512+i]):0;}
// ます目の四角（x0..x1, z0..z1。0〜511）の中を、残っている灯りで計算し直す
function m33Calc(x0,x1,z0,z1){const B=M33B,H=B.H,E=B.E;x0=Math.max(0,x0);z0=Math.max(0,z0);x1=Math.min(511,x1);z1=Math.min(511,z1);for(let j=z0;j<=z1;j++)E.fill(0,j*512+x0,j*512+x1+1);
  for(const q of B.Q){if(q.d)continue;const cx=q.x+256-M33O,cz=q.z+256,a0=Math.max(x0,Math.ceil(cx-q.R)),a1=Math.min(x1,Math.floor(cx+q.R)),b0=Math.max(z0,Math.ceil(cz-q.R)),b1=Math.min(z1,Math.floor(cz+q.R)),R2=q.R*q.R;for(let j=b0;j<=b1;j++)for(let i=a0;i<=a1;i++){const dx=cx-i-.5,dz=cz-j-.5,d2=dx*dx+dz*dz;if(d2>R2)continue;const o=j*512+i,d=Math.sqrt(d2),y0=H[o]/8+.4;if(y0>q.h+1)continue;let e=q.k*Math.pow(1+d2/q.a,-1.5)*(1-nuS(.55,1,d/q.R));if(e<.004)continue;
     if(d>1.5){const ux=dx/d,uz=dz/d,uy=(q.h-y0)/d;let c=1;for(let s=1;s<d-.7;s+=1){const y=y0+uy*s;if(y>10.8)break;const t=H[(j+.5+uz*s|0)*512+(i+.5+ux*s|0)]/8;if(t>y){c=0;break;}}if(!c)continue;}E[o]+=e;}}}
// 明るさ E を、絵 D の色 ch へ写す。コンテナの山のふちのますは、すぐ外の明るさにする（壁は、その面の前の地面と同じ明るさになる。うしろの壁は暗い）
function m33Out(D,ch,x0=0,x1=511,z0=0,z1=511){const B=M33B,H=B.H,E=B.E;x0=Math.max(1,x0);z0=Math.max(1,z0);x1=Math.min(510,x1);z1=Math.min(510,z1);for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){const o=j*512+i;let e=E[o];if(H[o]){let m=-1;if(!H[o-1])m=E[o-1];if(!H[o+1]&&E[o+1]>m)m=E[o+1];if(!H[o-512]&&E[o-512]>m)m=E[o-512];if(!H[o+512]&&E[o+512]>m)m=E[o+512];if(m>=0)e=m;}D[o*4+ch]=e>1.4?255:Math.sqrt(e/1.4)*255;}}
// 灯りの一覧：照明塔、コンテナの壁の投光器、乗り口の柱、船の中からもれる光、バス、クレーン
function m33Lamps(){const B=M33B,C=M33C,Q=B.Q=[],add=(x,z,h,R,a,k,u)=>{const q={x,z,h,R,a,k,u:u||null,d:0};Q.push(q);return q;},un=(t,x,z)=>KO().L.find(K=>K.ty===t&&Math.abs(K.x-x)<16&&Math.abs(K.z-z)<4)||null;B.W=[];
  for(const [x,z] of (KO().lt&&KO().lt.L)||[])if(x>118)add(x,z,25,52,250,1.15,un('light',x,z));
  for(const z of C.Z)for(const [w,n] of [[1,5],[-1,3]])for(let i=0;i<n;i++){const x=w>0?219+i*9.6:226+i*14,t=B.Y.find(q=>!q.d&&q.b.minX<x-.6&&q.b.maxX>x+.6&&q.b.top>4.6&&(w>0?q.b.minZ>z+4&&q.b.minZ<z+9:q.b.maxZ<z-7&&q.b.maxZ>z-13));if(!t){if(w>0)B.W.push({x,y:3.55,z:z+5.95,w,st:1,q:add(x,z+5.1,3.9,19,22,.85)});continue;}const y=Math.min(t.b.top-.45,7.3),Z=w>0?t.b.minZ-.34:t.b.maxZ+.34;B.W.push({x,y,z:Z,w,q:add(x,Z-w*.9,y,24,40,1,t.b)});}
  for(const z of C.Z)B.W.push({x:208.5,y:3.55,z:z+8.6,w:1,st:1,q:add(208.5,z+7.6,3.9,21,26,.9)});
  for(const z of C.Z){for(const d of [-2.5,2.5])add(C.XF-.6,z+d,4.7,17,20,1.05);add(C.XF+10,z,6.5,24,70,.62);add(C.X1-9.9,z,3.2,15,26,.55);}
  for(const cz of [-185,-60])for(const d of [-6,6])add(278,cz+d,19,36,170,.42,un('crane',284,cz));}
function m33Paint(D,ch){const B=M33B;if(!B.E){for(let i=ch;i<D.length;i+=4)D[i]=0;return;}m33Out(D,ch);}
const m33Gone=u=>!!u&&(u.st!==undefined&&u.ty&&!u.minX?u.st>0:u.state>0);
// 壊れた照明塔やコンテナ：灯りを消し、まわりの明るさを塗り直す（1 回に 1 か所ずつ）。VR の地面は、物が壊れたときに、絵ごと塗り直される
function m33Ochi(){const B=M33B;if(!B.Q)return;const J=B.J||(B.J=[]);for(const q of B.Q)if(!q.d&&m33Gone(q.u)){q.d=1;J.push([q.x+256-M33O-q.R,q.x+256-M33O+q.R,q.z+256-q.R,q.z+256+q.R]);if(q.g){q.g.x0=1;q.g.a=0;q.g.k=0;}if(q.m!==undefined&&B.lm){B.lm.setMatrixAt(q.m,_m.makeScale(0,0,0));B.lm.instanceMatrix.needsUpdate=true;}}
  for(const q of B.Y)if(!q.d&&q.b.state){q.d=1;m33Hi(q,0);for(const o of B.Y)if(!o.d&&o.x0<q.x1&&o.x1>q.x0&&o.z0<q.z1&&o.z1>q.z0)m33Hi(o,o.b.top);J.push([q.x0-30,q.x1+30,q.z0-30,q.z1+30]);}
  if(!J.length)return;const b=J.shift().map((v,i)=>i&1?Math.ceil(v):Math.floor(v));m33Calc(b[0],b[1],b[2],b[3]);if(VR.on){if(!J.length&&VW&&!(VW.aoT>0))VW.aoT=.2;return;}const D=GLT.image&&GLT.image.data;if(D&&D.length>1e5&&GLP.w){m33Out(D,0,b[0]-1,b[1]+1,b[2]-1,b[3]+1);GLT.needsUpdate=true;}}
function m33Glow(){const B=M33B;m33Grid();m33Lamps();m33Calc(0,511,0,511);B.J=[];VL.ox=M33O;GLQ.x=.5-M33O/512;const D=GLT.image&&GLT.image.data;if(!D||D.length<1e5||!GLP.w)return;for(let i=1;i<D.length;i+=4)D[i]=0;m33Paint(D,0);GLS.P.clear();GLT.needsUpdate=true;}
// 壁の投光器の形（1 種類を並べて、1 回で描く）
function m33Lm(){const B=M33B,Bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),DK=[.10,.11,.12],g=merge([part(Bx(.62,.40,.22),[0,0,.02],null,DK,[.42,0,0]),part(Bx(.56,.33,.03),[0,-.055,.135],null,[.95,.93,.86],[.42,0,0]),part(Bx(.08,.34,.30),[-.36,.02,-.14],null,[.55,.42,.08]),part(Bx(.08,.34,.30),[.36,.02,-.14],null,[.55,.42,.08]),part(Bx(.9,.09,.12),[0,.22,-.26],null,[.55,.42,.08])]),m=B.lm=new THREE.InstancedMesh(g,B.tm,Math.max(1,B.W.length)),q=new THREE.Quaternion(),s=new V3(1,1,1);B.W.forEach((w,i)=>{w.q.m=i;m.setMatrixAt(i,_m.compose(new V3(w.x,w.y,w.z),q.setFromAxisAngle(new V3(0,1,0),w.w>0?Math.PI:0),s));});m.count=B.W.length;m.frustumCulled=false;m.matrixAutoUpdate=false;m.castShadow=false;m.receiveShadow=true;m.name='tokoki33';m.raycast=()=>{};m.userData.ko=1;scene.add(m);
  // 壁が無い所は、三脚の上に立てる
  const L=B.W.filter(w=>w.st),P_=[part(new THREE.CylinderGeometry(.035,.045,3.3,6),[0,-1.85,-.26],null,DK)];for(let i=0;i<3;i++){const a=i*2.0944+.5;P_.push(limb([0,-2.45,-.26],[Math.sin(a)*.72,-3.53,-.26+Math.cos(a)*.72],.028,DK));}P_.push(part(Bx(.5,.42,.36),[.0,-3.32,-.95],null,[.62,.47,.08]),part(Bx(.42,.10,.28),[0,-3.06,-.95],null,DK));const k=B.ls=new THREE.InstancedMesh(merge(P_),B.tm,Math.max(1,L.length));L.forEach((w,i)=>k.setMatrixAt(i,_m.compose(new V3(w.x,w.y,w.z),q.setFromAxisAngle(new V3(0,1,0),w.w>0?Math.PI:0),s)));k.count=L.length;k.frustumCulled=false;k.matrixAutoUpdate=false;k.castShadow=k.receiveShadow=true;k.name='sankyaku33';k.raycast=()=>{};k.userData.ko=1;scene.add(k);}
// にじむ光の点：照明塔、乗り口、船の窓
function m33Lights(){const B=M33B,C=M33C,L=SKG.L=[],W=[1,.80,.52],add=(x,y,z,s,a,w,c,q)=>{const g={x,y,z,s,c:c||W,a,on:0,k:0,d:w,x0:0};L.push(g);if(q)q.g=g;return g;},near=(x,z,h)=>B.Q.find(q=>!q.g&&q.h===h&&Math.hypot(q.x-x,q.z-z)<8);
  for(const q of B.Q)if(q.h===25)add(q.x,25.4,q.z,7.5,1,.1+.9*clamp((q.z+280)/560,0,1),0,q);for(const w of B.W)add(w.x,w.y-.05,w.z-w.w*.2,2.5,.85,.12+.05*Math.abs(w.x-260)/10,0,w.q);
  for(const z of C.Z){for(const d of [-2.5,2.5])add(C.XF-.6,4.6,z+d,2.6,.9,.05);add(C.XD+1,C.Y+3.4,z,3.4,.7,0);add(C.XF+6,0,z,-9,.16,.05);}
  for(const cz of [-185,-60])for(const d of [-6,6])add(280,19,cz+d,3.6,.8,.35,0,near(278,cz+d,19));
  B.N0=L.length;SKG.d=1;}
// 開ける・閉める（部屋を作った側が決めて、合図 l で相方へ）
function m33Sw(on,quiet){const S=SK,v=S.v,B=M33B;on=on?1:0;if(!!v.on===!!on)return;v.on=on;v.sw=(v.sw||0)+1;B.st=S.T;if(!NET.guest)hostEv('sk','l',on,quiet?1:0);skDark(!on);if(on)headlamp.intensity=M33C.HL;for(const q of SKG.L){q.on=on;q.w=on?(q.d||0)*1.1:Math.random()*.06;}B.kt=0;m33Btn();if(quiet)return;
  const p=P.pos;playAt_('tome',on?'a_nu_haiden1':'a_nu_haiden0',p.x+6,2,p.z,.9,26);if(!on){if(!NET.guest)for(const e of enemies)if(e.run===m33Run&&!e.dead&&e.m33<2&&!(S.ph===2&&v.tl>M33C.T-70))m33Dark(e);}else if(!NET.guest)for(const e of enemies)if(e.run===m33Run&&!e.dead&&e.m33>1){e.m33=0;e.p33=m33Route(e.pos.x,e.pos.z,e.c33,m33Slot(e.c33,e.pos.x<200?0:2));e.i33=0;e.u33=0;e.w33=0;}
  for(const q of B.P)if(!q.hide)q.bc=Math.min(q.bc,1);}
function playAt_(k,n,x,y,z,g,ref){if(SFX.buf[n])playAt(n,new V3(x,y,z),{gain:g,ref});else nz({f:k==='tome'?240:900,f2:60,vol:.35,dur:.16,att:.002});}
// 「歌」のボタンを、この作戦の間だけ「灯」にする
function m33Btn(){const b=$('bSing');if(!b)return;const on=M33B.up&&SK.D===SKD[33];if(!on){if(M33B.bt){M33B.bt=0;b.textContent='歌';b.setAttribute('aria-label','歌う');b.style.cssText='';}return;}M33B.bt=1;b.textContent='灯';b.setAttribute('aria-label','灯り');b.style.background=SK.v.on?'rgba(255,196,96,.85)':'';b.style.color=SK.v.on?'#1a1206':'';b.style.borderColor=SK.v.on?'#ffd68a':'#ffc24a';}
function m33Lamp(dt){const B=M33B,v=SK.v;B.kt=(B.kt||0)+dt;const t=B.kt,k=v.on?t<.12?0:t<.30?.28:t<.42?.14:t<.75?.5:t<1.1?.78:1:Math.max(0,1-t*7);B.k=k;const d=B.dw||0;const E=M33C.E;if(GLP.w>0){GLP.x=Math.PI*E[8]*k;GLP.y=0;GLP.w=8.6+3*k;GLP.z=nuL(E[6],E[7],k)+.22*d;}
  hemi.intensity=B.h0*(nuL(E[4],E[5],k)+1.15*d);hemi.color.copy(B.hc).lerp(_col.setRGB(.66,.62,.70),d*.8);sun.intensity=B.s0*nuL(E[2],E[3],k)*(1-.8*d);skEye((v.on?E[1]:E[0])+.12*d,dt);
  const R=B.rm;if(R){const a=.10+.9*k;R.color.setRGB(nuL(.42,1.0,k)*(.5+.5*a),nuL(.035,.9,k)*a*1.1,nuL(.02,.74,k)*a*1.1);}const M=B.G&&B.G.M;if(M){const q=k*(1-.55*d);B.wm.color.setRGB(q,q,q);for(const m of M)m.visible=q>.01||m33W();}}
// はじめの数コマ（VR は、出撃の読み込みの終わり）は、あとで出る物の計算式も作っておくため、見えない濃さで 1 回描く
const m33W=()=>VR.warm>0||M33B.fr<4;
// 夜明け：空の半球を、夜の空の上にうすく重ねる（東の海の上から白み、雲の下が赤くなる。星はだんだん消える）
function m33Sky(){const B=M33B,k=B.dw||0,w=m33W();if(!B.sky){if(k<.004&&!w)return;const g=new THREE.SphereGeometry(1250,36,14,0,Math.PI*2,0,Math.PI*.54),m=B.sky=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,fog:false,toneMapped:false,uniforms:{k:{value:0},t:{value:0}},vertexShader:'varying vec3 v;void main(){v=position/1250.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform float k,t;varying vec3 v;float h2(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x*7.3);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
 void main(){vec3 d=normalize(v);float y=max(d.y,0.),e=dot(normalize(d.xz+1e-5),vec2(1.,0.))*.5+.5,e2=e*e*e,q=k*k;
 vec3 zen=mix(vec3(.010,.018,.042),vec3(.026,.050,.115),q),hz=mix(vec3(.016,.024,.050),mix(vec3(.060,.080,.145),vec3(.20,.150,.150),e2),k),c=mix(hz,zen,1.-exp(-y*(3.6+2.*(1.-k))));
 c+=(vec3(.62,.215,.060)*exp(-y*(13.+9.*(1.-k)))+vec3(.20,.125,.085)*exp(-y*5.)*.6)*e2*k*mix(.45,1.,k);
 vec2 p=d.xz/(d.y+.16);float n=ns(p*vec2(1.1,.42)+vec2(t*.004,0.))*.6+ns(p*vec2(2.9,1.1)+7.)*.28+ns(p*vec2(7.,2.6)+19.)*.12,cl=smoothstep(.50,.74,n)*smoothstep(.02,.12,d.y)*(1.-smoothstep(.5,.9,d.y));
 c=mix(c,mix(vec3(.014,.020,.038),mix(vec3(.040,.050,.085),vec3(.46,.165,.095),e2*exp(-y*3.4)),k),cl*.66);
 
#ifdef VRLIT
 c=pow(max(c*2.2,0.),vec3(.4545));
#endif
 float a=clamp(k*1.9-y*(1.-k)*2.6-(1.-e)*(1.-k)*1.1,0.,1.)*mix(.72,.94,k);gl_FragColor=vec4(c,a*smoothstep(-.10,.0,d.y));}`}));m.frustumCulled=false;m.renderOrder=-.5;m.name='asa33';m.matrixAutoUpdate=true;m.raycast=()=>{};scene.add(m);}
  B.sky.visible=k>.004||w;B.sky.material.uniforms.k.value=k;starPts.material.uniforms.fK.value=Math.pow(1-k,1.7);B.sky.material.uniforms.t.value=G.time;B.sky.position.set(camera.position.x,0,camera.position.z);}
// 出港の白い泡：船の横（岸をおし返す水）と、船尾から伸びる二本の筋。船の組に付ける（船の座標で書く）
function m33Awa(t){const B=M33B,Q=B.G;if(!Q||!Q.D2)return;if(t<2.5&&!m33W()){if(Q.W)for(const m of Q.W)m.visible=false;return;}if(!Q.W){const g=new THREE.PlaneGeometry(74,420,1,1);g.rotateX(-Math.PI/2);g.translate(318.3,-1.60,-80);const mt=B.am||(B.am=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,uniforms:{t:{value:0},v:{value:0},z:{value:0},l:{value:1}},vertexShader:'varying vec2 p;varying float d;void main(){p=position.xz-vec2(318.3,0.);vec4 q=modelViewMatrix*vec4(position,1.);d=-q.z;gl_Position=projectionMatrix*q;}',
   fragmentShader:`uniform float t,v,z,l;varying vec2 p;varying float d;float h2(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x*7.3);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
 void main(){float y=p.y,ax=abs(p.x),b=clamp((y-55.)/70.,0.,1.),s=clamp((-85.-y)/40.,0.,1.),w=16.*pow(max(0.,1.-pow(b,1.6)),.8)*(1.-.5*pow(s,1.8)),e=ax-w;float k=0.;
 if(y>-125.&&y<125.){float j=exp(-pow((y-88.)/17.,2.))+exp(-pow((y+92.)/20.,2.));k=exp(-max(e,0.)/(3.+9.*j))*(.35*v+j*(1.-.55*v));}
 if(y<-118.){float u=-118.-y,L=z*1.25+26.,a=clamp(1.-u/L,0.,1.);k=max(k,(exp(-pow((ax-5.-u*.085)/(3.2+u*.05),2.))*.85+exp(-pow(ax/(6.+u*.03),2.))*.8)*pow(a,.7));}
 vec2 q=p*vec2(.34,.17)+vec2(0.,t*.30);float n=ns(q)*.5+ns(q*2.7+5.)*.32+ns(q*6.9-t*.4)*.18,f=smoothstep(.72-k*.62,1.02-k*.42,n)*min(1.,k*1.6);
 f*=.55+.45*ns(q*13.+t*.2);vec3 c=vec3(.50,.57,.64)*l;
#ifdef VRLIT
 c=pow(max(c*1.2,0.),vec3(.4545));
#endif
gl_FragColor=vec4(c,f*.80*clamp(1.4-d/420.,0.,1.));}`}));Q.W=[Q.A,Q.D].map(G=>{const m=new THREE.Mesh(g,mt);m.name='awa33';m.renderOrder=1;m.raycast=()=>{};G.add(m);return m;});}
  const u=B.am.uniforms;u.t.value=t;u.v.value=nuS(8,30,t);u.z.value=Math.max(0,-Q.A.position.z,Q.A.position.z);u.l.value=.16+.62*(B.dw||0);for(const m of Q.W){m.visible=true;}}
// 甲板と、船室の外の通路に立つ人。乗った人の数に合わせて増える。船といっしょに動く
function m33Deck(){const B=M33B,Q=B.G;if(!Q||!B.sm)return;if(!B.Dk){const R=mulberry32(3307),L=B.Dk=[];for(const gi of [0,1]){const s=gi?1:-1,T=[];for(let i=0;i<46;i++){const z=-84+R()*128;T.push([R()<.75?0:1,318.3+s*(15.42-R()*.18),11.02,z]);}for(let k=1;k<7;k++){const w=26.6-k*.15,w0=k<2?27.4:w;for(let i=0;i<3;i++){const z=-101.4+R()*12;T.push([0,318.3+s*(w0/2+.18+.52+R()*.12),11+k*2.9+.02,Math.max(k>4?-102:-102.6,z)]);}}
      for(let i=T.length-1;i>0;i--){const j=R()*(i+1)|0;[T[i],T[j]]=[T[j],T[i]];}T.forEach((q,i)=>{const p=smNew(339000+gi*200+i,R()<.14?1:0),y=(gi?-1:1)*-Math.PI/2+(R()-.5)*1.1;Object.assign(p,{gi,lx:q[1],ly:q[2],lz:q[3],y0:y,v:0,vs:0,ca:0,lw:0,dk:0,bo:0,hg:0,hide:1,at:i/T.length,nt:R()*9,tt:0});L.push(p);});}}
  const v=SK.v,f=clamp((v.n-M33C.N0)/(M33C.N-M33C.N0),0,1),A=.20+.80*f;for(const p of B.Dk){const G=p.gi?Q.D:Q.A;p.hide=p.at>A?1:0;if(p.hide)continue;const c=p.gi?-1:1;p.x=G.position.x+c*p.lx;p.z=G.position.z+c*p.lz;p.y=p.ly;if((p.nt-=.016)<0){p.nt=3+Math.random()*9;p.tt=(Math.random()-.5)*1.6;}p.yaw=p.y0;p.lk+=(p.tt-p.lk)*.03;}
  B.Pd=B.P.concat(B.Dk);}
// ---- 二隻の船。岸の船（genShip）と同じ形を 2 回作り、1 隻は 180 度まわして、船尾どうしを向かい合わせに置く。出港で動くので、街の形（worldGroup）には入れない
function m33Hole(hg,s,zc){const P_=hg.attributes.position,I=hg.index.array,J=[],h=[1e9,1e9,-1e9,-1e9,0];let X=0,n=0;for(let i=0;i<I.length;i+=6){let x=0,y=0,z=0;for(let k=0;k<6;k++){x+=P_.getX(I[i+k]);y+=P_.getY(I[i+k]);z+=P_.getZ(I[i+k]);}x/=6;y/=6;z/=6;if((x-318.3)*s>8&&Math.abs(z-zc)<4.4&&y>3.3&&y<7.3){for(let k=0;k<6;k++){const a=I[i+k];h[0]=Math.min(h[0],P_.getZ(a));h[1]=Math.min(h[1],P_.getY(a));h[2]=Math.max(h[2],P_.getZ(a));h[3]=Math.max(h[3],P_.getY(a));X+=P_.getX(a);n++;}}else for(let k=0;k<6;k++)J.push(I[i+k]);}hg.setIndex(J);h[4]=X/n;return h;}
function m33Ships(B){const C=M33C,Q=M33B.G={A:new THREE.Group(),D:new THREE.Group(),h:[]};genShip(B,Q.A,-1,C.Z[0],Q.h);genShip(B,Q.D,1,C.SZ-C.Z[1],Q.h);Q.D.rotation.y=Math.PI;Q.D.position.set(C.SX,0,C.SZ);for(const g of [Q.A,Q.D]){g.name='fune33';g.updateMatrixWorld(true);scene.add(g);}m33Tarap();m33Kabe();}
// 乗り口の、岸から船腹へ渡した鉄の板と、船の中の部屋、ふた、バス
function m33Tarap(){const C=M33C,B=M33B,Q=B.G,P_=[],Bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),ST=[.34,.36,.38],YL=[.80,.60,.10],DK=[.13,.14,.15],WH=[.78,.79,.78],L=Math.hypot(C.XD-C.XF,C.Y-.12),a=Math.atan2(C.Y-.12,C.XD-C.XF),at=(u,h,w)=>[C.XF+u*Math.cos(a)-h*Math.sin(a),.12+u*Math.sin(a)+h*Math.cos(a),w],rod=(p,q,r,c)=>P_.push(limb(p,q,r,c)),bar=(u,h,w,l,t,d,c)=>P_.push(part(Bx(l,t,d),at(u,h,w),null,c,[0,0,a]));
  bar(L/2,-.09,0,L,.18,4.5,ST);for(let u=.35;u<L;u+=.62)bar(u,.022,0,.07,.045,4.1,DK);for(const s of [-1,1]){bar(L/2,.07,s*2.2,L,.16,.10,YL);for(let u=.12;u<L+.05;u+=(L-.24)/8)rod(at(u,0,s*2.2),[at(u,0,0)[0],at(u,0,0)[1]+1.12,s*2.2],.032,WH);for(const h of [.58,1.1])rod([at(0.1,0,0)[0],at(.1,0,0)[1]+h,s*2.2],[at(L-.1,0,0)[0],at(L-.1,0,0)[1]+h,s*2.2],.028,WH);
    for(const u of [5.2,9.6,12.6]){const q=at(u,-.16,0);rod([q[0],.05,s*1.9],[q[0],q[1],s*1.9],.08,YL);if(s>0){rod([q[0],q[1]-.1,-1.9],[q[0],q[1]-.1,1.9],.06,YL);if(q[1]>1)rod([q[0],.3,-1.9],[q[0],q[1]-.2,1.9],.04,DK);}}
    rod([C.XF-.6,0,s*2.55],[C.XF-.6,4.5,s*2.55],.06,DK);P_.push(part(Bx(.42,.16,.5),[C.XF-.45,4.55,s*2.5],null,DK));}
  P_.push(part(Bx(1.1,.05,4.5),[C.XF-.45,.05,0],null,ST,[0,0,.08]));const g=merge(P_),m=B.tm||(B.tm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.25}));Q.T=[];for(const z of C.Z){const k=shade(new THREE.Mesh(g,m),true,true);k.position.set(0,0,z);k.updateMatrixWorld(true);k.name='tarappu33';scene.add(k);Q.T.push(k);const q=atShape('tarappu33',g,.14);if(q){const p=atAdd(q.put(0,0,z,0));p.r=.3;}}
  // 船の中：明るい部屋（灯りを消すと、赤い小さな灯りだけ）。ふた
  const rm=B.rm||(B.rm=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false}));Q.D2=[];[Q.A,Q.D].forEach((G,i)=>{const h=Q.h[i],s=i?1:-1,x0=h[4],z0=h[0],z1=h[2],y0=h[1],y1=h[3],V=[],K=[],q=(a,b,c,d,f)=>{for(const p of [a,b,c,a,c,d])V.push(...p);for(const e of [0,1,2,0,2,3])K.push(...f[e]);},X=u=>x0-s*u,w=(k,t)=>[k*t[0],k*t[1],k*t[2]],wc=[1,.97,.9];
    const E=7.2,f0=w(.62,[1,.95,.85]),f1=w(.34,[1,.95,.85]),c0=w(.9,wc),c1=w(.55,wc);q([X(0),y0,z0],[X(0),y0,z1],[X(E),y0,z1],[X(E),y0,z0],[f0,f0,f1,f1]);q([X(0),y1,z0],[X(0),y1,z1],[X(E),y1,z1],[X(E),y1,z0],[c0,c0,c1,c1]);q([X(E),y0,z0],[X(E),y0,z1],[X(E),y1,z1],[X(E),y1,z0],[f1,f1,c1,c1]);for(const z of [z0,z1])q([X(0),y0,z],[X(E),y0,z],[X(E),y1,z],[X(0),y1,z],[f0,f1,c1,c0]);
    for(const u of [1.6,4.2])q([X(u),y1-.03,z0+1.2],[X(u),y1-.03,z1-1.2],[X(u+.35),y1-.03,z1-1.2],[X(u+.35),y1-.03,z0+1.2],[[1.6,1.5,1.35],[1.6,1.5,1.35],[1.6,1.5,1.35],[1.6,1.5,1.35]]);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));const r=new THREE.Mesh(g,rm);r.name='heya33';G.add(r);
    const F=[],zc=(z0+z1)/2,w_=z1-z0,hh=y1-y0;for(const z of [z0,z1])F.push(part(Bx(.35,hh+.5,.3),[x0+s*.12,(y0+y1)/2,z],null,YL));F.push(part(Bx(.35,.3,w_+.6),[x0+s*.12,y1+.1,zc],null,YL),part(Bx(.9,.22,w_+.6),[x0+s*.2,y0-.1,zc],null,DK));const fr=shade(new THREE.Mesh(merge(F),m),true,true);G.add(fr);
    const D=shade(new THREE.Mesh(merge([part(Bx(.16,hh+.1,w_+.1),[x0+s*.1,(y0+y1)/2,0],null,[.07,.10,.16])]),m),true,true);D.position.z=zc+w_+.4;D.visible=false;D.userData.z=[zc+w_+.2,zc];G.add(D);Q.D2.push(D);G.updateMatrixWorld(true);});}
// 船室の壁（絵は fp/nu/fune.webp。作り方は asset/port/fune.py）、各階の外の通路と手すりと階段、窓の明かり、もやい綱。岸から見える側だけに付ける
function m33Kabe(){const B=M33B,Q=B.G,Bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),XC=318.3,RL=[.74,.74,.70],FL=[.25,.29,.27],R=mulberry32(33),mt=B.km||(B.km=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.72,metalness:.08}));if(!mt.map){const T=new THREE.DataTexture(new Uint8Array([190,190,182,255]),1,1,THREE.RGBAFormat);T.needsUpdate=true;mt.map=T;fpTex('fp/nu/fune.webp',MOB?2:8).then(t=>{if(mt.map!==t){mt.map=t;t.encoding=T.encoding;mt.needsUpdate=true;}}).catch(()=>{});}
  B.wm=B.wm||new THREE.MeshBasicMaterial({vertexColors:true,fog:false,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});Q.M=[];
  [Q.A,Q.D].forEach((G,gi)=>{const s=gi?1:-1,V=[],U=[],W=[],K=[],P_=[],px=1/1024,quad=(a,b,c,d,u0,u1,v0,v1)=>{for(const q of [a,b,c,a,c,d])V.push(...q);U.push(u0,v1,u1,v1,u1,v0,u0,v1,u1,v0,u0,v0);},
     // 横の壁（u は、外から見て右へ）と前の壁
     side=(x,z0,z1,y0,y1,u0,u1,v0,v1)=>s<0?quad([x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0],u0,u1,v0,v1):quad([x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1],u0,u1,v0,v1),
     lit=(x,y,z,f,a,b)=>{const c=R();if(c<.26)return;const q=c<.5?.16:.45+.55*R(),t=R()<.2?[.82,.92,1]:[1,.80,.52],h=b/2,w=a/2,L=f?[[x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z]]:s<0?[[x,y-h,z-w],[x,y-h,z+w],[x,y+h,z+w],[x,y+h,z-w]]:[[x,y-h,z+w],[x,y-h,z-w],[x,y+h,z-w],[x,y+h,z+w]];for(const i of [0,1,2,0,2,3]){W.push(...L[i]);const g=q*(i>1?1.15:.75);K.push(t[0]*g,t[1]*g,t[2]*g);}};
   for(let k=0;k<7;k++){const y0=11+k*2.9,w=k<2?27.4:26.6-k*.15,back=k>4?1.6:0,len=14-back,zc=-96-back/2,zf=zc+len/2,z0=zc-len/2,x=XC+s*(w/2+.045),vb=(812-116*k)*px,vt=vb-106*px;side(x,z0,zf,y0,y0+2.65,1*px,559*px,vt,vb);const v=832+(k&1)*96;quad([XC-w/2,y0,zf+.045],[XC+w/2,y0,zf+.045],[XC+w/2,y0+2.65,zf+.045],[XC-w/2,y0+2.65,zf+.045],0,1,(v+1)*px,(v+95)*px);quad([XC+w/2,y0,z0-.045],[XC-w/2,y0,z0-.045],[XC-w/2,y0+2.65,z0-.045],[XC+w/2,y0+2.65,z0-.045],0,1,(v+1)*px,(v+95)*px);
     for(let m=0;m<4;m++)lit(XC+s*(w/2+.085),y0+1.4,z0+2+m*(len-4)/3,0,.95,1.0);for(let m=0;m<10;m++)lit(XC-w/2+1.7+m*(w-3.4)/9,y0+1.4,zf+.085,1,.95,1.0);
     // 通路、手すり、階段（となりの階へ、行きと帰りを交互に）
     const xo=w/2+.18,rail=(a,b,y)=>{if(b-a<.3)return;for(const h of [.55,1.05])P_.push(part(Bx(.045,.045,b-a),[XC+s*(xo+.92),y+h,(a+b)/2],null,RL));const n=Math.max(1,Math.round((b-a)/1.5));for(let i=0;i<=n;i++)P_.push(part(Bx(.05,1.07,.05),[XC+s*(xo+.92),y+.53,a+.03+(b-a-.06)*i/n],null,RL));},za=k&1?-95.2:-100.6,zb=k&1?-100.6:-95.2;
     if(k){P_.push(part(Bx(.96,.07,len),[XC+s*(xo+.48),y0-.035,zc],null,FL));for(let z=z0+.8;z<zf;z+=3.1)P_.push(part(Bx(.9,.16,.07),[XC+s*(xo+.45),y0-.14,z],null,RL));let a=z0+.02;for(const g of (k<6?[zb,za]:[za]).concat([99]).sort((p,q)=>p-q)){const e=g>90?zf-.02:g-.42;rail(a,e,y0);a=g+.42;}}
     if(k<6){const xs=XC+s*(xo+1.32),dz=zb-za,l=Math.hypot(dz,2.9),t=Math.atan2(2.9,dz);for(const e of [-.33,.33])P_.push(part(Bx(.045,.2,l),[xs+e,y0+1.45,(za+zb)/2],null,RL,[-t,0,0]));for(let i=1;i<11;i++)P_.push(part(Bx(.64,.04,.24),[xs,y0+2.9*i/11,za+dz*i/11],null,FL));P_.push(part(Bx(.04,.04,l),[xs+s*.33,y0+2.42,(za+zb)/2],null,RL,[-t,0,0]));for(const i of [.06,.35,.65,.94])P_.push(part(Bx(.04,.98,.04),[xs+s*.33,y0+2.9*i+.48,za+dz*i],null,RL));}}
   side(XC+s*6.05,-114.25,-103.75,11,24.5,577*px,911*px,1*px,431*px);quad([XC+6,11,-114.3],[XC-6,11,-114.3],[XC-6,24.5,-114.3],[XC+6,24.5,-114.3],577*px,913*px,445*px,823*px);
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();const m=new THREE.Mesh(g,mt);m.receiveShadow=true;m.castShadow=false;m.name='kabe33';G.add(m);const e=shade(new THREE.Mesh(merge(P_),B.tm),true,true);e.name='tsuro33';G.add(e);
   const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(W,3));h.setAttribute('color',new THREE.Float32BufferAttribute(K,3));const wl=new THREE.Mesh(h,B.wm);wl.visible=false;wl.name='mado33';wl.raycast=()=>{};G.add(wl);Q.M.push(wl);G.updateMatrixWorld(true);});
  // もやい綱（出港で外す）
  const P2=[];for(const gi of [0,1])for(const [zs,zq] of [[112,128],[104,118],[95,100],[-104,-118],[-112,-130],[-96,-101]]){const y=11+(zs>60?3.2*Math.pow((zs-60)/65,2):0)+(zs<-100?.8*(-100-zs)/25:0),t=zs>55?Math.min(1,(zs-55)/70):0,u=zs<-85?(-85-zs)/40:0,hw=16*(t?Math.pow(Math.max(0,1-Math.pow(t,2.6)),.55):1-.1*u*u),f=z=>gi?M33C.SZ-z:z,a=new V3(XC-hw+.3,y-.6,f(zs)),b=new V3(298.9,.7,f(zq)),m=a.clone().add(b).multiplyScalar(.5);m.y-=1.6;P2.push(finalize(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,m,b),16,.075,5,false),[.62,.58,.46]));}
  const q=Q.R=shade(new THREE.Mesh(merge(P2),B.tm),true,true);q.name='moyai33';scene.add(q);Q.T.push(q);}
function m33Bus(){const B=M33B,C=M33C,c=REALP.car('bus',0,1),M=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new V3(1,1,1),m=B.bus=new THREE.InstancedMesh(c.geo,c.mat,2);C.Z.forEach((z,i)=>{q.setFromAxisAngle(new V3(0,1,0),i?0:Math.PI);m.setMatrixAt(i,M.compose(new V3(C.X1-9.9,c.he[1]+.02,z),q,s));const a=atShape('bus33',c.geo,.16,{y:-c.he[1]});if(a){const p=atAdd(a.put(C.X1-9.9,0,z,i?0:Math.PI));p.r=.34;}});m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(6).fill(1),3);m.frustumCulled=false;m.matrixAutoUpdate=false;m.castShadow=m.receiveShadow=true;m.name='bus33';m.raycast=()=>{};scene.add(m);}
// 岸壁に、戦車・装甲車・ロケット砲車を置く（どれも、二つの列の間と、北の端）
function m33Cars(){for(const [k,x0,z0,y] of [['tank',273,-150,-Math.PI/2],['apc',273,-113,-Math.PI/2],['mlrs',274,-44,-Math.PI/2]]){const c=VEH.list.find(v=>v.kind===k);if(!c)continue;const D=vkD(c);let f=null;for(let r=0;r<24&&!f;r+=1.5)for(let i=0,n=r?Math.ceil(r*2.2):1;i<n&&!f;i++){const a=i/n*6.2832,x=x0+Math.sin(a)*r*.5,z=z0+Math.cos(a)*r;if(Math.min(...M33C.Z.map(q=>Math.abs(z-q)))<9)continue;if(vkFree(x,z,y,D,VEH.list.filter(q=>q!==c)))f=[x,z];}if(f){c.pos.set(f[0],floorAt(f[0],f[1]),f[1]);c.yaw=c.turYaw=y;placeVeh(c);}}}
// 出港：ふたを閉め、岸を離れ、二隻が左右へ分かれて進む（t 始まってからの秒）
function m33Sail(t){const Q=M33B.G;if(!Q||!Q.D2)return;const k=nuS(0,4.5,t);if(Q.R)Q.R.visible=t<1;for(const D of Q.D2){D.visible=t>0;D.position.z=D.userData.z[0]+(D.userData.z[1]-D.userData.z[0])*k;}const x=t<4?0:44*nuS(4,38,t),z=t<13?0:.055*(t-13)*(t-13);Q.A.position.set(x,0,z);Q.D.position.set(M33C.SX+x,0,M33C.SZ-z);}
// ---- 音：大ぜいの足音、鉄の板の足音、しゃがんだ人のささやき、船のうなり、開閉器、船のふた、船が水をかく音（fp/nu/snd33.bin。作り方は asset/nushi/snd33.py）
async function m33SndLoad(){const B=M33B;if(B.sl||!AC)return;B.sl=1;nuSnd(()=>B.sl=0);try{const b=await fetch('fp/nu/snd33.bin').then(r=>{if(!r.ok)throw new Error('snd33');return r.arrayBuffer();});armUnpack(b,(k,q,L)=>{SFX.buf['a_'+k]=q;SFX.off['a_'+k]=0;if(L)ARM.lp[k]=L;});}catch(e){console.warn('夜の港の音',e);}}
function m33Snd(){const B=M33B,c=VR.on?camera.position:P.pos,C=M33C,S=B.S;for(let k=0;k<4;k++)if(!S[k])S[k]={w:0,r:1,c:0,x:0,z:0,y:0};if((B.fr&3)===0)for(let k=0;k<4;k++){const q=S[k],ci=k&1,tt=k>1;let w=0,v=0,u=0,m=1e9;for(const r of B.C[ci].Q)for(const a of r){if(a.hide||(a.s>C.XF-C.X1)!==tt)continue;const X=a.x-c.x,Z=a.z-c.z,d2=X*X+Z*Z+2;if(d2>5200)continue;const g=1/(1+d2/42),s=Math.min(1,a.v/1.1);w+=g*s;v+=g*a.v;u+=g*a.cr*(a.dk?1:0);if(d2<m){m=d2;q.x=a.x;q.y=a.y;q.z=a.z;}}q.w=w;q.r=w>.01?v/w:1;q.c=u;}
  for(let k=0;k<4;k++){const q=S[k];if(q.w>.05)aLoop('m33h'+k,k>1?'nu_tetsuL':'nu_hitoL',Math.min(.85,(k>1?.20:.13)*Math.pow(q.w,.75)),clamp(.62+.34*q.r/1.7,.62,1.15),_m31p.set(q.x,q.y+.3,q.z),11);if(q.c>.06)aLoop('m33s'+k,'nu_sasaL',Math.min(.6,.11*Math.pow(q.c,.8)),1,_m31p.set(q.x,q.y+.9,q.z),9);}
  const dp=SK.v.dp||0,G_=B.G;if(dp>0&&!B.dr){B.dr=1;if(dp<1)for(const z of C.Z)if(SFX.buf.a_nu_tobira)playAt('a_nu_tobira',new V3(C.XD,5,z),{gain:.75,ref:24});}if(G_&&dp>3)for(const s of [0,1])aLoop('m33w'+s,'nu_mizuL',.55*nuS(3,10,dp),.95+s*.09,_m31p.set(300+G_.A.position.x*.9,-1,s?-148-G_.A.position.z:-117+G_.A.position.z),22);
  if(G_){const g=.16+.30*nuS(0,14,dp);aLoop('m33a','nu_funeL',g,1+.10*nuS(4,40,dp),_m31p.set(308+G_.A.position.x,3,-70+G_.A.position.z),30);aLoop('m33b','nu_funeL',g,.94+.10*nuS(4,40,dp),_m31p.set(308+G_.A.position.x,3,-205-G_.A.position.z),30);}}
// ---- 目じるしと札
function m33Goal(){const S=SK,v=S.v,C=M33C;let g=null,bd=1e9;M33B.gc=-1;if(!S.end&&!v.fin)for(let c=0;c<2;c++){const K=M33B.C[c];if(K.no<2)continue;for(let k=0;k<C.R;k++){const i=(K.H+k)%C.R;if(K.H+k>=v.L[c])break;if(K.s[i]>0&&K.b[i]>0){m33At(c,K.s[i],0,_m33a);const d=Math.hypot(_m33a[0]-P.pos.x,_m33a[2]-P.pos.z);if(d<bd){bd=d;g=[_m33a[0],_m33a[2]];if(d>13)M33B.gc=c;}break;}}}
  if(g&&bd>13)skGoal(g[0],g[1],'虫を列から引きはがせ');else if(v.fin&&v.on)skGoal(null);else skGoal(null);}
function m33Tags(){const S=SK,v=S.v,C=M33C,L=SKT.L;let n=0;if(!S.end&&S.ph<3)for(let c=0;c<2;c++){const K=M33B.C[c],o=L[n]||(L[n]={});n++;const st=K.no>1&&K.no>=K.go*.25,fin=K.H>=v.L[c],d=Math.hypot(C.XF-P.pos.x,C.Z[c]-P.pos.z);o.x=C.XF+2;o.y=6.4;o.z=C.Z[c];o.t=(c?'第二船　':'第一船　')+(fin?'乗船完了':st?'止まっている':v.on?'乗船中':'ゆっくり');o.v=fin?1:K.go/Math.max(1,K.go+K.no);o.hot=st&&!fin;o.a=M33B.gc===c?0:nuS(7,13,d);}L.length=n;}
const m33Clock=t=>{t=Math.max(0,Math.ceil(t));return (t/60|0)+':'+String(t%60).padStart(2,'0');};
const M33K={bigboom:1,down:1,revive:1,hurt:1,veh:1,save:1,low:1};
SKD[33]={L:M33L,gm:{'1_0':'- P','2_0':'pt e','7_0':'pt e'},wave:[0,1,2,3],dim:[.02,true],calm:false,sgBtn:1,
 eye(){_m32e.pos.set(M33C.XF+4,3,SK.T%14<7?M33C.Z[0]:M33C.Z[1]);return _m32e;},
 cnt(){const v=SK.v;return ['乗った人　夜明けまで '+m33Clock(M33C.T-(v.tl||0)),(v.n||0).toLocaleString('en-US')+'/8,000'];},
 pre(){smLoad();},wait:()=>!!(SM.ld&&!SM.ok&&!SM.bad),
 lamp:()=>.95*(M33B.k||0),lampH:()=>8.6+3*(M33B.k||0),paint:(D,ch)=>m33Paint(D,ch),
 st:()=>({n:M33C.N0,on:0,tl:0,lt:0,dk:0,f:0,L:[1e9,1e9],sp:3,dp:0,fin:0,sw:0,bl:0,ht:0,gr:0}),
 on(){const S=SK,B=M33B,C=M33C;S.v=this.st();Object.assign(M26,{on:true,D:this,ph:3,t:0,k:0,q:0,say:0,s0:0,ride:0,ev:[],heli:null,tr:[],je:0});Object.assign(B,{up:0,fr:0,S:[],k:0,kt:9,dw:0,sm:0,h0:hemi.intensity,s0:sun.intensity,hc:hemi.color.clone(),Dk:null,Pd:null,dr:0,tr:1,st:0});if(!B.G)return;smLoad();B.cap=SM.cap.slice();
  B.C=[0,1].map(c=>{const K={H:0,s:new Float32Array(C.R),w:new Float32Array(C.R),b:new Float32Array(C.R),sp:new Float32Array(C.R),Q:[],go:0,no:0};for(let i=0;i<C.R;i++){K.s[i]=C.SE-4-i*C.G-.5*c;K.w[i]=C.VD;K.Q.push([{},{},{},{}]);}return K;});m33Place();m33Bus();m33Cars();REALP.night(0);m33Glow();m33Lights();m33Lm();if(VR.on&&VW)VW.aoT=.01;B.up=1;skDark(1);m33Btn();
  P.pos.set(262,groundY(262,-128),-128);P.vel.set(0,0,0);P.yaw=Math.PI/2;P.pitch=0;let k=0;for(const n of npcs){n.pos.set(258-(k>>1)*2,0,-128+(k&1?-1:1)*(2.4+(k>>1)*.6));n.vel.set(0,0,0);n.yaw=Math.PI/2;k++;}},
 off(){m26Off();smHide();smStop();const B=M33B;if(B.cap){SM.cap=B.cap;B.cap=null;}const Q=B.G;if(Q){for(const g of [Q.A,Q.D,...(Q.T||[])]){scene.remove(g);g.traverse(o=>{if(o.geometry&&!o.isInstancedMesh)o.geometry.dispose();});}B.G=null;}if(B.bus){scene.remove(B.bus);B.bus=null;}for(const k of ['lm','ls'])if(B[k]){scene.remove(B[k]);B[k].geometry.dispose();B[k]=null;}B.Q=B.W=B.Y=B.E=B.H=B.J=null;VL.ox=0;GLQ.x=.5;if(B.sky){scene.remove(B.sky);B.sky.geometry.dispose();B.sky.material.dispose();B.sky=null;}B.up=0;m33Btn();B.C=[];B.P=[];B.S=[];B.Dk=B.Pd=null;if(B.hc){hemi.color.copy(B.hc);hemi.intensity=B.h0;sun.intensity=B.s0;}if(B.am){B.am.dispose();B.am=null;}starPts.material.uniforms.fK.value=1;if(GLP.w>0){GLP.w=8.6;}},
 go(ph,net){const S=SK,v=S.v;if(ph===3){v.dp=.001;if(!v.fin)v.fin=1;if(v.fin===1)skSay(5,{cut:2});}},
 waves(dt){const S=SK,v=S.v,B=M33B,C=M33C;if(!B.up)return;const f=(b,t,g)=>{if(!(v.f&b)&&t){v.f|=b;g();}},left=C.N-v.n,p=clamp((v.n-C.N0)/(C.N-C.N0),0,1);if(S.ph<3){v.tl+=dt;if(v.on)v.lt+=dt;else v.dk+=dt;}
  let run=0,lost=0,near=0,hunt=0;for(const e of enemies)if(!e.dead&&!e.gone26){if(e.run!==m33Run){hunt++;continue;}run++;if(e.m33>1)lost++;if(e.m33===1)near++;}const no=Math.max(B.C[0].no,B.C[1].no);v.bl=no>4?v.bl+dt:Math.max(0,v.bl-dt*2);
  // 無線
  f(1,S.T>10&&!v.on,()=>skSay(0));f(2,v.on,()=>{skGo(1);skSay(1);});f(4,v.sw>1&&!v.on&&run>2,()=>{skSay(2);});f(8,v.sw>2&&v.on&&skQuiet()&&p>.12,()=>skSay(3));f(16,v.bl>2.5,()=>skSay(6,{top:1}));f(32,v.f&2&&v.lt>6&&this.by(34)&&skQuiet(),()=>skSay(7));f(64,v.n>=4600&&skQuiet(),()=>skSay(11));f(128,S.ph===0&&S.T>40&&skQuiet(),()=>{skSay(12);B.tp=0;});f(1024,S.ph===0&&S.T>90,()=>{B.tp=0;});
  if(S.ph<3&&!v.fin){f(256,left<=1000,()=>{skSay(v.f&512?15:4,{top:1});if(S.ph===1)skGo(2);});f(512,C.T-v.tl<72&&!(v.f&256),()=>{skSay(14,{top:1});if(S.ph===1)skGo(2);});}
  // 灯りに寄る虫
  const dawn=S.ph===2&&v.tl>C.T-70,rt=v.on?1:dawn?.45:0;v.ht=clamp((v.ht||0)+dt*(v.on?1:-3),0,110);if(rt&&!v.fin){v.sp-=dt*rt;if(v.sp<=0){const h=clamp(v.ht/75,0,1.3);v.sp=rand(5.2,7.4)*(1-.30*p)*(1.32-.66*h);const cap=skN((7.5+7.5*p)*(.8+.6*h));v.gr=(v.gr||0)+1;if(run-lost<cap){const n=skN((2+1.4*p)*(.85+.35*h)),a=p>.25?Math.max(0,Math.round(n*.22)):0,b=p>.5&&RND$()<.34?1:0;m33Foe([['ant',Math.max(1,n-a-b)],['acid',a],['beetle',b]]);}
     if(v.gr%3&&hunt<skN((3+3*p)*m33Hk()))m33Kari(p);}}
  for(const e of enemies){if(e.dead||e.gone26)continue;if(e.h33){if(!e.grab&&!e.gv&&P.downT<=0&&!P.downed&&!(NET.host&&RP&&RP.alive&&Math.hypot(RP.pos.x-e.pos.x,RP.pos.z-e.pos.z)<Math.hypot(P.pos.x-e.pos.x,P.pos.z-e.pos.z))){e.tgt=P;e.retgt=1;}continue;}if(e.run!==m33Run)continue;if(e.m33===0&&!v.on&&!dawn&&!v.fin)m33Dark(e);for(const t of M26.men){if(t!==P&&t!==RP)continue;if(Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z)<(v.on?11:7)){this.wake(e,8,.35);break;}}}
  // 出港
  if(!v.fin&&v.n>=C.N&&B.C[0].H>=v.L[0]&&B.C[1].H>=v.L[1]){v.fin=1;skDrop();if(v.on)skSay(8,{cut:1});v.fw=0;}
  if(!v.fin&&v.tl>C.T){skDrop();if(v.n>=C.OK){v.fin=2;v.fw=0;skSay(v.on?9:13,{cut:1});}else{v.fin=3;skSay(10,{cut:1});S.ev.push([7,()=>{if(SK.D===this&&G.state==='playing'&&!SK.end)endGame(false);}]);}}
  if((v.fin===1||v.fin===2)&&S.ph<3){v.fw=(v.fw||0)+dt;if(v.on&&v.fw>22)m33Sw(0);const ramp=B.C.some((K,c)=>Array.from(K.s).some((x,i)=>x>C.XF-C.X1-1&&x<C.XD-C.X1+2));if(!v.on&&v.fw>(v.fin===2?5:.8)&&(!ramp||v.fw>16)){skGo(3);if(v.fin===2)S.ev.push([3,()=>{if(SK.D===this)skSay(16);}]);S.ev.push([v.fin===2?13:12,()=>{if(SK.D===this&&G.state==='playing'&&!SK.end)skClose();}]);}}
  if(v.fin)for(const e of enemies)if(!e.dead&&e.run===m33Run&&e.m33<2)m33Dark(e);
  if((B.tr-=dt)<=0){B.tr=1;if(NET.host){const r=x=>Math.round(x*10),q=c=>Array.from(B.C[c].s,r);hostEv('sk','r',Math.round(v.tl*10),v.L[0]>1e8?0:v.L[0],v.L[1]>1e8?0:v.L[1],B.C[0].H,B.C[1].H,q(0),q(1),v.fin);}}},
 // 大きな物が倒れる向き。列と乗り口の上には倒さない（部屋を作った側が決めて、相方へは、いつもの合図で伝わる）
 par(K,x,z){if(K.x<190)return null;if(K.ty==='light')return K.x>230?[100,0]:[0,100];if(K.ty==='crane'){const a=M33C.Z,d=Math.abs(K.z-a[0])<Math.abs(K.z-a[1])?K.z-a[0]:K.z-a[1];return Math.abs(d)<60?[0,d<0?-100:100]:null;}return null;},
 by(R){for(let c=0;c<2;c++)if(Math.abs(P.pos.z-M33C.Z[c])<R*.6&&P.pos.x>205)return true;return false;},
 wake(e,R,k){const x=e.pos.x,z=e.pos.z;m33Off(e);for(const q of enemies)if(!q.dead&&q.run===m33Run&&Math.hypot(q.pos.x-x,q.pos.z-z)<R&&RND$()<k)m33Off(q);},
 hit(e){if(e.run===m33Run)this.wake(e,11,.4);},
 boom(p,R){for(const q of M33B.P)if(!q.hide&&Math.hypot(q.x-p.x,q.z-p.z)<R+6)q.bt=rand(1.6,2.8);},
 noRk(c){const C=M33C;return c&&c.pos&&c.pos.x>C.X1-20&&C.Z.some(z=>Math.abs(c.pos.z-z)<7.5);},
 sing(){const v=SK.v;if(G.state!=='playing'||!M33B.up)return;if(SK.ph>2||v.fin&&!v.on){toastSafe('もう、灯りはいらない');return;}const n=performance.now();if(n-(M33B.ck||0)<450)return;M33B.ck=n;if(NET.guest)guestEv('sk','l',v.on?0:1);else m33Sw(v.on?0:1);},
 bgm(){const S=SK,v=S.v;if(v.fin||S.ph===0)return 'silence';let n=0;for(const e of enemies)if(!e.dead&&!e.gone26&&!(e.run===m33Run&&e.m33>1))n++;return v.on&&n>2?(S.ph===2?'crisis':'battle'):'silence';},
 chat:k=>!!M33K[k],
 frame(dt){const S=SK,v=S.v,B=M33B,on=G.state==='playing'||G.state==='win';if(!B.up)return;m26SndLoad();m31SndLoad();m33SndLoad();if(SM.ok&&!B.sm){SM.cap=[B.cap[0],B.cap[1],VR.on?380:MOB?500:600];if(smStart())B.sm=1;}
  if(B.hi===undefined&&S.T>3.5){B.hi=1;}if(dt>0&&on){if(NET.guest&&S.ph<3){v.tl+=dt;v.n=Math.min(M33C.N,M33C.N0+M33C.PER*(B.C[0].H+B.C[1].H));}if((B.fr%5)===0)m33Block();if((B.fr%15)===1)m33Ochi();m33Rows(dt);m33People(dt);if(S.ph>2)v.dp+=dt;}
  const t=M33C.T-v.tl;B.dw+=((v.fin?1:nuS(150,0,t))-B.dw)*Math.min(1,dt*.5);m33Lamp(dt);m33Sky();m33Sail(v.dp||0);m33Awa(v.dp||0);if((B.fr&15)===0||!B.Pd||S.ph>2)m33Deck();if(dt>0&&on)m33Snd();if(B.sm)smDraw(B.Pd||B.P,on?dt:0);if(G.state==='playing'){m33Goal();m33Tags();}else SKT.L=[];
  if(!B.tp&&S.T>4.5&&G.state==='playing'){B.tp=1;toastSafe(VR.on?'左スティックを押し込むと、港の灯りをつける・消す':MOB?'「灯」のボタンで、港の灯りをつける・消す':'G キーで、港の灯りをつける・消す');}},
 gev(k,a){if(k==='l'&&SK.ph<3&&!(SK.v.fin&&!SK.v.on))m33Sw(a[0]|0);},
 ev(k,a){if(!M33B.up)return;const v=SK.v;if(k==='l')m33Sw(a[0]|0,a[1]|0);else if(k==='r'){v.tl=a[0]/10;for(let c=0;c<2;c++){v.L[c]=a[1+c]||1e9;this.rows(c,a[3+c]|0,a[5+c]);}v.fin=a[7]|0;}},
 // 段の場所を、部屋を作った側に合わせる
 rows(c,H,s){const C=M33C,K=M33B.C[c];if(!Array.isArray(s)||s.length!==C.R)return;if(H-K.H>6||H<K.H){K.H=H;for(let i=0;i<C.R;i++){K.s[i]=s[i]/10;K.w[i]=0;}for(let k=0;k<C.R;k++)m33Fill(c,H+k);for(const r of K.Q)for(const p of r){p.hide=1;}return;}
  while(K.H<H)m33Next(c);for(let i=0;i<C.R;i++){const d=s[i]/10+K.w[i]*.15-K.s[i];if(Math.abs(d)>2.6)K.s[i]=s[i]/10;else K.s[i]+=d*.3;}},
 save(){const S=SK,B=M33B,r=x=>Math.round(x*10)/10;return {C:B.C.map(K=>[K.H,Array.from(K.s,r)]),ru:enemies.filter(e=>!e.dead).map(e=>e.run===m33Run?[e.m33,e.c33]:0)};},
 load(R,nt){const S=SK,B=M33B,C=M33C,d=this.st(),v=S.v=Object.assign(d,S.v&&typeof S.v==='object'?S.v:{});if(!B.up)return;v.L=Array.isArray(v.L)?v.L.map(x=>+x||1e9):[1e9,1e9];if(Array.isArray(R.C))R.C.forEach((q,c)=>{const K=B.C[c];if(!K||!Array.isArray(q)||!Array.isArray(q[1])||q[1].length!==C.R)return;K.H=q[0]|0;for(let i=0;i<C.R;i++){K.s[i]=+q[1][i]||0;K.w[i]=0;K.b[i]=0;}});m33Place();
  const on=v.on;v.on=0;SK.dark=0;skDark(1);B.k=0;if(on){m33Sw(1,1);B.kt=9;for(const q of SKG.L){q.on=1;q.k=1;q.w=0;}SKG.d=1;}else for(const q of SKG.L){q.on=0;q.k=0;}m33Btn();
  if(!NET.guest&&Array.isArray(R.ru)){const E=enemies.filter(e=>!e.dead);R.ru.forEach((q,i)=>{const e=E[i];if(!e||!q)return;m33Set(e,clamp(q[1]|0,0,1),e.pos.x<200?0:2);if((q[0]|0)>1)m33Dark(e);});}
  if((v.fin===1||v.fin===2)&&!nt)S.ev.push([S.ph>2?3:6,()=>{if(SK.D===this&&G.state==='playing'&&!SK.end&&SK.ph>2)skClose();}]);if(v.fin===3)S.ev.push([3,()=>{if(SK.D===this&&G.state==='playing')endGame(false);}]);}};
