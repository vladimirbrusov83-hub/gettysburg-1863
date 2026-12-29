// The story clock: length, captions, light.
'use strict';
const END = 45;
const SCENES = [{ t: 0, name: 'The Angle, 3 July', date: 'Friday 3 July 1863, mid-afternoon', view: 'hero' }];
const BEATS = [
  [0, "Garnett's Virginians cross the open fields", 'Each figure stands for roughly ten to fifteen men.'],
  [6, 'Fences line both sides of the Emmitsburg Road', 'Climbing them slows the men and breaks up the ranks.'],
  [21, 'They halt, close up and fire', 'Union infantry and guns answer from the low stone wall.'],
  [25.5, 'The rush for the wall', "Webb's Philadelphia Brigade holds the ground by the copse."],
  [31.5, 'Fighting across the wall', 'The 72nd Pennsylvania comes up from reserve.'],
  [36, 'The attack is driven back', 'Garnett is shot from his horse near the wall. About 300 of his men came off, one of his officers wrote.'],
];
const beatAt = t => {
  let i = 0;
  while (i < BEATS.length - 1 && t >= BEATS[i + 1][0]) i++;
  return i;
};
const LIGHT = {
  dir: SUN_DIR,
  glow: GLOW_DIR,
  sun: 2.1,
  sunC: 0xffe2b8,
  hemi: 0.42,
  sky: 0xb9cdea,
  gnd: 0x8f8a62,
  fill: 0.22,
  fog: 0xa9b2b6,
  zen: [0.1, 0.19, 0.36],
  mid: [
    [0.26, 0.36, 0.48],
    [0.42, 0.44, 0.44],
  ],
  low: [
    [0.5, 0.54, 0.55],
    [0.72, 0.66, 0.55],
  ],
  env: 0.6,
  stars: 0,
};
// camera positions: wide screens and tall (phone) screens
const VIEWS = {
  table: { name: 'The whole battlefield', wide: { pos: [560, 760, 1330], tgt: [-70, 0, -40] }, tall: { pos: [620, 1500, 1900], tgt: [-70, 0, -60] } },
  town: { name: 'The town', wide: { pos: [250, 95, -190], tgt: [92, 0, -385] }, tall: { pos: [290, 160, -150], tgt: [88, 0, -385] } },
  west: {
    name: 'Seminary and McPherson Ridge',
    wide: { pos: [-70, 70, -270], tgt: [-230, -4, -500] },
    tall: { pos: [-40, 120, -230], tgt: [-215, -4, -490] },
  },
  hills: { name: 'Cemetery Hill and Culp’s Hill', wide: { pos: [30, 70, 10], tgt: [200, 0, -190] }, tall: { pos: [0, 120, 60], tgt: [190, 0, -190] } },
  tops: {
    name: 'Little Round Top and Devil’s Den',
    wide: { pos: [-215, 62, 385], tgt: [-25, 2, 515] },
    tall: { pos: [-260, 110, 350], tgt: [-25, 2, 515] },
  },
  wheat: {
    name: 'The Peach Orchard and the Wheatfield',
    wide: { pos: [-330, 80, 190], tgt: [-150, -4, 345] },
    tall: { pos: [-370, 140, 150], tgt: [-150, -4, 345] },
  },

  hero: { name: 'The Angle', wide: { pos: [44, 34, 62], tgt: [-17, -3, 12] }, tall: { pos: [56, 62, 60], tgt: [-15, -3, 12] } },
  wall: { name: 'At the wall', wide: { pos: [17, 8, 36], tgt: [-1, 0.5, 14] }, tall: { pos: [23, 13, 40], tgt: [-1, 0, 15] } },
  fences: { name: 'The road and its fences', wide: { pos: [-24, 9, 34], tgt: [-54, -1, 14] }, tall: { pos: [-20, 16, 36], tgt: [-52, -1, 16] } },
  south: { name: 'From the Virginians’ side', wide: { pos: [-94, 13, 6], tgt: [-24, -3, 15] }, tall: { pos: [-98, 24, 4], tgt: [-28, -3, 15] } },
  farm: { name: 'Codori farm', wide: { pos: [-30, 11, 78], tgt: [-57, 0, 54] }, tall: { pos: [-24, 17, 86], tgt: [-57, 0, 54] } },
  top: { name: 'The Angle from above', wide: { pos: [-19, 190, 40], tgt: [-19, 0, 16] }, tall: { pos: [-19, 285, 40], tgt: [-19, 0, 16] } },
};
