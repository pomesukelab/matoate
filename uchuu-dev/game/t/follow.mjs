// 隊員が、物に引っかからずについて来られるか。敵のいない街を、自分が走る（A=0 道ぞい、1 庭や建物のあいだを、ななめに。自分は物をすりぬけて進む）
// ML=0,1,5 A=0,1 SEC=70 node follow.mjs   （PAGE=前の版.html で前の版と比べる）
// A=2 は、高架道路（x=-157）の下を、右と左へ行ったり来たり。KO=1 で、壊れる大きな物（part_kowa.js）を全部こわしてから（A=2 と合わせると、落ちた高架をのりこえて行ったり来たり）
// V=1 で、止まった場所も出す。SEED= で、隊員の動きの乱数を変える
// 出す数：隊員が 20m より離れていた時間の割合、瞬間移動で追いついた回数、跳んだ回数、進もうとしているのに 1.5 秒より長く動けなかった回数
import {open} from './svlib.mjs';
const E=process.env,ms=(E.ML||'0,1').split(',').map(Number),SEC=+(E.SEC||70),AS=(E.A||'0,1').split(',').map(Number);
const T=await open('ph'),{X,ev}=T;await T.boot();
await X(`(()=>{renderer.setAnimationLoop(null);REALX.render=()=>{};})()`);
for(const m of ms)for(const A of AS){
  await X(`(()=>{let a=${+(E.SEED||1)};Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};NET.seed=null;startGame(${m});P.invuln=1e9;for(const q of enemies)if(q.body)PHYS.remove(q.body);enemies=[];G.pending=[{type:'ant',n:1,t:99999}];for(const n of npcs)if(n.wait)joinSquad(n.grp);${E.KO?'{const c=mulberry32(9);for(const K of KO().L)if(!K.st)koBreak(K,[Math.round(c()*200-100),Math.round(c()*200-100),0,0],1);}':''}})()`);
  const r=await ev(([SEC,A])=>{const v=__vr,x=v.X_,g=x("G"),P=x("P"),F=x("(t)=>frame(t)"),LT=x("()=>lastT"),np=()=>x("npcs"),gy=x("groundY"),grid=x("typeof GRIDMAP!=='undefined'&&GRIDMAP[MAPTYPE]?[ORG,PITCH,RW,GN]:null");
    const [O,Q,W]=grid||[-240,80,20],R=i=>O+Q*i+W/2,W0=A===2?[[-128,-200],[-186,-190],[-186,-150],[-128,-140],[-128,-100],[-186,-90],[-186,-50],[-128,-40],[-128,20],[-186,30],[-186,80],[-128,90]]:A?[[R(2),R(2)],[R(4),R(3)+20],[R(2)+30,R(5)],[R(5),R(5)+25],[R(3),R(2)+30],[R(5)+20,R(2)]]:[[R(3),R(3)],[R(3),R(5)],[R(5),R(5)],[R(5),R(2)],[R(2),R(2)],[R(2),R(4)],[R(4),R(4)]];
    const CV=x('CAVE');if(CV){W0.length=0;const S=CV.smp;for(let i=4;i<S.length;i+=5){const q=S[i],o=A?Math.sin(i*.35)*Math.min(q.w*.5,9):0;W0.push([q.x-q.tz*o,q.z+q.tx*o]);}} // 地下：道にそって奥へ（A=1 は、左右に大きくゆれながら）
    const W_=[];let k=1,far=0,tot=0,tp=0,hop=0,st=0,steps=0;const gh=(X,Z)=>CV?gy(X,Z):0;P.pos.set(W0[0][0],gh(W0[0][0],W0[0][1]),W0[0][1]);for(const n of np()){n.pos.set(W0[0][0]+(steps%4-1.5)*3,.1,W0[0][1]-3-(steps++/4|0)*3);n.pos.y+=gh(n.pos.x,n.pos.z);n.vel.set(0,0,0);}
    const S=new Map(),g0=g.time;let c=0;while(g.time-g0<SEC&&g.state==='playing'&&c<SEC*40){c++;const w=W0[k%W0.length],dx=w[0]-P.pos.x,dz=w[1]-P.pos.z,d=Math.hypot(dx,dz);if(d<1)k++;else{const s=Math.min(d,7/30);P.pos.x+=dx/d*s;P.pos.z+=dz/d*s;P.yaw=Math.atan2(dx,dz);}P.pos.y=gh(P.pos.x,P.pos.z);P.vel.set(0,0,0);
      const px=P.pos.x,pz=P.pos.z,B=new Map();for(const n of np())B.set(n,[n.pos.x,n.pos.z,n.vel.y,n.onGround]);F(LT()+1000/30);P.pos.set(px,gh(px,pz),pz);
      for(const n of np()){if(!n.alive)continue;const b=B.get(n);if(!b)continue;const mv=Math.hypot(n.pos.x-b[0],n.pos.z-b[1]);if(mv>5){tp++;S.delete(n);continue;}if(n.vel.y>8&&b[2]<8)hop++;const D=Math.hypot(n.pos.x-px,n.pos.z-pz);tot++;if(D>20)far++;
        const q=S.get(n)||{x:n.pos.x,z:n.pos.z,t:g.time};if(Math.hypot(n.pos.x-q.x,n.pos.z-q.z)>1||D<18){q.x=n.pos.x;q.z=n.pos.z;q.t=g.time;q.on=0;}else if(!q.on&&g.time-q.t>1.5){q.on=1;st++;W_.push([+n.pos.x.toFixed(2),+n.pos.z.toFixed(2),+n.pos.y.toFixed(1),+(px-n.pos.x).toFixed(0),+(pz-n.pos.z).toFixed(0),+x('AT.hh').toFixed(1)]);}S.set(n,q);}}
    return {W:W_,t:+(g.time-g0).toFixed(0),n:np().length,far:+(far/tot*100).toFixed(1),tp,hop,st,k};},[SEC,A]);
  console.log(`作戦${m} ${['道ぞい','庭と建物のあいだ','高架をまたいで'][A]}${E.KO?'（大きな物を全部こわして）':''} ${r.t}秒 隊員${r.n}：20m より離れていた時間 ${r.far}%、瞬間移動 ${r.tp} 回、跳んだ ${r.hop} 回、1.5 秒より長く止まった ${r.st} 回（曲がり角 ${r.k}）`);if(E.V)console.log('  止まった所 [x,z,高さ,自分への向きx,z]',r.W.map(q=>q.join(',')).join(' | '));
}
console.log('エラー',JSON.stringify([...new Set(T.errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,4)));await T.close();
