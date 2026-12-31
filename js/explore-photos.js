// "Explore": photographs of the places, taken soon after the battle (one is from 1913). Each has a square marker on the field and a card.
// Format: top of explore-data.js and explore-more1.js. What is cropped away, and where a title is doubtful: SOURCES.md.
'use strict';
{
  const LOC = n => `Library of Congress, LC-DIG-cwpb-${n}. Public domain.`,
    SEM = xwiki('Lutheran Theological Seminary at Gettysburg', 'Lutheran_Theological_Seminary_at_Gettysburg'),
    CULP = xwiki('Culp’s Hill', 'Culp%27s_Hill'),
    ROUND = xwiki('Little Round Top', 'Little_Round_Top'),
    // who, file in img/, when, what it shows, credit, page on Wikimedia Commons, further sources
    shot = (e, file, when, alt, credit, page, more = []) =>
      Object.assign({ kind: 'fact', far: 70, look: [0.7, 0.5, 0.5], pic: photo(file, when, alt, credit, page) }, e, {
        sources: [commons('the photograph', page), ...more],
      }); // prettier-ignore
  inScene(
    'buford',
    shot({
      id: 'road-photo', at: 3, spot: [-70, -455],
      line: 'The road the cavalry had to block',
      name: 'The road into Gettysburg', role: 'Seen from near the Seminary',
      text: 'This is the view towards the town from the ridge by the Seminary. Buford’s men stood farther out, behind the ' +
        'photographer, to keep the Confederates away from these streets.',
      after: 'By the evening of 1 July the town was in Confederate hands.',
    }, 'road-1863', 'July 1863', 'A wide dirt road between fences runs down to a small town',
    'Library of Congress, LC-USZ62-117886; photographer not known. No known restrictions on publication.', 'Gettysburg_from_Seminary.jpg',
    [xwiki('Battle of Gettysburg, first day', 'Battle_of_Gettysburg,_first_day')]),
    shot({
      id: 'pike-house-photo', at: 14, spot: [-160, -492], look: [0.7, 0.45, 0.55], far: 60,
      line: 'A stone house beside the road',
      name: 'The stone house on the pike', role: 'The Thompson house, Seminary Ridge',
      text: 'The house stood beside the road that Buford defended. That morning it was behind the Union line. ' +
        'By night the ridge belonged to the Confederates, and General Lee had his headquarters here.',
      after: 'The house still stands.',
    }, 'leeback-1863', '1863', 'A stone house with two chimneys behind fence posts and a vine', LOC('01792'),
    'Gettysburg,_Pennsylvania._Headquarters_of_Gen._Robert_E._Lee_on_the_Chambersburg_Pike_LOC_cwpb.01792.jpg', [SEM]),
  );
  inScene(
    'reynolds',
    shot({
      id: 'fence-photo', at: 3, spot: [-132, -405], look: [0.86, 0.36, -0.3], far: 66,
      line: 'Buford watched from its roof',
      name: 'The Seminary on the ridge', role: 'Photographed soon after the battle',
      text: 'From the small tower on the roof General Buford watched the battle begin and saw the First Corps arrive. The same day ' +
        'the building became a hospital for soldiers of both armies.',
      after: 'The building is a museum today, and visitors can climb up to the tower.',
    }, 'fence-1863', '1863', 'A man sits on a white fence and looks across a field to a large building with a small tower', LOC('01650'),
    'Gettysburg,_Pennsylvania._Lutheran_Theological_Seminary_LOC_cwpb.01650.jpg', [SEM, xwiki('Schmucker Hall', 'Schmucker_Hall')]),
  );
  inScene(
    'afternoon',
    shot({
      id: 'burns-photo', at: 36, spot: [0, -440],
      line: 'The old man’s home in the town',
      name: 'The home of John Burns', role: 'Chambersburg Street, Gettysburg',
      text: 'John Burns was brought back here with his wounds after he had fought beside the soldiers. Photographers came to ' +
        'see him, and the story of the old man with the gun went round the country.',
      note: 'The Library of Congress says that Burns is sitting in a doorway. The marker shows the west side of the town, not the exact house.',
      after: 'The house was pulled down after his death in 1872.',
    }, 'burnshouse-1863', '1863', 'A white wooden house with outside stairs; people stand on the landing', LOC('01661'),
    'Gettysburg,_Pennsylvania._John_L._Burns_cottage._(Burns_seated_in_doorway)_LOC_cwpb.01661.jpg', [xwiki('John L. Burns', 'John_L._Burns')]),
    shot({
      id: 'fields-photo', at: 20, spot: [-60, -540],
      line: 'The fields they had to cross',
      name: 'The town from the northwest', role: 'From the gallery of Alexander Gardner',
      text: 'When their lines broke, the men of the First and Eleventh Corps went back over these fields and through the town. ' +
        'The hills where they stopped are behind the houses.',
      note: 'The marker does not show the exact spot.',
      after: 'On Cemetery Hill, behind the town, they formed a new line that held until the end of the battle.',
    }, 'northwest-1863', '1863', 'Open fields, a few houses and roads, and a town in the distance', 'Library of Congress, LCCN 2014646002. Public domain.',
    'View_of_Gettysburg_from_the_Northwest_LCCN2014646002.jpg', [xwiki('Cemetery Hill', 'Cemetery_Hill')]),
  );
  inScene(
    'left',
    shot({
      id: 'trostle-photo', at: 48, spot: [-92, 250], look: [0.6, 0.55, 0.6],
      line: 'A farmhouse in the middle of the battle',
      name: 'The Trostle house', role: 'Photographed by Timothy O’Sullivan',
      text: 'The fighting of 2 July went right through this farm. The wounded General Sickles was carried into the ' +
        'shade of this house. The photographer came only days later, and the broken fence shows what had happened here.',
      note: 'Only the upper part of the picture is shown, because horses killed in the battle lie in front of the house.',
      after: 'The house and the barn still stand on the battlefield.',
    }, 'trostle-1863', 'July 1863', 'A white wooden farmhouse with a balcony and a broken fence',
    'Timothy O’Sullivan, National Archives, 533316. Public domain.',
    'Pennsylvania,_Gettysburg_Battlefield,_Trossel%27s_(Trostle%27s)_House._-_NARA_-_533316.jpg', [xwiki('Daniel Sickles', 'Daniel_Sickles')]),
    shot({
      id: 'plumrun-photo', at: 30, spot: [-62, 432], look: [-0.7, 0.5, 0.4],
      line: 'The hill, as the attackers saw it',
      name: 'Little Round Top from below', role: 'Seen from the low ground to the west',
      text: 'The side of the hill towards the enemy had few trees, so men on top could see far. Large stones lie all over the slope. ' +
        'Two men with a wagon have stopped on the road.',
      note: 'The marker does not show the exact spot.',
      after: 'The Union army held the hill until the end of the battle.',
    }, 'plumrun-1863', '1863', 'A stony hill with few trees behind a meadow, a stone wall and a small wagon', LOC('01655'),
    'Gettysburg,_Pennsylvania._Little_Round_Top_LOC_cwpb.01655.jpg', [ROUND]),
  );
  inScene(
    'roundtop',
    shot({
      id: 'bigtop-photo', at: 30, spot: [8, 536], look: [-0.5, 0.6, -0.6],
      line: 'The higher hill next door',
      name: 'Big Round Top in the distance', role: 'Seen from Little Round Top',
      text: 'The hill at the back is higher, but it was covered with trees, and guns could hardly be used there. The low walls ' +
        'of stone in front were piled up by soldiers.',
      note: 'The marker does not show the exact spot.',
      after: 'Union soldiers took the higher hill too, in the night after the fight.',
    }, 'roundtop-1863', '1863', 'A wooded hill behind a slope of rocks and low stone walls',
    'Timothy O’Sullivan, Library of Congress, LC-DIG-cwpb-04001. Public domain.',
    'Gettysburg,_Pa._Breastworks_on_Little_Round_Top;_Round_Top_in_distance_LOC_cwpb.04001.jpg',
    [ROUND, xwiki('Big Round Top', 'Big_Round_Top')]),
    shot({
      id: 'wall-photo', at: 24, spot: [26, 486], look: [0.6, 0.6, 0.55],
      line: 'Stones piled up for shelter',
      name: 'A wall of loose stones', role: 'At the left end of the Union line',
      text: 'There was hardly any earth to dig in on this rocky ground. So soldiers piled up the stones that lay around and ' +
        'stood or lay down behind them.',
      note: 'The title says only “left wing of the Federal line”. The marker does not show the exact spot.',
      after: 'Walls like this can still be seen on the hill.',
    }, 'wall-1863', '1863', 'A steep pile of loose stones between large rocks, with a small tree on top', LOC('01638'),
    'Gettysburg,_Pa._Breastworks_on_left_wing_of_the_Federal_line_LOC_cwpb.01638.jpg', [ROUND]),
  );
  inScene(
    'hills',
    shot({
      id: 'stump-photo', at: 14, spot: [322, -92], look: [0.75, 0.5, 0.45], far: 65,
      line: 'Bullets cut down a tree',
      name: 'What the bullets did', role: 'The woods on Culp’s Hill',
      text: 'So many shots were fired here in the evening of 2 July and the next morning that some trees were cut ' +
        'right through.',
      note: 'The marker does not show the exact spot.',
      after: 'The hill is close to the town, and many visitors came to see the damage.',
    }, 'stump-1863', '1863', 'A tree broken off above the ground in a wood of thin trees', LOC('01633'),
    'Gettysburg,_Pennsylvania._Woods_on_Culp%27s_Hill_showing_the_effect_of_musket_fire_LOC_cwpb.01633.jpg', [CULP]),
  );
  inScene(
    'culps',
    shot({
      id: 'trees-photo', at: 10, spot: [336, -62], look: [0.75, 0.5, 0.45], far: 65,
      line: 'Look at the marks on the trees',
      name: 'The battered trees', role: 'Culp’s Hill, soon after the battle',
      text: 'The dark marks on the trunks are where bullets hit. The man in the white shirt sits where the two armies had shot at ' +
        'each other for hours.',
      note: 'The marker does not show the exact spot.',
      after: 'The Union army won back all its lines on the hill before noon on 3 July.',
    }, 'trees-1863', '1863', 'A man in a white shirt sits in a wood; the tree trunks are full of dark marks', LOC('01635'),
    'Gettysburg,_Pennsylvania._Battered_trees_on_Culp%27s_Hill_LOC_cwpb.01635.jpg', [CULP]),
  );
  inScene(
    'cannonade',
    shot({
      id: 'gate-photo', at: 10, spot: [111, -159], look: [0.8, 0.42, -0.56], far: 40,
      line: 'Union guns stood around this gate',
      name: 'The gate on Cemetery Hill', role: 'From the team of Alexander Gardner',
      text: 'General Howard had filled the high ground of the cemetery with guns and used the gatehouse as his headquarters. ' +
        'During the bombardment those guns answered the Confederates.',
      after: 'The gatehouse, built in 1855, still stands.',
    }, 'gate-1863', '1863', 'A brick gatehouse with an arch between two towers', 'Alexander Gardner, Library of Congress, LC-DIG-cwpb-01641. Public domain.',
    'Gettysburg,_Pennsylvania._The_cemetery_gatehouse_LOC_cwpb.01641.jpg',
    [xwiki('Evergreen Cemetery', 'Evergreen_Cemetery_(Adams_County,_Pennsylvania)')]),
  );
  inScene(
    'charge',
    shot({
      id: 'reunion-photo', at: 90, spot: [0, 8], look: [0.6, 0.55, 0.6], far: 55,
      line: 'Fifty years later they shook hands',
      name: 'Old enemies at the wall', role: 'The reunion of 1913',
      text: 'Fifty years after the battle 53,407 old soldiers came back to Gettysburg, about 8,750 of them Confederates. ' +
        'Here men of both sides shake hands across the stone wall at the Angle.',
      after: 'It was the largest meeting of Civil War veterans ever held.',
    }, 'reunion-1913', '1913', 'Two rows of old men with hats and beards shake hands across a low wall', 'International News Service, 1913. Public domain.',
    'Reunion_of_Confederate_and_Federal_veterans_at_Gettysburg.jpg', [xwiki('1913 Gettysburg reunion', '1913_Gettysburg_reunion')]),
  );
  inScene(
    'rain',
    shot({
      id: 'lincoln-photo', at: 30, spot: [98, -118],
      line: 'The day Lincoln spoke here',
      name: 'The crowd around Lincoln', role: 'The new cemetery, 19 November 1863',
      text: 'About 15,000 people came when the cemetery for the Union dead was opened. President Lincoln is somewhere among the ' +
        'people at the back. He spoke for only about two minutes.',
      note: 'This was more than four months after the battle.',
      after: 'His speech, the Gettysburg Address, became one of the most famous in American history.',
    }, 'lincoln-1863', '19 November 1863', 'A large crowd, many in tall hats, with soldiers in rows; two boys in front',
    'Mathew Brady’s studio, National Archives, 529085. Public domain.',
    'Crowd_of_citizens,_soldiers,_and_etc._with_Lincoln_at_Gettysburg._-_NARA_-_529085.jpg', [xwiki('Gettysburg Address', 'Gettysburg_Address')]),
    shot({
      id: 'sanitary-photo', at: 22, spot: [70, -340],
      line: 'Helpers brought food and bandages',
      name: 'Help for the wounded', role: 'Offices of the U.S. Sanitary Commission in the town',
      text: 'The Sanitary Commission was run by citizens, not by the army. It collected money and goods for sick and wounded ' +
        'soldiers, and thousands of women and men worked for it.',
      note: 'The marker shows the town, not the exact house.',
      after: 'Over the whole war it raised about 25 million dollars.',
    }, 'sanitary-1863', '1863', 'A brick house on a corner; people, horses and wagons wait in front of it',
    'Alexander Gardner, Library of Congress, LC-DIG-cwpb-00851. Public domain.',
    'Gettysburg,_Pennsylvania._Offices_of_U.S._Sanitary_Commission_LOC_cwpb.00851.jpg',
    [xwiki('United States Sanitary Commission', 'United_States_Sanitary_Commission')]),
  );
}
