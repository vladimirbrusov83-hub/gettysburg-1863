// "Explore": the button, the list's comings and goings, the card and the camera. Content: explore-data.js; list and markers: explore-people.js;
// drawings on the ground: explore-ground.js
'use strict';
function makeExplore(o) {
  // o: what main.js lends (camera, clock, buttons). Nothing here runs or draws until the button is pressed
  const $ = id => document.getElementById(id),
    make = xmake,
    HOME = SCENES.find(s => s.id === 'charge'),
    btn = $('bExplore'),
    list = $('xlist'),
    again = $('xpeople'), // brings the list back
    card = $('xcard'),
    ground = makeExploreGround(o.scene);
  let on = false,
    here = null, // is the charge on the table
    wanted = false, // the viewer wants the list
    open = null, // the entry whose card is open
    before = null, // how the story stood before the first card opened
    held = 0, // the clock while a card is open
    landing = 0; // when the camera arrives
  const compact = () => innerWidth < 1100, // list and card share one place
    sheet = () => innerWidth <= 640 && innerHeight > innerWidth;
  const people = makeExplorePeople({
    camera: o.camera,
    units: o.units,
    clock: () => o.clock() - HOME.from,
    here: () => o.sceneNow() === HOME,
    pick: show,
    zoom,
    back: () => goThere(open),
  });
  btn.hidden = false;

  // ---------- list ----------
  function fillList() {
    const head = make('div', 'xhead'),
      x = make('button', 'xclose', '×');
    x.setAttribute('aria-label', 'Close the list');
    x.onclick = () => {
      wanted = false;
      layout();
      again.focus({ preventScroll: true });
    };
    const h = make('h2', '', 'Pickett’s Charge'),
      go = make('button', 'xgo', 'Go to Pickett’s Charge');
    h.id = 'xlistname';
    go.onclick = () => {
      o.toScene(HOME);
      if (compact()) wanted = false;
      (wanted ? btn : again).focus({ preventScroll: true });
      layout();
      if (!wanted) again.focus({ preventScroll: true });
    };
    head.append(h, x);
    list.append(head, go);
    people.fill(list);
  }
  function layout() {
    // what is showing: the list, the button that brings it back, the card. On a phone they lie over the controls, which then cannot be reached
    list.hidden = !(on && wanted && !(open && (compact() || open.kind === 'view')));
    again.hidden = !on || !list.hidden || !!open;
    card.hidden = !open;
    const over = sheet() && (!list.hidden || !!open);
    for (const k of ['.bar', '.clock']) document.querySelector(k).inert = over;
  }
  function turnOn(want) {
    if (!want) hide(true);
    on = wanted = want;
    here = null;
    btn.setAttribute('aria-pressed', on);
    if (on && !people.items.size) {
      fillList();
      people.build();
    }
    if (!on) people.hide();
    o.menu(false);
    layout();
    tick();
  }
  btn.onclick = () => turnOn(!on);
  again.onclick = () => {
    wanted = true;
    layout();
    list.querySelector('.xclose').focus({ preventScroll: true });
  };

  // ---------- the card ----------
  function fill(e) {
    card.textContent = '';
    const add = (tag, cls, text, to = card) => (text ? to.appendChild(make(tag, cls, text)) : null),
      x = add('button', 'xclose', '×');
    x.setAttribute('aria-label', 'Close and go back to the battle');
    x.onclick = () => hide(true);
    if (e.pic) {
      const im = card.appendChild(make('figure')).appendChild(make('img'));
      im.alt = e.pic.alt;
      im.src = e.pic.file;
    }
    const h = add('h2', '', e.name);
    h.id = 'xname';
    h.tabIndex = -1;
    add('p', 'xrole', e.side ? `${e.side}. ${e.role}` : e.role);
    add('p', 'xday', e.day || e.place);
    add('blockquote', '', e.quote);
    add('p', '', e.text);
    if (e.steps) steps(e, add);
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
    const foot = card.appendChild(make('div', 'xfoot')),
      n = EXPLORE.length;
    [['‹ Previous', -1], ['Next ›', 1]].forEach(([word, d]) => {
      const to = EXPLORE[(EXPLORE.indexOf(e) + d + n) % n],
        b = add('button', '', word, foot);
      b.setAttribute('aria-label', `${d < 0 ? 'Previous' : 'Next'}: ${to.name}`);
      b.onclick = () => show(to);
    });
    card.scrollTop = 0;
    return h;
  }
  function steps(e, add) {
    // the tactics view: one drawing and one sentence at a time
    const say = card.appendChild(make('p', 'xsay')),
      row = card.appendChild(make('div', 'xsteps')),
      back = add('button', '', 'Back', row),
      count = row.appendChild(make('span')),
      next = add('button', '', 'Next step', row);
    let step = 0;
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
      ground.wipe();
      e.steps.slice(0, step + 1).forEach(k => k.draw.forEach(ground.draw));
    };
    back.onclick = () => turnTo(step - 1);
    next.onclick = () => turnTo(step + 1);
    turnTo(0);
  }

  // ---------- camera ----------
  function fly(pos, tgt, whole) {
    // the place looked at lands in the middle of what card and list leave free
    const far = pos.distanceTo(tgt),
      half = Math.tan((o.camera.fov * PI) / 360),
      m = people.middle(),
      side = tgt.clone().sub(pos).setY(0).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), -PI / 2);
    side.multiplyScalar(far * half * o.camera.aspect * (1 - (2 * m.x) / innerWidth));
    pos.add(side);
    tgt.add(side);
    const up = (innerHeight < 480 ? 0.47 : 0.4) - m.y / innerHeight - 0.05;
    if (whole && sheet()) tgt.y -= far * half * 0.62; // the whole field above the card
    else if (up > 0) tgt.y -= far * half * 2 * up * 1.25;
    landing = performance.now() + 1900;
    o.goTo({ pos, tgt });
  }
  function goThere(e) {
    const pos = new THREE.Vector3(),
      tgt = new THREE.Vector3();
    if (e.camera) {
      const c = e.camera[o.tall() ? 'tall' : 'wide'];
      tgt.set(...c.tgt);
      const back = sheet() ? clamp(1000 / innerHeight, 1, 1.7) : clamp(860 / innerHeight, 1, 1.5); // low screens stand further back
      pos.set(...c.pos).sub(tgt).multiplyScalar(back).add(tgt);
      return fly(pos, tgt, true);
    }
    const p = people.placeOf(e);
    stand(p, p.r > 3 ? 42 : 31);
  }
  function stand(p, far) {
    // from the south-east and above, whoever it is
    const tgt = new THREE.Vector3(p.x, p.y + 1.5, p.z),
      pos = new THREE.Vector3(0.66, 0.6, 0.5).normalize().multiplyScalar(far).add(tgt);
    fly(pos, tgt);
  }
  function zoom(places) {
    // so near that the closest two of the group stand apart
    let gap = 1e9;
    const mid = { x: 0, y: 0, z: 0 };
    places.forEach((p, i) => {
      for (const k in mid) mid[k] += p[k] / places.length;
      places.slice(i + 1).forEach(q => (gap = Math.min(gap, Math.hypot(p.x - q.x, p.z - q.z))));
    });
    o.setPlay(false);
    if (open) held = o.clock();
    stand(mid, clamp((gap * 0.55 * innerHeight) / (2 * Math.tan((o.camera.fov * PI) / 360) * 80), 18, 90));
  }

  function show(e, stay) {
    // stay: he was tapped on the field, so the clock stands still where it is; from the list it goes to his moment
    before = before || { play: o.playing(), follow: o.following() };
    o.setPlay(false);
    ground.wipe();
    if (stay !== true) o.seek(HOME.from + e.at);
    held = o.clock();
    open = e;
    if (compact()) wanted = false;
    const h = fill(e);
    layout();
    const p = people.placeOf(e);
    if (p && p.r) ground.ring(p.x, p.z, p.r);
    goThere(e);
    h.focus({ preventScroll: true });
    tick();
  }
  function hide(back) {
    // back: the battle goes on from this moment, if it was going on before. Not so when the viewer has already moved it on
    if (!open) return;
    const e = open,
      was = before;
    open = before = null;
    ground.wipe();
    card.textContent = '';
    layout();
    if (!back) return;
    if (was.follow) o.setFollow(true);
    if (was.play) o.setPlay(true);
    o.redraw();
    (list.hidden ? again : people.items.get(e)).focus({ preventScroll: true });
  }
  addEventListener('resize', layout);
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (open) hide(true);
    else if (!list.hidden && compact()) list.querySelector('.xclose').click();
  });

  function tick() {
    // once a frame, after the camera
    if (!on) return;
    if (open && (o.playing() || o.following() || Math.abs(o.clock() - held) > 0.01)) hide(false); // the viewer has moved the story on
    const now = o.sceneNow() === HOME;
    if (now !== here) {
      here = now;
      list.querySelector('.xgo').hidden = here;
    }
    people.tick(open, performance.now() < landing);
  }
  return { tick, show, hide, turnOn, zoom, people, open: () => open, drawn: ground.drawn, halo: ground.halo };
}
