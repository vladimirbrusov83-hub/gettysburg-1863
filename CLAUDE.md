# Gettysburg, July 1863: 3D diorama

Static site, three.js 0.128.0 from a CDN, no build step. Open `index.html`. Viewers watch; it is not a game.
Engine reused from github.com/vladimirbrusov83-hub/vladimir-1238 (read-only, never change it).

## Conventions
- +x east, +z south, 1 unit = 1 metre. Origin = corner of the wall at the Angle. Ground distances are 1/5 (`K` in plan.js); people and buildings about 1.2x life size.
- Everything is a function of the clock. No wall time, no Math.random, no state carried between frames.
- Every man keeps to his own lane (z). The rear rank follows 1.8 m behind; a rear man who falls does so before the front man of his file, so nobody crosses a body.
- `groundY(x, z)` reads the drawn triangles. Feet are set down exactly from `FEET`, whatever the pose or slope.
- Add poses to `CLIP` in pose.js before `CLIP_ROW`; name one-off poses in `ONCE`.
- New files about 12 KB at most, lines under 160 characters. Text in the page is plain and respectful: no gore, no glorifying.

## Files
| File | Job |
|---|---|
| js/plan.js | places as numbers: landmarks (real coordinates), road, wall, farm, guns, tap names |
| js/units.js | regiments and the attack's timings |
| js/story.js | length, captions, light, camera views |
| js/orders.js | turns unit tables into one track per man; actions; shot times; stress crowd |
| js/army.js | draws everyone: near and far mesh per kind; `manAt(m, t, o)` |
| js/pose.js, body.js, kinds.js | poses, block bodies, uniforms and flags |
| js/terrain.js, field.js, smoke.js | ground; wall, fences, farm, trees, grass, guns; smoke and dust |
| js/controls.js, main.js | tap and automatic quality; start-up, buttons, main loop |
| js/core.js, look.js, sky.js | from Vladimir, small edits |

## Checks (about 10 s each; the first two can run together, the last two must run alone)
`node tools/check.js rules` · `picture` · `time` · `stress`; one picture: `node tools/check.js shot NAME "?view=wall&t=33" [phone|side]`
Address endings: `?t=33`, `?view=hero|wall|fences|south|farm|top`, `?stress=1` (or a number), `?fixed` (no quality steps), `?plain`.

## State
Milestone 1 (proof at the Angle, 45 s) is built: Webb's brigade, two of Cushing's guns, Garnett's brigade. Local git only; ask before any GitHub repo or publishing.
Not yet: sound, Garnett on horseback, limbers, horses (poses are in Vladimir's figures.js lines 80-101).
Known simplification: the 71st Pennsylvania holds; in fact part of it was driven back from the wall. Fix in milestone 5.

## Next
Milestone 2: the whole table (terrain, ridges, town, roads, farms, woods, fences), no armies. Grow `TABLE` in plan.js; use `markXZ()` for places.
`fieldPicture`, `PROFILE`, the city shadow size in sky.js and the tap search in controls.js are sized for the small piece.
