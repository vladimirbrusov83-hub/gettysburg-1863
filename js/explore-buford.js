// "Explore" in the scene Morning, 1 July. Format: top of explore-data.js.
'use strict';
{
  const DAY1 = xwiki('Battle of Gettysburg, first day', 'Battle_of_Gettysburg,_first_day');
  inScene(
    'buford',
    {
      id: 'buford-view', kind: 'view', at: 1, spot: [-250, -500],
      line: 'Four steps: how to win time',
      name: 'How the cavalry won time', role: 'Step by step from ridge to ridge',
      camera: { turn: 8 },
      steps: [
        {
          when: 1, say: 'Buford wanted the high ground south of the town kept free for the Union army. It was still on the road, so he had to slow ' +
            'the Confederates down.',
          camera: { turn: -20 },
          draw: [
            { area: [[30, -235], [150, -235], [150, -140], [30, -140]], color: 'pale' },
            { line: [[-243, -430], [-228, -500], [-216, -570]], color: 'blue', width: 12 },
          ],
          names: [[90, -190, 'Cemetery Hill'], [-230, -490, 'Buford']],
        },
        {
          when: 7, force: { red: [7600, 'Heth’s two brigades'], blue: [2700, 'Buford'] },
          say: 'Heth’s division came down the Chambersburg Pike. Two brigades, about 7,600 men, had to leave the road and form lines ' +
            'of battle. That took time.',
          draw: [
            { arrow: [[-480, -575], [-385, -525]], color: 'red', width: 12 },
            { arrow: [[-455, -715], [-372, -655]], color: 'red', width: 12 },
          ],
          names: [[-430, -548, 'Archer'], [-415, -686, 'Davis']],
        },
        {
          when: 13, say: 'Each ridge was a place to stop, fire and fall back. The horsemen were few, but their short guns loaded two or three ' +
            'times faster than the rifles against them.',
          draw: [
            { line: [[-352, -430], [-345, -530], [-325, -600]], color: 'pale', width: 7 },
            { line: [[-243, -430], [-228, -500], [-216, -570]], color: 'blue', width: 7 },
            { line: [[-132, -350], [-135, -420], [-128, -500]], color: 'pale', width: 7 },
          ],
          names: [[-350, -480, 'Herr’s Ridge'], [-238, -455, 'McPherson’s Ridge'], [-132, -390, 'Seminary Ridge']],
        },
        {
          when: 19, say: 'They held for nearly three hours. Then the First Corps came up across the fields, and the battle grew round this ground.',
          draw: [{ arrow: [[-178, -270], [-195, -370], [-228, -450]], color: 'blue', width: 12 }],
          names: [[-184, -300, 'Reynolds’s First Corps']],
        },
      ],
      sources: [DAY1, xwiki('John Buford', 'John_Buford')],
    },
    {
      id: 'buford', kind: 'person', ride: true, at: 4, spot: [-206, -482], side: 'Union', face: 'JB',
      line: 'Chose to fight west of the town',
      name: 'General John Buford', role: 'Led a Union cavalry division',
      text: 'He reached Gettysburg on 30 June and saw what the hills south of the town were worth. He placed his men on foot on the ' +
        'ridges to the west and asked for infantry to come quickly.',
      note: 'He is shown on horseback among his guns, not on a known spot.',
      after: 'He fell ill that autumn and died in December 1863, 37 years old, shortly after Lincoln had made him a major general.',
      sources: [xwiki('John Buford', 'John_Buford')],
    },
    {
      id: 'heth', kind: 'person', ride: true, at: 12, spot: [-428, -652], side: 'Confederate', face: 'HH',
      line: 'Began a battle Lee did not want',
      name: 'General Henry Heth', role: 'Led the first Confederate division on the field',
      text: 'Lee had ordered that no large battle should start before his army was together. Heth took two brigades down the road to see ' +
        'who was in the town. By the end of the morning a large battle had begun.',
      note: 'He is shown on horseback beside his column, not on a known spot.',
      after: 'He was hit in the head that afternoon and knocked unconscious, but he recovered.',
      sources: [xwiki('Henry Heth', 'Henry_Heth'), DAY1],
    },
    {
      id: 'buford-letter', kind: 'letter', at: 14, of: 'buford',
      line: 'His message at 10:10 that morning',
      name: 'Buford to General Meade', role: 'Message of 1 July 1863, 10:10 in the morning',
      day: 'Written while his men were falling back here',
      quote: 'The enemy’s force (A. P. Hill’s) are advancing on me at this point, and driving my pickets and skirmishers very rapidly. … ' +
        'General Reynolds is advancing, and is within 3 miles of this point with his leading division.',
      text: 'Pickets are the men who keep watch far in front. Buford also warned that more Confederates were coming from the north.',
      after: 'Reynolds’s first infantry arrived at about that hour.',
      sources: [{ label: 'Official Records, printed by Civil War Notebook',
        url: 'https://civilwarnotebook.blogspot.com/2014/06/brigadier-general-john-buford-to-major.html' }, DAY1],
    },
    {
      id: 'first-shot', kind: 'fact', at: 3, spot: [-292, -512], look: [0.6, 0.45, 0.55], far: 60,
      line: 'One shot, about half past seven',
      name: 'The first shot', role: 'Lieutenant Marcellus Jones, 8th Illinois Cavalry',
      text: 'About three miles west of the town Jones borrowed a sergeant’s gun, rested it on a fence rail and fired at an officer on a ' +
        'light-coloured horse, more than half a mile away. Others also said that they had fired first.',
      note: 'The place itself is outside the model, farther along this road.',
      after: 'In 1886 he came back to see a stone set up on the spot, and it still stands there.',
      sources: [xwiki('Marcellus E. Jones', 'Marcellus_E._Jones'), DAY1],
    },
    {
      id: 'shoes', kind: 'fact', at: 13, spot: [-372, -520], look: [0.7, 0.5, -0.45], far: 85,
      line: 'A famous story, probably untrue',
      name: 'Did they come for shoes?', role: 'What Heth wrote, and what historians say',
      text: 'Heth wrote later that he had sent his men to Gettysburg to look for shoes. Many historians doubt it. Other ' +
        'Confederates had been in the town a few days earlier and would have taken any shoes they found.',
      after: 'The story is still told in many books about the battle.',
      sources: [xwiki('Henry Heth', 'Henry_Heth')],
    },
  );
} // prettier-ignore
