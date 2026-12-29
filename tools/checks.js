// Runs inside the page (sent there by check.js). Each check returns a list of failures, one short line each.
window.runChecks = function () {
  const { army, units } = __g,
    out = [],
    fail = (k, s) => out.push(k + ': ' + s),
    tell = {},
    once = (k, id, s) => {
      const q = k + id;
      if (!tell[q]) {
        tell[q] = 1;
        fail(k, s);
      }
    };
  const T = [],
    men = army.men,
    N = men.length,
    name = m => m.unit.id + '#' + m.unit.men.indexOf(m) + '(' + m.kind + ')';
  for (let t = 0; t <= END; t += 0.25) T.push(t);
  const seg = (px, pz, a, b) => {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      u = clamp(((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz), 0, 1);
    return Math.hypot(px - a[0] - dx * u, pz - a[1] - dz * u);
  };
  const inBox = (x, z, b, pad) => {
    const c = Math.cos(b.yaw),
      s = Math.sin(b.yaw),
      dx = x - b.x,
      dz = z - b.z,
      u = dx * c - dz * s,
      v = dx * s + dz * c;
    return Math.abs(u) < b.w / 2 + pad && Math.abs(v) < b.d / 2 + pad;
  };
  let worst = 0,
    top = 0,
    least = 9;
  const prev = men.map(() => null);
  for (const t of T) {
    const S = men.map(m => Object.assign({}, manAt(m, t, {}))),
      cells = new Map();
    S.forEach((o, i) => {
      const m = men[i],
        lying = ACT[o.act].snap === false,
        s = FS * m.size;
      if (![o.x, o.y, o.z, o.yaw, o.r0, o.f].every(Number.isFinite)) return once('nan', i, name(m) + ' at ' + t);
      if (!lying) {
        let low = 9;
        const c = Math.cos(o.yaw),
          q = Math.sin(o.yaw);
        for (let j = 0; j < 8; j += 2) {
          const y = lerp(FEET[o.r0 * 8 + j], FEET[o.r1 * 8 + j], o.f) * s,
            f = lerp(FEET[o.r0 * 8 + j + 1], FEET[o.r1 * 8 + j + 1], o.f) * s;
          low = Math.min(low, o.y + y - o.lift - groundY(o.x + q * f, o.z + c * f));
        }
        worst = Math.max(worst, Math.abs(low));
        if (Math.abs(low) > 0.05) once('feet', i, `${name(m)} ${low.toFixed(3)} m at ${t}s ${o.act}`);
      }
      const p = prev[i];
      if (p) {
        const v = Math.hypot(o.x - p.x, o.z - p.z) / 0.25;
        top = Math.max(top, v);
        if (v > ATTACK.run * 1.05) once('speed', i, `${name(m)} ${v.toFixed(1)} m/s at ${t}s`);
      }
      prev[i] = o;
      for (let j = 0; j < WALL.pts.length - 1; j++)
        if (seg(o.x, o.z, WALL.pts[j], WALL.pts[j + 1]) < WALL.w / 2 + 0.3) once('wall', i, `${name(m)} in the wall at ${t}s`);
      for (const k in FARM) if (inBox(o.x, o.z, FARM[k], 0.4)) once('building', i, `${name(m)} in the ${k} at ${t}s`);
      TREES.forEach(q => {
        if (Math.hypot(q[0] - o.x, q[1] - o.z) < q[3] + 0.35) once('tree', i, `${name(m)} in a tree at ${t}s`);
      });
      GUNS.forEach(g => {
        let back = 0;
        gunShots(g).forEach(a => {
          if (t >= a && t < a + 4) back = 0.75;
        });
        if (o.x > g.x - 0.9 && o.x < g.x + 1.3 + back && Math.abs(o.z - g.z) < 1.0 + 0.3) once('gun', i, `${name(m)} in a gun at ${t}s`);
      });
      if (o.lift > 0.1 && Math.min(Math.abs(o.x - fenceX(o.z, -1)), Math.abs(o.x - fenceX(o.z, 1))) > 0.6)
        once('floating', i, `${name(m)} off the ground away from a fence at ${t}s`);
      if (o.act !== 'climb' && !lying)
        for (const side of [-1, 1]) if (Math.abs(o.x - fenceX(o.z, side)) < 0.3) once('fence', i, `${name(m)} inside a fence at ${t}s ${o.act}`);
      const key = Math.floor(o.x / 3) + '|' + Math.floor(o.z / 3);
      (cells.get(key) || cells.set(key, []).get(key)).push(i);
    });
    const body = (o, x, z) => {
      const q = Math.sin(o.yaw),
        c = Math.cos(o.yaw),
        L = o.act === 'sink' ? 0.5 : 1.0;
      return seg(x, z, [o.x - q * L, o.z - c * L], [o.x + q * L, o.z + c * L]);
    };
    cells.forEach((A, key) => {
      const [cx, cz] = key.split('|').map(Number);
      for (let dx = 0; dx < 2; dx++)
        for (let dz = -1; dz < 2; dz++) {
          if (!dx && dz < 0) continue;
          const B2 = cells.get(cx + dx + '|' + (cz + dz));
          if (!B2) continue;
          for (const i of A)
            for (const j of B2) {
              if (dx === 0 && dz === 0 && j <= i) continue;
              const a = S[i],
                b = S[j],
                la = ACT[a.act].snap === false,
                lb = ACT[b.act].snap === false;
              let d;
              if (la && lb) d = Math.min(body(a, b.x, b.z), body(b, a.x, a.z));
              else if (la) d = body(a, b.x, b.z);
              else if (lb) d = body(b, a.x, a.z);
              else d = Math.hypot(a.x - b.x, a.z - b.z);
              if (!la && !lb) least = Math.min(least, d);
              if (d < (la || lb ? 0.55 : 0.78))
                once('overlap', i + '-' + j, `${name(men[i])} ${a.act} and ${name(men[j])} ${b.act} ${d.toFixed(2)} m at ${t}s`);
            }
        }
    });
  }
  // compass: ten landmarks as seen from the Angle or from each other
  const P = {};
  for (const k in LANDMARKS) P[k] = markXZ(k);
  [
    ['square', 'angle', 'N'],
    ['culps', 'angle', 'E'],
    ['gatehouse', 'angle', 'N'],
    ['seminary', 'square', 'W'],
    ['mcpherson', 'seminary', 'W'],
    ['herr', 'mcpherson', 'W'],
    ['oakHill', 'seminary', 'N'],
    ['littleTop', 'angle', 'S'],
    ['bigTop', 'littleTop', 'S'],
    ['den', 'littleTop', 'W'],
    ['orchard', 'den', 'N'],
    ['orchard', 'den', 'W'],
    ['leeLine', 'angle', 'W'],
    ['codori', 'angle', 'W'],
    ['codori', 'angle', 'S'],
    ['copse', 'angle', 'S'],
  ].forEach(([a, b, d]) => {
    const x = P[a][0] - P[b][0],
      z = P[a][1] - P[b][1];
    if (!{ N: z < 0, S: z > 0, E: x > 0, W: x < 0 }[d]) fail('compass', `${a} should be ${d} of ${b}`);
  });
  const near = (k, x, z, r) => {
    const d = Math.hypot(P[k][0] - x, P[k][1] - z);
    if (d > r) fail('compass', `${k} is built ${d.toFixed(0)} m from its map place`);
  };
  near('angle', 0, 0, 1);
  near('copse', (COPSE.x0 + COPSE.x1) / 2, (COPSE.z0 + COPSE.z1) / 2, 8);
  near('codori', (FARM.barn.x + FARM.house.x) / 2, (FARM.barn.z + FARM.house.z) / 2, 14);
  return {
    fails: out,
    info: `figures ${N}, worst foot ${(worst * 100).toFixed(1)} cm, top speed ${top.toFixed(1)} m/s, closest pair ${least.toFixed(2)} m`,
  };
};
window.samePicture = function () {
  // the same second reached by playing, by jumping, and from later on
  const { renderer, set, draw, smoke } = __g,
    gl = renderer.getContext(),
    out = [];
  const grab = () => {
    draw(0);
    const w = gl.drawingBufferWidth,
      h = gl.drawingBufferHeight,
      a = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a);
    return a;
  };
  const diff = (a, b) => {
    let n = 0;
    for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 2) n++;
    return n;
  };
  __g.goTo('hero');
  for (const t of [6.5, 14.2, 23.7, 33.1, 41.6]) {
    for (let q = Math.max(0, t - 3); q < t; q += 1 / 30) {
      set(q);
      draw(0);
    }
    set(t);
    const a = grab();
    set(0);
    draw(0);
    set(t);
    const b = grab();
    set(END);
    draw(0);
    set(t);
    const c = grab();
    if (diff(a, b)) out.push(`picture: played and jumped differ at ${t}s (${diff(a, b)} values)`);
    if (diff(a, c)) out.push(`picture: forward and back differ at ${t}s (${diff(a, c)} values)`);
  }
  return out;
};
window.timeFrames = function (view, n) {
  // whole frames, each waited for until the graphics card has finished
  const { renderer, set, draw, goTo, army } = __g,
    gl = renderer.getContext(),
    px = new Uint8Array(4),
    A = [];
  renderer.info.autoReset = false;
  goTo(view);
  for (let i = 0; i < n + 8; i++) {
    renderer.info.reset();
    const t0 = performance.now();
    set(10 + i * 0.05);
    draw(0.016);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    if (i >= 8) A.push(performance.now() - t0);
  }
  A.sort((a, b) => a - b);
  const s = army.stats;
  return `${view}: ${A[n >> 1].toFixed(1)} ms typical, ${A[Math.floor(n * 0.95)].toFixed(1)} ms slow; drawn ${s.near} near + ${s.far} far, ${Math.round(s.tris / 1000)}k triangles, ${renderer.info.render.calls} calls`;
};
