// "Explore": standing in a commander's place. The camera at his eyes, looking round with a drag, field glasses,
// and the picture from above that shades what he could not see. Content: explore-stand.js
'use strict';
function makeStand(v, o) {
  // o: camera, controls, tall, calm, back (the view before). A state that main.js moves on once a frame
  const eye = new THREE.Vector3(v.x, groundY(v.x, v.z) + v.up, v.z),
    p0 = o.camera.position.clone(),
    t0 = o.controls.target.clone(),
    z0 = o.camera.zoom,
    tgt = new THREE.Vector3();
  const me = {
    back: o.back,
    yaw: (v.face * PI) / 180,
    tilt: o.tall() ? -0.17 : -0.02, // on a phone the card covers the lower half: the horizon stands higher
    glass: 1,
    lens: 1,
    u: o.calm ? 1 : 0,
    turn(dx, dy) {
      const k = (o.camera.fov * PI) / 180 / o.camera.zoom / innerHeight;
      me.yaw -= dx * k;
      me.tilt = clamp(me.tilt + dy * k, -0.6, 0.4);
    },
    zoom: k => (me.glass = clamp(me.glass * k, 1, 6)),
    step(dt) {
      // on the way there at first; then his eyes. True while the picture still changes by itself
      me.u = Math.min(1, me.u + dt / 1.9);
      me.lens = o.calm ? me.glass : lerp(me.glass, me.lens, Math.exp(-dt * 6));
      const k = smooth(me.u),
        c = Math.cos(me.tilt) * 30;
      tgt.set(eye.x + Math.sin(me.yaw) * c, eye.y + Math.sin(me.tilt) * 30, eye.z - Math.cos(me.yaw) * c);
      o.camera.position.lerpVectors(p0, eye, k);
      o.controls.target.lerpVectors(t0, tgt, k);
      o.camera.zoom = lerp(z0, (o.tall() ? 0.7 : 0.68) * me.lens, k);
      o.camera.lookAt(o.controls.target);
      return me.u < 1 || Math.abs(me.lens - me.glass) > 0.002;
    },
  };
  return me;
}
function lookAround(el, stand) {
  // a drag turns his head, a pinch or the wheel lifts the field glasses, the arrow keys turn too
  const at = new Map();
  let gap = 0;
  const wide = () => {
    const [a, b] = [...at.values()];
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  };
  el.addEventListener('pointerdown', e => {
    at.set(e.pointerId, [e.clientX, e.clientY]);
    if (at.size === 2) gap = wide();
  });
  addEventListener('pointermove', e => {
    const q = at.get(e.pointerId),
      s = stand();
    if (!q) return;
    const [dx, dy] = [e.clientX - q[0], e.clientY - q[1]];
    at.set(e.pointerId, [e.clientX, e.clientY]);
    if (!s) return;
    if (at.size === 1) s.turn(dx, dy);
    else if (at.size === 2) {
      const g = wide();
      if (gap) s.zoom(g / gap);
      gap = g;
    }
  });
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => at.delete(e.pointerId));
  el.addEventListener('wheel', e => stand() && stand().zoom(Math.exp(-e.deltaY * 0.0016)), { passive: true });
  addEventListener('keydown', e => {
    const s = stand(),
      d = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 25], ArrowDown: [0, -25] }[e.key];
    if (s && d && e.target.id !== 'time') {
      s.turn(...d);
      e.preventDefault();
    }
  });
}
function makeExploreLookout(o) {
  let e = null, // the place he stands in
    from = 0, // when the battle begins to move
    above = false, // the picture from above is showing
    run = false, // the battle is moving
    glasses = null,
    watch = null,
    sheet = null,
    first = null;
  const press = (b, on) => b.setAttribute('aria-pressed', on);
  function open(entry, card) {
    e = entry;
    document.body.classList.add('xview', 'xstood');
    const row = card.appendChild(xmake('div', 'xgo')),
      add = (word, cls, fn) => {
        const b = row.appendChild(xmake('button', cls, word));
        b.onclick = fn;
        return b;
      };
    sheet = add('What he could not see', 'xmain', () => (above ? go() : rise()));
    glasses = add('Field glasses', '', () => {
      const s = o.standing();
      if (!s) return;
      s.glass = s.glass > 1.6 ? 1 : 3.4;
    });
    watch = add('Watch again', '', () => begin(0));
    first = card.appendChild(xmake('p', 'xkey', 'Drag to look around.'));
    card.appendChild(xmake('p', 'xhid', e.hid));
  }
  function begin(wait) {
    o.setPlay(false);
    o.seek(e.at);
    run = false;
    from = performance.now() + wait;
  }
  function go() {
    // down to his eyes
    above = false;
    o.ground.wipe();
    document.body.classList.add('xstood');
    sheet.textContent = 'What he could not see';
    first.textContent = 'Drag to look around.';
    glasses.hidden = watch.hidden = false;
    o.tactics.sign(e.signs);
    // on a phone held sideways the card covers the right half: he faces the middle of the left one
    const side = innerHeight < 480 && innerWidth > innerHeight ? Math.atan(0.3 * (innerWidth / innerHeight)) * (90 / PI) : 0;
    o.stand({ x: e.spot[0], z: e.spot[1], up: e.up, face: e.face + side });
    begin(2100);
  }
  function rise() {
    // up behind him: the ground he could not see lies in the dark
    const [x0, z0, x1, z1] = e.area;
    above = true;
    run = false;
    from = Infinity;
    o.setPlay(false);
    document.body.classList.remove('xstood');
    sheet.textContent = 'Back to his eyes';
    first.textContent = 'Dark ground was hidden from him.';
    glasses.hidden = watch.hidden = true;
    o.ground.shade(e.spot, e.real, e.area);
    o.ground.ring(...e.spot, 5);
    o.tactics.sign([[...e.spot, e.name.replace(/^What (.*?) (could see|saw)$/, '$1'), e.side === 'Union' ? 'blue' : 'red'], ...e.hidden]);
    o.frame({ camera: { turn: -e.face }, draw: [{ area: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] }], names: [] });
  }
  function leave(home) {
    // home: the camera goes back to where it was before
    if (!e) return;
    e = null;
    above = run = false;
    document.body.classList.remove('xview', 'xstood');
    const back = o.stand(null);
    if (home && back) o.stand.fly(back);
  }
  function over() {
    // the viewer has moved the story on by himself
    if (!e) return true;
    const t = o.clock();
    return o.following() || o.now().id !== e.scene || t < e.at - 0.2 || t > e.to + 1 || (!above && !o.standing());
  }
  function tick() {
    if (!e) return;
    if (!above && !run && performance.now() > from) {
      from = Infinity;
      run = true;
      o.setPlay(true);
    }
    if (run && o.clock() >= e.to) {
      run = false;
      o.setPlay(false);
    }
    const s = o.standing();
    if (s) press(glasses, s.glass > 1.6);
  }
  return { open, go, rise, leave, over, tick, above: () => above };
}
