// Runs inside the page (node tools/check.js explore): the content of explore-data.js, every pin and card, and the page with Explore off.
window.exploreChecks = async function (at) {
  // at: second of the charge at which the pins are tried
  const out = [],
    bad = m => out.push('FAIL explore: ' + m),
    $ = id => document.getElementById(id),
    wait = ms => new Promise(r => setTimeout(r, ms)),
    words = s => (s || '').split(/\s+/).filter(Boolean).length,
    S = SCENES.find(s => s.id === 'charge'),
    { camera, controls, set, draw, explore, scene } = __g,
    btn = $('bExplore'),
    card = $('xcard'),
    v = new THREE.Vector3(),
    tall = innerWidth < innerHeight;
  // ---- the content ----
  const ids = new Set();
  for (const e of EXPLORE) {
    const no = m => bad(`${e.id}: ${m}`);
    if (!e.id || ids.has(e.id)) no('needs an id of its own');
    ids.add(e.id);
    if (!/^(person|letter|view)$/.test(e.kind) || !e.name || !e.role) no('kind, name or role missing');
    if (!(e.sources || []).length || e.sources.some(s => !s.label || !/^https:\/\//.test(s.url))) no('no source');
    if (e.pic && !(e.pic.file && e.pic.alt && e.pic.credit)) no('picture without a credit or description');
    if (words(e.text) > 60) no(words(e.text) + ' words of text');
    if (words(e.quote) > 45) no(words(e.quote) + ' words quoted');
    if (e.kind === 'letter' && !(e.quote && e.day)) no('a letter needs its quote and the day it is about');
    if (e.kind === 'view' ? !(e.steps || []).length || !e.camera : !e.text || !e.after) no('text missing');
    if (e.after && /[a-z\d][.!?]”?\s+[A-Z]/.test(e.after)) no('“What happened after” is more than one sentence');
    (e.steps || []).forEach((s, i) => (words(s.say) > 30 || !s.draw.length || s.when > S.len) && no(`step ${i + 1}`));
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
    if (document.querySelector('.xpin:not([hidden])') || !$('xpanel').hidden || !card.hidden) bad(m + ': something of Explore is showing');
    if (scene.children.some(q => q.name === 'explore')) bad(m + ': drawings left on the ground');
    if (document.querySelector('.xcard img')) bad(m + ': a picture is loaded');
    if (document.querySelector('.bar').inert || document.querySelector('.clock').inert) bad(m + ': the controls are locked');
  };
  if (btn.hidden) bad('no button');
  off('before');
  if (document.querySelector('.xpin')) bad('pins exist before Explore is on');
  __g.pause();
  const was = picture();
  // ---- the button is clear of the title, the captions and the controls, at every caption ----
  const box = e => e.getBoundingClientRect(),
    meet = (p, q) => p.width && q.width && p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom;
  const clear = (e, what) => {
    for (const k of ['h1', '#date', '.cap', '.clock', '.bar', '#bSound']) if (meet(box(e), box(document.querySelector(k)))) bad(`${innerWidth}: ${what} lies over ${k}`);
  };
  const hit = new Set();
  for (const b of BEATS) {
    set(b[0] + 0.5);
    const n = out.length;
    clear(btn, 'the button');
    if (out.length > n) hit.add(b[1]) && n && (out.length = n);
  }
  if (hit.size) out.push('at: ' + [...hit].slice(0, 3).join(' / '));
  // ---- another scene: one button that leads to the charge ----
  set(5);
  btn.click();
  await wait(200);
  const go = $('xpanel').querySelectorAll('button');
  if (go.length !== 1 || document.querySelector('.xpin:not([hidden])')) bad('another scene should offer one button and no pins');
  go[0].focus();
  go[0].click();
  await wait(1200);
  if (document.activeElement === document.body) bad('the keyboard loses its place on the way to the charge');
  if (sceneAt(__g.clock()) !== SCENES.indexOf(S)) bad('the button does not lead to the charge');
  $('xpanel').querySelector('summary').click();
  clear($('xpanel'), 'the open list');
  $('xpanel').querySelector('summary').click();
  // ---- every pin ----
  set(S.from + at);
  await wait(3500);
  const fly = async () => {
    await wait(1700); // the flight takes 1.6 s
    for (let i = 0, a = ''; i < 40; i++) {
      await wait(120);
      const b = camera.position.toArray().map(q => q.toFixed(2)).join(); // prettier-ignore
      if (a === b) return;
      a = b;
    }
  };
  let shown = 0;
  for (const [i, e] of EXPLORE.entries()) {
    const no = m => bad(`${e.id}${tall ? ' (tall)' : ''} ${innerWidth}: ${m}`),
      pin = document.querySelectorAll('.xpin')[i];
    set(S.from + at);
    if (!__g.playing()) $('bPlay').click();
    await wait(60);
    if (!pin.hidden) shown++;
    const from = pin.hidden ? $('xpanel').querySelectorAll('li button')[i] : pin,
      t0 = __g.clock();
    from.click();
    if (__g.playing()) no('the battle goes on');
    if (card.hidden || !card.contains(document.activeElement)) no('the card does not open, or the keyboard is not in it');
    await fly();
    const r = card.getBoundingClientRect(),
      x = card.querySelector('.xclose').getBoundingClientRect(),
      free = (q, w) => q.x > 0 && q.y > 60 && q.x < innerWidth && q.y < innerHeight && !(q.x > r.left - w && q.y > r.top - w);
    if (r.left < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || r.top < 0) no('the card leaves the screen');
    if (card.scrollWidth > card.clientWidth) no('the card is wider than its frame');
    if (x.width < 44 || x.height < 44 || !card.contains(document.elementFromPoint(x.x + 22, x.y + 22))) no('the close button cannot be reached');
    if (camera.position.y < groundY(camera.position.x, camera.position.z) + 3) no('the camera is in the ground');
    const px = p => (v.set(p[0], groundY(p[0], p[1]) + 1, p[1]).project(camera), { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight });
    if (e.kind === 'view') {
      const [back, next] = card.querySelectorAll('.xsteps button');
      e.steps.forEach((s, k) => {
        const n = e.steps.slice(0, k + 1).flatMap(q => q.draw).length;
        if (explore.drawn.length !== n) no(`step ${k + 1} draws ${explore.drawn.length}, not ${n}`);
        if (!card.textContent.includes(s.say)) no(`step ${k + 1} has no sentence`);
        for (const d of s.draw)
          for (const p of d.arrow || []) if (!free(px(p), 0)) no(`step ${k + 1}: the arrow at ${p} is out of view (${Object.values(px(p)).map(Math.round)})`);
        if (k < e.steps.length - 1) next.click();
      });
      back.click();
      if (explore.drawn.length !== e.steps.slice(0, -1).flatMap(q => q.draw).length) no('Back does not take a drawing away');
    } else {
      if (pin.hidden) no('its pin is not in view');
      const b = pin.getBoundingClientRect();
      if (!free({ x: b.x + 18, y: b.bottom }, 0)) no(`the pin is under the card (${Math.round(b.x)}, ${Math.round(b.bottom)})`);
      for (const k of ['h1', '#date', '.xbtn', '.cap']) if (!document.querySelector(k).closest('[inert]') && meet(b, box(document.querySelector(k)))) no(`the pin lies over ${k}`);
      const g = controls.target,
        c = camera.position;
      for (const [tx, tz, h] of WOODTREES.concat(TREES))
        for (const u of [0, 0.2, 0.4, 0.6])
          if (Math.hypot(lerp(c.x, g.x, u) - tx, lerp(c.z, g.z, u) - tz) < 2.5 && lerp(c.y, g.y, u) < groundY(tx, tz) + (h || 8)) no(`a tree at ${Math.round(tx)}, ${Math.round(tz)}`);
    }
    if (i % 2) dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    else card.querySelector('.xclose').click();
    if (!card.hidden || explore.drawn.length) no('does not close');
    if (!__g.playing() || !__g.following()) no('the battle does not go on after the card');
    if (Math.abs(__g.clock() - t0) > 0.4) no('the clock is not where it was');
    if (document.activeElement === document.body) no('the keyboard has lost its place');
  }
  // the camera flies home after a card closes, and its pin leaves the view: the keyboard must not be left on nothing
  for (const e of [EXPLORE[2], EXPLORE[4]]) {
    set(S.from + at);
    explore.show(e);
    await fly();
    explore.hide(true);
    let lost = false;
    for (let i = 0; i < 40 && !lost; i++) {
      await wait(130);
      lost = document.activeElement === document.body;
    }
    if (lost) bad(`${e.id}: the keyboard loses its place while the camera flies back`);
  }
  // a card opened while paused leaves the battle paused; Play pressed with a card open closes the card
  __g.pause();
  explore.show(EXPLORE[0]);
  explore.show(EXPLORE[1]);
  explore.hide(true);
  if (__g.playing()) bad('a paused battle starts by itself');
  explore.show(EXPLORE[0]);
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
  out.push(`${innerWidth}x${innerHeight}, second ${at}: ${EXPLORE.length} entries, ${shown} pins in the story's own view`);
  return out;
};
