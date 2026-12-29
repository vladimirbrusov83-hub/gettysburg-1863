// Joint poses of people, baked once into a small texture (carried over from the Vladimir diorama, with musket drill added).
'use strict';
const FS = .37;   // gym units are about a foot; this makes people 2.1 m tall, a little over life size so they read at tabletop scale
const KEYS = ['hy','zo','pitch','tor','twist','head','hdy','lsx','lsz','rsx','rsz','le','re','lhx','lhz','rhx','rhz','lk','rk','wx','wy','wz','vx','vy','vz'];   // w = right-hand item, v = left-hand item (angles relative to the figure)
const STAND = {hy:null, zo:0, pitch:0, tor:0, twist:0, head:0, hdy:0, lsx:0, lsz:.1, rsx:0, rsz:-.1, le:-.12, re:-.12, lhx:0, lhz:.05, rhx:0, rhz:-.05, lk:0, rk:0, wx:0, wy:0, wz:0, vx:0, vy:0, vz:0};
const arms = (sx, sz, e) => ({lsx:sx, rsx:sx, lsz:sz, rsz:-sz, le:e, re:e});
const mix = (a, b, u) => { const o = {}; for (const k of KEYS) { const p = a[k] === undefined ? STAND[k] : a[k], q = b[k] === undefined ? STAND[k] : b[k]; o[k] = p === null || q === null ? null : lerp(p, q, u); } return o; };
const keyed = fr => t => { let i = 0; while (i < fr.length - 2 && t > fr[i + 1][0]) i++; const [ta, a] = fr[i], [tb, b] = fr[i + 1]; return mix(a, b, smooth(clamp((t - ta) / (tb - ta || 1), 0, 1))); };
// legs decide the hip height, so the lower foot is always exactly on the ground
const HIP = 1.45, SHIN = 1.44;
const legDrop = (h, k) => { const a = HIP * Math.cos(h) + SHIN * Math.cos(h + k), foot = h + k; return a + Math.max(0, Math.sin(-foot) * .29, Math.sin(foot) * .49); };
const hipY = p => Math.max(legDrop(p.lhx, p.lk), legDrop(p.rhx, p.rk));
const gait = (A, K, lean, up) => t => { const a = TAU * t, leg = ph => ({h:-A * Math.sin(ph) - A * .12, k:K * Math.pow(Math.max(0, Math.cos(ph - .25)), 1.4) + .06}); const l = leg(a), q = leg(a + PI);
  return Object.assign({lhx:l.h, lk:l.k, rhx:q.h, rk:q.k, tor:lean, lsx:A * .8 * Math.sin(a), rsx:-A * .8 * Math.sin(a), le:-.35, re:-.35, twist:.08 * Math.sin(a)}, up ? up(a) : {}); };
const WALK_LEN = 4 * (HIP + SHIN) * Math.sin(.42) * FS, RUN_LEN = 4 * (HIP + SHIN) * Math.sin(.62) * FS;   // metres covered per cycle: feet do not slide
const br = (t, k) => k * Math.sin(TAU * t);
const CLIP = {}, HCLIP = {};   // horses join HCLIP in milestone 3
// fighting, falling, wounded
const READY = {tor:.16, lhx:-.6, lk:.75, rhx:.05, rk:.65, rsx:-.3, rsz:-.25, re:-1.3, wx:1.35, lsx:-.95, lsz:.1, le:-1.0}, READY_S = {tor:.12, lhx:-.5, lk:.6, rhx:.1, rk:.5, rsx:-1.0, rsz:-.3, re:-1.5, wx:-.1, lsx:-.9, lsz:.1, le:-1.0};
const DOWN_B = {hy:.4, pitch:-1.52, lsx:-.2, lsz:.3, le:-.3, rsx:.1, rsz:-.35, re:-.35, lhx:-.12, lhz:.2, lk:.25, rhx:.05, rhz:-.22, rk:.05, head:.1, hdy:.5, wx:1.57, wy:.1, vx:-1.5};
const DOWN_F = {hy:.42, pitch:1.5, lsx:-2.2, lsz:.25, le:-.5, rsx:-.5, rsz:-.3, re:-.6, lhx:.05, lhz:.22, lk:.1, rhx:-.15, rhz:-.15, rk:.4, head:-.1, hdy:.8, wx:1.57, wy:-.1, vx:1.5};
const HURT = {hy:.44, lhx:-1.5, lhz:.3, lk:.35, rhx:-1.55, rhz:-.25, rk:1.1, tor:-.1, head:.45, rsx:-.35, rsz:.3, re:-1.5, lsx:.5, lsz:.2, le:-.1, wx:1.57, wy:.1, vx:-1.4}, KNEEL = {hy:1.5, lhx:-1.45, lk:1.45, rhx:.02, rk:1.5, tor:.42, head:.4, rsx:-.7, rsz:-.1, re:-1.1, wx:-.1, lsx:-.35, lsz:-.25, le:-1.4, vx:.3};
Object.assign(CLIP, {
  ready:  t => Object.assign({}, READY, {hdy:br(t, .15), lk:.75 + br(t, .06), tor:.16 + br(t, .03)}), readyS: t => Object.assign({}, READY_S, {hdy:br(t, .15), lk:.6 + br(t, .06), wx:-.1 + br(t, .12)}),
  stab:   keyed([[0, READY], [.28, Object.assign({}, READY, {rsx:.35, re:-1.5, twist:-.3, tor:.05})], [.44, Object.assign({}, READY, {rsx:-1.3, re:-.12, wx:1.45, twist:.25, tor:.42, lhx:-.95, lk:.85, rhx:.5, rk:.12})], [.6, Object.assign({}, READY, {rsx:-1.25, re:-.15, wx:1.45, twist:.2, tor:.4, lhx:-.95, lk:.85, rhx:.5, rk:.12})], [1, READY]]),
  slash:  keyed([[0, READY_S], [.28, Object.assign({}, READY_S, {rsx:-2.75, re:-.9, wx:-.8, tor:-.12, twist:-.25})], [.44, Object.assign({}, READY_S, {rsx:-1.0, re:-.12, wx:1.75, tor:.46, twist:.25, lhx:-.9, lk:.85, rhx:.45, rk:.12})], [.6, Object.assign({}, READY_S, {rsx:-.8, re:-.12, wx:1.9, tor:.46, twist:.25, lhx:-.9, lk:.85, rhx:.45, rk:.12})], [1, READY_S]]),
  parry:  keyed([[0, READY], [.2, Object.assign({}, READY, {lsx:-1.6, le:-.75, lsz:.0, tor:-.05, wx:.7, rhx:.35, rk:.3})], [.6, Object.assign({}, READY, {lsx:-1.55, le:-.8, lsz:.0, tor:-.02, wx:.7, rhx:.35, rk:.3})], [1, READY]]),
  reel:   keyed([[0, READY], [.25, Object.assign({}, READY, {tor:-.35, head:-.3, twist:.4, lsx:-.2, lsz:.7, rsx:.2, rsz:-.7, wx:.5, rhx:.5, rk:.3})], [1, READY]]),
  dieB:   keyed([[0, READY], [.3, Object.assign({}, READY, {tor:-.4, head:-.3, lsx:-.6, lsz:.8, rsx:-.3, rsz:-.8, wx:.9, lhx:-.9, lk:1.4, rhx:-.4, rk:1.3})], [.72, DOWN_B], [1, DOWN_B]]),
  dieF:   keyed([[0, READY], [.35, Object.assign({}, KNEEL, {lhx:-.5, lk:1.9, rhx:-.2, rk:1.75, hy:1.4, tor:.7})], [.78, DOWN_F], [1, DOWN_F]]),
  sink:   keyed([[0, READY], [.45, KNEEL], [1, HURT]]), hurt: t => Object.assign({}, HURT, {head:.45 + br(t, .12), tor:-.1 + br(t, .05), hdy:br(t * 2, .12)}),
  toKnee: keyed([[0, READY], [1, KNEEL]]), kneel: t => Object.assign({}, KNEEL, {head:.4 + br(t, .1), tor:.42 + br(t, .06)}),
});
// ---------- musket drill. The musket hangs on the right hand; wx tilts it (0 = upright, 1.5 = level, pointing ahead)
const P_ = (...a) => Object.assign({}, ...a);
const CARRY = {rsx:-.45, rsz:-.05, re:-2.1, wx:-.42}, PORT = {rsx:-.35, rsz:-.1, re:-1.35, wx:.35, lsx:-.75, lsz:-.2, le:-1.2};
const AIM = {rsx:-.6, rsz:.12, re:-1.95, wx:1.52, lsx:-1.4, lsz:-.3, le:-.2, twist:-.12, head:.06}, KICK = {rsx:-.4, re:-2.15, wx:1.36, tor:-.08};
const RAM1 = {rsx:-.75, rsz:.1, re:-.9, wx:-.12, lsx:-2.3, lsz:-.3, le:-.5, head:-.1, twist:0}, RAM2 = {rsx:-.75, rsz:.1, re:-.9, wx:-.12, lsx:-1.35, lsz:-.35, le:-1.0, head:.25, twist:0};
const LEGS_F = {lhx:-.3, lk:.14, rhx:.22, rk:.06}, LEGS_K = {hy:1.5, lhx:-1.45, lk:1.45, rhx:.02, rk:1.5};
const volley = L => keyed([[0, P_(PORT, L)], [.07, P_(AIM, L)], [.12, P_(AIM, L)], [.135, P_(AIM, KICK, L)], [.2, P_(AIM, L)], [.28, P_(PORT, L)], [.38, P_(RAM2, L)],
  [.46, P_(RAM1, L)], [.54, P_(RAM2, L)], [.62, P_(RAM1, L)], [.7, P_(RAM2, L)], [.82, P_(PORT, L)], [1, P_(PORT, L)]]);
const SHOT_AT = .125;   // the moment in the firing drill when the musket goes off
Object.assign(CLIP, {
  rest:  t => P_({tor:.02 + br(t, .012), head:br(t, .05), hdy:br(t, .25), lsz:.12, le:-.25}, {rsx:-.2, rsz:-.06, re:-1.75, wx:-.1}),
  port:  t => P_(PORT, LEGS_F, {tor:.05 + br(t, .02), hdy:br(t, .3)}), portK: t => P_(PORT, LEGS_K, {tor:.1 + br(t, .02), hdy:br(t, .3)}),
  march: gait(.42, .75, .05, a => ({lsx:.34 * Math.sin(a), rsx:CARRY.rsx, rsz:CARRY.rsz, re:CARRY.re, wx:CARRY.wx})),
  charge:gait(.62, 1.3, .24, a => ({rsx:-.35, rsz:-.2, re:-1.2, wx:1.2 + .05 * Math.sin(2 * a), lsx:-.95, lsz:-.1, le:-.8})),
  flee:  gait(.62, 1.3, .22, a => ({rsx:-.25 - .15 * Math.sin(a), re:-1.0, wx:1.35, lsx:.5 * Math.sin(a), le:-1.3})),
  fire:  volley(LEGS_F), fireK: volley(LEGS_K),
  climb: keyed([[0, P_(PORT, LEGS_F)], [.25, P_({lhx:-1.3, lk:1.5, rhx:.1, rk:.2, tor:.4, lsx:-1.1, le:-.4, rsx:-.8, re:-.9, wx:.5})],
    [.5, P_({lhx:-1.0, lk:1.6, rhx:-1.0, rk:1.6, tor:.5, lsx:-.9, le:-.4, rsx:-1, re:-.8, wx:.6})], [.75, P_({lhx:-.6, lk:.5, rhx:.3, rk:1.3, tor:.25, lsx:.2, le:-.5, rsx:-.8, re:-.9, wx:.5})], [1, P_(PORT, LEGS_F)]]),
  // officers, colours, gunners
  sword: t => P_({tor:.04, lsz:.15, le:-.3, rsx:-.9 + br(t, .06), rsz:-.25, re:-.9, wx:.2, hdy:br(t, .3)}, LEGS_F), swordup: gait(.62, 1.2, .16, () => ({rsx:-2.5, rsz:-.2, re:-.3, wx:-.1})),
  swordwalk: gait(.42, .75, .05, () => ({rsx:-.5, rsz:-.15, re:-1.5, wx:-.2})),
  color: t => P_({rsx:-.75, rsz:.2, re:-1.1, lsx:-.9, lsz:-.35, le:-1.0, wx:.06 + br(t, .03), hdy:br(t, .2)}), colorwalk: gait(.42, .75, .05, () => ({rsx:-.75, rsz:.2, re:-1.1, lsx:-.9, lsz:-.35, le:-1.0, wx:.1})),
  colorrun: gait(.62, 1.3, .2, () => ({rsx:-.75, rsz:.2, re:-1.1, lsx:-.9, lsz:-.35, le:-1.0, wx:.22})),
  ram: keyed([[0, {rsx:-.3, re:-.9, wx:1.5}], [.25, {rsx:-.4, re:-1.2, wx:1.5}], [.32, {tor:.45, lhx:-.6, lk:.5, rhx:.35, rk:.1, rsx:-1.5, re:-.1, wx:1.5, lsx:-1.3}], [.42, {rsx:-.4, re:-1.5, wx:1.5, tor:-.05}],
    [.58, {rsx:-.4, re:-1.5, wx:1.5}], [.66, {tor:.45, lhx:-.6, lk:.5, rhx:.35, rk:.1, rsx:-1.5, re:-.1, wx:1.5, lsx:-1.3}], [.8, {rsx:-.3, re:-1.1, wx:1.5}], [1, {rsx:-.3, re:-.9, wx:1.5}]]),
  lanyard: keyed([[0, {tor:-.22, rsx:.5, re:-.6, lhx:-.3, rhx:.35}], [.12, {tor:0, rsx:0, re:-.4}], [.8, {rsx:-.2, re:-.5, tor:.05}], [.93, {tor:.05, rsx:-1.1, re:-.2, lhx:-.3, rhx:.2}], [1, {tor:-.22, rsx:.5, re:-.6, lhx:-.3, rhx:.35}]]),
  serve: keyed([[0, arms(-.2, .1, -.4)], [.45, arms(-.7, -.05, -1.2)], [.55, P_({tor:.35}, arms(-1.3, -.05, -.3))], [.65, arms(-.3, .1, -.5)], [1, arms(-.2, .1, -.4)]]),
  prone: t => P_({hy:.42, pitch:1.45, lsx:-2.5, lsz:.3, le:-.7, rsx:-2.4, rsz:-.3, re:-.8, lhx:.05, lhz:.16, lk:.08, rhx:.02, rhz:-.16, rk:.1, head:-.75 + br(t, .06), hdy:br(t, .3), wx:1.5}),
  rise: keyed([[0, {hy:.42, pitch:1.45, lsx:-2.5, le:-.7, rsx:-2.4, re:-.8, head:-.75, wx:1.5}], [.45, P_(PORT, LEGS_K, {hy:1.5, tor:.5})], [1, P_(PORT, LEGS_F, {hy:2.84})]]),
  drum: t => P_({tor:.03, lsx:-.35 + .15 * Math.sin(TAU * t * 4), le:-1.25, lsz:-.05, rsx:-.35 - .15 * Math.sin(TAU * t * 4), re:-1.25, rsz:.05}),
});
const FRAMES = 32, BONES = 13, CLIP_ROW = {};   // filled when the poses are baked
const ONCE = new Set(['climb', 'dieB', 'dieF', 'sink', 'rise', 'unhorsed', 'toKnee', 'reel', 'parry', 'slash']), LOOPED = {has:k => !ONCE.has(k)};   // everything else repeats
function boneMatrices(p0){   // same joint tree as the gym: body > torso > neck, shoulders > elbows > hands; body > hips > knees
  const p = Object.assign({}, STAND, p0); if (p.hy === null) p.hy = hipY(p);
  const M = (x, y, z, rx, ry, rz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1));
  const body = M(0, p.hy, p.zo, p.pitch), tor = body.clone().multiply(M(0, 0, 0, p.tor, p.twist)), T = (par, ...a) => par.clone().multiply(M(...a));
  const neck = T(tor, 0, 1.75, 0, p.head, p.hdy), Ls = T(tor, .81, 1.55, 0, p.lsx, 0, p.lsz), Le = T(Ls, 0, -.95, 0, p.le), Rs = T(tor, -.81, 1.55, 0, p.rsx, 0, p.rsz), Re = T(Rs, 0, -.95, 0, p.re);
  const Lh = T(body, .27, 0, 0, p.lhx, 0, p.lhz), Lk = T(Lh, 0, -1.45, 0, p.lk), Rh = T(body, -.27, 0, 0, p.rhx, 0, p.rhz), Rk = T(Rh, 0, -1.45, 0, p.rk);
  const hand = (el, x, y, z) => { const v = new THREE.Vector3(0, -.92, 0).applyMatrix4(el); return M(v.x, v.y, v.z, x, y, z); };   // held things hang from the hand but keep their own angle
  return [body, tor, neck, Ls, Le, Rs, Re, Lh, Lk, Rh, Rk, hand(Re, p.wx, p.wy, p.wz), hand(Le, p.vx, p.vy, p.vz)];
}
function poseTexture(){
  const names = Object.keys(CLIP).concat(Object.keys(HCLIP)), W = BONES * 3, H = names.length * FRAMES, a = new Float32Array(W * H * 4);
  names.forEach((k, i) => { CLIP_ROW[k] = i * FRAMES; });
  names.forEach((n, c) => { for (let f = 0; f < FRAMES; f++) { const t = LOOPED.has(n) ? f / FRAMES : f / (FRAMES - 1), bm = HCLIP[n] ? HCLIP[n](t) : boneMatrices(CLIP[n](t));
    bm.forEach((m, b) => { const e = m.elements; for (let r = 0; r < 3; r++) a.set([e[r], e[r + 4], e[r + 8], e[r + 12]], ((c * FRAMES + f) * W + b * 3 + r) * 4); }); } });
  const t = new THREE.DataTexture(a, W, H, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; t.size = [W, H]; return t;
}
// where heel and toe are in every baked frame, so any blend of poses can be set down exactly on the ground
let FEET = null;
function footTable(){ const v = new THREE.Vector3(), names = Object.keys(CLIP).concat(Object.keys(HCLIP)); FEET = new Float32Array(names.length * FRAMES * 8);
  names.forEach((n, c) => { const beast = HCLIP[n.replace(/^r_(\w+?)_.*/, 'h_$1')]; for (let f = 0; f < FRAMES; f++) {
    if (beast) { const bm = beast(f / FRAMES);   // hooves; a rider stands on his horse's hooves
      [5, 7, 9, 11].forEach((b, i) => { v.set(0, -1.4, 0).applyMatrix4(bm[b]); FEET[(c * FRAMES + f) * 8 + i * 2] = v.y; FEET[(c * FRAMES + f) * 8 + i * 2 + 1] = v.z; }); continue; }
    const bm = boneMatrices(CLIP[n](LOOPED.has(n) ? f / FRAMES : f / (FRAMES - 1)));
    [[8, .49], [8, -.29], [10, .49], [10, -.29]].forEach(([b, z], i) => { v.set(0, -1.44, z).applyMatrix4(bm[b]); FEET[(c * FRAMES + f) * 8 + i * 2] = v.y; FEET[(c * FRAMES + f) * 8 + i * 2 + 1] = v.z; }); } }); }
