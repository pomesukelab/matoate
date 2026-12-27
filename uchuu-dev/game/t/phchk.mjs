// スマホ：省いた計算が、全部計算し直した答えと同じか（位置、画面に入るかの判定、描く物の一覧）。NODRAW=1 node soloph_run.mjs ./phchk.mjs
const {ev,S}=X;await S(4000);
const chk=n=>ev(n=>{const v=__vr,T=v.THREE_,W=v.worldGroup_,sc=W.parent,PH=v.PH_,B=T.Object3D.prototype.updateMatrixWorld;return new Promise(ok=>{const f=T.Frustum.prototype.intersectsObject,R=v.renderer_,ren=R.render;R.render=function(s,c){ren.call(this,s,c);if(s!==sc)return;R.render=ren;try{
 const vis=new Set(PH.vis),fast=PH.fast,a=[];W.traverseVisible(o=>o!==W&&a.push([o,o.matrixWorld.elements.slice()]));
 const wo=[];sc.traverseVisible(o=>{let t=o;while(t&&t!==W)t=t.parent;if(!t&&o!==sc)wo.push([o,o.matrixWorld.elements.slice()]);}); // 街のほか（隊員、自分、敵、車両）
 const F=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));let hit=0,bad=0,badF=0,miss=0,mx=0,st=0;const std=(o)=>{const g=o.geometry;const s=new T.Sphere().copy(g.boundingSphere).applyMatrix4(o.matrixWorld);return F.intersectsSphere(s);};
 const pre=new Map();for(const [o] of a)if(o.isMesh&&o.frustumCulled&&o.geometry.boundingSphere){pre.set(o,F.intersectsObject(o));if(o.phE===PH.ep)st++;}
 for(const c of W.children)if(c.visible)B.call(c,true);
 for(const [o,e] of a){const q=o.matrixWorld.elements;let d=0;for(let i=0;i<16;i++)d=Math.max(d,Math.abs(q[i]-e[i]));if(d>0){bad++;mx=Math.max(mx,d);}let t=o;while(t.parent!==W)t=t.parent;if(o.isMesh&&!vis.has(t))miss++;}
 B.call(sc,true);let wb=0,wm=0;for(const [o,e] of wo){const q=o.matrixWorld.elements;let d=0;for(let i=0;i<16;i++)d=Math.max(d,Math.abs(q[i]-e[i]));if(d>0){wb++;wm=Math.max(wm,d);}}
 for(const [o,h] of pre){if(h)hit++;if(std(o)!==h)badF++;}
 ok(n+' 速い道 '+fast+' 見える物 '+a.length+' 位置の違い '+bad+' (最大 '+mx+') 判定 '+pre.size+'（おぼえた '+st+'、入る '+hit+'）判定の違い '+badF+' 一覧の漏れ '+miss+' 子の数 '+W.children.length+' 街のほか '+wo.length+' 位置の違い '+wb+' (最大 '+wm+')');}catch(e){ok(n+' 失敗 '+e.stack);}};});},n);
console.log(await chk('立ち止まる'));await ev(()=>{__vr.P.invuln=1e9;__vr.joy_.vy=-1;});await S(1500);console.log(await chk('走る'));
await ev(()=>{const p=__vr.P.pos;for(let i=0;i<6;i++)__vr.boom_(p.x+Math.sin(i)*9,p.y+1,p.z+Math.cos(i)*9,9,900);});await S(150);console.log(await chk('爆発の直後'));
await ev(()=>{const p=__vr.P.pos;for(const b of __vr.buildings_())if(Math.hypot(b.minX-p.x,b.minZ-p.z)<70)__vr.boom_((b.minX+b.maxX)/2,3,(b.minZ+b.maxZ)/2,14,99999);});for(let i=0;i<4;i++){await S(500);console.log(await chk('建物が崩れる'+i));}
await S(2500);console.log(await chk('崩れた後'));await ev(()=>{const t=__vr.VEH.list[0].pos;__vr.P.pos.set(t.x+3,t.y,t.z);});await S(600);await ev(()=>__vr.vehToggle_());await S(1500);console.log(await chk('車両で走る'));
