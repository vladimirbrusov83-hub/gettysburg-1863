// "Explore" in the scene Afternoon, 1 July. Format: top of explore-data.js.
'use strict';
{
  const DAY1 = xwiki('Battle of Gettysburg, first day', 'Battle_of_Gettysburg,_first_day');
  inScene(
    'afternoon',
    {
      id: 'afternoon-view', kind: 'view', at: 1, spot: [-60, -560],
      line: 'Six steps: how the line broke',
      name: 'Why the Union line broke', role: 'Step by step, west and north of the town',
      camera: { turn: 4 },
      steps: [
        {
          when: 1, say: 'Two Union corps held a long bent line west and north of the town. They were too few, and there was a gap between them.',
          draw: [
            { line: [[-262, -375], [-262, -440], [-262, -530], [-150, -590], [-112, -680]], color: 'blue', width: 10 },
            { line: [[12, -640], [105, -655], [160, -700], [196, -712]], color: 'blue', width: 10 },
          ],
          names: [[-262, -430, 'First Corps'], [110, -650, 'Eleventh Corps'], [-46, -650, 'Gap', 'pale']],
        },
        {
          when: 5, say: 'Rodes attacked from the north, but his brigades went in one after another. Iverson’s men marched straight up to a wall ' +
            'with Union soldiers behind it.',
          camera: { turn: 10 },
          draw: [
            { line: [[-150, -590], [-124, -650], [-100, -690]], color: 'blue', width: 6 },
            { arrow: [[-222, -742], [-148, -690]], color: 'red', width: 8 },
            { arrow: [[-105, -790], [-102, -730]], color: 'red', width: 8 },
          ],
          names: [[-198, -726, 'Iverson'], [-104, -768, 'O’Neal'], [-136, -622, 'Behind the wall']],
        },
        {
          when: 16, say: 'General Barlow moved forward to a low knoll, so that the enemy could not put guns on it. But there he could be reached ' +
            'from two sides.',
          camera: { turn: 6 },
          draw: [
            { line: [[12, -640], [105, -655]], color: 'blue', width: 8 },
            { arrow: [[135, -590], [165, -690]], color: 'blue', width: 9 },
            { area: [[140, -735], [200, -735], [200, -692], [140, -692]], color: 'pale' },
          ],
          names: [[145, -620, 'Barlow'], [170, -722, 'The knoll'], [56, -647, 'Eleventh Corps']],
        },
        {
          when: 23, say: 'Early’s fresh division arrived by the Harrisburg Road, exactly at that open end. The line was driven back toward the town.',
          camera: { turn: 6 },
          draw: [
            { line: [[12, -640], [105, -655], [160, -700], [196, -712]], color: 'blue', width: 8 },
            { arrow: [[262, -800], [205, -738]], color: 'red', width: 12 },
            { arrow: [[330, -690], [235, -640]], color: 'red', width: 12 },
          ],
          names: [[240, -776, 'Gordon'], [292, -670, 'Hays and Avery']],
        },
        {
          when: 33, force: { red: [16000, 'Attackers in the west'], blue: [9500, 'First Corps'] },
          say: 'In the west, fresh brigades came on again across Willoughby Run. The Iron Brigade gave ground step by step.',
          camera: { turn: 6 },
          draw: [
            { line: [[-262, -375], [-262, -440], [-262, -530]], color: 'blue', width: 7 },
            { arrow: [[-430, -515], [-338, -484]], color: 'red', width: 12 },
            { arrow: [[-430, -400], [-322, -400]], color: 'red', width: 12 },
          ],
          names: [[-400, -505, '26th North Carolina'], [-390, -400, 'Pettigrew'], [-262, -410, 'First Corps']],
        },
        {
          when: 41, say: 'About 4 o’clock both halves gave way. The men went back through the town to Cemetery Hill, where a division and guns had ' +
            'been left ready.',
          camera: { turn: 4 },
          draw: [
            { arrow: [[-215, -425], [-60, -350], [45, -240]], color: 'blue', width: 11, dash: true },
            { arrow: [[110, -560], [92, -400], [95, -240]], color: 'blue', width: 11, dash: true },
          ],
          names: [[95, -205, 'Cemetery Hill']],
        },
      ],
      sources: [DAY1],
    },
    {
      id: 'burns', kind: 'person', man: true, as: 'civBurns', at: 34, on: '7wi', over: true, look: [0.62, 0.77, 0.17], side: 'Union', face: 'JB',
      line: 'A townsman of 69 who joined in',
      name: 'John Burns', role: 'Lived in Gettysburg; fought as a civilian',
      text: 'He had been a soldier in the War of 1812. He walked out to the fight in a tall black hat and an old blue coat with brass ' +
        'buttons, borrowed a wounded man’s rifle and fought beside the Iron Brigade. He was hit several times.',
      note: 'He is shown among the 7th Wisconsin, which he joined.',
      after: 'When Lincoln came to Gettysburg in November he asked to meet him.',
      sources: [xwiki('John L. Burns', 'John_L._Burns')],
    },
    {
      id: 'burgwyn', kind: 'person', at: 32, on: '26nc1', over: true, side: 'Confederate', face: 'HB',
      line: 'A colonel at 21, killed here',
      name: 'Colonel Henry Burgwyn', role: 'Led the 26th North Carolina, the largest regiment in Lee’s army',
      text: 'His men crossed the stream and went uphill at the Iron Brigade. One man after another was shot carrying the regiment’s flag. ' +
        'Burgwyn was hit too and died about two hours later.',
      note: 'He is shown with part of his regiment; his exact place is not known.',
      after: 'He was buried on the field in an empty gun case, and later brought home to Raleigh.',
      sources: [{ label: 'Wikipedia: Henry K. Burgwyn', url: 'https://en.wikipedia.org/wiki/Henry_K._Burgwyn' }],
    },
    {
      id: 'barlow', kind: 'person', at: 18, on: '153pa', over: true, side: 'Union', face: 'FB',
      line: 'Wounded on the knoll named after him',
      name: 'General Francis Barlow', role: 'Led a division of the Eleventh Corps; 28 years old',
      text: 'He moved farther forward than he had been told to. When his line broke he tried to rally the men, was shot in the side and ' +
        'fell into Confederate hands.',
      note: 'He is shown with one of his regiments. A famous story, that the Confederate General Gordon saved his life, is doubted by ' +
        'historians.',
      after: 'He was left behind when Lee’s army went, recovered and fought again in 1864.',
      sources: [xwiki('Francis C. Barlow', 'Francis_C._Barlow'), DAY1],
    },
    {
      id: 'iverson', kind: 'fact', at: 8, spot: [-154, -688], look: [0.45, 0.5, 0.75], far: 85,
      line: 'About 900 men lost in one field',
      name: 'Iverson’s North Carolinians', role: 'What happens when nobody looks ahead',
      text: 'General Iverson sent his brigade across an open field without scouts, and stayed behind himself. Union soldiers were lying ' +
        'behind a stone wall. They stood up and fired when the line was close. As many as 900 men were lost.',
      after: 'The dead were buried in shallow graves in this field, which people still call Iverson’s Pits.',
      sources: [{ label: 'Wikipedia: Alfred Iverson Jr.', url: 'https://en.wikipedia.org/wiki/Alfred_Iverson_Jr.' }, DAY1],
    },
    {
      id: 'two-regiments', kind: 'fact', at: 35, spot: [-318, -474], look: [0.35, 0.5, 0.8], far: 85,
      line: 'Two regiments, almost destroyed',
      name: 'The 26th North Carolina and the 24th Michigan', role: 'Facing each other in Herbst Woods',
      text: 'The 26th North Carolina came with 839 men; about 212 were left after this day. The 24th Michigan lost 399 of its 496 men.',
      after: 'Two days later the rest of the 26th North Carolina marched again, in Pickett’s Charge.',
      sources: [DAY1],
    },
  );
} // prettier-ignore
