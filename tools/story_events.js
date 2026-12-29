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
  SCENES.forEach((s, i) => {
    cast(s.id);
    __g.units
      .filter(u => u.moved > 6 && /^(gil1|hay|ave|carr|2ma|27in|2ms|6wi|20me|15al|140ny|1[378]ms|21ms)/.test(u.id))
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
  // the camera: a drag lets go of the story, the button and the scene numbers take it back
  const el = __g.renderer.domElement,
    b = document.getElementById('bTour'),
    marks = document.querySelectorAll('#marks button');
  const ev = (type, x) => el.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: x, clientY: 300, bubbles: true, button: 0, buttons: 1 }));
  b.click();
  if (!__g.following() || !b.hidden) out.push('FAIL story: the button does not take the camera back');
  ev('pointerdown', 300);
  ev('pointermove', 360);
  ev('pointerup', 360);
  if (__g.following() || b.hidden) out.push('FAIL story: a drag does not let go of the story');
  marks[2].click();
  if (!__g.following() || sceneAt(__g.clock()) !== 4) out.push('FAIL story: scene number 3 does not lead to scene 3');
  if (marks.length !== 5) out.push('FAIL story: ' + marks.length + ' scene numbers');
  if (!out.length) out.push('taps, dragging and scene numbers work');
  return out;
};
