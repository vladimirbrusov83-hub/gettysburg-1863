// A figure for everybody "Explore" tells about. He is part of the scene's army, so he stands there with Explore on or off.
// A person with `spot` gets a figure of his own; one with `over` is the officer of that regiment, or one of its men (`man: true`).
// ride = on horseback; falls = the second he is hit; as = kind of figure, where he is no ordinary officer or soldier.
'use strict';
const plainCoat = o => person(Object.assign({ skirt: 0.95, belt: 0x1d1814, boot: 0x17130f }, o));
const longDress = b =>
  b.cyl('body', 0.62, 1.2, 2.5, 10, 0, -1.2, 0, 'coat').box('body', 0.8, 1.7, 0.1, 0, -0.9, 0.92, 'shield', 0, -0.16)
    .box('neck', 1.1, 0.4, 1.1, 0, 1.1, -0.04, 'hat').box('neck', 1.1, 0.9, 0.35, 0, 0.62, -0.44, 'hat'); // prettier-ignore
Object.assign(KIND, {
  usFoot: () => usMan({}), // a soldier without his musket
  usOneArm: () => {
    // General Howard had lost his right arm
    const b = KIND.usGen(),
      keep = b.x.map((_, i) => ![B.Rs, B.Re, B.right].includes(b.x[i - (i % 3)]));
    for (const k of ['p', 'n', 'c', 'x']) b[k] = b[k].filter((_, i) => keep[i]);
    return b;
  },
  csFoot: () => slouch(csMan({})),
  civBurns: () =>
    musket(plainCoat({})).cyl('neck', 0.5, 0.52, 0.9, 10, 0, 1.45, 0, 'hat').cyl('neck', 0.85, 0.85, 0.08, 10, 0, 1.04, 0, 'hat'),
  civPriest: () =>
    plainCoat({ skirt: 1.3, beard: 0x3a2c20 }).cyl('neck', 0.53, 0.56, 0.24, 9, 0, 1.1, 0, 'hat').box('torso', 0.16, 1.7, 0.72, 0.3, 0.95, 0, 0x6b3f8c),
  civBiggs: () => slouch(plainCoat({ skirt: 0.5 })),
  civNurse: () => longDress(person({})),
  civGirl: () => longDress(person({})),
}); // prettier-ignore
const CIVIL = {
  civBurns: { coat: [0x26345c], legs: [0x4a4a4e], hat: [0x1a1a1c], shield: [0x3a4152], skin: [0xe0ac85] },
  civPriest: { coat: [0x1b1b1e], legs: [0x1b1b1e], hat: [0x1b1b1e], shield: [0x1b1b1e], skin: [0xe0ac85] },
  civBiggs: { coat: [0x6e5a44], legs: [0x4d4a48], hat: [0x4a3828], shield: [0x6e5a44], skin: [0x6b4430] },
  civNurse: { coat: [0x4c4656], legs: [0x4c4656], hat: [0x3a261a], shield: [0xe8e2d2], skin: [0xe8b795] },
  civGirl: { coat: [0x7c3f46], legs: [0x7c3f46], hat: [0x4a3020], shield: [0xdcd2bc], skin: [0xe8b795] },
};
function castPeople(s, units) {
  // the last to be placed, with nothing taken from anybody's dice: whoever was there before stands where he stood
  const all = EXPLORE.filter(e => e.kind === 'person' && e.scene === s.id),
    armies = units.filter(u => !u.down && u.men.length),
    o = {};
  for (const e of all.filter(q => q.over)) {
    const u = units.find(q => q.id === e.on),
      to = Math.min(e.to === undefined ? e.at + 5 : e.to, s.len),
      up = u ? u.men.filter(m => m.dead === null || m.dead > to) : [],
      plain = up.filter(m => m.dead === null && /^(us|usIron|csHat|csCap)$/.test(m.kind)),
      m = e.man ? plain[plain.length >> 1] : up.find(q => /Off$|Gen$/.test(q.kind));
    if (!m) {
      NOROOM.push(e.id);
      continue;
    }
    if (e.as) m.kind = e.as;
    m.who = e.id;
    m.core = true;
    if (m.mount) m.mount.core = true;
  }
  for (const e of all.filter(q => q.spot)) {
    // he faces the way the nearest men of his side face; a civilian faces the viewer
    let near = 1e9,
      yaw = e.look ? Math.atan2(e.look[0], e.look[2]) : 0.9;
    for (const u of e.side === 'Civilian' ? [] : armies)
      if (u.side === e.side[0]) {
        const k = u.men[0].k[legAt(u.men[0], e.at)];
        legPos(k, clamp((e.at - k.t) / (k.t1 - k.t || 1), 0, 1), o);
        const d = Math.hypot(o.x - e.spot[0], o.z - e.spot[1]);
        if (d < near) [near, yaw] = [d, o.yaw];
      }
    const cs = e.side === 'Confederate',
      kind = e.as || (e.ride && !cs ? 'usGen' : cs ? 'csOff' : 'usOff');
    const u = settle({ id: 'who-' + e.id, x: e.spot[0], z: e.spot[1], yaw }, row => {
      const men = [],
        r = rng(seedOf(e.id));
      if (e.ride) {
        const h = new Man('horse', row.x, row.z, yaw, r()),
          m = mounted(h, kind);
        rideAlong(h, m, 'rein', [['stand', FOREVER]]);
        men.push(h, m);
      } else men.push(new Man(kind, row.x, row.z, yaw, r()).until(/Off$/.test(kind) ? 'sword' : 'rest', e.falls || FOREVER));
      if (e.falls) men[0].fall('sink');
      men.forEach(m => Object.assign(m, { core: true, who: e.id }));
      return { id: row.id, name: e.name, about: e.line, side: e.side[0], men };
    }, 24); // prettier-ignore
    if (u) units.push(u);
  }
  return units;
}
