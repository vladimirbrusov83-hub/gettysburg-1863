// The story as a table: date, length, light, camera and captions of every scene. Who takes part is in day1.js and day2.js.
'use strict';
const sunAt = (az, el) => {
    const a = (az * Math.PI) / 180,
      e = (el * Math.PI) / 180;
    return { dir: [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], glow: [Math.sin(a), 0, -Math.cos(a)] };
  },
  sky = (az, el, o) => Object.assign(sunAt(az, el), { env: 0.6, stars: 0, gnd: 0x8f8a62 }, o);
const HAZE = { zen: [0.1, 0.19, 0.36], mid: [[0.26, 0.36, 0.48], [0.42, 0.44, 0.44]], low: [[0.5, 0.54, 0.55], [0.72, 0.66, 0.55]] }, // prettier-ignore
  CLEAR = { zen: [0.08, 0.2, 0.44], mid: [[0.2, 0.38, 0.6], [0.4, 0.5, 0.58]], low: [[0.5, 0.6, 0.66], [0.78, 0.72, 0.6]] }, // prettier-ignore
  LOW = { zen: [0.09, 0.14, 0.29], mid: [[0.25, 0.29, 0.4], [0.5, 0.4, 0.34]], low: [[0.5, 0.42, 0.38], [0.95, 0.58, 0.3]] }, // prettier-ignore
  DUSK = { zen: [0.05, 0.08, 0.19], mid: [[0.14, 0.18, 0.31], [0.42, 0.28, 0.28]], low: [[0.32, 0.28, 0.33], [0.9, 0.42, 0.2]] }; // prettier-ignore
const DRIZZLE = { sun: 0.3, sunC: 0xc4ccd4, hemi: 0.62, sky: 0xa4b0ba, fill: 0.16, fog: 0x868f95 };
const OVERCAST = { zen: [0.14, 0.16, 0.18], mid: [[0.19, 0.21, 0.23], [0.23, 0.25, 0.27]], low: [[0.25, 0.27, 0.29], [0.29, 0.31, 0.32]] }; // prettier-ignore
const NIGHTFALL = { sun: 1.25, sunC: 0xff9058, hemi: 0.72, sky: 0xa4aed0, fill: 0.42, fog: 0x80757c };
const EVENING = { sun: 2.0, sunC: 0xffb678, hemi: 0.42, sky: 0xaebbdc, fill: 0.26, fog: 0xb0a090 };
const MORNING = { sun: 2.1, sunC: 0xffe9cc, hemi: 0.42, sky: 0xb4ceef, fill: 0.2, fog: 0xb2bfc6 };
const AFTERNOON = { sun: 2.1, sunC: 0xffe2b8, hemi: 0.42, sky: 0xb9cdea, fill: 0.22, fog: 0xa9b2b6 };
/* shots: one list of keys per camera shot (flight.js), each key = [second, looking at x, z, metres above the ground there, heading in degrees (0 north, 90 east),
   distance, camera's height above the ground it looks at, lens (1 = normal, less = wider)]; the camera glides through all keys without stopping and flies on to the next shot
   says: [second, headline, one plain sentence] */
const SCENES = [
  {
    id: 'buford', no: 1, name: 'Morning, 1 July', date: 'Wednesday 1 July 1863, about 7:30 in the morning', len: 21,
    light: sky(85, 31, Object.assign({}, MORNING, CLEAR)),
    shots: [
      [[0, -262, -508, 2, 287, 100, 37], [10, -252, -506, 1, 302, 72, 14], [21, -258, -502, 1, 324, 62, 10, 0.9]],
    ],
    says: [
      [0, 'Cavalry on foot hold the ridges west of the town', 'General Buford’s Union horsemen fight dismounted; one man in four holds the horses.'],
      [10, 'Heth’s Confederate division comes down the Chambersburg Pike', 'Buford means to win time until the infantry arrives.'],
    ],
  },
  {
    id: 'reynolds', no: 1, name: 'The First Corps arrives', date: 'Wednesday 1 July 1863, after 10 in the morning', len: 35,
    light: sky(118, 58, Object.assign({}, MORNING, CLEAR)),
    shots: [
      [[0, -262, -480, 1, 276, 66, 17], [6, -280, -490, 1, 266, 54, 11], [11, -290, -494, 1, 257, 50, 13]],
      [[13.5, -210, -540, 0, 322, 84, 24], [23, -212, -546, 0, 302, 64, 14], [35, -222, -556, 0, 274, 66, 18]],
    ],
    says: [
      [0, 'The Union First Corps comes up at a run', 'The Iron Brigade, in black hats, goes straight into Herbst Woods.'],
      [8.8, 'General Reynolds is killed', 'He led the Union left wing.'],
      [12, 'The fight for the unfinished railroad', 'The 6th Wisconsin and two New York regiments trap men of Davis’s brigade in the deep cut.'],
    ],
  },
  {
    id: 'afternoon', no: 2, name: 'Afternoon, 1 July', date: 'Wednesday 1 July 1863, from about 2 to 4 in the afternoon', len: 42,
    light: sky(256, 46, Object.assign({}, AFTERNOON, HAZE)),
    shots: [
      [[0, -150, -688, 0, 288, 95, 23], [8, -142, -686, 0, 308, 62, 10, 0.86], [14, -138, -688, 0, 330, 64, 13]],
      [[17, 186, -722, 1, 22, 84, 24], [27, 178, -712, 1, 60, 64, 12]],
      [[31, -290, -440, 0, 280, 90, 24], [42, -288, -446, 0, 316, 66, 12]],
    ],
    says: [
      [0, 'Ewell’s Confederates attack from the north', 'Iverson’s North Carolinians walk into the fire of Union men lying behind a wall on Oak Ridge.'],
      [15, 'The Eleventh Corps is outflanked', 'Early’s division arrives on the Harrisburg Road and drives the line from Blocher’s Knoll.'],
      [28, 'The western ridges are attacked again', 'In and beside Herbst Woods the 26th North Carolina and the 24th Michigan each lose more than two men in three.'],
    ],
  },
  {
    id: 'retreat', no: 2, name: 'Retreat through the town', date: 'Wednesday 1 July 1863, after 4 in the afternoon', len: 30,
    light: sky(272, 33, Object.assign({}, AFTERNOON, HAZE)),
    shots: [
      [[0, 90, -300, 2, 350, 106, 36], [12, 91, -268, 2, 357, 82, 22], [21, 102, -228, 2, 334, 80, 22], [30, 110, -214, 2, 308, 92, 32]],
    ],
    says: [
      [0, 'Both Union corps fall back through the streets', 'Several thousand men are captured, many of them in and around the town.'],
      [14, 'They rally on Cemetery Hill', 'General Hancock steadies the line there. Lee’s army holds the town.'],
    ],
  },
  {
    id: 'left', no: 3, name: 'The Union left, 2 July', date: 'Thursday 2 July 1863, about 4 to 6:30 in the afternoon', len: 60,
    light: sky(284, 21, Object.assign({}, EVENING, LOW)),
    shots: [
      [[0, -112, 462, 1, 86, 80, 21], [9, -108, 460, 1, 64, 54, 10], [17, -106, 458, 1, 44, 60, 15]],
      [[20, -134, 386, 0, 118, 88, 32], [30, -132, 382, 0, 140, 70, 20], [37, -132, 378, 0, 158, 70, 22]],
      [[41, -290, 244, 1, 130, 80, 24], [50, -246, 248, 1, 108, 62, 12, 0.88], [60, -214, 252, 1, 86, 76, 19]],
    ],
    says: [
      [0, 'Longstreet attacks the Union left', 'Hood’s division strikes first, at the boulders of Devil’s Den. Hood is badly wounded early on.'],
      [18, 'The Wheatfield changes hands again and again', 'Brigade after brigade goes in from both sides.'],
      [38, 'Barksdale’s Mississippians break the line at the Peach Orchard', 'General Sickles had moved his corps forward to this higher ground.'],
    ],
  },
  {
    id: 'roundtop', no: 4, name: 'Little Round Top, 2 July', date: 'Thursday 2 July 1863, early evening', len: 42,
    light: sky(288, 15, Object.assign({}, EVENING, LOW)),
    shots: [
      [[0, -24, 503, 6, 52, 82, 21], [12, -16, 492, 7, 68, 58, 13, 0.9], [22, -12, 494, 7, 82, 62, 19]],
      [[26, 8, 533, 4, 42, 52, 27], [34, 8, 536, 3, 31, 50, 24], [42, 4, 538, 3, 19, 45, 21]],
    ],
    says: [
      [0, 'Four regiments hold the end of the Union line', 'Colonel Vincent’s brigade reached Little Round Top minutes before the Alabamians and Texans.'],
      [10, 'The 140th New York runs over the crest', 'Colonel O’Rorke is killed at its head. Vincent is mortally wounded.'],
      [24, 'The 20th Maine charges with the bayonet', 'Almost out of cartridges, Chamberlain’s men swing downhill like a door.'],
    ],
  },
  {
    id: 'hills', no: 5, name: 'The hills at dusk, 2 July', date: 'Thursday 2 July 1863, between 7 and 9 in the evening', len: 32, works: true,
    light: sky(297, 9, Object.assign({}, NIGHTFALL, DUSK)),
    shots: [
      [[0, 300, -116, 3, 252, 90, 29], [8, 300, -118, 3, 232, 70, 17], [15, 300, -124, 3, 212, 74, 19]],
      [[18, 156, -202, 3, 242, 80, 25], [32, 150, -196, 4, 208, 62, 14]],
    ],
    says: [
      [0, 'Johnson’s division attacks Culp’s Hill', 'Greene’s New Yorkers hold the crest behind walls of logs and earth.'],
      [15, 'Early’s men reach the guns on Cemetery Hill', 'Louisianans and North Carolinians climb the slope as night falls. Carroll’s brigade helps to drive them off.'],
    ],
  },
  {
    id: 'culps', no: 5, name: 'Culp’s Hill, 3 July', date: 'Friday 3 July 1863, morning', len: 18, works: true,
    light: sky(100, 44, Object.assign({}, MORNING, CLEAR)),
    shots: [
      [[0, 312, -96, 1, 328, 78, 25], [8, 312, -90, 1, 304, 62, 15]],
      [[10.5, 352, -14, 1, 334, 68, 15], [18, 350, -20, 1, 314, 72, 22]],
    ],
    says: [
      [0, 'The fight for Culp’s Hill starts again before sunrise', 'Union troops fight to take back the lower trenches lost in the night.'],
      [9, 'By about 11 it is over', 'A last charge across Spangler’s meadow fails, but the hill is held. Lee now turns to the Union centre.'],
    ],
  },
  {
    id: 'cannonade', no: 6, name: 'The bombardment, 3 July', date: 'Friday 3 July 1863, about 1 in the afternoon', len: 20, works: true, burned: true, far: true,
    light: sky(236, 63, Object.assign({}, AFTERNOON, HAZE)),
    shots: [
      [[0, -204, 112, 1, 24, 92, 21], [8, -200, 62, 1, 12, 80, 11, 0.88]],
      [[10, 8, 50, 1, 298, 78, 29], [20, 6, 24, 1, 324, 62, 15]],
    ],
    says: [
      [0, 'Two shots give the signal', 'Then about 150 Confederate guns open on Cemetery Ridge, where Lee means to break the Union line.'],
      [8.5, 'The Union infantry lies down and waits', 'About 80 guns answer.'],
    ],
  },
  {
    id: 'charge', no: 6, name: 'Pickett’s Charge', date: 'Friday 3 July 1863, about 3 in the afternoon', len: 98, works: true, burned: true,
    light: sky(261, 45, Object.assign({}, AFTERNOON, HAZE)),
    shots: [
      [[0, -165, 10, 1, 58, 106, 38], [11, -142, 14, 1, 84, 90, 20], [19.5, -114, 12, 1, 106, 80, 17]],
      [[25, -122, -2, 1, 238, 60, 14], [32, -104, 4, 1, 262, 44, 7.5, 0.86], [38, -88, 8, 1, 278, 43, 7, 0.86]],
      [[43, -40, 8, 1, 284, 64, 12], [53, -34, 12, 1, 262, 58, 10]],
      [[57, -17, 110, 1, 326, 78, 25], [63, -18, 106, 1, 342, 70, 18]],
      [[67, -5, 14, 1, 314, 48, 18, 1.04], [78, -1, 8, 1, 292, 37, 12, 1.12], [86, -10, 8, 1, 300, 60, 21], [98, -34, 6, 1, 313, 102, 38, 0.9]],
    ],
    says: [
      [0, 'About 12,500 men step out from the woods', 'Pickett’s Virginians are on the right, Pettigrew’s and Trimble’s men on the left.'],
      [22, 'Three quarters of a mile of open ground', 'Union guns strike them from the front and from both flanks.'],
      [38, 'The fences of the Emmitsburg Road break up the ranks', 'The men must climb them under fire.'],
      [54, 'Vermont regiments wheel onto the flank', 'Stannard’s men fire into Kemper’s brigade from the side.'],
      [66, 'A few hundred men cross the wall at the Angle', 'Part of the 71st Pennsylvania falls back. General Armistead is shot beside Cushing’s guns.'],
      [78, 'They are driven back', 'About half of those who set out are killed, wounded or captured.'],
    ],
  },
  {
    id: 'rain', no: 7, name: 'The rain, 4 July', date: 'Saturday 4 July 1863', len: 34, works: true, burned: true, rain: true, wide: 15,
    light: sky(250, 58, Object.assign({}, DRIZZLE, OVERCAST)),
    shots: [
      [[0, -180, -491, 2, 42, 64, 13], [7, -192, -498, 2, 20, 50, 8.5]],
      [[9, -240, -314, 1, 314, 78, 19], [14, -252, -310, 1, 292, 72, 17]],
      [[18, -20, -10, 1, 320, 132, 46], [34, -70, -42, 1, 302, 232, 96, 0.9]],
    ],
    says: [
      [0, 'The wounded leave in the rain', 'Miles of wagons carry them west by the Chambersburg Pike.'],
      [7, 'Lee’s army follows', 'The infantry marches off by the Hagerstown Road. Meade does not attack.'],
      [15.5, 'The cost', 'About 46,000 to 51,000 men of both armies were killed, wounded, captured or missing.'],
      [22.5, 'What they fought for', 'Slavery was the central cause of the war. The Confederacy fought for independence, to keep slavery; the Union to restore the country and, from 1863, to end slavery too.'],
    ],
  },
]; // prettier-ignore
