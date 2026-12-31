// Runs inside the page (node tools/check.js explore): the content of every scene, then every pin and card of one scene, and the page with Explore off.
window.exploreChecks = async function (at, id = 'charge') {
  // at: second of the scene used where any moment will do
  const out = [],
    bad = m => out.push(`FAIL explore: ${innerWidth}: ${m}`),
    $ = id => document.getElementById(id),
    all = k => [...document.querySelectorAll(k)],
    wait = ms => new Promise(r => setTimeout(r, ms)),
    words = s => (s || '').split(/\s+/).filter(Boolean).length,
    S = SCENES.find(s => s.id === id),
    OTHER = SCENES[id === 'left' ? 0 : 4],
    MINE = EXPLORE.filter(e => e.scene === id),
    { camera, controls, set, draw, explore, scene } = __g,
    { people } = explore,
    btn = $('bExplore'),
    card = $('xcard'),
    list = $('xlist'),
    again = $('xpeople'),
    tall = innerWidth < innerHeight,
    compact = innerWidth < 1100,
    PEOPLE = MINE.filter(e => e.kind === 'person'),
    box = e => e.getBoundingClientRect(),
    meet = (p, q) => p.width && q.width && p.left < q.right - 0.5 && q.left < p.right - 0.5 && p.top < q.bottom - 0.5 && q.top < p.bottom - 0.5;
  // ---- the content ----
  const ids = new Set();
  for (const s of SCENES) for (const k of ['view', 'person', 'fact']) if (!(k === 'view' && s.no === 8) && !EXPLORE.some(e => e.scene === s.id && e.kind === k)) bad(`${s.id}: no ${k}`);
  for (const e of EXPLORE) {
    const no = m => bad(`${e.id}: ${m}`),
      L = (SCENES.find(s => s.id === e.scene) || { len: -1 }).len - 0.5;
    if (!e.id || ids.has(e.id)) no('needs an id of its own');
    ids.add(e.id);
    if (!/^(person|letter|fact|place|view|stand)$/.test(e.kind) || !e.name || !e.role) no('kind, name or role missing');
    if (!(e.at >= 0 && e.at <= L)) no('no key moment inside the scene');
    if (!e.line || words(e.line) > 8) no('the line for the list is missing or longer than 8 words');
    if (e.kind === 'person' && !(/^(Union|Confederate|Civilian)$/.test(e.side) && e.face && (e.on || e.spot))) no('side, initials or place missing');
    if (e.kind === 'letter' && !EXPLORE.some(p => p.id === e.of && p.scene === e.scene && p.kind === 'person')) no('a letter needs its writer among the people');
    if (!(e.sources || []).length || e.sources.some(s => !s.label || !/^https:\/\//.test(s.url))) no('no source');
    if (e.pic && !(e.pic.file && e.pic.face && e.pic.alt && e.pic.credit)) no('picture without a credit, description or small copy');
    if (words(e.text) > 60) no(words(e.text) + ' words of text');
    if (words(e.quote) > 45) no(words(e.quote) + ' words quoted');
    if (e.kind === 'letter' && !(e.quote && e.day)) no('a letter needs its quote and the day it is about');
    if (e.kind === 'place' && !(e.face && (e.pair || []).length === 2 && e.pair.every(p => p.file && p.when && p.alt && p.credit))) no('needs two photographs with dates, descriptions and credits');
    if (/^(fact|place)$/.test(e.kind) && !(e.spot && e.look && e.far)) no('no place on the ground, or no camera');
    if (e.kind === 'view' ? !(e.steps || []).length || !e.camera : !e.text || !(e.after || e.hid)) no('text missing');
    if (e.after && /[a-z\d][.!?]”?\s+[A-Z]/.test(e.after)) no('“What happened after” is more than one sentence');
    (e.steps || []).forEach((s, i) => (words(s.say) > 30 || !s.draw.length || !(s.when <= L) || !(s.names || []).length) && no(`step ${i + 1}`));
  }
  // ---- off: nothing of it on the page ----
  const picture = () => {
    window.__hold = true;
    set(S.from + at);
    cameraAt(S.from + at, tall, camera.position, controls.target);
    controls.update();
    camera.zoom = 1;
    for (let i = 0; i < 3; i++) draw(0);
    const s = __g.renderer.domElement.toDataURL('image/png');
    window.__hold = false;
    return s;
  };
  const off = m => {
    if (all('.xmark:not([hidden]), .xarrow:not([hidden])').length || !list.hidden || !again.hidden || !card.hidden) bad(m + ': something of Explore is showing');
    if (scene.children.some(q => q.name === 'explore')) bad(m + ': drawings left on the ground');
    if (document.querySelector('.bar').inert || document.querySelector('.clock').inert) bad(m + ': the controls are locked');
  };
  if (btn.hidden) bad('no button');
  off('before');
  if (document.querySelector('.xmark, #xlist img, #xcard img')) bad('markers or pictures are loaded before Explore is on');
  __g.pause();
  const was = picture();
  // ---- the buttons are clear of the title, the captions and the controls, at every caption ----
  const clear = (e, what) => {
    for (const k of ['h1', '#date', '.cap', '.clock', '.bar', '#bSound']) {
      const w = document.querySelector(k);
      if (!w.closest('[inert]') && meet(box(e), box(w))) out.includes(`FAIL explore: ${innerWidth}: ${what} lies over ${k}`) || bad(`${what} lies over ${k}`);
    }
  };
  again.hidden = false;
  for (const b of BEATS) {
    set(b[0] + 0.5);
    clear(btn, 'the button');
    clear(again, 'the People button');
  }
  again.hidden = true;
  // ---- another scene shows its own list; going on to this one brings this one's ----
  const shows = s => {
    const want = EXPLORE.filter(e => e.scene === s.id);
    if (list.hidden || list.querySelector('h2').textContent !== s.name) bad(`${s.id}: its list does not show`);
    if (all('#xlist li').length !== want.length || want.some(e => !people.items.has(e))) bad(`${s.id}: the list has other people in it`);
    if (all('.xmark').length > want.length + 8) bad(`${s.id}: markers of another scene are left`);
  };
  set(OTHER.from + 3);
  btn.click();
  await wait(250);
  shows(OTHER);
  list.querySelector('.xclose').focus();
  set(S.from + at);
  await wait(400);
  shows(S);
  if (!list.contains(document.activeElement)) bad('the keyboard loses its place when the scene changes');
  const L = box(list);
  if (L.left < 0 || L.right > innerWidth + 0.5 || L.bottom > innerHeight + 0.5 || L.top < 0 || list.scrollWidth > list.clientWidth) bad('the list leaves the screen');
  if (!compact) clear(list, 'the list');
  if (all('#xlist button:not([hidden])').some(b => box(b).height < 43.5)) bad('a button in the list is too low to tap');
  // ---- all on the map: everybody on the field has a marker, alone or in a group ----
  const flown = () => new Promise(r => setTimeout(r, 2300));
  __g.pause();
  list.querySelector('.xall').click();
  await flown();
  {
    const there = MINE.filter(e => /^(person|fact|place)$/.test(e.kind) && people.present(e)).length,
      seen = all('.xmark:not([hidden])').reduce((n, b) => n + (b.querySelector('.group') ? +b.querySelector('.group').textContent : 1), 0);
    if (seen < there) bad(`all on the map: ${seen} of ${there} are in view`);
    if (compact !== list.hidden) bad('all on the map: the list is in the way');
  }
  // ---- everybody in the list ----
  const fly = async () => {
    await wait(1950); // the flight takes 1.6 s
    for (let i = 0, a = ''; i < 40; i++) {
      await wait(120);
      const b = camera.position.toArray().map(q => q.toFixed(2)).join(); // prettier-ignore
      if (a === b) return;
      a = b;
    }
  };
  const v = new THREE.Vector3(),
    px = p => (v.set(p[0], groundY(p[0], p[1]) + 1, p[1]).project(camera), { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight });
  for (const [i, e] of MINE.entries()) {
    const no = m => bad(`${e.id}: ${m}`);
    set(S.from + at);
    if (!__g.playing()) $('bPlay').click();
    await wait(80);
    if (list.hidden) again.click();
    if (list.hidden) no('the list does not come back');
    people.items.get(e).click();
    if (__g.playing()) no('the battle goes on');
    if (Math.abs(__g.clock() - S.from - e.at) > 0.02) no('the clock is not at the key moment');
    if (card.hidden || !card.contains(document.activeElement)) no('the card does not open, or the keyboard is not in it');
    if (compact && !list.hidden) no('the list does not make room');
    if (e.kind === 'person' && !people.present(e)) no('not on the field at the key moment');
    if (e.kind === 'stand') {
      // from his place: what the signs name can be seen, what is called hidden cannot; the battle runs; the way up, down and out
      const see = sightFrom(e.spot, e.real),
        press = k => all('.xgo button')[k].click();
      if (e.signs.some(s => !see(s[0], s[1], s[4]))) no('a sign on something he could not see: ' + e.signs.find(s => !see(s[0], s[1], s[4]))[2]);
      if (e.hidden.some(h => see(h[0], h[1]))) no('called hidden, but he could see it: ' + e.hidden.find(h => see(h[0], h[1]))[2]);
      await wait(2300);
      const eye = camera.position;
      if (Math.hypot(eye.x - e.spot[0], eye.z - e.spot[1]) > 0.1 || Math.abs(eye.y - groundY(...e.spot) - e.up) > 0.1) no('the camera is not at his eyes');
      if (!__g.playing()) no('the battle does not move while he watches');
      if (box(card).right > innerWidth + 0.5 || box(card).bottom > innerHeight + 0.5 || box(card).top < 0) no('the card leaves the screen');
      if (!explore.names.some(n => n.el.style.visibility !== 'hidden')) no('no sign can be seen');
      if (all('.xgo button').some(b => box(b).height < 43.5)) no('a button is too low to tap');
      press(1);
      await wait(1300);
      if (camera.zoom < 1.8) no('the field glasses do nothing');
      press(0);
      await fly();
      if (__g.playing() || explore.drawn.length !== 1 || all('.xgo button:not([hidden])').length !== 1) no('the view from above is not right');
      press(0);
      await wait(300);
      if (explore.drawn.length) no('the shading stays');
      card.querySelector('.xclose').click();
      if (document.body.classList.contains('xview') || !card.hidden) no('he cannot leave');
      await wait(100);
      continue;
    }
    await fly();
    const r = box(card),
      x = box(card.querySelector('.xclose')),
      foot = all('.xfoot button');
    if (r.left < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || r.top < 0) no('the card leaves the screen');
    if (card.scrollWidth > card.clientWidth) no('the card is wider than its frame');
    if (x.width < 44 || x.height < 44 || !card.contains(document.elementFromPoint(x.x + 22, x.y + 22))) no('the close button cannot be reached');
    if (foot.length !== 2 || foot.some(b => box(b).height < 44 || !b.contains(document.elementFromPoint(box(b).x + 20, box(b).y + 22)))) no('Previous and Next cannot be reached');
    if (camera.position.y < groundY(camera.position.x, camera.position.z) + 3) no('the camera is in the ground');
    if (all('.xnumbers tr').some(t => t.children.length !== 3)) no('a table row without its three cells: numbers stand under the wrong side');
    if (e.kind === 'view') {
      const [back, next] = all('.xsteps button');
      if (all('.cap, .hint').some(b => box(b).width)) no('the story’s caption shows during the tactics view');
      for (const [k, s] of e.steps.entries()) {
        if (s.camera || (k && e.steps[k - 1].camera)) await fly();
        else await wait(120);
        if (!explore.names.length || explore.names.every(n => n.el.style.visibility === 'hidden')) no(`step ${k + 1}: no name can be seen`);
        const n = (s.camera ? [s] : e.steps.slice(0, k + 1)).flatMap(q => q.draw).length;
        if (explore.drawn.length !== n) no(`step ${k + 1} draws ${explore.drawn.length}, not ${n}`);
        if (!card.textContent.includes(s.say)) no(`step ${k + 1} has no sentence`);
        for (const d of s.draw)
          for (const p of d.arrow || []) {
            const q = px(p);
            if (q.x < 0 || q.y < 60 || q.x > innerWidth || q.y > innerHeight || (q.x > r.left && q.y > r.top)) no(`step ${k + 1}: the arrow at ${p} is out of view (${Math.round(q.x)}, ${Math.round(q.y)})`);
          }
        if (k < e.steps.length - 1) next.click();
      }
      back.click();
      const B = e.steps.slice(-2)[0].camera ? e.steps.slice(-2, -1) : e.steps.slice(0, -1);
      if (explore.drawn.length !== B.flatMap(q => q.draw).length) no('Back does not take a drawing away');
    } else if (e.spot && e.kind !== 'person') {
      const q = px(e.spot);
      if (q.x < 0 || q.y < 0 || q.x > innerWidth || q.y > innerHeight || (q.x > r.left && q.y > r.top)) no('its place is outside the picture or behind the card');
      const P = all('#xcard .xpair img');
      if (P.length !== (e.pair || []).length || P.some(i => !i.complete || !i.naturalWidth || i.naturalWidth / i.naturalHeight !== 1.5)) no('a photograph is missing or has the wrong shape');
    } else {
      const who = people.personOf(e),
        m = people.marks.get(who),
        p = people.placeOf(who);
      // a figure of his own stands inside the ring, on his feet or in the saddle, and is drawn
      const M = __g.units.flatMap(u => u.men).filter(q => q.who === who.id),
        f = p.m && manAt(p.m, __g.clock() - S.from, {});
      if (!f || ((who.over || who.spot) && !M.includes(p.m))) no('nobody stands under his marker');
      else if (ACT[f.act].snap === false || ACT[f.act].free) no('he is not standing at his key moment');
      else if (Math.hypot(f.x - p.x, f.z - p.z) > p.r) no('he stands outside his ring');
      else if (!__g.army.men.includes(p.m)) no('he is not drawn');
      if (m.hidden || !m.classList.contains('chosen')) no('his marker is not in view when the camera arrives');
      if (box(m).width < 44 || box(m).height < 44) no('the marker is too small to tap');
      const q = px([p.x, p.z]);
      if (q.x < 0 || q.y < 0 || q.x > innerWidth || q.y > innerHeight || (q.x > r.left && q.y > r.top)) no('he stands outside the picture or behind the card');
      if (!m.contains(document.elementFromPoint(box(m).x + 24, box(m).y + 22))) no('something lies over his marker');
      if (explore.halo.length !== 1) no('no ring of light on the ground');
      if (all('.xmark:not([hidden]):not(.chosen)').some(b => !b.classList.contains('faded'))) no('the other markers do not fade');
      if (who.place && !card.textContent.includes(who.place) && e === who) no('the card does not say that his place is not known');
      const g = controls.target,
        c = camera.position;
      for (const [tx, tz, h] of WOODTREES.concat(TREES))
        for (const u of [0, 0.2, 0.4, 0.6, 0.8]) {
          const [lx, ly, lz] = [lerp(c.x, p.x, u), lerp(c.y, p.y + 1, u), lerp(c.z, p.z, u)];
          if (nearHouse(lx, lz, 0) && ly < groundY(lx, lz) + 4) no('a house is in the way');
          if (Math.hypot(lx - tx, lz - tz) < 2.5 && ly < groundY(tx, tz) + (h || 8)) no(`a tree at ${Math.round(tx)}, ${Math.round(tz)} is in the way`);
        }
      if (e === PEOPLE[0] || e === PEOPLE[1]) {
        // dragged out of the picture: an arrow at the edge leads back
        const away = v.copy(c).sub(g).setY(0).normalize().multiplyScalar(e === PEOPLE[1] ? -90 : 0).add({ x: 0, y: 0, z: e === PEOPLE[1] ? 0 : 90 }).clone(); // prettier-ignore
        c.add(away);
        g.add(away);
        await wait(400);
        const a = people.arrow();
        if (a.hidden) no('no arrow when he is out of the picture');
        else {
          const on = document.elementFromPoint(box(a).x + 22, box(a).y + 22);
          if (box(a).width < 43.9 || !a.contains(on)) no(`the arrow at ${box(a).x | 0}, ${box(a).y | 0} cannot be tapped: ${on && (on.id || on.className)}`);
          a.click();
          await fly();
          if (m.hidden || !a.hidden) no('the arrow does not lead back to him');
        }
      }
    }
    const t0 = __g.clock();
    if (i % 2) dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    else card.querySelector('.xclose').click();
    if (!card.hidden || explore.drawn.length || explore.halo.length) no('does not close');
    if (!__g.playing()) no('the battle does not go on after the card');
    if (Math.abs(__g.clock() - t0) > 0.4) no('the battle does not go on from the same moment');
    if (document.activeElement === document.body) no('the keyboard has lost its place');
  }
  // ---- Previous and Next go round everybody ----
  __g.pause();
  explore.show(MINE[0]);
  for (let i = 1; i <= MINE.length; i++) {
    all('.xfoot button')[1].click();
    if (explore.open() !== MINE[i % MINE.length]) bad('Next does not lead to ' + MINE[i % MINE.length].id);
  }
  all('.xfoot button')[0].click();
  if (explore.open() !== MINE[MINE.length - 1]) bad('Previous does not go back');
  explore.hide(true);
  if (__g.playing()) bad('a paused battle starts by itself');
  // ---- markers on the open field: never over one another, following, grouped, and greyed when somebody has fallen ----
  if (compact && !list.hidden) list.querySelector('.xclose').click();
  const V = (MINE.find(e => e.kind === 'view') || MINE.find(e => e.kind === 'fact' && e.spot)).spot,
    mid = id === 'charge' ? { x: -40, y: 0, z: 10 } : { x: V[0], y: groundY(...V), z: V[1] };
  let most = 0,
    split = 0,
    tried = 0;
  for (const [name, far] of [['near', 60], ['far', 260]]) {
    for (const t of [0.1, 0.46, 0.65, 0.74, 0.92].map(k => k * S.len)) {
      set(S.from + t);
      explore.zoom([mid]);
      await wait(1750);
      const g = controls.target,
        c = camera.position;
      c.sub(g).setLength(far).add(g);
      await wait(150);
      const M = all('.xmark:not([hidden])');
      most = Math.max(most, M.length);
      M.forEach((a, i) => {
        if (box(a).width < 44 || box(a).height < 44) bad('a marker changes its size');
        M.slice(i + 1).forEach(b => meet(box(a), box(b)) && bad(`${name}, second ${t}: two markers overlap`));
      });
      for (const e of PEOPLE) if (people.items.get(e).classList.contains('away') === people.present(e)) bad(`${e.id}: wrongly greyed at second ${t}`);
      const G = M.find(b => b.querySelector('.group'));
      if (G && name === 'far' && tried < 3) {
        tried++;
        const n = +G.textContent.match(/\d+/)[0],
          names = G.title, // another group may form nearby; this one must come apart
          d = c.distanceTo(g);
        G.click();
        await fly();
        const left = Math.max(0, ...all('.xmark:not([hidden]) .group').map(q => +q.textContent));
        if (left < n || !all('.xmark:not([hidden])').some(b => b.querySelector('.group') && b.title === names)) split++;
        if (c.distanceTo(g) > d) bad('a group does not zoom in');
      }
    }
  }
  if ((!tried && id === 'charge') || split < tried) bad(`${split} of ${tried} groups come apart when tapped`);
  const a0 = people.placeOf(PEOPLE[0]);
  set(S.from + 50);
  if (id === 'charge' && Math.abs(people.placeOf(PEOPLE[0]).x - a0.x) < 5) bad('a marker does not follow its man');
  // ---- Play pressed with a card open closes the card; then everything off again ----
  explore.show(MINE.find(e => e.kind !== 'stand'));
  $('bPlay').click();
  await wait(200);
  if (!card.hidden || !__g.playing()) bad('Play does not close the card');
  __g.pause();
  btn.click();
  await wait(300);
  off('after');
  if (picture() !== was) bad('the picture has changed after Explore was used');
  await wait(3500);
  const f = window.__frames;
  await wait(500);
  if (window.__frames !== f) bad('still drawing while paused');
  out.push(`${id} ${innerWidth}x${innerHeight}: ${MINE.length} entries, up to ${most} markers at once, ${split} of ${tried} groups opened`);
  return out;
};
