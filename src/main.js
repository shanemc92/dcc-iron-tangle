
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {CSS2DRenderer,CSS2DObject} from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import {Line2} from 'three/examples/jsm/lines/Line2.js';
import {LineMaterial} from 'three/examples/jsm/lines/LineMaterial.js';
import {LineGeometry} from 'three/examples/jsm/lines/LineGeometry.js';
{
/* ---------- geometry helpers ---------- */
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const R0=50,R1=7.4,PIT=6,YR=57;
const rn=n=>R0-(R0-R1)*Math.sqrt(Math.max(0,n-11)/424);
// gap (km) between n-1 and n: 11-72 a block or two (ch12); 72-101 ~150 km total (ch21);
// 275-277 50-60 miles (ch15); 300-301 40-50 miles (ch12); no figures after 301, so held at 72 km.
const GAPK=[[11,.15],[72,.2],[101,10.2],[276,44],[300,72],[435,72]];
const gapAt=n=>{for(let i=0;i<GAPK.length-1;i++){const[a,ga]=GAPK[i],[b,gb]=GAPK[i+1];if(n<=b)return ga+(gb-ga)*Math.max(0,(n-a))/(b-a);}return 72;};
const KM=[0];for(let n=12;n<=435;n++)KM.push(KM[KM.length-1]+gapAt(n));
const kmAt=n=>KM[Math.max(0,Math.min(424,Math.round(n)-11))];
const KMAX=KM[424],KK=4;
const rKm=d=>R0-(R0-R1)*Math.log(1+d/KK)/Math.log(1+KMAX/KK);
const rScaled=n=>{const f=Math.max(11,Math.min(435,n)),a=Math.floor(f),t=f-a;return rKm(kmAt(a)*(1-t)+kmAt(Math.min(435,a+1))*t);};
// radial remap from the schematic layout to the scaled one
const warpR=r=>{if(r>R0||r<R1)return r;const n=11+424*((R0-r)/(R0-R1))**2;return rScaled(n);};
const fmtKm=d=>d<1?Math.round(d*1000)+' m':d<10?d.toFixed(1)+' km':Math.round(d).toLocaleString('en-GB')+' km';
const pol=(r,d,y)=>{const a=d*Math.PI/180;return V(r*Math.cos(a),y,-r*Math.sin(a));};
const P=(n,d,y)=>pol(rn(n),d,y);
const chName=c=>c>=35?'Epilogue':'Ch '+c;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- data (facts paraphrased from the book, tagged by chapter first revealed) ---------- */
const NODES={
 '83a':{n:83,d:0,y:0,ch:1,lab:[[1,'83'],[4,'83 Red/Yellow']],title:'Transfer 83 (Red, Yellow, Nightmare Express)',notes:[
  [1,'Announced as a Traveler Transfer station: change here for Yellow and the Nightmare Express.'],
  [2,'Where Carl, Donut and Katia first get off. A long concrete platform, stairs up to a small round lobby: saferoom, a mace and bashing weapons guild, and Limp Richard\'s Sundries (a mole-man who loves books).'],
  [4,'Limp Richard has a Battery Fabricator for 75,000 gold. The Nightmare sign lists this stop as the Yellow and Red 83.'],
  [15,'Carl loops the Nightmare back through here to trade with Limp Richard.'],
  [26,'The trade: Carl\'s last Louis L\'Amour books and a jug of moonshine for the Battery Fabricator, which came with fifty dwarven batteries.']]},
 '83b':{n:83,d:55,y:2,ch:3,lab:[[3,'83 Orange/Indigo']],title:'Transfer 83 (Orange, Indigo)',notes:[
  [3,'A different 83: Hekla\'s Daughters arrive here after one stop on a monster-filled train. No sign of Red, Yellow or the Nightmare. Proof the same numbers exist on many lines.']]},
 '83c':{n:83,d:-22,y:-1,ch:4,lab:[[4,'83 Tangerine/Plum']],title:'Transfer 83 (Tangerine, Plum, Nightmare Express)',notes:[
  [4,'The fifth Nightmare stop: yet another 83, this one on Tangerine and Plum.'],
  [17,'Widget: from here ride Tangerine up to 89 for the Escape Velocity.']]},
 '89y':{n:89,d:25,y:1,ch:5,lab:[[5,'89']],title:'Transfer 89 (Yellow, Indigo)',notes:[[5,'Vernon lists it as a transit station where Yellow meets Indigo.']]},
 '89t':{n:89,d:-31,y:-2,ch:17,lab:[[17,'89 Escape Velocity']],title:'Transfer 89 (Tangerine, Escape Velocity)',notes:[[17,'Widget says the Escape Velocity can be caught here and runs straight to a cluster of stairwell stations.']]},
 '116':{n:116,d:31,y:1.5,ch:5,lab:[[5,'116 Banshee']],title:'Banshee Station 116 (Yellow)',notes:[
  [5,'Home of the cornets (skinless rabbit things with a sound attack). Vernon the conductor is killed as the party jumps off here.'],
  [6,'Several exits, twisting tunnels, four big rooms including a boss room, and a robot room with two dormant robots.'],
  [6,'Carl works out that its monsters ride on to the next fifth stop (120) for drug vials, then teleport back here.']]},
 '131':{n:131,d:36,y:2,ch:6,lab:[[6,'131']],title:'Transfer 131 (Yellow)',notes:[
  [6,'Planned stop: ends in 1, so it should have a Desperado Club (127 is the transfer before it).'],
  [7,'Bigger than 83: Ford\'s Fighting Supplies, longbow and druid guilds, an Arby\'s saferoom and an elf clothing shop. A second, grumpier conductor finishes the Yellow station list on the way.'],
  [8,'The Desperado Club chapters happen here.']]},
 '149':{n:149,d:80,y:3,ch:10,lab:[[10,'Ochre stop'],[12,'149 Ochre']],title:'Ochre transfer 149',notes:[
  [10,'Small transit station: a pho restaurant, a general store and a church-like entrance to Club Vanquisher (transfers ending in 9).'],
  [11,'Carl\'s two landmines derail an Ochre train here; a second train ploughs into it. Engineer Gore-Gore dies on the third rail.'],
  [12,'Gore-Gore drops the Ochre engineer\'s key and the whole-line boss map. 151 is the next transfer; monsters at 152-154 start walking the track toward 155.'],
  [12,'Gore-Gore had warned that an "interdiction team" would come to clear a crash. None shows up.']]},
 'dlx':{n:205,d:100,y:3,ch:12,lab:[[12,'Dismemberment Ltd stop']],title:'Dismemberment Limited platform',notes:[
  [12,'Katia\'s shortcut: two line changes to reach the Dismemberment Limited. The book doesn\'t give this station\'s number, so its spot here is a guess.']]},
 '281':{n:281,d:111,y:1,ch:13,lab:[[13,'281 Mauve']],title:'Mauve 281',notes:[
  [12,'Katia: the Nightmare stops two stations past the Dismemberment Limited stop on Mauve.'],
  [13,'The party rests here after surviving the Dismemberment Limited.']]},
 '283mp':{n:283,d:126,y:1,ch:4,lab:[[4,'283 Mauve/Purple']],title:'Transfer 283 (Mauve, Purple, Nightmare Express)',notes:[
  [4,'Second Nightmare stop.'],
  [14,'Nightmare landing. Carl runs up the track toward the oncoming train, gets clipped, and ends up on the engine. He takes control.'],
  [15,'Purple trains stop coming; Mauve still runs. Katia clears debris and Donut snipes into Mauve train doors.'],
  [16,'Withdrawal-crazed mobs from the stalled Purple line flood the transfer station.']]},
 '283gy':{n:283,d:-100,y:0,ch:4,lab:[[4,'283 Green/Yellow']],title:'Transfer 283 (Green, Yellow, Nightmare Express)',notes:[[4,'Fourth Nightmare stop: a second 283, this time on Green and Yellow.']]},
 '317':{n:317,d:-126,y:-1,ch:3,lab:[[3,'317']],title:'Transfer 317 (Yellow, Emerald, the Misery)',notes:[[1,'Mordecai\'s first look: a bigger station where three routes meet. One train is a subway, another is more like a transcontinental railway train.'],[3,'Where Mordecai arrived. Two smaller trains, Yellow and Emerald, plus a big named train called the Misery.']]},
 '354':{n:354,d:-141,y:-1,ch:5,lab:[[5,'354 Chupacabre']],title:'Chupacabre Station 354 (Yellow)',notes:[[5,'Vernon got his scar from a brain amoeba from here.']]},
 '199':{n:199,d:220,y:-2,ch:4,lab:[[4,'199 Azure/Brown']],title:'Transfer 199 (Azure, Brown)',notes:[[4,'Bautista\'s starting station. No named train here; his group heads down Azure.']]},
 '271':{n:271,d:186,y:3,ch:15,lab:[[15,'271 Camel/Cobalt']],title:'Transfer 271 (Camel, Cobalt, The Eviscerator)',notes:[[15,'Elle and Imani\'s fallback: a named train, The Eviscerator, stops here if Cobalt is also down.']]},
 '275':{n:275,d:197,y:3,ch:15,lab:[[15,'275 Camel']],title:'Camel 275',notes:[[15,'Elle and Imani kill a Krakaren boss here, then no train comes. 276 is 20-30 miles off and 277 another 30.']]},
 'S12E':{n:12,d:-60,y:-3,ch:17,lab:[[17,'12 Jikininki Peak']],title:'Jikininki Peak Station 12 (near Yard E)',notes:[
  [17,'Janitor ghoul hive. Seen from the employee line; skipped.'],
  [21,'Hekla: it has a ghoul generator, like the one at 72.'],
  [22,'The generators run on soul crystals.'],
  [31,'A blast nearby: probably 12\'s soul crystal, with a second on the other side of the tube.'],
  [32,'Its soul crystal has blown: monsters dead, crystal shrunk to a marble, a hole in the floor.']]},
 'S24E':{n:24,d:-60,y:-3,ch:17,lab:[[17,'24']],title:'Stairwell station 24 (near Yard E)',notes:[
  [18,'Warehouse-size cave: five stairwells in a ring under spotlights, ten exits down to platforms. All colored lines except one: Escape Velocity III. Festering ghouls start arriving on the Puce landing and walk on up the track.'],
  [24,'No ghouls here yet. Carl expects whatever the stage-three monsters become to end up here.'],
  [32,'A huge Krakaren boss is portaled off the platform as Carl\'s cart blasts past.']]},
 'S36E':{n:36,d:-60,y:-3,ch:18,lab:[[18,'36']],title:'Stairwell station 36 (near Yard E)',notes:[
  [18,'Same layout as 24.'],
  [22,'Imani\'s crew posts up here to kill the wrath ghouls as they arrive.'],
  [24,'Ghouls come in from almost every one of its platforms.'],
  [25,'Li Jun brings 1,000+ survivors here and joins Meadow Lark. Chokepoint platforms, plus a secret hatch to the employee line.'],
  [27,'Dozens of lines feed into it. Imani and Li Jun disable a Vermillion train in front of it as a barricade.'],
  [31,'Carl hangs a portal cart upside down over the hole in the middle of the stairwell ring. Monsters pour into it. The room has four chokepoint entrances plus the hidden employee hatch.'],
  [34,'The group finally goes down the stairs here.']]},
 'S41E':{n:41,d:-63,y:-3,ch:18,lab:[[18,'41']],title:'Transfer 41 (near Yard E)',notes:[[18,'Closest Desperado Club to the employee line.'],[19,'One restaurant, one store, the Desperado Club. The Nightmare idles on the employee line below.']]},
 'S48E':{n:48,d:-58,y:-3,ch:18,lab:[[18,'48']],title:'Stairwell station 48 (near Yard E)',notes:[[18,'Same layout as 24.'],[22,'Imani finds festering ghouls fusing into a province boss that fills the room.']]},
 'S59E':{n:59,d:-67,y:-3,ch:18,lab:[[18,'59']],title:'Transfer 59 (near Yard E)',notes:[[18,'Prime, so a real transfer: restaurant, store, Club Vanquisher. A whopping 27 platforms, where most have 3.']]},
 'S60':{n:60,d:-53,y:-3,ch:17,lab:[[17,'60'],[21,'60 Employee hub']],title:'Station 60 (employee hub)',notes:[
  [17,'Widget: the employee line ends at 60 and loops back. Madison calls it the lower employees\' home.'],
  [18,'Madison: all colored trains were meant to stop here, along with the employee train, the Homeward Bound. The thin spokes on the map show that link to every line\'s station 60.'],
  [18,'It was meant to have a portal like the Desperado Club back door: whatever train or substation you came from, you\'d arrive in the same place.'],
  [18,'Meant to be a sprawling staff town, it\'s an old cobwebbed platform (the only one on the employee line), a tiny room and a mess of stairs to other lines. The families never existed. Madison stays to wait for transit security.'],
  [21,'A switch picks any of 12 Homeward Bound platforms, so 60 connects the yards and every track. NPCs gather looking for their families; angry dwarves and gremlins berate Madison.'],
  [21,'A long, twisting hallway leads to a maze of portals to other platforms. Tizquick, a Mango line conductor, sits crying at the entrance.'],
  [22,'Imani finds the Nightmare parked here, where Carl left it.'],
  [29,'Tizquick the dwarf stands here helping crawlers change lines.'],
  [31,'The self-destruct notice tells all employees to gather here. Mantaur neighborhood bosses guard the platform, buffed by a looping heavy-metal alarm trap.']]},
 'S72E':{n:72,d:-49,y:-2,ch:21,lab:[[21,'72']],title:'Stairwell station 72 (Vermillion)',notes:[[21,'Ghoul generator; even Lucia Mar couldn\'t hold it.'],[22,'Source of the blister ghouls flooding toward 101.']]},
 'S75':{n:75,d:-45,y:-1.5,ch:21,lab:[[21,'75']],title:'Station 75 (maintenance hub)',notes:[
  [21,'Hekla: something odd is going on at 75; the ghoul horde paused here.'],
  [22,'Glimpsed in passing: side tracks with a line of tiny carts, portals and switches, and dead hobgoblins and gnolls. Carl guesses the crash interdiction teams were based here.'],
  [25,'Industrial cavern: a small yard of flatbed carts, warehouses and workshops, all overrun. A gnoll armory and a hobgoblin repair shop (both looted) and The Downward Dog bar. It looks like a saferoom but isn\'t a true one: no protection from mobs, no opening boxes.'],
  [26,'Growler Gary, the gnoll bartender, can\'t leave the bar. He says the company turned the system into a Krakaren nest instead of going bankrupt, and that 75 services over a hundred lines.'],
  [26,'Six portals: one to Trainyard C, four that each dial 48 colored lines (from Orange to Amaranth to Pink to Zomp), and one walk-through to more platforms, like 60\'s. Rapid-response carts with portal blades that throw anything on the track to a yard or the abyss.'],
  [27,'With the Vermillion tunnel sealed, ghouls from 72 head here instead. Carl corks the tunnel with a cart portal set to the abyss.']]},
 'S101':{n:101,d:-37,y:-1,ch:21,lab:[[21,'101 Vermillion']],title:'Transfer 101 (Vermillion and two others)',notes:[[21,'1,000+ crawlers, including Li Jun, are boxed in. Trains stopped on all three lines. Carl\'s idea of walking to 102 and riding its robot-room conveyor can\'t move a thousand people.'],[22,'The rescue train arrives just ahead of the ghoul horde.'],[24,'Stage-three monsters overrun the platform as Carl reverses the train out.']]},
 'S24H':{n:24,d:6,y:3,ch:29,lab:[[29,'24']],title:'Stairwell station 24 (Zomp side)',notes:[[29,'Thousands of dog-sized Krakaren babies cover the platform as the carts pass.']]},
 'S59H':{n:59,d:10,y:3,ch:29,lab:[[29,'59 Zomp']],title:'Transfer 59 (Zomp and six others)',notes:[[29,'Carts parked outside with portals on. Saferoom is a Costa Rican restaurant, downstairs this time.'],[30,'Mordecai rejoins. Katia: dig straight down from here and you\'d hit a 59 on another line, upside down.']]}
};
const STOPS=[
 ['red',81,1,'81 Sirin','Packed with Drek babies.'],['red',82,1,'82 Mora','Home to the Psycho Stickers, hedgehog-like ogres.'],['red',84,1,'84 Rusalka','Next Red stop after 83.'],
 ['yellow',84,5,'84 Phantom Kangaroo',''],['yellow',85,5,'85 cavern stop','Exit-only cavern stop: monsters leave every fifth station.'],['yellow',88,5,'88 Mothman','Skinned Mollies board here.'],['yellow',127,6,'127','Transfer before 131.'],['yellow',212,5,'212','Home of the Goateo that stayed aboard past 435 and came back as a bare skeleton.'],
 ['ochre',151,12,'151','Next Ochre transfer after 149.'],
 ['camel',272,15,'272','The Krakaren den\'s portal drops Elle and Imani back here. A robot room hides a tunnel down (ch16); the book doesn\'t say exactly which station.'],['camel',277,15,'277','Transfer they can\'t reach without a train.'],
 ['azure',433,16,'433 Terminus','Bautista arrives here (the book doesn\'t say which line; Azure is my assumption). The whole station is a mimic city boss.'],
 ['azure',435,18,'435 Kravyad','The employee portal, guarded by a Kravyad. Hers dies in ch20 and the portal closes.'],
 ['mindaro',433,28,'433 (Mindaro)','A station mimic sits here; Carl\'s cart accidentally teleports it to Trainyard E.']
];
const EMP=[[11,'11','Transit station; ladder to a trapdoor.'],[13,'13','Transit station.'],[17,'17','Transit station.'],[18,'18 Barren','Barren Station.'],[50,'50','Tiny empty room, one ramp down to nine platforms.'],[58,'58','Empty and small.']];
const LINES=[
 {id:'red',name:'Red',col:'#e8343e',ch:1,cps:[[11,-30,1],[45,-15,2],'83a',[150,32,-1.5],[250,4,1],[350,50,-2],[435,36,-1]],ye:-1,notes:[[1,'Carl wakes in car 20 just past station 80. A Red Line Engineer\'s Key locks the service plates between cars.'],[1,'Stops: 81 Sirin (Drek babies), 82 Mora (Psycho Stickers), 83 transfer, 84 Rusalka.'],[4,'Russian graffiti and brown seats, compared with Yellow\'s English graffiti and blue seats.'],[2,'Sign: one long red squiggle from 11 to 435, trains every 10-15 minutes, travelling one way only (up). Transfers circled, every fifth station boxed in red.']]},
 {id:'yellow',name:'Yellow',col:'#f4c430',ch:1,cps:[[11,50,2],[50,42,2.5],'83a','89y','116','131',[200,-10,0],'283gy','317','354',[400,-176,0.5],[435,-152,1]],ye:0,notes:[[1,'Reachable at transfer 83.'],[3,'Also serves Mordecai\'s 317.'],[4,'Same numbers as Red, and its map circles the same transfer numbers, but it\'s shaped like a giant upside-down fishhook. Trains every 8-10 minutes; Bonkers and Shock Chompers (level 20) ride it.'],[5,'Conductor Vernon: a full run 11 to 435 takes about three days. Gaps vary from a minute to twenty. After 115 comes a long stretch with few transfers.'],[7,'A second, grumpier conductor finishes the station list by 131.']]},
 {id:'orange',name:'Orange',col:'#ff8c1a',ch:3,cps:[[11,75,3],'83b',[200,112,4],[330,72,3],[435,92,3]],ye:2,notes:[[3,'Meets Indigo at the Daughters\' 83.'],[26,'Selection one on the station 75 portals.']]},
 {id:'indigo',name:'Indigo',col:'#6a5cff',ch:3,cps:[[11,35,1],'83b','89y',[200,58,-1],[330,0,-2],[435,-18,-2]],ye:-3,notes:[[3,'Meets Orange at the Daughters\' 83.'],[5,'Meets Yellow at 89.']]},
 {id:'emerald',name:'Emerald',col:'#1fbf74',ch:3,cps:[[11,-150,-1],[150,-140,-2],'317',[435,-114,-1]],ye:-2,notes:[[3,'Meets Yellow at 317 with the Misery.']]},
 {id:'azure',name:'Azure',col:'#3b9bff',ch:4,cps:[[11,240,1],'199',[330,200,0],[435,212,-1]],ye:-5,notes:[[4,'Bautista\'s group sets off down Azure from 199.']]},
 {id:'brown',name:'Brown',col:'#a0683c',ch:4,cps:[[11,200,-3],'199',[330,250,-3],[435,236,-2]],ye:-7,notes:[[4,'Meets Azure at 199.']]},
 {id:'purple',name:'Purple',col:'#a24bdc',ch:4,cps:[[11,100,-1],[150,150,-2],'283mp',[380,150,-3],[435,140,-2]],ye:-8,notes:[[4,'Meets Mauve at the Nightmare\'s 283.'],[15,'Its trains stop coming.'],[16,'Its stranded, drug-starved mobs invade the 283 transfer.']]},
 {id:'mauve',name:'Mauve',col:'#d3a6e6',ch:4,cps:[[11,140,0],[150,128,2],'281','283mp',[380,100,0],[435,112,0]],ye:-1,notes:[[4,'Meets Purple at the Nightmare\'s 283.'],[13,'Party stops at 281.'],[15,'Still running after Purple stops.']]},
 {id:'green',name:'Green',col:'#4cc04f',ch:4,cps:[[11,-84,2],[150,-62,3],'283gy',[380,-110,1],[435,-95,1]],ye:1,notes:[[4,'Meets Yellow at the Nightmare\'s second 283.']]},
 {id:'tangerine',name:'Tangerine',col:'#ff9a3c',ch:4,cps:[[11,-12,-2],'83c','89t',[200,-22,-3],[330,-60,-4],[435,-42,-3]],ye:-4,notes:[[4,'Meets Plum at an 83 on the Nightmare loop.'],[17,'Ride it from 83 to 89 for the Escape Velocity (Widget).']]},
 {id:'plum',name:'Plum',col:'#b05aa8',ch:4,cps:[[11,-40,0],'83c',[200,0,1],[330,40,-1],[435,60,0]],ye:-2,notes:[[4,'Meets Tangerine at an 83 on the Nightmare loop.']]},
 {id:'ochre',name:'Ochre',col:'#d98a2b',ch:10,cps:[[11,65,4],'149',[250,58,4],[350,95,3],[435,76,2]],ye:3,wig:10,notes:[[10,'Party grinds on its platform at a Club Vanquisher transfer.'],[10,'Riders include lumpy tentacled wolves and fairy skunks with butcher knives.'],[11,'Carl crashes one of its trains with landmines. The mantaur engineer explains the end of the line.'],[12,'The boss map shows the whole line, a squiggle, and every train on it. Crashing a train stops the line behind it.']]},
 {id:'mango',name:'Mango',col:'#ffbf3f',ch:21,cps:[[11,15,2],[200,22,3],[435,30,1]],ye:1,notes:[[21,'Only mentioned: Tizquick is a conductor for the Mango line. Its route here is invented.']]},
 {id:'fulvous',name:'Fulvous',col:'#e8a33a',ch:14,cps:[[11,120,1],[200,150,2],[435,160,1]],ye:2,notes:[[14,'Only mentioned: crawler Donita Grace says it\'s a subway that just goes up. Its route here is invented.']]},
 {id:'camel',name:'Camel',col:'#c9a477',ch:15,cps:[[11,170,2],[150,176,3],'271','275',[435,186,2]],ye:0,notes:[[15,'Elle and Imani\'s line: Krakaren den at 275, druggie portal back to 272, transfer 277 too far to walk.']]},
 {id:'cobalt',name:'Cobalt',col:'#3f6fe0',ch:15,cps:[[11,225,-1],'271',[435,176,-1]],ye:-6,notes:[[15,'Meets Camel at 271.']]},
 {id:'puce',name:'Puce',col:'#cc8899',ch:18,cps:[[11,-76,0],'S24E',[200,-12,2],[435,-6,1]],ye:1,notes:[[18,'One of the landings off station 24 near Yard E; the first ghouls show up here.']]},
 {id:'vermillion',name:'Vermillion',col:'#ff4b2b',ch:21,cps:[[11,-68,-2],'S36E','S60','S72E','S75','S101',[250,-18,0],[435,-30,-1]],ye:-3,notes:[[21,'A "Terminus Direct": runs the whole line in about a day, built to haul caged ghouls to the abyss, never used. Found sitting near Substation H; one of the few lines with the power still on and no wrecks.'],[22,'Rescue run to 101 with Katia shaped as a snowplough on the front engine and a second engine on the back. It only stops at transit stations, and past 75 they\'re much further apart.'],[27,'Imani and Li Jun disable a Vermillion train in front of 36 as a barricade. Carl sends the rescue train off down the line as a bomb; the tunnel ends up sealed and the power cut.']]},
 {id:'sinopia',name:'Sinopia',col:'#cb410b',ch:26,cps:[[11,265,-6],[435,258,-8]],ye:-12,notes:[[26,'Hits the abyss about five levels below most lines. A stranded group waits at its end.'],[28,'Both its carts arrive; the group is saved.']]},
 {id:'mindaro',name:'Mindaro',col:'#d8f27a',ch:26,cps:[[11,250,2],[435,240,-2]],ye:-4,notes:[[26,'Bautista\'s group climbs a gangway up one level to reach its end at the abyss.'],[28,'Its second cart never arrives, so Carl rides a cart up it to fetch them.']]},
 {id:'grullo',name:'Grullo',col:'#a99a86',ch:26,cps:[[11,305,-2],[435,296,-4]],ye:-6,notes:[[26,'Third stranded group at its abyss end.'],[28,'Rescued.']]},
 {id:'zomp',name:'Zomp',col:'#39a78e',ch:29,cps:[[11,0,4],'S24H','S59H',[250,40,5],[435,22,4]],ye:3,notes:[[29,'Carl rides it from Yard H past a swarmed 24 to transfer 59, then plugs it with two portal carts.']]}
];
const NAMED=[
 {id:'nightmare',name:'Nightmare Express',col:'#ff6a2c',ch:4,pts:['83a','283mp','switch','436','283gy','83c'],notes:[[1,'Announced at 83.'],[4,'Coal-fired black steam engine on wider track with no third rail, platform twice normal length. Every 90 minutes. Figure-8 loop: 83 (Red/Yellow), 283 (Mauve/Purple), 436, 283 (Green/Yellow), 83 (Tangerine/Plum), back.'],[14,'Jet black, "666" on the boiler, a cowcatcher in front. About 40 cars, mostly open-top livestock cars caged to the ceiling: 14 hold monsters, one is full of seawater. Only the front passenger car and the caboose can be boarded. It takes a minute and a half to leave a station.'],[14,'Its two engineers and a war mage die when Carl lands on the engine. He drives it at about 30 mph, "a fraction of its normal speed", with Fire Brandy, a pregnant lesser demon, as fire(wo)man.'],[14,'Carl loots a Steam Engineer\'s Key: employee access on all 400 steam-type trains in the Tangle.'],[17,'Widget names the dead engineer CrackJack.'],[22,'Parked at station 60 after carrying the Daughters there.'],[33,'Tizquick drives it down to Trainyard E.'],[16,'Through the Station Repair portal into Trainyard E.'],[17,'Detached and driven up the employee line.'],[34,'Rigged and sent into the abyss as a bomb.']]},
 {id:'dl',name:'Dismemberment Limited',col:'#f2f2f2',ch:12,pts:['dlx','281',[150,95,4],[215,118,4]],notes:[[12,'Sleek white maglev on a flat two-beam track, three cars, 48-minute loop. Smaller platform, tunnel no wider than a colored line\'s, glass cockpit, one pair of doors by the driver.'],[12,'The driver, Levi the Seventh (a Flesher symbiote), begs them to get off. War Mage Dismember and his Flesher minions ride behind.'],[13,'Carl kills Dismember, and they get off at the next stop, Mauve 281. A dozen more figures in car 3 might be war mages.']]},
 {id:'ev',name:'Escape Velocity',col:'#7fffd4',ch:17,pts:['89t','S72E','S48E','S24E','S12E',[30,-40,-2]],notes:[[17,'Widget: it loops back to the stairwell stations. Catch it at 89 on Tangerine. Exact stops drawn here are my guess.'],[18,'Station 24 has a platform for Escape Velocity III, so there are several.'],[30,'Mordecai: the named loops trace the Syndicate logo, so one train has to loop back to the front: Escape Velocity, named after the ship that found the first wormhole.']]},
 {id:'misery',name:'The Misery',col:'#b8bec7',ch:3,pts:['317',[300,-150,-3],[340,-160,-2]],notes:[[3,'The big named train at Mordecai\'s 317. Route never given; loop drawn is a placeholder.']]},
 {id:'evisc',name:'The Eviscerator',col:'#c8c8c8',ch:15,pts:['271',[255,165,4],[290,170,5]],notes:[[15,'Named train at 271. Route never given; loop drawn is a placeholder.']]}
];
const YARDS={A:[17,'Widget says the staff are abandoning Yard E for Yard A ("ain\'t no ghouls at yard A"). Madison calls it the headquarters, with executive flats nearby. Carl suspects it doesn\'t exist.'],B:[18,'Substation B fell first. Its manager cut costs by running ghoul disposal on an extra train instead of a conveyor.'],C:[26,'Station 75 has a one-way portal here. Burned out, wrath ghouls roaming.'],D:[19,'Imani\'s crew lands here off the ghoul conveyor. Gate breached; they shelter in the admin building.'],E:[17,'Station and Repair Hub E. Huge yard of engine cars, ghouls bursting out of their pen, gremlin mechanic Widget in his tower, a turntable, and Substation E burning outside the gate.'],H:[21,'The Daughters come out here through the 435 employee portal.'],F:[27,'A group Carl calls "Yard F" dies attacking their 72\'s blister-ghoul generator; the blast is felt at 75.'],M:[28,'A runaway portal cart flips in a holding bay here; locals right it and use it.'],Q:[27,'About 400 crawlers guard this yard\'s station 36.']};
const YARDX={A:[[18,'Donut: Rod, the Iron Tangle CFO and Madison\'s ex, works at Station A.'],[21,'Rod is nowhere to be seen at 60; Carl wonders if he\'s real.']],F:[[28,'Elle\'s team, guided by Tizquick, finds that exploded 72: ceiling caved in, stairwells intact, a free way down.']],E:[[17,'Service Bay 32 and a baseball-field-sized turntable. The exit has huge double doors where dozens of tracks converge. Conductors and porters queue outside Substation E, and staff arriving through the 435 portal pop out of its brick wall, only to be eaten.'],[17,'Widget: the Raven Blade Unlimited came through before the Nightmare. The yard is closed and the staff are leaving.'],[32,'The fenced area is half a mile from the tunnel mouth; the gate and the real administrative building still stand. Two mantaurs guard the employee-line entrance, and the mimic\'s minions are car-sized mouths on centipede legs.'],[33,'Boss walls trap Carl inside. The yard\'s portals for named trains to return to their loops are all switched off.'],[28,'The station mimic gets teleported here by accident and turns into a giant mouth-building.'],[33,'Showdown with the mimic.']],H:[[28,'Carl and Bautista\'s group step through the abyss portal into Yard H, an abandoned yard with a stray portal cart wedged against the wall.']]};
const RINGS=[
 [12,2,'12 stairwells',[[5,'Janitor ghouls board trains at 12.'],[17,'12 is Jikininki Peak: a ghoul hive.'],[22,'Ghoul generators run on soul crystals.']]],
 [24,2,'24 stairwells',[[18,'Five stairwells in a ring, ten platform exits.'],[24,'Carl guesses the stage-three monsters will end up at 24.'],[27,'Stage-three monsters camp outside the 24s. Donita Grace: millions of Krakaren babies inside.'],[29,'The babies stay near the 24s, growing by the hour.']]],
 [36,2,'36 stairwells',[[22,'Wrath ghouls gather at 36.'],[25,'Crawler groups dig in at many different 36s.'],[28,'Wrath ghouls that gather form a province boss too, like the one at 48.'],[32,'Bosses from the far side of the tube seep into the opposite room, filling both.']]],
 [48,2,'48 stairwells',[[22,'Each 48 fills with a ghoul province boss.']]],
 [72,2,'72 stairwells',[[22,'Ghoul generators make blister ghouls.'],[28,'A blown 72 becomes a free way down.'],[29,'Two 72s now have blown generators, and a 12 may have blown too.']]],
 [433,5,'433 last transfer',[[5,'Vernon: get off at 433, a big transit hub. 434 is out of service.'],[11,'Gore-Gore: 433 is the last safe stop; 434 is barren.'],[16,'Called Terminus Station.'],[17,'Six station mimics live here (Madison is their benefits manager).'],[18,'Bautista: the whole station is a city boss. It swallows the first 20 of his 400 people, and walking mouths pour out of it.'],[28,'At Mindaro 433 the mimic disguises itself as a railroad crossing.'],[29,'Carl suspects a stairwell is hidden under the mimic; a boss sitting on a stairwell hides it from the map.'],[30,'Mordecai: the six mimics echo the H\'lene, who set up six trap waystations near the galaxy\'s centre.'],[31,'Confirmed: 433 gets stairwell portals too.'],[30,'Katia: only six mimics because each one fills two stations at once.']]],
 [435,5,'435 end of line',[[5,'End of every line. Crews black out here and wake at station 10, the yard.'],[11,'Staff get off and the engine drives through a giant gate; only the engine reappears at the depot. The Kravyad handle employee return with dark magic, and the portal affects memory.'],[15,'Carl\'s solution list: the staff portal might lead to headquarters, past a boss called the Kravyad.'],[18,'The Kravyad hypnotises staff for 8-12 hours, depending on the lines at her station, then sends them through. The portal is tied to her life.'],[19,'Bautista\'s group corners their Kravyad; she threatens to kill herself.']]]
];
const SPECIAL={
 switch:{pos:pol(10.6,150,-4),ch:14,title:'Switching station',lab:'Switching station',notes:[[14,'Fire Brandy: hit the switch on the track just before the next stop. "Station Repair" takes the train to the yard and fixes it.'],[15,'A big, well-lit cavern with other tracks and dozens of entrances. Three switch targets, hit with a lance: Auxiliary Tracks (to another switching area with dozens of lines to choose from), Station Repair (a huge portal) and Recycle (into the abyss). Another named steam train passes, ten cars, heads on spikes on the caboose.'],[16,'Station Repair is a two-way pass-through portal; the abyss portals are one-way. Beyond it the track branches like roots, with switches thrown from the far side. A red steam engine almost identical to the Nightmare rolls out with six cars and a caboose.']]},
 '436':{pos:pol(8.8,165,-12),ch:4,title:'Station 436',lab:'436',lab2:[[15,'436 Abyss Station']],notes:[[4,'One past the end of the line, at the top of the Nightmare\'s figure-8.'],[5,'Vernon: a monster that stayed aboard past 435 came back as a bare skeleton.'],[15,'Abyss Station: bare platform, a single steep stair to a hatch. An hour\'s climb, trains roaring above and below, ends on a catwalk inside the abyss.'],[15,'Carl\'s chat round-up: take control of a named train that stops here, and the switching station might get you back to base.'],[20,'Carl tells Bautista this is where the named lines go: climb down from the catwalk through a trapdoor, take over a named train like the Nightmare and drive it into the yard.'],[25,'Crawlers search the pit walkways for the hidden exits down to 436, to reach the named-train switching stations, but the lizard monsters keep respawning.']]},
 catwalk:{pos:pol(PIT+0.2,165,-1),ch:15,title:'Abyss catwalk',lab:'Catwalk',notes:[[15,'Iron catwalk circling the inside of the pit, reached from 436.'],[25,'Lizard monsters keep spawning; the walkways start collapsing.']]}
};
const ABYSS={ch:15,title:'The Abyss',notes:[[11,'Gore-Gore calls the gate after 435 the abyss gate.'],[15,'A near-round burning pit at least a mile wide and thousands of feet deep, its walls covered in glowing portals and catwalks. Colored trains burst out and tumble in; only the engines are teleported back to a yard. Ghoul janitors swarm the wreck pile.'],[15,'Through its portals Carl glimpses a huge, high-fenced yard of thousands of engine cars and thousands of ghouls, with dwarves queuing outside.'],[17,'Carl wonders if there\'s more than one.'],[25,'Carl now thinks there\'s just one, at the centre of everything, with yards on the rim at regular intervals.'],[25,'Over a thousand portals line it. Crawlers without hats are trapped at the edge, hunting for camouflaged exits down to 436.'],[27,'A black-hole pull toward the middle drags in anyone who flies out. Bautista loses about 50 people getting to the Mindaro end.'],[28,'Carts that reach the abyss portals punch straight through to yards, like engines.'],[26,'Lines arrive at different heights and directions, so stranded groups can\'t reach each other.'],[30,'Mordecai: it stands for the centre of the galaxy; the tracks are the old wormhole routes.'],[31,'Portal carts dump thousands of monsters into it.'],[34,'The Nightmare goes in as a bomb.']]};
const LINKS=[
 ['switch','Y:E',17,'Station Repair portal'],['stop:camel:272','Y:D',19,'Ghoul conveyor'],['S75','Y:C',26,'Portal to Yard C'],['abyss','Y:H',28,'Abyss portal to Yard H']
];
const CREW=[
 {id:'carl',name:'Carl, Donut & Katia',col:'#ffd400',big:1,wps:[[1,'red@80','Wake on Red line car 20'],[2,'83a','Get off at transfer 83'],[5,'yellow@100','Ride Yellow with Vernon'],[5,'116','Bail out at Banshee 116'],[7,'131','Transfer 131'],[10,'149','Ochre transfer, set landmines'],[12,'dlx','Board the Dismemberment Limited'],[13,'281','Rest at Mauve 281'],[14,'283mp','Carl takes the Nightmare'],[14,'N:nightmare:283mp:switch:.35','On the Nightmare with Fire Brandy',{dk:'283mp',cap:'Stay at 283 while Carl rides off on the Nightmare'}],[15,'switch','Switching station',{dk:'283mp',cap:'Waiting at 283: Donut loots the route map and gold, Katia clears debris off the track'}],[15,'436','Abyss Station',{dk:'283mp',cap:'Waiting at 283: Donut loots the route map and gold, Katia clears debris off the track'}],[15,'catwalk','Climb into the Abyss',{dk:'283mp',cap:'Waiting at 283: Donut loots the route map and gold, Katia clears debris off the track'}],[15,'283gy','Loop round',{dk:'283mp',cap:'Waiting at 283: Donut loots the route map and gold, Katia clears debris off the track'}],[15,'83a','Trade at 83',{dk:'283mp',cap:'Waiting at 283: Donut loots the route map and gold, Katia clears debris off the track'}],[15,'283mp','Collect Donut and Katia'],[16,'switch','Head for Station Repair'],[17,'Y:E','Trainyard E'],[17,'S24E','Employee line to 24'],[18,'S60','Up to 60, then back'],[19,'S41E','Park under 41'],[21,'S60','Nightmare to 60, take the Vermillion'],[22,'S101','Rescue at 101'],[25,'S75','Station 75'],[28,'mindaro@433','Cart up Mindaro'],[28,'Y:H','Out through Yard H'],[29,'S59H','Zomp line to 59'],[31,'S75','Interdiction carts back to 75',{dk:'S24E',cap:'With Elle\'s team, fighting Krakaren babies near station 24'}],[31,'S36E','Portal cart into 36'],[33,'Y:E','Trainyard E showdown'],[34,'S36E','Down the stairs']]},
 {id:'baut',name:'Bautista',col:'#ff9f1c',wps:[[4,'199','Starts at 199'],[16,'azure@433','Reaches Terminus 433'],[18,'azure@435','Faces the Kravyad at 435'],[20,'azure@435','Portal shut; walking to the abyss'],[25,'azure@end','Stranded at the abyss'],[26,'mindaro@end','Up to the Mindaro line\'s end'],[28,'Y:H','Rescued to Yard H'],[31,'S60','Falls back to 60']]},
 {id:'mead',name:'Imani & Elle',col:'#36d6e7',wps:[[15,'275','Clear the den at Camel 275'],[16,'stop:camel:272','Tunnel out of a robot room'],[19,'Y:D','Ghoul conveyor to Yard D'],[22,'S48E','Via 60 to Carl\'s line, scout 48'],[22,'S36E','Post up at 36 to fight wrath ghouls'],[25,'S36E','Holding 36']]},
 {id:'daug',name:'Hekla\'s Daughters',col:'#b9a7ff',end:24,wps:[[3,'83b','Start at an Orange/Indigo 83'],[21,'S41E','Via 435 portal, Yard H and 60, to meet Carl'],[22,'S101','Vermillion rescue']]},
 {id:'lijun',name:'Li Jun',col:'#8be36b',wps:[[21,'S101','Trapped at 101'],[25,'S36E','Leads survivors to 36']]}
];
const EVENTS=[
 [1,'Floor 4 opens on a moving train: Red line car 20, just past station 80. Ten days to collapse, 9,375 stairwells somewhere.','red@80'],
 [1,'Monsters pour aboard at Sirin (81) and Mora (82). They can\'t leave the train except at their own stops, so the party holds out for a transfer.','stop:red:82'],
 [2,'Off at transfer 83. The sign: Red runs 11 to 435, one way, up. Stairwells only at 12, 24, 36, 48 and 72. Saferooms at every transfer.','83a'],
 [3,'The Daughters are at a different 83 (Orange/Indigo). Mordecai arrived at 317 (Yellow, Emerald, the Misery). Same numbers, many places.','83b'],
 [4,'Bautista is at 199 (Azure/Brown). The Nightmare Express sign shows a 90-minute figure-8 that reaches 436, one past the end of the line.','L:nightmare'],
 [5,'Riding Yellow with conductor Vernon: a full run takes three days; crews black out at 435 and restart at station 10. Vernon dies at Banshee 116.','116'],
 [6,'Bautista\'s trick: transfers ending in 1 have a Desperado Club, ending in 9 a Club Vanquisher.','131'],
 [7,'Transfer 131, with the whole Yellow station list in hand.','131'],
 [8,'A system notice says some lines are down for maintenance and warns crawlers off the tracks: the trains may restart at any moment.'],
 [9,'Elle spots it: every transfer station number is prime.','131'],
 [10,'Grinding on an Ochre platform at a Club Vanquisher transfer. Carl lays two landmines on the track.','149'],
 [10,'Elle and Imani explore a fifth-stop den: three neighborhood bosses and a borough boss, a Krakaren.',''],
 [11,'The Ochre train derails at 149 and another hits it. Gore-Gore: 433 is the last safe stop, 434 barren, staff leave at 435, the engine alone goes through the abyss gate to the depot.','149'],
 [12,'The Ochre boss map shows the whole line. Early stations are a block apart; in the 300s they\'re 40-50 miles apart. Every fifth stop hides a Pooka drug den. Then the Dismemberment Limited.','L:dl'],
 [13,'Safe at Mauve 281, two stops short of the Nightmare\'s 283.','281'],
 [14,'Colored lines only go up; named trains loop and are the only way back down. Carl boards the Nightmare\'s engine at 283.','283mp'],
 [15,'Imani blames a crawler called Quan Ch for the stalled trains: he keeps blowing them up to farm the drivers, stranding everyone, and she warns every line could stop.'],
 [15,'Through the switching station to 436 and up into the Abyss: a burning pit of portals where colored trains are dumped. Elle and Imani are stuck on Camel.','abyss'],
 [16,'Purple-line mobs storm the 283 transfer. Bautista nears Terminus 433. The Nightmare goes through the Station Repair portal.','switch'],
 [17,'Trainyard E is overrun with ghouls. Widget points to the Escape Velocity and puts them on the employee line: 11, 12 Jikininki Peak, 13, 17, 18 Barren, 24.','Y:E'],
 [18,'433 is a mimic. 435\'s Kravyad runs the staff portal. Stations 24, 36 and 48 are stairwell rooms; 59 has 27 platforms; 60 is an empty fake town.','S24E'],
 [19,'Parked under 41. Imani\'s crew rides the ghoul conveyor to Yard D.','S41E'],
 [20,'Bautista\'s Kravyad dies and the portal shuts. His group starts walking to the abyss.','azure@435'],
 [21,'Hekla arrives via Yard H and station 60, which can switch onto any track. Li Jun and 1,000+ are trapped on Vermillion 101.','S60'],
 [22,'Vermillion rescue run. Ghoul map: 12 Jikininki, 36 wrath ghouls, 48 province boss, 72 blister ghouls.','S101'],
 [24,'Carl reverses the rescue train out of 101 as stage-three monsters overrun the platform.','S101'],
 [25,'Station 75 explored. Survivors hold 36. Carl sees the shape: yards on the rim, every line spiralling into one central abyss.','S75'],
 [26,'Station 75\'s portals and portal carts. Three groups stuck at the abyss ends of Sinopia, Mindaro and Grullo, at different heights.','S75'],
 [27,'Carts sent down the three lines. Station 24 erupts with Krakaren babies.','S24E'],
 [28,'Carl rides up Mindaro, teleports a station mimic into Yard E by mistake, and leaves through the abyss portal to Yard H.','mindaro@433'],
 [29,'Zomp line to 59. Carl realises the mimic at 433 was probably sitting on a stairwell.','S59H'],
 [30,'The reveal: named loops spell the Syndicate logo, the abyss is the galaxy\'s centre, and each line is a tube with a second, upside-down track underneath.','abyss'],
 [31,'Self-destruct: escape tunnels open and stairwell portals power up at 12, 24, 36, 48, 72 and 433. Portal cart hung over 36.','S36E'],
 [32,'Inside the tube, down is toward the nearest wall. Station 12\'s crystal blows.','S12E'],
 [33,'Showdown in Trainyard E.','Y:E'],
 [34,'The Nightmare goes into the abyss; everyone heads down at 36.','S36E']
];
const RULES=[
 [1,'Monsters can\'t leave a train except at their own stops, so get off at transfers.'],
 [1,'Service plates between cars need that line\'s engineer\'s key (Red in ch1, Yellow in ch4).'],
 [2,'Every colored line runs 11 to 435, one direction only: up.'],
 [2,'Saferooms at every transfer station. Stairwells at 12, 24, 36, 48 and 72 on any colored line.'],
 [2,'9,375 stairwells across the whole floor.'],
 [3,'Stairwells can\'t be used early on this floor: they open six hours before collapse.'],
 [3,'Different lines reuse the same station numbers, so there are many 83s.'],
 [4,'Monsters all get off every fifth stop, where cave tunnels seem to lead back toward the previous stations (Hekla).'],
 [5,'433 is the last transit hub, 434 out of service, 435 the end.'],
 [5,'Each colored line has hundreds of trains running at once.'],
 [5,'Tracks never cross: tunnels pass above and below each other like highways, with no safe walkway alongside.'],
 [5,'Vernon believes there\'s only one of each big named train.'],
 [5,'A monster that misses its exit usually panics and gets off at the next stop it can (Vernon).'],
 [16,'Drug-starved mobs get the DTs, which run in three stages. In stage two their strength doubles and they attack anything not also sick, and from then on the transit stations aren\'t safe.'],
 [17,'At stage one of the DTs half the sufferers die and come back as Festering Ghouls, which know their way to the trainyard.'],
 [27,'Portal carts run almost silently, so Carl fixes a music trap to each of the six carts so crawlers at the end of the line hear them coming.'],
 [30,'Katia\'s double-sided theory: each line is like a noodle with track on both sides, so below every station sits an upside-down twin on another line (probably the opposite color on the color wheel), with an empty chamber between. The named lines spell out the Syndicate logo at the centre, maybe 12, 24 or 48 times.'],
 [5,'The Yellow train\'s tenth car is a porter car with a reward room: pick a suitcase number from 1 to 200, one prize per crawler, per train line.'],
 [5,'Another colored line is mentioned, Winter Sky: the Daughters move onto it. Its route is never given.'],
 [11,'Nobody rides in the first car, the engine car, except engineers, not even other employees (Gore-Gore).'],
 [14,'The Nightmare\'s Steam Engineer\'s Key gives employee access on all 400 steam-type trains in the Tangle.'],
 [26,'There are almost 200 colored lines to pick from on the cart portals.'],
 [5,'Station 10 is the yard. Crews black out at 435 and restart there.'],
 [6,'Transfer ending in 1: Desperado Club. Ending in 9: Club Vanquisher.'],
 [9,'Transfer station numbers are all primes (Elle; Mordecai had already circled "Prime" on his chart).'],
 [10,'The third rail is live: Carl\'s test fuse blows and a clockwork Mongo explodes on it.'],
 [11,'Engineer keys only work on their own line\'s trains.'],
 [12,'Crashing a train stops every train behind it on that line.'],
 [12,'Stops ending in 0 or 5 have Pooka drug dens handing out race-specific sedatives; monsters portal back to their station to take them. Stop the trains and they go into withdrawal and mutate. Imani guesses a Krakaren borough boss makes the drugs at each one.'],
 [12,'Stopping trains can trap crawlers further down the line (Imani).'],
 [12,'Stations 11-72 are a block or two apart, walkable in a few hours; in the 300s they are 40-50 miles apart (300 to 301).'],
 [12,'There are miles between each station further up the line, and the gaps keep growing.'],
 [15,'275 to 276 is 20-30 miles, and 277 is about 30 more (Imani).'],
 [15,'The Abyss is almost perfectly round, at least a mile across and thousands of feet deep.'],
 [20,'From 435 to the abyss portal is about 50 km on foot (Bautista).'],
 [21,'From 101 down to 72 is at least 150 km (Hekla). The Vermillion runs its whole line in about a day.'],
 [26,'The cart portals drop things about half a mile above the floor of the Abyss.'],
 [26,'Interdiction carts run up a line at up to five times passenger-train speed, on battery or third-rail power.'],
 [13,'Carl suspects every named train carries a war mage.'],
 [14,'Colored lines are subways that only go up. Named trains (steam, diesel, monorail) run loops and are the only way back down; none seen so far go lower than 83.'],
 [15,'The junk souvenir hat from ch1 ("I rode the Iron Tangle") lets you through the portal past 435, but your train car doesn\'t come with you. With an engineer\'s key you arrive in a yard inside your car.'],
 [15,'Rumour: a hidden train runs backward down the line, behind a wall you have to break through.'],
 [15,'Possible way back (Carl\'s chat round-up): control a named train that stops at 436 and use the switching station.'],
 [20,'Carl: station 436 is where the named lines go.'],
 [17,'Each yard has an employee line with a service ladder at every station.'],
 [17,'Widget: ghouls were meant to ride a conveyor back to the yards and then be wheeled onto Terminus Direct trains to the abyss. The system was built cheaply and broke down.'],
 [18,'Only ghouls can enter robot rooms. They climb into cages, and the robots lock them in and roll them down to the conveyor (Imani).'],
 [19,'Most colored trains have now stopped running.'],
 [17,'Another named train is mentioned, the Raven Blade Unlimited; its route is never given.'],
 [21,'Station 60 switches between 12 Homeward Bound platforms, linking yards and tracks.'],
 [31,'Self-destruct: no more lines running. Escape tunnels open (watch for gravity shifts). Employees go to 60; customers to the stairwell portals at 12, 24, 36, 48, 72 or 433 on any line, which open in 18 hours for six hours.'],
 [32,'Plain stations (not prime, not stairwells) have no trap doors and one narrow entrance, so they\'re the safest places once the tunnels open.']
];

const CONT=[
 [5,'pay','Same number, different place: on the Red line, 84 is Rusalka Station (ch1). On the Yellow line, 84 is Phantom Kangaroo (ch5).'],
 [9,'pay','Every transfer station number seen so far is prime: 83, 89, 127 and 131.'],
 [13,'pay','The club rule holds: 131 and 281 end in 1 and have Desperado Clubs (ch7, ch13). The Ochre transfer at 149 ends in 9 and has a Club Vanquisher (ch10). 83 ends in 3 and has neither: just a saferoom, a weapons guild and Limp Richard\'s shop (ch2).'],
 [19,'pay','Still holding: 41 has a Desperado Club (ch19), Frank Q found one at a 101 (ch19), and 59 has a Club Vanquisher (ch18).'],
 [14,'pay','Named trains cover huge spans fast. The Nightmare links 83 and 283 on a 90-minute loop (ch4), while Vernon says a colored train takes three days from 11 to 435 (ch5). Carl thought the Dismemberment Limited\'s 48-minute loop was too fast until he saw its tracks (ch12).'],
 [15,'odd','Distances vs travel time. Stations 11 to 72 are a block or two apart, but 300 and 301 are 40-50 miles apart (ch12). Imani puts 275 to 277 at 50-60 miles (ch15). Yet Vernon says the whole run from 11 to 435 takes three days, stopping at every station (ch5). Gaps that size over the last 150 or so stations add up to thousands of miles in under three days.'],
 [15,'pay','Vernon\'s "time loop" (ch5): a bottle he spills is back on the shelf next run. Explained at the Abyss: new trains are built each run, only the engine teleports back, and the cars are dumped in the pit (ch15). Gore-Gore said the same of his own train: his 19 other cars are just gone (ch11).'],
 [15,'odd','The map can\'t be to scale both ways. The Nightmare runs its whole loop, 83 to 283 to 436 and back, in 90 minutes (ch4); Carl\'s 30 mph is "a fraction of its normal speed" (ch14). Even at 150 mph, 90 minutes covers about 225 miles. Down a colored line, 275 to 277 alone is 50-60 miles (ch15) and 300 to 301 is 40-50 miles (ch12), with about 200 stations between 83 and 283. The scaled view spaces the colored lines only; named loops stay schematic.'],
 [22,'pay','Hekla\'s 150 km from 101 down to 72 (ch21) fits the rescue run: the Vermillion train spends about an hour and a half racing up the tunnel to 101 (ch22).'],
 [33,'odd','Carl\'s plan puts the Abyss "hundreds of miles away" from Trainyard E (ch33). The book\'s own figures say more: from 275 on, the gaps are at least 20 miles each (ch15), and there are 160 of them to 435. That alone is over 3,000 miles.'],
 [15,'pay','The junk souvenir hat everyone got in ch1, reading "I rode the Iron Tangle", is a pass through the portal at the end of the line (ch15).'],
 [15,'gap','Carl hears rumours of a hidden train that runs backward down the line, behind a wall. It never turns up.'],
 [17,'pay','Gore-Gore said staff leave at 435 through a portal back to the depot (ch11). At Substation E, dwarves and porters pop straight out of the brick wall (ch17).'],
 [21,'pay','Widget\'s Terminus Direct trains for caged ghouls (ch17) turn out to be the Vermillion line: a never-used train with cargo containers for ghouls (ch21).'],
 [22,'pay','Gore-Gore warned an "interdiction team" would come after a crash (ch11-12). None came, and in ch22 Carl sees why: the hobgoblin teams based at 75 were wiped out by ghouls. Their carts become the rescue tool (ch26).'],
 [26,'pay','Madison\'s "transit security" (ch18), never seen, were the gnolls who crewed the interdiction carts at 75, all killed (ch22, ch26).'],
 [26,'pay','The Battery Fabricator at Limp Richard\'s (75,000 gold, ch4), traded for on the ch15 detour, came with fifty dwarven batteries. The same batteries run the interdiction carts (ch26).'],
 [28,'pay','The mimic teleported to Yard E is a block-sized blob, far too big for one station (ch28). That fits Katia\'s answer that each mimic fills two (ch30).'],
 [29,'odd','About 275,000 crawlers are still alive, yet Carl\'s contacts in more than a dozen station 36s report groups of 50-100, none over 1,000. They realise they don\'t understand the floor\'s layout yet.'],
 [17,'pay','The staff advice is the trap. Vernon (ch5) and Gore-Gore (ch11) both tell passengers to get off at 433. Madison says staff are told to send customers there, and that 433 is where the station mimics are (ch17).'],
 [17,'pay','Vernon mentions janitor ghouls boarding at station 12 (ch5). Station 12 turns out to be Jikininki Peak, a ghoul hive (ch17).'],
 [26,'pay','The line count adds up. Station 75\'s four colored-line portals each list 48 different lines, 192 in all, and Carl\'s team sorts through "almost 200 colored lines" to find three that work (ch26).'],
 [20,'gap','Which named lines stop at 436 is never spelled out. Carl says it\'s where the named lines go (ch20), and another named steam train passes through the switching cavern beside it (ch15), but the Nightmare\'s is the only route ever listed with 436 in it (ch4).'],
 [17,'gap','Yard A is only ever talked about. Widget says the staff are moving there (ch17), Madison calls it the headquarters (ch17), and Donut says Rod the CFO works there (ch18). Carl doubts it exists, and the book never shows it.'],
 [18,'pay','No families: Vernon\'s wife and Madison\'s staff town at station 60 were never real. Station 60 is an empty, cobwebbed platform and the families were false memories (ch18).'],
 [18,'odd','Lines meet at stations that aren\'t prime. Station 50 has nine platforms (ch18). The stairwell rooms at 24, 36 and 48 each have ten platform exits (ch18). Carl only calls 59 "a real transfer" because it\'s prime.'],
 [18,'odd','The 9,375 stairwell count (ch1). The sign says stairwells are at 12, 24, 36, 48 and 72 on every line (ch2). But each of those stations has five stairwells in a ring, and one room serves ten platforms (ch18). So the count can\'t be split evenly by line.'],
 [18,'odd','Escape Velocity numbering. Carl reads a platform sign at 24 saying "Escape Velocity III". In the next paragraph he says the name had no number after it.'],
 [21,'odd','Station 60 isn\'t prime, yet all colored trains are meant to stop there (ch18) and it switches between 12 employee platforms (ch21).'],
 [25,'pay','The saferoom rule holds at 75. It isn\'t prime, and its "saferoom", The Downward Dog bar, turns out not to be a true saferoom: no protection from mobs, no opening boxes (ch25).'],
 [30,'pay','Katia\'s question from ch29, why only six station mimics (Madison, ch17), gets an answer: each mimic occupies two stations at once (ch30).'],
 [31,'pay','Timing holds: stairwells open six hours before collapse (ch3). The self-destruct notice says the stairwell portals open in 18 hours and stay open six hours before the charges blow (ch31).']
];
const TYPES={
 red:[[2,'Subway: two rails in a 5-foot channel plus an uncovered electric third rail'],[4,'Subway: Russian graffiti, brown seats, a sealed engine car up front']],
 yellow:[[4,'Subway: English graffiti, blue seats, narrower aisles; the sealed engine car stops past the platform'],[5,'Subway: car 1 sealed engine, car 5 conductor\'s quarters, car 10 porters and a reward room']],
 ochre:[[10,'Subway'],[11,'Subway: 20 cars, mantaur engineer in the front car']],
 vermillion:[[21,'Subway: an unused "Terminus Direct", 3 passenger cars plus cargo containers'],[22,'Subway "Terminus Direct": 3 passenger cars plus cargo containers, simple throttle-and-brake cab with an apartment for a mantaur engineer; stops only at transit stations']],
 fulvous:[[14,'Subway (per Donita Grace)']],
 nightmare:[[4,'Coal-fired steam engine, no third rail'],[14,'Black coal-fired steam engine ("666" on the boiler) pulling about 40 cars: mostly open-top livestock cars, plus a passenger car and a caboose']],
 dl:[[12,'Maglev monorail: sleek white, 3 cars, glass cockpit, flat two-beam track']],
 ev:[[17,'Not described in the book']],
 misery:[[3,'Not described, only called "the big one"']],
 evisc:[[15,'Not described in the book']],
 homeward:[[17,'Wide staff track (Carl runs the Nightmare on it); the Homeward Bound train itself is never seen running'],[32,'Wide-gauge staff track, too wide for the interdiction carts; the Homeward Bound train itself is never seen running']]
};
const COLORED=new Set(LINES.map(L=>L.id));
function typeAt(id){const t=(TYPES[id]||[]).filter(x=>x[0]<=CH);if(t.length)return t[t.length-1][1];
 if(COLORED.has(id))return CH>=14?'Subway (Carl, ch14: every colored line is)':'Train type not described yet';return 'Not described yet';}
const GUESS={
 'dlx':'The book doesn\'t give this station\'s number or place, so its spot is my guess.',
 'stop:azure:433':'The book doesn\'t say which line Bautista rode to 433; Azure is my assumption.',
 'stop:azure:435':'The book doesn\'t say which line Bautista rode; Azure is my assumption.',
 'L:ev':'The book never lists its stops; the loop drawn is my guess.',
 'L:misery':'Its route is never given; the loop drawn is a placeholder.',
 'L:evisc':'Its route is never given; the loop drawn is a placeholder.',
 'L:fulvous':'Only mentioned in the book; the route drawn is invented.',
 'L:mango':'Only mentioned in the book; the route drawn is invented.',
 'emp-loop':'The book only says the employee line ends at 60 and loops back; the size and shape of the loop are my guess.',
 'C:baut':'His exact line to 433 isn\'t given; I\'ve put him on Azure.'
};
const PEOPLE=[
 {name:'Mordecai',ch:1,role:'Carl\'s game guide',at:'317',notes:[[1,'Wakes in a station settlement where three routes meet.'],[2,'Grulke Infantry, level 50.'],[3,'His station is 317: Yellow, Emerald and the Misery.'],[9,'Had already circled "Prime" on his chart before Elle spotted the pattern.'],[30,'Rejoins the party and explains the Syndicate logo and the abyss.']]},
 {name:'Limp Richard',ch:2,role:'Mole Man shopkeeper at 83, level 36',at:'83a',notes:[[2,'Runs Limp Richard\'s Sundries at the party\'s first 83. Loves books.'],[4,'Has a Battery Fabricator for 75,000 gold.'],[15,'Carl swings the Nightmare back past 83 to trade with him.'],[26,'He took Carl\'s last Louis L\'Amour books and a jug of moonshine for the fabricator, and practically begged for the deal.']]},
 {name:'Pierre',ch:5,role:'Grapple porter on the Yellow line, level 25',at:'L:yellow',notes:[[5,'Runs the Yellow Line Reward Room in car 10, handing out numbered suitcases. Vernon says the grapples are always mixing up the luggage.']]},
 {name:'Hekla',ch:3,role:'Amazonian shieldmaiden, leader of Brynhild\'s Daughters',at:'C:daug',notes:[[3,'Number two on the leaderboard, level 28. Her group starts at an Orange/Indigo 83.'],[5,'Her group has moved on to the Winter Sky line.'],[21,'Arrives through the 435 employee portal, Substation H and station 60, with news of the 101 group.']]},
 {name:'Bautista',ch:4,role:'Crawler leading a big group',at:'C:baut',notes:[[4,'Starts at 199 and heads down Azure. Tells Carl about the club rule.'],[16,'Reaches Terminus 433.'],[18,'Loses 20 people to the station mimic.'],[20,'Their Kravyad dies and the portal shuts; they walk toward the abyss.'],[26,'Stranded at the abyss end of the line, then climbs up to Mindaro\'s end.'],[28,'Rescued through the abyss portal to Yard H.']]},
 {name:'Vernon',ch:5,role:'Dwarf conductor on the Yellow line, level 32',at:'L:yellow',notes:[[5,'Explains the three-day run, blacking out at 435 and waking at station 10, the fifth-stop exits, and hundreds of trains per line.'],[5,'Killed as the party jumps off at Banshee 116.'],[18,'His wife never existed: every staff family turns out to be a false memory.']]},
 {name:'Imani and Elle',ch:9,role:'Crawlers, team Meadow Lark',at:'C:mead',notes:[[9,'Elle notices that every transfer station number is prime.'],[10,'They explore a fifth-stop den with a Krakaren borough boss.'],[15,'Stranded on the Camel line after clearing a den at 275.'],[19,'Ride the ghoul conveyor to Trainyard D.'],[22,'Use station 60 to reach Carl\'s line, scout 48, then hold 36.']]},
 {name:'Gore-Gore',ch:11,role:'ManTauR engineer on the Ochre line, level 40',at:'149',notes:[[11,'Explains 433, 434 and 435, the staff portal and the Kravyad.'],[11,'Dies on the third rail after Carl\'s landmines derail his train at 149.'],[12,'Drops the Ochre engineer\'s key and the whole-line map.']]},
 {name:'Levi the Seventh',ch:12,role:'Driver of the Dismemberment Limited, level 7',at:'L:dl',notes:[[12,'A Troll Flesher and Hobgoblin Skellie Symbiote. Begs the party to get off.']]},
 {name:'War Mage Dismember',ch:12,role:'War mage riding the Dismemberment Limited',at:'L:dl',notes:[[12,'Travels with Flesher minions.'],[13,'Killed by Carl.']]},
 {name:'Donita Grace',ch:14,role:'Crawler in Carl\'s chat',at:'L:fulvous',notes:[[14,'The only source for the Fulvous line: a subway that just goes up.'],[27,'Warns everyone away from station 24: millions of Krakaren babies.']]},
 {name:'Fire Brandy',ch:14,role:'Lesser demon in the Nightmare\'s firebox, level 75',at:'L:nightmare',notes:[[14,'Pregnant, with an almost German accent. Teaches Carl to drive the Nightmare after its engineer dies, and tells him about the switch before 436.'],[17,'Widget asks after her first, and says she\'s about to be a mum.'],[34,'She has three babies now, and remembers having babies before.']]},
 {name:'Widget',ch:17,role:'Grease gremlin mechanic at Trainyard E, level 19',at:'Y:E',notes:[[17,'Runs the yard from a tower by the turntable. Points Carl to the Escape Velocity and the employee line, and explains the broken ghoul system.'],[17,'Says the staff are leaving for Yard A.']]},
 {name:'Madison',ch:17,role:'Human staff manager, level 10',at:'S60',notes:[[17,'Tells staff overtime is mandatory, and is benefits manager for the Kravyad and the six station mimics. Admits staff steer customers to 433.'],[18,'Stays at 60 waiting for transit security, or for Rod.'],[21,'Berated by angry dwarves and gremlins at 60.']]},
 {name:'The Kravyad',ch:11,role:'They run the staff portal at 435',at:'R:435',notes:[[11,'Handle employee return with dark magic; the portal affects memory.'],[18,'Madison: not bosses but part of HR, blue six-armed naga types paid by eating a dwarf or two a shift. They hypnotize arriving staff and hold them 8-12 hours, depending on the lines at their station, so staff forget their breaks and don\'t ask for time off.'],[18,'The portal is tied to the Kravyad\'s life.'],[19,'Bautista\'s Kravyad threatens to kill herself.'],[20,'She dies and the portal shuts.']]},
 {name:'Station mimics',ch:17,role:'Six city-boss stations at 433',at:'R:433',notes:[[17,'Madison: six of them, ravenous, which is why staff tell customers to get off at 433.'],[18,'Bautista\'s swallows 20 of his group.'],[28,'One is teleported into Trainyard E by accident.'],[30,'Katia: each one fills two stations at once.']]},
 {name:'Rod',ch:18,role:'CFO of the Iron Tangle, never seen',at:'Y:A',notes:[[18,'Madison\'s ex-husband, who she says Doris stole. Works at Station A.'],[21,'Nowhere to be found; Carl wonders if he\'s real.']]},
 {name:'Doris',ch:18,role:'Runs Substation B, never seen',at:'Y:B',notes:[[18,'In charge of getting rid of the ghouls; saved money by using an extra train instead of a conveyor.']]},
 {name:'Li Jun',ch:3,role:'Human street monk, crawler',at:'C:lijun',notes:[[3,'Ninth on the leaderboard, level 25.'],[21,'Trapped at Vermillion 101 with 1,000+ crawlers.'],[25,'Leads the survivors to station 36.']]},
 {name:'Tizquick',ch:21,role:'Dwarf conductor for the Mango line',at:'S60',notes:[[21,'Found crying at 60. His daughter never existed.'],[27,'Sits at the entrance to the colored-line portals at 60, helping crawlers.'],[28,'Guides Elle\'s team to the exploded 72.'],[33,'Drives the Nightmare down to Trainyard E.'],[34,'Stays aboard to make sure it blows in the abyss.']]},
 {name:'Growler Gary',ch:26,role:'Gnoll bartender at station 75, level 25',at:'S75',notes:[[26,'Can\'t leave the bar. Says the company turned the system into a Krakaren nest. His hands turn out to be the keys that start the interdiction carts.']]}
];
const CARL=CREW[0],DKC='#ff5fa8';
const apartI=i=>!!(CARL.wps[i]&&CARL.wps[i][3]);
const dkRef=w=>w[3]?w[3].dk:w[1];
const lastIdx=c=>{let k=-1;CARL.wps.forEach((w,i)=>{if(w[0]<=c)k=i;});return k;};
const apartAt=c=>apartI(lastIdx(c));
const PARTY=new Set(['carl','dk']);
{const notes=[],seen=new Set();for(const w of CARL.wps)if(w[3]&&!seen.has(w[3].cap)){seen.add(w[3].cap);notes.push([w[0],w[3].cap]);}
 CREW.splice(1,0,{id:'dk',name:'Donut & Katia',col:DKC,party:1,from:14,notes,wps:CARL.wps.map(w=>[w[0],dkRef(w),w[3]?w[3].cap:w[2]])});}
const partyName=apart=>apart?'Carl':'Carl, Donut & Katia';
/* station numbers that mean the same thing on every colored line (Rules tab cheat sheet) */
const NUMS=[
 {k:'10',lab:'10',ch:5,notes:[[5,'The trainyard. Crews black out at 435 and wake at station 10 to start the next run (Vernon).']]},
 {k:'11',lab:'11',ch:2,notes:[[2,'The first stop. Every colored line runs from 11 up to 435, one way only.']]},
 {k:'stair',lab:'12 24 36 48 72',ch:2,notes:[[2,'Stairwell stations, on every colored line.'],[18,'Each is a warehouse-size cave with five stairwells in a ring and ten exits down to the platforms.']]},
 {k:'xfer',lab:'Primes',ch:9,notes:[[9,'Every transfer station number is a prime (Elle), and every transfer has a saferoom. Lights up the transfers known so far.']]},
 {k:'five',lab:'Ends in 0 or 5',ch:4,notes:[[4,'Mob stops: the monsters get off every fifth stop (Hekla).'],[12,'Each has a drug den where monsters collect their sedative.']]},
 {k:'60',lab:'60',ch:18,notes:[[18,'The employee hub. Every colored line\'s 60 was meant to link up here, along with the Homeward Bound.']]},
 {k:'75',lab:'75',ch:25,notes:[[25,'The maintenance hub: a small yard of interdiction carts, workshops and a bar.'],[26,'Growler Gary says it services over a hundred lines.']]},
 {k:'433',lab:'433',ch:5,notes:[[5,'The last transit hub, where staff tell passengers to get off (Vernon).'],[17,'Six station mimics wait among the 433s (Madison).']]},
 {k:'434',lab:'434',ch:5,notes:[[5,'Out of service (Vernon).'],[11,'Barren (Gore-Gore).']]},
 {k:'435',lab:'435',ch:5,notes:[[5,'The end of every line. Crews black out here and wake at station 10.'],[11,'Staff get off here and the engine goes on alone through the abyss gate.']]},
 {k:'436',lab:'436',ch:4,notes:[[4,'One past the end, at the top of the Nightmare\'s figure-8.'],[15,'Abyss Station.'],[20,'Carl: where the named lines go.']]}
];
var HLNUM=null;
/* ---------- scene ---------- */
const stage=document.getElementById('stage');
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
stage.prepend(renderer.domElement);
const css=new CSS2DRenderer({element:document.getElementById('labels')});
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0x050404,150,360);
const camera=new THREE.PerspectiveCamera(45,1,0.5,700);
const controls=new OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;controls.maxDistance=280;controls.minDistance=6;
scene.add(new THREE.HemisphereLight(0xbfd4ff,0x2a1408,1.1));
const sun=new THREE.DirectionalLight(0xffffff,1.2);sun.position.set(30,60,20);scene.add(sun);
const fire=new THREE.PointLight(0xff3a1a,650,60,1.6);fire.position.set(0,-12,0);scene.add(fire);
const root=new THREE.Group();scene.add(root);

const gated=[]; // {obj, ch, until}
let LAY='base',OWN=null,GID=null;const LBL={};
// fd: this object can be faded (it belongs to a line, or is a context circle); k/kt: current and target fade level
const gate=(obj,ch,until=99)=>{gated.push({obj,ch,until,lay:LAY,own:OWN,gid:GID,fd:!!(OWN||LAY==='rings'||LAY==='km'),k:1,kt:1});return obj;};
const pick=[]; // meshes with userData.sel
const sel={};   // id -> {title,kind,ch,notes,pos(), col}
const mat=(c,e=0.35,o=1)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:e,roughness:.5,metalness:.1,transparent:o<1,opacity:o});
const hitMat=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});
function label(text,cls,pos,ch,until){const d=document.createElement('div');d.className='lbl '+cls;d.textContent=text;const o=new CSS2DObject(d);o.position.copy(pos);root.add(o);gate(o,ch,until);return o;}

/* nodes */
const nodePos=id=>{const n=NODES[id];return P(n.n,n.d,n.y);};
function lineFull(L){
 const cp=L.cps.map(c=>typeof c==='string'?[NODES[c].n,NODES[c].d,NODES[c].y]:c).sort((a,b)=>a[0]-b[0]);
 const full=[];let k=0;const w=L.wig??3;
 for(let i=0;i<cp.length;i++){full.push(cp[i]);
  if(i<cp.length-1){const[n1,d1,y1]=cp[i],[n2,d2,y2]=cp[i+1],m=Math.floor((n2-n1)/60);
   for(let j=1;j<=m;j++){k++;const t=j/(m+1),s=(k+L.id.length)%2?1:-1;full.push([n1+(n2-n1)*t,d1+(d2-d1)*t+s*w,y1+(y2-y1)*t+s*.8]);}}}
 const pts=[];let i=0;
 for(let n=11;n<=435;n++){while(i<full.length-2&&n>full[i+1][0])i++;const[a,b]=[full[i],full[i+1]];const t=Math.min(1,Math.max(0,(n-a[0])/(b[0]-a[0]||1))),e=(1-Math.cos(Math.PI*t))/2;pts.push(P(n,a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e));}
 return {pts,endDeg:full[full.length-1][1]};
}
const LMAP={};
const TG=(curve,...args)=>{const g=new THREE.TubeGeometry(curve,...args);g.userData.spec={pts:curve.points.map(p=>p.clone()),closed:curve.closed,type:curve.curveType,args};return g;};
const casingMat=()=>new THREE.MeshBasicMaterial({color:0x000000});
const dotGeo=new THREE.SphereGeometry(1,12,8);
// soft neon halo around a line: additive, brightest down the middle of the tube and fading to nothing at its edges
const glowMat=col=>{const m=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.15,blending:THREE.AdditiveBlending,depthWrite:false});
 // gR (distance from the Abyss) thins the glow in the crowded middle, where every line converges
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 gN;\nvarying vec3 gV;\nvarying float gR;').replace('#include <begin_vertex>','#include <begin_vertex>\ngN=normalMatrix*normal;\ngV=-(modelViewMatrix*vec4(transformed,1.0)).xyz;\ngR=length(transformed.xz);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 gN;\nvarying vec3 gV;\nvarying float gR;').replace('#include <opaque_fragment>','diffuseColor.a*=pow(abs(dot(normalize(gN),normalize(gV))),2.2)*mix(.3,1.,smoothstep(8.,32.,gR));\n#include <opaque_fragment>');};
 m.customProgramCacheKey=()=>'tangle-glow';return m;};
for(const L of LINES){
 LAY='lines';OWN=L.id;
 const {pts,endDeg}=lineFull(L);L.pts=pts;LMAP[L.id]=L;
 const curve=new THREE.CatmullRomCurve3(pts);
 const m=new THREE.Mesh(TG(curve,420,.24,8),mat(L.col,.4));root.add(gate(m,L.ch));
 if(!GUESS['L:'+L.id])root.add(gate(new THREE.Mesh(TG(curve,220,.95,6),glowMat(L.col)),L.ch));
 const h=new THREE.Mesh(TG(curve,140,.9,5),hitMat);h.userData.sel='L:'+L.id;root.add(gate(h,L.ch));pick.push(h);
 const p435=pts[pts.length-1];L.end=pol(PIT-.05,endDeg,L.ye);
 const tail=new THREE.CatmullRomCurve3([p435,pol(6.9,endDeg,(p435.y+L.ye)/2),L.end]);
 root.add(gate(new THREE.Mesh(TG(tail,20,.2,8),mat(L.col,.5)),Math.max(L.ch,15)));
 LAY='dots';
 for(const[kind,ns,col,r,ch]of[['five',Array.from({length:84},(_,i)=>15+i*5).filter(n=>![12,24,36,48,72].includes(n)),L.col,.3,2],['stair',[12,24,36,48,72],'#e9eef2',.5,2],['term',[433,435],'#ec2a23',.45,5]]){
  const im=new THREE.InstancedMesh(dotGeo,kind==='five'?new THREE.MeshStandardMaterial({color:'#d8d8d8',emissive:col,emissiveIntensity:.3,roughness:.5}):mat(col,.7),ns.length);
  ns.forEach((n,i)=>{const q=pts[n-11];im.setMatrixAt(i,new THREE.Matrix4().makeScale(r,r,r).setPosition(q.x,q.y,q.z));});
  im.userData.dots={line:L.id,ns,kind};root.add(gate(im,Math.max(L.ch,ch)));pick.push(im);}
 LAY='lines';
 {const gq=GUESS['L:'+L.id];const ll=label(L.name+(gq?' ?':''),'line'+(gq?' gs':''),pts[0].clone().add(V(0,1.2,0)),L.ch);ll.element.style.color=L.col;LBL['L:'+L.id]=ll;if(gq){m.material.transparent=true;m.material.opacity=.45;}}
 LAY='reveal';
 // the noodle reveal (ch30): translucent tube + mirrored track underneath in the inverted colour
 const c=new THREE.Color(L.col),hsl={};c.getHSL(hsl);const inv=new THREE.Color().setHSL((hsl.h+.5)%1,hsl.s,hsl.l);
 const mir=pts.map(p=>V(p.x,p.y-2.6,p.z));
 root.add(gate(new THREE.Mesh(TG(new THREE.CatmullRomCurve3(pts.map(p=>V(p.x,p.y-1.3,p.z))),200,1.1,8),new THREE.MeshBasicMaterial({color:L.col,transparent:true,opacity:.045,depthWrite:false,side:THREE.DoubleSide})),30));
 root.add(gate(new THREE.Mesh(TG(new THREE.CatmullRomCurve3(mir),300,.1,5),mat(inv,.5,.75)),30));
 LAY='base';OWN=null;
 sel['L:'+L.id]={title:L.name+' line',kind:'Colored line (subway, runs up only)',ch:L.ch,notes:L.notes,col:L.col,pos:()=>pts[200]};
}
const linePt=(id,n)=>n==='end'?LMAP[id].end:LMAP[id].pts[Math.max(0,Math.min(424,n-11))];

const sphere=new THREE.SphereGeometry(1,20,14);
function addPoint(id,pos,r,col,ch,info,labText,cls){
 GID=GUESS[id]?id:null;
 const m=new THREE.Mesh(sphere,mat(col,.6));m.scale.setScalar(r);m.position.copy(pos);root.add(gate(m,ch));
 const ring=new THREE.Mesh(new THREE.TorusGeometry(r*1.5,.07,6,24),mat(0xffffff,.8));ring.position.copy(pos);ring.rotation.x=Math.PI/2;if(cls!=='minor')root.add(gate(ring,ch));
 const h=new THREE.Mesh(sphere,hitMat);h.scale.setScalar(Math.max(1.4,r*2.2));h.position.copy(pos);h.userData.sel=id;root.add(gate(h,ch));pick.push(h);
 sel[id]=Object.assign({pos:()=>pos,col},info);
 let o;if(labText){o=label(labText+(GID?' ?':''),(cls||'')+(GID?' gs':''),pos,ch);LBL[id]=o;}
 GID=null;return o;
}
const nodeLabels=[];LAY='stations';
for(const[id,n]of Object.entries(NODES)){const o=addPoint(id,nodePos(id),.55,'#ffffff',n.ch,{title:n.title,kind:'Station',ch:n.ch,notes:n.notes,n:n.n},n.lab[0][1],'');nodeLabels.push([o,n.lab,id]);}
for(const[line,n,ch,name,note]of STOPS){OWN=line;const id='stop:'+line+':'+n;addPoint(id,linePt(line,n),.32,LMAP[line].col,ch,{title:name+' ('+LMAP[line].name+')',kind:'Station',ch,notes:note?[[ch,note]]:[],n},name,'minor');}OWN=null;
for(const[id,s]of Object.entries(SPECIAL)){const o=addPoint(id,s.pos,.6,'#ffb000',s.ch,{title:s.title,kind:'Place',ch:s.ch,notes:s.notes},s.lab,'');if(s.lab2)nodeLabels.push([o,[[s.ch,s.lab],...s.lab2],id]);}

/* employee line from Yard E */
const yardAng=L=>-60+('ABCDEFGHIJKLMNOPQ'.indexOf(L)-4)*21.18;
const yardPos=L=>pol(YR,yardAng(L),-2);
LAY='emp';OWN='homeward';
const empIds=EMP.map(([n,name,note])=>{const id='emp:'+n;NODES[id]={n,d:-60+(n===50?1.5:0),y:-3};addPoint(id,nodePos(id),.3,'#9aa4b4',17,{title:'Station '+name+' (employee line, Yard E)',kind:'Station',ch:n>18?18:17,notes:[[n>18?18:17,note]]},name,'minor');return id;});
const EMPN=['emp:11','S12E','emp:13','emp:17','emp:18','S24E','S36E','S41E','S48E','emp:50','emp:58','S59E','S60'];
const empPts=[yardPos('E'),pol(53,-60,-2.6),...EMPN.map(nodePos)];
let empCurve;
{const c=new THREE.CatmullRomCurve3(empPts,false,'centripetal');empCurve=c;root.add(gate(new THREE.Mesh(TG(c,300,.2,6),mat('#77808f',.3)),17));
 const h=new THREE.Mesh(TG(c,120,.9,5),hitMat);h.userData.sel='L:homeward';root.add(gate(h,17));pick.push(h);
 // the book only says the line 'ends at 60 and loops back': the loop's size and shape are my guess
  {const P=nodePos('S60'),lc=new THREE.CatmullRomCurve3([P,pol(rn(63),-49,-3.2),pol(rn(68),-52,-3.4),pol(rn(67),-57,-3.4),pol(rn(62),-58,-3.2)],true,'centripetal');
   GID='emp-loop';const lm=new THREE.Mesh(TG(lc,120,.2,6),mat('#77808f',.3));lm.material.transparent=true;lm.material.opacity=.5;root.add(gate(lm,17));GID=null;
   const lh=new THREE.Mesh(TG(lc,60,.9,5),hitMat);lh.userData.sel='L:homeward';root.add(gate(lh,17));pick.push(lh);}
 sel['L:homeward']={title:'Employee line (Homeward Bound), Yard E',kind:'Staff-only line',ch:17,col:'#77808f',pos:()=>nodePos('S24E'),notes:[[17,'Staff line from Trainyard E: 11 up to 60, then a loop back (the loop\'s size and shape are my guess). Short gaps, a ladder to a service hatch at every station. The Homeward Bound train is locked up, so the track is empty.'],[18,'Ghouls avoid it because it has no regular platforms.'],[21,'Station 60 links it to the other yards\' employee lines.'],[25,'Secret hatches from stairwell stations to this line keep defenders supplied.'],[32,'A mantaur boss turns up on it.']]};}

LAY='base';OWN=null;
/* named loops */
function tOn(c,p){let bt=0,bd=1e9;for(let i=0;i<=400;i++){const t=i/400,d=c.getPointAt(t).distanceToSquared(p);if(d<bd){bd=d;bt=t;}}return bt;}
const ref=r=>{
 if(Array.isArray(r))return P(r[0],r[1],r[2]);
 if(r.startsWith('N:')){const[,id,a,b,f]=r.split(':'),c=NAMED.find(x=>x.id===id).curve,ta=tOn(c,ref(a));let d=tOn(c,ref(b))-ta;if(d<0)d+=1;return c.getPointAt((ta+d*+f)%1);}
 if(NODES[r])return nodePos(r);
 if(SPECIAL[r])return SPECIAL[r].pos;
 if(r==='abyss')return V(0,-4,0);
 if(r.startsWith('Y:'))return yardPos(r[2]);
 if(r.startsWith('stop:')){const[,l,n]=r.split(':');return linePt(l,+n);}
 if(r.startsWith('L:')){const s=sel[r];return s?s.pos():V(0,0,0);}
 const[l,n]=r.split('@');return linePt(l,n==='end'?'end':+n);
};
for(const N of NAMED){
 LAY='named';OWN=N.id;
 const c=new THREE.CatmullRomCurve3(N.pts.map(ref),true,'centripetal');
 const m=new THREE.Mesh(TG(c,260,.3,8),mat(N.col,.7));m.userData.named=1;root.add(gate(m,N.ch));
 const beads=new THREE.InstancedMesh(new THREE.BoxGeometry(.55,.08,.55),mat('#ffffff',.9),44);
 for(let i=0;i<44;i++){const p=c.getPointAt(i/44);beads.setMatrixAt(i,new THREE.Matrix4().makeTranslation(p.x,p.y+.32,p.z));}beads.userData.bead={pts:c.points.map(p=>p.clone())};root.add(gate(beads,N.ch));
 const h=new THREE.Mesh(TG(c,120,1,5),hitMat);h.userData.sel='L:'+N.id;root.add(gate(h,N.ch));pick.push(h);
 sel['L:'+N.id]={title:N.name,kind:'Named train (loops)',ch:N.ch,notes:N.notes,col:N.col,pos:()=>c.getPointAt(.25)};
 N.curve=c;
 {const gq=GUESS['L:'+N.id];const lp=c.getPointAt(.12);const ll=label(N.name+(gq?' ?':''),'line'+(gq?' gs':''),lp.add(V(0,1.4,0)),N.ch);ll.element.style.color=N.col;LBL['L:'+N.id]=ll;if(gq){m.material.transparent=true;m.material.opacity=.45;}}
}

LAY='rings';OWN=null;
/* stairwell + terminus rings */
for(const[n,ch,txt,notes]of RINGS){
 const r=rn(n),g=new THREE.BufferGeometry().setFromPoints(Array.from({length:181},(_,i)=>pol(r,i*2,-6)));
 const l=new THREE.Line(g,new THREE.LineDashedMaterial({color:n>400?0xec2a23:0x8fa0ab,dashSize:1.2,gapSize:1,transparent:true,opacity:n>400?.45:.32}));l.computeLineDistances();root.add(gate(l,ch));
 label(txt,'ring',pol(r,n===435?-72:-100,-6),ch);
 const id='R:'+n;sel[id]={title:'Every station '+n,kind:'Applies on every colored line',ch,notes:[[ch,n>400?'Same number on every line.':'Stairwell station on every colored line.'],...notes],col:n>400?'#ec2a23':'#e9eef2',pos:()=>pol(r,-100,-6)};
 const h=new THREE.Mesh(new THREE.TorusGeometry(r,.8,4,90),hitMat);h.rotation.x=Math.PI/2;h.position.y=-6;h.userData.sel=id;root.add(gate(h,ch));pick.push(h);
}

LAY='yards';
LAY='km';
for(const d of[10,100,1000,10000]){const r=rKm(d),g=new THREE.BufferGeometry().setFromPoints(Array.from({length:181},(_,i)=>pol(r,i*2,-6.6)));
 const l=new THREE.Line(g,new THREE.LineDashedMaterial({color:0x35c9bd,dashSize:.5,gapSize:1.2,transparent:true,opacity:.75}));l.computeLineDistances();l.userData.noWarp=1;root.add(gate(l,12));
 const o=label(d.toLocaleString('en-GB')+' km','ring km',pol(r,-128,-6.6),12);o.userData.noWarp=1;}
LAY='yards';
/* yards */
for(const L of'ABCDEFGHIJKLMNOPQ'){
 if(!YARDS[L])continue;const[ch,note]=YARDS[L],p=yardPos(L);
 const m=new THREE.Mesh(new THREE.BoxGeometry(5,1.2,3.5),mat('#59616e',.25));m.position.copy(p);m.rotation.y=yardAng(L)*Math.PI/180;root.add(gate(m,ch));
 const h=new THREE.Mesh(sphere,hitMat);h.scale.setScalar(3.2);h.position.copy(p);h.userData.sel='Y:'+L;root.add(gate(h,ch));pick.push(h);
 sel['Y:'+L]={title:L==='A'?'Yard A (headquarters?)':'Trainyard '+L,kind:'Trainyard / substation',ch,notes:[[ch,note],...(YARDX[L]||[])],col:'#59616e',pos:()=>p};
 label('Yard '+L,'yard',p.clone().add(V(0,1.5,0)),ch);
}

LAY='hub';
for(const L of LINES){OWN=L.id;const a=nodePos('S60'),b=L.pts[60-11],mid=a.clone().lerp(b,.5).add(V(0,3,0));
 const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.QuadraticBezierCurve3(a,mid,b).getPoints(40)),new THREE.LineBasicMaterial({color:L.col,transparent:true,opacity:.18}));root.add(gate(l,Math.max(L.ch,18)));}
OWN=null;
LAY='links';
/* links (portals, conveyor) */
for(const[a,b,ch,t]of LINKS){const pa=ref(a),pb=ref(b),mid=pa.clone().lerp(pb,.5).add(V(0,8,0));
 const g=new THREE.BufferGeometry().setFromPoints(new THREE.QuadraticBezierCurve3(pa,mid,pb).getPoints(60));
 const l=new THREE.Line(g,new THREE.LineDashedMaterial({color:0x35c9bd,dashSize:.8,gapSize:.6}));l.computeLineDistances();root.add(gate(l,ch));
 label(t,'minor',mid,ch);}

LAY='abyss';
/* the abyss */
{const g=new THREE.Group();
 const wall=new THREE.Mesh(new THREE.CylinderGeometry(PIT,PIT,20,48,1,true),new THREE.MeshStandardMaterial({color:0x2a120a,emissive:0x3a0d04,side:THREE.DoubleSide,roughness:.9}));wall.position.y=-7;g.add(wall);
 const bed=new THREE.Mesh(new THREE.CircleGeometry(PIT,48),new THREE.MeshBasicMaterial({color:0xff5a1f}));bed.rotation.x=-Math.PI/2;bed.position.y=-16.9;g.add(bed);
 const por=new THREE.InstancedMesh(new THREE.TorusGeometry(.38,.08,6,16),new THREE.MeshBasicMaterial({color:0x35c9bd}),170);
 for(let i=0;i<170;i++){const a=i*2.399,y=2.5-((i*37)%190)/10,p=pol(PIT-.05,a*57.3,y);const o=new THREE.Object3D();o.position.copy(p);o.lookAt(0,y,0);o.updateMatrix();por.setMatrixAt(i,o.matrix);}g.add(por);
 for(const y of[-1,-6,-11]){const c=new THREE.Mesh(new THREE.TorusGeometry(PIT-.35,.08,4,64),new THREE.MeshStandardMaterial({color:0x8a8f99}));c.rotation.x=Math.PI/2;c.position.y=y;g.add(c);}
 root.add(gate(g,15));
 { // a soft fire-glow over the pit
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,'rgba(255,130,50,.85)');gr.addColorStop(.3,'rgba(255,80,25,.4)');gr.addColorStop(.65,'rgba(255,50,15,.12)');gr.addColorStop(1,'rgba(255,40,10,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.55}));sp.scale.setScalar(30);sp.position.set(0,-3,0);root.add(gate(sp,15)); }
 const h=new THREE.Mesh(new THREE.CylinderGeometry(PIT,PIT,20,16),hitMat);h.position.y=-7;h.userData.sel='abyss';root.add(gate(h,15));pick.push(h);
 sel.abyss=Object.assign({kind:'Place',col:'#ff5a1f',pos:()=>V(0,-4,0)},ABYSS);
 label('The Abyss','',V(0,3.5,0),15);
 label('beyond 435: ?','ring',V(0,4,0),5,14);
}

LAY='base';
/* crew markers */
// crew trails are fat dashed lines (a plain GL line is always 1 px wide)
const trailGeo=pts=>{const a=new Float32Array(pts.length*3);pts.forEach((p,i)=>{a[i*3]=p.x;a[i*3+1]=p.y;a[i*3+2]=p.z;});const g=new LineGeometry();g.setPositions(a);return g;};
function setTrail(o,pts){o.trail.material.linewidth=PL.on?3.5:2;o.trail.geometry.dispose();o.trail.geometry=trailGeo(pts);o.trail.computeLineDistances();}
const pin=new THREE.ConeGeometry(.9,2.2,14);pin.rotateX(Math.PI);pin.translate(0,1.1,0);
// a soft black disc behind each crew pin, so it reads against bright lines
const haloTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'rgba(0,0,0,.92)');gr.addColorStop(.55,'rgba(0,0,0,.8)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
const onTop=(o,ro)=>{o.renderOrder=ro;const m=o.material;m.depthTest=false;m.depthWrite=false;m.transparent=true;return o;};
const crewObjs=CREW.map(C=>{const g=new THREE.Group();const m=onTop(new THREE.Mesh(pin,mat(C.col,.75)),22);const s=onTop(new THREE.Mesh(sphere,mat(C.col,.75)),23);s.scale.setScalar(C.big?1.1:.8);s.position.y=2.6;
 const halo=onTop(new THREE.Sprite(new THREE.SpriteMaterial({map:haloTex})),20);halo.scale.setScalar(C.big?5.2:4);halo.position.y=2;
 const rim=onTop(new THREE.Mesh(sphere,new THREE.MeshBasicMaterial({color:0xffffff})),21);rim.scale.setScalar((C.big?1.1:.8)*1.2);rim.position.y=2.6;s.userData.rim=rim;
 g.add(halo,rim,m,s);g.scale.setScalar(C.big?1.15:.85);root.add(g);
 const d=document.createElement('div');d.className='lbl crew';d.textContent=C.name;d.style.background=C.col;if(C.id==='carl'){d.style.color='#000';d.style.borderColor='#000';}const lo=new CSS2DObject(d);lo.position.y=4.2;g.add(lo);
 const trail=new Line2(trailGeo([V(0,0,0),V(0,0,0)]),new LineMaterial({color:C.col,linewidth:3.5,dashed:true,dashSize:1,gapSize:.55,transparent:true,opacity:.95}));trail.userData.noWarp=1;trail.frustumCulled=false;trail.computeLineDistances();root.add(trail);
 const h=new THREE.Mesh(sphere,hitMat);h.scale.setScalar(2.4);h.position.y=3;h.userData.sel='C:'+C.id;g.add(h);pick.push(h);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.7,.1,6,32),new THREE.MeshBasicMaterial({color:C.col,transparent:true,opacity:.9}));ring.rotation.x=Math.PI/2;ring.position.y=-.4;g.add(ring);
 sel['C:'+C.id]={title:C.name,kind:C.party?'When they split from Carl':'Where they go',ch:C.from||C.wps[0][0],col:C.col,notes:C.notes||C.wps.map(w=>[w[0],w[2]]),pos:()=>g.position};
 return {C,g,lo,trail,h,ring,head:s,rim};});

/* ---------- scaled-distance warp ---------- */
const _v=new THREE.Vector3(),_m=new THREE.Matrix4(),_mi=new THREE.Matrix4();
const wv=v=>{const r=Math.hypot(v.x,v.z);if(r<1e-6)return v;const k=warpR(r)/r;v.x*=k;v.z*=k;return v;};
const warpObjs=[];
root.traverse(o=>{if(o===root||o.userData.noWarp)return;
 if(o.isCSS2DObject){if(o.parent===root)warpObjs.push({o,kind:'pos',p:o.position.clone()});return;}
 if(o.isInstancedMesh&&o.userData.bead){warpObjs.push({o,kind:'bead'});return;}
 if(o.isInstancedMesh){const ms=[];for(let i=0;i<o.count;i++){const m=new THREE.Matrix4();o.getMatrixAt(i,m);ms.push(m);}warpObjs.push({o,kind:'inst',ms});return;}
 if(o.isMesh&&o.parent===root&&o.geometry.userData.spec){warpObjs.push({o,kind:'tube',g0:o.geometry});return;}
 if((o.isMesh||o.isLine)&&o.parent===root){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
  if(o.geometry===sphere||o.geometry.boundingSphere.radius<3)warpObjs.push({o,kind:'pos',p:o.position.clone()});
  else{o.updateMatrix();warpObjs.push({o,kind:'geo',a:o.geometry.attributes.position.array.slice(),m:o.matrix.clone()});}}});
let warped=false;
function setWarp(on){if(on===warped)return;warped=on;
 for(const w of warpObjs){const o=w.o;
  if(w.kind==='pos'){o.position.copy(w.p);if(on)wv(o.position);}
  else if(w.kind==='inst'){w.ms.forEach((m,i)=>{if(on){_v.setFromMatrixPosition(m);wv(_v);_m.copy(m).setPosition(_v);o.setMatrixAt(i,_m);}else o.setMatrixAt(i,m);});o.instanceMatrix.needsUpdate=true;}
  else if(w.kind==='bead'){const c=new THREE.CatmullRomCurve3(o.userData.bead.pts.map(p=>on?wv(p.clone()):p.clone()),true,'centripetal');for(let i=0;i<o.count;i++){const q=c.getPointAt(i/o.count);_m.makeTranslation(q.x,q.y+.32,q.z);o.setMatrixAt(i,_m);}o.instanceMatrix.needsUpdate=true;}
  else if(w.kind==='tube'){if(on){if(!w.g1){const sp=w.g0.userData.spec;w.g1=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp.pts.map(p=>wv(p.clone())),sp.closed,sp.type),...sp.args);}o.geometry=w.g1;}else o.geometry=w.g0;}
  else{const arr=o.geometry.attributes.position.array;arr.set(w.a);if(on){_mi.copy(w.m).invert();for(let i=0;i<arr.length;i+=3){_v.set(arr[i],arr[i+1],arr[i+2]).applyMatrix4(w.m);wv(_v).applyMatrix4(_mi);arr[i]=_v.x;arr[i+1]=_v.y;arr[i+2]=_v.z;}}
   o.geometry.attributes.position.needsUpdate=true;o.geometry.computeBoundingSphere();o.geometry.computeBoundingBox&&o.geometry.computeBoundingBox();if(o.isLine)o.computeLineDistances();}}}
const W=p=>warped?wv(p.clone()):p.clone();
/* ---------- state + UI ---------- */
let CH=1,current='',tab='story',labMode=1;
const VDEF={guess:1,hub:1,scaled:0,km:1,lines:1,named:1,emp:1,dots:1,stations:1,rings:1,yards:1,abyss:1,links:1,reveal:1,crew:1,trails:1,dim:1,flat:0,spin:0,lab:1};
const VIEW={...VDEF};
let hiddenLines=new Set(),hiddenCrew=new Set();
try{Object.assign(VIEW,JSON.parse(localStorage.getItem('tangle-view')||'{}'));hiddenLines=new Set(JSON.parse(localStorage.getItem('tangle-hl')||'[]'));hiddenCrew=new Set(JSON.parse(localStorage.getItem('tangle-hc')||'[]'));}catch(e){}
const saveView=()=>{VIEW.lab=labMode;try{localStorage.setItem('tangle-view',JSON.stringify(VIEW));localStorage.setItem('tangle-hl',JSON.stringify([...hiddenLines]));localStorage.setItem('tangle-hc',JSON.stringify([...hiddenCrew]));}catch(e){}};
const focusOwn=()=>{if(!current)return null;if(current.startsWith('L:'))return current.slice(2);if(current.startsWith('D:'))return current.split(':')[1];return null;};
/* Fading. Level 1 is a line as drawn and GHOST is nearly gone; CTX is for the context circles. Levels ease towards
   their target, so changing the focus cross-fades instead of snapping. */
const GHOST=.12,CTX=.4;
let fadeOn=false,lastF=0;
function fade(obj,k){
 if(obj.isCSS2DObject){obj.element.style.opacity=k<1?String(Math.max(.15,k*1.4)):'';return;}
 obj.traverse(o=>{const m=o.material;if(!m||m===hitMat)return;if(!m.userData.b)m.userData.b={o:m.opacity,t:m.transparent,w:m.depthWrite};const b=m.userData.b,t=k<1||b.t;if(m.transparent!==t){m.transparent=t;m.needsUpdate=true;}m.opacity=b.o*k;m.depthWrite=k<1?false:b.w;});
}
// the lines kept at full strength: the selected one, and whatever the route being played is riding. null = fade nothing
function litSet(){if(!VIEW.dim)return null;const s=new Set(PL.on&&PL.lit?PL.lit:[]),f=focusOwn();if(f)s.add(f);return s.size?s:null;}
function refocus(){const lit=litSet();
 for(const g of gated){if(!g.fd)continue;const kt=!lit?1:g.own?(lit.has(g.own)?1:g.lay==='dots'?.02:GHOST):CTX;
  if(g.kt!==kt){g.kt=kt;if(still){g.k=kt;fade(g.obj,kt);}else fadeOn=true;}}
 inval();}
function fadeStep(t){const dt=Math.min(.1,(t-lastF)/1000);lastF=t;if(!fadeOn)return false;const a=1-Math.exp(-dt*10);let busy=false;
 for(const g of gated){if(g.k===g.kt)continue;let k=g.k+(g.kt-g.k)*a;if(Math.abs(k-g.kt)<.01)k=g.kt;g.k=k;fade(g.obj,k);if(k!==g.kt)busy=true;}
 fadeOn=busy;return true;}
try{const s=+localStorage.getItem('tangle-ch2');if(s>=1&&s<=35)CH=s;}catch(e){}
const chI=document.getElementById('ch'),chO=document.getElementById('cho'),pane=document.getElementById('pane');
let NEWFROM=CH-1;const isNew=c=>c>NEWFROM&&c<=CH;
let UNOTES={};try{UNOTES=JSON.parse(localStorage.getItem('tangle-unotes')||'{}')||{};}catch(e){}
const saveNotes=()=>{try{localStorage.setItem('tangle-unotes',JSON.stringify(UNOTES));}catch(e){}};
let needs=true;const inval=()=>{needs=true;};
const crewAt=C=>{if(C.party){const k=lastIdx(CH);if(!apartI(k))return [];let a=k;while(a>0&&apartI(a-1))a--;return C.wps.slice(Math.max(0,a-1),k+1);}
 const w=C.wps.filter(w=>w[0]<=CH);return (C.end&&CH>C.end)?[]:w;};
function apply(){
 chI.value=CH;chO.textContent=chName(CH);
 try{if(!(PL&&PL.on))localStorage.setItem('tangle-ch2',CH);}catch(e){}
 for(const g of gated){const isG=g.gid||(g.own&&GUESS['L:'+g.own]);const v=CH>=g.ch&&CH<=g.until&&VIEW[g.lay]!==0&&(g.lay!=='km'||!!VIEW.scaled)&&!(g.own&&hiddenLines.has(g.own))&&!(isG&&!VIEW.guess);
  if(g.vis!==v){g.obj.visible=v;g.vis=v;}}
 refocus();
 setWarp(!!VIEW.scaled);{const sn=document.getElementById('scaleNote');if(sn)sn.textContent=VIEW.scaled?'stations spaced by the book\'s distances, compressed':'schematic, not to scale';}root.scale.y=VIEW.flat?.04:1;controls.autoRotate=!!VIEW.spin;
 for(const[o,lab,id]of nodeLabels){let t=lab[0][1];for(const[c,x]of lab)if(c<=CH)t=x;if(GUESS[id])t+=' ?';o.element.dataset.full=t;o.element.textContent=t;}
 relabel();
 document.getElementById('ptrail').checked=!!VIEW.trails;
 for(const o of crewObjs){if(PL&&PL.on&&ctrlObjs().includes(o)){o.trail.visible=!!VIEW.trails&&o.g.visible;continue;}if(o.C.id==='carl'){o.lo.element.textContent=sel['C:carl'].title=partyName(apartAt(CH));}const w=crewAt(o.C);const on=w.length>0&&!!VIEW.crew&&!hiddenCrew.has(o.C.id);o.g.visible=on;o.lo.visible=on;o.trail.visible=on&&!!VIEW.trails;o.h.userData.off=!on;
  if(on){const pts=w.map(x=>W(ref(x[1])).add(V(0,.4,0)));o.g.position.copy(pts[pts.length-1]);setTrail(o,pts.length>1?pts:[pts[0],pts[0]]);}}
 syncNotes();refreshHL();if(keyp&&!keyp.hidden)keyp.querySelector('ul').innerHTML=keyHTML();
 render();inval();
}
/* station-number highlight: white rings on every place that number means */
let hlMesh=null;
const hlGeo=new THREE.TorusGeometry(1.15,.17,6,28);hlGeo.rotateX(Math.PI/2);
const hlMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,depthTest:false,depthWrite:false});
function numSpots(k){const out=[],lines=VIEW.lines===0?[]:LINES.filter(L=>L.ch<=CH&&!hiddenLines.has(L.id));
 const at=a=>{for(const L of lines)for(const n of a)out.push(L.pts[n-11]);};
 if(k==='10'){for(const y in YARDS)if(YARDS[y][0]<=CH)out.push(yardPos(y));}
 else if(k==='11')at([11]);
 else if(k==='stair')at([12,24,36,48,72]);
 else if(k==='five'){const a=[];for(let n=15;n<=435;n+=5)a.push(n);at(a);}
 else if(k==='xfer'){for(const id in NODES){const nd=NODES[id];if(nd.ch>CH)continue;let c=0;for(const L of LINES)if(L.ch<=CH&&L.cps.includes(id))c++;if(c>1)out.push(nodePos(id));}}
 else if(k==='60'||k==='75'){at([+k]);const id='S'+k;if(NODES[id]&&NODES[id].ch<=CH)out.push(nodePos(id));}
 else if(k==='436'){if(SPECIAL['436'].ch<=CH)out.push(SPECIAL['436'].pos);}
 else at([+k]);
 return out;}
function refreshHL(go){if(hlMesh){root.remove(hlMesh);hlMesh.dispose();hlMesh=null;}
 const E=HLNUM&&NUMS.find(x=>x.k===HLNUM);if(!E||E.ch>CH){HLNUM=null;inval();return;}
 const pts=numSpots(HLNUM);if(!pts.length){inval();return;}
 hlMesh=new THREE.InstancedMesh(hlGeo,hlMat,pts.length);hlMesh.renderOrder=15;hlMesh.userData.noWarp=1;hlMesh.frustumCulled=false;
 const big=HLNUM==='10'||HLNUM==='436'?2.4:HLNUM==='xfer'?1.7:1.2;pts.forEach((p,i)=>{_m.makeScale(big,big,big).setPosition(W(p).add(V(0,.15,0)));hlMesh.setMatrixAt(i,_m);});root.add(hlMesh);
 if(go){if(pts.length===1)fly(pts[0],40);else if(camera.position.distanceTo(controls.target)<70)home();}
 inval();}
/* your notes: markers on the map */
const noteMarks=[];
function syncNotes(){for(const o of noteMarks){root.remove(o);o.element.remove();}noteMarks.length=0;
 for(const[id,txt]of Object.entries(UNOTES)){if(!txt)continue;if(id.startsWith('D:')&&!sel[id]){const[,l,n]=id.split(':');if(LMAP[l])dotSel(l,+n);}
  if(!vis(id))continue;const d=document.createElement('div');d.className='lbl unote';d.textContent='Note';d.title=txt;const o=new CSS2DObject(d);o.position.copy((id.startsWith('C:')?sel[id].pos().clone().add(V(0,3,0)):W(sel[id].pos())).add(V(0,2.4,0)));root.add(o);noteMarks.push(o);}
 inval();}
/* new-this-chapter pulse */
let pulseStart=-1e9,pulseMats=[],pulseEls=[];
function endPulse(){for(const p of pulseMats)p.m.emissiveIntensity=p.b;pulseMats=[];for(const e of pulseEls)e.classList.remove('nw');pulseEls=[];}
function startPulse(){endPulse();pulseStart=performance.now();
 for(const g of gated){if(!g.vis||!isNew(g.ch))continue;
  if(g.obj.isCSS2DObject){g.obj.element.classList.add('nw');pulseEls.push(g.obj.element);continue;}
  if(still)continue;g.obj.traverse(o=>{const m=o.material;if(m&&m!==hitMat&&m.emissive&&!pulseMats.some(p=>p.m===m))pulseMats.push({m,b:m.emissiveIntensity});});}
 setTimeout(()=>{if(performance.now()-pulseStart>=3400)for(const e of pulseEls)e.classList.remove('nw');},3500);inval();}
function pulseStep(t){const u=(t-pulseStart)/3200;if(u>=1){if(pulseMats.length){for(const p of pulseMats)p.m.emissiveIntensity=p.b;pulseMats=[];}return false;}
 const k=(1-u)*(.5+.5*Math.sin((t-pulseStart)/120));for(const p of pulseMats)p.m.emissiveIntensity=p.b*(1+2.2*k);return pulseMats.length>0;}
const vis=id=>{const s=sel[id];return s&&s.ch<=CH;};
function factsHTML(notes){const shown=notes.filter(n=>n[0]<=CH).sort((a,b)=>a[0]-b[0]),hid=notes.length-shown.length;
 return '<ul class="facts">'+shown.map(n=>'<li><b>'+chName(n[0])+'</b>'+(isNew(n[0])?'<i class="nwb">New</i>':'')+esc(n[1])+'</li>').join('')+'</ul>'+(hid?'<p class="hid">'+hid+' more note'+(hid>1?'s unlock':' unlocks')+' in later chapters.</p>':'');}
function render(){
 document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-selected',b.id==='t-'+tab));
 if(tab==='info'){
  if(!current||!vis(current)){pane.innerHTML='<h2>Nothing selected</h2><p class="kind">Tap a line, station dot, yard or crew pin on the map, or search in the Lines tab.</p>';return;}
  const s=sel[current];pane.innerHTML='<h2><span class="sw" style="background:'+s.col+'"></span>'+esc(s.title)+'</h2><div class="kind">'+esc(s.kind)+' - first seen '+chName(s.ch)+'</div>'+(s.n&&s.n>=11&&s.n<=435&&CH>=12?'<p class="tyi"><b>Distance</b> about '+fmtKm(kmAt(s.n))+' along the line from station 11 (my estimate from the book\'s figures)</p>':'')+(current.startsWith('L:')?'<p class="tyi"><b>Train type</b> '+esc(typeAt(current.slice(2)))+'</p>':'')+(GUESS[current]?'<p class="tyi gsi"><b>My guess</b> '+esc(GUESS[current])+'</p>':'')+factsHTML(s.notes||[])+'<h3>Your note</h3><textarea id="un" rows="3" placeholder="Theories, questions, page numbers..."></textarea><p class="kind">Saved in this browser only. Notes show as a yellow tag on the map.</p><p><button data-clear>Clear selection</button></p>';{const ta=document.getElementById('un');if(ta)ta.value=UNOTES[current]||'';}
 }else if(tab==='story'){
  const who=crewObjs.filter(o=>crewAt(o.C).length).map(o=>{const w=crewAt(o.C);return '<div class="dot" style="background:'+o.C.col+'"></div><div><b>'+esc(o.C.id==='carl'?partyName(apartAt(CH)):o.C.name)+'</b>: '+esc(w[w.length-1][2])+'</div>';}).join('');
  const ev=EVENTS.filter(e=>e[0]<=CH).reverse();
  pane.innerHTML=newBox()+'<p style="margin:12px 0 6px"><button data-play class="playbtn">Play the routes on the map</button></p><h3>Where everyone is at '+chName(CH)+'</h3><div class="who">'+who+'</div><h3>What the map has revealed so far</h3><ul class="facts">'+ev.map((e,i)=>'<li'+(e[2]?' class="go" data-f="'+esc(e[2])+'"':'')+'><b>'+chName(e[0])+'</b>'+(isNew(e[0])?'<i class="nwb">New</i>':'')+esc(e[1])+'</li>').join('')+'</ul>'+notesList()+'<p class="src">Built from The Dungeon Anarchist\'s Cookbook by Matt Dinniman. Facts are paraphrased and tagged by the chapter they first appear. Positions are my schematic layout, not the book\'s geography.</p>';
 }else if(tab==='rules'){
  const BAD={pay:['Pays off','#1f6f6c'],odd:['Doesn\'t add up?','#ec2a23'],gap:['Never explained','#5a544c']};
  const cs=CONT.filter(c=>c[0]<=CH).sort((a,b)=>a[0]-b[0]),ch=CONT.length-cs.length;
  const ns=NUMS.filter(x=>x.ch<=CH),nh=NUMS.length-ns.length;
  pane.innerHTML='<h3 style="margin-top:0">Station numbers</h3><p class="kind">The same on every colored line. Tap one to light it up on the map.</p><ul class="facts nums">'+
   ns.map(x=>{const t=x.notes.filter(n=>n[0]<=CH).map(n=>n[1]).join(' ');return '<li class="go'+(HLNUM===x.k?' on':'')+'" data-num="'+x.k+'"><span class="nb">'+esc(x.lab)+'</span><span>'+(x.notes.some(n=>isNew(n[0]))?'<i class="nwb">New</i>':'')+esc(t)+'</span></li>';}).join('')+'</ul>'+
   (HLNUM?'<p><button data-numclear>Clear highlight</button></p>':'')+(nh?'<p class="hid">'+nh+' more unlock in later chapters.</p>':'')+
   '<h3>How the Tangle works, as learned by '+chName(CH)+'</h3>'+factsHTML(RULES)+
   '<h3>Continuity check</h3><p class="kind">Callbacks that line up, and things that don\'t quite fit, as far as '+chName(CH)+'.</p><ul class="facts">'+
   cs.map(c=>'<li><span class="badge" style="background:'+BAD[c[1]][1]+'">'+BAD[c[1]][0]+'</span><b>'+chName(c[0])+'</b>'+(isNew(c[0])?'<i class="nwb">New</i>':'')+esc(c[2])+'</li>').join('')+'</ul>'+
   (cs.length?'':'<p class="hid">Nothing to flag yet.</p>')+(ch?'<p class="hid">'+ch+' more continuity note'+(ch>1?'s':'')+' unlock later.</p>':'');
 }else if(tab==='key'){
  const rows=[...LINES.map(L=>[L.id,L.col,L.name,'colored',L.ch]),...NAMED.map(N=>[N.id,N.col,N.name,'named train',N.ch]),['homeward','#77808f','Employee line (Yard E)','staff',17]].filter(r=>r[4]<=CH);
  pane.innerHTML='<input id="q" class="q" type="search" autocomplete="off" placeholder="Find a station: 83, Banshee, Yard E..." value="'+esc(Q)+'"><ul class="facts" id="qr"></ul><h3>'+rows.length+' lines known at '+chName(CH)+'</h3><div class="row2"><button data-all="1">Show all</button><button data-all="0">Hide all</button></div>'+rows.map(r=>'<div class="keyrow"><input type="checkbox" data-hl="'+r[0]+'"'+(hiddenLines.has(r[0])?'':' checked')+' aria-label="Show '+esc(r[2])+'"><span class="sw" style="background:'+r[1]+'"></span><span class="nm" data-f="L:'+r[0]+'">'+esc(r[2])+'</span><span class="chp">'+chName(r[4])+'</span><small class="ty">'+esc(typeAt(r[0]))+'</small></div>').join('')+'<p class="src">Tick boxes hide or show a line. Tap a name to select it and fade the rest.</p>';
  renderQ();
 }else if(tab==='people'){
  const ps=PEOPLE.filter(p=>p.ch<=CH).sort((a,b)=>a.ch-b.ch),hid=PEOPLE.length-ps.length;
  pane.innerHTML='<h3 style="margin-top:0">'+ps.length+' people and creatures known at '+chName(CH)+'</h3>'+ps.map(p=>'<div class="person"><div class="ph"><span class="pn">'+esc(p.name)+'</span>'+(isNew(p.ch)?'<i class="nwb">New</i>':'')+'<span class="chp">'+chName(p.ch)+'</span></div><div class="kind">'+esc(p.role)+'</div>'+(p.at&&vis(p.at)?'<button class="sm" data-f="'+p.at+'">Show on map</button>':'')+factsHTML(p.notes)+'</div>').join('')+(hid?'<p class="hid">'+hid+' more appear in later chapters.</p>':'');
 }else if(tab==='view'){
  const T=(k,l)=>'<label class="tg"><input type="checkbox" data-v="'+k+'"'+(VIEW[k]?' checked':'')+'><span>'+l+'</span></label>';
  const lay=[['lines','Colored lines'],['named','Named trains'],['emp','Employee line'],['stations','Named stations'],['dots','Station dots (every 5th, stairwells, 433/435)'],['rings','Stairwell and terminus circles'],['yards','Trainyards'],['abyss','The Abyss'],['links','Portals and conveyor'],['hub','Station 60 links to every line (ch18)'],['guess','Things whose position is my guess (marked ?)']];
  pane.innerHTML='<h3 style="margin-top:0">Map style</h3><div class="seg"><button data-flat="0" aria-pressed="'+!VIEW.flat+'">3D</button><button data-flat="1" aria-pressed="'+!!VIEW.flat+'">Flat map</button></div><div class="seg"><button data-scale="0" aria-pressed="'+!VIEW.scaled+'">Schematic</button><button data-scale="1" aria-pressed="'+!!VIEW.scaled+'">Scaled distance</button></div><p class="kind">'+(VIEW.scaled?'Stations are spaced by the book\'s distances on a log scale (teal circles mark 10, 100, 1,000 and 10,000 km from station 11), so stations 11-72 squeeze together and 72-101 becomes a long haul. A true linear scale would shrink 11-101 to under 1% of each line. Named trains and yards are not to scale. See the Rules tab for where the book\'s numbers clash.':'Even spacing for readability. Switch to Scaled distance to see how far apart stations really are.')+'</p>'+T('dim','Fade other lines when one is selected or a route is playing')+T('spin','Slow auto-spin')+
   '<h3>Show on the map</h3>'+lay.map(x=>T(...x)).join('')+(CH>=30?T('reveal','Ch 30 reveal: tubes and mirror tracks'):'')+
   '<h3>Crews</h3>'+T('crew','Crew pins')+T('trails','Crew trails')+CREW.filter(C=>(C.from||C.wps[0][0])<=CH).map(C=>'<label class="tg"><input type="checkbox" data-crew="'+C.id+'"'+(hiddenCrew.has(C.id)?'':' checked')+'><span><i class="dot" style="background:'+C.col+'"></i>'+esc(C.name)+'</span></label>').join('')+
   '<p class="src">The Labels button on the map cycles between all labels, key labels only, and none.</p>';
 }else{
  pane.innerHTML='<h3 style="margin-top:0">How the Tangle works, as learned by '+chName(CH)+'</h3>'+factsHTML(RULES);
 }
}
let Q='';
function newBox(){const lo=NEWFROM+1;if(lo>CH)return '';const lab=lo===CH?chName(CH):'Ch '+lo+'-'+(CH>=35?'Epilogue':CH);
 const items=Object.entries(sel).filter(([id,x])=>!/^(D:|C:)/.test(id)&&isNew(x.ch));
 let nn=0;for(const[id,x]of Object.entries(sel))if(!id.startsWith('D:')&&x.ch<=CH)for(const n of x.notes||[])if(isNew(n[0]))nn++;
 for(const r of RULES)if(isNew(r[0]))nn++;for(const c of CONT)if(isNew(c[0]))nn++;
 return '<div class="newbox"><b>New in '+lab+'</b><span>'+items.length+' new on the map, '+nn+' new note'+(nn===1?'':'s')+'</span>'+(items.length?'<div class="chips">'+items.slice(0,24).map(([id,x])=>'<button class="chip" data-f="'+esc(id)+'">'+esc(x.title)+'</button>').join('')+'</div>':'<p class="kind">Nothing new appears on the map this time; check the notes marked New.</p>')+'</div>';}
function notesList(){const ids=Object.keys(UNOTES).filter(id=>UNOTES[id]&&sel[id]&&vis(id));if(!ids.length)return '';
 return '<h3>Your notes</h3><ul class="facts">'+ids.map(id=>'<li class="go" data-f="'+esc(id)+'"><b class="ub">Note</b>'+esc(sel[id].title)+': '+esc(UNOTES[id])+'</li>').join('')+'</ul><p><button data-copyn>Copy all notes</button></p>';}
function renderQ(){const el=document.getElementById('qr');if(!el)return;const q=Q.trim().toLowerCase();if(!q){el.innerHTML='';return;}
 const out=Object.entries(sel).filter(([id,s])=>!id.startsWith('D:')&&s.ch<=CH&&!/^(L:|C:)/.test(id)&&(s.title.toLowerCase().includes(q))).slice(0,25).map(([id,s])=>[id,s.title]);
 const n=+q;if(Number.isInteger(n)&&(n%5===0||[12,24,36,48,72,433,435].includes(n))&&n>=12&&n<=435)for(const L of LINES)if(L.ch<=CH&&!hiddenLines.has(L.id)){const id=dotSel(L.id,n);if(sel[id].ch<=CH)out.push([id,sel[id].title]);}
 el.innerHTML=out.length?out.map(([id,t])=>'<li class="go" data-f="'+esc(id)+'">'+esc(t)+'</li>').join(''):'<li>No match yet at '+chName(CH)+'.</li>';}
pane.addEventListener('input',e=>{if(e.target.id==='q'){Q=e.target.value;renderQ();}else if(e.target.id==='un'&&current){const v=e.target.value;if(v.trim())UNOTES[current]=v;else delete UNOTES[current];saveNotes();syncNotes();}});
pane.addEventListener('change',e=>{const t=e.target;
 if(t.dataset.v){VIEW[t.dataset.v]=t.checked?1:0;}
 else if(t.dataset.hl){t.checked?hiddenLines.delete(t.dataset.hl):hiddenLines.add(t.dataset.hl);}
 else if(t.dataset.crew){t.checked?hiddenCrew.delete(t.dataset.crew):hiddenCrew.add(t.dataset.crew);}
 else return;saveView();apply();});
pane.addEventListener('click',e=>{const t=e.target;
 if(t.dataset.play!==undefined){openPlayer();return;}
 if(t.dataset.copyn!==undefined){const txt=Object.keys(UNOTES).filter(id=>UNOTES[id]&&sel[id]).map(id=>sel[id].title+': '+UNOTES[id]).join('\n');try{navigator.clipboard.writeText(txt).then(()=>{t.textContent='Copied';},()=>{t.textContent='Copy failed';});}catch(err){t.textContent='Copy failed';}return;}
 if(t.dataset.flat!==undefined){VIEW.flat=+t.dataset.flat;saveView();apply();return;}
 if(t.dataset.scale!==undefined){VIEW.scaled=+t.dataset.scale;saveView();apply();return;}
 if(t.dataset.all!==undefined){for(const c of pane.querySelectorAll('[data-hl]'))t.dataset.all==='1'?hiddenLines.delete(c.dataset.hl):hiddenLines.add(c.dataset.hl);saveView();apply();return;}
 if(t.dataset.clear!==undefined){current='';apply();return;}
 if(t.dataset.numclear!==undefined){HLNUM=null;refreshHL();render();return;}
 const nr=t.closest('[data-num]');if(nr){HLNUM=HLNUM===nr.dataset.num?null:nr.dataset.num;refreshHL(true);render();return;}});
pane.addEventListener('click',e=>{const t=e.target.closest('[data-f]');if(!t)return;const f=t.dataset.f;if(sel[f]){select(f);}else{fly(ref(f));}});
for(const b of document.querySelectorAll('.tabs button'))b.addEventListener('click',()=>{tab=b.id.slice(2);render();});
const setCh=v=>{v=Math.max(1,Math.min(35,v));if(v===CH)return;NEWFROM=v>CH?CH:v-1;CH=v;apply();startPulse();};
chI.addEventListener('input',()=>setCh(+chI.value));
document.getElementById('chm').onclick=()=>setCh(CH-1);
document.getElementById('chp').onclick=()=>setCh(CH+1);

/* camera moves */
let anim=null;
function fly(p,dist=34){p=W(p);p.y*=root.scale.y;const cur=camera.position.distanceTo(controls.target);dist=Math.min(cur,dist);const dir=camera.position.clone().sub(controls.target).normalize();anim={t0:performance.now(),a:controls.target.clone(),b:p.clone(),ca:camera.position.clone(),cb:p.clone().add(dir.multiplyScalar(dist))};}
function select(id){current=id;tab='info';apply();const s=sel[id];if(s)fly(s.pos().clone(),/^(L:|R:)/.test(id)?80:id==='abyss'?45:34);}
const homePos=()=>{const a=stage.clientWidth/Math.max(1,stage.clientHeight);return a<.9?V(0,118,88):a<1.3?V(0,94,70):V(0,72,98);};
const home=()=>{anim={t0:performance.now(),a:controls.target.clone(),b:V(0,-3,0),ca:camera.position.clone(),cb:homePos()};};
document.getElementById('bReset').onclick=()=>{Object.assign(VIEW,VDEF);hiddenLines.clear();hiddenCrew.clear();labMode=VDEF.lab;current='';Q='';saveView();setLab();apply();home();};
document.getElementById('bSide').onclick=()=>{if(VIEW.flat){VIEW.flat=0;saveView();apply();}
 const tg=V(0,-3,0),d=camera.position.clone().sub(controls.target);d.y=0;if(d.lengthSq()<1)d.set(0,0,1);d.normalize();
 const dist=stage.clientWidth/Math.max(1,stage.clientHeight)<.9?135:98;anim={t0:performance.now(),a:controls.target.clone(),b:tg,ca:camera.position.clone(),cb:tg.clone().add(d.multiplyScalar(dist)).add(V(0,13,0))};};
/* on-map key: symbols, each shown once the book has introduced it */
const sv=(w,inner)=>'<svg width="'+w+'" height="18" viewBox="0 0 '+w+' 18" aria-hidden="true">'+inner+'</svg>';
var KEY=[
 [1,sv(36,'<path d="M3 9h30" stroke="#e8483a" stroke-width="3.5" stroke-linecap="round"/>'),'Colored line, running up from 11 towards the Abyss'],
 [2,sv(36,'<path d="M3 9h30" stroke="#5aa1e6" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="9" r="3.4" fill="#d8d8d8"/>'),'Every fifth station, boxed on the line map'],
 [2,sv(36,'<circle cx="18" cy="9" r="7.5" fill="none" stroke="#8fa0ab" stroke-width="1.4" stroke-dasharray="3 2.4"/><circle cx="18" cy="9" r="4.2" fill="#e9eef2"/>'),'Stairwell station: 12, 24, 36, 48, 72'],
 [1,sv(36,'<circle cx="18" cy="9" r="6.5" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="18" cy="9" r="3.6" fill="#fff"/>'),'Named or transfer station'],
 [5,sv(36,'<circle cx="18" cy="9" r="4.4" fill="#ec2a23"/>'),'433 terminus and 435, the end of the line'],
 [4,sv(36,'<path d="M3 9h30" stroke="#9a6bd6" stroke-width="5" stroke-linecap="round"/><rect x="9" y="7.3" width="3.4" height="3.4" fill="#fff"/><rect x="17" y="7.3" width="3.4" height="3.4" fill="#fff"/><rect x="25" y="7.3" width="3.4" height="3.4" fill="#fff"/>'),'Named train loop'],
 [17,sv(36,'<path d="M3 9h30" stroke="#77808f" stroke-width="3" stroke-linecap="round"/>'),'Employee line (staff only)'],
 [17,sv(36,'<rect x="10" y="3" width="16" height="12" rx="2" fill="#1f6f6c" stroke="#35c9bd"/>'),'Trainyard'],
 [15,sv(36,'<defs><radialGradient id="kab"><stop offset="0" stop-color="#ff8a3a"/><stop offset="1" stop-color="#ff3a1a" stop-opacity="0"/></radialGradient></defs><circle cx="18" cy="9" r="8.5" fill="url(#kab)"/>'),'The Abyss, at the centre'],
 [1,sv(36,'<circle cx="18" cy="9" r="8.5" fill="#000" opacity=".8"/><circle cx="18" cy="9" r="5.6" fill="#fff"/><circle cx="18" cy="9" r="4.4" fill="#ffd400"/>'),'A crew. Tap for their route'],
 [1,sv(36,'<rect x="5" y="3" width="26" height="12" rx="3" fill="#060606" stroke="#bbb" stroke-dasharray="2.5 2"/><text x="18" y="12.6" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff" font-family="Overpass,sans-serif">?</text>'),'Placed by guesswork; its card says why'],
 [1,sv(36,'<rect x="6" y="4" width="24" height="10" rx="2" fill="#ffd400"/>'),'Your note']
];
var keyp=document.getElementById('keyp');const bKey=document.getElementById('bKey');
function keyHTML(){return KEY.filter(k=>k[0]<=CH).map(k=>'<li><i class="ki">'+k[1]+'</i><span>'+k[2]+'</span></li>').join('');}
function setKey(open){keyp.hidden=!open;bKey.setAttribute('aria-expanded',String(open));if(open)keyp.querySelector('ul').innerHTML=keyHTML();try{localStorage.setItem('tangle-key',open?'1':'0');}catch(e){}}
bKey.onclick=()=>setKey(keyp.hidden);document.getElementById('keyx').onclick=()=>setKey(false);
try{if(localStorage.getItem('tangle-key')==='1')setKey(true);}catch(e){}
document.getElementById('bTop').onclick=()=>{anim={t0:performance.now(),a:controls.target.clone(),b:V(0,-3,0),ca:camera.position.clone(),cb:V(0,120,.1)};};
document.getElementById('bCarl').onclick=()=>{const o=crewObjs[0];if(o.g.visible)select('C:carl');};
const bLab=document.getElementById('bLab');
const LABS=['Labels: all','Labels: main','Labels: numbers','Labels: crew','Labels: off'];
function relabel(){for(const e of document.querySelectorAll('#labels .lbl:not(.crew):not(.unote)')){if(e.dataset.full===undefined)e.dataset.full=e.textContent;const f=e.dataset.full;
 if(labMode===2){const m=f.match(/^\d+/),y=f.match(/^Yard ([A-Z])/);const sh=m?m[0]:y?y[1]:'';e.textContent=sh||f;e.classList.toggle('nos',!sh);}else{e.textContent=f;e.classList.remove('nos');}}}
const setLab=()=>{for(let i=0;i<5;i++)stage.classList.toggle('lab'+i,i===labMode);bLab.textContent=LABS[labMode];relabel();};
bLab.onclick=()=>{labMode=(labMode+1)%LABS.length;saveView();setLab();inval();};
labMode=Math.max(0,Math.min(4,VIEW.lab??1));setLab();

/* picking: tap without drag */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();let down=null;
renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});
renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>7)return;
 const r=renderer.domElement.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);
 const hits=ray.intersectObjects(pick,false).filter(h=>{let o=h.object;while(o){if(!o.visible||o.userData.off)return false;o=o.parent;}return true;});
 if(!hits.length)return;
 const rank=id=>id.startsWith('C:')?0:id.startsWith('L:')||id.startsWith('R:')||id==='abyss'?2:1;
 hits.sort((a,b)=>rank(a.object.userData.sel)-rank(b.object.userData.sel)||a.distance-b.distance);
 const h0=hits[0];
 if(h0.object.userData.dots){const{line,ns}=h0.object.userData.dots;select(dotSel(line,ns[h0.instanceId]));}else select(h0.object.userData.sel);
});
function dotSel(line,n){const id='D:'+line+':'+n,L=LMAP[line];
 const ring=RINGS.find(r=>r[0]===n);
 const notes=ring?[[ring[1],n>400?'Same number on every colored line.':'Stairwell station: every colored line has stairwells at 12, 24, 36, 48 and 72.'],...ring[3]]:[[2,'Every fifth station is boxed in red on the line map.'],[5,'Monsters get off at every fifth stop; Vernon calls 85 an exit-only cavern stop.'],[12,'Stops ending in 0 or 5 have Pooka drug tunnels; monsters collect a vial and portal back to their station.']];
 sel[id]={n,title:'Station '+n+' on '+L.name,kind:'Rule-based station: the book gives no specifics for this one',ch:Math.max(L.ch,ring?ring[1]:2),notes,col:L.col,pos:()=>L.pts[n-11]};return id;}

/* loop */
function size(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);css.setSize(w,h);for(const o of crewObjs)o.trail.material.resolution.set(w,h);camera.aspect=w/h;if(w<600)camera.setViewOffset(w,h,0,-22,w,h);else camera.clearViewOffset();camera.updateProjectionMatrix();inval();}
controls.addEventListener('change',inval);
new ResizeObserver(size).observe(stage);
controls.target.set(0,-3,0);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- walkthrough: play the routes ---------- */
const VIA=['','red','yellow','yellow','yellow','','','dl','mauve','nightmare','nightmare','nightmare','','nightmare','nightmare','nightmare','nightmare','','emp','emp','emp','emp','vermillion','vermillion','','','','','vermillion','','emp'];
const CAP=['Floor 4 begins on a moving train: Red line, car 20, just past station 80. Monsters board at 81 and 82.',
'Off at transfer 83 (Red, Yellow, Nightmare): Limp Richard\'s shop and the first saferoom.',
'Riding Yellow with conductor Vernon. Monsters get off every fifth stop.',
'Vernon is killed, and the party jumps off at Banshee Station 116.',
'Transfer 131: a Desperado Club and the full Yellow station list.',
'An Ochre transfer with a Club Vanquisher. Carl\'s landmines derail a train here (ch11).',
'Two line changes to the Dismemberment Limited, a white maglev with a war mage aboard.',
'Off at Mauve 281 to rest, two stops short of the Nightmare.',
'At 283 Carl runs up the track and takes over the Nightmare\'s engine.',
'Fire Brandy, the demon in the firebox, teaches Carl to drive. Donut and Katia stay behind at 283.',
'Through the switching station: Auxiliary, Station Repair, Recycle.',
'436, Abyss Station: one past the end of the line.',
'An hour\'s climb up to a catwalk inside the Abyss.',
'Back on the loop through the second 283.',
'Round to 83 to trade with Limp Richard, while Donut and Katia hold 283.',
'Back at 283 to pick up Donut and Katia.',
'After the fight at 283, back to the switching station.',
'Through the Station Repair portal into Trainyard E.',
'Up the employee line: 11, 12 Jikininki Peak, 13, 17, 18, then 24.',
'On past 36, 48 and 59 to the empty staff station at 60.',
'Back down to 41 and its Desperado Club. The Nightmare waits below.',
'With Hekla, up to 60 to take the Vermillion train.',
'The rescue run up the Vermillion line to 101.',
'Back to station 75, the maintenance hub with portals and carts.',
'A portal cart up the Mindaro line to the group stranded at the abyss end.',
'Out through the abyss portal into Yard H.',
'Onto the Zomp line and into transfer 59.',
'Back to 75 as the self-destruct counts down.',
'A portal cart hung over the hole at station 36.',
'Showdown with the mimic in Trainyard E.',
'Back up the employee line to 36, and down the stairs.'];
const CW=CREW[0].wps;
const nOf=r=>{if(NODES[r])return NODES[r].n;if(typeof r==='string'&&r.includes('@')){const n=+r.split('@')[1];return isNaN(n)?null:n;}return null;};
const nearT=(c,p)=>{let bt=0,bd=1e9;for(let i=0;i<=400;i++){const t=i/400,d=c.getPointAt(t).distanceToSquared(p);if(d<bd){bd=d;bt=t;}}return bt;};
const lineOfRef=r=>typeof r==='string'&&r.includes('@')?r.split('@')[0]:null;
function pathPts(r1,r2,via){const a=ref(r1),b=ref(r2);let pts=null;
 if(!via){const l1=lineOfRef(r1),l2=lineOfRef(r2);if(l1&&l1===l2&&LMAP[l1]&&nOf(r1)&&nOf(r2))via=l1;}
 if(LMAP[via]){const n1=nOf(r1),n2=nOf(r2);if(n1&&n2){const L=LMAP[via],st=n1<n2?1:-1;pts=[];for(let n=n1;n!==n2+st;n+=st)pts.push(L.pts[n-11].clone());}}
 else if(via==='emp'){const t1=nearT(empCurve,a),t2=nearT(empCurve,b);pts=[];for(let k=0;k<=60;k++)pts.push(empCurve.getPointAt(t1+(t2-t1)*k/60));}
 else if(via){const N=NAMED.find(x=>x.id===via),c=N.curve,t1=nearT(c,a),t2=nearT(c,b);let d=t2-t1;if(d<0)d+=1;pts=[];for(let k=0;k<=80;k++)pts.push(c.getPointAt((t1+d*k/80)%1));}
 if(!pts){const mid=a.clone().lerp(b,.5);mid.y+=Math.max(4,a.distanceTo(b)*.25);pts=new THREE.QuadraticBezierCurve3(a,mid,b).getPoints(50);}
 pts[0]=a.clone();pts[pts.length-1]=b.clone();return pts.map(p=>W(p).add(V(0,.4,0)));}
const polyLen=pts=>{let l=0;for(let k=1;k<pts.length;k++)l+=pts[k].distanceTo(pts[k-1]);return Math.max(l,.001);};
function along(seg,u){const target=u*seg.len;let acc=0;for(let k=1;k<seg.pts.length;k++){const d=seg.pts[k].distanceTo(seg.pts[k-1]);if(acc+d>=target)return{pos:seg.pts[k-1].clone().lerp(seg.pts[k],d?(target-acc)/d:1),k};acc+=d;}return{pos:seg.pts[seg.pts.length-1].clone(),k:seg.pts.length};}
var PL={on:false,playing:false,mode:'carl',i:0,steps:[],speed:1,follow:true,past:false,userCh:1,segs:null,u:0,dur:1,dwell:0,trails:{},lit:null};
const pb=document.getElementById('playbar'),pcap=document.getElementById('pcap'),pch=document.getElementById('pch'),pstep=document.getElementById('pstep'),pcrew=document.getElementById('pcrew');
const limitCh=()=>PL.past?35:PL.userCh;
const crewObj=id=>crewObjs.find(o=>o.C.id===id);
const ctrlObjs=()=>!PL.on?[]:PL.mode==='all'?crewObjs.filter(o=>!hiddenCrew.has(o.C.id)):PARTY.has(PL.mode)?[crewObj('carl'),crewObj('dk')]:[crewObj(PL.mode)];
const baseC=()=>crewObj(PARTY.has(PL.mode)?'carl':PL.mode).C;
const refAt=(C,c)=>{if(C.party)return apartAt(c)?C.wps[lastIdx(c)][1]:null;if(C.end&&c>C.end)return null;let r=null;for(const w of C.wps)if(w[0]<=c)r=w[1];return r;};
/* Which lines is a leg of a route on? Used to keep those lines bright and fade the rest. A leg's line is the one the
   route names, the one both ends share by number, or else the lines that run through both places. */
const NODE_LINES={};
{const add=(k,id)=>(NODE_LINES[k]||(NODE_LINES[k]=new Set())).add(id);
 for(const L of LINES)for(const c of L.cps)if(typeof c==='string')add(c,L.id);
 for(const N of NAMED)for(const c of N.pts)if(typeof c==='string')add(c,N.id);
 for(const c of EMPN)add(c,'homeward');}
function ownersOf(r){if(typeof r!=='string')return[];
 if(r.startsWith('stop:'))return[r.split(':')[1]];
 if(r.startsWith('N:'))return[r.split(':')[1]];
 const l=lineOfRef(r);if(l)return LMAP[l]?[l]:[];
 return[...(NODE_LINES[r]||[])];}
function segOwn(r1,r2,via){
 if(!via){const l1=lineOfRef(r1),l2=lineOfRef(r2);if(l1&&l1===l2&&LMAP[l1]&&nOf(r1)&&nOf(r2))via=l1;}
 if(via)return[via==='emp'?'homeward':via];
 const a=ownersOf(r1),b=ownersOf(r2),c=a.filter(x=>b.includes(x));
 if(c.length)return c;
 const at=[lineOfRef(r1),lineOfRef(r2)].filter(x=>x&&LMAP[x]);if(at.length)return at;
 return a.length+b.length<=3?[...new Set([...a,...b])]:[];} // a change of line: light both, unless the place is a hub of many
// the lines the leg that ends at step n rides (a pure mirror of segsFor, so it can be called any time)
function ownersFor(n){const out=[];if(n<1||n>=PL.steps.length)return out;
 if(PARTY.has(PL.mode)){const wi=PL.steps[n],a=CARL.wps[PL.steps[n-1]],b=CARL.wps[wi];out.push(...segOwn(a[1],b[1],VIA[wi]));
  const d1=dkRef(a),d2=dkRef(b);if(d1!==d2&&(a[3]||b[3]))out.push(...segOwn(d1,d2,''));}
 else if(PL.mode!=='all'){const C=crewObj(PL.mode).C;out.push(...segOwn(C.wps[PL.steps[n-1]][1],C.wps[PL.steps[n]][1],''));}
 else{const c=PL.steps[n],cp=PL.steps[n-1];for(const o of ctrlObjs()){const r1=refAt(o.C,cp),r2=refAt(o.C,c);if(r1&&r2&&r1!==r2)out.push(...segOwn(r1,r2,''));}}
 return out;}
// when step i is shown: its own leg if it rides a line, else the nearest leg before it that did, else the next one that does
function litFor(i){let o=ownersFor(i);for(let k=i-1;!o.length&&k>=1;k--)o=ownersFor(k);for(let k=i+1;!o.length&&k<PL.steps.length;k++)o=ownersFor(k);return new Set(o);}
function buildSteps(){if(PL.mode==='all'){const st=new Set();for(const C of CREW)for(const w of C.wps)if(w[0]<=limitCh())st.add(w[0]);PL.steps=[...st].sort((x,y)=>x-y);}
 else{const C=baseC();PL.steps=C.wps.map((w,i)=>i).filter(i=>C.wps[i][0]<=limitCh());}}
const stepCh=i=>PL.mode==='all'?PL.steps[i]:baseC().wps[PL.steps[i]][0];
function stepCap(i){if(PL.mode==='all'){const c=PL.steps[i],ev=EVENTS.filter(e=>e[0]===c);return ev.length?ev[ev.length-1][1]:'Where everyone is at '+chName(c)+'.';}
 const C=baseC(),wi=PL.steps[i],w=C.wps[wi];if(PL.mode==='dk'&&w[3])return 'Donut and Katia: '+w[3].cap+'. Meanwhile, Carl: '+w[2].charAt(0).toLowerCase()+w[2].slice(1)+'.';return (PARTY.has(PL.mode)&&CAP[wi])||w[2];}
function segsFor(n){if(PARTY.has(PL.mode)){const wi=PL.steps[n],wp=PL.steps[n-1],a=CARL.wps[wp],b=CARL.wps[wi];const pts=pathPts(a[1],b[1],VIA[wi]);const out=[{o:crewObj('carl'),pts,len:polyLen(pts)}];
  const d1=dkRef(a),d2=dkRef(b);if(d1!==d2&&(a[3]||b[3])&&!hiddenCrew.has('dk')){const q=pathPts(d1,d2,'');out.push({o:crewObj('dk'),pts:q,len:polyLen(q)});}return out;}
 if(PL.mode!=='all'){const o=crewObj(PL.mode),C=o.C,wi=PL.steps[n],wp=PL.steps[n-1];const pts=pathPts(C.wps[wp][1],C.wps[wi][1],'');return[{o,pts,len:polyLen(pts)}];}
 const c=PL.steps[n],cp=PL.steps[n-1],out=[];
 for(const o of ctrlObjs()){const r1=refAt(o.C,cp),r2=refAt(o.C,c);if(!r2){hidePin(o);continue;}if(!r1){placePin(o,W(ref(r2)).add(V(0,.4,0)));PL.trails[o.C.id]=[o.g.position.clone()];continue;}if(r1===r2)continue;const pts=pathPts(r1,r2,'');out.push({o,pts,len:polyLen(pts)});}
 return out;}
function placePin(o,p){o.g.visible=true;o.lo.visible=true;o.h.userData.off=false;o.g.position.copy(p);}
function hidePin(o){o.g.visible=false;o.lo.visible=false;o.trail.visible=false;o.h.userData.off=true;}
function drawTrail(o,pts){o.trail.visible=!!VIEW.trails&&o.g.visible;setTrail(o,pts&&pts.length>1?pts:[V(0,0,0),V(0,0,0)]);}
/* the party pins: one pin while together, Carl + Donut & Katia while apart */
function partyVis(apart){const dk=crewObj('dk'),cl=crewObj('carl');cl.lo.element.textContent=partyName(apart);const on=apart&&!!VIEW.crew&&!hiddenCrew.has('dk');if(on){dk.g.visible=true;dk.lo.visible=true;dk.h.userData.off=false;}else hidePin(dk);if(!apart)PL.trails.dk=[];inval();}
const apartStep=i=>PARTY.has(PL.mode)?apartI(PL.steps[i]):false;
function showStep(i){const c=stepCh(i);if(PL.mode==='all')crewObj('carl').lo.element.textContent=partyName(apartAt(c));pch.textContent=chName(c);pcap.textContent=stepCap(i);pstep.textContent=(i+1)+' / '+PL.steps.length;
 if(c!==CH){NEWFROM=c>CH?CH:c-1;CH=c;apply();startPulse();}}
function followTo(p,smooth){const tg=p.clone();tg.y*=root.scale.y;if(smooth){const off=camera.position.clone().sub(controls.target);controls.target.lerp(tg,.06);camera.position.copy(controls.target).add(off);}
 else{const dir=camera.position.clone().sub(controls.target).normalize(),d=Math.min(camera.position.distanceTo(controls.target),PL.mode==='all'?90:45);anim={t0:performance.now(),a:controls.target.clone(),b:tg,ca:camera.position.clone(),cb:tg.clone().add(dir.multiplyScalar(d))};}}
function focusPin(){if(PARTY.has(PL.mode)){const dk=crewObj('dk');return (PL.mode==='dk'&&dk.g.visible?dk:crewObj('carl')).g.position;}const o=PL.mode==='all'?(crewObj('carl').g.visible?crewObj('carl'):ctrlObjs().find(x=>x.g.visible)):crewObj(PL.mode);return o&&o.g.visible?o.g.position:null;}
function jumpTo(i){PL.i=i;PL.segs=null;PL.dwell=0;PL.trails={};PL.lit=litFor(i);refocus();
 if(PARTY.has(PL.mode)){const cl=crewObj('carl'),dk=crewObj('dk'),w0=CARL.wps[PL.steps[0]];let tr=[W(ref(w0[1])).add(V(0,.4,0))],dt=[];
  for(let k=1;k<=i;k++){for(const sg of segsFor(k)){if(sg.o===cl)tr=tr.concat(sg.pts);else dt=dt.concat(sg.pts);}if(!apartStep(k))dt=[];}
  PL.trails.carl=tr;placePin(cl,tr[tr.length-1]);drawTrail(cl,tr);placePin(dk,W(ref(dkRef(CARL.wps[PL.steps[i]]))).add(V(0,.4,0)));PL.trails.dk=dt;partyVis(apartStep(i));if(apartStep(i))drawTrail(dk,dt.length?dt:[dk.g.position.clone()]);}
 else if(PL.mode!=='all'){const o=crewObj(PL.mode),C=o.C;let tr=[W(ref(C.wps[PL.steps[0]][1])).add(V(0,.4,0))];for(let k=1;k<=i;k++)tr=tr.concat(segsFor(k)[0].pts);PL.trails[C.id]=tr;placePin(o,tr[tr.length-1]);drawTrail(o,tr);}
 else{const c0=PL.steps[0];for(const o of crewObjs){if(hiddenCrew.has(o.C.id)){hidePin(o);continue;}const r=refAt(o.C,c0);if(r){const p=W(ref(r)).add(V(0,.4,0));PL.trails[o.C.id]=[p];placePin(o,p);}else hidePin(o);}
  for(let k=1;k<=i;k++)for(const sg of segsFor(k)){PL.trails[sg.o.C.id]=(PL.trails[sg.o.C.id]||[]).concat(sg.pts);placePin(sg.o,sg.pts[sg.pts.length-1]);}
  for(const o of ctrlObjs())if(o.g.visible)drawTrail(o,PL.trails[o.C.id]);}
 showStep(i);const fp=focusPin();if(PL.follow&&fp)followTo(fp,false);inval();}
function startStep(){const n=PL.i+1;if(n>=PL.steps.length){PL.playing=false;setPlayBtn();const C=PL.mode==='all'?null:crewObj(PL.mode).C;const last=PL.mode==='all'?Math.max(...CREW.flatMap(x=>x.wps.map(w=>w[0]))):C.wps[C.wps.length-1][0];
  pcap.textContent=last<=limitCh()?'The end of this route.':'That\'s as far as '+chName(PL.userCh)+'. Tick "Past my chapter" or move the slider to keep going.';return;}
 PL.i=n;{const ow=ownersFor(n);if(ow.length){PL.lit=new Set(ow);refocus();}}showStep(n);const sg=segsFor(n);if(PARTY.has(PL.mode)){partyVis(apartStep(n-1)||apartStep(n));const dk=crewObj('dk');if(dk.g.visible&&!sg.some(x=>x.o===dk))dk.g.position.copy(W(ref(dkRef(CARL.wps[PL.steps[n]]))).add(V(0,.4,0)));}if(!sg.length){PL.segs=null;PL.dwell=0;inval();return;}
 PL.segs=sg;PL.u=0;PL.dur=PL.mode==='all'?2.6:Math.max(1,Math.min(5,sg[0].len/9));}
function setPlayBtn(){document.getElementById('pplay').textContent=PL.playing?'Pause':'Play';}
function fillCrew(){const lim=limitCh(),opts=CREW.filter(C=>(C.from||C.wps[0][0])<=lim).map(C=>[C.id,C.id==='carl'&&lim>=14?'Carl':C.name]);opts.push(['all','Everyone at once']);
 if(!opts.some(o=>o[0]===PL.mode))PL.mode='carl';pcrew.innerHTML=opts.map(([v,t])=>'<option value="'+v+'"'+(v===PL.mode?' selected':'')+'>'+esc(t)+'</option>').join('');}
function restart(play){buildSteps();if(!PL.steps.length){pcap.textContent='Nothing to play yet.';return;}apply();jumpTo(0);PL.playing=play;setPlayBtn();}
function openPlayer(){PL.on=true;PL.userCh=CH;current='';pb.hidden=false;stage.classList.add('playing');document.body.classList.add('playing');fillCrew();restart(true);document.getElementById('bPlay').textContent='Stop';}
function closePlayer(){PL.on=false;PL.lit=null;PL.trails={};PL.playing=false;PL.segs=null;pb.hidden=true;stage.classList.remove('playing');document.body.classList.remove('playing');document.getElementById('bPlay').textContent='Play';for(const o of crewObjs){o.head.position.y=2.6;o.rim.position.y=2.6;o.ring.scale.setScalar(1);}CH=PL.userCh;NEWFROM=CH-1;apply();}
document.getElementById('bPlay').onclick=()=>PL.on?closePlayer():openPlayer();
document.getElementById('pplay').onclick=()=>{if(!PL.playing&&!PL.segs&&PL.i+1>=PL.steps.length)jumpTo(0);PL.playing=!PL.playing;setPlayBtn();inval();};
document.getElementById('pprev').onclick=()=>{PL.playing=false;setPlayBtn();jumpTo(Math.max(0,PL.i-1));};
document.getElementById('pnext').onclick=()=>{PL.playing=false;setPlayBtn();jumpTo(Math.min(PL.steps.length-1,PL.i+1));};
document.getElementById('pclose').onclick=closePlayer;
document.getElementById('pspeed').onchange=e=>{PL.speed=+e.target.value;};
document.getElementById('pfollow').onchange=e=>{PL.follow=e.target.checked;};
document.getElementById('ptrail').onchange=e=>{VIEW.trails=e.target.checked?1:0;saveView();apply();};
document.getElementById('ppast').onchange=e=>{PL.past=e.target.checked;fillCrew();buildSteps();if(PL.i>=PL.steps.length)jumpTo(Math.max(0,PL.steps.length-1));else pstep.textContent=(PL.i+1)+' / '+PL.steps.length;};
pcrew.onchange=e=>{PL.mode=e.target.value;restart(PL.playing);};
let lastT=0;
function playTick(t){const dt=Math.min(.1,(t-lastT)/1000);lastT=t;if(!PL.on||!PL.playing)return false;
 if(!PL.segs){PL.dwell+=dt*PL.speed;if(PL.dwell>2.2)startStep();return true;}
 PL.u=Math.min(1,PL.u+dt*PL.speed/PL.dur);
 for(const sg of PL.segs){const{pos,k}=along(sg,PL.u);placePin(sg.o,pos);drawTrail(sg.o,(PL.trails[sg.o.C.id]||[]).concat(sg.pts.slice(0,k),[pos]));}
 const fp=focusPin();if(PL.follow&&!anim&&fp)followTo(fp,true);
 if(PL.u>=1){for(const sg of PL.segs)PL.trails[sg.o.C.id]=(PL.trails[sg.o.C.id]||[]).concat(sg.pts);PL.segs=null;PL.dwell=0;if(PARTY.has(PL.mode))partyVis(apartStep(PL.i));}
 return true;}
// crew pins keep a readable size when zoomed out, and stay upright on the flat map
const _wp=new THREE.Vector3();
function scalePins(){const fy=1/root.scale.y;for(const o of crewObjs){if(!o.g.visible)continue;o.g.getWorldPosition(_wp);
 const s=(o.C.big?1.15:.85)*Math.min(2.4,Math.max(1,camera.position.distanceTo(_wp)/60));o.g.scale.set(s,s*fy,s);}}
// station labels sit on top of the 3D map, so fade any that would cover a crew pin
const _sp=new THREE.Vector3();
function declutter(){const box=stage.getBoundingClientRect(),pins=[];
 for(const o of crewObjs){if(!o.g.visible)continue;o.head.getWorldPosition(_sp).project(camera);if(_sp.z>1)continue;
  pins.push([box.left+(_sp.x+1)/2*box.width,box.top+(1-_sp.y)/2*box.height]);}
 for(const el of document.querySelectorAll('#labels .lbl:not(.crew):not(.unote)')){let hit=false;
  if(pins.length&&el.style.display!=='none'){const b=el.getBoundingClientRect();
   for(const[x,y]of pins){const dx=x-Math.max(b.left,Math.min(x,b.right)),dy=y-Math.max(b.top,Math.min(y,b.bottom));if(dx*dx+dy*dy<26*26){hit=true;break;}}}
  if(el.classList.contains('under')!==hit)el.classList.toggle('under',hit);}}
function tick(t){
 const playing=playTick(t),fading=fadeStep(t);
 if(anim){const k=Math.min(1,(t-anim.t0)/700),e=k<.5?2*k*k:1-(-2*k+2)**2/2;controls.target.lerpVectors(anim.a,anim.b,e);camera.position.lerpVectors(anim.ca,anim.cb,e);if(k>=1)anim=null;needs=true;}
 const moved=controls.update();
 const pulsing=pulseStep(t);
 if(playing&&!still)for(const o of ctrlObjs()){{const y=2.6+Math.sin(t/300+o.C.id.length)*.35;o.head.position.y=y;o.rim.position.y=y;}o.ring.scale.setScalar(1+.14*Math.sin(t/260+o.C.id.length));}
 if(moved||needs||playing||pulsing||fading){scalePins();renderer.render(scene,camera);css.render(scene,camera);declutter();needs=false;}
 requestAnimationFrame(tick);
}
document.getElementById('load').remove();
size();camera.position.copy(homePos());apply();startPulse();requestAnimationFrame(tick);
}
