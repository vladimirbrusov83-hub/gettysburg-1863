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
| js/scenes.js | the story: `SCENES` (date, length, light, camera shots, captions), `cameraAt`, `darkAt` (fades) |
| js/day1.js, day1pm.js, day2.js | who fights where, one text table per scene; format in cast.js and march.js |
| js/cast.js, march.js | tables to men: `castOf` lays out each scene alone; `underOrders`, `columnOn`, `applyFalls` |
| js/story.js | `MODE` (from the address), captions of the other pages, menu views |
| js/roster.js, july3.js | every regiment by brigade (generated); brigade and battery places on 3 July |
| js/tracks.js | `Path` (rounded, by distance), `Man`: one track of legs per man, horse or wheel; `legPos` |
| js/form.js | lines, batteries with teams, cavalry; `settle` finds room; `trod` keeps scenery out of the way |
| js/field3.js | `?field=1`: 3 July about 1 pm (to become the start of scene 6); `teamOn`, `comeUp` (gun drives in and unlimbers), `rideOf` |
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
`node tools/check.js scene ID [phone]` (IDs in scenes.js) · `story` · `why SCENE UNIT` (what blocks a unit) · `map` · `rules` · `picture` · `same` · `drill` · `field laptop 1` · `field laptop 2` · `field phone`
Timing: `pace` · `pace phone` · `start` · `load` · `load phone` · `table` · `time` · `stress`. One picture: `node tools/check.js shot NAME "?view=town" [phone|side]`
Several moments in one picture: `sheet NAME 12,37,66 [phone]`. Address endings: none = the story; `?field=1`; `?drill=1`; `?proof=1` (45 s at the Angle); `?still=1` (no armies); `?t=33`; `?view=`; `?stress=1`; `?fixed`; `?plain`.

## State
Milestones 1 to 4 are built: scenes 1 to 5 play as eight parts, 280 s. Local git only; ask before any GitHub repo or publishing.
Each scene has its own men, drawn, tapped and checked alone. The change happens while the picture is fully dark; the big shadow map is redrawn then.
Scenery is cleared for everybody of every scene (`tread`), so the ground is the same on every page. In woods men go in files 3.4 m apart and trees step aside.
`THINNED` in map.js thins woods where the fighting must be seen. Breastworks (`WORKS`) only show in scenes with `works: true`.
Not yet: sound. Known simplification: the 71st Pennsylvania holds; part of it was driven back. Fix in milestone 5.

## Next
Milestone 5: scenes 6 and 7. Add them to `SCENES`; reuse fieldUnits and the Angle (units.js, orders.js).
The Bliss farm must stand on 1 and 2 July and be burned on 3 July. Seminary Ridge to the Angle is 240 units, about 85 s at quick time.
