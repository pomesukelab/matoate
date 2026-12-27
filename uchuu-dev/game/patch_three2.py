# three.js r128 を VR 向けに直す：(1) 片目ずつまとめて描く (2) 軽い光の方式 VRLIT (3) 色の絵は GPU の sRGB 変換を使う
s=open('t/node_modules/three/build/three.js',encoding='utf-8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""			if (opaqueObjects.length > 0) renderObjects(opaqueObjects, scene, camera);
			if (transparentObjects.length > 0) renderObjects(transparentObjects, scene, camera); //""","""			if (camera.isArrayCamera) {
				for (let j = 0, jl = camera.cameras.length; j < jl; j++) {
					const camera2 = camera.cameras[j];
					state.viewport(_currentViewport.copy(camera2.viewport));
					if (_this.vrLit !== true) currentRenderState.setupLightsView(camera2);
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
# 影など、本描画の前に済ませる描画
r("			shadowMap.render(shadowsArray, scene, camera);\n","			if (_this.vrLit === true) { if (_this.vrPre) _this.vrPre(camera); } else shadowMap.render(shadowsArray, scene, camera);\n")
# ---- 方式の切り替え
r("""		const parameterNames = ['precision',""","""		const vrTypes = { physical: 1, lambert: 1, phong: 1, basic: 1, points: 1, sprite: 1, dashed: 1 };
		const parameterNames = ['vrLit', 'vrWrap', 'precision',""")
r("""			const environment = material.isMeshStandardMaterial ? scene.environment : null;
			const envMap = cubemaps.get(material.envMap || environment);
			const shaderID = shaderIDs[material.type];""","""			let shaderID = shaderIDs[material.type];
			const vr = renderer.vrLit === true && (vrTypes[shaderID] === 1 || material.isShaderMaterial === true && material.toneMapped !== false);
			const environment = material.isMeshStandardMaterial ? scene.environment : null;
			const envMap = vr && !material.isShaderMaterial ? null : cubemaps.get(material.envMap || environment);
			if (vr && (shaderID === 'lambert' || shaderID === 'phong')) shaderID = 'physical';""")
r("""			const parameters = {
				isWebGL2: isWebGL2,""","""			const parameters = {
				vrLit: vr,
				vrWrap: vr && material.isShaderMaterial === true && fragmentShader.indexOf('<fog_fragment>') < 0,
				isWebGL2: isWebGL2,""")
r("""			return parameters;
		}

""","""			if (vr) {
				parameters.numDirLights = parameters.numPointLights = parameters.numSpotLights = parameters.numRectAreaLights = parameters.numHemiLights = parameters.numDirLightShadows = parameters.numPointLightShadows = parameters.numSpotLightShadows = 0;
				parameters.shadowMapEnabled = false;
				parameters.toneMapping = material.toneMapped ? 0 : 1; // 1 = 色の変換だけ
				parameters.vrFlat = !material.toneMapped;
				parameters.outputEncoding = LinearEncoding;
			}
			return parameters;
		}

""")
r("""			const shaderID = shaderIDs[material.type];
			let uniforms;

			if (shaderID) {
				const shader = ShaderLib[shaderID];
				uniforms = UniformsUtils.clone(shader.uniforms);""","""			const shaderID = shaderIDs[material.type];
			let uniforms;

			if (shaderID) {
				const shader = ShaderLib[shaderID];
				uniforms = UniformsUtils.clone(shader.uniforms);
				if (shaderID === 'lambert' || shaderID === 'phong') uniforms = Object.assign(UniformsUtils.clone(ShaderLib.physical.uniforms), uniforms);""")
r("""				array.push(renderer.outputEncoding);
				array.push(renderer.gammaFactor);""","""				array.push(parameters.vrLit ? 0 : renderer.outputEncoding);
				array.push(renderer.gammaFactor);""")
# toneMapping 0 (NoToneMapping) と 1 をそのまま使うと別の関数が入るので、VRLIT では使わない
r("parameters.toneMapping !== NoToneMapping ? '#define TONE_MAPPING' : '', parameters.toneMapping !== NoToneMapping ? ShaderChunk['tonemapping_pars_fragment'] : '',","parameters.vrLit ? (parameters.vrFlat ? '#define VRLIT\\n#define VRFLAT' : '#define VRLIT') : parameters.toneMapping !== NoToneMapping ? '#define TONE_MAPPING' : '', !parameters.vrLit && parameters.toneMapping !== NoToneMapping ? ShaderChunk['tonemapping_pars_fragment'] : '',")
r("parameters.toneMapping !== NoToneMapping ? getToneMappingFunction('toneMapping', parameters.toneMapping) : '',","!parameters.vrLit && parameters.toneMapping !== NoToneMapping ? getToneMappingFunction('toneMapping', parameters.toneMapping) : '',")
r("prefixVertex = [generatePrecision(parameters), '#define SHADER_NAME ' + parameters.shaderName, customDefines, parameters.instancing","prefixVertex = [generatePrecision(parameters), '#define SHADER_NAME ' + parameters.shaderName, customDefines, parameters.vrLit ? '#define VRLIT' : '', parameters.instancing")
r("""		vertexShader = resolveIncludes(vertexShader);""","""		if (parameters.vrWrap) fragmentShader = ShaderChunk.vr_pars + fragmentShader.replace(/void\\s+main\\s*\\(\\s*(void)?\\s*\\)/, 'void vrMain()') + '\\nvoid main(){vrMain();gl_FragColor.rgb=vrOut(gl_FragColor.rgb);}\\n';
		vertexShader = resolveIncludes(vertexShader);""")
# ---- 材質ごとの覚え書きと、共通の値
r("""			materialProperties.vertexAlphas = parameters.vertexAlphas;
		}""","""			materialProperties.vertexAlphas = parameters.vertexAlphas;
			materialProperties.vrMode = _this.vrLit === true;
			materialProperties.vrOn = parameters.vrLit;
		}""")
r("""			materialProperties.envMap = cubemaps.get(material.envMap || materialProperties.environment);

			if (programs""","""			materialProperties.envMap = parameters.vrLit && !material.isShaderMaterial ? null : cubemaps.get(material.envMap || materialProperties.environment);

			if (programs""")
r("""			const envMap = cubemaps.get(material.envMap || environment);
			const vertexAlphas""","""			const vrM = properties.get(material).vrOn === true && _this.vrLit === true;
			const envMap = vrM && !material.isShaderMaterial ? null : cubemaps.get(material.envMap || environment);
			const vertexAlphas""")
r("""			if (material.version === materialProperties.__version) {
				if (materialProperties.needsLights &&""","""			if (material.version === materialProperties.__version) {
				if (materialProperties.vrMode !== (_this.vrLit === true)) {
					needsProgramChange = true;
				} else if (materialProperties.needsLights &&""")
r("""			materialProperties.needsLights = materialNeedsLights(material);""","""			materialProperties.needsLights = !parameters.vrLit && materialNeedsLights(material);""")
r("""				} else if (materialProperties.outputEncoding !== encoding) {""","""				} else if (materialProperties.outputEncoding !== encoding && !vrM) {""")
r("""			let refreshProgram = false;
			let refreshMaterial = false;
			let refreshLights = false;""","""			let refreshProgram = false;
			let refreshMaterial = false;
			let refreshLights = false;
			const vrG = _this.vrLit === true && program.vrStamp !== _this.vrStamp;""")
r("""			if (material.id !== _currentMaterialId) {
				_currentMaterialId = material.id;
				refreshMaterial = true;
			}
""","""			if (vrG) {
				_this.vrGlobals(program, p_uniforms.map, _gl);
				program.vrStamp = _this.vrStamp;
			}

			if (material.id !== _currentMaterialId) {
				_currentMaterialId = material.id;
				refreshMaterial = true;
			}
""")
r("""if (material.isShaderMaterial || material.isMeshPhongMaterial || material.isMeshToonMaterial || material.isMeshStandardMaterial || material.envMap) {
					const uCamPos""","""if (vrM || material.isShaderMaterial || material.isMeshPhongMaterial || material.isMeshToonMaterial || material.isMeshStandardMaterial || material.envMap) {
					const uCamPos""")
r("material.isMeshStandardMaterial || material.isShaderMaterial || material.isShadowMaterial || material.skinning) {\n					p_uniforms.setValue(_gl, 'viewMatrix'","vrM || material.isMeshStandardMaterial || material.isShaderMaterial || material.isShadowMaterial || material.skinning) {\n					p_uniforms.setValue(_gl, 'viewMatrix'")
# ---- 色の絵は GPU の sRGB 変換（正しく混ざり、計算も減る）
r("""			if (map && map.isTexture) {
				encoding = map.encoding;""","""			if (map && map.isTexture) {
				encoding = map.encoding;
				if (isWebGL2 && encoding === 3001 && map.format === 1023 && map.type === 1009 && !map.isRenderTargetTexture && !map.isVideoTexture) encoding = LinearEncoding;""")
r("""					glInternalFormat = getInternalFormat(texture.internalFormat, glFormat, glType);
			setTextureParameters(textureType, texture, supportsMips);""","""					glInternalFormat = getInternalFormat(texture.internalFormat, glFormat, glType);
			if (isWebGL2 && texture.internalFormat === null && texture.encoding === 3001 && texture.format === 1023 && texture.type === 1009 && !texture.isVideoTexture && !texture.isDepthTexture) glInternalFormat = _gl.SRGB8_ALPHA8;
			setTextureParameters(textureType, texture, supportsMips);""")
r("""			if (envMap) {
				//uniforms.envMap.value = material.envMap; // part of uniforms common
				uniforms.envMapIntensity.value = material.envMapIntensity;
			}""","""			uniforms.envMapIntensity.value = material.envMapIntensity;""")
r("""		this.getActiveCubeFace = function () {""","""		this.vrObjects = function () { return objects; };
		this.vrStamp = 0;

		this.getActiveCubeFace = function () {""")
r('material.alphaToCoverage === true ? enable','material.alphaToCoverage === true || material.alphaTest > 0 && gl.vrA2C === true ? enable')
# 同じ材質を「色つきの束」と「色なしの束」で共用しても、組み合わせの違う計算式を使わない（描画が止まるのを防ぐ）
r("""			materialProperties.instancing = parameters.instancing;""","""			materialProperties.instancing = parameters.instancing;
			materialProperties.instancingColor = parameters.instancingColor;""")
r("""				} else if (!object.isInstancedMesh && materialProperties.instancing === true) {
					needsProgramChange = true;""","""				} else if (!object.isInstancedMesh && materialProperties.instancing === true) {
					needsProgramChange = true;
				} else if (object.isInstancedMesh && materialProperties.instancingColor !== (object.instanceColor !== null)) {
					needsProgramChange = true;""")
# 束で描く物は、束ごとに頂点の設定をおぼえておく（元は毎回すべて設定し直していた）。形の確かめは 1 コマに 1 回
r("""			if (vaoAvailable) {
				const state = getBindingState(geometry, program, material);
""","""			if (vaoAvailable) {
				const state = getBindingState(geometry, program, material, object);
""")
r("""				updateBuffers = needsUpdate(geometry, index);
				if (updateBuffers) saveCache(geometry, index);
			} else {
				const wireframe = material.wireframe === true;
""","""				if (gl.vrF === undefined || state.vrF !== gl.vrF) {
					state.vrF = gl.vrF;
					updateBuffers = needsUpdate(geometry, index);
					if (updateBuffers) saveCache(geometry, index);
				}
			} else {
				const wireframe = material.wireframe === true;
""")
r("""			if (object.isInstancedMesh === true) {
				updateBuffers = true;
			}

			if (index !== null) {
				attributes.update(index""","""			if (object.isInstancedMesh === true) {
				if (!vaoAvailable || currentState.im !== object.instanceMatrix || currentState.ic !== object.instanceColor) {
					updateBuffers = true;
					currentState.im = object.instanceMatrix;
					currentState.ic = object.instanceColor;
				}
			}

			if (index !== null) {
				attributes.update(index""")
r("""		function getBindingState(geometry, program, material) {
			const wireframe = material.wireframe === true;""","""		gl.vrFreeIM = function () { // 使い終わった束の設定を捨てる
			for (const g in bindingStates) for (const p in bindingStates[g]) {
				const m = bindingStates[g][p];
				for (const k in m) if (k.charCodeAt(0) === 105) { if (m[k] === currentState) { currentState = defaultState; bindVertexArrayObject(null); } deleteVertexArrayObject(m[k].object); delete m[k]; }
			}
		};

		function getBindingState(geometry, program, material, object) {
			const wireframe = object.isInstancedMesh === true ? object.vrKey || (object.vrKey = 'i' + object.id) : material.wireframe === true;""")
r("""			object.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse, object.matrixWorld);
			object.normalMatrix.getNormalMatrix(object.modelViewMatrix);

			if (object.isImmediateRenderObject) {""","""			if (object.vrId === true) { // 位置も向きも基準のままの物
				object.modelViewMatrix.copy(camera.matrixWorldInverse);
				object.normalMatrix.setFromMatrix4(camera.matrixWorldInverse);
			} else {
				object.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse, object.matrixWorld);
				object.normalMatrix.getNormalMatrix(object.modelViewMatrix);
			}

			if (object.isImmediateRenderObject) {""")
r("""		function projectObject(object, camera, groupOrder, sortObjects) {
			if (object.visible === false) return;""","""		function projectObject(object, camera, groupOrder, sortObjects) {
			if (object.visible === false || object.vrND === true) return;""")
# 骨の計算と転送は、動かしていないコマでは省く
r("""						if (object.skeleton.frame !== info.render.frame) {""","""						if (object.skeleton.vrStill === true) { // 前のコマのまま
						} else if (object.skeleton.frame !== info.render.frame) {""")
open('tv/three-vr.js','w',encoding='utf-8').write(s)
