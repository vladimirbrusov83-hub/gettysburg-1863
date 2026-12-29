// Turns the unit tables into one short track per man: a list of legs, each with a place, a time and an action.
// Every man keeps to his own lane, so nobody can walk through anybody; the clock alone decides where he is.
'use strict';
const ACT = {
  // clip; len = metres per step cycle; T = seconds per repeat; dur = seconds for a one-off; snap:false = lying or sitting
  rest: { clip: 'rest', T: 4.5 },
  port: { clip: 'port', T: 4 },
  portK: { clip: 'portK', T: 4 },
  march: { clip: 'march', len: WALK_LEN },
  charge: { clip: 'charge', len: RUN_LEN },
  flee: { clip: 'flee', len: RUN_LEN },
  fire: { clip: 'fire', T: 6 },
  fireK: { clip: 'fireK', T: 6 },
  climb: { clip: 'climb', dur: 1, leg: true },
  stab: { clip: 'stab', T: 1.7 },
  dieB: { clip: 'dieB', dur: 1.1, snap: false },
  dieF: { clip: 'dieF', dur: 1.2, snap: false },
  sink: { clip: 'sink', dur: 1.5, snap: false },
  sword: { clip: 'sword', T: 4 },
  swordwalk: { clip: 'swordwalk', len: WALK_LEN },
  swordup: { clip: 'swordup', len: RUN_LEN },
  color: { clip: 'color', T: 4 },
  colorwalk: { clip: 'colorwalk', len: WALK_LEN },
  colorrun: { clip: 'colorrun', len: RUN_LEN },
  ram: { clip: 'ram', T: 7 },
  lanyard: { clip: 'lanyard', T: 7 },
  serve: { clip: 'serve', T: 7 },
  drum: { clip: 'drum', T: 2 },
};
const EAST = PI / 2,
  WEST = -PI / 2; // yaw 0 looks south
class Man {
  constructor(kind, x, z, yaw, off) {
    this.kind = kind;
    this.off = off || 0;
    this.k = [{ t: 0, x, z, yaw, a: 'rest', d: 0, p: this.off }];
    this.k.length = 0;
    this.x = x;
    this.z = z;
    this.yaw = yaw;
    this.t = 0;
    this.d = 0;
    this.dead = null;
  }
  add(a, t1, x, yaw, p) {
    if (this.dead) return this;
    const k = {
      a,
      t: this.t,
      t1,
      x0: this.x,
      x1: x === undefined ? this.x : x,
      z: this.z,
      yaw: yaw === undefined ? this.yaw : yaw,
      y0: this.yaw,
      d: this.d,
      p: p === undefined ? this.off : p,
    };
    this.k.push(k);
    this.d += Math.abs(k.x1 - k.x0);
    this.x = k.x1;
    this.yaw = k.yaw;
    this.t = t1;
    return this;
  }
  until(a, t1, p) {
    return t1 > this.t ? this.add(a, t1, undefined, undefined, p) : this;
  }
  go(a, x, v) {
    return this.add(a, this.t + Math.abs(x - this.x) / v, x, x > this.x ? EAST : WEST);
  }
  fence(x, v) {
    return this.add('climb', this.t + Math.abs(x - this.x) / v, x, x > this.x ? EAST : WEST);
  }
  fall(a) {
    this.add(a, 1e9);
    this.dead = this.k[this.k.length - 1].t;
    return this;
  }
}
const flagged = (a, kind) =>
  kind === 'csFlag'
    ? { march: 'colorwalk', charge: 'colorrun', flee: 'colorrun' }[a] || 'color'
    : kind === 'csOff'
      ? { march: 'swordwalk', charge: 'swordup', flee: 'swordup' }[a] || 'sword'
      : a;

function attacker(kind, z, rank, o, r) {
  // one man of Garnett's brigade
  const A = ATTACK,
    m = new Man(kind, A.start - rank * RANK, z, EAST, r()),
    f = a => flagged(a, kind),
    back = rank * RANK,
    plain = kind.startsWith('csH') || kind.startsWith('csC');
  const w = fenceX(z, -1),
    e = fenceX(z, 1),
    C = 0.62,
    north = z < 0,
    stop = (north ? A.wallNorth : A.wall) - back,
    line = A.line - back;
  const cross = (x, dir) => m.fence(x + dir * C, o.climb);
  m.until(f('rest'), 0.3 + o.lag);
  m.go(f('march'), w - C, A.walk);
  cross(w, 1);
  m.go(f('march'), e - C, A.walk);
  cross(e, 1);
  if (o.fallX !== undefined && o.fallX < line) {
    m.go(f('march'), o.fallX, A.walk);
    return m.fall(o.how);
  }
  m.go(f('march'), Math.max(line, m.x + 0.1), A.walk);
  if (plain && m.t < A.charge - 1) m.until('fire', A.charge + o.lag, 0.93 - r() * 0.25);
  else m.until(f('port'), A.charge + o.lag);
  if (o.fallX !== undefined) {
    m.go(f('charge'), Math.min(o.fallX, stop), A.run);
    return m.fall(o.how);
  }
  m.go(f('charge'), stop, A.run);
  if (o.fallT) {
    m.until(plain ? 'stab' : f('port'), o.fallT);
    return m.fall(o.how);
  }
  const leave = A.back + o.lag + (rank ? 0 : 0.75);
  m.until(plain ? (rank || north ? 'fire' : 'stab') : f('port'), leave, r());
  if (o.fallBack !== undefined) {
    m.go(f('flee'), o.fallBack, A.run);
    return m.fall('dieF');
  }
  m.go(f('flee'), e + C, A.run);
  cross(e, -1);
  m.go(f('flee'), w + C, A.run * 0.8);
  cross(w, -1);
  m.go(f('march'), A.start - back, A.walk);
  return m.until(f('rest'), 1e9);
}
function southern(u, r) {
  const A = ATTACK,
    units = { id: u.id, name: u.name, side: 'C', men: [] },
    ids = [...Array(u.files).keys()],
    mid = u.files >> 1,
    pool = ids.filter(i => i !== mid);
  const take = () => pool.splice(Math.floor(r() * pool.length), 1)[0],
    whole = new Set(),
    wall = new Set(),
    home = new Set();
  for (let i = 0; i < A.whole; i++) whole.add(take());
  for (let i = 0; i < A.atWall; i++) wall.add(take());
  for (let i = 0; i < A.inRetreat; i++) home.add(take());
  ids.forEach(i => {
    const z = u.z0 + i * FILE + r.r(-0.05, 0.05),
      o = { lag: r.r(0, 0.35), climb: r.r(1.35, 1.7) },
      e = fenceX(z, 1),
      hat = () => (r() < 0.6 ? 'csHat' : 'csCap');
    const how = () => {
        const q = r();
        return q < 0.5 ? 'dieB' : q < 0.75 ? 'dieF' : 'sink';
      },
      front = Object.assign({}, o),
      rear = Object.assign({}, o);
    if (whole.has(i)) {
      rear.fallX = r.r(e + 3, -9);
      rear.how = how();
      front.fallX = Math.min(rear.fallX + r.r(3.2, 9), z < 0 ? 8 : -4.5);
      front.how = how();
    } // the rear man falls first, so nobody has to pass a body
    else if (wall.has(i)) {
      front.fallT = r.r(32.6, 35.2);
      front.how = 'dieB';
    } else if (home.has(i)) front.fallBack = r.r(e + 8, -6);
    units.men.push(attacker(i === mid ? 'csFlag' : hat(), z, 0, front, r), attacker(hat(), z, 1, rear, r));
  });
  units.men.push(attacker('csOff', u.z0 + (u.files - 0.1) * FILE, 0.4, { lag: 0, climb: 1.6 }, r));
  return units;
}
function northern(u, r) {
  const men = [],
    n = u.files,
    mid = n >> 1,
    lost = new Set();
  while (lost.size < u.lose) {
    const i = Math.floor(r() * n);
    if (i !== mid) lost.add(i);
  }
  for (let i = 0; i < n; i++)
    for (const rank of [0, 1]) {
      const z = u.z0 + i * FILE + r.r(-0.05, 0.05),
        m = new Man('us', u.x + rank * RANK, z, WEST, r());
      if (u.reserve) {
        m.until('port', u.moves + r.r(0, 0.3));
        m.x0 = m.x;
        m.go('march', u.to + rank * RANK, 2.2);
        m.until('port', 1e9);
      } else if (rank === 0) {
        m.until('portK', u.open + r.r(0, 1));
        const near = u.x < 5;
        m.until('fireK', near ? 31 + r.r(0, 0.8) : 1e9, r.r(0.8, 1));
        if (near) {
          m.until('stab', 36 + r.r(0, 0.8), r());
          m.until('fire', 1e9, r.r(0.6, 1));
        }
      } else {
        m.until('port', u.open + r.r(0.4, 1.6));
        if (lost.has(i)) {
          m.until('fire', r.r(23, 35), r.r(0.75, 1));
          m.fall('dieB');
        } else m.until('fire', 1e9, r.r(0.75, 1));
      }
      men.push(m);
    }
  const back = u.x + 2 * RANK + 0.7;
  if (u.flag) {
    const m = new Man(u.flag, back, u.z0 + mid * FILE, WEST, r());
    if (u.reserve) {
      m.until('color', u.moves + 0.3);
      m.go('colorwalk', u.to + 2 * RANK + 0.7, 2.2);
    }
    m.until('color', 1e9);
    men.push(m);
  }
  const off = new Man('usOff', back, u.z0 + (mid + 3) * FILE, WEST, r());
  if (u.reserve) {
    off.until('sword', u.moves + 0.3);
    off.go('swordwalk', u.to + 2 * RANK + 0.7, 2.2);
  }
  off.until('sword', 1e9);
  men.push(off);
  if (u.reserve) {
    const d = new Man('drummer', back, u.z0 + (mid - 3) * FILE, WEST, 0);
    d.until('drum', u.moves + 0.3);
    d.go('march', u.to + 2 * RANK + 0.7, 2.2);
    d.until('drum', 1e9);
    men.push(d);
  }
  return { id: u.id, name: u.name, side: 'U', men };
}
function crew(g, i, r) {
  // the men round one gun; the drill follows the gun's own clock
  const p = 1 - ((g.first / g.every) % 1),
    S = [
      ['rammer', -2.15, -0.95, 'ram', EAST],
      ['gunner', -2.05, 1.05, 'serve', EAST],
      ['gunner', 2.5, -1.35, 'lanyard', WEST],
      ['gunner', 3.0, 1.4, 'serve', WEST],
      ['usOff', 5.2, 0, 'sword', WEST],
    ];
  return {
    id: 'gun' + i,
    name: "Cushing's battery, 4th U.S. Artillery",
    side: 'U',
    men: S.map(([k, x, z, a, yaw]) => {
      const m = new Man(k, g.x + x, g.z + z, yaw, p);
      return m.until(a, g.last + 0.6, p).until(a === 'sword' ? a : 'rest', 1e9);
    }),
  };
}
function stressUnits(n) {
  // ?stress=1: a wall-to-wall crowd, everyone marching or running to and fro all the time
  const r = rng(5),
    out = [];
  for (let u = 0; u * 30 < n; u++) {
    const men = [],
      z0 = -58 + (u % 9) * 16.6,
      x0 = -94 + Math.floor(u / 9) * 12.3,
      cs = u % 2;
    for (let i = 0; i < Math.min(30, n - u * 30); i++) {
      const m = new Man(cs ? (i % 3 ? 'csHat' : 'csCap') : 'us', x0 - (i % 2) * 1.8, z0 + (i >> 1), EAST, r());
      for (let j = 0; j < 22; j++) m.go(j % 2 ? 'charge' : 'march', x0 - (i % 2) * 1.8 + (j % 2 ? 0 : 6), j % 2 ? 4 : 2.2);
      men.push(m);
    }
    out.push({ id: 's' + u, name: 'test', side: cs ? 'C' : 'U', men });
  }
  return out;
}
function allUnits() {
  const r = rng(1863);
  return UNION.map(u => northern(u, r)).concat(
    SOUTHERN.map(u => southern(u, r)),
    GUNS.map((g, i) => crew(g, i, r)),
  );
}
function shotsOf(units) {
  // every musket shot, found from the firing drill: [t, x, z, direction, kneeling]
  const S = [];
  for (const u of units)
    for (const m of u.men)
      for (const k of m.k) {
        if (k.a !== 'fire' && k.a !== 'fireK') continue;
        const T = ACT[k.a].T,
          end = Math.min(k.t1, END + 6);
        for (let n = Math.ceil(k.p - SHOT_AT); ; n++) {
          const t = k.t + (n + SHOT_AT - k.p) * T;
          if (t > end) break;
          if (t > k.t + 0.3) S.push([t, k.x1, k.z, k.yaw === EAST ? 1 : -1, k.a === 'fireK']);
        }
      }
  return S.sort((a, b) => a[0] - b[0]);
}
