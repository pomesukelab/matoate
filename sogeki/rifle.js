// 銃：架空の狙撃銃。z=0 が接眼レンズの後ろ端、-z が銃口。y=0 は銃身の中心
import * as T from './three.min.js';
import {at,box,merge,TEX} from './world.js';
const {PI,sin,cos}=Math;
export const SY=.078;                               // スコープの中心の高さ
export const PIVOT=new T.Vector3(0,-.02,-.56);      // 二脚の付け根。ここを中心に向きが変わる
const lathe=(pr,n=32)=>{const g=new T.LatheGeometry(pr.map(p=>new T.Vector2(Math.max(p[1],.0001),p[0])),n);g.rotateX(-PI/2);return g;};   // [前への距離, 半径]
const cyl=(r,l,x,y,z,ax='z',n=20,r2=r)=>at(new T.CylinderGeometry(r2,r,l,n),x,y,z,ax==='z'?-PI/2:0,0,ax==='x'?PI/2:0);
function ext(pts,w,b=.003,holes=[]){                // 横から見た形 [z,y] を幅 w に押し出す
  const s=new T.Shape(pts.map(p=>new T.Vector2(-p[0],p[1])));for(const h of holes)s.holes.push(new T.Path(h.map(p=>new T.Vector2(-p[0],p[1]))));
  const g=new T.ExtrudeGeometry(s,{depth:w-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:2,curveSegments:6});g.translate(0,0,-(w-2*b)/2);g.rotateY(PI/2);return g;}
const oct=(w,h,L,c,z,y)=>{const s=new T.Shape([[-w+c,-h],[w-c,-h],[w,-h+c],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c],[-w,-h+c]].map(p=>new T.Vector2(...p)));const g=new T.ExtrudeGeometry(s,{depth:L,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelOffset:-.002,bevelSegments:1});g.translate(0,y,z);return g;};
export function buildRifle(){
  const nm=(s)=>({normalMap:TEX.grit_n,normalScale:new T.Vector2(s,s)});
  const tan=new T.MeshStandardMaterial({color:0x9a8160,roughness:.62,metalness:.05,...nm(.9)}),blk=new T.MeshStandardMaterial({color:0x202123,roughness:.42,metalness:.75,...nm(.5)}),
    pol=new T.MeshStandardMaterial({color:0x26272a,roughness:.78,metalness:0,...nm(1.3)}),stl=new T.MeshStandardMaterial({color:0x8d8f90,roughness:.28,metalness:1,...nm(.3)}),mark=new T.MeshStandardMaterial({color:0xe8e8e0,roughness:.8});
  const g=new T.Group(),A=[],B=[],P=[],S=[],Mk=[];
  // 銃身と制退器
  B.push(lathe([[.16,0],[.16,.0165],[.3,.0165],[.36,.0135],[.95,.0115],[.95,0]]));
  B.push(lathe([[.945,0],[.945,.0125],[.95,.018],[.975,.0185],[.977,.0145],[.987,.0145],[.989,.0185],[1.004,.0185],[1.006,.0145],[1.016,.0145],[1.018,.0185],[1.036,.0185],[1.04,.016],[1.04,.006],[1.03,.005]]));
  for(const z of[.982,1.011])B.push(at(box(.046,.02,.004),0,0,-z-.008),at(box(.046,.02,.004),0,0,-z+.008));
  // 機関部とレール
  A.push(oct(.019,.021,.235,.008,-.225,0));
  B.push(at(box(.021,.007,.30),0,.0285,-.11));for(let i=0;i<29;i++)B.push(at(box(.0212,.0036,.0054),0,.0335,-.255+i*.0103));
  B.push(at(box(.003,.017,.075),.0205,.004,-.09));                                      // 排きょう口
  // 本体（骨組み）
  A.push(ext([[.03,-.022],[.03,-.052],[.0,-.062],[-.045,-.062],[-.05,-.07],[-.135,-.07],[-.16,-.05],[-.24,-.046],[-.24,-.016],[.0,-.016]],.044,.004));
  // 前の握り（8 角形、放熱の穴に見える溝）
  A.push(oct(.0265,.029,.40,.011,-.64,-.003));
  for(let i=0;i<8;i++)for(const s of[-1,1]){P.push(at(box(.0012,.0095,.034),s*.0267,.004,-.28-i*.045));P.push(at(box(.0012,.007,.034),s*.0215,.0235,-.28-i*.045,0,0,s*-.78));}
  for(let i=0;i<8;i++)P.push(at(box(.0095,.0012,.034),0,.0262,-.28-i*.045));
  B.push(at(box(.02,.006,.12),0,-.035,-.565));for(let i=0;i<11;i++)B.push(at(box(.0205,.004,.0056),0,-.0395,-.62+i*.0106));
  // 弾倉、引き金、握り
  P.push(ext([[-.062,-.06],[-.066,-.135],[-.126,-.128],[-.128,-.06]],.03,.003));P.push(ext([[-.06,-.132],[-.06,-.142],[-.13,-.135],[-.13,-.126]],.035,.002));
  B.push(ext([[.018,-.06],[.012,-.1],[-.035,-.1],[-.05,-.066],[-.044,-.064],[-.033,-.094],[.007,-.094],[.012,-.06]],.013,.0015));
  S.push(ext([[-.012,-.058],[-.016,-.075],[-.010,-.09],[-.014,-.0905],[-.021,-.075],[-.018,-.058]],.008,.001));
  P.push(ext([[.034,-.052],[.052,-.085],[.066,-.135],[.075,-.162],[.034,-.168],[.026,-.14],[.018,-.1],[.006,-.07],[.004,-.056]],.031,.009));
  // 銃床（穴あき）、ほお当て、肩当て
  A.push(ext([[.02,.012],[.09,.012],[.30,.006],[.305,-.115],[.27,-.128],[.2,-.09],[.12,-.062],[.03,-.05]],.034,.005,[[[.12,-.012],[.255,-.016],[.258,-.075],[.2,-.062],[.13,-.045]]]));
  P.push(oct(.021,.0125,.155,.0085,.115,.031));for(const z of[.15,.23])S.push(cyl(.005,.03,0,.012,z,'y'));
  P.push(ext([[.306,.02],[.327,.016],[.333,-.05],[.327,-.125],[.306,-.128]],.038,.006));for(const y of[-.0,-.09])S.push(cyl(.004,.025,0,y,.3,'z'));
  for(const s of[-1,1])for(const [z,y] of[[.0,-.035],[-.17,-.034],[-.23,-.03],[.285,-.1]])S.push(cyl(.0042,.0015,s*(z>.2?.0172:.0223),y,z,'x',12));
  B.push(at(new T.TorusGeometry(.009,.002,6,16),.024,-.05,.24,0,PI/2));
  // 二脚
  P.push(at(box(.036,.022,.035),0,-.052,-.56));for(const s of[-1,1]){const an=.42*s;const leg=(r,l,o,a)=>{const G=new T.CylinderGeometry(r,r,l,12);G.translate(0,-o,0);G.rotateZ(an);G.rotateX(.12);G.translate(s*.016,-.056,-.56);a.push(G);};leg(.0075,.1,.05,P);leg(.0052,.09,.135,S);leg(.0095,.018,.186,P);}
  // スコープ
  const o=[];o.push(lathe([[-.0,.0205],[-.0,.0235],[.004,.0245],[.05,.0245],[.054,.0232],[.075,.0225],[.09,.017],[.13,.017],[.134,.0215],[.172,.0215],[.176,.017],[.235,.017],[.285,.0295],[.345,.0295],[.35,.0288],[.35,.0265],[.338,.0262]],44));
  for(let i=0;i<26;i++){const a=i/26*2*PI;o.push(at(box(.0026,.0018,.036),sin(a)*.0246,cos(a)*.0246,-.028,0,0,-a));}
  o.push(at(box(.006,.012,.01),.0,.0285,-.028));o.forEach(q=>B.push(at(q,0,SY,0)));
  for(const z of[-.112,-.2])B.push(at(oct(.0145,.0165,.022,.004,z,0),0,.0475,0),at(new T.TorusGeometry(.0195,.0045,8,28),0,SY,z+.005),at(new T.TorusGeometry(.0195,.0045,8,28),0,SY,z+.014)),[-1,1].forEach(s=>S.push(cyl(.003,.007,s*.0235,SY,z+.01,'y',8)));
  // 調整つまみ（上下、左右）。回るので別の部品
  const knob=()=>{const k=[],v=[];k.push(at(lathe([[0,.0135],[.004,.0148],[.006,.0165],[.022,.0165],[.0235,.0155],[.0235,0]],36),0,0,0,PI/2));for(let i=0;i<36;i++){const a=i/36*2*PI;k.push(at(box(.0012,.011,.0012),sin(a)*.0166,.0155,cos(a)*.0166,0,a));}
    for(let i=0;i<40;i++){const a=i/40*2*PI;v.push(at(box(.0005,i%5?.0022:.004,.0004),sin(a)*.0163,.0075,cos(a)*.0163,0,a));}const G=new T.Group();G.add(new T.Mesh(merge(k),blk),new T.Mesh(merge(v),mark));return G;};
  g.elev=knob();g.elev.position.set(0,SY+.0195,-.153);g.wind=knob();g.wind.rotation.z=-PI/2;g.wind.position.set(.0195,SY,-.153);g.add(g.elev,g.wind);
  Mk.push(at(box(.0008,.004,.0006),0,SY+.0205,-.1365));
  B.push(cyl(.0145,.012,-.021,SY,-.153,'x'));
  // 遊底（撃つたびに後ろへ動く）
  const bg=[cyl(.0098,.12,0,.004,-.085),cyl(.0135,.03,0,.004,.022),cyl(.0045,.052,.034,-.012,.012,'x',12)],kn=[at(new T.SphereGeometry(.0115,16,12),.062,-.027,.012),cyl(.0062,.02,.0555,-.021,.012,'x',12)];at(bg[2],0,0,0);
  g.bolt=new T.Group();g.bolt.add(new T.Mesh(merge(bg),stl),new T.Mesh(merge(kn),pol));g.add(g.bolt);
  for(const [l,m] of[[A,tan],[B,blk],[P,pol],[S,stl],[Mk,mark]]){const q=new T.Mesh(merge(l),m);g.add(q);}
  // 前のレンズ
  const len=new T.Mesh(new T.CircleGeometry(.0262,32),new T.MeshStandardMaterial({color:0x1b1030,roughness:.05,metalness:.9}));len.rotation.y=PI;len.position.set(0,SY,-.34);g.add(len);
  g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});
  // 接眼レンズ（スコープの映像を映す面）
  g.lens=new T.Mesh(new T.CircleGeometry(.0208,48),new T.MeshBasicMaterial({color:0x05060a}));g.lens.position.set(0,SY,-.0012);g.add(g.lens);
  return g;
}
