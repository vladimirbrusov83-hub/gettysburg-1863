// "Explore": the button, the list's comings and goings, the card and the camera. Every scene has its own list.
// Content: explore-data.js, -data2, -steps and explore-SCENE.js; list and markers: explore-people.js;
// drawings on the ground: explore-ground.js; the tactics view: explore-tactics.js
'use strict';
function makeExplore(o) {
  // o: what main.js lends (camera, clock, buttons). Nothing here runs or draws until the button is pressed
  const $ = id => document.getElementById(id),
    make = xmake,
    btn = $('bExplore'),
    list = $('xlist'),
    again = $('xpeople'), // brings the list back
    card = $('xcard'),
    ground = makeExploreGround(o.scene);
  let on = false,
    here = null, // the scene whose list and markers are made
    mine = [], // its entries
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
    unitPlace: (e, t) => finder.placeOf(e, t),
    clock: () => o.clock() - o.sceneNow().from,
    here: () => o.sceneNow() === here,
    pick: show,
    zoom,
    back: () => goThere(open),
  });
  const tactics = makeExploreTactics({
    ground,
    camera: o.camera,
    walls: people.walls,
    redraw: o.redraw,
    calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
    fly: goThere,
    seek: t => {
      held = here.from + t;
      o.seek(held);
    },
  });
  const finder = makeExploreFind({ list, pick: show, units: o.units });
  const lookout = makeExploreLookout({
    ground, tactics, stand: o.stand, standing: o.standing, following: o.following, playing: o.playing, setPlay: o.setPlay, tall: o.tall,
    clock: () => o.clock() - o.sceneNow().from,
    now: () => o.sceneNow(),
    seek: t => o.seek(SCENES.find(s => s.id === open.scene).from + t),
    frame,
  }); // prettier-ignore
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
    const h = make('h2', '', here.name);
    h.id = 'xlistname';
    head.append(h, x);
    const all = make('button', 'xall', 'Show all on the map');
    all.onclick = overview;
    list.append(head);
    finder.fill(list);
    list.append(all);
    people.fill(list);
  }
  function enter(s) {
    // another scene is on the table: its own list and markers
    if (here === s) return;
    const keys = list.contains(document.activeElement);
    people.clear();
    list.textContent = '';
    here = s;
    if (!s) return;
    mine = EXPLORE.filter(e => e.scene === s.id);
    people.build(mine);
    fillList();
    list.scrollTop = 0;
    if (keys) list.querySelector('.xclose').focus({ preventScroll: true }); // the keyboard keeps its place
  }
  function layout() {
    // what is showing: the list, the button that brings it back, the card. On a phone they lie over the controls, which then cannot be reached
    list.hidden = !(on && wanted && !(open && (compact() || /^(view|stand)$/.test(open.kind))));
    again.hidden = !on || !list.hidden || !!open;
    card.hidden = !open;
    const over = sheet() && (!list.hidden || !!open);
    for (const k of ['.bar', '.clock']) document.querySelector(k).inert = over;
  }
  function turnOn(want) {
    if (!want) hide(true);
    on = wanted = want;
    btn.setAttribute('aria-pressed', on);
    enter(on ? o.sceneNow() : null);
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
    const picture = () => {
      // a portrait stands above the name; a photograph of a place lies under it, as wide as the card
      const f = card.appendChild(make('figure', e.side ? (e.pic.small ? 'xsmall' : '') : 'xwide')),
        im = f.appendChild(make('img'));
      im.alt = e.pic.alt;
      im.src = e.pic.file;
      if (e.pic.when) f.append(make('figcaption', '', e.pic.when));
    };
    if (e.pic && e.side) picture();
    const h = add('h2', '', e.name);
    h.id = 'xname';
    h.tabIndex = -1;
    add('p', 'xrole', e.side ? `${e.side}. ${e.role}` : e.role);
    if (e.pic && !e.side) picture();
    if (e.pair) {
      // then and now: the older photograph first
      const both = card.appendChild(make('div', 'xpair'));
      for (const p of e.pair) {
        const f = both.appendChild(make('figure')),
          im = f.appendChild(make('img'));
        im.alt = p.alt;
        im.src = p.file;
        f.append(make('figcaption', '', p.when));
      }
    }
    add('p', 'xday', e.day || e.place);
    add('blockquote', '', e.quote);
    add('p', '', e.text);
    if (e.numbers) {
      // the scene in numbers: [what, Union, Confederate]
      const t = card.appendChild(make('table', 'xnumbers')),
        line = (tag, cells) => cells.forEach((c, i) => (i ? add(tag, '', c || '–', t.lastChild) : add('th', '', c, t.appendChild(make('tr')))));
      line('th', [' ', 'Union', 'Confederate']);
      e.numbers.forEach(r => line('td', r));
    }
    if (e.steps) tactics.open(e, card, add);
    if (e.kind === 'stand') lookout.open(e, card);
    if (e.kind === 'unit') finder.body(e, card);
    add('p', 'xnote', e.note);
    if (e.after) {
      add('h3', 'xafter', 'What happened after');
      add('p', 'xafter', e.after);
    }
    const s = add('p', 'xsource', e.sources.length > 1 ? 'Sources: ' : 'Source: ');
    e.sources.forEach((w, i) => {
      if (i) s.append(' · ');
      const a = add('a', '', w.label, s);
      a.href = w.url;
      a.target = '_blank';
      a.rel = 'noopener';
    });
    if (e.pic) {
      const p = add('p', 'xsource', 'Picture: ');
      if (e.pic.page) Object.assign(add('a', '', e.pic.credit, p), { href: e.pic.page, target: '_blank', rel: 'noopener' });
      else p.append(e.pic.credit);
    }
    for (const p of e.pair || []) add('p', 'xsource', `Photograph, ${p.when}: ${p.credit}`);
    const foot = card.appendChild(make('div', 'xfoot')),
      n = mine.length;
    if (e.kind === 'unit') {
      const b = add('button', '', '‹ Back to the list', foot);
      b.onclick = () => {
        wanted = true;
        hide(true);
        finder.focus();
      };
    } else [['‹ Previous', -1], ['Next ›', 1]].forEach(([word, d]) => {
      const to = mine[(mine.indexOf(e) + d + n) % n],
        b = add('button', '', word, foot);
      b.setAttribute('aria-label', `${d < 0 ? 'Previous' : 'Next'}: ${to.name}`);
      b.onclick = () => show(to);
    });
    card.scrollTop = 0;
    return h;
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
    if (e.kind === 'stand') return lookout.go();
    if (e.kind === 'unit') {
      const p = people.placeOf(e);
      return p && stand(p, p.r * 2.6 + 26, [0.5, 0.62, 0.62]);
    }
    const pos = new THREE.Vector3(),
      tgt = new THREE.Vector3();
    if (e.camera && e.camera.turn !== undefined) return frame(e);
    if (e.camera) {
      const c = e.camera[o.tall() ? 'tall' : 'wide'];
      tgt.set(...c.tgt);
      const back = sheet() ? clamp(1000 / innerHeight, 1, 1.7) : clamp(860 / innerHeight, 1, 1.5); // low screens stand further back
      pos.set(...c.pos).sub(tgt).multiplyScalar(back).add(tgt);
      return fly(pos, tgt, true);
    }
    const p = people.placeOf(e);
    const small = innerHeight < 480 || innerWidth < 340, // stand further back: the card leaves little room
      near = p.r > 2 ? (small ? 40 : 22) : small ? 25 : 18;
    stand(p, e.far ? e.far * (o.tall() ? 1.25 : 1) : p.r ? near : 31, e.look || people.personOf(e).look);
  }
  function frame(e) {
    // a tactics view, or one step of it: as near as every drawing and name still fits into the free part of the screen
    const steps = e.steps ? e.steps.filter(s => !s.camera) : [e],
      at = steps.flatMap(s => [...s.draw.flatMap(d => d.area || d.line || d.arrow), ...s.names]),
      P = at.map(([x, z]) => new THREE.Vector3(x, groundY(x, z) + 1, z)),
      a = (e.camera.turn * PI) / 180,
      up = o.tall() ? 1.05 : 0.68, // steepness
      look = new THREE.Vector3(-Math.sin(a), -up / 0.72, -Math.cos(a)).normalize(),
      right = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)),
      top = right.clone().cross(look),
      k = Math.tan((o.camera.fov * PI) / 360),
      { l, r, t, b } = people.room(),
      mx = innerWidth < 700 ? 44 : 80,
      low = sheet() ? Math.min(b, innerHeight * 0.44) : b,
      // the free part as slopes of the view: left, right, bottom, top
      sx = x => ((2 * x) / innerWidth - 1) * k * o.camera.aspect,
      sy = y => (1 - (2 * (y + o.camera.view.offsetY)) / innerHeight) * k, // the page shows a lower part of a taller picture
      span = (axis, s0, s1) => {
        const lo = Math.max(...P.map(p => p.dot(axis) - s1 * p.dot(look))),
          hi = Math.min(...P.map(p => p.dot(axis) - s0 * p.dot(look)));
        return { depth: (hi - lo) / (s1 - s0), at: u => (lo + s1 * u + hi + s0 * u) / 2 };
      },
      X = span(right, sx(l + mx), sx(Math.min(r, e.right || r) - mx)),
      Y = span(top, sy(low - 24), sy(Math.max(t, 70) + (e.above || 24))),
      u = Math.min(X.depth, Y.depth),
      pos = right.multiplyScalar(X.at(u)).add(top.multiplyScalar(Y.at(u))).add(look.clone().multiplyScalar(u)),
      mid = P.reduce((s, p) => s + p.y, 0) / P.length;
    landing = performance.now() + 1900;
    o.goTo({ pos, tgt: look.multiplyScalar((mid - pos.y) / look.y).add(pos) });
  }
  function overview() {
    // every marker of the scene in one picture
    if (compact()) wanted = false;
    o.setPlay(false);
    layout();
    const at = mine.filter(e => e.kind !== 'view' && e.kind !== 'letter' && people.present(e)).map(e => people.placeOf(e));
    // markers stand 66 pixels high; on a phone they must also be clear of the buttons: below them, or beside them if it is too short
    const { t, b } = people.room(),
      q = again.getBoundingClientRect(),
      upright = innerWidth < 700 && innerHeight > innerWidth,
      below = upright && b - q.bottom > 220,
      above = 100 + (below ? Math.max(q.bottom - Math.max(t, 70), 0) : 0);
    frame({ camera: { turn: 14 }, above, right: upright && !below ? q.left : innerWidth, draw: [], names: at.map(p => [p.x, p.z]) });
    if (list.hidden) again.focus({ preventScroll: true });
  }
  function stand(p, far, look = [0.66, 0.6, 0.5]) {
    // from the south-east and above, unless the entry says from where
    const tgt = new THREE.Vector3(p.x, p.y + 1.5, p.z),
      pos = new THREE.Vector3(...look).normalize().multiplyScalar(far).add(tgt);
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
    lookout.leave();
    ground.wipe();
    tactics.wipe();
    if (stay !== true) o.seek(SCENES.find(s => s.id === e.scene).from + e.at);
    enter(o.sceneNow());
    held = o.clock();
    open = e;
    if (compact()) wanted = false;
    const h = fill(e);
    layout();
    const p = people.placeOf(e);
    if (p && p.r) ground.ring(p.x, p.z, p.r);
    if (p && e.kind === 'unit') tactics.sign([[p.x, p.z, e.own ? e.name : e.base.own, e.side === 'Union' ? 'blue' : 'red', p.up]]);
    goThere(e.steps && e.steps[0].camera ? e.steps[0] : e);
    h.focus({ preventScroll: true });
    tick();
  }
  function hide(back) {
    // back: the battle goes on from this moment, if it was going on before. Not so when the viewer has already moved it on
    if (!open) return;
    const e = open,
      was = before;
    open = before = null;
    lookout.leave(back && !was.follow);
    ground.wipe();
    tactics.wipe();
    card.textContent = '';
    layout();
    if (!back) return;
    if (was.follow) o.setFollow(true);
    if (was.play) o.setPlay(true);
    o.redraw();
    (list.hidden ? again : people.items.get(e) || finder.box()).focus({ preventScroll: true });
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
    if (open && (open.kind === 'stand' ? lookout.over() : o.playing() || o.following() || Math.abs(o.clock() - held) > 0.01)) hide(false); // the viewer has moved the story on
    enter(o.sceneNow());
    people.tick(open, performance.now() < landing);
    tactics.tick();
    lookout.tick();
  }
  function find() {
    // from the menu: straight to the field where a regiment is typed
    if (open) hide(false);
    turnOn(true);
    finder.focus();
  }
  return { tick, show, hide, turnOn, zoom, people, find, finder, open: () => open, drawn: ground.drawn, names: tactics.names, halo: ground.halo, lookout };
}
