// More of "Explore" for 1 July: people, photographs and numbers. Format: top of explore-data.js, and:
// numbers = a table: [what, Union, Confederate]. A fact with a pic gets a square marker on the field, like the "then and now" places.
'use strict';
const photo = (name, when, alt, credit, page) => ({ file: `img/${name}.jpg`, face: `img/${name}-face.jpg`, when, alt, credit,
  page: 'https://commons.wikimedia.org/wiki/File:' + page }); // prettier-ignore
{
  const DAY1 = xwiki('Battle of Gettysburg, first day', 'Battle_of_Gettysburg,_first_day');
  inScene(
    'buford',
    {
      id: 'gamble', kind: 'person', at: 9, on: '8il', over: true, side: 'Union', face: 'WG',
      line: 'Held the ridge for two hours',
      name: 'Colonel William Gamble', role: 'Led one of Buford’s two brigades; born in Ireland',
      text: 'He had been a horse soldier in the British army, then in the American one, and was an engineer too. His men stood across ' +
        'this road, badly outnumbered, and slowed the attack for about two hours, until the infantry came.',
      note: 'He is shown with the 8th Illinois, his own old regiment.',
      after: 'In the afternoon his tired men fought again, at the south end of the infantry’s line.',
      sources: [xwiki('William Gamble', 'William_Gamble_(general)'), DAY1],
    },
    {
      id: 'buford-numbers', kind: 'fact', at: 10, spot: [-300, -560], look: [0.55, 0.6, 0.6], far: 150,
      line: 'Who was here at first',
      name: 'The morning in numbers', role: 'Before the infantry of the Union army came',
      numbers: [['Men', '2,748 on horses', '7,600 on foot'], ['Led by', 'Buford', 'Heth'], ['Fought', 'on foot, behind fences', 'in long lines']],
      text: 'Buford’s men fired from behind fences, with short guns that loaded two or three times faster than a rifle. That made up for ' +
        'some of the difference, but not for all of it.',
      after: 'By evening some 49,000 men had fought around the town.',
      sources: [DAY1],
    },
  );
  inScene(
    'reynolds',
    {
      id: 'doubleday', kind: 'person', ride: true, at: 16, spot: [-176, -462], side: 'Union', face: 'AD',
      line: 'Took over when Reynolds fell',
      name: 'General Abner Doubleday', role: 'Led the First Corps from 10:50 that morning',
      text: 'He had fired the first Union shot of the war, at Fort Sumter. Here he suddenly had to lead a whole corps. For five hours his ' +
        '9,500 men held off more than 16,000, until their line broke.',
      note: 'He is shown on horseback, at a likely place, not a known spot.',
      after: 'Meade gave the corps to another general the next day, and Doubleday never forgave him.',
      sources: [xwiki('Abner Doubleday', 'Abner_Doubleday')],
    },
    {
      id: 'woods-photo', kind: 'fact', at: 14, spot: [-246, -440], look: [0.7, 0.5, 0.5], far: 75,
      line: 'Mathew Brady looks at the woods',
      name: 'McPherson’s woods', role: 'Photographed soon after the battle',
      pic: photo('woods-1863', '1863', 'A pond and a broken rail fence; a man in a dark coat looks towards the woods',
        'Library of Congress, LCCN 2012646949. No known restrictions on publication.',
        'The_battle-field_of_Gettysburg._McPherson%27s_woods_in_which_Archer%27s_(Confederate)_Brigade_was_captured,_view_of_the_side_towards_the_Chambersburg_pike_LCCN2012646949.jpg'),
      text: 'The man by the fence is the photographer Mathew Brady. Behind him are the woods where Archer’s brigade was beaten ' +
        'and General Reynolds was killed.',
      note: 'Another print of this picture is called “Wheat Field”. The Library of Congress gives this place. The marker is not the exact spot.',
      after: 'Pictures like this showed people at home what a battlefield looked like.',
      sources: [commons('the photograph and its record', 'The_battle-field_of_Gettysburg._McPherson%27s_woods_in_which_Archer%27s_(Confederate)_Brigade_was_captured,_view_of_the_side_towards_the_Chambersburg_pike_LCCN2012646949.jpg'), DAY1],
    },
    {
      id: 'cut-numbers', kind: 'fact', at: 28, spot: [-222, -552], look: [0.45, 0.6, 0.7], far: 80,
      line: 'The fight at the cut',
      name: 'The railroad cut in numbers', role: 'Three Union regiments against Davis’s brigade',
      numbers: [['Men', '1,184', '1,707'], ['Killed, wounded', '390 to 440 lost in all', 'about 500'], ['Captured', '', 'more than 200']],
      text: 'It was over in minutes. Both sides lost about a third of their men or more. Davis’s brigade could do little for the ' +
        'rest of the day.',
      after: 'Two days later what was left of it marched in Pickett’s Charge.',
      sources: [DAY1],
    },
  );
  inScene(
    'afternoon',
    {
      id: 'rodes', kind: 'person', ride: true, at: 9, spot: [-142, -768], look: [0.5, 0.6, 0.62], side: 'Confederate', face: 'RR',
      line: 'Attacked too early, one by one',
      name: 'General Robert Rodes', role: 'Led a division of Ewell’s corps',
      text: 'He came out on Oak Hill, right at the end of the Union line: a perfect place to attack from. But his brigades went in one after ' +
        'another, and two of them were shot to pieces. In the end he broke through.',
      note: 'He is shown on horseback beside his guns on the hill, not on a known spot.',
      after: 'He was killed at Winchester in Virginia in September 1864.',
      sources: [xwiki('Robert E. Rodes', 'Robert_E._Rodes'), DAY1],
    },
    {
      id: 'early', kind: 'person', ride: true, at: 25, spot: [252, -752], side: 'Confederate', face: 'JE',
      line: 'Came in at exactly the right place',
      name: 'General Jubal Early', role: 'Led a division of Ewell’s corps',
      text: 'He had been in Gettysburg five days before and demanded money from the town, which it did not pay. Now he came back down the ' +
        'Harrisburg Road, straight at the open end of the Union line, and drove it into the town.',
      note: 'He is shown on horseback beside his guns, not on a known spot.',
      after: 'After the war he did more than most to spread the idea that the South had fought for a noble lost cause.',
      sources: [xwiki('Jubal Early', 'Jubal_Early'), DAY1],
    },
    {
      id: 'afternoon-numbers', kind: 'fact', at: 40, spot: [-80, -590], look: [0.25, 0.75, 0.6], far: 260,
      line: 'Too few men on a long line',
      name: 'The afternoon in numbers', role: 'West and north of the town',
      numbers: [['West', '9,500 men', 'more than 16,000'], ['North, lost', '3,200, of them 1,400 captured', 'fewer than 750 in two brigades'],
        ['24th Michigan', '399 lost of 496', ''], ['Scales’s brigade', '', 'about 900 lost of 1,400']],
      text: 'The Union side held on in the west for hours. In the north the Eleventh Corps broke in less than one.',
      note: 'The numbers count men killed, wounded and captured; they come from different counts and are rounded.',
      after: 'The survivors met again on Cemetery Hill, south of the town.',
      sources: [DAY1, xwiki('Abner Doubleday', 'Abner_Doubleday')],
    },
  );
  inScene(
    'retreat',
    {
      id: 'howard', kind: 'person', ride: true, as: 'usOneArm', at: 22, spot: [84, -192], side: 'Union', face: 'OH',
      line: 'Kept a reserve on the hill',
      name: 'General Oliver Howard', role: 'Led the Eleventh Corps; had lost his right arm in 1862',
      text: 'His corps had just been beaten for the second time in two months. But he had left one division and guns on Cemetery Hill in case ' +
        'things went wrong. When they did, the army had a place to stop.',
      note: 'He is shown on horseback on the hill, not on a known spot.',
      after: 'After the war he led the government’s work for freed slaves, and Howard University bears his name.',
      sources: [xwiki('Oliver Otis Howard', 'Oliver_Otis_Howard')],
    },
    {
      id: 'ewell', kind: 'person', ride: true, at: 26, spot: [62, -388], look: [0.6, 0.85, 0.4], side: 'Confederate', face: 'RE',
      line: 'Did not attack the hill',
      name: 'General Richard Ewell', role: 'Led the Second Corps of Lee’s army; had lost a leg in 1862',
      text: 'His men had won the town. Lee wanted the hills beyond it taken “if practicable”, but also no large battle yet, and sent no help. ' +
        'Ewell looked at the guns up there and decided against it.',
      note: 'He is shown on horseback in the middle of the town, not on a known spot.',
      after: 'People have argued ever since whether he lost the battle that evening.',
      sources: [xwiki('Richard S. Ewell', 'Richard_S._Ewell'), DAY1],
    },
    {
      id: 'lee-house', kind: 'fact', at: 25, spot: [-160, -492], look: [0.7, 0.45, 0.55], far: 60,
      line: 'An old widow’s house',
      name: 'Lee’s headquarters', role: 'The Thompson house on the Chambersburg Pike',
      pic: photo('leehq-1863', 'July 1863', 'A low stone house with two chimneys behind a broken fence',
        'Library of Congress, LC-DIG-cwpb-01792. No known restrictions on publication.',
        'Gettysburg,_Pennsylvania._Headquarters_of_Gen._Robert_E._Lee_on_the_Chambersburg_Pike_LOC_cwpb.01792.jpg'),
      text: 'Mary Thompson, a widow of about 70, lived in this stone house. She stayed through the fighting around it on 1 July. Then ' +
        'wounded men were brought in, and General Lee set up his headquarters here.',
      after: 'The house still stands beside the road.',
      sources: [commons('the 1863 photograph', 'Gettysburg,_Pennsylvania._Headquarters_of_Gen._Robert_E._Lee_on_the_Chambersburg_Pike_LOC_cwpb.01792.jpg'),
        commons('a photograph of today, with the history of the house', 'Thompson_House_–_Lee’s_Headquarters_-_55620644712.jpg')],
    },
    {
      id: 'college', kind: 'fact', at: 12, spot: [26, -500], look: [0.5, 0.5, 0.7], far: 80,
      line: 'From classrooms to hospital',
      name: 'Pennsylvania College', role: 'On the north side of the town',
      pic: photo('college-1863', 'August 1863', 'White college buildings with a cupola behind trees, seen across a wide field',
        'Library of Congress, LCCN 2014646151. No known restrictions on publication.', 'Pennsylvania_College,_Gettysburg._August,_1863_LCCN2014646151.jpg'),
      text: 'On 1 July a professor took Union officers up to the cupola to look at the battlefield. Soon the building was full of wounded men ' +
        'from both armies.',
      after: 'Lessons began again on 24 September, and for years people found bullets and bones in and around the building.',
      sources: [xwiki('Pennsylvania Hall', 'Pennsylvania_Hall_(Gettysburg,_Pennsylvania)'),
        commons('the photograph', 'Pennsylvania_College,_Gettysburg._August,_1863_LCCN2014646151.jpg')],
    },
    {
      id: 'town-photo', kind: 'fact', at: 23, spot: [92, -226], look: [0.35, 0.4, 0.85], far: 62,
      line: 'The town, seen from Cemetery Hill',
      name: 'Gettysburg in July 1863', role: 'Photographed by Timothy O’Sullivan',
      pic: photo('town-1863', 'July 1863', 'A road with stone walls runs down to a small town; rows of army tents stand in a field',
        'Timothy O’Sullivan, National Archives, 533309. Public domain.', 'Pennsylvania,_Gettysburg_-_NARA_-_533309.jpg'),
      text: 'About 2,400 people lived here. When the armies left, more than 20,000 wounded men lay in and around the town, in churches, barns, ' +
        'houses and gardens.',
      note: 'The tents belong to the days after the battle.',
      after: 'The dead had to be buried quickly in the July heat, and so did more than 3,000 horses.',
      sources: [xwiki('Battle of Gettysburg', 'Battle_of_Gettysburg'), xwiki('Camp Letterman', 'Camp_Letterman'),
        commons('the photograph', 'Pennsylvania,_Gettysburg_-_NARA_-_533309.jpg')],
    },
    {
      id: 'day1-numbers', kind: 'fact', at: 27, spot: [96, -268], look: [0.4, 0.7, 0.6], far: 170,
      line: 'The first day, counted',
      name: '1 July in numbers', role: 'One day, and only part of the two armies',
      numbers: [['Men who fought', 'about 22,000', 'about 27,000'], ['Lost', 'almost 9,000', 'a little over 6,000'], ['Generals killed', 'Reynolds', '']],
      text: 'Only a quarter of the Union army and a third of Lee’s had been in the fight. Even so, this first day alone was one of the larger ' +
        'battles of the war.',
      note: '“Lost” means killed, wounded, captured or missing.',
      after: 'In the night most of the rest of the Union army arrived.',
      sources: [DAY1],
    },
  );
} // prettier-ignore
