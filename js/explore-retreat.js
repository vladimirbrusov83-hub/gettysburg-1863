// "Explore" in the scene Retreat through the town, 1 July. Format: top of explore-data.js.
'use strict';
{
  const DAY1 = xwiki('Battle of Gettysburg, first day', 'Battle_of_Gettysburg,_first_day'),
    HUMISTON = { label: 'National Park Service: Philinda and Amos Humiston',
      url: 'https://www.nps.gov/gett/learn/historyculture/wills-house-virtual-identity-philinda-and-amos-humiston.htm' }; // prettier-ignore
  inScene(
    'retreat',
    {
      id: 'retreat-view', kind: 'view', at: 1, spot: [90, -330],
      line: 'Five steps: from rout to rally',
      name: 'How the hill was saved', role: 'Step by step through the town',
      camera: { turn: 14 },
      steps: [
        {
          when: 1, say: 'Two beaten corps came into the same few streets, one from the north and one from the west.',
          draw: [
            { arrow: [[95, -530], [92, -395]], color: 'blue', width: 9, dash: true, through: true },
            { arrow: [[-60, -425], [48, -395]], color: 'blue', width: 9, dash: true, through: true },
          ],
          names: [[94, -480, 'Eleventh Corps'], [-20, -412, 'First Corps']],
        },
        {
          when: 6, say: 'At the north-east edge, by a brickyard, one small brigade tried to hold the road open. It was outflanked on both sides.',
          draw: [
            { line: [[136, -486], [176, -464]], color: 'blue', width: 7 },
            { arrow: [[215, -540], [178, -500]], color: 'red', width: 8 },
          ],
          names: [[142, -482, '154th New York'], [206, -532, 'Avery']],
        },
        {
          when: 12, say: 'Columns got in each other’s way at the crossings, and the Confederates were close behind. Several thousand men were captured.',
          draw: [
            { arrow: [[90, -470], [90, -415]], color: 'red', width: 8, through: true },
            { arrow: [[-30, -470], [40, -432]], color: 'red', width: 8, through: true },
          ],
          names: [[90, -432, 'Hays'], [6, -450, 'Perrin']],
        },
        {
          when: 19, say: 'On Cemetery Hill a division and its guns were waiting. General Howard had left them there for this. The tired men had ' +
            'something to rally on.',
          camera: { turn: 14 },
          draw: [
            { area: [[35, -240], [165, -240], [165, -150], [35, -150]], color: 'pale' },
            { arrow: [[92, -350], [96, -255]], color: 'blue', width: 8, through: true },
          ],
          names: [[100, -215, 'Cemetery Hill']],
        },
        {
          when: 28, say: 'Hancock sent men to Culp’s Hill too. Lee told Ewell to take the heights “if practicable”. Ewell thought it was not, and ' +
            'the Union army kept the high ground.',
          camera: { turn: 14 },
          draw: [
            { area: [[35, -240], [165, -240], [165, -150], [35, -150]], color: 'pale' },
            { arrow: [[180, -165], [250, -172]], color: 'blue', width: 8 },
            { line: [[-10, -352], [90, -366], [170, -390]], color: 'red', width: 8, through: true },
          ],
          names: [[222, -168, 'To Culp’s Hill'], [140, -380, 'Ewell stops here']],
        },
      ],
      sources: [DAY1, xwiki('Oliver Otis Howard', 'Oliver_Otis_Howard')],
    },
    {
      id: 'humiston', kind: 'person', man: true, at: 5, on: '154ny', over: true, side: 'Union', face: 'AH',
      line: 'Known only by his children’s picture',
      name: 'Sergeant Amos Humiston', role: '154th New York; a father of three',
      text: 'He was killed near the brickyard. Nobody knew his name, but he was holding a picture of three small children. ' +
        'Newspapers described it, and months later his wife, Philinda, read about it at home.',
      note: 'His exact place in the regiment is not known.',
      after: 'The story led to a home for soldiers’ orphans in Gettysburg, and his wife and children lived there for a short time.',
      sources: [HUMISTON, xwiki('Amos Humiston', 'Amos_Humiston')],
    },
    {
      id: 'hancock-hill', kind: 'person', at: 20, on: 'han', side: 'Union', face: 'WH',
      line: 'Steadied the beaten army',
      name: 'General Winfield Hancock', role: 'Sent ahead by Meade to take command',
      text: 'Meade was still miles away and sent him to judge the ground. General Howard was senior to him, and the two men argued. But ' +
        'the line on the hill was put in order, and Hancock reported that this was a good place to fight.',
      after: 'On 3 July he was badly wounded in Pickett’s Charge.',
      sources: [DAY1, xwiki('Oliver Otis Howard', 'Oliver_Otis_Howard')],
    },
    {
      id: 'schimmelfennig', kind: 'person', at: 9, spot: [98, -300], look: [0.12, 1.2, 0.3], side: 'Union', face: 'AS',
      line: 'A general who hid for three days',
      name: 'General Alexander Schimmelfennig', role: 'Led a brigade of the Eleventh Corps; born in Prussia',
      text: 'The streets were full of enemies. He hid first in a drain under Baltimore Street and then in a shed behind the house of the ' +
        'Garlach family, and stayed there until the battle was over.',
      note: 'The place does not show the exact house.',
      after: 'He came back to his men unhurt, and a marker stands outside the house today.',
      sources: [{ label: 'Wikipedia: Alexander Schimmelfennig', url: 'https://en.wikipedia.org/wiki/Alexander_Schimmelfennig' }],
    },
    {
      id: 'humiston-letter', kind: 'letter', at: 5, of: 'humiston',
      line: 'About the picture of his children',
      name: 'Amos Humiston to his wife', role: 'Letter of 9 May 1863',
      day: 'Written eight weeks before the battle',
      quote: 'I got the likeness of the children and it pleased me more than eney thing that you could have sent me how I want to se them ' +
        'and their mother is more than I can tell',
      text: 'The spelling is his own. A likeness is a picture. It is the one he was holding when he died.',
      after: 'He added that he hoped they would all live to see each other again.',
      sources: [{ label: 'Civil Discourse: the burial of Amos Humiston',
        url: 'https://civildiscourse-historyblog.com/blog/2015/1/29/the-power-of-a-picture-the-burial-of-amos-humiston' }, HUMISTON],
    },
    {
      id: 'fled', kind: 'fact', at: 16, spot: [28, -312], look: [0.5, 0.5, 0.7], far: 110,
      line: 'Why some families had already fled',
      name: 'The town’s Black families', role: 'Free people in danger of slavery',
      text: 'About 8 in every 100 people of the town were Black. Most fled before the battle, because Lee’s army seized free Black people in ' +
        'Pennsylvania and sent them south into slavery. Between 40 and 60 were taken.',
      note: 'The marker shows the west side of the town, not a particular house.',
      after: 'Many who came back found their homes damaged and got little help to rebuild.',
      sources: [
        { label: 'National Park Service: African Americans at Gettysburg', url: 'https://www.nps.gov/articles/000/african-americans-gettysburg.htm' },
        { label: 'American Battlefield Trust: African Americans in Gettysburg',
          url: 'https://www.battlefields.org/learn/articles/african-americans-gettysburg' },
        xwiki('Battle of Gettysburg', 'Battle_of_Gettysburg'),
      ],
    },
  );
} // prettier-ignore
