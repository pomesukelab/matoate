# 風：木の幹・枝・葉と、草や葦のゆれ。葉の材質（TREEX の foliage）と幹の材質が、同じ風の式を使う。計算は頂点だけで、描画の回数は増えない
WD='''uniform vec4 realTime;
// 風の強さ（0.1〜1.1）。風上から風下へ、10m/秒ほどで通りすぎる
float wdG(vec2 p){float t=realTime.x;return clamp(.48+.34*sin(dot(p,vec2(.085,.042))-t*.80)+.22*sin(dot(p,vec2(-.031,.127))-t*1.13+1.3)+.12*sin(t*.27+2.),.10,1.10);}
// 幹のしなり。h 地面からの高さ
vec3 wdS(vec2 p,float h,float g){float t=realTime.x,f=dot(p,vec2(1.71,2.93)),b=.017*h*smoothstep(0.,7.,h);return vec3(.894,0.,.447)*(b*g*(1.+.5*sin(t*1.35+f)))+vec3(-.447,0.,.894)*(b*.4*sin(t*1.05+f*1.7));}
'''
WI='''#include <begin_vertex>
 {mat4 wM=modelMatrix;
 #ifdef USE_INSTANCING
  wM=wM*instanceMatrix;
 #endif
  vec3 q=transformed;vec2 wp=wM[3].xz;float wk=dot(wM[0].xyz,wM[0].xyz),hh=max(q.y,0.)*sqrt(wk),g=wdG(wp+q.xz*WDL),t=realTime.x,f=dot(wp,vec2(1.71,2.93));vec3 w;'''
WO="""  transformed+=(vec4(w,0.)*wM).xyz/max(wk,1e-5);}"""
# 葉
i=s.index("replace('#include <begin_vertex>',`#include <begin_vertex>\n {vec4 tw0=vec4(0.,0.,0.,1.);");j=s.index("`);\n    sh.fragmentShader='uniform vec3 realSunCol;",i)
s=s[:i]+"replace('#include <begin_vertex>',`"+WI+'''
 #ifdef LFLOW
  // 低い草木：絵の場所で動き方を変える。生け垣と庭木は葉先だけ、草・葦・花・しだは根もとを動かさずにしなる、藤の花は小さくゆれる
  vec2 c=floor(uv*vec2(4.,2.));float hd=c.x+c.y*4.;bool st=hd<.5||hd>6.5;w=vec3(.894,0.,.447)*(st?.004:hd>5.5?.022:.040*min(hh*hh,2.6))*(g*1.25+(.25+.55*g)*sin(t*2.6+f+dot(q,vec3(.9,.4,1.1))));
  float a=(st?.0045:.006*min(hh*1.4,1.6))*(.4+g);w+=a*vec3(sin(t*7.9+dot(q,vec3(9.1,7.7,6.3))+f),.6*cos(t*6.7+dot(q,vec3(6.7,8.9,7.9))),cos(t*7.1+dot(q,vec3(7.9,6.1,9.7))+f));
 #else
  float rr=min(length(q.xz),3.5),u=t*2.05+dot(q,vec3(1.15,.75,1.3))+f;w=wdS(wp,hh,g);
  w+=rr*(.25+g)*vec3(.0105*sin(u),.0135*sin(u*.83+1.),.0085*cos(u*1.13));
  w+=(.0055+.0125*g)*vec3(sin(t*7.3+dot(q,vec3(5.1,7.7,6.3))+f),.8*cos(t*6.1+dot(q,vec3(6.7,4.9,7.9))),cos(t*6.9+dot(q,vec3(7.9,6.1,5.3))+f));
 #endif
'''+WO+s[j:]
r("sh.vertexShader='uniform vec4 realTime;uniform vec3 realSunDirF;\\n'+sh.vertexShader","sh.vertexShader=(this.map===LT[3]?'#define LFLOW\\n#define WDL 1.\\n':'#define WDL .4\\n')+`"+WD+"`+'uniform vec3 realSunDirF;\\n'+sh.vertexShader")
# 幹と枝：葉と同じだけしなる
r("T.leafMats=LM;T.barkMat=barkMat;","""T.leafMats=LM;T.barkMat=barkMat;
  const barkT=barkMat.clone();barkT.onBeforeCompile=sh=>{sh.uniforms.realTime=windU;sh.vertexShader='#define WDL 0.\\n'+`"""+WD+"`+sh.vertexShader.replace('#include <begin_vertex>',`"+WI+"\n  w=wdS(wp,hh,g);\n"+WO+"""`);};barkT.customProgramCacheKey=()=>'treebark';""")
r("mat:[barkMat,LM[sp.tex]]","mat:[barkT,LM[sp.tex]]")
