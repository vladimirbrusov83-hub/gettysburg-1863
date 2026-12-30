// Units under orders: one line of a table becomes men who march, charge, wheel, fire, fall back or lie down together.
'use strict';
const PACE = { m: 2.6, c: 4.3, b: 4.1 }; // metres a second: marching, charging, falling back
const DOING = { s: 'port', r: 'rest', k: 'portK', f: 'fire', l: 'prone', x: 'stab', m: 'march', c: 'charge', b: 'flee', u: 'rise' };
/* orders, separated by ';'
   s 4 stand ready · r 4 at rest · k 4 kneel · l 4 lie down · u get up · f 9 2 fire for 9 s, two may fall · x 4 1 hand to hand
   m x,z march · c x,z 2 charge, two may fall · b x,z fall back · wr 60 8 wheel right 60 degrees in 8 s · wl … left · a 250 face that way
   '*' as a time = to the end */
function crossings(ax, az, bx, bz) {
  // where the straight way from a to b meets the road fences, as metres from a
  const D = Math.hypot(bx - ax, bz - az),
    out = [];
  for (const side of [-1, 1]) {
    let was = fencePast(ax, az, side);
    for (let s = 0.25; s <= D; s += 0.25) {
      const x = lerp(ax, bx, s / D),
        z = lerp(az, bz, s / D),
        is = fencePast(x, z, side);
      if (is > 0 !== was > 0 && Math.abs(is - was) < 1.5 && z > HELD.z0 && z < HELD.z1) out.push(s - 0.25 * (is / (is - was)));
      was = is;
    }
  }
  return out.sort((a, b) => a - b);
}
const OVER = { reach: 0.72, v: 2 }; // half the width of a climb, and its speed
function goOver(m, a, x, z, t1) {
  // straight to a place, climbing the road fences on the way
  const ax = m.x,
    az = m.z,
    D = Math.hypot(x - ax, z - az),
    C = crossings(ax, az, x, z).filter(s => s > OVER.reach && s < D - OVER.reach);
  if (!C.length) return m.to(a, x, z, t1);
  const climb = (2 * OVER.reach) / Math.max(OVER.v, D / (t1 - m.t) - 0.8), // running men scramble over, so the man behind does not catch up
    v = (D - C.length * 2 * OVER.reach) / (t1 - m.t - C.length * climb),
    at = s => [lerp(ax, x, s / D), lerp(az, z, s / D)];
  let s0 = 0;
  for (const s of C) {
    m.to(a, ...at(s - OVER.reach), m.t + (s - OVER.reach - s0) / v);
    m.to('climb', ...at(s + OVER.reach), m.t + climb);
    s0 = s + OVER.reach;
  }
  return m.to(a, x, z, t1);
}
function underOrders(u, r) {
  const men = [],
    lots = [], // who may fall, and when
    mid = u.files >> 1,
    gap = u.gap || FILE,
    ranks = u.ranks || 2,
    depth = /(^|;)\s*l /.test(u.orders) ? 2.7 : RANK, // men who will lie down need more room
    add = (kind, ahead, right, lag) => {
      const m = new Man(kind, 0, 0, u.yaw, r());
      Object.assign(m, { ahead, right, core: true, lag, plain: !/Off|Flag|Nat|Reg|Irish|drummer/.test(kind) });
      men.push(m);
    };
  for (let i = 0; i < u.files; i++) {
    const lag = r.r(0, 0.14); // a file steps off together
    for (let q = 0; q < ranks; q++) {
      const flag = q && u.flag && i === mid,
        colour = q && u.colour && i === mid - 1;
      add(
        flag ? u.flag : colour ? u.colour : u.kinds[Math.floor(r() * u.kinds.length)],
        -q * depth - (ranks === 1 ? r.r(0, 1.2) : 0),
        (i - (u.files - 1) / 2) * gap + r.r(-0.05, 0.05),
        lag,
      );
    }
  }
  men.forEach((m, i) => (m.core = !m.plain || i % 5 !== 4)); // phones leave out every fifth man in the biggest scenes
  if (u.boss) add(u.boss, ranks === 1 ? -2.9 : -depth - (depth > 2 ? 2.4 : 1.9), gap * 0.5, 0.07);
  let C = { x: u.x, z: u.z, yaw: u.yaw },
    T = 0;
  const seat = m => spotIn(C, m.ahead, m.right),
    act = (m, a) => flagged(a, m.kind);
  men.forEach(m => {
    [m.x, m.z] = seat(m);
  });
  for (const step of u.orders.split(';').map(s => s.trim().split(/\s+/))) {
    const [o, a, b] = step,
      T0 = T;
    let lose = 0;
    if (o === 'a') {
      const y = heading(+a);
      C.yaw = y;
      men.forEach(m => {
        m.face(y);
        const f = Math.sin(y),
          g = Math.cos(y);
        m.ahead = (m.x - C.x) * f + (m.z - C.z) * g;
        m.right = -(m.x - C.x) * g + (m.z - C.z) * f;
      });
      continue;
    }
    if (o === 'wr' || o === 'wl') {
      const s = o === 'wr' ? 1 : -1,
        turn = (s * +a * PI) / 180,
        [px, pz] = spotIn(C, 0, (s * (u.files - 1) * gap) / 2),
        y1 = C.yaw - turn;
      T += +b;
      men.forEach(m => {
        const R = Math.hypot(m.x - px, m.z - pz),
          a0 = Math.atan2(m.z - pz, m.x - px),
          arc = [];
        for (let k = 0; k <= 16; k++) arc.push([px + R * Math.cos(a0 + (turn * k) / 16), pz + R * Math.sin(a0 + (turn * k) / 16)]);
        const fast = (R * Math.abs(turn)) / +b;
        if (R < 0.2) m.leg(act(m, 'port'), T + m.lag, { turn: [C.yaw, y1] });
        else {
          const p = new Path(arc, 0.01);
          m.leg(act(m, fast < 0.4 ? 'port' : fast < 3 ? 'march' : 'charge'), T + m.lag, { path: p, s0: 0, s1: p.L, side: 0, turn: [C.yaw, y1] });
        }
        m.yaw = y1;
      });
      const dx = C.x - px,
        dz = C.z - pz,
        c = Math.cos(turn),
        q = Math.sin(turn);
      C = { x: px + dx * c - dz * q, z: pz + dx * q + dz * c, yaw: y1 };
      continue;
    }
    const act0 = DOING[o];
    if (PACE[o]) {
      const [x, z] = a.split(',').map((v, i) => +v + (u.shift ? u.shift[i] : 0)),
        D = Math.hypot(x - C.x, z - C.z);
      T += D / (u.pace && o === 'm' ? u.pace : PACE[o]);
      if (u.climb) T += 0.5 * crossings(C.x, C.z, x, z).length;
      C = { x, z, yaw: C.yaw };
      men.forEach(m => {
        m.until(m.k.length ? m.k[m.k.length - 1].a : act(m, 'port'), T0 + m.lag);
        if (u.climb) goOver(m, act(m, act0), ...seat(m), T + m.lag);
        else m.to(act(m, act0), ...seat(m), T + m.lag);
        m.face(C.yaw);
      });
      lose = +b || 0;
    } else {
      const end = a === '*' ? FOREVER : T + (o === 'u' ? 1.3 : +a);
      T = end;
      men.forEach((m, i) => {
        if (o === 'l' && !m.plain) return m.until(act(m, 'port'), end + m.lag);
        const kneel = o === 'f' && m.ahead > -0.5 && ranks > 1 && u.low;
        m.until(o === 'f' && !m.plain ? act(m, 'port') : kneel ? 'fireK' : o === 'u' && !m.plain ? act(m, 'port') : act(m, act0), end + m.lag, r());
      });
      lose = +b || 0;
    }
    const able = men.filter(m => m.plain);
    for (let i = 0; i < lose * 2; i++)
      lots.push({ m: able[Math.floor(r() * able.length)], t: r.r(T0 + 0.5, Math.min(T, u.len || 60) - 0.6), quota: `${u.id}${T0}`, most: lose });
    const T1 = Math.min(T, u.len || 60),
      hot = u.toll && (o === 'f' || o === 'x' || lose),
      more = hot ? Math.max(Math.round(lose * u.toll.more), u.toll.every && men.length > 14 ? Math.floor((T1 - T0) / 9) : 0) : 0;
    if (more > lose) {
      // the scene's own toll, from separate dice, so nobody's place depends on it
      const q = rng(seedOf(u.id) + Math.round(T0 * 10));
      lots.forEach(l => l.quota === `${u.id}${T0}` && (l.most = more));
      for (let i = 0; i < more * 14; i++) lots.push({ m: able[Math.floor(q() * able.length)], t: q.r(T0 + 0.5, Math.max(T0 + 0.6, T1 - 0.6)), quota: `${u.id}${T0}`, most: more });
    }
  }
  if (u.shot) men.forEach(m => m.until('sword', u.shot).fall('sink'));
  else men.forEach(m => m.until(m.k[m.k.length - 1].a.replace(/^(march|charge|flee)$/, 'port'), FOREVER));
  return { id: u.id, name: u.name, about: u.about, side: u.side, men, lots, fights: /[fcx] /.test(u.orders) };
}
function columnOn(u, r) {
  // men on a road, four abreast: u.path, head at s0, pace, act; they stop at `stop` if they get there
  const men = [],
    v = u.pace || 2.6,
    a = u.act || 'march';
  for (let i = 0; i < u.rows; i++)
    for (let q = 0; q < 4; q++) {
      const side = (q - 1.5) * 1.02 + r.r(-0.07, 0.07),
        s = u.s0 - i * 1.45 - r.r(0, 0.25),
        flag = i === 1 && q === 1,
        kind = flag ? u.flag : u.kinds[Math.floor(r() * u.kinds.length)],
        p = u.path.at(s, side, {}),
        m = new Man(kind, p.x, p.z, p.yaw, r()),
        end = Math.min(s + v * u.len, (u.stop || u.path.L) - i * 1.45 - 0.2);
      m.core = true;
      m.plain = !flag;
      if (u.wait) m.until(flagged('port', kind), u.wait);
      m.along(flagged(a, kind), u.path, s, end, side, (u.wait || 0) + (end - s) / v).until(flagged('port', kind), FOREVER);
      men.push(m);
    }
  return { id: u.id, name: u.name, about: u.about, side: u.side, men };
}
function heldHorses(u, r) {
  // one man in four holds the horses of those fighting on foot. u: x, z, yaw, sets
  const men = [];
  for (let k = 0; k < u.sets; k++) {
    const w = (k - (u.sets - 1) / 2) * 8;
    men.push(new Man('onFoot', ...spotIn(u, 2.6, w), u.yaw + PI, r()).until('rest', FOREVER));
    for (let i = 0; i < 4; i++) men.push(new Man('horse', ...spotIn(u, 0, w + (i - 1.5) * 1.5), u.yaw, r()).until(i % 2 ? 'hstand' : 'hgraze', FOREVER));
  }
  men.forEach((m, i) => (m.core = i % 10 < 5));
  return { id: u.id, name: u.name, about: 'Horses of the men fighting on foot', side: u.side, men };
}
function ridersOn(u, r) {
  // mounted officers and escorts: u.kinds in single file on u.path from s0, legs [gait, metres, seconds]
  const men = [];
  u.kinds.forEach((k, i) => {
    let s = u.s0 - i * 3.4,
      t = 0;
    const p = u.path.at(s, 0, {}),
      h = new Man('horse', p.x, p.z, p.yaw, r()),
      m = mounted(h, k),
      L = u.legs.map(([g, d, T]) => {
        const l = d ? [g, u.path, s, s + d, 0, t + T] : [g, t + T];
        s += d;
        t += T;
        return l;
      });
    h.core = m.core = true;
    rideAlong(h, m, 'rein', L.concat([['stand', FOREVER]]));
    men.push(h, m);
  });
  return { id: u.id, name: u.name, about: u.about, side: u.side, men };
}
function cutDown(m, i, w, t, o) {
  // end a track in the middle of leg i, a share w along it, at the place o
  const k = m.k[i];
  m.k.length = i + 1;
  Object.assign(k, { t1: t, x1: o.x, z1: o.z, yaw: o.yaw, L: k.L * (k.t1 > 1e8 ? 1 : w) });
  if (k.path) k.s1 = lerp(k.s0, k.s1, w);
  Object.assign(m, { x: o.x, z: o.z, yaw: o.yaw, t, d: k.d + k.L });
}
function lateFalls(units, who, t0, t1, share) {
  // many tries for each man; applyFalls takes those where nobody has to pass him afterwards
  const r = rng(371);
  for (const u of units) {
    if (!who.test(u.id)) continue;
    const able = u.men.filter(m => m.dead === null && m.kind.length < 6),
      quota = u.id + 'late',
      most = Math.round(able.length * share);
    u.lots = u.lots || [];
    for (let i = 0; i < 12; i++) for (const m of able) u.lots.push({ m, t: r.r(t0, t1), quota, most });
  }
}
function applyFalls(units) {
  // a man falls only where nobody else will need the ground he lies on
  const n = {},
    o = {},
    r = rng(1863);
  for (const u of units) {
    let left = u.men.length * 0.6; // no unit is wiped out
    for (const l of u.lots || []) {
      const { m, t } = l;
      if (left < 1 || m.dead || (n[l.quota] || 0) >= l.most) continue;
      const i = m.k.findIndex(k => t < k.t1),
        k = m.k[i],
        w = (t - k.t) / (k.t1 - k.t);
      if (w < 0 || /prone|rise|climb/.test(k.a)) continue;
      legPos(k, k.t1 > 1e8 ? 0 : w, o);
      const f = Math.sin(o.yaw),
        g = Math.cos(o.yaw),
        pts = [-1.1, -0.55, 0, 0.55, 1.1].map(d => [o.x + f * d, o.z + g * d]);
      if (pts.some(p => nearStream(...p, 0.3) || nearHouse(...p, 0.4) || lineDist(...p, WALL.pts) < 0.9 || atFence(...p) || busy(p[0], p[1], 0.7, t - 0.3, FOREVER, m))) continue;
      cutDown(m, i, w, t, o);
      m.fall(r.pick(['dieB', 'dieF', 'sink']));
      pts.forEach(p => mark(p[0], p[1], u.id, t, FOREVER, m));
      n[l.quota] = (n[l.quota] || 0) + 1;
      left--;
    }
  }
}
