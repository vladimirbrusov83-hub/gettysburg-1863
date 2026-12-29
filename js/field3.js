// The afternoon of 3 July before the great attack: both armies in place, the guns firing, a few riders and wheels on the move.
'use strict';
const NOON = 60; // seconds of this scene
function teamOn(path, s0, legs, side, r, o) {
  // horses, limber and gun moving on one path, each part further back. legs: [gait, metres, seconds]; the gun may be left behind
  const men = [],
    wheels = [],
    run = (m, back, off, gait, only) => {
      let s = s0 - back,
        t = 0;
      for (const [g, d, T] of legs.slice(0, only || legs.length)) {
        t += T;
        const a = gait(g);
        if (d) m.along(a, path, s, s + d, off, t);
        else m.until(a, t);
        s += d;
      }
      return m.until(gait('stand'), FOREVER);
    },
    beast = g => 'h' + g,
    roll = () => 'rest';
  const start = (k, back, off) => {
    const p = path.at(s0 - back, off, {});
    return new Man(k, p.x, p.z, p.yaw, r());
  };
  TEAM.pairs.slice(0, o.pairs || 3).forEach(p =>
    [-1, 1].forEach(s => {
      const h = start('team', -p, s * TEAM.half);
      h.core = true;
      const m = s < 0 && mounted(h, crewKind(side, 'ride'));
      men.push(run(h, -p, s * TEAM.half, beast));
      if (m) men.push(run(m, -p, s * TEAM.half, g => `r${g}_rein`));
    }),
  );
  const lead = start(o.wagon ? 'wagon' : 'limber', o.wagon ? 1.6 : 0, 0);
  wheels.push(run(lead, o.wagon ? 1.6 : 0, 0, roll));
  if (o.gun) wheels.push(run(start(o.gun, 2.9, 0), 2.9, 0, roll, o.drop));
  wheels.forEach(w => (w.core = true));
  return { men, wheels };
}
function comeUp(r, o) {
  // a gun with its team drives in, turns about, is unhooked with its muzzle to the front; the team goes on to the rear
  const { path, stop, wait = 0, T } = o,
    s0 = stop - o.run,
    end = wait + T,
    legs = [
      ['stand', 0, wait],
      ['trot', o.run, T],
      ['stand', 0, 3],
      ['walk', 15, 9],
    ].filter(l => l[2]),
    u = teamOn(path, s0 + 2.9, legs, 'U', r, { gun: 'gun', drop: wait ? 2 : 1 }),
    gun = u.wheels[1],
    at = gun.k[gun.k.length - 2],
    G = { x: at.x1, z: at.z1, yaw: at.yaw + PI, first: o.first, every: o.every, last: o.last };
  if (G.yaw > PI) G.yaw -= TAU;
  gun.k.pop();
  gun.k.push(Object.assign({}, at, { t: end, t1: FOREVER, path: null, x0: G.x, z0: G.z, yaw: G.yaw, y0: G.yaw, d: at.d + at.L, L: 0 }));
  gun.shots = gunShots(G);
  STATION.forEach(([k, ahead, left, a], i) => {
    const wide = left > 0 ? 1.65 : -1.65,
      p = path.at(s0 - ahead, wide, {}),
      m = new Man(crewKind('U', k), p.x, p.z, p.yaw, r()),
      [x, z] = spotIn(G, ahead, -left);
    m.core = true;
    m.until('rest', wait);
    m.along('flee', path, s0 - ahead, stop - ahead, wide, end).until('rest', Math.min(end + 8, G.first - 2) + 0.2 * i);
    m.to('march', x, z, m.t + 1, G.yaw)
      .until(a, G.last + 0.6, 1 - ((G.first / G.every) % 1))
      .until('rest', FOREVER);
    u.men.push(m);
  });
  return Object.assign(u, { id: o.id, name: o.name, about: o.about, side: 'U', gun: G });
}
function cowan(r) {
  // Captain Cowan's 1st New York Battery comes up during the bombardment and unlimbers beside the copse
  const path = new Path(
    [
      [54, 150],
      [36, 92],
      [36, 50],
      [11.5, 50],
      [11.5, 39],
      [60, 39],
    ],
    5.2,
  );
  return comeUp(r, { path, stop: path.L - 46, run: 104, T: 34, first: 48, every: 11, last: 59, id: 'cowan', name: 'Cowan’s battery, 1st New York' });
}
function rideOf(id, name, about, side, kinds, path, gait, v, r) {
  // riders in single file along a path for the whole minute
  const men = [];
  kinds.forEach((k, i) => {
    const s = 8 - i * 3.4,
      p = path.at(s, 0, {}),
      h = new Man('horse', p.x, p.z, p.yaw, r()),
      m = mounted(h, k);
    h.core = m.core = true;
    rideAlong(h, m, /Flag|Nat/.test(k) ? 'color' : 'rein', [
      [gait, path, s, s + v * NOON, 0, NOON],
      ['stand', FOREVER],
    ]);
    men.push(h, m);
  });
  return { id, name, about, side, men };
}
function fieldUnits() {
  WORKS.on = true;
  const r = rng(363),
    out = [],
    keep = u => {
      out.push(u);
      reserve(u);
    };
  // whoever moves takes his road first; everybody else is placed clear of it
  keep(cowan(r));
  const ridge = new Path(
    [
      [26, 20],
      [25, 60],
      [21, 150],
    ],
    8,
  );
  keep(
    rideOf('hancock', 'General Hancock', 'He rode along his line during the bombardment', 'U', ['usGen', 'trooper', 'trooper'], ridge, 'walk', 1.75, r),
  );
  const pike = ROADS.find(o => o.name === 'Taneytown Road'),
    road = new Path(pike.pts.slice(1, 9), 10);
  for (let i = 0; i < 3; i++) {
    const w = teamOn(road, 215 - i * 24, [['walk', 1.6 * NOON, NOON]], 'U', r, { wagon: true, pairs: 2 });
    keep(Object.assign(w, { id: 'wagon' + i, name: 'Army wagon, Taneytown Road', about: 'Ammunition and supplies behind the Union line', side: 'U' }));
  }
  const put = (row, make) => {
    const u = settle(row, make);
    if (u) out.push(u);
  };
  const guns = (table, side, from) =>
    rows(table).forEach(([name, x, z, h, nap], i) => {
      const signal = /^Miller/.test(name), // the signal shots came from the Washington Artillery
        b = {
          id: 'b' + side + i,
          name: name.replace(/^(.*?)([,)]|$)/, '$1$2').replace(/(’s)(,| \(|$)/, '$1 battery$2'),
          side,
          x: +x,
          z: +z,
          yaw: heading(+h),
        };
      Object.assign(b, {
        napoleon: nap === '1',
        first: signal ? 2 : from + r.r(0, 9),
        every: r.r(8.5, 13),
        last: NOON - 1,
        team: true,
        core: i % 4 === 0,
        signal,
      });
      put(b, q => batteryOf(q, r));
    });
  GUNS.forEach((g, i) => {
    const b = { id: 'cushing' + i, name: 'Cushing’s battery, 4th U.S. Artillery, A', side: 'U', x: g.x, z: g.z, yaw: WEST };
    put(Object.assign(b, { first: 10 + i * 4, every: 11, last: NOON - 1 }), q => batteryOf(q, r));
  });
  const brown = { id: 'brown', name: 'Brown’s battery, 1st Rhode Island, B', about: 'Badly damaged on 2 July and in the bombardment', side: 'U' };
  put(Object.assign(brown, { x: 19, z: 30, yaw: WEST, napoleon: true, first: 99, every: 9, last: 0 }), q => batteryOf(q, r)); // silent
  guns(BATTERIES_U, 'U', 8);
  guns(BATTERIES_C, 'C', 5);
  brigadeRows(BRIGADES_U, 'U')
    .concat(brigadeRows(BRIGADES_C, 'C'))
    .forEach(row => put(row, q => lineOf(q, r)));
  const loose = { files: 9, ranks: 1, gap: 4.5, pose: 'fire' };
  put(
    Object.assign(
      {
        id: 'skU',
        name: '8th Ohio',
        about: 'Carroll’s brigade, Second Corps, skirmishing ahead of the line',
        side: 'U',
        x: -34,
        z: -86,
        yaw: WEST,
        kinds: ['us'],
      },
      loose,
    ),
    q => lineOf(q, r),
  );
  put(Object.assign({ id: 'skU2', name: 'Union skirmishers', side: 'U', x: -40, z: 124, yaw: WEST, kinds: ['us'] }, loose), q => lineOf(q, r));
  put(Object.assign({ id: 'skC', name: 'Confederate skirmishers', side: 'C', x: -118, z: -44, yaw: EAST, kinds: ['csHat', 'csCap'] }, loose), q =>
    lineOf(q, r),
  );
  put(Object.assign({ id: 'skC2', name: 'Confederate skirmishers', side: 'C', x: -138, z: 74, yaw: EAST, kinds: ['csHat', 'csCap'] }, loose), q =>
    lineOf(q, r),
  );
  const cav = { id: 'Cav-3-1', name: 'Farnsworth’s cavalry brigade', about: ROSTER['Cav-3-1'].split(', ').map(inFull).join(', '), side: 'U' };
  put(Object.assign(cav, { x: -180, z: 636, yaw: heading(350), files: 10, kinds: ['trooper'] }), q => horsemen(q, r));
  put({ id: 'meade', name: 'General Meade’s headquarters', side: 'U', x: 52, z: -8, yaw: WEST, files: 2, kinds: ['usGen', 'trooper'] }, q =>
    horsemen(q, r),
  );
  put({ id: 'lee', name: 'General Lee and staff', side: 'C', x: -214, z: 4, yaw: EAST, files: 2, kinds: ['csOff', 'csOff'] }, q => horsemen(q, r));
  WORKS.on = false;
  return out;
}
