// Sample catalogue. Card = [name, set, grade, value $, motif, hue, number?]
const BRAND = 'Vibe Vault';
const CATS = [
  { id:'pokemon', name:'Pokémon', c:'#e8452c', d:'#7d1408', motif:'flame' },
  { id:'onepiece', name:'One Piece', c:'#0f86c9', d:'#063a6b', motif:'wave' },
  { id:'yugioh', name:'Yu-Gi-Oh!', c:'#b8892b', d:'#4a2c07', motif:'prism' },
  { id:'basketball', name:'Basketball', c:'#ef7a1a', d:'#7c2c04', motif:'hoop' },
  { id:'football', name:'Football', c:'#22804a', d:'#083a1e', motif:'laces' },
  { id:'baseball', name:'Baseball', c:'#c92a3f', d:'#5e0a1a', motif:'stitch' },
  { id:'soccer', name:'Soccer', c:'#12a08c', d:'#04473f', motif:'pitch' },
];
// Names, sets, grades and prices: active eBay listings seen 23 Dec 2026 (asking prices, ILS converted to USD).
const RAW = {
pokemon:[['Turtwig','First Partner Series 1','10',49,'leaf',130],['Gouging Fire ex','Temporal Forces','10',109,'flame',14],['Gallade','Cosmic Eclipse','10',133,'blade',170],['Ditto V','Shining Fates','10',155,'orb',290],['Reshiram','Shining Fates','10',165,'flame',20],['Radiant Eevee','SWSH Promo','10',217,'star',35],['Moltres ex','Destined Rivals','10',223,'sun',18],['Mewtwo V','Pokémon GO Full Art','10',307,'orb',280],['Articuno GX','Celestial Storm','10',488,'crystal',200],['Shiny Rayquaza GX','Hidden Fates','10',512,'crystal',150],['Pikachu','SWSH020 Promo','10',680,'bolt',48],['Vaporeon VMAX','SWSH182 Promo','10',706,'wave',205],['Jolteon VMAX','SWSH184 Promo','10',807,'bolt',50],['Rayquaza V Alt Art','Evolving Skies','10',1017,'crystal',140],['Blastoise','2006 National Champs','10',2124,'wave',215],['Umbreon VMAX','Evolving Skies 215/203','10',3838,'moon',245],['Absol Holo','EX Dragon','10',5437,'moon',330]],
onepiece:[['Gol D. Roger','OP13-064 Alt Art','10',70,'sun',42],['Monkey D. Luffy','OP06-013 Alt Art','10',90,'sun',10],['Franky','500 Years in the Future','10',97,'star',195],['Portgas D. Ace','OP12-011 SP','10',115,'flame',18],['Kozuki Oden','Paramount War','10',125,'blade',350],['Yamato','OP06-022 Leader','10',139,'crystal',195],['Boa Hancock','Gift Collection 2023','10',188,'star',330],['Dracule Mihawk','OP01-070 Alt Art','10',192,'blade',140],['Kaido','OP17-062 Alt Art','10',213,'bolt',265],['Doflamingo','OP04-019 Leader','10',245,'star',320],['Trafalgar Law','OP01-047 Special','10',348,'orb',52],['Luffy Leader','OP11-040 Alt Art','10',384,'sun',42],['Luffy Alt Art','Romance Dawn OP01-024','10',650,'sun',5],['Uta Manga','Heroines EB03-061','10',927,'star',345],['Zoro Alt Art','Romance Dawn OP01-001','10',998,'blade',140],['Luffy ST13-003','Alt Art','10',1781,'sun',30]],
yugioh:[['Rose, Warrior of Revenge','CSOC-EN000','8',28,'leaf',345],['Freed the Matchless General','LOD-016 1st Ed.','7',45,'blade',40],['Red-Eyes B. Dragon','LCJW-EN003 1st Ed.','9',52,'flame',345],['Dark Magician Girl','LDS3-EN082 1st Ed.','9',64,'star',320],['Helpoemer','PGD-058 1st Ed.','9',105,'moon',270],['Summoned Skull','MRD-003 1st Ed.','4',128,'bolt',265],['Winged Dragon of Ra','RA05-EN130 1st Ed.','10',193,'sun',42],['Black Luster Soldier','SYE-024 1st Ed.','8',245,'blade',220],['Relinquished','MRL-029 1st Ed.','8',254,'orb',290],['Rainbow Dragon','1st Ed.','9',362,'prism',180],['Dark Hole','LOB-E041 1st Ed.','10',520,'orb',250],['Blue-Eyes White Dragon','SDK-001 1st Ed.','5',713,'crystal',205],['Monster Reborn','LOB-118 1st Ed.','8',714,'prism',130],['Toon Mermaid','MRL-072 1st Ed.','10',850,'wave',190],['Dark Magician','LOB-005 1st Ed.','7',1444,'prism',275]],
basketball:[['P.J. Washington','2019 Prizm Silver','9',10,'hoop',210,25],['Zion Williamson','2019 Prizm','9',15,'hoop',215,1],['Matas Buzelis','2024 Prizm Silver','8',24,'hoop',355,14],['Matisse Thybulle','2019 Prizm','10',30,'hoop',210,22],['RJ Barrett','2019 Hoops Silver','10',42,'hoop',22,9],['Darius Garland','2019 Prizm Silver','10',70,'hoop',345,10],['Stephon Castle','2024 Prizm Silver','9',79,'hoop',220,5],['Victor Wembanyama','2023 Prizm Instant Impact','9',88,'hoop',220,1],['LaMelo Ball','2020 Mosaic Silver','10',139,'hoop',185,2],['Shai Gilgeous-Alexander','2018 Select Silver','9',157,'hoop',205,2],['Jamal Murray','2016 Prizm Silver','10',195,'hoop',215,27],['Cade Cunningham','2021 Prizm Silver','9',256,'hoop',355,2],['Caitlin Clark','2024 Prizm WNBA Silver','9',276,'hoop',225,22],['LeBron James','2015 Prizm Silver','8',350,'hoop',345,23],['Tyrese Haliburton','2020 Prizm Silver','10',365,'hoop',280,0],['Anthony Edwards','2020 Prizm Silver','10',1328,'hoop',215,1],['Derrick Rose','2012 Prizm Silver','10',1500,'hoop',355,1],['Wembanyama White /149','2023 Select','10',3485,'hoop',220,1],['Giannis Antetokounmpo','2013 Prizm Silver','10',6000,'hoop',140,34]],
football:[['Will Levis','2023 Donruss Optic Preview','10',20,'laces',205,8],['Tua Tagovailoa','2020 Mosaic Camo Pink','10',27,'laces',180,1],['Anthony Richardson','2023 Prizm No Huddle','10',39,'laces',220,5],['Justin Herbert','2020 Prizm','10',63,'laces',205,10],['Michael Penix Jr.','2024 Prizm','10',63,'laces',355,9],['Jordan Love','2020 Select Blue','10',87,'laces',150,10],['Jaxson Dart','2025 Mosaic Blue Scope','10',110,'laces',225,6],['Bo Nix','2024 Mosaic Capital Gains','10',140,'laces',22,10],['Joe Burrow','2020 Select Field Level','10',150,'laces',20,9],['Patrick Mahomes','2020 Prizm No Huddle','10',155,'laces',355,15],['C.J. Stroud','2023 Prizm Draft Picks','10',200,'laces',350,7],['Jalen Hurts','2019 Select XRC','10',350,'laces',165,2],['Drake Maye','2024 Optic Holo','10',475,'laces',220,10],['Shedeur Sanders','2025 Prizm Auto /99','10',1000,'laces',18,12],['Hurts White /35','2020 Select','10',1796,'laces',165,2],['Cam Ward','2025 Prizm Manga','10',2550,'laces',210,1],['CeeDee Lamb','2020 Prizm Gold /10','9',7500,'laces',215,88]],
baseball:[['Eloy Jimenez','2019 Topps Chrome','10',7,'stitch',210,74],['Ozzie Albies','2018 Topps Chrome','10',26,'stitch',350,1],['Fernando Tatis Jr.','2019 Topps Chrome','10',31,'stitch',35,23],['Bo Bichette','2020 Chrome Refractor','10',35,'stitch',215,11],['Ronald Acuña Jr.','2018 Chrome Update','10',45,'stitch',350,13],['Yordan Alvarez','2020 Topps Chrome','10',99,'stitch',22,44],['Manny Machado','2013 Topps Chrome','10',100,'stitch',20,13],['Vladimir Guerrero Jr.','2019 Chrome Update','10',119,'stitch',215,27],['Pete Alonso','2019 Chrome Pink','10',129,'stitch',220,20],['Paul Skenes','2024 Chrome X-Fractor','10',162,'stitch',46,30],['Cal Raleigh','2022 Chrome Auto','10',217,'stitch',185,29],['Aaron Judge','2017 Chrome Update','10',314,'stitch',220,99],['Ohtani International','2018 Topps Chrome','10',430,'stitch',355,17],['Acuña Autograph','2018 Topps Chrome','10',650,'stitch',350,13],['Ohtani Pitching','2018 Topps Chrome','10',1530,'stitch',355,17],['Ohtani Pink Refractor','2018 Chrome Update','10',2650,'stitch',355,17],['Ohtani Sapphire','2018 Topps Chrome','10',27000,'stitch',210,17]],
soccer:[['Senny Mayulu','2024 Topps Chrome UCC','10',10,'pitch',225,24],['Mason Mount','2019 Chrome Sapphire','10',49,'pitch',220,19],['Jamal Musiala','2020 Stadium Club Chrome','10',69,'pitch',355,42],['Pedri','2020 Merlin Chrome','10',110,'pitch',50,16],['Estêvão Willian','2025 Topps Chrome PL','10',153,'pitch',220,41],['João Félix','2018 Chrome Refractor','10',175,'pitch',355,79],['Eduardo Camavinga','2020 Topps Chrome /99','10',195,'pitch',350,10],['Ethan Nwaneri','2024 Chrome Magenta /75','10',199,'pitch',355,53],['Endrick','2024 Merlin The Shiny','10',320,'pitch',225,16],['Lamine Yamal','2023 Topps Chrome UCC','10',429,'pitch',345,27],['Musiala Gold /50','2020 Merlin Chrome','10',441,'pitch',355,42],['Trent Alexander-Arnold','2017 Chrome Auto /99','10',493,'pitch',355,66],['Lionel Messi','2026 Chrome Red Lava','10',500,'pitch',330,10],['Yamal Neon Green /399','2023 Topps Chrome UCC','10',1818,'pitch',345,27],['Harry Gray 1/2','2025 Topps Chrome PL','10',1535,'pitch',48,49]],
};
const CARDS = [], CARD = {};
for (const cat in RAW) RAW[cat].forEach((r, i) => { const k = { id:cat+i, cat, name:r[0], set:r[1], grade:r[2], value:r[3], motif:r[4], hue:r[5], num:r[6] }; CARDS.push(k); CARD[k.id] = k; });

// Packs. ev = share of price returned on average. vol sets how wide the pool is.
const VOL = { Steady:[.42,9], Balanced:[.25,45], Wild:[.1,220] };
const PACKS = [
  ['ember','Ember','pokemon',150,'Balanced','#e8452c','#8c1407'],
  ['tide','Grand Tide','onepiece',125,'Balanced','#0f86c9','#06366a'],
  ['relic','Relic','yugioh',75,'Balanced','#c4922d','#5a3408'],
  ['tipoff','Tip-Off','basketball',50,'Balanced','#f07c1c','#86300a'],
  ['gridiron','Gridiron','football',50,'Balanced','#22804a','#06371c'],
  ['spark','Spark','pokemon',75,'Steady','#efb81f','#8c5203'],
  ['midnight','Midnight','pokemon',250,'Wild','#4b3a78','#150e2c'],
  ['inferno','Inferno','pokemon',1000,'Wild','#23191a','#c5210d'],
  ['corsair','Corsair','onepiece',500,'Wild','#b51f2e','#3e0611'],
  ['duel','Duelist','yugioh',250,'Wild','#6d2747','#23081a'],
  ['clutch','Clutch','basketball',250,'Wild','#28262c','#d95e10'],
  ['blitz','Blitz','football',250,'Wild','#143f7a','#071a3a'],
  ['diamond','Diamond','baseball',50,'Balanced','#c92a3f','#5b0a19'],
  ['derby','Derby','baseball',250,'Wild','#d9d2c4','#9b2030'],
  ['strike','Golazo','soccer',100,'Balanced','#12a08c','#044039'],
  ['ultra','Ultras','soccer',250,'Wild','#e3e4e0','#0d5b50'],
].map(([id,name,cat,price,vol,c,d]) => ({ id,name,cat,price,vol,c,d }));
const EV_TARGET = .9;
const TIERS = [
  { id:0, name:'Base', c:'#c9ced6', min:0 }, { id:1, name:'Rare', c:'#4aa8ff', min:1 },
  { id:2, name:'Epic', c:'#ff4fa0', min:3 }, { id:3, name:'Grail', c:'#ffc23d', min:10 },
];
const tierOf = (v, price) => v >= price*10 ? 3 : v >= price*3 ? 2 : v >= price ? 1 : 0;
// Solve the odds: weight = value^-a, with a found by bisection so the average return is EV_TARGET.
for (const p of PACKS) {
  const [lo, hi] = VOL[p.vol];
  const pool = CARDS.filter(k => k.cat === p.cat && k.value >= p.price*lo && k.value <= p.price*hi);
  const calc = a => { const w = pool.map(k => k.value**-a), s = w.reduce((x,y)=>x+y,0); return { o:w.map(x=>x/s), ev:pool.reduce((t,k,i)=>t+k.value*w[i]/s,0) }; };
  let a = -2, b = 12; for (let i=0;i<60;i++) { const m=(a+b)/2; calc(m).ev > p.price*EV_TARGET ? a=m : b=m; }
  const r = calc((a+b)/2);
  p.odds = pool.map((k,i) => ({ card:k, p:r.o[i], tier:tierOf(k.value,p.price) })).sort((x,y)=>y.card.value-x.card.value);
  p.ev = r.ev / p.price; p.min = pool[0].value; p.max = pool[pool.length-1].value;
}
const PACK = Object.fromEntries(PACKS.map(p => [p.id, p]));
const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2**32;
// Four winnable cards spread over the pool, best first: what a pack tile shows.
const peek = p => { const o=p.odds, n=o.length-1; return [0,.12,.4,.75].map(q=>o[Math.round(q*n)]); };
function draw(pack) { let r = rnd(); for (const o of pack.odds) if ((r -= o.p) < 0) return o; return pack.odds[pack.odds.length-1]; }
const HANDLES = ['slabdad','mint.condition','ripqueen','offcenter','holo_hal','binderboss','pullrate','cornerwear','toploader','wax.on','gradedup','sleevetown','nitro','psychobat','onetouch','refractor'];
