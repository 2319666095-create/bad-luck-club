// Phase 2A: spatial review only. No fabricated combat victories or branch interiors.
const P=(x,y)=>({x:x*80,y:y*80});
const pair=(x,y)=>[{...P(x-.5,y)},{...P(x+.5,y)}];
const prop=(id,kind,x,y,w,h,label,message,extra={})=>({id,kind,...P(x,y),w:w*80,h:h*80,label,message,...extra});
const mark=(x,y,title)=>({...P(x,y),title});
const path=(width,...points)=>({width,points});
const portal=(id,x,y,target,entry,label)=>({id,...P(x,y),w:190,h:110,target,entry,label});
const npc=(id,name,tier,species,x,y,message)=>({id,type:'npc',...P(x,y),w:32,h:26,solid:true,label:`${name} · ${tier}`,tier,species,message});
const base={chapter:'01',kind:'forest',rooms:[],paths:[],crates:[],foliage:[],review:true};
export const REGISTRATION={...base,id:'registration',name:'Registration Clearing',cols:24,rows:24,
 objective:'Spatial tutorial preview · inspect the terminal and two-player gate. Full tutorial and combat are pending.',
 clearings:[[12,15,8,6],[12,6,3,4]],trails:[path(4,[12,16],[10,12],[12,8],[12,5])],
 entries:{start:pair(12,18),forest:pair(12,8)},
 portals:[portal('to-woodland',12,4.5,'woodland','entrance','FOREST ENTRANCE · SPATIAL PREVIEW')],
 landmarks:[mark(12,20,'ARRIVAL'),mark(12,10,'REGISTRATION')],
 props:[prop('terminal','machine',15,14,1.2,1,'REGISTRATION TERMINAL','Trial Pass activation and tutorial dialogue will be added later.'),prop('registration-gate-left','sign',9.4,6,1,1,'COOPERATIVE GATE','Both players travel together. Tutorial-specific activation is not implemented.'),prop('registration-gate-right','sign',14.6,6,1,1,'GATE POST','Reserved for the cooperative opening tutorial.'),prop('arrival-shelter','building',7,17,2.6,1.5,'ARRIVAL SHELTER','Environmental shelter; no interior in Phase 2A.')],objects:[]};
export const WOODLAND={...base,id:'woodland',name:'The Crooked Forest · Phase 2A',cols:72,rows:68,
 objective:'M: review map · Explore the woodland loops. Branch interiors and combat are pending.',
 clearings:[[35,59,3,6],[35,53,4,3],[35,38,7.55,5],[23,43,4,4],[24,29,4,4],[48,35,4,4],[48,47,5,4],[13,24,4,4],[59,23,4,4],[13,51,4,4],[36,20,4,4],[38,10,6,4]],
 trails:[
 path(4,[35,61],[35,56],[35,52],[33,48],[35,43],[35,38]),
 path(4,[35,38],[31,41],[30,43],[26,45],[23,43],[19,39],[18,34],[24,29],[28,31],[31,29],[33,32],[35,38]),
 path(4,[23,43],[21,48],[16,49],[13,51],[11,44],[14,39],[18,34]),
 path(3.5,[24,29],[19,27],[16,22],[13,24]),
 path(4,[35,38],[40,36],[42,31],[45,31],[48,35],[53,39],[52,44],[48,47],[45,49],[41,48],[39,46],[35,43]),
 path(3.5,[48,35],[52,29],[57,28],[59,23]),
 path(3,[59,23],[63,30],[61,40],[56,47],[48,47]),
 path(4,[24,29],[29,24],[36,25],[36,20]),
 path(4,[36,25],[44,25],[48,30],[48,35]),
 path(3.5,[36,36],[39,33],[38,30],[39,27],[36,25]),
 path(4,[36,20],[39,17],[38,14],[38,10],[38,5]),
 path(3,[13,24],[12,31],[14,39]),
 ],
 entries:{start:pair(35,40),entrance:pair(35,60)},
 portals:[portal('return-registration',35,63,'registration','forest','RETURN TO REGISTRATION')],
 landmarks:[mark(35,56,'MUSHROOM PASS'),mark(35,40,'CROOKED CROSSROADS'),mark(23,45,'NIB'),mark(24,31,'HAZEL'),mark(48,37,'BRAMBLE'),mark(48,50,'PUDDLE'),mark(13,26,'A · MOSS'),mark(59,25,'B · HOLLOW'),mark(13,53,'C · CAMP'),mark(36,22,'NORTHERN TRAIL'),mark(38,15,'BROKEN BRIDGE'),mark(38,11,'UNLUCKY TREE ARENA'),mark(38,5,'NORTHERN GATE')],
 props:[
 prop('crooked-tree','tree',35,35,1.5,1.1,'CROOKED TREE','A small gathering place between woodland homes.'),
 prop('noticeboard','sign',37,40,1,.5,'WOODLAND NOTICEBOARD','West: Nib, Hazel, Moss and the camp. East: Bramble, Puddle and the Hollow. North: the broken bridge and sealed gate.'),
 prop('rest-bench','bench',32,38,1.8,.5,'RESTING BENCH','A quiet place used by stranded participants.'),
 prop('nib-home','burrow',22,41,3,1.7,"NIB’S TRADING BURROW",'Core resident · shop entrance reserved. Interior and trading are not implemented here.'),
 prop('hazel-home','treehouse',24,27,2.8,1.7,"HAZEL’S TREEHOUSE",'Supporting resident · treehouse interior reserved for a later phase.'),
 prop('bramble-shop','workshop',49,33,3.4,1.6,"BRAMBLE’S WORKSHOP",'Open-air repair space. Tools and repair interactions are placeholders.'),
 prop('workbench','desk',46.5,34,1.4,.6,'WORKBENCH','Bramble’s unfinished repairs.'),
 prop('broken-cart','cart',51,35,1.8,.8,'BROKEN CART','Inspect-only machinery awaiting repair.'),
 prop('puddle-water','pond',49,46,3.3,2.2,"PUDDLE’S POND",'Water is blocked; walk around the bank.'),
 prop('pond-hut','shelter',45,48,1.8,1,'POND SHELTER','Environmental shelter above the water line.'),
 prop('west-bridge','bridge',21.6,46.5,1.4,3,'WEST FOOTBRIDGE','Woodland crossing.',{solid:false}),
 prop('east-bridge','bridge',62.2,34,1.4,3,'REED BRIDGE','Eastern loop crossing.',{solid:false}),
 prop('north-bridge','bridge',38.7,16.2,1.6,3,'BROKEN BRIDGE','Developer review crossing; cooperative repair is pending.',{solid:false,broken:true}),
 prop('moss-door','burrow',12,22,3,1.6,"A · MOSS’S BURROW",'Branch A entrance reserved. Clearing and multi-room home arrive in Phase 2B.'),
 prop('hollow-door','sign',60,21.8,.8,.6,'B · WEEPING HOLLOW','Branch B entrance reserved. Rainy valley and pump layout arrive in Phase 2B.'),
 prop('camp-door','sign',12,50,.8,.6,'C · FORGOTTEN CAMP','Branch C entrance reserved. Campsite interior arrives in Phase 2B.'),
 prop('boss-tree','tree',38,8.5,2.5,1.6,'THE UNLUCKY TREE','Boss encounter area only. No combat or defeat state is implemented.'),
 prop('north-gate','building',38,4,3.8,1.1,'NORTHERN GATE · LOCKED','No passage to Chapter 2. Requires an actual boss victory in a future milestone.'),
 prop('west-home','shelter',18,36,2,1.3,'ROOT SHELTER','An exhausted participant lives here.'),
 prop('east-home','treehouse',55,40,2,1.2,'CANOPY HOME','Environmental home; no public entrance.'),
 prop('ruin-arch','ruin',29,24,2,1.2,'OLD WAYSTONE','A ruined marker predating the trials.'),
 prop('hanging-home','burrow',42,27,2,1.2,'FERN BURROW','An inspectable home beside the northern path.'),
 prop('rest-shelter','shelter',17,49,1.8,1,'TRAIL SHELTER','A rain shelter on the camp loop.'),
 prop('tuck-post-west','sign',27,31.5,.5,.4,'TUCK’S WEST STOP','Messenger stopping place.'),
 prop('tuck-post-east','sign',43,46.2,.5,.4,'TUCK’S EAST STOP','Messenger stopping place.'),
 ],
 objects:[
 npc('nib','Nib','CORE','mole',23.5,42.5,'Trading burrow exterior. Shop behavior is deferred.'),
 npc('hazel','Hazel','SUPPORT','squirrel',25.5,29,'Treehouse resident. Interior is deferred.'),
 npc('bramble','Bramble','SUPPORT','hedgehog',48,34.5,'Workshop repairer. Repair systems are deferred.'),
 npc('puddle','Puddle','SUPPORT','frog',46.5,47.5,'Pond resident. Follow the eastern bank toward the Hollow.'),
 npc('tuck','Tuck','SUPPORT','owl',28,31.5,'Messenger placeholder. East and west stopping places are marked.'),
 npc('moss','Moss','CORE','tortoise',13.5,23.8,'Temporary exterior review placement. Moss’s home will open in Phase 2B.'),
 npc('drizzle','Drizzle','CORE','otter',59,23.5,'Temporary branch-mouth placement. The rainy valley is deferred.'),
 npc('trialer-one','Trialer','BACKGROUND','bird',32,39,'A stranded participant resting near the gathering tree.'),
 npc('trialer-two','Camper','BACKGROUND','mouse',18,37,'A small woodland shelter, far from a busy town.'),
 npc('warden','Trail Warden','BACKGROUND','badger',35,21,'The Northern Gate is sealed. This review does not award a boss victory.'),
 npc('collector','Collector','BACKGROUND','mouse',52,39,'Scattered curiosities lie along the woodland paths.'),
 npc('hermit','Hermit','BACKGROUND','tortoise',14,29,'The western trail loops back toward Hazel.'),
 npc('survivor','Camp Survivor','BACKGROUND','bird',14,51,'The abandoned camp beyond this entrance is a later map.'),
 npc('mushroom','Grumpy Mushroom','ENCOUNTER','mushroom',35,53,'Mandatory encounter location. Combat is not implemented; the onward gate remains closed in normal entry.'),
 {id:'mushroom-barrier',type:'wall',...P(35,51),w:600,h:35,solid:true},
 ],
 wildlife:Array.from({length:12},(_,i)=>({...P(...[[31,37],[36,42],[20,44],[23,30],[46,36],[47,49],[15,24],[57,25],[15,50],[34,24],[43,27],[53,42]][i]),species:['bird','snail','butterfly'][i%3]})),
};
// Small authored clusters soften large clearings without turning routes into obstacles.
for(const [i,x,y] of [[0,29.5,36],[1,39.5,39],[2,20,45],[3,26,25.5],[4,51,32],[5,44,49],[6,10,24],[7,61,21],[8,10.5,53],[9,33,18],[10,42,9]]){
 WOODLAND.props.push(prop(`woodland-tree-${i}`,'tree',x,y,.65,.55));
}
WOODLAND.foliage=[[30,36],[30.5,36.4],[40,39],[20,46],[26,26],[51,31],[44,50],[10,25],[61,22],[11,54],[33,19],[42,10]].map(([x,y])=>({...P(x,y),h:20}));
for(const def of [REGISTRATION,WOODLAND])def.visualPaths=def.trails.map(t=>t.points.map(([x,y])=>[x*80,y*80]));
export function woodlandForReview(developer=false){return {...WOODLAND,developer,objects:WOODLAND.objects.filter(o=>!developer||o.id!=='mushroom-barrier'),name:developer?'Main Forest · DEVELOPER SPATIAL REVIEW':WOODLAND.name,objective:developer?'Developer exploration · M: labeled map · combat and branches unavailable; no victory flags are set.':WOODLAND.objective};}
