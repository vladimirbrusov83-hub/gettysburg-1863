// Tapping a place, and lowering the picture quality by itself when a machine is slow.
'use strict';
const $id = id => document.getElementById(id);
function makeTap(o) {
  const proof = o.proof;
  const { el, camera, controls } = o,
    tag = $id('tag'),
    hint = $id('hint'),
    down = new Map(),
    ray = new THREE.Raycaster(),
    tp = new THREE.Vector3();
  let moved = false,
    named = null,
    nameOff = 0;
  const take = slide => {
    o.take(slide === true); // slide: the right button moves the whole view sideways, so the story lets go
    hint.classList.add('gone');
  };
  el.addEventListener('pointerdown', e => {
    if (!down.size) moved = false;
    down.set(e.pointerId, [e.clientX, e.clientY]);
    if (down.size > 1) {
      moved = true;
      take();
    }
    o.menu(false);
  });
  el.addEventListener('wheel', () => take(), { passive: true });
  setTimeout(() => hint.classList.add('gone'), 8000);
  addEventListener('pointermove', e => {
    const q = down.get(e.pointerId);
    if (q && !moved && Math.hypot(e.clientX - q[0], e.clientY - q[1]) > 6) {
      moved = true;
      take(!!(e.buttons & 2));
    }
  });
  addEventListener('pointercancel', e => down.delete(e.pointerId));
  addEventListener('pointerup', e => {
    if (down.delete(e.pointerId) && !moved && !e.button) tap(e.clientX, e.clientY);
  });
  function groundAt(cx, cy, bare) {
    // bare: look through roofs and treetops to the ground itself
    const b = el.getBoundingClientRect(),
      p = new THREE.Vector3();
    ray.setFromCamera({ x: ((cx - b.left) / b.width) * 2 - 1, y: 1 - ((cy - b.top) / b.height) * 2 }, camera);
    for (let d = 2; d < 4500; d += 0.4 + d * 0.002) {
      ray.ray.at(d, p);
      if (!onTable(p.x, p.z, 0)) continue;
      const h = p.y - groundY(p.x, p.z);
      if (h > 16) continue;
      if (h <= 0) return p;
      if (bare) continue;
      const b = BUILT.find(q => (q.h || STYLE[q.style].h || 7) + 2 > h && insideBox(p.x, p.z, q, 0)); // a tap can land on a wall or a roof, or on the treetops
      if (b) return new THREE.Vector3(b.x, groundY(b.x, b.z), b.z);
      if (h < 6.5 && inWood(p.x, p.z) && WOODTREES.some(q => Math.hypot(q[0] - p.x, q[1] - p.z) < 2.4)) return p.setY(p.y - h);
    }
    return null;
  }
  function nameAt(x, z) {
    const b = BUILT.find(q => insideBox(x, z, q, 1.2));
    if (b) return b.name;
    let best = null,
      s = 0.5;
    const near = (n, d) => {
      if (d < s) {
        s = d;
        best = n;
      }
    }; // the closest named thing wins; small things beat the hill they stand on
    for (const [a, c, R, n] of PLACES) if (R < 12 && (proof || !/battery/.test(n))) near(n, Math.hypot(a - x, c - z) / R / 2);
    if (best) return best;
    const w = onRoad(x, z, 1.5),
      f = FARMS.find(q => Math.hypot(q[2] - x, q[3] - z) < 13),
      o = ORCHARDS.find(q => Math.abs(x - q[1]) < q[3] + 2 && Math.abs(z - q[2]) < q[4] + 2),
      t = STREAMS.find(q => lineDist(x, z, q.pts) < 3.5);
    if (w || o || t || f) return (w || {}).name || (o || t || {})[o ? 0 : 'name'] || f[0];
    if (lineDist(x, z, RAILBED.pts) < 4) return RAILBED.name;
    const g = FIELDS.find(q => q[2] && Math.hypot(x - (q[1][0][0] + q[1][2][0]) / 2, z - (q[1][0][1] + q[1][2][1]) / 2) < 24),
      wood = inWood(x, z);
    if (g || wood) return g ? g[2] : wood[0];
    s = 1;
    for (const [a, c, R, n] of PLACES) near(n, Math.hypot(a - x, c - z) / R);
    return best;
  }
  function unitAt(x, z) {
    const q = {};
    let best = null,
      s = 2.2 + camera.position.distanceTo(tp.set(x, 0, z)) * 0.012;
    for (const u of o.army.units)
      for (const w of u.wheels || []) {
        const d = Math.hypot(wheelsAt(w, o.clock(), q).x - x, q.z - z) * 0.8;
        if (d < s) {
          s = d;
          best = u;
        }
      }
    for (const m of o.army.men) {
      manAt(m, o.clock(), q);
      const d = Math.hypot(q.x - x, q.z - z);
      if (d < s) {
        s = d;
        best = m.who ? EXPLORE.find(e => e.id === m.who) : m.unit;
      }
    }
    return best;
  }
  function tap(cx, cy) {
    if (o.standing && o.standing()) return null; // in a commander's place a tap goes nowhere
    let p = groundAt(cx, cy);
    const g = p && inWood(p.x, p.z) && groundAt(cx, cy, true);
    if (g && unitAt(g.x, g.z)) p = g; // soldiers seen between trees win over the wood
    if (!p) return null;
    const u = !o.test && !o.place && unitAt(p.x, p.z),
      n = u ? u.name : nameAt(p.x, p.z) || 'Open field';
    named = p.clone();
    named.y += 2.6;
    nameOff = performance.now() + 6000;
    tag.textContent = n;
    if (u && (u.about || u.line)) tag.appendChild(document.createElement('small')).textContent = u.about || u.line;
    tag.hidden = false;
    hint.classList.add('gone');
    const d = camera.position.clone().sub(controls.target),
      far = Math.min(d.length(), o.tall() ? 46 : 38);
    d.y = Math.max(d.y, d.length() * 0.3);
    d.setLength(far);
    o.goTo({ pos: p.clone().add(d), tgt: p });
    return n;
  }
  function placeTag() {
    if (!named) return;
    if (performance.now() > nameOff) {
      named = null;
      tag.hidden = true;
      return;
    }
    tp.copy(named).project(camera);
    const w = tag.offsetWidth;
    tag.style.transform = `translate(${clamp(((tp.x + 1) / 2) * innerWidth - w / 2, 8, innerWidth - w - 8)}px,${clamp(((1 - tp.y) / 2) * innerHeight - 40, 70, innerHeight - 60)}px)`;
  }
  return { tap, placeTag, nameAt };
}
function makeTurn(camera, controls) {
  // the viewer's own turn, tilt and zoom round whatever the story's camera looks at; the story goes on underneath
  const was = { p: new THREE.Vector3(), t: new THREE.Vector3() },
    a = new THREE.Spherical(),
    b = new THREE.Spherical(),
    v = new THREE.Vector3(),
    me = { yaw: 0, tilt: 0, zoom: 0, lift: 0 };
  const round = (s, p, t) => s.setFromVector3(v.copy(p).sub(t));
  const wrap = q => q - TAU * Math.round(q / TAU);
  function learn(p, t, w) {
    // what the fingers have changed since the camera stood at p and looked at t
    round(a, p, t);
    round(b, camera.position, controls.target);
    const y = wrap(b.theta - a.theta),
      h = b.phi - a.phi,
      z = Math.log(b.radius / a.radius);
    if (Math.abs(y) + Math.abs(h) + Math.abs(z) < 1e-5) return;
    me.yaw += y * w;
    me.tilt += h * w;
    me.zoom += z * w;
  }
  function room(p, t) {
    // how much higher the camera must stand to be clear of hills, trees and houses, and to see past those close to it
    let up = 0;
    for (const k of [0, 0.12, 0.25, 0.4, 0.6, 0.75, 0.86]) {
      const x = lerp(p.x, t.x, k),
        z = lerp(p.z, t.z, k),
        y = lerp(p.y, t.y, k);
      let top = groundY(x, z) + (k ? 1.5 : 6);
      if (k < 0.5) {
        for (const L of [WOODTREES, TREES]) for (const q of L) if (Math.abs(q[0] - x) < 5 && Math.abs(q[1] - z) < 5) top = Math.max(top, groundY(q[0], q[1]) + (q[2] || 8) + 1.5);
        if (houseAt(x, z, 2)) top = Math.max(top, groundY(x, z) + 13);
      }
      up = Math.max(up, (top - y) / (1 - k));
    }
    return Math.min(up, 60);
  }
  return {
    me,
    reset: () => Object.assign(me, { yaw: 0, tilt: 0, zoom: 0, lift: 0 }),
    before: w => learn(was.p, was.t, w), // drags move the camera between two frames
    after: () => {
      was.p.copy(camera.position);
      was.t.copy(controls.target);
    },
    settle(w, dt) {
      // the story's camera stands where it wants to; the controls add what is left of the last push; then the viewer's turn is laid over it
      const p = camera.position.clone(),
        t = controls.target.clone();
      controls.update();
      learn(p, t, w);
      controls.target.copy(t);
      camera.position.copy(p);
      if (w >= 1) me.yaw = wrap(me.yaw);
      const mine = Math.min(1, (Math.abs(me.yaw) + Math.abs(me.tilt) + Math.abs(me.zoom)) * 4) * w;
      if (mine > 0) {
        round(a, p, t);
        me.tilt = clamp(a.phi + me.tilt, Math.min(0.12, a.phi), Math.max(1.45, a.phi)) - a.phi;
        me.zoom = clamp(me.zoom, Math.log(12 / a.radius), Math.log(4));
        a.theta += me.yaw * w;
        a.phi += me.tilt * w;
        a.radius *= Math.exp(me.zoom * w);
        camera.position.copy(t).add(v.setFromSpherical(a));
        me.lift += (room(camera.position, t) - me.lift) * (1 - Math.exp(-dt * 2.5));
        camera.position.y += me.lift * mine;
      } else me.lift = 0;
      camera.lookAt(t);
    },
  };
}
function makeQuality(o) {
  const { renderer, L, look, smoke } = o,
    KEY = 'gettysburg-quality';
  let slow = 0,
    level = 0,
    rest = 1.5,
    reach = o.small ? 70 : 125,
    ratio = o.ratio;
  const setRatio = r => {
    ratio = Math.min(ratio, r);
    renderer.setPixelRatio(ratio);
    o.fit();
  };
  const sunMap = (w, h) => {
    const s = L.sun.shadow;
    if (w >= s.mapSize.x) return;
    s.mapSize.set(w, h);
    if (s.map) {
      s.map.dispose();
      s.map = null;
    }
    s.needsUpdate = true;
  };
  const STEPS = [
    () => {
      setRatio(1.25);
      reach *= 0.75;
      if (look) look.aoLight();
    },
    () => {
      setRatio(1);
      sunMap(2048, 1024);
      smoke.thin(0.7);
    },
    () => {
      reach *= 0.6;
      if (look) look.ao(false);
    },
    () => {
      setRatio(0.85);
      smoke.thin(0.5);
    },
    () => {
      setRatio(0.7);
      sunMap(1024, 512);
      reach *= 0.5;
    },
    () => setRatio(0.55),
  ];
  const save = () => {
    try {
      localStorage.setItem(KEY, level);
    } catch (e) {}
  };
  if (!o.fixed) {
    let was = 0;
    try {
      was = +localStorage.getItem(KEY) || 0;
    } catch (e) {}
    while (level < Math.min(was - 1, STEPS.length)) STEPS[level++]();
  } // start one step better than last time
  function watch(raw, dt, playing) {
    if (rest > 0) {
      rest -= dt;
      return;
    }
    slow = raw > (level < 3 ? 0.026 : 0.037) ? slow + Math.min(raw, 0.4) : Math.max(0, slow - raw * 0.7);
    if (!o.fixed && playing && slow > 1.2 && level < STEPS.length) {
      STEPS[level++]();
      slow = 0;
      rest = 0.8;
      save();
    }
  }
  return {
    steps: STEPS.length,
    watch,
    pause: () => {
      rest = 1;
    },
    reach: () => reach,
    level: () => level,
  };
}
