# 空の映りの計算を軽くする（スマホと PC。見た目はほとんど同じ）
# 1 空からの明るさは半球の光で出しているので、環境の絵から出した明るさ（realIBL.x）は、いつも 0 をかけて捨てていた。材質の全部の画素で、絵を 4 回むだに読んでいたのをやめる
r("'iblIrradiance += realIBL.x * getLightProbeIndirectIrradiance( geometry, maxMipLevel );')","'')")
# 2 ざらざらした面（.8 以上で、金属でない）の映りは、空ぜんたいの平均の色と変わらないので、絵を 8 回読むかわりに、半球の光の色を使う
r("'radiance += realIBL.y * getLightProbeIndirectRadiance( geometry.viewDir, geometry.normal, material.specularRoughness, maxMipLevel );')","""'\\n#if NUM_HEMI_LIGHTS > 0\\nif( material.specularRoughness >= .8 && material.specularColor.g < .08 ) radiance += realIBL.y * envMapIntensity * mix( hemisphereLights[ 0 ].groundColor, hemisphereLights[ 0 ].skyColor, .5 + .5 * dot( reflect( - geometry.viewDir, geometry.normal ), hemisphereLights[ 0 ].direction ) ); else\\n#endif\\nradiance += realIBL.y * getLightProbeIndirectRadiance( geometry.viewDir, geometry.normal, material.specularRoughness, maxMipLevel );')""")
# 3 消えている光（爆発、銃口、ロケット、昼のヘッドランプ）の計算を、全部の画素でしていたのをやめる。付いている間と、光の届く所だけ計算する（見た目は同じ）
r("  C.lights_pars_begin=C.lights_pars_begin.replace(","""  for(const [k,K] of [['point','Point'],['spot','Spot']]){const a='get'+K+'DirectLightIrradiance( '+k+'Light, geometry, directLight );',b='RE_Direct( directLight, geometry, material, reflectedLight );';let f=C.lights_fragment_begin,i=f.indexOf(a),j=f.indexOf(b,i);if(i<0||j<0)throw 'lights';C.lights_fragment_begin=f.slice(0,i)+'if( '+k+'Light.color != vec3( 0.0 ) ) {\\n\\t\\t'+f.slice(i,j)+'if( directLight.visible ) '+b+'\\n\\t\\t}'+f.slice(j+b.length);}\n  C.lights_pars_begin=C.lights_pars_begin.replace(""")
# 4 空の映りの絵は、出撃のたびに作り直す。前の絵が GPU に残っていたのを捨てる（1 回の出撃で 4.5MB ずつ増えていた。絵だけを捨てても、描き先のほうが残る）
r("let envTex=null;\n","let envTex=null,ENVRT=null;\n")
r("envTex=pm.fromScene(es,.04).texture;","ENVRT=pm.fromScene(es,.04);envTex=ENVRT.texture;")
r("const t=pm.fromScene(envScene,0).texture;pm.dispose();SK.envMode.value=0;\n      if(envTex&&envTex!==t)envTex.dispose();envTex=t;","const q=pm.fromScene(envScene,0);pm.dispose();SK.envMode.value=0;\n      if(ENVRT)ENVRT.dispose();ENVRT=q;envTex=q.texture;")
