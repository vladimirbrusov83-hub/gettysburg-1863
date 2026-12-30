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
// USED: who is where and when, for the scene being laid out. TROD: ground anybody ever stands on, in any scene; no tree or fence there.
const USED = new Map(),
  FINE = 2, // squares to a metre
  TW = Math.ceil((TABLE.x1 - TABLE.x0) * FINE),
  TH = Math.ceil((TABLE.z1 - TABLE.z0) * FINE),
  TROD = new Uint8Array(TW * TH),
  STEPS = { on: new Uint8Array(TW * TH), n: 0 }; // the same for the scene being laid out: its number n where somebody walks
const usedKey = (i, j) => i * 8192 + j;
function mark(x, z, id, t0 = 0, t1 = FOREVER, m) {
  const k = usedKey(Math.floor(x / 2), Math.floor(z / 2)),
    e = [x, z, t0, t1, m, id],
    a = USED.get(k);
  if (a) a.push(e);
  else USED.set(k, [e]);
  tread(x, z);
}
function tread(x, z) {
  const i = Math.floor((x - TABLE.x0) * FINE),
    j = Math.floor((z - TABLE.z0) * FINE);
  if (i >= 0 && j >= 0 && i < TW && j < TH) TROD[j * TW + i] = 1;
  if (i >= 0 && j >= 0 && i < TW && j < TH) STEPS.on[j * TW + i] = STEPS.n;
}
function busy(x, z, pad, t0, t1, me) {
  // is anybody else within pad of this spot at any time between t0 and t1?
  for (let i = Math.floor((x - pad) / 2); i <= Math.floor((x + pad) / 2); i++)
    for (let j = Math.floor((z - pad) / 2); j <= Math.floor((z + pad) / 2); j++) {
      const L = USED.get(usedKey(i, j));
      if (L)
        for (const p of L) {
          if (p[2] > t1 || p[3] < t0) continue;
          const dx = p[0] - x,
            dz = p[1] - z;
          if (dx * dx + dz * dz < pad * pad && !(me && (p[4] === me || (me.has && me.has(p[4])) || (p[4] && p[4].dead !== null && p[4].dead < p[2])))) return true;
        }
    }
  return false;
}
function trod(x, z, pad, here) {
  // here: only by people of the scene being laid out
  const a = Math.max(0, Math.floor((x - pad - TABLE.x0) * FINE)),
    b = Math.min(TW - 1, Math.floor((x + pad - TABLE.x0) * FINE)),
    c = Math.max(0, Math.floor((z - pad - TABLE.z0) * FINE)),
    d = Math.min(TH - 1, Math.floor((z + pad - TABLE.z0) * FINE));
  for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) if (here ? STEPS.n && STEPS.on[j * TW + i] === STEPS.n : TROD[j * TW + i]) return true;
  return false;
}
const LEFT = { bits: [], play: null, at: 0 };
function taken(x, z, pad) {
  // trees and fences ask whether anybody of any scene needs their place. The answers are kept in taken.js, so that a page need not lay out
  // every scene before it can open; `node tools/check.js bake` writes them again
  if (LEFT.play) return LEFT.play[LEFT.at >> 3] & (1 << (LEFT.at++ & 7)) ? true : false;
  const is = trod(x, z, pad);
  LEFT.bits.push(is ? 1 : 0);
  return is;
}
function trail(m) {
  // the places a track covers, with the time there and whether it is only passing; plus the length of a horse, a gun or a man lying down
  const out = [],
    o = {},
    half = m.kind === 'wagon' ? 2.2 : WHEELED[m.kind] ? 1.9 : KIND[m.kind].beast ? 1.2 : 0;
  for (const k of m.k) {
    const n = k.L > 0.01 ? Math.max(1, Math.ceil(k.L / 1.1)) : 0,
      lie = half || (ACT[k.a].snap === false ? 1 : 0),
      dt = n ? (k.t1 - k.t) / n : 0;
    for (let i = 0; i <= n; i++) {
      legPos(k, n ? i / n : 0, o);
      const t = k.t + i * dt;
      for (const f of lie ? [0, lie, -lie] : [0])
        out.push([o.x + Math.sin(o.yaw) * f, o.z + Math.cos(o.yaw) * f, n ? t - 0.35 : k.t, n ? t + 0.35 : k.t1, !!n]);
    }
  }
  return out;
}
function reserve(u) {
  u.men.concat(u.wheels || []).forEach(m => {
    const wide = WHEELED[m.kind] ? [-1.1, 1.1] : [];
    trail(m).forEach(p => {
      mark(p[0], p[1], u.id, p[2], p[3], m);
      for (const a of wide) for (const b of wide) tread(p[0] + a, p[1] + b); // room for the wheels too
    });
  });
  return u;
}
const blocked = (x, z, passing) =>
  !onTable(x, z, 3) ||
  (!passing && (onRoad(x, z, 0.6) || nearStream(x, z, 0.6))) || // roads and shallow streams are crossed, not stood on
  nearHouse(x, z, 0.9) ||
  (WORKS.on && lineDist(x, z, WORKS.pts) < 1) ||
  lineDist(x, z, WALL.pts) < 0.95 ||
  TREES.some(q => Math.hypot(q[0] - x, q[1] - z) < q[3] + 0.7) ||
  WORMS.some(q => lineDist(x, z, [[q[0], q[1]], [q[2], q[3]]]) < 1.2) ||
  (!passing && inProof(x, z) && [-1, 1].some(s => Math.abs(x - fenceX(z, s)) < 1.1));
const NOROOM = [];
function overWall(ax, az, bx, bz) {
  // does the straight way from a to b cross the stone wall?
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.4);
  for (let i = 1; i <= n; i++) if (lineDist(lerp(ax, bx, i / n), lerp(az, bz, i / n), WALL.pts) < 0.3) return true;
  return false;
}
function settle(row, make, far = 44) {
  // put a unit at its place on the map, or at the nearest place where its whole track is clear; then remember who stands there and when
  const u = make(row),
    all = u.men.concat(u.wheels || []),
    X = row.x,
    Z = row.z,
    P = all.flatMap(m => (m.mount ? [] : trail(m)));
  let stuck = null;
  for (let R = 0; R <= far; R += 1.5)
    for (let a = 0, n = R ? 16 : 1; a < n; a++) {
      const dx = Math.sin((a / n) * TAU) * R,
        dz = Math.cos((a / n) * TAU) * R;
      if (R && overWall(X, Z, X + dx, Z + dz)) continue; // nobody is pushed to the wrong side of it
      const bad = p => blocked(p[0] + dx, p[1] + dz, p[4] || row.road) || busy(p[0] + dx, p[1] + dz, 1.35, p[2], p[3]);
      if (stuck && bad(stuck)) continue; // what was in the way a moment ago is most likely still in the way
      const hit = P.find(bad);
      if (hit) {
        stuck = hit;
        continue;
      }
      if (R && row.climb && !row.shift) {
        // the road fences do not move with the unit: work its march out again from the new place
        const v = make(Object.assign(row, { x: X + dx, z: Z + dz, shift: [dx, dz] }));
        v.moved = R;
        return reserve(v);
      }
      const moved = new Map();
      for (const m of all)
        for (const k of m.k) {
          k.x0 += dx;
          k.x1 += dx;
          k.z0 += dz;
          k.z1 += dz;
          if (k.path && R) {
            if (!moved.has(k.path)) moved.set(k.path, k.path.shifted(dx, dz));
            k.path = moved.get(k.path);
          }
        }
      row.x = X + dx;
      row.z = Z + dz;
      u.moved = R;
      return reserve(u);
    }
  NOROOM.push(row.id);
  return null;
}
