# 道の上の印とふた（part_road.js）。前のマンホール・側溝・しみ・停止線は、場所の計算だけを残して、絵と置き方を新しくする
r("let WX='clear',groundMesh=null,psFn=null,gsFn=null;","let WX='clear',groundMesh=null,psFn=null,gsFn=null,rdFn=null;")
i=s.index("  const T=(W,H,draw)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');draw(x,W,H);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;};\n  const manT=");j=s.index("  const M=[],G=[],Pa=[];const XL=",i);s=s[:i]+s[j:]
i=s.index("  const put=(L,geo,mt,sz)=>{if(!L.length)return;const im=new THREE.InstancedMesh(geo,mt,L.length);L.forEach((e,i)=>{_q.setFromAxisAngle(_v1.set(0,1,0),e[2]);_p.set(e[0],groundY(e[0],e[1])+.055,e[1]);");j=s.index("  // stop lines at the arterial crossings: left-hand traffic",i);s=s[:i]+s[j:]
i=s.index("  const slT=T(64,64,(x,W)=>{x.fillStyle='#e2ddd0';");j=s.index("}\n",s.index("  put(SL,new THREE.PlaneGeometry(1,1)",i));s=s[:i]+"  if(rdFn)rdFn(M,G,Pa,SL,ok);\n"+s[j:]
