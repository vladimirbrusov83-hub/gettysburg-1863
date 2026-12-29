// Guns, limbers and wagons: their shapes, and how they stand, roll and recoil on the ground.
'use strict';
const WR = 0.87, // wheel radius
  WS = 0.86; // half the track width
const OLIVE = 0x5f6a45,
  IRONC = 0x2b2d30;
const gunShots = g => {
  const o = [];
  for (let t = g.first; t < g.last; t += g.every) o.push(t);
  if (g.signal) o.splice(1, 0, g.first + 1.4); // the second signal shot
  return o;
};
const shape = fn => {
  // shapes point west (-x), wheels on y = 0
  const b = new Body(),
    g = new THREE.BufferGeometry();
  B.gun = 0;
  fn(
    (...a) => b.cyl('gun', ...a),
    (...a) => b.box('gun', ...a),
  );
  g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
  return g;
};
const barrel = (C, X, I) => {
  C(0.085, 0.13, 2.5, 10, -0.75, 1.18, 0, I, 0.6, 0, 0, PI / 2 - 0.02);
  C(0.13, 0.15, 0.7, 10, 0.75, 1.16, 0, I, 0.6, 0, 0, PI / 2);
  C(0.05, 0.07, 0.16, 8, 1.18, 1.16, 0, I, 0.6, 0, 0, PI / 2);
  X(2.9, 0.26, 0.24, 1.25, 0.62, 0, OLIVE, 0, 0, 0, -0.33);
  X(1.1, 0.34, 0.12, 0.15, 0.98, 0.2, OLIVE);
  X(1.1, 0.34, 0.12, 0.15, 0.98, -0.2, OLIVE);
  X(0.16, 0.16, 1.8, 0, WR, 0, OLIVE);
};
const WHEELED = {
  gun: { near: (C, X) => barrel(C, X, IRONC), axles: [0], arm: 2.55, tip: 1 },
  napoleon: { near: (C, X) => barrel(C, X, 0x8a6a34), axles: [0], arm: 2.55, tip: 1 }, // bronze 12-pounder
  limber: {
    near: (C, X) => {
      X(0.95, 0.62, 1.15, 0.05, 1.42, 0, OLIVE);
      X(1.0, 0.07, 1.2, 0.05, 1.76, 0, 0x4a5238);
      X(4.6, 0.13, 0.13, -2.5, 0.86, 0, OLIVE);
      X(0.16, 0.16, 1.8, 0, WR, 0, OLIVE);
      X(0.09, 0.09, 1.3, -1.55, 0.88, 0, OLIVE);
      X(0.7, 0.14, 0.14, 0.45, 0.76, 0, IRONC);
    },
    axles: [0],
    arm: 2.4,
    tip: -1,
  },
  wagon: {
    near: (C, X) => {
      X(3.9, 0.75, 1.3, 0, 1.35, 0, 0x4d6076);
      for (const [x, k] of [
        [-1.45, 1.06],
        [-0.72, 1],
        [0, 0.98],
        [0.72, 1],
        [1.45, 1.06],
      ])
        for (let i = 0; i < 5; i++) {
          const a = (i / 4 - 0.5) * 2.5;
          X(0.74, 0.07, 0.62, x, 1.72 + Math.cos(a) * 0.86 * k, Math.sin(a) * 0.72 * k, 0xd9d2bf, 0, a);
        }
      X(4.2, 0.12, 0.12, -3.9, 0.86, 0, 0x6a5038);
      X(0.16, 0.16, 1.8, -1.3, WR, 0, 0x6a5038);
      X(0.16, 0.16, 1.8, 1.3, WR, 0, 0x6a5038);
    },
    axles: [-1.3, 1.3],
    arm: 1.3,
    tip: -1,
  },
};
const wheelShape = n =>
  shape((C, X) => {
    C(0.13, 0.13, 0.26, n > 8 ? 8 : 5, 0, 0, 0, OLIVE, 0, PI / 2);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        e = ((i + 0.5) / n) * TAU;
      if (n > 8 || i % 2) X(0.05, WR * 0.86, 0.05, Math.sin(a) * WR * 0.46, Math.cos(a) * WR * 0.46, 0, OLIVE, 0, 0, 0, -a);
      X((WR * 6.1) / n, 0.11, 0.1, Math.sin(e) * WR * 0.93, Math.cos(e) * WR * 0.93, 0, i % 2 ? OLIVE : 0x56603f, 0, 0, 0, -e);
    }
  });
const recoil = (v, t) => {
  if (v.shots)
    for (const s of v.shots) {
      const a = t - s;
      if (a > 0 && a < 4) return 0.75 * sstep(0, 0.22, a) * (1 - sstep(1.3, 3.4, a));
    }
  return 0; // it jumps back, then the crew runs it up again
};
const _a = {},
  vX = new THREE.Vector3(),
  vY = new THREE.Vector3(),
  vZ = new THREE.Vector3();
function wheelsAt(v, t, o) {
  // where a gun, limber or wagon is: o.m = its matrix; o.x, o.z on the ground below the axle; o.yaw = the way its front looks
  const i = legAt(v, t),
    k = v.k[i],
    u = clamp((t - k.t) / (k.t1 - k.t || 1), 0, 1),
    W = WHEELED[v.kind];
  legPos(k, u, _a);
  const back = recoil(v, t);
  o.yaw = _a.yaw + (k.path && W.tip > 0 ? PI : 0); // a gun is pulled trail first, muzzle to the rear
  const f = Math.sin(o.yaw),
    g = Math.cos(o.yaw);
  o.x = _a.x - f * back;
  o.z = _a.z - g * back;
  o.roll = ((k.d + k.L * u) * (k.path && W.tip > 0 ? -1 : 1) - back) / WR;
  const up = i => (v.k[i] && v.k[i].path && W.tip > 0 ? 0.62 : 0),
    hook = lerp(up(i - 1), up(i), i ? sstep(0, 0.8, t - k.t) : 1); // the trail rests on the ground, or hangs on the limber
  const L = groundY(o.x - g * WS, o.z + f * WS),
    R = groundY(o.x + g * WS, o.z - f * WS),
    s = -W.tip * W.arm,
    end = groundY(o.x + f * s, o.z + g * s) + hook;
  o.y = (L + R) / 2;
  if (W.axles.length > 1) o.y = (end + groundY(o.x - f * s, o.z - g * s)) / 2;
  const mid = W.axles.length > 1 ? groundY(o.x - f * s, o.z - g * s) : o.y,
    span = W.axles.length > 1 ? 2 * s : s;
  vZ.set(g * 2 * WS, R - L, -f * 2 * WS).normalize();
  vX.set(-f * span, -(end - mid), -g * span)
    .multiplyScalar(Math.sign(span))
    .normalize();
  vY.crossVectors(vZ, vX).normalize();
  vX.crossVectors(vY, vZ);
  o.m = (o.m || new THREE.Matrix4()).makeBasis(vX, vY, vZ).setPosition(o.x, o.y, o.z);
  return o;
}
function buildWheeled(scene, list) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }),
    count = {},
    sets = {},
    o = {},
    m = new THREE.Matrix4(),
    q = new THREE.Matrix4();
  list.forEach(v => {
    count[v.kind] = (count[v.kind] || 0) + 1;
    count.wheel = (count.wheel || 0) + WHEELED[v.kind].axles.length * 2;
  });
  const mesh = (g, n, name, cast) => {
    const im = new THREE.InstancedMesh(g, mat, n);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    im.castShadow = im.userData.casts = cast;
    im.receiveShadow = true;
    im.userData.moving = true;
    im.frustumCulled = false;
    im.name = name;
    scene.add(im);
    return im;
  };
  for (const k in count) {
    const g = k === 'wheel' ? wheelShape(14) : shape(WHEELED[k].near);
    sets[k] = [mesh(g, count[k], k, true), mesh(k === 'wheel' ? wheelShape(8) : g, count[k], k + '-far', false)];
  }
  const add = (k, far, M) => {
    const s = sets[k][far];
    s.setMatrixAt(s.count++, M);
  };
  return {
    list,
    hide() {
      for (const k in sets) for (const s of sets[k]) s.visible = false;
    },
    update(t, camera, reach, noShade) {
      for (const k in sets) for (const s of sets[k]) s.count = 0;
      for (const v of list) {
        wheelsAt(v, t, o);
        const e = camera.position,
          d = Math.hypot(o.x - e.x, o.y - e.y, o.z - e.z),
          far = noShade || d > reach ? 1 : 0;
        add(v.kind, far, o.m);
        for (const x of WHEELED[v.kind].axles)
          for (const s of [-1, 1]) add('wheel', far, m.multiplyMatrices(o.m, q.makeRotationZ(o.roll).setPosition(x, WR, s * WS)));
      }
      for (const k in sets)
        for (const s of sets[k]) {
          s.visible = s.count > 0;
          s.instanceMatrix.needsUpdate = true;
        }
    },
  };
}
