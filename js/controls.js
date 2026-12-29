// Tapping a place, and lowering the picture quality by itself when a machine is slow.
'use strict';
const $id = id => document.getElementById(id);
function makeTap(o) {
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
  const onTable = p => p.x > TABLE.x0 && p.x < TABLE.x1 && p.z > TABLE.z0 && p.z < TABLE.z1;
  function groundAt(cx, cy) {
    const b = el.getBoundingClientRect(),
      p = new THREE.Vector3();
    ray.setFromCamera({ x: ((cx - b.left) / b.width) * 2 - 1, y: 1 - ((cy - b.top) / b.height) * 2 }, camera);
    for (let d = 2; d < 700; d += 0.5) {
      ray.ray.at(d, p);
      if (onTable(p) && p.y <= groundY(p.x, p.z)) return p;
    }
    return null;
  }
  function nameAt(x, z) {
    let best = null,
      s = 1;
    for (const [a, b, R, n] of PLACES) {
      const d = Math.hypot(a - x, b - z) / R;
      if (d < s) {
        s = d;
        best = n;
      }
    }
    return best || (roadDist(x, z) < 5.5 ? 'Emmitsburg Road' : null);
  }
  function unitAt(x, z) {
    const q = {};
    let best = null,
      s = 2.2;
    for (const m of army.men) {
      manAt(m, o.clock(), q);
      const d = Math.hypot(q.x - x, q.z - z);
      if (d < s) {
        s = d;
        best = m.unit;
      }
    }
    return best && best.name;
  }
  function tap(cx, cy) {
    const p = groundAt(cx, cy);
    if (!p) return null;
    const n = (!o.test && unitAt(p.x, p.z)) || nameAt(p.x, p.z) || 'Open field';
    named = p.clone();
    named.y += 2.6;
    nameOff = performance.now() + 6000;
    tag.textContent = n;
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
  return { tap, placeTag };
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
  return { steps: STEPS.length, watch,
    pause: () => {
      rest = 1;
    },
    reach: () => reach,
    level: () => level,
  };
}
