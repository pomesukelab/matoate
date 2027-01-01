// ================= ロケット弾の狙い：照準の所へ飛ばす =================
// 「ロケットランチャーやインフェルノなどの武器を使用しているとき、急に狙いより上に発射するようになることがあります」と言われて直した
// 三人称の照準の線は、自分の所では、足から 4.3m 上を通っている。ロケット弾は、それより 2.9m 低い筒の先から、「照準の先にある物」へ向けて撃つ
// だから、照準の先の物が近いほど、上向きに飛び出す（10m 先なら 16 度、4m 先なら 36 度）。その物に弾が当たれば正しいが、当たらない物だと、そのまま空へ飛んでいく
// 前は、照準が次の物に重なった瞬間に、そうなっていた（森では 3 発に 1 発、街では 5〜14%）
//  1. 木、街灯、電柱、標識、塀など（bk）、死がい、飛び散っているかけら：ロケット弾は通りぬけるのに、照準はそこで止まっていた → ロケット弾の狙いでは数えない（HM.rk）
//  2. 森と渓谷の地面：60m 先の地面の高さで距離を出していたので、何も無い空中を「地面」としていた → 地面に当たる所を、道すじをたどって探す（nrGnd。自分の銃の弾も同じ。隊員の弾は前のまま）
//  3. 頭のすぐ上の、軒や屋根のはし → 高くて近すぎる物は数えず、その先にある物をねらう（nrHit）
//  4. 敵の脚や触角、屋根のはし：見えている形が、弾の当たりの玉や箱からはみ出している → 見えている形にも当たる（nrFoe、atRkt）
//  5. インフェルノ：いつも 4.6 度上へ撃っていて、照準の線より、40m 先で 2.1m、60m 先で 2.4m 上を通っていた → 照準の所をちょうど通る弧で撃つ（nrDir。Quest も同じ）
// 向きを、敵や建物のほうへ寄せることはしない（自動エイムは入れない決まり）。決めるのは、照準の線の上の、どこをねらうかだけ
// ---- 照準の先で、ロケット弾が当たる物。rayAim と同じ形で返す。o,d：照準の線、m：筒の先
const NR_UP=Math.cos(40*Math.PI/180),NR_HI=1.2,NR_LOB=12,NR_SKY=70; // 筒の先から見て、照準の向きより 40 度をこえて外れていて、筒より 1.2m をこえて高い物は、ねらわない（およそ、3.5m 先までの、頭の上の物）
function nrHit(w,o,d,m){const b=w.range+camOff.dist;let a=camOff.dist*.9;HM.rk=1;try{for(let i=0;i<5;i++){const h=rayAim(o,d,a,b);if(!h.kind)break;if(h.kind==='enemy'||h.kind==='nu')return h; // 敵と山の主は、見えている所へそのまま撃つ
    const x=o.x+d.x*h.t-m.x,y=o.y+d.y*h.t-m.y,z=o.z+d.z*h.t-m.z;if(y<NR_HI||x*d.x+y*d.y+z*d.z>=Math.hypot(x,y,z)*NR_UP)return h;a=h.t+.3;}}finally{HM.rk=0;}
  return {t:w.grav&&w.grav<NR_LOB?Math.min(b,camOff.dist+NR_SKY):b,kind:null,obj:null,n:null};} // 照準の先に何も無いとき：まっすぐ飛ぶ弾は、射程の端。ゆるく落ちる弾は、70m 先で照準の線にもどる弧（射程の端に合わせると、途中で線の 2.4m 上を通り、飛んでいる敵の上をこえる）
const nrMove=p=>!!p.body&&p.body.sleepState!==2&&p.body.velocity.norm2()>1; // 飛び散っているところの、かけらや車
// ---- 飛び出す向き。v：筒の先からねらう所まで（書きかえて、長さ 1 にする）。落ちる弾は、ねらう所をちょうど通る弧で撃つ
// てき弾のように大きく落ちる弾は、上へ向けるのは 4.6 度まで（前と同じ。12m より先へは、ねらった所の手前に落ちるので、自分で上をねらう）
function nrDir(w,v){const g=w.grav,x=Math.hypot(v.x,v.z);if(!g||x<.5)return v.normalize();
  const s=(w.speed||78)**2,D=s*s-g*(g*x*x+2*v.y*s),u=v.y+.08*v.length(),y=D>0?(s-Math.sqrt(D))/g:1e9;v.y=g<NR_LOB?(y<1e9?y:u):Math.min(y,u);return v.normalize();}
// ---- 自分のロケット弾が、照準を合わせた敵 r.fe の、見えている体に当たったか（当たりの玉の外に出ている脚や触角。part_hm.js の形）
const _nrO=new V3(),_nrD=new V3();
function nrFoe(r,h){const e=r.fe,L=r.vel.length()*h;if(!e||e.dead||L<1e-5)return false;_nrD.copy(r.vel).normalize();_nrO.copy(r.pos).addScaledVector(_nrD,-L-.05);return hmRay(e,_nrO,_nrD,0,L+.3)>=0;}
// ---- 飛んでいる弾が、いまの動き（p：いまの場所、v：速さ、h：時間）で、箱 b に当たったか。前は、いまの場所が箱の中にあるときだけ当たりにしていたので、建物のかどや、うすい板を、1 回の動き（.5〜.8m）で通りこしていた。pad：箱を広げる分（いまの場所だけに使う）
function nrBox(b,p,v,h,y0,pad){if(p.x>b.minX-pad&&p.x<b.maxX+pad&&p.z>b.minZ-pad&&p.z<b.maxZ+pad&&p.y<b.top+pad&&p.y>y0-pad)return true;const L=v.length()*h;if(L<.05||p.x<b.minX-L||p.x>b.maxX+L||p.z<b.minZ-L||p.z>b.maxZ+L||p.y>b.top+L||p.y<y0-L)return false;
  _nrD.copy(v).multiplyScalar(h/L);_nrO.copy(p).addScaledVector(_nrD,-L);const t=rayBox(_nrO,_nrD,b);return t>=0&&t<=L;}
function nrSlab(p,v,h){for(const s of SLABS)if(nrBox(s,p,v,h,s.y0,.2))return true;return false;}
// ---- 地面に当たる所までの長さ。a から b までに無ければ b。平らな街は式だけで出る。地下道のある街は、地下道の四角の中だけ、森と渓谷は、道すじをたどる
// 森と渓谷は、いちばん急な斜面（NG.s）でも行きすぎない長さずつ進むので、地面から高い所では大きく進む。小さな起伏のために、短くても 30cm（急ながけのある地形では、平らな所の低い線も、この短い歩みで 160m 先まで調べる）
const NG={g:null,s:0,h:0};
function nrSlope(){const g=TERR.grid,n=TERR.n;let s=0,h=-1e9;for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const o=j*n+i,a=g[o],u=g[o+1]-a,v=g[o+n]-a;if(a>h)h=a;const q=u*u+v*v;if(q>s)s=q;}NG.g=g;NG.s=Math.sqrt(s)/TERR.cell*1.15+.02;NG.h=h+.01;}
function nrGnd(o,d,a,b){
  if(TERR.on){if(NG.g!==TERR.grid)nrSlope();const f=TERR.f,H=t=>o.y+d.y*t-f(o.x+d.x*t,o.z+d.z*t),k=NG.s*Math.hypot(d.x,d.z)-d.y;if(k<1e-4)return b;
    let t=a,e=b;if(d.y>1e-6)e=Math.min(b,(NG.h-o.y)/d.y);else if(d.y<-1e-6)t=Math.max(a,(NG.h-o.y)/d.y);if(t>=e)return b;
    let h=H(t);if(h<=0){t+=.6;h=H(t);if(h<=0)return d.y<0?Math.min(b,a+.01):b;} // 始まりが、地面のすぐ下のとき
    for(let i=0;i<900&&t<e;i++){let n=Math.min(e,t+Math.max(h/k,.3)),q=H(n);if(q>0&&h+q<k*(n-t)*.98)for(let c=1;c<4;c++){const m=t+(n-t)*c/4,w=H(m);if(w<=0){n=m;q=w;break;}} // すれすれの所は、歩の間に細い高まりがあるかもしれない
      if(q<=0){let u=t,v=n;for(let c=0;c<7;c++){const m=(u+v)/2;if(H(m)<=0)v=m;else u=m;}return v;}t=n;h=q;}
    return b;}
  let t=a;if(o.y+d.y*a>0){if(d.y>-1e-4)return b;t=-o.y/d.y;if(t>=b||!DIPS.length||groundY(o.x+d.x*t,o.z+d.z*t)>-.02)return Math.min(t,b);}
  else if(!DIPS.length||groundY(o.x+d.x*a,o.z+d.z*a)>=o.y+d.y*a)return DIPS.length&&o.y+d.y*a<-.3?Math.min(b,a+.01):b; // 地下道の横の土の中から始まるときは、そこで当たる
  for(let p=t;;){const n=Math.min(b,p+.5),y=o.y+d.y*n;if(groundY(o.x+d.x*n,o.z+d.z*n)>=y){if(y>=0&&d.y>=0)return b;let u=p,v=n;for(let c=0;c<6;c++){const m=(u+v)/2;if(groundY(o.x+d.x*m,o.z+d.z*m)>=o.y+d.y*m)v=m;else u=m;}return v;}if(n>=b||y>0&&d.y>=0)return b;p=n;}}
