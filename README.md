# Gettysburg, July 1863

![The Union line at the stone wall during Pickett's Charge, 3 July](share.jpg)

A tabletop model of the Battle of Gettysburg that you can turn while three days of fighting, the rain of 4 July and the months after it play out in about eleven minutes. Viewers only watch; it is not a game. Built with three.js 0.128.0; no build step.

## Open it
Live: https://gettysburg-1863.vercel.app/

Or double-click `index.html`. It needs an internet connection for three.js and the fonts.

## Controls
- Drag to turn and pinch or scroll to zoom, also while the story plays: the camera keeps following it. Between scenes the view swings back by itself.
- Right-drag slides the view and lets go of the story; so does tapping a place. Then two fingers slide too.
- The camera follows the story until you take hold of it. "Follow the story" gives it back.
- Tap any place, regiment or officer to go there and see the name.
- Drag the time bar to any moment, or tap a number from 1 to 8 to jump to a scene.
- Buttons: Play or Pause, Rotate, Speed. Sound is at top right and is off until pressed. The menu at top left jumps between places.

## Scenes
| | |
|---|---|
| 1 | Morning, 1 July: Buford's cavalry, Reynolds, the unfinished railroad |
| 2 | Afternoon, 1 July: Oak Ridge, the Eleventh Corps, Herbst Woods; the retreat through the town |
| 3 | 2 July: Devil's Den, the Wheatfield, the Peach Orchard |
| 4 | 2 July: Little Round Top |
| 5 | Evening of 2 July to the morning of 3 July: Culp's Hill and Cemetery Hill |
| 6 | 3 July: the bombardment and Pickett's Charge |
| 7 | 4 July: the rain, and the cost |
| 8 | After the battle: the town as a hospital in July, and Lincoln at the new cemetery on 19 November |

## Explore
The Explore button opens people, letters, photographs and tactics for every scene.
- Find a regiment: type a number and a state, like 20th Maine, or only a state. The camera goes to the unit and shows how many men it had and lost.
- Through their eyes: stand where Lee, Longstreet, Meade, Warren or Buford stood, and see what hills and woods hid from them.

## What is simplified
- The figures are representative: one stands for a dozen men or more, one gun for a battery, most lines for a whole brigade. Phones draw fewer.
- Ground distances are one fifth of the real ones; hills are two and a half times as steep. Houses and trees are larger than the ground they stand on.
- Hours are pressed into seconds. Who falls and where is invented. Sounds are made by the computer, not recorded.
- `SOURCES.md` says what is documented, what is disputed and what is a guess.

## Address endings
`?t=330` starts at a moment (0 to 669 seconds), `?view=town` opens on a place, `?still` shows the field without armies, `?field` both armies on 3 July about 1 pm, `?proof` only the Angle, `?plain` turns the film look off, `?fixed` stops the picture quality from stepping down.

## Credits
- Roads, streams, landmarks and marker positions: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, Open Database License.
- Ground heights: [Mapzen terrain tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) (public elevation data).
- Orders of battle and events: see `SOURCES.md`.

## License
The code and the texts written for this project are under the [MIT License](LICENSE). Teachers, students and developers may use, change and share them, also in paid work, as long as the copyright and license notice stays with the copy.

These parts are not covered by it and keep their own terms:
- **Map data** (roads, streams, landmarks and marker positions in `js/map.js`, `js/plan.js` and `js/july3.js`): © OpenStreetMap contributors, [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). If you reuse it, credit OpenStreetMap and share changes to the data under the same license.
- **Ground heights** (`js/heights.js`): see the [Mapzen terrain tiles attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).
- **Photographs, drawings and paintings** (`img/`): marked public domain, CC0 or without known restrictions at their source. Each card in Explore links its picture's page; check it before you reuse a picture.
- **Surface photographs** (`textures/`): CC0, from [Poly Haven](https://polyhaven.com/license).
- **Quotations** from letters, books and web pages belong to their sources, named on the cards and in `SOURCES.md`.
- three.js (MIT) and the Alegreya fonts (Open Font License) are loaded from the internet and are not part of this repository.
