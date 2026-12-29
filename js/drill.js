// ?drill=1: every movement the scenes will need, shown on an open field: column, line, wheel, skirmishers, volley, battery, cavalry.
'use strict';
const GROUND = { x: 0, z: 0 }; // found below: the most level open field
function findGround() {
  const box = [];
  for (let u = -66; u <= 46; u += 4) for (let v = -26; v <= 62; v += 4) box.push([u, v]);
  let best = 1e9;
  for (let x = -420; x < 380; x += 20)
    for (let z = -760; z < 590; z += 20) {
      if (inTown(x, z) || blocked(x, z) || lineDist(x, z, RAILBED.pts) < 90 || Math.hypot(x, z) < 120) continue;
      let lo = 1e9,
        hi = -1e9;
      const free = box.every(([u, v]) => {
        const g = groundY(x + u, z + v);
        lo = Math.min(lo, g);
        hi = Math.max(hi, g);
        return hi - lo < best && !blocked(x + u, z + v) && !inWood(x + u, z + v, 3) && !inProof(x + u, z + v);
      });
      if (free && hi - lo < best) {
        best = hi - lo;
        GROUND.x = x;
        GROUND.z = z;
      }
    }
  return best;
}
const onGround = P => P.map(([u, v]) => [GROUND.x + u, GROUND.z + v]);
function drillRegiment(r) {
  const n = 16,
    N = heading(0),
    path = new Path(
      onGround([
        [-64, -20],
        [-30, 0],
        [60, 0],
      ]),
      14,
    ),
    head = path.L - 60 + 20, // the head of the column halts here
    men = [],
    px = GROUND.x + 20,
    pz = GROUND.z;
  for (let i = 0; i < n; i++)
    for (const q of [0, 1]) {
      const odd = i % 2,
        side = (odd ? 2 : 0) + q,
        s = head - i,
        kind = i === n / 2 && q ? 'usNat' : 'us',
        go = kind === 'us' ? 'march' : 'colorwalk',
        still = kind === 'us' ? 'port' : 'color',
        p = path.at(s - 39, side, {}),
        m = new Man(kind, p.x, p.z, p.yaw, 0.02 * i),
        X = px - i,
        Z = pz + q * RANK;
      m.core = i % 2 === 0;
      m.along(go, path, s - 39, s, side, 15).until(still, 15.6);
      m.to(odd || q ? go : still, X, Z, 17.2, N).until(still, 18.5);
      const arc = [],
        R = Math.hypot(i, q * RANK),
        a0 = Math.atan2(q * RANK, -i);
      for (let k = 0; k <= 24; k++) arc.push([px + R * Math.cos(a0 + (k / 24) * (PI / 2)), pz + R * Math.sin(a0 + (k / 24) * (PI / 2))]);
      if (R > 0.1) m.leg(i > 1 ? go : still, 29.5, { path: new Path(arc, 0.1), s0: 0, s1: new Path(arc, 0.1).L, side: 0, turn: [N, EAST] });
      else m.leg(still, 29.5, { turn: [N, EAST] });
      m.yaw = EAST;
      m.until(still, 30.5);
      if (!q && i % 2 === 0) {
        // skirmishers: out at a run, spread wide, a shot each, and back
        const hx = m.x,
          hz = m.z;
        m.to('charge', hx + 15, pz - 7.5 + (hz - pz + 7.5) * 2.2, 35.4 + 0.1 * i, undefined).until('fire', 38.6, 0.9);
        m.to('flee', hx, hz, 43.6 + 0.03 * i, undefined);
      }
      m.face(EAST);
      if (kind === 'us') m.until(q ? 'port' : 'portK', 46).until(q ? 'fire' : 'fireK', FOREVER, 0.98);
      else m.until(still, FOREVER);
      men.push(m);
    }
  return { id: 'reg', name: 'A Union regiment at drill', side: 'U', men };
}
function drillHorse(r) {
  const out = [],
    men = [],
    path = new Path(
      onGround([
        [-64, 46],
        [70, 46],
      ]),
      4,
    );
  for (let i = 0; i < 12; i++) {
    const s = 34 - (i >> 1) * 3.2,
      side = i % 2 ? 0.85 : -0.85,
      p = path.at(s, side, {}),
      h = new Man('horse', p.x, p.z, p.yaw, r()),
      m = mounted(h, 'trooper'),
      t = 40 + (i >> 1) * 0.15;
    h.core = m.core = i < 8;
    rideAlong(h, m, 'sabre', [
      ['stand', t],
      ['walk', path, s, s + 4, side, t + 2],
      ['trot', path, s + 4, s + 74, side, t + 18.5],
      ['stand', FOREVER],
    ]);
    men.push(h, m);
  }
  out.push({ id: 'troop', name: 'Union cavalry', side: 'U', men });
  // dismounted: three men in four fight on foot, the fourth holds the horses
  const foot = [],
    at = (u, v) => [GROUND.x + u, GROUND.z + v];
  for (let i = 0; i < 6; i++) foot.push(new Man('onFoot', ...at(20, 52 + i * 2.4), EAST, r()).until('fire', FOREVER, r()));
  for (const k of [0, 1]) {
    foot.push(new Man('onFoot', ...at(3.4, 56 + k * 7 - 1.7), WEST, r()).until('rest', FOREVER));
    for (let i = 0; i < 4; i++) foot.push(new Man('horse', ...at(0.6, 53 + k * 7 + i * 1.5), EAST, r()).until(i % 2 ? 'hstand' : 'hgraze', FOREVER));
  }
  foot.forEach(m => (m.core = true));
  out.push({ id: 'foot', name: 'Cavalry fighting on foot', about: 'One man in four holds the horses', side: 'U', men: foot });
  return out;
}
function drillUnits() {
  const r = rng(77);
  findGround();
  const path = new Path(
      onGround([
        [-64, 36],
        [10, 36],
        [10, 25],
        [-80, 25],
      ]),
      5.2,
    ),
    gun = comeUp(r, {
      path,
      stop: path.L - 84,
      run: 58,
      wait: 25,
      T: 19.5,
      first: 53,
      every: 7,
      last: 59,
      id: 'gun',
      name: 'A battery comes into action',
    }),
    out = [drillRegiment(r), gun, ...drillHorse(r)];
  out.forEach(u => u.men.concat(u.wheels || []).forEach(m => trail(m).forEach(p => mark(p[0], p[1], u.id))));
  VIEWS.drill = {
    name: 'The drill ground',
    wide: { pos: [GROUND.x + 58, groundY(GROUND.x, GROUND.z) + 40, GROUND.z + 88], tgt: [GROUND.x - 6, groundY(GROUND.x, GROUND.z), GROUND.z + 16] },
    tall: { pos: [GROUND.x + 74, groundY(GROUND.x, GROUND.z) + 70, GROUND.z + 118], tgt: [GROUND.x - 4, groundY(GROUND.x, GROUND.z), GROUND.z + 16] },
  };
  return out;
}
