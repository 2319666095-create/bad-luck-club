// Coordinates in map definitions are grid units; one grid unit is 80 world pixels.
export const TILE = 80;
const point = (x, y) => ({ x: x * TILE, y: y * TILE });
const pair = (x, y) => [point(x - .5, y), point(x + .5, y)];
const box = (x, y, w, h) => ({ ...point(x, y), w: w * TILE, h: h * TILE });
const portal = (id, x, y, target, entry, label, w = 2.7, h = 1.6) => ({ id, ...box(x, y, w, h), target, entry, label });
const prop = (kind, x, y, w, h, label, message) => ({ id:label?label.toLowerCase().replace(/[^a-z0-9]+/g,'-'):`${kind}-${x}-${y}`,kind, ...box(x, y, w, h), label, message });
const landmark = (x, y, title, subtitle = '') => ({ ...point(x, y), title, subtitle });
export const MAPS = {
 forest: {
  id: 'forest', name: 'The Crooked Forest', chapter: '01', kind: 'forest', cols: 40, rows: 34,
  objective: 'Follow the winding trails. Stand on one seal each to open the north gate.',
  rooms: [[3,26,9,6],[3,13,7,5],[21,8,10,6],[32,17,6,6],[22,2,8,4]],
  paths: [[8,29,8,22,3],[8,22,16,22,3],[16,22,16,16,3],[16,16,26,16,3],[26,16,26,4,4],[8,22,8,15,3],[8,15,16,15,3],[26,18,35,18,3],[26,16,26,18,3]],
  entries: { start: pair(7.5,29), town: pair(26,4.8) },
  portals: [portal('to-town',26,3.1,'town','forest','FORGOTTEN TOWN ↑')],
  puzzle: { id: 'forest-seals', plates: [point(23.2,10.5),point(28.7,10.5)], gate: box(26,6.5,4,.42) },
  crates: [{ id: 'forest-crate', ...box(14.8,22, .6,.6) }],
  props: [prop('tree',4.5,28, .7,.7),prop('tree',10.5,30,.7,.7),prop('tree',4.5,15,.7,.7),prop('rock',35.5,20,1.2,.8),prop('sign',9.7,27.5,.45,.35,'TRAIL SIGN','North: the two seals and the road to town. West: the old grove. East: a dead-end lookout. Stay within sight of your friend.')],
  landmarks: [landmark(7.5,30.8,'STARTING CLEARING','WASD + E / ARROWS + ENTER'),landmark(5.8,16.4,'OLD GROVE','OPTIONAL LOOP'),landmark(35,21.5,'FOREST LOOKOUT','OPTIONAL SIDE PATH'),landmark(26,12.6,'TWIN-SEAL CLEARING','ONE BIRD ON EACH SEAL')]
 },
 town: {
  id: 'town', name: 'The Forgotten Town', chapter: '02', kind: 'town', cols: 46, rows: 38,
  objective: 'Explore the square, Exchange Branch and Old Archives. The north road leads to the cave.',
  rooms: [[3,28,10,6],[17,17,11,10],[6,12,10,6],[31,12,11,6],[5,27,11,6],[29,27,15,7]],
  paths: [[8,30,22,30,4],[22,21,22,30,4],[22,21,22,4,4],[9,14,22,14,4],[22,15,37,15,4],[26,15,26,22,4],[9,29,25,29,4],[25,29,40,29,4],[26,23,26,29,4]],
  entries: { forest: pair(8,30), cave: pair(22,7), branch: pair(10.5,16.7), archives: pair(37,16.7) },
  portals: [portal('to-forest',4.6,30,'forest','town','← CROOKED FOREST'),portal('to-cave',22,4.2,'cave','town','ECHOING CAVE ↑'),portal('to-branch',10.5,14,'branch','town','ENTER EXCHANGE BRANCH'),portal('to-archives',37,14,'archives','town','ENTER OLD ARCHIVES')],
  props: [prop('building',10.5,9.7,7,6.2,'FATE EXCHANGE BRANCH'),prop('building',37,9.7,8,6.2,'OLD ARCHIVES'),prop('building',9.5,24.3,7,4.6,'TRADING SHOP','The trading shop is a greybox landmark. Trading and inventory are reserved for a later milestone.'),prop('building',33.5,24.5,5,4,'RESIDENCE 01'),prop('building',40.5,24.5,5,4,'RESIDENCE 02'),prop('building',39.5,34.7,6,2.5,'RESIDENCE 03'),prop('fountain',22,21.5,2.1,2.1,'DRY FOUNTAIN','The square connects every district. Visit the two marked doors in any order, or take the north road into the cave.'),prop('bench',18.5,24.5,1.4,.45),prop('bench',25.5,24.5,1.4,.45),prop('sign',19,18.7,.45,.35,'TOWN DIRECTORY','Exchange Branch: northwest. Old Archives: northeast. Trading Shop: southwest. Homes: southeast. Cave: follow the north road.')],
  landmarks: [landmark(22,25.8,'CENTRAL SQUARE','EXPLORE IN ANY ORDER'),landmark(10,31.7,'MARKET STREET'),landmark(36,31.7,'RESIDENTIAL QUARTER'),landmark(22,10,'NORTH ROAD','TO THE ECHOING CAVE')]
 },
 branch: {
  id: 'branch', name: 'Fate Exchange · Branch Interior', chapter: '02', kind: 'interior', cols: 18, rows: 16,
  objective: 'Explore the branch interior. Return through the south doorway together.',
  rooms: [[2,2,14,12]], paths: [], entries: { town: pair(9,10.7) },
  portals: [portal('to-town',9,12.5,'town','branch','RETURN TO TOWN ↓')],
  props: [prop('desk',9,5.6,5.5,1.3,'EXCHANGE COUNTER','This is a Fate Exchange branch. Contracts, currency and NPC questlines are not implemented in the greybox.'),prop('shelf',3.6,6,1,5,'CONTRACT FILES'),prop('shelf',14.4,5.4,1,4,'RECORDS'),prop('notice',12.3,3.5,1,.6,'BRANCH NOTICE','Headquarters is beyond the Echoing Cave. The Manager waits in the west office.')],
  landmarks: [landmark(9,8,'EXCHANGE BRANCH','INTERIOR / 01')]
 },
 archives: {
  id: 'archives', name: 'The Old Archives · Interior', chapter: '02', kind: 'interior', cols: 20, rows: 18,
  objective: 'Explore the archive aisles. Return through the south doorway together.',
  rooms: [[2,2,16,14]], paths: [], entries: { town: pair(10,12.5) },
  portals: [portal('to-town',10,14.5,'town','archives','RETURN TO TOWN ↓')],
  props: [prop('shelf',5,6,1.2,5.5,'AISLE A'),prop('shelf',8.4,6,1.2,5.5,'AISLE B'),prop('shelf',11.8,6,1.2,5.5,'AISLE C'),prop('shelf',15.2,6,1.2,5.5,'AISLE D'),prop('desk',10,10.5,3,1,'READING TABLE','The archive shelves preserve fragments of the island history. Collectible clues and story text will be added after the world layout is reviewed.')],
  landmarks: [landmark(10,3,'OLD ARCHIVES','INTERIOR / 02'),landmark(10,12,'READING ROOM')]
 },
 cave: {
  id: 'cave', name: 'The Echoing Cave', chapter: '03', kind: 'cave', cols: 44, rows: 36,
  objective: 'Explore the branching passages. Activate both chamber seals to open the east passage.',
  rooms: [[3,27,8,6],[20,12,11,10],[3,4,9,6],[21,27,8,5],[32,3,8,6]],
  paths: [[8,30,8,22,3],[8,22,15,22,3],[15,22,15,16,3],[15,16,24,16,3],[8,22,8,8,3],[8,12,16,12,3],[16,12,16,17,3],[28,18,36,18,3],[36,18,36,6,3],[24,20,24,29,3]],
  entries: { town: pair(8.5,30), hq: pair(36,7) },
  portals: [portal('to-town',5.2,30,'town','cave','← FORGOTTEN TOWN'),portal('to-hq',36,4.8,'hq','cave','FATE EXCHANGE HQ ↑')],
  puzzle: { id: 'cave-seals', plates: [point(23,16.2),point(28,19)], gate: box(32,18,.42,4) },
  crates: [{id:'cave-crate',...box(12.5,22,.6,.6)}],
  props: [prop('rock',5,28.2,1,.9),prop('rock',29,13.5,1.5,1),prop('rock',22,20.4,1.2,.8),prop('rock',5,6,1.4,1),prop('rock',26.7,29.5,1.1,.8),prop('notice',7,7,.8,.5,'ECHO MARKER','The western passages reconnect with the central chamber. The southern chamber is a dead end. The eastern gate leads to Headquarters.')],
  landmarks: [landmark(7,31.8,'CAVE MOUTH'),landmark(7.5,8.5,'ECHO ALCOVE','OPTIONAL SIDE CHAMBER'),landmark(25.5,14.3,'RESONANCE CHAMBER','TWO BIRDS / TWO SEALS'),landmark(24.7,30.8,'SILENT HOLLOW','OPTIONAL SIDE CHAMBER'),landmark(36,7.8,'THE ASCENT','TO HEADQUARTERS')]
 },
 hq: {
  id: 'hq', name: 'Fate Exchange Headquarters', chapter: '04', kind: 'hq', cols: 36, rows: 32,
  objective: 'Visit the Manager in the west office. Find the Fate Machine in the north chamber together.',
  rooms: [[13,23,11,7],[13,15,13,7],[3,15,10,7],[9,3,20,10],[27,16,6,5]],
  paths: [[18.5,26,18.5,10,4],[8,18,18,18,3],[23,18,30,18,3]],
  entries: { cave: pair(18,26) },
  portals: [portal('to-cave',18,28.5,'cave','hq','RETURN TO CAVE ↓')],
  final: box(19,10.5,3.5,2),
  props: [prop('machine',19,6.1,5.5,3.2,'FATE MACHINE','The Fate Machine chamber is the final destination of this structural prototype. Boss mechanics and endings are reserved for later milestones.'),prop('manager',7.5,17.5,.6,.7,'MANAGER','You made it to Headquarters. The final encounter will take place in the machine chamber to the north. This is only a greybox interaction.'),prop('desk',8,19.2,3.5,.8,'MANAGER DESK'),prop('column',11,5,1,1),prop('column',27,5,1,1),prop('column',11,11,1,1),prop('column',27,11,1,1),prop('shelf',30.5,17.5,1,2,'MACHINE PARTS')],
  landmarks: [landmark(18.5,24.7,'ENTRANCE HALL'),landmark(7.5,21,'MANAGER OFFICE'),landmark(19,12,'FINAL DESTINATION','BRING BOTH BIRDS HERE'),landmark(30,19.5,'SERVICE ROOM')]
 }
};
export const MAIN_ROUTE = ['forest','town','cave','hq'];

// Milestone 2A fixtures occupy existing walkable space. No new main areas.
const object=(id,type,x,y,w,h,extra={})=>({id,type,...box(x,y,w,h),...extra});
MAPS.forest.objects=[
 object('forest-receipt','pickup',6.3,15.7,.32,.32,{item:'damaged_receipt',label:'DAMAGED RECEIPT'}),
 object('lookout-crate','breakable',34,20.5,.65,.65,{label:'BREAKABLE CRATE'}),
 object('lookout-drop','pickup',34,20.5,.3,.3,{item:'wooden_token',requiresBroken:'lookout-crate',label:'WOODEN TOKEN'})
];
MAPS.town.objects=[
 object('town-keeper','npc',24.3,23.7,.5,.6,{solid:true,label:'RECORDS KEEPER',dialogue:'town-keeper'}),
 object('cache-left','wall',5.5,31.7,.25,1.8,{solid:true}),object('cache-right','wall',9.5,31.7,.25,1.8,{solid:true}),
 object('cache-back','wall',7.5,32.5,4.25,.25,{solid:true}),
 object('cache-front-left','wall',6.05,30.9,1.1,.25,{solid:true}),object('cache-front-right','wall',8.95,30.9,1.1,.25,{solid:true}),
 object('market-door','door',7.5,30.9,1.8,.25,{key:'store_key',lever:'market-lever',label:'MARKET CACHE'}),
 object('market-lever','lever',10.5,31.1,.35,.35,{solid:true,doors:['market-door'],label:'CACHE LEVER'}),
 object('store-key','pickup',11.8,31.6,.3,.3,{item:'store_key',label:'STORE KEY'}),
 object('cache-token','pickup',7.5,31.8,.3,.3,{item:'wooden_token',label:'CACHE TOKEN'})
];
MAPS.branch.objects=[object('branch-clerk','npc',12.7,7.5,.5,.6,{solid:true,label:'EXCHANGE CLERK',dialogue:'branch-clerk'})];
for(const def of Object.values(MAPS))def.objects??=[];
MAPS.town.props.find(p=>p.label==='FATE EXCHANGE BRANCH').doorPortal='to-branch';
MAPS.town.props.find(p=>p.label==='OLD ARCHIVES').doorPortal='to-archives';
MAPS.archives.props.find(p=>p.label==='READING TABLE').dialogue='archives-table';
MAPS.hq.props.find(p=>p.kind==='manager').dialogue='manager';
export function validateMaps(){for(const def of Object.values(MAPS)){
 const ids=new Set();for(const o of [...def.props,...def.objects,...(def.crates??[])]){if(!o.id||ids.has(o.id))throw new Error(`Invalid/duplicate object ID in ${def.id}: ${o.id}`);ids.add(o.id);}
 for(const o of def.objects){if(o.lever&&!ids.has(o.lever))throw new Error(`Missing lever: ${o.lever}`);for(const id of o.doors??[])if(!ids.has(id))throw new Error(`Missing door: ${id}`);}
 for(const p of def.portals)if(!MAPS[p.target]?.entries[p.entry])throw new Error(`Invalid portal ${p.id}`);
}return true;}
