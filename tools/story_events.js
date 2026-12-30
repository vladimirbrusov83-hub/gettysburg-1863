// Runs inside the page: does the picture show what the caption says, do taps name people, does the story let go of the camera and take it back?
window.storyEvents = function () {
  const out = [],
    S = id => SCENES.find(s => s.id === id),
    say = (ok, s) => out.push((ok ? '' : 'FAIL event: ') + s);
  const cast = id => {
    __g.set(S(id).from + 1);
    return k => __g.units.find(u => u.id === k);
  };
  const mid = (u, t) => {
    const P = u.men.filter(m => m.dead === null || t < m.dead).map(m => manAt(m, t, {}));
    return [P.reduce((s, p) => s + p.x, 0) / P.length, P.reduce((s, p) => s + p.z, 0) / P.length];
  };
  let U = cast('reynolds');
  const [horse, man] = U('rey').men,
    a = manAt(man, 11.5, {}),
    h = manAt(horse, 11.5, {}),
    side = Math.abs((a.x - h.x) * Math.cos(h.yaw) - (a.z - h.z) * Math.sin(h.yaw));
  say(side > 1.2 && man.dead < 12, `Reynolds lies ${side.toFixed(1)} m beside his horse, shot at ${man.dead} s`);
  const d = lineDist(...mid(U('2ms'), 22), RAILBED.pts);
  say(d < 2.5, `2nd Mississippi ${d.toFixed(1)} m from the middle of the railroad cut`);
  U = cast('hills');
  const guns = ['wied', 'rick'].map(k => U(k).gun);
  let near = 99,
    when = 0;
  for (let t = 15.5; t < 32; t += 0.5)
    for (const k of ['hay1', 'hay2'])
      for (const m of U(k).men) {
        const p = manAt(m, t, {}),
          e = Math.min(...guns.map(g => Math.hypot(g.x - p.x, g.z - p.z)));
        if (e < near) [near, when] = [e, t];
      }
  say(near < 7, `Hays’s men come within ${near.toFixed(1)} m of a gun on Cemetery Hill at ${when} s`);
  const x = mid(U('hay1'), when),
    y = mid(U('hay1'), 31);
  say(Math.hypot(x[0] - y[0], x[1] - y[1]) > 10, `and are driven back ${Math.hypot(x[0] - y[0], x[1] - y[1]).toFixed(0)} m before the scene ends`);
  U = cast('culps');
  const z = t => mid(U('2ma'), t)[1];
  say(z(9.2) - z(13.5) > 12 && z(17.5) - z(14.5) > 8, '2nd Massachusetts charges and is driven back while in view');
  // Pickett's Charge
  U = cast('charge');
  const LEN = S('charge').len,
    grey = __g.units.filter(u => u.side === 'C').flatMap(u => u.men),
    over = m => t => (m.dead === null || t < m.dead) && ((o => o.z > 0 && o.z < 12 && o.x > 0.9 && o.x < 12)(manAt(m, t, {}))),
    first = grey.reduce((b, m) => { for (let t = 60; t < b; t += 0.25) if (over(m)(t)) return t; return b; }, 99), // prettier-ignore
    most = Math.max(...[70, 72, 74, 76, 78].map(t => grey.filter(m => over(m)(t)).length)),
    quit = mid(U('pa71l'), first)[0],
    arm = manAt(U('armistead').men[0], LEN - 1, {}),
    gun = __g.units.filter(u => u.gun && /Cushing/.test(u.name)).map(u => Math.hypot(u.gun.x - arm.x, u.gun.z - arm.z));
  say(first > 64 && first < 74 && most >= 15, `the wall is crossed at ${first} s, up to ${most} men inside`);
  say(quit > 3, `the 71st Pennsylvania's left wing is ${quit.toFixed(1)} m behind the wall by then`);
  say(arm.x > 1 && Math.min(...gun) < 4, `Armistead lies ${Math.min(...gun).toFixed(1)} m from Cushing's gun, shot at ${U('armistead').men[0].dead.toFixed(1)} s`);
  const left = grey.filter(m => m.dead === null && over(m)(LEN - 1)).length;
  say(!left, `${left} attackers still standing inside the wall at the end`);
  for (const k of ['13vt', '16vt']) {
    const o = manAt(U(k).men[4], 66, {}),
      foe = Math.min(...['kem4', 'kem5'].map(q => Math.hypot(mid(U(q), 66)[0] - mid(U(k), 66)[0], mid(U(q), 66)[1] - mid(U(k), 66)[1])));
    say(Math.cos(o.yaw) < -0.9 && foe < 34, `${k} faces north, ${foe.toFixed(0)} m from Kemper's nearest regiment`);
  }
  const ohio = mid(U('8oh'), 60),
    nf = Math.min(...['dav1', 'dav2', 'bro1', 'bro2'].map(q => Math.hypot(mid(U(q), 60)[0] - ohio[0], mid(U(q), 60)[1] - ohio[1])));
  say(nf < 45, `8th Ohio fires from ${nf.toFixed(0)} m into the northern flank`);
  const climbs = new Set();
  for (let t = 20; t < 56; t += 0.5) grey.forEach((m, i) => manAt(m, t, {}).act === 'climb' && climbs.add(i));
  say(climbs.size > 200, `${climbs.size} of ${grey.length} attackers climb the road fences`);
  const inView = (x, z, t) => {
    // does the story's own camera see this place at this moment?
    const c = __g.camera.clone(),
      e = new THREE.Vector3();
    c.aspect = 1.6;
    c.fov = 34;
    cameraAt(t, false, c.position, e);
    c.lookAt(e);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    const v = new THREE.Vector3(x, groundY(x, z) + 0.5, z).project(c);
    return Math.abs(v.x) < 0.95 && v.y > -0.65 && v.y < 0.9 && v.z < 1 && c.position.distanceTo(new THREE.Vector3(x, c.position.y, z)) < 120;
  };
  const from = S('charge').from,
    shown = grey.filter(m => m.dead > 21 && m.dead < 54 && inView(m.x, m.z, from + m.dead + 0.5));
  say(shown.length >= 10, `${shown.length} men fall in view of the camera during the advance`);
  const hits = __g.units.flatMap(u => u.hits || []).filter(h => inView(h[1], h[2], from + h[0]));
  say(hits.length >= 10, `${hits.length} strikes of shells in view`);
  for (const [k, t] of [['13vt', 63], ['16vt', 62], ['armistead', 74], ['armistead', 78], ['hanc', 62]]) say(inView(...mid({ men: [Object.assign({}, U(k).men.find(m => m.dead === null) || U(k).men[0], { dead: null })] }, t), from + t), `${k} is in view at ${t} s`); // prettier-ignore
  const blissAt = id => (cast(id), BUILT.filter(b => /Bliss/.test(b.name)).map(b => b.name).join(', '));
  say(!/Ruins/.test(blissAt('hills')) && /Ruins.*Ruins/.test(blissAt('cannonade')), 'the Bliss farm stands on 2 July and is burned on 3 July');
  U = cast('rain');
  const w = __g.units.filter(u => /^wag|^gone/.test(u.id)).map(u => [u.id, ...[1, 25].map(t => { const m = (u.wheels && u.wheels[0]) || u.men[0]; const o = manAt(m, t, {}); return o.x; })]); // prettier-ignore
  say(w.length > 10 && w.every(q => q[2] < q[1] - 5), `${w.length} columns and wagons move west in the rain`);
  const wagons = __g.units.filter(u => /^wag/.test(u.id)).filter(u => [2, 5].every(t => ((o) => inView(o.x, o.z, S('rain').from + t))(wheelsAt(u.wheels[0], t, {})))).length; // prettier-ignore
  say(wagons >= 2, `${wagons} wagons in view in the rain`);
  SCENES.forEach((s, i) => {
    cast(s.id);
    __g.units
      .filter(u => u.moved > 6 && /^(gil1|hay|ave|carr|2ma|27in|2ms|6wi|20me|15al|140ny|1[378]ms|21ms)/.test(u.id) || (s.id === 'charge' && u.moved > 12.1))
      .forEach(u => say(false, `${s.id} ${u.id} was moved ${u.moved} m`));
  });
  return out;
};
window.storyTaps = function () {
  const out = [],
    { camera, controls } = __g;
  for (const [s, id, a] of [
    // prettier-ignore
    ['buford', '8il', 8],
    ['reynolds', 'staff', 9],
    ['afternoon', 'iv1', 9],
    ['retreat', 'han', 9],
    ['left', '17ms', 39],
    ['roundtop', 'chamb', 8],
    ['roundtop', 'vinc', 8],
    ['hills', 'hanc', 20],
    ['culps', '2ma', 5],
    ['charge', 'armistead', 76],
    ['charge', 'hanc', 58],
    ['charge', '8oh', 60],
    ['rain', 'gone1', 12],
  ]) {
    __g.set(SCENES.find(q => q.id === s).from + a);
    const u = __g.units.find(q => q.id === id),
      o = manAt(u.men[0], a, {}),
      y = groundY(o.x, o.z);
    controls.target.set(o.x, y, o.z);
    camera.position.set(o.x + 6, y + 30, o.z + 6);
    camera.lookAt(o.x, y, o.z);
    camera.updateMatrixWorld();
    const v = new THREE.Vector3(o.x, y + 0.1, o.z).project(camera),
      n = __g.tap(((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight);
    if (n !== u.name) out.push(`FAIL tap: ${s} ${id} gives ${n}`);
  }
  // the camera: a drag turns the view and the story goes on; sliding with the right button lets go, the button and the scene numbers take it back
  const el = __g.renderer.domElement,
    b = document.getElementById('bTour'),
    marks = document.querySelectorAll('#marks button');
  const ev = (type, x) => el.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: x, clientY: 300, bubbles: true, button: 0, buttons: 1 }));
  b.click();
  if (!__g.following() || !b.hidden) out.push('FAIL story: the button does not take the camera back');
  ev('pointerdown', 300);
  ev('pointermove', 360);
  ev('pointerup', 360);
  if (!__g.following()) out.push('FAIL story: a drag lets go of the story');
  el.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, clientX: 300, clientY: 300, bubbles: true, button: 2, buttons: 2 }));
  el.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 360, clientY: 300, bubbles: true, buttons: 2 }));
  el.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, clientX: 360, clientY: 300, bubbles: true, button: 2 }));
  if (__g.following() || b.hidden) out.push('FAIL story: sliding does not let go of the story');
  marks[2].click();
  if (!__g.following() || sceneAt(__g.clock()) !== 4) out.push('FAIL story: scene number 3 does not lead to scene 3');
  if (marks.length !== 7) out.push('FAIL story: ' + marks.length + ' scene numbers');
  if (!out.length) out.push('taps, dragging and scene numbers work');
  return out;
};

window.soundChecks = async function () {
  // the sound of parts of the story, worked out without loudspeakers
  const out = [],
    say = (ok, s) => out.push((ok ? '' : 'FAIL sound: ') + s),
    b = document.getElementById('bSound');
  __g.pause();
  say(!__g.sound.state().made, 'nothing is made before the button is pressed');
  for (const [id, a, len] of [['buford', 10, 6], ['cannonade', 0, 14], ['left', 40, 8], ['charge', 24, 8], ['charge', 64, 12], ['rain', 1, 5]]) {
    const s = SCENES.find(q => q.id === id),
      R = 22050,
      ac = new OfflineAudioContext(2, R * len, R),
      S = makeSound(ac, ac.destination);
    __g.set(s.from + a);
    const list = __g.noise(),
      eye = new THREE.Vector3(),
      tgt = new THREE.Vector3();
    S.volume(1, 0);
    for (let t = 0; t < len - 1.05; t += 1 / 30) {
      cameraAt(s.from + a + t, false, eye, tgt);
      const q = Math.hypot(tgt.x - eye.x, tgt.z - eye.z);
      S.step(id, list, a + t, a + t + 1 / 30, { x: eye.x, y: eye.y, z: eye.z, rx: -(tgt.z - eye.z) / q, rz: (tgt.x - eye.x) / q }, t);
    }
    S.volume(0, len - 1);
    const d = (await ac.startRendering()).getChannelData(0);
    let peak = 0,
      sum = 0,
      tail = 0;
    d.forEach((v, i) => {
      peak = Math.max(peak, Math.abs(v));
      sum += v * v;
      if (i > d.length - R * 0.3) tail = Math.max(tail, Math.abs(v));
    });
    const rms = Math.sqrt(sum / d.length);
    say(rms > 0.004 && peak < 0.99 && tail < 0.004 && S.most() <= VOICES, `${id} ${a} s: loudness ${rms.toFixed(3)}, peak ${peak.toFixed(2)}, after pause ${tail.toFixed(4)}, ${S.most()} at once`); // prettier-ignore
    if (id === 'cannonade') say(list.filter(e => e[1] === 'cannon' && e[0] < 3.9).length === 2, 'two signal shots, then the general fire');
  }
  b.click();
  const st = __g.sound.state();
  say(st.made && st.on, 'the button turns the sound on');
  b.click();
  say(!__g.sound.state().on, 'and off');
  // enough time to read each caption, at up to four words a second
  BEATS.forEach((q, i) => {
    const secs = (i + 1 < BEATS.length ? BEATS[i + 1][0] : 1e9) - q[0],
      n = (q[1] + ' ' + q[2]).split(/\s+/).length;
    if (n / secs > 4) out.push(`FAIL caption: ${n} words in ${secs.toFixed(1)} s: ${q[1]}`);
  });
  return out;
};
