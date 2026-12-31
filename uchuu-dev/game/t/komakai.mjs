// 前に直した小さな傷が、もどっていないか（pub78）
//   影　　　：夜の三人称で、自分の前の地面に黒い三角の影が出る（頭の灯りの光の筋が影を落とす）
//   電柱　　：高架道路の下の電柱の頭が、道路の上へ突き出る
//   階段　　：高架道路の階段と歩道橋で、うしろのカメラが階段の下へもぐって、画面がまっ黒になる
//   ロケット：隊員のロケット弾が、すぐそばの手すりや壁で破裂する（高架道路の上から、下の敵をねらわせる）
// ML=1 NODRAW=1 LAZY=1 SEED=7 node soloph_run.mjs ./komakai.mjs   （ML は 0・1・5・7。UA=pc で PC、K=影,電柱,階段,ロケット で選ぶ、PAGE=前の版.html、V=1 で例。1 つ約 30 秒）。「全部 OK」なら通過。電柱が高架の下にあるのは、住宅地と港（ML=0,7）
const {p,ev,S,errs}=X,E=process.env,K=(E.K||'影,電柱,階段,ロケット').split(',');let NG=0;
const J=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:JSON.stringify(r);},s).then(r=>r&&JSON.parse(r)),ck=(ok,t)=>{if(!ok)NG++;console.log((ok?'OK':'NG')+' '+t);};
await J(`(()=>{renderer.setAnimationLoop(null);G.pending=[];for(const e of enemies)e.dead=true;enemies=[];P.invuln=1e9;FPV=false;window.STEP=(n,f)=>{for(let i=0;i<n;i++){if(f)f();frame(lastT+1000/30);if(frame.err){const e=frame.err;frame.err=null;throw e;}}return n;};return 1;})()`);
console.log(`作戦${+(E.ML||1)+1} ${await J('MAPTYPE')} 種${E.SEED||'-'} ${E.UA||'スマホ'} ${E.PAGE||''}`);
if(K.includes('影')){const r=await J(`(()=>{setLamps(true);const a=LAMPS.length,b=LAMPS.filter(o=>o.b.castShadow).length;setLamps(false);return [a,b];})()`);ck(r[0]>0&&!r[1],`頭の灯り ${r[0]} 個のうち、光の筋が影を落とす物 ${r[1]}`);}
if(K.includes('電柱')){const r=await J(`(()=>{const h=KO().hw,L=BK.pole.items.filter(i=>i.x>h.xa&&i.x<h.xb&&i.z>h.z0&&i.z<h.z1),T=BK.pole.base;T.computeBoundingBox();const m=T.boundingBox.max.y;return {n:L.length,up:L.filter(i=>i.s*m>h.H-.8).length,all:BK.pole.items.length,low:BK.pole.items.filter(i=>i.s<1&&!L.includes(i)).length};})()`);ck(!r.up&&!r.low,r.n?`高架の下の電柱 ${r.n} 本（街の全部で ${r.all}）のうち、道路の板にとどく物 ${r.up}、ほかの所で低くした物 ${r.low}`:`この街の高架の下に、電柱は無い（街の全部で ${r.all}、低くした物 ${r.low}）`);}
if(K.includes('階段')){const r=await J(`(()=>{const R={b:0,n:0,un:0,min:99,ex:[]},pr=mulberry32(5),c=camera.position;for(const b of bridges){const Q=b.plats;if(!b.alive||b.vst||!Q||Q.length<8)continue;R.b++;
   for(let i=0;i<Q.length;i+=2)for(let k=0;k<12;k++){const q=Q[i];P.pos.set((q.minX+q.maxX)/2+(pr()-.5)*Math.min(1,q.maxX-q.minX-.8),q.top,(q.minZ+q.maxZ)/2);P.floorY=q.top;P.vel.set(0,0,0);P.yaw=k*.5236+(pr()-.5)*.3;P.pitch=-.35+pr()*.6;camOff.v=undefined;for(let j=0;j<3;j++)updateCamera(1);R.n++;R.min=Math.min(R.min,Math.hypot(c.x-P.pos.x,c.y-P.pos.y-2.6,c.z-P.pos.z));
    // 自分の足もとからカメラまで、つながった段をたどって、カメラがその下にいたら傷
    let g=q.top,bad=false;for(let s=0;s<=1;s+=.02){const x=P.pos.x+(c.x-P.pos.x)*s,z=P.pos.z+(c.z-P.pos.z)*s,y=P.pos.y+2.6+(c.y-P.pos.y-2.6)*s;let m=1.1,h=null;for(const w of Q)if(x>w.minX&&x<w.maxX&&z>=w.minZ&&z<=w.maxZ&&Math.abs(w.top-g)<m){m=Math.abs(w.top-g);h=w.top;}if(h===null)continue;g=h;bad=y<h-.05;if(bad)break;}
    if(bad){R.un++;if(R.ex.length<6)R.ex.push([P.pos.x,P.pos.y,P.pos.z,P.yaw,P.pitch].map(v=>+v.toFixed(2)).join());}}}return R;})()`);
 ck(r.b>0&&!r.un,`階段 ${r.b} つ、${r.n} 回のうち、カメラが階段の下にもぐった ${r.un}（自分の頭からカメラまで、いちばん近いとき ${r.min.toFixed(1)}m）`);if(E.V)for(const e of r.ex)console.log('     ',e);}
if(K.includes('ロケット')){const r=await J(`(()=>{const h=KO().hw,Z=[h.ZS[1]-40,h.ZS[1]+60],R={n:0,near:0,hit:0,ex:[]},ex0=explode;let NOW=null;G.state='playing';
   // 撃った所は、rockets に入った瞬間の場所。破裂した所は、explode に渡った場所（どちらも、1 コマの動きの分のずれが無い）
   rockets.push=function(q){if(q.ally){q.o0=q.pos.clone();R.n++;}return Array.prototype.push.call(this,q);};
   explode=function(p,B,d,src){if(src==='ally'){let q=null,m=9;for(const w of rockets)if(w.o0&&!w.dn){const l=w.pos.distanceTo(p);if(l<m){m=l;q=w;}}if(q){q.dn=1;const l=q.o0.distanceTo(p);let e=99;for(const w of enemies)if(!w.dead){const n=enemySpheres(w,sphBuf);for(let k=0;k<n;k++)e=Math.min(e,sphBuf[k].c.distanceTo(p)-sphBuf[k].r);}
     if(l<13.5&&e>1){R.near++;const v=q.vel.clone().normalize(),c=rayWorld(q.o0,v,.1,30);if(R.ex.length<6)R.ex.push([q.o0,p].map(w=>w.toArray().map(a=>+a.toFixed(1)).join()).join(' → ')+' '+l.toFixed(1)+'m（線で調べると '+c.kind+' '+c.t.toFixed(1)+'m）');}else R.hit++;}}return ex0.call(this,p,B,d,src);};
   for(const z0 of Z){P.pos.set(h.cx+1,h.H+.05,z0);P.vel.set(0,0,0);P.yaw=Math.PI/2;npcs.forEach((n,i)=>{n.wait=false;n.alive=true;n.hp=n.maxhp=1e9;n.wpn='rl';n.pos.set(h.cx+(i%2?1.6:-1.2),h.H+.05,z0-4+i*2);n.vel.set(0,0,0);n.floor=h.H;n.fireCd=.2;});
   for(let j=0;j<12;j++){const e=spawnEnemy('ant',h.cx+(j%2?1:-1)*(34+j*2),z0+(j-6)*5);e.aggro=true;e.hp=e.maxhp=1e9;}
   for(let i=0;i<360;i++){G.pending=[];for(const e of enemies)if(!e.dead){e.vel.x=e.vel.z=0;e.hold=1;}P.hp=P.maxhp;P.pos.set(h.cx+1,h.H+.05,z0);STEP(1);}
   for(const e of enemies)e.dead=true;enemies=[];for(const q of rockets)scene.remove(q.mesh);rockets.length=0;}explode=ex0;delete rockets.push;return R;})()`);
 ck(r.n>3&&!r.near,`隊員のロケット弾 ${r.n} 発のうち、撃った所から 13.5m までの、敵でない物で破裂した ${r.near}（敵に当たったか、先まで飛んだ ${r.hit}）`);if(E.V)for(const e of r.ex)console.log('     ',e);}
const er=[...new Set(errs)].filter(e=>!/ERR_FAILED/.test(e));if(er.length)NG++;console.log(NG?`NG ${NG}`:'全部 OK','エラー',er.slice(0,3).join('\n').slice(0,900));errs.length=0;
