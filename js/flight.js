// The story's camera: slow moves within a shot, and flights like a drone's from one shot or scene to the next. All worked out from the clock.
'use strict';
const VIA = {
  // between two scenes: see = the place [x, z] the camera flies past and looks at while the armies change, out and into = metres it drifts along
  // its view when it leaves (minus: backing away) and when it arrives, up = metres higher on the way,
  // at = how far along (0..1) the armies change, fly = seconds the flight takes (left out: worked out from the distance),
  // turns = when the look at the place is reached, when the look at the next scene begins and when it is reached (0..1).
  // see must lie on the way to the next scene, or the camera seems to set off in the wrong direction
  reynolds: { see: [-420, -260], out: -70, into: 40, up: 16, at: 0.47, fly: 11 }, // a short look over the fields south-west of the ridge, then back to the fight
  afternoon: { see: [270, -270], out: -110, into: 150, up: 10, at: 0.47 }, // over the town to the hills behind it
  retreat: { see: [25, 40], out: -150, into: 130, up: 14, at: 0.41, fly: 19, turns: [0.41, 0.4, 0.96] }, // eyes ahead: round over the open fields, then the town
  left: { see: [130, 370], out: 110, into: 110, up: 10, at: 0.52 }, // night over the Union line: from 1 to 2 July
  roundtop: { see: [-40, 700], out: 110, into: 150, up: 10, at: 0.57 }, // the road south
  hills: { see: [370, 510], out: 150, into: 110, up: 10, at: 0.47 }, // over the crest and round the back of the Union line
  culps: { see: [-20, -600], out: -80, into: 150, up: 48, at: 0.42 }, // the town at night: from 2 to 3 July
  cannonade: { see: [220, 330], out: 110, into: 150, up: 18, at: 0.47 }, // the country behind Cemetery Ridge
  charge: { see: [-520, 60], out: -110, into: 150, up: 10, at: 0.57 }, // across the open ground to the woods the attack comes from
  rain: { see: [90, -500], out: 110, into: 80, up: 26, at: 0.52 }, // the town at night: from 3 to 4 July
  town: { see: [316, -343], out: -110, into: 60, up: 40, at: 0.58 }, // the hills east of the town: from 4 July to the weeks after
  address: { see: [-150, -401], out: 110, into: 110, up: 28, at: 0.5 }, // west over the edge of the town: from summer to November
};
const STEEP = -0.4; // between scenes the camera never looks further down than this
const HOVER = 1.5; // a flight between scenes begins and ends this many seconds inside them; the rest is time added between the two
const headOf = k => (k[4] * PI) / 180,
  placeOf = k => [k[1] - Math.sin(headOf(k)) * k[5], k[2] + Math.cos(headOf(k)) * k[5]], // where the camera of a key stands
  seat = (s, n, end) => {
    const C = s.shots[n];
    return placeOf(C[end ? C.length - 1 : 0]);
  },
  apart = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]),
  turned = a => a - TAU * Math.round(a / TAU),
  ease = k => k * k * k * (k * (k * 6 - 15) + 10); // starts and stops with no jolt at all
SCENES.forEach((s, i) => {
  // from: when the scene's own clock is at 0. at: when its people take the place of the last scene's, in the middle of the flight
  const w = SCENES[i - 1];
  s.fly = w ? VIA[s.id].fly || clamp(5 + apart(seat(w, w.shots.length - 1, true), seat(s, 0)) / 40, 14.5, 20) : 0;
  s.via = VIA[s.id];
  if (w) {
    // all turns of the flight are counted from the heading towards the place it passes, settled once, so the camera never changes its mind about the way round
    const last = w.shots[w.shots.length - 1],
      P = seat(w, w.shots.length - 1, true),
      Q = seat(s, 0),
      ref = Math.atan2(s.via.see[0] - (P[0] + Q[0]) / 2, s.via.see[1] - (P[1] + Q[1]) / 2),
      from = yaw => ref + turned(yaw - ref);
    s.via.yaws = [from(PI - headOf(last[last.length - 1])), ref, from(PI - headOf(s.shots[0][0]))];
  }
  s.gap = w ? s.fly - 2 * HOVER : 0;
  s.from = w ? w.from + w.len + s.gap : 0;
  s.land = w ? s.from + HOVER : 0;
  s.at = w ? s.land - s.fly * (1 - (s.via.at || 0.5)) : 0;
  s.hops = s.shots.slice(1).map((C, k) => {
    const d = apart(seat(s, k, true), seat(s, k + 1)),
      last = s.shots[k],
      mid = (last[last.length - 1][0] + C[0][0]) / 2,
      swing = Math.abs(turned(headOf(C[0]) - headOf(last[last.length - 1]))),
      len = clamp(Math.max(3.6 + d / 58, 2 + swing * 2.4) * (s.calm || 1), 4, 10); // calm: a slower turn
    return { a: mid - len / 2, b: mid + len / 2, mid, up: (s.lift && s.lift[k]) || clamp(d * 0.1, 5, 34) }; // lift: over the roofs
  });
});
const sceneAt = t => {
  let i = SCENES.length - 1;
  while (i > 0 && t < SCENES[i].at) i--;
  return i;
};
const flightAt = t => {
  // the flight between two scenes that is going on, as [the scene ahead, how far along 0..1]
  for (let i = 1; i < SCENES.length; i++) {
    const s = SCENES[i],
      u = (t - s.land + s.fly) / s.fly;
    if (u > 0 && u < 1) return [i, u];
  }
  return null;
};
const flying = t => {
  const s = SCENES[sceneAt(t)],
    a = t - s.from;
  return !!flightAt(t) || s.hops.some(h => a > h.a && a < h.b);
};
const freeAt = t => {
  // 0..1: how much of the viewer's own turn is kept. None in the middle of a flight, so nobody sees the armies change places
  let w = 1;
  for (const s of SCENES) if (s.fly) w = Math.min(w, Math.max(1 - sstep(s.land - s.fly - 2, s.land - s.fly * 0.65, t), sstep(s.land - s.fly * 0.35, s.land, t)));
  return w;
};
const FADE = 0.8;
const darkAt = t => {
  // 0..1: the hush between two scenes; also a real fade of the picture for viewers who hold the camera themselves or asked for less motion
  let d = 0;
  for (const s of SCENES) if (s.gap) d = Math.max(d, 1 - clamp((Math.abs(t - s.at) - 0.05) / FADE, 0, 1));
  return d;
};
const DRIFT = 2.2;
function glide(T, V, a) {
  // one smooth curve through the values V at the times T: it never halts at a key, and past either end it drifts on and slowly dies away
  const n = T.length - 1,
    slope = i => {
      if (!n) return 0;
      if (i === 0) return (V[1] - V[0]) / (T[1] - T[0]);
      if (i === n) return (V[n] - V[n - 1]) / (T[n] - T[n - 1]);
      const p = T[i] - T[i - 1],
        q = T[i + 1] - T[i];
      return (((V[i] - V[i - 1]) / p) * q + ((V[i + 1] - V[i]) / q) * p) / (p + q);
    };
  if (a <= T[0]) return V[0] - slope(0) * DRIFT * (1 - Math.exp((a - T[0]) / DRIFT));
  if (a >= T[n]) return V[n] + slope(n) * DRIFT * (1 - Math.exp((T[n] - a) / DRIFT));
  let i = 0;
  while (a > T[i + 1]) i++;
  const h = T[i + 1] - T[i],
    u = (a - T[i]) / h,
    w = 1 - u;
  return w * w * (1 + 2 * u) * V[i] + u * u * (3 - 2 * u) * V[i + 1] + h * u * w * (w * slope(i) - u * slope(i + 1));
}
const TRACKS = new Map();
function trackOf(C) {
  // the columns of a shot: times, look-at x, z and height, heading, distance, camera height. Heights are taken from the ground once, at the keys
  let q = TRACKS.get(C);
  if (!q) {
    const g = C.map(k => groundY(k[1], k[2]));
    q = { T: C.map(k => k[0]), V: [1, 2, 0, 0, 5, 0].map(i => C.map(k => k[i])), lens: C.map(k => k[7] || 1) };
    q.V[2] = C.map((k, i) => g[i] + k[3]);
    q.V[3] = C.map(headOf);
    q.V[5] = C.map((k, i) => g[i] + k[6]);
    TRACKS.set(C, q);
  }
  return q;
}
function shotPose(s, n, a, tall) {
  // where the camera stands during one shot: place, heading, tilt and distance. Narrow screens stand further back
  const { T, V, lens } = trackOf(s.shots[n]),
    [x, z, y, h, d, up] = V.map(v => glide(T, v, a)),
    f = tall ? 1.18 : 1;
  return Object.assign(poseOf(x - Math.sin(h) * d * f, y + (up - y) * f, z + Math.cos(h) * d * f, x, y, z), { lens: clamp(glide(T, lens, a), 0.75, 1.3) });
}
function poseOf(x, y, z, tx, ty, tz) {
  const h = Math.hypot(tx - x, tz - z);
  return { x, y, z, yaw: Math.atan2(tx - x, tz - z), tilt: Math.atan2(ty - y, h), d: Math.hypot(h, ty - y) };
}
function between(A, B, u, up) {
  // part of the way along a flight: over the top by `up` metres. The eyes go ahead of the body, and lift to the horizon on a long way
  const k = ease(u),
    e = ease(clamp(u * 1.18, 0, 1));
  return {
    x: lerp(A.x, B.x, k),
    y: lerp(A.y, B.y, k) + up * Math.sin(PI * k) ** 2,
    z: lerp(A.z, B.z, k),
    yaw: turnTo(A.yaw, B.yaw, e),
    tilt: lerp(A.tilt, B.tilt, e) + Math.min(up * 0.004, 0.1) * Math.sin(PI * e) ** 2,
    d: lerp(A.d, B.d, k),
    lens: lerp(A.lens || 1, B.lens || 1, k),
  };
}
const bend = (a, b, c, d, k) => (1 - k) ** 3 * a + 3 * (1 - k) ** 2 * k * b + 3 * (1 - k) * k * k * c + k ** 3 * d;
function flyBy(A, B, u, v) {
  // from one scene to the next: away from the old one, past a landmark, then eyes on the new one, coming in from behind its first view
  const path = k => [
      bend(A.x, A.x + Math.sin(A.yaw) * v.out, B.x - Math.sin(B.yaw) * v.into, B.x, k),
      bend(A.y, A.y + v.up, B.y + v.up, B.y, k),
      bend(A.z, A.z + Math.cos(A.yaw) * v.out, B.z - Math.cos(B.yaw) * v.into, B.z, k),
    ],
    [x, y, z] = path(ease(u)),
    [sx, sz] = v.see,
    far = Math.cos(B.tilt) * B.d,
    bx = B.x + Math.sin(B.yaw) * far,
    bz = B.z + Math.cos(B.yaw) * far,
    [ya, ys, yb] = v.yaws,
    [k1, k2, k3] = v.turns || [0.44, 0.48, 0.9],
    near = (yaw, k) => k + turned(yaw - k),
    toSee = near(Math.atan2(sx - x, sz - z), ys),
    toB = near(Math.atan2(bx - x, bz - z), yb),
    low = (h, m) => clamp(Math.atan2(h - y, m), STEEP, 0.03),
    p = ease(clamp((u - 0.02) / (k1 - 0.02), 0, 1)),
    q = ease(clamp((u - k2) / (k3 - k2), 0, 1));
  return {
    x,
    y,
    z,
    yaw: lerp(lerp(near(A.yaw, ya), toSee, p), toB, q),
    tilt: lerp(lerp(A.tilt, low(groundY(sx, sz) + 6, Math.hypot(sx - x, sz - z)), p), lerp(low(B.y + Math.sin(B.tilt) * B.d, Math.hypot(bx - x, bz - z)), B.tilt, sstep(0.8, 1, u)), q),
    d: lerp(A.d, B.d, ease(u)),
    lens: u < 0.5 ? lerp(A.lens, 1, ease(u * 2)) : lerp(1, B.lens, ease(u * 2 - 1)),
  };
}
function storyPose(s, a, tall, cuts) {
  // cuts: for viewers who asked for less motion the camera all but stands still in each shot, and there are no flights
  let n = 0;
  while (n < s.hops.length && a >= s.hops[n].mid) n++;
  if (cuts) {
    const C = s.shots[n],
      m = (C[0][0] + C[C.length - 1][0]) / 2;
    return shotPose(s, n, m + (a - m) * 0.25, tall);
  }
  const k = s.hops.findIndex(h => a > h.a && a < h.b);
  if (k >= 0) return between(shotPose(s, k, a, tall), shotPose(s, k + 1, a, tall), (a - s.hops[k].a) / (s.hops[k].b - s.hops[k].a), s.hops[k].up * (tall ? 1.35 : 1));
  return shotPose(s, n, a, tall);
}
function lookFrom(p, pos, tgt) {
  const c = Math.cos(p.tilt) * p.d;
  pos.set(p.x, p.y, p.z);
  tgt.set(p.x + Math.sin(p.yaw) * c, p.y + Math.sin(p.tilt) * p.d, p.z + Math.cos(p.yaw) * c);
}
function rawPose(t, tall) {
  const f = flightAt(t);
  if (!f) {
    const s = SCENES[sceneAt(t)];
    return storyPose(s, t - s.from, tall);
  }
  const s = SCENES[f[0]],
    w = SCENES[f[0] - 1];
  return flyBy(storyPose(w, t - w.from, tall), storyPose(s, t - s.from, tall), f[1], s.via);
}
const HAND = 0.7, // seconds before and after that are averaged, like the weight of a real camera
  BELL = [-3, -2, -1, 0, 1, 2, 3].map(i => [(i / 3.5) * HAND, (1 + Math.cos((PI * i) / 3.5)) / 7]),
  _hp = typeof THREE === 'undefined' ? null : new THREE.Vector3(),
  _ht = typeof THREE === 'undefined' ? null : new THREE.Vector3();
function cameraAt(t, tall, pos, tgt, cuts) {
  cameraAt.lens = 1;
  if (cuts) {
    const s = SCENES[sceneAt(t)];
    return lookFrom(storyPose(s, t - s.from, tall, true), pos, tgt);
  }
  pos.set(0, 0, 0);
  tgt.set(0, 0, 0);
  let lens = 0;
  for (const [q, w] of BELL) {
    const p = rawPose(clamp(t + q, 0, END), tall);
    lookFrom(p, _hp, _ht);
    lens += p.lens * w;
    pos.addScaledVector(_hp, w);
    tgt.addScaledVector(_ht, w);
  }
  cameraAt.lens = lens; // less than 1 = a wider view
}
const _ra = _hp && _hp.clone(),
  _rb = _hp && _hp.clone(),
  LEAN = 0.07; // about 4 degrees, the most the camera leans into a turn
function leanAt(t, tall) {
  const yaw = q => {
    cameraAt(clamp(q, 0, END), tall, _ra, _rb);
    return Math.atan2(_rb.x - _ra.x, _rb.z - _ra.z);
  };
  const a = yaw(t - 0.35),
    b = yaw(t + 0.35);
  return LEAN * Math.tanh((turned(b - a) / 0.7) * 2.2);
}
// ---------- the light ----------
const HEXES = ['sunC', 'sky', 'gnd', 'fog'],
  NUMS = ['sun', 'hemi', 'fill', 'env', 'stars'],
  mixHex = (a, b, k) => [16, 8, 0].reduce((n, q) => n | (Math.round(lerp((a >> q) & 255, (b >> q) & 255, k)) << q), 0);
const mixList = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mixList(v, b[i], k)) : lerp(a, b, k));
const NIGHT = {
  sun: 0.2, hemi: 0.46, fill: 0.28, env: 0.24, stars: 1, sky: 0x7288c4, gnd: 0x2c3040, fog: 0x1c2438,
  zen: [0.008, 0.014, 0.04], mid: [[0.02, 0.032, 0.075], [0.03, 0.04, 0.085]], low: [[0.05, 0.065, 0.12], [0.09, 0.085, 0.12]],
}; // prettier-ignore
function lightAt(t) {
  // one scene's light melts into the next while the camera flies; the sun goes behind a cloud for the moment in which it changes place
  const f = flightAt(t),
    now = SCENES[sceneAt(t)].light;
  if (!f) return now;
  const s = SCENES[f[0]],
    a = SCENES[f[0] - 1].light,
    b = s.light,
    k = smooth(clamp((t - s.at) / (s.fly * 0.7) + 0.5, 0, 1)),
    o = { dir: now.dir },
    cloud = sstep(0.1, 1.5, Math.abs(t - s.at));
  HEXES.forEach(q => (o[q] = mixHex(a[q], b[q], k)));
  NUMS.forEach(q => (o[q] = lerp(a[q], b[q], k)));
  ['zen', 'mid', 'low', 'glow'].forEach(q => (o[q] = mixList(a[q], b[q], k)));
  const g = Math.hypot(...o.glow) || 1;
  o.glow = o.glow.map(v => v / g);
  if (s.date.split(',')[0].slice(0, 12) !== SCENES[f[0] - 1].date.split(',')[0].slice(0, 12)) {
    // from one day to the next: night falls and the stars come out while the camera is on its way
    const n = 1 - ease(clamp((Math.abs(t - s.at) - 0.6) / (s.fly * 0.33), 0, 1));
    ['fog', 'sky', 'gnd'].forEach(q => (o[q] = mixHex(o[q], NIGHT[q], n)));
    NUMS.forEach(q => (o[q] = lerp(o[q], NIGHT[q], n)));
    ['zen', 'mid', 'low'].forEach(q => (o[q] = mixList(o[q], NIGHT[q], n)));
  }
  o.hemi += (1 - cloud) * o.sun * 0.6; // bright cloud, not dusk
  o.sun *= cloud;
  return o;
}
