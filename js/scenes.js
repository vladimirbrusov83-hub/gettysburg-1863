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
const NIGHTFALL = { sun: 1.25, sunC: 0xff9058, hemi: 0.42, sky: 0x9aa6cc, fill: 0.26, fog: 0x80757c };
const EVENING = { sun: 2.0, sunC: 0xffb678, hemi: 0.42, sky: 0xaebbdc, fill: 0.26, fog: 0xb0a090 };
const MORNING = { sun: 2.1, sunC: 0xffe9cc, hemi: 0.42, sky: 0xb4ceef, fill: 0.2, fog: 0xb2bfc6 };
const AFTERNOON = { sun: 2.1, sunC: 0xffe2b8, hemi: 0.42, sky: 0xb9cdea, fill: 0.22, fog: 0xa9b2b6 };
/* cam: [second, camera x,y,z, looking at x,y,z]; heights are above sea level of the model, 0 = the ground at the Angle
   says: [second, headline, one plain sentence] */
const SCENES = [
  {
    id: 'buford', no: 1, name: 'Morning, 1 July', date: 'Wednesday 1 July 1863, about 7:30 in the morning', len: 21,
    light: sky(85, 31, Object.assign({}, MORNING, CLEAR)),
    cam: [[0, -120, 62, -430, -300, -4, -545], [21, -168, 34, -452, -300, -4, -540]],
    says: [
      [0, 'Cavalry on foot hold the ridges west of the town', 'General Buford’s Union horsemen fight dismounted; one man in four holds the horses.'],
      [10, 'Heth’s Confederate division comes down the Chambersburg Pike', 'Buford means to win time until the infantry arrives.'],
    ],
  },
  {
    id: 'reynolds', no: 1, name: 'The First Corps arrives', date: 'Wednesday 1 July 1863, after 10 in the morning', len: 35,
    light: sky(118, 58, Object.assign({}, MORNING, CLEAR)),
    cam: [[0, -170, 38, -410, -275, -3, -490], [14, -186, 33, -420, -285, -3, -492], [35, -160, 44, -470, -225, -3, -560]],
    says: [
      [0, 'The Union First Corps comes up at a run', 'The Iron Brigade, in black hats, goes straight into Herbst Woods.'],
      [8, 'General Reynolds is killed at the edge of the woods', 'He led the Union left wing. Doubleday takes over the First Corps on the field.'],
      [17, 'The fight for the unfinished railroad', 'The 6th Wisconsin and two New York regiments trap men of Davis’s brigade in the deep cut.'],
    ],
  },
  {
    id: 'afternoon', no: 2, name: 'Afternoon, 1 July', date: 'Wednesday 1 July 1863, from about 2 to 4 in the afternoon', len: 42,
    light: sky(256, 46, Object.assign({}, AFTERNOON, HAZE)),
    cam: [[0, -40, 70, -560, -150, -4, -700], [13, -8, 80, -545, 40, -4, -690], [25, 90, 75, -560, 190, -4, -700], [42, -130, 70, -330, -280, -4, -470]],
    says: [
      [0, 'Ewell’s Confederates attack from the north', 'Iverson’s North Carolinians walk into the fire of Union men lying behind a wall on Oak Ridge.'],
      [15, 'The Eleventh Corps is outflanked', 'Early’s division arrives on the Harrisburg Road and drives the line from Blocher’s Knoll.'],
      [29, 'The western ridges are attacked again', 'The 26th North Carolina and the 24th Michigan each lose more than two men in three.'],
    ],
  },
  {
    id: 'retreat', no: 2, name: 'Retreat through the town', date: 'Wednesday 1 July 1863, after 4 in the afternoon', len: 30,
    light: sky(272, 33, Object.assign({}, AFTERNOON, HAZE)),
    cam: [[0, 172, 64, -250, 85, 0, -400], [30, 176, 40, -140, 92, 0, -260]],
    says: [
      [0, 'Both Union corps fall back through the streets', 'Several thousand men are captured, many of them in and around the town.'],
      [14, 'They rally on Cemetery Hill', 'General Hancock steadies the line there. Lee’s army holds the town.'],
    ],
  },
  {
    id: 'left', no: 3, name: 'The Union left, 2 July', date: 'Thursday 2 July 1863, about 4 to 6:30 in the afternoon', len: 60,
    light: sky(284, 21, Object.assign({}, EVENING, LOW)),
    cam: [[0, -205, 46, 560, -110, -4, 465], [16, -235, 44, 500, -120, -4, 440], [34, -262, 60, 430, -145, -4, 370], [60, -345, 62, 200, -225, -4, 262]],
    says: [
      [0, 'Longstreet attacks the Union left', 'Hood’s division strikes first, at the boulders of Devil’s Den. Hood is badly wounded early on.'],
      [18, 'The Wheatfield changes hands again and again', 'Brigade after brigade goes in from both sides.'],
      [38, 'Barksdale’s Mississippians break the line at the Peach Orchard', 'General Sickles had moved his corps forward to this higher ground.'],
    ],
  },
  {
    id: 'roundtop', no: 4, name: 'Little Round Top, 2 July', date: 'Thursday 2 July 1863, early evening', len: 42,
    light: sky(288, 15, Object.assign({}, EVENING, LOW)),
    cam: [[0, -108, 34, 520, -18, 4, 503], [16, -92, 33, 548, -14, 5, 508], [26, -46, 32, 598, 0, 5, 540], [42, -30, 30, 604, 2, 4, 548]],
    says: [
      [0, 'Four regiments hold the end of the Union line', 'Colonel Vincent’s brigade reached Little Round Top minutes before the Alabamians and Texans.'],
      [13, 'The 140th New York runs over the crest', 'Colonel O’Rorke is killed at its head. Vincent is mortally wounded.'],
      [25, 'The 20th Maine charges with the bayonet', 'Almost out of cartridges, Chamberlain’s men swing downhill like a door.'],
    ],
  },
  {
    id: 'hills', no: 5, name: 'The hills at dusk, 2 July', date: 'Thursday 2 July 1863, between 7 and 9 in the evening', len: 32, works: true,
    light: sky(297, 9, Object.assign({}, NIGHTFALL, DUSK)),
    cam: [[0, 250, 46, -285, 150, 3, -196], [13, 262, 40, -262, 160, 2, -196], [32, 382, 44, -205, 298, 2, -116]],
    says: [
      [0, 'Early’s men reach the guns on Cemetery Hill', 'Louisianans and North Carolinians climb the slope at nightfall and are driven off.'],
      [15, 'Johnson’s division attacks Culp’s Hill', 'Greene’s New Yorkers hold the crest behind walls of logs and earth.'],
    ],
  },
  {
    id: 'culps', no: 5, name: 'Culp’s Hill, 3 July', date: 'Friday 3 July 1863, morning', len: 18, works: true,
    light: sky(100, 44, Object.assign({}, MORNING, CLEAR)),
    cam: [[0, 386, 46, -178, 300, 1, -96], [18, 398, 42, -120, 312, 0, -62]],
    says: [
      [0, 'The fight for Culp’s Hill starts again before sunrise', 'Union troops take back the lower trenches lost in the night.'],
      [9, 'By about 11 it is over', 'Both ends of the Union line have held. Lee now turns to its centre.'],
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
const darkAt = t => {
  // how dark the picture is, 0..1: it fades out and in between scenes
  const i = sceneAt(t),
    s = SCENES[i],
    a = t - s.from,
    b = s.len - a;
  return 1 - Math.min(i ? clamp((a - 0.05) / FADE, 0, 1) : 1, i < SCENES.length - 1 ? clamp((b - 0.05) / FADE, 0, 1) : 1);
};
function cameraAt(t, tall, pos, tgt) {
  // one slow, smooth move per scene; narrow screens stand further back
  const s = SCENES[sceneAt(t)],
    a = t - s.from,
    C = s.cam;
  let i = 0;
  while (i < C.length - 2 && a > C[i + 1][0]) i++;
  const p = C[i],
    q = C[i + 1],
    u = smooth(clamp((a - p[0]) / (q[0] - p[0]), 0, 1)),
    v = [1, 2, 3, 4, 5, 6].map(k => lerp(p[k], q[k], u)),
    f = tall ? 1.45 : 1;
  tgt.set(v[3], v[4], v[5]);
  pos.set(v[3] + (v[0] - v[3]) * f, v[4] + (v[1] - v[4]) * f, v[5] + (v[2] - v[5]) * f);
}
