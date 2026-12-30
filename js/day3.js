// The afternoon of 3 July and the rain of 4 July. The men at the Angle come from units.js; everybody else is here.
'use strict';
const MARCH_IN = 37.5; // seconds from Seminary Ridge to the place where the scene at the Angle begins
CASTS.cannonade = { ready: true }; // the armies of field3.js
CASTS.charge = {
  // unit: files struck down on the open ground, between these two moments
  fire: { low1c: [2, 24, 50], low2d: [2, 24, 50], lan1d: [2, 24, 50], lan2d: [2, 24, 50], fry3: [1, 24, 48], fry4: [1, 24, 48], mar3: [1, 24, 48], sup1d: [2, 24, 44], sup2d: [2, 24, 44], sup3d: [2, 24, 44], sup4d: [2, 24, 44], kem2d: [2, 24, 46], kem5d: [2, 24, 46],
    va56: [1, 34, 50], va28: [1, 30, 48], va19: [1, 30, 50], va18: [1, 32, 50], va8: [1, 28, 48], kem1: [2, 22, 46], kem2: [2, 24, 46], kem3: [2, 24, 46], fry1: [2, 24, 46], fry2: [2, 23, 44], mar1: [2, 22, 42], mar2: [2, 23, 44], dav1: [2, 22, 44], dav2: [2, 20, 40], bro1: [1, 20, 30], low1: [1, 24, 46], low2: [1, 24, 46], lan1: [1, 26, 46], lan2: [1, 24, 46] }, // prettier-ignore
  first: () => angleUnits(MARCH_IN),
  guns: `
arnold|Woodruff’s battery, 1st U.S. Artillery, I|U|27,-72|268|22|6|90|nap
cowan|Cowan’s battery, 1st New York|U|6,38.5|270|24|5|84|
rorty|Rorty’s battery, 1st New York, B|U|9,63|270|26|6|90|
mcg1|McGilvery’s artillery line|U|10,126|285|6|6|90|team
mcg2|McGilvery’s artillery line|U|14,146|290|9|6|90|team
mcg3|McGilvery’s artillery line|U|20,168|295|12|7|90|team
osb1|Osborn’s artillery, Cemetery Hill|U|82,-118|255|4|6|90|team
osb2|Osborn’s artillery, Cemetery Hill|U|84,-100|255|8|6|90|team
cs1|Confederate artillery|C|-202,60|90|2|14|30|team
cs2|Confederate artillery|C|-198,14|90|4|14|30|team
cs3|Confederate artillery|C|-206,146|88|3|14|40|team
cs4|Confederate artillery|C|-186,-92|98|5|14|30|team`,
  units: `
kem1|3rd Virginia|Kemper’s brigade, Pickett’s division|C|-188,83|90|8|climb p2.8 g1.15|m -52,83 2; m -18,52 1; f 10 2; b -52,83 1; b -120,83; s *
kem2|7th Virginia|Kemper’s brigade, Pickett’s division|C|-188,94|90|8|climb p2.8 g1.15|m -52,94 2; m -18,63 1; f 9 2; b -52,94 1; b -120,94; s *
kem3|1st Virginia|Kemper’s brigade, Pickett’s division|C|-188,105|90|8|climb p2.8 g1.15|m -52,105 2; m -18,74 1; f 8 2; b -52,105 1; b -120,105; s *
kem4|11th Virginia|Kemper’s brigade, Pickett’s division|C|-188,116|90|8|climb p2.8 g1.15|m -52,116 2; m -20,85 1; f 6 3; b -52,116; b -120,116; s *
kem5|24th Virginia|Kemper’s brigade, Pickett’s division|C|-188,127|90|8|climb p2.8 g1.15|m -52,127 2; m -22,96 1; f 4 3; b -52,127; b -120,127; s *
fry1|14th Tennessee|Fry’s (Archer’s) brigade|C|-160,-19|90|9|climb|s 4; m 2,-19 2; f 10 3; b -80,-19 1; s *
fry2|13th Alabama|Fry’s (Archer’s) brigade|C|-158,-39|90|9|climb|s 4; m 2,-39 3; f 9 3; b -80,-39 1; s *
mar1|26th North Carolina|Marshall’s (Pettigrew’s) brigade|C|-154,-50|90|9|climb|s 4; m 1,-50 3; f 8 3; b -80,-50 1; s *
mar2|11th North Carolina|Marshall’s (Pettigrew’s) brigade|C|-152,-61|90|8|climb|s 4; m 3,-61 3; f 7 3; b -80,-61 1; s *
dav1|11th Mississippi|Davis’s brigade|C|-146,-105|92|9|climb|s 5; m -26,-105 4; f 7 3; b -100,-105 1; s *
dav2|2nd Mississippi|Davis’s brigade|C|-144,-116|92|9|climb|s 5; m -32,-116 4; f 5 3; b -100,-116 1; s *
bro1|55th Virginia|Brockenbrough’s brigade, the first to give way|C|-140,-128|94|9||s 6; m -62,-128 4; f 4 2; b -132,-128 1; s *
bro2|47th Virginia|Brockenbrough’s brigade, the first to give way|C|-138,-139|94|9||s 6; m -66,-139 4; f 3 2; b -132,-139 1; s *
sup1|Armistead’s brigade|Men who got no further than the road|C|-216,-4|90|9|p2.8|m -84,-4 1; s 14; b -170,-4; s *
sup2|Armistead’s brigade|Men who got no further than the road|C|-216,8|90|9|p2.8|m -84,8 1; s 14; b -170,8; s *
sup3|Garnett’s brigade|Men who got no further than the road|C|-216,20|90|9|p2.8|m -84,20 1; s 14; b -170,20; s *
sup4|Garnett’s brigade|Men who got no further than the road|C|-216,32|90|9|p2.8|m -84,32 1; s 14; b -170,32; s *
low1|38th North Carolina|Lowrance’s (Scales’s) brigade, under Trimble|C|-176,-19|90|6|climb|s 4; m -14,-19 1; s 9; b -100,-19; s *
low2|13th North Carolina|Lowrance’s (Scales’s) brigade, under Trimble|C|-174,-39|90|6|climb|s 4; m -14,-39 1; s 8; b -100,-39; s *
lan1|37th North Carolina|Lane’s brigade, under Trimble|C|-170,-50|90|6|climb|s 4; m -15,-50 1; s 7; b -100,-50; s *
lan2|33rd North Carolina|Lane’s brigade, under Trimble|C|-168,-61|90|6|climb|s 4; m -17,-61 1; s 6; b -100,-61; s *
wil1|Wilcox’s brigade|Alabama regiments, sent forward too late|C|-196,150|90|14||s 48; m -118,150 3; f 4 1; b -190,150; s *
lang|Lang’s brigade|Florida regiments, sent forward too late|C|-196,168|90|11||s 49; m -120,168 3; f 4 1; b -190,168; s *
14ct|14th Connecticut|Smyth’s brigade, Second Corps|U|15.6,-21|270|9|low|k 48; f *
1de|1st Delaware|Smyth’s brigade, Second Corps|U|15.6,-32|270|9|low|k 48; f *
12nj|12th New Jersey|Smyth’s brigade, Second Corps|U|15.6,-43|270|9|low|k 48; f *
111ny|111th New York|Sherrill’s brigade, Second Corps|U|15.8,-54|270|9|low|k 47; f *
125ny|125th New York|Sherrill’s brigade, Second Corps|U|17.4,-68|270|9||s 46; f *
126ny|126th New York|Sherrill’s brigade, Second Corps, swung forward on the flank|U|20,-90|262|11||s 30; f *
8oh|8th Ohio|Carroll’s brigade; one small regiment firing into the flank|U|-6,-138|250|11||f 40; a 215; f *
59ny|59th New York|Hall’s brigade, Second Corps|U|2,47.5|270|8|low|k 46; f *
7mi|7th Michigan|Hall’s brigade, Second Corps|U|2,56|270|7|low|k 46; f *
20ma|20th Massachusetts|Hall’s brigade, Second Corps|U|3,71|270|9|low|k 47; f *
19me|19th Maine|Harrow’s brigade, Second Corps|U|3,81|270|9|low|k 47; f *
15ma|15th Massachusetts|Harrow’s brigade, Second Corps|U|3.4,91|270|8|low|k 48; f *
42ny|42nd New York|Hall’s brigade, running to the break in the line|U|20,50|270|8|g1.5|s 70; c 19,24; f *
19ma|19th Massachusetts|Hall’s brigade, running to the break in the line|U|25,50|270|8|g1.5|s 71.5; c 24,29; s *
106pa|106th Pennsylvania|Webb’s brigade, two companies|U|29,14|270|7||s 60; s *
13vt|13th Vermont|Stannard’s brigade, First Corps|U|-7,104|270|10||s 47; m -21,104; wr 90 6; f *
16vt|16th Vermont|Stannard’s brigade, First Corps|U|-7,118|270|10||s 47; m -37,118; wr 90 6; f 10; s *
14vt|14th Vermont|Stannard’s brigade, First Corps, in reserve|U|-4,131|270|12||l *
hays|General Alexander Hays|He commanded this part of the wall|U|24,-36|270|1|officer|s *
hanc|General Hancock|Badly wounded near Stannard’s men during the attack|U|4,97|270|1|officer h62.5|s 60`,
  // further lines (crowd.js): behind which regiment | id | name | about | metres
  more: `
kem1|kem1b||Kemper’s brigade, Pickett’s division|6
kem2|kem2b||Kemper’s brigade, Pickett’s division|6
kem2|kem2c||Kemper’s brigade, Pickett’s division|12
kem2|kem2d||Kemper’s brigade, Pickett’s division|18
kem3|kem3c||Kemper’s brigade, Pickett’s division|12
kem3|kem3d||Kemper’s brigade, Pickett’s division|18
kem4|kem4b||Kemper’s brigade, Pickett’s division|7.5
kem5|kem5b||Kemper’s brigade, Pickett’s division|6
kem5|kem5c||Kemper’s brigade, Pickett’s division|12
kem5|kem5d||Kemper’s brigade, Pickett’s division|18
fry1|fry3|7th Tennessee|Fry’s (Archer’s) brigade|5.5
fry2|fry4|1st Tennessee|Fry’s (Archer’s) brigade|5.5
mar1|mar3|47th North Carolina|Marshall’s (Pettigrew’s) brigade|5.5
dav1|dav1b|42nd Mississippi|Davis’s brigade|6
dav1|dav1c|11th Mississippi|Davis’s brigade|12
dav1|dav1d|42nd Mississippi|Davis’s brigade|18
dav2|dav2b|55th North Carolina|Davis’s brigade|6
dav2|dav2c|2nd Mississippi|Davis’s brigade|12
dav2|dav2d|55th North Carolina|Davis’s brigade|18
bro1|bro1b|40th Virginia|Brockenbrough’s brigade, the first to give way|6
bro1|bro1c|55th Virginia|Brockenbrough’s brigade, the first to give way|12
bro1|bro1d|40th Virginia|Brockenbrough’s brigade, the first to give way|18
bro2|bro2b|22nd Virginia Battalion|Brockenbrough’s brigade, the first to give way|6
bro2|bro2c|47th Virginia|Brockenbrough’s brigade, the first to give way|12
bro2|bro2d|22nd Virginia Battalion|Brockenbrough’s brigade, the first to give way|18
low1|low1b|34th North Carolina|Lowrance’s (Scales’s) brigade, under Trimble|6
low1|low1c|22nd North Carolina|Lowrance’s (Scales’s) brigade, under Trimble|12
low2|low2b|16th North Carolina|Lowrance’s (Scales’s) brigade, under Trimble|6
low2|low2c|34th North Carolina|Lowrance’s (Scales’s) brigade, under Trimble|12
low2|low2d|13th North Carolina|Lowrance’s (Scales’s) brigade, under Trimble|18
lan1|lan1b|28th North Carolina|Lane’s brigade, under Trimble|6
lan1|lan1c|7th North Carolina|Lane’s brigade, under Trimble|12
lan1|lan1d|37th North Carolina|Lane’s brigade, under Trimble|18
lan2|lan2b|18th North Carolina|Lane’s brigade, under Trimble|6
lan2|lan2c|28th North Carolina|Lane’s brigade, under Trimble|12
lan2|lan2d|33rd North Carolina|Lane’s brigade, under Trimble|18
wil1|wil1b|Wilcox’s brigade|Alabama regiments, sent forward too late|6
lang|langb|Lang’s brigade|Florida regiments, sent forward too late|6
lang|langc|Lang’s brigade|Florida regiments, sent forward too late|12
lang|langd|Lang’s brigade|Florida regiments, sent forward too late|18
sup1|sup1b||Men who got no further than the road|6
sup1|sup1c||Men who got no further than the road|12
sup1|sup1d||Men who got no further than the road|18
sup2|sup2b||Men who got no further than the road|6
sup2|sup2c||Men who got no further than the road|12
sup2|sup2d||Men who got no further than the road|18
sup3|sup3b||Men who got no further than the road|6
sup3|sup3c||Men who got no further than the road|12
sup3|sup3d||Men who got no further than the road|18
sup4|sup4b||Men who got no further than the road|6
sup4|sup4c||Men who got no further than the road|12
sup4|sup4d||Men who got no further than the road|18`,
  waiting: {
    leave: /^(hancock|cowan|cushing|brown|wagon|sk|bU0|bU2|II-2-2|I-3-3|CS-(Garnett|Kemper|Armistead|Archer|Pettigrew|Davis|Brockenbrough|Scales|Lane|Wilcox|Perry))/,
    lines: [3, 1],
  },
};
CASTS.rain = {
  first: (r, len) => {
    const pike = roadCalled('Chambersburg Pike'),
      hag = roadCalled('Hagerstown Road'),
      west = new Path(pike.slice(1, 4), 6),
      fair = new Path(hag.slice(1, 4), 8),
      side = 'C',
      out = [];
    for (let i = 0; i < 14; i++) {
      const w = teamOn(west, 330 - i * 17, [['walk', 1.5 * len, len]], 'C', r, { wagon: true, pairs: 2 });
      out.push(Object.assign(w, { id: 'wag' + i, name: 'Wagons of the wounded', about: 'A train many miles long left for Virginia in the rain', side }));
    }
    for (let i = 0; i < 5; i++)
      out.push(columnOn({ id: 'gone' + i, name: 'Lee’s army on the way home', about: 'By the Hagerstown Road, through Fairfield', side, path: fair, s0: 278 - i * 52, rows: 26, pace: 2, flag: 'csFlag', kinds: ['csHat', 'csHat', 'csCap'], len }, r)); // prettier-ignore
    return out;
  },
  units: `
sem1|Confederate rearguard|Along Seminary Ridge|C|-206,-60|92|18||r *
sem2|Confederate rearguard|Along Seminary Ridge|C|-196,-150|96|18||r *
sem3|Confederate rearguard|Along Seminary Ridge|C|-186,-236|100|18||r *
sem4|Confederate rearguard|Along Seminary Ridge|C|-222,40|92|18||r *
gib|Second Corps|Holding the ridge; Meade did not attack|U|16,20|270|18||r *
hay|Second Corps|Holding the ridge; Meade did not attack|U|24,-44|270|18||r *
dou|First Corps|Holding the ridge; Meade did not attack|U|14,96|270|18||r *
how|Eleventh Corps|On Cemetery Hill|U|70,-168|300|18||r *
pick|Union skirmishers|Watching the Confederate lines|U|-70,-20|270|10|one g4|r *
pic2|Confederate skirmishers|Watching the Union lines|C|-150,-30|90|10|one g4|r *`,
};
