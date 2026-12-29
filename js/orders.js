// Actions, and the scene at the Angle: turns its unit tables into one track per man (tracks.js).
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
  prone: { clip: 'prone', T: 5, snap: false },
  rise: { clip: 'rise', dur: 1.3, free: true },
  fallen: { clip: 'unhorsed', dur: 0.01, snap: false },
  unhorsed: { clip: 'unhorsed', dur: 1.5, snap: false, free: true },
  // horses, and the people on them: level with the slope, whatever their gait
  hstand: { clip: 'h_stand', T: 5, tilt: true },
  hgraze: { clip: 'h_graze', T: 6, tilt: true },
  hwalk: { clip: 'h_walk', len: HWALK_LEN, tilt: true },
  htrot: { clip: 'h_trot', len: HTROT_LEN, tilt: true },
  hcanter: { clip: 'h_canter', len: HCANTER_LEN, tilt: true },
};
for (const g of ['stand', 'walk', 'trot', 'canter'])
  for (const a in RIDER_ARMS) ACT[`r${g}_${a}`] = Object.assign({}, ACT['h' + g], { clip: `r_${g}_${a}` });
const flagged = (a, kind) =>
  /Flag|Nat|Reg|Irish/.test(kind)
    ? { march: 'colorwalk', charge: 'colorrun', flee: 'colorrun' }[a] || 'color'
    : /Off$/.test(kind)
      ? { march: 'swordwalk', charge: 'swordup', flee: 'swordup' }[a] || 'sword'
      : a;

function attacker(kind, z, rank, o, r) {
  // one man of Garnett's brigade
  const A = ATTACK,
    at = A.at,
    m = new Man(kind, A.start - 2.8 * at - (o.behind || 0) - rank * RANK, z, EAST, r()),
    f = a => flagged(a, kind),
    back = rank * RANK,
    plain = kind.startsWith('csH') || kind.startsWith('csC');
  const w = fenceX(z, -1),
    e = fenceX(z, 1),
    C = 0.62,
    north = z < 0,
    stop = (north ? A.wallNorth : A.wall) - back,
    line = (o.line || A.line) - back,
    hold = o.stop === undefined ? stop : o.stop - back;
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
  if (plain && !o.behind && m.t < A.charge + at - 1) m.until('fire', A.charge + at + o.lag, 0.93 - r() * 0.25);
  else m.until(f('port'), A.charge + at + o.lag + (o.behind ? 0.8 : 0));
  if (o.fallX !== undefined) {
    m.go(f('charge'), Math.min(o.fallX, stop), A.run);
    return m.fall(o.how);
  }
  if (o.turn !== undefined) {
    // over the wall in file, one after another; whoever went in last comes out first
    const k = o.turn,
      back2 = A.back + at + 1 + (3 - k) * 1.6;
    m.go(f('charge'), A.wall - k * RANK, A.run);
    m.until(f('port'), 31.2 + at + k * 1.5);
    m.go(f('charge'), -1, A.run);
    m.go('climb', 1, 1.5);
    m.go(f('charge'), A.over[k], A.run);
    if (o.fallT) {
      m.until(plain && !k ? 'stab' : f('port'), o.fallT + at);
      return m.fall(o.how);
    }
    m.until(plain && k < 2 ? (k ? 'fire' : 'stab') : f('port'), back2, r());
    m.go(f('flee'), 1, A.run);
    m.go('climb', -1, 1.5);
  } else m.go(f('charge'), hold, A.run);
  if (o.fallT && o.turn === undefined) {
    m.until(plain ? 'stab' : f('port'), o.fallT + at);
    return m.fall(o.how);
  }
  const leave = A.back + at - (o.behind ? 3 : 0) + o.lag + (rank ? 0 : 0.75);
  if (o.turn === undefined) m.until(plain ? (o.behind ? 'port' : rank || north ? 'fire' : 'stab') : f('port'), leave, r());
  if (o.fallBack !== undefined) {
    m.go(f('flee'), o.fallBack, A.run);
    return m.fall('dieF');
  }
  m.go(f('flee'), e + C, A.run);
  cross(e, -1);
  m.go(f('flee'), w + C, A.run * 0.8);
  cross(w, -1);
  m.go(f('march'), A.start - (o.behind || 0) - back, A.walk);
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
  const lane = FOLLOWERS.find(q => q.of === u.id);
  // the files that fall on the way up leave the other lanes free for the brigade behind
  const free = lane ? ids.filter(i => !lane.lanes.includes(i) && i !== mid) : pool.slice();
  for (let i = 0; i < Math.min(A.whole, free.length); i++) {
    const f = free.splice(Math.floor(r() * free.length), 1)[0];
    whole.add(f);
    pool.splice(pool.indexOf(f), 1);
  }
  for (let i = 0; i < A.atWall; i++) wall.add(take());
  if (!u.over) for (let i = 0; i < A.inRetreat; i++) home.add(take());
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
    if (u.over && !whole.has(i)) {
      front.turn = 0;
      rear.turn = 1;
      if (front.fallT) front.fallT = r.r(36.5, 39);
    }
    units.men.push(attacker(i === mid ? 'csFlag' : hat(), z, 0, front, r), attacker(hat(), z, 1, rear, r));
  });
  if (!u.over) units.men.push(attacker('csOff', u.z0 + (u.files - 0.1) * FILE, 0.4, { lag: 0, climb: 1.6 }, r));
  return units;
}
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
function northern(u, r) {
  const men = [],
    n = u.files,
    at = ATTACK.at,
    mid = n >> 1,
    quit = (m, a, how, d) => {
      // the left wing of the 71st gives up the wall and re-forms further back
      if (!u.leaves) return false;
      m.until(a, u.leaves + at + d, r.r(0.8, 1));
      m.go(how, m.x + u.by, 4.2).face(WEST);
      m.until(a === 'fireK' ? 'fire' : a, 1e9, r());
      return true;
    },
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
        m.until('port', u.moves + at + r.r(0, 0.3));
        m.x0 = m.x;
        m.go('march', u.to + rank * RANK, 2.2);
        m.until('port', 1e9);
      } else if (rank === 0) {
        m.until('portK', u.open + at + r.r(0, 1));
        if (quit(m, 'fireK', 'flee', 0.7 + r.r(0, 0.1))) {
          men.push(m);
          continue;
        }
        const near = u.x < 5;
        m.until('fireK', near ? 31 + at + r.r(0, 0.8) : 1e9, r.r(0.8, 1));
        if (near) {
          m.until('stab', 36 + at + r.r(0, 0.8), r());
          m.until('fire', 1e9, r.r(0.6, 1));
        }
      } else {
        m.until('port', u.open + at + r.r(0.4, 1.6));
        if (quit(m, 'fire', 'flee', 0.35 + r.r(0, 0.1))) {
          men.push(m);
          continue;
        }
        if (lost.has(i)) {
          m.until('fire', r.r(23, 35) + at, r.r(0.75, 1));
          m.fall('dieB');
        } else m.until('fire', 1e9, r.r(0.75, 1));
      }
      men.push(m);
    }
  const back = u.x + 2 * RANK + 0.7;
  if (u.flag) {
    const m = new Man(u.flag, back, u.z0 + mid * FILE, WEST, r());
    if (u.reserve) {
      m.until('color', u.moves + at + 0.3);
      m.go('colorwalk', u.to + 2 * RANK + 0.7, 2.2);
    }
    if (!quit(m, 'color', 'colorrun', 0)) m.until('color', 1e9);
    men.push(m);
  }
  const off = new Man('usOff', back, u.z0 + (mid + 3) * FILE, WEST, r());
  if (u.reserve) {
    off.until('sword', u.moves + at + 0.3);
    off.go('swordwalk', u.to + 2 * RANK + 0.7, 2.2);
  }
  if (!quit(off, 'sword', 'swordup', 0)) off.until('sword', 1e9);
  men.push(off);
  if (u.reserve) {
    const d = new Man('drummer', back, u.z0 + (mid - 3) * FILE, WEST, 0);
    d.until('drum', u.moves + at + 0.3);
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
    name: g.name || "Cushing's battery, 4th U.S. Artillery",
    side: 'U',
    men: S.map(([k, x, z, a, yaw]) => {
      const m = new Man(k, g.x + x, g.z + z, yaw, p),
        end = g.last + ATTACK.at;
      m.until(a, (i ? end : Math.min(end, r.r(25, 28) + ATTACK.at)) + 0.6, p);
      // the northern gun loses its whole crew; the men of the other get away
      if (!i || x < 0) return m.fall(r.pick(['dieB', 'sink']));
      m.go(a === 'sword' ? 'swordup' : 'flee', m.x + 15, 4.2 + x * 0.04).face(WEST);
      return m.until(a === 'sword' ? a : 'rest', 1e9);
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
    FOLLOWERS.map(u => follower(u, r)),
    [armistead(r)],
    GUNS.map((g, i) => crew(g, i, r)),
  );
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
function shotsOf(units, len = END) {
  // every musket shot, found from the firing drill: [t, x, z, direction, kneeling]
  const S = [];
  for (const u of units)
    for (const m of u.men)
      for (const k of m.k) {
        if (k.a !== 'fire' && k.a !== 'fireK') continue;
        const T = ACT[k.a].T,
          end = Math.min(k.t1, len + 6);
        for (let n = Math.ceil(k.p - SHOT_AT); ; n++) {
          const t = k.t + (n + SHOT_AT - k.p) * T;
          if (t > end) break;
          if (t > k.t + 0.3) S.push([t, k.x1, k.z1, Math.sin(k.yaw), Math.cos(k.yaw), k.a === 'fireK']);
        }
      }
  return S.sort((a, b) => a[0] - b[0]);
}
