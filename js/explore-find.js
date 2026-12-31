// "Explore": the regiment finder. The field above the list, its results, and what the card says about a regiment. Index: find-index.js
'use strict';
function makeExploreFind(o) {
  // o: list (its element), pick(entry), units() of the scene on the table
  let typed = '',
    out = null,
    input = null;
  function fill(to) {
    const f = to.appendChild(xmake('div', 'xfind')),
      l = f.appendChild(xmake('label', '', 'Find a regiment or a state'));
    input = f.appendChild(xmake('input'));
    l.htmlFor = input.id = 'xfindbox';
    Object.assign(input, { type: 'search', placeholder: '20th Maine, or Texas', autocomplete: 'off', enterKeyHint: 'search', value: typed });
    input.setAttribute('spellcheck', 'false');
    out = f.appendChild(xmake('div', 'xfound'));
    out.setAttribute('aria-live', 'polite');
    input.oninput = () => {
      typed = input.value;
      show();
    };
    input.onkeydown = e => {
      if (e.key === 'Enter' && out.querySelector('li button')) out.querySelector('li button').click();
      if (e.key === 'Escape' && typed) {
        e.stopPropagation();
        input.value = typed = '';
        show();
      }
    };
    show();
  }
  function show() {
    out.textContent = '';
    const on = !!FINDER.words(typed).length;
    o.list.classList.toggle('finding', on);
    if (!on) return;
    const all = FINDER.search(typed),
      outside = OUTSIDE.filter(([name]) => FINDER.words(typed).every(w => (w[0] === '#' ? parseInt(name) === +w.slice(1) : FINDER.plain(name).some(h => h.startsWith(w)))));
    out.append(xmake('p', 'xcount', all.length ? `${all.length} ${all.length === 1 ? 'regiment' : 'regiments'} on this field` : 'Nothing found on this field'));
    if (!all.length && !outside.length) out.append(xmake('p', '', 'Try a number and a state, like 26th North Carolina, or the name of a brigade.'));
    const ul = out.appendChild(xmake('ul'));
    all.forEach(e => {
      const b = ul.appendChild(xmake('li')).appendChild(xmake('button')),
        w = xmake('span', 'xwords'),
        n = lossOf(e.key),
        f = xmake('span', 'xface ' + e.side.toLowerCase(), parseInt(e.name) || e.name[0]);
      f.setAttribute('aria-hidden', 'true');
      w.append(xmake('b', '', e.name), xmake('span', 'xside', e.role), xmake('span', '', n ? inShort(n) : ''));
      b.append(f, w);
      b.onclick = () => pick(e, bestOf(e));
    });
    if (outside.length) {
      out.append(xmake('p', 'xcount', 'Fought outside this model'));
      const l = out.appendChild(xmake('ul', 'xout'));
      outside.forEach(([name, where]) => l.appendChild(xmake('li', '', `${name}: ${where}`)));
    }
  }
  // what a source says about one regiment, or a brigade: n = { men, killed, wounded, missing, lost, part (of 100) }; what it leaves out is null
  const say = v => v.toLocaleString('en-US'),
    parts = n => [n.killed, n.wounded, n.missing],
    known = n => parts(n).reduce((a, v) => a + (v || 0), 0),
    whole = n => (parts(n).includes(null) ? n.lost : known(n)),
    inTen = k => (k < 10 ? `${k} in 100` : `${Math.round(k / 10)} in 10`);
  function inShort(n) {
    const men = n.men ? `${say(n.men)} men` : '',
      all = whole(n),
      gone = all !== null ? `${say(all)} lost` : n.part !== null ? `about ${inTen(n.part)} lost` : known(n) ? `at least ${say(known(n))} lost` : 'losses not recorded';
    return [men, gone].filter(Boolean).join(', ');
  }
  // the scene in which it is drawn by itself comes first, then the first in which its brigade stands
  const bestOf = e => e.places.find(p => p.own) || e.places[0];
  function pick(e, p) {
    const s = SCENES.find(q => q.id === p.scene);
    o.pick(Object.assign({}, e, p, { base: e, at: s.len * 0.42, sources: sourceOf(e), text: '' }));
  }
  const sourceOf = e => {
    const n = lossOf(e.key);
    return [n ? { label: `${n.from}: ${e.name}`, url: n.url } : NUMBERS_FROM[e.side]];
  };
  function body(e, card) {
    // what the card says: how many came, how many were lost, and where else it stands on the field
    const n = lossOf(e.key),
      use = n || lossOf(e.brigade),
      p = (cls, text) => card.appendChild(xmake('p', cls, text));
    if (use) {
      const all = whole(use),
        part = all !== null && use.men ? (all / use.men) * 100 : use.part;
      p('xday', n ? inShort(n)[0].toUpperCase() + inShort(n).slice(1) : `Its brigade: about ${inShort(use)}`);
      if (part !== null) {
        const bar = card.appendChild(xmake('div', 'xlost'));
        bar.append(xmake('i'));
        bar.firstChild.style.width = clamp(part, 0, 100).toFixed(1) + '%';
      }
      const named = ['killed', 'wounded', 'missing or captured'].map((w, i) => [parts(use)[i], w]),
        told = named.filter(([v]) => v !== null).map(([v, w]) => `${say(v)} ${w}`),
        gaps = named.filter(([v]) => v === null).map(([, w]) => w);
      if (told.length) p('', `${told.join(', ')}.${gaps.length ? ` Not recorded: ${gaps.join(', ')}.` : ''}${part !== null ? ' ' + share(part / 100) : ''}`);
      if (!n) p('xnote', 'We found no sure numbers for this regiment alone.');
    } else p('', 'We found no sure numbers for this regiment.');
    const others = e.base.places,
      s = SCENES.find(q => q.id === e.scene);
    p('', e.own ? `Here: ${s.name}. The flag with its name stands over the regiment.` : `Here: ${s.name}. The model shows its whole brigade together, and the flag stands over that.`);
    if (others.length > 1) {
      p('xday', 'Where it stood');
      const row = card.appendChild(xmake('div', 'xgo'));
      others.forEach(q => {
        const k = row.appendChild(xmake('button', '', SCENES.find(w => w.id === q.scene).name));
        k.setAttribute('aria-pressed', q.scene === e.scene);
        k.onclick = () => pick(e.base, q);
      });
    }
    p('xnote', 'The numbers are estimates; other books give slightly different ones. One figure on the field stands for many men.');
  }
  const share = k =>
    k < 0.02 ? 'It was hardly engaged.' : k >= 0.95 ? 'Almost nobody was left.' : `That is about ${inTen(Math.round(k * 100))}.`;
  const unitOf = e => {
    const all = o.units();
    return all.find(u => u.id === `${e.on}:${e.reg}`) || all.find(u => u.id === e.on) || all.find(u => u.id.startsWith(e.on + ':'));
  };
  function placeOf(e, t) {
    // the middle of the men still standing, and how far they reach
    const u = unitOf(e),
      q = {};
    if (!u) return null;
    const P = u.men.filter(m => m.dead === null || m.dead > t).map(m => (manAt(m, t, q), [q.x, q.z]));
    if (!P.length) return null;
    const x = P.reduce((s, p) => s + p[0], 0) / P.length,
      z = P.reduce((s, p) => s + p[1], 0) / P.length;
    return { x, z, y: groundY(x, z), up: 6, r: clamp(Math.max(...P.map(p => Math.hypot(p[0] - x, p[1] - z))) + 2, 5, 24) };
  }
  return { fill, body, placeOf, pick, bestOf, unitOf, focus: () => input.focus(), box: () => input };
}
