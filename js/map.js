// The whole battlefield as tables: roads, streams, woods, farms, streets. x east, z south, metres of the model, origin at the Angle.
'use strict';
// road lines simplified from OpenStreetMap; modern highways left out
const ROADS = [
  { name: 'Emmitsburg Road', w: 5.2, fence: 'post', pts: ROAD.pts },
  {
    name: 'Chambersburg Pike',
    w: 6,
    fence: 'post',
    pts: [
      [90, -388],
      [-6, -389],
      [-146, -472],
      [-485, -675],
      [-877, -901],
    ],
  },
  {
    name: 'Mummasburg Road',
    w: 4.4,
    fence: 'worm',
    pts: [
      [52, -545],
      [13, -552],
      [-3, -581],
      [-96, -695],
      [-334, -948],
    ],
  },
  {
    name: 'Carlisle Road',
    w: 5,
    fence: 'post',
    pts: [
      [90, -388],
      [90, -590],
      [92, -900],
    ],
  },
  {
    name: 'Harrisburg Road',
    w: 5,
    fence: 'post',
    pts: [
      [91, -478],
      [139, -527],
      [162, -569],
      [219, -673],
      [265, -741],
      [363, -917],
    ],
  },
  {
    name: 'York Pike',
    w: 5.4,
    fence: 'post',
    pts: [
      [90, -388],
      [170, -393],
      [289, -473],
      [613, -687],
    ],
  },
  {
    name: 'Hanover Road',
    w: 5,
    fence: 'worm',
    pts: [
      [170, -393],
      [337, -384],
      [535, -296],
    ],
  },
  {
    name: 'Baltimore Pike',
    w: 6,
    fence: 'post',
    pts: [
      [90, -388],
      [92, -218],
      [94, -209],
      [123, -165],
      [322, 125],
      [351, 150],
      [421, 183],
      [480, 215],
    ],
  },
  {
    name: 'Taneytown Road',
    w: 4.8,
    fence: 'worm',
    pts: [
      [63, -189],
      [60, -150],
      [74, -47],
      [100, 107],
      [114, 240],
      [126, 275],
      [120, 312],
      [99, 360],
      [89, 397],
      [95, 517],
      [113, 767],
    ],
  },
  {
    name: 'Hagerstown Road',
    w: 5,
    fence: 'worm',
    pts: [
      [90, -362],
      [-132, -359],
      [-213, -327],
      [-446, -236],
      [-820, -111],
    ],
  },
  {
    name: 'Wheatfield Road',
    w: 3.8,
    fence: null,
    pts: [
      [-233, 260],
      [-156, 300],
      [-53, 366],
      [-17, 395],
      [41, 417],
      [92, 428],
    ],
  },
  {
    name: 'Millerstown Road',
    w: 3.8,
    fence: 'worm',
    pts: [
      [-505, 286],
      [-451, 304],
      [-389, 302],
      [-327, 258],
      [-265, 247],
      [-233, 260],
    ],
  },
];
const STREETS = [
  // the town: a square where the roads meet, and a grid of a few streets
  {
    name: 'Washington Street',
    w: 4.6,
    pts: [
      [52, -545],
      [53, -254],
      [60, -165],
    ],
  },
  {
    name: 'Baltimore Street',
    w: 6,
    pts: [
      [90, -388],
      [92, -218],
    ],
  },
  {
    name: 'Carlisle Street',
    w: 6,
    pts: [
      [90, -500],
      [90, -388],
    ],
  },
  {
    name: 'Stratton Street',
    w: 4.6,
    pts: [
      [128, -505],
      [128, -318],
    ],
  },
  {
    name: 'Chambersburg Street',
    w: 6,
    pts: [
      [-14, -389],
      [90, -388],
    ],
  },
  {
    name: 'York Street',
    w: 6,
    pts: [
      [90, -388],
      [205, -395],
    ],
  },
  {
    name: 'Railroad Street',
    w: 4.6,
    pts: [
      [52, -428],
      [128, -428],
    ],
  },
  {
    name: 'Middle Street',
    w: 5,
    pts: [
      [10, -361],
      [185, -362],
    ],
  },
  {
    name: 'High Street',
    w: 4.6,
    pts: [
      [24, -334],
      [128, -334],
    ],
  },
];
const RAILBED = {
  name: 'The unfinished railroad',
  pts: [
    [76, -446],
    [-60, -470],
    [-150, -503],
    [-379, -667],
    [-498, -744],
  ],
};
const STREAMS = [
  {
    name: 'Plum Run',
    w: 1.8,
    pts: [
      [-46, 42],
      [-68, 78],
      [-44, 104],
      [-56, 163],
      [-52, 198],
      [-61, 222],
      [-81, 255],
      [-73, 305],
      [-56, 330],
      [-38, 383],
      [-51, 442],
      [-70, 463],
      [-84, 486],
      [-137, 525],
      [-157, 547],
      [-160, 608],
      [-127, 648],
      [-133, 696],
    ],
  },
  {
    name: 'Willoughby Run',
    w: 2.2,
    pts: [
      [-551, 338],
      [-524, 284],
      [-509, 250],
      [-541, 170],
      [-536, 147],
      [-567, 92],
      [-548, 22],
      [-500, -30],
      [-498, -79],
      [-473, -98],
      [-481, -138],
      [-440, -176],
      [-419, -211],
      [-390, -254],
      [-379, -302],
      [-317, -449],
      [-335, -488],
      [-338, -563],
      [-331, -634],
      [-348, -673],
      [-406, -732],
      [-441, -787],
      [-410, -879],
    ],
  },
  {
    name: 'Rock Creek',
    w: 4,
    pts: [
      [164, -850],
      [176, -780],
      [218, -720],
      [230, -660],
      [236, -600],
      [254, -540],
      [284, -480],
      [302, -420],
      [314, -360],
      [314, -300],
      [308, -240],
      [327, -187],
      [375, -150],
      [384, -137],
      [365, -42],
      [386, 7],
      [376, 52],
      [406, 151],
      [430, 189],
      [437, 238],
      [487, 310],
    ],
  },
  {
    name: 'Stevens Run',
    w: 1.4,
    pts: [
      [-84, -68],
      [-100, -161],
      [-108, -231],
      [-103, -259],
      [-82, -274],
      [-21, -376],
      [20, -422],
      [75, -442],
      [144, -456],
      [180, -494],
      [248, -528],
    ],
  },
];
// woods in 1863, as ellipses: name, x, z, half-width, half-length, turn
const WOODS = [
  ['Herbst Woods (McPherson’s Woods)', -287, -464, 40, 34, 0.3],
  ['Oak Ridge woods', -146, -618, 13, 48, 0.1],
  ['Oak Hill woods', -172, -806, 34, 28, 0],
  ['Herr Ridge woods', -432, -400, 34, 58, 0.2],
  ['Shultz’s Woods', -160, -330, 16, 22, 0],
  ['McMillan’s Woods', -236, -132, 26, 46, 0.1],
  ['Spangler’s Woods', -262, 38, 28, 50, 0],
  ['Pitzer’s Woods', -300, 158, 28, 66, 0.1],
  ['Biesecker’s Woods', -352, 420, 28, 58, 0],
  ['Rose Woods', -168, 408, 26, 44, 0.4],
  ['Rose Woods', -120, 432, 40, 17, 0],
  ['Trostle’s Woods', -104, 322, 26, 24, 0],
  ['Weikert’s Woods', -22, 330, 20, 30, 0],
  ['Big Round Top', -48, 596, 84, 74, 0],
  ['Little Round Top, east slope', 44, 490, 24, 58, 0],
  ['Culp’s Hill', 270, -146, 56, 84, 0.2],
  ['Culp’s Hill, lower crest', 288, -34, 34, 38, 0],
  ['McAllister’s Woods', 322, 44, 24, 22, 0],
  ['Powers Hill', 262, 240, 20, 20, 0],
  ['Ziegler’s Grove', 34, -96, 9, 13, 0],
];
const ORCHARDS = [
  ['The Peach Orchard', -248, 286, 13, 16],
  ['The Peach Orchard', -218, 292, 9, 13],
  ['Bliss orchard', -128, -88, 9, 12],
  ['McPherson orchard', -244, -500, 6, 8],
  ['Trostle orchard', -80, 246, 7, 8],
  ['Seminary orchard', -116, -438, 7, 7],
];
const FIELDS = [
  // named or story fields: crop, outline
  [
    'pasture',
    [
      [-134, 442],
      [48, 432],
      [62, 566],
      [-10, 566],
      [-60, 530],
      [-134, 556],
    ],
  ], // rough, stony grazing: Devil's Den to Little Round Top
  [
    'wheat',
    [
      [-140, 352],
      [-86, 346],
      [-78, 400],
      [-128, 408],
    ],
    'The Wheatfield',
  ],
  [
    'corn',
    [
      [-300, -690],
      [-170, -640],
      [-196, -560],
      [-290, -600],
    ],
    'Forney’s fields',
  ],
  [
    'grass',
    [
      [92, -210],
      [176, -214],
      [190, -150],
      [124, -140],
    ],
    'East Cemetery Hill',
  ],
];
// farms and other single buildings: name, style, x, z, turn (0 = front to the north), barn offset
const FARMS = [
  ['McPherson barn', 'stonebarn', -256, -522, 0.5],
  ['Herr Tavern', 'brick', -455, -640, 0.5],
  ['Bryan farm', 'cabin', 25, -46, 0, [3, 13]],
  ['Leister farm', 'cabin', 62, -24, 1.5, [-3, 12]],
  ['Spangler farm', 'brick', -214, 92, 0.2, [-4, 17]],
  ['Klingle farm', 'cabin', -172, 190, 1.0, [6, 15]],
  ['Sherfy farm', 'brick', -222, 210, -1.1, [-4, 19]],
  ['Trostle farm', 'white', -100, 262, 0.2, [-14, -10], 'brickbarn'],
  ['Rose farm', 'stone', -218, 366, 0.4, [-3, 18], 'stonebarn'],
  ['George Weikert farm', 'stone', 12, 292, 1.4, [4, 15]],
  ['Hummelbaugh farm', 'cabin', 82, 84, 1.4, [-13, 5]],
  ['Culp farm', 'brick', 216, -276, 0.3, [15, 8], 'brickbarn'],
  ['George Spangler farm', 'stone', 288, 292, 0.2, [-18, 3]],
  ['McMillan farm', 'white', -164, -226, 1.5, [2, 14]],
  ['Bliss farm', 'white', -106, -92, 0.1, [-3, 18], 'brickbarn'],
  ['Almshouse', 'brick', 146, -622, 1.2, [-15, -10]],
  ['Thompson house', 'stone', -160, -496, 0.5],
  ['Forney farm', 'white', -196, -716, 0.7, [-14, 6]],
  ['McLean farm', 'white', -72, -700, 0.7, [14, 6]],
  ['Slyder farm', 'stone', -176, 566, 0.3, [-14, 5]],
  ['Bushman farm', 'stone', -246, 494, 0.2, [-15, 5]],
];
const PROOF = { x0: -100, x1: 62, z0: -62, z1: 94 }; // the piece built in milestone 1: its fences and trees are placed by field.js
// the two fences of the Emmitsburg Road, one rule for building, climbing and checking: below 0 = west of that fence, above 0 = east
const fencePast = (x, z, side) => {
  if (x > PROOF.x0 + 1 && x < PROOF.x1 && z > PROOF.z0 && z < PROOF.z1) return x - fenceX(z, side);
  const P = ROAD.pts;
  let i = 0;
  while (i < P.length - 2 && z > P[i + 1][1]) i++;
  const dx = P[i + 1][0] - P[i][0],
    dz = P[i + 1][1] - P[i][1];
  return ((x - P[i][0]) * dz - (z - P[i][1]) * dx) / Math.hypot(dx, dz) - side * 4.5;
};
const HELD = { z0: -175, z1: 122 }; // along here the road fences stay whole and everybody climbs them
// log breastworks on Culp's Hill, built from 2 July on; `on` while the scene being laid out or shown has them
const WORKS = {
  on: false,
  pts: [
    [283, -160],
    [290, -146],
    [295, -128],
    [297, -110],
    [294, -88],
    [300, -76],
  ],
};
// parts of the woods drawn thinner than they were, so that the fighting under the trees can be seen: x, z, half-width, half-depth
const THINNED = [
  [0, 562, 40, 46],
  [308, -118, 28, 54],
  [-270, -476, 26, 32],
];
