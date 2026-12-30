// "Explore": what is drawn on the ground: shaded areas, bands and arrows of the tactics view, and the soft ring of light round the chosen person.
'use strict';
function makeExploreGround(scene) {
  const INK = { pale: 0xfff3d6, blue: 0x2f6fd0, red: 0xc2452d },
    drawn = [],
    halo = [];
  const add = (m, list) => {
    m.name = 'explore';
    m.renderOrder = 5 + drawn.length;
    list.push(m);
    scene.add(m);
  };
  function draw(s, old) {
    // old: a drawing of an earlier step, fainter
    const P = [],
      A = [],
      I = [],
      put = (x, z) => P.push(x, groundY(x, z) + 0.7, z),
      quads = (n, m) => {
        for (let i = 0; i < n; i++) for (let j = 0, a = i * (m + 1); j < m; j++, a++) I.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1);
      };
    if (s.area) {
      const [a, b, c, d] = s.area,
        N = 64;
      for (let i = 0; i <= N; i++)
        for (let j = 0; j <= N; j++) {
          const at = k => lerp(lerp(a[k], b[k], i / N), lerp(d[k], c[k], i / N), j / N);
          put(at(0), at(1));
          A.push(1, 1, 1, i % N && j % N ? 0.26 : 1); // a clear edge, a light middle
        }
      quads(N, N);
    } else {
      // a band along the points, a step every 2 m; an arrow ends in a point
      const pts = (s.line || s.arrow).map(p => new THREE.Vector3(p[0], 0, p[1])),
        way = new THREE.CurvePath(),
        w = s.width / 2,
        head = s.arrow ? s.width * 1.7 : 0;
      pts.slice(1).forEach((p, i) => way.add(new THREE.LineCurve3(pts[i], p)));
      const len = way.getLength(),
        n = Math.ceil(len / 2),
        rows = [];
      for (let i = 0; i <= n; i++) rows.push([((len - head) * i) / n, w]);
      if (head) for (let i = 0; i <= 6; i++) rows.push([len - head + (head * i) / 6, w * 2.2 * (1 - i / 6)]);
      for (const [d, r] of rows) {
        const p = way.getPoint(Math.min(d / len, 1)),
          t = way.getPoint(Math.min((d + 2) / len, 1)).sub(way.getPoint(Math.max((d - 2) / len, 0))).normalize();
        for (let j = -2; j <= 2; j++) put(p.x - (t.z * r * j) / 2, p.z + (t.x * r * j) / 2);
      }
      quads(rows.length - 1, 4);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    if (s.area) g.setAttribute('color', new THREE.Float32BufferAttribute(A, 4));
    g.setIndex(I);
    const m = new THREE.Mesh(
      g,
      new THREE.MeshBasicMaterial({
        color: INK[s.color], transparent: true, vertexColors: !!s.area,
        opacity: (s.color === 'pale' ? 0.7 : 0.86) * (old ? 0.4 : 1), side: THREE.DoubleSide, depthWrite: false, fog: false,
      }), // prettier-ignore
    );
    if (s.through) {
      // under trees or behind houses it shines through, fainter
      const g2 = m.material.clone();
      g2.opacity *= 0.5;
      g2.depthFunc = THREE.GreaterDepth;
      m.add(new THREE.Mesh(g, g2)).children[0].renderOrder = m.renderOrder + 100;
    }
    add(m, drawn);
  }
  function ring(x, z, r) {
    // brightest at r, fading out on both sides
    const P = [],
      C = [],
      I = [],
      N = 72,
      M = 10;
    for (let i = 0; i <= N; i++)
      for (let j = 0; j <= M; j++) {
        const a = (TAU * i) / N,
          k = j / M,
          d = r + (k - 0.5) * (0.9 + r * 0.12),
          g = Math.sin(PI * k) ** 2,
          [px, pz] = [x + Math.cos(a) * d, z + Math.sin(a) * d];
        P.push(px, groundY(px, pz) + 0.12, pz);
        C.push(g * 0.34, g * 0.3, g * 0.2);
        if (i < N && j < M) {
          const q = i * (M + 1) + j;
          I.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1);
        }
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false });
    m.blending = THREE.AdditiveBlending;
    add(new THREE.Mesh(g, m), halo);
  }
  function wipe() {
    [...drawn.splice(0), ...halo.splice(0)].forEach(m => {
      scene.remove(m);
      m.geometry.dispose();
      m.material.dispose();
      m.children.forEach(k => k.material.dispose());
    });
  }
  return { draw, ring, wipe, drawn, halo };
}
