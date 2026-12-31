// People after the battle: townspeople, nurses, wounded men without their guns, the crowd of 19 November. Kinds, clothes, poses,
// and `folk`, which places them. Who stands where: day4.js
'use strict';
Object.assign(CLIP, {
  stand: t => P_({ tor: 0.02 + br(t, 0.012), head: 0.04 + br(t, 0.05), hdy: br(t, 0.35), lsx: -0.05, lsz: 0.12, rsz: -0.12, le: -0.3, re: -0.3 }),
  listen: t => P_({ tor: 0.03 + br(t, 0.01), head: -0.04, hdy: br(t, 0.12), lsx: -0.35, lsz: -0.32, le: -0.85, rsx: -0.35, rsz: 0.32, re: -0.85 }),
  stroll: gait(0.42, 0.75, 0.04, () => ({})),
  speak: t => P_({ tor: 0.04, head: 0.1 + br(t, 0.08), hdy: br(t, 0.4), rsx: -0.55, rsz: 0.12, re: -1.25, lsx: -0.1, lsz: 0.14, le: -0.35 - 0.25 * Math.max(0, br(t, 1)) }),
  seated: t => P_({ hy: 1.5, lhx: -1.5, lhz: 0.08, lk: 1.5, rhx: -1.5, rhz: -0.08, rk: 1.5, tor: 0.05 + br(t, 0.012), hdy: br(t, 0.25), lsx: -0.5, le: -0.7, rsx: -0.5, re: -0.7 }),
  resting: t => P_({ hy: 0.38, pitch: -1.5, lsx: -0.35, lsz: -0.2, le: -1.5, rsx: 0.05, rsz: -0.25, re: -0.2, lhx: -0.5, lk: 0.95, rhx: 0, rhz: -0.12, head: 0.3 + br(t, 0.04), hdy: 0.2 + br(t, 0.25) }),
}); // prettier-ignore
Object.assign(ACT, {
  stand: { clip: 'stand', T: 6 },
  listen: { clip: 'listen', T: 7 },
  stroll: { clip: 'stroll', len: WALK_LEN },
  speak: { clip: 'speak', T: 6 },
  kneel: { clip: 'kneel', T: 5 },
  seated: { clip: 'seated', T: 7 },
  resting: { clip: 'resting', T: 6, snap: false },
});
const topHat = b => b.cyl('neck', 0.8, 0.8, 0.08, 10, 0, 1.04, 0, 'hat').cyl('neck', 0.54, 0.52, 0.95, 10, 0, 1.5, 0, 'hat'),
  hair = (b, c) => b.box('neck', 1.08, 0.36, 1.08, 0, 1.0, -0.03, c).box('neck', 1.08, 0.8, 0.4, 0, 0.62, -0.36, c),
  bandage = b => b.box('neck', 1.1, 0.34, 1.1, 0, 0.9, 0, 0xe6dfcd),
  sling = b => b.box('Le', 0.6, 0.6, 0.6, 0, -0.35, 0, 0xe6dfcd);
Object.assign(KIND, {
  usHurt: () => bandage(person({ skirt: 0.55, belt: 0x17130f, boot: 0x1d1814 })),
  usLame: () => sling(cap(person({ belt: 0x17130f, boot: 0x1d1814 }))),
  csHurt: () => bandage(person({ skirt: 0.5, belt: 0x4a3018, boot: 0x4a3524 })),
  csLame: () => sling(slouch(person({ belt: 0x4a3018, boot: 0x4a3524 }))),
  civMan: () => slouch(plainCoat({})),
  civTop: () => topHat(plainCoat({ skirt: 1.25 })),
  civWoman: () => longDress(person({})),
  civShawl: () => longDress(person({})).box('torso', 1.34, 1.0, 0.86, 0, 1.3, 0, 'shield'),
  civLincoln: () =>
    hair(plainCoat({ skirt: 1.35, beard: 0x241c18 }), 0x241c18).box('torso', 0.4, 1.0, 0.06, 0, 1.2, 0.32, 0xe8e2d2).box('right', 0.5, 0.62, 0.04, 0, 0.1, 0.12, 0xf0ead8),
  civEverett: () => hair(plainCoat({ skirt: 1.25 }), 0xd8d4cc).box('torso', 0.4, 1.0, 0.06, 0, 1.2, 0.32, 0xe8e2d2),
  // not a person: the tall pole in the middle of the graves, with the flag that the wind moves
  flagpole: () => cloth(new Body().cyl('right', 0.14, 0.24, 36, 7, 0, 16, 0, 0x8a7a62), 9.5, 6.4, 24, 13, 33.6, stars),
}); // prettier-ignore
const DARKS = [0x2c2a2a, 0x3f3530, 0x2a2c2e, 0x54473a, 0x3c3c3a, 0x635341],
  GOWNS = [0x5a5048, 0x4a4e4c, 0x6a4038, 0x55583f, 0x3a3532, 0x7a6448, 0x5c4640, 0x8a7a62],
  FACES = [0xe0ac85, 0xd9a07c, 0xe8b795, 0xcf9670, 0xe0ac85, 0x7a4e36];
for (const k of ['civMan', 'civTop', 'civLincoln', 'civEverett'])
  CIVIL[k] = { coat: DARKS, legs: [0x33333a, 0x4a4a4e, 0x3d362f], hat: k === 'civTop' ? [0x17171a] : [0x3a322a, 0x1f1d1c, 0x5b4a38], shield: DARKS, skin: FACES };
CIVIL.civLincoln = CIVIL.civEverett = { coat: [0x1b1b1e], legs: [0x1b1b1e], hat: [0x1b1b1e], shield: [0x1b1b1e], skin: [0xd9a07c] };
for (const k of ['civWoman', 'civShawl']) CIVIL[k] = { coat: GOWNS, legs: GOWNS, hat: [0x2a2624, 0x5a4a3a, 0x7a6e5a], shield: [0x7a4038, 0x5a5a58, 0x8a7c66, 0x4a5444], skin: FACES };
CIVIL.flagpole = CIVIL.civTop;
const TOWNSFOLK = ['civMan', 'civWoman', 'civMan', 'civShawl', 'civTop', 'civWoman'];
function folk(u, spots, r) {
  // u: id, name, about, side. spots: [x, z, yaw, what he does, kind, size, who he is in Explore]; whoever would stand in a house or on somebody else stays away
  const men = [];
  for (let [x, z, yaw, act, kind, size, who] of spots) {
    // who sits or lies with a wall behind him moves away from it, until his back is clear
    if (/hurt|resting/.test(act))
      for (let i = 0; i < 4 && nearHouse(x - Math.sin(yaw) * 0.9, z - Math.cos(yaw) * 0.9, 0.4); i++) ((x += Math.sin(yaw) * 0.25), (z += Math.cos(yaw) * 0.25));
    if (blocked(x, z, true) || nearHouse(x, z, 0.35) || busy(x, z, 0.85, 0, FOREVER)) continue;
    const m = new Man(kind || r.pick(TOWNSFOLK), x, z, yaw, r()).until(act, FOREVER, r());
    if (size) m.scale = size;
    if (who) m.who = who;
    m.core = men.length % 5 < 3;
    mark(x, z, u.id, 0, FOREVER, m);
    men.push(m);
  }
  return Object.assign({ men }, u);
}
function strollers(u, path, n, r, o) {
  // people walking along a street, both ways, each on a line of his own. o: from, to (metres along it), sides, pace, even (how much their paces differ), act, kinds
  const men = [];
  for (let i = 0; i < n; i++) {
    const way = o.one || i % 2 ? 1 : -1,
      side = o.sides[i % o.sides.length] + r.r(-0.08, 0.08),
      s = lerp(o.from, o.to, (i + r()) / n),
      v = (o.pace || 1.05) * (o.one ? 1 : r.r(1 - o.even, 1 + o.even)),
      e = clamp(s + way * v * u.len, 0.5, path.L - 0.5),
      kind = r.pick(o.kinds || TOWNSFOLK),
      road = way > 0 ? path : o.back,
      a = way > 0 ? s : path.L - s,
      b = way > 0 ? e : path.L - e,
      p = road.at(a, side, {}),
      m = new Man(kind, p.x, p.z, p.yaw, r());
    m.along(o.act || 'stroll', road, a, b, side, Math.abs(b - a) / v).until(o.act === 'march' ? 'port' : 'stand', FOREVER);
    m.core = i % 5 < 3;
    men.push(m);
  }
  return Object.assign({ men }, u);
}
