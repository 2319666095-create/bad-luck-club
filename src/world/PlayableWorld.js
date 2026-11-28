import {campEntry,campReturn} from './ForgottenCamp.js';
import {woodlandForReview} from './Chapter2A.js';
import {connectMoss} from './MossBurrow.js';
import {connectNpcInteriors} from './NpcInteriors.js';
import {connectTutorial} from './RegistrationClearing.js';
import {prepareMushroomForest} from '../combat/MushroomEncounter.js';
// Runtime, navigation and the illustrated terrain guide share this definition.
const westernProps={
 'crooked-tree':{x:2500,y:2705},
 'rest-bench':{x:2790,y:2762},
 noticeboard:{x:3121,y:2900},
 'camp-door':{y:4400,w:220,h:75,doorPortal:campEntry.id,label:'Forgotten Camp',message:'The trail continues beyond the tents.'}
};
export function createWoodland(){
 const def=prepareMushroomForest(connectTutorial(connectNpcInteriors(connectMoss(woodlandForReview(false)))));
 const trails=def.trails.map(t=>({...t,points:t.points.map(p=>[...p])}));
 // All destinations occupy the east bank. The river is the western boundary,
 // not an obstacle inserted between the shop and its front approach.
 trails[2].points=[[23,43],[22,47],[18,50],[15,53],[13,56],[10.5,53],[10.5,47],[14,39],[18,34]];
 return {...def,trails,visualPaths:trails.map(t=>t.points.map(([x,y])=>[x*80,y*80])),
  clearings:def.clearings.map(c=>c[0]===13&&c[1]===51?[13,56,4,4]:c),
  landmarks:def.landmarks.map(m=>m.title==='C · CAMP'?{...m,y:m.y+400}:m),
  portals:[...def.portals,campEntry],
  props:def.props.filter(p=>p.id!=='west-bridge').map(p=>p.id.startsWith('woodland-tree-')&&p.id!=='woodland-tree-5'?{...p,solid:false}:westernProps[p.id]?{...p,...westernProps[p.id]}:p),
  objects:def.objects.map(o=>o.id==='survivor'?{...o,y:o.y+400,message:'The old camp is down that trail.'}:o),
  entries:{...def.entries,camp:campReturn,
   developerMushroom:[{x:2755,y:4490},{x:2845,y:4490}],
   developerCrossroads:[{x:2910,y:2950},{x:3000,y:2950}]}
 };
}
