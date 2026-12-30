// More of "Explore": three people, a letter, facts and "then and now" (tactics: explore-steps.js). Format: top of explore-data.js, and:
// kind fact: spot, from (where the camera stands, seen from the spot: x, up, z) and far (metres). kind place: the same, and
// pair = two photographs { file, when, alt, credit }, face = small square. No photograph here shows the dead.
'use strict';
const TRUST = 'American Battlefield Trust: ',
  CHARGE_WIKI = { label: 'Wikipedia: Pickett’s Charge', url: 'https://en.wikipedia.org/wiki/Pickett%27s_Charge' },
  CHARGE_ABT = { label: TRUST + 'Pickett’s Charge', url: 'https://www.battlefields.org/learn/articles/picketts-charge' },
  OHIO_ABT = { label: TRUST + 'A Picket Line against Pickett’s Charge',
    url: 'https://www.battlefields.org/learn/articles/picket-line-against-picketts-charge' },
  HASKELL = { label: 'Project Gutenberg: Haskell, The Battle of Gettysburg', url: 'https://gutenberg.org/cache/epub/33121/pg33121-images.html' },
  FARMS_NPS = { label: 'National Park Service: Buildings and Farms Then and Now',
    url: 'https://www.nps.gov/gett/learn/photosmultimedia/buildings-and-farms-then-and-now.htm' },
  commons = (label, file) => ({ label: 'Wikimedia Commons: ' + label, url: 'https://commons.wikimedia.org/wiki/File:' + file }); // prettier-ignore
EXPLORE.push(
  {
    id: 'pettigrew', kind: 'person', at: 50, to: 80, on: 'mar1', over: true, side: 'Confederate', face: 'JP',
    line: 'Led the other half of the attack',
    name: 'General Johnston Pettigrew', role: 'Led a division on the left of the attack',
    text: 'The attack carries Pickett’s name, but Pettigrew’s men crossed the same field on his left. Many of them had already fought ' +
      'hard on 1 July. They came under fire from the front and from their open left side. About 2,700 were lost.',
    note: 'The model has no figure of him; the marker stands over a regiment of his own brigade.',
    after: 'He was hit in the hand here, and was mortally wounded days later in a small fight on the retreat to Virginia.',
    sources: [CHARGE_WIKI, CHARGE_ABT],
  },
  {
    id: 'sawyer', kind: 'person', at: 42, on: '8oh', over: true, side: 'Union', face: 'FS',
    line: 'One small regiment on the flank',
    name: 'Lt. Colonel Franklin Sawyer', role: 'Commanded the 8th Ohio Infantry',
    text: 'His regiment had been out in front of the Union line since the day before. When the attack came past, he did not pull ' +
      'back. His men fired into its left side, and a Virginia brigade there broke and ran.',
    note: 'The model has no figure of him; the marker stands over his regiment.',
    after: 'His report counted 101 men killed, wounded or missing, nearly half of the 209 he had brought to Gettysburg.',
    sources: [OHIO_ABT, CHARGE_WIKI],
  },
  {
    id: 'haskell', kind: 'person', at: 71, on: 'pa72', over: true, side: 'Union', face: 'FH',
    line: 'Staff officer; wrote the famous account',
    name: 'Lieutenant Frank Haskell', role: 'Aide to General John Gibbon, Second Corps',
    text: 'When part of the line at the Angle fell back, he rode in among the men and helped to turn them round. Then he rode off to ' +
      'bring other regiments to the gap. General Gibbon later gave him much of the credit.',
    note: 'The model has no figure of him; the marker stands over the 72nd Pennsylvania. Veterans of that brigade disputed his account of them.',
    after: 'He became a colonel in 1864 and was killed at Cold Harbor on 3 June that year.',
    sources: [
      HASKELL,
      { label: 'Wikipedia: Frank A. Haskell', url: 'https://en.wikipedia.org/wiki/Frank_A._Haskell' },
      { label: 'Project Gutenberg: the Philadelphia Brigade’s reply', url: 'https://www.gutenberg.org/ebooks/33585' },
    ],
  },
  {
    id: 'haskell-letter', kind: 'letter', at: 16, of: 'haskell',
    line: 'The attack, seen from the Union line',
    name: 'Frank Haskell to his brother', role: 'A long account, written not long after the battle',
    day: 'About 3 July, as the attack began',
    quote: 'Every eye could see his legions, an overwhelming resistless tide of an ocean of armed men sweeping upon us! Regiment after ' +
      'regiment and brigade after brigade move from the woods and rapidly take their places in the lines forming the assault.',
    text: '“His” means the enemy’s. Haskell guessed that 18,000 men were coming. Most estimates today are near 12,500.',
    after: 'His account was printed as a book after his death and is still one of the best known of the battle.',
    sources: [HASKELL, CHARGE_WIKI],
  },
  {
    id: 'name', kind: 'fact', at: 24, spot: [-95, -20], from: [0.8, 0.75, 0.25], far: 215,
    line: 'Pickett led three brigades of eleven',
    name: 'Not only Pickett’s charge', role: 'Whose attack was it?',
    text: 'Pickett commanded three of the eleven brigades. The rest came from North Carolina, Mississippi, Alabama, Tennessee, ' +
      'Virginia and Florida. General Longstreet commanded the whole attack, although he had argued against it.',
    after: 'Some historians now call it the Pickett–Pettigrew–Trimble assault.',
    sources: [CHARGE_WIKI, CHARGE_ABT],
  },
  {
    id: 'guns', kind: 'fact', at: 3, spot: [8, 38], from: [0.75, 0.5, 0.45], far: 58,
    line: 'The Union guns went quiet on purpose',
    name: 'The silent guns', role: 'A trick before the attack',
    text: 'Before the attack about 150 Confederate guns fired for an hour or more. Many shells flew over the Union line, and smoke hid ' +
      'the mistake. General Hunt let his guns fall silent one by one, to save shells and to look beaten.',
    after: 'The Confederates believed that many Union guns were destroyed, and the infantry was sent forward.',
    sources: [CHARGE_WIKI, CHARGE_ABT],
  },
  {
    id: 'water', kind: 'fact', at: 1, spot: [-6, -138], from: [0.6, 0.55, 0.6], far: 46,
    line: 'An enemy soldier gives a drink',
    name: 'A drink of water', role: 'The morning of 3 July, near the 8th Ohio',
    text: 'Between the lines lay a wounded Union soldier. A Confederate sharpshooter walked out with his canteen, knelt and gave him a ' +
      'drink. Both sides stopped firing, and the Ohio men stood up and cheered him.',
    after: 'He went back to his tree, shouted “Down Yanks, we’re going to fire,” and the shooting began again.',
    note: 'Told by Corporal Thomas Galwey of the 8th Ohio. The model does not show it: it happened hours before this scene.',
    sources: [OHIO_ABT],
  },
  {
    id: 'losses', kind: 'fact', at: 92, spot: [-45, 10], from: [0.75, 0.7, 0.4], far: 150,
    line: 'About half did not come back',
    name: 'The cost', role: 'Less than one hour',
    text: 'More than 6,000 of about 12,500 attackers were killed, wounded or captured. The Union side lost about 1,500. In Pickett’s ' +
      'division all three brigade commanders fell: Garnett and Armistead died, and Kemper was badly wounded.',
    note: 'Sources add the numbers in different ways, so they are rounded here.',
    after: 'Lee’s army began its march back to Virginia the next day.',
    sources: [CHARGE_WIKI, CHARGE_ABT],
  },
  {
    id: 'gatehouse', kind: 'place', at: 6, spot: [111, -159], from: [0.8, 0.42, -0.56], far: 36, face: 'img/gate-then-face.jpg',
    line: 'Gate of the cemetery on the hill',
    name: 'The cemetery gatehouse', role: 'Evergreen Cemetery, Cemetery Hill',
    text: 'Elizabeth Thorn looked after the cemetery and lived here while her husband was in the army. She was six months pregnant. ' +
      'After the battle she and her father buried about a hundred soldiers.',
    note: 'The house on the right was added later. The 1863 photograph is credited to different photographers in different places.',
    after: 'The gatehouse still stands, and a statue of Elizabeth Thorn is close to it.',
    sources: [
      { label: 'National Park Service: Evergreen Cemetery Gatehouse', url: 'https://www.nps.gov/places/gettysburg-then-now-gatehouse.htm' },
      { label: 'Wikipedia: Elizabeth Thorn', url: 'https://en.wikipedia.org/wiki/Elizabeth_Thorn' },
      commons('the 1863 photograph', 'Battle-field_of_Gettysburg._The_cemetery_gate_LCCN2012647705.jpg'),
      commons('the 2017 photograph', 'Front_Evergreen_Cemetery_Gatehouse_Gettysburg_PA.jpg'),
    ],
    pair: [
      { file: 'img/gate-then.jpg', when: 'July 1863', alt: 'Brick gatehouse with an arch; a horse and cart, and earth thrown up in front',
        credit: 'Library of Congress, LCCN 2012647705, public domain, cropped' },
      { file: 'img/gate-now.jpg', when: '2017', alt: 'The same brick gatehouse with a later house built on at the right',
        credit: 'Smallbones, CC0, cropped' },
    ],
  },
  {
    id: 'leister', kind: 'place', at: 6, spot: [62, -24], from: [0.62, 0.45, 0.64], far: 34, face: 'img/leister-then-face.jpg',
    line: 'A widow’s house, a general’s headquarters',
    name: 'Meade’s headquarters', role: 'The house of Lydia Leister, behind the Union line',
    text: 'On the night of 2 July General Meade and his generals met in this small house and decided to stay and fight. The next ' +
      'afternoon shells that flew over the Union line fell here, and Meade had to move.',
    note: 'The two photographs were taken from different sides. The older one is cropped to the house: dead horses lay in the yard beside it.',
    after: 'The house still stands.',
    sources: [
      FARMS_NPS, CHARGE_WIKI,
      commons('the older photograph', 'Gen._G.G._Meade%27s_headquarters,_Gettysburg_LCCN98519365.jpg'),
      commons('the 2017 photograph', 'Meade_HQ_Leister_Farm_Gettysburg_PA.jpg'),
    ],
    pair: [
      { file: 'img/leister-then.jpg', when: 'Soon after the battle', alt: 'A small white house behind a fence, a stone wall and a muddy road',
        credit: 'Library of Congress, LCCN 98519365, public domain, cropped' },
      { file: 'img/leister-now.jpg', when: '2017', alt: 'The same small white house with a white fence, on mown grass',
        credit: 'Smallbones, CC0, cropped' },
    ],
  },
  {
    id: 'seminary', kind: 'place', at: 6, spot: [-132, -405], from: [0.86, 0.36, -0.3], far: 66, face: 'img/seminary-then-face.jpg',
    line: 'A school that became a hospital',
    name: 'The Lutheran Seminary', role: 'Seminary Ridge, west of the town',
    text: 'This school for ministers, built in 1832, gave Seminary Ridge its name. Wounded men of both armies were cared for here during ' +
      'and after the battle. The attack of 3 July set out from the same ridge, farther south.',
    note: 'The older photograph was taken from farther away. The man on the fence is a photographer’s assistant.',
    after: 'The building still stands and is now a museum.',
    sources: [
      FARMS_NPS,
      commons('the 1863 photograph', 'Gettysburg,_Pennsylvania._Lutheran_Theological_Seminary_LOC_cwpb.01650.jpg'),
      commons('the 2010 photograph', 'Gburg_Seminary_NE.JPG'),
      commons('a 2021 photograph (the museum)', 'Gettysburg_Seminary_PA1.jpg'),
    ],
    pair: [
      { file: 'img/seminary-then.jpg', when: '1863', alt: 'A man sits on a white fence and looks across a field to a large building with a small tower',
        credit: 'Library of Congress, LC-DIG-cwpb-01650, public domain, cropped' },
      { file: 'img/seminary-now.jpg', when: '2010', alt: 'The same brick building with its small tower, seen from the lawn',
        credit: 'Smallbones, public domain, cropped' },
    ],
  },
);
