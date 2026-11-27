import {campEntry,campReturn} from './ForgottenCamp.js';
import {woodlandForReview} from './Chapter2A.js';
import {connectMoss} from './MossBurrow.js';
import {connectNpcInteriors} from './NpcInteriors.js';
import {connectTutorial} from './RegistrationClearing.js';
import {prepareMushroomForest} from '../combat/MushroomEncounter.js';
// Runtime and design export compose the same scene definition.
const westernProps={
 'rest-bench':{x:2988,y:2832},
 noticeboard:{x:3121,y:2900},
 'camp-door':{doorPortal:campEntry.id,label:'Forgotten Camp',message:'The trail continues beyond the tents.'}
};
export function createWoodland(){
 const def=prepareMushroomForest(connectTutorial(connectNpcInteriors(connectMoss(woodlandForReview(false)))));
 return {...def,
  portals:[...def.portals,campEntry],
  props:def.props.map(p=>westernProps[p.id]?{...p,...westernProps[p.id]}:p),
  objects:def.objects.map(o=>o.id==='survivor'?{...o,message:'The old camp is down that trail.'}:o),
  entries:{...def.entries,camp:campReturn,
   developerMushroom:[{x:2755,y:4490},{x:2845,y:4490}],
   developerCrossroads:[{x:2910,y:2950},{x:3000,y:2950}]}
 };
}
