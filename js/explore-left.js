// "Explore" in the scene The Union left, 2 July. Format: top of explore-data.js.
'use strict';
{
  const DAY2 = xwiki('Battle of Gettysburg, second day', 'Battle_of_Gettysburg,_second_day'),
    KERRISON = { label: 'American Battlefield Trust: letter of Edwin Kerrison',
      url: 'https://www.battlefields.org/learn/primary-sources/gettysburg-we-fought-desperate-battle' }; // prettier-ignore
  inScene(
    'left',
    {
      id: 'left-view', kind: 'view', at: 1, spot: [-150, 360],
      line: 'Seven steps: a line too long',
      name: 'Why the Union left nearly broke', role: 'Step by step, from Devil’s Den to the Peach Orchard',
      camera: { turn: 12 },
      steps: [
        {
          when: 1, say: 'Meade wanted Sickles’s corps on this low ridge, in one straight line with the rest of the army, ending at Little Round Top.',
          draw: [{ line: [[34, 200], [22, 300], [4, 380], [0, 470]], color: 'pale', width: 9, dash: true }],
          names: [[22, 300, 'Meade’s line'], [2, 462, 'Little Round Top']],
        },
        {
          when: 3, say: 'Sickles moved forward to higher fields. His new line was much too long for two divisions and had a sharp corner at ' +
            'the Peach Orchard.',
          draw: [{ line: [[-98, 468], [-128, 400], [-160, 330], [-218, 278], [-212, 220], [-142, 130]], color: 'blue', width: 9, through: true }],
          names: [[-218, 262, 'Peach Orchard'], [-146, 352, 'Sickles’s line']],
        },
        {
          when: 8, force: { red: [5500, 'At Devil’s Den'], blue: [2400, 'At Devil’s Den'] },
          say: 'Hood’s division struck the south end first, at Devil’s Den and Little Round Top. Hood himself was soon badly wounded.',
          draw: [
            { arrow: [[-260, 505], [-130, 464]], color: 'red', width: 11 },
            { arrow: [[-215, 560], [-92, 522]], color: 'red', width: 11 },
          ],
          names: [[-214, 490, 'Hood'], [-104, 462, 'Devil’s Den', 'pale']],
        },
        {
          when: 28, say: 'Then McLaws’s men came through the Rose farm. Meade sent in brigade after brigade from other corps, and the Wheatfield ' +
            'changed hands again and again.',
          draw: [
            { arrow: [[-330, 385], [-205, 366]], color: 'red', width: 11 },
            { arrow: [[-20, 280], [-80, 325], [-122, 368]], color: 'blue', width: 11 },
          ],
          names: [[-290, 379, 'McLaws'], [-60, 310, 'Caldwell’s division'], [-112, 392, 'Wheatfield']],
        },
        {
          when: 45, say: 'Barksdale’s brigade hit the corner, where men can be shot at from two sides. It broke, the regiments beside it were hit in ' +
            'the flank, and the line gave way.',
          draw: [
            { arrow: [[-345, 246], [-236, 246]], color: 'red', width: 12 },
            { arrow: [[-214, 226], [-150, 158]], color: 'red', width: 9 },
          ],
          names: [[-300, 246, 'Barksdale']],
        },
        {
          when: 53, camera: { turn: 8 },
          force: { red: [1800, 'Wilcox, at the start of the day'], blue: [262, '1st Minnesota'] },
          say: 'Farther north Wilcox’s brigade came towards a gap in the line. Hancock sent the only men he had there. 215 of them were lost, ' +
            'but help arrived in time.',
          draw: [
            { arrow: [[-235, 152], [-140, 146], [-62, 146]], color: 'red', width: 10 },
            { arrow: [[4, 122], [-44, 138]], color: 'blue', width: 5 },
          ],
          names: [[-160, 148, 'Wilcox'], [-4, 92, '1st Minnesota', 'blue']],
        },
        {
          when: 57, say: 'Sickles’s corps was broken, but it had cost the attackers time and men. Fresh Union troops closed the gap on the ridge ' +
            'before dark.',
          draw: [
            { arrow: [[-140, 230], [-40, 205]], color: 'blue', width: 9 },
            { line: [[28, 100], [26, 200], [16, 300], [4, 400]], color: 'blue', width: 9 },
          ],
          names: [[26, 180, 'Cemetery Ridge']],
        },
      ],
      sources: [DAY2],
    },
    {
      id: 'sickles', kind: 'person', ride: true, at: 50, spot: [-112, 268], side: 'Union', face: 'DS',
      line: 'Moved his corps without permission',
      name: 'General Daniel Sickles', role: 'Led the Third Corps; a politician before the war',
      text: 'He moved his men forward against Meade’s orders. Near the Trostle barn a cannonball smashed his leg. He was carried away on a ' +
        'stretcher, puffing on a cigar to encourage his men.',
      note: 'Historians still argue whether his move endangered the army or took the force out of the attack. He is shown on horseback, at a likely place.',
      after: 'He lost the leg, gave the bones to a museum in Washington, and later helped to make the battlefield a park.',
      sources: [xwiki('Daniel Sickles', 'Daniel_Sickles'), DAY2],
    },
    {
      id: 'barksdale', kind: 'person', at: 43, on: 'barks', over: true, side: 'Confederate', face: 'WB',
      line: 'Broke the line; died in Union hands',
      name: 'General William Barksdale', role: 'Led a brigade of Mississippians; a former congressman',
      text: 'He had fiercely defended slavery and secession in Congress. He rode in front of his men, sword in hand, his long hair ' +
        'flying. They broke the corner of the Union line, but he was shot several times and left behind.',
      after: 'He died the next morning in a Union field hospital.',
      sources: [xwiki('William Barksdale', 'William_Barksdale'), DAY2],
    },
    {
      id: 'corby', kind: 'person', as: 'civPriest', at: 22, on: 'kelly', over: true, side: 'Union', face: 'WC',
      line: 'Blessed the Irish Brigade',
      name: 'Father William Corby', role: 'Catholic chaplain of the Irish Brigade',
      text: 'Before the brigade went into the Wheatfield he stood on a rock and gave all the men absolution, the forgiveness of sins, ' +
        'together and at once. Then they marched off to fight.',
      note: 'He is shown with the brigade. The blessing itself took place farther back, on Cemetery Ridge.',
      after: 'He was twice president of the University of Notre Dame, and his statue stands on the field, perhaps on the same rock.',
      sources: [xwiki('William Corby', 'William_Corby')],
    },
    {
      id: 'kerrison', kind: 'person', man: true, at: 34, on: 'ker1', over: true, side: 'Confederate', face: 'EK',
      line: 'Wrote home about his wounded brother',
      name: 'Edwin Kerrison', role: '2nd South Carolina, Kershaw’s brigade',
      text: 'His regiment crossed the open fields of the Rose farm under cannon fire. By his count it went in with some 300 men and lost ' +
        '169. Charly, one of the family, was hit in the thigh and the face.',
      note: 'His exact place in the brigade is not known.',
      after: 'On 7 July he was near Hagerstown in Maryland with the retreating army and expected another battle.',
      sources: [KERRISON],
    },
    {
      id: 'kerrison-letter', kind: 'letter', at: 34, of: 'kerrison',
      line: 'To his sister, 7 July 1863',
      name: 'Edwin Kerrison to his sister', role: 'Letter of 7 July 1863',
      day: 'About the evening of 2 July',
      quote: 'Our Reg. acted gloriously but has lost many a brave man – Charly I am sorry to say was wounded not by any means dangerously. … ' +
        'We have only 8 or 9 men for duty in the company now.',
      text: 'He listed the dead and wounded by name and asked her to tell their families.',
      after: 'Charly had to be left behind, and Edwin wrote that he would be more comfortable with the enemy’s doctors than on the march.',
      sources: [KERRISON],
    },
    {
      id: 'wheatfield', kind: 'fact', at: 30, spot: [-112, 384], look: [0.6, 0.55, 0.6], far: 120,
      line: 'Eleven brigades in one field',
      name: 'The Wheatfield', role: '20 acres that belonged to the Rose family',
      text: 'For about two hours eleven brigades attacked and counterattacked across this field and the woods beside it. Neither side could ' +
        'hold it for long. Soldiers called it the Bloody Wheatfield.',
      after: 'By nightfall the field lay between the two armies.',
      sources: [DAY2],
    },
  );
} // prettier-ignore
