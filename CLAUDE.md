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
| js/scenes.js | the story: `SCENES` (date, length, light, camera shots, captions) |
| js/flight.js | the camera, a pure function of the clock: `glide` (one curve through a shot's keys, never halts), `BELL` (averages 1.4 s, the weight of the hand), `leanAt` (banks into turns), `NIGHT` (falls between two days); `cameraAt`: moves, drone flights between shots (`hops`) and scenes (`fly`, `gap`); `sceneAt`, `lightAt`, `darkAt` |
| js/day1.js, day1pm.js, day2.js, day3.js | who fights where, one text table per scene; format in cast.js and march.js |
| js/cast.js, march.js | tables to men: `layOut` lays out each scene alone, in steps; `STAGE` does the scenes to come a few ms per frame while the story plays; `underOrders`, `columnOn`, `applyFalls` |
| js/crowd.js | more people: `CROWD` = further lines behind every regiment of a scene (`furtherLines`: same orders, metres behind), `waiting` = the field3.js armies standing by |
| js/taken.js | generated: which trees and fences make room. **After any change to who stands where: `node tools/check.js bake`** (`bake test` tells whether it is due) |
| js/fallen.js | `TOLL`: per scene, men already down when it opens (`share`, `at`) and how many more fall (`more`, `every`) |
| js/story.js | `MODE` (from the address), captions of the other pages, menu views |
| js/roster.js, july3.js | every regiment by brigade (generated); brigade and battery places on 3 July |
| js/tracks.js | `Path` (rounded, by distance), `Man`: one track of legs per man, horse or wheel; `legPos` |
| js/form.js | lines, batteries with teams, cavalry; `settle` finds room; `trod` keeps scenery out of the way |
| js/field3.js | `?field=1`: 3 July about 1 pm (also the bombardment, `ready: true` in day3.js); `teamOn`, `comeUp` (gun drives in and unlimbers), `rideOf` |
| js/drill.js | `?drill=1`: column, line, wheel, skirmishers, volley, battery, cavalry |
| js/orders.js, angle.js | `ACT` actions; the Angle scene; shot times; Armistead's men; `angleUnits(at)` = the Angle inside the whole charge |
| js/horse.js, guns.js | horses and riders; guns, limbers, wagons: `wheelsAt(v, t, o)` |
| js/army.js | draws everyone: near and far mesh per kind; `manAt(m, t, o)` |
| js/pose.js, body.js, kinds.js | poses, block bodies, uniforms and flags |
| js/terrain.js, paint.js | `groundY`, ground mesh; crops, roads and woods floor painted from map.js |
| js/near.js | lookup grid behind `onRoad`, `nearStream`, `nearHouse` |
| js/town.js | building styles, town by rule, farms; `BUILT` lists every footprint |
| js/land.js | woods, field and road fences (`PANELS`), boulders, detail by distance |
| js/field.js, smoke.js, rain.js | the Angle: wall, fences, farm, copse, guns; grass; smoke and dust; rain from the clock |
| js/sound.js | `AIR` (steady sounds and drums per scene), `noiseList` (guns, muskets, shells from the same data as the smoke), the button |
| js/explore-data.js, explore-data2.js, explore-steps.js, explore.js, explore-people.js, explore-ground.js, explore-tactics.js | "Explore" in the `charge` scene, off by default. data, data2, steps = content only (people and letters; facts and "then and now" photo pairs; tactics steps and the list's order); tactics = one step at a time, names on the field, key; explore.js = button, card, camera; people = list, round markers (group when close, arrow when out of view); ground = tactics drawings, ring of light. **A new person or letter = one entry in explore-data.js** (format at its top; `at` = his key moment) (a fact or photo pair: explore-data2.js; no photographs of the dead) and its source in SOURCES.md, then `check.js explore`; pictures in `img/`, under 60 KB, with a small square `face`. Choosing somebody moves the clock to his moment; closing the card goes on from there |
| js/controls.js, main.js | tap and automatic quality; start-up, buttons, main loop |
| js/photo.js, textures/ | photographed surfaces: `photoMat(kind)`; one photo pack is loaded, the small one on phones |
| js/core.js, look.js, sky.js | from Vladimir, small edits |

## Checks (all in the first line can run together; the timing ones must run alone)
`node tools/check.js scene ID [phone]` (IDs in scenes.js) · `story` · `why SCENE UNIT` (what blocks a unit) · `map` (also every page layout, six screen sizes) · `sound` · `flights` · `film` (speed, turning, jolts and what comes near the camera, every shot, wide and tall) · `explore SIZE SECOND` (SIZE: laptop, phone, tiny, side, low; SECOND of the charge) · `turn` · `turn phone` (real drags and pinches) · `rules` · `picture` · `same` · `drill` · `field laptop 1` · `field laptop 2` · `field phone`
Timing: `pace` · `pace phone` · `start` · `load` · `load phone` · `table` · `time` · `stress`. One picture: `node tools/check.js shot NAME "?view=town" [phone|side]`
One open card: `card NAME ID[:STEP] [phone]` (ID `list` = the open list). Several moments in one picture: `sheet NAME 12,37,66 [phone]`. Address endings: none = the story; `?field=1`; `?drill=1`; `?proof=1` (45 s at the Angle); `?still=1` (no armies); `?t=33`; `?view=`; `?stress=1`; `?fixed`; `?plain`.

## State
All six milestones are built: seven scenes as eleven parts, 569 s, with sound. Live: https://gettysburg-1863.vercel.app/ (Vercel deploys every push to main; GitHub: gettysburg-1863, public).
Each scene has its own men, drawn, tapped and checked alone. The change happens in mid-flight (`s.at`), while the camera flies past and looks at a place with no soldiers in view (`VIA`: `see`, never down at the ground, `STEEP`), then turns to the next fight; the sun is dimmed at that moment; the next cast is made 7 s early. Viewers who hold the camera, or ask for less motion, get a fade.
Turning, tilting and zooming (drag, pinch, wheel, Rotate button) are laid over the story's camera by `makeTurn` in controls.js and do not let go of it; `freeAt` in flight.js takes them back to zero before the armies change. Only right-drag, a tap on a place or the menu lets go.
Scenery is cleared for everybody of every scene (`tread`, kept in taken.js), so the ground is the same on every page. In woods men go in files 3.4 m apart and trees step aside.
`THINNED` in map.js thins woods where the fighting must be seen. Scene switches: `works` (breastworks), `burned` (Bliss farm), `rain`, `far` (lighter smoke, fewer units).
Emmitsburg Road fences stay whole between `HELD.z0` and `z1`; units with the option `climb` climb them (`fencePast`, `goOver`). The wall is climbed only at the Angle.
`?proof=1` and the charge share the same men at the Angle; `ATTACK.at` shifts all times. `CASTS.charge.fire` = files struck by shells on the way (`underFire`). `wide` in a scene: from then on the view may be empty. `ask "EXPRESSION"` in check.js questions the page.

## Camera
Shots in scenes.js are written round what they look at: `[second, x, z, look height, heading, distance, camera height]`. One clear move each: a high opening, a low pass (7 to 15 m), an arc, a pull-back.
After changing the first or last key of a scene, run `flights` and `film`: the place each flight passes (`VIA`) was searched for smooth turns, no soldiers in view at the change and no map edge. It must also lie on the way to the next scene (no spinning away from it, no flying backwards); the checks do not test that.

## Next
All eleven parts are filled (1,500 to 5,900 figures, up to 2,750 on phones; limits 6,200 and 2,800 in the checks). Nothing planned; feedback only. Share image: `node tools/check.js share SECOND` writes share.jpg.
