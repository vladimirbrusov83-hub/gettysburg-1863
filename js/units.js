// Who stands where, and what each regiment does. Change a number here to change the scene.
// z0 = northern end of the line, files = men side by side, ranks two deep. Seconds are on the story clock.
'use strict';
const FILE = 1.0,
  RANK = 1.8;
const UNION = [
  { id: 'pa71l', name: '71st Pennsylvania, at the wall', z0: 1.4, files: 9, x: 1.35, flag: 'usNat', open: 8.5, lose: 2 },
  { id: 'pa69', name: '69th Pennsylvania, in front of the copse', z0: 20, files: 16, x: 1.35, flag: 'usIrish', open: 8, lose: 4 },
  { id: 'pa71r', name: '71st Pennsylvania, behind the rear wall', z0: -13.5, files: 12, x: 14.35, flag: null, open: 10.5, lose: 2 },
  { id: 'pa72', name: '72nd Pennsylvania, in reserve', z0: 2, files: 14, x: 25, to: 17.5, moves: 26.5, flag: 'usNat', reserve: true, lose: 0 },
];
// Garnett's brigade, north to south
const SOUTHERN = [
  { id: 'va56', name: '56th Virginia', z0: -11.6, files: 10 },
  { id: 'va28', name: '28th Virginia', z0: 2.2, files: 10 },
  { id: 'va19', name: '19th Virginia', z0: 13.1, files: 10 },
  { id: 'va18', name: '18th Virginia', z0: 24, files: 10 },
  { id: 'va8', name: '8th Virginia', z0: 34.9, files: 9 },
];
const ATTACK = {
  start: -83,
  walk: 2.8,
  climb: 1.5,
  line: -26,
  charge: 25.4,
  run: 4.7,
  wall: -1.75,
  wallNorth: 11.2,
  back: 35.6,
  whole: 3,
  atWall: 2,
  inRetreat: 1,
}; // files lost on the way up; front-rank men lost at the wall, and on the way back
