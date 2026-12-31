// Runs inside the page (node tools/check.js finder [size]): every regiment has a place, a flag that can be seen and numbers that make sense.
window.findChecks = async function () {
  const out = [],
    bad = m => out.push(`FAIL finder: ${innerWidth}: ${m}`),
    all = k => [...document.querySelectorAll(k)],
    wait = ms => new Promise(r => setTimeout(r, ms)),
    { explore, set } = __g,
    box = b => b.getBoundingClientRect(),
    L = FINDER.build();
  __g.pause();
  // ---- the index and the numbers ----
  const roster = Object.values(ROSTER).flatMap(r => r.split(', '));
  if (L.length !== roster.length) bad(`${L.length} regiments, not ${roster.length}`);
  for (const [q, n, first] of [
    ['20th Maine', 1, '20th Maine'], ['twentieth maine', 1, '20th Maine'], ['26 NC', 1, '26th North Carolina'], ['Iron Brigade', 5], ['texas brigade', 4],
    ['2nd Mass.', 1, '2nd Massachusetts'], ['11th US infantry', 1], ['69th Pennsylvania', 1], ['9th Virginia', 1, '9th Virginia'], ['xyz', 0], ['Louisiana Tigers', 5],
  ]) {
    const r = FINDER.search(q);
    if (r.length !== n || (first && r[0].name !== first)) bad(`“${q}” finds ${r.length}: ${r.slice(0, 3).map(e => e.name)}`);
  } // prettier-ignore
  let sure = 0;
  for (const e of L) {
    if (!e.places.length) bad(`${e.name} stands nowhere`);
    const n = lossOf(e.key),
      b = lossOf(e.brigade);
    if (!b || !b.men || [b.killed, b.wounded, b.missing].includes(null)) bad(`no numbers for ${e.own}`);
    if (!n) continue;
    const sum = (n.killed || 0) + (n.wounded || 0) + (n.missing || 0);
    if (n.men || sum || n.lost) sure++;
    if ((n.men && (n.men < 20 || Math.max(sum, n.lost || 0) > n.men)) || (n.lost && n.lost < sum) || n.part > 100) bad(`${e.name}: the numbers cannot be right`);
    if (!/^https:\/\/[^ ]+\/$/.test(n.url || '')) bad(`${e.name}: no source`);
    if (b && n.men > b.men) bad(`${e.name} is larger than its brigade`);
  }
  // ---- every place, scene by scene: there is a unit, with men on the ground ----
  for (const s of SCENES) {
    set(s.from + s.len * 0.42);
    await wait(60);
    for (const e of L)
      for (const p of e.places.filter(p => p.scene === s.id)) if (!explore.finder.placeOf(Object.assign({}, e, p), s.len * 0.42)) bad(`${e.name}: nobody in ${s.id} (${p.on})`);
  }
  // ---- typing, choosing, the card, another scene, closing ----
  set(0);
  explore.find();
  await wait(500);
  let box1 = document.getElementById('xfindbox'); // the list is made anew with every scene
  const type = q => ((box1.value = q), box1.dispatchEvent(new Event('input')));
  if (document.activeElement !== box1) bad('the field is not ready for typing');
  if (parseFloat(getComputedStyle(box1).fontSize) < 16) bad('phones zoom in on a field with letters under 16 px');
  for (const q of ['20th Maine', '26 NC', '9th Virginia', '3rd West Virginia', '5th US']) {
    explore.find();
    await wait(100);
    box1 = document.getElementById('xfindbox');
    type(q);
    await wait(50);
    const rows = all('.xfound li button');
    if (q === '5th US') {
      if (!document.querySelector('.xout')) bad('5th U.S. Cavalry is not told to be outside');
      continue;
    }
    if (!rows.length) {
      bad(`nothing for ${q}`);
      continue;
    }
    if (box(rows[0]).height < 43.5 || box(rows[0]).right > innerWidth) bad(`the result for ${q} does not fit`);
    rows[0].click();
    await wait(2300);
    const card = all('.xcard:not([hidden])')[0],
      e = explore.open();
    if (!card || !e || e.kind !== 'unit') {
      bad(`no card for ${q}`);
      continue;
    }
    const r = box(card);
    if (r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || r.top < 0 || card.scrollWidth > card.clientWidth) bad(`the card of ${q} does not fit`);
    if (/null|undefined|NaN/.test(card.textContent)) bad(`the card of ${q} says ${card.textContent.match(/.{12}(null|undefined|NaN).{8}/)}`);
    const u = explore.finder.placeOf(e, __g.clock() - SCENES.find(s => s.id === e.scene).from),
      v = new THREE.Vector3(u.x, u.y + 1, u.z).project(__g.camera);
    if (v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) bad(`${q} stands outside the picture`);
    const other = all('.xgo button[aria-pressed=false]')[0];
    if (other) {
      other.click();
      await wait(1200);
      if (explore.open().scene === e.scene) bad(`${q}: the other scene does not open`);
    }
  }
  out.push(`finder ${innerWidth}: ${L.length} regiments, ${sure} with numbers of their own`);
  return out;
};
