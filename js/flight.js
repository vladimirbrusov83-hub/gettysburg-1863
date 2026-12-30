// The story's camera: slow moves within a shot, and flights like a drone's from one shot or scene to the next. All worked out from the clock.
'use strict';
const VIA = {
  // between two scenes: see = the place [x, z] the camera flies past and looks at while the armies change, out and into = metres it drifts along
  // its view when it leaves (minus: backing away) and when it arrives, up = metres higher on the way,
  // at = how far along (0..1) the armies change
  reynolds: { see: [0, -600], out: -100, into: 40, up: 12, at: 0.42 }, // the fields north of the town
  afternoon: { see: [-120, -280], out: -100, into: 150, up: 45, at: 0.42 }, // along Seminary Ridge
  retreat: { see: [-195, -200], out: -100, into: 40, up: 12, at: 0.42 }, // Seminary Ridge
  left: { see: [300, 60], out: -100, into: 40, up: 45, at: 0.42 }, // the country behind the Union line
  roundtop: { see: [-480, 340], out: -50, into: 150, up: 12, at: 0.42 }, // the fields behind the Peach Orchard
  hills: { see: [-100, 220], out: 100, into: 40, up: 45, at: 0.47 }, // over the fields below Cemetery Ridge
  culps: { see: [110, -408], out: -100, into: 40, up: 12, at: 0.42 }, // the town
  cannonade: { see: [300, 450], out: -60, into: 90, up: 25, at: 0.47 }, // the country south-east of the hills
  charge: { see: [-460, 160], out: 100, into: 150, up: 45, at: 0.52 }, // the woods the attack comes from
  rain: { see: [100, -500], out: 100, into: 90, up: 25, at: 0.52 }, // the town
};
const STEEP = -0.4; // between scenes the camera never looks further down than this
const HOVER = 1.5; // a flight between scenes begins and ends this many seconds inside them; the rest is time added between the two
const seat = (s, n, end) => {
    const C = s.shots[n];
    return C[end ? C.length - 1 : 0];
  },
  apart = (p, q) => Math.hypot(p[1] - q[1], p[3] - q[3]);
SCENES.forEach((s, i) => {
  // from: when the scene's own clock is at 0. at: when its people take the place of the last scene's, in the middle of the flight
  const w = SCENES[i - 1];
  s.fly = w ? clamp(4 + apart(seat(w, w.shots.length - 1, true), seat(s, 0)) / 45, 9.5, 16) : 0;
  s.via = VIA[s.id];
  s.gap = w ? s.fly - 2 * HOVER : 0;
  s.from = w ? w.from + w.len + s.gap : 0;
  s.land = w ? s.from + HOVER : 0;
  s.at = w ? s.land - s.fly * (1 - (s.via.at || 0.5)) : 0;
  s.hops = s.shots.slice(1).map((C, k) => {
    const d = apart(seat(s, k, true), C[0]),
      len = clamp(2.4 + d / 80, 2.8, 5);
    return { a: C[0][0] - len * 0.35, b: C[0][0] + len * 0.65, up: clamp(d * 0.12, 9, 30) };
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
function shotPose(s, n, a, tall) {
  // where the camera stands during one shot: place, heading, tilt and distance. Narrow screens stand further back
  const C = s.shots[n];
  let i = 0;
  while (i < C.length - 2 && a > C[i + 1][0]) i++;
  const p = C[i],
    q = C[i + 1],
    u = smooth(clamp((a - p[0]) / (q[0] - p[0]), 0, 1)),
    v = [1, 2, 3, 4, 5, 6].map(k => lerp(p[k], q[k], u)),
    f = tall ? 1.35 : 1,
    g = groundY(v[3], v[5]); // heights are measured from the ground the camera looks at
  return poseOf(v[3] + (v[0] - v[3]) * f, g + (v[1] - v[4]) * f, v[5] + (v[2] - v[5]) * f, v[3], g + 1, v[5]);
}
function poseOf(x, y, z, tx, ty, tz) {
  const h = Math.hypot(tx - x, tz - z);
  return { x, y, z, yaw: Math.atan2(tx - x, tz - z), tilt: Math.atan2(ty - y, h), d: Math.hypot(h, ty - y) };
}
function between(A, B, u, up) {
  // part of the way along a flight: over the top by `up` metres
  const k = smooth(u);
  return {
    x: lerp(A.x, B.x, k),
    y: lerp(A.y, B.y, k) + up * Math.sin(PI * k),
    z: lerp(A.z, B.z, k),
    yaw: turnTo(A.yaw, B.yaw, k),
    tilt: lerp(A.tilt, B.tilt, k),
    d: lerp(A.d, B.d, k),
  };
}
const turned = a => a - TAU * Math.round(a / TAU),
  bend = (a, b, c, d, k) => (1 - k) ** 3 * a + 3 * (1 - k) ** 2 * k * b + 3 * (1 - k) * k * k * c + k ** 3 * d;
function flyBy(A, B, u, v) {
  // from one scene to the next: away from the old one, past a landmark, then eyes on the new one, coming in from behind its first view
  const path = k => [
      bend(A.x, A.x + Math.sin(A.yaw) * v.out, B.x - Math.sin(B.yaw) * v.into, B.x, k),
      bend(A.y, A.y + v.up, B.y + v.up, B.y, k),
      bend(A.z, A.z + Math.cos(A.yaw) * v.out, B.z - Math.cos(B.yaw) * v.into, B.z, k),
    ],
    [x, y, z] = path(smooth(u)),
    [mx, , mz] = path(0.5),
    [sx, sz] = v.see,
    far = Math.cos(B.tilt) * B.d,
    bx = B.x + Math.sin(B.yaw) * far,
    bz = B.z + Math.cos(B.yaw) * far,
    ref = Math.atan2(sx - mx, sz - mz), // all turns are counted from here, so the camera never changes its mind about the way round
    toSee = ref + turned(Math.atan2(sx - x, sz - z) - ref),
    end = ref + turned(B.yaw - ref),
    toB = end + turned(Math.atan2(bx - x, bz - z) - end),
    low = (h, m) => clamp(Math.atan2(h - y, m), STEEP, 0.03),
    p = sstep(0.04, 0.42, u),
    q = sstep(0.52, 0.86, u);
  return {
    x,
    y,
    z,
    yaw: lerp(lerp(ref + turned(A.yaw - ref), toSee, p), toB, q),
    tilt: lerp(lerp(A.tilt, low(groundY(sx, sz) + 6, Math.hypot(sx - x, sz - z)), p), lerp(low(B.y + Math.sin(B.tilt) * B.d, Math.hypot(bx - x, bz - z)), B.tilt, sstep(0.8, 1, u)), q),
    d: lerp(A.d, B.d, smooth(u)),
  };
}
function storyPose(s, a, tall, cuts) {
  let n = s.shots.length - 1;
  while (n > 0 && a < s.shots[n][0][0]) n--;
  if (!cuts)
    for (let k = 0; k < s.hops.length; k++) {
      const h = s.hops[k];
      if (a > h.a && a < h.b) return between(shotPose(s, k, a, tall), shotPose(s, k + 1, a, tall), (a - h.a) / (h.b - h.a), h.up * (tall ? 1.35 : 1));
    }
  return shotPose(s, n, a, tall);
}
function lookFrom(p, pos, tgt) {
  const c = Math.cos(p.tilt) * p.d;
  pos.set(p.x, p.y, p.z);
  tgt.set(p.x + Math.sin(p.yaw) * c, p.y + Math.sin(p.tilt) * p.d, p.z + Math.cos(p.yaw) * c);
}
function cameraAt(t, tall, pos, tgt, cuts) {
  const f = !cuts && flightAt(t);
  if (!f) {
    const s = SCENES[sceneAt(t)];
    return lookFrom(storyPose(s, t - s.from, tall, cuts), pos, tgt);
  }
  const s = SCENES[f[0]],
    w = SCENES[f[0] - 1],
    A = storyPose(w, t - w.from, tall),
    B = storyPose(s, t - s.from, tall);
  lookFrom(flyBy(A, B, f[1], s.via), pos, tgt);
}
// ---------- the light ----------
const HEXES = ['sunC', 'sky', 'gnd', 'fog'],
  NUMS = ['sun', 'hemi', 'fill', 'env', 'stars'],
  _ca = typeof THREE === 'undefined' ? null : new THREE.Color(),
  _cb = typeof THREE === 'undefined' ? null : new THREE.Color();
const mixList = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mixList(v, b[i], k)) : lerp(a, b, k));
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
  HEXES.forEach(q => (o[q] = _ca.setHex(a[q]).lerp(_cb.setHex(b[q]), k).getHex()));
  NUMS.forEach(q => (o[q] = lerp(a[q], b[q], k)));
  ['zen', 'mid', 'low', 'glow'].forEach(q => (o[q] = mixList(a[q], b[q], k)));
  const g = Math.hypot(...o.glow) || 1;
  o.glow = o.glow.map(v => v / g);
  o.hemi += (1 - cloud) * o.sun * 0.6; // bright cloud, not dusk
  o.sun *= cloud;
  return o;
}
