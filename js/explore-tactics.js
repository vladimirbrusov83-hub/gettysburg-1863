// "Explore": the tactics view. One step at a time: its sentence, its drawings on the ground, their names, and a key to the colours.
'use strict';
function makeExploreTactics(o) {
  // o: ground, camera, seek(second of the charge), fly(step or null: the camera of the whole view), free(): the walls names keep clear of
  const names = [],
    v = new THREE.Vector3(),
    KEY = [['red', 'Confederate'], ['blue', 'Union'], ['pale', 'Ground']];
  function wipe() {
    names.splice(0).forEach(n => n.el.remove());
    document.body.classList.remove('xview');
  }
  function open(e, card, add) {
    document.body.classList.add('xview');
    const say = card.appendChild(xmake('p', 'xsay')),
      row = card.appendChild(xmake('div', 'xsteps')),
      back = add('button', '', 'Back', row),
      count = row.appendChild(xmake('span')),
      next = add('button', '', 'Next step', row),
      key = card.appendChild(xmake('p', 'xkey'));
    KEY.forEach(([c, word]) => {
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
      o.seek(s.when);
      o.ground.wipe();
      // earlier steps stay, fainter; a step with a camera of its own stands alone
      e.steps.forEach((k, i) => (i === step || (i < step && !s.camera)) && k.draw.forEach(d => o.ground.draw(d, i < step)));
      names.splice(0).forEach(k => k.el.remove());
      for (const [x, z, word] of s.names || []) {
        const el = document.getElementById('xpins').appendChild(xmake('span', 'xname', word));
        names.push({ el, x, z });
      }
      if (s.camera || (was && was.camera)) o.fly(s.camera ? s : e);
    };
    back.onclick = () => turnTo(step - 1);
    next.onclick = () => turnTo(step + 1);
    turnTo(0);
  }
  function tick() {
    // names follow their place; one that would lie under the card or over another name moves aside a little, or is left out
    if (!names.length) return;
    const taken = o.walls();
    for (const n of names) {
      v.set(n.x, groundY(n.x, n.z) + 2, n.z).project(o.camera);
      const w = n.el.offsetWidth,
        h = n.el.offsetHeight,
        X = ((v.x + 1) / 2) * innerWidth - w / 2,
        Y = ((1 - v.y) / 2) * innerHeight - h / 2,
        free = ([x, y]) =>
          v.z < 1 && x > 4 && y > 4 && x + w < innerWidth - 4 && y + h < innerHeight - 4 &&
          !taken.some(r => x + w > r.left && x < r.right && y + h > r.top && y < r.bottom),
        // on its place, or else a little above, below or beside it
        put = [[0, 0], [0, -h], [0, h], [-w / 2, 0], [w / 2, 0], [-w / 2, h], [w / 2, h], [0, -2 * h], [0, 2 * h]].map(([a, b]) => [X + a, Y + b]).find(free),
        [x, y] = put || [X, Y];
      n.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      n.el.style.visibility = put ? 'visible' : 'hidden';
      if (put) taken.push({ left: x, right: x + w, top: y, bottom: y + h });
    }
  }
  return { open, tick, wipe, names };
}
