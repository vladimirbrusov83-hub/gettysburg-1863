// "Explore" in the scene Culp's Hill, 3 July. Format: top of explore-data.js.
'use strict';
{
  const CULPS = { label: 'Wikipedia: Culp’s Hill', url: 'https://en.wikipedia.org/wiki/Culp%27s_Hill' },
    PROLOGUE = { label: 'National Archives, Prologue: Brother vs. brother, friend against friend',
      url: 'https://www.archives.gov/publications/prologue/2013/spring/brother-vs-brother' }; // prettier-ignore
  inScene(
    'culps',
    {
      id: 'culps-view', kind: 'view', at: 1, spot: [325, -70],
      line: 'Four steps: seven hours of fighting',
      name: 'How the trenches were won back', role: 'Step by step on the lower slope',
      camera: { turn: 10 },
      steps: [
        {
          when: 1, say: 'In the night the Union troops had come back and found Confederates in their own trenches. At first light Union guns opened ' +
            'fire on them.',
          draw: [
            { line: [[297, -74], [306, -45], [328, -12]], color: 'red', width: 7, through: true },
            { arrow: [[262, 70], [294, -30]], color: 'blue', width: 7, through: true },
          ],
          names: [[306, -48, 'Lost trenches'], [270, 44, 'Union guns']],
        },
        {
          when: 5, say: 'The Confederates had been given more men and attacked too, three times, uphill against the same walls as the evening ' +
            'before. Each time they failed.',
          draw: [
            { arrow: [[382, -150], [326, -142]], color: 'red', width: 8 },
            { arrow: [[384, -100], [330, -96]], color: 'red', width: 8 },
            { line: [[284, -156], [292, -120], [294, -76]], color: 'blue', width: 7, through: true },
          ],
          names: [[362, -148, 'Johnson’s division'], [289, -132, 'Union line']],
        },
        {
          when: 11, force: { red: [1000, 'Behind the walls'], blue: [650, 'Two regiments'] },
          say: 'Two Union regiments were ordered across the open meadow at Spangler’s Spring. They met heavy fire and had to go back.',
          draw: [
            { arrow: [[347, 36], [350, -14]], color: 'blue', width: 6 },
            { arrow: [[365, 40], [367, -6]], color: 'blue', width: 6 },
          ],
          names: [[346, 26, '2nd Massachusetts'], [372, 6, '27th Indiana']],
        },
        {
          when: 16, say: 'By about 11 the Union men had their trenches again. Lee had wanted attacks here and in the middle together. Now ' +
            'Pickett would go in alone.',
          draw: [
            { arrow: [[326, -82], [392, -88]], color: 'red', width: 7, dash: true },
            { line: [[294, -76], [306, -45], [328, -10]], color: 'blue', width: 8, through: true },
          ],
          names: [[362, -86, 'Back over Rock Creek'], [304, -48, 'Won back']],
        },
      ],
      sources: [CULPS],
    },
    {
      id: 'mudge', kind: 'person', at: 7, on: '2ma', over: true, side: 'Union', face: 'CM',
      line: 'Obeyed an order he thought was murder',
      name: 'Colonel Charles Mudge', role: 'Lieutenant colonel, led the 2nd Massachusetts',
      text: 'He could hardly believe the order to charge across the open meadow and asked whether it was right. It was, and he led his men ' +
        'forward. He was killed on the way.',
      quote: 'it is murder, but it’s an order',
      note: 'The words are given as his regiment’s page at Stone Sentinels has them; other books differ a little.',
      after: 'In 1879 his regiment set up a monument here, the first for a regiment on the whole battlefield.',
      sources: [{ label: 'Stone Sentinels: 2nd Massachusetts Infantry',
        url: 'https://gettysburg.stonesentinels.com/union-monuments/massachusetts/2nd-massachusetts/' }],
    },
    {
      id: 'culp', kind: 'person', as: 'csFoot', at: 2, spot: [372, -118], side: 'Confederate', face: 'WC',
      line: 'Came home in the other army',
      name: 'Private Wesley Culp', role: '2nd Virginia; born in Gettysburg',
      text: 'He had moved to Virginia for work before the war and stayed. A relative owned Culp’s Hill, and he had played there as a boy. His ' +
        'brother William was a Union soldier. On 1 July he visited his sister in the town.',
      note: 'He was killed near here, but the sources do not agree whether on 2 or 3 July, and it was probably not on the hill itself.',
      after: 'His family never found his grave, only the stock of his gun with his initials cut into it.',
      sources: [PROLOGUE, { label: 'Encyclopedia Virginia: Wesley Culp',
        url: 'https://encyclopediavirginia.org/entries/culps-hill-and-wesley-culp-1839-1863/' }],
    },
    {
      id: 'maryland', kind: 'fact', at: 6, spot: [318, -96], look: [0.7, 0.55, 0.5], far: 90,
      line: 'Marylanders on both sides',
      name: 'Maryland against Maryland', role: 'Neighbours and cousins on one hillside',
      text: 'Maryland stayed in the Union, but some of its men fought for the South. Here regiments from both sides met. The man who carried ' +
        'the flag of the Union 1st Eastern Shore was a cousin of the Confederate battalion’s flag-bearer.',
      after: 'The monument of the Confederate Marylanders was the first on the battlefield for soldiers of Lee’s army.',
      sources: [
        { label: 'Wikipedia: 1st Eastern Shore Infantry', url: 'https://en.wikipedia.org/wiki/1st_Eastern_Shore_Infantry_Regiment' },
        { label: 'Stone Sentinels: the Confederate Maryland battalion', url: 'https://gettysburg.stonesentinels.com/confederate-monuments/2nd-maryland/' },
      ],
    },
    {
      id: 'wade', kind: 'fact', at: 12, spot: [96, -222], look: [0.6, 0.5, 0.65], far: 80,
      line: 'The only townsperson killed in the battle',
      name: 'Jennie Wade, 20 years old', role: 'Killed in her sister’s kitchen, 3 July',
      text: 'She was with her sister, who had a new baby, in a house at the south end of the town. She was making bread that morning when a stray ' +
        'bullet came through two doors and killed her.',
      note: 'The marker shows the south end of Baltimore Street, not the exact house.',
      after: 'The next day her mother baked 15 loaves from the dough she had made.',
      sources: [
        { label: 'National Park Service: Jennie Wade', url: 'https://www.nps.gov/people/jennie-wade.htm' },
        xwiki('Jennie Wade', 'Jennie_Wade'),
      ],
    },
  );
} // prettier-ignore
