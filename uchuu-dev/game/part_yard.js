// ================= 住宅地の庭 =================
// 家の裏が広い芝生だけだったので、区画ごとに庭を置く。形は 6 種類（家庭菜園、物干しと花、和風、物置、子どもの庭、家のない区画の畑）で、1 種類を 1 回の描画で並べる。
// 低い物と細い物だけで、当たり判定はない（歩く所は変わらない）。絵は fp/x/gy.webp（作り方は asset/town/yard.py）、部品は家の道具（hsNew）を使う
NXF.gy=['gy','#8d8b84'];
// 絵の帯。行の番号は、家の絵（1024 行）と同じ数え方にそろえてある（絵は 512 行なので、半分の行）
Object.assign(HSS,{g:[3,253,1.6],c:[259,509,1.6],f:[515,765,1.6],l:[771,1021,1.6]});
let GYM=null,GYQ=[],GYL=null;
function gyMat(){if(GYM)return GYM;const t=nxTex('gy').value;t.encoding=THREE.sRGBEncoding;t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=MOB?2:8;return GYM=new THREE.MeshStandardMaterial({map:t,vertexColors:true,roughness:.92,metalness:0,envMapIntensity:.6});}
// 区画の座標：x は横（-6〜6）、v は道のふちからの奥行き（0〜19.4）、正面は +z。実際の区画の大きさに合わせて伸び縮みさせる
// 葉の絵は暗いので、その分だけ色を明るくする
const gyG=h=>{const c=new THREE.Color(h).convertSRGBToLinear(),l=(c.r+c.g+c.b)/3;return [c.r,c.g,c.b].map(v=>(l+(v-l)*.84)*2.5);},gyB=h=>{const c=new THREE.Color(h).convertSRGBToLinear(),l=(c.r+c.g+c.b)/3;return [c.r,c.g,c.b].map(v=>(l+(v-l)*.72)*2.0);};
const GYW=6,GYD=19.4,GYC=['#4a6b2f','#5b7a35','#3f5d2c','#6a7f3c'];
function gyNew(seed){const H=hsNew(seed),R=H.R,Y={H,R};
  Y.flat=(x0,x1,v0,v1,y,st,col,P)=>H.face((u,v)=>[u,y,-v],[0,1,0],P||[[x0,v0],[x1,v0],[x1,v1],[x0,v1]],st,hsC(col),{b:v0});
  // ふぞろいな丸い板（池、花壇、砂場）
  Y.pad=(x,v,rx,rv,y,st,col,n)=>{const P=[];n=n||9;for(let k=0;k<n;k++){const a=k/n*6.2832,r=.86+.26*R();P.push([x+Math.cos(a)*rx*r,v+Math.sin(a)*rv*r]);}Y.flat(0,0,Math.min(...P.map(p=>p[1])),0,y,st,col,P);return P;};
  Y.box=(x0,x1,v0,v1,y0,y1,col,m)=>H.box(x0,y0,-v1,x1,y1,-v0,hsC(col),m==null?55:m);
  // 丸く刈った木や草の株：下が暗く、上が明るい
  Y.bush=(x,v,r,h,col,n,y)=>{n=n||6;y=y||0;const c=Array.isArray(col)?col:gyG(col||GYC[R()*4|0]),L=[[.72,0,.42],[1,.42,.80],[.66,.84,1.12]],o=R()*6,uo=R()*6,q=L.map(([a,b])=>Array.from({length:n+1},(_,k)=>{const t=o+k/n*6.2832,j=k===n?0:1;return [t,a*r*(1+.10*Math.sin(k%n*2.4+o)),y+b*h*(1+.05*Math.cos(k%n*1.7+o))];})),
    p=([t,a,b])=>[x+Math.cos(t)*a,b,-v+Math.sin(t)*a],U=(k,b)=>[(uo+k/n*r*5)/HSW,(1019-(b*h*.7%1.5)/1.6*250)/1024];
    for(let i=0;i<2;i++)for(let k=0;k<n;k++){const t=o+(k+.5)/n*6.2832,s=[.35,.8][i],m=Math.sqrt(1-s*s);H.fan(0,[p(q[i][k+1]),p(q[i][k]),p(q[i+1][k]),p(q[i+1][k+1])],[Math.cos(t)*m,s,Math.sin(t)*m],[U(k+1,L[i][1]),U(k,L[i][1]),U(k,L[i+1][1]),U(k+1,L[i+1][1])],[hsX(c,L[i][2]),hsX(c,L[i][2]),hsX(c,L[i+1][2]),hsX(c,L[i+1][2])]);}
    const T=[x,y+h,-v],e=hsX(c,1.22),f=hsX(c,1.12);for(let k=0;k<n;k++)H.fan(0,[p(q[2][k+1]),p(q[2][k]),T],[0,1,0],[U(k+1,.84),U(k,.84),U(k+.5,1.4)],[f,f,e]);};
  Y.rock=(x,v,r,h,col)=>Y.lump(x,v,r,h,col||'#aaa79e');
  Y.lump=(x,v,r,h,col)=>{const n=5,c=hsC(col),o=R()*6,B=Array.from({length:n},(_,k)=>{const t=o+k/n*6.2832,a=r*(.8+.4*R());return [Math.cos(t)*a,Math.sin(t)*a];}),T=B.map(b=>[b[0]*.58,b[1]*.58]);for(let k=0;k<n;k++){const j=(k+1)%n,t=o+(k+.5)/n*6.2832;H.fan(0,[[x+B[j][0],0,-v+B[j][1]],[x+B[k][0],0,-v+B[k][1]],[x+T[k][0],h,-v+T[k][1]],[x+T[j][0],h,-v+T[j][1]]],[Math.cos(t)*.85,.5,Math.sin(t)*.85],[[.1,.42],[.14,.42],[.14,.40],[.1,.40]],[hsX(c,.6),hsX(c,.6),c,c]);}
    H.fan(0,T.map((b,k)=>[x+b[0],h,-v+b[1]]).reverse(),[0,1,0],T.map((b,k)=>[.1+k*.01,.41]),T.map(()=>hsX(c,1.1)));};
  Y.stone=(x,v,r)=>{const P=[],n=6,o=R()*6;for(let k=0;k<n;k++){const a=o+k/n*6.2832,q=r*(.82+.3*R());P.push([x+Math.cos(a)*q*1.2,v+Math.sin(a)*q]);}Y.flat(0,0,0,0,.045,'c',R()<.5?'#a19e96':'#8f8d87',P);};
  Y.curb=()=>{const c='#b1aea5';Y.box(-GYW,-GYW+.12,.4,GYD,0,.24,c,23);Y.box(-GYW+.12,GYW,GYD-.13,GYD-.01,0,.24,c,20);};
  // 物干し台と洗濯物
  Y.dry=(x0,x1,v,L)=>{const g='#c3c7c9';for(const x of [x0,x1]){Y.box(x-.03,x+.03,v-.03,v+.03,0,1.95,g,51);Y.box(x-.025,x+.025,v-.42,v+.42,1.74,1.79,g,63);Y.box(x-.22,x+.22,v-.22,v+.22,0,.10,'#9b988f',55);}for(const k of [-.36,.36])Y.box(x0-.25,x1+.25,v+k-.018,v+k+.018,1.79,1.826,'#d7dadb',52);
    let k=0;for(const s of [-.36,.36]){let x=x0+.12+R()*.2;for(;k<L.length;k++){const [w,l,c]=L[k];if(x+w>x1-.1){break;}const C=hsC(c),z=-(v+s),a=[x,1.80-l,z],b=[x+w,1.80-l,z];H.quad(a,b,[x+w,1.82,z],[x,1.82,z],[0,0,1],C,[.86,.86,1,1]);H.quad(b,a,[x,1.82,z],[x+w,1.82,z],[0,0,-1],C,[.86,.86,1,1]);x+=w+.09;}}};
  Y.done=()=>{const g=H.done(0);g.clearGroups();return g;};return Y;}
const GYF=[
// 0 家庭菜園：畝、支柱のトマト、小さな物置、雨水のたる
Y=>{const {R,H}=Y;Y.flat(-5.88,6,.4,4.6,.022,'g','#c4bfb2');Y.flat(-.75,.75,.1,3.6,.034,'c','#b9b5ab');for(const [x,v,r,h] of [[-4.9,.95,.42,.6],[-3.9,.9,.36,.5],[-2.9,.95,.4,.55],[3.2,.95,.4,.55],[4.3,.95,.46,.65]])Y.bush(x,v,r,h);
  Y.flat(-5.3,1.9,14.1,18.7,.026,'f','#b08d69');for(let i=0;i<4;i++){const v=14.65+i*1.15,c=hsC('#b39170');H.quad([-5.1,.03,-(v-.34)],[1.7,.03,-(v-.34)],[1.7,.2,-(v-.12)],[-5.1,.2,-(v-.12)],[0,.8,.6],c,[.8,.8,1.1,1.1]);H.quad([1.7,.03,-(v+.34)],[-5.1,.03,-(v+.34)],[-5.1,.2,-(v+.12)],[1.7,.2,-(v+.12)],[0,.8,-.6],c,[.7,.7,1.1,1.1]);H.quad([-5.1,.2,-(v-.12)],[1.7,.2,-(v-.12)],[1.7,.2,-(v+.12)],[-5.1,.2,-(v+.12)],[0,1,0],c,[1.1,1.1,1.1,1.1]);
    if(i===3)for(let x=-4.7;x<1.5;x+=.95){Y.box(x-.02,x+.02,v-.02,v+.02,.1,1.75,'#7d9a58',51);Y.bush(x,v,.27,1.25,'#4b6d33',5,.22);Y.lump(x+.2,v-.2,.07,.0,'#c4452f');}else for(let x=-4.85+R()*.2;x<1.6;x+=[.55,.75,.62][i])Y.bush(x,v,[.19,.26,.22][i],[.26,.24,.42][i],['#6f9a45','#8fb35a','#4f7a38'][i],5,.17);}
  Y.box(3.0,5.4,17.0,18.6,0,1.95,'#9fb0a8',51);Y.box(2.92,5.48,16.9,18.7,1.95,2.06,'#6e7d78',63);for(const x of [3.75,4.55])Y.box(x,x+.04,16.97,17.0,.1,1.85,'#74847e',16);H.tank(2.4,-17.5,'#4a6f8c');Y.flat(2.2,5.7,14.1,16.9,.024,'g','#bdb8ab');Y.bush(5.3,14.6,.5,.75);},
// 1 物干しと花：飛び石、花壇、縁台、洗濯物
Y=>{const {R}=Y;for(let v=.5;v<3.6;v+=.62)Y.stone((R()-.5)*.3,v,.3);const fl=['#d8748f','#e3c35a','#e9e4ea','#c65f52','#a88ac4'].map(gyB);Y.pad(-3.6,1.05,2.0,.62,.03,'f','#a3815f',10);Y.pad(3.8,1.0,1.7,.55,.03,'f','#a3815f',9);for(let k=0;k<13;k++){const l=k<7,x=l?-5.2+k*.54:2.4+(k-7)*.54;Y.bush(x,.95+R()*.25,.24,.30+R()*.15,k%2?fl[R()*5|0]:'#5b7a35',5);}
  Y.flat(-5.4,2.4,13.9,16.3,.03,'c','#c4c0b6');Y.dry(-4.9,-2.3,14.7,[[.55,.8,'#ece9e0'],[.5,.7,'#8fb0cc'],[.62,.95,'#f0eee6'],[.45,.6,'#c98a86'],[.55,.72,'#e8e4d6'],[.5,.85,'#6f86a0'],[.6,.7,'#f1efe8']]);Y.dry(-1.6,1.0,14.9,[[1.05,1.1,'#e9ecef'],[1.0,1.15,'#dfe6ee'],[.55,.7,'#d9c39a'],[.5,.8,'#7f9a77'],[.55,.65,'#eceae2']]);
  Y.pad(3.9,17.2,1.7,1.4,.03,'f','#a3815f',11);for(let k=0;k<9;k++){const a=k*2.4,q=.35+k*.13;Y.bush(3.9+Math.cos(a)*q,17.2+Math.sin(a)*q*.85,.27,.34+R()*.25,k%3===2?'#4f7a38':fl[k%5],5);}
  for(let x=-5.3;x<1.9;x+=.86)Y.bush(x,18.75,.44,.85+R()*.25,'#46632c');Y.box(3.0,4.6,14.1,14.55,.38,.44,'#9a7a58',63);for(const x of [3.1,4.42])Y.box(x,x+.08,14.15,14.5,0,.38,'#8a6b4c',51);},
// 2 和風：白い砂利、飛び石、玉づくりの植木、灯籠、池
Y=>{const {R}=Y;Y.flat(-5.88,6,.4,4.7,.022,'g','#dedace');for(let v=.45;v<4.2;v+=.6)Y.stone(Math.sin(v*1.5)*.35,v,.33);const ball=(x,v,s)=>{Y.box(x-.05*s,x+.05*s,v-.05*s,v+.05*s,0,1.5*s,'#6b5442',51);for(const [a,b,y,r] of [[-.42,.1,.62,.42],[.40,-.08,.86,.38],[-.05,.05,1.25,.46]])Y.bush(x+a*s,v+b*s,r*s,.44*s,'#4a6338',6,y*s);};
  ball(-4.4,1.4,1.05);ball(4.7,1.5,.95);Y.bush(-2.9,1.1,.5,.48,'#557034');Y.bush(-2.1,.95,.34,.34,'#6a7f3c');Y.bush(2.6,1.05,.46,.46,'#557034');Y.rock(-3.4,1.9,.3,.28);Y.rock(3.4,1.7,.34,.32);
  Y.flat(-5.88,6,13.9,GYD-.13,.022,'g','#d6d2c6');Y.pad(-1.6,16.6,2.5,1.55,.032,'c','#4a6a6c',12);Y.pad(3.6,17.0,1.9,1.5,.03,'l','#6f8a42',10);for(let k=0;k<11;k++){const a=k/11*6.2832+.2;Y.rock(-1.6+Math.cos(a)*2.55,16.6+Math.sin(a)*1.62,.26+R()*.2,.16+R()*.22,k%3?'#aaa79e':'#8f8d86');}
  for(const [r,a,b] of [[.24,0,.14],[.11,.14,.72],[.22,.72,.84],[.17,.84,1.10],[.33,1.10,1.20],[.16,1.20,1.32],[.06,1.32,1.46]])Y.box(2.0-r,2.0+r,14.8-r,14.8+r,a,b,'#a3a199',63);ball(4.3,17.3,1.5);ball(-4.9,17.9,1.15);Y.bush(2.9,18.2,.6,.55,'#557034');Y.bush(5.2,15.4,.52,.5,'#6a7f3c');for(let v=14.1;v<16;v+=.6)Y.stone(3.2+v*.05,v,.3);},
// 3 物置とコンクリート：たたき、鉢の列、薪、室外の棚
Y=>{const {R,H}=Y;Y.flat(-5.88,5.9,.3,4.6,.022,'c','#aeaba2');for(const x of [-3,0,3])Y.flat(x-.03,x+.03,.3,4.6,.03,'c','#7f7c74');Y.flat(-5.88,5.9,2.3,2.36,.03,'c','#7f7c74');for(let k=0;k<7;k++)H.pot(-5.3+k*.52,-.85,.75+R()*.4,['#8a5a3e','#6d7a80','#a89f90'][k%3]);for(let k=0;k<4;k++)H.pot(3.6+k*.58,-.85,.8+R()*.4,['#5a5f62','#8a5a3e'][k%2]);
  Y.flat(-5.88,6,14.0,GYD-.13,.022,'g','#aba79c');for(const [x0,x1,v0,h,c,d] of [[-5.3,-2.9,16.8,2.0,'#a9a698','#7d7a6e'],[-2.4,-.9,17.0,1.75,'#8f9aa2','#687178']]){Y.box(x0,x1,v0,18.8,0,h,c,51);Y.box(x0-.07,x1+.07,v0-.1,18.87,h,h+.11,d,63);for(let k=1;k<3;k++){const x=x0+(x1-x0)*k/3;Y.box(x,x+.04,v0-.03,v0,.1,h-.1,d,16);}}
  for(let j=0;j<3;j++)for(let i=0;i<6;i++){const x=.6+i*.27+(j%2)*.13;Y.box(x,x+.24,18.0,18.75,.05+j*.23,.26+j*.23,i%2?'#9a7a58':'#86684a',61);}for(const [x,v,h] of [[3.4,18.2,.3],[4.0,18.3,.52],[3.6,17.5,.26]])for(let k=0;k*.22<h;k++)Y.box(x-.28,x+.28,v-.28,v+.28,k*.22,k*.22+.19,'#3e4043',63);
  Y.dry(2.2,4.8,15.2,[[.55,.75,'#e8e8e4'],[.5,.7,'#56677d'],[.55,.8,'#ece9e2'],[.6,.62,'#b7705f'],[1.0,1.0,'#dfe3e8'],[.5,.7,'#d8cba6']]);Y.box(-1.0,.2,14.6,15.1,.40,.46,'#8a7a62',63);for(const x of [-.95,.1])Y.box(x,x+.06,14.62,15.08,0,.4,'#6f6250',51);Y.bush(5.2,18.4,.55,.9);},
// 4 子どもの庭：ぶらんこ、砂場、ビニールのプール、ボール、生け垣
Y=>{const {R,H}=Y;Y.flat(-.85,.85,.2,4.2,.03,'c','#c9b79a');for(const s of [-1,1])for(let k=0;k<4;k++)Y.bush(s*(1.7+k*1.02),.9+R()*.1,.5,.62+R()*.12,'#4a6b2f');
  const m='#d0574a',b='#4f86b5',x0=-4.8,x1=-2.0,v=16.6;for(const x of [x0,x1])for(const s of [-1,1])H.bar([x,0,-(v+s*.85)],[x,1.98,-v],.07,.07,hsC(m));Y.box(x0-.1,x1+.1,v-.035,v+.035,1.95,2.02,m,63);for(const a of [-4.2,-3.0]){for(const s of [-.2,.2])Y.box(a+s-.012,a+s+.012,v-.012,v+.012,.45,1.96,'#8e9294',51);Y.box(a-.25,a+.25,v-.11,v+.11,.42,.46,b,63);}
  Y.box(.4,2.8,16.0,18.2,0,.2,'#b08c60',23);Y.flat(.5,2.7,16.1,18.1,.205,'f','#e2d0a2');Y.box(1.2,1.45,16.6,16.85,.2,.42,'#d9b23f',55);Y.box(1.9,2.2,17.2,17.4,.2,.34,'#4f9a6b',55);
  {const n=10,c=hsC('#6fb3d6'),w=hsC('#a9dcec'),X=4.3,V=15.3,q=(k,r,y)=>[X+Math.cos(k/n*6.2832)*r,y,-V+Math.sin(k/n*6.2832)*r];for(let k=0;k<n;k++){const a=(k+.5)/n*6.2832;H.quad(q(k+1,.98,0),q(k,.98,0),q(k,1.0,.34),q(k+1,1.0,.34),[Math.cos(a),0,Math.sin(a)],k%2?c:hsC('#e8eef0'),[.75,.75,1,1]);H.quad(q(k+1,1.0,.34),q(k,1.0,.34),q(k,.84,.32),q(k+1,.84,.32),[0,1,0],hsC('#e8eef0'));}H.fan(0,Array.from({length:n},(_,k)=>q(n-k,.86,.26)),[0,1,0],Array.from({length:n},(_,k)=>[.1+k*.01,.41]),Array.from({length:n},()=>w));}
  Y.lump(-.8,15.2,.14,.24,'#d9573f');Y.lump(3.2,18.4,.13,.22,'#e8d14a');for(let x=-5.3;x<5.7;x+=.95)Y.bush(x,18.9,.5,.9+R()*.2,'#4a6b2f');},
// 5 畑（家のない区画の全部）。lo は遠くから見る形：畝と、葉の列だけ
(Y,lo)=>{const {R,H}=Y;Y.flat(-5.5,5.5,.8,18.8,.026,'f','#b08d69');const c=hsC('#b39170'),K=['#7fa64a','#7fa64a','#9cc463','#9cc463',0,'#4f7a38','#4f7a38','#4b6d33','#4b6d33',0,'#8fb35a','#8fb35a','#6f9a45','#6f9a45'];
  for(let i=0;i<14;i++){const v=1.5+i*1.27;H.quad([-5.3,.03,-(v-.38)],[5.3,.03,-(v-.38)],[5.3,.2,-(v-.13)],[-5.3,.2,-(v-.13)],[0,.8,.6],c,[.75,.75,1.1,1.1]);H.quad([5.3,.03,-(v+.38)],[-5.3,.03,-(v+.38)],[-5.3,.2,-(v+.13)],[5.3,.2,-(v+.13)],[0,.8,-.6],c,[.65,.65,1.1,1.1]);H.quad([-5.3,.2,-(v-.13)],[5.3,.2,-(v-.13)],[5.3,.2,-(v+.13)],[-5.3,.2,-(v+.13)],[0,1,0],c,[1.1,1.1,1.1,1.1]);
    if(!K[i])continue;const tall=i>6&&i<9,h=tall?1.45:[.24,.24,.2,.2,0,.42,.42,0,0,0,.2,.2,.3,.3][i],r=tall?.26:.24;
    if(lo){const g=gyG(K[i]),y=.16+h;H.quad([-5.1,.16,-(v-r)],[5.1,.16,-(v-r)],[5.1,y,-(v-r*.5)],[-5.1,y,-(v-r*.5)],[0,.5,.85],hsX(g,.42));H.quad([5.1,.16,-(v+r)],[-5.1,.16,-(v+r)],[-5.1,y,-(v+r*.5)],[5.1,y,-(v+r*.5)],[0,.5,-.85],hsX(g,.42));H.quad([-5.1,y,-(v-r*.5)],[5.1,y,-(v-r*.5)],[5.1,y,-(v+r*.5)],[-5.1,y,-(v+r*.5)],[0,1,0],hsX(g,.5));}
    else for(let x=-4.95+R()*.2;x<5.1;x+=tall?1.05:.82){if(tall)Y.box(x-.02,x+.02,v-.02,v+.02,.1,1.9,'#a08a5a',51);Y.bush(x+(R()-.5)*.1,v,r*(.85+R()*.3),h*(.85+R()*.3),K[i],5,.17);}}
  // かかし
  if(!lo){Y.box(1.18,1.24,7.8,7.86,0,1.95,'#8a6b4c',51);Y.box(.45,1.97,7.8,7.86,1.35,1.41,'#8a6b4c',63);Y.box(.62,1.80,7.76,7.90,.95,1.42,'#5f7fa6',63);Y.box(1.08,1.34,7.70,7.96,1.45,1.74,'#e6dcc4',55);Y.box(.93,1.49,7.55,8.11,1.72,1.77,'#d3b56e',63);Y.box(1.09,1.33,7.71,7.95,1.77,1.88,'#d3b56e',55);H.tank(-4.9,-18.4,'#4a6f8c');}}
];
// 庭の中の、草を生やさない所（x0,x1,v0,v1）
const GYG=[[[-5.88,6,.4,4.6],[-5.3,1.9,14.1,18.7],[2.2,5.7,14.1,18.7]],[[-5.4,2.4,13.9,16.3],[2.2,5.6,15.8,18.6],[-5.6,-1.6,.4,1.7],[2.1,5.5,.4,1.6]],[[-5.88,6,.4,4.7],[-5.88,6,13.9,19.3]],[[-5.88,5.9,.3,4.6],[-5.88,6,14,19.3]],[[-.85,.85,.2,4.2],[.4,2.8,16,18.2],[3.3,5.3,14.3,16.3]],[[-5.6,5.6,.7,18.9]]];
let GYR=[];
// 区画 1 つ分を並べる予定に入れる（suburbBlockReal が、家を建てる所と畑の所で呼ぶ）。どの庭にするかは場所だけで決める（街の乱数は使わない）
function gyAdd(x,z,yaw,sx,sz,k){const R=sgRnd(x,z,9);GYQ.push([k==null?R()*5|0:k,x,z,yaw,sx,sz,.86+.2*R()]);}
function gyDone(){const Q=GYQ;GYQ=[];GYR=[];if(!Q.length)return;const M=q=>_m.compose(_p.set(q[1],0,q[2]),_q.setFromAxisAngle(_v1.set(0,1,0),q[3]),_s.set(q[4],1,q[5]));
  for(const q of Q){const e=M(q).elements;for(const [a,b,c,d] of GYG[q[0]]){const X=[a,b].flatMap(x=>[c,d].map(v=>e[0]*x-e[8]*v+e[12])),Z=[a,b].flatMap(x=>[c,d].map(v=>e[2]*x-e[10]*v+e[14]));GYR.push([Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z)]);}}
  for(let k=0;k<GYF.length;k++){const L=Q.filter(q=>q[0]===k);if(!L.length)continue;const mk=lo=>{const Y=gyNew(900+k*17);Y.curb();GYF[k](Y,lo);return Y.done();},f=k===5,im=new THREE.InstancedMesh(mk(),gyMat(),L.length);im.frustumCulled=false;im.geometry.userData.vr=f?{d0:46,d1:95,far:360}:{d0:42,d1:75,far:130}; // 原点は道のふちなので、奥行き（19m）の分だけ遠くに取る
    L.forEach((q,i)=>{im.setMatrixAt(i,M(q));im.setColorAt(i,_col.setRGB(q[6],q[6],q[6]));});shade(im,false,true);if(twTake(im,f?{name:'畑',lo:twOn()?mk(1):null,d0:MOB?42:90,cast:false}:{name:'庭',d1:MOB?80:150,cast:false}))worldGroup.add(im);}}
// ---- 学校の校庭：白線の入った砂の地面と、ゴール、鉄棒、ジャングルジム、朝礼台、旗ざお（1 回の描画）。当たり判定はない（前のゴールの柱と同じ）
let SCHT=null;
function schTex(){if(SCHT)return SCHT;const W=1024,H=614,k=W/30,[c,x]=cv(W,H),R=mulberry32(77),L=(w,a)=>{x.lineWidth=w*k;x.strokeStyle=`rgba(240,238,230,${a})`;};x.fillStyle='#918875';x.fillRect(0,0,W,H);
  const blot=(X,Y,r,q,col,n)=>{for(let i=0;i<n;i++){const u=R()*6.283,d=Math.pow(R(),.6)*r;x.fillStyle=col+(.03+.05*R()).toFixed(3)+')';x.beginPath();x.ellipse((X+Math.cos(u)*d)*k,(Y+Math.sin(u)*d*q)*k,(.15+R()*.5)*k,(.1+R()*.35)*k,R()*3,0,7);x.fill();}};
  for(let i=0;i<26;i++)blot(R()*30,R()*18,1+R()*3,.4+R()*.6,R()<.5?'rgba(120,108,86,':'rgba(176,168,150,',60);blot(2.6,9,2.4,1,'rgba(104,92,72,',200);blot(27.4,9,2.4,1,'rgba(104,92,72,',200);blot(15,9,2,1,'rgba(110,98,78,',120);
  const oval=(m)=>{const r=(18-2*m)/2;x.beginPath();x.moveTo((m+r)*k,m*k);x.lineTo((30-m-r)*k,m*k);x.arc((30-m-r)*k,9*k,r*k,-Math.PI/2,Math.PI/2);x.lineTo((m+r)*k,(18-m)*k);x.arc((m+r)*k,9*k,r*k,Math.PI/2,Math.PI*1.5);x.closePath();x.stroke();};
  L(.07,.85);for(const m of [.7,1.7,2.7])oval(m);x.beginPath();x.moveTo(15*k,.7*k);x.lineTo(15*k,2.7*k);x.stroke();L(.07,.6);x.beginPath();x.moveTo(15*k,3.4*k);x.lineTo(15*k,14.6*k);x.stroke();x.beginPath();x.arc(15*k,9*k,2.6*k,0,7);x.stroke();for(const X of [2.2,24.6])x.strokeRect(X*k,5.6*k,3.2*k,6.8*k);
  for(let i=0;i<14000;i++){const v=R()<.5?70:190;x.fillStyle=`rgba(${v},${v*.95|0},${v*.84|0},${.05+R()*.10})`;x.fillRect(R()*W,R()*H,1+R()*2,1+R()*2);}
  for(let i=0;i<5;i++){let X=R()*W,Y=R()*H,a=R()*6;x.lineWidth=.10*k;x.strokeStyle='rgba(92,82,64,.16)';for(const o of [0,1.1*k]){let u=X+o,v=Y,b=a;x.beginPath();x.moveTo(u,v);for(let j=0;j<16;j++){b+=(j%5-2)*.05;u+=Math.cos(b)*k;v+=Math.sin(b)*k;x.lineTo(u,v);}x.stroke();}}
  return SCHT=tex(c);}
function schAdd(cx,z0){const Y=gyNew(501),B=(x0,x1,v0,v1,y0,y1,c,m)=>Y.box(x0,x1,v0,v1,y0,y1,c,m),wh='#f2f2ee',st='#a9b0b3';// v は手前（+z）へ増える向きに使う：v=-(z-(z0+22))
  for(const s of [-1,1]){const X=s*13.2,b=s*1.5;for(const v of [-2.6,2.6]){B(X-.05,X+.05,v-.05,v+.05,0,2.2,wh,51);B(Math.min(X,X+b),Math.max(X,X+b),v-.03,v+.03,0,.06,wh,52);const a=[X,2.16,-v],d=[X+b,.05,-v];Y.H.bar(a,d,.05,.05,hsC(wh));}B(X-.05,X+.05,-2.65,2.65,2.12,2.22,wh,63);B(X+b-.03,X+b+.03,-2.6,2.6,0,.06,wh,63);
    const n=hsC('#d9dcda');for(let i=1;i<9;i++){const v=-2.6+i*5.2/9;Y.H.bar([X,2.16,-v],[X+b,.05,-v],.018,.018,n);}for(let i=1;i<6;i++){const t=i/6;Y.H.bar([X+b*t,2.16*(1-t)+.05*t,2.6],[X+b*t,2.16*(1-t)+.05*t,-2.6],.018,.018,n);}}
  for(let i=0;i<4;i++){const x=6+i*1.7,h=[1.9,1.6,1.3,1.3][i];B(x-.04,x+.04,8.16,8.24,0,h+.05,'#4f86b5',51);if(i<3)B(x,x+1.7,8.18,8.22,h-.02,h+.02,st,63);}
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=-13.6+i*.8,v=6.4+j*.8;B(x-.02,x+.02,v-.02,v+.02,0,2.4,['#d0574a','#4f86b5','#d9b23f'][(i+j)%3],51);}for(let y=1;y<4;y++)for(let i=0;i<4;i++){const c=['#d9b23f','#d0574a','#4f86b5'][y%3];B(-13.6,-11.2,6.4+i*.8-.02,6.4+i*.8+.02,y*.8-.04,y*.8,c,60);B(-13.6+i*.8-.02,-13.6+i*.8+.02,6.4,8.8,y*.8-.04,y*.8,c,15);}
  B(-1.1,1.1,9.4,10.6,.92,1.0,'#b9bdbb',63);for(const x of [-1.05,1.0])for(const v of [9.45,10.5])B(x,x+.05,v,v+.05,0,.92,st,51);for(const v of [9.42,10.58])B(-1.1,1.1,v-.015,v+.015,1.7,1.74,st,63);for(let i=0;i<3;i++)B(1.1+i*.28,1.4+i*.28,9.6,10.4,.66-i*.26,.72-i*.26,'#9ea3a2',63);
  for(let i=0;i<3;i++){const x=-6.4+i*1.3;B(x-.04,x+.04,10.36,10.44,0,7.4,'#dfe2e2',51);B(x-.07,x+.07,10.33,10.47,7.4,7.52,'#d3b56e',63);}{const c=hsC('#3f7d5a'),q=[[-5.06,6.3,-10.4],[-3.5,6.1,-10.5],[-3.5,7.1,-10.5],[-5.06,7.3,-10.4]];Y.H.quad(q[0],q[1],q[2],q[3],[0,0,1],c);Y.H.quad(q[1],q[0],q[3],q[2],[0,0,-1],c);}
  const m=shade(new THREE.Mesh(Y.done(),gyMat()),true,true);m.position.set(cx,0,z0+22);worldGroup.add(m);}
// ---- 公園（都市・高層・住宅地・港）：丸い広場と 4 本の道、花壇と時計、砂場・すべり台・ぶらんこ、藤だな。2 種類で、どちらも 1 回の描画
// 前は芝生に木とベンチが散らばっているだけだった。木・ベンチ・植木鉢（当たり判定のある物）は数を変えず、広場と道の外へ置き直す（pkOut。乱数の順番も変えないので、二人プレイで同じになる）
const PKC=[16.8,16.8]; // 道のまん中（生け垣の切れ目に合わせる）
function pkOut(x,z,m){let a=x-PKC[0],b=z-PKC[1];const w=2.1+m;if(Math.abs(a)<w)a=(a<0?-1:1)*(w+Math.abs(a)*.6);if(Math.abs(b)<w)b=(b<0?-1:1)*(w+Math.abs(b)*.6);let d=Math.hypot(a,b);if(d<6.6+m){const k=(6.6+m+d*.25)/d;a*=k;b*=k;}
  for(const [cx,cz,r] of [[-8.6,-8.6,4.4],[7.9,7.9,3.4]]){const p=a-cx,q=b-cz,e=Math.hypot(p,q);if(e<r+m*.6){const k=(r+m*.6)/(e||1);a=cx+(p||.1)*k;b=cz+q*k;}}return [clamp(a+PKC[0],1.8,30.2),clamp(b+PKC[1],1.8,30.2)];}
function pkGeo(t){const Y=gyNew(610+t*13),{R,H}=Y,B=Y.box,S=t?'#a89a86':'#aaa79d',D=t?'#8a7c68':'#84827a',q=(a,b)=>[a,b];const ring=(r0,r1,y,c,n,f)=>{for(let k=0;k<n;k++){if(f&&!f(k))continue;const a=k/n*6.2832,b=(k+1)/n*6.2832;Y.flat(0,0,0,0,y,'c',c,[q(Math.cos(a)*r0,Math.sin(a)*r0),q(Math.cos(a)*r1,Math.sin(a)*r1),q(Math.cos(b)*r1,Math.sin(b)*r1),q(Math.cos(b)*r0,Math.sin(b)*r0)]);}};
  // 広場と道。地面の絵の目地の代わりに、色の帯を入れる
  ring(1.9,5.6,.05,S,20);ring(5.6,6.0,.05,D,20);ring(3.6,3.85,.058,D,20);for(const [a,b,c,d] of [[-1.7,1.7,5.7,15],[-1.7,1.7,-16.6,-5.7]]){Y.flat(a,b,c,d,.046,'c',S);Y.flat(a-.18,a,c,d,.052,'c',D);Y.flat(b,b+.18,c,d,.052,'c',D);}for(const [c,d,a,b] of [[-1.7,1.7,5.7,15],[-1.7,1.7,-16.6,-5.7]]){Y.flat(a,b,c,d,.046,'c',S);Y.flat(a,b,c-.18,c,.052,'c',D);Y.flat(a,b,d,d+.18,.052,'c',D);}
  // まん中の花壇：石のふち、土、花。t=0 は時計、t=1 は低い生け垣と石の柱
  const n=14,st=hsC('#b8b4a8'),p=(k,r,y)=>[Math.cos(k/n*6.2832)*r,y,Math.sin(k/n*6.2832)*r];for(let k=0;k<n;k++){const a=(k+.5)/n*6.2832,c=Math.cos(a),s=Math.sin(a);H.quad(p(k+1,2.05,0),p(k,2.05,0),p(k,2.0,.42),p(k+1,2.0,.42),[c,.1,s],st,[.62,.62,1,1]);H.quad(p(k+1,2.0,.42),p(k,2.0,.42),p(k,1.72,.42),p(k+1,1.72,.42),[0,1,0],hsX(st,1.08));}Y.pad(0,0,1.86,1.86,.36,'f','#a3815f',12);
  const fl=['#d8748f','#e3c35a','#e9e4ea','#c65f52','#a88ac4'].map(gyB);for(let k=0;k<13;k++){const a=k/13*6.2832;Y.bush(Math.cos(a)*1.42,Math.sin(a)*1.42,.27,.30+R()*.08,t?(k%2?fl[2]:fl[4]):(k%2?fl[0]:fl[1]),5,.36);}for(let k=0;k<7;k++){const a=k/7*6.2832+.2;Y.bush(Math.cos(a)*.82,Math.sin(a)*.82,.27,.40,t?'#4a6b2f':fl[3],5,.36);}
  if(t){Y.box(-.28,.28,-.28,.28,.3,1.5,'#b8b4a8',51);Y.box(-.36,.36,-.36,.36,1.5,1.62,'#a19e94',63);Y.bush(0,0,.46,.62,'#557034',7,1.6);}
  else{B(-.07,.07,-.07,.07,.3,3.6,'#3b4a44',51);B(-.34,.34,-.34,.34,3.6,4.28,'#3b4a44',63);const w=hsC('#f3f0e4'),k_=hsC('#26282a');for(let f=0;f<4;f++){const c=[1,0,-1,0][f],s=[0,1,0,-1][f],P=(u,y,o)=>[c*(.345+o)-s*u,y,s*(.345+o)+c*u],nn=[c,0,s],V=[];for(let k=0;k<12;k++){const a=-k/12*6.2832;V.push(P(Math.cos(a)*.27,3.94+Math.sin(a)*.27,0));}H.fan(0,V,nn,V.map((_,k)=>[.1+k*.01,.41]),V.map(()=>w));
      for(const [an,l,h] of [[1.05,.21,.014],[2.5,.15,.02]]){const x=Math.cos(an),y=Math.sin(an);H.quad(P(y*h,3.94-x*h,.006),P(-y*h,3.94+x*h,.006),P(-x*l-y*h,3.94+y*l*-1+x*h,.006),P(-x*l+y*h,3.94-y*l-x*h,.006),nn,k_);H.quad(P(-y*h,3.94+x*h,.006),P(y*h,3.94-x*h,.006),P(-x*l+y*h,3.94-y*l-x*h,.006),P(-x*l-y*h,3.94-y*l+x*h,.006),nn,k_);}}}
  // 遊具（すみ）：砂場、すべり台、ぶらんこ
  {const X=-8.6,V=8.6,m=t?'#4f86b5':'#d0574a',b=t?'#d9b23f':'#4f86b5';Y.pad(X,V,4.3,4.1,.044,'f','#c9ae86',14);B(X-3.0,X-.4,V+.5,V+3.1,.04,.24,'#b08c60',23);Y.flat(X-2.9,X-.5,V+.6,V+3.0,.245,'f','#e2d0a2');B(X-2.2,X-1.9,V+1.4,V+1.7,.24,.46,'#d9573f',55);
    const sx=X+.9,sv=V-1.2;for(const u of [0,.62])for(const w of [0,.8])B(sx+u-.03,sx+u+.03,sv+w-.03,sv+w+.03,0,w?2.35:2.35,m,51);B(sx-.05,sx+.67,sv-.05,sv+.85,1.5,1.56,'#c9ccca',63);for(const u of [0,.62])for(const y of [1.95,2.32])B(sx+u-.02,sx+u+.02,sv,sv+.8,y-.02,y+.02,m,63);for(let i=0;i<6;i++)B(sx+.02,sx+.6,sv-.55+i*.1,sv-.47+i*.1,.2+i*.24,.25+i*.24,b,63);for(const u of [0,.62])H.bar([sx+u,0,-(sv-.62)],[sx+u,1.55,-(sv)],.05,.05,hsC(m));
    const c=hsC('#d5d8d6'),a0=[sx,1.54,-(sv+.82)],a1=[sx+.62,1.54,-(sv+.82)],b0=[sx,.32,-(sv+2.9)],b1=[sx+.62,.32,-(sv+2.9)],e0=[sx,.26,-(sv+3.5)],e1=[sx+.62,.26,-(sv+3.5)];H.quad(b0,b1,a1,a0,[0,.86,-.5],c);H.quad(b1,b0,a0,a1,[0,-.86,.5],hsX(c,.5));H.quad(e0,e1,b1,b0,[0,1,0],c);for(const u of [0,.62]){H.bar([sx+u,1.54,-(sv+.82)],[sx+u,.34,-(sv+2.9)],.05,.18,hsC(b));H.bar([sx+u,.30,-(sv+2.9)],[sx+u,.26,-(sv+3.5)],.05,.18,hsC(b));}
    const w0=X-3.2,w1=X-.2,wv=V-2.2;for(const x of [w0,w1])for(const s of [-1,1])H.bar([x,0,-(wv+s*.9)],[x,2.05,-wv],.07,.07,hsC(b));B(w0-.1,w1+.1,wv-.04,wv+.04,2.02,2.10,b,63);for(const x of [w0+.8,w1-.8]){for(const s of [-.2,.2])B(x+s-.012,x+s+.012,wv-.012,wv+.012,.45,2.02,'#8e9294',51);B(x-.25,x+.25,wv-.11,wv+.11,.42,.46,m,63);}}
  // 藤だな（向かいのすみ）：柱、はり、葉と花の房、縁台
  {const X=7.9,V=-7.9,c='#8d7a64';Y.flat(X-2.4,X+2.4,V-1.9,V+1.9,.046,'c',D);for(const x of [-2,2])for(const v of [-1.5,1.5])B(X+x-.08,X+x+.08,V+v-.08,V+v+.08,0,2.35,c,51);for(const v of [-1.5,1.5])B(X-2.5,X+2.5,V+v-.06,V+v+.06,2.35,2.50,c,63);for(let i=0;i<9;i++)B(X-2.4+i*.6-.03,X-2.4+i*.6+.03,V-1.95,V+1.95,2.50,2.58,c,63);
    for(let i=0;i<5;i++)for(let j=0;j<3;j++)Y.bush(X-1.9+i*.95,V-1.15+j*1.15,.62,.30+R()*.12,'#5b7a35',6,2.52);for(let k=0;k<14;k++){const x=X-2.1+R()*4.2,v=V-1.6+R()*3.2,h=.32+R()*.22;Y.bush(x,v,.10,h,fl[4],4,2.5-h);}for(const v of [-.75,.75]){B(X-1.5,X+1.5,V+v-.2,V+v+.2,.40,.46,'#9a7a58',63);for(const x of [-1.4,1.3])B(X+x,X+x+.1,V+v-.16,V+v+.16,0,.40,'#7d6048',51);}}
  // 水飲み場、くず入れ、低い花の列
  B(5.0,5.4,3.6,4.0,.04,.82,'#a5a39b',51);B(4.94,5.46,3.54,4.06,.82,.90,'#c3c1b8',63);B(5.17,5.23,3.77,3.83,.90,1.08,'#8e9294',55);for(const [x,v,k] of [[-5.2,-3.9,'#4f7a6a'],[-5.75,-4.1,'#7d8a92']])B(x-.24,x+.24,v-.24,v+.24,.04,.86,k,55);
  for(const [x,v,dx,dv] of [[-12.5,-2.6,1,0],[4.5,-2.9,1,0],[2.7,7.5,0,1],[-2.7,-14,0,1]])for(let i=0;i<8;i++)Y.bush(x+dx*i*.72,v+dv*i*.72,.33,.34+R()*.1,i%3===1?fl[(i+t)%5]:'#4a6b2f',5);
  return Y.done();}
let PKG=[];
function pkDone(){if(!parks.length||!GRIDMAP[MAPTYPE])return;for(let t=0;t<2;t++){const L=parks.filter((_,k)=>k%2===t);if(!L.length)continue;if(!PKG[t]){PKG[t]=pkGeo(t);PKG[t].userData.keep=true;PKG[t].userData.vr={d0:45,d1:100,far:320};}const im=new THREE.InstancedMesh(PKG[t],gyMat(),L.length);im.frustumCulled=false;L.forEach(([x,z],i)=>{im.setMatrixAt(i,_m.makeTranslation(x+PKC[0],0,z+PKC[1]));im.setColorAt(i,_col.setRGB(1,1,1));});shade(im,!MOB,true);if(twTake(im,{name:'公園',d1:MOB?150:260,cast:!MOB}))worldGroup.add(im);}}
