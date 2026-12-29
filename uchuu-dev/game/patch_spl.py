# 敵に当たったときのしぶきを本物らしくする（part_spl.js）。patch.py の最後に読み込む
# ---- 前のしぶき（橙色の丸い点の集まり）を外す
i=s.index("function bleed(e,p,dir,n,big){\n");j=s.index("function floorAt(x,z){",i);assert j-i<1300;s=s[:i]+s[j:]
r("const blood=new PSys(1400,{size:1.25,grav:26,drag:.5});\n","")
r("goo.update(dt);blood.update(dt);","goo.update(dt);")
r("goo.clear();blood.clear();","goo.clear();")
r("  syncEnemyMeshes(time);trDraw(dt);","  syncEnemyMeshes(time);trDraw(dt);sbDraw(dt);")
r("tracers.length=0;trClear();","tracers.length=0;trClear();sbClear();")
# 銃の強さで量を変える。狙撃銃は多く、うしろ側へも抜ける。かたい殻ではね返ったときは、火花と殻のかけらだけ
r("if(ric)for(let i=0;i<5;i++)sparks.emit(hp.x,hp.y,hp.z,rand(-6,6)-d.x*4,rand(2,7),rand(-6,6)-d.z*4,rand(.15,.3),1,.95,.7);\n          else{bleed(hit.obj,hp,d,pel>1?5:14,false);",
  "if(ric)sbRic(hit.obj,hp,d,pel>1?.45:.8);\n          else{const S=w.model==='sr',N=pel>1?5:S?30:w.model==='hmg'?24:14;bleed(hit.obj,hp,d,N,false);if(S)sbExit(hit.obj,hp,d,26);")
r("if(RND$()<(pel>1?.12:.3))fluidSplash(hit.obj,hp,d);}","}")
r("if(ric)sparks.emit(hp.x,hp.y,hp.z,rand(-4,4),rand(2,5),rand(-4,4),.2,1,.95,.7);\n    else bleed(hit.obj,hp,d,4,false);","if(ric)sbRic(hit.obj,hp,d,.45);\n    else bleed(hit.obj,hp,d,4,false);")
# 飛んでいく脚から、体液が糸を引いて落ちる
r("    if(g.trail>0){g.trail-=dt;if(RND$()<.5&&b.velocity.norm2()>9)blood.emit(b.position.x,b.position.y,b.position.z,rand(-1,1),rand(0,1),rand(-1,1),rand(.3,.6),g.blood[0],g.blood[1],g.blood[2]);}\n","")
r("gb.blood=bc;if(dry)gb.trail=0;}","if(!dry){const v=gb.body.velocity;sbAdd(_v1.x,_v1.y,_v1.z,v.x,v.y,v.z,.9*e.s**.5,SBC[e.type]||SBC.ant,1,1.1,2);}}")
# たおしたとき：弾の強さで量を変える
r("bleed(e,c,dir,e.type==='queen'?90:40,true);","bleed(e,c,dir,e.type==='queen'?90:force<2?16:Math.min(64,34+force*2.4),true);")
# ---- 地面と壁のしみ：前の平らな円の絵をやめて、part_spl.js の stFloor と stWall にする（こげ跡の splat はそのまま）
i=s.index("// fluid thrown from a wound onto whatever is behind the bug\n");j=s.index("let decT=0;",i);assert j-i<900;s=s[:i]+s[j:]
r("const DECH=decalMesh('hole'),DECF=decalMesh('fluid');","const DECH=decalMesh('hole');");r("for(const D of [DECH,DECF])","for(const D of [DECH])",2)
r("splat(e.pos.x+rand(-2,2),floorAt(e.pos.x,e.pos.z),e.pos.z+rand(-2,2),rand(4,7)*e.s*.6,BLOODC[e.type]||BLOODC.ant);","")
r("e.pos.set(e.cp.x,e.cp.y-1.2*e.s,e.cp.z);if(b.velocity.norm2()>49)","e.pos.set(e.cp.x,e.cp.y-1.2*e.s,e.cp.z);if(!e.stn&&e.dT0-e.deathT>.7)stRest(e);if(b.velocity.norm2()>49)")
# 爆発（ロケット、手榴弾、主砲、機関砲）で傷ついた敵からも出す。二人プレイでは、相方の弾が当たった所にも
r("    hurtEnemy(e,dmg*(.35+.65*f),dir,8+14*f,true);\n","    hurtEnemy(e,dmg*(.35+.65*f),dir,8+14*f,true);if(!over&&!e.dead&&f>.3&&dmg>20)sbBlast(e,p,f);\n")
r("trMate(RP.ws,o,d,hit.t);","trMate(RP.ws,o,d,hit.t);if(hit.kind==='enemy'&&!hit.obj.dead)bleed(hit.obj,o.clone().addScaledVector(d,hit.t),d,10,false);")
r("addTracer(o,o.clone().addScaledVector(d,hit.t),TRL.MG);mgKick(T,m);","addTracer(o,o.clone().addScaledVector(d,hit.t),TRL.MG);if(hit.kind==='enemy'&&!hit.obj.dead)bleed(hit.obj,o.clone().addScaledVector(d,hit.t),d,20,false);mgKick(T,m);")
# ---- こげ跡：かたい丸を重ねた絵を、まん中から外へのびる、すすの絵にする。道の線や交差点の板（同じくすける物）のあとに描いて、かくれないようにする
i=s.index("const splatMesh=(()=>{const [c,x]=cv(128,128);x.fillStyle='#fff';\n");j=s.index("  const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);\n  const a=new THREE.InstancedBufferAttribute(new Float32Array(SPLATN),1)",i);assert j-i<700
s=s[:i]+"""const splatMesh=(()=>{const N=192,[c,x]=cv(N,N),d=x.createImageData(N,N),h=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v);},f=t=>t*t*(3-2*t),
    n=(a,b)=>{const i=Math.floor(a),j=Math.floor(b),u=f(a-i),v=f(b-j);return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v;};
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const X=(i+.5)/N*2-1,Y=(j+.5)/N*2-1,r=Math.hypot(X,Y),q=r||1,S=n(X/q*7+9,Y/q*7+r*1.5+9)*.65+n(X/q*17+40,Y/q*17+r*2+40)*.35,F=n(X*9+70,Y*9+70)*.6+n(X*23+90,Y*23+90)*.4,e=clamp((1-r*(.86+.9*(S-.35)))/.62,0,1),o=(j*N+i)*4;
    d.data[o]=d.data[o+1]=d.data[o+2]=255;d.data[o+3]=255*Math.min(1,f(e)*1.5)*(.70+.30*F)*(.82+.18*clamp(r/.3,0,1))*clamp((1-r)*8,0,1);}
  x.putImageData(d,0,0);
"""+s[j:]
r("_p.set(x,y+.03,z);_s.set(size,1,size);_m.compose(_p,_q,_s);\n  splatMesh","_p.set(x,y+.06,z);_s.set(size,1,size);_m.compose(_p,_q,_s);\n  splatMesh")
r("  const m=inst(g,mat,SPLATN);\n  return m;})();","  const m=inst(g,mat,SPLATN);m.renderOrder=1;\n  return m;})();")
r("polygonOffset:true,polygonOffsetFactor:-3,opacity:.85","polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6,opacity:.85")
