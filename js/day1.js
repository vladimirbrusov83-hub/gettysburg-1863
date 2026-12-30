// Who fights where on the morning of 1 July. Positions follow the regimental markers; see SOURCES.md for what is a guess.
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
pet1|Pettigrew’s brigade|Heth’s division, coming up behind|C|-470,-590|112|16||m -450,-582; r *
pet2|Pettigrew’s brigade|Heth’s division, coming up behind|C|-474,-560|112|16||m -454,-552; r *
bro1|Brockenbrough’s brigade|Heth’s division, coming up behind|C|-468,-530|108|16||m -448,-524; r *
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
    // he comes down on the horse's left, clear of its hooves
    const at = spotIn(man, -0.4, -2);
    man.leg('unhorsed', 10.5, { x1: at[0], z1: at[1] }).fall('fallen');
    man.dead = 9;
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
2ms|2nd Mississippi|Davis’s brigade, Heth’s division, caught in the railroad cut|C|-262,-622|124|12||f 6 2; c -232.3,-562.4 1; a 214; f 6 1; r *
42ms|42nd Mississippi|Davis’s brigade, Heth’s division|C|-278,-606|124|12||f 7 2; c -246,-584; a 208; f 7 1; r *
55nc|55th North Carolina|Davis’s brigade, Heth’s division|C|-246,-640|124|12||f 7 2; c -214,-601 1; f 9 1; b -262,-634; r *
6wi|6th Wisconsin|Iron Brigade (Meredith), First Corps|U|-204,-495|35|11|iron|s 12; c -190,-515 1; f 6 1; c -186,-521; s *
95ny|95th New York|Cutler’s brigade, First Corps|U|-215,-503|35|10||s 12.5; c -201,-523 1; f 6 1; c -197,-529; s *
84ny|84th New York (14th Brooklyn)|Cutler’s brigade, First Corps|U|-226,-511|35|10||s 13; c -212,-531 1; f 6; c -208,-537; s *
pett1|Pettigrew’s brigade|Heth’s division, waiting on Herr Ridge|C|-428,-505|104|16||r *
pett2|Pettigrew’s brigade|Heth’s division, waiting on Herr Ridge|C|-436,-476|102|16||r *
brock|Brockenbrough’s brigade|Heth’s division, waiting on Herr Ridge|C|-424,-540|106|14||r *`,
};
