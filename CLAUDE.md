# Gettysburg, July 1863: 3D diorama

Static site, three.js 0.128.0 from a CDN, no build step. Open `index.html`. Viewers watch; it is not a game.
Engine reused from github.com/vladimirbrusov83-hub/vladimir-1238 (read-only, never change it).

## Conventions
- +x east, +z south, 1 unit = 1 metre. Origin = corner of the wall at the Angle. Ground distances are 1/5 (`K` in plan.js), hills 1/2 (`up` in heights.js); people and buildings about 1.2x life size.
- Everything is a function of the clock. No wall time, no Math.random, no state carried between frames.
- Every man keeps to his own lane (z). The rear rank follows 1.8 m behind; a rear man who falls does so before the front man of his file, so nobody crosses a body.
- `groundY(x, z)` reads the drawn triangles. Feet are set down exactly from `FEET`, whatever the pose or slope.
- Add poses to `CLIP` in pose.js before `CLIP_ROW`; name one-off poses in `ONCE`.
- New files about 12 KB at most, lines under 160 characters. Text in the page is plain and respectful: no gore, no glorifying.

## Files
| File | Job |
|---|---|
| js/plan.js | places as numbers: landmarks (real coordinates), road, wall, farm, guns, tap names |
| js/heights.js | measured ground heights, 80 m grid (generated, do not open) |
| js/map.js | roads, streets, streams, woods, orchards, fields, farms as tables |
| js/units.js | regiments and the attack's timings |
| js/story.js | length, captions, light, camera views |
| js/orders.js | turns unit tables into one track per man; actions; shot times; stress crowd |
| js/army.js | draws everyone: near and far mesh per kind; `manAt(m, t, o)` |
| js/pose.js, body.js, kinds.js | poses, block bodies, uniforms and flags |
| js/terrain.js, paint.js | `groundY`, ground mesh; crops, roads and woods floor painted from map.js |
| js/town.js | building styles, town by rule, farms; `BUILT` lists every footprint |
| js/land.js | woods, field and road fences (`PANELS`), boulders, detail by distance |
| js/field.js, smoke.js | the Angle: wall, fences, farm, copse, guns; grass; smoke and dust |
| js/controls.js, main.js | tap and automatic quality; start-up, buttons, main loop |
| js/core.js, look.js, sky.js | from Vladimir, small edits |

## Checks (`map`, `rules`, `picture` can run together; the timing ones must run alone)
`node tools/check.js map` · `rules` · `picture` · `table` · `time` · `stress`; one picture: `node tools/check.js shot NAME "?view=town" [phone|side]`
Address endings: `?proof=1` (the 45 s at the Angle), `?t=33` with it, `?view=` (names in story.js `VIEWS`), `?stress=1`, `?fixed` (no quality steps), `?plain`.

## State
Milestones 1 and 2 are built. The page opens on the still table without armies or clock; the Angle action runs with `?proof=1`.
Local git only; ask before any GitHub repo or publishing.
Not yet: sound, horses (poses are in Vladimir's figures.js lines 80-101), limbers, Garnett on horseback, breastworks on Culp's Hill.
Known simplification: the 71st Pennsylvania holds; in fact part of it was driven back from the wall. Fix in milestone 5.

## Next
Milestone 3: all regiments as data, formations, artillery, cavalry, smoke.
Men may not walk through `PANELS`, `BUILT`, `WOODTREES` or streams: either route along lanes that miss them, climb fences as at the Angle, or add clearings to the tables.
Sun shadows freeze when the camera is over 500 away (`draw` in main.js): with moving armies they would go stale and break play vs scrub, so change that.
The info panel must say again that figures are representative (it does in milestone 1's text in git history).
Seminary Ridge to the Angle is 240 units, about 85 s at quick time: plan scene 6 around that.
