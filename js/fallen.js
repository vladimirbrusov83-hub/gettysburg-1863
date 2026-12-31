// The killed and wounded who already lie on the field when a scene begins, near where their units stood. Plainly shown, nothing more.
'use strict';
/* share: how many of a fighting unit's figures are down before the scene opens · more: how much oftener men fall during it, against the
   numbers in the tables · every: also in long firing where the table names no loss
   at: [name, side, how many, x, z, half width, half depth], for ground the units of the scene have left */
const TOLL = {
  buford: { share: 0.3, more: 2.5, every: 1 },
  reynolds: { share: 0.9, more: 3, every: 1 },
  afternoon: { share: 0.8, more: 3, every: 1 },
  retreat: { share: 0.45, more: 3, every: 1 },
  left: { share: 0.8, more: 3, every: 1, at: [['Third Corps', 'U', 60, -205, 258, 30, 32], ['Kershaw’s and Semmes’s brigades', 'C', 60, -150, 385, 28, 28]] },
  roundtop: { share: 0.9, more: 3, every: 1 },
  hills: { share: 0.8, more: 3, every: 1 },
  culps: { share: 0.9, more: 3, every: 1 },
  cannonade: { share: 0, more: 1, at: [['Second Corps', 'U', 100, 14, 40, 14, 60], ['Pickett’s division', 'C', 70, -246, 40, 16, 50]] },
  charge: { share: 0.12, more: 4, every: 1 },
  rain: {
    share: 0,
    more: 1,
    at: [
      ['Garnett’s, Kemper’s and Armistead’s brigades', 'C', 300, -26, 14, 27, 40],
      ['Pettigrew’s and Trimble’s men', 'C', 300, -26, -62, 30, 42],
      ['Kemper’s brigade', 'C', 150, -34, 84, 26, 34],
      ['Pickett’s division', 'C', 200, -92, 20, 34, 70],
      ['Second Corps', 'U', 100, 14, 16, 10, 40],
      ['Second Corps', 'U', 70, 18, -52, 8, 32],
    ],
  },
  town: { share: 0, more: 0 },
  address: { share: 0, more: 0 },
}; // prettier-ignore
const seedOf = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100003, 7);
function layDown(id, name, side, spots, n, kinds, r) {
  // finds clear ground for up to n men: nobody ever walks there in this scene, and no tree, wall, road or water is under them
  const men = [];
  for (let go = 0; go < n * 14 && men.length < n; go++) {
    const [x, z] = spots(r),
      yaw = r() * TAU,
      f = Math.sin(yaw),
      g = Math.cos(yaw),
      pts = [-1.1, -0.55, 0, 0.55, 1.1].map(d => [x + f * d, z + g * d]);
    if (inWood(x, z) && !trod(x, z, 0.4, true)) continue; // under trees only where soldiers pass anyway, or the woods would thin out
    if (z > HELD.z0 && z < HELD.z1 && [-1, 1].some(d => Math.abs(fencePast(x, z, d)) < 1.7)) continue;
    if (pts.some(p => blocked(p[0], p[1], false) || busy(p[0], p[1], 1.3, -99, FOREVER))) continue;
    const m = new Man(r.pick(kinds), x, z, yaw, r());
    m.t = -30;
    m.fall(r.pick(['dieB', 'dieF', 'dieB', 'dieF', 'hurt'])); // killed, or wounded and sitting up
    m.core = men.length % 2 === 0; // phones show half of them
    pts.forEach(p => mark(p[0], p[1], id, -99, FOREVER, m));
    for (const d of [-1.7, 1.7]) tread(x + f * d, z + g * d); // no fence across him either
    for (const d of [-0.8, 0.8]) tread(x + g * d, z - f * d);
    men.push(m);
  }
  return { id, name, about: 'Killed and wounded', side, men, down: true };
}
function fallenOf(s, units) {
  const T = TOLL[s.id],
    out = [],
    add = u => u.men.length && out.push(u);
  for (const u of units) {
    const line = u.men.filter(m => m.plain && m.dead !== -30);
    if (!T.share || !u.fights || line.length < 8) continue;
    const r = rng(seedOf(s.id + u.id)),
      kinds = [...new Set(line.map(m => m.kind))],
      n = Math.round(line.length * T.share * r.r(0.6, 1.4)),
      o = {};
    const spots = q => {
      // beside, before and behind the places the unit holds in this scene
      const m = q.pick(line),
        t = q.r(0, s.len),
        k = m.k[legAt(m, t)];
      legPos(k, clamp((t - k.t) / (k.t1 - k.t || 1), 0, 1), o);
      const f = q.r(-6, 18),
        w = q.r(-8, 8);
      return [o.x + Math.sin(o.yaw) * f + Math.cos(o.yaw) * w, o.z + Math.cos(o.yaw) * f - Math.sin(o.yaw) * w];
    };
    add(layDown('down-' + u.id, u.name, u.side, spots, n, kinds, r));
  }
  (T.at || []).forEach(([name, side, n, x, z, w, d], i) => {
    const r = rng(seedOf(s.id + i)),
      a = q => [x + (q() + q() - 1) * w * 1.3, z + (q() + q() - 1) * d * 1.3]; // thicker towards the middle
    add(layDown('down-' + s.id + i, name, side, a, n, side === 'U' ? ['us'] : ['csHat', 'csHat', 'csCap'], r));
  });
  return out;
}
