// "Explore": the tactics view. One step at a time: its sentence, its drawings on the ground, their names, and a key to the colours.
'use strict';
function makeExploreTactics(o) {
  // o: ground, camera, calm (less motion wanted), redraw(), seek(second of the scene),
  // fly(step or null: the camera of the whole view), free(): the walls names keep clear of
  const names = [],
    v = new THREE.Vector3(),
    KEY = [['red', 'Confederate'], ['blue', 'Union'], ['pale', 'Ground'], ['dash', 'Falls back, or only a plan']];
  let run = null; // the battle moving on from one step to the next
  function wipe() {
    run = null;
    names.splice(0).forEach(n => n.el.remove());
    document.body.classList.remove('xview');
  }
  function open(e, card, add) {
    document.body.classList.add('xview');
    const say = card.appendChild(xmake('p', 'xsay')),
      force = card.appendChild(xmake('div', 'xforce')),
      row = card.appendChild(xmake('div', 'xsteps')),
      back = add('button', '', 'Back', row),
      count = row.appendChild(xmake('span')),
      next = add('button', '', 'Next step', row),
      key = card.appendChild(xmake('p', 'xkey'));
    const used = c => e.steps.some(s => s.draw.some(d => (c === 'dash' ? d.dash : d.color === c)));
    KEY.filter(([c]) => used(c)).forEach(([c, word]) => {
      const k = key.appendChild(xmake('span', '', word));
      k.prepend(xmake('i', c));
    });
    let step = -1;
    say.setAttribute('aria-live', 'polite');
    const turnTo = n => {
      n = clamp(n, 0, e.steps.length - 1);
      if (n === step) return;
      const s = e.steps[n],
        was = e.steps[step];
      step = n;
      say.textContent = s.say;
      count.textContent = `${step + 1} of ${e.steps.length}`;
      back.setAttribute('aria-disabled', step === 0);
      next.setAttribute('aria-disabled', step === e.steps.length - 1);
      weigh(force, s.force);
      // going on, the battle itself moves on to the next step; going back, or with less motion, it jumps
      const now = performance.now();
      run = null;
      if (was && s.when > was.when && n === e.steps.indexOf(was) + 1 && !o.calm) run = { a: was.when, b: s.when, from: now };
      o.seek(run ? run.a : s.when);
      o.ground.wipe();
      // earlier steps stay, fainter; a step with a camera of its own stands alone
      e.steps.forEach((k, i) => {
        if (i > step || (i < step && s.camera)) return;
        k.draw.forEach((d, j) => o.ground.draw(d, i < step, i === step && !o.calm ? now + 150 + j * 220 : undefined));
      });
      names.splice(0).forEach(k => k.el.remove());
      for (const [x, z, word, color] of s.names || []) {
        const el = document.getElementById('xpins').appendChild(xmake('span', 'xname ' + (color || inkAt(s.draw, x, z)), word));
        names.push({ el, x, z });
      }
      if (s.camera || (was && was.camera)) o.fly(s.camera ? s : e);
    };
    back.onclick = () => turnTo(step - 1);
    next.onclick = () => turnTo(step + 1);
    turnTo(0);
  }
  function sign(list) {
    // names without drawings, for the view from a commander's place: [x, z, word, colour, metres up]
    names.splice(0).forEach(k => k.el.remove());
    for (const [x, z, word, color, up] of list) names.push({ x, z, up, el: document.getElementById('xpins').appendChild(xmake('span', 'xname ' + color, word)) });
  }
  function inkAt(draw, x, z) {
    // a name has the colour of the drawing nearest to it
    let best = 1e9,
      ink = 'pale';
    for (const d of draw) {
      const p = d.area || d.line || d.arrow;
      p.forEach((a, i) => {
        const b = p[i + 1] || (d.area ? p[0] : a),
          l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2,
          u = l ? clamp(((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l, 0, 1) : 0,
          far = Math.hypot(x - lerp(a[0], b[0], u), z - lerp(a[1], b[1], u));
        if (far < best) [best, ink] = [far, d.color];
      });
    }
    return ink;
  }
  function weigh(to, f) {
    // how many men on each side in this step: two bars. force: { red: [men, who, 'guns' instead of men], blue: … }
    to.textContent = '';
    if (!f) return;
    const most = Math.max(f.red[0], f.blue[0]);
    for (const c of ['red', 'blue']) {
      const p = to.appendChild(xmake('p', c)),
        bar = xmake('i');
      bar.style.width = ((100 * f[c][0]) / most).toFixed(1) + '%';
      p.append(xmake('span', '', `${f[c][1]}: ${f[c][0] % 10 ? '' : 'about '}${f[c][0].toLocaleString('en-US')} ${f[c][2] || 'men'}`), bar);
    }
  }
  function tick() {
    const now = performance.now();
    if (run) {
      const u = clamp((now - run.from) / 1500, 0, 1),
        { a, b } = run;
      if (u >= 1) run = null;
      o.seek(lerp(a, b, u * u * (3 - 2 * u)));
    }
    if (o.ground.grow(now)) o.redraw();
    // names follow their place; one that would lie under the card or over another name moves aside a little, or is left out
    if (!names.length) return;
    const taken = o.walls();
    for (const n of names) {
      v.set(n.x, groundY(n.x, n.z) + (n.up || 2), n.z).project(o.camera);
      const w = n.el.offsetWidth,
        h = n.el.offsetHeight,
        X = ((v.x + 1) / 2) * innerWidth - w / 2,
        Y = ((1 - v.y) / 2) * innerHeight - h / 2,
        free = ([x, y]) =>
          v.z < 1 && x > 4 && y > 4 && x + w < innerWidth - 4 && y + h < innerHeight - 4 &&
          !taken.some(r => x + w > r.left && x < r.right && y + h > r.top && y < r.bottom),
        // over its place on a short stem, or else a little above, below or beside it
        tries = [[0, -h / 2 - 16], [0, 0], [0, -h], [0, h], [-w / 2, 0], [w / 2, 0], [-w / 2, h], [w / 2, h], [0, -2 * h], [0, 2 * h]] // prettier-ignore
          .map(([a, b]) => [X + a, Y + b]),
        put = tries.find(free),
        [x, y] = put || [X, Y];
      n.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      n.el.classList.toggle('stem', put === tries[0]);
      n.el.style.visibility = put ? 'visible' : 'hidden';
      if (put) taken.push({ left: x, right: x + w, top: y, bottom: y + h });
    }
  }
  return { open, tick, wipe, sign, names };
}
