// Bodies and gear: a list of blocks per kind of person, each tied to a joint and to a colour slot or a fixed colour.
'use strict';
const B = {body:0, torso:1, neck:2, Ls:3, Le:4, Rs:5, Re:6, Lh:7, Lk:8, Rh:9, Rk:10, right:11, left:12,
  barrel:0, hneck:1, hhead:2, tail:3, FLu:4, FLl:5, FRu:6, FRl:7, HLu:8, HLl:9, HRu:10, HRl:11}, SLOT = {coat:0, legs:1, hat:2, shield:3, skin:4};
class Body {
  constructor(){ this.p = []; this.n = []; this.c = []; this.x = []; }
  geo(bone, g, m, col, metal){ g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(m); const p = g.attributes.position, n = g.attributes.normal, slot = typeof col === 'string' ? SLOT[col.split('*')[0]] : 9, k = typeof col === 'string' ? +(col.split('*')[1] || 1) : 1, c = new THREE.Color(); if (slot === 9) c.setHex(col); else c.setRGB(k, k, k);
    for (let i = 0; i < p.count; i++) { this.p.push(p.getX(i), p.getY(i), p.getZ(i)); this.n.push(n.getX(i), n.getY(i), n.getZ(i)); this.c.push(c.r, c.g, c.b); this.x.push(B[bone], slot, metal || 0); } return this; }
  box(bone, w, h, d, x, y, z, col, metal, rx, ry, rz){ return this.geo(bone, new THREE.BoxGeometry(w, h, d), mtx(x, y, z, rx, ry, rz), col, metal); }
  cyl(bone, r0, r1, h, seg, x, y, z, col, metal, rx, ry, rz){ return this.geo(bone, new THREE.CylinderGeometry(r0, r1, h, seg), mtx(x, y, z, rx, ry, rz), col, metal); }
}
function person(o){   // the shared body
  const b = new Body(), coat = o.coat || 'coat', m = o.mail ? .55 : 0;
  b.box('body', 1.14, .5, .62, 0, .05, 0, coat, m); b.box('torso', 1.14, 1.6, .62, 0, .95, 0, coat, m); b.box('torso', 1.18, .2, .68, 0, .28, 0, o.belt || 0x3a2718);
  b.box('neck', 1.02, 1.02, 1.02, 0, .52, 0, 'skin');
  b.box('neck', .13, .13, .04, .22, .56, .51, 0x1c1512); b.box('neck', .13, .13, .04, -.22, .56, .51, 0x1c1512); b.box('neck', .2, .2, .12, 0, .4, .53, 'skin*.86');
  if (o.beard) b.box('neck', 1.06, .42, .5, 0, .1, .32, o.beard); if (o.tache) { b.box('neck', .5, .08, .06, 0, .27, .53, 0x1a1410); }
  for (const s of [['L', 1], ['R', -1]]) { const [S] = s;
    b.box(S + 's', .56, 1.05, .56, 0, -.42, 0, coat, m); b.box(S + 'e', .5, .72, .5, 0, -.3, 0, o.cuff || coat, o.cuff ? 0 : m); b.box(S + 'e', .4, .34, .4, 0, -.8, 0, o.mitt || 'skin');
    b.box(S + 'h', .56, 1.5, .58, 0, -.72, 0, 'legs'); b.box(S + 'k', .5, 1.0, .5, 0, -.42, 0, 'legs*.9'); b.box(S + 'k', .56, .7, .58, 0, -1.02, 0, o.boot || 0x3b2a1f); b.box(S + 'k', .56, .22, .78, 0, -1.33, .1, o.boot || 0x3b2a1f);
    const L = o.skirt || 0; if (L) b.box(S + 'h', .64, L, .74, 0, -L / 2 + .06, 0, coat, m); }   // the coat's skirt rides on the thighs, so walking legs never poke through
  return b;
}
function share(b){   // corners used by two triangles are kept once, a third less work for every person drawn
  const seen = new Map(), o = {p:[], n:[], c:[], x:[], ix:[]}; for (let i = 0; i < b.p.length; i += 3) { const v = ['p', 'n', 'c', 'x'].map(k => b[k].slice(i, i + 3)), key = v.map(q => q.map(e => Math.round(e * 1e4)).join()).join(); let j = seen.get(key); if (j === undefined) { j = o.p.length / 3; seen.set(key, j); o.p.push(...v[0]); o.n.push(...v[1]); o.c.push(...v[2]); o.x.push(...v[3]); } o.ix.push(j); } return o; }
