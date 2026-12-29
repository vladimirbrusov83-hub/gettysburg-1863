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
