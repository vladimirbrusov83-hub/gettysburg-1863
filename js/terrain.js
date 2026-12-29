// The ground. groundY(x, z) reads the very same triangles that are drawn, so feet, wheels and fences sit exactly on them.
'use strict';
const STEP = 3.2,
  NX = Math.round((TABLE.x1 - TABLE.x0) / STEP),
  NZ = Math.round((TABLE.z1 - TABLE.z0) / STEP);
const GRID = new Float32Array((NX + 1) * (NZ + 1));
function lineDist(x, z, P) {
  // distance to a line of points
  let best = 1e9;
  for (let i = 0; i < P.length - 1; i++) {
    const ax = P[i][0],
      az = P[i][1],
      dx = P[i + 1][0] - ax,
      dz = P[i + 1][1] - az;
    const u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1),
      d = Math.hypot(x - ax - dx * u, z - az - dz * u);
    if (d < best) best = d;
  }
  return best;
}
const roadDist = (x, z) => lineDist(x, z, ROAD.pts);
{
  // real heights, joined by smooth curves, plus a little roughness
  const H = HEIGHTS,
    val = H.rows.map(r => {
      const a = [];
      for (let i = 0; i < r.length; i += 2) a.push((parseInt(r.substr(i, 2), 36) / 10 + H.low - H.zero) * H.up);
      return a;
    });
  const at = (i, j) => val[clamp(j, 0, H.nz - 1)][clamp(i, 0, H.nx - 1)];
  const cr = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  for (let j = 0; j <= NZ; j++)
    for (let i = 0; i <= NX; i++) {
      const x = TABLE.x0 + i * STEP,
        z = TABLE.z0 + j * STEP,
        u = (x - H.x0) / H.step,
        v = (z - H.z0) / H.step,
        a = Math.floor(u),
        b = Math.floor(v),
        R = [];
      for (let k = -1; k < 3; k++) R.push(cr(at(a - 1, b + k), at(a, b + k), at(a + 1, b + k), at(a + 2, b + k), u - a));
      GRID[j * (NX + 1) + i] = cr(R[0], R[1], R[2], R[3], v - b) + (fbm(x * 0.05 + 9, z * 0.05 + 4) - 0.5) * 0.5;
    }
}
function groundY(x, z) {
  const u = clamp((x - TABLE.x0) / STEP, 0, NX - 1e-6),
    v = clamp((z - TABLE.z0) / STEP, 0, NZ - 1e-6),
    i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j;
  const n = j * (NX + 1) + i,
    p = GRID[n + 1],
    q = GRID[n + NX + 1],
    s = GRID[n + NX + 2];
  return a + b < 1 ? GRID[n] + (p - GRID[n]) * a + (q - GRID[n]) * b : s + (q - s) * (1 - a) + (p - s) * (1 - b);
}
function buildTerrain(scene, small) {
  const m = new THREE.MeshStandardMaterial({ map: fieldPicture(small), roughness: 0.96 }),
    CX = 45,
    CZ = 48,
    n = new THREE.Vector3();
  m.customProgramCacheKey = () => 'field';
  m.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 vWP;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWP = position;');
    s.fragmentShader =
      'varying vec3 vWP;\n' +
      NOISE_GLSL +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `{ vec2 p = vWP.xz, w = vec2(vn(p * .9), vn(p * .9 + 40.)) - .5;
      diffuseColor.rgb *= mapTexelToLinear(texture2D(map, vUv + w * vec2(${(1.1 / (TABLE.x1 - TABLE.x0)).toFixed(6)}, ${(1.1 / (TABLE.z1 - TABLE.z0)).toFixed(6)}))).rgb;
      float f = length(fwidth(p)), a = vn(p * .55) * .5 + mix(.5, vn(p * 2.3), clamp(1.4 - f * 2., 0., 1.)) * .3 + mix(.5, vn(p * vec2(9., 11.)), clamp(1. - f * 6., 0., 1.)) * .2 + .1;
      diffuseColor.rgb *= .46 + .62 * a; }`,
      );
  };
  const h = (i, j) => GRID[clamp(j, 0, NZ) * (NX + 1) + clamp(i, 0, NX)];
  for (let cj = 0; cj < NZ; cj += CZ)
    for (let ci = 0; ci < NX; ci += CX) {
      // in pieces, so what is out of view is skipped
      const w = Math.min(CX, NX - ci),
        d = Math.min(CZ, NZ - cj),
        P = [],
        N = [],
        U = [],
        I = [];
      for (let j = 0; j <= d; j++)
        for (let i = 0; i <= w; i++) {
          const a = ci + i,
            b = cj + j,
            k = j * (w + 1) + i;
          P.push(TABLE.x0 + a * STEP, h(a, b), TABLE.z0 + b * STEP);
          U.push(a / NX, b / NZ);
          n.set(h(a - 1, b) - h(a + 1, b), 2 * STEP, h(a, b - 1) - h(a, b + 1)).normalize();
          N.push(n.x, n.y, n.z);
          if (i < w && j < d) I.push(k, k + w + 1, k + 1, k + w + 1, k + w + 2, k + 1);
        }
      const g = new THREE.BufferGeometry();
      g.setIndex(I);
      [
        ['position', P, 3],
        ['normal', N, 3],
        ['uv', U, 2],
      ].forEach(([q, a, s]) => g.setAttribute(q, new THREE.Float32BufferAttribute(a, s)));
      const o = new THREE.Mesh(g, m);
      o.receiveShadow = o.castShadow = true;
      o.name = 'ground';
      scene.add(o);
    }
  // cut sides of the model and a walnut frame
  const S = [],
    T = TABLE,
    y = T.base,
    add = (x, z, x2, z2) => {
      const a = groundY(x, z),
        b = groundY(x2, z2);
      S.push(x, a, z, x2, y, z2, x, y, z, x, a, z, x2, b, z2, x2, y, z2);
    };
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
  scene.add(new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: 0x5a4630, roughness: 1, side: THREE.DoubleSide })));
  const wood = new THREE.MeshStandardMaterial({ color: 0x2e1c12, roughness: 0.45 }),
    W = T.x1 - T.x0,
    D = T.z1 - T.z0,
    B = 14;
  const bar = (w, d, x, z, t) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, t || 11, d), wood);
    b.position.set(x, y + (t ? 0 : 3), z);
    scene.add(b);
  };
  bar(W + 2 * B, B, T.cx, T.z0 - B / 2 - 0.05);
  bar(W + 2 * B, B, T.cx, T.z1 + B / 2 + 0.05);
  bar(B, D, T.x0 - B / 2 - 0.05, T.cz);
  bar(B, D, T.x1 + B / 2 + 0.05, T.cz);
  bar(W, D, T.cx, T.cz, 1);
}
