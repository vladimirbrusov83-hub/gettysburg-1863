// The town, farms and landmark buildings. Each style is modelled once from boxes, then copied; houses are set out along the streets by rule.
'use strict';
const SURF = new Map(); // which photographed surface a colour stands for, see `town` in photo.js
[
  [0x8a4a38, 0x93513d, 0x84422f, 0x92503c, 0x8e4c3a, 0x9a5a44, 0x8c4b3a, 0x8f4e3a, 0x96543f, 0x7d4634], // brick
  [0xd9d2c2, 0xcfc7b4, 0x7d5a44, 0xdcd6c8, 0xb5a485, 0x7a6a56, 0xe0dacb], // boards
  [0x9a9384, 0x9d9686, 0x8b887e, 0x6e5a50, 0x5a4c46], // stone
  [0x5b4c40, 0x665648, 0x6a5a4a, 0x5d4f42], // shingles
  [0x6d6a66, 0x77736d, 0x5f5a54], // tin
].forEach((a, i) => a.forEach(c => SURF.set(c, i + 1)));
class Mould {
  // collects boxes into one coloured shape
  constructor() {
    this.P = [];
    this.N = [];
    this.C = [];
    this.S = [];
  }
  put(kind, c, x, y, z, sx, sy, sz, rx, ry, rz) {
    const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed().applyMatrix4(mtx(x, y, z, rx, ry, rz, sx, sy, sz)),
      q = new THREE.Color().setHex(c),
      p = g.attributes.position.array,
      n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i += 3) {
      this.P.push(p[i], p[i + 1], p[i + 2]);
      this.N.push(n[i], n[i + 1], n[i + 2]);
      this.C.push(q.r, q.g, q.b);
      this.S.push(SURF.get(c) || 0);
    }
  }
  geo() {
    const g = new THREE.BufferGeometry();
    [
      ['position', this.P],
      ['normal', this.N],
      ['color', this.C],
    ].forEach(([k, a]) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)));
    g.setAttribute('surf', new THREE.Float32BufferAttribute(this.S, 1));
    return g;
  }
}
const SHINGLE = [0x5b4c40, 0x665648],
  TIN = [0x6d6a66, 0x77736d],
  BASE = 0x8b887e,
  WHITE = 0xe8e2d2;
const STYLE = {
  // footprint, height, and what the shared house builder should add
  brick: { w: 8, d: 6, h: 4.6, wall: 0x8a4a38, roof: SHINGLE, windows: true, chimneys: true, porch: true },
  white: { w: 7.6, d: 6, h: 4.6, wall: 0xd9d2c2, roof: SHINGLE, windows: true, chimneys: true, porch: true },
  stone: { w: 7.6, d: 6, h: 4.4, wall: 0x9a9384, roof: SHINGLE, windows: true, chimneys: true, porch: true },
  cabin: { w: 5.8, d: 4.6, h: 2.5, wall: 0xcfc7b4, roof: SHINGLE, windows: true, floors: 1, chimneys: true },
  barn: { w: 11, d: 7.6, h: 4.8, wall: 0x7d5a44, roof: [0x6a5a4a, 0x5d4f42], barn: true },
  stonebarn: { w: 13, d: 8, h: 5, wall: 0x9d9686, roof: [0x6a5a4a, 0x5d4f42], barn: true },
  brickbarn: { w: 13, d: 8, h: 5, wall: 0x8f4e3a, roof: [0x6a5a4a, 0x5d4f42], barn: true },
  row: { w: 6.6, d: 5.6, h: 4.7, wall: 0x93513d, roof: SHINGLE, windows: true, chimneys: true },
  rowWhite: { w: 6, d: 5.4, h: 4.5, wall: 0xdcd6c8, roof: SHINGLE, windows: true, chimneys: true },
  rowTan: { w: 6.2, d: 5.4, h: 4.5, wall: 0xb5a485, roof: TIN, windows: true, chimneys: true },
  tall: { w: 7.2, d: 5.8, h: 6.8, wall: 0x84422f, roof: TIN, windows: true, floors: 3, chimneys: true },
  shed: { w: 3.8, d: 3, h: 2.1, wall: 0x7a6a56, roof: SHINGLE },
  seminary: { w: 15, d: 7.6, h: 8.9, wall: 0x92503c, roof: TIN, windows: true, floors: 4, chimneys: true, cupola: 1.5 },
  college: { w: 16, d: 7.6, h: 7, wall: 0xe0dacb, roof: TIN, windows: true, floors: 3, chimneys: true, cupola: 1.6, columns: true },
  courthouse: { w: 9.6, d: 7.4, h: 5.6, wall: 0x8e4c3a, roof: TIN, windows: true, cupola: 1.2 },
  station: { w: 8.4, d: 5.6, h: 4.6, wall: 0x9a5a44, roof: TIN, windows: true, cupola: 0.7 },
  church: { w: 9, d: 5.6, h: 5.2, wall: 0x8c4b3a, roof: SHINGLE, windows: true, floors: 1, spire: true },
  gatehouse: { w: 11, d: 4 },
};
function mould(name) {
  const m = new Mould(),
    W = Object.assign({ base: BASE }, STYLE[name]),
    top = W.h + (W.d || 0) * 0.36;
  if (W.ruin) {
    // burned: a low broken shell, charred beams and ash
    const r = rng(41);
    m.put('', 0x3a3632, 0, 0.02, 0, W.w - 0.4, 0.2, W.d - 0.4);
    for (let i = 0; i < 9; i++) {
      const u = (i + 0.5) / 9 - 0.5;
      for (const s of [-1, 1]) {
        m.put('', i % 2 ? 0x6e5a50 : 0x5a4c46, u * W.w, 0.2, (s * W.d) / 2, W.w / 9, r.r(0.8, 2.6), 0.4);
        m.put('', i % 2 ? 0x5a4c46 : 0x6e5a50, (s * W.w) / 2, 0.2, u * W.d, 0.4, r.r(0.8, 2.6), W.d / 9);
      }
      m.put('', 0x1c1917, r.r(-0.35, 0.35) * W.w, 0.4, r.r(-0.35, 0.35) * W.d, 0.22, 0.22, r.r(1.5, 3), r.r(-0.2, 0.2), r.r(0, 3));
    }
    return m.geo();
  }
  if (name === 'gatehouse') {
    // two square brick towers joined by an arch
    for (const s of [-1, 1]) {
      const x = s * 3.7;
      m.put('', BASE, x, -0.9, 0, 3.8, 2.4, 4.2);
      m.put('', 0x96543f, x, 3.6, 0, 3.6, 6.8, 4);
      m.put('', 0xcfc4ae, x, 7.1, 0, 4.4, 0.3, 4.8);
      m.put('', 0x5f5a54, x, 7.4, 0, 3.9, 0.35, 4.2);
      for (const f of [-1, 1])
        for (const y of [2, 4.9]) {
          m.put('', WHITE, x, y, f * 2.02, 1, 1.7, 0.1);
          m.put('', 0x20262b, x, y, f * 2.06, 0.7, 1.4, 0.1);
        }
    }
    m.put('', 0x96543f, 0, 5.1, 0, 3.9, 1.6, 2.6);
    m.put('', 0xcfc4ae, 0, 6, 0, 4, 0.25, 3);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) m.put('', 0x96543f, s * (1.75 - i * 0.28), 3.55 + i * 0.25, 0, 0.5, 0.9, 2.6);
    return m.geo();
  }
  building(m, { x: 0, z: 0, yaw: 0, w: W.w, d: W.d, h: W.h }, W);
  if (W.cupola) {
    const k = W.cupola,
      y = top + 0.2;
    m.put('', WHITE, 0, y + 0.4 * k, 0, 1.9 * k, 1.2 * k, 1.9 * k);
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.put('', WHITE, a * 0.62 * k, y + 1.6 * k, b * 0.62 * k, 0.2 * k, 1.4 * k, 0.2 * k);
    for (let i = 0; i < 4; i++) m.put('', 0x77736d, 0, y + (2.35 + i * 0.22) * k, 0, (1.7 - i * 0.4) * k, 0.23 * k, (1.7 - i * 0.4) * k);
    m.put('', WHITE, 0, y + 3.5 * k, 0, 0.08, 0.9 * k, 0.08);
  }
  if (W.columns) {
    m.put('', WHITE, 0, W.h - 0.4, -W.d / 2 - 1.3, 6.4, 0.8, 2.8);
    for (const x of [-2.7, -0.9, 0.9, 2.7]) m.put('', WHITE, x, W.h / 2 - 0.3, -W.d / 2 - 2.3, 0.5, W.h - 0.6, 0.5);
    m.put('', BASE, 0, 0, -W.d / 2 - 1.4, 6.8, 1, 3);
  }
  if (W.spire) {
    const x = W.w / 2 - 0.6;
    m.put('', 0x8c4b3a, x, 3.8, 0, 2.4, 8, 2.4);
    m.put('', WHITE, x, 8.5, 0, 1.9, 1.6, 1.9);
    for (let i = 0; i < 9; i++) m.put('', 0x5f5a54, x, 9.5 + i * 0.6, 0, 1.7 - i * 0.18, 0.62, 1.7 - i * 0.18);
  }
  return m.geo();
}
const BUILT = []; // every building: style, name, place, footprint. Trees, fences, figures and the checks all read this
const boxCorners = (b, pad) => {
  const c = Math.cos(b.yaw),
    s = Math.sin(b.yaw),
    u = b.w / 2 + pad,
    v = b.d / 2 + pad;
  return [
    [-u, -v],
    [u, -v],
    [u, v],
    [-u, v],
  ].map(([a, e]) => [b.x + a * c + e * s, b.z - a * s + e * c]);
};
function insideBox(x, z, b, pad) {
  const c = Math.cos(b.yaw),
    s = Math.sin(b.yaw),
    dx = x - b.x,
    dz = z - b.z,
    far = b.w + b.d + pad;
  if (dx > far || dx < -far || dz > far || dz < -far) return false;
  return Math.abs(dx * c - dz * s) < b.w / 2 + pad && Math.abs(dx * s + dz * c) < b.d / 2 + pad;
}
function boxesTouch(a, b, pad) {
  // separating axes of two turned rectangles
  if (Math.hypot(a.x - b.x, a.z - b.z) > (Math.hypot(a.w, a.d) + Math.hypot(b.w, b.d)) / 2 + pad) return false;
  const A = boxCorners(a, pad),
    B2 = boxCorners(b, 0);
  for (const yaw of [a.yaw, a.yaw + PI / 2, b.yaw, b.yaw + PI / 2]) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      f = P => P.map(p => p[0] * c - p[1] * s),
      p = f(A),
      q = f(B2);
    if (Math.max(...p) < Math.min(...q) || Math.max(...q) < Math.min(...p)) return false;
  }
  return true;
}
const WAYS = ROADS.concat(STREETS);
const onRoad = lineFinder(WAYS);
for (const [k, of] of [
  ['ruinHouse', 'white'],
  ['ruinBarn', 'brickbarn'],
])
  STYLE[k] = { ruin: true, w: STYLE[of].w, d: STYLE[of].d, h: 2 };
function place(style, name, x, z, yaw, must) {
  // stands only where there is room
  const W = STYLE[style],
    b = { style, name, x, z, yaw, w: W.w, d: W.d };
  if (!must) {
    if (BUILT.some(o => boxesTouch(b, o, 0.7))) return false;
    const c = boxCorners(b, 0);
    for (let i = 0; i < 4; i++)
      for (const u of [0, 0.5]) {
        const q = c[(i + 1) % 4];
        if (onRoad(lerp(c[i][0], q[0], u), lerp(c[i][1], q[1], u), 0.2)) return false;
      }
  }
  if (!must && boxCorners(b, 0).some(p => nearStream(p[0], p[1], 1.2))) return false;
  BUILT.push(b);
  return true;
}
function planBuildings() {
  const r = rng(314),
    F = FARM;
  BUILT.push({ style: null, name: 'Codori farmhouse', ...F.house }, { style: null, name: 'Codori barn', ...F.barn });
  [
    ['seminary', 'Lutheran Seminary', -132, -405, PI / 2],
    ['gatehouse', 'Evergreen Cemetery gatehouse', 111, -159, -0.96],
    ['college', 'Pennsylvania College', 26, -500, PI],
    ['courthouse', 'Adams County Courthouse', 79, -351, -PI / 2],
    ['station', 'Railroad station', 101, -439, PI / 2],
    ['church', 'Christ Lutheran Church', 66, -379, PI / 2],
    ['church', 'St. James Lutheran Church', 139, -379, PI / 2],
  ].forEach(b => place(...b, true));
  for (const [n, style, x, z, yaw, barn, bs] of FARMS) {
    place(style, n, x, z, yaw, true);
    if (barn) place(bs || 'barn', n + ', barn', x + barn[0], z + barn[1], yaw, true);
    if (n === 'Bliss farm') BUILT.slice(-2).forEach((b, i) => (b.bliss = [b.name, b.style, i ? 'ruinBarn' : 'ruinHouse']));
  }
  for (const s of STREETS)
    for (let i = 0; i < s.pts.length - 1; i++) {
      // houses shoulder to shoulder near the square, looser at the edges
      const [ax, az] = s.pts[i],
        [bx, bz] = s.pts[i + 1],
        L = Math.hypot(bx - ax, bz - az),
        ux = (bx - ax) / L,
        uz = (bz - az) / L;
      for (const side of [-1, 1])
        for (let q = 2; q < L - 2;) {
          const far = clamp(Math.hypot(ax + ux * q - 90, az + uz * q + 388) / 150, 0, 1),
            st = r.pick(far < 0.45 ? ['row', 'row', 'rowWhite', 'rowTan', 'tall'] : ['row', 'rowWhite', 'rowWhite', 'rowTan', 'cabin']),
            W = STYLE[st],
            off = s.w / 2 + W.d / 2 + 0.7 + far * 1.2,
            m = q + W.w / 2;
          const x = ax + ux * m - uz * side * off,
            z = az + uz * m + ux * side * off,
            yaw = Math.atan2(uz * side, -ux * side) + PI;
          const free = Math.hypot(x - 90, z + 388) > 12 && !(z > -215 && r() < 0.6) && place(st, 'House in Gettysburg', x, z, yaw);
          if (free && r() < 0.4) place('shed', 'Outbuilding', x - uz * side * 8, z + ux * side * 8, yaw);
          q += free ? W.w + 0.8 + far * far * r.r(2, 14) : 1.5;
        }
    }
}
function buildTown(scene) {
  planBuildings();
  const by = {},
    mat = photoMat('town', { vertexColors: true, roughness: 0.9 }),
    r = rng(8);
  BUILT.forEach(b => {
    if (b.style && !b.bliss) (by[b.style] = by[b.style] || []).push(b);
  });
  for (const k in by) {
    const q = new Bucket(mould(k), mat);
    by[k].forEach(b => {
      const v = Math.round(r.r(205, 255));
      q.add(mtx(b.x, groundY(b.x, b.z) - 0.25, b.z, 0, b.yaw, 0), v * 65793);
    });
    q.build(scene, 'buildings-' + k);
  }
  const farm = BUILT.filter(b => b.bliss).map(b =>
    b.bliss.slice(1).map(k => {
      const q = new Bucket(mould(k), mat);
      q.add(mtx(b.x, groundY(b.x, b.z) - 0.25, b.z, 0, b.yaw, 0), 0xf0f0f0);
      return q.build(scene, 'bliss-' + k);
    }),
  );
  BLISS.burn = burned =>
    BUILT.filter(b => b.bliss).forEach((b, i) => {
      farm[i][0].visible = !burned;
      farm[i][1].visible = burned;
      b.style = b.bliss[burned ? 2 : 1];
      b.name = burned ? `Ruins of the ${b.bliss[0]}, burned that morning` : b.bliss[0];
    });
  BLISS.burn(MODE === 'field' || MODE === 'proof');
}
const BLISS = { burn() {} }; // the Bliss farm stood on 1 and 2 July; Union troops burned it on the morning of 3 July
