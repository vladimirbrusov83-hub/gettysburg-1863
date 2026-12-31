// Draws everyone: one mesh per kind of soldier near the camera and one simpler mesh for the same kind far away.
// Colours sit in a small texture, so each frame only sends a place, a pose and a number per man.
'use strict';
const FIG_VS = `
  attribute vec3 aux; attribute vec4 iAnim; uniform sampler2D poses, wear; uniform vec2 poseSize, wearSize; uniform float uT;
  mat4 poseRow(float bone, float row){ float y = (row + .5) / poseSize.y, x = bone * 3. + .5;
    vec4 a = texture2D(poses, vec2(x / poseSize.x, y)), b = texture2D(poses, vec2((x + 1.) / poseSize.x, y)), c = texture2D(poses, vec2((x + 2.) / poseSize.x, y));
    return mat4(a.x, b.x, c.x, 0., a.y, b.y, c.y, 0., a.z, b.z, c.z, 0., a.w, b.w, c.w, 1.); }
  mat4 figBone(){ return poseRow(aux.x, iAnim.x) * (1. - iAnim.z) + poseRow(aux.x, iAnim.y) * iAnim.z; }
  vec3 cloth(vec3 p){ if (aux.z < 1.5) return p; float k = min(1., -p.z * .3); p.x += sin(p.z * 1.7 + p.y * .5 + uT * 7. + iAnim.w) * .42 * k; p.y += p.z * .10 + sin(p.z * 1.3 + uT * 5.) * .12 * k; return p; }\n`;
const SHAPES = {}; // every kind's body is made once, whichever scene asks first
let POSES = null,
  FTIME = { value: 0 };
function figureMaterials(wear, n) {
  const tex = POSES || (POSES = poseTexture());
  if (!FEET) footTable();
  const u = {
    poses: { value: tex },
    poseSize: { value: new THREE.Vector2(...tex.size) },
    wear: { value: wear },
    wearSize: { value: new THREE.Vector2(5, n) },
    uT: FTIME,
  };
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
  mat.customProgramCacheKey = () => 'figure';
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader =
      'varying vec3 vFC; varying float vMetal;\n' +
      FIG_VS +
      sh.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          `mat4 fb = figBone(); vec3 objectNormal = mat3(fb) * normal; vMetal = aux.z > 1.5 ? 0. : aux.z;
      vFC = color; if (aux.y < 4.5) vFC *= texture2D(wear, vec2((aux.y + .5) / wearSize.x, (iAnim.w + .5) / wearSize.y)).rgb;
      if (aux.z > 1.5) vFC *= .86 + .3 * sin(position.z * 1.7 + position.y * .5 + uT * 7. + iAnim.w + 1.2) * min(1., -position.z * .3);`,
        )
        .replace('#include <begin_vertex>', 'vec3 transformed = (fb * vec4(cloth(position), 1.)).xyz;')
        .replace('#include <common>', '#include <common>\nattribute vec3 color;');
    sh.fragmentShader =
      'varying vec3 vFC; varying float vMetal;\n' +
      sh.fragmentShader
        .replace('#include <color_fragment>', 'diffuseColor.rgb *= vFC;')
        .replace(
          '#include <metalnessmap_fragment>',
          '#include <metalnessmap_fragment>\nmetalnessFactor = vMetal; roughnessFactor = mix(roughnessFactor, .38, vMetal);',
        );
  };
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.customProgramCacheKey = () => 'figureDepth';
  depth.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = FIG_VS + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = (figBone() * vec4(cloth(position), 1.)).xyz;');
  };
  return { mat, depth };
}
function legAt(m, t) {
  const k = m.k;
  let i = m.i || 0;
  if (i >= k.length || t < k[i].t) i = 0;
  while (i < k.length - 1 && t >= k[i].t1) i++;
  m.i = i;
  return i;
}
function row(a, k, t, m, out, j) {
  // which two baked frames, and how far between them
  const base = CLIP_ROW[a.clip],
    u = clamp((t - k.t) / (k.t1 - k.t || 1), 0, 1);
  let ph;
  if (a.len) ph = (k.d + k.L * u) / a.len + m.off;
  else if (a.leg) ph = u;
  else if (a.dur) ph = clamp((t - k.t) / a.dur, 0, 1);
  else ph = (t - k.t) / a.T + k.p;
  if (a.leg || a.dur) {
    const f = ph * (FRAMES - 1),
      n = Math.min(FRAMES - 2, Math.floor(f));
    out[j] = base + n;
    out[j + 1] = base + n + 1;
    out[j + 2] = f - n;
  } else {
    const f = (ph - Math.floor(ph)) * FRAMES,
      n = Math.floor(f) % FRAMES;
    out[j] = base + n;
    out[j + 1] = base + ((n + 1) % FRAMES);
    out[j + 2] = f - Math.floor(f);
  }
}
const _r = [0, 0, 0, 0, 0, 0],
  RAIL = 1.32;
function turnTo(a, b, u) {
  let d = b - a;
  if (d > PI) d -= TAU;
  if (d < -PI) d += TAU;
  return a + d * u;
}
function manAt(m, t, o) {
  // everything about one man at one moment; used by the drawing and by the checks alike
  const i = legAt(m, t),
    k = m.k[i],
    a = ACT[k.a],
    u = clamp((t - k.t) / (k.t1 - k.t || 1), 0, 1);
  legPos(k, u, o);
  if (k.y0 !== o.yaw && t - k.t < 0.4) o.yaw = turnTo(k.y0, o.yaw, sstep(0, 0.4, t - k.t));
  o.act = k.a;
  o.lift = 0;
  o.tip = 0;
  row(a, k, t, m, _r, 0);
  o.r0 = _r[0];
  o.r1 = _r[1];
  o.f = _r[2];
  const w = t - k.t;
  if (i > 0 && w < 0.3) {
    const q = m.k[i - 1];
    row(ACT[q.a], q, k.t, m, _r, 3);
    o.r1 = o.f < 0.5 ? _r[0] : _r[1];
    o.r0 = _r[5] < 0.5 ? _r[3] : _r[4];
    o.f = smooth(w / 0.3);
  } // melt one action into the next
  if (k.a === 'climb') o.lift = RAIL * sstep(0, 0.36, u) * (1 - sstep(0.64, 1, u));
  const s = FS * m.size,
    c = Math.cos(o.yaw),
    q = Math.sin(o.yaw),
    g = groundY(m.up ? GROUNDS.stage[0] : o.x, m.up ? GROUNDS.stage[1] : o.z) + (m.up || 0), // on the speakers' platform everybody stands level
    slope = m.up ? 0 : groundY(o.x + q * 0.5, o.z + c * 0.5) - groundY(o.x - q * 0.5, o.z - c * 0.5);
  o.ground = g;
  o.slope = slope;
  if (a.tilt) {
    // four legs: the body leans with the hill, and the lowest hoof stands on it
    let low = 9;
    for (let j = 0; j < 8; j += 2) low = Math.min(low, lerp(FEET[o.r0 * 8 + j], FEET[o.r1 * 8 + j], o.f));
    o.tip = -Math.atan(slope);
    o.y = g - low * s * Math.sqrt(1 + slope * slope);
    return o;
  }
  if (a.free) {
    // between lying and standing the pose itself knows how high he is
    o.tip = a.snap === false ? -Math.atan(slope) * sstep(0.5, 1, w / a.dur) : -Math.atan(slope) * (1 - sstep(0.2, 0.9, w / a.dur));
    o.y = g;
    return o;
  }
  let y = -1e9;
  const A = o.r0 * 8,
    C = o.r1 * 8;
  for (let j = 0; j < 8; j += 2) {
    const fy = lerp(FEET[A + j], FEET[C + j], o.f),
      fz = lerp(FEET[A + j + 1], FEET[C + j + 1], o.f);
    y = Math.max(y, (slope * fz - fy) * s);
  } // the lower foot stands on the slope
  if (a.snap === false) {
    const h = a.dur ? sstep(0.2, 0.9, w / a.dur) : 1;
    y = lerp(y, 0, h);
    o.tip = -Math.atan(slope) * h;
  }
  o.y = g + o.lift + y;
  return o;
}

function buildArmy(scene, units) {
  const men = [];
  units.forEach(u =>
    u.men.forEach(m => {
      m.id = men.length;
      m.unit = u;
      men.push(m);
    }),
  );
  const N = men.length,
    r = rng(77),
    wearA = new Float32Array(N * 5 * 4),
    col = new THREE.Color(),
    kinds = {};
  men.forEach(m => {
    m.size = m.mount ? m.mount.size : r.r(0.95, 1.05) * (m.scale || 1); // a rider is listed after his horse, and matches it
    const w = wearOf(m.kind),
      dust = r.r(0.86, 1.1);
    SLOTS.forEach((s, j) => {
      col.setHex(r.pick(w[s])).multiplyScalar(s === 'skin' ? 0.9 : dust);
      wearA.set([col.r, col.g, col.b, 1], (m.id * 5 + j) * 4);
    });
    kinds[m.kind] = (kinds[m.kind] || 0) + 1;
  });
  const wear = new THREE.DataTexture(wearA, 5, N, THREE.RGBAFormat, THREE.FloatType);
  wear.minFilter = wear.magFilter = THREE.NearestFilter;
  wear.needsUpdate = true;
  const { mat, depth } = figureMaterials(wear, N),
    sets = {};
  const mesh = (make, n, name, cast) => {
    const b = SHAPES[name] || (SHAPES[name] = share(make()));
    const g = new THREE.BufferGeometry();
    g.setIndex(b.ix);
    [
      ['position', 'p'],
      ['normal', 'n'],
      ['color', 'c'],
      ['aux', 'x'],
    ].forEach(([a, k]) => g.setAttribute(a, new THREE.Float32BufferAttribute(b[k], 3)));
    const anim = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    anim.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iAnim', anim);
    const im = new THREE.InstancedMesh(g, mat, n);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    im.customDepthMaterial = depth;
    im.frustumCulled = false;
    im.castShadow = cast;
    im.receiveShadow = true;
    im.userData.moving = true;
    im.userData.casts = cast;
    im.name = name;
    im.count = 0;
    scene.add(im);
    return { im, anim, n: 0, tris: b.ix.length / 3 };
  };
  for (const k in kinds) sets[k] = [mesh(KIND[k], kinds[k], 'near-' + k, true), mesh(() => farBody(k), kinds[k], 'far-' + k, false)];
  const o = {},
    sph = new THREE.Sphere(),
    fr = new THREE.Frustum(),
    pm = new THREE.Matrix4(),
    stats = { near: 0, far: 0, off: 0, tris: 0 };
  const put = (s, m) => {
    const M = s.im.instanceMatrix.array,
      j = s.n * 16,
      k = FS * m.size,
      c = Math.cos(o.yaw) * k,
      q = Math.sin(o.yaw) * k,
      ct = Math.cos(o.tip),
      st = Math.sin(o.tip),
      A = s.anim.array,
      i = s.n * 4;
    s.n++;
    M[j] = c;
    M[j + 1] = 0;
    M[j + 2] = -q;
    M[j + 3] = 0;
    M[j + 4] = q * st;
    M[j + 5] = k * ct;
    M[j + 6] = c * st;
    M[j + 7] = 0;
    M[j + 8] = q * ct;
    M[j + 9] = -k * st;
    M[j + 10] = c * ct;
    M[j + 11] = 0;
    M[j + 12] = o.x;
    M[j + 13] = o.y;
    M[j + 14] = o.z;
    M[j + 15] = 1;
    A[i] = o.r0;
    A[i + 1] = o.r1;
    A[i + 2] = o.f;
    A[i + 3] = m.id;
  };
  function update(t, camera, reach, noShade) {
    // reach: how far out men get the detailed body
    FTIME.value = t;
    camera.updateMatrixWorld();
    fr.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const k in sets)
      sets[k].forEach(s => {
        s.n = 0;
      });
    stats.near = stats.far = stats.off = stats.tris = 0;
    const e = camera.position;
    for (const u of units) {
      let x0 = 1e9,
        x1 = -1e9,
        z0 = 1e9,
        z1 = -1e9;
      for (const m of u.men) {
        const k = m.k[legAt(m, t)],
          { x, z } = legPos(k, clamp((t - k.t) / (k.t1 - k.t || 1), 0, 1), _lp);
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        z0 = Math.min(z0, z);
        z1 = Math.max(z1, z);
      }
      sph.center.set((x0 + x1) / 2, groundY((x0 + x1) / 2, (z0 + z1) / 2) + 1, (z0 + z1) / 2);
      sph.radius = Math.hypot(x1 - x0, z1 - z0) / 2 + 6;
      if (!fr.intersectsSphere(sph)) {
        stats.off += u.men.length;
        continue;
      } // a regiment out of view costs nothing
      const far = noShade || e.distanceTo(sph.center) > reach ? 1 : 0;
      stats[far ? 'far' : 'near'] += u.men.length;
      for (const m of u.men) {
        manAt(m, t, o);
        put(sets[m.kind][far], m);
      }
    }
    for (const k in sets)
      for (const s of sets[k]) {
        s.im.count = s.n;
        s.im.visible = s.n > 0;
        if (!s.n) continue;
        stats.tris += s.n * s.tris;
        s.im.instanceMatrix.updateRange.count = s.n * 16;
        s.anim.updateRange.count = s.n * 4;
        s.im.instanceMatrix.needsUpdate = s.anim.needsUpdate = true;
      }
  }
  const hide = () => {
    for (const k in sets) sets[k].forEach(s => (s.im.visible = false));
  };
  return { update, hide, men, units, stats, sets, count: N };
}
