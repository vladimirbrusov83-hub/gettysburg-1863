// "Explore" in the scene The rain, 4 July. Format: top of explore-data.js.
'use strict';
{
  const RETREAT = { label: 'Wikipedia: Retreat from Gettysburg', url: 'https://en.wikipedia.org/wiki/Retreat_from_Gettysburg' };
  inScene(
    'rain',
    {
      id: 'rain-view', kind: 'view', at: 1, spot: [-150, -300],
      line: 'Five steps: how Lee got away',
      name: 'How Lee’s army escaped', role: 'Step by step, 4 to 14 July',
      camera: { turn: 8 },
      steps: [
        {
          when: 1, say: 'The wounded went first, by the long road over the mountains: hundreds of wagons without springs, in a line 15 to 20 miles long.',
          camera: { turn: 20 },
          draw: [{ arrow: [[-112, -452], [-240, -530], [-352, -596]], color: 'red', width: 11, dash: true }],
          names: [[-225, -520, 'Chambersburg Pike']],
        },
        {
          when: 9, say: 'The infantry took a shorter road, by Hagerstown, and left after dark.',
          camera: { turn: 20 },
          draw: [{ arrow: [[-190, -338], [-300, -294], [-430, -243]], color: 'red', width: 11, dash: true }],
          names: [[-330, -282, 'Hagerstown Road']],
        },
        {
          when: 14, say: 'Until then Lee’s line stood on Seminary Ridge behind new earth walls. He hoped that Meade would now attack him.',
          draw: [{ line: [[-150, -330], [-190, -230], [-200, -140], [-212, -40], [-228, 60], [-240, 150]], color: 'red', width: 10 }],
          names: [[-206, -80, 'Lee waits']],
        },
        {
          when: 22, say: 'Meade did not attack. His army had lost about 23,000 men in three days, and he had led it for only a week.',
          draw: [{ line: [[125, -190], [40, -70], [16, 20], [12, 110], [24, 200]], color: 'blue', width: 10 }],
          names: [[16, 40, 'Meade’s line']],
        },
        {
          when: 29, say: 'The rain flooded the Potomac, and for days Lee could not cross. On the night of 13 July he got over. The war went on ' +
            'until 1865.',
          camera: { turn: 30 },
          draw: [{ arrow: [[-250, -314], [-330, -282], [-430, -243]], color: 'red', width: 12, dash: true }],
          names: [[-350, -274, 'To the Potomac']],
        },
      ],
      sources: [RETREAT, xwiki('George Meade', 'George_Meade')],
    },
    {
      id: 'meade', kind: 'person', ride: true, at: 18, spot: [52, -8], look: [-0.5, 0.6, 0.6], side: 'Union', face: 'GM',
      line: 'Won the battle, blamed for the rest',
      name: 'General George Meade', role: 'Commanded the Union army since 28 June',
      text: 'He had led the army for three days when the battle began. Afterwards his generals advised caution, and he followed Lee ' +
        'slowly. Lincoln was glad of the victory but bitterly disappointed that Lee’s army got away.',
      note: 'He is shown near his headquarters; he had to leave the house during the bombardment.',
      after: 'He kept the command until the end of the war, but under the eyes of General Grant.',
      sources: [xwiki('George Meade', 'George_Meade'), RETREAT],
    },
    {
      id: 'imboden', kind: 'person', ride: true, at: 4, spot: [-250, -523], side: 'Confederate', face: 'JI',
      line: 'Led the wagons of the wounded',
      name: 'General John Imboden', role: 'Led the cavalry that guarded the wagon train',
      text: 'He had orders not to stop for anything. Men with fresh wounds lay on bare boards in the rain. Wagons that broke down were left ' +
        'behind, and so were some of the dying, in the hope that people along the road would help them.',
      note: 'He is shown on horseback by the road, not at his exact place.',
      after: 'At the flooded river he armed wounded men who could still hold a rifle and held off the Union cavalry.',
      sources: [xwiki('John D. Imboden', 'John_D._Imboden'), RETREAT],
    },
  );
} // prettier-ignore
