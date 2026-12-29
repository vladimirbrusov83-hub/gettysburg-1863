// Quick answers to "is this spot on a road, in a stream, in a building?": the map is cut into squares that know what is close to them.
'use strict';
const NEAR_CELL = 16,
  NEAR_PAD = 8, // questions with a wider margin than this look at everything
  nearKey = (x, z) => Math.floor(x / NEAR_CELL) * 4096 + Math.floor(z / NEAR_CELL);
function fillNear(M, x0, x1, z0, z1, v) {
  for (let i = Math.floor((x0 - NEAR_PAD) / NEAR_CELL); i <= Math.floor((x1 + NEAR_PAD) / NEAR_CELL); i++)
    for (let j = Math.floor((z0 - NEAR_PAD) / NEAR_CELL); j <= Math.floor((z1 + NEAR_PAD) / NEAR_CELL); j++) {
      const k = i * 4096 + j,
        a = M.get(k);
      if (a) a.push(v);
      else M.set(k, [v]);
    }
}
function lineFinder(list) {
  // list: things with pts and w; gives the first one whose edge is within pad of a place, in the order of the list
  const M = new Map();
  for (const o of list)
    for (let i = 0; i < o.pts.length - 1; i++) {
      const [ax, az] = o.pts[i],
        [bx, bz] = o.pts[i + 1],
        h = o.w / 2;
      fillNear(M, Math.min(ax, bx) - h, Math.max(ax, bx) + h, Math.min(az, bz) - h, Math.max(az, bz) + h, { o, seg: [o.pts[i], o.pts[i + 1]] });
    }
  return (x, z, pad) => {
    if (pad > NEAR_PAD) return list.find(o => lineDist(x, z, o.pts) < o.w / 2 + pad) || null;
    for (const c of M.get(nearKey(x, z)) || []) if (lineDist(x, z, c.seg) < c.o.w / 2 + pad) return c.o;
    return null;
  };
}
const HOUSES = { M: new Map(), n: 0 };
function houseAt(x, z, pad) {
  for (; HOUSES.n < BUILT.length; HOUSES.n++) {
    const b = BUILT[HOUSES.n],
      R = Math.hypot(b.w, b.d) / 2;
    fillNear(HOUSES.M, b.x - R, b.x + R, b.z - R, b.z + R, b);
  }
  const L = pad > NEAR_PAD / 1.5 ? BUILT : HOUSES.M.get(nearKey(x, z));
  if (L) for (const b of L) if (insideBox(x, z, b, pad)) return b;
  return null;
}
