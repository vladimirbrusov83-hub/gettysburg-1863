// Paints the ground from the tables in map.js: a patchwork of crops, woods floor, streams, roads and town.
'use strict';
const CROPS = { grass: '#5b6c3c', pasture: '#65713d', wheat: '#8f834c', oats: '#7a7b46', corn: '#4b6236', clover: '#566a3d', plough: '#6f6243' };
const CELL = { w: 62, d: 50 }; // the size of an ordinary field
const corner = (i, j) => [i * CELL.w + (hash2(i, j) - 0.5) * 24, j * CELL.d + (hash2(i + 40, j + 9) - 0.5) * 20];
const cropAt = (i, j) =>
  ['grass', 'pasture', 'wheat', 'clover', 'oats', 'pasture', 'corn', 'grass', 'wheat', 'plough'][Math.floor(hash2(i * 3 + 1, j * 5 + 2) * 10)];
function eachCell(fn) {
  for (let j = Math.floor(TABLE.z0 / CELL.d); j <= TABLE.z1 / CELL.d; j++)
    for (let i = Math.floor(TABLE.x0 / CELL.w) - 1; i <= TABLE.x1 / CELL.w; i++)
      fn(i, j, [corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)]);
}
function inWood(x, z, pad) {
  // which wood, if any
  for (const w of WOODS) {
    const dx = x - w[1],
      dz = z - w[2],
      c = Math.cos(w[5]),
      s = Math.sin(w[5]),
      a = (dx * c - dz * s) / (w[3] + (pad || 0)),
      b = (dx * s + dz * c) / (w[4] + (pad || 0));
    if (a * a + b * b < 1 + 0.9 * (noise2(x * 0.045, z * 0.045) - 0.5)) return w;
  }
  return null;
}
function fieldPicture(small) {
  const c = document.createElement('canvas'),
    W = small ? 1024 : 2048,
    H = W * 2,
    g = c.getContext('2d'),
    sx = W / (TABLE.x1 - TABLE.x0),
    sz = H / (TABLE.z1 - TABLE.z0);
  c.width = W;
  c.height = H;
  g.setTransform(sx, 0, 0, sz, -TABLE.x0 * sx, -TABLE.z0 * sz); // from here on, everything is in metres of the model
  const poly = (col, pts) => {
    g.fillStyle = col;
    g.beginPath();
    pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
    g.fill();
  };
  const line = (P, w, col, off) => {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] + (off || 0), p[1]));
    g.stroke();
  };
  g.lineCap = g.lineJoin = 'round';
  g.fillStyle = CROPS.grass;
  g.fillRect(-2000, -2000, 4000, 4000);
  const rows = (pts, crop) => {
    if (crop !== 'corn' && crop !== 'plough' && crop !== 'wheat') return;
    g.save();
    g.beginPath();
    pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
    g.clip();
    const [x, z] = pts[0];
    for (let k = -10; k < 90; k += 2.4)
      line(
        [
          [x + k, z - 40],
          [x + k, z + 110],
        ],
        0.8,
        crop === 'wheat' ? 'rgba(120,98,40,.16)' : 'rgba(60,45,20,.28)',
      );
    g.restore();
  };
  eachCell((i, j, q) => {
    const k = cropAt(i, j);
    poly(CROPS[k], q);
    rows(q, k);
  });
  FIELDS.forEach(([k, q]) => {
    poly(CROPS[k], q);
    rows(q, k);
  });
  const R = PROOF;
  poly('#65713d', [
    [R.x0, R.z0],
    [R.x1, R.z0],
    [R.x1, R.z1],
    [R.x0, R.z1],
  ]);
  poly('#8f834c', [
    [R.x0, R.z0],
    [roadX(R.z0), R.z0],
    [roadX(20), 20],
    [R.x0, 20],
  ]); // open grass and ripe grain at the Angle
  const r = rng(12);
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(50,62,26,.09)' : 'rgba(205,190,120,.07)';
    g.beginPath();
    g.ellipse(r.r(TABLE.x0, TABLE.x1), r.r(TABLE.z0, TABLE.z1), r.r(2, 11), r.r(1, 6), r() * 3, 0, TAU);
    g.fill();
  }
  for (let x = TABLE.x0; x < TABLE.x1; x += 4)
    for (let z = TABLE.z0; z < TABLE.z1; z += 4)
      if (inWood(x, z, 2)) {
        g.fillStyle = 'rgba(66,62,36,.5)';
        g.beginPath();
        g.arc(x, z, 4.4, 0, TAU);
        g.fill();
      }
  g.fillStyle = 'rgba(150,140,112,.75)';
  for (const [x, z, a, b] of [
    [4, 494, 20, 36],
    [-106, 489, 20, 20],
  ]) {
    for (let i = 0; i < 70; i++) {
      g.beginPath();
      g.arc(x + r.r(-a, a), z + r.r(-b, b), r.r(0.6, 2.6), 0, TAU);
      g.fill();
    }
  }
  g.fillStyle = 'rgba(128,116,80,.45)';
  g.beginPath();
  g.ellipse(84, -392, 74, 74, 0, 0, TAU);
  g.fill();
  FARMS.forEach(f => {
    g.beginPath();
    g.ellipse(f[2], f[3], 13, 13, 0, 0, TAU);
    g.fill();
  });
  STREAMS.forEach(s => {
    const P = s.pts;
    line(P, s.w * 3.4, 'rgba(70,92,44,.8)');
    line(P, s.w * 1.5, '#6a6346');
    line(P, s.w, '#5d7f8c');
  });
  line(RAILBED.pts, 7, 'rgba(128,104,68,.7)');
  line(RAILBED.pts, 3, '#94795a');
  line(ROAD.pts, 7.4, 'rgba(120,128,70,.7)');
  for (const o of ROADS.concat(STREETS)) {
    line(o.pts, o.w + 0.9, '#97805a');
    line(o.pts, o.w, '#b39a72');
    if (!small) for (const q of [-0.9, 0.9]) line(o.pts, 0.45, 'rgba(110,88,60,.5)', q);
  }
  g.fillStyle = '#b39a72';
  g.fillRect(81, -397, 18, 18);
  poly('rgba(150,128,88,.55)', [
    [1, 11],
    [9, 10],
    [9, 19],
    [1, 19],
  ]);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = small ? 4 : 8;
  t.flipY = false;
  return t;
}
