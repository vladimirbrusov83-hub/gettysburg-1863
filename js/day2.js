// Who fights where on 2 July and on the morning of 3 July.
'use strict';
const QUIET = `
hw|Hays’s division|Second Corps|U|26,-62|270|16||r *
wb|Webb’s brigade|Second Corps|U|14,28|270|16||r *
hl|Hall’s brigade|Second Corps|U|12,62|270|14||r *
hr|Harrow’s brigade|Second Corps|U|10,92|270|14||r *
gibb|Gibbon’s division|Second Corps, in reserve|U|40,30|270|16||r *
rob|Robinson’s division|First Corps, in reserve|U|56,-90|290|16||r *
dbl|Doubleday’s division|First Corps, in reserve|U|50,96|270|16||r *
stm|Stannard’s Vermont brigade|First Corps|U|104,-120|280|14||r *
wr|Wright’s brigade|Georgia regiments, Anderson’s division|C|-236,-6|92|16||r *
po|Posey’s brigade|Mississippi regiments, Anderson’s division|C|-226,-44|96|14||r *
ma|Mahone’s brigade|Virginia regiments, Anderson’s division|C|-226,-78|98|14||r *
pe|Pender’s division|On Seminary Ridge|C|-206,-156|100|16||r *`;
CASTS.left = {
  first: r => [
    ridersOn({ id: 'barks', name: 'General Barksdale', about: 'Mortally wounded later that evening', side: 'C', path: new Path([[-346, 243.5], [-240, 242]]), s0: 10, kinds: ['csOff'], legs: [['stand', 0, 32.6], ['trot', 66, 14.5]] }, r), // prettier-ignore
  ],
  back: QUIET,
  guns: `
smith|Smith’s 4th New York Battery|U|-104,470|225|1|6|15|
winslow|Winslow’s battery, 1st New York, D|U|-112,366|200|6|7|34|nap team
bigelow|Bigelow’s 9th Massachusetts Battery|U|-164,318|200|4|7|44|nap team
phillips|Phillips’s 5th Massachusetts Battery|U|-180,308|205|7|7|44|team
clark|Clark’s battery, 1st New Jersey, B|U|-206,296|215|3|7|44|team
ames|Ames’s battery, 1st New York, G|U|-229,274|262|5|7|40|nap
buck|Bucklyn’s battery, 1st Rhode Island, E|U|-206,232|275|2|7|42|nap team
turn|Turnbull’s battery, 3rd U.S. Artillery, F|U|-174,180|280|6|7|60|nap team
hazl|Hazlett’s battery, 5th U.S. Artillery, D|U|0,470|262|24|7|60|team
alex1|Alexander’s artillery battalion|C|-312,296|85|1|6|60|team
alex2|Alexander’s artillery battalion|C|-306,318|75|3|6|60|team
alex3|Alexander’s artillery battalion|C|-300,190|100|2|7|60|team
cab1|Cabell’s artillery battalion|C|-306,346|62|4|7|60|team
cab2|Cabell’s artillery battalion|C|-300,372|58|2|7|60|team
hen1|Henry’s artillery battalion|C|-286,470|75|1|7|60|team
hen2|Henry’s artillery battalion|C|-276,520|65|5|7|60|team`,
  units: `
4me|4th Maine|Ward’s brigade, Third Corps|U|-82,482|200|12||s 5; f 15 3; b -70,436; s *
124ny|124th New York|Ward’s brigade, Third Corps|U|-114,458|250|11||f 5 1; c -122,461 2; f 6 2; b -96,446; f *
86ny|86th New York|Ward’s brigade, Third Corps|U|-108,444|255|11||f 18 2; b -88,428; s *
20in|20th Indiana|Ward’s brigade, Third Corps|U|-114,428|258|11|g1.3|f 18 3; b -92,414; s *
99pa|99th Pennsylvania|Ward’s brigade, Third Corps|U|-92,462|235|10||s 8; f 12 2; b -76,422; s *
17me|17th Maine|De Trobriand’s brigade, Third Corps, at the stone wall|U|-136,394|215|13||s 6; f 20 2; b -124,352; s *
5mi|5th Michigan|De Trobriand’s brigade, Third Corps|U|-156,382|235|11||s 6; f 18 2; b -136,344; s *
3ar|3rd Arkansas|Robertson’s brigade, Hood’s division|C|-172,440|80|6|g3.4|m -146,436 2; f *
1tx|1st Texas|Robertson’s brigade, Hood’s division|C|-176,466|82|12||m -144,462 2; f 9 2; c -128,460; f 6 1; c -114,458; s *
44al|44th Alabama|Law’s brigade, Hood’s division|C|-130,532|40|12||m -112,510 1; f 9 2; c -102,498; f 5; c -96,480; s *
48al|48th Alabama|Law’s brigade, Hood’s division|C|-104,540|20|12||m -92,515 1; f 12 2; c -86,498; f *
ben1|Benning’s brigade|Georgia regiments, Hood’s division|C|-216,494|75|14||s 4; m -168,482 1; f 6; c -132,478; s *
ben2|Benning’s brigade|Georgia regiments, Hood’s division|C|-222,516|70|14||s 4; m -178,500 1; r *
an1|G. T. Anderson’s brigade|Georgia regiments, Hood’s division|C|-226,412|82|6|g3.4|s 9; m -178,405 2; f 10 1; m -162,403; f *
an2|G. T. Anderson’s brigade|Georgia regiments, Hood’s division|C|-226,434|82|6|g3.4|s 9; m -180,428 2; f *
ker1|Kershaw’s brigade|South Carolina regiments, McLaws’s division|C|-276,366|72|14||s 14; m -236,353 2; f 8 2; m -214,346; f *
ker2|Kershaw’s brigade|South Carolina regiments, McLaws’s division|C|-270,390|76|14||s 14; m -228,381 1; f 8 1; m -200,375 1; f *
sem|Semmes’s brigade|Georgia regiments, McLaws’s division|C|-292,412|78|16||s 24; m -246,402; s *
cross1|5th New Hampshire and 148th Pennsylvania|Cross’s brigade, Caldwell’s division, Second Corps|U|-88,334|205|13||s 18; m -100,362; m -106,378 1; f 16 3; b -90,346; s *
kelly|Irish Brigade|Kelly’s brigade, Caldwell’s division, Second Corps|U|-114,326|210|13|irish|s 19; m -126,350; m -142,374 1; f 16 3; b -120,336; s *
zook|140th Pennsylvania and others|Zook’s brigade, Caldwell’s division, Second Corps|U|-126,310|215|13||s 20; m -150,344 1; m -162,362 2; f 14 2; b -138,326; s *
brooke|Brooke’s brigade|Caldwell’s division, Second Corps|U|-74,316|210|14||s 26; m -96,352; f *
sweit|Sweitzer’s brigade|Fifth Corps|U|-62,352|250|14||s *
68pa|68th Pennsylvania|Graham’s brigade, Third Corps, at the Peach Orchard|U|-240,274|262|11||s 20; f 25 3; b -196,266 1; s *
114pa|114th Pennsylvania|Graham’s brigade, Third Corps, in fact in red Zouave trousers|U|-222,238|282|11||s 20; f 25 3; b -184,238 1; s *
57pa|57th Pennsylvania|Graham’s brigade, Third Corps|U|-216,216|285|11||s 20; f 26 2; b -174,216 1; s *
105pa|105th Pennsylvania|Graham’s brigade, Third Corps|U|-206,199|288|11||s 20; f 28 2; b -166,202 1; s *
2nh|2nd New Hampshire|Burling’s brigade, Third Corps, at the Peach Orchard|U|-240,296|215|11||s 12; f 30 3; b -200,280 1; s *
141pa|141st Pennsylvania|Graham’s brigade, Third Corps|U|-214,284|200|11||s 12; f 33 2; b -184,266; s *
21ms|21st Mississippi|Barksdale’s brigade, McLaws’s division|C|-322,271|88|11|road|r 32; c -262,269 3; f 3; c -249,268 1; f *
17ms|17th Mississippi|Barksdale’s brigade, McLaws’s division|C|-322,254|88|11|road|r 32; c -260,253 3; f 3; c -217,252 1; f *
13ms|13th Mississippi|Barksdale’s brigade, McLaws’s division|C|-322,232|88|11||r 32; c -258,231 3; f 3; c -243,231 1; f *
18ms|18th Mississippi|Barksdale’s brigade, McLaws’s division|C|-322,216|88|11||r 32; c -256,214 2; f 3; c -238,214 1; f *
wof|Wofford’s brigade|Georgia regiments, McLaws’s division|C|-340,280|88|16||r 40; m -300,278; s *
hum1|Carr’s brigade|Humphreys’s division, Third Corps|U|-154,160|290|16||s 30; f *
hum2|Carr’s brigade|Humphreys’s division, Third Corps|U|-138,134|290|16||s 30; f *
hum3|Brewster’s brigade|New York regiments, Humphreys’s division, Third Corps|U|-142,196|285|16||r *
wilc|Wilcox’s brigade|Alabama regiments, Anderson’s division|C|-252,150|95|16||r 38; m -212,152; f *
lang|Lang’s brigade|Florida regiments, Anderson’s division|C|-246,122|95|12||r 38; m -206,124; f *`,
};
CASTS.roundtop = {
  back: QUIET + `
smth|Captured guns at Devil’s Den|Benning’s and Robertson’s men hold the rocks|C|-112,462|70|16||f *
ben|Benning’s brigade|Georgia regiments, Hood’s division|C|-118,436|75|14||f *
sweit|Sweitzer’s brigade|Fifth Corps|U|-62,352|240|14||s *
ayr1|Day’s brigade, U.S. Regulars|Fifth Corps|U|-46,398|250|14||s *
ayr2|Burbank’s brigade, U.S. Regulars|Fifth Corps|U|-62,418|245|14||f *`,
  guns: `
hazl1|Hazlett’s battery, 5th U.S. Artillery, D|U|-2,466|258|3|6|60|
hazl2|Hazlett’s battery, 5th U.S. Artillery, D|U|2,454|262|6|6|60|`,
  units: `
16mi|16th Michigan|Vincent’s brigade, Fifth Corps|U|-26,488|258|10||f 10 3; b -20,486; f *
44ny|44th New York|Vincent’s brigade, Fifth Corps|U|-21,501|240|11||f 24 2; f *
83pa|83rd Pennsylvania|Vincent’s brigade, Fifth Corps|U|-11,514|215|11||f 24 2; f 6; s *
20me|20th Maine|Vincent’s brigade, Fifth Corps|U|6,524|168|16||f 25.5 4; c 7.2,530; wr 62 6; s *
chamb|Colonel Joshua Chamberlain|Commander of the 20th Maine, a college professor before the war|U|3,519|168|1|officer|s 25.5; c 4.2,525; s *
vinc|Colonel Strong Vincent|His brigade held this spur; he was mortally wounded here|U|-16,495|235|1|officer|s *
140ny|140th New York|Weed’s brigade, Fifth Corps, led by Colonel O’Rorke|U|26,476|262|12||r 9; c -8,479 2; f *
4tx|4th Texas|Robertson’s brigade, Hood’s division|C|-76,500|75|10||m -56,496 1; f 8 2; c -46,493 1; f 9 1; b -66,498; f *
5tx|5th Texas|Robertson’s brigade, Hood’s division|C|-68,526|60|11||m -46,514 1; f 16 3; b -62,523 1; f *
4al|4th Alabama|Law’s brigade, Hood’s division|C|-50,552|38|11||m -30,534 1; f 18 3; b -44,548; f *
47al|47th Alabama|Law’s brigade, Hood’s division|C|-20,570|10|9||m -12,544 1; f 17 3; b -30,570 1; s *
15al1|15th Alabama|Law’s brigade, Hood’s division|C|8,574|352|9||m 7,549 1; f 5 2; b 8,558; f 3; c 7,549 1; f 5 2; b -4,592 1; s *
15al2|15th Alabama|Law’s brigade, Hood’s division|C|20,570|344|8||m 18,548 1; f 5 1; b 19,556; f 3; c 18,547 1; f 5 1; r *`,
};
CASTS.hills = {
  back: QUIET,
  guns: `
wied|Wiedrich’s battery, 1st New York, I|U|136,-197|48|1|6|60|nap
rick|Ricketts’s battery, 1st Pennsylvania, F|U|140,-181|58|3|6|60|
reyn|Reynolds’s battery, 1st New York, L|U|134,-166|64|5|7|60|team
stev|Stevens’s 5th Maine Battery|U|214,-140|322|2|6|60|nap team
lat1|Latimer’s artillery battalion|C|368,-262|215|2|8|14|team`,
  units: `
gil1|Von Gilsa’s brigade|Eleventh Corps, driven back on the guns|U|152,-201.3|48|10||s 14.5; f 3 2; b 141,-191.4; s 3; x 5 1; s *
ame1|Ames’s brigade|Eleventh Corps, along the brickyard lane|U|146,-222|30|12||s 14.5; f 4 2; b 128,-208; f *
ame2|33rd Massachusetts|Eleventh Corps|U|172,-164|42|12||f *
hay1|Hays’s brigade|Louisiana regiments, Early’s division|C|168.9,-216.6|228|11||s 16; c 143.7,-193.8 2; x 4 3; b 168,-218 1; s *
hay2|Hays’s brigade|Louisiana regiments, Early’s division|C|180,-206|236|12||s 16; c 156,-187 2; f 4 2; b 180,-206 1; s *
ave|Avery’s brigade|North Carolina regiments; Avery is mortally wounded|C|200,-196|240|12||s 16; c 174,-180 2; f 4.5 2; b 200,-196 1; s *
carr|Carroll’s brigade|Second Corps, sent across the hill by Hancock|U|106,-178|58|12||r 19; c 126,-188; s *
hanc|General Hancock|Hearing the firing, he sent Carroll’s brigade|U|82,-152|50|1|officer|s *
60ny|60th New York|Greene’s brigade, Twelfth Corps|U|284.6,-152.3|63|11|low|s 2; f *
78ny|78th and 102nd New York|Greene’s brigade, Twelfth Corps|U|290.4,-136.4|74.5|11|low|s 2; f *
149ny|149th New York|Greene’s brigade, Twelfth Corps|U|293.9,-118.8|84|11|low|s 2; f *
137ny|137th New York|Greene’s brigade, Twelfth Corps|U|293.4,-99.2|98|13|low|s 2; f *
137b|137th New York|Greene’s brigade, Twelfth Corps, at the open end of the line|U|295,-81|63|9|low|s 2; f *
irn|Iron Brigade|First Corps, on the north side of the hill|U|250,-172|20|14|iron|s 8; f *
jon1|Jones’s brigade|Virginia regiments, Johnson’s division|C|342,-166|248|6|g3.4|m 316,-156 3; f 9 2; b 340,-166; f *
jon2|Jones’s brigade|Virginia regiments, Johnson’s division|C|343,-148|254|6|g3.4|m 318,-141 3; f 9 2; b 342,-147; f *
nic1|Nicholls’s brigade|Louisiana regiments, led by Williams, Johnson’s division|C|344,-126|262|6|g3.4|s 2; m 320,-122 3; f *
nic2|Nicholls’s brigade|Louisiana regiments, led by Williams, Johnson’s division|C|344,-108|268|6|g3.4|s 2; m 321,-107 3; f *
ste1|Steuart’s brigade|Virginia, North Carolina and Maryland regiments|C|345,-87|272|6|g3.4|s 3; m 321,-87 3; f *
ste2|Steuart’s brigade|Virginia, North Carolina and Maryland regiments|C|346,-65|275|6|g3.4|s 3; m 322,-67 2; m 308,-62; f *`,
};
CASTS.culps = {
  back: QUIET,
  guns: `
best1|Twelfth Corps artillery|U|196,-28|72|1|6|60|nap team
best2|Twelfth Corps artillery|U|206,-6|70|4|6|60|nap team
rig|Rigby’s battery, Maryland Light, A|U|266,206|22|3|7|60|team`,
  units: `
60ny|60th New York|Greene’s brigade, Twelfth Corps|U|284.6,-152.3|63|11|low|f *
78ny|Greene’s brigade|Regiments taking turns behind the logs|U|290.4,-136.4|74.5|11|low|f *
149ny|149th New York|Greene’s brigade, Twelfth Corps|U|293.9,-118.8|84|11|low|f *
137ny|Kane’s brigade|Pennsylvania regiments, Twelfth Corps|U|293.4,-99.2|98|13|low|f *
137b|Kane’s brigade|Pennsylvania regiments, Twelfth Corps|U|295,-81|63|9|low|f *
candy|Candy’s brigade|Ohio and Pennsylvania regiments, Twelfth Corps|U|284,-50|75|14||f 7 1; c 296,-53 1; f *
mdE|1st Maryland Eastern Shore|Lockwood’s brigade, Twelfth Corps|U|280,-120|80|12||r *
2ma|2nd Massachusetts|Colgrove’s brigade; charged across Spangler’s meadow and was driven back with heavy loss|U|348,14|4|12||s 8.6; c 350,-4 4; f 2 3; b 348,14; s *
27in|27th Indiana|Colgrove’s brigade; charged across Spangler’s meadow and was driven back with heavy loss|U|364,16|2|12||s 8.6; c 365,-2 4; f 2 3; b 364,16; s *
jon1|Jones’s brigade|Virginia regiments, Johnson’s division|C|330,-160|248|6|g3.4|f *
nic1|O’Neal’s brigade|Alabama regiments, sent to help Johnson|C|326,-139|255|6|g3.4|f 8 2; c 318,-137 1; f *
nic2|Nicholls’s brigade|Louisiana regiments, Johnson’s division|C|326,-117|266|6|g3.4|f *
wal|Walker’s Stonewall Brigade|Virginia regiments, Johnson’s division|C|326,-97|270|6|g3.4|f 9 2; b 344,-97; f *
ste1|1st Maryland Battalion and 3rd North Carolina|Steuart’s brigade, Johnson’s division|C|330,-76|272|6|g3.4|c 316,-77 4; f 5 3; b 342,-76; s *
smi|Smith’s brigade|Virginia regiments, Early’s division|C|352,-58|215|12||f *`,
};
