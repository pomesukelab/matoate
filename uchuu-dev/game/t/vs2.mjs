// 日なたの交差点に並べて撮る
const {ev,cam}=X;await ev(()=>{const v=__vr;let i=0;for(const k in CARS){const r=CARS[k].root;r.visible=true;i++;}CARS.scout.root.position.set(4.2,0,12.5);CARS.scout.root.rotation.y=.5;CARS.apc.root.position.set(9.8,0,8.2);CARS.apc.root.rotation.y=.42;CARS.mlrs.root.position.set(15.6,0,3.8);CARS.mlrs.root.rotation.y=.36;v.VEH.list[0].pos.set(200,0,200);for(const n of v.npcs)n.m.root.position.y=-50;v.player_.visible=false;});
await cam('vs_0',[9.5,2.4,24.5],[9.6,1.2,8],46);
