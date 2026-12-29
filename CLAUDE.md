# Gettysburg, July 1863: 3D diorama

Static site, three.js 0.128.0 from a CDN, no build step. Open `index.html`. Viewers watch; it is not a game.
Engine reused from github.com/vladimirbrusov83-hub/vladimir-1238 (read-only, never change it).

## Conventions
- +x east, +z south, 1 unit = 1 metre. Origin = corner of the wall at the Angle. Ground distances are 1/5 (`K` in plan.js), hills 1/2 (`up` in heights.js); people and buildings about 1.2x life size.
- Everything is a function of the clock. No wall time, no Math.random, no state carried between frames.
- At the Angle every man keeps to his own lane (z). The rear rank follows 1.8 m behind; a rear man who falls does so before the front man of his file, so nobody crosses a body.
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
| js/story.js | `MODE` (from the address), length, captions, light, camera views |
| js/roster.js, july3.js | every regiment by brigade (generated); brigade and battery places on 3 July |
| js/tracks.js | `Path` (rounded, by distance), `Man`: one track of legs per man, horse or wheel; `legPos` |
| js/form.js | lines, batteries with teams, cavalry; `settle` finds room; `trod` keeps scenery out of the way |
| js/field3.js | the default page: 3 July about 1 pm; `teamOn`, `comeUp` (gun drives in and unlimbers), `rideOf` |
| js/drill.js | `?drill=1`: column, line, wheel, skirmishers, volley, battery, cavalry |
| js/orders.js | `ACT` actions; the Angle scene; shot times; stress crowd |
| js/horse.js, guns.js | horses and riders; guns, limbers, wagons: `wheelsAt(v, t, o)` |
| js/army.js | draws everyone: near and far mesh per kind; `manAt(m, t, o)` |
| js/pose.js, body.js, kinds.js | poses, block bodies, uniforms and flags |
| js/terrain.js, paint.js | `groundY`, ground mesh; crops, roads and woods floor painted from map.js |
| js/near.js | lookup grid behind `onRoad`, `nearStream`, `nearHouse` |
| js/town.js | building styles, town by rule, farms; `BUILT` lists every footprint |
| js/land.js | woods, field and road fences (`PANELS`), boulders, detail by distance |
| js/field.js, smoke.js | the Angle: wall, fences, farm, copse, guns; grass; smoke and dust |
| js/controls.js, main.js | tap and automatic quality; start-up, buttons, main loop |
| js/core.js, look.js, sky.js | from Vladimir, small edits |

## Checks (all in the first line can run together; the timing ones must run alone)
`node tools/check.js map` · `rules` · `picture` · `same` · `drill` · `field laptop 1` · `field laptop 2` · `field phone`
Timing: `start` · `load` · `load phone` · `table` · `time` · `stress`. One picture: `node tools/check.js shot NAME "?view=town" [phone|side]`
Address endings: none = both armies, 3 July; `?drill=1`; `?proof=1` (45 s at the Angle); `?still=1` (no armies); `?t=33`; `?view=`; `?stress=1`; `?fixed`; `?plain`.

## State
Milestones 1 to 3 are built. Local git only; ask before any GitHub repo or publishing.
Laptop draws about 2,500 people and 520 horses, a phone about 1,100 and 160: `m.core` marks who is drawn on phones, on the same tracks.
In `lineOf` `*` rows (one block per regiment) are for brigades in the action; the others are one block per brigade. Choose anew for each scene.
Beyond 500 from the camera target the sun shadow is frozen, so everybody is drawn with the far mesh, which casts none.
Not yet: sound, Garnett on horseback, breastworks on Culp's Hill, dismounting, getting up from lying down.
Known simplification: the 71st Pennsylvania holds; in fact part of it was driven back from the wall. Fix in milestone 5.

## Next
Milestone 4: scenes 1 to 5 on one clock. Trees and fences are cleared by `trail` + `mark` of everybody who will ever stand or pass there, so mark all scenes before `buildWoods`.
Seminary Ridge to the Angle is 240 units, about 85 s at quick time: plan scene 6 around that.
