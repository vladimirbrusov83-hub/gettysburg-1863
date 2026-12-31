// The regiment finder's index: every regiment of the roster, the brigade it belonged to, and in which scenes it stands on the field.
// Worked out from the scenes' own tables (CASTS), so a unit added there is found by itself. How many came and how many were lost: find-numbers.js
'use strict';
// who led each brigade during the battle, as the scenes' tables call it, then other names people know it by
const BRIGADE = {
  'I-1-1': 'Meredith, Iron Brigade', 'I-1-2': 'Cutler', 'I-2-1': 'Paul', 'I-2-2': 'Baxter', 'I-3-1': 'Rowley, Biddle', 'I-3-2': 'Stone, Bucktail Brigade',
  'I-3-3': 'Stannard, Vermont Brigade', 'II-1-1': 'Cross', 'II-1-2': 'Kelly, Irish Brigade', 'II-1-3': 'Zook', 'II-1-4': 'Brooke', 'II-2-1': 'Harrow',
  'II-2-2': 'Webb, Philadelphia Brigade', 'II-2-3': 'Hall', 'II-3-1': 'Carroll', 'II-3-2': 'Smyth', 'II-3-3': 'Sherrill, Willard', 'III-1-1': 'Graham',
  'III-1-2': 'Ward', 'III-1-3': 'De Trobriand', 'III-2-1': 'Carr', 'III-2-2': 'Brewster, Excelsior Brigade', 'III-2-3': 'Burling', 'V-1-1': 'Tilton',
  'V-1-2': 'Sweitzer', 'V-1-3': 'Vincent', 'V-2-1': 'Day, U.S. Regulars', 'V-2-2': 'Burbank, U.S. Regulars', 'V-2-3': 'Weed',
  'V-3-1': 'McCandless, Pennsylvania Reserves', 'V-3-3': 'Fisher, Pennsylvania Reserves', 'VI-1-1': 'Torbert, New Jersey Brigade', 'VI-1-2': 'Bartlett',
  'VI-1-3': 'Russell', 'VI-2-2': 'Grant, Vermont Brigade', 'VI-2-3': 'Neill', 'VI-3-1': 'Shaler', 'VI-3-2': 'Eustis', 'VI-3-3': 'Wheaton, Nevin',
  'XI-1-1': 'Von Gilsa', 'XI-1-2': 'Ames', 'XI-2-1': 'Coster', 'XI-2-2': 'Orland Smith', 'XI-3-1': 'Schimmelfennig, von Amsberg', 'XI-3-2': 'Krzyzanowski',
  'XII-1-1': 'McDougall', 'XII-1-2': 'Lockwood', 'XII-1-3': 'Colgrove', 'XII-2-1': 'Candy', 'XII-2-2': 'Kane', 'XII-2-3': 'Greene',
  'Cav-1-1': 'Gamble', 'Cav-1-2': 'Devin', 'Cav-3-1': 'Farnsworth', 'CS-Walker': 'Walker, Stonewall Brigade', 'CS-Hoke': 'Avery, Hoke',
  'CS-Robertson': 'Robertson, Texas Brigade', 'CS-Hays': 'Hays, Louisiana Tigers', 'CS-Anderson': 'G. T. Anderson', 'CS-ONeal': 'O’Neal', 'CS-Perry': 'Lang, Perry',
  'CS-McGowan': 'Perrin, McGowan', 'CS-Archer': 'Archer, Fry', 'CS-Pettigrew': 'Pettigrew, Marshall', 'CS-Scales': 'Scales, Lowrance',
  'CS-Nicholls': 'Nicholls, Williams',
}; // prettier-ignore
const FINDER = {
  list: null,
  // the armies of the bombardment stand in it by brigade; these few are left out there and shown in the next scene
  late: /^(VI-1-3|VI-2-2|CS-Anderson|V-3-3|VI-2-3)$/,
  namesIn(text) {
    // '25th, 75th and 107th Ohio' -> ['25th Ohio', '75th Ohio', '107th Ohio']
    const out = [];
    for (const m of text.matchAll(/((?:\d+(?:st|nd|rd|th)(?:, | and )?)+) ((?:New |North |South |West |Rhode )?[A-Z][a-z]+|U\.S\.)( Cavalry| Battalion| Rifles| Sharpshooters| Reserves)?/g))
      for (const n of m[1].match(/\d+\w\w/g)) out.push(`${n} ${m[2]}${m[3] || ''}`);
    return out;
  },
  build() {
    if (FINDER.list) return FINDER.list;
    const single = new Map(), // side + regiment -> [[scene, unit, true = drawn by itself]]
      whole = []; // units that stand for a brigade: [side, words, scene, unit]
    for (const s of SCENES) {
      const C = CASTS[s.id];
      for (const [table, col] of [[(C.units || '') + (C.back || ''), 0], [C.more || '', 1]]) {
        const rowsOf = new Map(((C.units || '') + (C.back || '')).trim().split('\n').map(l => l.split('|').map(q => q.trim())).map(q => [q[0], q])); // prettier-ignore
        for (const l of table.trim().split('\n').filter(q => q.includes('|'))) {
          const q = l.split('|').map(w => w.trim()),
            [id, name, about] = q.slice(col),
            side = col ? (rowsOf.get(q[0]) || [])[3] : q[3],
            names = FINDER.namesIn(name);
          if (!name || /skirmishers|pickets/.test(name)) continue;
          for (const n of names) {
            const k = side + n;
            if (!single.has(k)) single.set(k, []);
            if (!single.get(k).some(w => w[0] === s.id)) single.get(k).push([s.id, id]);
          }
          if (!names.length && !col) whole.push([side, `${name}, ${about}`, s.id, id]);
        }
      }
    }
    // the men at the Angle have tables of their own (units.js)
    for (const [side, table] of [['U', UNION], ['C', SOUTHERN.concat(FOLLOWERS)]])
      for (const u of table) {
        const n = u.id === 'va53' ? '53rd Virginia' : FINDER.namesIn(u.name)[0];
        single.set(side + n, (single.get(side + n) || []).filter(w => w[0] !== 'charge').concat([['charge', u.id]]));
      }
    const placed = new Set(rows(BRIGADES_U + '\n' + BRIGADES_C.trim()).map(r => r[0]).concat('Cav-3-1'));
    FINDER.list = Object.entries(ROSTER).flatMap(([key, regs]) => {
      const side = key.startsWith('CS-') ? 'C' : 'U',
        words = BRIGADE[key] || key.slice(3),
        [boss, ...also] = words.split(', '),
        corps = CORPS[key.split('-')[0]],
        own = `${possessive(boss)} brigade`,
        // a table may name the brigade by its leader or by its nickname
        kin = whole.filter(([d, w]) => d === side && words.split(', ').some(b => (/Brigade|Tigers|Regulars/.test(b) ? /^(Iron|Irish|Vermont|Stonewall)/.test(b) && w.includes(b) : new RegExp(`(^|[ ,])${b}’s( Stonewall| Vermont)? [Bb]rigade`).test(w)))); // prettier-ignore
      return regs.split(', ').map(r => {
        const name = inFull(r),
          at = new Map();
        for (const [s, id] of single.get(side + name) || []) at.set(s, { scene: s, on: id, own: true });
        for (const [, w, s, id] of kin) if (!at.has(s) && !(s === 'afternoon' && single.has(side + name) && at.size > 2)) at.set(s, { scene: s, on: id, own: false });
        if (placed.has(key)) {
          const s = FINDER.late.test(key) ? 'charge' : 'cannonade';
          if (!at.has(s)) at.set(s, { scene: s, on: key, reg: r, own: false });
        }
        // two companies with no place of their own stand with the regiment beside them
        if (!at.size) for (const [s, id] of regs.split(', ').map(q => single.get(side + inFull(q))).find(Boolean) || []) at.set(s, { scene: s, on: id, own: false });
        return {
          id: 'unit-' + r, kind: 'unit', key: r, brigade: key, name, own,
          side: side === 'C' ? 'Confederate' : 'Union',
          role: own + (corps ? `, ${corps} Corps` : key.startsWith('Cav') ? ', Cavalry Corps' : ''),
          also: also.join(', '),
          places: SCENES.filter(s => at.has(s.id)).map(s => at.get(s.id)),
        }; // prettier-ignore
      });
    });
    return FINDER.list;
  },
  words(q) {
    // what somebody typed, as plain words: '20th Me. Infantry' -> ['20', 'maine']
    const ONES = 'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth'.split(' '); // prettier-ignore
    const SHORT = { penn: 'pennsylvania', penna: 'pennsylvania', mass: 'massachusetts', conn: 'connecticut', wis: 'wisconsin', mich: 'michigan', minn: 'minnesota',
      ala: 'alabama', miss: 'mississippi', tenn: 'tennessee', tex: 'texas', ark: 'arkansas', fla: 'florida', ill: 'illinois', ind: 'indiana', del: 'delaware' }; // prettier-ignore
    let s = ` ${q.toLowerCase().replace(/[’']s?\b/g, '').replace(/\b([a-z])\.\s?([a-z])\./g, '$1$2').replace(/[^a-z0-9 ]/g, ' ')} `;
    for (const [a, b] of [['north', 'nc'], ['south', 'sc']]) s = s.replace(` ${b} `, ` ${a} carolina `);
    return s
      .split(/\s+/)
      .filter(w => w && !/^(the|of|and|infantry|inf|regiment|reg|regt|volunteers?|vols?|troops)$/.test(w))
      .flatMap(w => {
        const n = w.match(/^(\d+)(st|nd|rd|th|d)?$/);
        if (n) return ['#' + n[1]];
        if (ONES.includes(w)) return ['#' + (ONES.indexOf(w) + 1)];
        const st = STATES[w.toUpperCase()];
        return w === 'us' ? ['us'] : (SHORT[w] || (st && w !== 'in' ? st.toLowerCase().replace(/\./g, '') : w)).split(' ');
      });
  },
  search(q) {
    const W = FINDER.words(q);
    if (!W.length) return [];
    return FINDER.build().filter(e => {
      e.hay = e.hay || FINDER.plain(`${e.name} ${e.own} ${e.also} ${e.side}`);
      return W.every(w => (w[0] === '#' ? parseInt(e.name) === +w.slice(1) : e.hay.some(h => h.startsWith(w))));
    });
  },
  plain: s => s.toLowerCase().replace(/’s?/g, '').replace(/\./g, '').split(/[^a-z0-9]+/),
};
