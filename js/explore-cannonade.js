// "Explore" in the scene The bombardment, 3 July. Format: top of explore-data.js.
'use strict';
inScene(
  'cannonade',
  {
    id: 'cannonade-view', kind: 'view', at: 1, spot: [-90, 30],
    line: 'Five steps: why the shells failed',
    name: 'Why the bombardment failed', role: 'Step by step, before Pickett’s Charge',
    camera: { turn: 14 },
    steps: [
      {
        when: 1, say: 'Lee’s plan: break the middle of the Union line with cannon first, then send the infantry through. About 150 guns stood in a ' +
          'line some two miles long.',
        draw: [{ line: [[-247, 268], [-218, 160], [-206, 60], [-198, -30], [-172, -130], [-152, -210]], color: 'red', width: 10 }],
        names: [[-212, 110, 'Confederate guns']],
      },
      {
        when: 5, say: 'From all along that line they aimed at one short stretch of the ridge, round a small clump of trees.',
        draw: [
          { arrow: [[-222, 205], [4, 52]], color: 'red', width: 8 },
          { arrow: [[-186, 20], [2, 22]], color: 'red', width: 8 },
          { arrow: [[-158, -140], [4, -14]], color: 'red', width: 8 },
        ],
        names: [[26, 20, 'The target']],
      },
      {
        when: 9, say: 'But many shells flew over the infantry and burst behind the ridge, among the wagons and round Meade’s headquarters. ' +
          'He had to move out.',
        draw: [{ area: [[44, -70], [135, -70], [135, 110], [44, 110]], color: 'pale' }],
        names: [[92, 20, 'Where many shells fell']],
      },
      {
        when: 14, force: { red: [150, 'Confederate guns', 'guns'], blue: [80, 'Union guns that could reach them', 'guns'] },
        say: 'General Hunt let the Union guns fall silent one by one, to save shells for the attack. From across the valley it looked as if ' +
          'they had been destroyed.',
        draw: [{ line: [[32, -72], [22, -5], [10, 75], [16, 140], [32, 215]], color: 'blue', width: 9 }],
        names: [[14, 118, 'Union guns']],
      },
      {
        when: 18, say: 'The Confederates were running out of shells and could not see through the smoke. Pickett was told to come now or not at all.',
        draw: [{ arrow: [[-262, 38], [-196, 38], [-120, 30]], color: 'red', width: 12 }],
        names: [[-238, 38, 'Pickett']],
      },
    ],
    sources: [CHARGE_WIKI, xwiki('Henry J. Hunt', 'Henry_Jackson_Hunt')],
  },
  {
    id: 'alexander', kind: 'person', at: 7, spot: [-196, 78], side: 'Confederate', face: 'EA',
    line: 'Told to decide when to attack',
    name: 'Colonel Edward Porter Alexander', role: 'Directed Longstreet’s guns; 28 years old',
    text: 'Longstreet did not believe in the attack and wanted this young officer to say when the infantry should start. Alexander could not ' +
      'see whether his guns had done enough. He only knew that his shells were nearly gone.',
    note: 'He is shown among his guns, not on a known spot.',
    after: 'He later taught mathematics and wrote one of the most honest books about the war.',
    sources: [{ label: 'Wikipedia: Edward Porter Alexander', url: 'https://en.wikipedia.org/wiki/Edward_Porter_Alexander' }, CHARGE_WIKI],
  },
  {
    id: 'longstreet', kind: 'person', ride: true, at: 4, spot: [-228, 48], side: 'Confederate', face: 'JL',
    line: 'Could not say the order aloud',
    name: 'General James Longstreet', role: 'Led the First Corps of Lee’s army',
    text: 'He had asked Lee not to attack here. When Pickett came to him for the order to go, he could not speak. He only nodded.',
    note: 'He is shown on horseback, at a likely place, not a known spot.',
    after: 'After the war many Southerners blamed him for the defeat, partly because he criticised Lee.',
    sources: [xwiki('James Longstreet', 'James_Longstreet'), CHARGE_WIKI],
  },
  {
    id: 'hunt', kind: 'person', ride: true, at: 13, spot: [40, -8], side: 'Union', face: 'HH',
    line: 'Made his guns fall silent',
    name: 'General Henry Hunt', role: 'Commanded the Union artillery',
    text: 'He told his gunners to fire slowly and to stop one by one, so that enough shells were left for the infantry attack. General Hancock ' +
      'wanted the guns to go on, to encourage his men under fire, and the two men argued.',
    note: 'He is shown on horseback behind the guns on the ridge, not on a known spot.',
    after: 'He always said that, if all had obeyed him, Pickett’s men would never have reached the wall.',
    sources: [xwiki('Henry J. Hunt', 'Henry_Jackson_Hunt'), CHARGE_WIKI],
  },
  {
    id: 'alexander-letter', kind: 'letter', at: 18, of: 'alexander',
    line: 'The note that hurried the attack',
    name: 'Alexander’s note to Pickett', role: 'Written during the bombardment, 3 July 1863',
    day: 'Shortly before Pickett’s Charge',
    quote: 'If you are coming at all, come at once, or I cannot give you proper support, but the enemy’s fire has not slackened at all. At least ' +
      'eighteen guns are still firing from the cemetery itself.',
    text: 'Soon after he sent it, the Union guns began to fall silent.',
    after: 'Pickett took the note to Longstreet and asked whether he should go.',
    sources: [CHARGE_WIKI],
  },
  {
    id: 'brian', kind: 'fact', at: 11, spot: [25, -46], look: [0.55, 0.45, 0.7], far: 75,
    line: 'A free Black family’s farm',
    name: 'Abraham Brian’s farm', role: 'On the Union line',
    text: 'This small house and barn belonged to Abraham Brian, a free Black farmer. He and his family had fled before the battle, because Lee’s ' +
      'army was seizing Black people. The firing ruined his house and fields.',
    note: 'His name is also written Bryan.',
    after: 'He asked the government for 1,028 dollars, was given 15, and rebuilt his farm.',
    sources: [
      { label: 'American Battlefield Trust: African Americans in Gettysburg',
        url: 'https://www.battlefields.org/learn/articles/african-americans-gettysburg' },
      { label: 'National Park Service: African Americans at Gettysburg', url: 'https://www.nps.gov/articles/000/african-americans-gettysburg.htm' },
    ],
  },
); // prettier-ignore
