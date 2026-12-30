// ================= 誘導ミサイルの道すじ：ロックした敵が壁の向こうにいるとき、壁をよけて飛ぶ =================
// 前は、ロックした敵へまっすぐ向かうだけなので、間に建物があると、そこで破裂していた。壁ごしにロックできるようにしたので、弾も、低い建物は上をこえ、高いビルは横をまわり、地底では道にそって曲がって届くようにする。壁は通りぬけない
// ・撃ったとき（nvGo）と、飛んでいる途中で敵がかくれたとき（nvFly）に、街を 4m のますに区切った中で、いちばん短い道を探す（nvFind）。道は、曲がり角の点の並び（r.rt）にして、角の手前で速さを落としながら、なめらかに曲がる（nvSteer）
// ・敵が見えたら、道をすてて、まっすぐ向かう。はじめから見えている敵への飛び方は、これまでと同じ（part_lock.js の lkFly）
// ・相方の画面でも、同じ街の同じ計算で、同じ道を飛ぶ（合図には、もとの速さだけを足した）
// ます目：1 本の柱（4m 角）の、下から 32 段ぶんの「ふさがっている」印を、1 つの数の 32 ビットに入れる。はじめて通る柱だけを調べて、2 秒の間おぼえておく
const NVC=4,NVM=2.3,NVW=64,NVS=176; // ますの大きさ（m）、建物からあける幅（m）、1 回に探す広さ（ます）、地図の広さ（ます。まん中が 0,0。街は ±340m）
const NV={m:null,t:null,id:0,ex:-1,oy:-9,g:null,p:null,s:null,run:0,hi:null,hf:null,hn:0,x0:0,z0:0,D:[],n:0,ms:0,wy:null,c:null,l:null},_nv0=new V3(),_nv1=new V3(),_nv2=new V3(),_nv3=new V3(),_nv4=new V3(),_nvd=new V3(),_nvo=new V3(),_nvb=new V3(),_nvc=new V3();
for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)for(let x=-1;x<=1;x++){const n=Math.abs(x)+Math.abs(y)+Math.abs(z);if(n===1||n===2)NV.D.push([x,z,y,Math.sqrt(n)*NVC,(z*NVW+x)*32+y,n]);}
// 橋と屋根。弾は 20cm 手前で当たるので、35cm 太らせた物で調べる
const NVB=[];function nvSl(){const n=SLABS.length;if(NVB.n!==n||NVB.a!==SLABS[0]||NVB.b!==SLABS[n-1]){NVB.n=n;NVB.a=SLABS[0];NVB.b=SLABS[n-1];NVB.length=0;for(const b of SLABS)NVB.push({minX:b.minX-.35,maxX:b.maxX+.35,minZ:b.minZ-.35,maxZ:b.maxZ+.35,y0:b.y0-.35,top:b.top+.35});}return NVB;}
// a から d の向きへ L まで、弾が当たる物が無いか（建物、家、岩は、見えている形で。橋、がれき、車、地面、地底の岩）
function nvRay(a,d,L){if(atHitB(a,d,0,L)<L)return false;for(const q of nvSl()){const t=rayBox(a,d,q);if(t>=0&&t<L)return false;}if(AT.R.length&&atRay(a,d,0,L)<L)return false;
  const l=_nvb.set(a.x,a.y-.3,a.z);for(const q of props){const c=propPos(q),x=c.x-a.x,y=c.y-a.y,z=c.z-a.z,t=x*d.x+y*d.y+z*d.z,R=q.r+q.he.y;if(t<-R||t>L+R||x*x+y*y+z*z-t*t>R*R)continue;let h=rayProp(a,d,q);if(h<0||h>=L)h=rayProp(l,d,q);if(h>=0&&h<L)return false;}
  if(CAVE){for(let t=1;t<L;t+=1.6)if(caveOut(a.x+d.x*t,a.y+d.y*t,a.z+d.z*t))return false;}else if(TERR.on||Math.min(a.y,a.y+d.y*L)<.3)for(let t=2;t<L;t+=2.5)if(groundY(a.x+d.x*t,a.z+d.z*t)+.25>a.y+d.y*t)return false;return true;}
// a から b まで。s＝b の手前の余り、w＝道の太さ（m。まわりの 4 本の線でも、建物と橋を調べる。はじめの 3m は、壁のきわにいることがあるので見ない）
function nvClr(a,b,s,w){const d=_nvd.subVectors(b,a),D=d.length(),L=D-(s||0);if(L<=.05)return true;d.divideScalar(D);if(!nvRay(a,d,L))return false;if(w&&L>4){const h=Math.hypot(d.x,d.z),x=h>.1?d.z/h:1,z=h>.1?-d.x/h:0;
    for(let i=0;i<4;i++){const u=i<2?w*(i*2-1):0,v=i>1?w*(i*2-5):0,o=_nvo.set(a.x+x*u+d.y*z*v+d.x*3,a.y+(x*d.z-z*d.x)*v+d.y*3,a.z+z*u-d.y*x*v+d.z*3);if(CAVE){for(let t=0;t<L-3;t+=2)if(caveOut(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t))return false;}
      if(atHitB(o,d,-1,L-3)<L-3)return false;for(const q of NVB){const t=rayBox(o,d,q);if(t>=0&&t<L-3)return false;}}}return true;}
// ---- 段の高さ：下の 26 段は 4m（地面から 100m くらい）、その上の 6 段は 10m（いちばん高いビル 138m の上まで）
const nvLv=y=>{const t=(y-NV.oy)/NVC;return t<26?t-.5:25.5+(t-26)*.4;},nvLy=k=>NV.oy+(k<26?k+.5:26+(k-25.5)*2.5)*NVC;
// ---- 柱の印。低く飛ぶときは、車より上（地面から 3.4m）。地下道の屋根の下は、せまくても通す
function nvCol(i,j){const n=j*NVS+i;if(NV.t[n]===NV.id)return NV.m[n];NV.t[n]=NV.id;const x=(i-NVS/2+.5)*NVC,z=(j-NVS/2+.5)*NVC;if(outB(_nv4.set(x,0,z),30))return NV.m[n]=-1;
  let g=Math.max(groundY(x,z),atRough(x,z));if(TERR.on)for(const u of [-1,1])g=Math.max(g,groundY(x+u*NVC*.6,z),groundY(x,z+u*NVC*.6));
  const lv=nvLv,k=Math.ceil(lv(g+(g<-1&&!TERR.on?1.9:3.4)));let m=k<=0?0:k>=32?-1:(1<<k)-1;const M=NVM,put=(a,b)=>{let u=Math.max(0,Math.ceil(lv(a<0?a-.9:a-1.6))),v=Math.min(31,Math.floor(lv(b+(a<0&&b<1?3.4:1.9))));if(v<u)u=v=clamp(Math.round(lv((a+b)/2)),0,31);if(v>=u)m|=(v-u===31?-1:(1<<v-u+1)-1)<<u;};
  for(let a=-1;a<=1;a+=2)for(let c=-1;c<=1;c+=2)for(const b of atPt(x+a*M,z+c*M)){if(b.state!==0||b.cv)continue;for(const q of b.shp||[b])if(x>q.minX-M&&x<q.maxX+M&&z>q.minZ-M&&z<q.maxZ+M)put(q.y0||0,q.top);}
  for(const b of SLABS)if(x>b.minX-M&&x<b.maxX+M&&z>b.minZ-M&&z<b.maxZ+M)put(b.y0,b.top);return NV.m[n]=m;}
const nvWx=x=>Math.floor(x/NVC)+NVS/2,nvWk=y=>Math.floor(nvLv(y)+.5),nvAt=(o,i,j,k)=>o.set((i-NVS/2+.5)*NVC,nvLy(k),(j-NVS/2+.5)*NVC);
const nvIn=(i,j,k)=>k>=0&&k<32&&i>=NV.x0&&j>=NV.z0&&i<NV.x0+NVW&&j<NV.z0+NVW,nvBlk=(i,j,k)=>!nvIn(i,j,k)||(nvCol(i,j)>>>k&1)===1,nvPt=p=>nvBlk(nvWx(p.x),nvWx(p.z),nvWk(p.y));
// ます目の中で、a から b へまっすぐ通れるか。skip：a から、この長さまでは見ない（壁のきわにいることがある）
const _nvl=new V3(),_nvm=new V3();function nvSee(a,b,skip){const L=a.distanceTo(b),n=Math.ceil(L/1.5);for(let i=1+Math.ceil((skip||0)/1.5);i<n;i++)if(nvPt(_nvl.lerpVectors(a,b,i/n)))return false;return true;}
// ---- 出口：p のまわりの、空いていて p からまっすぐ見えるますのうち、q にいちばん近い所。せまい路地では真上、橋や地下道の下では横の遠くも見る。まわりに余りのある所（太さ 1.6m、.8m）を選ぶ
// sl：敵の側の出口のとき。敵の手前の、この長さは見ない（敵がトラックのかげに重なっていることがある）
const NVP=[];function nvPort(p,q,sl){const L=NVP;const i=nvWx(p.x),j=nvWx(p.z),k=nvWk(p.y),add=(a,b,c)=>{if(nvBlk(a,b,c))return;const v=a===i&&b===j&&c>k+1,o=nvAt(_nvl,a,b,c);if(v){o.x=p.x;o.z=p.z;}L.push([o.distanceTo(p)*1.05+o.distanceTo(q),a,b,c,v]);},cl=(o,w)=>sl?nvClr(o,p,sl,w):nvClr(p,o,0,w);
  L.length=0;for(let c=-1;c<=3;c++)for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)add(i+a,j+b,k+c);for(let c=4;c<32-k;c++)add(i,j,k+c);
  for(let a=0;a<16;a++)for(const d of [3,4,5,7,9])for(let c=0;c<2;c++)add(i+Math.round(Math.sin(a*.3927)*d),j+Math.round(Math.cos(a*.3927)*d),k+c);
  L.sort((a,b)=>a[0]-b[0]);let r=null,m=1e9;for(let n=0;n<L.length&&n<90;n++){const e=L[n];if(e[0]>=m)break;const o=nvAt(_nvm,e[1],e[2],e[3]);if(e[4]){o.x=p.x;o.z=p.z;}if(!cl(o,0))continue;const c=e[0]+(cl(o,1.6)?0:cl(o,.8)?8:30);if(c<m){m=c;r=e;}}return r;}
// ---- いちばん短い道（A*）。見つからなければ null
function nvPush(f,i){let n=NV.hn++;const H=NV.hf,I=NV.hi;while(n>0){const p=n-1>>1;if(H[p]<=f)break;H[n]=H[p];I[n]=I[p];n=p;}H[n]=f;I[n]=i;}
function nvPop(){const H=NV.hf,I=NV.hi,r=I[0],m=--NV.hn;if(m>0){const f=H[m],x=I[m];let n=0;for(;;){let c=2*n+1;if(c>=m)break;if(c+1<m&&H[c+1]<H[c])c++;if(H[c]>=f)break;H[n]=H[c];I[n]=I[c];n=c;}H[n]=f;I[n]=x;}return r;}
function nvInit(){if(!NV.m){const n=NVW*NVW*32;NV.m=new Int32Array(NVS*NVS);NV.t=new Uint32Array(NVS*NVS);NV.g=new Float32Array(n);NV.p=new Uint8Array(n);NV.s=new Uint16Array(n);NV.hi=new Int32Array(16384);NV.hf=new Float32Array(16384);}
  if(!(time<NV.ex)||time<NV.ex-2.5){NV.ex=time+2;NV.id++;if(NV.wy!==MAPTYPE){NV.wy=MAPTYPE;NV.oy=-9;if(TERR.on){let m=0;for(const v of TERR.grid)if(v<m)m=v;NV.oy=Math.floor(m)-4;}}}
  if(++NV.run>32000){NV.run=1;NV.s.fill(0);}}
function nvFind(p0,p1){nvInit();NV.x0=clamp(nvWx((p0.x+p1.x)/2)-NVW/2,0,NVS-NVW);NV.z0=clamp(nvWx((p0.z+p1.z)/2)-NVW/2,0,NVS-NVW);const S=nvPort(p0,p1),E=S&&nvPort(p1,p0,1.8);NV.n=0;if(!E)return null;
  const {g,p,s,D,x0,z0}=NV,o=NV.run*2,ei=E[1],ej=E[2],ek=E[3],h=(i,j,k)=>Math.sqrt((i-ei)*(i-ei)+(j-ej)*(j-ej)+(k-ek)*(k-ek))*NVC*1.12,id=(i,j,k)=>((j-z0)*NVW+i-x0)*32+k,goal=id(ei,ej,ek);let c=id(S[1],S[2],S[3]);
  NV.hn=0;g[c]=0;s[c]=o;p[c]=255;nvPush(0,c);let ok=false,n=0;
  while(NV.hn>0&&NV.hn<16300&&n<6000){c=nvPop();if(c===goal){ok=true;break;}if(s[c]===o+1)continue;s[c]=o+1;n++;const k=c&31,q=c>>>5,i=q%NVW+x0,j=(q/NVW|0)+z0,G=g[c];
    for(let d=0;d<18;d++){const v=D[d],a=i+v[0],b=j+v[1],e=k+v[2];if(!nvIn(a,b,e))continue;const x=c+v[4],y=s[x];if(y===o+1||(nvCol(a,b)>>>e&1))continue;const w=G+v[3];if(y===o&&g[x]<=w)continue;if(v[5]>1&&(v[0]&&v[1]?(nvCol(a,j)|nvCol(i,b))>>>k&1:(nvCol(i,j)>>>e|nvCol(a,b)>>>k)&1))continue;g[x]=w;s[x]=o;p[x]=d;nvPush(w+h(a,b,e),x);}}
  NV.n=n;if(!ok)return null;const P=[];for(;;){const k=c&31,q=c>>>5;P.push(nvAt(new V3(),q%NVW+x0,(q/NVW|0)+z0,k));const d=p[c];if(d===255)break;c-=D[d][4];}P.reverse();if(E[4]){const o=P[P.length-1];o.x=p1.x;o.z=p1.z;}if(S[4]&&P.length>1){P[0].x=p0.x;P[0].z=p0.z;}return nvPull(p0,P,p1);}
// ますの列を、曲がり角だけにする。はじめと終わりは、ほんとうの場所につなぐ
function nvPull(p0,P,p1){const R=[P[0]],far=(p,a)=>nvSee(p,a,5)&&nvClr(p,a,0,1);for(let i=0;i<P.length-1;){let j=i+1;while(j+1<P.length&&nvSee(P[i],P[j+1]))j++;while(j>i+1&&!nvClr(P[i],P[j],0,.9))j=i+(j-i>>1);R.push(P[j]);i=j;}
  while(R.length>1&&far(p0,R[1]))R.shift();while(R.length>1&&far(p1,R[R.length-2]))R.pop();R.push(p1.clone());return R;}
// ---- 地底：道のまん中あたりの点（P）と、そこからまっすぐ見える、いちばん先の点の番号（F 奥へ、B 手前へ）を、作戦の読みこみのときに 1 回だけ作っておき、つないで飛ぶ
function nvTab(){const S=CAVE.smp,P=[],F=[],B=[],o=new V3();for(let i=0;i<S.length;i+=2){const q=S[i],y=q.y+Math.min(q.h*.42,7),a=P[P.length-1];let b=null;for(const [l,u] of [[0,0],[0,2.5],[2.5,1],[-2.5,1],[0,-2],[4.5,0],[-4.5,0]]){o.set(q.x-q.tz*l,y+u,q.z+q.tx*l);if(!caveOut(o.x,o.y,o.z,1.5)&&(!a||nvClr(a,o,0,1))){b=o.clone();break;}}P.push(b||new V3(q.x,y,q.z));}
  const n=P.length;for(let i=0;i<n;i++)for(const [T,g] of [[F,1],[B,-1]]){let j=i+g;while(j+g>=0&&j+g<n&&Math.abs(j-i)<14&&nvClr(P[i],P[j+g],0,1))j+=g;T[i]=clamp(j,0,n-1);}return NV.c={P,F,B,o:CAVE};}
function nvTun(p0,p1){const {P,F,B}=NV.c&&NV.c.o===CAVE?NV.c:nvTab(),n=P.length,a=Math.min(n-1,CAVE.near(p0.x,p0.z).i>>1),b=Math.min(n-1,CAVE.near(p1.x,p1.z).i>>1),g=b>=a?1:-1;let s=-1,e=-1;
  for(let i=a,k=0;k<12&&i>=0&&i<n&&g*(b-i)>=0;i+=g,k++){if(nvClr(p0,P[i],0,k?1:.5))s=i;else if(s>=0||k>3)break;}if(s<0){for(const i of [a-g,a+g,a])if(P[i]&&nvClr(p0,P[i],0,0)){s=i;break;}if(s<0)return null;}
  for(let i=b,k=0;k<12&&g*(i-s)>=0;i-=g,k++){if(nvClr(P[i],p1,1.5,.8))e=i;else if(e>=0)break;}if(e<0)e=g*(b-s)>0?b:s;
  const R=[P[s]];for(let i=s;g*(e-i)>0;){let j=(g>0?F:B)[i];if(g*(j-e)>0)j=e;R.push(P[j]);i=j;}R.push(p1.clone());return R;}
// ---- 道を探す。同じ瞬間に、同じ所から同じ敵へ撃った何発かは、1 回だけ探して使い回す
function nvPlan(p0,p1,e){const q=NV.l;if(q&&q.e===e&&q.t===time&&q.a.distanceToSquared(p0)<2.3)return q.R;const t=performance.now(),R=CAVE?nvTun(p0,p1):nvFind(p0,p1);NV.ms=performance.now()-t;NV.l={e,t:time,a:p0.clone(),R};return R;}
var NVOK=1;// 作戦の読みこみの終わりに：地図を作り直したしるしと、はじめて撃ったときに止まらないための、ためし
function nvWarm(){NV.ex=-1;NV.c=NV.l=null;const g=(x,z)=>new V3(x,floorAt(x,z)+2,z);if(CAVE){const S=CAVE.smp,n=S.length;for(const [a,b] of [[2,n-4],[n-6,4]])nvTun(g(S[a].x,S[a].z),g(S[b].x,S[b].z));}else for(const [a,b,c,d] of [[8,6,104,70],[-60,92,30,-8],[8,-90,-70,30]])nvFind(g(a,b),g(c,d));NV.ex=-1;}
const nvLen=(p,R)=>{let L=0,a=p;for(const b of R){L+=a.distanceTo(b);a=b;}return L;},nvLife=r=>Math.min(9,nvLen(r.pos,r.rt)/(r.spd*.72)+1.2);
// ---- 向きと速さを変える。道があれば、次の角へ。角では、内側へ少しだけ切りこみながら曲がる。T：敵のいる所
const nvW=(r,c)=>r.spd*(.34+.33*(1+c)); // 曲がる角度に合わせた速さ（c＝角度の cos。まっすぐなら、いつもの速さ、直角なら 7 割弱、折り返すときは 3 割）
const nvSet=(r,R)=>{r.rt=R;r.ri=0;r.nk=1;r.ro=r.pos.clone();}; // ro：道のはじまり
const nvTw=V=>clamp(V/5,10,14); // 曲がる速さ（rad/s）。角の手前で曲がり始める長さは、角の内側（壁がある側）へ 1m より深く切りこまない所まで。余りは外へふくらむ
function nvSteer(r,T,dt){const v=r.vel,V=v.length()||1,tw=nvTw(V);let A=T,lim=r.spd;
  if(r.rt){const R=r.rt,n=R.length-1;for(;;){if(r.ri>=n){A=T;break;}A=R[r.ri];const B=r.ri+1>=n?T:R[r.ri+1],a=_nv1.subVectors(A,r.pos),b=_nv2.subVectors(B,A),la=a.length(),lb=b.length(),c=la>.01&&lb>.01?clamp(a.dot(b)/(la*lb),-1,1):1,w=nvW(r,c),R0=Math.max(w,V*.8)/tw,need=Math.min(R0*Math.tan(Math.min(2.4,Math.acos(c))/2),Math.sqrt(R0*2+1))+V*.02;
      if(la<need){r.ri++;continue;}lim=Math.min(lim,Math.sqrt(w*w+300*(la-need)));break;}
    const S=r.ri>0?R[Math.min(r.ri,n)-1]:r.ro,u=_nv2.subVectors(A,S),l=u.length();if(l>4){u.divideScalar(l);A=_nvc.copy(S).addScaledVector(u,Math.min(l,Math.max(0,(r.pos.x-S.x)*u.x+(r.pos.y-S.y)*u.y+(r.pos.z-S.z)*u.z)+Math.max(6,V*.16)));}} // 角と角を結ぶ線の上の、少し先を目ざす（角を曲がったあと、早く線にもどる）
  const D=_nv1.subVectors(A,r.pos),L=D.length()||1;D.divideScalar(L);const c=clamp(v.dot(D)/V,-1,1),ph=Math.acos(c),q=Math.min(ph,(r.rt||L>14?tw:Math.max(tw,11))*dt);lim=Math.min(lim,nvW(r,c));
  if(ph>1e-3){_nv2.copy(D).addScaledVector(v,-c/V);if(_nv2.lengthSq()<1e-6)_nv2.set(0,1,0).addScaledVector(v,-v.y/(V*V));_nv2.normalize();v.multiplyScalar(Math.cos(q)/V).addScaledVector(_nv2,Math.sin(q));}else v.divideScalar(V);
  v.multiplyScalar(V<lim?Math.min(lim,V+110*dt):Math.max(lim,V-190*dt));}
// ---- ためしに飛ばす：いまの向きと速さから n コマ（1 コマ h 秒）。当たらずに行けたコマ数を返す。_nvq に、終わりの場所と、壁から 80cm より近かったコマ数（g）が残る。f：曲がり方（ふつうは道にそう）
const nvTight=p=>{for(const b of atPt(p.x,p.z))if(b.state===0&&!b.cv&&p.x>b.minX-.8&&p.x<b.maxX+.8&&p.z>b.minZ-.8&&p.z<b.maxZ+.8&&p.y<b.top+.6&&p.y>(b.y0||0)-.8)return true;return SLABS.length>0&&inSlab(p,.9);};
const _nvq={pos:new V3(),vel:new V3(),rt:null,ri:0,spd:0,g:0},_nvs=[],nvNear=p=>{_nvs.length=0;for(const q of props){const c=propPos(q);if(Math.abs(c.x-p.x)<30+q.r&&Math.abs(c.z-p.z)<30+q.r)_nvs.push(q);}};
function nvSim(r,T,n,h,f){const q=_nvq;q.pos.copy(r.pos);q.vel.copy(r.vel);q.rt=f?null:r.rt;q.ro=r.ro;q.ri=r.ri;q.spd=r.spd;q.g=0;for(let i=0;i<n;i++){if(f)f(q,T,h,i*h);else nvSteer(q,T,h);q.pos.addScaledVector(q.vel,h);if(q.pos.distanceToSquared(T)<9)return n;if(atRkt(q.pos,q.vel,h,_nvs))return i;if(i*h>.07&&nvTight(q.pos))q.g++;}return n;}
// ---- 撃ったとき。敵が見えていれば、何もしない（これまでと同じ）。見えていなければ、道を探して、はじめの向きと速さと、飛んでいられる秒数を決める
// d0：筒の向き。できるだけ筒の向きへ出てから曲がる。それで近くの壁に当たるか、遠まわりになるときは、道の向きへ寄せて、ゆっくり出す（[筒の向きの割合、速さの割合、上へ足す分] を、半秒先までためして、いちばん先へ進めた物にする）
// 壁のすぐ手前に立っているとき、筒の先が壁に付いているか、中に入っていることがある。体のまん中から見て、壁の 90cm 手前まで、撃つ場所を引っこめる
function nvBack(r){const c=VR.on?camera.position:P.pos,o=_nv1.set(c.x,r.pos.y,c.z),d=_nv2.subVectors(r.pos,o),L=d.length();if(L<.05||L>4)return;d.divideScalar(L);let h=atHitB(o,d,0,L+.9);for(const b of SLABS){const t=rayBox(o,d,b);if(t>=0&&t<h)h=t;}if(h<L+.9)r.pos.copy(o).addScaledVector(d,Math.max(0,h-.9));}
const NVD=[[1,.5,0],[.6,.45,0],[.3,.4,0],[0,.5,0],[0,.3,0],[0,.4,.8],[0,.35,2.5],[0,.3,9]];
function nvGo(r,d0){const e=r.tgt;if(!e)return false;const T=lkAt(e,_nv0),d=d0.clone().normalize();r.nc=.1;r.nk=0;if(!r.path)nvBack(r);if(nvClr(r.pos,T,1.6*e.s))return false;const R=nvPlan(r.pos,T,r.tgt);if(!R)return false;nvSet(r,R);nvNear(r.pos);
  const w=new V3().subVectors(R[0],r.pos).normalize(),bv=w.clone(),all=nvLen(r.pos,R);let bs=-1e9;for(const [k,sp,u] of NVD){const v=r.vel.copy(d).multiplyScalar(k).addScaledVector(w,1-k);if(v.lengthSq()<.02)v.copy(w);v.normalize();v.y+=u;v.setLength(r.spd*sp);
    const n=nvSim(r,T,44,.0125),q=_nvq;let S=n*2-q.g;if(n===44){let L=0;if(q.pos.distanceToSquared(T)>9){let a=q.pos;for(let i=q.ri;i<R.length;i++){L+=a.distanceTo(R[i]);a=R[i];}}S=1000+all-L-(1-k)*7-q.g*6;if(k===1&&!q.g&&L<all-9)n9=1;}
    if(S>bs){bs=S;bv.copy(v);}if(n9){n9=0;break;}}
  r.vel.copy(bv);r.life=Math.max(r.life,nvLife(r));r.hl=1e9;return true;}
let n9=0;
// ---- 飛んでいる間（1 コマに 3 回）。道があるか、敵がかくれたときだけ働いて true を返す。道を飛んでいる間は、太さ .8m であいていて、曲がる途中にも当たる物が無いときに、敵へ向かう。向かっている間は、線 1 本でふさがってから、道を探し直す
function nvTurn(r,T){const D=_nv3.subVectors(T,r.pos);if(D.dot(r.vel)>.995*D.length()*r.vel.length())return true;nvNear(r.pos);const o=r.rt;r.rt=null;const n=nvSim(r,T,28,.015);r.rt=o;return n===28;}
function nvFly(r,dt){const e=r.tgt,T=lkAt(e,_nv0);if((r.nc=(r.nc||0)-dt)<=0){r.nc=.07;const s=1.6*e.s,R=r.rt;let go=0;
    if(!R)go=!nvClr(r.pos,T,s,0);else if(nvClr(r.pos,T,s,.8)&&nvTurn(r,T)){r.rt=null;r.nk=2;}else{const n=R.length-1;if(r.ri>=n)go=!nvClr(r.pos,T,s,0);else if(r.ri+1<n&&nvClr(r.pos,R[r.ri+1],0,1))r.ri++;else go=!nvClr(r.pos,R[r.ri],0,0);} // 1 つ先の角がもう見えていれば、そちらへ。目ざす角が見えなくなったら（ふくらみすぎたとき）、探し直す
    if(go&&(r.nn=(r.nn||0)+1)<10){const R=nvPlan(r.pos,T,r.tgt);if(R){nvSet(r,R);r.life=Math.max(r.life,Math.min(5,nvLife(r)));}else r.nc=.25;}}
  if(!r.nk)return false;nvSteer(r,T,dt);return true;}
// ---- 真上に上がる物が、上がったあと敵へ曲がるとき。曲がる途中で、すぐ横の壁に当たるなら、当たらなくなるまで、まっすぐ上がりつづける
const nvBow=(q,T,h,t)=>{const V=q.vel.length();q.vel.lerp(_nv1.subVectors(T,q.pos).setLength(q.spd*1.6),Math.min(1,h*(t<.4?4.2:9))).setLength(Math.min(q.spd*1.6,Math.max(q.spd*.6,V+90*h)));}; // part_air.js の armUp と同じ曲がり方
function nvRise(r,dt){if(r.nk||r.bw)return nvFly(r,dt);const e=r.tgt,T=lkAt(e,_nv0);if(r.nc===undefined)r.nc=(rockets.indexOf(r)%6)*.017;if((r.nc-=dt)>0)return true;r.nc=.05;nvNear(r.pos);const end=r.ut>1.6;
  if(nvClr(r.pos,T,1.6*e.s,.8)&&(end||nvSim(r,T,40,.025,nvBow)===40)){r.bw=1;return false;}
  const R=nvPlan(r.pos,T,r.tgt);if(R){nvSet(r,R);if(end||nvSim(r,T,40,.015)===40){r.life=Math.max(r.life,nvLife(r));return true;}r.rt=null;r.nk=0;}if(end)r.bw=1;return !r.bw;}
// ---- 真上に上がるミサイル：上がる向き（少しばらす）を d に入れる。近くの壁や、頭の上の屋根（店の前のひさし、橋）に当たるときは、当たらない向きへ傾ける（45 度まで）。1 回の発射では、2 発目からも同じ向き。上がれない所では false（ふつうのミサイルとして飛ぶ）
const NVU={t:-1,k:0,a:0},_nvu=new V3();function nvUp(m,d,d0){nvBack({pos:m});if(NVU.t!==time){NVU.t=time;NVU.k=0;}if(NVU.k<0)return false;
  const go=(k,a,s)=>{_nvu.set(Math.sin(a)*k+rand(-s,s),1,Math.cos(a)*k+rand(-s,s)).normalize();if(!nvClr(m,_nv1.copy(m).addScaledVector(_nvu,42),0,.8))return false;d.copy(_nvu);return true;},y=Math.atan2(d0.x,d0.z);
  if(NVU.k?go(NVU.k,NVU.a,.04):go(.16*Math.hypot(d0.x,d0.z),y,.13)||go(0,0,0))return true;
  for(const k of [.16,.35,.6,1])for(let i=0;i<8;i++){const a=y+(i&1?-.785:.785)*Math.ceil(i/2);if(go(k,a,0)){NVU.k=k;NVU.a=a;return true;}}NVU.k=-1;return false;}
// ---- ロケット砲車：いつもの弧が建物に当たるときだけ、道を探して飛ぶ（VKD の弾は path で描くので、path は残しておく）
function nvArc(r){const [a,b,c,d]=r.path,e=r.tgt,p=_nv3.copy(r.pos),s=e?1.6*e.s:1,n=18;for(let i=1;i<=n;i++){const t=r.pu+(1-r.pu)*i/n,u=Math.pow(t,1.12),q=1-u,k0=q*q*q,k1=3*q*q*u,k2=3*q*u*u,k3=u*u*u;_nv2.set(a.x*k0+b.x*k1+c.x*k2+d.x*k3,a.y*k0+b.y*k1+c.y*k2+d.y*k3,a.z*k0+b.z*k1+c.z*k2+d.z*k3);if(!nvClr(p,_nv2,i===n?s:0))return false;p.copy(_nv2);}return true;}
function nvCar(r,dt){if(!r.nv){if(!r.tgt||r.tgt.dead||r.tgt.hidden||(r.nc=(r.nc||0)-dt)>0)return false;r.nc=.12;if(nvArc(r))return false;if(!(r.pu>0?nvLate(r):nvGo(r,r.vel))){if((r.nn=(r.nn||0)+1)>3)r.nc=1e9;return false;}r.nv=1;r.nn=0;r.nc=.07;}
  const e=r.tgt;if(e&&(e.dead||e.hidden))r.tgt=null;if(r.tgt)nvFly(r,dt);r.pos.addScaledVector(r.vel,dt);return true;}
function nvLate(r){const T=lkAt(r.tgt,_nv0),R=nvClr(r.pos,T,1.6*r.tgt.s)?[T.clone()]:nvPlan(r.pos,T,r.tgt);if(!R)return false;nvSet(r,R);r.life=Math.max(r.life,nvLife(r));return true;} // 弧の途中で、敵が建物のかげへ動いたとき
