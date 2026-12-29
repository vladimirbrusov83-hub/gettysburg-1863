// Formations: lines, skirmishers, batteries with their teams, cavalry. Each turns one row of a table into men with tracks.
'use strict';
const heading = h => {
  const y = PI - (h * PI) / 180;
  return y > PI ? y - TAU : y < -PI ? y + TAU : y;
}; // compass degrees to yaw
const spotIn = (u, ahead, right) => {
  // a place given as steps ahead of and to the right of a unit's centre
  const f = Math.sin(u.yaw),
    g = Math.cos(u.yaw);
  return [u.x + f * ahead - g * right, u.z + g * ahead + f * right];
};
const FOREVER = 1e9;
function lineOf(u, r) {
  // two ranks, colours and an officer behind. u: x, z = middle of the front rank; files, pose, kinds, flag, gap between men
  const men = [],
    lying = u.pose === 'prone',
    gap = u.gap || FILE,
    depth = lying ? 2.7 : RANK,
    mid = u.files >> 1,
    ranks = u.ranks || 2;
  for (let i = 0; i < u.files; i++)
    for (let q = 0; q < ranks; q++) {
      if (q && ((u.colour && !i) || (u.drum && i === u.files - 1))) continue; // this man carries the colour or the drum instead
      const [x, z] = spotIn(u, -q * depth - (u.ranks === 1 ? r.r(0, 1.5) : 0), (i - (u.files - 1) / 2) * gap + r.r(-0.05, 0.05)),
        m = new Man(u.kinds[Math.floor(r() * u.kinds.length)], x, z, u.yaw + r.r(-0.06, 0.06), r());
      m.core = i === mid || i === mid - 1 || u.ranks === 1; // phones draw only the middle of each line
      men.push(m.until(u.pose === 'kneel' ? (q ? 'port' : 'portK') : u.pose, FOREVER, r()));
    }
  const rear = -(ranks - 1) * depth - (lying ? 1.9 : 1.3),
    more = (kind, a, right) => {
      const m = new Man(kind, ...spotIn(u, rear, right), u.yaw, r());
      m.core = true;
      men.push(m.until(a, FOREVER));
    };
  if (u.flag) more(u.flag, 'color', 0);
  if (u.colour) more(u.colour, 'color', -1.2);
  if (u.drum) more('drummer', 'rest', -1.6);
  if (u.boss) more(u.boss, 'sword', u.files > 3 ? 2 : 1.4);
  return { id: u.id, name: u.name, about: u.about, side: u.side, men };
}
const STATION = [
  // where the crew stands: steps ahead of the gun, steps to its left, the job, facing the front or the rear
  ['ram', 2.15, -0.95, 'ram', 0],
  ['man', 2.05, 1.05, 'serve', 0],
  ['man', -2.5, -1.35, 'lanyard', 0],
  ['man', -3.0, 1.4, 'serve', 0],
];
const crewKind = (side, k) => (side === 'C' ? { ram: 'csRam', man: 'csGun', ride: 'csRider' } : { ram: 'rammer', man: 'gunner', ride: 'rider' })[k];
const TEAM = { pairs: [3.3, 6.3, 9.3], half: 0.52 }; // three pairs of horses, metres ahead of the limber's axle
function batteryOf(b, r) {
  // one gun stands for the battery, with its crew, its limber and six horses
  const men = [],
    wheels = [],
    yaw = b.yaw,
    shots = gunShots(b),
    phase = 1 - ((b.first / b.every) % 1);
  const gun = new Man(b.napoleon ? 'napoleon' : 'gun', b.x, b.z, yaw, 0).until('rest', FOREVER);
  gun.shots = shots;
  wheels.push(gun);
  STATION.forEach(([k, ahead, left, a]) => {
    const m = new Man(crewKind(b.side, k), ...spotIn(b, ahead, -left), yaw, phase);
    m.core = a !== 'serve' || ahead > 0;
    men.push(m.until(a, b.last + 0.6, phase).until('rest', FOREVER));
  });
  if (b.team) {
    const at = -14.5,
      limber = new Man('limber', ...spotIn(b, at, 0), yaw, 0).until('rest', FOREVER);
    wheels.push(limber);
    TEAM.pairs.forEach((p, i) =>
      [-1, 1].forEach(s => {
        const h = new Man('team', ...spotIn(b, at + p, s * TEAM.half), yaw, r());
        h.core = limber.core = b.core;
        men.push(h.until('hstand', FOREVER));
        if (s < 0 && i === 2) men.push(mounted(h, crewKind(b.side, 'ride'), 'rein').until('rstand_rein', FOREVER));
      }),
    );
  }
  gun.core = true;
  return { id: b.id, name: b.name, side: b.side, men, wheels, gun: b };
}
function mounted(h, kind) {
  // a rider shares his horse's place, size and step
  const m = new Man(kind, h.x, h.z, h.yaw, h.off);
  m.mount = h;
  m.core = h.core;
  return m;
}
function rideAlong(h, m, arm, legs) {
  // give a horse and its rider the same legs: [gait, path, s0, s1, side, end second] or [gait, end second]
  for (const l of legs)
    for (const [w, a] of [
      [h, 'h' + l[0]],
      [m, `r${l[0]}_${arm}`],
    ])
      if (w) l.length > 2 ? w.along(a, l[1], l[2], l[3], l[4], l[5]) : w.until(a, l[1]);
}
function horsemen(u, r) {
  // a body of cavalry standing in two ranks, mounted
  const men = [];
  for (let i = 0; i < u.files; i++)
    for (let q = 0; q < 2; q++) {
      const [x, z] = spotIn(u, -q * 3.4, (i - (u.files - 1) / 2) * 1.5),
        h = new Man('horse', x, z, u.yaw + r.r(-0.05, 0.05), r());
      h.core = Math.abs(i - (u.files >> 1)) < 3;
      const m = mounted(h, u.kinds[(i + q) % u.kinds.length]);
      rideAlong(h, m, u.arm || 'rein', [['stand', FOREVER]]);
      men.push(h, m);
    }
  return { id: u.id, name: u.name, about: u.about, side: u.side, men };
}
// ---------- finding room, and keeping scenery out of the way ----------
const USED = new Map(); // every place somebody stands or passes, in squares of 2 m
const usedKey = (x, z) => Math.floor(x / 2) + '|' + Math.floor(z / 2);
function mark(x, z, id) {
  const k = usedKey(x, z);
  (USED.get(k) || USED.set(k, []).get(k)).push([x, z, id]);
}
function trod(x, z, pad, not) {
  for (let i = Math.floor((x - pad) / 2); i <= Math.floor((x + pad) / 2); i++)
    for (let j = Math.floor((z - pad) / 2); j <= Math.floor((z + pad) / 2); j++)
      for (const p of USED.get(i + '|' + j) || []) if (p[2] !== not && Math.hypot(p[0] - x, p[1] - z) < pad) return true;
  return false;
}
function trail(m, step) {
  // the places a track covers, and the length of a horse, a gun or a man lying down
  const out = [],
    o = {},
    half = m.kind === 'wagon' ? 2.2 : WHEELED[m.kind] ? 1.9 : KIND[m.kind].beast ? 1.2 : m.k.some(k => ACT[k.a].snap === false) ? 1 : 0;
  for (const k of m.k)
    for (let i = 0, n = Math.max(1, Math.ceil(k.L / (step || 0.7))); i <= n; i++) {
      legPos(k, i / n, o);
      for (const f of half ? [0, half, -half] : [0]) out.push([o.x + Math.sin(o.yaw) * f, o.z + Math.cos(o.yaw) * f]);
    }
  return out;
}
const blocked = (x, z, road) =>
  !onTable(x, z, 3) ||
  (!road && onRoad(x, z, 0.6)) ||
  nearHouse(x, z, 0.9) ||
  nearStream(x, z, 0.6) ||
  lineDist(x, z, WALL.pts) < 0.95 ||
  TREES.some(q => Math.hypot(q[0] - x, q[1] - z) < q[3] + 0.7) ||
  (inProof(x, z) && [-1, 1].some(s => Math.abs(x - fenceX(z, s)) < 1.1));
const NOROOM = [];
function overWall(ax, az, bx, bz) {
  // does the straight way from a to b cross the stone wall?
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.4);
  for (let i = 1; i <= n; i++) if (lineDist(lerp(ax, bx, i / n), lerp(az, bz, i / n), WALL.pts) < 0.3) return true;
  return false;
}
function settle(row, make, far = 44) {
  // put a unit at its place on the map, or at the nearest place with room for all of it; then remember who stands there
  const u = make(row),
    P = u.men.concat(u.wheels || []).flatMap(m => trail(m)),
    X = row.x,
    Z = row.z;
  for (let R = 0; R <= far; R += 1.5)
    for (let a = 0, n = R ? 16 : 1; a < n; a++) {
      const dx = Math.sin((a / n) * TAU) * R,
        dz = Math.cos((a / n) * TAU) * R;
      if (R && overWall(X, Z, X + dx, Z + dz)) continue; // nobody is pushed to the wrong side of it
      if (P.some(p => trod(p[0] + dx, p[1] + dz, 1.35) || blocked(p[0] + dx, p[1] + dz))) continue;
      P.forEach(p => mark(p[0] + dx, p[1] + dz, row.id));
      for (const m of u.men.concat(u.wheels || []))
        for (const k of m.k) {
          k.x0 += dx;
          k.x1 += dx;
          k.z0 += dz;
          k.z1 += dz;
        }
      row.x = X + dx;
      row.z = Z + dz;
      u.moved = R;
      return u;
    }
  NOROOM.push(row.id);
  return null;
}
