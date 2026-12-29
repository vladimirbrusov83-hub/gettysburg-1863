// Horses: their poses, their bodies, and the men who ride them. Poses and body come from the Vladimir diorama.
'use strict';
const HL = { hip: 2.75, up: 1.35, low: 1.4, fz: 1.38, bz: -1.42, sx: 0.42 },
  horseLeg = (h, k) => HL.up * Math.cos(h) + HL.low * Math.cos(h + k) + 0.24 * Math.abs(Math.sin(h + k)),
  stride = (n, a) => n * (HL.up + HL.low) * Math.sin(a) * FS; // metres per cycle, so hooves do not slide
const HWALK_LEN = stride(4, 0.36),
  HTROT_LEN = stride(4, 0.5),
  HCANTER_LEN = stride(5, 0.6);
function horsePose(g, t) {
  // legs in the order front left, front right, hind left, hind right
  const legs = (A, K, ph) =>
    ph.map((q, i) => {
      const a = TAU * (t + q),
        b = i > 1 ? 0.12 : 0;
      return [-A * Math.sin(a) + b, K * Math.pow(Math.max(0, Math.cos(a - 0.25)), 1.4) - b];
    });
  const P = {
      stand: () => ({
        legs: [
          [0, 0],
          [0, 0],
          [0.2, -0.2],
          [0.2, -0.2],
        ],
        n: 0.78 + br(t, 0.06),
        hd: 0.02 + br(t, 0.05),
        nod: br(t, 0.1),
        tail: br(t, 0.14),
      }),
      graze: () => ({
        legs: [
          [-0.24, 0],
          [0.12, 0],
          [0.2, -0.2],
          [0.05, -0.1],
        ],
        n: 2.62 + br(t, 0.05),
        hd: -1.3 + br(t * 2, 0.06),
        tail: br(t, 0.1),
      }),
      walk: () => ({ legs: legs(0.36, 0.75, [0.25, 0.75, 0, 0.5]), n: 0.92 + 0.05 * Math.sin(TAU * 2 * t), hd: -0.12, tail: 0.1 + br(t, 0.1) }),
      trot: () => ({ legs: legs(0.5, 1.15, [0, 0.5, 0.5, 0]), n: 0.72 + 0.03 * Math.sin(TAU * 2 * t), hd: 0.02, tail: 0.35 }),
      canter: () => ({ legs: legs(0.6, 1.2, [0.62, 0.3, 0.3, 0]), n: 0.62 + 0.16 * Math.sin(TAU * t + 1), hd: 0.05, tail: 0.6 }),
    },
    p = P[g]();
  p.dy = Math.max(...p.legs.map(q => horseLeg(...q))) - HL.hip;
  return p;
}
function horseMatrices(g, t) {
  const p = horsePose(g, t),
    M = (...a) => mtx(...a),
    T = (a, ...b) => a.clone().multiply(M(...b)),
    body = M(0, p.dy, 0),
    neck = T(body, 0, 4.0, 1.5, p.n, p.nod || 0),
    head = T(neck, 0, 2.05, 0, p.hd),
    tail = T(body, 0, 4.05, -2.0, 0.14 + Math.abs(p.tail) * 0.4, 0, p.tail),
    out = [body, neck, head, tail];
  [
    [1, HL.fz],
    [-1, HL.fz],
    [1, HL.bz],
    [-1, HL.bz],
  ].forEach(([s, z], i) => {
    const u = T(body, s * HL.sx, HL.hip, z, p.legs[i][0]);
    out.push(u, T(u, 0, -HL.up, 0, p.legs[i][1]));
  });
  out.push(body);
  return out;
}
['stand', 'graze', 'walk', 'trot', 'canter'].forEach(g => {
  HCLIP['h_' + g] = t => horseMatrices(g, t);
});
const SEAT = 4.72,
  RIDE = { zo: 0.05, lhx: -0.95, rhx: -0.95, lhz: 0.5, rhz: -0.5, lk: 1.0, rk: 1.0 },
  RIDER_ARMS = {
    rein: { rsx: -0.5, rsz: 0.1, re: -0.95, lsx: -0.55, lsz: -0.1, le: -0.95 },
    sabre: { rsx: -0.35, rsz: -0.2, re: -1.5, wx: 0.05, lsx: -0.55, lsz: -0.1, le: -0.95 }, // carried at the shoulder
    point: { rsx: -1.5, rsz: -0.15, re: -0.08, wx: 1.45, lsx: -0.45, lsz: 0.05, le: -0.85 },
    color: { rsx: -0.6, rsz: 0.1, re: -1.0, wx: 0.05, lsx: -0.55, lsz: -0.1, le: -0.95 },
  };
for (const g of ['stand', 'walk', 'trot', 'canter'])
  for (const a in RIDER_ARMS)
    CLIP[`r_${g}_${a}`] = t =>
      Object.assign(
        { hy: SEAT + horsePose(g, t).dy, tor: { stand: 0.04, walk: 0.04, trot: 0.12, canter: 0.24 }[g], hdy: br(t, g === 'stand' ? 0.35 : 0.08) },
        RIDE,
        RIDER_ARMS[a],
      );
// shot in the saddle: he slides from it and lies beside the horse
CLIP.unhorsed = keyed([
  [0, Object.assign({ hy: SEAT }, RIDE, RIDER_ARMS.rein)],
  [0.35, Object.assign({ hy: 4.3, tor: 0.5, head: 0.5 }, RIDE, RIDER_ARMS.rein)],
  [0.8, DOWN_B],
  [1, DOWN_B],
]);
// slots: coat = body, hat = mane, tail and lower legs, shield = saddle cloth
function horseBody(harness) {
  const b = new Body(),
    X = (...a) => b.box(...a);
  X('barrel', 1.32, 1.5, 3.3, 0, 3.5, 0, 'coat');
  X('barrel', 1.2, 1.42, 0.8, 0, 3.55, 1.75, 'coat');
  X('barrel', 1.38, 1.45, 1.1, 0, 3.6, -1.5, 'coat');
  X('hneck', 0.62, 2.3, 1.05, 0, 0.95, 0.02, 'coat');
  X('hneck', 0.22, 2.35, 0.5, 0, 1.15, -0.62, 'hat');
  X('hneck', 0.7, 0.5, 0.8, 0, 0.1, 0.1, 'coat');
  X('hhead', 0.62, 0.86, 1.15, 0, 0.05, 0.3, 'coat');
  X('hhead', 0.48, 0.6, 0.85, 0, -0.06, 1.15, 'coat*.92');
  X('hhead', 0.5, 0.5, 0.16, 0, -0.07, 1.6, 'coat*.55');
  X('hhead', 0.26, 0.34, 0.7, 0, 0.56, 0.1, 'hat');
  for (const s of [-1, 1]) {
    X('hhead', 0.14, 0.38, 0.12, s * 0.22, 0.62, -0.12, 'coat');
    X('hhead', 0.06, 0.14, 0.16, s * 0.32, 0.18, 0.42, 0x120d0a);
  }
  X('tail', 0.34, 2.1, 0.32, 0, -0.95, 0, 'hat');
  for (const k of ['FL', 'FR', 'HL', 'HR']) {
    const f = k[0] === 'F';
    X(k + 'u', f ? 0.5 : 0.56, 1.55, f ? 0.62 : 0.9, 0, -0.6, f ? 0 : 0.02, 'coat');
    X(k + 'l', 0.34, 1.1, 0.38, 0, -0.55, 0, 'hat');
    X(k + 'l', 0.42, 0.34, 0.5, 0, -1.23, 0.03, 0x2a221d);
  }
  X('hhead', 0.66, 0.1, 0.1, 0, 0.1, 0.85, 0x2a1c12);
  X('hhead', 0.68, 0.9, 0.1, 0, 0.05, 0.02, 0x2a1c12);
  X('barrel', 0.95, 0.22, 1.25, 0, 4.4, 0.05, 0x3a2416);
  if (harness) {
    X('barrel', 1.36, 1.7, 0.3, 0, 3.6, 1.95, 0x1c1510); // collar, traces and a girth
    X('barrel', 1.4, 1.54, 0.12, 0, 3.5, 0.55, 0x1c1510);
    for (const s of [-1, 1]) X('barrel', 0.06, 0.14, 4.4, s * 0.72, 3.4, -0.3, 0x1c1510);
  } else {
    X('barrel', 1.44, 1.0, 1.7, 0, 3.86, 0.05, 'shield');
    X('barrel', 0.8, 0.36, 0.16, 0, 4.62, 0.68, 0x3a2416);
    X('barrel', 0.85, 0.36, 0.16, 0, 4.6, -0.58, 0x3a2416);
    X('barrel', 0.5, 0.4, 1.1, 0, 4.55, -1.2, 'shield*.8');
  }
  return b;
}
const HORSE_WEAR = {
  coat: [0x41302a, 0x35281f, 0x4c3a2e, 0x25201d, 0x55432f, 0x77706a, 0x2e2622],
  legs: [0x333333],
  hat: [0x1f1713, 0x2c1f17, 0x1a1512],
  shield: [0x28335a, 0x2c3862],
  skin: [0x333333],
};
const carbine = b => b.box('right', 0.18, 1.2, 0.24, 0, -0.6, -0.05, WOODM).cyl('right', 0.06, 0.06, 2.1, 5, 0, 0.9, 0.08, STEEL, 0.8);
const slung = b =>
  b.box('torso', 0.16, 2.3, 0.2, 0.3, 0.5, -0.46, WOODM, 0, 0, 0, 0.35).box('torso', 0.12, 2.0, 0.06, 0, 0.95, 0.34, 0x1b1714, 0, 0, 0, 0.62);
const blade = b => b.box('right', 0.1, 2.7, 0.05, 0, 1.6, 0, 0xd0d4da, 0.9).box('right', 0.4, 0.1, 0.16, 0, 0.28, 0, 0xc79a40, 0.8);
Object.assign(KIND, {
  horse: () => horseBody(false),
  team: () => horseBody(true),
  trooper: () => slung(blade(cap(person({ skirt: 0.5, belt: 0x17130f, boot: 0x17130f })))),
  rider: () => cap(person({ skirt: 0.5, belt: 0x17130f, boot: 0x17130f, cuff: 0x8e2b2b })),
  usGen: () => slouch(blade(person({ skirt: 0.95, belt: 0xc79a40, boot: 0x17130f }))),
  onFoot: () => shortGun(cap(person({ skirt: 0.5, belt: 0x17130f, boot: 0x17130f }))),
  onFoot: () => shortGun(cross(cap(person({ skirt: 0.5, belt: 0x17130f, boot: 0x17130f })))), // cavalry fighting on foot
  usIron: () => musket(belts(slouch(person({ skirt: 0.95, belt: 0x17130f, boot: 0x1d1814 })))),
  csGun: () => slouch(person({ skirt: 0.5, belt: 0x4a3018, boot: 0x4a3524, cuff: 0x8e2b2b })),
  csRam: () => KIND.csGun().cyl('right', 0.06, 0.06, 7, 5, 0, 0.8, 0, 0x7a5a3a).cyl('right', 0.2, 0.2, 0.5, 7, 0, 4.4, 0, 0x3a2c22),
  csRider: () => KIND.csGun(),
});
KIND.team.beast = KIND.horse.beast = true;
function farHorse(harness) {
  const b = new Body();
  b.box('barrel', 1.35, 1.5, 4.1, 0, 3.55, 0, 'coat')
    .box('hneck', 0.6, 2.3, 1.2, 0, 0.95, -0.1, 'coat')
    .box('hhead', 0.55, 0.8, 1.9, 0, 0, 0.6, 'coat*.9');
  b.box('barrel', 1.42, 0.8, 1.6, 0, 4.0, 0.05, harness ? 0x2a1d14 : 'shield').box('tail', 0.34, 2.1, 0.32, 0, -0.95, 0, 'hat');
  for (const k of ['FL', 'FR', 'HL', 'HR']) b.box(k + 'u', 0.5, 1.5, 0.6, 0, -0.6, 0, 'coat').box(k + 'l', 0.36, 1.4, 0.4, 0, -0.7, 0, 'hat');
  return b;
}
