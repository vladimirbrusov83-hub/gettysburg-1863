// Turns the tables of day1.js and day2.js into men: each scene has its own cast, laid out against itself alone.
'use strict';
/* a unit:   id | name | about | side | x,z | compass heading | files | options | orders (see march.js)
   options:  iron, foot (cavalry on foot), one (single rank), g2.8 (space between men, for woods), nat/irish (another flag), bare (no flag),
             officer (one mounted-rank officer on foot), low (front rank kneels to fire), road (may stand on a road), p3.2 (marching pace)
   a battery: id | name | side | x,z | heading | first shot | seconds between | last shot | options: nap, team */
function castUnit(line, len) {
  const [id, name, about, side, at, h, files, opts, orders] = line.split('|').map(s => s.trim()),
    [x, z] = at.split(',').map(Number),
    o = opts.split(/\s+/),
    has = k => o.includes(k),
    num = k => +((o.find(q => new RegExp(`^${k}[\\d.]+$`).test(q)) || '').slice(1) || 0),
    U = side === 'U',
    u = { id, name, about, side, x, z, yaw: heading(+h), files: +files, orders, len, gap: num('g'), pace: num('p'), shot: num('h'), low: has('low'), road: has('road'), climb: has('climb') };
  if (has('officer')) return Object.assign(u, { files: 1, ranks: 1, kinds: [U ? 'usOff' : 'csOff'] });
  u.kinds = has('iron') ? ['usIron'] : has('foot') ? ['onFoot'] : U ? ['us'] : ['csHat', 'csHat', 'csCap'];
  if (has('one')) u.ranks = 1;
  else if (!has('bare')) {
    u.flag = U ? (has('irish') ? 'usIrish' : 'usNat') : 'csFlag';
    if (U && u.files > 7) u.colour = 'usReg';
  }
  if (u.files > 4) u.boss = U ? 'usOff' : 'csOff';
  return u;
}
function castGun(line, core) {
  const [id, name, side, at, h, first, every, last, opts = ''] = line.split('|').map(s => s.trim()),
    [x, z] = at.split(',').map(Number);
  return { id, name, side, x, z, yaw: heading(+h), first: +first, every: +every, last: +last, napoleon: /nap/.test(opts), team: /team/.test(opts), core };
}
function* layOut(s, seed, field) {
  const C = CASTS[s.id],
    r = rng(1863 + seed * 17),
    out = [],
    rows = new Map(),
    put = (row, make, far) => {
      const was = [row.x, row.z],
        u = settle(row, make, far);
      if (u) out.push(u);
      if (u) rows.set(row.id, [row, was]);
    };
  USED.clear();
  const lost = NOROOM.length;
  WORKS.on = !!s.works;
  // whoever has a road or a path to keep to goes first; then the guns; then the infantry finds room beside them
  if (C.first) C.first(r, s.len).forEach(u => out.push(reserve(u)));
  yield;
  if (C.guns) C.guns.trim().split('\n').forEach((l, i) => put(castGun(l, i % 2 === 0), q => batteryOf(q, r), 30)); // prettier-ignore
  const lines = (C.units + (C.back || '')).trim().split('\n');
  yield;
  for (const l of lines) {
    put(castUnit(l, s.len), q => underOrders(Object.assign(q, { toll: TOLL[s.id] }), r), 42);
    yield;
  }
  const more = (C.more || linesFor(s.id, C.units + (C.back || '')).join('\n')).trim();
  if (more) out.push(...(yield* furtherLines(more, rows, s.len, TOLL[s.id], out, !!C.more)));
  yield;
  if (C.waiting && field) out.push(...waiting(field, out, C.waiting));
  yield;
  if (C.fire) underFire(out, C.fire);
  if (C.late) lateFalls(out, ...C.late);
  applyFalls(out);
  out.push(...fallenOf(s, out));
  castPeople(s, out);
  WORKS.on = false;
  for (let i = lost; i < NOROOM.length; i++) NOROOM[i] = s.id + ' ' + NOROOM[i];
  return out;
}
function* standReady(s, field) {
  // the bombardment: the armies of field3.js, a second line behind each brigade
  WORKS.on = !!s.works;
  field.forEach(reserve);
  yield;
  const all = field.concat(moreLines(field, 1));
  all.push(...fallenOf(s, all));
  castPeople(s, all);
  WORKS.on = false;
  return all;
}
function castOf(s, i, field) {
  const g = layOut(s, i, field);
  for (;;) {
    const q = g.next();
    if (q.done) return q.value;
  }
}
const STAGE = {
  // the people of the story, scene by scene: each is laid out by itself, in small steps while the story plays, or at once when it is needed
  done: [],
  field: null,
  now: null, // [scene, its steps]
  army() {
    if (!STAGE.field) {
      USED.clear();
      STEPS.n = 99;
      STAGE.field = fieldUnits();
    }
    return STAGE.field;
  },
  begin(i) {
    const s = SCENES[i],
      field = CASTS[s.id].ready || CASTS[s.id].waiting ? STAGE.army() : null;
    USED.clear();
    STEPS.n = i + 1;
    STAGE.now = [i, CASTS[s.id].ready ? standReady(s, field) : layOut(s, i, field)];
  },
  step() {
    const [i, g] = STAGE.now,
      s = SCENES[i];
    WORKS.on = !!s.works;
    const q = g.next();
    WORKS.on = false;
    if (q.done) {
      STAGE.done[i] = q.value;
      STAGE.now = null;
    }
  },
  get(i) {
    if (STAGE.done[i]) return STAGE.done[i];
    if (!STAGE.now || STAGE.now[0] !== i) STAGE.begin(i);
    while (!STAGE.done[i]) STAGE.step();
    return STAGE.done[i];
  },
  work(from, ms) {
    // a few milliseconds for the scenes to come, the next one first
    const end = performance.now() + ms;
    while (performance.now() < end) {
      if (!STAGE.now) {
        const i = SCENES.map((_, k) => (from + k) % SCENES.length).find(k => !STAGE.done[k]);
        if (i === undefined) return;
        if (!STAGE.field && (CASTS[SCENES[i].id].ready || CASTS[SCENES[i].id].waiting)) return void STAGE.army();
        STAGE.begin(i);
      }
      STAGE.step();
    }
  },
  all() {
    // every scene, for the checks and for `bake`
    STAGE.army();
    for (const p of WORKS.pts) tread(p[0], p[1]);
    for (let i = 0; i < WORKS.pts.length - 1; i++)
      for (let k = 0; k <= 16; k++) tread(lerp(WORKS.pts[i][0], WORKS.pts[i + 1][0], k / 16), lerp(WORKS.pts[i][1], WORKS.pts[i + 1][1], k / 16));
    SCENES.forEach((_, i) => STAGE.get(i));
  },
};
function whyMoved(id, ids) {
  // for the check script: what blocks these units where the table puts them
  const s = SCENES.find(q => q.id === id),
    out = {};
  USED.clear();
  const others = castOf(s, SCENES.indexOf(s)).filter(u => !ids.includes(u.id));
  USED.clear();
  others.forEach(reserve);
  for (const line of CASTS[id].units.trim().split('\n')) {
    const row = castUnit(line, s.len);
    if (!ids.includes(row.id)) continue;
    const n = (out[row.id] = {}),
      add = k => (n[k] = (n[k] || 0) + 1);
    for (const m of underOrders(row, rng(1)).men)
      for (const [x, z, t0, t1, passing] of trail(m)) {
        if (nearHouse(x, z, 0.9)) add('building at ' + Math.round(x) + ',' + Math.round(z));
        else if (!passing && onRoad(x, z, 0.6)) add('standing on ' + onRoad(x, z, 0.6).name);
        else if (blocked(x, z, passing)) add('ground');
        for (const d of [-1, 0, 1])
          for (const e of [-1, 0, 1])
            for (const p of USED.get(usedKey(Math.floor(x / 2) + d, Math.floor(z / 2) + e)) || [])
              if (p[2] <= t1 && p[3] >= t0 && Math.hypot(p[0] - x, p[1] - z) < 1.35) add(p[5]);
      }
  }
  return out;
}
