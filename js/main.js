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
    const sky = makeSky(scene),
      L = makeLights(scene, small),
      envs = new Map();
    const envOf = l => envs.get(l) || envs.set(l, makeEnv(renderer, l)).get(l);
    let shiny = [], // every material that reflects the sky
      lit = null;
    function relight(l) {
      // a scene's own light: the sun moves, and the big shadow map is fitted to it
      scene.environment = envOf(l);
      L.turn(l.dir);
      const all = new Set();
      scene.traverse(o => o.material && o.material.envMapIntensity !== undefined && all.add(o.material));
      shiny = [...all];
      lit = null;
      shine(l);
    }
    function shine(l) {
      // colours and strengths, which may be half way between two scenes
      if (l === lit) return;
      lit = l;
      setSky(sky.material.uniforms, l);
      scene.fog.color.setHex(l.fog);
      L.sun.intensity = l.sun;
      L.sun.color.setHex(l.sunC);
      L.hemi.intensity = l.hemi;
      L.hemi.color.setHex(l.sky);
      L.hemi.groundColor.setHex(l.gnd);
      L.fill.intensity = l.fill;
      shiny.forEach(m => (m.envMapIntensity = l.env));
    }
    if (small) LITE.on = true;
    loadPhotos(renderer, small, () => (dirty = true));
    buildTerrain(scene, small);
    const kit = new Kit(true);
    buildFences(kit);
    buildFarm(kit);
    kit.build(scene, '');
    buildWalls(scene);
    buildTown(scene);
    buildTrees(scene);
    performance.mark('p0');
    // trees and fences leave room for the people of every scene: known beforehand (taken.js), or worked out here, which takes longer
    const kept = !arg('bake') && MODE !== 'drill' && typeof TAKEN !== 'undefined' && TAKEN[small ? 'small' : 'big'];
    if (kept) LEFT.play = Uint8Array.from(atob(kept), c => c.charCodeAt(0));
    else STAGE.all();
    const drill = MODE === 'drill' ? drillUnits() : null;
    if (STORY) STAGE.get(0);
    performance.measure('placed', 'p0');
    buildWoods(scene, small);
    buildFieldFences(scene);
    const works = buildWorks(scene),
      cemetery = buildCemetery(scene),
      rain = makeRain(scene, small);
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
                ? STAGE.army()
                : [],
      test = MODE === 'stress',
      proof = ACTION,
      still = MODE === 'still';
    if (ACTION) {
      const wheels = GUNS.map(g => Object.assign(new Man('gun', g.x, g.z, WEST, 0).until('rest', FOREVER), { shots: gunShots(g) }));
      units.push({ id: 'guns', name: 'Cushing’s battery, 4th U.S. Artillery', side: 'U', men: [], wheels });
    }
    const fewer = list => {
      // the bombardment shows both whole armies: leave out a few brigades far to the south, and on phones the waiting teams
      const some = list.filter(u => !/^(VI-1-3|VI-2-2|CS-Anderson|V-3-3|VI-2-3)$/.test(u.id));
      if (!small) return some;
      return some.map(u =>
        !u.gun || u.id === 'cowan'
          ? u
          : Object.assign({}, u, {
              men: u.men.filter(m => m.kind !== 'team' && !(m.mount && m.mount.kind === 'team')),
              wheels: u.wheels.filter(w => w.kind !== 'limber'),
            }),
      );
    };
    const thin = list => {
        // phones draw part of every unit, on the same tracks
        if (small && !ACTION && !(STORY && list.reduce((n, u) => n + u.men.length, 0) < 2450))
          return list.map(u => Object.assign({}, u, { men: u.men.filter(m => m.core), wheels: (u.wheels || []).filter(w => w.core) }));
        return list;
      },
      nobody = { update() {}, hide() {}, men: [], units: [], stats: {} },
      quiet = { update() {}, hide() {}, thin() {} },
      made = [];
    function castNo(i) {
      // the people, wheels and smoke of one scene, made the first time it is shown
      if (made[i]) return made[i];
      const list = thin(STORY ? (SCENES[i].far ? fewer(STAGE.get(i)) : STAGE.get(i)) : units),
        w = list.flatMap(u => u.wheels || []),
        firing = ACTION ? GUNS.map(g => Object.assign({ yaw: WEST }, g)) : list.filter(u => u.gun).map(u => u.gun),
        len = STORY ? SCENES[i].len : END,
        shots = test || still ? [] : shotsOf(list, len),
        hits = test ? [] : list.flatMap(u => u.hits || []);
      let heard = null; // the list of sounds, made when somebody turns the sound on
      const c = (made[i] = {
        units: list,
        wheels: w,
        army: list.length ? buildArmy(scene, list) : nobody,
        guns: buildWheeled(scene, w),
        smoke: still ? quiet : makeSmoke(scene, shots, firing, ACTION || MODE === 'drill' || (STORY && !SCENES[i].far), hits),
        noise: () => (heard = heard || noiseList(shots, firing, hits, STORY && (AIR[SCENES[i].id] || {}).drums)),
      });
      if (thinned < 1) c.smoke.thin(thinned);
      return c;
    }
    let now = null,
      act = -1,
      thinned = 1;
    document.body.classList.toggle('still', still);
    // shadows of everything that stands still are drawn once; only soldiers and guns cast new ones
    L.city.shadow.autoUpdate = false;
    function bake() {
      const to = new THREE.WebGLRenderTarget(4, 4),
        c = new THREE.PerspectiveCamera(30, 1, 1, 10);
      c.position.set(0, 900, 0);
      c.updateMatrixWorld();
      const movers = [];
      scene.traverse(o => {
        if (o.userData.casts) movers.push(o);
      });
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
      maxPolarAngle: STORY ? 1.95 : 1.5,
    });
    const turn = makeTurn(camera, controls),
      free = () => (calm ? 1 : freeAt(clock));
    const tall = () => innerWidth < innerHeight,
      V = k => {
        const v = VIEWS[k][tall() ? 'tall' : 'wide'];
        return { pos: new THREE.Vector3(...v.pos), tgt: new THREE.Vector3(...v.tgt) };
      };
    function showScene(i) {
      // change of scene, in the dark: other people, other light, other shadows
      if (now) [now.army, now.guns, now.smoke].forEach(q => q.hide());
      now = castNo(i);
      act = i;
      turn.reset(); // every scene opens on its own view
      works.visible = STORY ? !!SCENES[i].works : MODE === 'field';
      if (STORY) BLISS.burn(!!SCENES[i].burned);
      cemetery.visible = STORY && SCENES[i].id === 'address';
      AUTUMN.value = STORY && SCENES[i].autumn ? 1 : 0;
      rain.o.visible = STORY && !!SCENES[i].rain;
      relight(STORY ? SCENES[i].light : LIGHT);
      landDetail(new THREE.Vector3(), 1e5); // shadows are always drawn from the same trees
      bake();
      farOff = false;
      if (!STORY) return;
      $('date').textContent = SCENES[i].date;
      marks.forEach((b, k) => b.setAttribute('aria-pressed', k === SCENES[i].no - 1));
    }
    const local = () => (STORY ? clock - SCENES[act].from : clock);
    let marks = [],
      follow = STORY && !arg('view'),
      home = null, // the way back to the story's own camera
      fly = null,
      spin = false,
      speed = 1,
      playing = !still && !calm && !arg('t'),
      clock = arg('t') ? +arg('t') : calm && !STORY ? 33 : 0,
      dirty = true,
      drawn = '',
      lost = false,
      stand = null; // the viewer stands on the ground in a commander's place
    const start = V(VIEWS[arg('view')] ? arg('view') : proof ? 'hero' : MODE === 'drill' ? 'drill' : MODE === 'field' ? 'field' : 'table');
    if (follow) cameraAt(clock, tall(), camera.position, controls.target, calm);
    else {
      camera.position.copy(start.pos);
      controls.target.copy(start.tgt);
    }
    controls.update();
    controls.enablePan = !follow;
    turn.after();
    const setFollow = v => {
        if (!STORY || v === follow) return;
        if (v) setStand(null);
        follow = v;
        fly = null;
        home = v ? { u: calm ? 1 : 0, lens: camera.zoom, p: poseOf(...camera.position.toArray(), ...controls.target.toArray()) } : null;
        $('bTour').hidden = v;
        dirty = true;
        turn.reset();
        turn.after();
        controls.enablePan = !v; // a pinch must not slide the story's view
      },
      goTo = v => {
        setStand(null);
        setFollow(false);
        if (calm) {
          camera.position.copy(v.pos);
          controls.target.copy(v.tgt);
          return;
        }
        fly = { u: 0, p0: camera.position.clone(), t0: controls.target.clone(), v };
      };
    function setStand(v) {
      // v: x, z, up (his eyes above the ground), face (compass heading). null: back to the camera in the air; gives the view from before
      const was = stand;
      if (v) {
        setFollow(false);
        fly = null;
        const back = was ? was.back : { pos: camera.position.clone(), tgt: controls.target.clone() };
        stand = makeStand(v, { camera, controls, tall, calm, back });
      } else stand = null;
      controls.enabled = !stand;
      dirty = true;
      return was && was.back;
    }
    setStand.fly = goTo;
    const toScene = s => {
      clock = s.land;
      setFollow(false); // fly there from wherever the camera is
      setFollow(true);
      dirty = true;
    };
    function placeMarks() {
      // each number stands where its scene starts; only where two would touch do they make room for each other
      if (!marks.length) return;
      const W = $('marks').clientWidth,
        gap = marks[0].offsetWidth + 1,
        X = marks.map((b, k) => (SCENES.find(s => s.no === k + 1).from / END) * W);
      for (let k = 1; k < X.length; k++) X[k] = Math.max(X[k], X[k - 1] + gap);
      for (let k = X.length - 1, max = W; k > 0; k--, max -= gap) X[k] = Math.min(X[k], max);
      marks.forEach((b, k) => (b.style.left = X[k].toFixed(1) + 'px'));
    }
    function fit() {
      const w = stage.clientWidth || innerWidth,
        h = stage.clientHeight || innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w < h ? 53 : 34;
      camera.setViewOffset(w, h, 0, h * (h < 480 ? 0.03 : 0.1), w, h);
      if (look) look.setSize();
      placeMarks();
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
    if (!STORY) $('date').textContent = DATE;
    else {
      const row = $('marks');
      row.hidden = false;
      SCENES.forEach(s => {
        if (marks.length >= s.no) return;
        const b = document.createElement('button');
        b.textContent = s.no;
        b.title = s.name;
        b.setAttribute('aria-label', `Scene ${s.no}: ${s.name}`);
        b.onclick = () => toScene(s);
        row.appendChild(b);
        marks.push(b);
      });
      placeMarks();
      $('bTour').hidden = follow;
      $('bTour').onclick = () => setFollow(true);
    }
    const sound = soundButton($('bSound'), camera);
    if (still) $('bSound').hidden = true;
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
      (STORY ? '<button data-find>Find a regiment</button>' : '') +
      Object.entries(VIEWS)
        .map(([k, v]) => `<button data-v="${k}">${v.name}</button>`)
        .join('') +
      `<p class="about">The ground is measured, at one fifth of real distances; hills are drawn two and a half times as steep. Houses and trees are larger than the ground they stand on, and stand for more. The figures are representative: one stands for a dozen men or more in the fighting and for sixty or more elsewhere, one gun for a battery, and most lines for a whole brigade. Phones draw fewer. The sounds are made by the computer.</p><p class="about">Roads, streams and landmarks: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" style="color:inherit">OpenStreetMap contributors</a>. Ground heights: Mapzen terrain tiles.</p>`;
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
      if (b && b.dataset.find !== undefined) explore.find();
      else if (b) {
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
        get army() {
          return now.army;
        },
        goTo,
        tall,
        proof,
        menu,
        test,
        standing: () => !!stand,
        clock: local,
        take: slide => {
          // turning and zooming go together with the story; only sliding the view lets go of it
          fly = null;
          if (slide) setFollow(false);
        },
      });
    lookAround(el, () => stand);
    const explore = STORY
      ? makeExplore({
          scene, camera, tall, goTo, setFollow, setPlay, menu,
          stand: setStand,
          standing: () => stand,
          following: () => follow,
          playing: () => playing,
          clock: () => clock,
          redraw: () => (dirty = true),
          seek: t => {
            set(t);
            dirty = true;
          },
          sceneNow: () => SCENES[act],
          units: () => now.units,
        }) // prettier-ignore
      : { tick() {} };
    const quality = makeQuality({
      renderer,
      L,
      look,
      smoke: { thin: v => (thinned = v) && made.forEach(m => m && m.smoke.thin(v)) },
      small,
      fit,
      ratio,
      fixed: !!arg('fixed'),
    });
    function getReady(i) {
      // the next scene's people and sky are made a few seconds early, one per frame, so the flight does not stumble
      if (i >= SCENES.length || clock < SCENES[i].at - 7) return;
      if (!made[i]) {
        const c = castNo(i);
        [c.army, c.guns, c.smoke].forEach(q => q.hide());
      } else envOf(SCENES[i].light);
    }
    function set(t) {
      clock = clamp(t, 0, END);
      bar.value = clock;
      bar.style.setProperty('--p', ((clock / END) * 100).toFixed(2) + '%');
      if (STORY) {
        const i = sceneAt(clock);
        if (i !== act) showScene(i);
        else getReady(i + 1);
        shine(lightAt(clock));
        $('fade').style.opacity = follow && !calm ? 0 : darkAt(clock).toFixed(3);
      }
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
      const t = local();
      now.army.update(t, camera, quality.reach() * (camera.fov < 40 ? 1 : 0.65), wide);
      now.guns.update(t, camera, quality.reach() * 0.8, wide);
      now.smoke.update(t);
      if (rain.o.visible) rain.update(t, camera, sstep(-0.5, 2.5, t));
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
      if (STORY) STAGE.work(Math.max(0, act), small ? 3 : 4); // the scenes to come are laid out little by little
      quality.watch(raw, dt, drew);
      drew = false;
      if (playing) {
        set(clock + dt * speed);
        if (clock >= END) setPlay(false);
      } else if (dirty) set(clock);
      sound.tick(STORY ? SCENES[act].id : MODE, made[Math.max(0, act)].noise, local(), playing, STORY ? 1 - darkAt(clock) : 1);
      let lean = 0;
      if (!follow && !stand && camera.zoom !== 1) {
        camera.zoom = Math.abs(camera.zoom - 1) < 0.002 ? 1 : lerp(1, camera.zoom, Math.exp(-dt * 3));
        dirty = true;
      }
      const w = follow && !home ? free() : 0,
        mine = follow && !home;
      if (follow) {
        if (mine) turn.before(w);
        if (mine && spin && w >= 1) turn.me.yaw += dt * 0.12;
        lean = calm ? 0 : leanAt(clock, tall());
        cameraAt(clock, tall(), camera.position, controls.target, calm);
        let lens = cameraAt.lens;
        if (home) {
          const to = poseOf(...camera.position.toArray(), ...controls.target.toArray()),
            far = Math.hypot(to.x - home.p.x, to.z - home.p.z);
          home.u = Math.min(1, home.u + dt / clamp(1.6 + far / 200, 1.8, 5));
          lookFrom(between(home.p, to, home.u, clamp(far * 0.12, 0, 80)), camera.position, controls.target);
          lens = lerp(home.lens, lens, smooth(home.u));
          if (home.u >= 1) home = null;
          dirty = true;
        }
        camera.zoom = lens;
      } else if (stand) {
        if (stand.step(dt)) dirty = true;
      } else if (fly) {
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
      controls.maxPolarAngle = follow ? 1.95 : Math.max(1.5, controls.maxPolarAngle - dt * 0.6); // only the story's own camera looks up at the sky
      if (mine) {
        turn.settle(w, dt);
        camera.rotateZ(lean * (1 - w * Math.min(1, Math.abs(turn.me.yaw) + Math.abs(turn.me.tilt) + Math.abs(turn.me.zoom)))); // into the turn, like a drone
      }
      else if (!stand) controls.update();
      floor();
      turn.after();
      touchy.placeTag();
      explore.tick();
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
    if (!STORY) showScene(0);
    set(clock);
    msg.textContent = '';
    msg.hidden = true;
    msg.style.display = 'none';
    frame();
    performance.mark('ready');
    window.__g = {
      sound,
      explore,
      noise: () => made[Math.max(0, act)].noise(),
      get army() {
        return now.army;
      },
      get units() {
        return now.units;
      },
      get wheels() {
        return now.wheels;
      },
      showScene,
      works,
      renderer,
      scene,
      camera,
      controls,
      set,
      draw,
      V,
      L,
      look,
      get smoke() {
        return now.smoke;
      },
      tap: touchy.tap,
      nameAt: touchy.nameAt,
      level: quality.level,
      quality,
      pause: () => setPlay(false),
      clock: () => clock,
      playing: () => playing,
      following: () => follow,
      turn,
      free,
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
