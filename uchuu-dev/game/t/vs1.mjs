const {ev,cam}=X;const at=await ev(()=>{const v=__vr,t=v.VEH.list[0].pos;let i=0;for(const k in CARS){const r=CARS[k].root;r.visible=true;r.position.set(t.x+(i-1)*4.6-1,0,t.z+14+i*1.5);r.rotation.y=.0;i++;}return [t.x,t.y,t.z];});console.log(at);
await cam('vs_0',[at[0]+9,2.6,at[2]+27],[at[0]-1,1.1,at[2]+15],40);
