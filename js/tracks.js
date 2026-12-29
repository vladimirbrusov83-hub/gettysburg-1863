// Movement: rounded paths, and one short track per man, horse or wheel: a list of legs, each with a place, a time and an action.
// The clock alone decides where anybody is.
'use strict';
class Path {
  // corners are rounded; places along it are found by distance. Before the start and past the end it runs straight on.
  constructor(pts, R = 6) {
    const P = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]],
        cut = (p, q) => {
          const L = Math.hypot(q[0] - p[0], q[1] - p[1]),
            k = Math.min(R, L * 0.48) / L;
          return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
        },
        s = cut(b, a),
        e = cut(b, c),
        turn = Math.atan2(b[0] - a[0], b[1] - a[1]) - Math.atan2(c[0] - b[0], c[1] - b[1]),
        w = 2 * Math.abs(Math.cos(turn / 2)); // this weight makes the corner a true arc
      for (let k = 0; k <= 10; k++) {
        const u = k / 10,
          v = 1 - u,
          D = v * v + w * u * v + u * u;
        P.push([0, 1].map(j => (v * v * s[j] + w * u * v * b[j] + u * u * e[j]) / D));
      }
    }
    P.push(pts[pts.length - 1]);
    this.p = P;
    this.s = [0];
    for (let i = 1; i < P.length; i++) this.s.push(this.s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    this.L = this.s[P.length - 1];
  }
  shifted(dx, dz) {
    const q = Object.create(Path.prototype);
    q.p = this.p.map(([x, z]) => [x + dx, z + dz]);
    q.s = this.s;
    q.L = this.L;
    return q;
  }
  spot(s, o) {
    const S = this.s;
    let a = 0,
      b = S.length - 2;
    while (a < b) {
      const m = (a + b + 1) >> 1;
      if (S[m] <= s) a = m;
      else b = m - 1;
    }
    while (a > 0 && S[a + 1] - S[a] < 1e-6) a--;
    const p = this.p[a],
      q = this.p[a + 1],
      u = (s - S[a]) / (S[a + 1] - S[a] || 1);
    o.x = p[0] + (q[0] - p[0]) * u;
    o.z = p[1] + (q[1] - p[1]) * u;
    return o;
  }
  at(s, side, o) {
    // side > 0 is to the right hand of somebody walking along the path
    this.spot(s + 0.6, o);
    const x = o.x,
      z = o.z;
    this.spot(s - 0.6, o);
    const dx = x - o.x,
      dz = z - o.z,
      L = Math.hypot(dx, dz) || 1;
    this.spot(s, o);
    o.x -= (dz / L) * side;
    o.z += (dx / L) * side;
    o.yaw = Math.atan2(dx, dz);
    return o;
  }
}
const EAST = PI / 2,
  WEST = -PI / 2; // yaw 0 looks south
const legPos = (k, u, o) => {
  // where a leg has got to, u = 0..1
  if (k.path) {
    k.path.at(lerp(k.s0, k.s1, u), k.side, o);
    if (k.turn) o.yaw = lerp(k.turn[0], k.turn[1], u); // wheeling: he looks where the line looks
    return o;
  }
  o.x = lerp(k.x0, k.x1, u);
  o.z = lerp(k.z0, k.z1, u);
  o.yaw = k.turn ? lerp(k.turn[0], k.turn[1], u) : k.yaw;
  return o;
};
const _lp = {};
class Man {
  constructor(kind, x, z, yaw, off) {
    this.kind = kind;
    this.off = off || 0;
    this.k = [];
    this.x = x;
    this.z = z;
    this.yaw = yaw;
    this.t = 0;
    this.d = 0;
    this.dead = null;
  }
  leg(a, t1, o) {
    if (this.dead) return this;
    const k = Object.assign(
      { a, t: this.t, t1, x0: this.x, x1: this.x, z0: this.z, z1: this.z, yaw: this.yaw, y0: this.yaw, d: this.d, p: this.off, L: 0 },
      o,
    );
    if (k.path) {
      k.L = Math.abs(k.s1 - k.s0);
      legPos(k, 1, _lp);
      k.x1 = _lp.x;
      k.z1 = _lp.z;
      k.yaw = _lp.yaw;
    } else k.L = Math.hypot(k.x1 - k.x0, k.z1 - k.z0);
    this.k.push(k);
    this.d += k.L;
    this.x = k.x1;
    this.z = k.z1;
    this.yaw = k.yaw;
    this.t = t1;
    return this;
  }
  add(a, t1, x, yaw, p) {
    const o = {};
    if (x !== undefined) o.x1 = x;
    if (yaw !== undefined) o.yaw = yaw;
    if (p !== undefined) o.p = p;
    return this.leg(a, t1, o);
  }
  until(a, t1, p) {
    return t1 > this.t ? this.add(a, t1, undefined, undefined, p) : this;
  }
  face(yaw) {
    this.yaw = yaw;
    return this;
  }
  go(a, x, v) {
    return this.add(a, this.t + Math.abs(x - this.x) / v, x, x > this.x ? EAST : WEST);
  }
  to(a, x, z, t1, yaw) {
    // straight to a place by a given second, looking where he goes unless told otherwise
    return this.leg(a, t1, { x1: x, z1: z, yaw: yaw === undefined ? Math.atan2(x - this.x, z - this.z) : yaw });
  }
  along(a, path, s0, s1, side, t1) {
    return this.leg(a, t1, { path, s0, s1, side });
  }
  fence(x, v) {
    return this.add('climb', this.t + Math.abs(x - this.x) / v, x, x > this.x ? EAST : WEST);
  }
  fall(a) {
    this.add(a, 1e9);
    this.dead = this.k[this.k.length - 1].t;
    return this;
  }
}
