// Dawn light: sky, the light things reflect, the low sun, torches and soft puffs.
'use strict';
// 3 July 1863, about 3:20 in the afternoon: the sun stood in the west, about 45 degrees up.
const SUN_DIR = (() => { const az = 266 * PI / 180, el = 45 * PI / 180; return [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)]; })();
const GLOW_DIR = (() => { const az = 266 * PI / 180; return [Math.sin(az), 0, -Math.cos(az)]; })();
// the sky's colours are set by the clock (story.js): [away from the glow, toward it] half way up and at the horizon
const skyU = () => ({glowDir:{value:new THREE.Vector3(...GLOW_DIR)}, zen:{value:new THREE.Vector3()}, mid0:{value:new THREE.Vector3()}, mid1:{value:new THREE.Vector3()}, low0:{value:new THREE.Vector3()}, low1:{value:new THREE.Vector3()}, stars:{value:0}});
const setSky = (u, l) => { u.glowDir.value.set(...l.glow); u.zen.value.set(...l.zen); u.mid0.value.set(...l.mid[0]); u.mid1.value.set(...l.mid[1]); u.low0.value.set(...l.low[0]); u.low1.value.set(...l.low[1]); u.stars.value = l.stars; };
const SKY_GLSL = `uniform vec3 glowDir, zen, mid0, mid1, low0, low1; uniform float stars; vec3 dawn(vec3 d){ float h = d.y + .2, g = pow(max(dot(normalize(vec3(d.x + 1e-4, 0., d.z)), glowDir), 0.), 2.6);
    vec3 mid = mix(mid0, mid1, g), low = mix(low0, low1, g);
    vec3 c = mix(low, mid, smoothstep(-.02, .17, h)); c = mix(c, zen, smoothstep(.10, .62, h)); return c; }`;
function makeSky(scene){
  const m = new THREE.ShaderMaterial({side:THREE.BackSide, depthWrite:false, uniforms:skyU(),
    vertexShader:'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader:`varying vec3 vD; ${NOISE_GLSL} ${SKY_GLSL}
      void main(){ vec3 d = normalize(vD); vec3 c = dawn(d); float a = atan(d.z, d.x); float cl = vn(vec2(a * 3.5, d.y * 30.)) * .6 + vn(vec2(a * 9., d.y * 60.)) * .4;
        { float b = atan(-d.z, -d.x), c2 = vn(vec2(b * 3.5 + 40., d.y * 30.)) * .6 + vn(vec2(b * 9. + 90., d.y * 60.)) * .4; cl = mix(cl, c2, smoothstep(2.2, 2.9, abs(a))); }   // no seam in the west, where the angle wraps round
        c *= 1. + .55 * smoothstep(.5, .85, cl) * smoothstep(-.2, -.1, d.y) * smoothstep(.36, .05, d.y);
        if (stars > .01 && d.y > -.2) { vec2 sp = vec2(a * 46. * sqrt(max(.05, 1. - d.y * d.y)), d.y * 60.); vec2 id = floor(sp), f = fract(sp) - .5; float h = h21(id), k = h21(id + 7.3); vec2 q = f - (vec2(h, k) - .5) * .7;
          c += vec3(.75, .85, 1.) * stars * step(.86, h) * smoothstep(.085, .0, length(q)) * (.25 + 1.4 * k * k) * smoothstep(-.12, .15, d.y) * (1. - smoothstep(.45, .75, cl) * .9); }
        vec3 room = vec3(.0075, .0095, .0155); c = mix(room, c * .78, smoothstep(-.40, -.17, d.y)); gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`});
  const o = new THREE.Mesh(new THREE.SphereGeometry(10, 40, 24), m); o.frustumCulled = false; o.renderOrder = -10; o.name = 'sky'; scene.add(o); return o;
}
function makeEnv(renderer, light){   // what gold and snow "see": the dawn sky above, a field of blue-white snow below
  const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  const g = new THREE.SphereGeometry(50, 32, 20), m = new THREE.ShaderMaterial({side:THREE.BackSide, uniforms:skyU(), vertexShader:'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader:`varying vec3 vD; ${SKY_GLSL} void main(){ vec3 d = normalize(vD); vec3 c = dawn(d) * vec3(1.35, 1.5, 1.6); c = mix(vec3(.10, .125, .18), c, smoothstep(-.06, .04, d.y)); float s = max(dot(d, normalize(vec3(${light.dir.map(v => v.toFixed(4)).join(',')}))), 0.); c += vec3(9., 5.4, 2.6) * ${light.sun > 1 ? '1.' : '.04'} * pow(s, 90.); gl_FragColor = vec4(c, 1.);
      #include <encodings_fragment>
    }`});
  setSky(m.uniforms, light); s.add(new THREE.Mesh(g, m)); const t = pm.fromScene(s, .02).texture; pm.dispose(); g.dispose(); m.dispose(); return t;
}
// Two shadow maps for the one sun: a sharp one that follows what you are looking at, and one for the whole city that is drawn once.
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= all\( bvec2\( directLight\.visible, receiveShadow \) \) \? getShadow\( directionalShadowMap\[ i \][^;]*;/, m => `#if UNROLLED_LOOP_INDEX == 0
		{ vec3 q = vDirectionalShadowCoord[ 0 ].xyz / vDirectionalShadowCoord[ 0 ].w; vec2 e = min(q.xy, 1. - q.xy); float inn = q.z < 1. ? smoothstep(.0, .03, min(e.x, e.y)) : 0.;
		#if NUM_DIR_LIGHT_SHADOWS > 1
		float sh = 1.; if (receiveShadow) { float a_ = inn > 0. ? getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vDirectionalShadowCoord[ 0 ] ) : 1.;
		float b_ = inn < 1. ? getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] ) : 1.; sh = mix(b_, a_, inn); } directLight.color *= sh;
		#endif
		}
		#endif`);
// dull surfaces (snow, timber, stone, cloth) reflect the sky so blurred that it equals the light they already receive from it, so it is not worked out a second time
THREE.ShaderChunk.lights_fragment_maps = THREE.ShaderChunk.lights_fragment_maps.replace(/radiance \+= getLightProbeIndirectRadiance\( geometry\.viewDir, geometry\.normal, ([^;]*);/, (m, rest) => `#ifdef ENVMAP_TYPE_CUBE_UV
		if ( material.specularRoughness > .78 ) radiance += iblIrradiance * RECIPROCAL_PI; else
	#endif
	${m}`);
function makeLights(scene, small){
  const D = new THREE.Vector3(...SUN_DIR), mk = (w, h, size, bias, nb) => { const l = new THREE.DirectionalLight(0xffbe8a, 0); l.castShadow = true; Object.assign(l.shadow.camera, {left:-w, right:w, top:h, bottom:-h, near:20, far:1040}); l.shadow.mapSize.set(...size); l.shadow.bias = bias; l.shadow.normalBias = nb; scene.add(l, l.target); return l; };
  const sun = mk(104, 50, small ? [2048, 1024] : [4096, 2048], -.0005, .07), city = mk(780, 375, small ? [2048, 1024] : [4096, 2048], -.0014, .5); sun.intensity = 2.1; sun.shadow.camera.far = 620;
  city.target.position.set(TABLE.cx, 0, TABLE.cz); city.position.copy(city.target.position).addScaledVector(D, 520);
  const hemi = new THREE.HemisphereLight(0x8fb4ec, 0x8a94a8, .27), fill = new THREE.DirectionalLight(0xc2cfe6, .34); fill.position.set(-90, 55, 25);   // cool light off the open sky and snow, so the white stone still reads in shade
  scene.add(hemi, fill); const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), D).normalize(), up = new THREE.Vector3().crossVectors(D, right), c = new THREE.Vector3(); let size = 0;
  function follow(p, dist){ const w = dist < 34 ? 30 : dist < 55 ? 52 : dist < 300 ? 104 : 150; if (w !== size) { size = w; Object.assign(sun.shadow.camera, {left:-w, right:w, top:w * .5, bottom:-w * .5}); sun.shadow.normalBias = .03 + .04 * Math.min(1, w / 104); sun.shadow.camera.updateProjectionMatrix(); }
    const tx = 2 * w / sun.shadow.mapSize.x, a = Math.round(p.dot(right) / tx) * tx, b = Math.round(p.dot(up) / tx) * tx; c.set(0, 0, 0).addScaledVector(right, a).addScaledVector(up, b).addScaledVector(D, p.dot(D)); sun.target.position.copy(c); sun.position.copy(c).addScaledVector(D, 300); }   // moves in whole shadow pixels, so edges don't crawl
  follow(new THREE.Vector3(-20, 0, 0), 100); 
  const turn = dir => { // the sun stands somewhere else: the big shadow map is fitted to the table as the sun sees it
    D.set(...dir); right.crossVectors(new THREE.Vector3(0, 1, 0), D).normalize(); up.crossVectors(D, right); size = 0;
    const v = new THREE.Vector3(), lim = [0, 0, 0]; for (const x of [TABLE.x0, TABLE.x1]) for (const z of [TABLE.z0, TABLE.z1]) for (const y of [-12, 40]) { v.set(x - TABLE.cx, y, z - TABLE.cz); [right, up, D].forEach((a, i) => { lim[i] = Math.max(lim[i], Math.abs(v.dot(a))); }); }
    city.position.copy(city.target.position).addScaledVector(D, lim[2] + 30); Object.assign(city.shadow.camera, {left:-lim[0], right:lim[0], top:lim[1], bottom:-lim[1], near:10, far:2 * lim[2] + 60}); city.shadow.camera.updateProjectionMatrix(); };
  return {sun, city, hemi, fill, follow, turn};
}
