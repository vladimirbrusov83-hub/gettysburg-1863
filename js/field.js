// What stands on the ground: the stone wall, rail fences, the Codori farm, trees, grass and the two guns.
'use strict';
function buildWalls(scene) {
  const r = rng(41),
    g = new THREE.IcosahedronGeometry(0.5, 0),
    b = new Bucket(g, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 })),
    T = [0x9a978d, 0x87857c, 0xa9a598, 0x787870, 0x8f8a7a];
  for (let i = 0; i < WALL.pts.length - 1; i++) {
    const [x0, z0] = WALL.pts[i],
      [x1, z1] = WALL.pts[i + 1],
      L = Math.hypot(x1 - x0, z1 - z0),
      ry = Math.atan2(-(z1 - z0), x1 - x0);
    for (let row = 0; row < 3; row++)
      for (let s = (row % 2) * 0.3; s <= L; s += r.r(0.5, 0.72))
        for (const side of row < 2 ? [-1, 1] : [0]) {
          const u = s / L,
            x = lerp(x0, x1, u) + Math.sin(ry) * side * 0.19,
            z = lerp(z0, z1, u) + Math.cos(ry) * side * 0.19;
          b.add(
            mtx(
              x,
              groundY(x, z) + 0.14 + row * 0.29,
              z,
              r.r(-0.2, 0.2),
              ry + r.r(-0.25, 0.25),
              r.r(-0.2, 0.2),
              r.r(0.72, 0.95),
              r.r(0.4, 0.5),
              r.r(0.46, 0.6),
            ),
            r.pick(T),
          );
        }
  }
  b.build(scene, 'stone-wall').geometry.computeVertexNormals();
}
const RAILS = [0x8d8371, 0x9b907c, 0x7d7464, 0xa3957d];
function buildFences(kit) {
  const r = rng(52);
  for (const side of [-1, 1]) {
    const at = z => [fenceX(z, side), z];
    let z = PROOF.z0 + 1,
      broken = 0; // post and rail along both sides of the road
    while (z < PROOF.z1 - 3) {
      const [x0] = at(z),
        z1 = z + 2.6,
        [x1] = at(z1);
      if (x0 < PROOF.x0 + 1 || x1 < PROOF.x0 + 1) {
        z = z1;
        continue;
      }
      const y0 = groundY(x0, z),
        y1 = groundY(x1, z1);
      kit.put('box', r.pick(RAILS), x0, y0 + 0.7, z, 0.17, 1.6, 0.17, 0, 0.5, 0);
      broken = broken ? broken - 1 : r() < 0.06 ? 1 : 0;
      for (let k = 0; k < 4; k++)
        if (!(broken && k > 1))
          kit.beam(r.pick(RAILS), [x0, y0 + 0.3 + k * 0.33 + r.r(-0.03, 0.03), z], [x1, y1 + 0.3 + k * 0.33 + r.r(-0.03, 0.03), z1], 0.055);
      z = z1;
    }
  }
  const worm = (x0, z0, x1, z1) => {
    const L = Math.hypot(x1 - x0, z1 - z0),
      n = Math.floor(L / 2.6),
      nx = -(z1 - z0) / L,
      nz = (x1 - x0) / L,
      p = i => {
        const s = i % 2 ? 0.55 : -0.55,
          x = lerp(x0, x1, i / n) + nx * s,
          z = lerp(z0, z1, i / n) + nz * s;
        return [x, groundY(x, z), z];
      };
    for (let i = 0; i < n; i++) {
      const a = p(i),
        b = p(i + 1);
      for (let k = 0; k < 5; k++)
        kit.beam(r.pick(RAILS), [a[0], a[1] + 0.15 + k * 0.25 + (i % 2) * 0.1, a[2]], [b[0], b[1] + 0.15 + k * 0.25 + (i % 2) * 0.1, b[2]], 0.06);
    }
  };
  worm(-99, 47, fenceX(47, -1) - 1, 47);
  worm(-34, 76, -1, 76);
  worm(3, 76, 60, 76);
  worm(20, -61, 20, -28);
  worm(-99, -30, fenceX(-30, -1) - 1, -30);
}
function building(kit, o, W) {
  // walls, gable roof, windows; W = colours and extras
  const y = groundY(o.x, o.z) - 0.3;
  kit.at = mtx(o.x, y, o.z, 0, o.yaw, 0);
  const { w, d, h } = o,
    rise = d * 0.36,
    L = Math.hypot(d / 2 + 0.4, rise * (1 + 0.8 / d)),
    a = Math.atan2(rise, d / 2);
  kit.put('box', W.base, 0, -0.65, 0, w + 0.16, 2.7, d + 0.16);
  kit.put('dry', W.wall, 0, 0.3 + h / 2, 0, w, h, d);
  for (let i = 0; i < 10; i++) {
    const u = (i + 0.5) / 10;
    kit.put('dry', W.wall, 0, h + 0.3 + rise * u, 0, w - 0.02, rise / 10 + 0.01, d * (1 - u) + 0.02);
  } // the gable ends
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const u = (i + 0.5) / 6;
      kit.put('dry', W.roof[i % W.roof.length], 0, h + 0.42 + rise * (1 - u) * 1.04, ((s * d) / 2) * u * 1.06, w + 0.7, 0.12, L / 6 + 0.1, s * a, 0, 0);
    }
  const hole = (x, yy, s, ww, hh, c) => {
    kit.put('dry', 0xe8e2d2, x, yy, s * (d / 2 + 0.02), ww + 0.22, hh + 0.22, 0.1);
    kit.put('dry', c || 0x20262b, x, yy, s * (d / 2 + 0.06), ww, hh, 0.1);
  };
  if (W.windows)
    for (const s of [-1, 1])
      for (let f = 0; f < (W.floors || 2); f++)
        for (let i = 0; i < 4; i++) {
          const x = ((i - 1.5) * w) / 4.3;
          if (f === 0 && i === 1) hole(x, 1.35, s, 0.8, 1.7, 0x3d2c20);
          else hole(x, 1.55 + f * 2.15, s, 0.62, 1.05);
        }
  if (W.chimneys) for (const s of [-1, 1]) kit.put('dry', 0x7d4634, s * (w / 2 - 0.5), h + rise + 0.35, 0, 0.7, 1.6, 0.7);
  if (W.porch) {
    kit.put('dry', 0x8b7b62, 0, 0.55, -d / 2 - 0.9, w * 0.7, 0.2, 1.8);
    kit.put('dry', W.roof[0], 0, 2.75, -d / 2 - 0.9, w * 0.74, 0.12, 2.1, -0.14);
    for (const x of [-0.33, -0.11, 0.11, 0.33]) kit.put('dry', 0xe8e2d2, x * w, 1.65, -d / 2 - 1.7, 0.13, 2.1, 0.13);
  }
  if (W.barn) {
    for (const s of [-1, 1]) {
      kit.put('dry', 0x4a3424, 0, 2.1, s * (d / 2 + 0.03), 3.2, 3.4, 0.1);
      for (let i = -4; i <= 4; i++) if (Math.abs(i) > 1) kit.put('dry', 0x2a211a, i * 1.25, 3.6, s * (d / 2 + 0.03), 0.16, 1.3, 0.1);
    }
  }
  kit.at = null;
}
function buildFarm(kit) {
  building(kit, FARM.house, { base: 0x8b887e, wall: 0xd9d2c2, roof: [0x5b4c40, 0x665648], windows: true, chimneys: true, porch: true });
  building(kit, FARM.barn, { base: 0x8b887e, wall: 0x7d5a44, roof: [0x6a5a4a, 0x5d4f42], barn: true });
}
function blobTree(leaf, seed) {
  // a rounded broadleaf tree, 1 high: trunk and faceted clumps in one shape
  const r = rng(seed),
    P = [],
    N = [],
    C = [],
    c = new THREE.Color(),
    add = (g, m, col, shade) => {
      g = g.index ? g.toNonIndexed() : g;
      g.applyMatrix4(m);
      g.computeVertexNormals();
      c.setHex(col);
      const p = g.attributes.position,
        n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        P.push(p.getX(i), p.getY(i), p.getZ(i));
        N.push(n.getX(i), n.getY(i), n.getZ(i));
        const k = shade ? 0.6 + 0.6 * p.getY(i) : 1;
        C.push(c.r * k, c.g * k, c.b * k);
      }
    };
  add(new THREE.CylinderGeometry(0.025, 0.045, 0.5, 6), mtx(0, 0.22, 0), 0x5a4a3a);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      q = i ? r.r(0.12, 0.27) : 0,
      h = i ? r.r(0.42, 0.84) : 0.72;
    const g = new THREE.IcosahedronGeometry(r.r(0.17, 0.25), 1),
      p = g.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const k = 0.82 + 0.36 * hash2(Math.round(p.getX(j) * 90) + i * 7, Math.round(p.getY(j) * 90 + p.getZ(j) * 130));
      p.setXYZ(j, p.getX(j) * k, p.getY(j) * k * 0.85, p.getZ(j) * k);
    }
    add(g, mtx(Math.cos(a) * q, h, Math.sin(a) * q), leaf, true);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return g;
}
const TREES = []; // [x, z, height, trunk reach], also used by the checks
function buildTrees(scene) {
  const r = rng(63),
    C = COPSE;
  for (let i = 0; i < 300 && TREES.length < 13; i++) {
    const x = r.r(C.x0 + 1.4, C.x1),
      z = r.r(C.z0, C.z1);
    if (TREES.every(t => Math.hypot(t[0] - x, t[1] - z) > 1.7)) TREES.push([x, z, r.r(2.7, 3.6), 0.2]);
  } // under ten feet, a touch over life size like everything else
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) TREES.push([-38 + i * 5 + r.r(-0.6, 0.6), 58 + j * 5 + r.r(-0.6, 0.6), r.r(3.8, 4.8), 0.25]); // a small orchard behind the farm
  TREES.push([-49, 58, 7.5, 0.4], [-65, 57.5, 6.8, 0.4], [40, 60, 8, 0.4], [46, 66, 7, 0.4], [50, -48, 8, 0.4], [44, -53, 7, 0.4], [54, -40, 6.5, 0.4]);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }),
    sets = [new Bucket(blobTree(0x3f5628, 3), mat), new Bucket(blobTree(0x4a602e, 8), mat)];
  TREES.forEach(([x, z, h], i) => sets[i % 2].add(mtx(x, groundY(x, z) - 0.05, z, 0, r() * TAU, 0, h * 1.15, h, h * 1.15), 0xffffff));
  sets.forEach((s, i) => s.build(scene, 'trees-' + i));
}
const grassMat = new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide }); // blades are lit like the ground they grow from, whichever side you see
grassMat.customProgramCacheKey = () => 'grass';
grassMat.onBeforeCompile = s => {
  s.fragmentShader = s.fragmentShader.replace(
    '#include <normal_fragment_begin>',
    THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'),
  );
};
// tufts are spent where the camera goes close: x0, x1, z0, z1, share
const PATCHES = [
  [-100, 62, -62, 94, 0.45],
  [-150, -60, 330, 520, 0.12],
  [-40, 40, 440, 550, 0.08],
  [-330, -200, -560, -440, 0.1],
  [80, 200, -230, -110, 0.08],
  [-504, 440, -848, 672, 0.17],
];
const pickPatch = r => {
  let u = r(),
    i = 0;
  while (i < PATCHES.length - 1 && u > PATCHES[i][4]) u -= PATCHES[i++][4];
  return PATCHES[i];
};
function buildGrass(scene, small) {
  const P = [],
    N = [];
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26,
      x = Math.cos(a) * 0.12,
      z = Math.sin(a) * 0.12,
      l = 0.12 + 0.1 * (i % 3),
      w = 0.035;
    P.push(
      x - w * Math.sin(a),
      0,
      z + w * Math.cos(a),
      x + w * Math.sin(a),
      0,
      z - w * Math.cos(a),
      x + Math.cos(a) * l,
      1 - 0.15 * (i % 2),
      z + Math.sin(a) * l,
    );
    for (let k = 0; k < 3; k++) N.push(0, 1, 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  const r = rng(74),
    b = new Bucket(g, grassMat, { cast: false }),
    n = small ? 7000 : 26000;
  for (let i = 0; i < n; i++) {
    const q = pickPatch(r),
      x = r.r(q[0], q[1]),
      z = r.r(q[2], q[3]),
      rd = roadDist(x, z),
      grain = x < roadX(z) - 6 && z < 20 && inProof(x, z);
    if (rd < 3.2 || !onTable(x, z, 1) || nearHouse(x, z, 0.4) || onRoad(x, z, 0.3) || nearStream(x, z, 0)) continue;
    const h = grain ? r.r(0.5, 0.75) : rd < 5 ? r.r(0.4, 0.7) : r.r(0.2, 0.42),
      s = r.r(0.9, 1.5);
    b.add(
      mtx(x, groundY(x, z) - 0.02, z, 0, r() * 6, 0, s, h, s),
      r.pick(grain ? [0xa8934f, 0x988446, 0xb39f5e] : [0x65773a, 0x737f43, 0x84874c, 0x5b6f35]),
    );
  }
  chunked(b, scene, 'grass', 120, 'hide');
}
function gunShape() {
  // a 3-inch Ordnance rifle on its field carriage, pointing west, wheels on y = 0
  const b = new Body(),
    W = 0x5f6a45,
    I = 0x2b2d30,
    R = 0.87;
  B.gun = 0;
  const C = (...a) => b.cyl('gun', ...a),
    X = (...a) => b.box('gun', ...a);
  C(0.085, 0.13, 2.5, 10, -0.75, 1.18, 0, I, 0.6, 0, 0, PI / 2 - 0.02);
  C(0.13, 0.15, 0.7, 10, 0.75, 1.16, 0, I, 0.6, 0, 0, PI / 2);
  C(0.05, 0.07, 0.16, 8, 1.18, 1.16, 0, I, 0.6, 0, 0, PI / 2);
  X(2.9, 0.26, 0.24, 1.25, 0.62, 0, W, 0, 0, 0, -0.33);
  X(1.1, 0.34, 0.12, 0.15, 0.98, 0.2, W);
  X(1.1, 0.34, 0.12, 0.15, 0.98, -0.2, W);
  X(0.16, 0.16, 1.8, 0, R, 0, W);
  for (const s of [-1, 1]) {
    const z = s * 0.86;
    C(0.13, 0.13, 0.26, 8, 0, R, z, W, 0, PI / 2);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU,
        e = ((i + 0.5) / 14) * TAU;
      X(0.05, R * 0.86, 0.05, Math.sin(a) * R * 0.46, R + Math.cos(a) * R * 0.46, z, W, 0, 0, 0, -a);
      X(0.42, 0.11, 0.1, Math.sin(e) * R * 0.93, R + Math.cos(e) * R * 0.93, z, i % 2 ? W : 0x56603f, 0, 0, 0, -e);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
  return g;
}
const gunShots = g => {
  const o = [];
  for (let t = g.first; t < g.last; t += g.every) o.push(t);
  return o;
};
function buildGuns(scene) {
  const im = new THREE.InstancedMesh(gunShape(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), GUNS.length);
  im.castShadow = im.receiveShadow = true;
  im.userData.moving = im.userData.casts = true;
  im.frustumCulled = false;
  im.name = 'guns';
  scene.add(im);
  return {
    update(t) {
      GUNS.forEach((g, i) => {
        let back = 0;
        for (const s of gunShots(g)) {
          const a = t - s;
          if (a > 0 && a < 4) back = 0.75 * sstep(0, 0.22, a) * (1 - sstep(1.3, 3.4, a));
        } // it jumps back, then the crew runs it up again
        const x = g.x + back,
          e = groundY(x - 1, g.z) - groundY(x + 1, g.z);
        im.setMatrixAt(i, mtx(x, groundY(x, g.z), g.z, 0, 0, -Math.atan(e / 2)));
      });
      im.instanceMatrix.needsUpdate = true;
    },
  };
}
