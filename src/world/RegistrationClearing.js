import {TUTORIAL_LEVERS} from '../systems/RegistrationTutorial.js';
const pair=(x,y)=>[{x:x-45,y},{x:x+45,y}];
export const PLAYABLE_REGISTRATION={id:'registration',name:'Registration Clearing · Island of Misfortune',chapter:'01',kind:'forest',review:true,tutorial:true,cols:14,rows:14,rooms:[],paths:[],crates:[],foliage:[],objects:[],landmarks:[],
 visualPaths:[[[560,850],[560,650],[560,320],[560,160]],[[560,720],[445,750]]],
 objective:'Arrive together, inspect the booth, and hold one gate lever each.',
 clearings:[[7,9,5,3.5],[7,5.5,4,2]],trails:[{width:4,points:[[7,10],[7,6],[7,2]]}],
 entries:{start:pair(560,850),forest:pair(560,470)},
 portals:[{id:'tutorial-to-forest',x:560,y:170,w:320,h:180,target:'woodland',entry:'tutorial',label:'THE CROOKED FOREST · BOTH BIRDS'}],
 props:[{id:'arrival-roots',kind:'registration-roots',x:830,y:850,w:100,h:55,solid:false},{id:'arrival-papers',kind:'registration-papers',x:650,y:760,w:50,h:40,solid:false},
 {id:'arrival-platform',kind:'arrival-platform',x:560,y:850,w:240,h:125,solid:false},
 {id:'registration-booth',kind:'registration-booth',x:390,y:680,w:175,h:90,label:'Fate Exchange registration',message:'Inspect the arrival notice.'},
 {id:'arrival-notice',kind:'registration-sign',x:720,y:720,w:55,h:40,message:'FATE EXCHANGE — ARRIVAL REGISTRATION. Visit the booth, then meet at the gate.'},
 ...TUTORIAL_LEVERS.map((l,i)=>({id:`tutorial-lever-${i}`,kind:'tutorial-lever',...l,w:42,h:40,message:'Both birds: hold one different lever each.'})),
 {id:'gate-west-pier',kind:'stone-pier',x:403,y:320,w:87,h:35},
 {id:'gate-east-pier',kind:'stone-pier',x:717,y:320,w:87,h:35},
 {id:'fence-west',kind:'tutorial-fence',x:280,y:320,w:210,h:35},
 {id:'fence-east',kind:'tutorial-fence',x:840,y:320,w:210,h:35}]
};
export function connectTutorial(def){return {...def,props:[...def.props,{id:'old-spore-stump',kind:'battle-stump',x:2700,y:3680,w:70,h:45,message:'An old hollow stump. Spores linger in its cracks.'},{id:'registration-return-sign',kind:'registration-sign',x:2650,y:4900,w:50,h:35,solid:false,message:'Registration Clearing: both birds approach the southern trail to return together.'}],entries:{...def.entries,tutorial:pair(2800,4800)},portals:[...def.portals.filter(p=>p.id!=='return-registration'),{id:'return-tutorial-clearing',x:2800,y:5040,w:190,h:80,target:'registration',entry:'forest',interactive:false,illustrated:true,label:'Return to Registration Clearing'}]};}
