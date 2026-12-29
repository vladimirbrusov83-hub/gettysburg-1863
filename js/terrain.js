// The ground. groundY(x, z) reads the very same triangles that are drawn, so feet, wheels and fences sit exactly on them.
'use strict';
const STEP = 1.5,
  NX = Math.round((TABLE.x1 - TABLE.x0) / STEP),
  NZ = Math.round((TABLE.z1 - TABLE.z0) / STEP),
  GRID = new Float32Array((NX + 1) * (NZ + 1));
const PROFILE = [
  [-110, -1.7],
  [-84, -2.6],
  [-55, -2.2],
  [-36, -2.5],
  [-20, -2.0],
  [-4, -1.0],
  [4, -0.5],
  [22, 1.0],
  [36, 1.5],
  [62, 0.3],
]; // west to east: swale, road, dip, the gentle climb to Cemetery Ridge
const smoothLine = (P, x) => {
  let i = 0;
  while (i < P.length - 2 && x > P[i + 1][0]) i++;
  return lerp(P[i][1], P[i + 1][1], sstep(P[i][0], P[i + 1][0], x));
};
const roadDist = (x, z) => Math.abs(x - roadX(z)) * ROAD_COS;
function shapeY(x, z) {
  let y = smoothLine(PROFILE, x + z * 0.06) + (fbm(x * 0.035 + 9, z * 0.035 + 4) - 0.5) * 1.3 + (fbm(x * 0.16, z * 0.16) - 0.5) * 0.16;
  for (const b of [FARM.house, FARM.barn]) {
    const d = Math.hypot(x - b.x, z - b.z);
    if (d < 15)
      y = lerp(
        b.y0 === undefined ? (b.y0 = smoothLine(PROFILE, b.x + b.z * 0.06) + (fbm(b.x * 0.035 + 9, b.z * 0.035 + 4) - 0.5) * 1.3) : b.y0,
        y,
        sstep(8, 15, d),
      );
  }
  return y - 0.16 * (1 - sstep(ROAD.half * 0.7, ROAD.half + 1.2, roadDist(x, z)));
}
for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) GRID[j * (NX + 1) + i] = shapeY(TABLE.x0 + i * STEP, TABLE.z0 + j * STEP);
function groundY(x, z) {
  const u = clamp((x - TABLE.x0) / STEP, 0, NX - 1e-6),
    v = clamp((z - TABLE.z0) / STEP, 0, NZ - 1e-6),
    i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j,
    n = j * (NX + 1) + i,
    p = GRID[n + 1],
    q = GRID[n + NX + 1];
  return a + b < 1
    ? GRID[n] + (p - GRID[n]) * a + (q - GRID[n]) * b
    : GRID[n + NX + 2] + (q - GRID[n + NX + 2]) * (1 - a) + (p - GRID[n + NX + 2]) * (1 - b);
}
function fieldPicture(size) {
  // fields, road and worn ground, painted in code
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d'),
    sx = size / (TABLE.x1 - TABLE.x0),
    sz = size / (TABLE.z1 - TABLE.z0),
    X = x => (x - TABLE.x0) * sx,
    Z = z => (z - TABLE.z0) * sz;
  const poly = (col, pts) => {
    g.fillStyle = col;
    g.beginPath();
    pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Z(p[1])));
    g.fill();
  };
  g.fillStyle = '#66783e';
  g.fillRect(0, 0, size, size);
  poly('#968748', [
    [-110, -70],
    [roadX(-70) - 5, -70],
    [roadX(20) - 5, 20],
    [-110, 20],
  ]);
  poly('#737c40', [
    [-110, 20],
    [roadX(20) - 5, 20],
    [roadX(96) - 5, 96],
    [-110, 96],
  ]); // ripe grain, pasture
  poly('#74803f', [
    [roadX(-70) + 5, -70],
    [12, -70],
    [12, 0],
    [-2, 0],
    [-2, 40],
    [roadX(40) + 5, 40],
  ]);
  poly('#5b6f39', [
    [16, -70],
    [70, -70],
    [70, 96],
    [16, 96],
  ]);
  const r = rng(12);
  for (let i = 0; i < 900; i++) {
    const x = r.r(-100, 62),
      z = r.r(-62, 94),
      s = r.r(2, 9),
      k = r() < 0.5;
    g.fillStyle = k ? 'rgba(60,72,30,.07)' : 'rgba(205,190,120,.07)';
    g.beginPath();
    g.ellipse(X(x), Z(z), s * sx, s * 0.5 * sz, r() * 3, 0, TAU);
    g.fill();
  }
  g.lineCap = 'round';
  const line = (w, col) => {
    g.strokeStyle = col;
    g.lineWidth = w * sx;
    g.beginPath();
    ROAD.pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Z(p[1])));
    g.stroke();
  };
  line(7.4, 'rgba(120,128,70,.8)');
  line(5.4, '#a58c66');
  line(4.6, '#b79d74');
  g.setLineDash([]);
  for (const o of [-0.9, 0.9]) {
    g.strokeStyle = 'rgba(110,88,60,.55)';
    g.lineWidth = 0.4 * sx;
    g.beginPath();
    ROAD.pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0] + o), Z(p[1])));
    g.stroke();
  }
  poly('rgba(150,128,88,.55)', [
    [1, 11],
    [9, 10],
    [9, 19],
    [1, 19],
  ]);
  poly('rgba(158,138,98,.6)', [
    [-60, 53],
    [-50, 45],
    [-47, 53],
    [-55, 62],
  ]);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = 4;
  t.flipY = false;
  return t;
}
function buildTerrain(scene, small) {
  const n = (NX + 1) * (NZ + 1),
    P = new Float32Array(n * 3),
    U = new Float32Array(n * 2),
    I = [];
  for (let j = 0; j <= NZ; j++)
    for (let i = 0; i <= NX; i++) {
      const k = j * (NX + 1) + i;
      P.set([TABLE.x0 + i * STEP, GRID[k], TABLE.z0 + j * STEP], k * 3);
      U.set([i / NX, j / NZ], k * 2);
      if (i < NX && j < NZ) I.push(k, k + NX + 1, k + 1, k + NX + 1, k + NX + 2, k + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ map: fieldPicture(small ? 1024 : 2048), roughness: 0.96 });
  m.customProgramCacheKey = () => 'field';
  m.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 vWP;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWP = position;');
    s.fragmentShader =
      'varying vec3 vWP;\n' +
      NOISE_GLSL +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>\n{ vec2 p = vWP.xz; float a = vn(p * .55) * .5 + vn(p * 2.3) * .3 + vn(p * vec2(9., 11.)) * .2 * clamp(1. - length(fwidth(p)) * 6., 0., 1.) + .1; diffuseColor.rgb *= .46 + .62 * a; }`,
      );
  };
  const o = new THREE.Mesh(g, m);
  o.receiveShadow = true;
  o.castShadow = true;
  o.name = 'ground';
  scene.add(o);
  // cut sides of the model and a walnut frame
  const S = [],
    add = (x, z, x2, z2) => {
      const a = groundY(x, z),
        b = groundY(x2, z2),
        y = TABLE.base;
      S.push(x, a, z, x2, y, z2, x, y, z, x, a, z, x2, b, z2, x2, y, z2);
    },
    T = TABLE;
  for (let i = 0; i < NX; i++) {
    const a = T.x0 + i * STEP,
      b = a + STEP;
    add(b, T.z0, a, T.z0);
    add(a, T.z1, b, T.z1);
  }
  for (let j = 0; j < NZ; j++) {
    const a = T.z0 + j * STEP,
      b = a + STEP;
    add(T.x0, a, T.x0, b);
    add(T.x1, b, T.x1, a);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(S, 3));
  sg.computeVertexNormals();
  const side = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: 0x5a4630, roughness: 1, side: THREE.DoubleSide }));
  side.receiveShadow = true;
  scene.add(side);
  const wood = new THREE.MeshStandardMaterial({ color: 0x4a2d1b, roughness: 0.45 }),
    W = T.x1 - T.x0,
    D = T.z1 - T.z0,
    bar = (w, h, d, x, y, z) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood);
      b.position.set(x, y, z);
      b.receiveShadow = true;
      scene.add(b);
    },
    y = T.base + 1.4;
  bar(W + 7, 4.6, 3.5, T.cx, y, T.z0 - 1.76);
  bar(W + 7, 4.6, 3.5, T.cx, y, T.z1 + 1.76);
  bar(3.5, 4.6, D, T.x0 - 1.76, y, T.cz);
  bar(3.5, 4.6, D, T.x1 + 1.76, y, T.cz);
  bar(W, 0.5, D, T.cx, T.base, T.cz);
  return o;
}
