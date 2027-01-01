// レーダーの印の試験。スマホと PC（radarph.mjs）と、VR（radar.mjs）で同じ物を使う。J＝ページの中で式を動かす、ok(名前, よいか, 数字)
// 見る物：敵の点の場所、物資の印が敵の点より小さいか、敵が物資より上に描かれるか、車両が正しい場所と向きに出るか、遠い車両がふちの敵にかくれないか、
//   自分が乗っている車両、作戦の範囲の赤い線（描くのを省いたときと、いつも描いたときが同じ絵か）
// 敵や物資は、試験の間だけ空にして、終わったら元にもどす
export async function radMarks(J,ok){
 await J(`(()=>{const K={en:enemies,np:npcs,pk:pickups,vl:VEH.list.slice(),vs:VST.list.slice(),on:AIR.on,gun:AIR.gun,tu:ARM.turs,mi:ARM.mines,cur:VEH.cur,p:P.pos.clone(),yaw:P.yaw,m:M26.on},x=VR.on?VRrad.x:rctx0,M=window.RDM_={K,x,k:122/110};
  M.clr=()=>{enemies=[];npcs=[];pickups=[];VEH.list.length=0;VST.list.length=0;AIR.on=[];AIR.gun=[];ARM.turs=[];ARM.mines=[];M26.on=false;VEH.cur=null;P.pos.set(3,K.p.y,-6);};
  M.end=()=>{M.clr();enemies=K.en;npcs=K.np;pickups=K.pk;VEH.list.push(...K.vl);VST.list.push(...K.vs);AIR.on=K.on;AIR.gun=K.gun;ARM.turs=K.tu;ARM.mines=K.mi;M26.on=K.m;VEH.cur=K.cur;P.pos.copy(K.p);P.yaw=K.yaw;drawRadar(x);};
  M.img=(yaw,f)=>{P.yaw=yaw||0;(f||drawRadar)(x);return x.getImageData(0,0,256,256).data;};
  // 2 枚のちがう所：点の一覧（まん中から）、数、まん中、幅
  M.df=(a,b)=>{const S=[];let X=0,Y=0,q=[256,256,-1,-1];for(let i=0;i<65536;i++){const k=i*4;if(Math.abs(a[k]-b[k])+Math.abs(a[k+1]-b[k+1])+Math.abs(a[k+2]-b[k+2])+Math.abs(a[k+3]-b[k+3])>150){const u=i%256,v=i>>8;X+=u;Y+=v;S.push([u-127.5,v-127.5]);q=[Math.min(q[0],u),Math.min(q[1],v),Math.max(q[2],u),Math.max(q[3],v)];}}const n=S.length;return {S,n,x:n?X/n-127.5:0,y:n?Y/n-127.5:0,w:n?Math.max(q[2]-q[0],q[3]-q[1])+1:0};};
  // 場所の答え：上が見ている向き、右が見ている人の右手（drawRadar とは別に計算する）
  M.uv=(yaw,X,Z)=>{const a=X-P.pos.x,b=Z-P.pos.z;return [M.k*(-a*Math.cos(yaw)+b*Math.sin(yaw)),-M.k*(a*Math.sin(yaw)+b*Math.cos(yaw))];};
  M.go=(yaw,b,d)=>[P.pos.x+Math.sin(yaw-b)*d,P.pos.z+Math.cos(yaw-b)*d]; // 見ている向きから右回りに b、遠さ d
  M.foe=(X,Z,t)=>({type:t||'ant',pos:{x:X,z:Z},dead:false});M.item=(X,Z,k,b)=>({m:{position:{x:X,z:Z}},kind:k,big:!!b});M.veh=(kind,X,Z,yaw)=>{const v={kind,pos:{x:X,y:0,z:Z},yaw,dead:false};VTanks.set(v,{});M.vt.push(v);return v;};M.vt=[];return 1;})()`);
 try{
  // 敵の点と物資の大きさ、場所、重なり
  const a=await J(`(()=>{const M=RDM_,R={foe:0,er:0,it:{},far:{},un:0,n:0};M.clr();
   for(const yaw of [0,.9,2.4,-1.7]){const o=M.img(yaw);for(let i=0;i<6;i++){const [X,Z]=M.go(yaw,i*1.05+.2,34+i*9);enemies=[M.foe(X,Z)];const im=M.img(yaw),d=M.df(o,im),t=M.uv(yaw,X,Z);R.er=Math.max(R.er,Math.hypot(d.x-t[0],d.y-t[1]));R.foe=Math.max(R.foe,d.w);R.fn=Math.max(R.fn||0,d.n);
     for(const [k,b] of [['heal',0],['heal',1],['armor',0],['armor',1],['weapon',0]]){pickups=[M.item(X,Z,k,b)];const u=M.img(yaw);let c=0;for(let q=0;q<u.length;q++)if(Math.abs(u[q]-im[q])>12)c++;if(c)R.un++;R.n++; // 敵の下に物資を置いても、絵が変わらない（敵の点だけが見える）
      enemies=[];const e=M.df(o,M.img(yaw));enemies=[M.foe(X,Z)];const n=k+(b?'（大）':'');R.it[n]=Math.max(R.it[n]||0,e.w);R.er=Math.max(R.er,Math.hypot(e.x-t[0],e.y-t[1]));R.an=Math.max(R.an||0,e.n);}pickups=[];enemies=[];}}return R;})()`);
  ok('⑥ 物資の印が、敵の点より小さい',Object.values(a.it).every(w=>w<=a.foe*.86)&&a.an<=a.fn*.75,`敵の点の幅 ${a.foe}、物資 ${JSON.stringify(a.it)}（256 の絵の点）、広さは敵の ${(a.an/a.fn*100).toFixed(0)}% まで`);
  ok('⑥ 敵と物資の場所',a.er<1.3,`いちばん大きなずれ ${(a.er*110/122).toFixed(1)}m`);
  ok('⑥ 敵の点は、物資より上に描かれる',a.un===0,`物資が見えた ${a.un}/${a.n}`);
  // 車両：形を、上向きの見本と比べる
  const v=await J(`(()=>{const M=RDM_,R={lo:1,bad:[],n:0,sz:{},up:{}};M.clr();const near=(A,B)=>{let c=0;for(const p of A){let h=false;for(const q of B)if(Math.abs(p[0]-q[0])<1.3&&Math.abs(p[1]-q[1])<1.3){h=true;break;}if(h)c++;}return c/(A.length||1);};
   for(const kind of ['tank','scout','apc','mlrs']){const o0=M.img(0);VEH.list.push(M.veh(kind,P.pos.x,P.pos.z+60,0));const d0=M.df(o0,M.img(0)),t0=[0,-60*M.k],A=d0.S.map(p=>[p[0]-t0[0],p[1]-t0[1]]);VEH.list.length=0;R.sz[kind]=d0.w;
    const row=f=>{const L=A.filter(f).map(p=>p[0]);return L.length?Math.max(...L)-Math.min(...L)+1:0;},y0=Math.min(...A.map(p=>p[1])),y1=Math.max(...A.map(p=>p[1]));R.up[kind]=[row(p=>p[1]<y0+2),row(p=>p[1]>y1-2)]; // 前のはしの幅、後ろのはしの幅
    for(const yaw of [0,1.3,-2.2])for(let i=0;i<6;i++){const y=yaw+i*1.05,[X,Z]=M.go(yaw,i*.9-1,28+i*12),o=M.img(yaw);VEH.list.push(M.veh(kind,X,Z,y));const d=M.df(o,M.img(yaw)),t=M.uv(yaw,X,Z),f=M.uv(yaw,X+Math.sin(y)*20,Z+Math.cos(y)*20),q=Math.atan2(f[0]-t[0],-(f[1]-t[1])),c=Math.cos(q),s=Math.sin(q),B=A.map(p=>[p[0]*c-p[1]*s,p[0]*s+p[1]*c]),D=d.S.map(p=>[p[0]-t[0],p[1]-t[1]]),m=Math.min(near(D,B),near(B,D));VEH.list.length=0;R.n++;R.lo=Math.min(R.lo,m);if(m<.9)R.bad.push([kind,+yaw.toFixed(1),i,+m.toFixed(2)]);}}return R;})()`);
  ok('⑦ 車両が、正しい場所と向きに出る（4 種類 × 見る向き 3 × 車体の向き 6）',!v.bad.length&&['tank','scout','apc'].every(k=>v.up[k][0]<v.up[k][1]),`形の合う割合は ${(v.lo*100).toFixed(0)}% から、長さ ${JSON.stringify(v.sz)}（256 の絵の点）、前と後ろの幅 ${JSON.stringify(v.up)} ${v.bad.length?JSON.stringify(v.bad.slice(0,4)):''}`);
  // 遠い車両：ふちの内側に出る。同じ向きなら 1 台だけ。ふちの敵にかくれない。こわれた車両は出ない
  const w=await J(`(()=>{const M=RDM_,R={};M.clr();const o=M.img(.4),far=(b,d,k)=>{const [X,Z]=M.go(.4,b,d);VEH.list.push(M.veh(k||'tank',X,Z,.4));},cy=()=>{const u=M.img(.4);let c=0;for(let i=0;i<65536;i++)if(u[i*4]<130&&u[i*4+1]>170&&u[i*4+2]>200&&u[i*4+3]>200)c++;return c;};
   far(.7,170);const d=M.df(o,M.img(.4));R.one=d.n;R.r=Math.max(...d.S.map(p=>Math.hypot(p[0],p[1])));R.c=cy();for(const q of [175,190,230])far(.7+(q%3)*.02,q,'scout');R.same=M.df(o,M.img(.4)).n;
   VEH.list.length=1;for(let i=0;i<24;i++){const [X,Z]=M.go(.4,.7+(i-12)*.035,150+i*3);enemies.push(M.foe(X,Z));}R.hid=cy()/R.c;enemies=[];VEH.list.length=0;for(const b of [0,1.6,3.1,-1.6])far(b,190);R.four=M.df(o,M.img(.4)).n;for(const v of VEH.list)v.dead=true;R.dead=M.df(o,M.img(.4)).n;VEH.list.length=0;return R;})()`);
  ok('⑧ 遠い車両は、ふちの内側に 1 つずつ',w.r<124&&w.r>95&&w.same<w.one*1.25&&w.four>w.one*3&&w.dead===0,`ふちまでの割合 ${(w.r/122).toFixed(2)}、同じ向きに 4 台で ${(w.same/w.one).toFixed(2)} 台分、4 つの向きで ${(w.four/w.one).toFixed(2)} 台分、こわれた車両 ${w.dead}`);
  ok('⑧ 遠い車両が、ふちの敵にかくれない',w.hid>.7,`敵 24 体が同じ向きにいても、${(w.hid*100).toFixed(0)}% 見える`);
  // 自分が乗っている車両
  const m=await J(`(()=>{const M=RDM_,R=[];M.clr();const b=k=>k<.2;for(const [yaw,y] of [[0,0],[0,1.57],[.8,-.6],[2,3.4]]){const v=M.veh('tank',P.pos.x,P.pos.z,y);VEH.list.push(v);const o=M.img(yaw),n0=VR.on?VRrad.me.scale.x:1;VEH.cur=v;const u=M.img(yaw),n1=VR.on?VRrad.me.scale.x:.7;VEH.cur=null;VEH.list.length=0;
     // 砲の先：水色の点のうち、まん中からいちばん遠い所
     let far=[0,0,0];for(let i=0;i<65536;i++)if(u[i*4]<130&&u[i*4+1]>170&&u[i*4+2]>200&&u[i*4+3]>200){const a=i%256-127.5,c=(i>>8)-127.5,r=Math.hypot(a,c);if(r<30&&r>far[2])far=[a,c,r];}const f=M.uv(yaw,P.pos.x+Math.sin(y)*20,P.pos.z+Math.cos(y)*20),e=Math.abs(wrapPi(Math.atan2(far[0],-far[1])-Math.atan2(f[0],-f[1])));R.push([+(e*57.3).toFixed(0),+far[2].toFixed(0),n0,n1]);}return R;})()`);
  ok('⑨ 自分が乗っている車両は、まん中に車体の向きで出る',m.every(q=>q[0]<12&&q[1]>12&&q[2]===1&&q[3]===.7),`砲の向きのずれ ${m.map(q=>q[0]).join('・')} 度`);
  // 支援の飛行機、自動の銃、地雷、相方
  const s=await J(`(()=>{const M=RDM_,R={};M.clr();const o=M.img(0),[X,Z]=M.go(0,.6,50),q=n=>{const d=M.df(o,M.img(0)),t=M.uv(0,X,Z);R[n]=[d.n,+Math.hypot(d.x-t[0],d.y-t[1]).toFixed(1)];};AIR.gun=[{p:{x:X,z:Z},ya:.3}];q('ガンシップ');AIR.gun=[];AIR.on=[{t:9,T0:4,x:P.pos.x+30,z:P.pos.z-40,yaw:1,pl:[{p:{x:X,z:Z}}]}];q('支援の飛行機');AIR.on=[{t:1,T0:4,x:X,z:Z,yaw:1,pl:[]}];q('呼んだ所');AIR.on=[];ARM.turs=[{x:X,z:Z,yaw:.4,hy:.4}];q('自動の銃');ARM.turs=[];ARM.mines=[{x:X,z:Z}];q('地雷');ARM.mines=[];npcs=[{alive:true,pos:{x:X,z:Z}}];q('隊員');npcs=[{alive:true,wait:true,pos:{x:X,z:Z}}];q('待っている分隊');npcs=[];return R;})()`);
  ok('⑩ ほかの印の場所',Object.values(s).every(q=>q[0]>8&&q[1]<3),JSON.stringify(s));
  // 作戦の範囲の線：省いたときと、いつも描いたときが、同じ絵か
  const e=await J(`(()=>{const M=RDM_,B=BOUNDS;if(CW.D||B.path)return null;M.clr();const src=drawRadar.toString(),re=/if\\(rdEdge\\(range\\+3\\)(\\|\\|M\\d+B\\.up)*\\)/;if(!re.test(src))return {no:1};const all=eval('('+src.replace(re,'if(true)')+')');let q=11;const r=()=>{q=(q*16807)%2147483647;return q/2147483647;},R={n:0,bad:0,on:0,mx:0};
   for(let i=0;i<240;i++){const c=i%6,w=B.x1-B.x0,h=B.z1-B.z0;P.pos.x=c===0?B.x0+r()*130:c===1?B.x1-r()*130:c>3?B.x0+w*(.2+r()*.6):B.x0+r()*w;P.pos.z=c===2?B.z0+r()*130:c===3?B.z1-r()*130:c>3?B.z0+h*(.2+r()*.6):B.z0+r()*h;const y=r()*6.283,a=M.img(y),b=M.img(y,all);let m=0;for(let k=0;k<a.length;k++)m=Math.max(m,Math.abs(a[k]-b[k]));R.n++;R.mx=Math.max(R.mx,m);if(m>3)R.bad++;if(rdEdge(113))R.on++;}return R;})()`);
  if(e)ok('⑪ 作戦の範囲の赤い線を、近いときだけ描いても同じ絵',!e.no&&!e.bad&&e.on>30&&e.on<e.n,`ちがう ${e.bad}/${e.n}（線が入る ${e.on}、いちばん大きな差 ${e.mx}）`);
 }finally{await J('(()=>{for(const v of RDM_.vt)VTanks.delete(v);RDM_.end();delete window.RDM_;return 1;})()');}
}
