// Where everybody stood on 3 July 1863, about one in the afternoon. x and z are map metres, h = the way they face in compass degrees.
// Places come from the battlefield's own tablets where those mark 3 July, and are approximate elsewhere (SOURCES.md).
'use strict';
// id in roster.js | who led it that afternoon | x | z | h | files side by side | pose. '*' = every regiment drawn by itself
const BRIGADES_U = `
I-1-1|Robinson|244|-168|10|8|port
I-1-2|Cutler|266|-176|10|8|port
I-2-1|Coulter|64|-88|280|8|rest
I-2-2|Baxter|50|-98|280|8|prone
I-3-1|Rowley|30|100|270|8|prone
I-3-2|Dana|26|78|270|8|prone
I-3-3|Stannard|-6|96|270|*|prone
II-1-1|McKeen|19|184|270|8|prone
II-1-2|Kelly|19|200|270|8|prone
II-1-3|Fraser|19|168|270|8|prone
II-1-4|Brooke|18|152|270|8|prone
II-2-1|Harrow|4|72|270|*|prone
II-2-2|Webb|4|18|270|*|prone
II-2-3|Hall|4|47|270|*|prone
II-3-1|Carroll|142|-188|40|6|port
II-3-2|Smyth|15|-18|270|*|prone
II-3-3|Sherrill|15|-52|270|*|prone
III-1-1|Tippin|70|62|270|8|rest
III-1-2|Berdan|74|84|270|8|rest
III-1-3|de Trobriand|78|108|270|8|rest
III-2-1|Carr|66|134|270|8|rest
III-2-2|Brewster|68|156|270|8|rest
III-2-3|Burling|72|178|270|8|rest
V-1-1|Tilton|-26|556|270|8|port
V-1-2|Sweitzer|2|428|270|8|rest
V-1-3|Rice|26|456|270|8|rest
V-2-1|Day|22|486|270|8|rest
V-2-2|Burbank|18|408|270|8|rest
V-2-3|Garrard|-4|486|270|10|port
V-3-1|McCandless|-52|396|270|8|prone
V-3-3|Fisher|-56|584|280|8|port
VI-1-1|Torbert|24|290|270|8|prone
VI-1-2|Bartlett|-2|376|270|8|rest
VI-1-3|Russell|120|618|200|8|rest
VI-2-2|Grant|70|628|200|8|rest
VI-2-3|Neill|410|120|20|8|port
VI-3-1|Shaler|236|-92|40|8|rest
VI-3-2|Eustis|38|374|270|8|rest
VI-3-3|Nevin|-24|362|270|8|prone
XI-1-1|von Gilsa|156|-190|40|8|kneel
XI-1-2|Harris|150|-206|20|8|kneel
XI-2-1|Coster|120|-212|350|8|kneel
XI-2-2|Orland Smith|56|-140|290|8|prone
XI-3-1|von Amsberg|96|-190|320|8|kneel
XI-3-2|Krzyzanowski|86|-168|310|8|rest
XII-1-1|McDougall|318|-54|80|8|port
XII-1-2|Lockwood|276|-104|60|8|rest
XII-1-3|Colgrove|344|0|40|8|port
XII-2-1|Candy|290|-106|80|8|rest
XII-2-2|Cobham|306|-84|80|6|kneel
XII-2-3|Greene|296|-136|75|10|kneel`;
const BRIGADES_C = `
CS-Garnett|Garnett|-246|14|92|*|prone
CS-Kemper|Kemper|-250|60|92|*|prone
CS-Armistead|Armistead|-272|30|92|*|prone
CS-Archer|Fry|-214|-48|96|*|prone
CS-Pettigrew|Marshall|-210|-84|98|*|prone
CS-Davis|Davis|-202|-116|100|*|prone
CS-Brockenbrough|Brockenbrough|-196|-148|102|*|prone
CS-Scales|Lowrance|-226|-86|98|*|prone
CS-Lane|Lane|-218|-126|100|*|prone
CS-Wilcox|Wilcox|-226|112|92|8|prone
CS-Perry|Lang|-228|90|92|6|prone
CS-Wright|Wright|-292|8|92|8|rest
CS-Posey|Posey|-234|-40|96|8|rest
CS-Mahone|Mahone|-236|-66|98|8|rest
CS-Thomas|Thomas|-24|-206|130|8|prone
CS-McGowan|Perrin|-10|-222|130|8|prone
CS-Doles|Doles|40|-262|150|8|prone
CS-Iverson|Iverson|8|-240|140|6|prone
CS-Ramseur|Ramseur|24|-252|145|8|prone
CS-Kershaw|Kershaw|-206|392|80|8|rest
CS-Semmes|Bryan|-196|414|80|8|rest
CS-Barksdale|Humphreys|-262|306|80|8|rest
CS-Wofford|Wofford|-210|336|80|8|rest
CS-Benning|Benning|-122|486|80|8|kneel
CS-Robertson|Robertson|-108|508|80|8|port
CS-Law|Sheffield|-88|566|80|8|port
CS-Anderson|Luffman|-268|606|170|8|rest
CS-Hays|Hays|166|-262|190|8|prone
CS-Hoke|Godwin|188|-266|200|6|prone
CS-Gordon|Gordon|214|-262|205|8|prone
CS-Smith|Smith|352|-40|260|6|prone
CS-Walker|Walker|354|-64|260|8|prone
CS-Steuart|Steuart|354|-86|260|8|prone
CS-Daniel|Daniel|350|-112|255|8|prone
CS-ONeal|O’Neal|346|-134|250|8|prone
CS-Nicholls|Williams|340|-160|245|8|prone
CS-Jones|Dungan|330|-182|240|8|prone`;
// name | x | z | h | bronze Napoleons (1) or iron rifles (0)
const BATTERIES_U = `
Woodruff’s, 1st U.S. Artillery, I|26|-70|275|1
Arnold’s, 1st Rhode Island, A|18|-4|270|0
Rorty’s, 1st New York, B|10|60|270|0
Weir’s, 5th U.S. Artillery, C|10|82|270|1
Daniels’s, 9th Michigan|8|122|270|0
Thomas’s, 4th U.S. Artillery, C|10|134|270|1
Parsons’s, 1st New Jersey, A|18|143|270|0
Cooper’s, 1st Pennsylvania, B|24|161|270|0
Phillips’s, 5th Massachusetts|25|171|270|0
Hart’s, 15th New York|26|182|270|1
Thompson’s, Pennsylvania, C and F|27|193|270|0
Sterling’s, 2nd Connecticut|29|205|270|0
Clark’s, 1st New Jersey, B|29|215|270|0
Dow’s, 6th Maine|31|225|270|1
Ames’s, 1st New York, G|32|235|270|1
Gibbs’s, 1st Ohio, L|-2|442|270|1
Walcott’s, 3rd Massachusetts, C|-28|378|270|1
Rittenhouse’s (Hazlett’s), 5th U.S., D|-6|474|300|0
Eakin’s, 1st U.S. Artillery, H|88|-132|290|1
Hill’s, West Virginia, C|83|-119|290|0
Norton’s, 1st Ohio, H|84|-106|285|0
Edgell’s, 1st New Hampshire|72|-104|285|0
McCartney’s, 1st Massachusetts|82|-94|285|1
Bancroft’s, 4th U.S. Artillery, G|97|-146|300|1
Taft’s, 5th New York|106|-148|310|0
Dilger’s, 1st Ohio, I|108|-172|315|1
Stewart’s, 4th U.S. Artillery, B|122|-178|0|1
Wiedrich’s, 1st New York, I|128|-192|45|0
Ricketts’s, 1st Pennsylvania, F and G|134|-183|50|0
Reynolds’s, 1st New York, L|140|-164|50|0
Stevens’s, 5th Maine|210|-132|0|1
Rugg’s, 4th U.S. Artillery, F|215|6|60|1
Kinzie’s, 5th U.S. Artillery, K|220|18|60|1
Atwell’s, Pennsylvania, E|290|160|15|0
Rigby’s, 1st Maryland, A|300|170|15|0
Winegar’s, 1st New York, M|286|150|15|0`;
const BATTERIES_C = `
Miller’s, Washington Artillery|-232|262|85|1
Squires’s, Washington Artillery|-238|276|85|0
Norcom’s, Washington Artillery|-228|249|86|1
Richardson’s, Washington Artillery|-226|236|86|1
Taylor’s, Virginia|-224|222|88|1
Parker’s, Virginia|-222|208|88|0
Jordan’s, Virginia|-220|196|88|0
Rhett’s, South Carolina|-218|184|88|1
Moody’s, Louisiana|-216|172|88|0
Woolfolk’s, Virginia|-213|160|88|0
Stribling’s, Virginia|-210|147|90|1
Caskie’s, Virginia|-208|134|90|0
Macon’s, Virginia|-206|121|90|0
Blount’s, Virginia|-204|108|90|1
Carlton’s, Georgia|-203|78|90|0
Fraser’s, Georgia|-202|66|90|0
McCarthy’s, Virginia|-201|54|91|1
Manly’s, North Carolina|-200|42|91|1
Ward’s, Mississippi|-198|24|92|1
Brooke’s, Virginia|-196|10|92|1
Wyatt’s, Virginia|-194|-28|96|0
Graham’s, North Carolina|-190|-46|96|1
Wingfield’s, Georgia|-184|-68|98|0
Ross’s, Georgia|-180|-82|98|0
Johnston’s (Crenshaw’s), Virginia|-174|-100|100|1
Marye’s, Virginia|-170|-114|100|0
Zimmerman’s, South Carolina|-167|-130|102|0
McGraw’s, Virginia|-164|-146|102|1
Brander’s, Virginia|-154|-186|105|0
Moore’s, Virginia|-150|-206|108|0
Grandy’s, Virginia|-148|-196|108|0
Lewis’s, Virginia|-147|-264|110|0
Maurin’s, Louisiana|-144|-278|110|0
Griffin’s, Virginia|-142|-290|112|0
Watson’s, Virginia|-140|-300|112|0
Rice’s, Virginia|-137|-315|112|1
Hurt’s, Alabama|-138|-332|114|0
Wallace’s, Virginia|-135|-346|114|0
Cunningham’s, Virginia|-134|-376|116|0
Smith’s, Virginia|-136|-388|116|0
Hurt’s Whitworth rifles, Alabama|-129|-785|165|0
Graham’s, Virginia|396|-344|215|0
Carpenter’s, Virginia|387|-318|215|0`;
const CORPS = { I: 'First', II: 'Second', III: 'Third', V: 'Fifth', VI: 'Sixth', XI: 'Eleventh', XII: 'Twelfth' };
const STATES = {
  NY: 'New York',
  PA: 'Pennsylvania',
  MA: 'Massachusetts',
  WI: 'Wisconsin',
  IN: 'Indiana',
  MI: 'Michigan',
  ME: 'Maine',
  VT: 'Vermont',
  NJ: 'New Jersey',
  OH: 'Ohio',
  CT: 'Connecticut',
  MD: 'Maryland',
  DE: 'Delaware',
  MN: 'Minnesota',
  RI: 'Rhode Island',
  NH: 'New Hampshire',
  IL: 'Illinois',
  WV: 'West Virginia',
  US: 'U.S.',
  VA: 'Virginia',
  NC: 'North Carolina',
  SC: 'South Carolina',
  GA: 'Georgia',
  AL: 'Alabama',
  MS: 'Mississippi',
  LA: 'Louisiana',
  TX: 'Texas',
  FL: 'Florida',
  TN: 'Tennessee',
  AR: 'Arkansas',
};
const inFull = s =>
  s
    .replace(/\b([A-Z]{2})\b/g, (a, k) => STATES[k] || a)
    .replace(/ Bn$/, ' Battalion')
    .replace(/ SS$/, ' Sharpshooters');
const rows = s =>
  s
    .trim()
    .split('\n')
    .map(l => l.split('|'));
const possessive = n => n + '’s';
// The regiments' own order, north to south, for brigades drawn regiment by regiment. '@x,z' = a place of its own, from its monument.
// Not confirmed: Davis, Brockenbrough. Armistead's order differs between sources.
const ORDER = {
  'II-2-2': '71st PA@3,5 69th PA@3,27 72nd PA@25,6 106th PA@25,16',
  'II-2-3': '59th NY@3.5,36 7th MI@3.5,42 20th MA@3.5,49 42nd NY@17,41 19th MA@17,48',
  'II-2-1': '19th ME@3,57 15th MA@3,64 1st MN@3,71 82nd NY@3,78',
  'II-3-2': '108th NY@30,-62 12th NJ@16,-40 1st DE@16,-26 14th CT@16,-11 10th NY@34,-18',
  'II-3-3': '126th NY@33,-73 111th NY@23,-46 125th NY@23,-32 39th NY@23,-20',
  'I-3-3': '13th VT@-4,86 16th VT@-4,95 14th VT@-4,104',
  'CS-Garnett': '56th VA,28th VA,19th VA,18th VA,8th VA',
  'CS-Kemper': '3rd VA,7th VA,1st VA,11th VA,24th VA',
  'CS-Armistead': '38th VA,57th VA,53rd VA,9th VA,14th VA',
  'CS-Archer': '5th AL Bn,7th TN,14th TN,13th AL,1st TN',
  'CS-Pettigrew': '11th NC,26th NC,47th NC,52nd NC',
  'CS-Davis': '11th MS,42nd MS,2nd MS,55th NC',
  'CS-Brockenbrough': '55th VA,47th VA,40th VA,22nd VA Bn',
  'CS-Lane': '33rd NC,18th NC,28th NC,37th NC,7th NC',
  'CS-Scales': '38th NC,13th NC,34th NC,22nd NC,16th NC',
};
const ALONE = { '106th PA': ' (two companies; the rest were on Cemetery Hill)', '8th OH': ' (out in front as skirmishers)' };
function regimentsOf(id) {
  // [name, x, z] in order; x and z only when it has a place of its own
  const o = ORDER[id];
  if (!o) return ROSTER[id].split(', ').map(n => [n]);
  if (!o.includes('@')) return o.split(',').map(n => [n]);
  return o.split(/ (?=\d+\w\w )/).map(s => {
    const [n, at] = s.split('@');
    return [n, ...at.split(',').map(Number)];
  });
}
function brigadeRows(table, side) {
  // one row per brigade, or per regiment where the coming attack will strike
  const out = [];
  for (const [id, boss, x, z, h, files, pose] of rows(table)) {
    const regs = regimentsOf(id),
      corps = CORPS[id.split('-')[0]],
      own = `${possessive(boss)} brigade${corps ? `, ${corps} Corps` : ''}`,
      yaw = heading(+h),
      kinds = side === 'C' ? ['csHat', 'csHat', 'csCap'] : id === 'I-1-1' ? ['usIron'] : ['us'],
      flag = side === 'C' ? 'csFlag' : 'usNat',
      base = { side, yaw, pose, kinds, flag };
    if (files !== '*') {
      out.push(
        Object.assign(
          {
            id,
            name: own,
            about: regs.map(q => inFull(q[0]) + (ALONE[q[0]] || '')).join(', '),
            x: +x,
            z: +z,
            files: +files,
            drum: side === 'U' && pose === 'rest',
            boss: side === 'C' ? 'csOff' : 'usOff',
          },
          base,
        ),
      );
      continue;
    }
    const mid = { x: +x, z: +z, yaw };
    regs.forEach(([g, px, pz], i) => {
      const right = side === 'C' ? 1 : -1, // north to south is left to right for men facing east, right to left facing west
        [a, b] = px === undefined ? spotIn(mid, 0, right * (i - (regs.length - 1) / 2) * 7.2) : [px, pz];
      out.push(
        Object.assign({}, base, {
          id: id + ':' + g,
          name: inFull(g),
          about: own + (ALONE[g] || ''),
          colour: side === 'U' ? 'usReg' : null,
          x: a,
          z: b,
          files: 5,
          flag: g === '69th PA' ? 'usIrish' : flag,
          boss: i ? null : side === 'C' ? 'csOff' : 'usOff',
        }),
      );
    });
  }
  return out;
}
