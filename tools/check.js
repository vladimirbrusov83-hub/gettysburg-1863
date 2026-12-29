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
    port = 9400 + (process.pid % 500),
    chrome = spawn(
      CHROME,
      [
        '--headless=new',
        '--remote-debugging-port=' + port,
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
        T.forEach((t, i) => { __g.set(t); cameraAt(t, W < H, __g.camera.position, __g.controls.target); __g.controls.update(); __g.draw(0); __g.draw(0);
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
          `(() => { const s = SCENES.find(q => q.id === '${a}'); __g.set(s.from + 1); const r = runArmy(0, s.len), n = __g.units.reduce((q, u) => q + u.men.length, 0); if (n > (innerWidth < 500 ? 1300 : 3000)) r.fails.push('crowd: ' + n + ' figures are too many'); return r; })()`,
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
    } else if (mode === 'flights') {
      // node tools/check.js flights: the camera between shots and scenes, wide and tall
      await load('laptop', '?fixed&t=0');
      await run(checks);
      report();
      for (const l of (await run('flightChecks()')) || ['FAIL no answer']) {
        if (l.startsWith('FAIL')) bad++;
        console.log(l);
      }
    } else if (mode === 'why') {
      // node tools/check.js why SCENE UNIT,UNIT: what stands in the way of a unit at the place the table gives it
      await load('laptop', '?fixed&t=0');
      report();
      console.log(JSON.stringify(await run(`whyMoved('${a}', '${b}'.split(','))`), null, 0));
    } else if (mode === 'sound') {
      // node tools/check.js sound: loudness of parts of the story, the sound button, time to read each caption
      await load('laptop', '?fixed&t=0');
      report();
      await run(checks);
      // the real thing first: sound on while the story plays into the bombardment
      const live = x => send('Runtime.evaluate', { expression: x, userGesture: true, returnByValue: true }).then(r => r.result && r.result.value);
      await live("__g.set(278); document.getElementById('bSound').click(); const p = document.getElementById('bPlay'); if (p.textContent !== 'Pause') p.click()");
      const f0 = await live('__frames');
      await wait(5000);
      const st = await live('JSON.stringify([__g.sound.state(), __frames, __g.clock()])').then(JSON.parse);
      await live("document.getElementById('bPlay').click()");
      await wait(400);
      const off = await live('__g.sound.state().open');
      const good = st[0].open && st[0].running === 'running' && st[1] > f0 + 60 && st[2] > 281 && !off;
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
      // node tools/check.js ask "EXPRESSION": anything the page can answer, for finding faults
      await load('laptop', '?fixed&t=0');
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
