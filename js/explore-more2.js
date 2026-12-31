// More of "Explore" for 2 July and the morning of 3 July: people, photographs and numbers. Format: top of explore-data.js and explore-more1.js.
'use strict';
{
  const DAY2 = xwiki('Battle of Gettysburg, second day', 'Battle_of_Gettysburg,_second_day'),
    ROUND = xwiki('Little Round Top', 'Little_Round_Top'),
    CULPS = { label: 'Wikipedia: Culp’s Hill', url: 'https://en.wikipedia.org/wiki/Culp%27s_Hill' },
    CEMETERY = xwiki('Cemetery Hill', 'Cemetery_Hill'),
    TILLIE = xwiki('Tillie Pierce', 'Tillie_Pierce'); // prettier-ignore
  inScene(
    'left',
    {
      id: 'hood', kind: 'person', ride: true, at: 7, spot: [-252, 486], side: 'Confederate', face: 'JH',
      line: 'Asked to go round, was refused',
      name: 'General John Bell Hood', role: 'Led the division on Longstreet’s right',
      text: 'He did not want to attack over the rocks of Devil’s Den and asked several times to go round the hills instead. Longstreet ' +
        'refused, because Lee had given other orders. Soon after the start a shell burst above Hood and crushed his left arm.',
      note: 'He is shown on horseback, at a likely place, not a known spot.',
      after: 'The arm was useless from then on, and two months later he lost a leg at Chickamauga.',
      sources: [xwiki('John Bell Hood', 'John_Bell_Hood')],
    },
    {
      id: 'cross', kind: 'person', at: 26, on: 'cross1', over: true, side: 'Union', face: 'EC',
      line: 'Wore a black scarf that day',
      name: 'Colonel Edward Cross', role: 'Led a brigade in the Wheatfield; from New Hampshire',
      text: 'He always wore a red scarf on his head in battle, so that his men could find him. On this day it was black: he told people that he ' +
        'was going to die. He was shot at the left end of his line, near the Rose woods.',
      note: 'He is shown with two of his regiments; his exact place is not known.',
      after: 'He died in a field hospital, and his last words were: “I think the boys will miss me.”',
      sources: [xwiki('Edward E. Cross', 'Edward_E._Cross')],
    },
    {
      id: 'colvill', kind: 'person', at: 55, spot: [-6, 128], side: 'Union', face: 'WC',
      line: 'Led 262 men against a brigade',
      name: 'Colonel William Colvill', role: 'Led the 1st Minnesota',
      text: 'General Hancock saw a gap in the line and a Confederate brigade coming towards it. Only this regiment was near. He told Colvill to ' +
        'take the enemy’s flag. The regiment ran down the slope with bayonets. In minutes 215 of 262 men were lost.',
      note: 'The model does not show this charge; he is shown near the place where it began.',
      after: 'He was hit three times and walked with a cane for the rest of his life, but the gap was closed in time.',
      sources: [xwiki('William J. Colvill', 'William_J._Colvill'), xwiki('1st Minnesota Infantry', '1st_Minnesota_Infantry_Regiment'), DAY2],
    },
    {
      id: 'left-numbers', kind: 'fact', at: 56, spot: [-105, 330], look: [0.35, 0.8, 0.55], far: 270,
      line: 'About three hours of fighting',
      name: 'The Union left in numbers', role: 'From Devil’s Den to the Peach Orchard',
      numbers: [['Devil’s Den, men', '2,423', '5,525'], ['Devil’s Den, lost', '821', '1,814'], ['1st Minnesota', '215 lost of 262', ''],
        ['Wheatfield, brigades', '13', '6'], ['Whole day, lost', 'about 10,000', 'about 6,800']],
      text: 'More than 20,000 men fought for the Wheatfield alone, and nearly one in three was killed, wounded or captured.',
      note: 'The armies did not count each day by itself, so the last line is an estimate. Other counts name eleven brigades in the Wheatfield.',
      after: 'In the evening the Union army still held Cemetery Ridge and Little Round Top.',
      sources: [DAY2],
    },
  );
  inScene(
    'roundtop',
    {
      id: 'warren', kind: 'person', at: 3, spot: [-8, 470], look: [0.72, 0.55, -0.42], side: 'Union', face: 'GW',
      line: 'Saw the danger just in time',
      name: 'General Gouverneur Warren', role: 'Chief engineer of the Union army; 33 years old',
      text: 'He was not in command of any troops. But he saw that the hill was the key to the whole line, sent for help on his own ' +
        'responsibility, and pulled in regiments that were marching past.',
      note: 'He is shown near the place of his statue.',
      after: 'In 1865 he lost his command unfairly, and the court that cleared his name reported only after his death.',
      sources: [xwiki('Gouverneur K. Warren', 'Gouverneur_K._Warren'), ROUND],
    },
    {
      id: 'hazlett', kind: 'person', at: 17, spot: [6, 458], look: [0.6, 0.6, -0.5], side: 'Union', face: 'CH',
      line: 'Brought cannon up the rocky hill',
      name: 'Lieutenant Charles Hazlett', role: 'Commanded a battery of six guns; 24 years old',
      text: 'His men got the heavy guns to the top over the rocks. They could not be pointed down at the men climbing the slope, but the sound of ' +
        'them gave the infantry heart. He was shot as he bent over General Weed, who was dying.',
      note: 'He is shown beside his guns.',
      after: 'Lieutenant Benjamin Rittenhouse took over the battery.',
      sources: [xwiki('Charles Hazlett', 'Charles_Hazlett'), ROUND],
    },
    {
      id: 'tillie', kind: 'person', as: 'civGirl', at: 34, spot: [78, 470], look: [0.72, 0.6, 0.35], side: 'Civilian', face: 'TP',
      line: 'A girl of 15 carrying water',
      name: 'Tillie Pierce', role: 'Schoolgirl from Gettysburg',
      text: 'Her parents sent her out of the town to be safe, to a farm that turned out to be right behind this hill. She gave water to the ' +
        'soldiers marching past until the spring was empty, and then helped with the wounded who filled the house and barn.',
      note: 'She is shown on the side of the hill where the Weikert farm stood, not at the exact house.',
      after: 'In 1889 she wrote a book about those days, and it is still read.',
      sources: [TILLIE],
    },
    {
      id: 'tillie-letter', kind: 'letter', at: 34, of: 'tillie',
      line: 'Water for the soldiers, 1 July',
      name: 'Tillie Pierce remembers', role: 'From “At Gettysburg, or What a Girl Saw and Heard of the Battle”',
      day: '1 July, behind Little Round Top',
      quote: 'Obtaining a bucket, I hastened to the spring, and there, with others, carried water to the moving column until the spring was empty. ' +
        'We then went to the pump standing on the south side of the house, and supplied water from it.',
      text: 'This was the day before the fight for the hill. She wrote it down 26 years later, when she was a mother herself.',
      after: 'The house in Gettysburg where she grew up still bears her name.',
      sources: [TILLIE],
    },
    {
      id: 'lrt-photo', kind: 'fact', at: 38, spot: [-14, 484], look: [-0.55, 0.62, 0.55], far: 55,
      line: 'Stone walls among the boulders',
      name: 'On Little Round Top', role: 'Photographed by Timothy O’Sullivan a few days later',
      pic: photo('lrt-1863', 'July 1863', 'Low walls of piled stones between large boulders, with woods behind',
        'Timothy O’Sullivan, National Archives, 533312. Public domain.', 'Pennsylvania,_Gettysburg,_interior_view_of_Breastworks_on_Round_Top._-_NARA_-_533312.jpg'),
      text: 'The hill is covered with boulders. Soldiers piled smaller stones between them as a shelter, ' +
        'most of them after the fighting had stopped. Such walls can still be seen there.',
      note: 'The title of the picture says only “Round Top”; the marker does not show the exact spot.',
      after: 'O’Sullivan worked for Alexander Gardner, who printed the picture in a famous book of photographs of the war.',
      sources: [commons('the photograph', 'Pennsylvania,_Gettysburg,_interior_view_of_Breastworks_on_Round_Top._-_NARA_-_533312.jpg'), ROUND],
    },
    {
      id: 'roundtop-numbers', kind: 'fact', at: 40, spot: [-14, 510], look: [-0.5, 0.75, 0.45], far: 130,
      line: 'Fewer men, but higher ground',
      name: 'Little Round Top in numbers', role: 'One hill, one evening',
      numbers: [['Men', '2,996', '4,864'], ['Killed', '134', '279'], ['Wounded', '402', '868'], ['Missing', '29', '219']],
      text: 'The defenders had the slope and the rocks on their side. The attackers had marched all day in the heat before they began to climb.',
      after: 'Some historians now think that the hill mattered less than its fame says: thousands of fresh Union men were close by.',
      sources: [ROUND],
    },
  );
  inScene(
    'hills',
    {
      id: 'johnson', kind: 'person', ride: true, at: 5, spot: [394, -86], look: [0.7, 0.6, 0.4], side: 'Confederate', face: 'EJ',
      line: 'Sent his men up in the dark',
      name: 'General Edward Johnson', role: 'Led the division that attacked Culp’s Hill',
      text: 'He walked with a heavy stick because of an old wound, and his men called him Old Clubby. The evening before he could have taken ' +
        'the hill while it was almost empty, but did not try. Now it was covered with walls.',
      note: 'He is shown on horseback, at a likely place, not a known spot.',
      after: 'His division lost nearly a third of its men here in two days.',
      sources: [{ label: 'Wikipedia: Edward Johnson', url: 'https://en.wikipedia.org/wiki/Edward_Johnson_(general)' }, CULPS],
    },
    {
      id: 'carroll', kind: 'person', at: 29, on: 'carr', over: true, look: [-0.5, 0.7, 0.55], side: 'Union', face: 'SC',
      line: 'Charged through the dark',
      name: 'Colonel Samuel Carroll', role: 'Led the brigade that Hancock sent to help',
      text: 'His three regiments crossed the cemetery in the dark, without knowing where the enemy was. They charged past the guns and drove the ' +
        'attackers down the hill. His fourth regiment, the 8th Ohio, was out on the Emmitsburg Road.',
      note: 'He is shown with his brigade; his exact place is not known.',
      after: 'He was badly wounded the next spring, and never fully recovered.',
      sources: [xwiki('Samuel S. Carroll', 'Samuel_S._Carroll'), CEMETERY],
    },
    {
      id: 'hills-numbers', kind: 'fact', at: 21, spot: [232, -176], look: [0.3, 0.75, 0.6], far: 240,
      line: 'Two hills, two thin lines',
      name: 'The evening in numbers', role: 'Culp’s Hill and Cemetery Hill',
      numbers: [['Culp’s Hill, men', '1,400', '4,700'], ['Cemetery Hill, men', '1,150 at first', '2,100']],
      text: 'Both attacks came late, at dusk, and not quite together. On both hills a few men behind walls held on just long enough.',
      after: 'No help came up for the attackers on either hill.',
      sources: [CULPS, CEMETERY],
    },
  );
  Object.assign(EXPLORE.find(e => e.id === 'breastworks'), {
    pic: photo('culps-1863', '1863', 'Two men sit beside a wall of logs and stones among tall trees',
      'Library of Congress, LC-DIG-cwpb-01644. No known restrictions on publication.',
      'Gettysburg,_Pennsylvania._Federal_breastworks_in_the_wods_on_Culp%27s_Hill_LOC_cwpb.01644.jpg'),
  }); // prettier-ignore
  inScene(
    'culps',
    {
      id: 'slocum', kind: 'person', ride: true, at: 4, spot: [262, 60], look: [0.5, 0.65, 0.55], side: 'Union', face: 'HS',
      line: 'Held the right end of the line',
      name: 'General Henry Slocum', role: 'Led the Twelfth Corps and the whole Union right',
      text: 'The evening before, almost all his men had been called away from this hill, and he had made sure that one brigade stayed. In the ' +
        'morning he set about taking the lost trenches back, first with cannon and then with infantry.',
      note: 'He is shown on horseback near the guns that opened the fight, not on a known spot.',
      after: 'In 1864 his men were the first to march into Atlanta.',
      sources: [xwiki('Henry W. Slocum', 'Henry_Warner_Slocum'), CULPS],
    },
    {
      id: 'culps-numbers', kind: 'fact', at: 16, spot: [312, -84], look: [0.55, 0.7, 0.45], far: 170,
      line: 'Seven hours among the trees',
      name: 'Culp’s Hill in numbers', role: 'Evening of 2 July and morning of 3 July',
      numbers: [['Lost', 'about 1,000', 'about 2,800'], ['Spangler’s meadow, men', '650', '1,000 behind walls'], ['Shots, one division', '227,000', '']],
      text: 'So many bullets hit the trees that some were cut right off, and visitors came for years to see them.',
      note: '“Lost” means killed, wounded or missing.',
      after: 'It took more than 20 years before the scars could no longer be seen.',
      sources: [CULPS],
    },
  );
  Object.assign(EXPLORE.find(e => e.id === 'wade'), {
    pic: photo('wade-house', 'About 1913', 'A small brick house with a low roof', 'Old postcard, maker not known. Public domain, Wikimedia Commons.',
      'House_where_Jennie_Wade_was_killed.jpg'),
  }); // prettier-ignore
} // prettier-ignore
