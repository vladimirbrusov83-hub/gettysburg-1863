// Runs inside the page, after checks.js: the story as a whole, across its changes of scene.
window.storyChecks = function () {
  const out = [],
    { renderer, set, draw, camera, controls } = __g,
    gl = renderer.getContext();
  const look = t => {
    set(t);
    cameraAt(t, false, camera.position, controls.target);
    controls.update();
    draw(0);
  };
  const grab = t => {
    look(t);
    const a = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
    gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, a);
    return a;
  };
  const differ = (a, b) => {
    let n = 0;
    for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 2) n++;
    return n;
  };
  SCENES.forEach((s, i) => {
    const times = [s.from + 1.1, s.from + s.len - 1.1];
    for (const t of times) {
      for (let q = Math.max(0, t - 2.5); q < t; q += 0.1) look(q);
      const played = grab(t);
      look(0);
      const jumped = grab(t);
      look(END);
      const back = grab(t);
      const a = differ(played, jumped),
        b = differ(played, back);
      if (a || b) out.push(`FAIL picture: ${s.id} at ${t.toFixed(1)}s differs, played/jumped ${a}, forward/back ${b}`);
    }
    set(s.from + 1.1);
    if (__g.units.reduce((n, u) => n + u.men.length, 0) > 6200) out.push('FAIL crowd: more than 6,200 in ' + s.id);
  });
  // what the story's own camera sees, wide and tall: people in reach, no tree in its face, never under the ground
  const p = new THREE.Vector3(),
    g = new THREE.Vector3(),
    v = new THREE.Vector3(),
    o = {},
    was = [camera.aspect, camera.fov];
  for (const tall of [false, true]) {
    camera.aspect = tall ? 0.46 : 1.6;
    camera.fov = tall ? 53 : 34;
    for (const s of SCENES) {
      let least = 1e9,
        when = 0;
      const seen = {};
      for (let a = 1; a < s.len - 0.5; a++) {
        const t = s.from + a;
        if (flying(t)) continue; // the flights have their own check
        set(t);
        cameraAt(t, tall, p, g);
        camera.position.copy(p);
        camera.lookAt(g);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
        if (p.y < groundY(p.x, p.z) + 3 && !seen.low) out.push(`FAIL camera: ${s.id} ${a}s too low${(seen.low = ' ')}`);
        const near = WOODTREES.concat(TREES).find(([x, z, h]) => {
          const d = Math.hypot(x - p.x, z - p.z),
            u = ((x - p.x) * (g.x - p.x) + (z - p.z) * (g.z - p.z)) / g.distanceTo(p) ** 2;
          return (
            d < 26 &&
            u > 0.02 &&
            u < 0.5 &&
            Math.hypot(p.x + (g.x - p.x) * u - x, p.z + (g.z - p.z) * u - z) < 2.5 &&
            lerp(p.y, g.y, u) < groundY(x, z) + (h || 8)
          );
        });
        if (near && !seen.tree)
          out.push(
            `FAIL camera: ${s.id} ${a}s${tall ? ' phone' : ''} a tree at ${near[0].toFixed(0)}, ${near[1].toFixed(0)} blocks the view${(seen.tree = ' ')}`,
          );
        let n = 0;
        for (const u of __g.units)
          for (const m of u.men) {
            manAt(m, a, o);
            v.set(o.x, groundY(o.x, o.z) + 1, o.z);
            if (v.distanceTo(p) > (tall ? 175 : 130)) continue;
            v.project(camera);
            if (Math.abs(v.x) < 0.95 && v.y > -0.6 && v.y < 0.9 && v.z < 1) n++;
          }
        for (const u of __g.units)
          for (const w of u.wheels || []) {
            if (w.kind !== 'wagon') continue; // a wagon and its team fill as much of the picture as a few people
            wheelsAt(w, a, o);
            v.set(o.x, groundY(o.x, o.z) + 1, o.z).project(camera);
            if (Math.abs(v.x) < 0.95 && v.y > -0.6 && v.y < 0.9 && v.z < 1 && Math.hypot(o.x - p.x, o.z - p.z) < 130) n += 4;
          }
        if (n < least && !(a >= s.wide)) [least, when] = [n, a]; // a closing view of the whole field may be empty
      }
      if (least < 20) out.push(`FAIL view: ${s.id}${tall ? ' phone' : ''} only ${least} people in view at ${when}s`);
      else out.push(`${s.id}${tall ? ' phone' : ''}: at least ${least} people in view`);
    }
  }
  [camera.aspect, camera.fov] = was;
  camera.updateProjectionMatrix();
  const thin = TREES_CUT.filter(([, all, cut]) => cut > all / 3);
  thin.forEach(([n, all, cut]) => out.push(`FAIL woods: ${n} loses ${cut} of ${all} trees`));
  out.push(
    'trees left out: ' +
      TREES_CUT.filter(q => q[2])
        .map(([n, all, cut]) => `${n} ${cut}/${all}`)
        .join(', '),
  );
  return out;
};
window.scenePace = function (i) {
  // frame times over a scene, each frame waited for; the camera moves as in the story
  const s = SCENES[i],
    { renderer, set, draw, camera, controls } = __g,
    gl = renderer.getContext(),
    px = new Uint8Array(4),
    A = [];
  renderer.info.autoReset = false;
  const t00 = performance.now();
  set(s.from + 0.1);
  const change = performance.now() - t00;
  for (let k = 0; k < 46; k++) {
    const t = s.from + 1 + ((s.len - 2) * k) / 45;
    renderer.info.reset();
    const t0 = performance.now();
    set(t);
    cameraAt(t, innerWidth < innerHeight, camera.position, controls.target);
    controls.update();
    draw(0.016);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    if (k > 5) A.push(performance.now() - t0);
  }
  A.sort((a, b) => a - b);
  const n = __g.units.reduce((q, u) => q + u.men.length, 0);
  return `${s.id}: ${n} figures, ${A[20].toFixed(1)} ms typical, ${A[38].toFixed(1)} ms slow, ${change.toFixed(0)} ms to change scene, ${Math.round(renderer.info.render.triangles / 1000)}k triangles, smoke ${__g.smoke.count}`;
};

window.flightChecks = function () {
  // every flight, in steps of a thirtieth of a second: no jumps, nothing in the way, and no crowd in the picture at the moment it changes
  const out = [],
    { camera, controls, set } = __g,
    p = new THREE.Vector3(),
    g = new THREE.Vector3(),
    p0 = new THREE.Vector3(),
    d = new THREE.Vector3(),
    d0 = new THREE.Vector3(),
    v = new THREE.Vector3(),
    o = {},
    was = [camera.aspect, camera.fov];
  const TALL = WOODTREES.concat(TREES);
  for (const tall of [false, true]) {
    camera.aspect = tall ? 0.46 : 1.6;
    camera.fov = tall ? 53 : 34;
    let fast = 0,
      turn = 0,
      where = '',
      steep = 0,
      low = 1e9;
    for (let n = 0, t = 0; t <= END; n++, t = n / 30) {
      cameraAt(t, tall, p, g);
      d.subVectors(g, p).normalize();
      const fl = flying(t);
      if (n) {
        const a = p.distanceTo(p0),
          b = d.angleTo(d0);
        if (a > fast) [fast, where] = [a, t.toFixed(1)];
        turn = Math.max(turn, b);
      }
      p0.copy(p);
      d0.copy(d);
      if (!fl) continue;
      if (flightAt(t)) steep = Math.min(steep, Math.asin(d.y));
      let top = groundY(p.x, p.z);
      for (const [x, z, h] of TALL) if (Math.abs(x - p.x) < 5 && Math.abs(z - p.z) < 5) top = Math.max(top, groundY(x, z) + h * 1.05);
      const b = houseAt(p.x, p.z, 1.5);
      if (b) top = Math.max(top, groundY(p.x, p.z) + 13);
      if (p.y - top < 2) out.push(`FAIL flight: ${(p.y - top).toFixed(1)} m clear at ${t.toFixed(1)}s${tall ? ' phone' : ''}`);
      low = Math.min(low, p.y - top);
    }
    if (fast > 6 || turn > 0.045) out.push(`FAIL flight: a jump of ${fast.toFixed(1)} m or ${turn.toFixed(3)} rad${tall ? ' phone' : ''} at ${where}`);
    if (steep < -0.45) out.push(`FAIL flight: looks down ${steep.toFixed(2)} rad between scenes${tall ? ' phone' : ''}`);
    const seen = SCENES.slice(1).map(s => {
      cameraAt(s.at, tall, camera.position, g);
      camera.lookAt(g);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      let n = 0;
      for (const t of [s.at - 0.001, s.at + 0.001]) {
        set(t);
        const a = t - SCENES[sceneAt(t)].from;
        for (const u of __g.units)
          for (const m of u.men) {
            manAt(m, a, o);
            v.set(o.x, o.ground + 1, o.z).project(camera);
            if (v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1.1) n++;
          }
      }
      let sky = 0;
      for (const x of [-0.9, 0, 0.9]) for (const y of [-0.9, -0.3, 0.3, 0.9]) if (v.set(x, y, 0.5).unproject(camera).sub(camera.position).y > 0) sky++;
      if (sky > 4) out.push(`FAIL flight: mostly sky when the scene changes to ${s.id}`);
      if (n > 6) out.push(`FAIL flight: ${n} people in view when the scene changes to ${s.id}${tall ? ' phone' : ''}`);
      return n;
    });
    out.push(`flights${tall ? ' phone' : ''}: fastest ${(fast * 30).toFixed(0)} m/s at ${where}s, turn ${((turn * 30 * 180) / PI).toFixed(0)} degrees/s, steepest ${steep.toFixed(2)}, least clearance ${low.toFixed(1)} m, people at changes ${seen}`);
  }
  [camera.aspect, camera.fov] = was;
  camera.updateProjectionMatrix();
  return out.length > 40 ? out.slice(0, 40) : out;
};

window.filmChecks = function () {
  // the camera's hand, thirty times a second over the whole film: how fast it goes and turns, how gently it changes its mind, and what comes too close
  const out = [],
    { set } = __g,
    [p, g, d, e, f, d1] = Array.from({ length: 6 }, () => new THREE.Vector3()),
    TALL = WOODTREES.concat(TREES).map(([x, z, h]) => [x, z, groundY(x, z) + (h || 8) * 1.05]),
    dt = 1 / 30,
    o = {};
  for (const tall of [false, true]) {
    const spans = SCENES.flatMap((s, i) => [...(i ? [['to ' + s.id, s.land - s.fly, s.land]] : []), [s.id, s.land, s.from + s.len - (i + 1 < SCENES.length ? HOVER : 0)]]),
      name = tall ? ' phone' : '';
    for (const [id, t0, t1] of spans) {
      const M = { speed: 0, turn: 0, push: 0, twist: 0, steep: 0, clear: 1e9, man: 1e9 },
        W = {},
        P = [],
        D = [],
        far = (k, v, t, less) => (less ? v < M[k] : v > M[k]) && ((M[k] = v), (W[k] = t - (SCENES.find(s => s.id === id) || { from: 0 }).from));
      for (let t = t0; t <= t1; t += dt) {
        cameraAt(t, tall, p, g);
        d.subVectors(g, p).normalize();
        P.push(p.clone());
        D.push(d.clone());
        const n = P.length - 1;
        far('steep', -Math.asin(d.y), t);
        if (n > 0) {
          far('speed', P[n].distanceTo(P[n - 1]) / dt, t);
          far('turn', (D[n].angleTo(D[n - 1]) / dt) * 57.3, t);
        }
        if (n > 7) {
          // over an eighth of a second, so that rounding does not count
          e.subVectors(P[n], P[n - 4]).sub(f.subVectors(P[n - 4], P[n - 8]));
          far('push', e.length() / (4 * dt) ** 2, t);
          d1.subVectors(D[n], D[n - 4]).sub(f.subVectors(D[n - 4], D[n - 8]));
          far('twist', (d1.length() / (4 * dt) ** 2) * 57.3, t);
        }
        let top = groundY(p.x, p.z);
        for (const [x, z, h] of TALL) if (Math.abs(x - p.x) < 5 && Math.abs(z - p.z) < 5) top = Math.max(top, h);
        if (houseAt(p.x, p.z, 1.5)) top = Math.max(top, groundY(p.x, p.z) + 13);
        far('clear', p.y - top, t, true);
        if (n % 10) continue;
        set(t);
        const a = t - SCENES[sceneAt(t)].from;
        for (const u of __g.units)
          for (const m of u.men) {
            if (Math.abs(m.x - p.x) > 260) continue;
            manAt(m, a, o);
            const q = Math.hypot(o.x - p.x, o.z - p.z, o.ground + 1.5 - p.y);
            if (q < M.man) far('man', q, t, true);
          }
      }
      const L = id.startsWith('to ') ? [122, 46, 40, 38] : [92, 38, 40, 34],
        bad = [M.speed > L[0] && 'speed', M.turn > L[1] && 'turn', M.push > L[2] && 'push', M.twist > L[3] && 'twist', M.clear < 2 && 'clear', M.man < 4.5 && 'man'].filter(Boolean);
      const say = k => `${k} ${M[k].toFixed(k === 'steep' ? 2 : 0)}@${(W[k] || 0).toFixed(0)}`;
      out.push(`${bad.length ? 'FAIL film: ' + bad.join('+') + ' ' : ''}${id}${name}: ${Object.keys(M).map(say).join(', ')}`);
    }
  }
  return out;
};
