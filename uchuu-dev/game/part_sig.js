// ================= 信号が変わる =================
// 大通りの交差点の信号は、いつも同じ色だった。青 → 歩行者の点滅 → 黄 → 全部赤 → 交差する道が青、と 46 秒で一回りする。
// 灯りごとの番号を頂点に持たせておき（em.w）、計算式（patch_amb.py）が、いまの表（SIGU）を見て、付けたり消したりする。形も描く回数も変わらない。
// 時計の時刻から決めるので、二人プレイでも、だいたい同じ色になる。停電の作戦（SKD の dim）では、全部消える
// ph 0 の柱は、車の灯りと、手前（+z）を向いた歩行者の灯りが ph 0 の道の番。横（+x）を向いた歩行者の灯りは、その逆
function sigTag(g,ph){const L=[[3.4,.35,.25],[3.2,2.4,.3],[.3,3,1.6],[2.8,.3,.2],[.25,2.5,1.5]],P=g.attributes.position.array,C=g.attributes.color.array,E=g.attributes.em.array,dim=c=>c.map(v=>v*.05+.02),D=L.map(dim),near=(a,o,b)=>Math.abs(a[o]-b[0])+Math.abs(a[o+1]-b[1])+Math.abs(a[o+2]-b[2])<.006;let n=0;
  for(let i=0;i<P.length/3;i++){const lit=E[i*4]+E[i*4+1]+E[i*4+2]>.5,k=L.findIndex((c,j)=>lit?near(E,i*4,c):near(C,i*3,D[j]));if(k<0)continue;const d=k>2&&P[i*3+2]<.3?1-ph:ph;E.set(L[k],i*4);E[i*4+3]=2+d*5+k;C.set(D[k],i*3);n++;}
  g.userData.sigN=n;return g;}
function sigTick(){const t=Date.now()/1000%46,S=SIGU.value;if(SK.D&&SK.D.dim){S.fill(0);return;}for(let d=0;d<2;d++){const u=(t+46-d*23)%46,g=u<17,y=u>=17&&u<20,w=u<11||u<15&&(u*2.4%1)<.55;S[d*5]=g||y?0:1;S[d*5+1]=y?1:0;S[d*5+2]=g?1:0;S[d*5+3]=w?0:u<15?0:1;S[d*5+4]=w?1:0;}}
