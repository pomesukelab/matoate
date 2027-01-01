# 遠くまで届く影（part_fkg.js）の計算式。ふつうの影の絵のふちから外で、「高さ H より下が日かげ」の地図を 1 回読む
# gHp：太陽の方角（横の向き x, z）、太陽の高さ（横に 1 m で何 m 上がるか）、地図の広さの逆数（0 なら使わない）
r("const REALFOGU={","const GHT=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,stencilBuffer:false,generateMipmaps:false}),GHP={x:0,y:0,z:0,w:0};GHT.texture.isTexture=false; // GLT と同じ：全部の材質が同じ絵を見る\nconst REALFOGU={gHt:{value:GHT.texture},gHp:{value:GHP},")
r("uniform sampler2D gLt;uniform vec4 gLp;uniform vec2 gLq;uniform vec3 fogColor;","uniform sampler2D gLt,gHt;uniform vec4 gLp,gHp;uniform vec2 gLq;uniform vec3 fogColor;")
# 日の当たる壁が、自分の建物のかげに入らないように、太陽の方と面の外へ少しずらした所を見る
r("  if(!QUEST)shLite(C);","""  if(!QUEST)shLite(C);
  {const a='vDirectionalShadowCoord[ i ] ) : 1.0;';if(C.lights_fragment_begin.split(a).length!==2)throw 'far shadow';C.lights_fragment_begin=C.lights_fragment_begin.replace(a,a+`
 #ifdef USE_FOG
 if(gHp.w>0.){vec2 fq=abs(vDirectionalShadowCoord[ i ].xy*2.-1.);float fe=smoothstep(.86,.98,max(fq.x,fq.y));
  if(fe>0.&&dot(geometry.normal,directLight.direction)>0.){vec2 fo=vFogW.xz+gHp.xy*1.9+(vec4(geometry.normal,0.)*viewMatrix).xz*1.3;directLight.color*=1.-fe*smoothstep(.1,1.5,texture2D(gHt,vec2(fo.x,-fo.y)*gHp.w+.5).r-vFogW.y-gHp.z*1.9);}}
 #endif`);}""")
r("fitShadow();twFrame();","fitShadow();fkFrame();twFrame();")
# 115 m より遠い建物（粗い形）は、影を落としていなかった。日の低い夕方は、高いビルの長い影が足もとまで来るはずなのに、日なたになっていた
r("mm.castShadow=!lvl&&(mat!==SGM||!MOB);","mm.castShadow=mat!==SGM||!MOB&&!lvl;")
