// Who fights where on 1 July. Positions follow the regimental markers; see SOURCES.md for what is a guess.
'use strict';
const CASTS = {};
const roadCalled = n => ROADS.concat(STREETS).find(o => o.name === n).pts;
CASTS.buford = {
  first: (r, len) => {
    const pike = new Path(
      [
        [-498, -683],
        [-146, -472],
      ],
      4,
    );
    return [
      columnOn({ id: 'heth', name: 'Heth’s division on the march', about: 'Third Corps, coming from Cashtown', side: 'C', path: pike, s0: 40, rows: 22, stop: 112, flag: 'csFlag', kinds: ['csHat', 'csHat', 'csCap'], len }, r), // prettier-ignore
    ];
  },
  guns: `
calef1|Calef’s battery, 2nd U.S. Artillery, A|U|-214,-503|300|4|7|60|team
calef2|Calef’s battery, 2nd U.S. Artillery, A|U|-206,-528|300|6.5|7.5|60|team
pegram1|Pegram’s artillery battalion|C|-436,-598|112|5|8|60|team
pegram2|Pegram’s artillery battalion|C|-430,-566|108|8|8|60|team
pegram3|Pegram’s artillery battalion|C|-440,-672|118|2|9|60|team`,
  units: `
8il|8th Illinois Cavalry|Gamble’s brigade, Buford’s division, on foot|U|-228,-480|292|12|one foot g1.7|f *
12il|12th Illinois Cavalry|Gamble’s brigade, Buford’s division, on foot|U|-224,-540|296|8|one foot g1.7|f *
3in|3rd Indiana Cavalry|Gamble’s brigade, Buford’s division, on foot|U|-212,-572|298|10|one foot g1.7|f *
8ny|8th New York Cavalry|Gamble’s brigade, Buford’s division, on foot|U|-246,-446|285|12|one foot g1.7|f *
pick|Union pickets|Buford’s cavalry falling back on their line|U|-296,-512|292|9|one foot g3|f 5 1; b -262,-498; f *
6ny|6th New York Cavalry|Devin’s brigade, Buford’s division, on foot|U|-188,-690|292|10|one foot g1.7|f *
9ny|9th New York Cavalry|Devin’s brigade, Buford’s division, on foot|U|-170,-722|315|10|one foot g1.7|s *
17pa|17th Pennsylvania Cavalry|Devin’s brigade, Buford’s division, on foot|U|-152,-748|335|10|one foot g1.7|s *
csk1|13th Alabama, skirmishers|Archer’s brigade, Heth’s division|C|-370,-530|108|11|one g3.4|f 3; m -314,-512 1; f *
csk2|5th Alabama Battalion, skirmishers|Archer’s brigade, Heth’s division|C|-376,-500|106|9|one g3.4|f 3; m -324,-474; f *
csk3|42nd Mississippi, skirmishers|Davis’s brigade, Heth’s division|C|-352,-618|118|11|one g3.4|f 3; m -306,-592 1; f *
arch1|1st Tennessee|Archer’s brigade, Heth’s division|C|-420,-534|108|12||m -360,-514; s *
arch2|14th Tennessee|Archer’s brigade, Heth’s division|C|-424,-552|108|12||m -364,-532; s *
arch3|13th Alabama|Archer’s brigade, Heth’s division|C|-416,-512|108|12||m -356,-492; s *
dav1|42nd Mississippi|Davis’s brigade, Heth’s division|C|-420,-668|118|12||m -372,-642; s *
dav2|2nd Mississippi|Davis’s brigade, Heth’s division|C|-412,-688|118|12||m -364,-662; s *
dav3|55th North Carolina|Davis’s brigade, Heth’s division|C|-404,-708|118|12||m -356,-682; s *`,
};
{
  const hold = CASTS.buford.first,
    sets = [
      [-176, -462, 290, 3],
      [-150, -540, 300, 3],
      [-196, -432, 285, 2],
      [-128, -738, 300, 3],
      [-122, -716, 300, 2],
    ];
  CASTS.buford.first = (r, len) =>
    hold(r, len).concat(
      sets.flatMap(([x, z, h, n], i) => {
        const row = { id: 'held' + i, name: 'Led horses', side: 'U', x, z, yaw: heading(h), sets: n },
          u = settle(row, q => heldHorses(q, r), 30);
        return u ? [u] : [];
      }),
    );
}
/* the Iron Brigade and Archer face each other in lanes running 290 degrees through Herbst Woods, so trees can stand between the lanes */
CASTS.reynolds = {
  first: (r, len) => {
    const path = new Path(
        [
          [-206, -452],
          [-222, -470],
          [-246, -470],
        ],
        6,
      ),
      staff = new Path(
        [
          [-196, -440],
          [-210, -458],
          [-232, -459],
        ],
        6,
      ),
      up = new Path(
        [
          [-172, -250],
          [-192, -340],
          [-204, -430],
        ],
        8,
      ),
      u = ridersOn({ id: 'rey', name: 'General Reynolds', about: 'Commander of the Union left wing, shot from his horse here', side: 'U', path, s0: 5, kinds: ['usGen'], legs: [['trot', path.L - 7, 7.5]] }, r), // prettier-ignore
      man = u.men[1];
    // shot in the saddle a moment after he reins in; the horse stays where it is
    man.k[1].t1 = 9;
    man.k.length = 2;
    man.t = 9;
    man.fall('unhorsed');
    return [
      u,
      ridersOn({ id: 'staff', name: 'Reynolds’s staff', about: 'His orderly Charles Veil was beside him', side: 'U', path: staff, s0: 8, kinds: ['trooper', 'trooper'], legs: [['trot', staff.L - 10, 8]] }, r), // prettier-ignore
      columnOn({ id: 'rowley', name: 'More of the First Corps', about: 'Marching up from the Emmitsburg Road', side: 'U', path: up, s0: 60, rows: 26, pace: 2.6, flag: 'usNat', kinds: ['us'], len }, r), // prettier-ignore
    ];
  },
  guns: `
hall1|Hall’s battery, 2nd Maine|U|-232,-541|298|3|8|60|team
hall2|Hall’s battery, 2nd Maine|U|-250,-504|296|6|8|60|team
pegram1|Pegram’s artillery battalion|C|-436,-598|112|2|8|60|team
pegram2|Pegram’s artillery battalion|C|-430,-566|108|5|8|60|team
pegram3|Pegram’s artillery battalion|C|-440,-672|118|7|9|60|team`,
  units: `
2wi|2nd Wisconsin|Iron Brigade (Meredith), First Corps|U|-256,-493|290|5|iron g3.4|c -296,-507 2; f 7 1; r *
7wi|7th Wisconsin|Iron Brigade (Meredith), First Corps|U|-261,-477|290|5|iron g3.4|s 1; c -301,-492 1; f 7 1; r *
19in|19th Indiana|Iron Brigade (Meredith), First Corps|U|-267,-461|290|5|iron g3.4|s 2; c -307,-476 1; f 6; r *
24mi|24th Michigan|Iron Brigade (Meredith), First Corps|U|-272,-445|290|5|iron g3.4|s 3; c -312,-460 1; f 6; r *
7tn|7th Tennessee|Archer’s brigade, Heth’s division|C|-300,-509|110|5|g3.4|f 5 2; b -354,-529 1; f 6; r *
14tn|14th Tennessee|Archer’s brigade, Heth’s division|C|-305,-493|110|5|g3.4|f 5.5 2; b -359,-513 1; f 6; r *
1tn|1st Tennessee|Archer’s brigade, Heth’s division|C|-311,-477|110|5|g3.4|f 6 2; b -365,-497 1; r *
13al|13th Alabama|Archer’s brigade, Heth’s division|C|-317,-461|110|5|g3.4|f 6.5 1; b -371,-481 1; r *
147ny|147th New York|Cutler’s brigade, First Corps|U|-196,-560|292|11||f 9 3; b -170,-545 1; f *
56pa|56th Pennsylvania|Cutler’s brigade, First Corps|U|-188,-577|292|10||f 7 2; b -162,-562 1; f *
76ny|76th New York|Cutler’s brigade, First Corps|U|-180,-594|292|10||f 7 2; b -156,-579 1; f *
2ms|2nd Mississippi|Davis’s brigade, Heth’s division, caught in the railroad cut|C|-262,-622|124|12||f 7 2; c -226,-569 1; a 214; f 7 1; r *
42ms|42nd Mississippi|Davis’s brigade, Heth’s division|C|-278,-606|124|12||f 7 2; c -246,-584; a 208; f 7 1; r *
55nc|55th North Carolina|Davis’s brigade, Heth’s division|C|-246,-640|124|12||f 7 2; c -214,-601 1; f 9 1; b -262,-634; r *
6wi|6th Wisconsin|Iron Brigade (Meredith), First Corps|U|-204,-495|35|11|iron|s 12; c -190,-515 1; f 6 1; c -186,-521; s *
95ny|95th New York|Cutler’s brigade, First Corps|U|-215,-503|35|10||s 12.5; c -201,-523 1; f 6 1; c -197,-529; s *
84ny|84th New York (14th Brooklyn)|Cutler’s brigade, First Corps|U|-226,-511|35|10||s 13; c -212,-531 1; f 6; c -208,-537; s *
pett1|Pettigrew’s brigade|Heth’s division, waiting on Herr Ridge|C|-428,-505|104|16||r *
pett2|Pettigrew’s brigade|Heth’s division, waiting on Herr Ridge|C|-436,-476|102|16||r *
brock|Brockenbrough’s brigade|Heth’s division, waiting on Herr Ridge|C|-424,-540|106|14||r *`,
};
CASTS.afternoon = {
  guns: `
carter1|Carter’s artillery battalion|C|-150,-786|160|1|7|60|team
carter2|Carter’s artillery battalion|C|-122,-790|165|4|7|60|team
carter3|Carter’s artillery battalion|C|-176,-778|150|3|8|60|team
jones1|Jones’s artillery battalion|C|266,-712|250|3|7|60|team
jones2|Jones’s artillery battalion|C|282,-690|255|6|7|60|team
jones3|Jones’s artillery battalion|C|256,-736|246|1|8|60|team
wilk|Wilkeson’s battery, 4th U.S. Artillery, G|U|168,-694|25|2|7|13|nap
dilger|Dilger’s battery, 1st Ohio, I|U|62,-634|335|3|7|60|nap team
wheeler|Wheeler’s 13th New York Battery|U|82,-628|345|5|7|60|team
reyn1|Reynolds’s battery, 1st New York, L|U|-236,-478|285|4|7|60|team
cooper|Cooper’s battery, 1st Pennsylvania, B|U|-240,-408|282|7|7|60|team
stevens|Stevens’s 5th Maine Battery|U|-152,-436|285|28|7|60|nap team
pegram1|Pegram’s artillery battalion|C|-436,-598|112|2|8|60|team
pegram2|Pegram’s artillery battalion|C|-430,-566|108|5|8|60|team
mcint|McIntosh’s artillery battalion|C|-432,-470|100|6|8|60|team`,
  units: `
bax1|88th and 90th Pennsylvania|Baxter’s brigade, First Corps, behind a stone wall|U|-114,-676|300|10||l 8; u; f *
bax2|97th New York and 83rd New York|Baxter’s brigade, First Corps, behind a stone wall|U|-120,-663|296|10||l 8.6; u; f *
bax3|11th Pennsylvania and 12th Massachusetts|Baxter’s brigade, First Corps, behind a stone wall|U|-125,-650|292|10||l 9.2; u; f *
paul|Paul’s brigade|16th Maine, 13th Massachusetts, 94th New York, 104th New York, 107th Pennsylvania|U|-94,-690|335|12||f *
iv1|5th and 20th North Carolina|Iverson’s brigade, Rodes’s division|C|-172,-708|122|13||m -148,-693 1; f 6 6; l *
iv2|23rd North Carolina|Iverson’s brigade, Rodes’s division|C|-180,-694|118|12||m -154,-679 1; f 6 6; l *
iv3|12th North Carolina|Iverson’s brigade, Rodes’s division|C|-188,-680|114|10||m -162,-667 1; f 7 3; l *
on1|O’Neal’s brigade|Alabama regiments, Rodes’s division|C|-112,-748|172|14||m -108,-724 2; f 8 4; b -114,-752; s *
on2|O’Neal’s brigade|Alabama regiments, Rodes’s division|C|-92,-744|180|12||m -90,-722 2; f 7 3; b -94,-750; s *
dan1|Daniel’s brigade|North Carolina regiments, Rodes’s division|C|-262,-672|150|14||s 5; m -250,-648 1; f *
dan2|Daniel’s brigade|North Carolina regiments, Rodes’s division|C|-240,-684|150|14||s 5; m -228,-660 1; f *
ram|Ramseur’s brigade|14th, 30th, 2nd, 4th North Carolina, in support|C|-196,-752|140|14||r 22; m *
dol1|Doles’s brigade|Georgia regiments, Rodes’s division|C|14,-722|172|14||m 18,-694 1; f *
dol2|Doles’s brigade|Georgia regiments, Rodes’s division|C|40,-726|176|14||m 42,-698 1; f *
153pa|153rd Pennsylvania|Von Gilsa’s brigade, Eleventh Corps|U|180,-722|30|12||f 17 3; b 158,-676 1; f 4; b 150,-640; s *
54ny|54th and 68th New York|Von Gilsa’s brigade, Eleventh Corps|U|196,-716|50|10||f 15 3; b 176,-672 1; f 5; b 166,-634; s *
17ct|17th Connecticut|Ames’s brigade, Eleventh Corps|U|166,-716|350|10||f 19 2; b 144,-668 1; f 4; b 136,-632; s *
25oh|25th, 75th and 107th Ohio|Ames’s brigade, Eleventh Corps|U|150,-706|340|10||f 19 2; b 128,-664; f 4; b 120,-628; s *
kr1|82nd Ohio and 75th Pennsylvania|Krzyzanowski’s brigade, Eleventh Corps|U|112,-668|335|12||s 4; f 22 3; b 104,-630; s *
kr2|119th New York and 26th Wisconsin|Krzyzanowski’s brigade, Eleventh Corps|U|96,-660|330|12||s 4; f 22 2; b 88,-622; s *
sch1|74th Pennsylvania and 61st Ohio|Schimmelfennig’s brigade, Eleventh Corps|U|40,-644|345|12||f *
sch2|45th New York|Schimmelfennig’s brigade, Eleventh Corps|U|14,-640|340|12||f *
gor1|Gordon’s brigade|Georgia regiments, Early’s division|C|232,-752|225|13||s 2; m 214,-734 1; f 7 2; c 196,-712 2; f *
gor2|Gordon’s brigade|Georgia regiments, Early’s division|C|210,-770|212|13||s 2; m 196,-746 1; f 8 2; c 184,-724 1; f *
hays|Hays’s brigade|Louisiana regiments, Early’s division|C|262,-664|236|16||s 12; m 222,-637; m 200,-622; f *
avery|Avery’s brigade|North Carolina regiments, Early’s division|C|272,-630|240|14||s 14; m 232,-607; m 212,-596; f *
2wi|2nd and 7th Wisconsin|Iron Brigade (Meredith), First Corps|U|-296,-507|290|5|iron g3.4|f 31 3; b -262,-495; f *
7wi|7th Wisconsin|Iron Brigade (Meredith), First Corps|U|-301,-492|290|5|iron g3.4|f 31.5 2; b -267,-480; f *
19in|19th Indiana|Iron Brigade (Meredith), First Corps|U|-307,-476|290|5|iron g3.4|f 31 3; b -273,-464; f *
24mi|24th Michigan|Iron Brigade (Meredith), First Corps|U|-312,-460|290|5|iron g3.4|f 31.5 4; b -278,-448 1; f *
br1|Brockenbrough’s brigade|Virginia regiments, Heth’s division|C|-370,-534|110|5|g3.4|r 12; m -322,-516 1; f *
br2|Brockenbrough’s brigade|Virginia regiments, Heth’s division|C|-375,-519|110|5|g3.4|r 12; m -327,-502 1; f *
26nc1|26th North Carolina|Pettigrew’s brigade, Heth’s division|C|-381,-503|110|5|g3.4|r 11; m -329,-484 3; f 7 2; c -308,-476 1; f *
26nc2|26th North Carolina|Pettigrew’s brigade, Heth’s division|C|-386,-487|110|5|g3.4|r 11; m -335,-468 3; f 7 2; c -314,-461 1; f *
11nc|11th North Carolina|Pettigrew’s brigade, Heth’s division|C|-356,-432|96|13||r 12; m -298,-426 2; f *
47nc|47th North Carolina|Pettigrew’s brigade, Heth’s division|C|-376,-404|92|13||r 12; m -302,-401 1; f *
52nc|52nd North Carolina|Pettigrew’s brigade, Heth’s division|C|-384,-376|90|13||r 12; m -304,-374 1; f *
151pa|151st Pennsylvania|Biddle’s brigade, First Corps|U|-254,-444|284|12||s 14; f *
142pa|142nd Pennsylvania|Biddle’s brigade, First Corps|U|-250,-424|280|12||s 16; f *
121pa|121st Pennsylvania|Biddle’s brigade, First Corps|U|-254,-394|276|11||s 16; f *
80ny|80th New York|Biddle’s brigade, First Corps|U|-257,-376|272|11||s 17; f *
150pa|150th Pennsylvania|Stone’s brigade, First Corps|U|-274,-528|296|10||f *
149pa|149th Pennsylvania|Stone’s brigade, First Corps|U|-242,-546|22|12||f *
143pa|143rd Pennsylvania|Stone’s brigade, First Corps|U|-222,-532|24|12||f *
cut|Cutler’s brigade|76th, 84th, 95th, 147th New York and 56th Pennsylvania|U|-150,-566|330|14||s *
perr|Perrin’s brigade|South Carolina regiments, Pender’s division, in support|C|-424,-430|96|16||r *
scal|Scales’s brigade|North Carolina regiments, Pender’s division, in support|C|-428,-505|98|16||r *`,
};
CASTS.afternoon.units = CASTS.afternoon.units.replace('r 22; m *', 'r 22; m -176,-730; s *');
CASTS.retreat = {
  first: (r, len) => {
    const balt = new Path(roadCalled('Carlisle Street').concat(roadCalled('Baltimore Street').slice(1), [[94, -209], [123, -165]]), 3), // prettier-ignore
      wash = new Path(roadCalled('Washington Street'), 5),
      col = o => columnOn(Object.assign({ len, kinds: ['us'], side: 'U', flag: 'usNat', act: 'flee', pace: 3.3 }, o), r),
      cs = { side: 'C', kinds: ['csHat', 'csCap'], flag: 'csFlag', act: 'charge', pace: 3.0 };
    return [
      col({ id: 'xi1', name: 'Eleventh Corps falling back', about: 'By Baltimore Street to Cemetery Hill', path: balt, s0: 205, rows: 24 }),
      col({ id: 'xi2', name: 'Eleventh Corps falling back', about: 'By Baltimore Street to Cemetery Hill', path: balt, s0: 160, rows: 30 }),
      col({ id: 'i1', name: 'First Corps falling back', about: 'By Washington Street to Cemetery Hill', path: wash, s0: 235, rows: 26 }),
      col({ id: 'i2', name: 'First Corps falling back', about: 'By Washington Street to Cemetery Hill', path: wash, s0: 188, rows: 30 }),
      col(Object.assign({ id: 'hays', name: 'Hays’s brigade', about: 'Louisiana regiments, Early’s division', path: balt, s0: 78, rows: 26 }, cs)),
      col(Object.assign({ id: 'perrin', name: 'Perrin’s brigade', about: 'South Carolina regiments, Pender’s division', path: wash, s0: 112, rows: 26 }, cs)),
    ];
  },
  guns: `
wied|Wiedrich’s battery, 1st New York, I|U|138,-196|22|5|7|60|team
dilger|Dilger’s battery, 1st Ohio, I|U|118,-208|350|8|7|60|nap
stev|Stevens’s 5th Maine Battery|U|152,-180|40|11|8|60|nap team
coop|Cooper’s battery, 1st Pennsylvania, B|U|76,-176|320|7|8|60|
jones1|Jones’s artillery battalion|C|228,-600|215|2|8|60|team
cart1|Carter’s artillery battalion|C|-60,-560|140|4|8|60|team`,
  units: `
smith1|73rd Ohio|Orland Smith’s brigade, Eleventh Corps|U|40,-206|325|13||s *
smith2|55th Ohio|Orland Smith’s brigade, Eleventh Corps|U|76,-222|350|11||s 8; f *
smith3|136th New York|Orland Smith’s brigade, Eleventh Corps|U|34,-176|305|13||s *
rally1|Eleventh Corps re-forming|Men of Ames’s and Von Gilsa’s brigades|U|152,-208|35|14||s *
rally2|Eleventh Corps re-forming|Men of Schurz’s division|U|120,-190|355|12||r *
iron|Iron Brigade re-forming|Sent on to Culp’s Hill|U|196,-160|50|14|iron|m 216,-176; r *
han|General Hancock|Sent ahead by Meade to take command on the field|U|106,-184|340|1|officer|s *
154ny|154th New York|Coster’s brigade, Eleventh Corps, at the brickyard|U|150,-486|40|13||f 11 4; r *
134ny|134th New York|Coster’s brigade, Eleventh Corps, at the brickyard|U|166,-476|55|13||f 10 4; r *
av1|Avery’s brigade|North Carolina regiments, Early’s division|C|196,-512|236|14||f 5 1; c 174,-492 1; s *
av2|Hays’s brigade|Louisiana regiments, Early’s division|C|176,-530|222|14||f 5 1; c 160,-508 1; s *
ram1|Ramseur’s brigade|North Carolina regiments, Rodes’s division|C|-6,-520|160|14||m 8,-480; m 14,-452; s *
dol|Doles’s brigade|Georgia regiments, Rodes’s division|C|22,-560|172|14||m 26,-500; s *
mcg|Scales’s brigade|North Carolina regiments, Pender’s division|C|-120,-330|98|14||m -60,-324; s *
gam|Gamble’s brigade|Union cavalry covering the retreat, on foot|U|-20,-226|300|14|one foot g2|f *`,
};
