// The crossing at the Angle: Armistead's men behind Garnett's, and the whole Angle as part of the longer attack.
'use strict';
function follower(u, r) {
  // a regiment of Armistead's brigade, in lanes nobody has fallen in
  const g = SOUTHERN.find(q => q.id === u.of),
    out = { id: u.id, name: u.name, about: 'Armistead’s brigade, Pickett’s division', side: 'C', men: [] };
  u.lanes.forEach((i, n) => {
    const z = g.z0 + i * FILE,
      lag = r.r(0, 0.3);
    for (const q of [0, 1]) {
      const o = { behind: 14, line: -33.5, stop: -9, lag, climb: 1.5 };
      if (u.over) o.turn = 2 + q;
      out.men.push(attacker(n === 3 && q ? 'csFlag' : r() < 0.6 ? 'csHat' : 'csCap', z, q, o, r));
    }
  });
  return out;
}
function armistead(r) {
  // his hat on the point of his sword, he led the way to Cushing's guns and was shot there
  const o = { behind: 12, line: -33.5, turn: 2, lag: 0, climb: 1.5, fallT: 39.4, how: 'sink' };
  return {
    id: 'armistead',
    name: 'General Lewis Armistead',
    about: 'Led his brigade over the wall; mortally wounded beside the guns',
    side: 'C',
    men: [attacker('csOff', 10.25, 0, o, r)],
  };
}
function angleUnits(at) {
  // the scene at the Angle inside the whole attack: everything there happens `at` seconds later, after a longer march
  ATTACK.at = at;
  const list = allUnits();
  GUNS.forEach((g, i) => {
    const q = Object.assign({ yaw: WEST }, g, { first: g.first, last: g.last + at }),
      w = Object.assign(new Man('gun', g.x, g.z, WEST, 0).until('rest', FOREVER), { shots: gunShots(q), core: true });
    list.push({ id: 'cushing' + i, name: 'Cushing’s battery, 4th U.S. Artillery, A', side: 'U', men: [], wheels: [w], gun: q });
  });
  list.forEach(u => u.men.forEach((m, i) => (m.core = m.kind.length > 5 || i % 5 !== 4)));
  ATTACK.at = 0;
  return list;
}
function underFire(units, T) {
  // shells and canister strike the lines on the open ground: whole files fall, the rear man first, so nobody has to pass a body
  const r = rng(703),
    o = {};
  const last = u => (/\d[bcd]$/.test(u.id) ? -u.id.charCodeAt(u.id.length - 1) : 0);
  for (const u of [...units].sort((a, b) => last(a) - last(b))) {
    const [n, t0, t1] = T(u) || [0];
    if (!n) continue;
    u.hits = [];
    const files = new Map();
    for (const m of u.men) {
      if (m.kind.length > 5) continue; // not the flag, not the officer
      const key = Math.round(m.k[0].z0 * 2);
      files.set(key, (files.get(key) || []).concat(m));
    }
    const pairs = [...files.values()].filter(f => f.length === 2),
      doomed = pairs.filter(f => f.every(m => m.dead !== null)),
      edge = pairs.filter(f => f.every(m => m.dead === null));
    const order = doomed.concat(...edge.map((_, i) => (i % 2 ? edge[i >> 1] : edge[edge.length - 1 - (i >> 1)])).map(f => [f]));
    let done = 0;
    for (const f of order) {
      if (done >= n) break;
      const [front, rear] = f[0].k[0].x0 > f[1].k[0].x0 ? f : [f[1], f[0]];
      for (let go = 0; go < 14; go++) {
        const t = r.r(t0, t1),
          plan = [rear, front].map((m, q) => {
            const at = t + q * 0.5,
              i = m.k.findIndex(k => at < k.t1),
              k = m.k[i];
            if (!/march/.test(k.a) || at - k.t < 0.3 || k.t1 - at < 0.3) return null;
            const w = (at - k.t) / (k.t1 - k.t);
            legPos(k, w, o);
            const g = Math.sin(o.yaw),
              h = Math.cos(o.yaw),
              pts = [-1.1, -0.55, 0, 0.55, 1.1].map(d => [o.x + g * d, o.z + h * d]);
            const taken = p => busy(p[0], p[1], 0.7, at - 0.3, FOREVER, { has: x => f.includes(x) });
            return pts.some(p => nearStream(...p, 0.3) || nearHouse(...p, 0.4) || taken(p)) ? null : { m, i, w, at, o: { ...o }, pts };
          });
        if (!plan[0] || !plan[1] || Math.hypot(plan[0].o.x - plan[1].o.x, plan[0].o.z - plan[1].o.z) < 2.9) continue;
        for (const p of plan) {
          p.m.dead = null;
          cutDown(p.m, p.i, p.w, p.at, p.o);
          p.m.fall(r.pick(['dieB', 'dieF', 'sink']));
          p.pts.forEach(q => mark(q[0], q[1], u.id, p.at, FOREVER, p.m));
        }
        const c = plan[1].o;
        u.hits.push([t - 0.1, c.x + 1.2, c.z + r.r(-0.4, 0.4)], [t + r.r(1, 2.5), c.x + r.r(8, 13), c.z + r.r(-5, 5)]);
        done++;
        break;
      }
    }
  }
}
