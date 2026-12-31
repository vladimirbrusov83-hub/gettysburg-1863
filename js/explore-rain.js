// "Explore" in the scene The rain, 4 July. Format: top of explore-data.js.
'use strict';
{
  const RETREAT = { label: 'Wikipedia: Retreat from Gettysburg', url: 'https://en.wikipedia.org/wiki/Retreat_from_Gettysburg' },
    NURSE = { label: 'National Park Service: Cornelia Hancock',
      url: 'https://www.nps.gov/gett/learn/historyculture/wills-house-virtual-identity-cornelia-hancock.htm' }; // prettier-ignore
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
    {
      id: 'cornelia', kind: 'person', as: 'civNurse', at: 24, spot: [82, 24], side: 'Civilian', face: 'CH',
      line: 'A nurse of 23, called too young',
      name: 'Cornelia Hancock', role: 'Volunteer nurse from New Jersey',
      text: 'The head of the army’s nurses refused her as too young. She went anyway and arrived on 6 July, when the need was so great that ' +
        'nobody asked her age. She fed the wounded, dressed wounds and wrote letters home for them.',
      note: 'She worked in the hospital of the Second Corps, outside this model. She is shown on the side where it lay.',
      after: 'She nursed soldiers until the war ended, and then opened a school for Black children in South Carolina.',
      sources: [NURSE, xwiki('Cornelia Hancock', 'Cornelia_Hancock')],
    },
    {
      id: 'biggs', kind: 'person', as: 'civBiggs', at: 28, spot: [84, -140], side: 'Civilian', face: 'BB',
      line: 'Gave the dead their graves',
      name: 'Basil Biggs', role: 'Black farmer and animal doctor of Gettysburg',
      text: 'He had moved here so that his children could go to school, and he had helped people escape from slavery. From October 1863 he and ' +
        'his workers took up the Union dead from the fields and buried them in the new national cemetery.',
      note: 'He is shown beside the ground of the cemetery.',
      after: 'With the money he bought a farm, and he helped to found a burial ground for Black people of the town.',
      sources: [xwiki('Basil Biggs', 'Basil_Biggs'), { label: 'American Battlefield Trust: African Americans in Gettysburg',
        url: 'https://www.battlefields.org/learn/articles/african-americans-gettysburg' }],
    },
    {
      id: 'cornelia-letter', kind: 'letter', at: 24, of: 'cornelia',
      line: 'About writing to soldiers’ wives',
      name: 'Cornelia Hancock on her work', role: 'From a letter of July 1863',
      day: 'About the days after 6 July',
      quote: 'I would get on first rate if they would not ask me to write to their wives; that I cannot do without crying, which is not pleasant ' +
        'to either party.',
      text: 'Many of the men she wrote for knew that they would not live.',
      after: 'Her letters were printed as a book after her death.',
      sources: [NURSE],
    },
    {
      id: 'address', kind: 'fact', at: 31, spot: [104, -128], look: [-0.4, 0.45, 0.8], far: 110,
      line: 'Two minutes that people remember',
      name: 'The Gettysburg Address', role: 'President Lincoln, 19 November 1863',
      text: 'The new cemetery for the Union dead was opened on this hill. Lincoln spoke for about two minutes, only some 270 words. He called for ' +
        '“a new birth of freedom”, and for “government of the people, by the people, for the people”.',
      after: 'Most of the Union dead of the battle lie there, many of them without a name.',
      sources: [{ label: 'Wikipedia: Gettysburg Address', url: 'https://en.wikipedia.org/wiki/Gettysburg_Address' }],
    },
  );
} // prettier-ignore
