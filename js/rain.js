// Rain: streaks in a box that travels with the camera. Where each drop is depends on the clock and the camera alone.
'use strict';
function makeRain(scene, small) {
  const N = small ? 2200 : 5000,
    r = rng(704),
    P = new Float32Array(N * 6),
    E = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const a = [r(), r(), r()];
    P.set([...a, ...a], i * 6);
    E.set([0, 1], i * 2);
  }
  const g = new THREE.BufferGeometry(),
    u = { uT: { value: 0 }, uA: { value: 1 }, uEye: { value: new THREE.Vector3() } };
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('end', new THREE.BufferAttribute(E, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute float end; uniform float uT; uniform vec3 uEye; varying float vA;
    void main(){ vec3 box = vec3(70., 44., 70.), fall = vec3(-3., -21., 1.5);
      vec3 p = mod(position * box + fall * uT - uEye, box) - box * .5 + uEye;
      p -= fall * .035 * end; vec4 v = viewMatrix * vec4(p, 1.); vA = (1. - end * .8) * smoothstep(36., 12., -v.z) * smoothstep(1.5, 5., -v.z);
      gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying float vA; uniform float uA; void main(){ gl_FragColor = vec4(.74, .79, .84, vA * .5 * uA); }`,
  });
  const o = new THREE.LineSegments(g, m);
  o.frustumCulled = false;
  o.renderOrder = 6;
  o.visible = false;
  o.name = 'rain';
  scene.add(o);
  return {
    o,
    update(t, camera, near) {
      u.uT.value = t;
      u.uA.value = near;
      u.uEye.value.copy(camera.position);
    },
  };
}
