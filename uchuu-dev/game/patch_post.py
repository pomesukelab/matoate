# スマホと PC の画面の仕上げ（すき間の影、光のにじみ、光のすじ、色、ふちのなめらかさ）を軽くする。絵は前とほとんど同じで、画面を読む回数が 3 割減る
# 1 すき間の影：1 点ごとに 4×4 の行列をかけて場所を出していたのを、かけ算 2 つと割り算 1 つにする。向きの sin・cos は 1 画素に 1 回
#   奥行きは、いつも画素の真ん中で読む（pc）。前は、この絵が半分の大きさなので、ちょうど画素の境目を読んでいて、どちらの画素になるかが行ごとに変わり、斜めの平らな面に横じまの暗がりが出ていた
#   （山の主の回の patch_nushi.py が、同じ誤りを先に直している。その直しが入っていても、いなくても、ここで同じ計算式に書き直す。だから patch.py では、この一式をいちばん後に動かす）
r("pInv:{value:new THREE.Matrix4()},res:","pk:{value:new THREE.Vector4()},wk:{value:new THREE.Vector2()},res:")
i=s.index("uniform mat4 pInv;uniform vec2 res;uniform float rad,ints,pscale,frame;varying vec2 vUv;\nvec3 vp(vec2 uv){");j=s.index(" float ssr=min(rad*pscale/max(-P.z,.2),res.y*.1);\n",i)
if not 400<j-i<1000:raise SystemExit('すき間の影の計算式の形が変わっています')
s=s[:i]+"""uniform vec4 pk;uniform vec2 wk,res;uniform float rad,ints,pscale,frame;varying vec2 vUv;vec3 P,N;vec4 R;vec2 px;float r2,bs,sum;
vec2 pc(vec2 uv){return (floor(uv*res+.25)+.5)*px;}vec3 vp(vec2 uv){return vec3(uv*pk.xy+pk.zw,-1.)/(texture2D(tD,uv).x*wk.x+wk.y);}
void oc(vec2 o){vec3 v=vp(pc(vUv+vec2(dot(o,R.xy),dot(o,R.zw))))-P;float vv=dot(v,v),f=max(r2-vv,0.);sum+=f*f*max(dot(v,N)-bs,0.)/(vv+.05*r2);}
void main(){px=1./res;vec2 c=pc(vUv);if(texture2D(tD,c).x>.99999){gl_FragColor=vec4(1.,1e4,0.,1.);return;}
 P=vp(c);
 vec3 Pr=vp(c+vec2(px.x,0.)),Pl=vp(c-vec2(px.x,0.)),Pu=vp(c+vec2(0.,px.y)),Pd=vp(c-vec2(0.,px.y));
 vec3 dx=abs(Pr.z-P.z)<abs(P.z-Pl.z)?Pr-P:P-Pl;vec3 dy=abs(Pu.z-P.z)<abs(P.z-Pd.z)?Pu-P:P-Pd;N=cross(dx,dy);N/=max(length(N),1e-9);
"""+s[j:]
i=s.index(" float sum=0.;float r2=rad*rad;\n");j=s.index(" gl_FragColor=vec4(ao,-P.z,0.,1.);}`,AOU,{NS:TQ.ao});",i)
s=s[:i]+""" sum=0.;r2=rad*rad;bs=.001*-P.z;vec2 cs=vec2(cos(a0),sin(a0))*ssr;R=vec4(cs.x*px.x,-cs.y*px.x,cs.y*px.y,cs.x*px.y);
${Array.from({length:TQ.ao},(_,i)=>{const t=(i+.5)/TQ.ao,h=t*14*Math.PI;return ` oc(vec2(${(Math.cos(h)*t).toFixed(5)},${(Math.sin(h)*t).toFixed(5)}));`;}).join('\\n')}
 float ao=clamp(1.-sum*ints*1.5/(r2*float(NS)),0.,1.);
"""+s[j:]
r("AOU.pInv.value.copy(camera.projectionMatrixInverse);","{const e=camera.projectionMatrixInverse.elements;AOU.pk.value.set(2*e[0],2*e[5],e[12]-e[0],e[13]-e[5]);AOU.wk.value.set(2*e[11],e[15]-e[11]);}")
# 2 そのぼかし：11 点を読むかわりに、となり合う 2 点のまん中を 1 回で読む（5 点）
i=s.index("void main(){vec2 c=texture2D(tA,vUv).rg;float z=c.y,s=c.x,w=1.;\n");j=s.index(" gl_FragColor=vec4(s/w,z,0.,1.);}`,AOBU);",i)
s=s[:i]+"""void main(){vec2 c=texture2D(tA,vUv).rg,d=dir/res,q;float z=c.y,s=c.x,w=1.,k=1./(z*.04+.08),g;
#define T(o,a) q=texture2D(tA,vUv+d*(o)).rg;g=(a)*max(0.,1.-abs(q.y-z)*k);s+=q.x*g;w+=g;
 T(1.438,1.6365) T(-1.438,1.6365) T(3.42,.8) T(-3.42,.8)
"""+s[j:]
# 3 光のにじみを広げるとき：9 点を読むかわりに、同じ広がりになる 4 点
i=s.index("void main(){vec3 s=texture2D(t,vUv+vec2(-1.,-1.)*px).rgb+2.");j=s.index(" gl_FragColor=vec4(texture2D(tb,vUv).rgb+s/16.,1.);}`,BUU);",i)
s=s[:i]+"void main(){vec2 d=px*.7071,e=vec2(d.x,-d.y);vec3 s=texture2D(t,vUv+d).rgb+texture2D(t,vUv-d).rgb+texture2D(t,vUv+e).rgb+texture2D(t,vUv-e).rgb;\n"+s[j:].replace("s/16.,1.);}`,BUU);","s*.25+(gk>0.?texture2D(tg,vUv).rgb*gk:vec3(0.)),1.);}`,BUU);",1)
r("const BUU={t:{value:null},tb:{value:null},","const BUU={tg:{value:null},gk:{value:0},t:{value:null},tb:{value:null},")
r("const bUp=pm(`uniform sampler2D t,tb;","const bUp=pm(`uniform sampler2D t,tb,tg;uniform float gk;")
# 4 光のすじ：縮めた画面（空の目印は、すき間の影の絵の奥行き）から、縦横 4 分の 1 の大きさで作る。太陽が画面の近くにないときは作らない。
#   できた絵は、にじみの 2 段めにまぜる（なめらかに広がるので、雲の上に細かい網目が見えない。色の仕上げで読む絵も 1 枚減る）
r("rtG=mkRT(W/2,H/2,true);","rtG=mkRT(W/4,H/4,true);")
r("vec3 c=texture2D(tD,q).x>.99999?max(min(texture2D(tC,q).rgb,vec3(12.))-cut,vec3(0.)):vec3(0.);acc+=c*il;il*=.965;}","if(texture2D(tD,q).g>5e3)acc+=max(min(texture2D(tC,q).rgb,vec3(12.))-cut,vec3(0.))*il;il*=${Math.pow(.965,TQ.gr/(TQ.gr+6)).toFixed(4)};}")
r("`,GRU,{NG:TQ.gr});","`,GRU,{NG:TQ.gr+6});")
i=s.index("    let up=bd[bd.length-1];\n");j=s.index("    // light shafts\n",i);k=s.index("    // composite and FXAA\n",j)
s=s[:i]+s[j:k]+s[i:j]+s[k:]
r("GRU.tC.value=rtS.texture;GRU.tD.value=rtS.depthTexture;GRU.cut.value=.9;\n    run(grMat,rtG);","GRU.tC.value=bd[0].texture;GRU.tD.value=rtA.texture;GRU.cut.value=.9;\n    const grO=GRU.vis.value>=.005;if(grO)run(grMat,rtG);BUU.tg.value=rtG.texture;")
r("BUU.t.value=up.texture;","BUU.gk.value=grO&&i===Math.min(1,bd.length-2)?.35/G8.bloom:0;BUU.t.value=up.texture;")
r("CU.tG.value=rtG.texture;\n","\n");r("CU.grk.value=.35;","")
r(":dbg<2.5?vec4(toS(texture2D(tB,uv).rgb*.5),1.):vec4(toS(texture2D(tG,uv).rgb),1.);",":vec4(toS(texture2D(tB,uv).rgb*.5),1.);");r("tB:{value:null},tG:{value:null},ex:","tB:{value:null},ex:");r("aok:{value:.9},grk:{value:0},","aok:{value:.9},")
r("uniform sampler2D tC,tD,tAO,tB,tG;uniform float ex,bk,aok,grk,","uniform sampler2D tC,tD,tAO,tB;uniform float ex,bk,aok,")
# 5 色の仕上げ：いつも 0 の色ずれとざらつきの分をやめる（同じ画素を 3 回読んでいた）。空の見分けは、すき間の影の絵の奥行きを使う。明るさをいっしょに書いておき、6 で使う
r("vec2 uv=vUv,cc=uv-.5;vec2 o=cc*dot(cc,cc)*ca;\n vec3 col=vec3(texture2D(tC,uv-o).r,texture2D(tC,uv).g,texture2D(tC,uv+o).b);","vec2 uv=vUv,cc=uv-.5;vec3 col=texture2D(tC,uv).rgb,bl=texture2D(tB,uv).rgb;")
r("min(col.g,col.b))>-.01?col:texture2D(tB,uv).rgb/${","min(col.g,col.b))>-.01?col:bl/${")
r(" if(texture2D(tD,uv).x<.99999)col*=mix(1.,texture2D(tAO,uv).r,aok);\n col=mix(col,texture2D(tB,uv).rgb,bk);col+=texture2D(tG,uv).rgb*grk;"," vec2 av=texture2D(tAO,uv).rg;if(av.y<4e3)col*=mix(1.,av.x,aok);\n col=mix(col,bl,bk);")
r(" float n=h12(gl_FragCoord.xy+fract(time*7.31)*917.)-.5;s+=n*grain*(.35+.65*(1.-l));\n","")
r(" gl_FragColor=vec4(clamp(s,0.,1.),1.);\n if(dbg>.5)"," s=clamp(s,0.,1.);gl_FragColor=vec4(s,dot(s,vec3(.299,.587,.114)));\n if(dbg>.5)")
# 6 ふちのなめらかさ：明るさは 5 で書いた物を読む
r("float L(vec2 p){return dot(texture2D(t,p).rgb,vec3(.299,.587,.114));}\nvoid main(){vec2 uv=vUv;vec3 rgbM=texture2D(t,uv).rgb;float lM=dot(rgbM,vec3(.299,.587,.114));","float L(vec2 p){return texture2D(t,p).a;}\nvoid main(){vec2 uv=vUv;vec4 cM=texture2D(t,uv);vec3 rgbM=cM.rgb;float lM=cM.a;")
# 7 手持ちの銃のスコープをのぞいている間は、レンズの外をぼかす（黒くかくさない。part_nozo.js の NZB・NZA）。のぞいていないときは、1 つの比べ算だけ
r("vig:{value:.32},grain:{value:0},ca:{value:0},time:{value:0},res:","nz:{value:new THREE.Vector4(.5,.5,0,0)},na:{value:1},vig:{value:.32},grain:{value:0},ca:{value:0},time:{value:0},res:")
r("uniform vec3 wb;uniform vec2 res;varying vec2 vUv;\nuniform float toe;","uniform vec3 wb;uniform vec4 nz;uniform float na;varying vec2 vUv;\nuniform float toe;")
r(" col=mix(col,bl,bk);\n"," col=mix(col,bl,bk);if(nz.w>0.){vec2 e=abs((uv-nz.xy)*vec2(na,1.));float r=abs(nz.z);col=mix(col,bl/${TQ.bl.toFixed(1)},smoothstep(r*1.015,r*1.10,nz.z>0.?length(e):max(e.x,e.y))*nz.w);}\n")
r("  const compMat=pm(`uniform sampler2D tC,tD,tAO,tB;","  X.nz=[CU.nz,CU.na];const compMat=pm(`uniform sampler2D tC,tD,tAO,tB;")
