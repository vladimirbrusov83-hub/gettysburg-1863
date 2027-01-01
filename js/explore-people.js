// "Explore": the list, the round markers of the people and the square ones of photographs that follow them over the field.
// Made anew for every scene. Content is in the other explore-*.js files.
'use strict';
const xmake = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};
function makeExplorePeople(o) {
  // o: camera, clock (seconds of the scene), units, here (is the scene of the list on the table), pick(entry, stay), zoom(place, metres)
  const $ = id => document.getElementById(id),
    NEED = [78, 72], // markers closer than this on the screen, across and down, become one
    v = new THREE.Vector3(),
    q = {},
    marks = new Map(),
    items = new Map(),
    groups = [];
  let ALL = [], // the entries of the scene, and the people among them
    PEOPLE = [],
    units = null,
    spots = new Map(),
    men = new Map(), // id of a person -> his figure
    arrow = null,
    last = '';
  const personOf = e => (e.of ? EXPLORE.find(p => p.id === e.of) : e);
  const surname = e => (e.side ? `${e.name.split(' ').pop()}, ${e.side}` : e.name),
    shot = e => !e.side && !!(e.pic || e.pair); // a photograph of a place: it has a square marker of its own

  function placeOf(e0) {
    // where an entry is now: { x, y, z } on the ground, up = height of the marker, r = size of the ring of light. null: not on the field
    const e = personOf(e0);
    if (e.kind === 'unit') return o.here() ? o.unitPlace(e, o.clock()) : null;
    if (e.spot && e.kind !== 'person') return { x: e.spot[0], y: groundY(...e.spot), z: e.spot[1], up: 5, r: 0 };
    if (!o.here()) return null;
    if (units !== o.units()) {
      units = o.units();
      men = new Map(units.flatMap(u => u.men.filter(m => m.who).map(m => [m.who, m])));
      spots = new Map(ALL.map(k => [k, units.find(u => u.id === k.on)]));
    }
    // his own figure (explore-figures.js), or the officer the scene's table names
    const u = spots.get(e),
      m = men.get(e.id) || (u && !e.over && u.men[0]);
    if (!m && !(u && u.wheels)) return null;
    const { x, z } = m ? manAt(m, o.clock(), q) : wheelsAt(u.wheels[0], o.clock(), q),
      ride = !!(m && m.mount);
    return { x, y: groundY(x, z) + ((m && m.up) || 0), z, up: ride ? 4.4 : 3, r: ride ? 2.8 : 2, m };
  }
  const present = e => {
    const p = personOf(e),
      t = o.clock();
    return o.here() && t >= (p.from || 0) && t <= (p.to === undefined ? 1e9 : p.to) && !!placeOf(p);
  };

  function face(e, cls) {
    // a small round portrait, or his initials
    const f = xmake('span', `xface ${cls || ''} ${shot(e) ? 'photo' : (e.side || e.kind).toLowerCase()}`);
    f.setAttribute('aria-hidden', 'true');
    if (e.pic || e.pair) {
      const im = f.appendChild(xmake('img'));
      im.alt = '';
      im.src = e.pic ? e.pic.face : e.face;
    } else f.textContent = e.face || { letter: '✉', view: '➶', fact: 'i', stand: '◉' }[e.kind];
    return f;
  }
  function fill(to) {
    // the list, in the order of EXPLORE_KINDS
    for (const [kind, title] of EXPLORE_KINDS) {
      const some = ALL.filter(e => headingOf(e) === kind),
        ul = xmake('ul');
      if (!some.length) continue;
      to.append(xmake('h3', '', title), ul);
      some.forEach(e => {
        const b = ul.appendChild(xmake('li')).appendChild(xmake('button')),
          w = xmake('span', 'xwords');
        w.append(xmake('b', '', e.name), xmake('span', 'xside', e.side), xmake('span', '', e.line));
        b.append(face(e), w);
        b.onclick = () => o.pick(e);
        items.set(e, b);
      });
    }
  }
  function build(all) {
    ALL = all;
    PEOPLE = ALL.filter(e => /^(person|fact|place)$/.test(e.kind)); // everybody and everything with a marker
    units = null;
    last = '';
    PEOPLE.forEach(e => {
      const b = xmake('button', 'xmark');
      b.append(face(e), xmake('span', 'xtag', e.side || (e.pair ? 'then, now' : e.pic ? 'picture' : 'fact')));
      b.setAttribute('aria-label', `${e.name}, ${e.side || (shot(e) ? 'photograph' : 'fact')}${e.place ? '. ' + e.place : ''}`);
      b.hidden = true;
      b.onclick = () => o.pick(e, true);
      $('xpins').appendChild(b);
      marks.set(e, b);
    });
    arrow = xmake('button', 'xarrow', '➤');
    arrow.hidden = true;
    $('xpins').appendChild(arrow);
  }

  function clear() {
    for (const b of [...marks.values(), ...groups, arrow]) if (b) b.remove();
    marks.clear();
    items.clear();
    groups.length = 0;
    arrow = null;
    ALL = PEOPLE = [];
  }

  // ---------- on the screen ----------
  const WALLS = ['.top', '.cap', '.clock', '.bar', '#bSound', '#bExplore', '#xpeople', '#xcard', '#xlist'];
  const walls = () => WALLS.map(k => document.querySelector(k).getBoundingClientRect()).filter(r => r.width);
  const free = (W, x, y, w, h) =>
    x - w > 2 && y - h > 2 && x + w < innerWidth - 2 && y + h < innerHeight - 2 &&
    !W.some(r => x + w > r.left && x - w < r.right && y + h > r.top && y - h < r.bottom);
  function toScreen(p) {
    v.set(p.x, p.y + p.up, p.z).project(o.camera);
    const back = v.z > 1 ? -1 : 1;
    return { x: ((v.x * back + 1) / 2) * innerWidth, y: ((1 - v.y * back) / 2) * innerHeight, back: back < 0 };
  }
  const put = (b, x, y) => (b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`);
  function swap(b, off) {
    if (b.hidden === off) return;
    if (off && b === document.activeElement) $('bExplore').focus({ preventScroll: true }); // the keyboard keeps its place
    b.hidden = off;
  }
  function groupButton(i) {
    if (!groups[i]) {
      const b = (groups[i] = xmake('button', 'xmark'));
      b.append(xmake('span', 'xface group'), xmake('span', 'xtag', 'people'));
      b.hidden = true;
      $('xpins').appendChild(b);
    }
    return groups[i];
  }
  function tick(chosen, flying) {
    const here = o.here(),
      W = here ? walls() : [],
      quiet = !!chosen && /^(view|stand|unit)$/.test(chosen.kind), // the drawings, or his own view, stand alone
      who = chosen && !quiet ? personOf(chosen) : null,
      sets = [];
    let mine = null;
    PEOPLE.forEach(e => {
      const p = here && !quiet && (present(e) || e === who) && placeOf(e),
        s = p && toScreen(p),
        ok = s && !s.back && free(W, s.x, s.y - 32, 24, 34);
      if (e === who) mine = { s, ok };
      if (ok) sets.push({ all: [e], at: [p], x: s.x, y: s.y, own: e === who });
      else swap(marks.get(e), true);
    });
    // the closest two become one, until none overlap; the chosen person stays alone and what lies under him gives way
    for (;;) {
      let a = 0,
        b = 0;
      for (let i = 0; i < sets.length && !b; i++)
        for (let j = i + 1; j < sets.length && !b; j++)
          if (Math.abs(sets[i].x - sets[j].x) < NEED[0] && Math.abs(sets[i].y - sets[j].y) < NEED[1]) [a, b] = [i, j];
      if (!b) break;
      const [B] = sets.splice(b, 1),
        A = sets[a];
      if (A.own || B.own) {
        (A.own ? B : A).all.forEach(e => swap(marks.get(e), true));
        if (B.own) sets[a] = B;
        continue;
      }
      const n = A.all.length,
        m = B.all.length;
      A.x = (A.x * n + B.x * m) / (n + m);
      A.y = (A.y * n + B.y * m) / (n + m);
      A.all.push(...B.all);
      A.at.push(...B.at);
    }
    let g = 0;
    for (const s of sets) {
      const one = s.all.length === 1,
        b = one ? marks.get(s.all[0]) : groupButton(g++);
      if (!one) {
        s.all.forEach(e => swap(marks.get(e), true));
        b.firstChild.textContent = s.all.length;
        const what = s.all.every(e => e.side) ? 'people' : s.all.every(shot) ? 'photos' : 'to see',
          name = `${s.all.length} ${what}: ${s.all.map(surname).join('; ')}. Zoom in`;
        if (b.lastChild.textContent !== what) b.lastChild.textContent = what;
        if (b.title !== name) b.setAttribute('aria-label', (b.title = name));
        b.onclick = () => o.zoom(s.at);
      }
      b.classList.toggle('faded', !!chosen && !s.own);
      b.classList.toggle('chosen', s.own);
      put(b, s.x - 24, s.y - 66);
      swap(b, false);
    }
    for (; g < groups.length; g++) swap(groups[g], true);
    // the chosen person is out of the picture: an arrow at its edge
    const lost = mine && mine.s && !mine.ok && !flying;
    if (lost) {
      const c = middle(W),
        a = Math.atan2(mine.s.y - 32 - c.y, mine.s.x - c.x);
      let d = 0;
      while (d < 3000 && free(W, c.x + Math.cos(a) * (d + 6), c.y + Math.sin(a) * (d + 6), 25, 25)) d += 6;
      put(arrow, c.x + Math.cos(a) * d - 22, c.y + Math.sin(a) * d - 22);
      arrow.style.setProperty('--a', a.toFixed(3) + 'rad');
      arrow.setAttribute('aria-label', `${who.name} is out of view. Go back`);
      arrow.onclick = () => o.back();
    }
    swap(arrow, !lost);
    // the list: who is on the field at this moment
    const now = ALL.map(e => (e === chosen ? 2 : 0) + (e.kind !== 'person' || present(e) ? 1 : 0)).join('');
    if (now === last || !items.size) return;
    last = now;
    ALL.forEach((e, i) => {
      const b = items.get(e),
        away = !(now[i] & 1);
      b.classList.toggle('away', away);
      b.setAttribute('aria-current', !!(now[i] & 2));
      if (e.side) b.querySelector('.xside').textContent = e.side + (away ? ' · not on the field now' : '');
    });
  }
  function room(W = walls()) {
    // what the card, the list and the controls leave free
    let l = 0,
      r = innerWidth,
      t = 0,
      b = innerHeight;
    for (const k of ['#xcard', '#xlist']) {
      const c = document.querySelector(k).getBoundingClientRect();
      if (!c.width) continue;
      if (c.width > innerWidth * 0.9) b = Math.min(b, c.top);
      else if (c.left > innerWidth / 2 - 60) r = Math.min(r, c.left);
      else l = Math.max(l, c.right);
    }
    for (const c of W) if (c.top > innerHeight / 2 && c.width > innerWidth * 0.4) b = Math.min(b, c.top);
    for (const c of W) if (c.bottom < innerHeight * 0.3 && c.left < (l + r) / 2 && c.right > (l + r) / 2) t = Math.max(t, c.bottom);
    return { l, r, t, b };
  }
  function middle(W) {
    const { l, r, t, b } = room(W);
    return { x: (l + r) / 2, y: t + (b - t) * 0.5 };
  }
  return { build, clear, fill, tick, walls, face, placeOf, present, personOf, room, middle, items, marks, groups, arrow: () => arrow };
}
