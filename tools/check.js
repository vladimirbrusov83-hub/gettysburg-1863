// node tools/check.js rules      errors and automatic checks on every figure (these three are independent)
// node tools/check.js picture    same picture by playing, jumping and going back; nothing drawn while paused
// node tools/check.js map        the still table: buildings, trees, fences, heights, names
// node tools/check.js table      frame times of the still table (run alone)
// node tools/check.js time       frame times, laptop size (run this one alone, or the numbers mean nothing)
// node tools/check.js stress     3,000 moving figures at laptop and phone size
// node tools/check.js shot NAME "?view=hero&t=33" [phone|side]   one picture into tools/shots/
'use strict';
const { spawn } = require('child_process'),
  fs = require('fs'),
  os = require('os'),
  path = require('path');
const root = path.resolve(__dirname, '..'),
  CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gb-'));
const SIZE = { laptop: [1440, 900, 1.5, false], phone: [375, 812, 3, true], side: [844, 390, 3, true], shot: [900, 600, 1, false],
  tiny: [320, 640, 2, true], wide: [390, 844, 3, true], low: [667, 375, 2, true], share: [1200, 630, 1, false] }; // prettier-ignore
const wait = ms => new Promise(r => setTimeout(r, ms));
async function main() {
  const [mode = 'all', a, b, c] = process.argv.slice(2),
    chrome = spawn(
      CHROME,
      [
        '--headless=new',
        '--remote-debugging-port=0', // Chrome picks a free one and writes it down
        '--user-data-dir=' + dir,
        '--no-first-run',
        '--use-angle=metal',
        '--enable-gpu',
        '--allow-file-access-from-files',
        'about:blank',
      ],
      { stdio: 'ignore' },
    );
  let bad = 0;
  try {
    let tab;
    for (let i = 0; i < 60 && !tab; i++) {
      await wait(200);
      try {
        const port = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0];
        tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page');
      } catch (e) {}
    }
    const ws = new WebSocket(tab.webSocketDebuggerUrl),
      open = new Map();
    await new Promise(r => {
      ws.onopen = r;
    });
    let id = 0;
    const errs = [];
    const send = (method, params) =>
      new Promise(r => {
        open.set(++id, r);
        ws.send(JSON.stringify({ id, method, params }));
      });
    ws.onmessage = e => {
      const m = JSON.parse(e.data);
      if (m.id) {
        open.get(m.id)(m.result || m.error);
        return;
      }
      if (m.method === 'Runtime.exceptionThrown') errs.push((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text);
      if (m.method === 'Runtime.consoleAPICalled' && /error|warning/.test(m.params.type))
        errs.push(m.params.args.map(q => q.value || q.description).join(' '));
      if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errs.push(m.params.entry.text);
    };
    const run = async x => {
      const r = await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) errs.push('check: ' + (r.exceptionDetails.exception || {}).description);
      return r.result && r.result.value;
    };
    await send('Runtime.enable');
    await send('Log.enable');
    await send('Page.enable');
    const load = async (size, q) => {
      const [w, h, d, mob] = SIZE[size];
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: d, mobile: mob });
      await send('Emulation.setTouchEmulationEnabled', { enabled: mob });
      await send('Page.navigate', { url: 'file://' + root + '/index.html' + q });
      for (let i = 0; i < 100; i++) {
        await wait(200);
        if ((await run('!!window.__g && PHOTOS.ready')) || errs.length) break;
      }
      await wait(600);
    };
    const report = () => {
        errs.splice(0).forEach(e => {
          bad++;
          console.log('ERROR ' + String(e).slice(0, 220));
        });
      },
      checks = ['checks.js', 'army_checks.js', 'story_checks.js', 'story_events.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n');
    if (mode === 'shot') {
      await load(c || 'shot', b + (b.includes('?') ? '&' : '?') + 'fixed');
      await run('window.__g && document.getElementById("hint").classList.add("gone")');
      await wait(900);
      const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: false });
      fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
      fs.writeFileSync(path.join(__dirname, 'shots', a + '.jpg'), Buffer.from(r.data, 'base64'));
    } else if (mode === 'sheet') {
      // node tools/check.js sheet NAME 12,37,66,112 [phone|side]: several moments of the story side by side in one picture, 900 wide
      await load(c || 'shot', '?fixed&t=0');
      const url =
        await run(`(() => { __hold = true; const T = [${b}], W = innerWidth, H = innerHeight, n = ${c === 'phone' ? 4 : 2}, w = 900 / n, h = Math.round(w * H / W),
        c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 900; c.height = h * Math.ceil(T.length / n);
        T.forEach((t, i) => { __g.set(t); cameraAt(t, W < H, __g.camera.position, __g.controls.target); __g.controls.update();
          __g.camera.zoom = cameraAt.lens; __g.camera.rotateZ(leanAt(t, W < H)); __g.draw(0); __g.draw(0);
          x.drawImage(__g.renderer.domElement, (i % n) * w, Math.floor(i / n) * h, w, h); });
        return c.toDataURL('image/jpeg', 0.82); })()`);
      report();
      fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
      if (url) fs.writeFileSync(path.join(__dirname, 'shots', a + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));
    } else if (mode === 'start') {
      // node tools/check.js start: seconds from opening the page to the first picture, phone size, processor slowed six times (run alone)
      for (const [rate, q] of [
        [1, '?'],
        [6, '?'],
        [6, '?still'],
      ]) {
        await send('Emulation.setCPUThrottlingRate', { rate });
        await load('phone', q);
        for (let i = 0; i < 100 && !(await run('!!window.__g')); i++) await wait(200);
        report();
        console.log(
          `phone, ${rate} times slower, ${q}: ${await run("(performance.getEntriesByName('ready')[0].startTime / 1000).toFixed(1) + ' s to the first picture; armies placed in ' + performance.getEntriesByName('placed')[0].duration.toFixed(0) + ' ms'")}`,
        );
      }
    } else if (mode === 'same') {
      // node tools/check.js same: the armies drawn alike whether played, jumped to or gone back to, near and far; and taps on them
      await load('laptop', '?fixed&field');
      report();
      await run(checks + ';window.__hold = true');
      for (const v of ['field', 'table'])
        ((await run(`samePicture('${v}')`)) || ['picture: no answer']).forEach(f => {
          bad++;
          console.log(`FAIL ${v} ${f}`);
        });
      const names = await run(`(() => { const out = [];
        for (const id of ['cowan', 'II-2-2:69th PA', 'CS-Garnett:8th VA', 'XII-2-3', 'Cav-3-1']) {
          const u = __g.units.find(q => q.id === id), w = u.wheels && u.wheels[1], o = w ? wheelsAt(w, 58, {}) : manAt(u.men[2], 58, {}), y = groundY(o.x, o.z);
          __g.set(58); __g.camera.position.set(o.x + 14, y + 30, o.z + 14); __g.controls.target.set(o.x, y, o.z); __g.camera.lookAt(o.x, y, o.z); __g.camera.updateMatrixWorld();
          const v = new THREE.Vector3(o.x, y + 0.1, o.z).project(__g.camera), n = __g.tap(((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight);
          out.push((n === u.name ? 'ok ' : 'FAIL tap ' + id + ' gives ') + n + ' | ' + (u.about || ''));
        } return out; })()`);
      (names || ['FAIL tap: no answer']).forEach(n => {
        if (n.startsWith('FAIL')) bad++;
        console.log(n);
      });
    } else if (mode === 'load') {
      // node tools/check.js load [phone]: frame times with both armies, run alone
      const size = a || 'laptop';
      await load(size, '?fixed&field');
      report();
      await run(checks + ';window.__hold = true');
      for (const v of ['table', 'field', 'hero', 'tops']) console.log(size, await run(`timeFrames('${v}', 40)`));
    } else if (mode === 'field' || mode === 'drill') {
      // node tools/check.js field [phone] [part]: part 1 or 2 of the minute; both when left out
      await load(a === 'phone' ? 'phone' : 'laptop', mode === 'drill' ? '?fixed&drill' : '?fixed&field');
      report();
      await run(checks + ';window.__hold = true');
      const r = await run(`runArmy(${b === '2' ? 30 : 0}, ${b === '1' ? 30 : 60})`),
        kinds = {};
      if (r) {
        console.log(r.info);
        for (const f of r.fails) {
          bad++;
          const k = f.split(':')[0];
          kinds[k] = (kinds[k] || 0) + 1;
          if (kinds[k] <= 8) console.log('FAIL ' + f);
        }
        for (const k in kinds) console.log(`${k}: ${kinds[k]} in all`);
      }
    } else if (mode === 'scene') {
      // node tools/check.js scene ID [phone]: everybody in one scene of the story, over its whole length
      await load(b === 'phone' ? 'phone' : 'laptop', '?fixed&t=0');
      report();
      await run(checks + ';window.__hold = true');
      const r = await run(
          `(() => { const s = SCENES.find(q => q.id === '${a}'); __g.set(s.from + 1); const r = runArmy(0, s.len), n = __g.units.reduce((q, u) => q + u.men.length, 0); if (n > (innerWidth < 500 ? 2800 : 6200)) r.fails.push('crowd: ' + n + ' figures are too many'); return r; })()`,
        ),
        kinds = {};
      if (r) {
        console.log(a, r.info);
        for (const f of r.fails) {
          bad++;
          const k = f.split(':')[0];
          kinds[k] = (kinds[k] || 0) + 1;
          if (kinds[k] <= 5) console.log('FAIL ' + f);
        }
        for (const k in kinds) console.log(`${k}: ${kinds[k]} in all`);
      }
    } else if (mode === 'story') {
      // node tools/check.js story: the same picture at a given second however one gets there, across every change of scene; trees left; phone numbers
      await load('laptop', '?fixed&t=0');
      report();
      await run(checks + ';window.__hold = true');
      for (const l of (await run('storyChecks().concat(storyEvents(), storyTaps())')) || ['FAIL no answer']) {
        if (l.startsWith('FAIL')) bad++;
        console.log(l);
      }
    } else if (mode === 'turn') {
      // node tools/check.js turn [phone]: real drags, pinches, the wheel and the Rotate button while the story plays; then the view from every side
      const phone = a === 'phone',
        say = (ok, text) => {
          if (!ok) bad++;
          console.log((ok ? 'ok ' : 'FAIL ') + text);
        },
        me = () => run('({ yaw: __g.turn.me.yaw, zoom: __g.turn.me.zoom, on: __g.following(), t: __g.clock(), w: __g.free() })'),
        touch = (type, pts) => send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) }),
        mouse = (type, x, y, o) => send('Input.dispatchMouseEvent', Object.assign({ type, x, y, button: 'left', buttons: 1, clickCount: 1 }, o)),
        go = t => run(`(() => { const b = document.getElementById('time'); b.value = ${t}; b.dispatchEvent(new Event('input')); document.getElementById('bPlay').click(); })()`);
      await load(phone ? 'phone' : 'laptop', '?fixed&t=2');
      await go(2);
      const [cx, cy] = phone ? [180, 330] : [700, 350];
      if (phone) await touch('touchStart', [[cx, cy]]);
      else await mouse('mousePressed', cx, cy);
      for (let i = 1; i <= 15; i++) {
        if (phone) await touch('touchMove', [[cx + i * 8, cy]]);
        else await mouse('mouseMoved', cx + i * 12, cy);
        await wait(16);
      }
      if (phone) await touch('touchEnd', []);
      else await mouse('mouseReleased', cx + 180, cy, { buttons: 0 });
      await wait(900);
      const m1 = await me();
      await wait(700);
      const m2 = await me();
      say(m1.on && Math.abs(m1.yaw) > 0.4, `a drag turns the view ${m1.yaw.toFixed(2)} rad and the story keeps the camera`);
      say(m2.t > m1.t + 0.3 && Math.abs(m2.yaw - m1.yaw) < 0.02, `the turn stays (${(m2.yaw - m1.yaw).toFixed(3)} rad later) while the story runs on`);
      if (phone) {
        await touch('touchStart', [[150, 330], [230, 330]]); // prettier-ignore
        for (let i = 1; i <= 10; i++) {
          await touch('touchMove', [[150 - i * 5, 330], [230 + i * 5, 330]]); // prettier-ignore
          await wait(16);
        }
        await touch('touchEnd', []);
      } else for (let i = 0; i < 4; i++) await mouse('mouseWheel', cx, cy, { button: 'none', buttons: 0, deltaX: 0, deltaY: -120 });
      await wait(600);
      const m3 = await me();
      say(m3.on && m3.zoom < -0.1, `${phone ? 'a pinch' : 'the wheel'} comes nearer (${m3.zoom.toFixed(2)}) and the story keeps the camera`);
      await run("document.getElementById('bRot').click()");
      await wait(1500);
      const m4 = await me();
      say(m4.on && m4.yaw - m3.yaw > 0.1, 'the Rotate button turns the view while the story runs');
      await go(await run('SCENES[1].at - 0.5'));
      await run("__g.playing() || document.getElementById('bPlay').click()");
      const w5 = await me();
      await wait(1000 * (await run('SCENES[1].land - SCENES[1].at')) + 2200);
      const m5 = await me();
      say(w5.w === 0 && m5.on && m5.w === 1 && m5.yaw > 0.05, 'the view is the story’s own while the armies change, and turning goes on after landing');
      await run("document.getElementById('bRot').click()");
      report();
      const r = await run(`(() => {
        window.__hold = true;
        const { camera, controls, turn, set } = __g, tall = innerWidth < innerHeight, out = [], p = new THREE.Vector3(), g = p.clone(), d = p.clone(), e = p.clone();
        let views = 0, low = 1e9, fast = 0;
        const step = (t, dt) => { cameraAt(t, tall, camera.position, controls.target); turn.settle(freeAt(t), dt); };
        for (const s of SCENES) for (let a = 1; a < s.len; a += 4) {
          const t = s.from + a;
          if (freeAt(t) < 1) continue;
          set(t);
          for (let k = 1; k < 8; k++) {
            turn.reset(); turn.me.yaw = k * PI / 4; step(t, 50);
            p.copy(camera.position); g.copy(controls.target); views++;
            low = Math.min(low, p.y - groundY(p.x, p.z));
            let block = '';
            for (let u = 0; u < 0.9; u += 0.02) {
              const x = lerp(p.x, g.x, u), z = lerp(p.z, g.z, u), y = lerp(p.y, g.y, u);
              if (y < groundY(x, z)) block = block || 'hill';
              if (u < 0.45 && WOODTREES.concat(TREES).some(q => Math.hypot(q[0] - x, q[1] - z) < 2 && y < groundY(q[0], q[1]) + (q[2] || 8))) block = block || 'tree';
              if (u < 0.45 && houseAt(x, z, 0) && y < groundY(x, z) + 9) block = block || 'house';
            }
            if (block) out.push(s.id + ' ' + a + 's turned ' + k * 45 + ': ' + block);
          }
        }
        for (const s of SCENES.slice(1)) for (const y0 of [PI / 2, PI * 0.98]) {
          turn.reset(); turn.me.yaw = y0; let n = 0;
          for (let t = s.land - s.fly - 3; t < s.at; t += 1 / 30) { step(t, 1 / 30); d.subVectors(controls.target, camera.position).normalize(); if (n++) fast = Math.max(fast, d.angleTo(e) * 30 * 57.3); e.copy(d); }
          cameraAt(s.at, tall, p, g); step(s.at, 1 / 30);
          if (camera.position.distanceTo(p) > 0.01) out.push(s.id + ': still turned when the armies change');
        }
        return { views, low, fast, out };
      })()`);
      report();
      if (r) {
        say(r.low > 3, `${r.views} turned views, lowest ${r.low.toFixed(1)} m above the ground`);
        say(r.fast < 110, `swinging back before a flight: ${r.fast.toFixed(0)} degrees/s at most`);
        say(r.out.length < r.views * 0.02, `${r.out.length} turned views blocked`);
        r.out.slice(0, 12).forEach(q => console.log('  ' + q));
      } else say(false, 'turned views: no answer');
    } else if (mode === 'bake') {
      // node tools/check.js bake: after any change to who stands where. Works out which trees and fences must make room, and writes js/taken.js
      const T = {};
      for (const size of ['laptop', 'phone']) {
        await load(size, '?fixed&bake&t=0');
        report();
        T[size === 'phone' ? 'small' : 'big'] = await run(
          `(() => { const b = new Uint8Array(Math.ceil(LEFT.bits.length / 8)); LEFT.bits.forEach((v, i) => v && (b[i >> 3] |= 1 << (i & 7))); return btoa(String.fromCharCode(...b)); })()`,
        );
      }
      const file = path.join(root, 'js', 'taken.js'),
        lines = k => T[k].match(/.{1,150}/g).map(l => `    '${l}'`).join(' +\n'),
        text = `// Written by \`node tools/check.js bake\`: which trees and fences make room for soldiers, one bit for each. Do not edit.\n'use strict';\nconst TAKEN = {\n  big:\n${lines('big')},\n  small:\n${lines('small')},\n};\n`;
      const was = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
      if (a === 'test') {
        if (was !== text) bad++;
        console.log(was === text ? 'taken.js is up to date' : 'FAIL taken.js is out of date: run bake');
      } else {
        fs.writeFileSync(file, text);
        console.log(`taken.js: ${text.length} bytes${was === text ? ', unchanged' : ''}`);
      }
    } else if (mode === 'explore') {
      // node tools/check.js explore [laptop|phone|tiny|side|low] [second] [SCENE, charge if left out]: content, pins, cards, and the page with Explore off
      const size = a || 'laptop',
        want = fs.readdirSync(path.join(root, 'js')).filter(f => /^explore-/.test(f)).flatMap(f => fs.readFileSync(path.join(root, 'js', f), 'utf8').match(/img\/[\w.-]+/g) || []);
      // photo('NAME', …) stands for two files
      for (const f of fs.readdirSync(path.join(root, 'js')).filter(f => /^explore-more/.test(f)))
        for (const m of fs.readFileSync(path.join(root, 'js', f), 'utf8').matchAll(/photo\('([\w-]+)'/g)) want.push(`img/${m[1]}.jpg`, `img/${m[1]}-face.jpg`);
      for (const f of want.filter(f => f !== 'img/')) {
        const at = path.join(root, f);
        if (!fs.existsSync(at) || fs.statSync(at).size > 60000) console.log(`FAIL explore: ${f} is missing or over 60 KB`, ++bad);
      }
      await load(size, '?fixed&t=0');
      await run(fs.readFileSync(path.join(__dirname, 'explore_checks.js'), 'utf8'));
      report();
      const said = await run(`exploreChecks(${+b || 62}, '${c || 'charge'}')`);
      if (!Array.isArray(said)) report(); // it stopped half-way: say why
      for (const l of Array.isArray(said) ? said : ['FAIL explore: no answer']) {
        if (l.startsWith('FAIL')) bad++;
        console.log(l);
      }
    } else if (mode === 'card') {
      // node tools/check.js card NAME ID[:STEP] [phone|side]: a picture of one open card, into tools/shots/ (ID list:SCENE = the list, map:SCENE = all on the map)
      const [who, n] = b.split(':');
      await load(c || 'laptop', '?fixed&t=0');
      await run(`(() => { const s = SCENES.find(s => s.id === '${/^(list|map)$/.test(who) ? n || 'charge' : ''}') || SCENES.find(s => s.id === EXPLORE.find(e => e.id === '${who}').scene); __g.set(s.from + s.len * 0.6); document.getElementById('bExplore').click(); })()`);
      await wait(1500);
      if (who === 'map') await run(`__g.pause(); __g.set(SCENES.find(s => s.id === '${n}').from + SCENES.find(s => s.id === '${n}').len * 0.5)`), await wait(500), await run(`document.querySelector('.xall').click()`);
      else if (who !== 'list')
        await run(`__g.explore.show(EXPLORE.find(e => e.id === '${who}')); for (let i = 1; i < ${+n || 1}; i++) (document.querySelectorAll('.xsteps button')[1] || document.querySelector('.xgo button')).click()`);
      await wait(3000);
      report();
      const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
      fs.writeFileSync(path.join(__dirname, 'shots', a + '.jpg'), Buffer.from(r.data, 'base64'));
    } else if (mode === 'people') {
      // node tools/check.js people SCENE [phone]: everybody of a scene, the part of the screen above the card, into tools/shots/who-SCENE-NAME.jpg
      await load(b || 'phone', '?fixed&t=0');
      await run(`__g.pause(); __g.set(SCENES.find(s => s.id === '${a}').from + 1); document.getElementById('bExplore').click()`);
      for (const who of await run(`EXPLORE.filter(e => e.kind === 'person' && e.scene === '${a}').map(e => e.id)`)) {
        await run(`__g.explore.show(EXPLORE.find(e => e.id === '${who}'))`);
        await wait(2600);
        const [w, h] = SIZE[b || 'phone'],
          clip = { x: 0, y: 0, width: w, height: w < h ? h * 0.46 : h, scale: w < h ? 0.4 : 0.6 };
        const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85, clip });
        fs.writeFileSync(path.join(__dirname, 'shots', `who-${a}-${who}.jpg`), Buffer.from(r.data, 'base64'));
      }
      report();
    } else if (mode === 'flights') {
      // node tools/check.js flights: the camera between shots and scenes, wide and tall
      await load('laptop', '?fixed&t=0');
      await run(checks);
      report();
      for (const l of (await run('flightChecks()')) || ['FAIL no answer']) {
        if (l.startsWith('FAIL')) bad++;
        console.log(l);
      }
    } else if (mode === 'film') {
      // node tools/check.js film: speed (m/s), turning (degrees/s), jolts (push, twist) and what comes near the camera, shot by shot
      await load('laptop', '?fixed&t=0');
      await run(checks);
      report();
      for (const l of (await run('filmChecks()')) || ['FAIL no answer']) {
        if (l.startsWith('FAIL')) bad++;
        console.log(l);
      }
    } else if (mode === 'why') {
      // node tools/check.js why SCENE UNIT,UNIT: what stands in the way of a unit at the place the table gives it
      await load('laptop', '?fixed&t=0');
      report();
      console.log(JSON.stringify(await run(`whyMoved('${a}', '${b}'.split(','))`), null, 0));
    } else if (mode === 'finder') {
      // node tools/check.js finder [laptop|phone|tiny|side|low]: the regiment finder
      await load(a || 'laptop', '?fixed&t=0');
      await run(fs.readFileSync(path.join(__dirname, 'find_checks.js'), 'utf8'));
      report();
      for (const l of (await run('findChecks()')) || ['FAIL finder: no answer']) {
        if (l.startsWith('FAIL')) bad++;
        console.log(l);
      }
      for (const [n, q, pick] of [['a', 'Texas', false], ['b', '20th Maine', true]]) {
        await run(`__g.explore.find(); { const i = document.getElementById('xfindbox'); i.value = '${q}'; i.dispatchEvent(new Event('input')); if (${pick}) document.querySelector('.xfound li button').click(); }`);
        await wait(3000);
        const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
        fs.writeFileSync(path.join(__dirname, 'shots', `find-${a || 'laptop'}-${n}.jpg`), Buffer.from(r.data, 'base64'));
      }
    } else if (mode === 'sound') {
      // node tools/check.js sound: loudness of parts of the story, the sound button, time to read each caption
      await load('laptop', '?fixed&t=0');
      report();
      await run(checks);
      // the real thing first: sound on while the story plays into the bombardment
      const live = x => send('Runtime.evaluate', { expression: x, userGesture: true, returnByValue: true }).then(r => r.result && r.result.value);
      await live("__g.set(SCENES.find(s => s.id === 'cannonade').from - 2); document.getElementById('bSound').click(); const p = document.getElementById('bPlay'); if (p.textContent !== 'Pause') p.click()");
      const f0 = await live('__frames');
      await wait(5000);
      const st = await live('JSON.stringify([__g.sound.state(), __frames, __g.clock()])').then(JSON.parse);
      await live("document.getElementById('bPlay').click()");
      await wait(400);
      const off = await live('__g.sound.state().open');
      const good = st[0].open && st[0].running === 'running' && st[1] > f0 + 60 && st[2] > (await live("SCENES.find(s => s.id === 'cannonade').from")) + 1 && !off;
      if (!good) bad++;
      console.log(`${good ? '' : 'FAIL '}live: ${JSON.stringify(st)} from frame ${f0}, open after pause: ${off}`);
      report();
      await load('laptop', '?fixed&t=0');
      await run(checks);
      for (const l of (await run('soundChecks()')) || ['FAIL no answer']) {
        if (l.startsWith('FAIL')) bad++;
        console.log(l);
      }
      report();
    } else if (mode === 'share') {
      // node tools/check.js share 297: the picture shown when the page is shared, without buttons
      await load('share', '?fixed&t=' + a);
      await run("document.head.insertAdjacentHTML('beforeend', '<style>body>*:not(#stage):not(script){display:none!important}</style>')");
      await wait(1200);
      const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 86 });
      fs.writeFileSync(path.join(root, 'share.jpg'), Buffer.from(r.data, 'base64'));
    } else if (mode === 'ask') {
      // node tools/check.js ask "EXPRESSION" [phone]: anything the page can answer, for finding faults
      await load(b || 'laptop', '?fixed&t=0');
      report();
      console.log(JSON.stringify(await run(a)));
    } else if (mode === 'pace') {
      // node tools/check.js pace [phone]: frame times in every scene, run alone
      await load(a || 'laptop', '?fixed&t=0');
      report();
      await run(checks + ';window.__hold = true');
      const SCENE_COUNT = await run('SCENES.length');
      for (let i = 0; i < SCENE_COUNT; i++) console.log(a || 'laptop', await run(`scenePace(${i})`));
    } else if (mode === 'stress') {
      for (const [size, n] of [
        ['laptop', 3000],
        ['phone', 1200],
        ['phone', 3000],
      ]) {
        await load(size, '?fixed&stress=' + n);
        report();
        await run(checks + ';window.__hold = true');
        if (size === 'laptop')
          console.log(
            await run(
              '(g => { const x = g.getExtension("WEBGL_debug_renderer_info"); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : "?"; })(__g.renderer.getContext())',
            ),
          );
        for (const v of ['top', 'hero', 'wall']) console.log(size, n, await run(`timeFrames('${v}', 60)`));
      }
    } else {
      if (mode === 'map' || mode === 'all') {
        // the still table
        await load('laptop', '?fixed&still');
        report();
        await run(checks);
        const r = await run('runMap()');
        if (r) r.fails.push(...((await run('tapTest()')) || ['tap: no answer']));
        if (r) {
          console.log(r.info);
          r.fails.forEach(f => {
            bad++;
            console.log('FAIL ' + f);
          });
        }
        for (const [size, q] of [
          ['phone', '?fixed&still'],
          ['side', '?fixed&still'],
          ['phone', '?fixed'],
          ['tiny', '?fixed'],
          ['wide', '?fixed'],
          ['low', '?fixed'],
          ['side', '?fixed'],
          ['phone', '?fixed&view=table'],
          ['side', '?fixed&view=table'],
          ['phone', '?fixed&proof'],
          ['side', '?fixed&proof'],
        ]) {
          await load(size, q);
          await run(checks);
          ((await run('layoutAll()')) || ['layout: no answer']).forEach(f => {
            bad++;
            console.log('FAIL ' + f);
          });
        }
        if (mode === 'map') {
          report();
          console.log(bad ? bad + ' problem(s)' : 'all clear');
          return;
        }
      }
      if (mode === 'table') {
        // frame times of the still table, run alone
        for (const size of ['laptop', 'phone']) {
          await load(size, '?fixed&still');
          report();
          await run(checks + ';window.__hold = true');
          for (const v of ['table', 'town', 'tops', 'hero']) console.log(size, await run(`timeFrames('${v}', 30)`));
        }
        return;
      }
      await load('laptop', '?fixed&proof');
      report();
      await run(checks + ';window.__hold = true');
      if (mode === 'rules' || mode === 'all') {
        const r = await run('runChecks()'),
          kinds = {};
        if (r) {
          console.log(r.info);
          for (const f of r.fails) {
            bad++;
            const k = f.split(':')[0];
            kinds[k] = (kinds[k] || 0) + 1;
            if (kinds[k] <= 6) console.log('FAIL ' + f);
          }
          for (const k in kinds) console.log(`${k}: ${kinds[k]} in all`);
        }
      }
      if (mode === 'picture' || mode === 'all') {
        ((await run('samePicture()')) || ['picture: no answer']).forEach(f => {
          bad++;
          console.log('FAIL ' + f);
        });
        const at = await run('__g.goTo("hero"); __g.set(33); __g.draw(0); __g.tap(innerWidth / 2, innerHeight * .45)');
        if (!at) {
          bad++;
          console.log('FAIL tap: nothing found under a tap');
        } else console.log('tap names: ' + at);
        await run('__g.pause(); window.__hold = false');
        await wait(2500);
        const f0 = await run('window.__frames');
        await wait(700);
        if ((await run('window.__frames')) !== f0) {
          bad++;
          console.log('FAIL idle: still drawing while paused');
        }
      }
      if (mode === 'picture' || mode === 'all')
        for (const [size, q0] of [
          ['laptop', '?'],
          ['phone', '?'],
          ['phone', '?proof'],
          ['laptop', '?view=table&proof'],
        ]) {
          // the page as a visitor opens it, pushed through every quality step
          await load(size, q0);
          const q = await run(
            '__hold = true; for (let i = 0; i < 200; i++) { __g.quality.watch(0.1, 0.1, true); __g.draw(0); } [__g.level(), __g.quality.steps, !!__g.L.sun.shadow.map]',
          );
          if (!q || q[0] !== q[1] || !q[2]) {
            bad++;
            console.log(`FAIL quality steps on ${size}: ${q}`);
          } else console.log(`${size}: all ${q[1]} quality steps work`);
        }
      if (mode === 'time' || mode === 'all') console.log(await run("timeFrames('hero', 40)"));
    }
    report();
    if (mode !== 'shot') console.log(bad ? bad + ' problem(s)' : 'all clear');
  } finally {
    chrome.kill();
    await wait(300);
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch (e) {}
  }
  process.exit(bad ? 1 : 0);
}
main();
