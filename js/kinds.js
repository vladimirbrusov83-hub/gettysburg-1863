// The kinds of soldier: blue and grey uniforms, muskets, swords, colours, drum. One near and one far body for each.
'use strict';
const WOODM = 0x5b3a22,
  STEEL = 0x9aa0a8;
const musket = b =>
  b
    .box('right', 0.2, 1.5, 0.26, 0, -0.95, -0.05, WOODM)
    .box('right', 0.13, 3.4, 0.16, 0, 1.2, 0, WOODM)
    .cyl('right', 0.06, 0.06, 3.7, 5, 0, 1.5, 0.1, STEEL, 0.8)
    .cyl('right', 0.012, 0.05, 1.2, 3, 0, 3.95, 0.12, 0xc3c8ce, 0.85);
const shortGun = b =>
  b
    .box('right', 0.2, 1.2, 0.24, 0, -0.8, -0.05, WOODM)
    .box('right', 0.13, 1.3, 0.16, 0, 0.4, 0, WOODM)
    .cyl('right', 0.06, 0.06, 1.9, 5, 0, 0.75, 0.1, STEEL, 0.8);
const cap = (b, visor) =>
  b
    .cyl('neck', 0.56, 0.6, 0.3, 9, 0, 1.1, 0, 'hat')
    .cyl('neck', 0.5, 0.56, 0.34, 9, 0, 1.36, 0.12, 'hat', 0, 0.3)
    .box('neck', 0.8, 0.06, 0.36, 0, 1.0, 0.66, visor || 0x14110f, 0, 0.25);
const slouch = b =>
  b
    .cyl('neck', 0.98, 1.0, 0.08, 10, 0, 1.02, 0.04, 'hat', 0, 0.05)
    .cyl('neck', 0.5, 0.62, 0.5, 9, 0, 1.28, 0, 'hat')
    .cyl('neck', 0.625, 0.625, 0.1, 9, 0, 1.1, 0, 'hat*.6');
const belts = (b, cartridge) =>
  b
    .box('body', 0.5, 0.42, 0.26, -0.38, 0, -0.44, cartridge || 0x1b1714)
    .box('body', 0.3, 0.6, 0.5, 0.66, -0.3, -0.05, 0xb9ad92)
    .cyl('body', 0.26, 0.26, 0.16, 8, 0.72, -0.2, -0.42, 0x7d8694, 0.2, 0, 0, PI / 2);
const roll = b => {
  for (let i = 0; i < 4; i++) {
    const u = i / 3 - 0.5;
    for (const z of [0.4, -0.4]) b.cyl('torso', 0.17, 0.17, 0.62, 6, u * 1.15, 0.95 + u * 1.35, z, 'shield', 0, 0, 0, -0.7);
  }
  return b.cyl('torso', 0.17, 0.17, 0.8, 6, 0.66, 1.72, 0, 'shield', 0, PI / 2).cyl('torso', 0.17, 0.17, 0.8, 6, -0.68, 0.22, 0, 'shield', 0, PI / 2);
};
const cross = b =>
  b.box('torso', 0.16, 1.75, 0.06, 0.05, 0.98, 0.33, 0x1b1714, 0, 0, 0, 0.62).box('torso', 0.16, 1.75, 0.06, 0.05, 0.98, -0.33, 0x1b1714, 0, 0, 0, 0.62);
function cloth(b, w, h, nx, ny, y, fn) {
  // a flag: small coloured squares, both sides; the graphics card makes it ripple (metal value 2)
  const c = new THREE.Color();
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      c.setHex(fn((i + 0.5) / nx, (j + 0.5) / ny));
      const x0 = (-i / nx) * w,
        x1 = (-(i + 1) / nx) * w,
        y0 = y - (j / ny) * h,
        y1 = y - ((j + 1) / ny) * h; // flies back from the pole
      for (const s of [1, -1]) {
        const q =
          s > 0
            ? [
                [x0, y0],
                [x1, y0],
                [x1, y1],
                [x0, y0],
                [x1, y1],
                [x0, y1],
              ]
            : [
                [x0, y0],
                [x1, y1],
                [x1, y0],
                [x0, y0],
                [x0, y1],
                [x1, y1],
              ];
        q.forEach(([a, e]) => {
          b.p.push(0, e, a);
          b.n.push(s, 0, 0);
          b.c.push(c.r, c.g, c.b);
          b.x.push(B.right, 9, 2);
        });
      }
    }
  return b;
}
const stars = (u, v) =>
  u < 0.42 && v < 0.54
    ? Math.floor((u / 0.42) * 11) % 2 && Math.floor((v / 0.54) * 7) % 2
      ? 0xf1ede0
      : 0x22315c
    : Math.floor(v * 13) % 2
      ? 0xe9e3d3
      : 0xa82c2e;
const battle = (u, v) => {
  const a = Math.min(Math.abs(u - v), Math.abs(u + v - 1)),
    edge = Math.min(u, v, 1 - u, 1 - v) < 0.05;
  return edge ? 0xe9e3d3 : a < 0.075 ? (Math.floor((u + 0.02) * 16) % 3 === 0 && a < 0.04 ? 0xe9e3d3 : 0x25365f) : a < 0.12 ? 0xe9e3d3 : 0xa92c2a;
};
const regimental = (u, v) => {
  // dark blue with the arms of the state or the nation in the middle and a red scroll, simplified
  const d = Math.hypot((u - 0.5) * 1.1, v - 0.42);
  return v > 0.72 && v < 0.84 && Math.abs(u - 0.5) < 0.3 ? 0x9a2c2c : d < 0.11 ? 0xe0d6bc : d < 0.2 ? 0xb08a3c : 0x22305c;
};
const irish = (u, v) => {
  const d = Math.hypot((u - 0.5) * 1.1, v - 0.48),
    r = v > 0.78 && v < 0.88 && Math.abs(u - 0.5) < 0.33; // green colour: a golden harp-and-sunburst patch and a red scroll, simplified
  return r ? 0xa03a2c : d < 0.2 && Math.abs(u - 0.5) + Math.abs(v - 0.48) > 0.06 ? 0xcaa24a : 0x2c6b3f;
};
const pole = (b, L) => b.cyl('right', 0.06, 0.07, L, 5, 0, L / 2 - 2.2, 0, 0x6b4d31).cyl('right', 0, 0.1, 0.45, 4, 0, L - 2.0, 0, 0xc9a24a, 0.8);
const usMan = o => belts(cross(cap(person(Object.assign({ skirt: 0.55, belt: 0x17130f, boot: 0x1d1814 }, o)))));
const csMan = o => belts(person(Object.assign({ skirt: 0.5, belt: 0x4a3018, boot: 0x4a3524 }, o)), 0x3a2516);
const KIND = {
  us: () => musket(usMan({})),
  csHat: () => musket(roll(slouch(csMan({})))),
  csCap: () => musket(roll(cap(csMan({}), 0x2a211a))),
  usOff: () => {
    const b = cap(person({ skirt: 0.95, belt: 0x8a2430, boot: 0x17130f }));
    return b
      .box('right', 0.1, 2.5, 0.05, 0, 1.5, 0, 0xd0d4da, 0.9)
      .box('right', 0.4, 0.1, 0.14, 0, 0.28, 0, 0xc79a40, 0.8)
      .box('Ls', 0.62, 0.1, 0.3, 0, 0.1, 0, 0xc79a40)
      .box('Rs', 0.62, 0.1, 0.3, 0, 0.1, 0, 0xc79a40);
  },
  csOff: () => {
    const b = slouch(person({ skirt: 0.95, belt: 0x9a2a30, boot: 0x241a14 }));
    return b
      .box('right', 0.1, 2.5, 0.05, 0, 1.5, 0, 0xd0d4da, 0.9)
      .box('right', 0.4, 0.1, 0.14, 0, 0.28, 0, 0xc79a40, 0.8)
      .box('torso', 0.7, 0.16, 0.66, 0, 1.76, 0, 0xc79a40);
  },
  usReg: () => cloth(pole(usMan({}), 9.6), 5.0, 4.6, 16, 13, 7.3, regimental),
  usNat: () => cloth(pole(usMan({}), 9.6), 5.4, 4.6, 24, 13, 7.3, stars),
  usIrish: () => cloth(pole(usMan({}), 9.6), 5.0, 4.6, 16, 13, 7.3, irish),
  csFlag: () => cloth(pole(slouch(csMan({})), 9.0), 4.2, 4.2, 20, 20, 6.7, battle),
  gunner: () => cap(person({ skirt: 0.5, belt: 0x17130f, boot: 0x1d1814, cuff: 0x8e2b2b })),
  rammer: () => KIND.gunner().cyl('right', 0.06, 0.06, 7, 5, 0, 0.8, 0, 0x7a5a3a).cyl('right', 0.2, 0.2, 0.5, 7, 0, 4.4, 0, 0x3a2c22),
  drummer: () => {
    const b = cap(person({ skirt: 0.55, belt: 0xb9ad92, boot: 0x1d1814 }));
    return b
      .cyl('body', 0.56, 0.56, 0.8, 12, 0, 0.1, 0.92, 0x2c4a7a, 0, 0.2)
      .cyl('body', 0.59, 0.59, 0.12, 12, 0, 0.5, 1.0, 0x9a2c2c, 0, 0.2)
      .cyl('body', 0.59, 0.59, 0.12, 12, 0, -0.3, 0.84, 0x9a2c2c, 0, 0.2);
  },
};
// far away: a dozen boxes with the same outline
function farBody(k) {
  if (KIND[k].beast) return farHorse(k === 'team');
  if (k === 'flagpole') return KIND[k]();
  const b = new Body(),
    cs = k.startsWith('cs') && !/Gun|Ram|Rider/.test(k);
  b.box('torso', 1.2, 2.2, 0.66, 0, 0.7, 0, 'coat').box('neck', 1, 1, 1, 0, 0.5, 0, 'skin');
  if (/csHat|csOff|csFlag|csGun|csRam|csRider|csFoot|usIron|usGen|civBurns|civBiggs|civMan|civTop/.test(k))
    b.box('neck', 1.8, 0.1, 1.8, 0, 1.03, 0, 'hat').box('neck', 1.05, 0.5, 1.05, 0, 1.28, 0, 'hat');
  else b.box('neck', 1.08, 0.55, 1.2, 0, 1.25, 0.1, 'hat');
  for (const s of ['L', 'R']) {
    b.box(s + 's', 0.54, 1.1, 0.54, 0, -0.45, 0, 'coat');
    b.box(s + 'e', 0.46, 1.05, 0.46, 0, -0.45, 0, 'coat');
    b.box(s + 'h', 0.6, 1.55, 0.64, 0, -0.7, 0, 'legs');
    b.box(s + 'k', 0.54, 1.5, 0.6, 0, -0.7, 0.03, 'legs*.7');
  }
  if (/civ(Nurse|Girl|Woman|Shawl)/.test(k)) b.cyl('body', 0.62, 1.2, 2.5, 6, 0, -1.2, 0, 'coat');
  if (cs) b.box('torso', 0.34, 1.8, 0.9, 0, 0.95, 0, 'shield', 0, 0, 0, -0.7);
  if (k === 'onFoot') b.box('right', 0.16, 2.6, 0.18, 0, 0.2, 0, 0x6a5038);
  if (/^(us|csHat|csCap|usIron|civBurns)$/.test(k)) b.box('right', 0.16, 5.6, 0.18, 0, 1.4, 0, 0x6a5038);
  if (k === 'usReg') cloth(pole(b, 9.6), 5.0, 4.6, 10, 8, 7.3, regimental);
  if (k === 'usNat') cloth(pole(b, 9.6), 5.4, 4.6, 24, 13, 7.3, stars);
  if (k === 'usIrish') cloth(pole(b, 9.6), 5.0, 4.6, 8, 8, 7.3, irish);
  if (k === 'csFlag') cloth(pole(b, 9), 4.2, 4.2, 14, 14, 6.7, battle);
  return b;
}
const SKINS = [0xe0ac85, 0xd9a07c, 0xe8b795, 0xcf9670];
const BLUE = { coat: [0x27325a, 0x222c50, 0x2c3862], legs: [0x7189ad, 0x6a81a5, 0x7b93b4], hat: [0x27325a, 0x202a4a], shield: [0x3a4152], skin: SKINS };
const GREY = {
  coat: [0x8a8372, 0x7d7766, 0x9a8a68, 0x94805a, 0x86765a, 0x948b78, 0xa08c66],
  legs: [0x8a7b5e, 0x756e60, 0x6e6860, 0x937f58],
  hat: [0x5b4a38, 0x6f6452, 0x3a322a, 0x8a7a60],
  shield: [0x6a5a48, 0x7a4a3c, 0x5c5a54, 0x8a8272],
  skin: SKINS,
};
const IRON = Object.assign({}, BLUE, { hat: [0x17161a, 0x1d1c20] }); // the Iron Brigade's black hats
const wearOf = k => CIVIL[k] || (KIND[k].beast ? HORSE_WEAR : k === 'usIron' || k === 'usGen' ? IRON : k.startsWith('cs') ? GREY : BLUE),
  SLOTS = ['coat', 'legs', 'hat', 'shield', 'skin'];
