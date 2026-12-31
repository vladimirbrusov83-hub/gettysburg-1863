// "Explore" in the scene Little Round Top, 2 July. Format: top of explore-data.js.
'use strict';
{
  const ROUND = xwiki('Little Round Top', 'Little_Round_Top'),
    MOSELEY = { label: 'Spotsylvania Memory: letter of John Moseley (Library of Virginia)',
      url: 'https://spotsylvaniamemory.blogspot.com/2016/11/to-hear-shout-of-victory-before-i-die.html' }; // prettier-ignore
  inScene(
    'roundtop',
    {
      id: 'roundtop-view', kind: 'view', at: 1, spot: [-14, 500],
      line: 'Six steps on the hill',
      name: 'How the hill was held', role: 'Step by step round the end of the Union line',
      camera: { turn: -28 },
      steps: [
        {
          when: 1, say: 'Little Round Top was the end of the Union line, and almost nobody was on it. From the top, the whole line could be ' +
            'attacked from the side.',
          draw: [{ area: [[-8, 446], [20, 446], [24, 508], [-10, 508]], color: 'pale' }],
          names: [[8, 474, 'Little Round Top']],
        },
        {
          when: 4, say: 'Colonel Vincent placed four regiments in a curve on the lower slope, about ten minutes before the attack. Nobody stood ' +
            'beyond the last one, the 20th Maine.',
          draw: [{ line: [[-24, 480], [-22, 500], [-12, 515], [-2, 522], [16, 524]], color: 'blue', width: 4 }],
          names: [[-24, 482, '16th Michigan'], [18, 526, '20th Maine']],
        },
        {
          when: 8, force: { red: [4900, 'Attackers, all in all'], blue: [3000, 'Defenders, all in all'] },
          say: 'Alabamians and Texans climbed at them from the west and the south. They had marched more than 20 miles that day.',
          draw: [
            { arrow: [[-100, 506], [-48, 494]], color: 'red', width: 5 },
            { arrow: [[-74, 566], [-32, 530]], color: 'red', width: 5, through: true },
            { arrow: [[10, 592], [10, 545]], color: 'red', width: 5 },
          ],
          names: [[-84, 503, 'Texans'], [-58, 553, 'Alabamians'], [10, 578, '15th Alabama']],
        },
        {
          when: 13, say: 'On the right, the 16th Michigan began to give way. The 140th New York ran over the crest and straight down at the Texans.',
          draw: [{ arrow: [[40, 474], [10, 474], [-26, 484]], color: 'blue', width: 6 }],
          names: [[24, 470, '140th New York']],
        },
        {
          when: 20, say: 'On the left, the 15th Alabama tried to get round the end. Chamberlain stretched his line and bent half of it back.',
          camera: { turn: -12 },
          draw: [
            { arrow: [[14, 562], [30, 550], [31, 534], [24, 522]], color: 'red', width: 3, through: true },
            { line: [[-2, 522], [16, 524], [21, 506]], color: 'blue', width: 3 },
          ],
          names: [[24, 555, '15th Alabama'], [4, 522, '20th Maine']],
        },
        {
          when: 31, say: 'Almost out of cartridges, the 20th Maine charged downhill, the bent wing swinging round like a door. The end of the Union ' +
            'line was safe.',
          camera: { turn: -12 },
          draw: [{ arrow: [[23, 514], [27, 532], [16, 546], [-6, 549]], color: 'blue', width: 4, through: true }],
          names: [[27, 528, '20th Maine']],
        },
      ],
      sources: [ROUND],
    },
    {
      id: 'chamberlain', kind: 'person', at: 26, on: 'chamb', side: 'Union', face: 'JC',
      line: 'Ordered the bayonet charge',
      name: 'Colonel Joshua Chamberlain', role: 'Led the 20th Maine; before the war a college professor',
      text: 'He was told to hold the end of the line at all costs. When his men had almost no cartridges left, he ordered them to charge ' +
        'with the bayonet.',
      note: 'Not everything was his order: Lieutenant Holman Melcher started forward from the middle of the line on his own. And Colonel ' +
        'Oates, on the other side, reported that he had already ordered a retreat.',
      after: 'He was elected governor of Maine four times, and 30 years after the battle received the Medal of Honor for this fight.',
      sources: [xwiki('Joshua Chamberlain', 'Joshua_Chamberlain'), ROUND],
    },
    {
      id: 'vincent', kind: 'person', at: 6, on: 'vinc', side: 'Union', face: 'SV',
      line: 'Took the hill without waiting for orders',
      name: 'Colonel Strong Vincent', role: 'Led the brigade that reached the hill first; 26 years old',
      text: 'He met an officer who was looking for his general with a request for troops. Vincent did not wait. He took the ' +
        'responsibility himself and led his four regiments up the hill.',
      quote: 'Don’t give an inch!',
      after: 'He was mortally wounded while steadying the 16th Michigan and died five days later.',
      sources: [xwiki('Strong Vincent', 'Strong_Vincent'), ROUND],
    },
    {
      id: 'ororke', kind: 'person', at: 13, on: '140ny', over: true, side: 'Union', face: 'PO',
      line: 'Led the run over the crest',
      name: 'Colonel Patrick O’Rorke', role: 'Led the 140th New York; born in Ireland',
      text: 'He had been first in his class at West Point two years before. He led his men over the top and down at the Texans without a ' +
        'stop, took up the regiment’s flag and was shot in the neck.',
      note: 'His exact place in the line is not known.',
      after: 'He had been married for one year, and his widow, Clara, became a nun and a teacher.',
      sources: [{ label: 'Wikipedia: Patrick O’Rorke', url: 'https://en.wikipedia.org/wiki/Patrick_O%27Rorke' }],
    },
    {
      id: 'oates', kind: 'person', at: 20, on: '15al1', over: true, side: 'Confederate', face: 'WO',
      line: 'Fought the 20th Maine; lost his brother',
      name: 'Colonel William Oates', role: 'Led the 15th Alabama',
      text: 'His men attacked the end of the Union line again and again. His brother John was killed in these attacks. He ' +
        'reported 161 men killed, wounded or missing.',
      note: 'His exact place in the line is not known.',
      after: 'He became governor of Alabama, and tried without success to have a monument to his men placed on the hill.',
      sources: [
        { label: 'Report of Colonel Oates, National Park Service',
          url: 'https://www.nps.gov/gett/learn/historyculture/official-report-of-colonel-william-c-oates.htm' },
        { label: 'Wikipedia: William C. Oates', url: 'https://en.wikipedia.org/wiki/William_C._Oates' },
      ],
    },
    {
      id: 'moseley', kind: 'person', man: true, at: 15, on: '4al', over: true, look: [0.17, 0.77, 0.62], side: 'Confederate', face: 'JM',
      line: 'Wrote to his mother before he died',
      name: 'Sergeant John Moseley', role: '4th Alabama; born in Virginia',
      text: 'He joined the army in the first month of the war. At Gettysburg he was mortally wounded and taken prisoner, and the men ' +
        'who had fought him looked after him.',
      note: 'He is shown with his regiment, which fought here on 2 July. The page that prints his letter says he was hit on 3 July; ' +
        'the letter itself does not name the day or the place.',
      after: 'He wrote to his mother on 4 July and died soon afterwards, about 31 years old.',
      sources: [MOSELEY],
    },
    {
      id: 'moseley-letter', kind: 'letter', at: 15, of: 'moseley',
      line: 'A last letter, 4 July 1863',
      name: 'John Moseley to his mother', role: 'Written as a prisoner, 4 July 1863',
      day: 'Written two days after the fight for this hill',
      quote: 'Dear Mother I am here a prisoner of war & mortally wounded. I can live but a few hours more, at farthest. I was shot fifty ' +
        'yards of the enemy’s line. They have been extremely kind to me.',
      text: 'He went on: “I am very weak. Do not grieve my loss.” He still believed that his side would win.',
      after: 'On the day he wrote, Lee’s army was preparing to leave.',
      sources: [MOSELEY],
    },
    {
      id: 'warren-fact', kind: 'fact', at: 2, spot: [-10, 462], look: [-0.75, 0.42, 0.5], far: 70,
      line: 'One engineer saw the danger',
      name: 'Almost nobody was on the hill', role: 'General Gouverneur Warren, Union engineer',
      text: 'Warren was sent to look at the end of the line. He found only a few signal men here, saw the sun flash on Confederate bayonets ' +
        'and sent riders for help. Vincent’s brigade arrived about ten minutes before the attack.',
      after: 'A bronze statue of Warren with his field glasses stands on the hill today.',
      sources: [xwiki('Gouverneur K. Warren', 'Gouverneur_K._Warren'), ROUND],
    },
  );
} // prettier-ignore
