// More people for a scene that has room for them: further lines behind the regiments, and the parts of both armies that stood and waited.
'use strict';
/* a further line: of | id | name | about | metres behind. It does what the regiment in front does, the same distance behind it all the way,
   so the two never meet; it holds its fire, with men in front */
function lineBehind(row, was, text, len, back) {
  const [, id, name, about] = text.split('|').map(s => s.trim()),
    bx = Math.sin(row.yaw) * back,
    bz = Math.cos(row.yaw) * back,
    orders = row.orders.replace(/(^|;\s*)f (\S+)( \d+)?/g, '$1s $2$3');
  return Object.assign({}, row, {
    id,
    name: name || row.name,
    about: about || row.about,
    orders,
    flag: name ? row.flag : null, // one flag to a regiment
    colour: null,
    boss: null,
    len,
    x: row.x - bx,
    z: row.z - bz,
    shift: [row.x - was[0] - bx, row.z - was[1] - bz],
  });
}
function* furtherLines(text, rows, len, toll, all, road) {
  const settled = new Map(all.map(u => [u.id, u]));
  // rows: id of a regiment -> [its row as it was settled, where the table had put it]
  const out = [],
    last = new Map(), // how far back the last line stands
    kin = new Map(); // a regiment and the lines behind it keep their distance by themselves
  for (const l of text.trim().split('\n')) {
    const [of, id, , , back] = l.split('|').map(q => q.trim()),
      base = rows.get(of);
    if (base && !kin.has(of)) kin.set(of, new Set(settled.get(of).men));
    let u = null;
    const from = Math.max(+back, (last.get(of) || 0) + 6);
    for (let more = 0; base && !u && more <= 3; more += 0.75) {
      // a step or two further back if the ground asks for it; whoever would walk into a house or a tree stays away
      const row = lineBehind(...base, l, len, from + more),
        v = underOrders(Object.assign(row, { toll }), rng(seedOf(id))),
        most = v.men.length * 0.3, // so many may stay away
        men = [];
      let away = 0;
      for (const m of v.men) {
        if (hasRoom({ men: [m] }, kin.get(of), road)) men.push(m);
        else if (++away > most) break;
      }
      if (away <= most) u = Object.assign(v, { fights: settled.get(of).fights, men, lots: v.lots.filter(q => men.includes(q.m)) });
      if (u) last.set(of, from + more);
    }
    if (!u && road) NOROOM.push(id); // the charge's own table; elsewhere a line without room is simply left out
    if (u) {
      u.men.forEach((m, i) => {
        kin.get(of).add(m);
        m.core = !m.plain || (m.core && last.get(of) < 15 && i % 2 === 0); // phones show some of them
      });
      out.push(reserve(u));
    }
    yield;
  }
  return out;
}
const atFence = (x, z) => inProof(x, z) && [-1, 1].some(d => Math.abs(x - fenceX(z, d)) < 1.1);
function hasRoom(u, kin, road) {
  // is the whole track of everybody clear, just where they are?
  // road: they may halt on a road
  const clear = (p, i) =>
    (kin && p[4] && i % 3) || // of a long march behind others every third step is looked at; the check script looks at all of it
    (!(kin && !road && inWood(p[0], p[1]) && !trod(p[0], p[1], 0.5, true)) && // further lines do not cost a wood its trees
      !(road && !p[4] && (atFence(p[0], p[1]) || nearStream(p[0], p[1], 0.6))) && !blocked(p[0], p[1], p[4] || road) && !busy(p[0], p[1], 1.35, p[2], p[3], kin));
  return u.men.concat(u.wheels || []).every(m => m.mount || trail(m).every(clear));
}
function standBehind(u, back, n) {
  // another line of a brigade that stands and waits
  const f = Math.sin(u.men[0].yaw),
    g = Math.cos(u.men[0].yaw),
    r = rng(seedOf(u.id) + n);
  const men = u.men.map(m => {
    const k = new Man(m.kind, m.k[0].x0 - f * back, m.k[0].z0 - g * back, m.yaw, r());
    k.core = m.core && n < 2; // phones show one of these lines
    return k.until(m.k[0].a, FOREVER, r());
  });
  return { id: `${u.id}+${n}`, name: u.name, about: u.about, side: u.side, men };
}
// how many further lines the regiments of each scene get by themselves; the charge has its own table in day3.js
const CROWD = { buford: 4, reynolds: 3, afternoon: 3, retreat: 3, left: 3, roundtop: 3, hills: 3, culps: 3, rain: 4 };
const linesFor = (id, text) =>
  [...Array(CROWD[id] || 0)].flatMap((_, n) =>
    text
      .trim()
      .split('\n')
      .map(l => l.split('|'))
      .filter(q => +q[6] > 4 && !/one/.test(q[7]))
      .map(q => `${q[0]}|${q[0]}+${n + 1}|||${(n + 1) * (/(^|;)\s*l /.test(q[8]) ? 7.5 : 6.5)}`),
  ).filter(l => !/\|(smith3\+[23]|kr2\+[12]|20me\+1)\|/.test(l)); // these would touch a fence or one another
function moreLines(list, n) {
  // for armies that only wait: up to n more lines behind every brigade near the fight
  const foot = list.filter(u => !u.gun && u.men.length > 8 && u.men.every(m => !m.mount && !KIND[m.kind].beast)),
    out = [];
  for (let k = 1; k <= n; k++)
    for (const u of foot) {
      const v = standBehind(u, k * (/prone/.test(u.men[0].k[0].a) ? 7 : 5.4), k);
      if (hasRoom(v)) out.push(reserve(v));
    }
  return out;
}
function copyOf(u) {
  // the same people for another scene, which numbers them in its own way
  const twin = new Map(),
    one = m => {
      if (!m || twin.has(m)) return twin.get(m);
      const c = Object.assign(Object.create(Object.getPrototypeOf(m)), m);
      twin.set(m, c);
      if (m.mount) c.mount = one(m.mount);
      return c;
    };
  return Object.assign({}, u, { men: u.men.map(one), wheels: u.wheels && u.wheels.map(one) });
}
function silent(u) {
  // the same battery with nothing left to shoot at
  if (!u.gun) return u;
  const wheels = u.wheels.map(w => Object.assign(Object.create(Object.getPrototypeOf(w)), w, { shots: null }));
  const men = u.men.map(m => (m.mount || KIND[m.kind].beast ? m : Object.assign(new Man(m.kind, m.k[0].x0, m.k[0].z0, m.yaw, m.off), { core: m.core }).until('rest', FOREVER)));
  return Object.assign({}, u, { gun: null, men, wheels });
}
function waiting(field, here, o) {
  /* the armies of the bombardment (field3.js) as far as they are not already in this scene.
     leave: ids that are here under another name · lines: how many more lines a brigade near the fight gets, and one far away */
  const names = new Set(here.map(u => u.name)),
    out = [],
    keep = u => hasRoom(u) && out.push(reserve(u));
  const still = field.filter(u => !o.leave.test(u.id) && !names.has(u.name)).map(u => copyOf(o.quiet ? silent(u) : u));
  still.forEach(keep);
  const foot = out.filter(u => !u.gun && u.men.length > 8 && u.men.every(m => !m.mount && !KIND[m.kind].beast)),
    near = u => u.men[0].x < 140 && Math.abs(u.men[0].z) < 290;
  for (let n = 1; n <= o.lines[0]; n++)
    foot.forEach(u => {
      if (n <= o.lines[near(u) ? 0 : 1]) keep(standBehind(u, n * (/prone/.test(u.men[0].k[0].a) ? 7 : 5.4), n));
    });
  return out;
}
