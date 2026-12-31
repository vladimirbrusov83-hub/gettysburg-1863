// "Explore" in the scene The hills at dusk, 2 July. Format: top of explore-data.js.
'use strict';
{
  const CULPS = { label: 'Wikipedia: Culp’s Hill', url: 'https://en.wikipedia.org/wiki/Culp%27s_Hill' },
    CEMETERY = xwiki('Cemetery Hill', 'Cemetery_Hill'),
    AVERY = { label: 'North Carolina Department of Natural and Cultural Resources: Avery’s last words',
      url: 'https://www.dncr.nc.gov/blog/2016/07/03/ie-averys-words-his-father-letter-dead' }; // prettier-ignore
  inScene(
    'hills',
    {
      id: 'hills-view', kind: 'view', at: 1, spot: [240, -140],
      line: 'Five steps in the dark',
      name: 'How two hills were nearly lost', role: 'Step by step at the north end of the line',
      camera: { turn: 10 },
      steps: [
        {
          when: 1, say: 'Most of the men on Culp’s Hill had been sent away to help the Union left. One brigade, about 1,400 New Yorkers, stayed; the ' +
            'trenches beside it were empty.',
          draw: [
            { line: [[282, -160], [290, -130], [292, -88]], color: 'blue', width: 7, through: true },
            { line: [[296, -74], [306, -45], [328, -10]], color: 'pale', width: 7, through: true },
          ],
          names: [[288, -138, 'Greene'], [310, -38, 'Empty trenches']],
        },
        {
          when: 4, force: { red: [4700, 'Johnson'], blue: [1400, 'Greene'] },
          say: 'About 7 in the evening three Confederate brigades, some 4,700 men, crossed Rock Creek and climbed through the trees.',
          draw: [
            { arrow: [[392, -168], [322, -152]], color: 'red', width: 8 },
            { arrow: [[395, -112], [324, -112]], color: 'red', width: 8 },
            { arrow: [[392, -52], [328, -64]], color: 'red', width: 8 },
          ],
          names: [[366, -162, 'Jones'], [370, -112, 'Williams'], [368, -56, 'Steuart']],
        },
        {
          when: 10, say: 'Steuart’s men took the empty trenches and turned on Greene’s open end. The 137th New York bent back its line and held on ' +
            'in the dark.',
          draw: [
            { arrow: [[330, -30], [300, -48], [288, -68]], color: 'red', width: 6, through: true },
            { line: [[292, -88], [272, -82]], color: 'blue', width: 6, through: true },
          ],
          names: [[318, -38, 'Steuart'], [274, -84, '137th New York']],
        },
        {
          when: 17, force: { red: [2100, 'Hays and Avery'], blue: [1150, 'First line on the hill'] },
          say: 'At the same time two brigades climbed the other hill. The cannon there could not be pointed low enough, and men fought ' +
            'hand to hand among the guns.',
          draw: [
            { arrow: [[222, -262], [168, -204]], color: 'red', width: 8 },
            { arrow: [[258, -228], [184, -186]], color: 'red', width: 8 },
          ],
          names: [[200, -238, 'Hays'], [234, -214, 'Avery'], [142, -186, 'Union guns']],
        },
        {
          when: 27, say: 'No help reached the attackers in time. Carroll’s brigade ran over from Cemetery Ridge, charged through the dark ' +
            'and drove them down again.',
          draw: [{ arrow: [[66, -140], [96, -172], [138, -192]], color: 'blue', width: 8 }],
          names: [[82, -156, 'Carroll']],
        },
      ],
      sources: [CULPS, CEMETERY],
    },
    {
      id: 'greene', kind: 'person', at: 3, spot: [286, -121], look: [0.35, 0.8, 0.5], side: 'Union', face: 'GG',
      line: 'At 62, he insisted on trenches',
      name: 'General George Greene', role: 'Led five New York regiments; an engineer in civil life',
      text: 'His commanders thought digging was a waste of time here. He had his men cut trees and pile up stones and earth all the same. ' +
        'That evening one thin line of men held the hill behind them.',
      note: 'He is shown behind his brigade, not on a known spot.',
      after: 'He lived to be 97, and a stone from Culp’s Hill lies on his grave.',
      sources: [xwiki('George S. Greene', 'George_S._Greene'), CULPS],
    },
    {
      id: 'ireland', kind: 'person', at: 11, look: [-0.97, 0.9, 0.26], on: '137ny', over: true, side: 'Union', face: 'DI',
      line: 'Held the end of the line',
      name: 'Colonel David Ireland', role: 'Led the 137th New York',
      text: 'His regiment was the last on the Union right, as the 20th Maine was on the left. It was attacked from the front and the side ' +
        'and lost almost a third of its men. Behind it, only 600 yards away, ran the army’s supply road.',
      note: 'His exact place in the line is not known.',
      after: 'The 20th Maine became famous, and his regiment is hardly known.',
      sources: [CULPS],
    },
    {
      id: 'avery', kind: 'person', at: 17, on: 'ave', over: true, side: 'Confederate', face: 'IA',
      line: 'Wrote one line as he was dying',
      name: 'Colonel Isaac Avery', role: 'Led three North Carolina regiments',
      text: 'He led the attack on Cemetery Hill and was shot in the neck. He could not speak and could not use his right hand. With his ' +
        'left hand he wrote a few words to his friend, Major Tate.',
      note: 'He is shown with his brigade, on foot; his exact place is not known.',
      after: 'He died the next day.',
      sources: [AVERY, CEMETERY],
    },
    {
      id: 'avery-letter', kind: 'letter', at: 17, of: 'avery',
      line: 'A last note for his father',
      name: 'Isaac Avery’s last note', role: 'Written with his left hand after he was shot',
      day: 'About the attack of 2 July on Cemetery Hill',
      quote: 'Major, tell my father that I died with my face to the enemy. IE Avery.',
      text: 'To fall with one’s face to the enemy meant not to have run away. The small paper is kept in the state archives of North Carolina.',
      after: 'Different books print the words with small differences; these are as the North Carolina state department gives them.',
      sources: [AVERY],
    },
    {
      id: 'breastworks', kind: 'fact', at: 6, spot: [292, -120], look: [0.75, 0.5, 0.45], far: 65,
      line: 'Logs and earth saved the hill',
      name: 'What a wall of logs could do', role: 'Breastworks on Culp’s Hill',
      text: 'Behind low walls of logs, stones and earth the 60th, 78th and 102nd New York lost few men in hours of fighting, while the ' +
        'losses of the attackers were high. One officer wrote that without them his line “would have been swept away in an instant”.',
      after: 'The Confederate division that attacked here lost nearly a third of its men in two days.',
      sources: [CULPS],
    },
  );
} // prettier-ignore
