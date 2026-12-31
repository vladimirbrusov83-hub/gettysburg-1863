// Runs inside the page, after checks.js: every man, horse, gun and wagon of the scene, over the whole clock.
window.runArmy = function (from, to) {
  const out = [],
    told = {},
    fail = (k, id, s) => {
      if (!told[k + id]) {
        told[k + id] = 1;
        out.push(k + ': ' + s);
      }
    };
  const all = [];
  for (const u of __g.units) {
    u.men.forEach((m, i) => {
      if (m.mount && m.dead === null) return;
      all.push({ m, u, n: `${u.id}#${i}(${m.kind})`, c: KIND[m.kind].beast ? 'horse' : 'man', since: m.mount ? m.dead + 1.5 : 0 }); // a rider counts once he lies on the ground
    });
    (u.wheels || []).forEach(m => all.push({ m, u, n: `${u.id}(${m.kind})`, c: 'wheel' }));
  }
  const BOX = { gun: [-2.5, 1.9, 0.98], napoleon: [-2.5, 1.9, 0.98], limber: [-0.8, 0.9, 0.98], wagon: [-2.1, 2.1, 0.95] },
    LIMIT = { man: 4.95, horse: 6, wheel: 6 };
  const seg = (x, z, a) => {
    const dx = a[2] - a[0],
      dz = a[3] - a[1],
      u = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1);
    return Math.hypot(x - a[0] - dx * u, z - a[1] - dz * u);
  };
  const panels = new Map(),
    trees = new Map(),
    key = (x, z) => Math.floor(x / 4) + '|' + Math.floor(z / 4),
    put = (M, x, z, v) => (M.get(key(x, z)) || M.set(key(x, z), []).get(key(x, z))).push(v),
    round = (M, x, z, fn) => {
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) (M.get(key(x + i * 4, z + j * 4)) || []).forEach(fn);
    };
  PANELS.forEach(p => put(panels, (p[0] + p[2]) / 2, (p[1] + p[3]) / 2, p));
  WOODTREES.forEach(q => put(trees, q[0], q[1], [q[0], q[1], 0.3]));
  TREES.forEach(q => put(trees, q[0], q[1], [q[0], q[1], q[3]]));
  const moving = (q, o) => q.p && Math.hypot(o.x - q.p[0], o.z - q.p[1]) > 0.6;
  let foot = 0,
    hoof = 0,
    wheel = 0,
    top = 0,
    least = 9;
  for (let t = from; t <= to; t += 0.5) {
    const grid = new Map();
    all.forEach((q, id) => {
      if (t < q.since) {
        q.pts = [];
        return;
      }
      const o = (q.o = q.c === 'wheel' ? wheelsAt(q.m, t, q.o || {}) : manAt(q.m, t, q.o || {})),
        f = Math.sin(o.yaw),
        g = Math.cos(o.yaw),
        at = d => [o.x + f * d, o.z + g * d],
        lying = q.c === 'man' && (ACT[o.act].snap === false || ACT[o.act].free),
        box = q.c === 'wheel' ? BOX[q.m.kind] : null;
      if (![o.x, o.y === undefined ? 0 : o.y, o.z, o.yaw].every(Number.isFinite)) return fail('nan', id, q.n + ' at ' + t);
      q.lying = lying;
      q.pts = box ? [at(box[0]), at(0), at(box[1])] : q.c === 'horse' ? [at(-0.9), at(0), at(1.1)] : lying ? [at(-1), at(0), at(0.9)] : [at(0)];
      if (box) {
        for (const x of WHEELED[q.m.kind].axles)
          for (const s of [-1, 1]) {
            const v = new THREE.Vector3(x, 0, s * WS).applyMatrix4(o.m),
              e = v.y - groundY(v.x, v.z);
            wheel = Math.max(wheel, Math.abs(e));
            if (Math.abs(e) > 0.06) fail('wheel', id, `${q.n} ${e.toFixed(2)} m off the ground at ${t}s`);
          }
      } else if (!lying) {
        const s = FS * q.m.size,
          c = Math.cos(o.tip),
          h = Math.sin(o.tip);
        let low = 9;
        for (let j = 0; j < 8; j += 2) {
          const y = lerp(FEET[o.r0 * 8 + j], FEET[o.r1 * 8 + j], o.f) * s,
            z = lerp(FEET[o.r0 * 8 + j + 1], FEET[o.r1 * 8 + j + 1], o.f) * s,
            a = z * c + y * h;
          low = Math.min(low, o.y - o.lift + y * c - z * h - groundY(o.x + f * a, o.z + g * a) - (q.m.up ? q.m.up + groundY(...GROUNDS.stage) - groundY(o.x + f * a, o.z + g * a) : 0));
        }
        if (q.c === 'horse') hoof = Math.max(hoof, Math.abs(low));
        else foot = Math.max(foot, Math.abs(low));
        if (Math.abs(low) > (q.c === 'horse' ? 0.08 : 0.05)) fail('feet', id, `${q.n} ${low.toFixed(3)} m at ${t}s ${o.act}`);
      }
      const still = !!q.p && Math.hypot(o.x - q.p[0], o.z - q.p[1]) < 1e-3 && !q.stood;
      q.stood = !!q.p && Math.hypot(o.x - q.p[0], o.z - q.p[1]) < 1e-3;
      if (moving(q, o)) {
        // the ground between this half second and the last: nobody may pass through a wall, a house or a fence in between
        for (let s = 1; s < 5; s++) {
          const x = lerp(q.p[0], o.x, s / 5),
            z = lerp(q.p[1], o.z, s / 5);
          if (o.act !== 'climb' && q.was !== 'climb' && lineDist(x, z, WALL.pts) < WALL.w / 2) fail('through', id, `${q.n} through the wall at ${t}s`);
          if (nearHouse(x, z, 0)) fail('through', id, `${q.n} through a building at ${t}s`);
          round(panels, x, z, w => seg(x, z, w) < 0.12 && o.act !== 'climb' && q.was !== 'climb' && fail('through', id, `${q.n} through a fence at ${t}s`));
        }
      }
      const moved = still || !q.p || Math.hypot(o.x - q.p[0], o.z - q.p[1]) > 1e-3;
      if (q.p) {
        const v = Math.hypot(o.x - q.p[0], o.z - q.p[1]) / 0.5;
        top = Math.max(top, v);
        if (v > LIMIT[q.c]) fail('speed', id, `${q.n} ${v.toFixed(1)} m/s at ${t}s`);
      }
      q.p = [o.x, o.z];
      q.was = o.act;
      if (moved)
        for (const [x, z] of q.pts) {
          const wide = box ? 0.95 : 0.3,
            say = (k, w) => fail(k, id, `${q.n} ${w} at ${t}s (${x.toFixed(0)}, ${z.toFixed(0)})`);
          if (!onTable(x, z, 1)) say('edge', 'off the table');
          if (nearHouse(x, z, wide)) say('building', 'in a building');
          if (o.act !== 'climb' && lineDist(x, z, WALL.pts) < WALL.w / 2 + 0.25) say('wall', 'in the wall');
          if (nearStream(x, z, 0) && !onRoad(x, z, 0.5) && (still || lying)) say('stream', 'standing or lying in a stream'); // shallow: they wade across
          if (STORY && __g.works.visible && lineDist(x, z, WORKS.pts) < 0.35 + wide) say('works', 'in the breastworks');
          round(trees, x, z, w => Math.hypot(w[0] - x, w[1] - z) < w[2] + wide && say('tree', 'in a tree'));
          round(panels, x, z, w => seg(x, z, w) < 0.15 + wide && o.act !== 'climb' && say('fence', 'in a fence'));
          if (WORMS.some(w => seg(x, z, w) < 0.6 + wide)) say('fence', 'in a zigzag fence');
          if (o.act !== 'climb' && inProof(x, z) && [-1, 1].some(s => Math.abs(x - fenceX(z, s)) < wide)) say('fence', 'in the road fence');
        }
      q.pts.forEach(p => put(grid, p[0], p[1], [id, p[0], p[1]]));
    });
    const inBox = (q, x, z, pad) => {
      const o = q.o,
        f = Math.sin(o.yaw),
        g = Math.cos(o.yaw),
        a = (x - o.x) * f + (z - o.z) * g,
        b = (x - o.x) * g - (z - o.z) * f,
        B = BOX[q.m.kind];
      if (WHEELED[q.m.kind].tip > 0 && Math.abs(a) > 0.87 + pad) return a > B[0] - pad && a < B[1] + pad && Math.abs(b) < 0.15 + pad; // only the barrel and the trail
      return a > B[0] - pad && a < B[1] + pad && Math.abs(b) < B[2] + pad;
    };
    all.forEach((q, id) => {
      const mine = q.pts[1] || q.pts[0];
      for (const [x, z] of q.pts)
        round(grid, x, z, ([j, X, Z]) => {
          if (j === id) return;
          const e = all[j];
          if (q.c === 'wheel') {
            const pad = e.c === 'wheel' ? 0.3 : 0.2;
            if (inBox(q, X, Z, pad) && !(e.c === 'wheel' && e.u === q.u && /gun|napoleon/.test(q.m.kind + e.m.kind)))
              fail('overlap', id + '-' + j, `${e.n} in ${q.n} at ${t}s`);
            return;
          }
          if (e.c === 'wheel' || j < id) return;
          const d = Math.hypot(X - x, Z - z),
            need = q.c === 'man' && e.c === 'man' ? (q.lying || e.lying ? 0.55 : 0.74) : q.c === 'horse' && e.c === 'horse' ? 0.7 : 0.62;
          if (q.c === 'man' && e.c === 'man' && !q.lying && !e.lying) least = Math.min(least, d);
          if (d < need) fail('overlap', id + '-' + j, `${q.n} and ${e.n} ${d.toFixed(2)} m at ${t}s`);
        });
    });
  }
  for (const u of __g.units)
    for (const m of u.men)
      if (m.mount)
        for (const t of m.dead === null ? [from, (from + to) / 2, to] : [from]) {
          const a = manAt(m, t, {}),
            b = manAt(m.mount, t, {});
          if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) > 0.02)
            fail('saddle', u.id, `${u.id} rider off his horse at ${t}s by ${Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z).toFixed(2)}`);
        }
  if (from === 0 && !STORY)
    for (const row of brigadeRows(BRIGADES_U, 'U').concat(brigadeRows(BRIGADES_C, 'C'))) {
      const u = __g.units.find(q => q.id === row.id);
      if (!u) continue;
      const o = manAt(u.men[0], 0, {});
      if (overWall(row.x, row.z, o.x, o.z)) fail('side', row.id, `${row.id} was pushed across the wall`);
    }
  if (from === 0 && MODE === 'field') {
    // the attack's two best-known brigades stand in the same order as in the scene at the Angle; signal shots; the burned farm
    const z = id => manAt(__g.units.find(q => q.id === id).men[0], 0, {}).z,
      order = SOUTHERN.map(q => z('CS-Garnett:' + q.name.replace(' Virginia', ' VA')));
    if (order.some((v, i) => i && v <= order[i - 1])) fail('order', 'g', 'Garnett’s regiments are out of order');
    if (z('II-2-2:71st PA') >= z('II-2-2:69th PA')) fail('order', 'w', 'the 71st Pennsylvania should be north of the 69th');
    if (manAt(__g.units.find(q => q.id === 'II-2-2:72nd PA').men[0], 0, {}).x < 15) fail('order', 'r', 'the 72nd Pennsylvania should be in reserve');
    const shots = __g.units
      .filter(u => u.gun)
      .flatMap(u => gunShots(u.gun))
      .filter(t => t < 5);
    if (shots.length !== 2) fail('signal', 's', shots.length + ' shots before the general fire, not 2');
    if (!BUILT.some(b => /Ruins of the Bliss/.test(b.name))) fail('bliss', 'b', 'the Bliss farm should be burned');
  }
  const sc = STORY && SCENES[sceneAt(__g.clock())].id;
  if (from === 0) NOROOM.filter(n => !STORY || n.startsWith(sc + ' ')).forEach(n => fail('room', n, n + ' found no place'));
  const n = c => all.filter(q => q.c === c).length,
    far = __g.units.filter(u => u.moved > 16).map(u => `${u.id} ${u.moved}`);
  return {
    fails: out,
    info: `${n('man') + __g.units.reduce((s, u) => s + u.men.filter(m => m.mount).length, 0)} men, ${n('horse')} horses, ${n('wheel')} guns, limbers and wagons, ${__g.units.length} units; worst foot ${(foot * 100).toFixed(1)} cm, hoof ${(hoof * 100).toFixed(1)}, wheel ${(wheel * 100).toFixed(1)}; top speed ${top.toFixed(1)}; closest men ${least.toFixed(2)}; moved over 16 m: ${far.join(', ') || 'none'}`,
  };
};
