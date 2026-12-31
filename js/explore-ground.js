// "Explore": what is drawn on the ground: shaded areas, bands and arrows of the tactics view, and the soft ring of light round the chosen person.
'use strict';
function makeExploreGround(scene) {
  const INK = { pale: 0xfff3d6, blue: 0x2466d6, red: 0xcc3a22 },
    EDGE = { pale: 0x5a4a2a, blue: 0x0a1c40, red: 0x3d0d06 },
    GROW = 0.75, // seconds an arrow or line takes to run over the ground
    drawn = [],
    growing = [],
    halo = [];
  const add = (m, list) => {
    m.name = 'explore';
    m.renderOrder = 5 + drawn.length;
    list.push(m);
    scene.add(m);
  };
  function draw(s, old, from) {
    // old: a drawing of an earlier step, fainter. from: when it begins to run over the ground (left out: it is there at once)
    const edge = Math.max(0.5, (s.width || 0) * 0.13), // the dark rim
      P = [],
      R = [], // the same band, a little wider: the rim
      SKIP = new Set(), // rows left out: the gaps of a dashed band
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
          A.push(1, 1, 1, i % N && j % N ? (old ? 0 : 0.2) : 1); // a clear edge, a light middle; of an earlier step only the edge
        }
      quads(N, N);
    } else {
      // a band along the points, a step every 2 m; an arrow bends softly, widens from its tail and ends in a point; dash = with gaps
      const pts = (s.line || s.arrow).map(p => new THREE.Vector3(p[0], 0, p[1])),
        bent = s.arrow && pts.length > 2,
        way = bent ? new THREE.CatmullRomCurve3(pts, false, 'centripetal') : new THREE.CurvePath(),
        w = s.width / 2;
      if (!bent) pts.slice(1).forEach((p, i) => way.add(new THREE.LineCurve3(pts[i], p)));
      const len = way.getLength(),
        head = s.arrow ? Math.min(s.width * 2.1, len * 0.45) : 0,
        n = Math.ceil(len / 2),
        rows = [];
      for (let i = 0; i <= n; i++) {
        rows.push([((len - head) * i) / n, s.arrow ? w * lerp(0.5, 1, i / n) : w]);
        if (s.dash && i < n - 1 && i % 7 > 3) SKIP.add(i);
      }
      if (head) for (let i = 0; i <= 6; i++) rows.push([len - head + (head * i) / 6, w * 2.6 * (1 - i / 6)]);
      rows.forEach(([d, r], i) => {
        const last = i === rows.length - 1,
          rim = r + (head && i > n ? edge * 1.6 : edge),
          d2 = last || i === n + 1 ? d + (last ? edge * 1.8 : -edge) : i ? d : d - edge; // the rim also goes round both ends
        const p = way.getPoint(Math.min(d / len, 1)),
          t = way.getPoint(Math.min((d + 2) / len, 1)).sub(way.getPoint(Math.max((d - 2) / len, 0))).normalize();
        for (let j = -2; j <= 2; j++) put(p.x - (t.z * r * j) / 2, p.z + (t.x * r * j) / 2);
        for (let j = -2; j <= 2; j++) {
          const [x, z] = [p.x + t.x * (d2 - d) - (t.z * rim * j) / 2, p.z + t.z * (d2 - d) + (t.x * rim * j) / 2];
          R.push(x, groundY(x, z) + 0.55, z);
        }
      });
      quads(rows.length - 1, 4);
      if (SKIP.size) I.splice(0, I.length, ...I.filter((_, k) => !SKIP.has(Math.floor(k / 24))));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    if (s.area) g.setAttribute('color', new THREE.Float32BufferAttribute(A, 4));
    g.setIndex(I);
    const m = new THREE.Mesh(
      g,
      new THREE.MeshBasicMaterial({
        color: INK[s.color], transparent: true, vertexColors: !!s.area,
        opacity: (s.color === 'pale' ? 0.75 : 0.94) * (old ? 0.38 : 1), side: THREE.DoubleSide, depthWrite: false, fog: false,
      }), // prettier-ignore
    );
    if (R.length && !old) {
      const e = new THREE.BufferGeometry(),
        dark = new THREE.MeshBasicMaterial({ color: EDGE[s.color], transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false, fog: false });
      e.setAttribute('position', new THREE.Float32BufferAttribute(R, 3));
      e.setIndex(I);
      m.add(new THREE.Mesh(e, dark));
      m.children[0].renderOrder = 4; // under every coloured band
    }
    if (s.through) {
      // under trees or behind houses it shines through, fainter
      const g2 = m.material.clone();
      g2.opacity *= 0.5;
      g2.depthFunc = THREE.GreaterDepth;
      const under = new THREE.Mesh(g, g2);
      m.add(under);
      add(m, drawn);
      under.renderOrder = m.renderOrder + 100;
    } else add(m, drawn);
    if (from !== undefined && !s.area) {
      growing.push({ m, from, n: I.length });
      reveal(m, I.length, 0);
    }
  }
  const reveal = (m, n, k) => [m, ...m.children].forEach(q => q.geometry.setDrawRange(0, k >= 1 ? Infinity : Math.floor((n * k) / 24) * 24));
  function grow(now) {
    // once a frame: true while something is still running over the ground
    if (!growing.length) return false;
    for (const q of growing) reveal(q.m, q.n, clamp((now - q.from) / 1000 / GROW, 0, 1) ** 0.8);
    for (let i = growing.length; i--; ) if (now >= growing[i].from + GROW * 1000) growing.splice(i, 1);
    return true;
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
    growing.length = 0;
    [...drawn.splice(0), ...halo.splice(0)].forEach(m => {
      scene.remove(m);
      m.geometry.dispose();
      m.material.dispose();
      m.children.forEach(k => (k.geometry.dispose(), k.material.dispose()));
    });
  }
  const shade = (spot, up, area) => add(sightShade(spot, up, area), drawn);
  return { draw, grow, ring, shade, wipe, drawn, halo };
}
