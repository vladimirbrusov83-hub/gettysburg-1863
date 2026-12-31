// The two closing scenes: the town in July, the cemetery in November. Format: scenes.js
'use strict';
const WARM = { sun: 1.75, sunC: 0xffe6c4, hemi: 0.5, sky: 0xbccbdc, fill: 0.24, fog: 0xb4b7b2 },
  LATE = { sun: 1.95, sunC: 0xffdfb4, hemi: 0.46, sky: 0xb6c8e2, fill: 0.24, fog: 0xb9bab6 };
SCENES.push(
  {
    id: 'town', no: 8, name: 'A town of hospitals', date: 'July 1863, after the armies have gone', len: 27, lift: [12],
    light: sky(118, 47, Object.assign({}, WARM, HAZE)),
    shots: [
      [[0, 91, -338, 2, 357, 62, 21], [8, 90.6, -348, 1.5, 359.3, 40, 10], [14.5, 90.4, -360, 1.5, 359.3, 32, 8.5]],
      [[19.5, 56, -388.4, 1.5, 270.6, 33, 14.5], [27, 44, -388.6, 1.5, 271, 42, 13]],
    ],
    says: [
      [0, 'The armies leave more than 20,000 wounded men behind', 'Churches, barns, schools and the courthouse become hospitals. Many men have to lie outside.'],
      [9.5, 'About 2,400 people live here', 'They cook, wash and nurse for weeks. Volunteers come by train to help them.'],
      [18, 'The dead lie in shallow graves on the fields', 'David Wills, a lawyer in the town, works for a proper cemetery.'],
    ],
  },
  {
    id: 'address', no: 8, name: 'The cemetery, 19 November', date: 'Thursday 19 November 1863', len: 50, autumn: true, wide: 36, lift: [18, 10], calm: 1.12,
    light: sky(214, 27, Object.assign({}, LATE, CLEAR)),
    shots: [
      [[0, 91, -330, 1.5, 357, 46, 12], [7.4, 91, -318, 1.5, 359.3, 34, 7]],
      [[14.4, 96, -138, 1.5, 150, 44, 15], [20, 99, -134, 2, 146, 26, 8], [28, 101, -132, 2.4, 152, 15, 5.2], [34, 100, -133, 2.4, 172, 17, 6]],
      [[39, 90, -142, 3, 246, 46, 14], [50, 56, -138, 6, 264, 112, 35, 0.92]],
    ],
    says: [
      [0, 'A long procession goes out to the new cemetery', 'Visitors have come from many states. Every house in the town is full.'],
      [12, 'About 15,000 people stand on the hill', 'Edward Everett, a famous speaker, has talked for two hours.'],
      [19.5, 'Then Lincoln speaks for two minutes', '“… that we here highly resolve that these dead shall not have died in vain …”'],
      [27.5, 'The end of his speech', '“… that government of the people, by the people, for the people, shall not perish from the earth.”'],
      [38, 'More than 3,500 Union soldiers were laid to rest here', 'The Confederate dead stayed on the fields until the 1870s, when most were taken to the South.'],
    ],
  },
); // prettier-ignore
