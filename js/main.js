// Puts the model together, runs the clock, the camera and the buttons.
'use strict';
(function () {
  const $ = id => document.getElementById(id),
    msg = $('msg'),
    Q = location.search,
    arg = k => {
      const m = Q.match(new RegExp('[?&]' + k + '(?:=([\\w.]+))?(?:&|$)'));
      return m ? m[1] || '1' : null;
    };
  if (!window.THREE || !THREE.OrbitControls) {
    msg.textContent = 'Could not load the 3D library. Check your connection and reload.';
    return;
  }
  function init() {
    const stage = $('stage'),
      renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }),
      touch = matchMedia('(pointer: coarse)').matches,
      small = touch || Math.min(innerWidth, innerHeight) < 500,
      calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ratio = Math.min(devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(ratio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    stage.appendChild(renderer.domElement);
    const scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(34, 1, 0.5, 5000);
    scene.fog = new THREE.Fog(0xa9b2b6, 160, 900);
    const env = makeEnv(renderer, LIGHT);
    scene.environment = env;
    const sky = makeSky(scene),
      L = makeLights(scene, small);
    setSky(sky.material.uniforms, LIGHT);
    scene.fog.color.setHex(LIGHT.fog);
    L.sun.intensity = LIGHT.sun;
    L.sun.color.setHex(LIGHT.sunC);
    L.hemi.intensity = LIGHT.hemi;
    L.hemi.color.setHex(LIGHT.sky);
    L.hemi.groundColor.setHex(LIGHT.gnd);
    L.fill.intensity = LIGHT.fill;
    buildTerrain(scene, small);
    const kit = new Kit(true);
    buildFences(kit);
    buildFarm(kit);
    kit.build(scene, '');
    buildWalls(scene);
    buildTown(scene);
    buildTrees(scene);
    performance.mark('p0');
    const field = fieldUnits(), // worked out on every page, so the trees and fences leave the same room everywhere
      drill = MODE === 'drill' ? drillUnits() : null;
    performance.measure('placed', 'p0');
    buildWoods(scene, small);
    buildFieldFences(scene);
    buildBoulders(scene);
    buildGrass(scene, small);
    const units =
        MODE === 'stress'
          ? stressUnits(+arg('stress') > 1 ? +arg('stress') : 3000)
          : MODE === 'proof'
            ? allUnits()
            : MODE === 'drill'
              ? drill
              : MODE === 'field'
                ? field
                : [],
      test = MODE === 'stress',
      proof = ACTION,
      still = MODE === 'still';
    if (ACTION) {
      const wheels = GUNS.map(g => Object.assign(new Man('gun', g.x, g.z, WEST, 0).until('rest', FOREVER), { shots: gunShots(g) }));
      units.push({ id: 'guns', name: 'Cushing’s battery, 4th U.S. Artillery', side: 'U', men: [], wheels });
    } else if (small)
      units.forEach(u => {
        // phones draw part of every unit, on the same tracks
        u.men = u.men.filter(m => m.core);
        u.wheels = (u.wheels || []).filter(w => w.core);
      });
    const wheels = units.flatMap(u => u.wheels || []),
      army = units.length ? buildArmy(scene, units) : { update() {}, men: [], units, stats: {} },
      guns = buildWheeled(scene, wheels),
      firing = ACTION ? GUNS.map(g => Object.assign({ yaw: WEST }, g)) : units.filter(u => u.gun).map(u => u.gun),
      smoke = still ? { update() {}, thin() {} } : makeSmoke(scene, test ? [] : shotsOf(units), firing);
    document.body.classList.toggle('still', still);
    scene.traverse(o => {
      const m = o.material;
      if (m && m.envMapIntensity !== undefined) m.envMapIntensity = LIGHT.env;
    });
    // shadows of everything that stands still are drawn once; only soldiers and guns cast new ones
    const movers = [];
    scene.traverse(o => {
      if (o.userData.casts) movers.push(o);
    });
    L.city.shadow.autoUpdate = false;
    function bake() {
      const to = new THREE.WebGLRenderTarget(4, 4),
        c = new THREE.PerspectiveCamera(30, 1, 1, 10);
      c.position.set(0, 900, 0);
      c.updateMatrixWorld();
      movers.forEach(m => {
        m.castShadow = false;
      });
      L.city.shadow.needsUpdate = true;
      renderer.setRenderTarget(to);
      renderer.render(scene, c);
      renderer.setRenderTarget(null);
      to.dispose();
      movers.forEach(m => {
        m.castShadow = true;
      });
    }
    let look = null;
    try {
      look = makeLook(renderer, scene, camera, small);
      look.LOOK.sat = 1.0;
      look.u.sat.value = 1.04;
      look.u.contrast.value = 0.24;
      look.u.exposure.value = 0.8;
      if (arg('plain')) look.set(false);
    } catch (e) {
      console.warn('film look off:', e.message);
      look = null;
    }
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    Object.assign(controls, {
      enableDamping: true,
      dampingFactor: 0.08,
      screenSpacePanning: false,
      minDistance: 6,
      maxDistance: 2600,
      maxPolarAngle: 1.5,
    });
    const tall = () => innerWidth < innerHeight,
      V = k => {
        const v = VIEWS[k][tall() ? 'tall' : 'wide'];
        return { pos: new THREE.Vector3(...v.pos), tgt: new THREE.Vector3(...v.tgt) };
      };
    let fly = null,
      spin = false,
      speed = 1,
      playing = !still && !calm && !arg('t'),
      clock = arg('t') ? +arg('t') : calm ? 33 : 0,
      dirty = true,
      drawn = '',
      lost = false;
    const start = V(VIEWS[arg('view')] ? arg('view') : proof ? 'hero' : MODE === 'drill' ? 'drill' : MODE === 'field' ? 'field' : 'table');
    camera.position.copy(start.pos);
    controls.target.copy(start.tgt);
    controls.update();
    const goTo = v => {
      if (calm) {
        camera.position.copy(v.pos);
        controls.target.copy(v.tgt);
        return;
      }
      fly = { u: 0, p0: camera.position.clone(), t0: controls.target.clone(), v };
    };
    function fit() {
      const w = stage.clientWidth || innerWidth,
        h = stage.clientHeight || innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w < h ? 53 : 34;
      camera.setViewOffset(w, h, 0, h * (h < 480 ? 0.03 : 0.1), w, h);
      if (look) look.setSize();
      dirty = true;
    }
    fit();
    addEventListener('resize', fit);
    // buttons, menu, time bar
    const bar = $('time'),
      chips = $('chips'),
      burger = $('burger'),
      bPlay = $('bPlay'),
      bRot = $('bRot'),
      bSpeed = $('bSpeed');
    bar.max = END;
    $('date').textContent = DATE;
    let beat = -1;
    const setPlay = v => {
      playing = v;
      bPlay.textContent = v ? 'Pause' : clock >= END ? 'Again' : 'Play';
    };
    bPlay.onclick = () => {
      if (!playing && clock >= END) clock = 0;
      setPlay(!playing);
      dirty = true;
    };
    bRot.onclick = () => {
      spin = !spin;
      bRot.setAttribute('aria-pressed', spin);
    };
    bSpeed.onclick = () => {
      speed = speed === 1 ? 0.5 : speed === 0.5 ? 2 : 1;
      bSpeed.innerHTML = `<span>Speed </span>${speed === 0.5 ? '½' : speed}×`;
      bSpeed.setAttribute('aria-label', `Speed ${speed} times`);
    };
    chips.innerHTML =
      Object.entries(VIEWS)
        .map(([k, v]) => `<button data-v="${k}">${v.name}</button>`)
        .join('') +
      `<p class="about">The ground is measured, at one fifth of real distances; hills are drawn two and a half times as steep. Houses and trees are larger than the ground they stand on, and stand for more. The figures are representative: one stands for about twenty-five men where the attack will strike and for sixty or more elsewhere, one gun for a battery, and most lines for a whole brigade. Phones draw fewer.</p>`;
    const menu = open => {
      chips.hidden = !open;
      burger.setAttribute('aria-expanded', open);
    };
    burger.onclick = () => menu(chips.hidden);
    addEventListener('keydown', e => {
      if (e.key === 'Escape') menu(false);
    });
    chips.onclick = e => {
      const b = e.target.closest('button');
      if (b) {
        goTo(V(b.dataset.v));
        menu(false);
      }
    };
    bar.addEventListener('input', () => {
      clock = +bar.value;
      setPlay(false);
      dirty = true;
    });
    // a drag takes the camera; a tap flies to the spot and shows its name
    const el = renderer.domElement,
      touchy = makeTap({
        el,
        camera,
        controls,
        army,
        goTo,
        tall,
        proof,
        menu,
        test,
        clock: () => clock,
        take: () => {
          fly = null;
        },
      });
    const quality = makeQuality({ renderer, L, look, smoke, small, fit, ratio, fixed: !!arg('fixed') });
    function set(t) {
      clock = clamp(t, 0, END);
      bar.value = clock;
      bar.style.setProperty('--p', ((clock / END) * 100).toFixed(2) + '%');
      const b = beatAt(clock);
      if (b !== beat) {
        beat = b;
        $('beat').textContent = BEATS[b][1];
        $('why').textContent = BEATS[b][2];
      }
    }
    let farOff = false,
      drew = false; // only frames that follow a drawn one say anything about speed
    function draw(dt) {
      const dist = camera.position.distanceTo(controls.target);
      const wide = dist > 500; // seen from far off, the shadows drawn once are sharp enough
      L.sun.shadow.autoUpdate = !wide;
      if (!wide) L.follow(controls.target, dist);
      else if (!farOff) {
        L.follow(new THREE.Vector3(), 200);
        L.sun.shadow.needsUpdate = true;
      }
      farOff = wide;
      landDetail(camera.position, quality.reach() * 1.35);
      camera.near = clamp(dist * 0.012, 0.5, 14);
      camera.updateProjectionMatrix();
      scene.fog.near = Math.max(160, dist * 1.3);
      scene.fog.far = scene.fog.near + 900 + dist;
      army.update(clock, camera, quality.reach() * (camera.fov < 40 ? 1 : 0.65), wide);
      guns.update(clock, camera, quality.reach() * 0.8, wide);
      smoke.update(clock);
      if (look) look.render(dt || 0);
      else renderer.render(scene, camera);
    }
    function floor() {
      const p = camera.position,
        inT = p.x > TABLE.x0 && p.x < TABLE.x1 && p.z > TABLE.z0 && p.z < TABLE.z1,
        g = inT ? groundY(p.x, p.z) + 1.2 : TABLE.base + 1;
      if (p.y < g) p.y = g;
    }
    let last = performance.now();
    document.addEventListener('visibilitychange', () => {
      last = performance.now();
      quality.pause();
    });
    function frame() {
      requestAnimationFrame(frame);
      const now = performance.now(),
        raw = (now - last) / 1000,
        dt = Math.min(0.1, raw);
      last = now;
      if (document.hidden || lost || window.__hold) return;
      quality.watch(raw, dt, drew);
      drew = false;
      if (playing) {
        set(clock + dt * speed);
        if (clock >= END) setPlay(false);
      } else if (dirty) set(clock);
      if (fly) {
        fly.u = Math.min(1, fly.u + dt / 1.6);
        const k = smooth(fly.u);
        camera.position.lerpVectors(fly.p0, fly.v.pos, k);
        controls.target.lerpVectors(fly.t0, fly.v.tgt, k);
        if (fly.u >= 1) fly = null;
      } else if (spin) {
        const o = camera.position
          .clone()
          .sub(controls.target)
          .applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.12);
        camera.position.copy(controls.target).add(o);
      }
      controls.update();
      floor();
      touchy.placeTag();
      const p = camera.position,
        q = camera.quaternion,
        key = [clock, p.x, p.y, p.z, q.x, q.y, q.z, quality.level(), camera.aspect].map(v => v.toFixed(4)).join();
      if (key === drawn && !dirty) return;
      drawn = key;
      dirty = false;
      draw(dt);
      drew = true;
      window.__frames = (window.__frames || 0) + 1;
    }
    el.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      lost = true;
      msg.hidden = false;
      msg.textContent = 'The 3D view stopped. Reload the page to bring it back.';
    });
    setPlay(playing);
    set(clock);
    army.update(clock, camera, quality.reach());
    guns.update(clock, camera, quality.reach());
    bake();
    msg.textContent = '';
    msg.hidden = true;
    msg.style.display = 'none';
    frame();
    performance.mark('ready');
    window.__g = {
      army,
      units,
      wheels,
      renderer,
      scene,
      camera,
      controls,
      set,
      draw,
      V,
      L,
      look,
      smoke,
      tap: touchy.tap,
      nameAt: touchy.nameAt,
      level: quality.level,
      quality,
      pause: () => setPlay(false),
      clock: () => clock,
      playing: () => playing,
      goTo: k => {
        const v = V(k);
        fly = null;
        camera.position.copy(v.pos);
        controls.target.copy(v.tgt);
        controls.update();
      },
    };
  }
  try {
    init();
  } catch (e) {
    console.error(e);
    msg.textContent = '3D view could not start on this device: ' + e.message;
  }
})();
