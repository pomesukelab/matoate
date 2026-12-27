# three.js r128 を VR 向けに直す：片目ずつまとめて描く
s=open('t/node_modules/three/build/three.js',encoding='utf-8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("""			if (opaqueObjects.length > 0) renderObjects(opaqueObjects, scene, camera);
			if (transparentObjects.length > 0) renderObjects(transparentObjects, scene, camera); //""","""			if (camera.isArrayCamera) {
				for (let j = 0, jl = camera.cameras.length; j < jl; j++) {
					const camera2 = camera.cameras[j];
					state.viewport(_currentViewport.copy(camera2.viewport));
					currentRenderState.setupLightsView(camera2);
					renderObjects(opaqueObjects, scene, camera2, true);
					renderObjects(transparentObjects, scene, camera2, true);
				}
			} else {
				if (opaqueObjects.length > 0) renderObjects(opaqueObjects, scene, camera);
				if (transparentObjects.length > 0) renderObjects(transparentObjects, scene, camera);
			} //""")
r("""		function renderObjects(renderList, scene, camera) {""","""		function renderObjects(renderList, scene, camera, eye) {""")
r("""				} else {
					renderObject(object, scene, camera, geometry, material, group);
				}
			}
		}
""","""				} else if (eye !== true || object.layers.test(camera.layers)) {
					renderObject(object, scene, camera, geometry, material, group);
				}
			}
		}
""")
open('tv/three-vr.js','w',encoding='utf-8').write(s)
