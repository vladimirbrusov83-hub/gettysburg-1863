// Runs inside the page, after checks.js: the story as a whole, across its changes of scene.
window.storyChecks = function () {
  const out = [],
    { renderer, set, draw, camera, controls } = __g,
    gl = renderer.getContext(),
    dark = document.getElementById('fade');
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
    if (__g.units.reduce((n, u) => n + u.men.length, 0) > 3000) out.push('FAIL crowd: more than 3,000 in ' + s.id);
    if (i) {
      set(s.from - 0.01);
      const a = +dark.style.opacity;
      set(s.from);
      if (a < 1 || +dark.style.opacity < 1) out.push('FAIL cut: not fully dark on both sides of ' + s.id);
    }
  });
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
