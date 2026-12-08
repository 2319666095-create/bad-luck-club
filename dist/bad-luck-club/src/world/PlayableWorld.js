import {OVERWORLD_CAMP_PROPS,OVERWORLD_CAMP_RECORD_BOX} from './ForgottenCamp.js';
import {woodlandForReview} from './Chapter2A.js';
import {connectMoss} from './MossBurrow.js';
import {connectNpcInteriors} from './NpcInteriors.js';
import {connectTutorial} from './RegistrationClearing.js';
import {prepareMushroomForest} from '../combat/MushroomEncounter.js';
import {approvedDoors, clearing, onOverview, woodlandAnchor, woodlandTrails} from './ApprovedWoodlandLayout.js';
import {WATERWAY_LAYOUT_ENTRY,WATERWAY_LAYOUT_START} from './WaterwayLayoutPreview.js';
import {WATERWAY_PREVIEW_ENTRIES,WATERWAY_PREVIEW_START,WATERWAY_PUDDLE} from './WaterwayEnvironment.js?v=e442d-1';

const placeholderResidents = new Set(['bramble','puddle','tuck','trialer-one','trialer-two','warden','collector','hermit','survivor']);
const retiredProps = new Set(['pond-hut', 'rest-shelter', 'tuck-post-west', 'tuck-post-east']);
const entryByDoor = {
 'nib-entry': ['nib', 478, 764], 'hazel-entry': ['hazel', 454, 515],
 'moss-entry': ['moss', 151, 433], 'drizzle-entry': ['drizzle', 1143, 429],
 'camp-entry': ['camp', 250, 920],
};
const widerEntrances = new Set(['moss-entry','drizzle-entry']);
const actorAnchors = {
 moss: [173, 431], hazel: [480, 492], nib: [475, 746], drizzle: [1166, 400],
 'moss-wrench-pickup': [105, 420],
};
const footprint = {
 'crooked-tree': [388, 130], 'rest-bench': [184, 45], noticeboard: [44, 36],
 'camp-door': [220, 75], 'north-gate': [360, 96], 'puddle-water': [515, 210],
};
const pair = (x, y) => [{x: x - 44, y}, {x: x + 44, y}];

export function createWoodland({waterwayPreview=false}={}) {
 const base = prepareMushroomForest(connectTutorial(connectNpcInteriors(connectMoss(woodlandForReview(false)))));
 // Keep the tutorial approach and encounter corridor in their existing coordinates.
 const pass = {...base.trails[0], points: [...base.trails[0].points.slice(0, 4), [35, 48], [35.1, 47.4]]};
 const trails = [...woodlandTrails, pass];
 const props = base.props
  .filter(prop => !retiredProps.has(prop.id) && !prop.id.startsWith('woodland-tree-'))
  .map(prop => {
   const anchor = woodlandAnchor[prop.id];
   if (!anchor) return prop;
   const [w, h] = footprint[prop.id] ?? [prop.w, prop.h];
   const position = {...prop, w, h, x: anchor.x, y: anchor.y - h / 2};
   if (prop.id === 'puddle-water') return {...position, y: anchor.y, paintedGround: true};
   if (prop.id === 'camp-door') return {...position, doorPortal:undefined, message:undefined, label:'Forgotten Camp'};
   if (prop.id === 'noticeboard') return {...position, message: 'West: Nib, Hazel, Moss and the camp. East: Bramble, Puddle and the Hollow. North: Northern Trail and the sealed gate.'};
   return position;
  });
 const entries = {...base.entries};
 const arenaApproach={x:3120,y:1110};
 entries.treeApproach=pair(arenaApproach.x,arenaApproach.y);
 for (const [entry, x, y] of Object.values(entryByDoor)) {
  const p = onOverview(x, y);
  entries[entry] = pair(p.x, p.y);
 }
 const spawn = onOverview(650, 702);
 entries.developerCrossroads = pair(spawn.x, spawn.y);
 entries.developerMushroom = [{x: 2755, y: 4490}, {x: 2845, y: 4490}];
 entries.developerDrizzle = [{x: 5051, y: 1831}, {x: 5141, y: 1831}];
 entries[WATERWAY_LAYOUT_ENTRY]=WATERWAY_LAYOUT_START.map(p=>({...p}));
 for(const entry of Object.keys(WATERWAY_PREVIEW_ENTRIES))entries[entry]=WATERWAY_PREVIEW_START.map(p=>({...p}));
 return {
  ...base, trails, props:[...props,...OVERWORLD_CAMP_PROPS,OVERWORLD_CAMP_RECORD_BOX], entries, wildlife: [], foliage: [],
  visualPaths: trails.map(route => route.points.map(([x, y]) => [x * 80, y * 80])),
  clearings: [
   ...base.clearings.slice(0, 2),
   clearing(661, 655, 950, 540), clearing(605, 577, 780, 575),
   clearing(152, 409, 615, 390), clearing(454, 501, 552, 370),
   clearing(424, 739, 610, 360), clearing(260, 886, 620, 415),
   clearing(928, 602, 670, 415), clearing(1148, 410, 635, 460),
   clearing(1062, 732, 345, 310), clearing(705, 147, 670, 490), clearing(724, 228, 290, 320),
  ],
  landmarks: [
   ['MUSHROOM PASS', 621, 948], ['CROOKED CROSSROADS', 663, 650],
   ['NIB', 417, 731], ['HAZEL', 460, 486], ['BRAMBLE', 929, 588],
   ['PUDDLE', 859, 809], ['A · MOSS', 150, 398], ['B · HOLLOW', 1146, 396],
   ['C · CAMP', 260, 873], ['WEST FOOTBRIDGE', 355, 480],
   ['NORTHERN TRAIL', 715, 365], ['UNLUCKY TREE ARENA', 685, 234],
   ['NORTHERN GATE', 706, 102],
  ].map(([title, x, y]) => ({title, ...onOverview(x, y)})),
  portals: [{id:'tree-arena',...arenaApproach,w:210,h:145,interactive:true,label:'Enter the Unlucky Tree arena together',target:'unlucky-tree',entry:'start'},...base.portals.filter(p=>p.id!=='camp-entry').map(portal =>
   portal.id==='nib-entry' ? {...portal, ...onOverview(418,754),w:400,h:280,interactive:true} : approvedDoors[portal.id] ? {...portal, ...approvedDoors[portal.id], ...(widerEntrances.has(portal.id)?{y:approvedDoors[portal.id].y-25,w:portal.w+100,h:portal.h+100}:{})} : portal)],
   objects: [...base.objects.filter(object=>!placeholderResidents.has(object.id)||(waterwayPreview&&object.id==='puddle')).map(object => object.id==='puddle'?{...object,...WATERWAY_PUDDLE}:actorAnchors[object.id]
   ? {...object, ...onOverview(...actorAnchors[object.id])}
   : object),...[[354,720],[333,663],[515,748]].map(([x,y],i)=>({id:'nib-lost-coin-'+(i+1),type:'quest-coin',...onOverview(x,y),w:28,h:28,label:'Lucky Clover Coin',solid:false}))],
 };
}
