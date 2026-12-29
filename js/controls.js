// Tapping a place, and lowering the picture quality by itself when a machine is slow.
'use strict';
const $id = id => document.getElementById(id);
function makeTap(o) {
  const proof = o.proof;
  const { el, camera, controls, army } = o,
    tag = $id('tag'),
    hint = $id('hint'),
    down = new Map(),
    ray = new THREE.Raycaster(),
    tp = new THREE.Vector3();
  let moved = false,
    named = null,
    nameOff = 0;
  const take = () => {
    o.take();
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
  el.addEventListener('wheel', take, { passive: true });
  setTimeout(() => hint.classList.add('gone'), 8000);
  addEventListener('pointermove', e => {
    const q = down.get(e.pointerId);
    if (q && !moved && Math.hypot(e.clientX - q[0], e.clientY - q[1]) > 6) {
      moved = true;
      take();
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
    for (const u of army.units)
      for (const w of u.wheels || []) {
        const d = Math.hypot(wheelsAt(w, o.clock(), q).x - x, q.z - z) * 0.8;
        if (d < s) {
          s = d;
          best = u;
        }
      }
    for (const m of army.men) {
      manAt(m, o.clock(), q);
      const d = Math.hypot(q.x - x, q.z - z);
      if (d < s) {
        s = d;
        best = m.unit;
      }
    }
    return best;
  }
  function tap(cx, cy) {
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
    if (u && u.about) tag.appendChild(document.createElement('small')).textContent = u.about;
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
