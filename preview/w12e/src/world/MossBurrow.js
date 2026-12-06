import {registerApprovedAttic} from './MossAtticArt.js';
import {GROUND_FLOOR,MOTOR,HATCH,LIFT,GROUND_ROPE,GROUND_PEG} from './MossGroundArt.js';
const pair=(x,y)=>[{x:x-45,y},{x:x+45,y}];
const prop=(id,kind,x,y,w,h,label,message)=>({id,kind,x,y,w,h,label,message});
const door=(id,x,y,target,entry,label,extra={})=>({id,x,y,w:210,h:100,target,entry,label,interactive:true,...extra});
const base={chapter:'01',kind:'interior',review:true,cols:16,rows:13,rooms:[[2,2,12,9]],paths:[],crates:[],foliage:[],objects:[],landmarks:[]};
export function mossFloors(developer=false){
 const ground={...base,id:'moss-ground',name:"Moss’s Burrow · Ground Floor",mossGroundArt:true,floorBounds:GROUND_FLOOR,rooms:[[1,4,14,8]],objective:'Collect the repair tools and fix the lift together. Basement hatch remains locked.',
 entries:{forest:pair(640,815),attic:pair(990,470),basement:pair(325,475)},
 portals:[door('moss-exit',640,885,'woodland','moss','FOREST DOOR',{w:210,h:80}),door('lift-up',LIFT.x,LIFT.y,'moss-attic','lift','CARGO LIFT · BOTH BIRDS',{w:LIFT.w,h:LIFT.h}),...(developer?[door('basement-preview',325,445,'moss-basement','hatch','DEV ONLY · BASEMENT BYPASS',{developerOnly:true})]:[])],
 landmarks:[{x:640,y:640,title:'MOSS’S BURROW · GROUND FLOOR'},{x:265,y:575,title:'LIVING CORNER'},{x:1030,y:590,title:'WORKSHOP'}],
 props:[
 prop('chair','chair',239,625,104,105,'WORN CHAIR','A sagging chair patched many times.'),
 prop('tea-table','desk',285,719,145,92,'SMALL TABLE','A chipped cup and a crooked table.'),
 // Block the full painted desk, including its rear tabletop; keep the west aisle clear.
 prop('moss-workbench','desk',1030,640,340,180,'WORKBENCH','Old tools, wood offcuts and unfinished repairs.'),
 prop('shelves','shelf',115,430,92,260,'STORAGE SHELVES','Boxes of salvaged fittings.'),
 prop('ground-crates','crate',1120,870,104,82,'STORAGE CRATES','Spare timber and packing straw.'),
 prop('ground-barrel','barrel',1170,846,66,100,'BARREL','Old workshop supplies.'),
 prop('basement-hatch','hatch',HATCH.x,HATCH.y,HATCH.w,HATCH.h,'BASEMENT HATCH · LOCKED','Closed. The attic mechanism must release this hatch.'),
 prop('lift-motor','gear',MOTOR.x,MOTOR.y,MOTOR.w,MOTOR.h,'CARGO LIFT MOTOR','Inspect and install the three repair parts.'),
 // Painted fixed furniture uses ground-plane footprints only; no independent prop graphics.
 prop('ground-red-chair','chair',411,687,100,78),
 prop('ground-stump','desk',174,739,70,70),
 prop('ground-plant','desk',101,755,70,90),
 prop('ground-left-crate','crate',108,875,94,82),
 prop('ground-small-crate','crate',202,395,60,70),
 prop('ground-right-shelf','shelf',1165,389,80,170),
 prop('ground-stool','chair',1060,752,72,72),
 prop('lift-post-left','pillar',900,365,25,85),
 prop('lift-post-right','pillar',1080,365,25,85)
 ],
 objects:[{id:'moss-rope-pickup',type:'pickup',item:'spare_rope',...GROUND_ROPE,w:32,h:25},{id:'moss-peg-pickup',type:'pickup',item:'wooden_peg',...GROUND_PEG,w:28,h:20}]};
 const attic={...base,id:'moss-attic',name:"Moss’s Burrow · Attic",objective:'Explore maps and machinery. Both birds use the lift to return; final repair puzzle is pending.',entries:{lift:pair(940,470)},portals:[door('lift-down',940,340,'moss-ground','attic','LIFT TO GROUND FLOOR')],landmarks:[{x:620,y:720,title:'ATTIC · MAPS & MACHINERY'}],props:[prop('old-maps','desk',350,320,160,75,'OLD MAPS','Faded forest routes and loose papers. Placeholder records.'),prop('attic-crates','crate',260,650,110,100,'STACKED CRATES','Abandoned equipment in dusty crates.'),prop('attic-equipment','shelf',460,650,90,80,'OLD EQUIPMENT','Bent shafts and empty tool cases.'),prop('attic-mechanism','gear',700,300,120,90,'BASEMENT CONTROL · PENDING','A mechanical linkage runs down toward the basement hatch. The final repair puzzle is not implemented.') ]};
 const basement={...base,id:'moss-basement',name:"Moss’s Burrow · Basement Archive",objective:'DEVELOPER NAVIGATION PREVIEW · inspect records, then return together. No unlocks or rewards.',entries:{hatch:pair(940,470)},portals:[door('basement-return',940,340,'moss-ground','basement','RETURN TO GROUND FLOOR')],landmarks:[{x:640,y:720,title:'BASEMENT ARCHIVE · DEVELOPER PREVIEW'}],props:[prop('archive-shelf-a','shelf',250,340,70,200,'OLD SHELVES','Dusty storage boxes and unindexed files.'),prop('archive-shelf-b','shelf',440,250,140,60,'RECORD BOXES','Historical records await a later story pass.'),prop('trial-record','desk',600,480,150,80,'FATE EXCHANGE · OLD TRIAL DOCUMENT','Placeholder: an old trial record bearing the Fate Exchange seal. No quest, item or reward is granted.'),prop('archive-boxes','crate',350,650,100,65,'STORAGE BOXES','Faded archive labels.')]};
 return [ground,registerApprovedAttic(attic),basement];
}
export function connectMoss(def){
 return {...def,objective:'M: forest map · Moss’s Burrow is open in the west. Other branches and combat remain pending.',entries:{...def.entries,moss:pair(960,1990)},
 portals:[...def.portals,door('moss-entry',960,1880,'moss-ground','forest','MOSS’S BURROW · ENTER TOGETHER')],
 props:def.props.map(p=>p.id==='moss-door'?{...p,doorPortal:'moss-entry',message:'Moss’s semi-underground home. Both birds approach the marked doorway and interact.'}:p).concat([
 prop('moss-yard-barrel','barrel',1140,1930,48,48,'OLD BARREL','A rain-worn barrel beside Moss’s yard.'),prop('moss-yard-tools','desk',800,1910,75,40,'OLD TOOLS','Rough timber and old garden tools.'),prop('moss-repair-cart','cart',1240,1970,90,45,'','An old lifting mechanism and a loose wheel.')]),
 objects:def.objects.map(o=>o.id==='moss'?{...o,x:1120,y:2020,label:null,message:'My burrow is open. Bring your friend to the marked doorway on the west side of this clearing.'}:o).concat([{id:'moss-wrench-pickup',type:'pickup',item:'rusty_wrench',x:810,y:1970,w:34,h:25}])};
}
