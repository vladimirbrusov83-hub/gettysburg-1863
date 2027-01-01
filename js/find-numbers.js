// The regiment finder's numbers, generated from the pages named below. An empty place = the page does not say.
'use strict';
// regiment | men brought | killed | wounded | missing | lost in all, where only that is given | lost of 100, where only that is given | page
const LOSS_TABLE = `
19th IN|339|27|133|50|||s:indiana/19th-indiana
24th MI|496|89|218|56|||u:michigan/24th-michigan
2nd WI|302|26|155|52|||u:wisconsin/2nd-wisconsin-infantry
6th WI|340|30|116|22|||s:wisconsin/6th-wisconsin
7th WI|370|39|103|52|||u:wisconsin/7th-wisconsin
7th IN|437|2|5|3|||u:indiana/7th-indiana
76th NY|375|32|132|70|||u:new-york-regiments-and-batteries/76th-new-york
84th NY|356|13|105|99|||u:new-york-regiments-and-batteries/84th-new-york
95th NY|261|7|62|46|||u:new-york-regiments-and-batteries/95th-new-york
147th NY|380||||301||s:new-york/new-york-infantry/147th-new-york
56th PA||17|58|55|||s:pennsylvania/pennsylvania-infantry/56th-pennsylvania
16th ME|275|11|63|159|||u:maine/16th-maine
13th MA|284|7|77|101|||s:massachusetts/13th-massachusetts
94th NY|445|12|58|175|||s:new-york/new-york-infantry/94th-new-york
104th NY|309|11|81|92|||s:new-york/new-york-infantry/104th-new-york
107th PA|255|16|51|98|||s:pennsylvania/pennsylvania-infantry/107th-pennsylvania
12th MA|301|5|52|62|||s:massachusetts/12th-massachusetts
83rd NY|215|6|18|58|||s:new-york/new-york-infantry/83rd-new-york
97th NY|255|12|36|78|||u:new-york-regiments-and-batteries/97th-new-york
11th PA|292|13|62|57|||s:pennsylvania/pennsylvania-infantry/11th-pennsylvania
88th PA|294|18|50|53|||u:pennsylvania/88th-pennsylvania-infantry
90th PA|208|11|44||94||u:pennsylvania/90th-pennsylvania-infantry
80th NY|375|35|111|24|||u:new-york-regiments-and-batteries/80th-new-york
121st PA|265|12|106|61|||s:pennsylvania/pennsylvania-infantry/121st-pennsylvania
142nd PA|336|31|110|70|||s:pennsylvania/pennsylvania-infantry/142nd-pennsylvania
151st PA|467|51|211|75|||s:pennsylvania/pennsylvania-infantry/151st-pennsylvania
143rd PA|515|21|141|91|||s:pennsylvania/pennsylvania-infantry/143rd-pennsylvania
149th PA|450|66|159|111|||u:pennsylvania/149th-pennsylvania-infantry
150th PA|264|53|134|77|||s:pennsylvania/pennsylvania-infantry/150th-pennsylvania
13th VT|480|22|80||||u:vermont/13th-vermont
14th VT|647|19|76||||s:vermont/14th-vermont
16th VT|661|16|102|1|||s:vermont/16th-vermont
5th NH|182|31|50||||u:new-hampshire/5th-new-hampshire
61st NY|148|14|46||||u:new-york-regiments-and-batteries/61st-new-york
81st PA|175|9|45|8|||u:pennsylvania/81st-pennsylvania-infantry
148th PA|468|27|93|5|||u:pennsylvania/148th-pennsylvania-infantry
28th MA|265|8|57|35|||s:massachusetts/28th-massachusetts
63rd NY|112|7|8|8|||u:new-york-regiments-and-batteries/63rd-new-york
69th NY|75|5|14|6|||u:new-york-regiments-and-batteries/69th-new-york
88th NY|126|7|17|4|||u:new-york-regiments-and-batteries/88th-new-york
116th PA|142||||37||s:pennsylvania/pennsylvania-infantry/116th-pennsylvania
52nd NY|134|4|25|10|||u:new-york-regiments-and-batteries/52nd-new-york
57th NY|179|4|28|2|||u:new-york-regiments-and-batteries/57th-new-york
66th NY|176|5|29|16|||s:new-york/new-york-infantry/66th-new-york
140th PA|589|53|128|60|||s:pennsylvania/pennsylvania-infantry/140th-pennsylvania
27th CT|75|10|23|4|||s:connecticut/27th-connecticut
2nd DE|280|11|61|12|||s:delaware/2nd-delaware
64th NY|237|15|64|19|||s:new-york/new-york-infantry/64th-new-york
53rd PA|135|7|66|6|||u:pennsylvania/53rd-pennsylvania-infantry
145th PA|228|24|59|10|||u:pennsylvania/145th-pennsylvania-infantry
19th ME|405|55|137|4|||u:maine/19th-maine
15th MA|304|23|97|28|||s:massachusetts/15th-massachusetts
1st MN|420|50|173|1|||u:minnesota/1st-minnesota-infantry-regiment
82nd NY|394|45|132|15|||u:new-york-regiments-and-batteries/82nd-new-york
69th PA|258||||137||s:pennsylvania/pennsylvania-infantry/69th-pennsylvania
71st PA|331|21|58|19|||s:pennsylvania/pennsylvania-infantry/71st-pennsylvania
72nd PA|498|62|133|2|||u:pennsylvania/72nd-pennsylvania
106th PA|335|9|54|1|||s:pennsylvania/pennsylvania-infantry/106th-pennsylvania
19th MA|231|9|61|7|||s:massachusetts/19th-massachusetts
20th MA|301|30|94|3|||s:massachusetts/20th-massachusetts
7th MI|165|21|44||||u:michigan/7th-michigan
42nd NY|197|15|55|4|||u:new-york-regiments-and-batteries/42nd-new-york
59th NY|182|6|28||||s:new-york/new-york-infantry/59th-new-york
14th IN|236|6|25||||s:indiana/14th-indiana
4th OH|229|9|17|5|||s:ohio/4th-ohio
8th OH|209|19|83|1|||u:ohio/8th-ohio-infantry
7th WV|319|5|41|1|||s:west-virginia/7th-west-virginia-infantry
14th CT|200|10|52|4|||s:connecticut/14th-connecticut
1st DE|288|10|54|13|||s:delaware/1st-delaware
12th NJ|532|23|83|9|||u:new-jersey/12th-new-jersey
10th NY|98|2|4||||u:new-york-regiments-and-batteries/10th-new-york
108th NY|200|16|86||||s:new-york/new-york-infantry/108th-new-york
39th NY|332|15|80||||s:new-york/new-york-infantry/39th-new-york
111th NY|390|58|177|14|||u:new-york-regiments-and-batteries/111th-new-york
125th NY|500|26|104|9|||u:new-york-regiments-and-batteries/125th-new-york
126th NY|455|40|181|10|||u:new-york-regiments-and-batteries/126th-new-york
57th PA|207|11|46|58|||s:pennsylvania/pennsylvania-infantry/57th-pennsylvania
63rd PA|296|1|29|4|||u:pennsylvania/63rd-pennsylvania-infantry
68th PA|383|13|122|13|||u:pennsylvania/68th-pennsylvania-infantry
105th PA|274|20|108|9|||u:pennsylvania/105th-pennsylvania-infantry
114th PA|312|9|86|60|||s:pennsylvania/pennsylvania-infantry/114th-pennsylvania
141st PA|209|42|86|21|||s:pennsylvania/pennsylvania-infantry/141st-pennsylvania
20th IN|496|32|114|10|||s:indiana/20th-indiana
3rd ME|210|18|59|45|||s:maine/3rd-maine
4th ME|332|11|59|74|||u:maine/4th-maine
86th NY|286|11|51|4|||s:new-york/new-york-infantry/86th-new-york
124th NY|279|28|57|5|||s:new-york/new-york-infantry/124th-new-york
99th PA|339|25|74|11|||u:pennsylvania/99th-pennsylvania-infantry
1st US SS|371|6|37|6|||s:new-york/new-york-infantry/new-york-sharpshooters
2nd US SS|204|5|23|15|||s:maine/maine-sharpshooters
17th ME|357|40|92||||u:maine/17th-maine
3rd MI|286|7|31|7|||u:michigan/3rd-michigan
5th MI|283|19|86|4|||u:michigan/5th-michigan
40th NY|606|28||7|||u:new-york-regiments-and-batteries/40th-new-york
110th PA|152|16|37||||s:pennsylvania/pennsylvania-infantry/110th-pennsylvania
1st MA|384|16|83|21|||s:massachusetts/1st-massachusetts
11th MA|364|23|96|10|||s:massachusetts/11th-massachusetts
16th MA|307|15|53|13|||s:massachusetts/16th-massachusetts
12th NH|224|26|73||||u:new-hampshire/12th-new-hampshire
11th NJ|275|31|109|12|||u:new-jersey/11th-new-jersey
26th PA|365|30|176|7|||s:pennsylvania/pennsylvania-infantry/26th-pennsylvania
84th PA|240|0|0|0|||u:pennsylvania/84th-pennsylvania-infantry
70th NY||36|76|4|||u:new-york-regiments-and-batteries/70th-new-york
71st NY||17|61|13|||u:new-york-regiments-and-batteries/71st-new-york
72nd NY||14|71|28|||u:new-york-regiments-and-batteries/72nd-new-york
73rd NY||51|103|8|||s:new-york/new-york-infantry/73rd-new-york
74th NY||18|68|3|||u:new-york-regiments-and-batteries/74th-new-york
120th NY|427|33|154|17|||u:new-york-regiments-and-batteries/120th-new-york
2nd NH|354|20|137|36|||s:new-hampshire/2nd-new-hampshire
5th NJ|221|13|65|16|||u:new-jersey/5th-new-jersey
6th NJ|246|1|32|8|||u:new-jersey/6th-new-jersey
7th NJ|331|24|77|13|||s:new-jersey/7th-new-jersey
8th NJ||7|38|2|||u:new-jersey/8th-new-jersey
115th PA|182|3|18|3|||u:pennsylvania/115th-pennsylvania-infantry
18th MA|118|1|23|3|||s:massachusetts/18th-massachusetts
22nd MA|137|3|27|1|||u:massachusetts/22nd-massachusetts
1st MI|261|4|33|4|||s:michigan/1st-michigan
118th PA|332|3|19|3|||u:pennsylvania/118th-pennsylvania-infantry
9th MA|474||||26||u:massachusetts/9th-massachusetts
32nd MA|227||||79||u:massachusetts/32nd-massachusetts
4th MI|403|25|64|76|||u:michigan/4th-michigan
62nd PA|426|28|107|40|||s:pennsylvania/pennsylvania-infantry/62nd-pennsylvania
20th ME|386|29|91|5|||s:maine/20th-maine
16th MI|356|23|34|3|||u:michigan/16th-michigan
44th NY|460|26|82|3|||u:new-york-regiments-and-batteries/44th-new-york
83rd PA|308|10|45||||s:pennsylvania/pennsylvania-infantry/83rd-pennsylvania
3rd US||8|67|1|||u:us-regulars/3rd-united-states-infantry
4th US|173|10|25||||u:us-regulars/4th-united-states-infantry
6th US||8|39||||u:us-regulars/6th-united-states-infantry
12th US||8|71|13|||u:us-regulars/12th-united-states-infantry
14th US||16|108|4|||u:us-regulars/14th-united-states-infantry
2nd US||8|57||||u:us-regulars/2nd-united-states-infantry
7th US|153|12|45|2|||u:us-regulars/7th-united-states-infantry
10th US||16|32|3|||u:us-regulars/10th-united-states-infantry
11th US|306|24|92|9|||u:us-regulars/11th-united-states-infantry
17th US|260|25|118|7|||u:us-regulars/17th-united-states-infantry
140th NY|500|26|89|18|||s:new-york/new-york-infantry/140th-new-york
146th NY|534|4|24||||s:new-york/new-york-infantry/146th-new-york
91st PA|258|4|15||||s:pennsylvania/pennsylvania-infantry/91st-pennsylvania
155th PA|424|6|13||||s:pennsylvania/pennsylvania-infantry/155th-pennsylvania
1st PA Reserves|444|13|33||||s:pennsylvania/pennsylvania-infantry/1st-pennsylvania-reserves
2nd PA Reserves|267|9|27|1|||s:pennsylvania/pennsylvania-infantry/2nd-pennsylvania-reserves
6th PA Reserves|380|3|21||||s:pennsylvania/pennsylvania-infantry/6th-pennsylvania-reserves
13th PA Reserves|349|11|35|2|||s:pennsylvania/pennsylvania-infantry/13th-pennsylvania-reserves
5th PA Reserves|334||2||||s:pennsylvania/pennsylvania-infantry/5th-pennsylvania-reserves
9th PA Reserves|377||5||||s:pennsylvania/pennsylvania-infantry/9th-pennsylvania-reserves
10th PA Reserves|421|2|3||||s:pennsylvania/pennsylvania-infantry/10th-pennsylvania-reserves
11th PA Reserves|392|5|35||||s:pennsylvania/pennsylvania-infantry/11th-pennsylvania-reserves
12th PA Reserves|320|1|1||||s:pennsylvania/pennsylvania-infantry/12th-pennsylvania-reserves
1st NJ|292|0|0|0|||u:new-jersey/1st-new-jersey
2nd NJ|405||6||||u:new-jersey/2nd-new-jersey
3rd NJ|325||2||||u:new-jersey/3rd-new-jersey
15th NJ|441||3||||u:new-jersey/15th-new-jersey
5th ME|340|0|0|0|||s:maine/5th-maine
121st NY|470||2||||s:new-york/new-york-infantry/121st-new-york
95th PA|356|1|1||||u:pennsylvania/95th-pennsylvania-infantry
96th PA|356||1||||s:pennsylvania/pennsylvania-infantry/96th-pennsylvania
6th ME|439|0|0|0|||u:maine/6th-maine
49th PA|318|0|0|0|||s:pennsylvania/pennsylvania-infantry/49th-pennsylvania
119th PA|466||2||||s:pennsylvania/pennsylvania-infantry/119th-pennsylvania
5th WI|491|0|0|0|||s:wisconsin/5th-wisconsin
2nd VT|528|0|0|0|||u:vermont/2nd-vermont
3rd VT|428|0|0|0|||u:vermont/3rd-vermont
4th VT|437||1||||u:vermont/4th-vermont-infantry-regiment
5th VT|341|0|0|0|||u:vermont/5th-vermont
6th VT|362|0|0|0|||u:vermont/6th-vermont
7th ME|261||6||||u:maine/7th-maine
43rd NY|403|2|2|1|||s:new-york/new-york-infantry/43rd-new-york
49th NY|414||2||||s:new-york/new-york-infantry/49th-new-york
77th NY|424|0|0|0|||u:new-york-regiments-and-batteries/77th-new-york
61st PA|400||1|1|||s:pennsylvania/pennsylvania-infantry/61st-pennsylvania
65th NY|319|4|5||||s:new-york/new-york-infantry/65th-new-york
67th NY|356|||1|||s:new-york/new-york-infantry/67th-new-york
122nd NY|456|10|34|2|||s:new-york/new-york-infantry/122nd-new-york
23rd PA|538|1|13||||s:pennsylvania/pennsylvania-infantry/23rd-pennsylvania
82nd PA|320||6||||s:pennsylvania/pennsylvania-infantry/82nd-pennsylvania
7th MA|369||6||||s:massachusetts/7th-massachusetts
10th MA|416||4|5|||s:massachusetts/10th-massachusetts
37th MA|593|2|26|19|||s:massachusetts/37th-massachusetts
2nd RI|409|1|5|1|||s:rhode-island/2nd-rhode-island
62nd NY|237|1|11||||s:new-york/new-york-infantry/62nd-new-york
93rd PA|270||10||||s:pennsylvania/pennsylvania-infantry/93rd-pennsylvania
98th PA|406||11||||s:pennsylvania/pennsylvania-infantry/98th-pennsylvania
139th PA|511|4|16||||s:pennsylvania/pennsylvania-infantry/139th-pennsylvania
41st NY|218|15|58|2|||s:new-york/new-york-infantry/41st-new-york
54th NY|216|7|47|48|||s:new-york/new-york-infantry/54th-new-york
68th NY|264|8|63|67|||s:new-york/new-york-infantry/68th-new-york
153rd PA||41|124|46|||s:pennsylvania/pennsylvania-infantry/153rd-pennsylvania
17th CT|386|20|81|96|||s:connecticut/17th-connecticut
25th OH|220|16|96|71|||u:ohio/25th-ohio-infantry
75th OH|269||||180||u:ohio/25th-ohio-infantry
107th OH|400|23|111|77|||s:ohio/107th-ohio
134th NY|488|42|151|59|||s:new-york/new-york-infantry/134th-new-york
154th NY|274|1|21|178|||s:new-york/new-york-infantry/154th-new-york
27th PA|324|9|26|76|||u:pennsylvania/27th-pennsylvania-infantry
73rd PA|332|7|27||||s:pennsylvania/pennsylvania-infantry/73rd-pennsylvania
33rd MA|562|8|36||||s:massachusetts/33rd-massachusetts
136th NY|488|17|89|3|||s:new-york/new-york-infantry/136th-new-york
55th OH|375|6|31|12|||s:ohio/55th-ohio
73rd OH|338|40|104|1|||s:ohio/73rd-ohio
82nd IL|347|4|19|89|||s:illinois/82nd-illinois
45th NY||11|35|164|||s:new-york/new-york-infantry/45th-new-york
157th NY|431|27|166|114|||s:new-york/new-york-infantry/157th-new-york
61st OH|309|6|36|12|||s:ohio/61st-ohio
74th PA|381|10|40|60|||s:pennsylvania/pennsylvania-infantry/74th-pennsylvania
58th NY|222|2|16|3|||s:new-york/new-york-infantry/58th-new-york
119th NY|300|11|70|59|||s:new-york/new-york-infantry/119th-new-york
82nd OH|258|18|85|78|||s:ohio/82nd-ohio
75th PA|258|19|94|3|||s:pennsylvania/pennsylvania-infantry/75th-pennsylvania
26th WI|516|46|134|37|||s:wisconsin/26th-wisconsin
5th CT|324||2|5|||s:connecticut/5th-connecticut
20th CT|321||||28||s:connecticut/20th-connecticut
3rd MD|278|1|7||||s:maryland/3rd-maryland
123rd NY|495|3|10|1|||s:new-york/new-york-infantry/123rd-new-york
145th NY|245|1|10||||s:new-york/new-york-infantry/145th-new-york
46th PA|262|2|10|1|||s:pennsylvania/pennsylvania-infantry/46th-pennsylvania
27th IN|339|||1|111||s:indiana/27th-indiana
2nd MA|316|45|90||||s:massachusetts/2nd-massachusetts
13th NJ|360|1|20||||s:new-jersey/13th-new-jersey
107th NY|319||2||||s:new-york/new-york-infantry/107th-new-york
3rd WI|260|2|10||||u:wisconsin/3rd-wisconsin
5th OH|315|2|||18||s:ohio/5th-ohio
7th OH|293|1|17||||s:ohio/7th-ohio
29th OH|332|7|31||||s:ohio/29th-ohio
66th OH|316||17||||s:ohio/66th-ohio
28th PA|370|3|23|2|||s:pennsylvania/pennsylvania-infantry/28th-pennsylvania
147th PA|298|6|14||||s:pennsylvania/pennsylvania-infantry/147th-pennsylvania
29th PA|485|15|43|8|||s:pennsylvania/pennsylvania-infantry/29th-pennsylvania
109th PA||3|6|1|||s:pennsylvania/pennsylvania-infantry/109th-pennsylvania
111th PA|259|5|8||||s:pennsylvania/pennsylvania-infantry/111th-pennsylvania
60th NY|273|11|41||||s:new-york/new-york-infantry/60th-new-york
78th NY|198|6|21|3|||u:new-york-regiments-and-batteries/78th-new-york
102nd NY|248|5|16|8|||u:new-york-regiments-and-batteries/102nd-new-york
137th NY|456|40|87|10|||s:new-york/new-york-infantry/137th-new-york
149th NY|319|6|46|6|||s:new-york/new-york-infantry/149th-new-york
3rd IN Cavalry|313|6|21|5|||s:indiana/3rd-indiana-cavalry
8th IL Cavalry|491|1|5|1|||s:illinois/8th-illinois-cavalry
8th NY Cavalry|623|3|10|21|||s:new-york/new-york-cavalry/8th-new-york-cavalry
6th NY Cavalry|407|1|3|8|||s:new-york/new-york-cavalry/6th-new-york-cavalry
9th NY Cavalry|395|2|2|7|||s:new-york/new-york-cavalry/9th-new-york-cavalry
17th PA Cavalry|448||4||||s:pennsylvania/pennsylvania-cavalry/17th-pennsylvania-cavalry
3rd WV Cavalry|59|||4|||s:west-virginia/3rd-west-virginia-cavalry
5th NY Cavalry|468|1|1|4|||s:new-york/new-york-cavalry/5th-new-york-cavalry
18th PA Cavalry|599|2|4|8|||s:pennsylvania/pennsylvania-cavalry/18th-pennsylvania-cavalry
1st VT Cavalry|687|13|25|27|||s:vermont/1st-vermont-cavalry
1st WV Cavalry|436|4|4|4|||s:west-virginia/1st-west-virginia-cavalry
2nd SC|412|52|100|17|||c:south-carolina/2nd-south-carolina-infantry-regiment
3rd SC|406|22|59|6|||c:south-carolina/3rd-south-carolina-infantry-regiment
7th SC|408|24|79|7|||c:south-carolina/7th-south-carolina-infantry-regiment
8th SC|300|26|74||||c:south-carolina/8th-south-carolina-infantry-regiment
15th SC|448|23|96|18|||c:south-carolina/15th-south-carolina-infantry-regiment
3rd SC Bn|203|12|31|3|||c:south-carolina/3rd-south-carolina-infantry-battalion
13th MS|481|28|137||||c:mississippi/13th-mississippi-infantry-regiment
17th MS|469|40|160||||c:mississippi/17th-mississippi-infantry-regiment
18th MS|242|18|82||||c:mississippi/18th-mississippi-infantry-regiment
21st MS|424|18|85||||c:mississippi/21st-mississippi-infantry
10th GA|303|13|73|11|||c:georgia/10th-georgia-infantry-regiment
50th GA|302|16|62|14|||c:georgia/50th-georgia-infantry-regiment
51st GA|303|15|40|40|||c:georgia/51st-georgia-infantry-regiment
53rd GA|422||||89||c:georgia/53rd-georgia-infantry-regiment
16th GA|300|14|49|43|||c:georgia/16th-georgia-infantry
18th GA|300|3|16|17|||c:georgia/18th-georgia-infantry
24th GA|300|8|29|46|||c:georgia/24th-georgia-infantry
Cobb's Legion|213|5||17|||c:georgia/cobbs-georgia-legion-infantry
Phillips' Legion|273|6|22||||c:georgia/phillips-legion-georgia-infantry
8th VA|193|||||90|c:virginia/8th-virginia-infantry-regiment
18th VA|312|54|134|57|||c:virginia/18th-virginia-infantry-regiment
19th VA|328|42|41|68|||c:virginia/19th-virginia-infantry-regiment
28th VA|333|44|65|73|||c:virginia/28th-virginia-infantry
56th VA|289|51|72|76|||c:virginia/56th-virginia-infantry-regiment
1st VA|209||||||c:virginia/1st-virginia-infantry-regiment
3rd VA|332|30|41|57|||c:virginia/3rd-virginia-infantry-regiment
7th VA|335|31|82|36|||c:virginia/7th-virginia-infantry-regiment
11th VA|359||||||c:virginia/11th-virginia-infantry-regiment
24th VA|395|47|83|33|||c:virginia/24th-virginia-infantry-regiment
14th VA|422|45||160|||c:virginia/14th-virginia-infantry-regiment
38th VA|356|55|135|40|||c:virginia/38th-virginia-infantry-regiment
53rd VA|435||||||c:virginia/53rd-virginia-infantry-regiment
57th VA|476||||||c:virginia/57th-virginia-infantry-regiment
4th AL|||||87||c:alabama/4th-alabama-infantry
15th AL|499|28|47|90|||c:alabama/15th-alabama-infantry
44th AL|363||64||||c:alabama/44th-alabama-infantry
47th AL||14|26|4|||c:alabama/47th-alabama-infantry
48th AL|374|8|67||||c:alabama/48th-alabama-infantry
3rd AR|479|43|101|40|||c:arkansas/3rd-arkansas
1st TX|426|29|46|22|||c:texas/1st-texas-infantry
4th TX|415|25|57|58|||c:texas/4th-texas-infantry
5th TX|409|54|112|45|||c:texas/5th-texas-infantry
7th GA|348|5|10|6|||c:georgia/7th-georgia-infantry
8th GA|312|35|108|29|||c:georgia/8th-georgia-infantry
9th GA|340|||||50|c:georgia/9th-georgia-infantry-regiment
11th GA|310|40|156|5|||c:georgia/11th-georgia-infantry
59th GA|525|37|75|30|||c:georgia/59th-georgia-infantry-regiment
2nd GA|348|25|66|11|||c:georgia/2nd-georgia-infantry
15th GA|368|14|58|99|||c:georgia/15th-georgia-infantry
17th GA|350|||||29|c:georgia/17th-georgia-infantry-regiment
20th GA|525|25|84|28|||c:georgia/20th-georgia-infantry
5th LA|196|7|30|30|||c:louisiana/5th-louisiana-infantry-regiment
6th LA|218|8|32|21|||c:louisiana/6th-louisiana-infantry-regiment
7th LA|235|13|40|5|||c:louisiana/7th-louisiana-infantry-regiment
8th LA|296|14|50|11|||c:louisiana/8th-louisiana-infantry-regiment
9th LA|347|19|35|19|||c:louisiana/9th-louisiana-infantry-regiment
31st VA|267|1|19|7|||c:virginia/31st-virginia-infantry-regiment
49th VA|281|18|73|19|||c:virginia/49th-virginia-infantry-regiment
52nd VA|254|9|26|19|||c:virginia/52nd-virginia-infantry-regiment
6th NC|509||||||c:north-carolina/6th-north-carolina-infantry-regiment
21st NC|436|||||28|c:north-carolina/21st-north-carolina-infantry-regiment
57th NC|297||||65||c:north-carolina/57th-north-carolina-infantry-regiment
13th GA|312|37|75|25|||c:georgia/13th-georgia-infantry-regiment
26th GA|315|2|13|17|||c:georgia/26th-georgia-infantry-regiment
31st GA|252|13|44|8|||c:georgia/31st-georgia-infantry-regiment
38th GA|341|18|62|53|||c:georgia/38th-georgia-infantry-regiment
60th GA|299|12|28|19|||c:georgia/60th-georgia-infantry-regiment
61st GA|288|30|75|6|||c:georgia/61st-georgia-infantry-regiment
1st MD Bn|400|56|118|15|||c:maryland-csa/2nd-maryland-infantry-regiment-csa
1st NC|377||||150||c:north-carolina/1st-north-carolina-infantry-regiment
3rd NC|548||||223||c:north-carolina/3rd-north-carolina-infantry-regiment
10th VA|276|8|17|52|||c:virginia/10th-virginia-infantry-regiment
23rd VA|251|3|15|18|||c:virginia/23rd-virginia-infantry-regiment
37th VA|264||||80||c:virginia/37th-virginia-infantry-regiment
4th VA|257|18|63|56|||c:virginia/4th-virginia-infantry-regiment
5th VA|345|14|33|11|||c:virginia/5th-virginia-infantry-regiment
27th VA|148|11|29|8|||c:virginia/27th-virginia-infantry-regiment
33rd VA|236|19|36|15|||c:virginia/33rd-virginia-infantry
1st LA|172|11|28||||c:louisiana/1st-louisiana-infantry-regiment
2nd LA|236|15|47||||c:louisiana/2nd-louisiana-infantry-regiment
10th LA|226|22|69|19|||c:louisiana/10th-louisiana-infantry-regiment
14th LA|281|15|50||||c:louisiana/14th-louisiana-infantry-regiment
15th LA|186|3|35||||c:louisiana/15th-louisiana-infantry-regiment
21st VA|236|8|32|10|||c:virginia/21st-virginia-infantry-regiment
25th VA|280|9|||||c:virginia/25th-virginia-infantry-regiment
42nd VA|265|16|47|26|||c:virginia/42nd-virginia-infantry-regiment
44th VA|227||||||c:virginia/44th-virginia-infantry-regiment
50th VA|240||||100||c:virginia/50th-virginia-infantry-regiment
32nd NC|454||||147||c:north-carolina/32nd-north-carolina-infantry-regiment
43rd NC|572|||||26|c:north-carolina/43rd-north-carolina-infantry-regiment
45th NC|570|||||40|c:north-carolina/45th-north-carolina-infantry-regiment
53rd NC|322|23|137|27|||c:north-carolina/53rd-north-carolina-infantry-regiment
2nd NC Bn|240||||154||c:north-carolina/2nd-north-carolina-infantry-battalion
4th GA|341|12|26|15|||c:georgia/4th-georgia-infantry
12th GA|327|12|28|13|||c:georgia/12th-georgia-infantry
21st GA|287|4|11|23|||c:georgia/21st-georgia-infantry
44th GA|364|18|41|16|||c:georgia/44th-georgia-infantry-regiment
5th NC|473|64|125|100|||c:north-carolina/5th-north-carolina-infantry-regiment
12th NC|219|||||36|c:north-carolina/12th-north-carolina-infantry-regiment
20th NC|372|29|93||||c:north-carolina/20th-north-carolina-infantry-regiment
23rd NC|316|65|120|97|||c:north-carolina/23rd-north-carolina-infantry-regiment
2nd NC|243||||61||c:north-carolina/2nd-north-carolina-infantry-regiment
4th NC|196||||61||c:north-carolina/4th-north-carolina-infantry-regiment
14th NC|306|||||20|c:north-carolina/14th-north-carolina-infantry-regiment
3rd AL|350|17|74||||c:alabama/3rd-alabama-infantry
5th AL|317|26|116|67|||c:alabama/5th-alabama-infantry
6th AL|382|22|109|31|||c:alabama/6th-alabama-infantry
12th AL|317|17|66||||c:alabama/12th-alabama-infantry
26th AL||7|58|65|||c:alabama/26th-alabama-infantry
8th AL|420|40|146|80|||c:alabama/8th-alabama-infantry
9th AL||8|32|76|||c:alabama/9th-alabama-infantry
10th AL|450|15|89||||c:alabama/10th-alabama-infantry
11th AL|311|7|69||||c:alabama/11th-alabama-infantry
14th AL|316|8|40||||c:alabama/14th-alabama-infantry
16th VA|270|2|15|5|||c:virginia/16th-virginia-infantry-regiment
41st VA|276|||||5|c:virginia/41st-virginia-infantry-regiment
61st VA|356|||||8|c:virginia/61st-virginia-infantry-regiment
3rd GA|500|41|148||||c:georgia/3rd-georgia-infantry-regiment
22nd GA|400||||160||c:georgia/22nd-georgia-infantry
48th GA|395|54|65|43|||c:georgia/48th-georgia-infantry-regiment
2nd GA Bn|173||||78||c:georgia/2nd-georgia-infantry-battalion
2nd FL|242|17|73|11|||c:florida/2nd-florida-infantry-regiment
5th FL|321|29|92|3|||c:florida/5th-florida-infantry-regiment
8th FL|176|18|83|11|||c:florida/8th-florida-infantry-regiment
12th MS|305|1|6||||c:mississippi/12th-mississippi-infantry-regiment
16th MS|385|3|16||||c:mississippi/16th-mississippi-infantry-regiment
19th MS|372|5|22||||c:mississippi/19th-mississippi-infantry
48th MS|256|6|24||||c:mississippi/48th-mississippi-infantry
11th NC|617|||||50|c:north-carolina/11th-north-carolina-infantry-regiment
26th NC|843|172|443|72|||c:north-carolina/26th-north-carolina-infantry-regiment
47th NC|567|||||35|c:north-carolina/47th-north-carolina-infantry-regiment
52nd NC||37|214|212|||c:north-carolina/52nd-north-carolina-infantry-regiment
47th VA|209|||||20|c:virginia/47th-virginia-infantry-regiment
55th VA|268|||||12|c:virginia/55th-virginia-infantry-regiment
22nd VA Bn|237||||24||c:virginia/22nd-virginia-infantry-battalion
13th AL|308||||||c:alabama/13th-alabama-infantry
5th AL Bn|98|3|30|15|||c:alabama/5th-alabama-battalion
1st TN|281|16|67|95|||c:tennessee/1st-tennessee-infantry-regiment-provisional-army
7th TN|249|24|38|54|||c:tennessee/7th-tennessee-infantry-regiment
14th TN|220|15|37|75|||c:tennessee/14th-tennessee-infantry-regiment
2nd MS||56|176||||c:mississippi/2nd-mississippi-infantry-regiment
11th MS|592|102|168|42|||c:mississippi/11th-mississippi-infantry-regiment
42nd MS|575|||||46|c:mississippi/42nd-mississippi-infantry
55th NC|640|||||31|c:north-carolina/55th-north-carolina-infantry-regiment
1st SC|328|||||34|c:south-carolina/1st-south-carolina-infantry-regiment-provisional-army
1st SC Rifles|366|||||3|c:south-carolina/1st-south-carolina-regiment-rifles
12th SC|366|26|105|4|||c:south-carolina/12th-south-carolina-infantry-regiment
13th SC|390||||130||c:south-carolina/13th-south-carolina-infantry-regiment
14th SC|408||||209||c:south-carolina/14th-south-carolina-infantry-regiment
7th NC|||||90||c:north-carolina/7th-north-carolina-infantry-regiment
18th NC|346|||||25|c:north-carolina/18th-north-carolina-infantry-regiment
28th NC|346||||140||c:north-carolina/28th-north-carolina-infantry-regiment
33rd NC|368|||||20|c:north-carolina/33rd-north-carolina-infantry-regiment
37th NC|379|14|102|111|||c:north-carolina/37th-north-carolina-infantry-regiment
14th GA|300|6|27|11|||c:georgia/14th-georgia-infantry
35th GA|300|11|37|42|||c:georgia/35th-georgia-infantry
45th GA|300|5|32|8|||c:georgia/45th-georgia-infantry
49th GA|300|12|31|42|||c:georgia/49th-georgia-infantry
13th NC|232|||||75|c:north-carolina/13th-north-carolina-infantry-regiment
16th NC|321||||72||c:north-carolina/16th-north-carolina-infantry-regiment
22nd NC|321|23|90|86|||c:north-carolina/22nd-north-carolina-infantry-regiment
34th NC|310|14|55|46|||c:north-carolina/34th-north-carolina-infantry-regiment
38th NC|216|||||40|c:north-carolina/38th-north-carolina-infantry-regiment
1st MD Potomac Home|739|23|80|1|||u:maryland/1st-maryland-potomac-home-brigade
1st MD Eastern Shore|583|5|18|2|||u:maryland/1st-regiment-eastern-shore-maryland-infantry
150th NY|609|7|23|15|||s:new-york/new-york-infantry/150th-new-york`;
// brigade | men | killed | wounded | missing
const LOSS_BRIGADES = `
I-1-1|1830|170|720|260
I-1-2|2015|125|510|365
I-2-1|1540|50|345|635
I-2-2|1450|40|260|350
I-3-1|1360|110|560|230
I-3-2|1315|110|465|280
I-3-3|1950|45|275|30
II-1-1|850|60|260|10
II-1-2|530|30|110|60
II-1-3|975|50|225|80
II-1-4|850|50|285|50
II-2-1|1410|150|580|50
II-2-2|1250|115|335|40
II-2-3|920|70|280|15
II-3-1|940|40|165|10
II-3-2|1190|60|280|25
II-3-3|1510|140|540|30
III-1-1|1516|70|510|165
III-1-2|2190|130|485|170
III-1-3|1390|75|395|20
III-2-1|1715|120|605|65
III-2-2|1840|130|575|75
III-2-3|1365|60|375|80
V-1-1|655|12|102|11
V-1-2|1420|65|240|120
V-1-3|1335|90|255|10
V-2-1|1575|45|320|20
V-2-2|960|80|340|30
V-2-3|1485|40|140|20
V-3-1|1245|20|130|5
V-3-3|1600|5|50|0
VI-1-1|1320|0|11|0
VI-1-2|1324|1|4|0
VI-1-3|1483|0|2|0
VI-2-2|1830|0|1|0
VI-2-3|1775|2|11|2
VI-3-1|1770|15|56|3
VI-3-2|1595|3|41|25
VI-3-3|1370|2|51|0
XI-1-1|1136|55|310|165
XI-1-2|1340|70|365|345
XI-2-1|1215|55|230|315
XI-2-2|1640|50|280|20
XI-3-1|1685|60|300|455
XI-3-2|1420|75|390|205
XII-1-1|1835|12|60|8
XII-1-3|1600|50|225|5
XII-2-1|1800|18|120|2
XII-2-2|700|23|66|9
XII-2-3|1425|67|210|25
Cav-1-1|1600|13|58|28
Cav-1-2|1150|2|3|23
Cav-3-1|1925|21|34|43
CS-Kershaw|2180|175|425|50
CS-Barksdale|1620|155|500|90
CS-Semmes|1335|75|270|90
CS-Wofford|1400|45|180|120
CS-Garnett|1460|230|395|325
CS-Kemper|1635|170|370|165
CS-Armistead|1950|190|450|590
CS-Law|1930|100|255|150
CS-Robertson|1735|150|310|135
CS-Anderson|1875|150|470|100
CS-Benning|1420|85|280|150
CS-Hays|1295|60|190|85
CS-Smith|805|30|120|35
CS-Hoke|1244|90|215|110
CS-Gordon|1813|110|300|130
CS-Steuart|2120|145|370|220
CS-Walker|1325|65|175|100
CS-Nicholls|1105|65|290|40
CS-Jones|1520|75|290|70
CS-Daniel|2160|230|585|135
CS-Doles|1325|45|105|70
CS-Iverson|1385|180|400|320
CS-Ramseur|1025|40|150|90
CS-ONeal|1688|90|420|185
CS-Wilcox|1725|80|445|260
CS-Mahone|1540|12|60|40
CS-Wright|1415|185|345|170
CS-Perry|740|55|200|205
CS-Posey|1320|15|70|0
CS-Pettigrew|2584|385|915|150
CS-Brockenbrough|1840|35|120|20
CS-Archer|1200|70|220|400
CS-Davis|2305|290|680|65
CS-McGowan|1880|130|450|15
CS-Lane|1735|175|360|170
CS-Thomas|1325|35|130|105
CS-Scales|1405|75|395|20
XII-1-2|1820|35|120|18`;
const LOSS_PAGES = {
  s: ['Stone Sentinels', 'https://gettysburg.stonesentinels.com/union-monuments/'],
  u: ['Civil War in the East', 'https://civilwarintheeast.com/us-regiments-batteries/'],
  c: ['Civil War in the East', 'https://civilwarintheeast.com/confederate-regiments/'],
};
const NUMBERS_FROM = {
  Union: { label: 'Stone Sentinels: strength and losses of the Union army', url: 'https://gettysburg.stonesentinels.com/battle-of-gettysburg-facts/strength-casualties-usa/' },
  Confederate: { label: 'Stone Sentinels: strength and losses of the Confederate army', url: 'https://gettysburg.stonesentinels.com/battle-of-gettysburg-facts/strength-casualties-csa/' },
}; // prettier-ignore
const LOSS_LIST = new Map();
function lossOf(key) {
  // of a regiment or a brigade, by its key in roster.js: { men, killed, wounded, missing, lost, part, from, url }, or undefined
  if (!LOSS_LIST.size)
    for (const l of (LOSS_TABLE + LOSS_BRIGADES).trim().split('\n')) {
      const [k, ...q] = l.split('|'),
        [men, killed, wounded, missing, lost, part] = Array.from({ length: 6 }, (_, i) => (q[i] ? +q[i] : null)),
        [from, base] = q[6] ? LOSS_PAGES[q[6][0]] : [];
      LOSS_LIST.set(k, { men, killed, wounded, missing, lost, part, from, url: from && `${base}${q[6].slice(2)}/` });
    }
  return LOSS_LIST.get(key);
}
// horsemen who fought near the town, but beyond the edges of the model
const OUTSIDE = [
  ['the cavalry fight east of the town on 3 July', '1st Michigan, 5th Michigan, 6th Michigan, 7th Michigan, 1st New Jersey, 1st Maryland (Union), 3rd Pennsylvania, 1st Maine, 10th New York, 4th Pennsylvania, 16th Pennsylvania, 1st North Carolina, 1st South Carolina, 2nd South Carolina, Cobb’s Legion, Jeff Davis Legion, Phillips’ Legion, 1st Virginia, 2nd Virginia, 3rd Virginia, 4th Virginia, 5th Virginia, 2nd North Carolina, 9th Virginia, 10th Virginia, 13th Virginia'],
  ['the attack south of the Round Tops on 3 July', '6th Pennsylvania, 1st U.S., 2nd U.S., 5th U.S.'],
  ['Fairfield, west of the hills, on 3 July', '6th U.S., 6th Virginia, 7th Virginia, 11th Virginia'],
].flatMap(([where, names]) => names.split(', ').map(n => [`${n} Cavalry`.replace(/^(.*) \(Union\) Cavalry$/, '$1 Cavalry (Union)'), where])); // prettier-ignore
