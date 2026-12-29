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
/* shots: one list of keys per camera shot, with a short dip to dark between them: [second, camera x,y,z, looking at x,y,z]; the camera's height counts from the ground it looks at
   says: [second, headline, one plain sentence] */
const SCENES = [
  {
    id: 'buford', no: 1, name: 'Morning, 1 July', date: 'Wednesday 1 July 1863, about 7:30 in the morning', len: 21,
    light: sky(85, 31, Object.assign({}, MORNING, CLEAR)),
    shots: [[[0, -176, 21, -448, -246, -1, -500], [9, -180, 23, -454, -256, -1, -508], [21, -170, 25, -446, -252, -2, -506]]],
    says: [
      [0, 'Cavalry on foot hold the ridges west of the town', 'General Buford’s Union horsemen fight dismounted; one man in four holds the horses.'],
      [10, 'Heth’s Confederate division comes down the Chambersburg Pike', 'Buford means to win time until the infantry arrives.'],
    ],
  },
  {
    id: 'reynolds', no: 1, name: 'The First Corps arrives', date: 'Wednesday 1 July 1863, after 10 in the morning', len: 35,
    light: sky(118, 58, Object.assign({}, MORNING, CLEAR)),
    shots: [[[0, -208, 17, -430, -262, 1, -477], [11, -218, 14, -437, -266, 1, -480]], [[12, -160, 25, -490, -218, -1, -545], [35, -170, 19, -506, -222, -2, -556]]],
    says: [
      [0, 'The Union First Corps comes up at a run', 'The Iron Brigade, in black hats, goes straight into Herbst Woods.'],
      [8.8, 'General Reynolds is killed', 'He led the Union left wing.'],
      [12, 'The fight for the unfinished railroad', 'The 6th Wisconsin and two New York regiments trap men of Davis’s brigade in the deep cut.'],
    ],
  },
  {
    id: 'afternoon', no: 2, name: 'Afternoon, 1 July', date: 'Wednesday 1 July 1863, from about 2 to 4 in the afternoon', len: 42,
    light: sky(256, 46, Object.assign({}, AFTERNOON, HAZE)),
    shots: [[[0, -82, 22, -636, -142, -1, -686], [15, -90, 18, -644, -144, -1, -686]], [[15, 136, 25, -668, 190, 0, -728], [28, 126, 23, -650, 176, 0, -706]], [[28, -206, 27, -388, -282, -1, -436], [42, -216, 21, -396, -284, -1, -436]]],
    says: [
      [0, 'Ewell’s Confederates attack from the north', 'Iverson’s North Carolinians walk into the fire of Union men lying behind a wall on Oak Ridge.'],
      [15, 'The Eleventh Corps is outflanked', 'Early’s division arrives on the Harrisburg Road and drives the line from Blocher’s Knoll.'],
      [28, 'The western ridges are attacked again', 'In and beside Herbst Woods the 26th North Carolina and the 24th Michigan each lose more than two men in three.'],
    ],
  },
  {
    id: 'retreat', no: 2, name: 'Retreat through the town', date: 'Wednesday 1 July 1863, after 4 in the afternoon', len: 30,
    light: sky(272, 33, Object.assign({}, AFTERNOON, HAZE)),
    shots: [[[0, 100, 33, -196, 89, 1, -300], [13, 104, 29, -176, 91, 1, -270], [30, 158, 29, -132, 104, 2, -218]]],
    says: [
      [0, 'Both Union corps fall back through the streets', 'Several thousand men are captured, many of them in and around the town.'],
      [14, 'They rally on Cemetery Hill', 'General Hancock steadies the line there. Lee’s army holds the town.'],
    ],
  },
  {
    id: 'left', no: 3, name: 'The Union left, 2 July', date: 'Thursday 2 July 1863, about 4 to 6:30 in the afternoon', len: 60,
    light: sky(284, 21, Object.assign({}, EVENING, LOW)),
    shots: [[[0, -186, 21, 508, -124, 0, 464], [18, -178, 17, 500, -118, 0, 464]], [[18, -198, 33, 350, -138, -1, 390], [38, -190, 27, 344, -134, -1, 384]], [[38, -340, 29, 186, -292, 0, 246], [50, -296, 24, 198, -238, 0, 250], [60, -288, 23, 200, -220, 0, 252]]],
    says: [
      [0, 'Longstreet attacks the Union left', 'Hood’s division strikes first, at the boulders of Devil’s Den. Hood is badly wounded early on.'],
      [18, 'The Wheatfield changes hands again and again', 'Brigade after brigade goes in from both sides.'],
      [38, 'Barksdale’s Mississippians break the line at the Peach Orchard', 'General Sickles had moved his corps forward to this higher ground.'],
    ],
  },
  {
    id: 'roundtop', no: 4, name: 'Little Round Top, 2 July', date: 'Thursday 2 July 1863, early evening', len: 42,
    light: sky(288, 15, Object.assign({}, EVENING, LOW)),
    shots: [[[0, -82, 23, 522, -22, 5, 503], [24, -68, 19, 506, -14, 6, 491]], [[24, -22, 23, 572, 8, 4, 532], [42, -10, 21, 576, 6, 4, 538]]],
    says: [
      [0, 'Four regiments hold the end of the Union line', 'Colonel Vincent’s brigade reached Little Round Top minutes before the Alabamians and Texans.'],
      [10, 'The 140th New York runs over the crest', 'Colonel O’Rorke is killed at its head. Vincent is mortally wounded.'],
      [24, 'The 20th Maine charges with the bayonet', 'Almost out of cartridges, Chamberlain’s men swing downhill like a door.'],
    ],
  },
  {
    id: 'hills', no: 5, name: 'The hills at dusk, 2 July', date: 'Thursday 2 July 1863, between 7 and 9 in the evening', len: 32, works: true,
    light: sky(297, 9, Object.assign({}, NIGHTFALL, DUSK)),
    shots: [[[0, 356, 25, -186, 298, 2, -124], [15, 354, 21, -164, 298, 2, -110]], [[15, 200, 23, -250, 148, 3, -196], [32, 190, 18, -240, 146, 3, -194]]],
    says: [
      [0, 'Johnson’s division attacks Culp’s Hill', 'Greene’s New Yorkers hold the crest behind walls of logs and earth.'],
      [15, 'Early’s men reach the guns on Cemetery Hill', 'Louisianans and North Carolinians climb the slope as night falls. Carroll’s brigade helps to drive them off.'],
    ],
  },
  {
    id: 'culps', no: 5, name: 'Culp’s Hill, 3 July', date: 'Friday 3 July 1863, morning', len: 18, works: true,
    light: sky(100, 44, Object.assign({}, MORNING, CLEAR)),
    shots: [[[0, 364, 24, -48, 312, 0, -92], [9, 360, 21, -54, 310, 0, -92]], [[9, 398, 22, 16, 350, 0, -26], [18, 392, 18, 12, 348, 0, -28]]],
    says: [
      [0, 'The fight for Culp’s Hill starts again before sunrise', 'Union troops fight to take back the lower trenches lost in the night.'],
      [9, 'By about 11 it is over', 'A last charge across Spangler’s meadow fails, but the hill is held. Both ends of the Union line have held. Lee now turns to its centre.'],
    ],
  },
  {
    id: 'cannonade', no: 6, name: 'The bombardment, 3 July', date: 'Friday 3 July 1863, about 1 in the afternoon', len: 20, works: true, burned: true, far: true,
    light: sky(236, 63, Object.assign({}, AFTERNOON, HAZE)),
    shots: [[[0, -236, 17, 204, -198, 0, 124], [8, -230, 20, 190, -194, 0, 96]], [[8, 58, 27, 96, 4, 0, 44], [20, 56, 24, 84, 2, 0, 30]]],
    says: [
      [0, 'Two shots give the signal', 'Then about 150 Confederate guns open on Cemetery Ridge, where Lee means to break the Union line.'],
      [8.5, 'The Union infantry lies down and waits', 'About 80 guns answer.'],
    ],
  },
  {
    id: 'charge', no: 6, name: 'Pickett’s Charge', date: 'Friday 3 July 1863, about 3 in the afternoon', len: 98, works: true, burned: true,
    light: sky(261, 45, Object.assign({}, AFTERNOON, HAZE)),
    shots: [
      [[0, -226, 27, 104, -158, 0, 20], [22, -176, 25, 88, -104, 0, 0]],
      [[22, -30, 26, -88, -84, 0, -40], [38, -12, 20, -74, -62, 0, -36]],
      [[38, -8, 15, 6, -58, 0, 20], [54, -2, 15, 0, -44, 0, 18]],
      [[54, 18, 27, 170, -17, 0, 104], [64, 14, 24, 162, -18, 0, 104]],
      [[64, 27, 17, 42, -6, 0, 14], [79, 22, 13, 31, -1, 0, 8], [98, 46, 29, 60, -28, 0, 8]],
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
      [[0, -206, 17, -444, -160, 0, -480], [7, -212, 19, -448, -176, 0, -488]],
      [[7, -150, 26, -264, -236, 0, -322], [15, -140, 32, -254, -236, 0, -320]],
      [[15, 82, 46, 74, -20, 0, -14], [34, 112, 84, 104, -66, 0, -44]],
    ],
    says: [
      [0, 'The wounded leave in the rain', 'Miles of wagons carry them west by the Chambersburg Pike.'],
      [7, 'Lee’s army follows', 'The infantry marches off by the Hagerstown Road. Meade does not attack.'],
      [15.5, 'The cost', 'About 46,000 to 51,000 men of both armies were killed, wounded, captured or missing.'],
      [22.5, 'What they fought for', 'Slavery was the central cause of the war. The Confederacy fought for independence, to keep slavery; the Union to restore the country and, from 1863, to end slavery too.'],
    ],
  },
]; // prettier-ignore
SCENES.reduce((t, s) => ((s.from = t), t + s.len), 0);
const sceneAt = t => {
  let i = SCENES.length - 1;
  while (i > 0 && t < SCENES[i].from) i--;
  return i;
};
const FADE = 0.8;
const darkAt = (t, whole) => {
  // how dark the picture is, 0..1: it fades out and in between scenes, and dips between two shots of one scene unless the viewer holds the camera (whole)
  const i = sceneAt(t),
    s = SCENES[i],
    a = t - s.from,
    b = s.len - a;
  let light = Math.min(i ? clamp((a - 0.05) / FADE, 0, 1) : 1, i < SCENES.length - 1 ? clamp((b - 0.05) / FADE, 0, 1) : 1);
  if (!whole)
    for (let k = 1; k < s.shots.length; k++) light = Math.min(light, clamp((Math.abs(a - s.shots[k][0][0]) - 0.05) / 0.5, 0, 1));
  return 1 - light;
};
function cameraAt(t, tall, pos, tgt) {
  // slow, smooth moves; narrow screens stand further back
  const s = SCENES[sceneAt(t)],
    a = t - s.from;
  let n = s.shots.length - 1;
  while (n > 0 && a < s.shots[n][0][0]) n--;
  const C = s.shots[n];
  let i = 0;
  while (i < C.length - 2 && a > C[i + 1][0]) i++;
  const p = C[i],
    q = C[i + 1],
    u = smooth(clamp((a - p[0]) / (q[0] - p[0]), 0, 1)),
    v = [1, 2, 3, 4, 5, 6].map(k => lerp(p[k], q[k], u)),
    f = tall ? 1.35 : 1,
    g = groundY(v[3], v[5]); // heights are measured from the ground the camera looks at
  tgt.set(v[3], g + 1, v[5]);
  pos.set(v[3] + (v[0] - v[3]) * f, g + (v[1] - v[4]) * f, v[5] + (v[2] - v[5]) * f);
}
