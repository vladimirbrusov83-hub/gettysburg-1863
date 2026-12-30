// "Explore" in the scene The First Corps arrives, 1 July. Format: top of explore-data.js.
'use strict';
{
  const DAY1 = xwiki('Battle of Gettysburg, first day', 'Battle_of_Gettysburg,_first_day'),
    DAWES = { label: 'Rufus Dawes, Service with the Sixth Wisconsin Volunteers (1890)', url: 'https://archive.org/details/servsixthwiscon00dawerich' };
  inScene(
    'reynolds',
    {
      id: 'reynolds-view', kind: 'view', at: 1, spot: [-250, -510],
      line: 'Five steps: the woods and the cut',
      name: 'Two fights, one road between them', role: 'Step by step on both sides of the pike',
      camera: { turn: 14 },
      steps: [
        {
          when: 1, say: 'Two Confederate brigades came on: Archer south of the road, toward the woods, and Davis north of it.',
          draw: [
            { arrow: [[-395, -505], [-318, -484]], color: 'red', width: 8 },
            { arrow: [[-318, -652], [-262, -612]], color: 'red', width: 8 },
          ],
          names: [[-360, -495, 'Archer'], [-298, -638, 'Davis']],
        },
        {
          when: 7, say: 'In the woods the Iron Brigade’s line was longer than Archer’s. It reached round his right end, and his brigade broke. ' +
            'Archer himself was captured.',
          draw: [
            { arrow: [[-240, -492], [-298, -506]], color: 'blue', width: 7, through: true },
            { arrow: [[-248, -440], [-298, -442], [-326, -464]], color: 'blue', width: 7, through: true },
          ],
          names: [[-262, -440, 'Iron Brigade'], [-240, -494, '2nd Wisconsin']],
        },
        {
          when: 12, say: 'North of the road it went the other way. Davis’s line was the longer one, and Cutler’s regiments had to fall back.',
          draw: [
            { arrow: [[-268, -626], [-222, -594]], color: 'red', width: 7 },
            { arrow: [[-196, -572], [-150, -548]], color: 'blue', width: 7, dash: true },
          ],
          names: [[-246, -611, 'Davis'], [-164, -556, 'Cutler']],
        },
        {
          when: 20, say: 'Union fire from the road drove Davis’s men into the cut for an unfinished railroad. It was up to 15 feet ' +
            'deep, and they could hardly shoot out of it.',
          camera: { turn: 18 },
          draw: [{ line: [[-292, -604], [-228, -559], [-172, -519]], color: 'pale', width: 5 }],
          names: [[-228, -559, 'Railroad cut']],
        },
        {
          when: 29, force: { red: [1700, 'Davis'], blue: [1200, 'Three Union regiments'] },
          say: 'The 6th Wisconsin and two New York regiments ran to the edge and fired along the cut from its ends. More than 200 men ' +
            'surrendered.',
          camera: { turn: 18 },
          draw: [
            { line: [[-292, -604], [-228, -559], [-172, -519]], color: 'pale', width: 5 },
            { arrow: [[-186, -486], [-186, -524]], color: 'blue', width: 4 },
            { arrow: [[-226, -502], [-220, -546]], color: 'blue', width: 4 },
          ],
          names: [[-186, -500, '6th Wisconsin'], [-224, -518, 'New Yorkers'], [-262, -583, 'Railroad cut']],
        },
      ],
      sources: [DAY1],
    },
    {
      id: 'reynolds', kind: 'person', at: 7, on: 'rey', side: 'Union', face: 'JR',
      line: 'Killed as his first men arrived',
      name: 'General John Reynolds', role: 'Led the left wing of the Union army; born in Lancaster, Pennsylvania',
      text: 'He decided to fight here and brought up the infantry himself. At the edge of the woods he called: “Forward men! Forward for ' +
        'God’s sake, and drive those fellows out of the woods.” A bullet hit him behind the ear and killed him at once.',
      after: 'Katherine Hewitt, to whom he was secretly engaged, had promised to enter a convent if he was killed, and she did.',
      sources: [xwiki('John F. Reynolds', 'John_F._Reynolds'), DAY1],
    },
    {
      id: 'dawes', kind: 'person', at: 22, on: '6wi', over: true, side: 'Union', face: 'RD',
      line: 'Took a whole regiment prisoner',
      name: 'Colonel Rufus Dawes', role: 'Lieutenant colonel, led the 6th Wisconsin; 24 years old',
      text: 'At the railroad cut he called for the Confederate commander and told him to surrender. A major of the 2nd Mississippi handed ' +
        'over his sword. Dawes was proud that his men then held their fire, and wrote that this “saved a hundred lives”.',
      note: 'The marker stands over his regiment.',
      after: 'He was later elected to Congress, and his son Charles became vice president of the United States.',
      sources: [DAWES, xwiki('Rufus Dawes', 'Rufus_Dawes')],
    },
    {
      id: 'archer', kind: 'person', at: 8, on: '14tn', over: true, look: [-0.62, 0.77, 0.17], side: 'Confederate', face: 'JA',
      line: 'First of Lee’s generals to be captured',
      name: 'General James Archer', role: 'Led a brigade of Tennesseans and Alabamians',
      text: 'He was worn out and unwell. Private Patrick Moloney of the 2nd Wisconsin seized him. Behind the lines an old army friend, ' +
        'General Doubleday, said he was glad to see him. Archer answered that he was not glad at all.',
      note: 'The marker stands over one of his regiments. Moloney was killed later the same day.',
      after: 'He spent a year as a prisoner, came back ill and died in October 1864.',
      sources: [xwiki('James J. Archer', 'James_J._Archer'), DAY1],
    },
    {
      id: 'dawes-letter', kind: 'letter', at: 30, of: 'dawes',
      line: 'To Mary, 4 July 1863',
      name: 'Rufus Dawes to Mary Gates', role: 'Letter of 4 July 1863, at noon, to his future wife',
      day: 'About 1 July and the days after',
      quote: 'I am entirely safe through the first three of these terrible days of this bloody struggle. … O, Mary, it is sad to look now at ' +
        'our shattered band of devoted men.',
      text: 'He told her that his regiment had lost 160 men. The same evening, his 25th birthday, he wrote that they had been burying ' +
        '“friend and foe”.',
      after: 'They married in January 1864, and he later printed his letters in a book about the regiment.',
      sources: [DAWES],
    },
    {
      id: 'who-shot', kind: 'fact', at: 10, spot: [-246, -470], look: [0.6, 0.5, 0.6], far: 55,
      line: 'A sharpshooter, or a chance bullet?',
      name: 'Who shot General Reynolds?', role: 'Nobody knows',
      text: 'An old story says that a sharpshooter picked him out. Historians think it more likely that he was hit by a chance bullet from a ' +
        'whole line firing at the 2nd Wisconsin beside him.',
      after: 'General Doubleday took over the First Corps and kept up the fight until the afternoon.',
      sources: [DAY1],
    },
  );
} // prettier-ignore
