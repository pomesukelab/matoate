// 構える（aim.mjs）と投げる（toss.mjs）の試験の道具：72 コマ/秒の時計で進め、手と頭を決めた場所に置く
// 描く命令だけを捨てて、速く進める（DRAW=1 で描く。絵を撮るとき）
const {ev,S}=X;
export async function begin(ml){
  if(!process.env.DRAW)await ev(()=>{for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[k]=()=>{};});
  // 作戦室にいる間に、手に持つ物を読み終えておく（遊ぶときと同じ。読み終わる前に出撃すると、あとで計算式が作られる）
  await ev(async([m,lo])=>{const v=__vr;v.save.owned=v.ARSENAL.map(w=>w.id);v.save.loadout=lo;v.VRS.help=false;const g=v.ev_('fpGun'),K=lo.map(k=>v.fpKey(v.wstat(k))).filter(Boolean);K.forEach(k=>g(k));for(let i=0;i<300&&!K.every(k=>(v.FPR.cache.get(k)||{}).ok);i++)await new Promise(r=>setTimeout(r,200));v.VRstart(m);},[ml,(process.env.LO||'HR0,TH0').split(',')]);
  for(let i=0;i<120;i++){await S(500);if(await ev(()=>__vr.G.state==='playing'&&!__vr.VR.loading))break;}
  await ev(()=>{const v=__vr,s=v.VR.s,raf=s.requestAnimationFrame.bind(s),V=v.P.pos.constructor,Q=v.VR.hq.constructor,E=v.VR.rig.rotation.constructor;
    window.T0=performance.now();window.FN=0;s.requestAnimationFrame=cb=>raf((t,f)=>{window.FN+=1000/72;cb(window.T0+window.FN,f);}); // 1 コマを 1/72 秒として進める
    window.fr=n=>new Promise(r=>{let k=n;const f=()=>{if(--k<=0)r();else raf(f);};raf(f);});
    window.hq=(p,y,r)=>new Q().setFromEuler(new E(p||0,y||0,r||0,'YXZ'));
    window.setHead=(p,a,b)=>{const q=hq(a,b,0);dev.position.set(...p);dev.quaternion.set(q.x,q.y,q.z,q.w);};
    window.setHand=(h,p,q)=>{const c=dev.controllers[h],o=new V(h==='right'?.004:-.004,-.016,.05).applyQuaternion(q);c.position.set(p.x-o.x,p.y-o.y,p.z-o.z);c.quaternion.set(q.x,q.y,q.z,q.w);}; // エミュレーターの、握りと指す向きのずれを打ち消す
    window.btn1=(h,b,v)=>dev.controllers[h].updateButtonValue(b,v);
    window.calm=()=>{for(const e of v.enemies)e.pos.x+=600;v.P.hp=v.P.maxhp=1e6;};
    window.setW=async k=>{const W=v.W;W.slots[0]=k;W.st[0]=v.wstat(k);W.ammo[0]=W.st[0].mag;W.reloadT[0]=0;W.fireCd=0;W.cur=0;for(let i=0;i<900;i++){await fr(1);if(v.FPR.key===k.replace(/\d+$/,'')&&v.FPR.cur){await fr(3);prog();return true;}}return false;}; // 作戦中に別の武器を出すのは試験だけ（遊ぶときは、持っていく 2 つを出撃の前に描いておく）。ここで作られた計算式は数えない
    // 操作中に作られた計算式（シェーダー）を数える。Quest では、1 つ作るたびに画面が一瞬止まる
    {const g=v.renderer.getContext(),o=g.linkProgram;let n=0;g.linkProgram=function(...a){n++;return o.apply(this,a);};window.PG=new Set(v.renderer.info.programs);
      window.prog=()=>{const R=v.renderer,nw=R.info.programs.filter(p=>!PG.has(p)),who=new Set(),k=n;n=0;PG=new Set(R.info.programs);if(nw.length)v.scene.traverse(x=>{for(const m of [].concat(x.material||[])){const q=R.properties.get(m);if(nw.includes(q.currentProgram))who.add(m.type+' '+x.type+' 順'+x.renderOrder+' ['+Object.keys(x.geometry.attributes)+']');}});return k?{n:k,who:[...who].slice(0,4)}:null;};}
    window.V3=V;setHead([0,1.2,0],0,0);calm();});
  for(let i=0;i<8;i++){await ev(async()=>{await fr(20);});if(!await ev(()=>prog()))break;} // 出撃直後に作られる分は数えない
}
