# 地底（part_cave.js）：前の床・壁・飾りの代わりに、cvBuild で作る
r("\n/* ---------- Loop ---------- */\n","\n"+open('part_cave.js',encoding='utf-8').read()+"\n/* ---------- Loop ---------- */\n")
i=s.index("  // floor strip\n  const COLS=HQN?40:18,rows=S.length;"); j=s.index("  // radar outline of the tunnel walls\n",i); s=s[:i]+"  cvBuild(C);\n"+s[j:]
r("if(CAVE){const k=clamp(-P.pos.y/80,0,1);hemi.intensity=.58*(1-.3*k);}","if(CAVE){const k=clamp(-P.pos.y/80,0,1);hemi.intensity=.58*(1-.3*k);cvFrame();}")
