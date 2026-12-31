// After the battle: the town full of wounded men (July 1863), and the opening of the cemetery on 19 November. Kinds of people: folk.js
'use strict';
const STREET = [[90, -500], [90, -388], [92, -222]], // Carlisle Street and Baltimore Street, north to south
  CHURCHWAY = [[-10, -389], [84, -388]]; // Chambersburg Street, west to east
const midOf = z => (z < -388 ? 90 : 90 + ((z + 388) / 166) * 2);
CASTS.town = {
  first: (r, len) => {
    const south = new Path(STREET, 4),
      north = new Path([...STREET].reverse(), 4),
      out = [],
      side = 'U';
    for (let i = 0; i < 6; i++) {
      const w = teamOn(north, 24 + i * 25, [['walk', 1.1 * len, len]], side, r, { wagon: true, pairs: 1 });
      out.push(reserve(Object.assign(w, { id: 'amb' + i, name: 'Ambulance wagons', about: 'Bringing in wounded men from the farms round the town', side })));
    }
    // men sit and lie along both sides of the street, their backs to the houses, with somebody to look after every few of them
    const rows = { U: [], C: [] },
      help = [],
      place = (x, z, yaw, blue) => {
        const lies = r() < 0.4,
          kind = r.pick(blue ? ['usHurt', 'usLame', 'usFoot', 'usHurt'] : ['csHurt', 'csLame', 'csFoot', 'csHurt']);
        rows[blue ? 'U' : 'C'].push([x, z, yaw, lies ? 'resting' : 'hurt', kind]);
      };
    for (let z = -384; z < -232; z += 1.5)
      for (const s of [-1, 1]) {
        const x = midOf(z) + s * 2.75;
        if (z === -366 && s < 0) help.push([x - s * 0.15, z, PI / 2, 'stand', 'civNurse', 0, 'cornelia']);
        else if (r() < 0.14) help.push([x - s * 0.15, z, r() < 0.5 ? 0 : PI, 'kneel', r.pick(['civWoman', 'civNurse', 'civShawl', 'civMan'])]);
        else place(x, z, (-s * PI) / 2 + r.r(-0.2, 0.2), Math.sin(z * 0.11 + s) > -0.35);
      }
    for (let x = 6; x < 84; x += 1.5)
      for (const s of [-1, 1])
        if (r() < 0.14) help.push([x, -388.6 + s * 2.6, r() < 0.5 ? PI / 2 : -PI / 2, 'kneel', r.pick(['civWoman', 'civNurse', 'civShawl'])]);
        else place(x, -388.6 + s * 2.8, s > 0 ? PI : 0, Math.sin(x * 0.13) > -0.2);
    for (let z = -355; z < -346; z += 1.8) place(85.2, z, PI / 2, z < -350);
    out.push(folk({ id: 'help', name: 'People of the town', about: 'They washed, fed and nursed the wounded for weeks', side: 'N' }, help, r));
    out.push(folk({ id: 'hurtU', name: 'Wounded Union soldiers', about: 'Outside a house that is already full', side: 'U' }, rows.U, r));
    out.push(folk({ id: 'hurtC', name: 'Wounded Confederate soldiers', about: 'Lee had to leave thousands behind', side: 'C' }, rows.C, r));
    // helpers walk up the street between one ambulance and the next
    for (let i = 0; i < 6; i++) {
      const at = 24 + i * 25;
      out.push(strollers({ id: 'walk' + i, name: 'People of the town', about: 'With water, bread and bandages', side: 'N', len }, north, 12, r, { one: true, from: at + 7, to: at + 18.5, pace: 1.1, sides: [-0.6, 0.6] })); // prettier-ignore
    }
    const east = new Path(CHURCHWAY, 4),
      west = new Path([...CHURCHWAY].reverse(), 4);
    out.push(strollers({ id: 'church', name: 'Helpers from other towns', about: 'Nurses, doctors and families came as soon as they could', side: 'N', len }, east, 26, r, { back: west, from: 28, to: 66, sides: [0.62], even: 0.01 })); // prettier-ignore
    return out;
  },
  units: `
prov|Provost guard|Soldiers who stayed behind to keep order|U|104,-336|270|6|one bare|r *`,
};
const GROUNDS = { pole: [86, -147], stage: [101.5, -131.5], floor: 1.5, yaw: (-3 * PI) / 4 }; // where the pole and the speakers' platform stand, and which way it looks
const onStage = (ahead, right) => {
  const f = Math.sin(GROUNDS.yaw),
    g = Math.cos(GROUNDS.yaw);
  return [GROUNDS.stage[0] + f * ahead - g * right, GROUNDS.stage[1] + g * ahead + f * right];
};
function graveRows() {
  // half-circles of graves round the pole, on the side away from the platform: [x, z, yaw]
  const out = [];
  for (let R = 14; R <= 31; R += 3.4)
    for (let a = -1.3; a <= 1.3; a += 1.45 / R) {
      if (Math.abs(Math.abs(a) - 0.62) < 1.3 / R || Math.abs(a) < 1.1 / R) continue; // paths between the states
      const y = GROUNDS.yaw + a,
        x = GROUNDS.pole[0] + Math.sin(y) * R,
        z = GROUNDS.pole[1] + Math.cos(y) * R;
      if (!blocked(x, z, false) && !nearHouse(x, z, 1)) out.push([x, z, y]);
    }
  return out;
}
CASTS.address = {
  first: (r, len) => {
    const out = [],
      [lx, lz] = onStage(2.3, 0),
      up = list => {
        list.men.forEach(m => Object.assign(m, { up: GROUNDS.floor, core: true }));
        return list;
      };
    const lincoln = folk({ id: 'lincoln', name: 'President Lincoln', about: 'He speaks for about two minutes', side: 'N' }, [[lx, lz, GROUNDS.yaw, 'speak', 'civLincoln', 1.1]], r);
    lincoln.men[0].who = 'lincoln';
    out.push(up(lincoln));
    const seats = [];
    for (let q = 0; q < 3; q++) for (let i = -4; i <= 4; i++) if (q || Math.abs(i) > 1) seats.push([...onStage(0.4 - q * 1.35, i * 1.25), GROUNDS.yaw, 'seated', q === 0 && i === -2 ? 'civEverett' : r.pick(['civMan', 'civTop', 'usFoot', 'civMan'])]);
    const guests = folk({ id: 'guests', name: 'Guests on the platform', about: 'Governors, generals and members of the government', side: 'N' }, seats, r);
    const everett = guests.men.find(m => m.kind === 'civEverett');
    if (everett) everett.who = 'everett';
    out.push(up(guests));
    out.push(folk({ id: 'pole', name: 'The flagpole', about: 'It marks the middle of the graves', side: 'N' }, [[...GROUNDS.pole, PI / 2, 'stand', 'flagpole']], r));
    out[2].men[0].core = true;
    // the crowd stands packed in front of the platform and thins out towards its edge; the graves stay free
    const spots = [];
    for (let i = -34; i <= 34; i++)
      for (let j = -6; j <= 30; j++) {
        const ahead = j * 1.12 + r.r(-0.12, 0.12),
          right = (i + (j & 1) / 2) * 1.22 + r.r(-0.12, 0.12),
          [x, z] = onStage(ahead, right),
          d = Math.hypot(x - lx, z - lz),
          p = Math.hypot(x - GROUNDS.pole[0], z - GROUNDS.pole[1]);
        if (Math.abs(right) < 7.6 && ahead < 5.6) continue;
        const past = (x - GROUNDS.pole[0]) * Math.sin(GROUNDS.yaw) + (z - GROUNDS.pole[1]) * Math.cos(GROUNDS.yaw); // beyond the pole, among the graves
        if (p < 1.2 || (past > 0 && p > 11.6) || d > 33 || r() < sstep(22, 34, d) * 0.9) continue;
        spots.push([x, z, Math.atan2(lx - x, lz - z) + r.r(-0.12, 0.12), r() < 0.5 ? 'listen' : 'stand', null, r() < 0.07 ? 0.66 : r.r(0.95, 1.03)]);
      }
    out.push(folk({ id: 'crowd', name: 'The crowd', about: 'About 15,000 people came', side: 'N' }, spots, r));
    // the last of the procession, and people at their doors
    const south = new Path(STREET, 4),
      doors = [];
    out.push(reserve(columnOn({ id: 'march', name: 'Soldiers in the procession', about: 'On the way to the new cemetery', side: 'U', path: south, s0: 220, rows: 34, pace: 1.15, len, flag: 'usNat', kinds: ['us'] }, r)));
    out.push(strollers({ id: 'tail', name: 'The procession', about: 'People from many states walk to the cemetery', side: 'N', len }, south, 190, r, { one: true, from: 80, to: 166, pace: 1.15, sides: [-1.8, -0.6, 0.6, 1.8] })); // prettier-ignore
    for (let z = -384; z < -232; z += 1.15) for (const s of [-1, 1]) if (r() < 0.8) doors.push([midOf(z) + s * 2.95, z, (-s * PI) / 2 + r.r(-0.4, 0.4), r() < 0.5 ? 'listen' : 'stand', null, r() < 0.12 ? 0.66 : 1]);
    out.push(folk({ id: 'doors', name: 'People of the town', about: 'Every house had guests that day', side: 'N' }, doors, r));
    return out;
  },
  units: `
gua1|Guard of honour|Soldiers lined up round the platform|U|116,-150|250|14|one|r *
gua2|Guard of honour|Soldiers lined up round the platform|U|82,-116|20|14|one|r *`,
};
function buildCemetery(scene) {
  // the platform, its chairs, the graves with their wooden boards; shown on 19 November only
  const m = new Mould(),
    r = rng(1119),
    { stage, yaw, floor } = GROUNDS,
    base = groundY(...stage),
    box = (c, ahead, right, y, w, h, d) => {
      const [x, z] = onStage(ahead, right);
      m.put('', c, x, base + y, z, w, h, d, 0, yaw);
    },
    TIMBER = [0x8d7452, 0x9a8260, 0x7d6748];
  for (let i = -13; i <= 13; i++) box(TIMBER[(i + 13) % 3], -0.6, i * 0.5, floor - 0.08, 0.48, 0.16, 7.6);
  for (const a of [3, -0.6, -4.2]) for (const s of [-6.4, -2.2, 2.2, 6.4]) box(TIMBER[2], a, s, (floor - 1.6) / 2, 0.3, floor + 1.4, 0.3);
  box(0x5a4632, 3.15, 0, floor - 0.35, 13.4, 0.4, 0.14);
  for (const s of [-6.65, 6.65]) {
    box(TIMBER[1], -0.6, s, floor + 1.0, 0.1, 0.12, 7.6);
    for (let a = -4.2; a <= 3; a += 1.8) box(TIMBER[2], a, s, floor + 0.5, 0.12, 1.0, 0.12);
  }
  box(TIMBER[1], -4.35, 0, floor + 1.0, 13.4, 0.12, 0.1);
  for (let k = 0; k < 5; k++) box(TIMBER[k % 3], -4.8 - k * 0.42, 4.6, floor - 0.15 - k * 0.32, 2, 0.14, 0.44);
  for (let q = 0; q < 3; q++)
    for (let i = -4; i <= 4; i++) {
      if (!q && Math.abs(i) < 2) continue;
      box(0x4a3424, 0.3 - q * 1.35, i * 1.25, floor + 0.46, 0.52, 0.08, 0.5);
      box(0x4a3424, 0.02 - q * 1.35, i * 1.25, floor + 0.85, 0.52, 0.75, 0.07);
      for (const s of [-0.2, 0.2]) box(0x4a3424, 0.3 - q * 1.35, i * 1.25 + s, floor + 0.22, 0.07, 0.46, 0.44);
    }
  for (const [x, z, y] of graveRows()) {
    const g = groundY(x, z),
      f = Math.sin(y),
      c = Math.cos(y);
    m.put('', r.pick([0x6e5539, 0x7a6042, 0x65503a]), x, g + 0.08, z, 0.85, 0.34, 1.9, 0, y);
    m.put('', r.pick([0xb5a88c, 0xa3957a]), x + f * 1.12, g + 0.42, z + c * 1.12, 0.52, 0.8, 0.07, r.r(-0.06, 0.06), y);
  }
  const im = new THREE.Mesh(m.geo(), photoMat('timber', { vertexColors: true }));
  im.castShadow = im.receiveShadow = true;
  im.name = 'cemetery';
  scene.add(im);
  return im;
}
