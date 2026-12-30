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
function castOf(s, seed, field) {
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
  if (C.guns) C.guns.trim().split('\n').forEach((l, i) => put(castGun(l, i % 2 === 0), q => batteryOf(q, r), 30)); // prettier-ignore
  const lines = (C.units + (C.back || '')).trim().split('\n');
  lines.forEach(l => put(castUnit(l, s.len), q => underOrders(Object.assign(q, { toll: TOLL[s.id] }), r), 42));
  if (C.more) out.push(...furtherLines(C.more, rows, s.len, TOLL[s.id], out));
  if (C.waiting && field) out.push(...waiting(field, out, C.waiting));
  if (C.fire) underFire(out, C.fire);
  applyFalls(out);
  out.push(...fallenOf(s, out));
  WORKS.on = false;
  for (let i = lost; i < NOROOM.length; i++) NOROOM[i] = s.id + ' ' + NOROOM[i];
  return out;
}
function fallenAmong(s, field) {
  USED.clear();
  field.forEach(reserve);
  return fallenOf(s, field);
}
function storyCasts(field) {
  // every scene's people, worked out on every page, so that trees and fences leave the same room everywhere
  for (const p of WORKS.pts) mark(p[0], p[1], 'works');
  for (let i = 0; i < WORKS.pts.length - 1; i++)
    for (let k = 0; k <= 16; k++) mark(lerp(WORKS.pts[i][0], WORKS.pts[i + 1][0], k / 16), lerp(WORKS.pts[i][1], WORKS.pts[i + 1][1], k / 16), 'works');
  const all = SCENES.map((s, i) => (CASTS[s.id].ready ? field.concat(fallenAmong(s, field)) : castOf(s, i, field)));
  USED.clear();
  return all;
}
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
