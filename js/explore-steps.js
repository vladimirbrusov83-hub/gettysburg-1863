// "Explore": the tactics view, step by step, and the order of the list. Format: top of explore-data.js, and:
// a step may have names: [x, z, word] written on the field, and a camera of its own.
// camera: { wide, tall } = fixed places; { turn } = found by itself so that every drawing fits, standing so many degrees
// east of south. A drawing with through: true can be seen through trees and houses. red = Confederate, blue = Union, pale = ground.
// dash: true = falling back, or only a plan. A name takes the colour of the nearest drawing; a fourth word (red, blue, pale) sets another.
// force: { red: [men, who], blue: [men, who] } = two bars on the card, for steps where both numbers are known.
'use strict';
EXPLORE.push(
  {
    id: 'why', kind: 'view', at: 14, spot: [-70, 60],
    line: 'Seven steps, drawn on the field',
    name: 'Why the charge failed', role: 'Step by step across the field',
    camera: { wide: { pos: [100, 290, 410], tgt: [-50, 0, 15] }, tall: { pos: [-20, 560, 350], tgt: [-45, 0, 10] } },
    steps: [
      {
        when: 14, say: 'The plan: about 12,500 men, in two wings, aim at the middle of the Union line.',
        draw: [
          { arrow: [[-178, 105], [-85, 88], [-20, 34]], color: 'red', width: 9 },
          { arrow: [[-150, -78], [-80, -62], [-8, -36]], color: 'red', width: 9 },
        ],
        names: [[-150, 101, 'Pickett'], [-128, -74, 'Pettigrew and Trimble'], [18, 0, 'Union line', 'blue']],
      },
      {
        when: 27, say: 'There was nowhere to hide. They had to cross about three quarters of a mile of open fields.',
        draw: [{ area: [[-200, -135], [-4, -135], [-8, 125], [-200, 125]], color: 'pale' }],
        names: [[-110, 20, 'Open ground']],
      },
      {
        when: 34, say: 'Union cannon fired from the front and from both sides: Cemetery Hill to the north, and guns near Little Round Top ' +
          'to the south.',
        draw: [
          { arrow: [[12, 8], [-62, 4]], color: 'blue', width: 7 },
          { arrow: [[92, -174], [-52, -92]], color: 'blue', width: 7 },
          { arrow: [[-14, 173], [-66, 92]], color: 'blue', width: 7 },
        ],
        names: [[62, -157, 'From Cemetery Hill'], [-24, 157, 'From the south']],
      },
      {
        when: 43, say: 'On the north side the 8th Ohio, one small regiment, fired into the flank. The brigade nearest to it broke and ran.',
        draw: [
          { arrow: [[-10, -146], [-56, -134]], color: 'blue', width: 8 },
          { arrow: [[-70, -122], [-128, -128]], color: 'red', width: 6, dash: true },
        ],
        names: [[0, -146, '8th Ohio'], [-104, -108, 'Brockenbrough falls back']],
      },
      {
        when: 50, say: 'Fences along the Emmitsburg Road slowed the men, and thousands went no farther than the road.',
        draw: [{ line: [[31, -131], [14.7, -101], [-19.8, -38], [-66, 45.5], [-140, 125]], color: 'pale', width: 10 }],
        names: [[-100, 82, 'Emmitsburg Road']],
      },
      {
        when: 63, say: 'Vermont regiments marched out from the Union line, turned north and fired into the side of Kemper’s brigade.',
        draw: [{ arrow: [[-2, 126], [-30, 124], [-38, 112], [-38, 84]], color: 'blue', width: 9 }],
        names: [[-14, 126, 'Vermont'], [-34, 76, 'Kemper']],
      },
      {
        when: 74, say: 'A few hundred men crossed the wall at the Angle. No help reached them, and Union regiments ran in from two sides.',
        camera: { wide: { pos: [72, 62, 84], tgt: [6, 0, 14] }, tall: { pos: [58, 112, 92], tgt: [8, 0, 16] } },
        draw: [
          { arrow: [[-20, 7], [9, 7]], color: 'red', width: 3 },
          { arrow: [[33, 4], [18, 5]], color: 'blue', width: 3 },
          { arrow: [[24, 50], [20, 34], [14, 18]], color: 'blue', width: 3 },
        ],
        names: [[-12, 7, 'Armistead'], [29, 4, '72nd Pennsylvania'], [22, 42, 'Hall’s brigade']],
      },
    ],
    sources: [
      { label: 'Report of Major Charles Peyton, National Park Service',
        url: 'https://home.nps.gov/gett/learn/historyculture/official-report-of-major-charles-s-peyton.htm' },
      CHARGE_WIKI, OHIO_ABT,
    ],
  },
);
// the order of the list, and of Previous and Next
const EXPLORE_KINDS = [['stand', 'Through their eyes'], ['view', 'Tactics'], ['person', 'People'], ['photo', 'Photographs'], ['place', 'Then and now'],
    ['letter', 'Letters'], ['fact', 'Facts']], // prettier-ignore
  headingOf = e => (e.kind === 'fact' && e.pic ? 'photo' : e.kind);
EXPLORE.forEach(e => (e.scene = e.scene || 'charge'));
EXPLORE.sort((a, b) => EXPLORE_KINDS.findIndex(k => k[0] === headingOf(a)) - EXPLORE_KINDS.findIndex(k => k[0] === headingOf(b)));
