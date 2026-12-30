// Woods, orchards, garden trees, field and road fences, boulders: all set out by rule from the tables in map.js.
'use strict';
const LODS = []; // chunks that switch to a simpler shape when far from the camera
function landDetail(eye, reach) {
  for (const o of LODS) {
    if (!o.far) {
      o.im.visible = eye.distanceTo(o.near.boundingSphere.center) < reach * 2.4;
      continue;
    }
    const g = eye.distanceTo(o.near.boundingSphere.center) - o.near.boundingSphere.radius > reach ? o.far : o.near;
    if (o.im.geometry !== g) o.im.geometry = g;
  }
}
function chunked(bucket, scene, name, size, farGeo) {
  // cut a big scatter into squares of the map, so what is out of view is skipped
  const cells = new Map();
  bucket.m.forEach((m, i) => {
    const k = Math.floor(m.elements[12] / size) + '|' + Math.floor(m.elements[14] / size);
    if (!cells.has(k)) cells.set(k, new Bucket(null, bucket.mat, bucket.o));
    const b = cells.get(k);
    b.m.push(m);
    b.c.push(bucket.c[i]);
    b.ord.push(0);
  });
  cells.forEach(b => {
    const g = new THREE.BufferGeometry(),
      box = new THREE.Box3(),
      v = new THREE.Vector3();
    g.setIndex(bucket.geo.index);
    for (const k in bucket.geo.attributes) g.setAttribute(k, bucket.geo.attributes[k]);
    b.m.forEach(m => box.expandByPoint(v.setFromMatrixPosition(m)));
    g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    g.boundingSphere.radius += 12;
    b.geo = g;
    const im = b.build(scene, name);
    im.frustumCulled = true;
    if (farGeo === 'hide') LODS.push({ im, near: g, far: null });
    else if (farGeo) {
      const f = farGeo.clone();
      f.boundingSphere = g.boundingSphere;
      LODS.push({ im, near: g, far: f });
    }
  });
}
const WOODTREES = [],
  PANELS = []; // [x, z, height] and [x, z, x2, z2, kind], also read by the checks
const inProof = (x, z) => x > PROOF.x0 && x < PROOF.x1 && z > PROOF.z0 && z < PROOF.z1,
  inTown = (x, z) => x > -22 && x < 212 && z > -520 && z < -222;
const onTable = (x, z, pad) => x > TABLE.x0 + pad && x < TABLE.x1 - pad && z > TABLE.z0 + pad && z < TABLE.z1 - pad;
const inStream = lineFinder(STREAMS),
  nearStream = (x, z, pad) => !!inStream(x, z, pad),
  nearHouse = (x, z, pad) => !!houseAt(x, z, pad);
function woodTree(leaf, seed, fine) {
  // a light tree for woods: a trunk and a few clumps; the plain one stands far from the camera
  const r = rng(seed),
    P = [],
    N = [],
    C = [],
    c = new THREE.Color(),
    add = (g, m, col, leafy) => {
      g = (g.index ? g.toNonIndexed() : g).applyMatrix4(m);
      c.setHex(col);
      const p = g.attributes.position,
        n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        P.push(p.getX(i), p.getY(i), p.getZ(i));
        N.push(n.getX(i), n.getY(i), n.getZ(i));
        const k = leafy ? 0.45 + 0.75 * p.getY(i) : 1;
        C.push(c.r * k, c.g * k, c.b * k);
      }
    };
  add(new THREE.CylinderGeometry(0.02, 0.035, 0.55, 5, 1, true), mtx(0, 0.24, 0), 0x55463a);
  [
    [0, 0.76, 0, 0.27],
    [0.17, 0.56, 0.05, 0.24],
    [-0.12, 0.55, 0.14, 0.23],
    [-0.04, 0.52, -0.17, 0.24],
    ...(fine ? [[0.12, 0.74, -0.12, 0.17], [-0.15, 0.71, -0.03, 0.18], [0.03, 0.68, 0.17, 0.18], [0.2, 0.44, -0.1, 0.15], [-0.2, 0.43, 0.02, 0.15]] : []),
  ].forEach(([x, y, z, s], i) => add(clump(s, fine ? 2 : 1, i + seed, r.r(0.85, 1.05)), mtx(x, y, z, 0, r() * 3), leaf, true)); // prettier-ignore
  const g = new THREE.BufferGeometry();
  [
    ['position', P],
    ['normal', N],
    ['color', C],
  ].forEach(([k, a]) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)));
  return g;
}
const TREES_CUT = []; // [wood, trees it would have, trees left out because somebody passes there]
function buildWoods(scene, small) {
  const r = rng(2024),
    gap = small ? 7.4 : 5.2,
    put = (x, z, h) => WOODTREES.push([x, z, h]);
  TREES_CUT.length = 0;
  for (const w of WOODS) {
    const R = Math.max(w[3], w[4]) + 6;
    let all = 0,
      cut = 0;
    for (let x = w[1] - R; x < w[1] + R; x += gap)
      for (let z = w[2] - R; z < w[2] + R; z += gap) {
        const a = x + r.r(-0.42, 0.42) * gap,
          b = z + r.r(-0.42, 0.42) * gap,
          h = r.r(6.4, 9.8);
        if (
          inWood(a, b) === w &&
          onTable(a, b, 2) &&
          !onRoad(a, b, 1.6) &&
          !nearStream(a, b, 1) &&
          lineDist(a, b, WALL.pts) > 1.2 &&
          !nearHouse(a, b, 2.4) &&
          lineDist(a, b, RAILBED.pts) > 3
        ) {
          if (THINNED.some(([p, q, m, n]) => ((a - p) / m) ** 2 + ((b - q) / n) ** 2 < 1) && Math.floor(a * 7 + b * 13) % 6) continue;
          all++;
          // in the way of soldiers? then a step or two aside, between their lanes, if there is room
          const at = [
            [0, 0],
            [1, 0.3],
            [-1, -0.3],
            [0.3, -1],
            [-0.3, 1],
            [1.7, 1],
            [-1.7, -1],
            [1, -1.7],
            [-1, 1.7],
          ].find(([p, q]) => !taken(a + p, b + q, 0.72) && inWood(a + p, b + q) && !onRoad(a + p, b + q, 1.6) && !nearHouse(a + p, b + q, 2.4));
          if (at) put(a + at[0], b + at[1], h);
          else cut++;
        }
      }
    TREES_CUT.push([w[0], all, cut]);
  }
  for (const [, x, z, a, b] of ORCHARDS)
    for (let i = -a; i <= a; i += 4.4)
      for (let j = -b; j <= b; j += 4.4) {
        const p = x + i + r.r(-0.4, 0.4),
          q = z + j + r.r(-0.4, 0.4);
        const h = r.r(3.4, 4.4);
        if (!onRoad(p, q, 1.6) && !nearHouse(p, q, 1.6) && !taken(p, q, 1.3)) put(p, q, h);
      }
  for (let i = 0; i < 420; i++) {
    const town = i < 200,
      x = town ? r.r(-20, 205) : r.r(TABLE.x0, TABLE.x1),
      z = town ? r.r(-515, -225) : r.r(TABLE.z0, TABLE.z1);
    if (
      !inProof(x, z) &&
      onTable(x, z, 3) &&
      !taken(x, z, 1.3) &&
      !onRoad(x, z, 1.4) &&
      !nearHouse(x, z, 1.6) &&
      !inWood(x, z, 4) &&
      !nearStream(x, z, 0.5) &&
      lineDist(x, z, RAILBED.pts) > 3
    )
      put(x, z, town ? r.r(4, 6) : r.r(5, 8.5));
  } // gardens, and lone trees
  for (const s of STREAMS)
    for (let i = 0; i < s.pts.length - 1; i++)
      for (let u = 0; u < 1; u += 0.34) {
        const x = lerp(s.pts[i][0], s.pts[i + 1][0], u) + r.r(3, 6) * (r() < 0.5 ? -1 : 1),
          z = lerp(s.pts[i][1], s.pts[i + 1][1], u) + r.r(-4, 4);
        if (r() < 0.6 && !taken(x, z, 1.3) && !inProof(x, z) && onTable(x, z, 3) && !onRoad(x, z, 1.6) && !nearHouse(x, z, 1.6) && !nearStream(x, z, 0.6))
          put(x, z, r.r(4, 7));
      }
  const mat = photoMat('leaf', { vertexColors: true }),
    LEAF = [0x3a5228, 0x46602d, 0x334a2a],
    sets = LEAF.map((c, i) => new Bucket(woodTree(c, 5 + i, !small), mat));
  WOODTREES.forEach(([x, z, h], i) => {
    const v = Math.round(r.r(215, 255));
    sets[i % 3].add(mtx(x, groundY(x, z) - 0.1, z, 0, r() * TAU, 0, h * 1.05, h, h * 1.05), v * 65793);
  });
  sets.forEach((s, i) => chunked(s, scene, 'woods-' + i, small ? 140 : 70, small ? null : woodTree(LEAF[i], 5 + i)));
}
function farPanel() {
  const m = new Mould();
  for (const y of [0.45, 1.05]) m.put('', RAILS[0], 0.5, y, 0, 1, 0.26, 0.1);
  return m.geo();
}
function panel(kind) {
  // one length of fence, 1 long, rails and one post
  const m = new Mould(),
    n = kind === 'worm' ? 5 : 4,
    t = kind === 'worm' ? 0.13 : 0.1;
  for (let k = 0; k < n; k++) m.put('', RAILS[k % 4], 0.5, 0.2 + k * (kind === 'worm' ? 0.25 : 0.35), 0, kind === 'worm' ? 1.1 : 1, t, t);
  if (kind === 'post') m.put('', RAILS[2], 0, 0.7, 0, 0.065, 1.7, 0.17);
  return m.geo();
}
function buildFieldFences(scene) {
  const r = rng(99),
    SETS = { worm: new Bucket(panel('worm'), null), post: new Bucket(panel('post'), null) };
  const ok = (x, z, whole) =>
    !inProof(x, z) &&
    (whole || !taken(x, z, 1.15)) &&
    lineDist(x, z, WALL.pts) > 1 &&
    onTable(x, z, 1.5) &&
    !onRoad(x, z, 0.9) &&
    !nearHouse(x, z, 0.8) &&
    !nearStream(x, z, 0.8) &&
    lineDist(x, z, RAILBED.pts) > 2.4;
  const run = (ax, az, bx, bz, kind, far, road) => {
    const L = Math.hypot(bx - ax, bz - az),
      n = Math.max(1, Math.round(L / 2.7)),
      nx = -(bz - az) / L,
      nz = (bx - ax) / L,
      w = kind === 'worm' ? 0.5 : 0;
    let gap = 0;
    const p = i => {
      const s = i % 2 ? w : -w;
      return [lerp(ax, bx, i / n) + nx * s, lerp(az, bz, i / n) + nz * s];
    };
    for (let i = 0; i < n; i++) {
      const a = p(i),
        b = p(i + 1),
        mx = (a[0] + b[0]) / 2,
        mz = (a[1] + b[1]) / 2;
      if (gap ? gap-- : r() < 0.012 && (gap = 2)) continue;
      const whole = road && mz > HELD.z0 && mz < HELD.z1;
      if (!ok(...a, whole) || !ok(...b, whole) || !ok(mx, mz, whole) || !far(mx, mz)) continue; // a few openings
      PANELS.push([a[0], a[1], b[0], b[1], kind]);
    }
  };
  for (const o of ROADS)
    if (o.fence)
      for (const side of [-1, 1])
        for (let i = 0; i < o.pts.length - 1; i++) {
          const [ax, az] = o.pts[i],
            [bx, bz] = o.pts[i + 1],
            L = Math.hypot(bx - ax, bz - az),
            k = (side * (o.w / 2 + 1.9)) / L,
            dx = -(bz - az) * k,
            dz = (bx - ax) * k;
          run(ax + dx, az + dz, bx + dx, bz + dz, o.fence, (x, z) => !inTown(x, z), o.name === 'Emmitsburg Road');
        }
  const field = (x, z) =>
    !inTown(x, z) &&
    !inWood(x, z, 2) &&
    !onRoad(x, z, 3.4) &&
    !ORCHARDS.some(q => Math.abs(x - q[1]) < q[3] + 2 && Math.abs(z - q[2]) < q[4] + 2) &&
    !(Math.hypot(x + 106, z - 489) < 30) &&
    !(Math.abs(x - 4) < 28 && Math.abs(z - 494) < 46);
  eachCell((i, j, q) => {
    if (hash2(i + 7, j * 3) < 0.62) run(...q[0], ...q[1], 'worm', field);
    if (hash2(i * 5, j + 11) < 0.62) run(...q[0], ...q[3], 'worm', field);
  });
  BUILT.forEach((b, i) => {
    // garden fences behind the town houses
    if (!/House in/.test(b.name) || i % 3 === 0) return;
    const c = Math.cos(b.yaw),
      q = Math.sin(b.yaw),
      at = (u, v) => [b.x + u * c + v * q, b.z - u * q + v * c],
      w = b.w / 2 + 0.6,
      y = b.d / 2 + 1.2,
      P = [at(-w, y), at(-w, y + 8), at(w, y + 8), at(w, y)];
    for (let k = 0; k < 3; k++) run(...P[k], ...P[k + 1], 'post', () => true);
  });
  PANELS.forEach(([ax, az, bx, bz, kind]) => {
    const y = groundY(ax, az),
      y2 = groundY(bx, bz),
      L = Math.hypot(bx - ax, bz - az),
      m = new THREE.Matrix4();
    m.set(bx - ax, 0, -(bz - az) / L, ax, y2 - y, 1, 0, y, bz - az, 0, (bx - ax) / L, az, 0, 0, 0, 1);
    SETS[kind].add(m, Math.round(r.r(215, 255)) * 65793);
  });
  const mat = photoMat('timber', { vertexColors: true });
  for (const k in SETS) {
    SETS[k].mat = mat;
    chunked(SETS[k], scene, 'fence-' + k, 140, farPanel());
  }
}
function buildBoulders(scene) {
  const r = rng(490),
    b = new Bucket(stoneShape(1, 3), photoMat('rock')),
    G = [0x8e8b82, 0x7c7a72, 0x9b978b, 0x87837a];
  const spread = (n, x, z, a, d, s0, s1) => {
    for (let i = 0; i < n; i++) {
      const px = x + r.r(-a, a),
        pz = z + r.r(-d, d),
        s = lerp(s0, s1, Math.pow(r(), 3));
      if (onRoad(px, pz, s / 2 + 0.3) || nearStream(px, pz, s / 2) || taken(px, pz, s * 0.75 + 0.4)) continue;
      b.add(mtx(px, groundY(px, pz) + s * 0.12, pz, r.r(-0.3, 0.3), r() * 6, r.r(-0.3, 0.3), s * r.r(0.9, 1.4), s * r.r(0.55, 0.9), s), r.pick(G));
    }
  };
  spread(700, -4, 494, 24, 42, 0.7, 3.4);
  spread(170, -106, 489, 19, 18, 1, 5.4);
  spread(60, -70, 505, 16, 26, 0.7, 2.6);
  spread(90, 270, -146, 46, 70, 0.7, 2.4);
  spread(120, -40, 590, 60, 60, 0.7, 2.6);
  b.build(scene, 'boulders');
}
function buildWorks(scene) {
  // logs laid lengthways, held by stakes, with earth thrown up in front
  const m = new Mould(),
    r = rng(8);
  for (let i = 0; i < WORKS.pts.length - 1; i++) {
    const [ax, az] = WORKS.pts[i],
      [bx, bz] = WORKS.pts[i + 1],
      L = Math.hypot(bx - ax, bz - az),
      n = Math.ceil(L / 3),
      yaw = -Math.atan2(bz - az, bx - ax);
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n,
        x = lerp(ax, bx, u),
        z = lerp(az, bz, u),
        w = L / n / 2,
        tilt = Math.atan2(groundY(x + Math.cos(yaw) * w, z - Math.sin(yaw) * w) - groundY(x - Math.cos(yaw) * w, z + Math.sin(yaw) * w), 2 * w);
      for (let q = 0; q < 4; q++)
        m.put('', r.pick([0x5c4630, 0x6a5238, 0x4f3c2a]), x, groundY(x, z) + 0.12 + q * 0.26, z, 2 * w + 0.3, 0.26, 0.28, 0, yaw, tilt);
      m.put('', 0x6b5c42, x + Math.sin(-yaw) * -0.45, groundY(x, z) + 0.15, z - Math.cos(yaw) * 0.45, 2 * w, 0.6, 0.7, 0.5, yaw, tilt);
    }
  }
  const im = new THREE.Mesh(m.geo(), photoMat('timber', { vertexColors: true }));
  im.castShadow = im.receiveShadow = true;
  im.name = 'works';
  scene.add(im);
  return im;
}
