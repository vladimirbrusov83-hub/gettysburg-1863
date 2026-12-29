// Powder smoke, muzzle flashes and dust. Each puff knows when it was fired; the graphics card works out where it is now.
'use strict';
function makeSmoke(scene, shots, guns, close, hits = []) {
  const E = [],
    r = rng(88),
    puff = (t, x, y, z, dx, dz, size, life, kind) => E.push([t, x, y, z, dx, dz, size, life, kind]); // kind 0 smoke, 1 flash, 2 dust
  shots.forEach(([t, x, z, dx, dz, kneel]) => {
    const y = groundY(x, z) + (kneel ? 1.15 : 1.58),
      X = x + dx * 1.75,
      Z = z + dz * 1.75;
    puff(t, X, y, Z, dx * 0.1, dz * 0.1, 0.3, 0.09, 1);
    for (let i = 0; i < 2; i++) {
      const f = r.r(0.8, 2.4),
        a = r.r(-0.3, 0.3);
      puff(t + i * 0.03, X, y, Z, dx * f - dz * a, dz * f + dx * a, r.r(0.55, 1.0), r.r(4, 7), 0);
    }
  });
  const near = close; // a whole army's guns get fewer, larger puffs each
  guns.forEach(g => {
    const f = Math.sin(g.yaw),
      q = Math.cos(g.yaw); // f, q = the way the muzzle points
    gunShots(g).forEach(t => {
      const x = g.x + f * 2.1,
        z = g.z + q * 2.1,
        y = groundY(g.x, g.z) + 1.2;
      puff(t, x, y, z, f * 0.4, q * 0.4, near ? 1 : 1.5, 0.12, 1);
      for (let i = 0; i < (near ? 16 : 8); i++) {
        const v = r.r(1, 8),
          w = r.r(-1.3, 1.3),
          k = near ? 1 : 1.5;
        puff(t + i * 0.012, x, y + r.r(-0.1, 0.2), z, f * v - q * w, q * v + f * w, r.r(1.0, 2.1) * k, near ? r.r(6, 10) : r.r(11, 18), 0);
      }
      for (let i = 0; i < (ACTION ? 9 : hits.length && near ? 4 : 0); i++) {
        // canister striking the ground
        const v = r.r(17, 34),
          w = r.r(-6, 6),
          a = g.x + f * v - q * w,
          b = g.z + q * v + f * w;
        puff(t + 0.12 + r.r(0, 0.1), a, groundY(a, b) + 0.1, b, r.r(-0.8, 0.3), r.r(-0.4, 0.4), r.r(0.4, 0.8), r.r(1.4, 2.4), 2);
      }
    });
  });
  hits.forEach(([t, x, z]) => {
    // a shell or canister striking the ground: earth thrown up and a little smoke
    for (let i = 0; i < 12; i++) {
      const a = r.r(0, TAU),
        v = r.r(0.2, 1.8);
      puff(t + i * 0.01, x, groundY(x, z) + 0.2, z, Math.sin(a) * v, Math.cos(a) * v, r.r(0.8, 1.7), i % 3 ? r.r(1.6, 2.8) : r.r(4, 7), i % 3 ? 2 : 0);
    }
  });
  E.sort((a, b) => a[0] - b[0]); // cut into stretches of a few seconds, so only the smoke in the air is drawn
  const u = { uT: { value: 0 }, keep: { value: 1 } },
    m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: u,
      vertexShader: `attribute vec4 iA, iD; attribute vec2 iS; uniform float uT, keep; varying vec2 vU; varying vec4 vC; varying float vS;
    void main(){ float age = uT - iA.x, life = iD.w; vU = position.xy; vS = iS.y * 40.; if (age < 0. || age > life || (iS.x < .5 && iS.y > keep)) { gl_Position = vec4(2., 2., 2., 1.); return; }
      float k = age / life; vec3 p = iA.yzw + vec3(iD.x, 0., iD.y) * (1. - exp(-age * 2.6)); float size = iD.z;
      if (iS.x > .5 && iS.x < 1.5) { vC = vec4(9., 5., 1.7, 1.); }
      else if (iS.x > 1.5) { p.y += .9 * sin(min(1., k * 1.6) * 3.14159) * size; size *= .5 + 1.1 * sqrt(age); vC = vec4(.42, .35, .25, .5 * (1. - k)); }
      else { p += vec3(.55, .28, .22) * age; size *= .45 + 1.0 * sqrt(age); vC = vec4(vec3(.66, .67, .69), .5 * smoothstep(0., .05, age) * pow(1. - k, 1.4)); }
      vec4 v = viewMatrix * vec4(p, 1.); v.xy += position.xy * size; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `varying vec2 vU; varying vec4 vC; varying float vS; ${NOISE_GLSL} void main(){ float d = length(vU), n = vn(vU * 2.2 + vS) * .65 + vn(vU * 5. + vS * 2.) * .35, k = smoothstep(1., .1, d + (n - .5) * .7); if (k * vC.a < .004) discard;
      gl_FragColor = vec4(vC.rgb * (.82 + .3 * n + .14 * vU.y), vC.a * k);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }`,
    });
  const parts = [];
  for (let i = 0; i < E.length; i += 1) {
    const from = i;
    let end = 0;
    while (i < E.length && E[i][0] < E[from][0] + 5) ((end = Math.max(end, E[i][0] + E[i][7])), i++);
    const part = E.slice(from, i--),
      n = part.length,
      g = new THREE.InstancedBufferGeometry(),
      q = new THREE.PlaneGeometry(2, 2),
      A = new Float32Array(n * 4),
      D = new Float32Array(n * 4),
      S = new Float32Array(n * 2);
    g.index = q.index;
    g.attributes.position = q.attributes.position;
    g.instanceCount = n;
    part.forEach((e, j) => {
      A.set(e.slice(0, 4), j * 4);
      D.set(e.slice(4, 8), j * 4);
      S.set([e[8], r()], j * 2);
    });
    [
      ['iA', A, 4],
      ['iD', D, 4],
      ['iS', S, 2],
    ].forEach(([k, a, c]) => g.setAttribute(k, new THREE.InstancedBufferAttribute(a, c)));
    const o = new THREE.Mesh(g, m);
    o.frustumCulled = false;
    o.renderOrder = 5;
    o.name = 'smoke';
    scene.add(o);
    parts.push({ o, from: E[from][0], end });
  }
  return {
    count: E.length,
    hide() {
      for (const p of parts) p.o.visible = false;
    },
    update(t) {
      u.uT.value = t;
      for (const p of parts) p.o.visible = t >= p.from && t <= p.end;
    },
    thin(k) {
      u.keep.value = k;
    },
  };
}
