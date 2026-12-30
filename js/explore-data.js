// What "Explore" shows in Pickett's Charge. Only content, no code: a new person or letter is one more entry.
// kind: person, letter or view. at = his key moment, second of the scene: choosing him moves the clock there. to (may be left out) = last second on the field.
// on = the figure or regiment he stands with (id in day3.js, units.js or angle.js); over = the marker stands over the whole regiment, not one man.
// side: Union or Confederate. face = his initials, used where there is no confirmed portrait. line = 8 words at most, for the list.
// a letter: of = id of the person who wrote it. text: 60 words at most; quote: 45 at most, spelled as in the letter; after: one sentence.
// sources: pages that were opened and read. pic (may be left out): { file, face, alt, credit }, in img/, under 60 KB; face = a small square of the head.
// view: spot = [x, z] on the ground; camera for wide and tall screens; steps = [{ when: second of the scene, say: one sentence, draw: [shapes] }],
// shape = { area: four corners } or { line: points } or { arrow: points }, color sand, blue or green, width in metres.
'use strict';
const EXPLORE = [
  {
    id: 'armistead', kind: 'person', at: 76, on: 'armistead', side: 'Confederate', face: 'LA',
    line: 'Led his men over the wall',
    name: 'General Lewis Armistead', role: 'Led a brigade of Virginians in Pickett’s division',
    text: 'He put his hat on the point of his sword and led his men forward. With a small group he crossed the stone wall at the ' +
      'Angle. There, among the Union guns, he was mortally wounded.',
    after: 'He was taken to a Union field hospital, died on 5 July 1863 and was buried in Baltimore.',
    sources: [{ label: 'American Battlefield Trust: Lewis Armistead', url: 'https://www.battlefields.org/learn/biographies/lewis-armistead' }],
  },
  {
    id: 'garnett', kind: 'person', at: 64, to: 66, on: 'va19', over: true, side: 'Confederate', face: 'RG',
    line: 'Killed on horseback near the wall',
    name: 'General Richard Garnett', role: 'Led a brigade of Virginians in Pickett’s division',
    text: 'He rode just behind his line and kept it closed up. He was shot from his horse about 25 paces from the wall. His ' +
      'brigade reported 941 men killed, wounded or missing.',
    note: 'The model has no figure of him; the marker stands over his brigade. No picture is shown, because the photographs said to be of him are disputed.',
    after: 'His body was never identified, and he was buried in a common grave.',
    sources: [
      { label: 'Report of Major Charles Peyton, National Park Service',
        url: 'https://home.nps.gov/gett/learn/historyculture/official-report-of-major-charles-s-peyton.htm' },
      { label: 'Wikipedia: Richard B. Garnett (burial, photographs)', url: 'https://en.wikipedia.org/wiki/Richard_B._Garnett' },
    ],
  },
  {
    id: 'hancock', kind: 'person', at: 63, on: 'hanc', side: 'Union', face: 'WH',
    line: 'Commanded the centre; badly wounded',
    name: 'General Winfield Hancock', role: 'Commanded the Second Corps',
    text: 'His corps held the centre of the Union line, where the attack was aimed. During the charge he was badly wounded in the ' +
      'thigh. He refused to be carried to the rear until the fight was decided.',
    after: 'He returned to his corps in March 1864, lost the election for President in 1880 and died in 1886.',
    sources: [
      { label: 'American Battlefield Trust: Winfield Scott Hancock', url: 'https://www.battlefields.org/learn/biographies/winfield-scott-hancock' },
      { label: 'Wikipedia: Pickett’s Charge (his wounding)', url: 'https://en.wikipedia.org/wiki/Pickett%27s_Charge' },
    ],
    pic: {
      file: 'img/hancock.jpg', face: 'img/hancock-face.jpg', alt: 'Photograph of General Hancock in uniform',
      credit: 'Library of Congress, Civil War Glass Negatives, LC-DIG-cwpb-05828. No known restrictions on publication.',
    },
  },
  {
    id: 'cushing', kind: 'person', at: 70, to: 74, on: 'cushing0', side: 'Union', face: 'AC',
    line: 'Stayed with his guns; killed at 22',
    name: 'Lieutenant Alonzo Cushing', role: 'Commanded Battery A, 4th U.S. Artillery',
    text: 'He was 22 years old. His guns stood at the Angle, in the path of the attack. He was wounded more than once but refused ' +
      'to leave his battery, and was killed beside it.',
    after: 'He was buried at West Point, and in 2014 he was awarded the Medal of Honor.',
    sources: [{ label: 'Wikipedia: Alonzo Cushing', url: 'https://en.wikipedia.org/wiki/Alonzo_Cushing' }],
  },
  {
    id: 'haynes', kind: 'person', at: 60, on: '125ny', over: true, side: 'Union', face: 'CH',
    line: 'Sergeant from New York; wrote to his wife',
    place: 'Somewhere in this regiment',
    name: 'Sergeant Calvin Haynes', role: 'Company E, 125th New York Infantry',
    text: 'His regiment was raised in Troy, New York. On 2 July it charged a Mississippi brigade. On 3 July it stood at the stone ' +
      'wall, north of the Angle, when Pickett’s Charge came.',
    note: 'His exact place is not known.',
    after: 'He wrote to his wife that he had escaped “without a scratch”; his later life is not confirmed here.',
    sources: [
      { label: 'New York State Library: letters on Gettysburg', url: 'https://nysl.nysed.gov/node/3120' },
      { label: 'Monument of the 125th New York, Stone Sentinels',
        url: 'https://gettysburg.stonesentinels.com/union-monuments/new-york/new-york-infantry/125th-new-york/' },
    ],
  },
  {
    id: 'morris', kind: 'person', at: 52, on: 'va57', over: true, side: 'Confederate', face: 'JM',
    line: 'Virginia soldier; wrote to his father',
    place: 'Somewhere in this regiment',
    name: 'John R. Morris', role: '57th Virginia Infantry, Armistead’s brigade',
    text: 'He came from a family in Louisa County, Virginia. His regiment went forward in Pickett’s Charge with Armistead’s ' +
      'brigade. A week later he wrote to his father about its losses.',
    note: 'His exact place is not known.',
    after: 'He lived through the war and died in 1905.',
    sources: [{ label: 'Library of Virginia: the letters of John R. Morris', url: 'https://uncommonwealth.lva.virginia.gov/?p=8721' }],
  },
  {
    id: 'haynes-letter', kind: 'letter', at: 48, of: 'haynes',
    line: 'A charge on 2 July',
    name: 'Calvin Haynes to his wife', role: 'Letter of 19 July 1863',
    day: 'About 2 July, the day before Pickett’s Charge',
    quote: 'We were in the thickest of the fight, making a charge on the Rebs a ½ a mile through a fire of grape and cannister. ' +
      'Our Regt. lost a 100 men in 10 minutes.',
    text: 'The letter gives no date for this charge. The regiment’s monument records it on the evening of 2 July.',
    after: 'He walked over the field when the fighting had ended, and wrote: “Such a sight I never wish to see again.”',
    sources: [
      { label: 'New York State Library: letters on Gettysburg', url: 'https://nysl.nysed.gov/node/3120' },
      { label: 'Monument of the 125th New York, Stone Sentinels',
        url: 'https://gettysburg.stonesentinels.com/union-monuments/new-york/new-york-infantry/125th-new-york/' },
    ],
  },
  {
    id: 'morris-letter', kind: 'letter', at: 82, of: 'morris',
    line: 'His regiment’s losses on 3 July',
    name: 'John Morris to his father', role: 'Letter of 10 July 1863',
    day: 'About 3 July, Pickett’s Charge',
    quote: 'Pickets Division got cut all to peases. Our regiment went in with 500 and 20 men and come out with 200 and 70 men. ' +
      'Tha was half of our company kill and wounded and missing.',
    text: 'The spelling is his own. “Peases” is pieces, and “tha” is there.',
    after: 'He also told his father that John W. Morris, one of the family, had not been seen since the fight.',
    sources: [{ label: 'Library of Virginia: the letters of John R. Morris', url: 'https://uncommonwealth.lva.virginia.gov/?p=8721' }],
  },
  {
    id: 'why', kind: 'view', at: 27, spot: [-70, 60],
    line: 'Four steps, drawn on the field',
    name: 'Why the charge failed', role: 'Four things that worked against the attack',
    camera: { wide: { pos: [100, 290, 410], tgt: [-50, 0, 15] }, tall: { pos: [-20, 560, 350], tgt: [-45, 0, 10] } },
    steps: [
      {
        when: 27, say: 'The attackers had to cross about 800 to 1,000 yards of open ground.',
        draw: [{ area: [[-200, -135], [-4, -135], [-8, 125], [-200, 125]], color: 'sand' }],
      },
      {
        when: 44, say: 'Fences along the Emmitsburg Road slowed the men, and many went no farther than the road.',
        draw: [{ line: [[31, -131], [14.7, -101], [-19.8, -38], [-66, 45.5], [-140, 125]], color: 'sand', width: 10 }],
      },
      {
        when: 52, say: 'Union cannon fired from the front and from both sides: Cemetery Hill to the north, and guns near Little Round Top to the south.',
        draw: [
          { arrow: [[12, 8], [-62, 4]], color: 'blue', width: 7 },
          { arrow: [[92, -174], [-52, -92]], color: 'blue', width: 7 },
          { arrow: [[-2, 192], [-66, 92]], color: 'blue', width: 7 },
        ],
      },
      {
        when: 63, say: 'Vermont regiments marched out from the Union line, turned north and fired into the side of Kemper’s brigade.',
        draw: [{ arrow: [[-2, 126], [-30, 124], [-38, 112], [-38, 84]], color: 'green', width: 9 }],
      },
    ],
    sources: [
      { label: 'Report of Major Charles Peyton, National Park Service',
        url: 'https://home.nps.gov/gett/learn/historyculture/official-report-of-major-charles-s-peyton.htm' },
      { label: 'Wikipedia: Pickett’s Charge', url: 'https://en.wikipedia.org/wiki/Pickett%27s_Charge' },
    ],
  },
]; // prettier-ignore
