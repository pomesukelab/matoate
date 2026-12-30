# 建物が崩れる音と、瓦礫が落ちる音（part_gare.js）をゲームにつなぐ。patch.py から読み込む
r("  rumble(x,z){nz({","  rumble(x,z,b){if(b&&grFall(x,z,b))return;nz({")
r("b.state=1;b.t=0;sfx.rumble((b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2);","b.state=1;b.t=0;sfx.rumble((b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2,b);",2) # 自分の画面と、相方の画面
r("sfx.rumble(br.c.x,br.c.z)","sfx.rumble(br.c.x,br.c.z,br)",2)
# 爆発：軽い小石の音を消し、あとに降る土と砂利を足す
r("  boomAt(p,k){if(playAt(","  boomAt(p,k){grBoom(p,k||1);if(playAt(")
r("then(b=>{if(!b)return;SFX.buf[k]=b;","then(b=>{if(!b)return;if(k==='boom0'||k==='boom1')grClean(b);SFX.buf[k]=b;")
# かけら：材料（pl）と、ひとつ前の落ちる速さ（pv）を覚える
r("life:rand(38,50),mass:b.mass,rb:null};","life:rand(38,50),mass:b.mass,rb:null,pl:plain|0,pv:0};")
r("  for(const d of debris){const b=d.body;\n    _p.set(","  GR.tk=Math.min(5,GR.tk+dt*10);for(const d of debris){const b=d.body,vy=b.velocity.y;if(d.pv<-2.6&&vy-d.pv>2.6)grHit(d,b.position,-d.pv);d.pv=vy;\n    _p.set(")
