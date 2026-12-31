// Sound, made on the spot from noise and simple tones: no recordings, no voices. Off until the button is pressed.
// What is heard comes from the same tables as the picture: every gun, the musketry in small groups, shells striking.
'use strict';
// steady layers of each scene: how loud, and where [x, z] if they have a place; drums: [from, to, x, z]
const AIR = {
  buford: { wind: 0.5, hooves: [0.3, -200, -470] },
  reynolds: { wind: 0.4, tread: [0.5, -190, -400], drums: [0.5, 8, -180, -380] },
  afternoon: { wind: 0.4 },
  retreat: { wind: 0.4, tread: [0.7, 60, -300], wheels: [0.4, 60, -300] },
  left: { wind: 0.4 },
  roundtop: { wind: 0.5 },
  hills: { wind: 0.5 },
  culps: { wind: 0.5 },
  cannonade: { wind: 0.4 },
  charge: { wind: 0.5, tread: [0.8, -110, 10, 40], drums: [1, 30, -150, 20] },
  rain: { wind: 0.5, rain: 1, wheels: [0.9, -170, -485], tread: [0.5, -250, -310] },
  town: { wind: 0.4, wheels: [0.8, 90, -350], tread: [0.2, 90, -350] },
  address: { wind: 0.6, tread: [0.6, 91, -300, 14], drums: [0.7, 11, 91, -290] },
};
const VOICES = 30; // single sounds heard at once, at most
function noiseList(shots, guns, hits, drums) {
  // [second, what, x, z, loudness, how many], in order of time; muskets close together in time and place become one crackle
  const E = [],
    M = new Map();
  shots.forEach(([t, x, z]) => {
    const k = [Math.floor(t * 8), Math.floor(x / 50), Math.floor(z / 50)].join(),
      q = M.get(k);
    if (q) q[5]++;
    else M.set(k, [t, 'musket', x, z, 0, 1]);
  });
  M.forEach(q => {
    q[4] = Math.min(1, 0.4 + 0.12 * q[5]);
    E.push(q);
  });
  guns.forEach(g => gunShots(g).forEach(t => E.push([t, 'cannon', g.x, g.z, 1, 1])));
  hits.forEach(([t, x, z]) => E.push([t, 'burst', x, z, 0.8, 1]));
  if (drums) {
    const [a, b, x, z] = drums,
      beat = 0.54; // quick time, about 110 steps a minute
    for (let i = 0; a + i * beat < b; i++) for (const [u, v] of i % 4 === 3 ? [[0, 1], [0.25, 0.5], [0.5, 0.8], [0.75, 0.5]] : [[0, 1], [0.5, 0.45]]) E.push([a + (i + u) * beat, 'drum', x, z, v * 0.5, 1]); // prettier-ignore
  }
  return E.sort((p, q) => p[0] - q[0]);
}
function makeSound(ac, out) {
  // ac: a live or an offline audio context
  const R = ac.sampleRate,
    r = rng(31),
    buf = (secs, fn) => {
      const b = ac.createBuffer(1, Math.floor(secs * R), R),
        d = b.getChannelData(0);
      fn(d);
      let m = 0;
      for (const v of d) m = Math.max(m, Math.abs(v));
      for (let i = 0; i < d.length; i++) d[i] *= 0.9 / (m || 1);
      return b;
    },
    // noise through a simple filter that closes as the sound dies away
    boom = (secs, fall, open, shut, tone) =>
      buf(secs, d => {
        let lp = 0;
        for (let i = 0; i < d.length; i++) {
          const t = i / R,
            e = Math.min(1, t * 900) * Math.exp(-t * fall) * Math.min(1, (d.length - i) / 400);
          lp += (r() * 2 - 1 - lp) * lerp(shut, open, Math.exp(-t * fall * 1.5));
          d[i] = e * (lp + (tone ? 0.5 * Math.sin(TAU * tone * t * (1 - 0.18 * Math.min(1, t))) : 0));
        }
      }),
    // short knocks strewn over a loop: feet, hooves, wheels, far-off musketry, drops
    strewn = (secs, every, len, open) =>
      buf(secs, d => {
        for (let t = 0; t < secs - len - 0.01; t += r.r(every * 0.4, every * 1.6)) {
          const s = Math.floor(t * R),
            n = Math.floor(len * R),
            a = r.r(0.25, 1);
          let lp = 0;
          for (let i = 0; i < n; i++) {
            lp += (r() * 2 - 1 - lp) * open;
            d[s + i] += a * lp * Math.exp((-i / n) * 6) * Math.min(1, i / 30);
          }
        }
      });
  const ONE = {
      musket: [0, 1, 2].map(() => boom(0.5, 13, 0.8, 0.12)),
      cannon: [0, 1].map(() => boom(2.4, 2.6, 0.35, 0.012, 52)),
      burst: [boom(0.9, 6, 0.3, 0.03, 70)],
      drum: [boom(0.16, 34, 0.5, 0.2, 190)],
    },
    LOUD = { musket: 0.42, cannon: 1.15, burst: 0.6, drum: 0.3 },
    noise = buf(3, d => {
      for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
    });
  const gain = v => {
      const n = ac.createGain();
      n.gain.value = v;
      return n;
    },
    filt = (type, f) => {
      const n = ac.createBiquadFilter();
      n.type = type;
      n.frequency.value = f;
      return n;
    },
    chain = (...n) => (n.reduce((a, b) => (a.connect(b), b)), n[n.length - 1]),
    squeeze = (threshold, ratio, attack, release) => {
      const c = ac.createDynamicsCompressor();
      Object.entries({ threshold, ratio, attack, release }).forEach(([k, v]) => (c[k].value = v));
      return c;
    },
    master = gain(0);
  chain(master, squeeze(-18, 5, 0.004, 0.2), gain(1.3), squeeze(-7, 20, 0.001, 0.12), gain(0.6), out);
  const beds = {},
    bed = (k, b, vol, ...f) => {
      const s = ac.createBufferSource(),
        g = gain(0);
      s.buffer = b;
      s.loop = true;
      chain(s, ...f, g, master);
      s.start();
      beds[k] = { g, vol };
    };
  bed('wind', noise, 0.05, filt('lowpass', 380), filt('highpass', 80));
  bed('rain', noise, 0.09, filt('highpass', 1400), filt('lowpass', 7000));
  bed('tread', strewn(5, 0.03, 0.07, 0.1), 0.35, filt('lowpass', 900));
  bed('hooves', strewn(5, 0.09, 0.08, 0.14), 0.4, filt('lowpass', 1100));
  bed('wheels', strewn(5, 0.06, 0.16, 0.05), 0.5, filt('lowpass', 500));
  bed('rattle', strewn(6, 0.03, 0.09, 0.4), 0.4, filt('lowpass', 2600), filt('highpass', 250));
  const place = (x, z, cam) => {
    const dx = x - cam.x,
      dz = z - cam.z,
      d = Math.hypot(dx, cam.y, dz);
    return { d, g: 1 / (1 + Math.pow(d / 85, 1.6)), pan: clamp((dx * cam.rx + dz * cam.rz) / Math.max(20, d), -1, 1) * 0.7 };
  };
  let ends = [],
    open = false,
    fire = 0,
    most = 0;
  function play([, kind, x, z, v], cam, when) {
    ends = ends.filter(t => t > when);
    if (ends.length >= (kind === 'cannon' ? VOICES : VOICES - 10)) return; // guns are never crowded out by muskets
    const P = place(x, z, cam),
      s = ac.createBufferSource(),
      g = gain(LOUD[kind] * v * P.g),
      far = filt('lowpass', clamp(9000 * Math.exp(-P.d / 130), 350, 9000)); // from far away only the low part arrives
    s.buffer = r.pick(ONE[kind]);
    s.playbackRate.value = r.r(0.88, 1.14);
    let n = chain(s, far, g);
    if (ac.createStereoPanner) {
      const p = ac.createStereoPanner();
      p.pan.value = P.pan;
      n = chain(n, p);
    }
    n.connect(master);
    s.start(when);
    ends.push(when + s.buffer.duration / s.playbackRate.value);
    most = Math.max(most, ends.length);
  }
  return {
    most: () => most,
    isOpen: () => open,
    // how loud everything together is: 0 when paused, soft in the dark between two scenes
    volume(v, when) {
      open = v > 0;
      master.gain.setTargetAtTime(v, when, v ? 0.15 : 0.06);
    },
    // the clock went from prev to t inside one scene
    step(id, list, prev, t, cam, when) {
      const A = AIR[id] || { wind: 0.4 };
      let near = 0;
      for (const e of list) {
        if (e[0] <= prev) continue;
        if (e[0] > t) break;
        if (e[1] === 'musket') near += e[5] * place(e[2], e[3], cam).g;
        play(e, cam, when);
      }
      const dt = Math.max(0.001, t - prev);
      fire = lerp(fire, near / dt, Math.min(1, dt * 2.5)); // musket shots a second, as heard from here
      for (const k in beds) {
        const a = k === 'rattle' ? Math.min(1, fire / 22) : A[k] || 0,
          v = !a ? 0 : a.length ? (a[3] && t > a[3] ? 0 : a[0] * place(a[1], a[2], cam).g * 1.3) : a;
        beds[k].g.gain.setTargetAtTime(v * beds[k].vol, when, 0.25);
      }
    },
  };
}
function soundButton(btn, camera) {
  // the live side: nothing is created before the first press
  let ac = null,
    S = null,
    on = false,
    was = 0,
    scene = '';
  const label = () => {
    btn.setAttribute('aria-pressed', on);
    btn.title = on ? 'Turn sound off' : 'Turn sound on';
    btn.setAttribute('aria-label', btn.title);
  };
  label();
  btn.onclick = () => {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return (btn.hidden = true);
    on = !on;
    if (on && !ac) S = makeSound((ac = new C()), ac.destination);
    if (on) ac.resume();
    label();
  };
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    if (document.hidden) ac.suspend();
    else if (on) ac.resume();
  });
  return {
    state: () => ({ made: !!ac, on, open: !!S && S.isOpen(), running: ac ? ac.state : '' }),
    tick(id, list, t, playing, light) {
      const prev = scene === id ? was : t;
      was = t;
      scene = id;
      if (!ac) return;
      S.volume(on && playing ? light : 0, ac.currentTime);
      if (!on || !playing || t <= prev || t - prev > 0.6) return; // a jump makes no sound
      const e = camera.matrixWorld.elements,
        p = camera.position;
      S.step(id, list(), prev, t, { x: p.x, y: p.y, z: p.z, rx: e[0], rz: e[2] }, ac.currentTime);
    },
  };
}
