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
        if (o.act !== 'climb' && seg(o.x, o.z, WALL.pts[j], WALL.pts[j + 1]) < WALL.w / 2 + 0.3) once('wall', i, `${name(m)} in the wall at ${t}s`);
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
      if (o.lift > 0.1 && Math.min(Math.abs(o.x - fenceX(o.z, -1)), Math.abs(o.x - fenceX(o.z, 1)), Math.abs(o.x)) > 0.9)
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
window.samePicture = function (view = 'hero') {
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
  __g.goTo(view);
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
    set((END > 50 ? 30 : 10) + i * 0.05);
    draw(0.016);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    if (i >= 8) A.push(performance.now() - t0);
  }
  A.sort((a, b) => a - b);
  const s = army.stats;
  return `${view}: ${A[n >> 1].toFixed(1)} ms typical, ${A[Math.floor(n * 0.95)].toFixed(1)} ms slow; figures ${s.near || 0} near + ${s.far || 0} far, ${Math.round(renderer.info.render.triangles / 1000)}k triangles with shadows, ${renderer.info.render.calls} calls`;
};

window.runMap = function () {
  // the table itself: is everything on the ground it should be on, and nothing in anything else
  const out = [],
    count = {},
    fail = (k, s) => {
      count[k] = (count[k] || 0) + 1;
      if (count[k] < 6) out.push(k + ': ' + s);
    },
    at = b => `${b.name} (${b.x.toFixed(0)}, ${b.z.toFixed(0)})`;
  BUILT.forEach((b, i) => {
    BUILT.slice(i + 1).forEach(o => {
      if (boxesTouch(b, o, 0)) fail('building', `${at(b)} runs into ${at(o)}`);
    });
    const c = boxCorners(b, 0),
      ys = c.map(p => groundY(p[0], p[1])),
      y = groundY(b.x, b.z);
    c.forEach((p, j) => {
      for (const u of [0, 0.5]) {
        const q = c[(j + 1) % 4],
          w = onRoad(lerp(p[0], q[0], u), lerp(p[1], q[1], u), 0);
        if (w) fail('building', `${at(b)} stands on ${w.name}`);
      }
    });
    if (Math.min(...ys) < y - 2.2) fail('building', `${at(b)} hangs over the slope`);
    if (Math.max(...ys) > y + 1.6) fail('building', `${at(b)} is dug in`);
    if (b.style && c.some(p => nearStream(p[0], p[1], 0))) fail('building', `${at(b)} stands in a stream`);
  });
  const seen = {};
  for (const [x, z, h] of WOODTREES.concat(TREES)) {
    if (nearHouse(x, z, 0.4)) fail('tree', `in a building at ${x.toFixed(0)}, ${z.toFixed(0)}`);
    if (onRoad(x, z, 0.3)) fail('tree', `on a road at ${x.toFixed(0)}, ${z.toFixed(0)}`);
    if (!onTable(x, z, 0)) fail('tree', 'off the table');
  }
  for (const [a, b, c, d] of PANELS)
    for (const u of [0, 0.5, 1]) {
      const x = lerp(a, c, u),
        z = lerp(b, d, u);
      if (nearHouse(x, z, 0)) fail('fence', `through a building at ${x.toFixed(0)}, ${z.toFixed(0)}`);
      if (onRoad(x, z, 0)) fail('fence', `across a road at ${x.toFixed(0)}, ${z.toFixed(0)}`);
    }
  for (let i = 0; i < WALL.pts.length - 1; i++)
    for (let u = 0; u <= 1; u += 0.02) {
      const x = lerp(WALL.pts[i][0], WALL.pts[i + 1][0], u),
        z = lerp(WALL.pts[i][1], WALL.pts[i + 1][1], u),
        at = `at ${x.toFixed(0)}, ${z.toFixed(0)}`;
      if (onRoad(x, z, 1)) fail('wall', 'on a road ' + at);
      if (nearHouse(x, z, 0.5)) fail('wall', 'in a building ' + at);
      if (WOODTREES.concat(TREES).some(t => Math.hypot(t[0] - x, t[1] - z) < 0.8)) fail('wall', 'in a tree ' + at);
      if (
        PANELS.some(
          p =>
            lineDist(x, z, [
              [p[0], p[1]],
              [p[2], p[3]],
            ]) < 0.5,
        )
      )
        fail('wall', 'through a fence ' + at);
    }
  const peak = (x, z, R) => {
      let m = -99;
      for (let i = -R; i <= R; i += 4) for (let j = -R; j <= R; j += 4) m = Math.max(m, groundY(x + i, z + j));
      return m;
    },
    P = k => markXZ(k),
    H = [
      ['bigTop', 40],
      ['littleTop', 40],
      ['culps', 40],
      ['angle', 12],
    ].map(([k, R]) => [k, peak(...P(k), R)]);
  for (let i = 0; i < H.length - 1; i++)
    if (H[i][1] <= H[i + 1][1]) fail('height', `${H[i][0]} ${H[i][1].toFixed(1)} should be above ${H[i + 1][0]} ${H[i + 1][1].toFixed(1)}`);
  if (groundY(...P('den')) > H[1][1] - 6) fail('height', "Devil's Den should lie well below Little Round Top");
  let mid = 99;
  for (let x = -225; x < -10; x += 5) mid = Math.min(mid, groundY(x, 0));
  if (peak(-238, 0, 12) < mid + 0.8 || peak(20, 0, 12) < mid + 3) fail('height', 'the fields should dip between the two ridges');
  const want = {
    angle: /Angle/,
    copse: /copse/,
    codori: /Codori/,
    square: /square|Street|Pike/,
    seminary: /Seminary/,
    mcpherson: /McPherson/,
    oakHill: /Oak Hill/,
    herr: /Herr/,
    gatehouse: /gatehouse|Baltimore Pike/,
    culps: /Culp/,
    littleTop: /Little Round/,
    bigTop: /Big Round/,
    den: /Den/,
    orchard: /Orchard/,
    leeLine: /Seminary Ridge/,
  };
  for (const k in want) {
    const n = __g.nameAt(...(k === 'codori' ? [FARM.house.x, FARM.house.z] : P(k)));
    if (!want[k].test(n)) fail('name', `${k} is called ${n}`);
  }
  return {
    fails: out,
    info: `buildings ${BUILT.length} (${BUILT.filter(b => /House in/.test(b.name)).length} in town), trees ${WOODTREES.length + TREES.length}, fence lengths ${PANELS.length}; heights ${H.map(h => h[0] + ' ' + h[1].toFixed(1)).join(', ')}`,
  };
};

window.layout = function () {
  // buttons and words inside the screen and clear of each other
  const out = [],
    E = ['.top', '#burger', '.clock', '.bar', '#hint', '.cap', '#bSound']
      .map(q => [q, document.querySelector(q)])
      .filter(([, e]) => e && e.offsetWidth)
      .map(([q, e]) => [q, e.getBoundingClientRect()]);
  if (document.documentElement.scrollWidth > innerWidth) out.push('layout: the page scrolls sideways');
  for (const [q, r] of E)
    if (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5)
      out.push(`layout: ${q} leaves the screen at ${innerWidth} x ${innerHeight}`);
  E.forEach(([q, a], i) =>
    E.slice(i + 1).forEach(([p, b]) => {
      if (q === '.top' && p === '#burger') return;
      if (q === '.clock' && p === '.cap' && getComputedStyle(document.querySelector(p)).position !== 'fixed') return;
      if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)
        out.push(`layout: ${q} covers ${p} at ${innerWidth} x ${innerHeight}`);
    }),
  );
  document.querySelectorAll('button').forEach(b => {
    const r = b.getBoundingClientRect();
    if (r.width && r.height < 43.5 && !b.closest('.marks')) out.push(`layout: button ${b.id} is only ${r.height.toFixed(0)} high`);
  });
  const M = [...document.querySelectorAll('.marks button')].map(b => b.getBoundingClientRect());
  M.forEach((r, i) => {
    if (r.width && ((i && r.left < M[i - 1].right - 0.5) || r.right > innerWidth)) out.push(`layout: scene number ${i + 1} touches its neighbour or the edge`);
  });
  const text = document.querySelector('.top>div').lastElementChild,
    range = document.createRange();
  range.selectNodeContents(text);
  const r0 = document.querySelector('#bSound').getBoundingClientRect();
  if (range.getBoundingClientRect().right > document.querySelector('#bSound').getBoundingClientRect().left && r0.width) out.push('layout: the date runs under the sound button');
  return out;
};

window.layoutAll = function () {
  // at every caption, with and without the button that takes the viewer back to the story
  const out = new Set();
  __g.pause();
  for (const b of BEATS) {
    __g.set(b[0] + 1);
    layout().forEach(s => out.add(s + ` (“${b[1]}”)`));
  }
  const burger = document.getElementById('burger'),
    chips = document.getElementById('chips');
  burger.click();
  const r = chips.getBoundingClientRect();
  if (r.left < 0 || r.right > innerWidth || r.bottom > innerHeight) out.add('layout: the open menu leaves the screen');
  burger.click();
  if (STORY) {
    // and while the viewer holds the camera
    document.getElementById('bTour').hidden = false;
    for (const b of BEATS) {
      __g.set(b[0] + 1);
      layout().forEach(s => out.add(s + ` (“${b[1]}”, own camera)`));
    }
  }
  return [...out].slice(0, 8);
};
window.tapTest = function () {
  // taps on the picture itself, half way up each building
  const { camera, controls, tap } = __g,
    out = [],
    v = new THREE.Vector3();
  for (const [name, h] of [
    ['Lutheran Seminary', 4],
    ['Evergreen Cemetery gatehouse', 4],
    ['McPherson barn', 3],
    ['Codori farmhouse', 2.5],
  ]) {
    const b = BUILT.find(q => q.name === name),
      y = groundY(b.x, b.z);
    for (const [dx, dz] of [
      [40, 40],
      [-45, 35],
      [30, -50],
    ]) {
      camera.position.set(b.x + dx, y + 26, b.z + dz);
      controls.target.set(b.x, y, b.z);
      camera.lookAt(controls.target);
      camera.updateMatrixWorld();
      v.set(b.x, y + h, b.z).project(camera);
      const n = tap(((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight);
      if (n !== name) out.push(`tap: ${name} is called ${n}`);
    }
  }
  return out;
};
