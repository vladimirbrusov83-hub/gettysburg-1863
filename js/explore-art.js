// "Explore": drawings and paintings by a man who was there, and pictures for the two closing scenes. Format: explore-photos.js.
'use strict';
{
  const page = f => f.replace(/ /g, '_').replace(/\?/g, '%3F'),
    FORBES = xwiki('Edwin Forbes', 'Edwin_Forbes'),
    ADDRESS = xwiki('Gettysburg Address', 'Gettysburg_Address'),
    CAMP = xwiki('Camp Letterman', 'Camp_Letterman'),
    BY = 'Edwin Forbes, Library of Congress. Public domain.',
    // what it is about, file in img/, when, what it shows, credit, page on Wikimedia Commons, further sources
    art = (e, file, when, alt, credit, name, more) =>
      Object.assign({ kind: 'fact', far: 70, look: [0.7, 0.5, 0.5], pic: photo(file, when, alt, credit, page(name)) }, e, {
        sources: [commons('the picture', page(name)), ...more],
      }); // prettier-ignore
  inScene(
    'roundtop',
    art({
      id: 'round-art', at: 16, spot: [-58, 470], look: [-0.7, 0.5, 0.3],
      line: 'The same hill, in a painting',
      name: 'The attack on Little Round Top', role: 'Painted by Edwin Forbes',
      text: 'Forbes travelled with the Union army and drew for a newspaper. Later he painted this from the side of the attackers: ' +
        'Confederates with their flag look across to the hill, where white smoke shows the Union rifles.',
      note: 'A painting made afterwards is not a photograph. The hills behind are much too steep.',
      after: 'General Sherman later gave many of Forbes’s war etchings to the government.',
    }, 'forbes-round', 'after 1863', 'Painting: soldiers with a red flag look across a valley to a stony hill full of white smoke', BY,
    'Attack on Little Round Top held by the 5th Corps commanded by General Sykes LCCN2004661432.jpg',
    [FORBES, xwiki('Little Round Top', 'Little_Round_Top')]),
    art({
      id: 'breastworks-photo', at: 34, spot: [18, 512], look: [-0.5, 0.6, -0.6], far: 60,
      line: 'Two more walls between the rocks',
      name: 'Shelter on the hill', role: 'Photographed by Timothy O’Sullivan',
      text: 'Soldiers closed the gaps between the big rocks with loose stones. Beyond them the ground falls away, and one can see ' +
        'far across the land from which the attack had come.',
      note: 'The title says only “Round Top”. The marker does not show the exact spot.',
      after: 'The streaks in the sky are flaws on the old glass plate.',
    }, 'breastworks-1863', '1863', 'Low walls of loose stones between large rocks, a broken trunk and a dark tree',
    'Timothy O’Sullivan, Library of Congress, LC-DIG-cwpb-00840. Public domain.',
    'Gettysburg, Pennsylvania. Line of breastworks on Round Top LOC cwpb.00840.jpg', [xwiki('Little Round Top', 'Little_Round_Top')]),
  );
  inScene(
    'hills',
    art({
      id: 'gate-art', at: 8, spot: [106, -172], look: [0.8, 0.42, -0.56], far: 46,
      line: 'Drawn by a newspaper artist',
      name: 'The gate in a drawing', role: 'By Edwin Forbes, 1863',
      text: 'The artist drew the gate of the town cemetery with guns, wagons and men all round it. The title calls it the ' +
        'centre of the Union position.',
      after: 'Newspapers could not print photographs yet, so artists like Forbes showed the war to people at home.',
    }, 'forbes-gate', '1863', 'Pencil drawing: a gatehouse with two towers, a tall tree, guns and teams of horses', BY,
    'The battle of Gettysburg. The gateway of the cemetery, the center of the Union position, First and Eleventh Corps LCCN2004661442.jpg',
    [FORBES, xwiki('Cemetery Hill', 'Cemetery_Hill')]),
  );
  inScene(
    'culps',
    art({
      id: 'view-art', at: 13, spot: [40, 300], look: [0.2, 0.5, 0.85], far: 90,
      line: 'The Union line at ten o’clock',
      name: 'Behind the Union line', role: 'Painted by Edwin Forbes',
      text: 'While the fight for Culp’s Hill went on, the rest of the army waited. The painting shows that hour, 10 in the morning: ' +
        'wagons on the road, rifles stacked in the grass, and smoke along the hills.',
      note: 'The marker shows the south end of the line, not the exact spot.',
      after: 'Three hours later the great bombardment began.',
    }, 'forbes-view', 'after 1863', 'Painting: wide green fields between hills, wagons on a road, smoke on the horizon', BY,
    'General view of the Union lines on the morning of July 3rd, 10 AM, during the attack of Johnston\'s Div. C.S.A. - Edwin Forbes. LCCN2004661942.jpg',
    [FORBES, xwiki('Culp’s Hill', 'Culp%27s_Hill')]),
  );
  inScene(
    'charge',
    art({
      id: 'charge-art', at: 16, spot: [-262, 30], look: [-0.8, 0.5, 0.1], far: 80,
      line: 'The charge from the Confederate side',
      name: 'Pickett’s Charge in a painting', role: 'Painted by Edwin Forbes',
      text: 'The long lines wait behind a broken fence. Far off, smoke covers the Union ridge, with Ziegler’s Grove on the left and ' +
        'the clump of trees on the right.',
      note: 'Forbes was with the Union army, so he most likely imagined this view.',
      after: 'The painting is in the Library of Congress today.',
    }, 'forbes-charge', 'after 1863', 'Painting: rows of soldiers from behind, with a red flag, and a ridge under white smoke', BY,
    'Edwin Forbes Pickett\'s Charge.jpg', [FORBES, xwiki('Pickett’s Charge', 'Pickett%27s_Charge')]),
  );
  inScene(
    'rain',
    art({
      id: 'retreat-art', at: 27, spot: [-210, -300], look: [0.7, 0.55, 0.45], far: 90,
      line: 'How Lee’s army got away',
      name: 'Back over the Potomac', role: 'Painted by Edwin Forbes',
      text: 'Heavy rain had flooded the Potomac, and Union cavalry had destroyed Lee’s bridge. His army stood with its back to the ' +
        'river until a new bridge was ready and the water fell. In the night of 13 July it began to cross.',
      note: 'The river is about 40 miles away, far beyond this model. The marker shows the way the army took.',
      after: 'The war went on for almost two more years.',
    }, 'forbes-retreat', 'after 1863', 'Painting: a dark river valley under an orange evening sky', BY, 'Lee\'s Retreat Edwin Forbes.jpg',
    [FORBES, xwiki('Retreat from Gettysburg', 'Retreat_from_Gettysburg')]),
  );
  inScene(
    'town',
    art({
      id: 'helpers-photo', at: 20, spot: [206, -336], look: [0.5, 0.55, 0.67], far: 80,
      line: 'They helped to run the tent hospital',
      name: 'Helpers at Camp Letterman', role: 'The Sanitary Commission, August 1863',
      text: 'These men and women belonged to the Sanitary Commission. They helped to run the great hospital of tents and gave out food, ' +
        'clothes and bandages.',
      note: 'The camp lay beyond the edge of this model. The marker shows the road to it.',
      after: 'By January 1864 the camp was no longer needed, and it was closed.',
    }, 'helpers-1863', 'August 1863', 'Men and women round a table in front of a tent hung with a wreath and a star',
    'Library of Congress, LCCN 2013645508. Public domain.',
    'U.S. Sanitary Commission at Gettysburg General Hospital, August, 1863 LCCN2013645508.jpg',
    [CAMP, xwiki('United States Sanitary Commission', 'United_States_Sanitary_Commission')]),
    art({
      id: 'christian-photo', at: 24, spot: [222, -350], look: [0.5, 0.55, 0.67], far: 80,
      line: 'Five thousand of them in the war',
      name: 'The Christian Commission', role: 'Its tents at Camp Letterman, August 1863',
      text: 'The Christian Commission was founded by the YMCA and Protestant churches. Its volunteers went to camps and hospitals with food, ' +
        'clothes and books, and sat with the wounded.',
      note: 'The camp lay beyond the edge of this model. The marker shows the road to it.',
      after: 'During the war about 5,000 volunteers worked for it.',
    }, 'christian-1863', 'August 1863', 'A long row of tents under tall trees, with men and women standing in front',
    'Library of Congress, LCCN 2012650193. Public domain.',
    'U.S. Cristian (i.e. Christian) Commission at Gettysburg General Hospital, August, 1863 LCCN2012650193.jpg',
    [CAMP, xwiki('United States Christian Commission', 'United_States_Christian_Commission')]),
  );
  inScene(
    'address',
    art({
      id: 'ticket-photo', at: 10, spot: [88, -139], look: [-0.7, 0.5, -0.5], far: 55,
      line: 'With this card one could pass',
      name: 'A ticket for the day', role: 'Used by William Dole, an official from Washington',
      text: 'Who wanted to walk in the procession and come near the platform needed a card like this one. It says: “Pass the bearer.”',
      after: 'The same card let Dole onto the platform where Lincoln spoke.',
    }, 'ticket-1863', '19 November 1863', 'A green card with the words: Marshal’s Ticket, pass the bearer', 'Unknown printer. Public domain.',
    'William P. Dole\'s ticket to the Gettysburg dedication ceremony.jpg', [ADDRESS]),
    art({
      id: 'square-photo', at: 4, spot: [90, -372], look: [0.3, 0.5, 0.8], far: 75,
      line: 'Lincoln slept in this square',
      name: 'The house of David Wills', role: 'On an old postcard, 1930s',
      text: 'Lincoln spent the night before his speech in the house of David Wills, on the town square. The red arrow points to the ' +
        'room where, people said, he finished writing.',
      note: 'The marker shows the square, not the exact house.',
      after: 'The house is a museum today.',
    }, 'square-1930s', '1930s', 'Coloured postcard: old cars round a town square; a red arrow points to a window',
    'L. E. Smith, Gettysburg, and Tichnor Brothers, Boston. Public domain.',
    'The square at Gettysburg, Pa., showing Wills House. Arrow showing room in which President Lincoln wrote his immortal Gettysburg Address (85949).jpg',
    [xwiki('David Wills', 'David_Wills_(Gettysburg)')]),
  );
  // two facts of the last scene get a picture of their own
  const pic = (id, ...p) => (EXPLORE.find(e => e.id === id).pic = photo(...p));
  pic('graves', 'graves-plan', '1863', 'Plan of a cemetery: rows of graves in half-circles inside a belt of trees',
    'William Saunders, 1863. Public domain.', page('Bartlett Soldiers\' National Cemetery 1874 opp. p.12.jpg')); // prettier-ignore
  pic('where-platform', 'flagpole-1863', '19 November 1863', 'Men and boys in front of a large crowd; a tall bare pole stands in the middle',
    'Mathew Brady’s studio, National Archives, 529085. Public domain.',
    page('Crowd of citizens, soldiers, and etc. with Lincoln at Gettysburg. - NARA - 529085.jpg')); // prettier-ignore
}
