// More of "Explore" for the afternoon of 3 July and for 4 July: people, photographs and numbers. Format: top of explore-data.js and explore-more1.js.
'use strict';
{
  const BATTLE = xwiki('Battle of Gettysburg', 'Battle_of_Gettysburg'),
    CAMP = xwiki('Camp Letterman', 'Camp_Letterman'),
    LETTERMAN = xwiki('Jonathan Letterman', 'Jonathan_Letterman'); // prettier-ignore
  inScene(
    'cannonade',
    {
      id: 'webb-guns', kind: 'person', at: 10, spot: [2, 24], side: 'Union', face: 'AW',
      line: 'Smoked a cigar under the shells',
      name: 'General Alexander Webb', role: 'Led the Philadelphia Brigade; in command for less than a week',
      text: 'Most of his men hardly knew him. While the shells burst he stood in front of the line, leaned on his sword and smoked a cigar. ' +
        'They shouted to him to take cover, but he stayed.',
      note: 'He is shown with his brigade, not on a known spot.',
      after: 'Later that afternoon the attack came straight at these men.',
      sources: [xwiki('Alexander S. Webb', 'Alexander_S._Webb')],
    },
    {
      id: 'cannonade-numbers', kind: 'fact', at: 15, spot: [-95, 20], look: [0.35, 0.8, 0.6], far: 330,
      line: 'Perhaps the largest of the war',
      name: 'The bombardment in numbers', role: 'From about 1 o’clock',
      numbers: [['Guns', 'about 80 firing back', '150 to 170'], ['Line of guns', '', 'over 2 miles'], ['Time', 'one to two hours', 'one to two hours'],
        ['Heat', '31 °C (87 °F)', '31 °C (87 °F)']],
      text: 'The noise and smoke were terrible, but the damage to the Union infantry was small. Pickett’s waiting men behind the guns were hit ' +
        'too, by shells that flew too far.',
      after: 'When the smoke lifted, the infantry stepped out of the woods.',
      sources: [CHARGE_WIKI],
    },
  );
  inScene(
    'charge',
    {
      id: 'lee', kind: 'person', ride: true, at: 93, spot: [-196, 40], look: [-0.62, 0.6, 0.5], side: 'Confederate', face: 'RL',
      line: 'Rode out and took the blame',
      name: 'General Robert E. Lee', role: 'Commanded the Confederate army',
      text: 'He had won so often that he thought his men could do anything. Longstreet warned him that no 15,000 men could take that ridge. When ' +
        'the survivors came back, he told them that it was “all my fault”.',
      note: 'He is shown on horseback on Seminary Ridge, not on a known spot.',
      after: 'In August he offered to resign, but President Davis refused, and Lee led the army until he surrendered in April 1865.',
      sources: [xwiki('Robert E. Lee', 'Robert_E._Lee'), CHARGE_WIKI],
    },
    {
      id: 'pickett', kind: 'person', ride: true, at: 46, spot: [-92, 74], side: 'Confederate', face: 'GP',
      line: 'Lost more than half his division',
      name: 'General George Pickett', role: 'Led the division on the right of the attack',
      text: 'His men were fresh; they had arrived last. He sent them across the field and never forgot it. When Lee told him to get his division ' +
        'ready again, he is said to have answered: “General, I have no division.”',
      note: 'He is shown on horseback, at a likely place, not a known spot.',
      after: 'His report on the battle has never been found.',
      sources: [xwiki('George Pickett', 'George_Pickett'), CHARGE_WIKI],
    },
    {
      id: 'kemper', kind: 'person', at: 57, on: 'kem1', over: true, side: 'Confederate', face: 'JK',
      line: 'Rose in his stirrups and was shot',
      name: 'General James Kemper', role: 'Led a brigade in Pickett’s division; a lawyer, not a soldier',
      text: 'Fire from the Vermont regiments hit his brigade from the side. He stood up in his stirrups and shouted to ' +
        'his men to go for the Union guns. A bullet struck him down.',
      note: 'The officer marked here goes on foot, with one of his regiments; his exact place is not known.',
      after: 'The bullet could never be taken out, and he became governor of Virginia in spite of the pain.',
      sources: [xwiki('James L. Kemper', 'James_L._Kemper')],
    },
    {
      id: 'trimble', kind: 'person', at: 47, on: 'low1', over: true, side: 'Confederate', face: 'IT',
      line: '61 years old, wounded in the leg',
      name: 'General Isaac Trimble', role: 'Led two brigades behind Pettigrew',
      text: 'He had come to the army without a command and was given these men only that day, because their general had been hit. They got ' +
        'as far as the road, and he was shot in the same leg as the year before.',
      note: 'The officer marked here goes on foot, with one of his regiments; his exact place is not known.',
      after: 'He lost the leg, was left behind when the army went, and was a prisoner for most of the rest of the war.',
      sources: [xwiki('Isaac R. Trimble', 'Isaac_R._Trimble'), CHARGE_WIKI],
    },
    {
      id: 'webb', kind: 'person', at: 68, look: [-0.6, 0.9, 0.6], on: 'pa69', over: true, side: 'Union', face: 'AW',
      line: 'Held the Angle with his brigade',
      name: 'General Alexander Webb', role: 'Led the Philadelphia Brigade',
      text: 'When part of his line fell back, he ordered the 72nd Pennsylvania to charge, but it did not move. So he walked across the front of the ' +
        'fight to the 69th, who were still at the wall. He was wounded and stayed.',
      note: 'He is shown with the 69th Pennsylvania.',
      after: 'He was given the Medal of Honor in 1891 and led a college in New York for 33 years.',
      sources: [xwiki('Alexander S. Webb', 'Alexander_S._Webb')],
    },
    {
      id: 'stannard', kind: 'person', at: 65, on: '16vt', over: true, side: 'Union', face: 'GS',
      line: 'Swung his men round the flank',
      name: 'General George Stannard', role: 'Led the Vermont brigade',
      text: 'His men had joined the army only two days before. He sent two regiments forward and turned them to the right, so that they fired along ' +
        'the whole side of the attack. Minutes later he did the same to a second attack from the south.',
      note: 'He is shown with the 16th Vermont.',
      after: 'A piece of shell hit him in the thigh, but he stayed on the field until the end.',
      sources: [xwiki('George J. Stannard', 'George_J._Stannard'), CHARGE_WIKI],
    },
  );
  inScene(
    'rain',
    {
      id: 'letterman', kind: 'person', at: 21, spot: [168, -52], look: [0.55, 0.6, 0.6], side: 'Union', face: 'JL',
      line: 'His ambulances saved thousands',
      name: 'Doctor Jonathan Letterman', role: 'Head of the Union army’s doctors; 38 years old',
      text: 'He had given the army trained ambulance crews, first-aid posts near the front and hospitals behind it. By early on 4 July, he ' +
        'reported, not one of more than 14,000 Union wounded still lay on the field inside the lines.',
      note: 'He is shown behind the Union line, not at a known place.',
      after: 'Congress made his system the rule for the whole army in 1864, and it changed how armies care for their wounded.',
      sources: [LETTERMAN, CAMP],
    },
    {
      id: 'camp', scene: 'town', kind: 'fact', at: 22, spot: [214, -342], look: [0.5, 0.55, 0.67], far: 85,
      line: 'A town of tents for the wounded',
      name: 'Camp Letterman', role: 'The great hospital east of the town, opened on 22 July',
      pic: photo('camp-1863', 'August 1863', 'Rows of large white tents beside a wood',
        'Library of Congress. No known restrictions on publication.',
        'After_the_battle_ended,_20,000_wounded_soldiers_were_cared_for_in_a_tent_hospital_at_Camp_Letterman._The_Tyson_Brothers_photographed_this_hospital_in_August_1863_LOC_9157937275.jpg'),
      text: 'Houses, churches and barns were full, and many wounded men lay in the open. So the army put up a hospital of tents beside the York ' +
        'Pike. Men of both sides were nursed there.',
      note: 'The camp lay farther out, beyond the edge of this model. The marker shows the road to it.',
      after: 'It was named after the doctor who had planned the army’s hospitals.',
      sources: [CAMP, LETTERMAN],
    },
    {
      id: 'prisoners', kind: 'fact', at: 12, spot: [-152, -452], look: [0.7, 0.42, 0.55], far: 60,
      line: 'Nobody knows their names',
      name: 'Three Confederate prisoners', role: 'Photographed on Seminary Ridge in July 1863',
      pic: photo('prisoners-1863', 'July 1863', 'Three men with hats, blankets and bags stand beside a long pile of logs',
        'Library of Congress, LC-DIG-cwpb-01450. No known restrictions on publication.', 'Gettysburg,_Pa._Three_Confederate_prisoners_LOC_cwpb.01450.jpg'),
      text: 'They carry their blankets and bags with them. Who they were is not known. More than 5,000 of Lee’s men were captured ' +
        'or missing after the battle.',
      note: 'The picture was made by Mathew Brady’s team. The marker is not the exact spot.',
      after: 'The picture was taken in the middle of July, when Lee’s army was already back in Virginia.',
      sources: [commons('the photograph', 'Gettysburg,_Pa._Three_Confederate_prisoners_LOC_cwpb.01450.jpg'), BATTLE],
    },
    {
      id: 'battle-numbers', kind: 'fact', at: 32, spot: [-20, -60], look: [0.35, 0.75, 0.6], far: 420,
      line: 'What three days cost',
      name: 'The whole battle in numbers', role: '1 to 3 July 1863',
      numbers: [['Killed', '3,155', '4,708'], ['Wounded', '14,531', '12,693'], ['Captured or missing', '5,369', '5,830'], ['Together', '23,055', '23,231']],
      text: 'No battle in American history had cost so many people until then. Nearly a third of Lee’s generals were killed, wounded or captured. ' +
        'Between 3,000 and 5,000 horses died too.',
      note: 'Lee’s losses are harder to count, and some books give up to 28,000.',
      after: 'On 4 July the Union also won Vicksburg on the Mississippi, and many people see those days as the turning point of the war.',
      sources: [BATTLE],
    },
  );
} // prettier-ignore
