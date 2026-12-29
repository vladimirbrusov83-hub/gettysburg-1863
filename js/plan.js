// The battlefield as plain numbers. Origin = the corner of the wall at the Angle. +x east, +z south.
// Distances on the ground are shrunk to 1/5 (K); people and buildings are drawn a little over life size so they read.
'use strict';
const K = 0.2,
  GEO0 = { lat: 39.81342, lon: -77.23638 };
const geo = (lat, lon) => [(lon - GEO0.lon) * 85480 * K, -(lat - GEO0.lat) * 111030 * K];
// checked against map coordinates (OpenStreetMap); milestone 2 builds the rest of the table on these
const LANDMARKS = {
  angle: ['The Angle', 39.81342, -77.23638],
  copse: ['The copse of trees', 39.81242, -77.2359],
  codori: ['Codori farm', 39.8111, -77.24035],
  square: ['Gettysburg, the town square', 39.83091, -77.23111],
  seminary: ['Lutheran Seminary', 39.83168, -77.24411],
  mcpherson: ['McPherson farm', 39.83695, -77.25134],
  oakHill: ['Oak Hill', 39.84844, -77.24348],
  herr: ['Herr Ridge', 39.83573, -77.26321],
  gatehouse: ['Cemetery gatehouse', 39.82078, -77.22933],
  culps: ["Culp's Hill", 39.82012, -77.2205],
  littleTop: ['Little Round Top', 39.79109, -77.23574],
  bigTop: ['Big Round Top', 39.78675, -77.23941],
  den: ["Devil's Den", 39.79138, -77.24258],
  orchard: ['The Peach Orchard', 39.80084, -77.24963],
  leeLine: ['Seminary Ridge, Confederate line', 39.8142, -77.2503],
};
const markXZ = k => geo(LANDMARKS[k][1], LANDMARKS[k][2]);

const TABLE = { x0: -504, x1: 440, z0: -848, z1: 672, cx: -32, cz: -88, base: -26 };
const ROAD = {
  pts: [
    [89, -236],
    [63, -189],
    [42, -151],
    [14.7, -101],
    [-19.8, -38],
    [-66, 45.5],
    [-176, 164],
    [-232, 257],
    [-356, 635],
    [-392, 712],
  ],
  half: 2.6,
  fence: 4.3,
};
function roadX(z) {
  const P = ROAD.pts;
  let i = 0;
  while (i < P.length - 2 && z < P[i + 1][1]) i++;
  const [x0, z0] = P[i],
    [x1, z1] = P[i + 1];
  return x0 + ((x1 - x0) * (z - z0)) / (z1 - z0);
}
const ROAD_COS = 0.874; // the road runs north-east, so a crossing measured due east is a little longer
const fenceX = (z, side) => roadX(z) + (side * ROAD.fence) / ROAD_COS; // side -1 west fence, +1 east fence
const WALL = {
  pts: [
    [2, 118],
    [0, 62],
    [0, 0],
    [13, 0],
    [13, -62],
    [14, -82],
  ],
  h: 0.95,
  w: 0.8,
};
const COPSE = { x0: 6.5, x1: 14.5, z0: 22, z1: 33 };
const FARM = { house: { x: -54, z: 50, w: 7.6, d: 6, h: 4.6, yaw: 0.51 }, barn: { x: -61, z: 66, w: 12, d: 8, h: 5, yaw: 0.51 } };
const GUNS = [
  { x: 3.1, z: 12.7, first: 3.2, every: 7, last: 28 },
  { x: 3.1, z: 16.9, first: 6.6, every: 7, last: 28 },
]; // muzzles point west over the wall
const PLACES = [
  [377, -279, 45, 'Benner’s Hill'],
  // what a tap on the ground is called: x, z, reach, name
  [0, 0, 5, 'The Angle'],
  [10, 27, 7, 'The copse of trees'],
  [3, 14.8, 4.5, "Cushing's battery (two guns shown)"],
  [-54, 50, 7, 'Codori farmhouse'],
  [-61, 66, 9, 'Codori barn'],
  [13, -30, 24, 'Stone wall, set back north of the Angle'],
  [0, 40, 16, 'Stone wall'],
  [30, 0, 30, 'Cemetery Ridge'],
  [18, 130, 60, 'Cemetery Ridge'],
  [4, 494, 40, 'Little Round Top'],
  [-106, 489, 26, 'Devil’s Den'],
  [-52, 592, 95, 'Big Round Top'],
  [271, -149, 60, 'Culp’s Hill'],
  [135, -190, 42, 'Cemetery Hill'],
  [111, -159, 9, 'Evergreen Cemetery gatehouse'],
  [-132, -405, 14, 'Lutheran Seminary'],
  [-195, -200, 80, 'Seminary Ridge'],
  [-238, -17, 60, 'Seminary Ridge, the Confederate line'],
  [-256, -522, 14, 'McPherson barn'],
  [-262, -500, 60, 'McPherson Ridge'],
  [-459, -560, 80, 'Herr Ridge'],
  [-121, -778, 60, 'Oak Hill'],
  [172, -712, 26, 'Blocher’s Knoll (now Barlow Knoll)'],
  [90, -388, 11, 'The town square'],
  [90, -380, 130, 'Gettysburg'],
  [-110, 376, 34, 'The Wheatfield'],
  [-238, 288, 24, 'The Peach Orchard'],
  [-90, 535, 26, 'Plum Run valley'],
  [-28, 15, 24, 'Fields between the road and the wall'],
  [-88, 20, 34, 'Fields west of the road'],
];
