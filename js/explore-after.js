// "Explore" in the two closing scenes: the town in July and the cemetery on 19 November. Format: top of explore-data.js.
'use strict';
{
  const ADDRESS = xwiki('Gettysburg Address', 'Gettysburg_Address'),
    CEMETERY = xwiki('Gettysburg National Cemetery', 'Gettysburg_National_Cemetery'),
    CAMP = xwiki('Camp Letterman', 'Camp_Letterman'),
    HOLLYWOOD = xwiki('Hollywood Cemetery', 'Hollywood_Cemetery_(Richmond,_Virginia)'),
    WILLS = xwiki('David Wills', 'David_Wills_(Gettysburg)'),
    WEAVER = { label: 'Historical Marker Database: Dr. Rufus Weaver', url: 'https://www.hmdb.org/m.asp?m=77608' },
    NURSE = { label: 'National Park Service: Cornelia Hancock',
      url: 'https://www.nps.gov/gett/learn/historyculture/wills-house-virtual-identity-cornelia-hancock.htm' }; // prettier-ignore
  inScene(
    'town',
    {
      id: 'cornelia', kind: 'person', at: 9, on: 'help', side: 'Civilian', face: 'CH', look: [0.1, 0.5, 1],
      line: 'A nurse of 23, called too young',
      name: 'Cornelia Hancock', role: 'Volunteer nurse from New Jersey',
      text: 'The head of the army’s nurses refused her as too young. She went anyway and arrived on 6 July, when the need was so great that ' +
        'nobody asked her age. She fed the wounded, dressed wounds and wrote letters home for them.',
      note: 'She worked in the hospital of the Second Corps, outside this model. Here she stands for all the nurses.',
      after: 'She nursed soldiers until the war ended, and then opened a school for Black children in South Carolina.',
      sources: [NURSE, xwiki('Cornelia Hancock', 'Cornelia_Hancock')],
    },
    {
      id: 'cornelia-letter', kind: 'letter', at: 9, of: 'cornelia',
      line: 'About writing to soldiers’ wives',
      name: 'Cornelia Hancock on her work', role: 'From a letter of July 1863',
      day: 'About the days after 6 July',
      quote: 'I would get on first rate if they would not ask me to write to their wives; that I cannot do without crying, which is not pleasant ' +
        'to either party.',
      text: 'Many of the men she wrote for knew that they would not live.',
      after: 'Her letters were printed as a book after her death.',
      sources: [NURSE],
    },
    {
      id: 'courthouse', kind: 'fact', at: 6, spot: [79, -351], look: [0.8, 0.55, 0.3], far: 40,
      line: 'Every large building was full',
      name: 'Hospitals everywhere', role: 'The county courthouse and the streets round it',
      text: 'About 14,000 Union and 6,800 Confederate wounded had to be cared for. They lay in houses, churches and barns, and when there was no ' +
        'room left, in gardens and in the open. Doctors worked day and night, and some fainted from exhaustion.',
      note: 'How many men lay in this street is not known. The rows of wounded here are a sketch.',
      after: 'On 22 July a great hospital of tents opened east of the town, and the houses slowly emptied.',
      sources: [CAMP],
    },
    {
      id: 'ambulances', kind: 'fact', at: 11, spot: [91, -330], look: [0.25, 0.6, 0.76], far: 42,
      line: 'Six ambulances for each army corps',
      name: 'Not enough wagons', role: 'Ambulance wagons in Baltimore Street',
      text: 'The army had to follow Lee and took most of its doctors and wagons along. Its chief doctor left six ambulances and four wagons ' +
        'from each corps to bring thousands of men from the field hospitals to the railroad.',
      after: 'Trains then took the men who could travel to hospitals in the cities.',
      sources: [CAMP, xwiki('Jonathan Letterman', 'Jonathan_Letterman')],
    },
  );
  inScene(
    'address',
    {
      id: 'lincoln', kind: 'person', at: 26, on: 'lincoln', side: 'Civilian', face: 'AL', look: [-0.75, 0.3, -0.6],
      line: 'Spoke for about two minutes',
      name: 'President Abraham Lincoln', role: 'Invited to add a few words',
      text: 'He was not the main speaker. He read about 270 words from a sheet of paper. He did not name the battle or the enemy. He said that the ' +
        'living must finish the work of the dead, so that the nation would have “a new birth of freedom”.',
      note: 'People who were there disagree about how the crowd answered: some heard applause, others remembered silence.',
      after: 'Schoolchildren still learn the speech by heart.',
      sources: [ADDRESS],
    },
    {
      id: 'everett', kind: 'person', at: 18, on: 'guests', side: 'Civilian', face: 'EE', look: [-0.75, 0.34, -0.6],
      line: 'The main speaker of the day',
      name: 'Edward Everett', role: 'Famous speaker, once governor of Massachusetts',
      text: 'He told the story of the battle from beginning to end, and spoke for about two hours. The crowd had come to hear him. The President’s ' +
        'words were meant only as a short closing.',
      after: 'The next day he wrote to Lincoln that the President had come as near to the heart of the day in two minutes as he had in two hours.',
      sources: [xwiki('Edward Everett', 'Edward_Everett'), ADDRESS],
    },
    {
      id: 'biggs', kind: 'person', as: 'civBiggs', at: 45, spot: [66, -176], side: 'Civilian', face: 'BB',
      line: 'Gave the dead their graves',
      name: 'Basil Biggs', role: 'Black farmer and animal doctor of Gettysburg',
      text: 'He had moved here so that his children could go to school, and he had helped people escape from slavery. From October 1863 he and ' +
        'his workers took up the Union dead from the fields and buried them in the new national cemetery.',
      note: 'He is shown beside the new graves.',
      after: 'With the money he bought a farm, and he helped to found a burial ground for Black people of the town.',
      sources: [xwiki('Basil Biggs', 'Basil_Biggs'), { label: 'American Battlefield Trust: African Americans in Gettysburg',
        url: 'https://www.battlefields.org/learn/articles/african-americans-gettysburg' }],
    },
    {
      id: 'wills', kind: 'person', as: 'civMan', at: 22, spot: [116, -128], side: 'Civilian', face: 'DW', look: [-0.6, 0.5, -0.6],
      line: 'The cemetery was his work',
      name: 'David Wills', role: 'Lawyer of Gettysburg, 32 years old',
      text: 'He wrote to the governors of the states and got land and money for a cemetery. He also asked the President to come. Lincoln slept ' +
        'in his house on the town square and finished the speech there.',
      note: 'He is shown beside the platform; his real place is not known.',
      after: 'His house is a museum today.',
      sources: [WILLS, ADDRESS],
    },
    {
      id: 'address', kind: 'fact', at: 31, spot: [101, -131], look: [-0.7, 0.34, -0.62], far: 34,
      line: 'Two minutes that people remember',
      name: 'The Gettysburg Address', role: 'President Lincoln, 19 November 1863',
      text: 'The new cemetery for the Union dead was opened on this hill. Lincoln spoke for about two minutes, only some 270 words. He called for ' +
        '“a new birth of freedom”, and for “government of the people, by the people, for the people”.',
      after: 'Most of the Union dead of the battle lie there, many of them without a name.',
      sources: [{ label: 'Wikipedia: Gettysburg Address', url: 'https://en.wikipedia.org/wiki/Gettysburg_Address' }],
    },
    {
      id: 'where-platform', kind: 'fact', at: 20, spot: [103, -127], look: [-0.5, 0.7, 0.5], far: 52,
      line: 'For years people looked elsewhere',
      name: 'Where did Lincoln stand?', role: 'The speakers’ platform',
      text: 'Nobody marked the place. For a long time people thought that he spoke where the tall monument stands now. Old photographs show a ' +
        'flagpole there. The platform stood a little farther up, inside the older town cemetery.',
      note: 'Ground is one fifth of its real size in this model, so the pole and the platform are closer together than they were.',
      after: 'A sign at the fence between the two cemeteries now tells visitors so.',
      sources: [ADDRESS],
    },
    {
      id: 'graves', kind: 'fact', at: 44, spot: [70, -163], look: [-0.4, 0.62, 0.7], far: 66,
      line: 'Half-circles, with no rank above another',
      name: 'The graves of the Union soldiers', role: 'Laid out by William Saunders',
      text: 'The graves lie in half-circles, state by state, with the same plain stone for every man. The work was not finished on this day. It ' +
        'went on from 27 October until 18 March, and 3,512 dead were brought here.',
      note: 'The wooden boards are a sketch; the stones came later.',
      after: 'Nearly a thousand of them could not be named.',
      sources: [CEMETERY],
    },
    {
      id: 'southern-dead', kind: 'fact', at: 47, spot: [30, -128], look: [0.6, 0.6, 0.5], far: 110,
      line: 'No place for them here',
      name: 'And the Confederate dead?', role: 'Left in their graves on the fields',
      text: 'This cemetery was for Union soldiers only. The Confederates stayed where they had been buried on the farms. In the 1870s, groups ' +
        'of women in the South collected money to bring them home. Dr. Rufus Weaver found 3,320 of them.',
      after: 'Of these men, 2,935 were buried again in Hollywood Cemetery in Richmond, where General Pickett lies too.',
      sources: [WEAVER, HOLLYWOOD],
    },
  );
} // prettier-ignore
