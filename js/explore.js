// "Explore": numbered pins in Pickett's Charge, the card they open and the drawings on the ground. All content is in explore-data.js.
'use strict';
function makeExplore(o) {
  // o: what main.js lends (camera, clock, buttons). Nothing here runs or draws until the button is pressed
  const $ = id => document.getElementById(id),
    make = (tag, cls, text) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text) e.textContent = text;
      return e;
    },
    HOME = SCENES.find(s => s.id === 'charge'),
    INK = { sand: 0xe6bd6a, blue: 0x4f8fd0, green: 0x3f9f8c },
    btn = $('bExplore'),
    panel = $('xpanel'),
    card = $('xcard'),
    pins = [],
    drawn = [],
    v = new THREE.Vector3(),
    q = {};
  let on = false,
    here = null, // is the charge on the table
    open = null, // the entry whose card is open
    before = null, // how the story stood before the first card opened
    held = 0, // the clock while a card is open
    step = 0,
    units = null,
    spots = [];
  const small = () => innerWidth <= 640 && innerHeight > innerWidth;
  btn.hidden = false;

  // ---------- pins ----------
  function placeOf(e) {
    // where an entry stands now: with its regiment, or on its own spot
    if (units !== o.units()) {
      units = o.units();
      spots = EXPLORE.map(k => units.find(u => u.id === k.on));
    }
    const u = spots[EXPLORE.indexOf(e)],
      by = e.by || [0, 0];
    let [x, z] = e.at || [0, 0];
    if (u && u.men.length) {
      manAt(u.men[u.men.length >> 1], o.clock() - HOME.from, q);
      [x, z] = [q.x, q.z];
    } else if (u && u.wheels) {
      wheelsAt(u.wheels[0], o.clock() - HOME.from, q);
      [x, z] = [q.x, q.z];
    } else if (!e.at) return null;
    return v.set(x + by[0], groundY(x + by[0], z + by[1]), z + by[1]);
  }
  function makePins() {
    EXPLORE.forEach((e, i) => {
      const b = make('button', 'xpin ' + e.kind, String(i + 1));
      b.setAttribute('aria-label', `${i + 1}: ${e.name}`);
      b.title = e.name;
      b.hidden = true;
      b.onclick = () => show(e);
      $('xpins').appendChild(b);
      pins.push(b);
    });
  }
  function movePins() {
    const low = document.querySelector('.clock').offsetTop - 6,
      high = btn.offsetTop + 90,
      put = [];
    EXPLORE.forEach((e, i) => {
      const b = pins[i],
        p = here && (!open || (open === e && e.kind !== 'view')) && placeOf(e);
      let x = 0,
        y = 0,
        seen = !!p;
      if (p) {
        p.y += 4.5;
        p.project(o.camera);
        x = ((p.x + 1) / 2) * innerWidth;
        y = ((1 - p.y) / 2) * innerHeight;
        for (let k = 0; k < 9; k++) if (put.some(c => Math.abs(c[0] - x) < 44 && Math.abs(c[1] - y) < 44)) y -= 45; // no two pins on top of each other
        seen = p.z < 1 && x > 22 && x < innerWidth - 22 && y > (open ? 64 : high) && (!!open || y < low);
      }
      if (seen) {
        put.push([x, y]);
        b.style.transform = `translate(${(x - 18).toFixed(1)}px,${(y - 44).toFixed(1)}px)`;
      }
      if (b.hidden !== seen) return;
      if (!seen && b === document.activeElement) btn.focus({ preventScroll: true }); // the keyboard keeps its place
      b.hidden = !seen;
    });
  }

  // ---------- the panel under the button ----------
  function fillPanel() {
    const typing = panel.contains(document.activeElement);
    panel.textContent = '';
    if (typing) btn.focus({ preventScroll: true });
    if (!here) {
      const b = make('button', '', 'Go to Pickett’s Charge');
      b.onclick = () => o.toScene(HOME);
      panel.appendChild(b);
      return;
    }
    const d = make('details'),
      list = make('ol');
    d.appendChild(make('summary', '', `All ${EXPLORE.length} pins`));
    EXPLORE.forEach(e => {
      const b = make('button', '', e.name);
      b.onclick = () => show(e);
      list.appendChild(make('li')).appendChild(b);
    });
    d.appendChild(list);
    panel.appendChild(d);
  }
  function turnOn(want) {
    if (!want) hide(true);
    on = want;
    here = null;
    btn.setAttribute('aria-pressed', on);
    panel.hidden = !on;
    if (on && !pins.length) makePins();
    if (!on) pins.forEach(b => (b.hidden = true));
    o.menu(false);
    tick();
  }
  btn.onclick = () => turnOn(!on);

  // ---------- the card ----------
  function fill(e) {
    card.textContent = '';
    const add = (tag, cls, text, to = card) => (text ? to.appendChild(make(tag, cls, text)) : null),
      x = add('button', 'xclose', '×');
    x.setAttribute('aria-label', 'Close and go back to the battle');
    x.onclick = () => hide(true);
    if (e.pic) {
      const f = card.appendChild(make('figure')),
        im = f.appendChild(make('img'));
      im.alt = e.pic.alt;
      im.src = e.pic.file;
    }
    const h = add('h2', '', e.name);
    h.id = 'xname';
    h.tabIndex = -1;
    add('p', 'xrole', e.role);
    if (e.day) add('p', 'xday', e.day);
    add('blockquote', '', e.quote);
    add('p', '', e.text);
    if (e.steps) {
      const say = card.appendChild(make('p', 'xsay')),
        row = card.appendChild(make('div', 'xsteps')),
        back = add('button', '', 'Back', row),
        count = row.appendChild(make('span')),
        next = add('button', '', 'Next', row);
      say.setAttribute('aria-live', 'polite');
      const turnTo = n => {
        step = clamp(n, 0, e.steps.length - 1);
        const s = e.steps[step];
        say.textContent = s.say;
        count.textContent = `${step + 1} of ${e.steps.length}`;
        back.setAttribute('aria-disabled', step === 0);
        next.setAttribute('aria-disabled', step === e.steps.length - 1);
        held = HOME.from + s.when;
        o.seek(held);
        wipe();
        e.steps.slice(0, step + 1).forEach(k => k.draw.forEach(draw));
      };
      back.onclick = () => turnTo(step - 1);
      next.onclick = () => turnTo(step + 1);
      turnTo(0);
    }
    add('p', 'xnote', e.note);
    if (e.after) {
      add('h3', '', 'What happened after');
      add('p', '', e.after);
    }
    const s = add('p', 'xsource', e.sources.length > 1 ? 'Sources: ' : 'Source: ');
    e.sources.forEach((w, i) => {
      if (i) s.append(' · ');
      const a = add('a', '', w.label, s);
      a.href = w.url;
      a.target = '_blank';
      a.rel = 'noopener';
    });
    if (e.pic) add('p', 'xsource', 'Picture: ' + e.pic.credit);
    card.scrollTop = 0;
    return h;
  }
  function lookAt(e) {
    // the camera goes there, and the place lands in the part of the screen the card leaves free
    const r = card.getBoundingClientRect(),
      half = Math.tan((o.camera.fov * PI) / 360),
      pos = new THREE.Vector3(),
      tgt = new THREE.Vector3();
    if (e.camera) {
      const c = e.camera[o.tall() ? 'tall' : 'wide'];
      pos.set(...c.pos);
      tgt.set(...c.tgt);
      pos.sub(tgt).multiplyScalar(clamp(860 / innerHeight, 1, 1.5)).add(tgt); // low screens stand further back
    } else {
      const p = placeOf(e).clone(),
        d = o.camera.position.clone().sub(p).setY(0);
      if (d.length() < 1) d.set(1, 0, 1);
      tgt.copy(p).setY(p.y + 2);
      pos.copy(tgt).add(d.setLength(o.tall() ? 31 : 28)).setY(tgt.y + 19);
    }
    const far = pos.distanceTo(tgt);
    if (small()) tgt.y -= far * half * (r.height / innerHeight) * (e.camera ? 1.1 : 0.62);
    else {
      const side = tgt.clone().sub(pos).setY(0).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), -PI / 2);
      side.multiplyScalar(far * half * o.camera.aspect * (r.width / innerWidth));
      pos.add(side);
      tgt.add(side);
    }
    o.goTo({ pos, tgt });
  }
  function show(e) {
    if (!before) before = { play: o.playing(), follow: o.following(), clock: o.clock() };
    else {
      wipe();
      o.seek(before.clock);
    }
    o.setPlay(false);
    held = o.clock();
    open = e;
    card.hidden = false;
    panel.hidden = true;
    const h = fill(e);
    cover();
    lookAt(e);
    movePins();
    h.focus({ preventScroll: true });
  }
  function hide(back) {
    // back: the story goes on as it was. Not so when the viewer has already moved it on
    if (!open) return;
    const e = open,
      was = before;
    open = before = null;
    wipe();
    card.hidden = true;
    card.textContent = '';
    panel.hidden = !on;
    cover();
    if (back) {
      o.seek(was.clock);
      if (was.follow) o.setFollow(true);
      if (was.play) o.setPlay(true);
      movePins();
      const b = pins[EXPLORE.indexOf(e)];
      (b.hidden ? btn : b).focus({ preventScroll: true });
    }
  }
  function cover() {
    // on a phone the card lies over the controls, so they cannot be reached until it closes
    for (const k of ['.bar', '.clock']) document.querySelector(k).inert = !!open && small();
  }
  addEventListener('resize', cover);
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && open) hide(true);
  });

  // ---------- drawings on the ground ----------
  function draw(s) {
    const P = [],
      I = [],
      put = (x, z) => P.push(x, groundY(x, z) + 0.7, z),
      quads = (n, m) => {
        for (let i = 0; i < n; i++) for (let j = 0, a = i * (m + 1); j < m; j++, a++) I.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1);
      };
    if (s.area) {
      const [a, b, c, d] = s.area,
        N = 64;
      for (let i = 0; i <= N; i++)
        for (let j = 0; j <= N; j++) {
          const at = k => lerp(lerp(a[k], b[k], i / N), lerp(d[k], c[k], i / N), j / N);
          put(at(0), at(1));
        }
      quads(N, N);
    } else {
      // a band along the points, a step every 2 m; an arrow ends in a point
      const pts = (s.line || s.arrow).map(p => new THREE.Vector3(p[0], 0, p[1])),
        way = new THREE.CurvePath(),
        w = s.width / 2,
        head = s.arrow ? s.width * 1.7 : 0;
      pts.slice(1).forEach((p, i) => way.add(new THREE.LineCurve3(pts[i], p)));
      const len = way.getLength(),
        n = Math.ceil(len / 2),
        rows = [];
      for (let i = 0; i <= n; i++) rows.push([((len - head) * i) / n, w]);
      if (head) for (let i = 0; i <= 6; i++) rows.push([len - head + (head * i) / 6, w * 2.2 * (1 - i / 6)]);
      for (const [d, r] of rows) {
        const p = way.getPoint(Math.min(d / len, 1)),
          t = way.getPoint(Math.min((d + 2) / len, 1)).sub(way.getPoint(Math.max((d - 2) / len, 0))).normalize();
        for (let j = -2; j <= 2; j++) put(p.x - (t.z * r * j) / 2, p.z + (t.x * r * j) / 2);
      }
      quads(rows.length - 1, 4);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    const m = new THREE.Mesh(
      g,
      new THREE.MeshBasicMaterial({
        color: INK[s.color], transparent: true, opacity: s.area ? 0.34 : 0.82, side: THREE.DoubleSide, depthWrite: false, fog: false,
      }), // prettier-ignore
    );
    m.name = 'explore';
    m.renderOrder = 5 + drawn.length;
    drawn.push(m);
    o.scene.add(m);
  }
  function wipe() {
    drawn.splice(0).forEach(m => {
      o.scene.remove(m);
      m.geometry.dispose();
      m.material.dispose();
    });
  }

  function tick() {
    // once a frame, after the camera
    if (!on) return;
    if (open && (o.playing() || o.following() || Math.abs(o.clock() - held) > 0.01)) hide(false); // the viewer has moved the story on
    const now = o.sceneNow() === HOME;
    if (now !== here) {
      here = now;
      fillPanel();
    }
    movePins();
  }
  return { tick, show, hide, turnOn, open: () => open, drawn };
}
