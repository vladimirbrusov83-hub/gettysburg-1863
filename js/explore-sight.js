// "Explore": what a man could see from where he stood. The ground, as measured, and the woods are in the way; houses, crops and smoke are left out.
'use strict';
const SIGHT = { wood: 6, own: 28 }; // metres a wood stands above the ground in the model; the trees round the viewer himself do not count
function sightFrom([x, z], up) {
  // gives (x, z, how high the thing stands) => can it be seen. Heights and distances are stretched differently in the model, which changes nothing here:
  // a straight line stays straight. up = metres of the model; a man is about 0.9, a rider 1.3 (hills are drawn at half size)
  const eye = groundY(x, z) + up;
  return (tx, tz, high = 0.9) => {
    const D = Math.hypot(tx - x, tz - z),
      to = groundY(tx, tz) + high,
      n = Math.ceil(D / 4);
    for (let i = 1; i < n; i++) {
      const u = i / n,
        px = lerp(x, tx, u),
        pz = lerp(z, tz, u),
        d = D * u;
      if (D - d < 3) break;
      if (groundY(px, pz) + (d > SIGHT.own && inWood(px, pz) ? SIGHT.wood : 0) > lerp(eye, to, u)) return false;
    }
    return true;
  };
}
function sightShade(spot, up, [x0, z0, x1, z1]) {
  // a dark sheet over all the ground on which he could not have seen a standing man
  const see = sightFrom(spot, up),
    STEP = 5,
    nx = Math.round((x1 - x0) / STEP),
    nz = Math.round((z1 - z0) / STEP),
    P = [],
    C = [],
    I = [];
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const x = lerp(x0, x1, i / nx),
        z = lerp(z0, z1, j / nz);
      P.push(x, groundY(x, z) + 0.8, z);
      C.push(0.03, 0.05, 0.12, see(x, z) ? 0 : 0.74);
      if (i < nx && j < nz) {
        const a = j * (nx + 1) + i;
        I.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4));
  g.setIndex(I);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
}
