// Photographed surfaces for ground, leaves, rock, timber, brick. Each photo adds grain to the colours chosen elsewhere, it never replaces them.
'use strict';
{
  // until the photos arrive (or if they never do) a flat stand-in is used
  const flat = () => {
    const t = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1, THREE.RGBAFormat);
    t.needsUpdate = true;
    return { value: t };
  };
  for (const k of ['grass', 'earth', 'leaves', 'brick', 'wood', 'stone']) PHOTOS[k] = flat();
}
function loadPhotos(renderer, small, done) {
  const s = document.createElement('script'),
    N = small ? 512 : 1024;
  const end = () => {
    delete window.PHOTO;
    PHOTOS.ready = true;
    done();
  };
  s.src = `textures/photo-${N}.js`;
  s.onerror = () => {
    console.warn('surface photos did not load');
    end();
  };
  s.onload = async () => {
    try {
      const c = document.createElement('canvas'),
        x = c.getContext('2d', { willReadFrequently: true }),
        n = N * N * 4;
      c.width = N;
      c.height = N * 3;
      for (const k in window.PHOTO) {
        const i = new Image();
        i.src = window.PHOTO[k];
        await i.decode();
        x.drawImage(i, 0, 0, N, N * 3);
        const d = x.getImageData(0, 0, N, N * 3).data,
          a = new Uint8Array(n);
        for (let j = 0; j < n; j += 4) {
          a[j] = d[j];
          a[j + 1] = d[j + n];
          a[j + 2] = d[j + 2 * n];
          a[j + 3] = 255;
        }
        const t = new THREE.DataTexture(a, N, N, THREE.RGBAFormat);
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.magFilter = THREE.LinearFilter;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.generateMipmaps = true;
        t.anisotropy = Math.min(small ? 2 : 8, renderer.capabilities.getMaxAnisotropy());
        t.needsUpdate = true;
        renderer.initTexture(t);
        PHOTOS[k].value = t;
        PHOTOS.n++;
        done();
        await new Promise(r => setTimeout(r, 20)); // one at a time, so the picture does not stop
      }
    } catch (e) {
      console.warn('surface photos skipped:', e.message);
    }
    end();
  };
  document.head.appendChild(s);
}
/* every surface works on: wn = which way it faces, P = place in the world, L = place on the thing itself, C = its colour, dn = lean taken from the photo */
const TRI = `
  vec3 tri(sampler2D s, vec3 p, vec3 n, float k, out vec3 d){ vec3 a = abs(n); int f = a.y > .7 ? 0 : (a.x > a.z ? 1 : 2);
    vec3 q = ph(s, (f == 0 ? p.xz : (f == 1 ? p.zy : p.xy)) * k);
          d = f == 0 ? vec3(q.x, 0., q.y) : (f == 1 ? vec3(0., q.y, q.x) : vec3(q.x, q.y, 0.)); return q; }\n`;
const AUTUMN = { value: 0 }; // 1 in November: straw-coloured grass, brown leaves
const SURFACE = {
  ground: {
    uses: ['grass', 'earth', 'leaves'],
    code: `vec2 g = P.xz, gr = vec2(g.x * .87 - g.y * .5, g.x * .5 + g.y * .87);
      float warm = (C.r - C.g) / max(C.r, .01), mud = smoothstep(.17, .27, warm), wood = (1. - smoothstep(.075, .105, C.g)) * (1. - mud);
      vec3 a = ph(ph_grass, gr / 13.), e = ph(ph_earth, gr / 9.7), l = ph(ph_leaves, gr / 6.3);
      #ifndef LITE
      vec3 a2 = ph(ph_grass, g / 4.1 + .37), e2 = ph(ph_earth, g / 3.3 + .2); a = vec3(a.xy * .7 + a2.xy, a.z * a2.z);
          e = vec3(e.xy + e2.xy * .7, e.z * e2.z);
      #endif
      vec3 s = mix(mix(a, l, wood), e, mud); dn = vec3(s.x * .87 + s.y * .5, 0., s.y * .87 - s.x * .5) * mix(.75, .9, mud);
      float dry = vn(g * .021 + 3.) * .6 + vn(g * .09) * .4;   // some patches greener, some burnt by the summer
      C *= mix(mix(vec3(.80, .86, .78), vec3(1.08, .95, .84), dry) * (.78 + .44 * vn(g * .24 + 9.)), vec3(1.), max(mud, wood));
      C = mix(C, vec3(1.18, .95, .62) * dot(C, vec3(.3, .6, .1)), uAutumn * .62 * (1. - mud));
      C *= mix(1., s.z, mix(.85, 1., mud)) * 1.06;`,
  },
  leaf: {
    uses: ['leaves', 'wood'],
    code: `if (C.g > C.r) { vec3 d, e, a = tri(ph_leaves, P, wn, .42, d), b = tri(ph_leaves, P + 3.1, wn, .13, e);
        float edge = dot(normal, normalize(vViewPosition)), far = smoothstep(60., 220., length(vViewPosition));
        if (edge < .42 * (1. - far) && a.z * .5 + edge < .62) discard;   // leaves, not a smooth ball, against the sky
        dn = (d * 1.3 + e * .8) * (1. - .6 * far); C *= mix(a.z, 1., far * .5) * mix(b.z, 1., .4) * (.8 + .5 * vn(P.xz * .11));
          C.r *= .82 + .5 * vn(P.xz * .05 + 7.);
        C = mix(C, mix(vec3(1.5, .72, .3), vec3(1.25, .95, .55), vn(P.xz * .13)) * C.g, uAutumn * .85); }
      else { vec3 b = ph(ph_wood, vec2(L.x * 9. + L.z * 7., L.y * 3.)); C *= b.z; }`,
  },
  rock: {
    uses: ['stone', 'grass'],
    code: `vec3 d, e, m, a = tri(ph_stone, P, wn, .37, d), b = tri(ph_stone, P.zyx + 1.7, wn, .09, e); dn = d * 1.1 + e * .5;
          C *= mix(1., a.z, .8) * mix(1., b.z, .6);
      float moss = smoothstep(.35, .85, wn.y + (vn(P.xz * .9) - .5) * .9) * .45; C = mix(C, vec3(.17, .19, .09) * a.z, moss);`,
  },
  timber: {
    uses: ['wood'],
    code: `vec3 b = ph(ph_wood, vec2((L.y + L.z) * 1.6 + vSeed * 13., L.x * 1.4 + vSeed * 7.)); C *= mix(1., b.z, .9); dn = vec3(b.y * .4, b.x, 0.) * .7;`,
  },
  town: {
    uses: ['wood', 'stone', 'brick'],
    attr: 'surf', // 1 brick, 2 boards, 3 stone, 4 shingles, 5 tin, 0 plain
    code: `vec3 ln = abs(normalize(cross(dFdx(L), dFdy(L)))); vec2 u = ln.y > .8 ? L.xz : (ln.x > ln.z ? L.zy : L.xy);
          float px = length(fwidth(u)), k = floor(vSurf + .5);
      if (k == 1.) { vec3 b = ph(ph_brick, u * vec2(.5, .5)); C *= mix(1., b.z, .85); }
      else if (k == 2.) { float y = u.y / .21, f = fract(y), n = clamp(1.3 - px * 9., 0., 1.);
          vec3 b = ph(ph_wood, vec2(u.y * 1.4, u.x * .35 + floor(y) * .37 + vSeed));
        C *= mix(1., b.z, .55) * (1. - .38 * n * smoothstep(.78, .98, f)) * (.9 + .16 * h21(vec2(floor(y), 3.))); }
      else if (k == 3.) { float r = floor(u.y / .42), c = u.x / .75 + h21(vec2(r, 9.)) * 7.;
          vec2 f = vec2(fract(c) * .75, fract(u.y / .42) * .42), d = min(f, vec2(.75, .42) - f);
        vec3 b = ph(ph_stone, u * .4);
          C *= mix(1., b.z, .7) * (.82 + .32 * h21(vec2(floor(c), r))) * (1. - .35 * clamp(1.2 - px * 7., 0., 1.) * (1. - smoothstep(.0, .05, min(d.x, d.y)))); }
      else if (k == 4.) { vec2 q = vec2(L.x / .3, L.z / .34); float r = floor(q.y); q.x += h21(vec2(r, 5.)) * 5.; float n = clamp(1.3 - px * 5., 0., 1.);
        vec3 b = ph(ph_wood, vec2(L.x * 1.5, L.z * .6));
          C *= mix(1., b.z, .7) * mix(1., .72 + .5 * h21(vec2(floor(q.x), r)), n) * (1. - .35 * n * smoothstep(.8, 1., fract(q.y))); }
      else if (k == 5.) { float f = abs(fract(L.x / .62) - .5);
          C *= (.86 + .25 * vn(L.xz * 1.3)) * (1. + .3 * clamp(1.2 - px * 6., 0., 1.) * smoothstep(.42, .48, f)); }
      C *= .82 + .3 * smoothstep(-.2, 1.6, L.y + vn(u * 1.1));   // rain-splashed at the foot`,
  },
};
function photoMat(kind, o, also) {
  // an ordinary three.js material with one of the surfaces above laid over its colour
  const w = SURFACE[kind],
    m = new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.95 }, o));
  WINTER.push(m);
  m.customProgramCacheKey = () => 'photo-' + kind + (LITE.on ? 'L' : '');
  m.onBeforeCompile = sh => {
    w.uses.forEach(k => (sh.uniforms['ph_' + k] = PHOTOS[k]));
    sh.uniforms.uAutumn = AUTUMN;
    const pass = 'varying vec3 vWP, vLP; varying float vSeed;\n' + (w.attr ? 'varying float vSurf;\n' : '');
    sh.vertexShader =
      (w.attr ? 'attribute float surf;\n' : '') +
      pass +
      sh.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
      { vec4 q = vec4(transformed, 1.); vLP = position; vSeed = 0.; ${w.attr ? 'vSurf = surf;' : ''}
      #ifdef USE_INSTANCING
        q = instanceMatrix * q; vSeed = fract(dot(instanceMatrix[3].xyz, vec3(1.37, 2.11, .73)));
          vLP.x *= ${kind === 'timber' ? 'length(instanceMatrix[0].xyz)' : '1.'};
      #endif
      vWP = (modelMatrix * q).xyz; }`,
      );
    sh.fragmentShader =
      (LITE.on ? '#define LITE\n' : '') +
      pass +
      w.uses.map(k => `uniform sampler2D ph_${k};\n`).join('') +
      'uniform float uAutumn;\n' +
      NOISE_GLSL +
      PHOTO_GLSL +
      TRI +
      sh.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
      { vec3 wn = inverseTransformDirection(normal, viewMatrix), dn = vec3(0.), P = vWP, L = vLP, C = diffuseColor.rgb;
      ${w.code}
      diffuseColor.rgb = C; normal = normalize(normal + (viewMatrix * vec4(dn, 0.)).xyz); }`,
      );
    if (also) also(sh);
  };
  return m;
}
