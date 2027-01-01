// "Explore": stand where a commander stood, at the height of his eyes, and see no more than he could. Content only.
// spot = [x, z]; up = his eyes above the ground, in metres of the model (a rider about 3, as large as the figures are drawn);
// real = the same at the scale of the hills, for working out what the ground hid (explore-sight.js); face = compass heading he looks in;
// at, to = seconds of the scene that play while the viewer stands there; signs = [x, z, word, colour, metres up]: only things he could see;
// area = [x0, z0, x1, z1] and hidden = names, for the picture from above of what he could not see. `check.js explore` tests both lists.
'use strict';
{
  const HASKELL = { label: 'Frank Haskell, The Battle of Gettysburg (Project Gutenberg)', url: 'https://www.gutenberg.org/ebooks/33121' },
    FREMANTLE = { label: 'Arthur Fremantle, Three Months in the Southern States (Project Gutenberg)', url: 'https://www.gutenberg.org/ebooks/20928' },
    ROUND = xwiki('Little Round Top', 'Little_Round_Top'),
    CHARGE = xwiki('Pickett’s Charge', 'Pickett%27s_Charge'),
    HOW = 'The shading is worked out from the measured ground and the woods of this model. Smoke, crops and houses are left out.';
  inScene('charge',
    {
      id: 'eyes-lee', kind: 'stand', side: 'Confederate', at: 1, to: 34, spot: [-199, -13], up: 3.4, real: 1.35, face: 80,
      line: 'Why he thought it could work',
      name: 'What Lee could see', role: 'Seminary Ridge, 3 July, about 3 o’clock',
      text: 'From here the goal looks close: a few trees, a low wall, open grass. The ground seems almost flat.',
      hid: 'The low ridge hid what stood behind it: Meade’s reserves, and to the south a long row of guns that had kept quiet. They ' +
        'opened fire when the men were out in the open.',
      signs: [[10, 27, 'The clump of trees', 'pale', 7], [0, 4, 'The wall at the Angle', 'blue', 3], [100, -170, 'Cemetery Hill', 'blue', 6], [-54, 50, 'Codori farm', 'pale', 6]],
      area: [-206, -230, 130, 230], hidden: [[14, 150, 'Hidden row of guns', 'blue'], [62, -24, 'Meade’s headquarters', 'blue'], [40, 62, 'Union reserves', 'blue']],
      note: 'Nobody marked the exact place where Lee watched. This is a likely one, on the line his men left from. ' + HOW,
      sources: [CHARGE, FREMANTLE],
    },
    {
      id: 'eyes-longstreet', kind: 'stand', side: 'Confederate', at: 74, to: 95, spot: [-211, 49], up: 2.9, real: 1.35, face: 84,
      line: '“I would like to have missed it”',
      name: 'What Longstreet could see', role: 'On a fence at the edge of the wood, 3 July',
      text: 'A British visitor came up and said he would not have missed this for anything. Longstreet, on top of a fence, laughed: ' +
        '“The devil you wouldn’t! I would like to have missed it very much.”',
      after: 'The visitor then looked out over the field and saw it covered with men coming slowly back in small broken groups.',
      hid: 'Even now he could not see how many Union men were still waiting behind the crest.',
      signs: [[10, 27, 'The clump of trees', 'pale', 7], [-54, 50, 'Codori farm', 'pale', 6]],
      area: [-214, -190, 130, 250], hidden: [[14, 150, 'Union guns', 'blue'], [-8, 104, 'The Vermonters', 'blue'], [45, 20, 'Union reserves', 'blue']],
      note: 'Fremantle, the visitor, does not say which part of the wood it was. ' + HOW,
      sources: [FREMANTLE],
    },
    {
      id: 'eyes-meade', kind: 'stand', side: 'Union', at: 84, to: 97, spot: [22, -6], up: 4.2, real: 1.35, face: 258,
      line: 'He arrived when it was over',
      name: 'What Meade saw', role: 'The crest of Cemetery Ridge, 3 July',
      text: 'He had not seen the charge. Riding up the back of the hill he called: “How is it going here?” An officer told him that ' +
        'the attack was beaten. At the top he looked over the field and said: “Thank God.”',
      after: 'He told the men to form up again at once, because Lee might be “mad enough to attack again”.',
      hid: 'The woods on the far ridge covered the rest of Lee’s army. Meade could not know how few fresh men Lee had left.',
      signs: [[0, 1, 'The wall at the Angle', 'blue', 3], [-54, 50, 'Codori farm', 'pale', 6], [-190, -30, 'Seminary Ridge', 'red', 8]],
      area: [-280, -190, 40, 200], hidden: [[-262, 38, 'Lee’s men in the woods', 'red']],
      note: 'Lieutenant Haskell, who spoke with him, wrote this down. He does not mark the exact spot. ' + HOW,
      sources: [HASKELL],
    },
  );
  inScene('left', {
    id: 'eyes-warren', kind: 'stand', side: 'Union', at: 0.5, to: 16, spot: [-12, 480], up: 2.7, real: 0.9, face: 268,
    line: 'One look that saved the hill',
    name: 'What Warren could see', role: 'Little Round Top, 2 July, about 4 o’clock',
    text: 'General Warren, Meade’s chief engineer, found only a few signal men up here. Then he saw light flash on gun barrels: ' +
      'a long Confederate line that reached past the end of the Union army.',
    after: 'He sent for troops at once, and Vincent’s brigade got here only minutes before the attack.',
    hid: 'Woods covered much of the ground between. Confederates could come close to the hill without being seen.',
    signs: [[-106, 489, 'Devil’s Den', 'pale', 5], [-110, 376, 'The Wheatfield', 'pale', 4], [-238, 288, 'The Peach Orchard', 'pale', 7], [-290, 500, 'Hood’s Confederates', 'red', 5]],
    area: [-360, 220, 20, 600], hidden: [[-168, 408, 'Rose Woods', 'pale']],
    note: 'The battle is already starting in this scene; Warren came shortly before. ' + HOW,
    sources: [ROUND, { label: 'National Park Service: General Warren monument', url: 'https://www.nps.gov/places/gen-warren-monument.htm' }],
  });
  inScene('buford', {
    id: 'eyes-buford', kind: 'stand', side: 'Union', at: 1, to: 18, spot: [-136, -407], up: 14.4, real: 7, face: 296,
    line: 'The best view of the first day',
    name: 'What Buford could see', role: 'The roof of the Seminary, 1 July, morning',
    text: 'From the small tower on this roof he could follow the road for miles. He saw Heth’s men coming in time to slow them down, and ' +
      'behind him the hills he wanted to keep for the army.',
    after: 'His signal officer, Aaron Jerome, later wrote that General Reynolds found Buford up here, though that has been questioned.',
    hid: 'The dip along Willoughby Run lay out of sight, so an attacker could gather there under cover.',
    signs: [[-256, -522, 'McPherson’s barn', 'pale', 8], [-440, -640, 'Heth’s Confederates', 'red', 6]],
    area: [-500, -800, -100, -330], hidden: [[-330, -560, 'Willoughby Run', 'pale']],
    note: HOW,
    sources: [xwiki('Schmucker Hall', 'Schmucker_Hall'), xwiki('John Buford', 'John_Buford')],
  });
} // prettier-ignore
